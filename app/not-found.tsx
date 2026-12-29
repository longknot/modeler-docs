import Link from "next/link";
import { appName } from "@/lib/shared";
export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404 · PAGE NOT FOUND</p>
      <h1>That path ends here.</h1>
      <p>Find your next step in the {appName} guides.</p>
      <Link className="button-primary" href="/docs">
        Open documentation →
      </Link>
    </main>
  );
}
