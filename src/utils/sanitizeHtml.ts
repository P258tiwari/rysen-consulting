// Server-side stand-in for DOMPurify, which needs a browser DOM. It keeps the same short tag list
// the article page allows. It rebuilds every kept tag from scratch, so the only attribute that
// survives is a checked href. Everything else that looks like markup is escaped and shows as text.
const allowedTags = new Set(["p", "br", "h2", "h3", "strong", "b", "em", "i", "u", "ul", "ol", "li", "blockquote", "a"]);

function escapeText(value: string) {
  return value.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function safeHref(attributes: string) {
  const match = attributes.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
  const href = (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
  if (!/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href)) return "";
  return href.replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function sanitizeArticleHtml(dirty: string) {
  // Like DOMPurify, drop these elements together with their contents instead of showing the contents as text.
  const html = dirty.replace(/<(script|style|iframe|object|embed|template|noscript|textarea|title|svg|math)\b[\s\S]*?<\/\1\s*>/gi, "");
  let output = "";
  let lastIndex = 0;
  for (const match of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b([^<>]*)>/gi)) {
    output += escapeText(html.slice(lastIndex, match.index));
    lastIndex = match.index + match[0].length;
    const [, closing, rawName, attributes] = match;
    const name = rawName.toLowerCase();
    if (!allowedTags.has(name)) continue;
    if (closing) output += name === "br" ? "" : `</${name}>`;
    else if (name === "a") {
      const href = safeHref(attributes);
      output += href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">` : "<a>";
    } else output += `<${name}>`;
  }
  return output + escapeText(html.slice(lastIndex));
}
