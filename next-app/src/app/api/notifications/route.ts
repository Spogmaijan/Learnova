import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET(_request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const [notifications] = await db.execute<RowDataPacket[]>(
      `SELECT notification_id, doubt_id, message, is_read, created_at
       FROM notifications WHERE recipient_user_id = ?
       ORDER BY created_at DESC`,
      [user.user_id]
    );
    return NextResponse.json(notifications);
  } catch {
    return NextResponse.json({ message: "Unable to load notifications." }, { status: 500 });
  }
}
