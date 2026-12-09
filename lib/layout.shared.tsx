import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="brand">
          <svg viewBox="0 0 28 28" width="25" height="25" aria-hidden="true">
            <path
              d="M14 2 25 8v12l-11 6L3 20V8Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="m3 8 11 6 11-6M14 14v12M8 5l11 6v12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span>
            modeler<span className="brand-version">v2</span>
          </span>
        </span>
      ),
    },
    links: [
      { text: "Guides", url: "/docs" },
      { text: "Tutorials", url: "/docs/tutorials" },
      { text: "API", url: "/docs/reference/api" },
      { text: "VS Code", url: "/docs/guides/vscode" },
      {
        text: "Playground",
        url: "https://modeler.longknot.com/",
        external: true,
      },
      {
        text: "GitHub",
        url: "https://github.com/longknot/modeler",
        external: true,
      },
    ],
  };
}
