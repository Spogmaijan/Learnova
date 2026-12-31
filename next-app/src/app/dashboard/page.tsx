import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  return (
    <main className="dashboard-page">
      <nav className="navbar">
        <Link href="/" className="brand">Learnova.</Link>
        <div className="nav-actions"><span>{user.full_name}</span><form action="/api/auth/logout" method="post"><button className="text-button" type="submit">Logout</button></form></div>
      </nav>
      <section className="dashboard-welcome">
        <p className="eyebrow">YOUR LEARNING SPACE</p>
        <h1>Welcome, {user.full_name}!</h1>
        <p>You are signed in as a {user.role}. Your Learnova dashboard is being connected to your existing questions, answers and notifications.</p>
        <div className="dashboard-panel"><h2>Learning together starts here.</h2><p>Explore questions and share what you know with the Learnova community.</p><span className="dashboard-status">Dashboard foundation added</span></div>
      </section>
    </main>
  );
}
