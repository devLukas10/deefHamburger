import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { getCurrentHomeLocation } from "@/services/locationService";
import { LocateFixed, MapPin, X } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Props = {
  visible: boolean;
  initialAddress: string;
  onClose: () => void;
  onSave: (address: string) => void;
};

function getAddressParts(address: string) {
  const [, streetAndNumber = "", complement = ""] = address.split(" · ");
  const separator = streetAndNumber.lastIndexOf(",");

  return {
    street:
      separator >= 0
        ? streetAndNumber.slice(0, separator).trim()
        : streetAndNumber.trim(),
    number:
      separator >= 0 ? streetAndNumber.slice(separator + 1).trim() : "",
    complement: complement.trim(),
  };
}

function AddressField({
  label,
  value,
  onChangeText,
  className,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  className?: string;
}) {
  return (
    <View className={`gap-2 ${className ?? ""}`}>
      <Text className="ml-2 text-sm font-inter-bold text-black">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor="#817B73"
        className="h-14 rounded-2xl bg-gray-100 px-4 text-black"
      />
    </View>
  );
}

export function ProfileAddressModal({
  visible,
  initialAddress,
  onClose,
  onSave,
}: Props) {
  const initialParts = getAddressParts(initialAddress);
  const [street, setStreet] = useState(initialParts.street);
  const [number, setNumber] = useState(initialParts.number);
  const [complement, setComplement] = useState(initialParts.complement);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState(initialAddress);
  const [errorMessage, setErrorMessage] = useState("");

  const handleGetLocation = async () => {
    setErrorMessage("");
    setIsGettingLocation(true);
    try {
      const location = await getCurrentHomeLocation();
      if (location.address) {
        setStreet(location.address.street);
        setNumber(location.address.number);
        setComplement(location.address.complement);
        setLocationMessage(
          [
            location.address.neighborhood,
            location.address.city,
            location.address.state,
            location.address.postalCode,
          ]
            .filter(Boolean)
            .join(", ") || "Localização encontrada. Confira os campos abaixo.",
        );
      } else {
        setLocationMessage(
          "Localização obtida. O endereço detalhado não está disponível nesta plataforma.",
        );
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível buscar o endereço. Tente novamente.",
      );
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleSave = () => {
    if (!street.trim() || !number.trim()) {
      setErrorMessage("Informe a rua e o número do endereço.");
      return;
    }

    const formattedAddress = `Casa · ${street.trim()}, ${number.trim()}${
      complement.trim() ? ` · ${complement.trim()}` : ""
    }`;
    onSave(formattedAddress);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <AnimatedBox
          animation="slide-up"
          duration={250}
          delay={0}
          className="flex-1"
        >
          <View className="flex-1 bg-white">
            <View className="flex-row items-center justify-between px-5 pb-3 pt-14">
              <Text className="font-righteous text-[24px] text-black">
                Editar endereço
              </Text>
              <TouchableOpacity
                onPress={onClose}
                className="h-10 w-10 items-center justify-center rounded-full bg-gray-100"
                accessibilityRole="button"
                accessibilityLabel="Fechar edição de endereço"
              >
                <X size={20} color="#141414" />
              </TouchableOpacity>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              className="flex-1"
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingTop: 12,
                paddingBottom: 24,
              }}
            >
              <View className="mb-5 rounded-2xl bg-gray-100 p-4">
                <View className="flex-row items-start gap-3">
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <MapPin size={19} color="#E4412A" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-inter-bold text-[#141414]">
                      Localização da entrega
                    </Text>
                    <Text className="mt-1 text-sm leading-5 text-black/55">
                      {locationMessage || initialAddress}
                    </Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleGetLocation}
                disabled={isGettingLocation}
                className="mb-5 min-h-14 flex-row items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-4"
                accessibilityRole="button"
              >
                {isGettingLocation ? (
                  <ActivityIndicator color="#E4412A" />
                ) : (
                  <LocateFixed size={19} color="#E4412A" />
                )}
                <Text className="font-inter-bold text-primary">
                  {isGettingLocation ? "Buscando endereço..." : "Usar localização atual"}
                </Text>
              </TouchableOpacity>
              <AddressField
                label="Rua"
                value={street}
                onChangeText={(value) => {
                  setStreet(value);
                  setErrorMessage("");
                }}
              />
              <View className="mt-4 flex-row gap-3">
                <AddressField
                  label="Número"
                  value={number}
                  onChangeText={(value) => {
                    setNumber(value);
                    setErrorMessage("");
                  }}
                  className="flex-1"
                />
                <AddressField
                  label="Complemento"
                  value={complement}
                  onChangeText={setComplement}
                  className="flex-1"
                />
              </View>
              {errorMessage ? (
                <Text className="mt-3 text-sm text-red-600">
                  {errorMessage}
                </Text>
              ) : null}
            </ScrollView>
            <View className="px-5 pb-8 pt-3">
              <TouchableOpacity
                onPress={handleSave}
                className="h-14 items-center justify-center rounded-full bg-[#E4412A]"
                accessibilityRole="button"
              >
                <Text className="font-inter-bold text-white">
                  Salvar endereço
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </AnimatedBox>
      </KeyboardAvoidingView>
    </Modal>
  );
}
