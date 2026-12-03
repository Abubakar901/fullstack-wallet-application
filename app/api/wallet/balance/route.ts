import { NextResponse } from "next/server";
import { getBalance } from "@/lib/wallet-service";

export async function GET() {
  try {
    const balance = await getBalance();

    return NextResponse.json({
      success: true,
      data: { balance },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to fetch balance" },
      { status: 500 },
    );
  }
}