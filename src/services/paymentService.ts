import * as SecureStore from "expo-secure-store";
import type {
  SavedPaymentCard,
  SavedPaymentCardInput,
} from "@/models/customer";
import { getCurrentCustomer } from "./authService";
import { getLocalDatabase } from "./localDatabase";

type SavedPaymentCardRow = {
  brand: string;
  last_four: string;
  cardholder: string;
  expiry: string;
};

const CARD_NUMBER_KEY_PREFIX = "deef.customer.card-number.";

function mapCard(row: SavedPaymentCardRow): SavedPaymentCard {
  return {
    brand: row.brand,
    lastFour: row.last_four,
    cardholder: row.cardholder,
    expiry: row.expiry,
  };
}

export async function getSavedPaymentCard(): Promise<SavedPaymentCard | null> {
  const customer = await getCurrentCustomer();
  if (!customer) return null;

  const database = await getLocalDatabase();
  const row = await database.getFirstAsync<SavedPaymentCardRow>(
    `SELECT brand, last_four, cardholder, expiry
     FROM customer_cards
     WHERE customer_id = ?
     LIMIT 1`,
    customer.id,
  );
  return row ? mapCard(row) : null;
}

export async function getSavedPaymentCardForEditing(): Promise<
  (SavedPaymentCard & { cardNumber: string }) | null
> {
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("Nenhuma sessão ativa.");

  const database = await getLocalDatabase();
  const row = await database.getFirstAsync<SavedPaymentCardRow>(
    `SELECT brand, last_four, cardholder, expiry
     FROM customer_cards
     WHERE customer_id = ?
     LIMIT 1`,
    customer.id,
  );
  if (!row) return null;

  const cardNumber = await SecureStore.getItemAsync(
    `${CARD_NUMBER_KEY_PREFIX}${customer.id}`,
  );
  if (!cardNumber) {
    throw new Error(
      "Os dados seguros do cartão não estão disponíveis. Vincule o cartão novamente.",
    );
  }

  return { ...mapCard(row), cardNumber };
}

export async function savePaymentCard(
  input: SavedPaymentCardInput,
): Promise<SavedPaymentCard> {
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("Nenhuma sessão ativa.");

  const cardNumber = input.cardNumber.replace(/\D/g, "");
  if (
    cardNumber.length !== 16 ||
    input.lastFour !== cardNumber.slice(-4) ||
    !input.cardholder.trim() ||
    !/^\d{2}\/\d{2}$/.test(input.expiry)
  ) {
    throw new Error("Confira os dados do cartão antes de salvar.");
  }

  const database = await getLocalDatabase();
  const secureKey = `${CARD_NUMBER_KEY_PREFIX}${customer.id}`;
  const previousCardNumber = await SecureStore.getItemAsync(secureKey);
  const now = new Date().toISOString();
  const summary = `${input.brand} •••• ${input.lastFour}`;

  await SecureStore.setItemAsync(secureKey, cardNumber);
  try {
    await database.withTransactionAsync(async () => {
      await database.runAsync(
        `INSERT INTO customer_cards (
          customer_id, brand, last_four, cardholder, expiry, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(customer_id) DO UPDATE SET
          brand = excluded.brand,
          last_four = excluded.last_four,
          cardholder = excluded.cardholder,
          expiry = excluded.expiry,
          updated_at = excluded.updated_at`,
        customer.id,
        input.brand,
        input.lastFour,
        input.cardholder.trim(),
        input.expiry,
        now,
      );
      await database.runAsync(
        "UPDATE customers SET payment_summary = ? WHERE id = ?",
        summary,
        customer.id,
      );
    });
  } catch (error) {
    if (previousCardNumber) {
      await SecureStore.setItemAsync(secureKey, previousCardNumber);
    } else {
      await SecureStore.deleteItemAsync(secureKey);
    }
    throw error;
  }

  return {
    brand: input.brand,
    lastFour: input.lastFour,
    cardholder: input.cardholder.trim(),
    expiry: input.expiry,
  };
}
