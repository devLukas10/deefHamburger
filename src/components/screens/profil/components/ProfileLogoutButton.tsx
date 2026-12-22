import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { logoutCustomer } from "@/services/authService";
import { router } from "expo-router";
import { LogOut } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export function ProfileLogoutButton() {
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const confirmLogout = async () => {
    setIsLoggingOut(true);
    setErrorMessage("");
    try {
      await logoutCustomer();
      setConfirmationVisible(false);
      router.replace("/onboarding");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível encerrar a sessão.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setConfirmationVisible(true)}
        className="mx-5 mt-6 h-14 flex-row items-center justify-center gap-2 rounded-full border-[1.5px] border-[#E4412A]"
        accessibilityRole="button"
        accessibilityLabel="Sair da conta"
      >
        <LogOut size={18} color="#E4412A" />
        <Text className="text-[15px] font-inter-bold text-[#E4412A]">
          Sair da conta
        </Text>
      </TouchableOpacity>
      <Modal
        visible={confirmationVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmationVisible(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-6">
          <AnimatedBox
            animation="scale"
            duration={250}
            delay={0}
            className="w-full"
          >
            <View className="rounded-[24px] bg-white p-5">
              <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-[#E4412A]/10">
                <LogOut size={22} color="#E4412A" />
              </View>
              <Text className="font-righteous text-[24px] text-black">
                Sair da conta?
              </Text>
              <Text className="mt-2 text-sm leading-5 text-black/55">
                Tem certeza de que deseja encerrar sua sessão?
              </Text>
              {errorMessage ? (
                <Text className="mt-3 text-sm text-red-600">
                  {errorMessage}
                </Text>
              ) : null}
              <View className="mt-6 flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setConfirmationVisible(false)}
                  className="h-12 flex-1 items-center justify-center rounded-full bg-gray-100"
                  accessibilityRole="button"
                >
                  <Text className="text-sm font-inter-bold text-black">
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmLogout}
                  disabled={isLoggingOut}
                  className="h-12 flex-1 items-center justify-center rounded-full bg-[#E4412A]"
                  accessibilityRole="button"
                >
                  {isLoggingOut ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text className="text-sm font-inter-bold text-white">
                      Sair
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </AnimatedBox>
        </View>
      </Modal>
    </>
  );
}
