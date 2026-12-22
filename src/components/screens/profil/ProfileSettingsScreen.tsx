import BackButton from "@/components/Button/BackButton";
import { CreditCard, MapPin, UserRound } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { ProfileAddressModal } from "./components/ProfileAddressModal";
import { ProfileLogoutButton } from "./components/ProfileLogoutButton";
import { ProfileMenuSection } from "./components/ProfileMenuSection";
import { ProfilePersonalDataModal } from "./components/ProfilePersonalDataModal";
import { ProfilePreferences } from "./components/ProfilePreferences";
import { useProfileStore } from "@/store/profileStore";
import { syncCustomerProfile } from "@/helper/customerProfile";
import { updateCurrentCustomer } from "@/services/authService";
import Toast from "react-native-toast-message";

export default function ProfileSettingsScreen() {
  const params = useLocalSearchParams<{ editAddress?: string }>();
  const shouldEditAddress = params.editAddress === "1";
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [personalDataModalVisible, setPersonalDataModalVisible] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const name = useProfileStore((state) => state.name);
  const email = useProfileStore((state) => state.email);
  const phone = useProfileStore((state) => state.phone);
  const address = useProfileStore((state) => state.address);
  const paymentSummary = useProfileStore((state) => state.paymentSummary);

  const saveAddress = async (value: string) => {
    setErrorMessage("");
    try {
      const customer = await updateCurrentCustomer({ address: value });
      syncCustomerProfile(customer);
      setAddressModalVisible(false);
      if (shouldEditAddress) router.setParams({ editAddress: undefined });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Endereço não salvo",
        text2:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar o endereço.",
      });
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar o endereço.",
      );
    }
  };

  const savePersonalData = async (details: {
    name: string;
    email: string;
    phone: string;
  }) => {
    setErrorMessage("");
    try {
      const customer = await updateCurrentCustomer(details);
      syncCustomerProfile(customer);
      setPersonalDataModalVisible(false);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Dados não salvos",
        text2:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar os dados pessoais.",
      });
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar os dados pessoais.",
      );
    }
  };

  const closeAddressEditor = () => {
    setAddressModalVisible(false);
    if (shouldEditAddress) router.setParams({ editAddress: undefined });
  };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-14">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-gray-100 dark:border-0 dark:bg-gray-100"
        />
        <Text className="font-righteous text-[28px]">Configurações</Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {errorMessage ? (
          <Text className="mx-5 mt-3 text-sm text-red-600">
            {errorMessage}
          </Text>
        ) : null}
        <ProfileMenuSection
          title="Conta"
          items={[
            {
              icon: <MapPin size={17} />,
              title: "Endereços",
              subtitle: address,
              onPress: () => setAddressModalVisible(true),
            },
            {
              icon: <CreditCard size={17} />,
              title: "Pagamentos",
              subtitle: paymentSummary,
              onPress: () => router.push("/link-card"),
            },
            {
              icon: <UserRound size={17} />,
              title: "Dados pessoais",
              subtitle: "Nome, e-mail e celular",
              onPress: () => setPersonalDataModalVisible(true),
            },
          ]}
        />
        <ProfilePreferences />
        <View className="h-20" />
        <ProfileLogoutButton />
      </ScrollView>
      {addressModalVisible || shouldEditAddress ? (
        <ProfileAddressModal
          visible
          initialAddress={address}
          onClose={closeAddressEditor}
          onSave={(value) => void saveAddress(value)}
        />
      ) : null}
      {personalDataModalVisible ? (
        <ProfilePersonalDataModal
          visible
          initialData={{ name, email, phone }}
          onClose={() => setPersonalDataModalVisible(false)}
          onSave={(details) => void savePersonalData(details)}
        />
      ) : null}
    </View>
  );
}
