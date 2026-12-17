/**
    AUTO-GENERATED FILE. DO NOT MODIFY
    This class was automatically generated.
*/

using System.Collections.Generic;

public class EvgenAnalytics {
    public EvgenAnalytics(
        ITracker eventTracker,
        IGlobalParamsProvider globalParamsProvider,
        IPlatformParamsProvider platformParamsProvider
    ) {
        _eventTracker = eventTracker;
        _globalParamsProvider = globalParamsProvider;
        _platformParamsProvider = platformParamsProvider;
    }

    private readonly ITracker _eventTracker;
    private readonly IGlobalParamsProvider _globalParamsProvider;
    private readonly IPlatformParamsProvider _platformParamsProvider;

    private void TrackEvent(string eventName, Dictionary<string, object> parameters) {
        var mergedParams = new Dictionary<string, object>(parameters);
        mergedParams.PutAll(_globalParamsProvider.GetGlobalParams().MakeParams());
        mergedParams.PutAll(_platformParamsProvider.GetPlatformParams().MakeParams());
        _eventTracker.TrackEvent(eventName, mergedParams);
    }

    private Dictionary<string, object> MakeMeta(int event_version, Dictionary<string, object> interfaces) {
        Dictionary<string, object>  metaDict = new Dictionary<string, object>();
        Dictionary<string, object> eventDict = new Dictionary<string, object>();
        eventDict.Add("version", event_version);
        metaDict.Add("event", eventDict);
        metaDict.Add("interfaces", interfaces);
        return metaDict;
    }

    public interface ITracker {
        void TrackEvent(string eventName, Dictionary<string, object> parameters);
    }

    public interface IGlobalParamsProvider {
        GlobalParams GetGlobalParams();
    }

    public interface IPlatformParamsProvider {
        PlatformParams GetPlatformParams();
    }

    /**
        0. isLoggedIn - Авторизован ли пользователь
        1. screenWidth - Ширина экрана
        2. userId - Строки не преобразуются ни в одном режиме
    */
    public class GlobalParams {
        public bool isLoggedIn;
        public int screenWidth;
        public string userId;

        public Dictionary<string, object> MakeParams() {
            var parameters = new Dictionary<string, object>();
            parameters.Add("isLoggedIn", isLoggedIn ? "true" : "false");
            parameters.Add("screenWidth", screenWidth.ToString(System.Globalization.CultureInfo.InvariantCulture));
            parameters.Add("userId", userId);
            return parameters;
        }

        public GlobalParams(isLoggedIn: bool, screenWidth: int, userId: string) {
            this.isLoggedIn = isLoggedIn
            this.screenWidth = screenWidth
            this.userId = userId
        }
    }

    /**
        0. pictureInPicture - Включён ли режим «картинка в картинке»
    */
    public class PlatformParams {
        public bool pictureInPicture;
        
        public Dictionary<string, object> MakeParams() {
            var parameters = new Dictionary<string, object>();
            parameters.Add("pictureInPicture", pictureInPicture ? "true" : "false");
            return parameters;
        }
        
        public PlatformParams(pictureInPicture: bool) {
            this.pictureInPicture = pictureInPicture
        }
    }

    public class PlayerStartedQuality {
        private PlayerStartedQuality(string value) { RawValue = value; }
        public string RawValue { get; private set; }
        public static PlayerStartedQuality HD { get { return new PlayerStartedQuality("hd"); } }
        public static PlayerStartedQuality SD { get { return new PlayerStartedQuality("sd"); } }
    }
    
    /**
        Событие с примитивными параметрами всех типов
    
        1. position - Позиция воспроизведения
        2. progress - Доля просмотренного
        3. startedAt - Время начала воспроизведения
        4. contentId - Строки не преобразуются
        5. quality - Enum отправляется как и раньше
        6. downloaded - Контент загружен локально
        7. bitrate - Битрейт, если известен (optional — null остаётся null)
    */
    public void PlayerStarted(
        long position,
        double progress,
        ulong startedAt,
        string contentId,
        PlayerStartedQuality quality,
        bool downloaded = false,
        int? bitrate = null
    ) {
        var parameters = new Dictionary<string, object>();
        parameters.Add("position", position.ToString(System.Globalization.CultureInfo.InvariantCulture));
        parameters.Add("progress", progress.ToString(System.Globalization.CultureInfo.InvariantCulture));
        parameters.Add("startedAt", startedAt.ToString(System.Globalization.CultureInfo.InvariantCulture));
        parameters.Add("contentId", contentId);
        parameters.Add("quality", quality.RawValue);
        parameters.Add("downloaded", downloaded ? "true" : "false");
        parameters.Add("bitrate", bitrate?.ToString(System.Globalization.CultureInfo.InvariantCulture));
        Dictionary<string, object> interfacesDict = new Dictionary<string, object>();
        var _meta = MakeMeta(1, interfacesDict);
        parameters.Add("_meta", _meta);
        TrackEvent("Player.Started", parameters);
    }

}
