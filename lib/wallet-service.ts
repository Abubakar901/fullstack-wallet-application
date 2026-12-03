import { eq, sql, desc } from "drizzle-orm";
import { db } from "@/db";
import { wallets, transactions } from "@/db/schema";

const WALLET_ID = 1;

async function ensureWallet() {
  const existing = await db
    .select()
    .from(wallets)
    .where(eq(wallets.id, WALLET_ID))
    .get();

  if (!existing) {
    await db.insert(wallets).values({
      id: WALLET_ID,
      balance: 0,
      createdAt: Date.now(),
    });
  }
}

export async function getBalance() {
  await ensureWallet();

  const wallet = await db
    .select()
    .from(wallets)
    .where(eq(wallets.id, WALLET_ID))
    .get();

  return wallet!.balance;
}

export async function performTransaction(
  type: "credit" | "debit",
  amount: number,
) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Amount must be a positive integer in paise");
  }

  await ensureWallet();

  return db.transaction((tx) => {
    const balanceChange = type === "credit" ? amount : -amount;

    const updatedWallet = tx
      .update(wallets)
      .set({
        balance: sql`${wallets.balance} + ${balanceChange}`,
      })
      .where(
        type === "credit"
          ? eq(wallets.id, WALLET_ID)
          : sql`${wallets.id} = ${WALLET_ID} AND ${wallets.balance} >= ${amount}`,
      )
      .returning()
      .get();

    if (!updatedWallet) {
      throw new Error("Insufficient balance");
    }

    const transaction = tx
      .insert(transactions)
      .values({
        walletId: WALLET_ID,
        type,
        amount,
        createdAt: Date.now(),
      })
      .returning()
      .get();

    return {
      balance: updatedWallet.balance,
      transaction,
    };
  });
}

export async function getTransactions() {
  await ensureWallet();

  return db
    .select()
    .from(transactions)
    .where(eq(transactions.walletId, WALLET_ID))
    .orderBy(desc(transactions.createdAt));
}