import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 100);
    const status = searchParams.get("status");

    const payments = await prisma.payment.findMany({
      where: {
        userId: session.user.id,
        ...(status ? { status: status as never } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        amount: true,
        currency: true,
        status: true,
        description: true,
        stripeSessionId: true,
        stripePaymentIntentId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const stats = await prisma.payment.groupBy({
      by: ["status"],
      where: { userId: session.user.id },
      _count: { status: true },
      _sum: { amount: true },
    });

    const totalSucceeded = await prisma.payment.aggregate({
      where: { userId: session.user.id, status: "SUCCEEDED" },
      _sum: { amount: true },
      _count: true,
    });

    return NextResponse.json({
      payments,
      stats: {
        byStatus: stats,
        totalRevenue: totalSucceeded._sum.amount ?? 0,
        successfulCount: totalSucceeded._count,
      },
    });
  } catch (error) {
    console.error("Payments fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch payments" },
      { status: 500 }
    );
  }
}
