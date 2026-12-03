import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../db";
import { wallets, transactions } from "../db/schema";
import {
  getBalance,
  performTransaction,
  getTransactions,
} from "./wallet-service";

describe("Wallet service", () => {
  beforeEach(() => {
    // Reset test data before every test
    db.delete(transactions).run();
    db.delete(wallets).run();
  });

  it("should credit the wallet", async () => {
    const result = await performTransaction("credit", 10000);

    expect(result.balance).toBe(10000);
    expect(await getBalance()).toBe(10000);
  });

  it("should debit the wallet", async () => {
    await performTransaction("credit", 10000);

    const result = await performTransaction("debit", 2500);

    expect(result.balance).toBe(7500);
    expect(await getBalance()).toBe(7500);
  });

  it("should reject debit when balance is insufficient", async () => {
    await performTransaction("credit", 5000);

    await expect(
      performTransaction("debit", 6000)
    ).rejects.toThrow("Insufficient balance");

    expect(await getBalance()).toBe(5000);

    const history = await getTransactions();
    expect(history).toHaveLength(1);
  });
});