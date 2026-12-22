import { ScrollView } from "react-native";
import { LoyaltyCard } from "./components/LoyaltyCard";
import { ProfileHeader } from "./components/ProfileHeader";
import { RecentOrdersSection } from "./components/RecentOrdersSection";
import { ProfileStats } from "./components/ProfileStats";
import { SavedPaymentCardSection } from "./components/SavedPaymentCardSection";

export default function ProfileScreen() {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      className="flex-1 bg-white"
      contentContainerStyle={{ paddingBottom: 110 }}
    >
      <ProfileHeader />
      <LoyaltyCard />
      <ProfileStats />
      <SavedPaymentCardSection />
      <RecentOrdersSection />
    </ScrollView>
  );
}
