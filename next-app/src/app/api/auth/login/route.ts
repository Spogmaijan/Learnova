import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { RowDataPacket } from "mysql2";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { createSession, SessionUser } from "@/lib/session";

export const runtime = "nodejs";

type UserRow = RowDataPacket & SessionUser & { password: string };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) {
      return NextResponse.json({ message: "Please enter your email and password." }, { status: 400 });
    }

    assertDatabaseConfigured();
    const [rows] = await db.execute<UserRow[]>(
      "SELECT user_id, full_name, email, password, role, degree, specialization FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const row = rows[0];
    if (!row || !(await bcrypt.compare(password, row.password))) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const user: SessionUser = {
      user_id: row.user_id,
      full_name: row.full_name,
      email: row.email,
      role: row.role,
      degree: row.degree,
      specialization: row.specialization,
    };
    await createSession(user);
    return NextResponse.json({ message: "Login successful.", user });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ message: "Login could not be completed. Check the server configuration and try again." }, { status: 500 });
  }
}
