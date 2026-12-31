import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type RouteContext = { params: Promise<{ notificationId: string }> };

export async function PUT(_request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const { notificationId } = await context.params;
    const id = Number(notificationId);
    if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid notification." }, { status: 400 });
    const [result] = await db.execute<ResultSetHeader>(
      "UPDATE notifications SET is_read = TRUE WHERE notification_id = ? AND recipient_user_id = ?",
      [id, user.user_id]
    );
    if (!result.affectedRows) return NextResponse.json({ message: "Notification not found." }, { status: 404 });
    return NextResponse.json({ message: "Notification marked as read." });
  } catch {
    return NextResponse.json({ message: "Unable to update notification." }, { status: 500 });
  }
}
