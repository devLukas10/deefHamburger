import {
  Bell,
  ChevronDown,
  LayoutGrid,
  MapPin,
} from "lucide-react-native";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { useNotificationStore } from "@/store/notificationStore";
import { useProfileStore } from "@/store/profileStore";

export function HomeHeader() {
  const address = useProfileStore((state) => state.address);
  const displayAddress = address.split(" · ").slice(1).join(" · ") || address;
  const unreadCount = useNotificationStore((state) =>
    state.notifications.filter((notification) => !notification.isRead).length,
  );

  return (
    <View
      pointerEvents="box-none"
      className={""}
    >
      <View className="flex-row items-center justify-between">
        <TouchableOpacity className="h-11 w-11 items-center justify-center rounded-full bg-white/10">
          <LayoutGrid size={20} color="#fff" />
        </TouchableOpacity>
        <View className="min-w-0 flex-1 items-center px-2">
          <Text className="text-xs text-white/60">Entregar em</Text>
          <View className="mt-1 flex-row items-center gap-1">
            <MapPin size={16} color="#E4412A" />
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{ flexShrink: 1 }}
              className="text-[15px] font-inter-bold text-white"
            >
              {displayAddress}
            </Text>
            <ChevronDown size={16} color="#fff" />
          </View>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/notifications")}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/10"
          accessibilityRole="button"
          accessibilityLabel={
            unreadCount
              ? `Notificações, ${unreadCount} não lidas`
              : "Notificações"
          }
        >
          <Bell size={20} color="#fff" />
          {unreadCount ? (
            <View className="absolute right-0 top-0 h-[17px] min-w-[17px] items-center justify-center rounded-full border border-[#141414] bg-[#E4412A] px-1">
              <Text className="text-[9px] font-inter-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>
    </View>
  );
}
