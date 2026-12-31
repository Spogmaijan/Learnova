import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type DoubtRow = RowDataPacket & {
  doubt_id: number; user_id: number; subject_id: number; title: string;
  description: string; status: string; created_at: string; full_name: string;
  role: string; subject_name: string;
};
type IdRow = RowDataPacket & { user_id: number };

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const [rows] = await db.execute<DoubtRow[]>(`
      SELECT doubts.doubt_id, doubts.user_id, doubts.subject_id, doubts.title,
        doubts.description, doubts.status, doubts.created_at, users.full_name,
        users.role, subjects.subject_name
      FROM doubts
      JOIN users ON doubts.user_id = users.user_id
      JOIN subjects ON doubts.subject_id = subjects.subject_id
      ORDER BY doubts.created_at DESC
    `);
    return NextResponse.json(rows);
  } catch {
    return NextResponse.json({ message: "Unable to load questions." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  if (user.role.toLowerCase() !== "student") {
    return NextResponse.json({ message: "Only students can post questions." }, { status: 403 });
  }
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const subjectId = Number(body.subject_id);
    if (!title || !description || !Number.isInteger(subjectId) || subjectId < 1) {
      return NextResponse.json({ message: "Please complete all fields." }, { status: 400 });
    }

    const [subjects] = await db.execute<RowDataPacket[]>(
      "SELECT subject_id, subject_name FROM subjects WHERE subject_id = ? LIMIT 1", [subjectId]
    );
    if (!subjects.length) return NextResponse.json({ message: "Please select a valid subject." }, { status: 400 });

    const subjectName = String(subjects[0].subject_name);
    const [insert] = await db.execute<ResultSetHeader>(
      "INSERT INTO doubts (user_id, subject_id, title, description) VALUES (?, ?, ?, ?)",
      [user.user_id, subjectId, title, description]
    );

    const [matches] = await db.execute<IdRow[]>(
      `SELECT user_id FROM users
       WHERE user_id != ? AND LOWER(TRIM(specialization)) = LOWER(TRIM(?))
       AND LOWER(TRIM(role)) IN ('student', 'teacher')`,
      [user.user_id, subjectName]
    );
    for (const match of matches) {
      await db.execute(
        "INSERT INTO notifications (recipient_user_id, doubt_id, message) VALUES (?, ?, ?)",
        [match.user_id, insert.insertId, `A new ${subjectName} question has been posted.`]
      );
    }
    return NextResponse.json({
      message: "Your question has been posted successfully!",
      doubt_id: insert.insertId,
      notified_users: matches.length,
    }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to post your question." }, { status: 500 });
  }
}
