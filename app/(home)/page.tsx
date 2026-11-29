import { ArrowRight, BookOpen, Braces, Layers3, Terminal } from "lucide-react";
import Link from "next/link";

const code = `param float radius = 1 [.1, 2]\nstartshape MAIN\n\nrule MAIN {\n  R .9 G .65 B .2\n  BALL { s $radius }\n}`;
const cards = [
  {
    icon: Braces,
    title: "Build an orbital badge",
    text: "Follow one model from a first shape to a finished render.",
    href: "/docs/tutorials",
  },
  {
    icon: Layers3,
    title: "Give lines a shape",
    text: "Sweep custom profiles, hollow contours and local font outlines.",
    href: "/docs/guides/profiles",
  },
  {
    icon: Terminal,
    title: "Stay in your editor",
    text: "Edit .mdg files beside a live preview in VS Code.",
    href: "/docs/guides/vscode",
  },
];
export default function Home() {
  return (
    <main className="home-content">
      <section className="hero">
        <div>
          <p className="eyebrow">
            <span /> PROCEDURAL MODELING · TYPESCRIPT ENGINE
          </p>
          <h1>
            Small rules.
            <br />
            <span>Complex forms.</span>
          </h1>
          <p className="hero-description">
            Write a grammar. Grow a shape. Explore procedural 3D with a small
            modeling language, a web workspace and a native VS Code workflow.
          </p>
          <div className="hero-actions">
            <Link className="button-primary" href="/docs/quickstart">
              Build your first model <ArrowRight size={17} />
            </Link>
            <Link className="button-secondary" href="/docs/guides/vscode">
              Use VS Code <ArrowRight size={17} />
            </Link>
          </div>
          <p className="hero-note">
            Local models. Explicit controls. Deterministic evaluation.
          </p>
        </div>
        <div className="code-window">
          <div className="code-header">
            <span className="window-dots">
              <i />
              <i />
              <i />
            </span>
            <span>first-model.mdg</span>
            <span className="code-label">MODELER</span>
          </div>
          <pre>
            <code>{code}</code>
          </pre>
          <div className="code-foot">
            <span className="status-dot" /> One parameter. One rule. A place to
            start.
          </div>
        </div>
      </section>
      <section className="entry-section" aria-labelledby="entry-heading">
        <div className="section-heading">
          <h2 id="entry-heading">From your first rule to a finished model.</h2>
          <Link href="/docs">
            Explore the guides <ArrowRight size={15} />
          </Link>
        </div>
        <div className="entry-grid">
          {cards.map((card) => (
            <Link className="entry-card" key={card.href} href={card.href}>
              <card.icon size={23} />
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <ArrowRight className="card-arrow" size={18} />
            </Link>
          ))}
        </div>
      </section>
      <section className="reference-strip">
        <BookOpen size={22} />
        <div>
          <h2>Understand the model behind the modeler.</h2>
          <p>
            Public APIs for integration. Canonical specifications for precise
            behavior.
          </p>
        </div>
        <Link href="/docs/reference/specifications">
          Read the reference <ArrowRight size={15} />
        </Link>
      </section>
      <footer className="home-footer">
        <span>Modeler v2 documentation</span>
        <span>Guides, examples and the specification behind them.</span>
      </footer>
    </main>
  );
}
