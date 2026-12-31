import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { createSession, SessionUser } from "@/lib/session";

export const runtime = "nodejs";

type ExistingUser = RowDataPacket & { user_id: number };
type NewUser = RowDataPacket & {
  user_id: number;
  full_name: string;
  email: string;
  role: "student" | "teacher";
  degree: string;
  specialization: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role;
    const degree = typeof body.degree === "string" ? body.degree.trim() : "";
    const specialization =
      typeof body.specialization === "string" ? body.specialization.trim() : "";

    if (!fullName || !email || !password || !degree || !specialization || !role) {
      return NextResponse.json({ message: "Please fill in all fields." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
    }
    if (fullName.length > 100 || degree.length > 100 || specialization.length > 100) {
      return NextResponse.json({ message: "Name, degree and specialization must be 100 characters or fewer." }, { status: 400 });
    }
    if (password.length < 8 || password.length > 72) {
      return NextResponse.json({ message: "Password must be between 8 and 72 characters." }, { status: 400 });
    }
    if (role !== "student" && role !== "teacher") {
      return NextResponse.json({ message: "Please select a valid account role." }, { status: 400 });
    }

    assertDatabaseConfigured();
    const [existing] = await db.execute<ExistingUser[]>(
      "SELECT user_id FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    if (existing.length) {
      return NextResponse.json({ message: "This email is already registered." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [insert] = await db.execute<ResultSetHeader>(
      "INSERT INTO users (full_name, email, password, role, degree, specialization) VALUES (?, ?, ?, ?, ?, ?)",
      [fullName, email, passwordHash, role, degree, specialization]
    );
    const [rows] = await db.execute<NewUser[]>(
      "SELECT user_id, full_name, email, role, degree, specialization FROM users WHERE user_id = ?",
      [insert.insertId]
    );
    const row = rows[0];
    const user: SessionUser = {
      user_id: row.user_id,
      full_name: row.full_name,
      email: row.email,
      role: row.role,
      degree: row.degree,
      specialization: row.specialization,
    };
    await createSession(user);
    return NextResponse.json({ message: "Registration successful.", user }, { status: 201 });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json({ message: "Registration could not be completed. Check the server configuration and try again." }, { status: 500 });
  }
}
