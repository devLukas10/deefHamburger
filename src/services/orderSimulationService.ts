import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";
import type { AppNotification, NotificationDestination, NotificationKind } from "@/models/notification";
import type { OrderRecord, OrderStatus } from "@/models/order";
import { SIMULATED_MINUTE_MS } from "@/constants/orderSimulation";
import { useNotificationStore } from "@/store/notificationStore";

type NewNotification = Pick<
  AppNotification,
  "id" | "kind" | "title" | "message" | "destination"
>;

type ScheduledNotification = {
  notification: NewNotification;
  delayMs: number;
};

const CHANNEL_ID = "order-updates";
const NOTIFICATION_KINDS: NotificationKind[] = [
  "order_pending",
  "order_accepted",
  "order_preparing",
  "order_delivered",
  "order_rejected",
  "payment_failed",
  "card_added",
];
let permissionRequest: Promise<boolean> | null = null;

function createOrderNotification(
  order: OrderRecord,
  kind: NotificationKind,
): NewNotification {
  const details: Record<
    NotificationKind,
    { title: string; message: string }
  > = {
    order_pending: {
      title: "Pedido recebido",
      message: `O pedido #${order.id} está aguardando confirmação do restaurante.`,
    },
    order_accepted: {
      title: "Pedido aceito",
      message: `O restaurante aceitou o pedido #${order.id}.`,
    },
    order_preparing: {
      title: "Pedido em preparo",
      message: `A cozinha começou a preparar o pedido #${order.id}.`,
    },
    order_delivered: {
      title: "Pedido entregue",
      message: `O pedido #${order.id} foi entregue. Bom apetite!`,
    },
    order_rejected: {
      title: "Pedido recusado",
      message: `O restaurante não conseguiu aceitar o pedido #${order.id}.`,
    },
    payment_failed: {
      title: "Pagamento não aprovado",
      message: "Confira sua forma de pagamento.",
    },
    card_added: {
      title: "Cartão adicionado",
      message: "Seu cartão foi vinculado à conta.",
    },
  };

  return {
    id: `${order.id}-${kind}`,
    kind,
    ...details[kind],
    destination:
      kind === "order_delivered" || kind === "order_rejected"
        ? "/order-history"
        : "/(tabs)/order",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNotificationKind(value: unknown): value is NotificationKind {
  return (
    typeof value === "string" &&
    NOTIFICATION_KINDS.some((kind) => kind === value)
  );
}

function isNotificationDestination(
  value: unknown,
): value is NotificationDestination {
  return (
    value === "/(tabs)/order" ||
    value === "/order-history" ||
    value === "/settings"
  );
}

export function recordNotificationFromPush(data: unknown): void {
  if (!isRecord(data) || !isRecord(data.appNotification)) return;
  const notification = data.appNotification;
  if (
    typeof notification.id !== "string" ||
    !isNotificationKind(notification.kind) ||
    typeof notification.title !== "string" ||
    typeof notification.message !== "string" ||
    !isNotificationDestination(notification.destination)
  ) {
    return;
  }

  useNotificationStore.getState().addNotification({
    id: notification.id,
    kind: notification.kind,
    title: notification.title,
    message: notification.message,
    destination: notification.destination,
  });
}

export function recordOrderStatusNotification(
  order: OrderRecord,
  status: OrderStatus,
): void {
  const kindByStatus: Partial<Record<OrderStatus, NotificationKind>> = {
    pending: "order_pending",
    confirmed: "order_accepted",
    preparing: "order_preparing",
    delivered: "order_delivered",
    rejected: "order_rejected",
  };
  const kind = kindByStatus[status];
  if (!kind) return;
  useNotificationStore.getState().addNotification(
    createOrderNotification(order, kind),
  );
}

export function getDestinationFromPush(
  data: unknown,
): NotificationDestination | null {
  if (!isRecord(data) || !isRecord(data.appNotification)) return null;
  const destination = data.appNotification.destination;
  return isNotificationDestination(destination) ? destination : null;
}

async function requestNotificationPermission(): Promise<boolean> {
  if (!permissionRequest) {
    permissionRequest = (async () => {
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: "Atualizações de pedidos",
          importance: AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#E4412A",
        });
      }

      const current = await Notifications.getPermissionsAsync();
      if (current.granted) return true;
      if (!current.canAskAgain) return false;
      const requested = await Notifications.requestPermissionsAsync();
      return requested.granted;
    })().catch((error: unknown) => {
      permissionRequest = null;
      throw error;
    });
  }
  return permissionRequest;
}

async function scheduleLocalPush(
  notification: NewNotification,
  delayMs: number,
): Promise<void> {
  if (!(await requestNotificationPermission())) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: notification.title,
      body: notification.message,
      data: { appNotification: notification },
      sound: "default",
    },
    trigger:
      delayMs === 0
        ? null
        : {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: Math.max(1, Math.ceil(delayMs / 1000)),
            channelId: CHANNEL_ID,
          },
  });
}

export function startOrderSimulation(order: OrderRecord): void {
  const pendingNotification = createOrderNotification(order, "order_pending");
  useNotificationStore.getState().addNotification(pendingNotification);

  const upcoming: ScheduledNotification[] =
    order.simulationOutcome === "rejected"
      ? [
          {
            notification: createOrderNotification(order, "order_rejected"),
            delayMs: SIMULATED_MINUTE_MS,
          },
        ]
      : [
          {
            notification: createOrderNotification(order, "order_accepted"),
            delayMs: SIMULATED_MINUTE_MS,
          },
          {
            notification: createOrderNotification(order, "order_preparing"),
            delayMs: 3 * SIMULATED_MINUTE_MS,
          },
          {
            notification: createOrderNotification(order, "order_delivered"),
            delayMs: 12 * SIMULATED_MINUTE_MS,
          },
        ];

  void Promise.all([
    scheduleLocalPush(pendingNotification, 0),
    ...upcoming.map(({ notification, delayMs }) =>
      scheduleLocalPush(notification, delayMs),
    ),
  ]).catch((error: unknown) => {
    console.error("Could not schedule local order notifications:", error);
  });
}
