import defaultMdxComponents from "fumadocs-ui/mdx";
import type { ComponentProps } from "react";
import { withBasePath } from "@/lib/base-path.mjs";

const DefaultLink = defaultMdxComponents.a;

/** Downloads are ordinary anchors so Next never prefetches them as routes. */
export function DocumentLink(props: ComponentProps<"a">) {
  const { href, download } = props;
  if (
    href &&
    (download ||
      href.startsWith("/games/") ||
      href.startsWith("/source/") ||
      href.startsWith("/tutorials/"))
  ) {
    return <a {...props} href={withBasePath(href)} />;
  }
  return <DefaultLink {...props} />;
}
