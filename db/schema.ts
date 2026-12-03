import {
  sqliteTable,
  integer,
  text,
} from "drizzle-orm/sqlite-core";

export const wallets = sqliteTable("wallets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  balance: integer("balance").notNull().default(0),
  createdAt: integer("created_at").notNull(),
});

export const transactions = sqliteTable("transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  walletId: integer("wallet_id")
    .notNull()
    .references(() => wallets.id),
  type: text("type", { enum: ["credit", "debit"] }).notNull(),
  amount: integer("amount").notNull(),
  createdAt: integer("created_at").notNull(),
});