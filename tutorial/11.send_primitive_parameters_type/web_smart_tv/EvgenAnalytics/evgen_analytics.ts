/**
 *  AUTO-GENERATED FILE. DO NOT MODIFY
 *  This class was automatically generated.
 */
// eslint-disable

export interface EvgenAnalyticsTracker {
    trackEvent<Event extends string, Params extends Record<string, any>>(event: Event, parameters: Params): void
}

export interface EvgenAnalyticsGlobalParamsProvider {
    getGlobalParams(): GlobalParams;
}

export interface EvgenAnalyticsPlatformParamsProvider {
    getPlatformParams(): PlatformParams;
}

export interface MetaParams<I extends Record<string, any>> {
    event:  {
        version: number
    }
    interfaces: I    
}

export function makeMetaParams(eventVersion: number, interfaces = {}): MetaParams<typeof interfaces>  {
    return {
        event: {
            version: eventVersion
        },
        interfaces,
    }
}

/**
 * 0. isLoggedIn - Авторизован ли пользователь
 * 1. screenWidth - Ширина экрана
 * 2. userId - Строки не преобразуются ни в одном режиме
 */
interface GlobalParams {
    isLoggedIn: boolean
    screenWidth: number
    userId: string
}

/**
 * 0. pictureInPicture - Включён ли режим «картинка в картинке»
 */
interface PlatformParams {
    pictureInPicture: boolean
}

export interface EvgenAnalytics {
    trackEvent: EvgenAnalyticsTracker['trackEvent']
}

export function stringifyPrimitiveParameters(
    parameters: Record<string, any>,
    keys: readonly string[]
): Record<string, any> {
    const result: Record<string, any> = { ...parameters };
    keys.forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(result, key)) {
            return;
        }
        const value = result[key];
        if (value !== undefined && value !== null) {
            result[key] = String(value);
        }
    });
    return result;
}

export function createEvgenAnalytics (
    eventTracker: EvgenAnalyticsTracker,
    globalParamsProvider: EvgenAnalyticsGlobalParamsProvider,
    platformParamsProvider: EvgenAnalyticsPlatformParamsProvider
): EvgenAnalytics
{
    const trackEvent: EvgenAnalyticsTracker['trackEvent'] = (event, parameters) =>  {
        const mergedParameters =  {
            ...parameters,
            ...stringifyPrimitiveParameters(globalParamsProvider.getGlobalParams(), ['isLoggedIn', 'screenWidth']),
            ...stringifyPrimitiveParameters(platformParamsProvider.getPlatformParams(), ['pictureInPicture']),
        };
        eventTracker.trackEvent(event, mergedParameters);
    }
    return { trackEvent };
}
