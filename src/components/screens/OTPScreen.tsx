import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { useOtpFlow } from "@/context/OtpFlowContext";
import { useRouter } from "expo-router";
import { OtpInput } from "react-native-otp-entry";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const OTP_LENGTH = 6;
const PRIMARY_COLOR = "#F2541B";

function getPhoneFromOtpData(data: unknown): string | null {
  if (typeof data !== "object" || data === null || !("phone" in data)) {
    return null;
  }
  return typeof data.phone === "string" ? data.phone : null;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function OTPScreen() {
  const router = useRouter();
  const { flow, clearOtpFlow, restartOtpExpiry } = useOtpFlow();
  const isCompleting = useRef(false);
  const [code, setCode] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(
      0,
      Math.ceil(((flow?.expiresAt ?? Date.now()) - Date.now()) / 1000),
    ),
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const canConfirm = code.length === OTP_LENGTH && !isVerifying;

  const updateCode = (value: string) => {
    setCode(value.replace(/\D/g, "").slice(0, OTP_LENGTH));
    setErrorMessage("");
  };

  useEffect(() => {
    if (!flow && !isCompleting.current) {
      router.replace("/signup");
    }
  }, [flow, router]);

  useEffect(() => {
    if (!flow) return;

    const intervalId = setInterval(() => {
      setRemainingSeconds(
        Math.max(0, Math.ceil((flow.expiresAt - Date.now()) / 1000)),
      );
    }, 1000);
    return () => clearInterval(intervalId);
  }, [flow]);

  const handleConfirm = async () => {
    if (!flow) return;
    if (remainingSeconds <= 0) {
      setErrorMessage("Este código expirou. Solicite um novo código para continuar.");
      return;
    }
    if (code.length !== OTP_LENGTH) {
      setErrorMessage("Digite os seis dígitos do código.");
      return;
    }

    setIsVerifying(true);
    setErrorMessage("");
    try {
      const isCodeValid = await flow.confirmCode(code);
      if (!isCodeValid) {
        setErrorMessage("Código incorreto. Confira os dígitos e tente novamente.");
        return;
      }

      const destinationPath = flow.destinePath;
      const phone = getPhoneFromOtpData(flow.data);
      isCompleting.current = true;
      clearOtpFlow();
      if (
        destinationPath === "/(auth)/signup/basic-info" &&
        phone
      ) {
        router.replace({
          pathname: "/(auth)/signup/basic-info",
          params: { phone },
        });
      } else if (
        destinationPath === "/(auth)/reset-password/new-password" &&
        phone
      ) {
        router.replace({
          pathname: "/(auth)/reset-password/new-password",
          params: { phone },
        });
      } else if (flow.routeReplace) {
        router.replace(destinationPath);
      } else {
        router.push(destinationPath);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível confirmar o código. Tente novamente.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!flow || remainingSeconds > 0 || isResending) return;

    setIsResending(true);
    setErrorMessage("");
    try {
      await flow.resendCode();
      setCode("");
      const newExpiry = restartOtpExpiry();
      if (newExpiry === null) {
        setErrorMessage("A solicitação de código não está mais disponível.");
        return;
      }
      setRemainingSeconds(
        Math.max(0, Math.ceil((newExpiry - Date.now()) / 1000)),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível reenviar o código. Tente novamente.",
      );
    } finally {
      setIsResending(false);
    }
  };

  if (!flow) {
    return <View className="flex-1 bg-white" />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <AnimatedBox
        animation="slide-down"
        delay={100}
        className="min-h-[200px] bg-primary px-6 pb-5 pt-14"
      >
        <TouchableOpacity
          onPress={() => router.back()}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <ChevronLeft size={22} color="#fff" />
        </TouchableOpacity>
        <Text className="mt-6 font-righteous text-[38px] leading-[42px] text-white">
          Confirme seu número
        </Text>
      </AnimatedBox>

      <View
        className="flex-1 -mt-6 overflow-hidden rounded-t-2xl bg-white"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-base leading-6 text-[#29231F]">
            Use o código enviado para{" "}
            <Text className="font-inter-bold">{flow.destinationLabel}</Text>{" "}
            para verificar seu número.
          </Text>

          <OtpInput
            key={flow.expiresAt}
            numberOfDigits={OTP_LENGTH}
            type="numeric"
            autoFocus
            onTextChange={updateCode}
            onFilled={updateCode}
            focusColor={PRIMARY_COLOR}
            textInputProps={{
              accessibilityLabel: "Código de verificação",
              textContentType: "oneTimeCode",
              autoComplete: Platform.select({
                android: "sms-otp",
                default: "one-time-code",
              }),
            }}
            theme={{
              containerStyle: { marginTop: 28, gap: 8 },
              pinCodeContainerStyle: {
                flex: 1,
                height: 56,
                borderRadius: 14,
                borderColor: "#ECE7E0",
                backgroundColor: "#F8F5F0",
              },
              focusedPinCodeContainerStyle: {
                borderColor: PRIMARY_COLOR,
                borderWidth: 2,
              },
              filledPinCodeContainerStyle: {
                borderColor: PRIMARY_COLOR,
              },
              pinCodeTextStyle: {
                color: "#29231F",
                fontSize: 22,
                fontFamily: "Inter-Bold",
              },
            }}
          />

          {errorMessage ? (
            <Text className="mt-4 text-sm text-red-600">{errorMessage}</Text>
          ) : null}

          <TouchableOpacity
            onPress={handleResend}
            disabled={remainingSeconds > 0 || isResending}
            className="mx-auto mt-3 min-h-11 items-center justify-center px-4"
            accessibilityRole="button"
            accessibilityState={{
              disabled: remainingSeconds > 0 || isResending,
            }}
          >
            <Text
              className={`text-sm font-inter-bold ${
                remainingSeconds > 0 || isResending
                  ? "text-gray-400"
                  : "text-primary"
              }`}
            >
              {isResending
                ? "Reenviando código..."
                : remainingSeconds > 0
                ? `Reenviar código em ${formatTime(remainingSeconds)}`
                : "Reenviar código"}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        <AnimatedBox
          animation="slide-up"
          delay={350}
          className="px-6 pb-8 pt-3"
        >
          <Button
            onPress={handleConfirm}
            isLoading={isVerifying}
            disabled={!canConfirm}
            loadingText="Confirmando..."
            className={`h-14 rounded-full shadow-none ${
              canConfirm ? "bg-primary" : "bg-primary/50"
            }`}
          >
            <Text className="font-inter-bold text-white">Confirmar código</Text>
          </Button>
        </AnimatedBox>
      </View>
    </KeyboardAvoidingView>
  );
}
