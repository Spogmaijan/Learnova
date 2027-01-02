import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type RouteContext = { params: Promise<{ doubtId: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const { doubtId } = await context.params;
    const id = Number(doubtId);
    if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid question." }, { status: 400 });
    const [answers] = await db.execute<RowDataPacket[]>(
      `SELECT a.answer_id, a.doubt_id, a.user_id, a.answer_text, a.is_accepted, a.created_at,
              u.full_name, u.role
       FROM answers a JOIN users u ON u.user_id = a.user_id
       WHERE a.doubt_id = ? ORDER BY a.is_accepted DESC, a.created_at ASC`,
      [id]
    );
    return NextResponse.json(answers);
  } catch {
    return NextResponse.json({ message: "Unable to load answers." }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const { doubtId } = await context.params;
    const id = Number(doubtId);
    const body = await request.json();
    const answerText = typeof body.answer_text === "string" ? body.answer_text.trim() : "";
    if (!Number.isInteger(id) || id < 1 || !answerText || answerText.length > 10000) {
      return NextResponse.json({ message: "Enter a valid answer (maximum 10,000 characters)." }, { status: 400 });
    }
    const [questions] = await db.execute<RowDataPacket[]>("SELECT doubt_id FROM doubts WHERE doubt_id = ?", [id]);
    if (!questions.length) return NextResponse.json({ message: "Question not found." }, { status: 404 });
    const [result] = await db.execute<ResultSetHeader>(
      "INSERT INTO answers (doubt_id, user_id, answer_text) VALUES (?, ?, ?)",
      [id, user.user_id, answerText]
    );
    return NextResponse.json({ message: "Answer posted successfully.", answer_id: result.insertId }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to post your answer." }, { status: 500 });
  }
}
