import * as Location from "expo-location";
import { Platform } from "react-native";

export type HomeAddress = {
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
};

export type HomeLocation = {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  address: HomeAddress | null;
};

export async function getCurrentHomeLocation(): Promise<HomeLocation> {
  if (Platform.OS !== "web") {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      throw new Error(
        permission.canAskAgain
          ? "Permita o acesso à localização para buscar seu endereço."
          : "A permissão de localização está desativada. Ative-a nos ajustes do aplicativo.",
      );
    }
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const coordinates = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };

  if (Platform.OS === "web") {
    return { coordinates, address: null };
  }

  const [result] = await Location.reverseGeocodeAsync(coordinates);

  if (!result) {
    throw new Error("Não foi possível buscar um endereço para esta localização.");
  }

  const address: HomeAddress = {
    street: result.street ?? "",
    number: result.streetNumber ?? "",
    complement: "",
    neighborhood: result.district ?? result.subregion ?? "",
    city: result.city ?? "",
    state: result.region ?? "",
    postalCode: result.postalCode ?? "",
  };

  if (!Object.values(address).some((value) => value.trim().length > 0)) {
    throw new Error("Não foi possível encontrar um endereço para esta localização.");
  }

  return { coordinates, address };
}
