import * as SQLite from "expo-sqlite";
import type { SQLiteDatabase } from "expo-sqlite";

let databasePromise: Promise<SQLiteDatabase> | null = null;

export function getLocalDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync("deef-delivery.db")
      .then(async (database) => {
        await database.execAsync(`
          PRAGMA foreign_keys = ON;

          CREATE TABLE IF NOT EXISTS customers (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT NOT NULL UNIQUE,
            address TEXT NOT NULL,
            latitude REAL,
            longitude REAL,
            payment_summary TEXT NOT NULL DEFAULT 'Express',
            created_at TEXT NOT NULL
          );

          CREATE TABLE IF NOT EXISTS app_session (
            singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
            user_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
            created_at TEXT NOT NULL
          );

          CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY NOT NULL,
            user_id TEXT NOT NULL REFERENCES customers(id),
            status TEXT NOT NULL,
            simulation_outcome TEXT NOT NULL DEFAULT 'accepted',
            subtotal REAL NOT NULL,
            delivery_fee REAL NOT NULL,
            discount REAL NOT NULL,
            total REAL NOT NULL,
            payment_method TEXT NOT NULL,
            delivery_method TEXT NOT NULL,
            destination_label TEXT NOT NULL,
            destination_recipient TEXT NOT NULL,
            destination_address TEXT NOT NULL,
            destination_complement TEXT NOT NULL,
            courier_name TEXT NOT NULL,
            courier_vehicle TEXT NOT NULL,
            courier_rating REAL NOT NULL,
            delivered_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );

          CREATE TABLE IF NOT EXISTS customer_cards (
            customer_id TEXT PRIMARY KEY NOT NULL
              REFERENCES customers(id) ON DELETE CASCADE,
            brand TEXT NOT NULL,
            last_four TEXT NOT NULL,
            cardholder TEXT NOT NULL,
            expiry TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );

          CREATE TABLE IF NOT EXISTS order_items (
            order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
            product_id TEXT NOT NULL,
            name TEXT NOT NULL,
            quantity INTEGER NOT NULL CHECK (quantity > 0),
            unit_price REAL NOT NULL CHECK (unit_price >= 0),
            PRIMARY KEY (order_id, product_id)
          );

          CREATE INDEX IF NOT EXISTS orders_user_created_idx
          ON orders(user_id, created_at DESC);

        `);
        const customerColumns = await database.getAllAsync<{ name: string }>(
          "PRAGMA table_info(customers)",
        );
        if (!customerColumns.some((column) => column.name === "payment_summary")) {
          await database.execAsync(
            "ALTER TABLE customers ADD COLUMN payment_summary TEXT NOT NULL DEFAULT 'Express'",
          );
        }
        const orderColumns = await database.getAllAsync<{ name: string }>(
          "PRAGMA table_info(orders)",
        );
        if (!orderColumns.some((column) => column.name === "simulation_outcome")) {
          await database.execAsync(
            "ALTER TABLE orders ADD COLUMN simulation_outcome TEXT NOT NULL DEFAULT 'accepted'",
          );
        }
        await database.runAsync(
          "UPDATE customers SET payment_summary = 'Express' WHERE payment_summary = 'Pix'",
        );
        await database.execAsync("PRAGMA user_version = 5");
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}
