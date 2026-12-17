// ignore_for_file: lines_longer_than_80_chars
// ignore_for_file: one_member_abstracts

// AUTO-GENERATED FILE. DO NOT MODIFY
// This class was automatically generated.

abstract interface class IEvgenAnalyticsTracker {
  void trackEvent(String event, Map<String, dynamic> parameters);
}

abstract interface class IEvgenAnalyticsGlobalParamsProvider {
  EvgenAnalyticsGlobalParams getGlobalParams();
}

abstract interface class IEvgenAnalyticsPlatformParamsProvider {
  EvgenAnalyticsPlatformParams getPlatformParams();
}

/// 0. isLoggedIn - Авторизован ли пользователь
/// 1. screenWidth - Ширина экрана
/// 2. userId - Строки не преобразуются ни в одном режиме
class EvgenAnalyticsGlobalParams {
  final Map<String, dynamic> parameters;

  EvgenAnalyticsGlobalParams({
    required bool isLoggedIn,
    required int screenWidth,
    required String userId,
  }) : parameters = {
          'isLoggedIn': isLoggedIn.toString(),
          'screenWidth': screenWidth.toString(),
          'userId': userId,
        };
}

/// 0. pictureInPicture - Включён ли режим «картинка в картинке»
class EvgenAnalyticsPlatformParams {
  final Map<String, dynamic> parameters;

  EvgenAnalyticsPlatformParams({
    required bool pictureInPicture,
  }) : parameters = {
          'pictureInPicture': pictureInPicture.toString(),
        };
}

class EvgenAnalytics {
  final IEvgenAnalyticsTracker eventTracker;
  final IEvgenAnalyticsGlobalParamsProvider globalParamsProvider;
  final IEvgenAnalyticsPlatformParamsProvider platformParamsProvider;

  EvgenAnalytics({
    required this.eventTracker,
    required this.globalParamsProvider,
    required this.platformParamsProvider,
  });

  void trackEvent(String event, Map<String, dynamic> parameters) {
    final mergedParameters = <String, dynamic>{
      ...parameters,
      ...globalParamsProvider.getGlobalParams().parameters,
      ...platformParamsProvider.getPlatformParams().parameters,
    };
    eventTracker.trackEvent(event, mergedParameters);
  }

  Map<String, dynamic> makeMeta(
    int eventVersion,
    Map<String, dynamic> interfaces,
  ) =>
      {
        'event': <String, dynamic> { 'version': eventVersion },
        'interfaces': interfaces,
      };

  ///  Событие с примитивными параметрами всех типов
  ///
  ///  1. position - Позиция воспроизведения
  ///  2. progress - Доля просмотренного
  ///  3. startedAt - Время начала воспроизведения
  ///  4. contentId - Строки не преобразуются
  ///  5. quality - Enum отправляется как и раньше
  ///  6. downloaded - Контент загружен локально
  ///  7. bitrate - Битрейт, если известен (optional — null остаётся null)
  void playerStarted({
    required int position,
    required double progress,
    required int startedAt,
    required String contentId,
    required PlayerStartedQuality quality,
    bool downloaded = false,
    int? bitrate,
  }) {
    final parameters = <String, dynamic>{
      'position': position.toString(),
      'progress': progress.toString(),
      'startedAt': startedAt.toString(),
      'contentId': contentId,
      'quality': quality.value,
      'downloaded': downloaded.toString(),
      'bitrate': bitrate?.toString(),
    };

    final interfacesDict = <String, dynamic>{};

    parameters['_meta'] = makeMeta(1, interfacesDict);
    trackEvent('Player.Started', parameters);
  }
}

enum PlayerStartedQuality {
  hd('hd'),
  sd('sd');

  final dynamic value;

  const PlayerStartedQuality(this.value);
}
