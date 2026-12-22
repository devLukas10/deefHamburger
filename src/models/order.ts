export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "on_the_way"
  | "processing"
  | "delivered"
  | "rejected";

export type OrderLineItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type OrderDestination = {
  label: string;
  recipient: string;
  address: string;
  complement: string;
};

export type OrderCourier = {
  name: string;
  vehicle: string;
  rating: number;
  deliveredAt: string;
};

export type OrderRecord = {
  id: string;
  userId: string;
  status: OrderStatus;
  simulationOutcome: "accepted" | "rejected";
  createdAt: string;
  updatedAt: string;
  date: string;
  time: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: string;
  deliveryMethod: string;
  destination: OrderDestination;
  courier: OrderCourier;
};

export type CreateOrderInput = {
  items: OrderLineItem[];
  deliveryFee: number;
  discount: number;
  paymentMethod: string;
  deliveryMethod: string;
};
