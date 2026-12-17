/**
 *  AUTO-GENERATED FILE. DO NOT MODIFY
 *  This class was automatically generated.
 */
// eslint-disable

import { type EvgenAnalytics } from './evgen_analytics'
import { makeMetaParams } from './evgen_analytics'
import { stringifyPrimitiveParameters as _stringifyPrimitiveParameters } from './evgen_analytics'


export enum PlayerStartedQuality {
    Hd = 'hd',
    Sd = 'sd',
}

/**
 *  Событие с примитивными параметрами всех типов
 *
 *  1. position - Позиция воспроизведения
 *  2. progress - Доля просмотренного
 *  3. startedAt - Время начала воспроизведения
 *  4. contentId - Строки не преобразуются
 *  5. quality - Enum отправляется как и раньше
 *  6. downloaded - Контент загружен локально
 *  7. bitrate - Битрейт, если известен (optional — null остаётся null)
 */
export type PlayerStartedParameters = {
    position: number;
    progress: number;
    startedAt: number;
    contentId: string;
    quality: PlayerStartedQuality;
    downloaded?: boolean;
    bitrate?: number;
};
export function playerStarted (
    evgen_analytics: EvgenAnalytics,
    parameters: PlayerStartedParameters
) {
    const {
        downloaded = false,
        bitrate = undefined,
    } = parameters;


    const _meta = makeMetaParams(1)
    const enhancedParams = {...parameters, downloaded, bitrate, _meta}
    evgen_analytics.trackEvent("Player.Started", _stringifyPrimitiveParameters(enhancedParams, ['position', 'progress', 'startedAt', 'downloaded', 'bitrate']));
}

