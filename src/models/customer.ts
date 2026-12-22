export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  paymentSummary: string;
  createdAt: string;
};

export type SavedPaymentCard = {
  brand: string;
  lastFour: string;
  cardholder: string;
  expiry: string;
};

export type SavedPaymentCardInput = SavedPaymentCard & {
  cardNumber: string;
};

export type RegisterCustomerInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
};

export type UpdateCustomerInput = Partial<
  Pick<
    Customer,
    "name" | "email" | "phone" | "address" | "latitude" | "longitude" | "paymentSummary"
  >
>;
