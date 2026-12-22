import * as SecureStore from "expo-secure-store";
import type { Customer, RegisterCustomerInput, UpdateCustomerInput } from "@/models/customer";
import { getLocalDatabase } from "./localDatabase";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  payment_summary: string;
  created_at: string;
};

const PASSWORD_KEY_PREFIX = "deef.customer.password.";

export class AccountAlreadyExistsError extends Error {
  constructor() {
    super("Já existe uma conta com este telefone ou e-mail.");
    this.name = "AccountAlreadyExistsError";
  }
}

function mapCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    paymentSummary: row.payment_summary,
    createdAt: row.created_at,
  };
}

function normalizePhone(phone: string) {
  const rawDigits = phone.replace(/\D/g, "");
  const digits = rawDigits.startsWith("244") ? rawDigits : `244${rawDigits}`;
  if (!/^244\d{9}$/.test(digits)) {
    throw new Error("Informe um número de telefone angolano válido.");
  }
  return `+${digits}`;
}

function makeCustomerId() {
  return `customer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const CUSTOMER_COLUMNS = `
  customers.id, customers.name, customers.email, customers.phone,
  customers.address, customers.latitude, customers.longitude,
  customers.payment_summary, customers.created_at
`;

export async function registerCustomer(
  input: RegisterCustomerInput,
): Promise<Customer> {
  const database = await getLocalDatabase();
  const phone = normalizePhone(input.phone);
  const email = input.email.trim().toLowerCase();
  const existingCustomer = await database.getFirstAsync<{ id: string }>(
    "SELECT id FROM customers WHERE phone = ? OR email = ? LIMIT 1",
    phone,
    email,
  );
  if (existingCustomer) throw new AccountAlreadyExistsError();

  const id = makeCustomerId();
  const createdAt = new Date().toISOString();
  const credentialKey = `${PASSWORD_KEY_PREFIX}${id}`;

  await SecureStore.setItemAsync(credentialKey, input.password);
  try {
    await database.withTransactionAsync(async () => {
      await database.runAsync(
        `INSERT INTO customers (
          id, name, email, phone, address, latitude, longitude, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        input.name.trim(),
        email,
        phone,
        input.address.trim(),
        input.latitude,
        input.longitude,
        createdAt,
      );
      await database.runAsync(
        `INSERT INTO app_session (singleton, user_id, created_at)
         VALUES (1, ?, ?)
         ON CONFLICT(singleton) DO UPDATE SET
           user_id = excluded.user_id,
           created_at = excluded.created_at`,
        id,
        createdAt,
      );
    });
  } catch (error: unknown) {
    await SecureStore.deleteItemAsync(credentialKey);
    throw error;
  }

  return {
    id,
    name: input.name.trim(),
    email,
    phone,
    address: input.address.trim(),
    latitude: input.latitude,
    longitude: input.longitude,
    paymentSummary: "Express",
    createdAt,
  };
}

export async function loginCustomer(
  rawPhone: string,
  password: string,
): Promise<Customer> {
  const database = await getLocalDatabase();
  const phone = normalizePhone(rawPhone);
  const row = await database.getFirstAsync<CustomerRow>(
    `SELECT ${CUSTOMER_COLUMNS}
     FROM customers
     WHERE phone = ?
     LIMIT 1`,
    phone,
  );

  if (!row) throw new Error("Telefone ou senha inválidos.");
  const storedPassword = await SecureStore.getItemAsync(
    `${PASSWORD_KEY_PREFIX}${row.id}`,
  );
  if (storedPassword === null || storedPassword !== password) {
    throw new Error("Telefone ou senha inválidos.");
  }

  await database.runAsync(
    `INSERT INTO app_session (singleton, user_id, created_at)
     VALUES (1, ?, ?)
     ON CONFLICT(singleton) DO UPDATE SET
       user_id = excluded.user_id,
       created_at = excluded.created_at`,
    row.id,
    new Date().toISOString(),
  );
  return mapCustomer(row);
}

export async function getCurrentCustomer(): Promise<Customer | null> {
  const database = await getLocalDatabase();
  const row = await database.getFirstAsync<CustomerRow>(
    `SELECT ${CUSTOMER_COLUMNS}
     FROM customers
     INNER JOIN app_session ON app_session.user_id = customers.id
     WHERE app_session.singleton = 1
     LIMIT 1`,
  );
  return row ? mapCustomer(row) : null;
}

export async function logoutCustomer(): Promise<void> {
  const database = await getLocalDatabase();
  await database.runAsync("DELETE FROM app_session WHERE singleton = 1");
}

export async function updateCurrentCustomer(
  updates: UpdateCustomerInput,
): Promise<Customer> {
  const database = await getLocalDatabase();
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("Nenhuma sessão ativa.");

  const nextCustomer = {
    ...customer,
    ...updates,
    email: updates.email?.trim().toLowerCase() ?? customer.email,
    phone: updates.phone ? normalizePhone(updates.phone) : customer.phone,
  };

  await database.runAsync(
    `UPDATE customers SET
      name = ?,
      email = ?,
      phone = ?,
      address = ?,
      latitude = ?,
      longitude = ?,
      payment_summary = ?
     WHERE id = ?`,
    nextCustomer.name.trim(),
    nextCustomer.email,
    nextCustomer.phone,
    nextCustomer.address,
    nextCustomer.latitude,
    nextCustomer.longitude,
    nextCustomer.paymentSummary,
    customer.id,
  );

  return nextCustomer;
}

export async function resetCustomerPassword(
  rawPhone: string,
  password: string,
): Promise<void> {
  const database = await getLocalDatabase();
  const phone = normalizePhone(rawPhone);
  const customer = await database.getFirstAsync<{ id: string }>(
    "SELECT id FROM customers WHERE phone = ? LIMIT 1",
    phone,
  );
  if (!customer) throw new Error("Não encontramos uma conta com este telefone.");

  await SecureStore.setItemAsync(
    `${PASSWORD_KEY_PREFIX}${customer.id}`,
    password,
  );
}
