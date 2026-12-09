import sources from "@/generated/sources.json";
import { withBasePath } from "@/lib/base-path.mjs";

export function SpecCatalog() {
  return (
    <div>
      {(["spec", "adr"] as const).map((kind) => (
        <section key={kind}>
          <h2>
            {kind === "spec" ? "Specifications" : "Architecture decisions"}
          </h2>
          <div className="spec-list">
            {sources.documents
              .filter((doc) => doc.kind === kind)
              .map((doc) => (
                <article className="spec-entry" key={doc.path}>
                  <a href={withBasePath(doc.url)}>
                    {doc.id} · {doc.title}
                  </a>
                  <div className="spec-meta">
                    <span
                      className="spec-status"
                      data-status={doc.status ?? "Unspecified"}
                    >
                      {doc.status ?? "Unspecified"}
                    </span>
                    {doc.updated ? (
                      <span>Updated {doc.updated}</span>
                    ) : doc.date ? (
                      <span>Dated {doc.date}</span>
                    ) : null}
                    <span>Markdown source</span>
                  </div>
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
