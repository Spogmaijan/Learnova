import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type OwnerRow = RowDataPacket & { doubt_id: number };

type RouteContext = { params: Promise<{ doubtId: string }> };

export async function PUT(request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  if (user.role.toLowerCase() !== "student") return NextResponse.json({ message: "Only students can edit questions." }, { status: 403 });
  try {
    const { doubtId } = await context.params;
    const id = Number(doubtId);
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const subjectId = Number(body.subject_id);
    if (!Number.isInteger(id) || id < 1 || !title || !description || !Number.isInteger(subjectId) || subjectId < 1) {
      return NextResponse.json({ message: "Please complete all fields." }, { status: 400 });
    }
    const [subjects] = await db.execute<RowDataPacket[]>("SELECT subject_id FROM subjects WHERE subject_id = ?", [subjectId]);
    if (!subjects.length) return NextResponse.json({ message: "Please select a valid subject." }, { status: 400 });
    const [owned] = await db.execute<OwnerRow[]>("SELECT doubt_id FROM doubts WHERE doubt_id = ? AND user_id = ?", [id, user.user_id]);
    if (!owned.length) return NextResponse.json({ message: "Question not found or you are not its owner." }, { status: 404 });
    await db.execute("UPDATE doubts SET title = ?, description = ?, subject_id = ? WHERE doubt_id = ? AND user_id = ?", [title, description, subjectId, id, user.user_id]);
    return NextResponse.json({ message: "Your question has been updated successfully!" });
  } catch {
    return NextResponse.json({ message: "Unable to update your question." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  if (user.role.toLowerCase() !== "student") return NextResponse.json({ message: "Only students can delete questions." }, { status: 403 });
  let connection;
  try {
    const { doubtId } = await context.params;
    const id = Number(doubtId);
    if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid question." }, { status: 400 });
    connection = await db.getConnection();
    await connection.beginTransaction();
    const [owned] = await connection.execute<OwnerRow[]>("SELECT doubt_id FROM doubts WHERE doubt_id = ? AND user_id = ?", [id, user.user_id]);
    if (!owned.length) {
      await connection.rollback();
      return NextResponse.json({ message: "Question not found or you are not its owner." }, { status: 404 });
    }
    await connection.execute("DELETE FROM notifications WHERE doubt_id = ?", [id]);
    await connection.execute("DELETE FROM answers WHERE doubt_id = ?", [id]);
    const [deleted] = await connection.execute<ResultSetHeader>("DELETE FROM doubts WHERE doubt_id = ? AND user_id = ?", [id, user.user_id]);
    await connection.commit();
    return NextResponse.json({ message: "Your question has been deleted successfully!", deleted: deleted.affectedRows });
  } catch {
    if (connection) await connection.rollback();
    return NextResponse.json({ message: "Unable to delete your question." }, { status: 500 });
  } finally {
    connection?.release();
  }
}
