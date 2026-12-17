/**
 *  AUTO-GENERATED FILE. DO NOT MODIFY
 *  This class was automatically generated.
 */

package ru.yandex.kinopoisk;
import java.util.HashMap;
import java.util.Map;
import java.util.List;

public final class EvgenAnalytics {
    /**
     * 0. isLoggedIn - Авторизован ли пользователь
     * 1. screenWidth - Ширина экрана
     * 2. userId - Строки не преобразуются ни в одном режиме
     */
    public static final class GlobalParams {
        public boolean isLoggedIn;
        public int screenWidth;
        public String userId;
        public Map<String, Object> paramsMap;
        public GlobalParams(boolean isLoggedIn, int screenWidth, String userId) {
            this.isLoggedIn = isLoggedIn;
            this.screenWidth = screenWidth;
            this.userId = userId;
            Map<String, Object> params = new HashMap<>();
            params.put("isLoggedIn", String.valueOf(isLoggedIn));
            params.put("screenWidth", String.valueOf(screenWidth));
            params.put("userId", userId);
            this.paramsMap = params;
        }
    }
    
    /**
     * 0. pictureInPicture - Включён ли режим «картинка в картинке»
     */
    public static final class PlatformParams {
        public boolean pictureInPicture;
        public Map<String, Object> paramsMap;
        public PlatformParams(boolean pictureInPicture) {
            this.pictureInPicture = pictureInPicture;
            Map<String, Object> params = new HashMap<>();
            params.put("pictureInPicture", String.valueOf(pictureInPicture));
            this.paramsMap = params;
        }
    }
    
    public interface GlobalParamsProvider {
        GlobalParams getGlobalParams();
    }
    
    public interface PlatformParamsProvider {
        PlatformParams getPlatformParams();
    }
    
    public interface Tracker {
        void trackEvent(final String eventName, final Map<String, ?> parameters);
    }
    
    public EvgenAnalytics(Tracker tracker, GlobalParamsProvider globalParamsProvider, PlatformParamsProvider platformParamsProvider) {
        this.tracker = tracker;
        this.globalParamsProvider = globalParamsProvider;
        this.platformParamsProvider = platformParamsProvider;
    }
    
    private void trackEvent(String eventName, Map<String, ?> parameters) {
        Map<String, Object> mergedParams = new HashMap<>(parameters);
        mergedParams.putAll(this.globalParamsProvider.getGlobalParams().paramsMap);
        mergedParams.putAll(this.platformParamsProvider.getPlatformParams().paramsMap);
        this.tracker.trackEvent(eventName, mergedParams);
    }
    
    private Map<String, Object> makeMeta(int event_version, Map<String, ?> interfaces) {
        Map<String, Object> metaDict = new HashMap<>();
        Map<String, Object> eventDict = new HashMap<>();
        eventDict.put("version", event_version);
        metaDict.put("event", eventDict);
        metaDict.put("interfaces", interfaces);
        return metaDict;
    }
    
    private Tracker tracker;
    private GlobalParamsProvider globalParamsProvider;
    private PlatformParamsProvider platformParamsProvider;
    
    public enum PlayerStartedQuality {
        HD("hd"),
        SD("sd");
        public final String eventValue;
        PlayerStartedQuality(String eventValue) {
            this.eventValue = eventValue;
        }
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
    public void playerStarted(long position, double progress, long startedAt, String contentId, PlayerStartedQuality quality, boolean downloaded, Integer bitrate) {
        Map<String, Object> params = new HashMap<>();
        params.put("position", String.valueOf(position));
        params.put("progress", String.valueOf(progress));
        params.put("startedAt", String.valueOf(startedAt));
        params.put("contentId", contentId);
        params.put("quality", quality.eventValue);
        params.put("downloaded", String.valueOf(downloaded));
        params.put("bitrate", java.util.Objects.toString(bitrate, null));
        Map<String, Object> interfacesDict = new HashMap<>();
        Map<String, Object> _meta = makeMeta(1, interfacesDict);
        params.put("_meta", _meta);
        trackEvent("Player.Started", params);
    }

}
