import { NextResponse } from "next/server";
import { getTransactions } from "@/lib/wallet-service";

export async function GET() {
  try {
    const transactions = await getTransactions();

    return NextResponse.json({
      success: true,
      data: transactions,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to fetch transactions" },
      { status: 500 },
    );
  }
}