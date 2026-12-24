const APP_ENV =
  process.env.APP_ENV || process.env.EAS_BUILD_PROFILE || "production";

const IS_DEV =
  APP_ENV === "development" || APP_ENV === "dev" || APP_ENV === "build";
const IS_PREVIEW = APP_ENV === "preview";

const getAppName = () => {
  if (IS_DEV) return "Skibilibop (Dev)";
  if (IS_PREVIEW) return "Skibilibop (Preview)";
  return "Skibilibop";
};

const getUniqueIdentifier = () => {
  if (IS_DEV) return "fr.as2pick.skibilibop.dev";
  if (IS_PREVIEW) return "fr.as2pick.skibilibop.preview";
  return "fr.as2pick.skibilibop";
};

const getScheme = () => {
  if (IS_DEV) return "skibilibop-dev";
  if (IS_PREVIEW) return "skibilibop-preview";
  return "skibilibop";
};

export default {
  name: getAppName(),
  slug: "skibilibop",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: getScheme(),
  userInterfaceStyle: "automatic",
  ios: {
    icon: "./assets/expo.icon",
    bundleIdentifier: getUniqueIdentifier(),
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
    package: getUniqueIdentifier(),
    permissions: [
      "android.permission.ACCESS_COARSE_LOCATION",
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.ACCESS_BACKGROUND_LOCATION",
      "android.permission.RECEIVE_BOOT_COMPLETED",
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.FOREGROUND_SERVICE_LOCATION",
      "android.permission.POST_NOTIFICATIONS",
    ],
  },
  web: {
    output: "server",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#208AEF",
        image: "./assets/images/splash-icon.png",
        imageWidth: 76,
      },
    ],
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "Skibilibop utilise votre position pour afficher votre trace.",
        locationAlwaysAndWhenInUsePermission:
          "Skibilibop enregistre votre descente même écran éteint.",
        isIosBackgroundLocationEnabled: true,
        isAndroidBackgroundLocationEnabled: true,
        isAndroidForegroundServiceEnabled: true,
      },
    ],
    "expo-sqlite",
    "expo-status-bar",
    "expo-sharing",
    "expo-asset",
    "@maplibre/maplibre-react-native",
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {
      asyncRoutes: {
        web: true,
      },
    },
    eas: {
      projectId: "2d713a9a-bbe0-41dd-9f18-dbcf4201fc78",
    },
  },
  runtimeVersion: {
    policy: "appVersion",
  },
  updates: {
    url: "https://u.expo.dev/2d713a9a-bbe0-41dd-9f18-dbcf4201fc78",
  },
};
