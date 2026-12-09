import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import { withBasePath } from "@/lib/base-path.mjs";
import chapters from "@/lib/tutorials.json";

export async function TutorialExample({ file }: { file: string }) {
  const chapter = chapters.find((item) => item.file === file);
  if (!chapter) throw Error("Unknown tutorial source");
  const source = await readFile(
    join(process.cwd(), "public/tutorials", chapter.file),
    "utf8",
  );
  return (
    <section
      className="tutorial-example"
      aria-label="Expected result and complete source"
    >
      <figure>
        <Image
          src={withBasePath(`/tutorials/${chapter.image}`)}
          alt={chapter.alt}
          width={768}
          height={768}
        />
        <figcaption>
          Expected result ·{" "}
          {chapter.backend === "path-traced"
            ? "WebGPU path tracer · 256 samples"
            : "WebGL2 raster · host preview lights"}{" "}
          · {chapter.time.toFixed(2)}s. Reference images use the supplied
          tutorial font where needed; other fonts and host lighting may differ.
        </figcaption>
      </figure>
      <p>
        <a
          className="tutorial-download"
          href={withBasePath(`/tutorials/${file}`)}
          download
        >
          Download {file} ↓
        </a>
      </p>
      <details>
        <summary>Complete source</summary>
        <pre>
          <code>{source}</code>
        </pre>
      </details>
    </section>
  );
}
export function TutorialNav({ current }: { current: string }) {
  const index = chapters.findIndex((chapter) => chapter.slug === current);
  if (index < 0) throw Error("Unknown tutorial chapter");
  const previous = chapters[index - 1],
    next = chapters[index + 1];
  return (
    <nav className="tutorial-nav" aria-label="Tutorial chapters">
      <Link
        href={previous ? `/docs/tutorials/${previous.slug}` : "/docs/tutorials"}
      >
        ← {previous?.title ?? "Series overview"}
      </Link>
      <Link href={next ? `/docs/tutorials/${next.slug}` : "/docs/tutorials"}>
        {next?.title ?? "Series overview"} →
      </Link>
    </nav>
  );
}
