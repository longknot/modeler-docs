import type { LanguageRegistration } from "@shikijs/types";
import { defineConfig } from "fumadocs-mdx/config";
import mdg from "./syntax/mdg.tmLanguage.json";
export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      langs: [
        {
          ...mdg,
          repository: {},
          name: "mdg",
          displayName: "modeler.js",
          aliases: [],
        } as LanguageRegistration,
        "typescript",
        "bash",
        "json",
      ],
    },
  },
});
