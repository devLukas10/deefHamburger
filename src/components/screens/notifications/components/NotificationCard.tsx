import type {
  AppNotification,
  NotificationKind,
} from "@/models/notification";
import {
  Bell,
  Bike,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  Clock3,
  PackageCheck,
  XCircle,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

const NOTIFICATION_ICON: Record<
  NotificationKind,
  { icon: LucideIcon; color: string; background: string }
> = {
  order_pending: {
    icon: Clock3,
    color: "#B45309",
    background: "#FFFBEB",
  },
  order_accepted: {
    icon: CheckCircle2,
    color: "#15803D",
    background: "#F0FDF4",
  },
  order_preparing: {
    icon: Bike,
    color: "#B45309",
    background: "#FFFBEB",
  },
  order_delivered: {
    icon: PackageCheck,
    color: "#15803D",
    background: "#F0FDF4",
  },
  order_rejected: {
    icon: XCircle,
    color: "#B91C1C",
    background: "#FEF2F2",
  },
  payment_failed: {
    icon: CircleAlert,
    color: "#B91C1C",
    background: "#FEF2F2",
  },
  card_added: {
    icon: CreditCard,
    color: "#4F46E5",
    background: "#EEF2FF",
  },
};

type Props = {
  notification: AppNotification;
  onPress: () => void;
};

export function NotificationCard({ notification, onPress }: Props) {
  const { icon: Icon = Bell, color, background } =
    NOTIFICATION_ICON[notification.kind];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`${notification.title}. ${notification.message}`}
      accessibilityState={{ selected: !notification.isRead }}
      className={`flex-row items-start gap-3 rounded-[20px] border p-4 ${
        notification.isRead
          ? "border-gray-100 bg-white"
          : "border-[#F2D8D2] bg-[#FFF9F7]"
      }`}
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-[14px]"
        style={{ backgroundColor: background }}
      >
        <Icon size={20} color={color} />
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex-row items-start justify-between gap-2">
          <Text className="flex-1 text-sm font-inter-bold text-black">
            {notification.title}
          </Text>
          {!notification.isRead ? (
            <View
              className="mt-1 h-2 w-2 rounded-full bg-[#E4412A]"
              accessibilityLabel="Não lida"
            />
          ) : null}
        </View>
        <Text className="mt-1 text-xs leading-5 text-black/60">
          {notification.message}
        </Text>
        <Text className="mt-2 text-[10px] font-inter-bold text-black/40">
          {notification.time}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
