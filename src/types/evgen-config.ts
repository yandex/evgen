export interface Config {
    code: Record<string, CodeConfig>;
    doc: Record<string, DocConfig>;
    options?: EvgenOptions;
}

export type CodeLanguage = 'kotlin' | 'swift' | 'type_script' | 'java' | 'dart' | 'c_sharp';

export type DocsType = 'txt' | 'md' | 'yaml';

export type MetaField = 'event' | 'interfaces';

export type CaseMode = 'snake' | 'camel' | 'pascal' | 'upper' | 'no';

export type SendPrimitiveParametersType = 'legacy' | 'string' | 'as-is';

export interface CodeConfig {
    platform: string;
    output_dir: string;
    language: CodeLanguage;
    class_name: string;
    package_name?: string;
    only_last_version?: boolean;
    split_by_namespace?: boolean;
    param_name_case?: CaseMode;
    template_dir?: string;
    disable_sending_meta?: boolean;
    meta_to_send?: MetaField[];
    not_send_null_parameters?: boolean;
    send_primitive_parameters_type?: SendPrimitiveParametersType;
    language_version?: string;
}

export interface DocConfig {
    extension: DocsType;
    output_dir: string;
    template_dir?: string;
    tag?: string;
}

interface EvgenOptions {
    /**
     * Keep order of fields included via '_included' field prefix.
     *
     * False (default) - Originally '_included' fields were before other fields in generated code and documentation. It was done for compatibility with previous version of EvGen
     * True - order according to yaml spec
     */
    keepParametersOrder?: boolean;
    /**
     * Disable sending _meta attribute in generated code.
     *
     * False (default) - _meta attribute is added to events with version and interfaces info
     * True - _meta attribute and makeMeta function are not generated
     *
     * Can be overridden per-platform in code config.
     */
    disable_sending_meta?: boolean;
    /**
     * Array of meta fields to include in _meta attribute.
     * Possible values: 'event', 'interfaces'
     * Default (undefined) - all fields are included: ['event', 'interfaces']
     *
     * Can be overridden per-platform in code config.
     * Note: doesn't work if disable_sending_meta is true
     */
    meta_to_send?: MetaField[];
    /**
     * When true, generated `trackEvent` drops parameters whose values are null (and `undefined` in TypeScript).
     * Default false — merged parameters are sent as-is.
     *
     * Can be overridden per-platform in code config.
     */
    not_send_null_parameters?: boolean;
    /**
     * How primitive parameters (Int, Long Int, Double, Bool, TimeMilliseconds) are passed to `trackEvent`.
     *
     * 'legacy' (default) - as before: conversion to string depends on language and parameter kind
     * 'string' - all primitive parameters are converted to strings (null stays null)
     * 'as-is' - all primitive parameters are passed without conversion
     *
     * Can be overridden per-platform in code config.
     */
    send_primitive_parameters_type?: SendPrimitiveParametersType;
}
