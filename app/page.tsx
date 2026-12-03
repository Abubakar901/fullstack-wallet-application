
"use client";

import { useCallback, useEffect, useState } from "react";

type Transaction = {
  id: number;
  walletId: number;
  type: "credit" | "debit";
  amount: number;
  createdAt: number;
};

export default function Home() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const refreshWallet = useCallback(async () => {
    try {
      const [balanceRes, transactionsRes] = await Promise.all([
        fetch("/api/wallet/balance"),
        fetch("/api/wallet/transactions"),
      ]);

      if (!balanceRes.ok || !transactionsRes.ok) {
        throw new Error("Failed to load wallet");
      }

      const balanceData = await balanceRes.json();
      const transactionData = await transactionsRes.json();

      setBalance(balanceData.data.balance);
      setTransactions(transactionData.data);
    } catch {
      setError("Unable to load wallet data.");
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  async function handleOperation(type: "credit" | "debit") {
    const rupees = Number(amount);

    if (!Number.isFinite(rupees) || rupees <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    const paise = Math.round(rupees * 100);

    if (!Number.isSafeInteger(paise) || paise <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/wallet/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount: paise }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Transaction failed");
      }

      setMessage(
        `${type === "credit" ? "Money added" : "Payment successful"}: ₹${rupees.toFixed(2)}`
      );
      setAmount("");
      await refreshWallet();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (paise: number) =>
    (paise / 100).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  if (initialLoading) {
    return (
      <main className="min-h-screen grid place-items-center bg-slate-950 text-white">
        Loading wallet...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <p className="text-sm font-medium text-cyan-400">PERSONAL FINANCE</p>
          <h1 className="mt-2 text-3xl font-bold">My Wallet</h1>
          <p className="mt-2 text-slate-400">
            Manage your balance and transactions.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-7 shadow-xl">
          <p className="text-sm text-slate-400">Available balance</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            {formatCurrency(balance)}
          </h2>
          <p className="mt-4 text-sm text-slate-400">
            Your current wallet balance
          </p>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Wallet operations</h2>
            <p className="mt-2 text-sm text-slate-400">
              Enter an amount in Indian rupees.
            </p>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount (₹)"
              className="mt-5 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-500"
            />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                disabled={loading}
                onClick={() => handleOperation("credit")}
                className="rounded-lg bg-emerald-600 px-4 py-3 font-medium hover:bg-emerald-500 disabled:opacity-50"
              >
                {loading ? "Processing..." : "Add money"}
              </button>

              <button
                disabled={loading}
                onClick={() => handleOperation("debit")}
                className="rounded-lg bg-rose-600 px-4 py-3 font-medium hover:bg-rose-500 disabled:opacity-50"
              >
                {loading ? "Processing..." : "Withdraw"}
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm text-emerald-400">{message}</p>
            )}

            {error && (
              <p className="mt-4 text-sm text-rose-400">{error}</p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Wallet summary</h2>

            <div className="mt-6 space-y-5">
              <div className="flex justify-between">
                <span className="text-slate-400">Total transactions</span>
                <span className="font-semibold">{transactions.length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Total credited</span>
                <span className="font-semibold text-emerald-400">
                  {formatCurrency(
                    transactions
                      .filter((t) => t.type === "credit")
                      .reduce((sum, t) => sum + t.amount, 0)
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Total debited</span>
                <span className="font-semibold text-rose-400">
                  {formatCurrency(
                    transactions
                      .filter((t) => t.type === "debit")
                      .reduce((sum, t) => sum + t.amount, 0)
                  )}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Transaction history</h2>

          {transactions.length === 0 ? (
            <p className="mt-6 text-sm text-slate-400">
              No transactions yet.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-slate-800">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p className="font-medium capitalize">
                      {transaction.type}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(transaction.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`font-semibold ${
                      transaction.type === "credit"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {transaction.type === "credit" ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
