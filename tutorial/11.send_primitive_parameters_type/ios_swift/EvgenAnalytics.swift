/**
 *  AUTO-GENERATED FILE. DO NOT MODIFY
 *  This class was automatically generated.
 */

import Foundation

public protocol EvgenAnalyticsTracker {
    func trackEvent(_ event: String, withOptions options: [String: Any])
}

public protocol EvgenAnalyticsGlobalParamsProvider: AnyObject {
    func getGlobalParams() -> EvgenAnalyticsGlobalParams
}

public protocol EvgenAnalyticsPlatformParamsProvider: AnyObject {
    func getPlatformParams() -> EvgenAnalyticsPlatformParams
}

/**
 * 0. isLoggedIn - Авторизован ли пользователь
 * 1. screenWidth - Ширина экрана
 * 2. userId - Строки не преобразуются ни в одном режиме
 */
public struct EvgenAnalyticsGlobalParams {
    public var isLoggedIn: Bool
    public var screenWidth: Int
    public var userId: String

    public func makeOptions() -> [String: Any] {
        var options = [String: Any](minimumCapacity: 3)
        options["isLoggedIn"] = "\(isLoggedIn)"
        options["screenWidth"] = "\(screenWidth)"
        options["userId"] = userId
        return options
    }

    public init(isLoggedIn: Bool, screenWidth: Int, userId: String) {
        self.isLoggedIn = isLoggedIn
        self.screenWidth = screenWidth
        self.userId = userId
    }
}

/**
 * 0. pictureInPicture - Включён ли режим «картинка в картинке»
 */
public struct EvgenAnalyticsPlatformParams {
    public var pictureInPicture: Bool
    
    public func makeOptions() -> [String: Any] {
        var options = [String: Any](minimumCapacity: 1)
        options["pictureInPicture"] = "\(pictureInPicture)"
        return options
    }
    
    public init(pictureInPicture: Bool) {
        self.pictureInPicture = pictureInPicture
    }
}

public final class EvgenAnalytics {
    public init(eventTracker: EvgenAnalyticsTracker, globalParamsProvider: EvgenAnalyticsGlobalParamsProvider, platformParamsProvider: EvgenAnalyticsPlatformParamsProvider) {
        self.eventTracker = eventTracker
        self.globalParamsProvider = globalParamsProvider
        self.platformParamsProvider = platformParamsProvider
    }
    
    private let eventTracker: EvgenAnalyticsTracker
    private let globalParamsProvider: EvgenAnalyticsGlobalParamsProvider
    private let platformParamsProvider: EvgenAnalyticsPlatformParamsProvider
    
    private func trackEvent(_ event: String, withOptions mergedOptions: inout [String: Any]) {
        let globalParams = globalParamsProvider.getGlobalParams()
        for (key, value) in globalParams.makeOptions() {
            assert(mergedOptions[key] == nil, "Global parameter conflicts with event parameter: \(key). Will be overwritten.")
            mergedOptions[key] = value
        }
        let platformParams = platformParamsProvider.getPlatformParams()
        for (key, value) in platformParams.makeOptions() {
            assert(mergedOptions[key] == nil, "Platform parameter conflicts with event parameter: \(key). Will be overwritten.")
            mergedOptions[key] = value
        }
        eventTracker.trackEvent(event, withOptions: mergedOptions)
    }
    
    private func makeMeta(_ event_version: Int, interfaces: [String: Any]) -> [String: Any] {
        var metaDict = [String: Any](minimumCapacity: 1 + 1)
        var eventDict = [String: Any](minimumCapacity: 1)
        eventDict["version"] = event_version
        metaDict["event"] = eventDict
        metaDict["interfaces"] = interfaces
        return metaDict
    }
    
    public enum PlayerStartedQuality: String {
        case hd = "hd"
        case sd = "sd"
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
    public func playerStarted(position: Int, progress: Double, startedAt: Double, contentId: String, quality: PlayerStartedQuality, downloaded: Bool = false, bitrate: Int? = nil) {
        var options = [String: Any](minimumCapacity: 11 + 1)
        options["position"] = "\(position)"
        options["progress"] = "\(progress)"
        options["startedAt"] = "\(startedAt)"
        options["contentId"] = contentId
        options["quality"] = quality.rawValue
        options["downloaded"] = "\(downloaded)"
        options["bitrate"] = bitrate.map { "\($0)" } ?? NSNull()
        let interfacesDict = [String: Any](minimumCapacity: 0)
        let _meta = makeMeta(1, interfaces: interfacesDict)
        options["_meta"] = _meta
        trackEvent("Player.Started", withOptions: &options)
    }

}
