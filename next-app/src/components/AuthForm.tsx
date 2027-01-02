"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type AuthFormProps = { mode: "login" | "register" };

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form.entries());

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Something went wrong.");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to continue. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand">Learnova.</Link>
        <p className="auth-eyebrow">{isRegister ? "JOIN THE COMMUNITY" : "WELCOME BACK"}</p>
        <h1>{isRegister ? "Create your account" : "Login to Learnova"}</h1>
        <p className="auth-intro">{isRegister ? "Learn together with students and teachers." : "Continue your learning journey."}</p>
        <form onSubmit={handleSubmit}>
          {isRegister && <>
            <label htmlFor="full_name">Full Name</label>
            <input id="full_name" name="full_name" type="text" placeholder="Enter your full name" autoComplete="name" required />
          </>}
          <label htmlFor="email">Email Address</label>
          <input id="email" name="email" type="email" placeholder="Enter your email" autoComplete="email" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" placeholder={isRegister ? "At least 8 characters" : "Enter your password"} minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} required />
          {isRegister && <>
            <label htmlFor="role">Register As</label>
            <select id="role" name="role" defaultValue="" required>
              <option value="" disabled>Select your role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
            <label htmlFor="degree">Degree / Qualification</label>
            <input id="degree" name="degree" placeholder="e.g. BS Computer Science" maxLength={100} required />
            <label htmlFor="specialization">Primary Subject</label>
            <input id="specialization" name="specialization" placeholder="e.g. Web Engineering" maxLength={100} required />
          </>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create Account" : "Login to Learnova"}</button>
          {message && <p className="auth-message" role="alert">{message}</p>}
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Login" : "Create Account"}</Link>
        </p>
      </section>
    </main>
  );
}
