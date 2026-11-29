import matter from "gray-matter";

const date = (value) =>
  value instanceof Date
    ? value.toISOString().slice(0, 10)
    : typeof value === "string"
      ? value
      : null;
export function sourceMetadata(kind, file, text) {
  if (kind === "spec") {
    const data = matter(text).data;
    if (!data.id) return null;
    return {
      id: String(data.id),
      title: String(data.title),
      status: data.status ?? null,
      updated: date(data.updated),
      date: date(data.created),
    };
  }
  const title = text.match(/^#\s+(.+)$/m)?.[1];
  if (!title) return null;
  return {
    id: `ADR-${file.slice(0, 4)}`,
    title,
    status:
      text.match(/^-\s+\*\*Status:\*\*[^\S\r\n]*(.+)$/im)?.[1]?.trim() ?? null,
    date:
      text.match(/^-\s+\*\*Date:\*\*[^\S\r\n]*(.+)$/im)?.[1]?.trim() ?? null,
    updated: null,
  };
}
