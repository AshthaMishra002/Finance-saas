import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/db/drizzle";
import { transactions, accounts, categories } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET() {
  try {
    const user = await currentUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Fetch all user data
    const userAccounts = await db
      .select()
      .from(accounts)
      .where(eq(accounts.userId, user.id));

    const accountIds = userAccounts.map((acc) => acc.id);

    const userTransactions = await db
      .select({
        id: transactions.id,
        date: transactions.date,
        payee: transactions.payee,
        amount: transactions.amount,
        notes: transactions.notes,
        accountName: accounts.name,
        categoryName: categories.name,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(eq(accounts.userId, user.id));

    // Convert to CSV
    const headers = ["Date", "Payee", "Amount", "Account", "Category", "Notes"];
    const csvRows = [headers.join(",")];

    userTransactions.forEach((transaction) => {
      const row = [
        transaction.date?.toISOString().split("T")[0] || "",
        `"${transaction.payee}"`,
        (transaction.amount / 100).toFixed(2),
        `"${transaction.accountName || ""}"`,
        `"${transaction.categoryName || ""}"`,
        `"${transaction.notes || ""}"`,
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="finance-data-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}