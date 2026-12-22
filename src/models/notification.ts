export type NotificationKind =
  | "order_pending"
  | "order_accepted"
  | "order_preparing"
  | "order_delivered"
  | "order_rejected"
  | "payment_failed"
  | "card_added";

export type NotificationDestination =
  | "/(tabs)/order"
  | "/order-history"
  | "/settings";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  time: string;
  group: "Hoje" | "Ontem" | "Mais antigas";
  isRead: boolean;
  destination: NotificationDestination;
};
