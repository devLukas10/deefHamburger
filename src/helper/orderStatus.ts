import type { OrderStatus } from "@/models/order";

export function getOrderStatusLabel(status: OrderStatus) {
  switch (status) {
    case "pending":
      return "Aguardando confirmação";
    case "confirmed":
      return "Confirmado";
    case "preparing":
      return "Em preparo";
    case "on_the_way":
      return "A caminho";
    case "processing":
      return "Processando";
    case "delivered":
      return "Entregue";
    case "rejected":
      return "Recusado";
  }
}
