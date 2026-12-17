import type { SendPrimitiveParametersType } from '../types/evgen-config';
import type { GlobalType } from '../types/parsed-types';
import { extractRef, isRef } from './ref';

export const SEND_PRIMITIVE_PARAMETERS_TYPES: readonly SendPrimitiveParametersType[] = [
    'legacy',
    'string',
    'as-is',
];

export const DEFAULT_SEND_PRIMITIVE_PARAMETERS_TYPE: SendPrimitiveParametersType = 'legacy';

const PRIMITIVE_TYPES: readonly unknown[] = [
    'Int',
    'Long Int',
    'Double',
    'Bool',
    'TimeMilliseconds',
];

export const resolveSendPrimitiveParametersType = (
    value: unknown,
    source: string
): SendPrimitiveParametersType | undefined => {
    if (value === undefined) {
        return undefined;
    }
    if (!SEND_PRIMITIVE_PARAMETERS_TYPES.includes(value as SendPrimitiveParametersType)) {
        throw new Error(
            `Unsupported ${source}: ${JSON.stringify(value)}. ` +
                `Expected one of: ${SEND_PRIMITIVE_PARAMETERS_TYPES.join(', ')}`
        );
    }
    return value as SendPrimitiveParametersType;
};

/**
 * Примитивный тип параметра: Int, Long Int, Double, Bool, TimeMilliseconds
 * или ссылка (`!ref`) на глобальный тип-алиас одного из них — тогда возвращается тип алиаса.
 * Цепочки алиасов (`Count -> BaseCount -> Int`) раскрываются до конечного типа.
 * Для Enum, Const, List, Dict и кастомных типов возвращает undefined.
 */
export const primitiveParameterType = (
    type: unknown,
    globalTypes: Record<string, GlobalType> = {}
): string | undefined => {
    const visited = new Set<string>();
    let resolvedType = type;
    while (isRef(resolvedType)) {
        const ref = extractRef(resolvedType);
        if (visited.has(ref)) {
            return undefined;
        }
        visited.add(ref);
        resolvedType = globalTypes[ref]?.type;
    }
    return PRIMITIVE_TYPES.includes(resolvedType) ? (resolvedType as string) : undefined;
};

export const isPrimitiveParameterType = (
    type: unknown,
    globalTypes?: Record<string, GlobalType>
): boolean => primitiveParameterType(type, globalTypes) !== undefined;

/**
 * Значение параметра в сгенерированном коде может быть null:
 * параметр optional или с `default_value: null`.
 * Параметры с ref-значением по умолчанию к этому моменту уже разрешены в `_name`.
 */
export const isNullableParameter = (parameter: {
    defaultValue?: unknown;
    optional?: boolean;
}): boolean =>
    !isRef(parameter.defaultValue) && (parameter.defaultValue === null || !!parameter.optional);
