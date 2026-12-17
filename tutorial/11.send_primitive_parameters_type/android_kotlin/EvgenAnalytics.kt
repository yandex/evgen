/**
 * AUTO-GENERATED FILE. DO NOT MODIFY
 * This class was automatically generated.
 */
/* ktlint-disable */

import java.util.Collections

interface EvgenAnalyticsTracker {
    fun trackEvent(event: String, parameters: Map<String, Any?>)
}

interface EvgenAnalyticsGlobalParamsProvider {
    fun getGlobalParams(): EvgenAnalyticsGlobalParams
}

interface EvgenAnalyticsPlatformParamsProvider {
    fun getPlatformParams(): EvgenAnalyticsPlatformParams
}

/**
 * 0. isLoggedIn - Авторизован ли пользователь
 * 1. screenWidth - Ширина экрана
 * 2. userId - Строки не преобразуются ни в одном режиме
 */
class EvgenAnalyticsGlobalParams(
    private val isLoggedIn: Boolean,
    private val screenWidth: Int,
    private val userId: String,
) {
    internal fun writeAllTo(target: MutableMap<String, Any?>) {
        target["isLoggedIn"] = this.isLoggedIn.toString()
        target["screenWidth"] = this.screenWidth.toString()
        target["userId"] = this.userId
    }
}

/**
 * 0. pictureInPicture - Включён ли режим «картинка в картинке»
 */
class EvgenAnalyticsPlatformParams(
    private val pictureInPicture: Boolean,
) {
    internal fun writeAllTo(target: MutableMap<String, Any?>) {
        target["pictureInPicture"] = this.pictureInPicture.toString()
    }
}

class EvgenAnalytics(
    private val eventTracker: EvgenAnalyticsTracker,
    private val globalParamsProvider: EvgenAnalyticsGlobalParamsProvider,
    private val platformParamsProvider: EvgenAnalyticsPlatformParamsProvider,
) {
    private fun trackEvent(event: String, parameters: MutableMap<String, Any?>) {
        globalParamsProvider.getGlobalParams().writeAllTo(parameters)
        platformParamsProvider.getPlatformParams().writeAllTo(parameters)
        eventTracker.trackEvent(event, parameters)
    }

    private fun makeMeta(event_version: Int, interfaces: Map<String, Any>): Map<String, Any> {
        val metaDict = HashMap<String, Any>(3)
        val eventDict = Collections.singletonMap<String, Any>("version", event_version)
        metaDict["event"] = eventDict
        metaDict["interfaces"] = interfaces
        return metaDict
    }

    enum class PlayerStartedQuality(val eventValue: String) {
        Hd("hd"),
        Sd("sd"),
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
    fun playerStarted(
        position: Long,
        progress: Double,
        startedAt: Long,
        contentId: String,
        quality: PlayerStartedQuality,
        downloaded: Boolean = false,
        bitrate: Int? = null,
    ) {
        val parameters = HashMap<String, Any?>(16)
        parameters["position"] = position.toString()
        parameters["progress"] = progress.toString()
        parameters["startedAt"] = startedAt.toString()
        parameters["contentId"] = contentId
        parameters["quality"] = quality.eventValue
        parameters["downloaded"] = downloaded.toString()
        parameters["bitrate"] = bitrate?.toString()
        val interfacesDict = emptyMap<String, Any>()
        val _meta = makeMeta(1, interfacesDict)
        parameters["_meta"] = _meta
        trackEvent("Player.Started", parameters)
    }

}
