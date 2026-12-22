import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { InputGroup } from "@/components/Input/Input";
import { syncCustomerProfile } from "@/helper/customerProfile";
import { registerCustomer } from "@/services/authService";
import {
  getCurrentHomeLocation,
  type HomeLocation,
} from "@/services/locationService";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  LocateFixed,
  Mail,
  MapPin,
  UserRound,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

type SignupStep = 0 | 1 | 2;

const stepTitles = ["Seus dados", "Onde você mora?", "Crie sua senha"] as const;
const stepDescriptions = [
  "Informe seu nome e e-mail para completar seu cadastro.",
  "Use o GPS para buscar seu endereço e confirmar sua localização.",
  "Crie uma senha segura para acessar sua conta.",
] as const;

export default function SignUpBasicInfoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const phone = Array.isArray(params.phone) ? params.phone[0] : params.phone;
  const [step, setStep] = useState<SignupStep>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState<HomeLocation | null>(null);
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [formError, setFormError] = useState("");

  const handleGetLocation = async () => {
    setFormError("");
    setIsGettingLocation(true);
    try {
      const currentLocation = await getCurrentHomeLocation();
      setLocation(currentLocation);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível obter sua localização. Tente novamente.",
      );
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleContinue = async () => {
    setFormError("");
    if (step === 0) {
      if (!name.trim()) {
        setFormError("Informe seu nome para continuar.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setFormError("Informe um e-mail válido.");
        return;
      }
      setStep(1);
      return;
    }

    if (step === 1) {
      if (!location) {
        setFormError("Obtenha sua localização pelo GPS para continuar.");
        return;
      }
      setStep(2);
      return;
    }

    if (password.length < 8) {
      setFormError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    if (!phone) {
      setFormError("Confirme seu telefone pelo código enviado antes de continuar.");
      return;
    }

    const address = location?.address
      ? `Casa · ${[
          location.address.street,
          location.address.number,
          location.address.neighborhood,
          location.address.city,
          location.address.state,
          location.address.postalCode,
        ]
          .filter(Boolean)
          .join(", ")}`
      : location
        ? `Casa · Localização ${location.coordinates.latitude.toFixed(5)}, ${location.coordinates.longitude.toFixed(5)}`
        : "Casa · Endereço não informado";

    setIsLoading(true);
    try {
      const customer = await registerCustomer({
        name,
        email,
        phone,
        password,
        address,
        latitude: location?.coordinates.latitude ?? null,
        longitude: location?.coordinates.longitude ?? null,
      });
      syncCustomerProfile(customer);
      Toast.show({
        type: "success",
        text1: "Cadastro concluído",
        text2: "Sua conta está pronta para usar.",
      });
      router.replace("/(tabs)");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível criar sua conta. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step === 2 ? 1 : 0);
      setFormError("");
      return;
    }
    router.back();
  };

  const handleSkipLocation = () => {
    setFormError("");
    setStep(2);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View className="flex-1 bg-primary">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View className="min-h-[235px] px-5 pb-10 pt-14">
            <TouchableOpacity
              onPress={handleBack}
              className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <ChevronLeft size={22} color="#fff" />
            </TouchableOpacity>
            <AnimatedBox animation="slide-up" delay={100}>
              <Text className="mt-5 text-sm font-inter-bold text-white/75">
                ETAPA {step + 1} DE 3
              </Text>
              <Text className="mt-2 font-righteous text-[34px] leading-[39px] text-white">
                {stepTitles[step]}
              </Text>
              <Text className="mt-2 text-sm leading-5 text-white/85">
                {stepDescriptions[step]}
              </Text>
            </AnimatedBox>
          </View>

          <View className="flex-1 overflow-hidden rounded-t-2xl bg-white">
            <ScrollView
              showsVerticalScrollIndicator={false}
              className="flex-1"
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 24,
                paddingTop: 28,
                paddingBottom: 20,
              }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
            >
              {step === 0 ? (
                <AnimatedBox animation="slide-right" delay={180}>
                  <View className="gap-4">
                    <InputGroup.Input
                      label="Nome"
                      placeholder="Seu nome completo"
                      value={name}
                      onChangeText={(value) => {
                        setName(value);
                        setFormError("");
                      }}
                      autoComplete="name"
                      startElement={<UserRound size={18} color="#817B73" />}
                      className="h-14 rounded-2xl border-0 bg-gray-100 px-3"
                      inputStyle="w-[82%] px-1 py-0"
                    />
                    <InputGroup.Input
                      label="E-mail"
                      placeholder="voce@email.com"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        setFormError("");
                      }}
                      keyboardType="email-address"
                      autoComplete="email"
                      startElement={<Mail size={18} color="#817B73" />}
                      className="h-14 rounded-2xl border-0 bg-gray-100 px-3"
                      inputStyle="w-[82%] px-1 py-0"
                    />
                  </View>
                </AnimatedBox>
              ) : null}

              {step === 1 ? (
                <AnimatedBox animation="slide-right" delay={180}>
                  <View className="mb-5 rounded-2xl bg-gray-100 p-4">
                    <View className="flex-row items-start gap-3">
                      <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <MapPin size={19} color="#E4412A" />
                      </View>
                      <View className="flex-1">
                        <Text className="font-inter-bold text-[#141414]">
                          {location ? "Localização encontrada" : "Localização necessária"}
                        </Text>
                        <Text className="mt-1 text-sm leading-5 text-text-light">
                          {!location
                            ? "Busque seu endereço atual usando o GPS do aparelho."
                            : location.address
                              ? [
                                  location.address.street,
                                  location.address.number,
                                  location.address.neighborhood,
                                  location.address.city,
                                  location.address.state,
                                  location.address.postalCode,
                                ]
                                  .filter(Boolean)
                                  .join(", ")
                              : "Localização obtida. O endereço detalhado não está disponível na versão web."}
                        </Text>
                        {location ? (
                          <Text className="mt-2 text-xs text-text-light">
                            {location.coordinates.latitude.toFixed(5)},{" "}
                            {location.coordinates.longitude.toFixed(5)}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleGetLocation}
                    disabled={isGettingLocation}
                    className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-4"
                    accessibilityRole="button"
                  >
                    {isGettingLocation ? (
                      <ActivityIndicator color="#E4412A" />
                    ) : (
                      <LocateFixed size={19} color="#E4412A" />
                    )}
                    <Text className="font-inter-bold text-primary">
                      {isGettingLocation
                        ? "Buscando endereço..."
                        : location
                          ? "Atualizar localização"
                          : "Buscar endereço pelo GPS"}
                    </Text>
                  </TouchableOpacity>
                </AnimatedBox>
              ) : null}

              {step === 2 ? (
                <AnimatedBox animation="slide-right" delay={180}>
                  <InputGroup.Input
                    label="Senha"
                    placeholder="Mínimo de 8 caracteres"
                    value={password}
                    onChangeText={(value) => {
                      setPassword(value);
                      setFormError("");
                    }}
                    secureTextEntry={!isPasswordVisible}
                    autoComplete="new-password"
                    startElement={<KeyRound size={18} color="#817B73" />}
                    endElement={
                      <TouchableOpacity
                        onPress={() => setIsPasswordVisible((visible) => !visible)}
                        accessibilityRole="button"
                        accessibilityLabel={
                          isPasswordVisible ? "Ocultar senha" : "Mostrar senha"
                        }
                      >
                        {isPasswordVisible ? (
                          <EyeOff size={18} color="#817B73" />
                        ) : (
                          <Eye size={18} color="#817B73" />
                        )}
                      </TouchableOpacity>
                    }
                    className="h-14 rounded-2xl border-0 bg-gray-100 px-3"
                    inputStyle="w-[72%] px-1 py-0"
                  />
                </AnimatedBox>
              ) : null}

              {formError ? (
                <Text className="mt-3 text-sm text-red-600">{formError}</Text>
              ) : null}
            </ScrollView>

            <View className="px-6 pb-8 pt-3">
              <AnimatedBox animation="slide-up" delay={340}>
                <Button
                  onPress={handleContinue}
                  isLoading={isLoading}
                  disabled={isLoading}
                  loadingText="Finalizando..."
                  className="h-14 rounded-full bg-primary shadow-none"
                >
                  <Text className="font-inter-bold text-white">
                    {step === 2 ? "Finalizar cadastro" : "Continuar"}
                  </Text>
                </Button>
                {step === 1 ? (
                  <TouchableOpacity
                    onPress={handleSkipLocation}
                    className="mt-4 items-center py-2"
                    accessibilityRole="button"
                  >
                    <Text className="font-inter-bold text-primary">
                      Pular por enquanto
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </AnimatedBox>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}
