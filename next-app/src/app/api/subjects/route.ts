import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

type SubjectRow = RowDataPacket & { subject_id: number; subject_name: string };

export async function GET() {
  try {
    const [rows] = await db.execute<SubjectRow[]>(
      "SELECT subject_id, subject_name FROM subjects ORDER BY subject_name ASC"
    );
    return NextResponse.json(rows);
  } catch {
    return NextResponse.json({ message: "Unable to load subjects." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  try {
    const body = await request.json();
    const subjectName = typeof body.subject_name === "string" ? body.subject_name.trim() : "";
    if (!subjectName || subjectName.length > 100) {
      return NextResponse.json({ message: "Enter a subject name (maximum 100 characters)." }, { status: 400 });
    }
    await db.execute("INSERT IGNORE INTO subjects (subject_name) VALUES (?)", [subjectName]);
    const [rows] = await db.execute<SubjectRow[]>(
      "SELECT subject_id, subject_name FROM subjects WHERE LOWER(TRIM(subject_name)) = LOWER(TRIM(?)) LIMIT 1",
      [subjectName]
    );
    return NextResponse.json({ message: "Subject is available.", subject: rows[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to add this subject." }, { status: 500 });
  }
}
