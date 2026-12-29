import type { Metadata } from "next";
import { Provider } from "@/components/provider";
import { withBasePath } from "@/lib/base-path.mjs";
import { appName } from "@/lib/shared";
import "./global.css";
export const metadata: Metadata = {
  title: {
    default: `${appName} — procedural 3D, written as rules`,
    template: `%s · ${appName}`,
  },
  description: `Learn the ${appName} language, line profiles, local fonts, renderers and VS Code workflow.`,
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
