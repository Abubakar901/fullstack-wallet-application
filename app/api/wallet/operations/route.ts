import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { performTransaction } from "@/lib/wallet-service";

const operationSchema = z.object({
  type: z.enum(["credit", "debit"]),
  amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = operationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid transaction details",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await performTransaction(
      validation.data.type,
      validation.data.amount,
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Transaction failed";

    const status = message === "Insufficient balance" ? 400 : 500;

    return NextResponse.json(
      { success: false, message },
      { status },
    );
  }
}