import type {
  CreateOrderInput,
  OrderDestination,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
} from "@/models/order";
import { getCurrentCustomer } from "./authService";
import { getLocalDatabase } from "./localDatabase";

type OrderRow = {
  id: string;
  user_id: string;
  status: OrderStatus;
  simulation_outcome: "accepted" | "rejected";
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  payment_method: string;
  delivery_method: string;
  destination_label: string;
  destination_recipient: string;
  destination_address: string;
  destination_complement: string;
  courier_name: string;
  courier_vehicle: string;
  courier_rating: number;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
};

type OrderItemRow = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
};

const COURIER = {
  name: "Marcos Ribeiro",
  vehicle: "Bike elétrica",
  rating: 4.9,
};

function mapOrder(row: OrderRow, itemRows: OrderItemRow[]): OrderRecord {
  const createdAt = new Date(row.created_at);
  const deliveredAt = row.delivered_at ? new Date(row.delivered_at) : null;
  const destination: OrderDestination = {
    label: row.destination_label,
    recipient: row.destination_recipient,
    address: row.destination_address,
    complement: row.destination_complement,
  };

  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    simulationOutcome: row.simulation_outcome,
    createdAt: createdAt.toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    date: createdAt.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: createdAt.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    items: itemRows.map((item) => ({
      productId: item.product_id,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unit_price,
    })),
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    discount: row.discount,
    total: row.total,
    paymentMethod: row.payment_method,
    deliveryMethod: row.delivery_method,
    destination,
    courier: {
      name: row.courier_name,
      vehicle: row.courier_vehicle,
      rating: row.courier_rating,
      deliveredAt: deliveredAt
        ? deliveredAt.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
    },
  };
}

async function getOrderItems(
  orderId: string,
): Promise<OrderItemRow[]> {
  const database = await getLocalDatabase();
  return database.getAllAsync<OrderItemRow>(
    `SELECT product_id, name, quantity, unit_price
     FROM order_items
     WHERE order_id = ?
     ORDER BY rowid`,
    orderId,
  );
}

async function mapOrderRow(row: OrderRow): Promise<OrderRecord> {
  return mapOrder(row, await getOrderItems(row.id));
}

export async function createOrder(
  input: CreateOrderInput,
): Promise<OrderRecord> {
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("Entre na sua conta antes de finalizar o pedido.");
  if (!input.items.length) throw new Error("Seu carrinho está vazio.");

  const database = await getLocalDatabase();
  const id = `BR-${Date.now()}`;
  const simulationOutcome =
    Math.random() < 0.2 ? "rejected" : "accepted";
  const now = new Date().toISOString();
  const subtotal = input.items.reduce(
    (total, item) => total + item.quantity * item.unitPrice,
    0,
  );
  const discount = Math.max(0, Math.min(input.discount, subtotal));
  const deliveryFee = Math.max(0, input.deliveryFee);
  const total = Math.max(0, subtotal + deliveryFee - discount);
  const addressParts = customer.address.split(" · ");
  const destination = {
    label: addressParts[0] || "Casa",
    recipient: customer.name,
    address: addressParts[1] || customer.address,
    complement: addressParts.slice(2).join(" · "),
  };

  await database.withTransactionAsync(async () => {
    await database.runAsync(
      `INSERT INTO orders (
        id, user_id, status, simulation_outcome, subtotal, delivery_fee, discount, total,
        payment_method, delivery_method, destination_label,
        destination_recipient, destination_address, destination_complement,
        courier_name, courier_vehicle, courier_rating, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      customer.id,
      "pending",
      simulationOutcome,
      subtotal,
      deliveryFee,
      discount,
      total,
      input.paymentMethod,
      input.deliveryMethod,
      destination.label,
      destination.recipient,
      destination.address,
      destination.complement,
      COURIER.name,
      COURIER.vehicle,
      COURIER.rating,
      now,
      now,
    );

    for (const item of input.items) {
      await database.runAsync(
        `INSERT INTO order_items (
          order_id, product_id, name, quantity, unit_price
        ) VALUES (?, ?, ?, ?, ?)`,
        id,
        item.productId,
        item.name,
        item.quantity,
        item.unitPrice,
      );
    }
  });

  const row = await database.getFirstAsync<OrderRow>(
    "SELECT * FROM orders WHERE id = ? AND user_id = ?",
    id,
    customer.id,
  );
  if (!row) throw new Error("O pedido foi salvo, mas não foi possível carregá-lo.");
  return mapOrder(row, input.items.map((item) => ({
    product_id: item.productId,
    name: item.name,
    quantity: item.quantity,
    unit_price: item.unitPrice,
  })));
}

export async function getCustomerOrders(): Promise<OrderRecord[]> {
  const customer = await getCurrentCustomer();
  if (!customer) return [];

  const database = await getLocalDatabase();
  const rows = await database.getAllAsync<OrderRow>(
    `SELECT * FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    customer.id,
  );
  return Promise.all(rows.map(mapOrderRow));
}

export async function getCustomerOrder(id: string): Promise<OrderRecord | null> {
  const customer = await getCurrentCustomer();
  if (!customer) return null;

  const database = await getLocalDatabase();
  const row = await database.getFirstAsync<OrderRow>(
    "SELECT * FROM orders WHERE id = ? AND user_id = ? LIMIT 1",
    id,
    customer.id,
  );
  return row ? mapOrderRow(row) : null;
}

export async function getActiveCustomerOrder(): Promise<OrderRecord | null> {
  const customer = await getCurrentCustomer();
  if (!customer) return null;

  const database = await getLocalDatabase();
  const row = await database.getFirstAsync<OrderRow>(
    `SELECT * FROM orders
     WHERE user_id = ?
       AND status IN (
         'pending',
         'confirmed',
         'preparing',
         'on_the_way',
         'processing'
       )
     ORDER BY created_at DESC
     LIMIT 1`,
    customer.id,
  );
  return row ? mapOrderRow(row) : null;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<void> {
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("Nenhuma sessão ativa.");

  const database = await getLocalDatabase();
  const now = new Date().toISOString();
  await database.runAsync(
    `UPDATE orders
     SET status = ?,
         updated_at = ?,
         delivered_at = CASE WHEN ? = 'delivered' THEN ? ELSE delivered_at END
     WHERE id = ? AND user_id = ?`,
    status,
    now,
    status,
    now,
    id,
    customer.id,
  );
}

export function getOrderSubtotal(order: OrderRecord) {
  return order.items.reduce(
    (subtotal, item: OrderLineItem) =>
      subtotal + item.unitPrice * item.quantity,
    0,
  );
}
