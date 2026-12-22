import { getCurrentCustomer } from "@/services/authService";
import { syncCustomerProfile } from "@/helper/customerProfile";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

const MINIMUM_LOADING_TIME_MS = 500;

export default function EntryScreen() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const loadingStartedAt = Date.now();
    let navigationTimeout: ReturnType<typeof setTimeout> | undefined;
    getCurrentCustomer()
      .then((customer) => {
        if (!active) return;
        navigationTimeout = setTimeout(() => {
          if (!active) return;
          if (customer) {
            syncCustomerProfile(customer);
            router.replace("/(tabs)");
          } else {
            router.replace("/onboarding");
          }
        }, Math.max(0, MINIMUM_LOADING_TIME_MS - (Date.now() - loadingStartedAt)));
      })
      .catch((error: unknown) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar sua sessão.",
        );
      });

    return () => {
      active = false;
      if (navigationTimeout) clearTimeout(navigationTimeout);
    };
  }, [attempt, router]);

  return (
    <View className="flex-1 items-center justify-center bg-white px-8">
      {errorMessage ? (
        <>
          <Text className="text-center text-sm text-red-600">
            {errorMessage}
          </Text>
          <TouchableOpacity
            onPress={() => {
              setErrorMessage("");
              setAttempt((value) => value + 1);
            }}
            className="mt-5 rounded-full bg-primary px-6 py-3"
            accessibilityRole="button"
          >
            <Text className="font-inter-bold text-white">Tentar novamente</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View className="w-full items-center">
          <Skeleton className="h-16 w-16 rounded-2xl" />
          <Skeleton className="mt-5 h-5 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
          <Skeleton className="mt-8 h-12 w-full rounded-full" />
        </View>
      )}
    </View>
  );
}
