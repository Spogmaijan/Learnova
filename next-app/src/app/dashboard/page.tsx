import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import NotificationPanel from "@/components/NotificationPanel";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  return <main className="dashboard-page">
    <nav className="navbar"><Link href="/" className="brand">Learnova.</Link><div className="nav-actions"><Link href="/questions">Explore Questions</Link>{user.role==="student"&&<Link href="/ask-doubt">Ask a Doubt</Link>}<span>{user.full_name}</span><form action="/api/auth/logout" method="post"><button className="text-button" type="submit">Logout</button></form></div></nav>
    <section className="dashboard-welcome"><p className="eyebrow">YOUR LEARNING SPACE</p><h1>Welcome, {user.full_name}!</h1><p>Continue learning, ask questions, and share your knowledge with the Learnova community.</p>
      <div className="dashboard-tiles"><Link className="dashboard-tile" href="/questions"><span>01</span><h2>Explore Questions</h2><p>Browse academic doubts and help others with useful answers.</p></Link>{user.role==="student"&&<Link className="dashboard-tile" href="/ask-doubt"><span>02</span><h2>Ask a Doubt</h2><p>Post a question and connect with your learning community.</p></Link>}</div>
      <NotificationPanel />
    </section>
  </main>;
}
