/** @param {string} [value] */
export function normalizeBasePath(value = "") {
  if (value === "" || value === "/") return "";
  if (
    !/^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*\/?$/.test(value) ||
    value.split("/").some((part) => part === "." || part === "..")
  ) {
    throw Error(
      "NEXT_PUBLIC_BASE_PATH must be / or an absolute path such as /modeler-docs, without traversal, escapes, queries or fragments.",
    );
  }
  return value.replace(/\/$/, "");
}

export const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/** @param {string} path @param {string} [prefix] */
export function withBasePath(path, prefix = basePath) {
  if (!prefix || !path.startsWith("/") || path.startsWith("//")) return path;
  if (path === prefix || path.startsWith(`${prefix}/`)) return path;
  return `${prefix}${path}`;
}
