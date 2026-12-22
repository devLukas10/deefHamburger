import BackButton from "@/components/Button/BackButton";
import { useNotificationStore } from "@/store/notificationStore";
import { router } from "expo-router";
import { Bell, CheckCheck } from "lucide-react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { NotificationCard } from "./components/NotificationCard";

const GROUPS = ["Hoje", "Ontem", "Mais antigas"] as const;

export default function NotificationsScreen() {
  const notifications = useNotificationStore((state) => state.notifications);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-14">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-gray-100 dark:border-0 dark:bg-gray-100"
        />
        <View className="flex-1">
          <Text className="font-righteous text-[28px] text-black">
            Notificações
          </Text>
          <Text className="mt-0.5 text-xs text-black/50">
            {unreadCount
              ? `${unreadCount} não ${unreadCount === 1 ? "lida" : "lidas"}`
              : "Tudo em dia"}
          </Text>
        </View>
        {unreadCount ? (
          <TouchableOpacity
            onPress={markAllAsRead}
            className="h-11 w-11 items-center justify-center rounded-full bg-gray-100"
            accessibilityRole="button"
            accessibilityLabel="Marcar todas como lidas"
          >
            <CheckCheck size={19} color="#E4412A" />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={{ gap: 20, paddingHorizontal: 20, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length ? (
          GROUPS.map((group) => {
            const groupNotifications = notifications.filter(
              (notification) => notification.group === group,
            );
            if (!groupNotifications.length) return null;

            return (
              <View key={group} className="gap-3">
                <Text className="text-[13px] font-inter-bold uppercase tracking-[1px] text-black/45">
                  {group}
                </Text>
                {groupNotifications.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onPress={() => {
                      markAsRead(notification.id);
                      router.push(notification.destination);
                    }}
                  />
                ))}
              </View>
            );
          })
        ) : (
          <View className="items-center rounded-[24px] border border-gray-100 px-6 py-12">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-[#F3F2F0]">
              <Bell size={23} color="#817B73" />
            </View>
            <Text className="mt-4 text-base font-inter-bold text-black">
              Nenhuma notificação
            </Text>
            <Text className="mt-1 text-center text-sm text-black/50">
              Quando houver novidades sobre pedidos ou pagamentos, elas
              aparecerão aqui.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
