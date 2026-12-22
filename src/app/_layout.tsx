import GlassToast from "@/components/Toast/GlassToast";
import { MiniCartBar } from "@/components/Cart/MiniCartBar";
import { OtpFlowProvider } from "@/context/OtpFlowContext";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import * as Notifications from "expo-notifications";
import {
  QueryClient,
  QueryClientProvider,
  onlineManager,
} from "@tanstack/react-query";
import { useFonts } from "expo-font";
import * as Network from "expo-network";
import { router, Stack, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import type { ToastConfig } from "react-native-toast-message";
import Toast from "react-native-toast-message";
import {
  getDestinationFromPush,
  recordNotificationFromPush,
} from "@/services/orderSimulationService";
import "../../global.css";

const toastConfig: ToastConfig = {
  success: (props) => <GlassToast {...props} />,
  error: (props) => <GlassToast {...props} />,
  info: (props) => <GlassToast {...props} />,
  "glass-success": (props) => <GlassToast {...props} />,
  "glass-error": (props) => <GlassToast {...props} />,
  "glass-info": (props) => <GlassToast {...props} />,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 3 * 60 * 1000,
      gcTime: 60 * 60 * 1000,
      networkMode: "offlineFirst",
      refetchOnReconnect: true,
    },
  },
});

onlineManager.setOnline(false);
onlineManager.setEventListener((setOnline) => {
  let receivedNetworkEvent = false;
  const updateOnlineStatus = (state: Network.NetworkState) => {
    receivedNetworkEvent = true;
    setOnline(state.isInternetReachable ?? state.isConnected ?? true);
  };
  const subscription = Network.addNetworkStateListener(updateOnlineStatus);

  void Network.getNetworkStateAsync()
    .then((state) => {
      if (!receivedNetworkEvent) {
        setOnline(state.isInternetReachable ?? state.isConnected ?? true);
      }
    })
    .catch((error: unknown) => {
      if (!receivedNetworkEvent) {
        console.error("Failed to check network connectivity:", error);
        setOnline(false);
      }
    });

  return () => subscription.remove();
});

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const segments = useSegments();
  const isDarkHeaderRoute =
    segments[0] === "(auth)" ||
    (segments[0] === "(tabs)" && segments.length === 1);

  const [loaded, error] = useFonts({
    "Inter-Regular": require("@/assets/fonts/Inter_18pt-Regular.ttf"),
    "Inter-Medium": require("@/assets/fonts/Inter_18pt-Medium.ttf"),
    "Inter-Bold": require("@/assets/fonts/Inter_18pt-Bold.ttf"),
    "Inter-24pt-Bold": require("@/assets/fonts/Inter_24pt-Bold.ttf"),
    "Inter-24pt-BlackItalic": require("@/assets/fonts/Inter_24pt-BlackItalic.ttf"),
    "Inter-24pt-BoldItalic": require("@/assets/fonts/Inter_24pt-BoldItalic.ttf"),
    Righteous: require("@/assets/fonts/Righteous-Regular.ttf"),
  });

  useEffect(() => {
    const receivedSubscription =
      Notifications.addNotificationReceivedListener((notification) => {
        recordNotificationFromPush(
          notification.request.content.data,
        );
      });
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const destination = getDestinationFromPush(
          response.notification.request.content.data,
        );
        if (!destination) return;

        switch (destination) {
          case "/(tabs)/order":
            router.push("/(tabs)/order");
            break;
          case "/order-history":
            router.push("/order-history");
            break;
          case "/settings":
            router.push("/settings");
            break;
        }
      });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style={isDarkHeaderRoute ? "light" : "dark"} />
        <OtpFlowProvider>
          <BottomSheetModalProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: "slide_from_right",
              }}
            >
              <Stack.Screen
                name="(tabs)"
                options={{ gestureEnabled: false }}
              />
              <Stack.Screen
                name="checkout"
                options={{ gestureEnabled: false }}
              />
            </Stack>
            <MiniCartBar />
          </BottomSheetModalProvider>
        </OtpFlowProvider>
        <Toast config={toastConfig} topOffset={56} />
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
