import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { X } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type ProfileData = {
  name: string;
  email: string;
  phone: string;
};

type Props = {
  visible: boolean;
  initialData: ProfileData;
  onClose: () => void;
  onSave: (data: ProfileData) => void;
};

export function ProfilePersonalDataModal({
  visible,
  initialData,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  const [phone, setPhone] = useState(initialData.phone);
  const [errorMessage, setErrorMessage] = useState("");

  const save = () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setErrorMessage("Preencha todos os campos para continuar.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Informe um e-mail válido.");
      return;
    }
    onSave({ name: name.trim(), email: email.trim(), phone: phone.trim() });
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
                Dados pessoais
              </Text>
              <TouchableOpacity
                onPress={onClose}
                className="h-10 w-10 items-center justify-center rounded-full bg-gray-100"
                accessibilityRole="button"
                accessibilityLabel="Fechar dados pessoais"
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
              {[
                {
                  label: "Nome",
                  value: name,
                  onChangeText: setName,
                  keyboardType: "default" as const,
                },
                {
                  label: "E-mail",
                  value: email,
                  onChangeText: setEmail,
                  keyboardType: "email-address" as const,
                },
                {
                  label: "Celular",
                  value: phone,
                  onChangeText: setPhone,
                  keyboardType: "phone-pad" as const,
                },
              ].map((field) => (
                <View key={field.label} className="mb-4 gap-2">
                  <Text className="ml-2 text-sm font-inter-bold text-black">
                    {field.label}
                  </Text>
                  <TextInput
                    value={field.value}
                    onChangeText={(value) => {
                      field.onChangeText(value);
                      setErrorMessage("");
                    }}
                    keyboardType={field.keyboardType}
                    autoCapitalize={field.label === "E-mail" ? "none" : "words"}
                    className="h-14 rounded-2xl bg-gray-100 px-4 text-black"
                  />
                </View>
              ))}
              {errorMessage ? (
                <Text className="mb-3 text-sm text-red-600">
                  {errorMessage}
                </Text>
              ) : null}
            </ScrollView>
            <View className="px-5 pb-8 pt-3">
              <TouchableOpacity
                onPress={save}
                className="h-14 items-center justify-center rounded-full bg-[#E4412A]"
                accessibilityRole="button"
              >
                <Text className="font-inter-bold text-white">Salvar dados</Text>
              </TouchableOpacity>
            </View>
          </View>
        </AnimatedBox>
      </KeyboardAvoidingView>
    </Modal>
  );
}
