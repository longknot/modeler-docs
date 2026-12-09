import type { Metadata } from "next";
import { Provider } from "@/components/provider";
import { withBasePath } from "@/lib/base-path.mjs";
import "./global.css";
export const metadata: Metadata = {
  title: {
    default: "Modeler v2 — procedural 3D, written as rules",
    template: "%s · Modeler v2",
  },
  description:
    "Learn the Modeler v2 language, line profiles, local fonts, renderers and VS Code workflow.",
  icons: { icon: withBasePath("/favicon.svg") },
};
export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
