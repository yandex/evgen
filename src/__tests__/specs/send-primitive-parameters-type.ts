import { mkdtemp, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

import { ModuleKind, transpileModule } from 'typescript';

import { generateEventsCode } from '../../evgen';
import { parseEvents } from '../../parsers';
import { parseEventsFile } from '../../parsers/yaml-parser';
import { singlePlatformEvents } from '../../parsers/single-platform-events';
import {
    isNullableParameter,
    isPrimitiveParameterType,
    primitiveParameterType,
    resolveSendPrimitiveParametersType,
} from '../../helpers';
import type { CodeLanguage, SendPrimitiveParametersType } from '../../types/evgen-config';
import type { RawEvents } from '../../types/raw-types';
import type { GlobalType } from '../../types/parsed-types';

const example = (name: string) => resolve(__dirname, `../examples/${name}/events.yaml`);

const EVENTS_PATH = 'tutorial/11.send_primitive_parameters_type/events.yaml';
// optional-параметры разных типов в событии, глобальных и платформенных параметрах
const NULLABLE_EVENTS_PATH = example('nullable-params');
// параметр с типом-алиасом через цепочку Count -> BaseCount -> Int
const ALIAS_CHAIN_EVENTS_PATH = example('alias-chain');
// Int со значением по умолчанию, которое берётся из другого параметра (`default_value: !ref`)
const REF_DEFAULTS_EVENTS_PATH = example('ref-defaults');
const TEMPLATES_PATH = resolve(__dirname, '../../templates');

interface Target {
    language: CodeLanguage;
    templateDir: string;
    platform: string;
    file: string;
}

const KOTLIN: Target = {
    language: 'kotlin',
    templateDir: 'kotlin',
    platform: 'Android',
    file: 'EvgenAnalytics.kt',
};
const JAVA: Target = {
    language: 'java',
    templateDir: 'java',
    platform: 'Android',
    file: 'EvgenAnalytics.java',
};
const SWIFT: Target = {
    language: 'swift',
    templateDir: 'swift',
    platform: 'iOS',
    file: 'EvgenAnalytics.swift',
};
const DART: Target = {
    language: 'dart',
    templateDir: 'dart',
    platform: 'Flutter',
    file: 'EvgenAnalytics.dart',
};
const CSHARP: Target = {
    language: 'c_sharp',
    templateDir: 'csharp',
    platform: 'Unity',
    file: 'EvgenAnalytics.cs',
};
const TYPESCRIPT: Omit<Target, 'file'> = {
    language: 'type_script',
    templateDir: 'typescript',
    platform: 'WebSmartTV',
};

interface GenerateOptions {
    eventsPath?: string;
    notSendNullParameters?: boolean;
}

type Mode = SendPrimitiveParametersType | undefined;

describe('send_primitive_parameters_type', () => {
    let outputs: string[] = [];

    afterEach(async () => {
        await Promise.all(outputs.map((path) => rm(path, { recursive: true, force: true })));
        outputs = [];
    });

    const generate = async (
        { language, templateDir, platform }: Omit<Target, 'file'>,
        mode: Mode,
        { eventsPath = EVENTS_PATH, notSendNullParameters = false }: GenerateOptions = {}
    ) => {
        const outputPath = await mkdtemp(join(tmpdir(), 'evgen-primitive-'));
        outputs.push(outputPath);
        const events = parseEvents((await parseEventsFile(eventsPath)) as RawEvents);
        await generateEventsCode(language, singlePlatformEvents(events, platform, {}), {
            className: 'EvgenAnalytics',
            outputPath,
            templateDir: join(TEMPLATES_PATH, templateDir),
            sendPrimitiveParametersType: mode,
            notSendNullParameters,
        });
        return outputPath;
    };

    const read = async (target: Target, mode: Mode, options?: GenerateOptions) =>
        readFile(join(await generate(target, mode, options), target.file), 'utf-8');

    const readTypeScript = async (mode: Mode, options?: GenerateOptions) => {
        const dir = join(await generate(TYPESCRIPT, mode, options), 'EvgenAnalytics');
        return {
            main: await readFile(join(dir, 'evgen_analytics.ts'), 'utf-8'),
            player: await readFile(join(dir, 'player.ts'), 'utf-8'),
        };
    };

    describe('resolveSendPrimitiveParametersType', () => {
        it('returns undefined for missing value', () => {
            expect(resolveSendPrimitiveParametersType(undefined, 'opt')).toBeUndefined();
        });

        it.each(['legacy', 'string', 'as-is'])('accepts %s', (value) => {
            expect(resolveSendPrimitiveParametersType(value, 'opt')).toBe(value);
        });

        it('throws for unknown value', () => {
            expect(() => resolveSendPrimitiveParametersType('bool', 'Web.opt')).toThrow(
                'Unsupported Web.opt: "bool". Expected one of: legacy, string, as-is'
            );
        });

        it('throws for explicit null', () => {
            expect(() => resolveSendPrimitiveParametersType(null, 'opt')).toThrow(
                'Unsupported opt: null. Expected one of: legacy, string, as-is'
            );
        });
    });

    describe('primitive parameter detection', () => {
        const globalTypes: Record<string, GlobalType> = {
            DurationMs: { name: 'DurationMs', type: 'Long Int' },
            UserId: { name: 'UserId', type: 'String' },
            BaseCount: { name: 'BaseCount', type: 'Int' },
            Count: { name: 'Count', type: '!ref_BaseCount' },
            LoopA: { name: 'LoopA', type: '!ref_LoopB' },
            LoopB: { name: 'LoopB', type: '!ref_LoopA' },
        };

        it.each(['Int', 'Long Int', 'Double', 'Bool', 'TimeMilliseconds'])(
            '%s is primitive',
            (type) => {
                expect(isPrimitiveParameterType(type)).toBe(true);
            }
        );

        it.each([['String'], ['List'], ['Dict'], [{ Enum: { values: [1, 2] } }], [{ Const: 'x' }]])(
            '%j is not primitive',
            (type) => {
                expect(isPrimitiveParameterType(type)).toBe(false);
            }
        );

        it('resolves refs to global type aliases', () => {
            expect(primitiveParameterType('!ref_DurationMs', globalTypes)).toBe('Long Int');
            expect(isPrimitiveParameterType('!ref_UserId', globalTypes)).toBe(false);
            expect(isPrimitiveParameterType('!ref_Unknown', globalTypes)).toBe(false);
        });

        it('resolves chains of aliases and stops on cycles', () => {
            expect(primitiveParameterType('!ref_Count', globalTypes)).toBe('Int');
            expect(primitiveParameterType('!ref_LoopA', globalTypes)).toBeUndefined();
        });

        it('detects nullable parameters', () => {
            expect(isNullableParameter({ defaultValue: null, optional: true })).toBe(true);
            expect(isNullableParameter({ defaultValue: null })).toBe(true);
            expect(isNullableParameter({ defaultValue: false, optional: false })).toBe(false);
            expect(isNullableParameter({ defaultValue: undefined, optional: false })).toBe(false);
            expect(isNullableParameter({ defaultValue: '!ref_other', optional: true })).toBe(false);
        });
    });

    describe('kotlin', () => {
        it('legacy is the default: event primitives are strings, platform params are not', async () => {
            const code = await read(KOTLIN, undefined);
            expect(code).toContain('parameters["downloaded"] = downloaded.toString()');
            expect(code).toContain('parameters["bitrate"] = bitrate.toString()');
            expect(code).toContain('target["pictureInPicture"] = this.pictureInPicture\n');
        });

        it('string converts every primitive and keeps null', async () => {
            const code = await read(KOTLIN, 'string');
            expect(code).toContain('parameters["downloaded"] = downloaded.toString()');
            expect(code).toContain('parameters["bitrate"] = bitrate?.toString()');
            expect(code).toContain('parameters["contentId"] = contentId\n');
            expect(code).toContain('parameters["quality"] = quality.eventValue\n');
            expect(code).toContain('target["isLoggedIn"] = this.isLoggedIn.toString()');
            expect(code).toContain('target["pictureInPicture"] = this.pictureInPicture.toString()');
        });

        it('as-is passes primitives without conversion', async () => {
            const code = await read(KOTLIN, 'as-is');
            expect(code).not.toContain('.toString()\n');
            expect(code).toContain('parameters["downloaded"] = downloaded\n');
            expect(code).toContain('target["pictureInPicture"] = this.pictureInPicture\n');
        });

        it('string converts a parameter typed with a chain of aliases', async () => {
            const code = await read(KOTLIN, 'string', { eventsPath: ALIAS_CHAIN_EVENTS_PATH });
            expect(code).toContain('parameters["itemsCount"] = itemsCount.toString()\n');
        });

        describe('nullable parameters', () => {
            const readNullable = (mode: Mode, notSendNullParameters: boolean) =>
                read(KOTLIN, mode, { eventsPath: NULLABLE_EVENTS_PATH, notSendNullParameters });

            it.each<SendPrimitiveParametersType>(['string', 'as-is'])(
                '%s: null reaches the tracker when not_send_null_parameters is off',
                async (mode) => {
                    const code = await readNullable(mode, false);
                    expect(code).toContain(
                        'fun trackEvent(event: String, parameters: Map<String, Any?>)\n'
                    );
                    expect(code).toContain(
                        'internal fun writeAllTo(target: MutableMap<String, Any?>) {'
                    );
                    expect(code).toContain('val parameters = HashMap<String, Any?>(');
                    expect(code).toContain('eventTracker.trackEvent(event, parameters)\n');
                    expect(code).not.toContain('removeAll');
                    expect(code).not.toContain('UNCHECKED_CAST');
                }
            );

            it.each<SendPrimitiveParametersType>(['string', 'as-is'])(
                '%s: tracker interface stays non-null when not_send_null_parameters is on',
                async (mode) => {
                    const code = await readNullable(mode, true);
                    expect(code).toContain(
                        'fun trackEvent(event: String, parameters: Map<String, Any>)\n'
                    );
                    expect(code).toContain('val parameters = HashMap<String, Any?>(');
                    expect(code).toContain(
                        [
                            '    @Suppress("UNCHECKED_CAST")',
                            '    private fun trackEvent(event: String, parameters: MutableMap<String, Any?>) {',
                        ].join('\n')
                    );
                    expect(code).toContain(
                        [
                            '        parameters.entries.removeAll { it.value == null }',
                            '        eventTracker.trackEvent(event, parameters as Map<String, Any>)',
                        ].join('\n')
                    );
                }
            );

            it('string converts nullable primitives with a safe call and leaves the rest', async () => {
                const code = await readNullable('string', false);
                expect(code).toContain('optionalScore: Int? = null,');
                expect(code).toContain('parameters["optionalScore"] = optionalScore?.toString()\n');
                expect(code).toContain('parameters["optionalContext"] = optionalContext\n');
                expect(code).toContain(
                    'target["optionalGlobalFlag"] = this.optionalGlobalFlag?.toString()\n'
                );
                expect(code).toContain('target["optionalGlobalName"] = this.optionalGlobalName\n');
                expect(code).toContain(
                    'target["optionalPlatformScore"] = this.optionalPlatformScore?.toString()\n'
                );
            });

            it('string keeps optional parameter with default value non-null', async () => {
                const code = await readNullable('string', false);
                expect(code).toContain('volume: Int = 100,');
                expect(code).toContain('parameters["volume"] = volume.toString()\n');
            });

            it('as-is passes nullable primitives as is', async () => {
                const code = await readNullable('as-is', false);
                expect(code).toContain('parameters["optionalScore"] = optionalScore\n');
                expect(code).toContain('target["optionalGlobalFlag"] = this.optionalGlobalFlag\n');
            });

            it.each([false, true])(
                'legacy keeps non-null maps (not_send_null_parameters: %s)',
                async (notSendNullParameters) => {
                    const code = await readNullable(undefined, notSendNullParameters);
                    expect(code).not.toContain('Any?');
                    expect(code).not.toContain('UNCHECKED_CAST');
                    expect(code).toContain(
                        'fun trackEvent(event: String, parameters: Map<String, Any>)\n'
                    );
                    expect(code).toContain('eventTracker.trackEvent(event, parameters)\n');
                    expect(code).toContain(
                        'parameters["optionalScore"] = optionalScore.toString()\n'
                    );
                }
            );
        });
    });

    describe('java', () => {
        const readNullable = (mode: Mode) => read(JAVA, mode, { eventsPath: NULLABLE_EVENTS_PATH });

        it('names the constructor after the class', async () => {
            const code = await read(JAVA, undefined);
            expect(code).toContain('public EvgenAnalytics(Tracker tracker,');
            expect(code).not.toContain('EvgenAppAnalytics');
        });

        it.each<SendPrimitiveParametersType>(['string', 'as-is'])(
            '%s declares nullable event primitives with boxed types',
            async (mode) => {
                const code = await readNullable(mode);
                expect(code).toContain(
                    'public void playerStarted(String requiredId, Integer optionalScore, String optionalContext, Integer volume) {'
                );
            }
        );

        it('string keeps null for nullable event primitives', async () => {
            const code = await readNullable('string');
            expect(code).toContain(
                'params.put("optionalScore", java.util.Objects.toString(optionalScore, null));'
            );
            expect(code).toContain('params.put("optionalContext", optionalContext);');
        });

        it('as-is passes nullable event primitives as is', async () => {
            const code = await readNullable('as-is');
            expect(code).toContain('params.put("optionalScore", optionalScore);');
        });

        it('legacy keeps primitive types for optional event parameters', async () => {
            const code = await readNullable(undefined);
            expect(code).toContain(
                'public void playerStarted(String requiredId, int optionalScore, String optionalContext, int volume) {'
            );
            expect(code).toContain('params.put("optionalScore", String.valueOf(optionalScore));');
        });

        describe('parameter with a default value taken from another parameter', () => {
            const readRefDefaults = (mode: Mode) =>
                read(JAVA, mode, { eventsPath: REF_DEFAULTS_EVENTS_PATH });

            it.each<Mode>([undefined, 'string'])('%s converts the resolved value', async (mode) => {
                const code = await readRefDefaults(mode);
                expect(code).toContain('params.put("level", String.valueOf(_level));');
                expect(code).not.toContain('_String');
            });

            it('as-is passes the resolved value', async () => {
                const code = await readRefDefaults('as-is');
                expect(code).toContain('params.put("level", _level);');
            });
        });
    });

    describe('swift', () => {
        it('string converts every primitive, optional via map', async () => {
            const code = await read(SWIFT, 'string');
            expect(code).toContain('options["downloaded"] = "\\(downloaded)"');
            expect(code).toContain('options["bitrate"] = bitrate.map { "\\($0)" } ?? NSNull()\n');
            expect(code).toContain('options["pictureInPicture"] = "\\(pictureInPicture)"');
            expect(code).not.toContain('= "true"');
        });

        it('as-is passes Bool and numbers without conversion', async () => {
            const code = await read(SWIFT, 'as-is');
            expect(code).toContain('options["isLoggedIn"] = isLoggedIn\n');
            expect(code).toContain('options["position"] = position\n');
            expect(code).not.toContain('= "true"');
        });

        describe('nullable parameters', () => {
            const readNullable = (mode: Mode, notSendNullParameters: boolean) =>
                read(SWIFT, mode, { eventsPath: NULLABLE_EVENTS_PATH, notSendNullParameters });

            it('string keeps the key with NSNull when not_send_null_parameters is off', async () => {
                const code = await readNullable('string', false);
                expect(code).toContain(
                    'options["optionalScore"] = optionalScore.map { "\\($0)" } ?? NSNull()\n'
                );
                expect(code).toContain(
                    'options["optionalContext"] = optionalContext ?? NSNull()\n'
                );
                expect(code).toContain(
                    'options["optionalGlobalFlag"] = optionalGlobalFlag.map { "\\($0)" } ?? NSNull()\n'
                );
            });

            it('as-is keeps the key with NSNull when not_send_null_parameters is off', async () => {
                const code = await readNullable('as-is', false);
                expect(code).toContain('options["optionalScore"] = optionalScore ?? NSNull()\n');
                expect(code).toContain(
                    'options["optionalPlatformScore"] = optionalPlatformScore ?? NSNull()\n'
                );
            });

            it.each<SendPrimitiveParametersType>(['string', 'as-is'])(
                '%s drops nil keys when not_send_null_parameters is on',
                async (mode) => {
                    const code = await readNullable(mode, true);
                    expect(code).not.toContain('?? NSNull()');
                    expect(code).toContain('options["optionalContext"] = optionalContext\n');
                }
            );

            it('legacy does not add NSNull', async () => {
                const code = await readNullable(undefined, false);
                expect(code).not.toContain('NSNull');
            });
        });

        describe('parameter with a default value taken from another parameter', () => {
            const readRefDefaults = (mode: Mode) =>
                read(SWIFT, mode, { eventsPath: REF_DEFAULTS_EVENTS_PATH });

            it('string interpolates the resolved value', async () => {
                const code = await readRefDefaults('string');
                expect(code).toContain('options["level"] = "\\(_level)"\n');
                expect(code).toContain('options["globalLevel"] = "\\(_globalLevel)"\n');
            });

            it('as-is passes the resolved value', async () => {
                const code = await readRefDefaults('as-is');
                expect(code).toContain('options["level"] = _level\n');
            });
        });
    });

    describe('dart', () => {
        const readRefDefaults = (mode: Mode) =>
            read(DART, mode, { eventsPath: REF_DEFAULTS_EVENTS_PATH });

        it('string converts global and platform parameters with a default value from another parameter', async () => {
            const code = await readRefDefaults('string');
            expect(code).toContain(
                "'globalLevel': (globalLevel ?? defaultGlobalLevel.value).toString(),"
            );
            expect(code).toContain(
                "'platformLevel': (platformLevel ?? defaultPlatformLevel.value).toString(),"
            );
            expect(code).toContain("'level': _level.toString(),");
        });

        it.each<Mode>([undefined, 'as-is'])('%s does not convert them', async (mode) => {
            const code = await readRefDefaults(mode);
            expect(code).toContain("'globalLevel': globalLevel ?? defaultGlobalLevel.value,");
            expect(code).toContain("'platformLevel': platformLevel ?? defaultPlatformLevel.value,");
        });
    });

    describe('c#', () => {
        it('string terminates global and platform parameter statements', async () => {
            const code = await read(CSHARP, 'string');
            expect(code).toContain(
                'parameters.Add("isLoggedIn", isLoggedIn ? "true" : "false");\n'
            );
            expect(code).toContain(
                'parameters.Add("pictureInPicture", pictureInPicture ? "true" : "false");\n'
            );
        });

        it('as-is terminates global and platform parameter statements', async () => {
            const code = await read(CSHARP, 'as-is');
            expect(code).toContain('parameters.Add("isLoggedIn", isLoggedIn);\n');
            expect(code).toContain('parameters.Add("pictureInPicture", pictureInPicture);\n');
        });

        it('legacy output is unchanged', async () => {
            const code = await read(CSHARP, undefined);
            // В legacy `;` у не-Bool параметров не было и раньше — режим не меняем.
            expect(code).toContain('parameters.Add("screenWidth", screenWidth)\n');
        });
    });

    describe('typescript', () => {
        it('string converts primitive keys of event, global and platform params', async () => {
            const { main, player } = await readTypeScript('string');
            expect(main).toContain('export function stringifyPrimitiveParameters(');
            expect(main).toContain(
                "...stringifyPrimitiveParameters(globalParamsProvider.getGlobalParams(), ['isLoggedIn', 'screenWidth'])"
            );
            expect(player).toContain(
                "_stringifyPrimitiveParameters(enhancedParams, ['position', 'progress', 'startedAt', 'downloaded', 'bitrate'])"
            );
        });

        it('string imports the helper under an alias that cannot clash with an event function', async () => {
            const { player } = await readTypeScript('string');
            expect(player).toContain(
                "import { stringifyPrimitiveParameters as _stringifyPrimitiveParameters } from './evgen_analytics'"
            );
            expect(player).not.toMatch(/[^_]stringifyPrimitiveParameters\(/);
        });

        it('stringifyPrimitiveParameters converts only own non-null keys', async () => {
            const { main } = await readTypeScript('string');
            const source = main.slice(
                main.indexOf('export function stringifyPrimitiveParameters('),
                main.indexOf('export function createEvgenAnalytics')
            );
            const { outputText } = transpileModule(source, {
                compilerOptions: { module: ModuleKind.CommonJS },
            });
            const moduleExports: {
                stringifyPrimitiveParameters?: (
                    parameters: Record<string, unknown>,
                    keys: readonly string[]
                ) => Record<string, unknown>;
            } = {};
            // eslint-disable-next-line @typescript-eslint/no-implied-eval, no-new-func
            new Function('exports', outputText)(moduleExports);

            const result = moduleExports.stringifyPrimitiveParameters?.(
                { count: 1, flag: false, empty: null, name: 'x', other: 2 },
                ['count', 'flag', 'empty', 'missing', 'toString', 'constructor']
            );

            expect(result).toEqual({ count: '1', flag: 'false', empty: null, name: 'x', other: 2 });
            expect(Object.keys(result ?? {})).toEqual(['count', 'flag', 'empty', 'name', 'other']);
        });

        it('string converts a parameter typed with a chain of aliases', async () => {
            const { player } = await readTypeScript('string', {
                eventsPath: ALIAS_CHAIN_EVENTS_PATH,
            });
            expect(player).toContain(
                "_stringifyPrimitiveParameters(enhancedParams, ['itemsCount'])"
            );
        });

        it.each<Mode>([undefined, 'as-is'])('%s does not add conversion', async (mode) => {
            const { main, player } = await readTypeScript(mode);
            expect(main).not.toContain('stringifyPrimitiveParameters');
            expect(player).not.toContain('stringifyPrimitiveParameters');
        });
    });
});
