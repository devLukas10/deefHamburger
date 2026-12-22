import { create } from "zustand";

type ProfileState = {
  name: string;
  email: string;
  phone: string;
  address: string;
  paymentSummary: string;
  updateProfile: (details: Pick<ProfileState, "name" | "email" | "phone">) => void;
  updateAddress: (address: string) => void;
  updatePaymentSummary: (summary: string) => void;
};

export const useProfileStore = create<ProfileState>((set) => ({
  name: "Ana Souza",
  email: "ana.souza@email.com",
  phone: "+244 923 456 789",
  address: "Casa · Rua Augusta, 1520 · Apto 82",
  paymentSummary: "Express",
  updateProfile: ({ name, email, phone }) => set({ name, email, phone }),
  updateAddress: (address) => set({ address }),
  updatePaymentSummary: (paymentSummary) => set({ paymentSummary }),
}));
