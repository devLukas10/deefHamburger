import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Flame, Pencil, Settings } from "lucide-react-native";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { useState } from "react";
import { useProfileStore } from "@/store/profileStore";

export function ProfileHeader() {
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const name = useProfileStore((state) => state.name);
  const email = useProfileStore((state) => state.email);

  const handleChangeAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setAvatarUri(result.assets[0]?.uri ?? null);
      }
    } catch (error: unknown) {
      console.error("Failed to select profile avatar:", error);
      Alert.alert(
        "Não foi possível alterar a foto",
        "Tente novamente em alguns instantes.",
      );
    }
  };

  return (
    <View className="h-[300px] rounded-b-[32px] bg-[#141414] px-5 pt-14">
      <View className="flex-row items-center justify-between">
        <Text className="flex-1 font-righteous text-[22px] text-white">
          Meu perfil
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/settings")}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/10"
          accessibilityRole="button"
          accessibilityLabel="Configurações do perfil"
        >
          <Settings size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      <View className="mt-8 flex-row items-center gap-4">
        <View className="relative h-[68px] w-[68px]">
          {avatarUri ? (
            <Image
              source={{ uri: avatarUri }}
              style={{ width: 68, height: 68, borderRadius: 22 }}
              contentFit="cover"
            />
          ) : (
            <View className="h-full w-full items-center justify-center rounded-[22px] bg-[#E4412A]">
              <Text className="font-righteous text-[28px] text-white">AS</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={handleChangeAvatar}
            className="absolute -bottom-1 -right-1 h-7 w-7 items-center justify-center rounded-full border-2 border-[#141414] bg-white"
            accessibilityRole="button"
            accessibilityLabel="Alterar foto do perfil"
          >
            <Pencil size={13} color="#141414" />
          </TouchableOpacity>
        </View>
        <View>
          <Text className="text-xl font-inter-bold text-white">{name}</Text>
          <Text className="mt-1 text-[13px] text-white/60">{email}</Text>
          <View className="mt-2 flex-row items-center gap-1 self-start rounded-full bg-[#FFC531]/15 px-3 py-1">
            <Flame size={12} color="#FFC531" />
            <Text className="text-[11px] font-inter-bold text-[#FFC531]">
              NÍVEL CHAMA
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
