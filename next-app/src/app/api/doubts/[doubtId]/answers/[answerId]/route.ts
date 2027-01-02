import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type RouteContext = { params: Promise<{ doubtId: string; answerId: string }> };

export async function PUT(request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const { doubtId, answerId } = await context.params;
    const questionId = Number(doubtId), id = Number(answerId);
    const body = await request.json();
    const answerText = typeof body.answer_text === "string" ? body.answer_text.trim() : "";
    if (!Number.isInteger(questionId) || questionId < 1 || !Number.isInteger(id) || id < 1 || !answerText || answerText.length > 10000) {
      return NextResponse.json({ message: "Enter a valid answer." }, { status: 400 });
    }
    const [owned] = await db.execute<RowDataPacket[]>(
      "SELECT answer_id FROM answers WHERE answer_id = ? AND doubt_id = ? AND user_id = ?",
      [id, questionId, user.user_id]
    );
    if (!owned.length) return NextResponse.json({ message: "Answer not found or you are not its owner." }, { status: 404 });
    await db.execute("UPDATE answers SET answer_text = ? WHERE answer_id = ? AND doubt_id = ? AND user_id = ?", [answerText, id, questionId, user.user_id]);
    return NextResponse.json({ message: "Answer updated successfully." });
  } catch {
    return NextResponse.json({ message: "Unable to update your answer." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const { doubtId, answerId } = await context.params;
    const questionId = Number(doubtId), id = Number(answerId);
    if (!Number.isInteger(questionId) || questionId < 1 || !Number.isInteger(id) || id < 1) {
      return NextResponse.json({ message: "Invalid answer." }, { status: 400 });
    }
    const [deleted] = await db.execute<ResultSetHeader>(
      "DELETE FROM answers WHERE answer_id = ? AND doubt_id = ? AND user_id = ?",
      [id, questionId, user.user_id]
    );
    if (!deleted.affectedRows) return NextResponse.json({ message: "Answer not found or you are not its owner." }, { status: 404 });
    return NextResponse.json({ message: "Answer deleted successfully." });
  } catch {
    return NextResponse.json({ message: "Unable to delete your answer." }, { status: 500 });
  }
}
