import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import BackButton from "@/components/Button/BackButton";
import { FeedbackModal } from "@/components/Modal/FeedbackModal";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { getCurrentCustomer } from "@/services/authService";
import { syncCustomerProfile } from "@/helper/customerProfile";
import {
  getSavedPaymentCardForEditing,
  savePaymentCard,
} from "@/services/paymentService";
import { router, useFocusEffect } from "expo-router";
import { CreditCard, ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type CardInputProps = {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (value: string) => void;
  keyboardType?: "default" | "number-pad";
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
};

function CardInput({
  label,
  value,
  placeholder,
  onChangeText,
  keyboardType = "default",
  onFocus,
  onBlur,
  className,
}: CardInputProps) {
  return (
    <View className={`gap-2 ${className ?? ""}`}>
      <Text className="ml-2 text-sm font-inter-bold text-black">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#817B73"
        keyboardType={keyboardType}
        onFocus={onFocus}
        onBlur={onBlur}
        className="h-14 rounded-2xl bg-gray-100 px-4 text-black"
      />
    </View>
  );
}

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export default function LinkCardScreen() {
  const [cardNumber, setCardNumber] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [isBackVisible, setIsBackVisible] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [isLoadingCard, setIsLoadingCard] = useState(true);
  const [hasSavedCard, setHasSavedCard] = useState(false);
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [progress] = useState(() => new Animated.Value(0));
  const [flipProgress] = useState(() => new Animated.Value(0));

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoadingCard(true);
      getSavedPaymentCardForEditing()
        .then((savedCard) => {
          if (!active || !savedCard) return;
          setHasSavedCard(true);
          setCardNumber(formatCardNumber(savedCard.cardNumber));
          setCardholder(savedCard.cardholder);
          setExpiry(savedCard.expiry);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar o cartão salvo.",
            );
          }
        })
        .finally(() => {
          if (active) setIsLoadingCard(false);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  useEffect(() => {
    Animated.timing(flipProgress, {
      toValue: isBackVisible ? 1 : 0,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [flipProgress, isBackVisible]);

  const frontRotation = flipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  const backRotation = flipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });
  const frontOpacity = flipProgress.interpolate({
    inputRange: [0, 0.499, 0.5, 1],
    outputRange: [1, 1, 0, 0],
  });
  const backOpacity = flipProgress.interpolate({
    inputRange: [0, 0.499, 0.5, 1],
    outputRange: [0, 0, 1, 1],
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });
  const digits = cardNumber.replace(/\D/g, "");
  const expiryDigits = expiry.replace(/\D/g, "");
  const displayedNumber =
    cardNumber || "•••• •••• •••• ••••";
  const displayedExpiry =
    expiryDigits.length >= 3
      ? `${expiryDigits.slice(0, 2)}/${expiryDigits.slice(2, 4)}`
      : expiry || "MM/AA";
  const brand = digits.startsWith("4")
    ? "VISA"
    : digits.startsWith("5") || digits.startsWith("2")
      ? "MASTERCARD"
      : "CARTÃO";

  const handleExpiryChange = (value: string) => {
    const valueDigits = value.replace(/\D/g, "").slice(0, 4);
    setExpiry(
      valueDigits.length > 2
        ? `${valueDigits.slice(0, 2)}/${valueDigits.slice(2)}`
        : valueDigits,
    );
    setErrorMessage("");
  };

  const handleLinkCard = () => {
    const month = Number(expiryDigits.slice(0, 2));
    const year = Number(expiryDigits.slice(2, 4));
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    const isExpired =
      year < currentYear || (year === currentYear && month < currentMonth);
    if (
      digits.length !== 16 ||
      !cardholder.trim() ||
      expiryDigits.length !== 4 ||
      month < 1 ||
      month > 12 ||
      isExpired ||
      cvv.length < 3
    ) {
      setErrorMessage("Confira os dados do cartão antes de continuar.");
      return;
    }

    Keyboard.dismiss();
    setErrorMessage("");
    setIsLinking(true);
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 2200,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;
      void savePaymentCard({
        cardNumber: digits,
        cardholder,
        expiry: `${expiryDigits.slice(0, 2)}/${expiryDigits.slice(2, 4)}`,
        brand,
        lastFour: digits.slice(-4),
      })
        .then(async () => {
          const customer = await getCurrentCustomer();
          if (!customer) throw new Error("Nenhuma sessão ativa.");
          syncCustomerProfile(customer);
          setCvv("");
          setHasSavedCard(true);
          setIsLinking(false);
          setFeedbackVisible(true);
        })
        .catch((error: unknown) => {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível salvar o cartão.",
          );
          setIsLinking(false);
        });
    });
  };

  const closeSuccessFeedback = () => {
    setFeedbackVisible(false);
    router.back();
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-14">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-gray-100 dark:border-0 dark:bg-gray-100"
        />
        <Text className="font-righteous text-[28px]">
          {hasSavedCard ? "Alterar cartão" : "Vincular cartão"}
        </Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        <AnimatedBox animation="slide-up" duration={350} delay={0}>
          <View className="mb-6 mt-3 h-[210px]">
            <Animated.View
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                backfaceVisibility: "hidden",
                opacity: frontOpacity,
                transform: [
                  { perspective: 1000 },
                  { rotateY: frontRotation },
                ],
              }}
            >
              <View className="h-full justify-between rounded-[24px] bg-[#17191F] p-5">
                <View className="flex-row items-start justify-between">
                  <View className="h-9 w-12 rounded-lg border border-white/20 bg-[#D9B76E]" />
                  <Text className="font-inter-bold text-sm tracking-[2px] text-white">
                    {brand}
                  </Text>
                </View>
                <Text className="text-[20px] tracking-[2px] text-white">
                  {displayedNumber}
                </Text>
                <View className="flex-row items-end justify-between">
                  <View className="flex-1">
                    <Text className="text-[9px] uppercase text-white/55">
                      Titular
                    </Text>
                    <Text
                      numberOfLines={1}
                      className="mt-1 text-sm font-inter-bold uppercase text-white"
                    >
                      {cardholder || "NOME NO CARTÃO"}
                    </Text>
                  </View>
                  <View className="ml-3">
                    <Text className="text-[9px] uppercase text-white/55">
                      Validade
                    </Text>
                    <Text className="mt-1 text-sm font-inter-bold text-white">
                      {displayedExpiry}
                    </Text>
                  </View>
                </View>
              </View>
            </Animated.View>
            <Animated.View
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                backfaceVisibility: "hidden",
                opacity: backOpacity,
                transform: [
                  { perspective: 1000 },
                  { rotateY: backRotation },
                ],
              }}
            >
              <View className="h-full overflow-hidden rounded-[24px] bg-[#17191F] pt-6">
                <View className="h-11 bg-black" />
                <View className="mx-5 mt-5 h-10 items-end justify-center rounded-md bg-white/80 px-3">
                  <Text className="font-inter-bold tracking-[2px] text-black">
                    {cvv ? "•".repeat(cvv.length) : "•••"}
                  </Text>
                </View>
                <Text className="mx-5 mt-4 text-right text-xs font-inter-bold text-white/70">
                  {brand}
                </Text>
              </View>
            </Animated.View>
          </View>
        </AnimatedBox>

        {isLoadingCard ? (
          <View className="gap-4">
            {[0, 1].map((field) => (
              <View key={field} className="gap-2">
                <Skeleton className="ml-2 h-4 w-28" />
                <Skeleton className="h-14 w-full rounded-2xl" />
              </View>
            ))}
            <View className="flex-row gap-3">
              {[0, 1].map((field) => (
                <View key={field} className="flex-1 gap-2">
                  <Skeleton className="ml-2 h-4 w-16" />
                  <Skeleton className="h-14 w-full rounded-2xl" />
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View className="gap-4">
            <CardInput
              label="Número do cartão"
              value={cardNumber}
              placeholder="0000 0000 0000 0000"
              keyboardType="number-pad"
              onChangeText={(value) => {
                setCardNumber(formatCardNumber(value));
                setErrorMessage("");
              }}
            />
            <CardInput
              label="Nome no cartão"
              value={cardholder}
              placeholder="Como aparece no cartão"
              onChangeText={(value) => {
                setCardholder(value);
                setErrorMessage("");
              }}
            />
            <View className="flex-row gap-3">
              <CardInput
                label="Validade"
                value={expiry}
                placeholder="MM/AA"
                keyboardType="number-pad"
                onChangeText={handleExpiryChange}
                className="flex-1"
              />
              <CardInput
                label="CVV"
                value={cvv}
                placeholder="•••"
                keyboardType="number-pad"
                onChangeText={(value) => {
                  setCvv(value.replace(/\D/g, "").slice(0, 4));
                  setErrorMessage("");
                }}
                onFocus={() => setIsBackVisible(true)}
                onBlur={() => setIsBackVisible(false)}
                className="flex-1"
              />
            </View>
          </View>
        )}

        {errorMessage ? (
          <Text className="mt-3 text-sm text-red-600">{errorMessage}</Text>
        ) : null}
        {isLoadingCard ? (
          <Skeleton className="mt-6 h-14 w-full rounded-full" />
        ) : isLinking ? (
          <View className="mt-6">
            <View className="mb-2 flex-row items-center gap-2">
              <ActivityIndicator size="small" color="#E4412A" />
              <Text className="text-sm font-inter-bold text-black">
                Verificando conexão segura...
              </Text>
            </View>
            <View className="h-2 overflow-hidden rounded-full bg-gray-100">
              <Animated.View
                className="h-full rounded-full bg-[#E4412A]"
                style={{ width: progressWidth }}
              />
            </View>
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleLinkCard}
            className="mt-6 h-14 flex-row items-center justify-center gap-2 rounded-full bg-[#E4412A]"
            accessibilityRole="button"
          >
            <ShieldCheck size={18} color="#fff" />
            <Text className="font-inter-bold text-white">
              {hasSavedCard ? "Salvar alterações" : "Vincular cartão"}
            </Text>
          </TouchableOpacity>
        )}
        <View className="mt-4 flex-row items-center justify-center gap-2">
          <CreditCard size={14} color="#817B73" />
          <Text className="text-center text-xs text-black/50">
            Somente para cartões de teste: número e validade são salvos neste aparelho. O CVV nunca é armazenado.
          </Text>
        </View>
      </ScrollView>
      <FeedbackModal
        visible={feedbackVisible}
        status="success"
        title="Cartão vinculado!"
        message="Seu cartão foi adicionado com segurança à sua conta."
        actionLabel="Voltar às configurações"
        onClose={closeSuccessFeedback}
        onPress={closeSuccessFeedback}
        showCloseButton={false}
      />
    </KeyboardAvoidingView>
  );
}
