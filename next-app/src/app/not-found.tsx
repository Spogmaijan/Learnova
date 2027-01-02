import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404 • PAGE NOT FOUND</p>
      <h1>This page could not be found.</h1>
      <p>The page may have moved, or the address may be incorrect.</p>
      <Link className="primary-button" href="/">Return to Learnova</Link>
    </main>
  );
}
