import Link from "next/link";
export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404 · PAGE NOT FOUND</p>
      <h1>That path ends here.</h1>
      <p>Find your next step in the Modeler guides.</p>
      <Link className="button-primary" href="/docs">
        Open documentation →
      </Link>
    </main>
  );
}
