import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type RouteContext = { params: Promise<{ doubtId: string; answerId: string }> };

export async function PUT(_request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  let connection;
  try {
    const { doubtId, answerId } = await context.params;
    const questionId = Number(doubtId), id = Number(answerId);
    if (!Number.isInteger(questionId) || questionId < 1 || !Number.isInteger(id) || id < 1) {
      return NextResponse.json({ message: "Invalid question or answer." }, { status: 400 });
    }
    connection = await db.getConnection();
    await connection.beginTransaction();
    const [questions] = await connection.execute<RowDataPacket[]>(
      "SELECT doubt_id FROM doubts WHERE doubt_id = ? AND user_id = ? FOR UPDATE", [questionId, user.user_id]
    );
    if (!questions.length) {
      await connection.rollback();
      return NextResponse.json({ message: "Only the question owner can accept an answer." }, { status: 403 });
    }
    const [answers] = await connection.execute<RowDataPacket[]>(
      "SELECT answer_id FROM answers WHERE answer_id = ? AND doubt_id = ?", [id, questionId]
    );
    if (!answers.length) {
      await connection.rollback();
      return NextResponse.json({ message: "Answer not found." }, { status: 404 });
    }
    await connection.execute("UPDATE answers SET is_accepted = 0 WHERE doubt_id = ?", [questionId]);
    await connection.execute("UPDATE answers SET is_accepted = 1 WHERE answer_id = ? AND doubt_id = ?", [id, questionId]);
    await connection.commit();
    return NextResponse.json({ message: "Answer marked as accepted." });
  } catch {
    if (connection) await connection.rollback();
    return NextResponse.json({ message: "Unable to accept this answer." }, { status: 500 });
  } finally {
    connection?.release();
  }
}
