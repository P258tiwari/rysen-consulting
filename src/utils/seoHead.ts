import { SITE_URL } from "./renderContext";

export type SeoProps = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  /** Renders the page with a real HTTP 404 status on the server. */
  notFound?: boolean;
  article?: { publishedTime: string; modifiedTime?: string; author?: string; section?: string };
};

const SITE_NAME = "RYSEN Leadership and Consulting";
const DEFAULT_IMAGE = "/assets/images/bidisha-corporate-session.png";
const ORGANISATION_ID = `${SITE_URL}/#organisation`;
const FOUNDER_ID = `${SITE_URL}/#founder`;
const crumbNames: Record<string, string> = { services: "Services", resources: "Resources", "case-studies": "Case Studies" };

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ponytail: Google shows roughly 155 characters, so longer admin-entered descriptions are cut at a word boundary.
function clampDescription(text: string, limit = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit - 1).replace(/\s+\S*$/, "")}…`;
}

const absolute = (value: string) => (/^https?:\/\//.test(value) ? value : `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`);

function structuredData({ title, description, path, image, article }: Required<Pick<SeoProps, "title" | "description" | "path" | "image">> & SeoProps) {
  const url = absolute(path);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "ProfessionalService",
      "@id": ORGANISATION_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: absolute("/assets/rysen-logo-black.png"),
      image: absolute(DEFAULT_IMAGE),
      email: "Bidisha@rysenconsulting.com",
      areaServed: ["India", "United Kingdom", "United States", "Gulf Region"],
      founder: { "@id": FOUNDER_ID },
    },
    {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: "Bidisha Banerjee",
      jobTitle: "Founder & CEO",
      worksFor: { "@id": ORGANISATION_ID },
      sameAs: ["https://www.linkedin.com/in/bidisha-banerjee", "https://www.instagram.com/coach_author_bidishabanerjee"],
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, publisher: { "@id": ORGANISATION_ID } },
    article
      ? {
          "@type": "BlogPosting",
          "@id": `${url}#article`,
          headline: title,
          description,
          image: absolute(image),
          url,
          mainEntityOfPage: url,
          datePublished: article.publishedTime,
          dateModified: article.modifiedTime || article.publishedTime,
          articleSection: article.section,
          author: { "@id": FOUNDER_ID },
          publisher: { "@id": ORGANISATION_ID },
        }
      : { "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description, isPartOf: { "@id": `${SITE_URL}/#website` } },
  ];
  const segments = path.split("/").filter(Boolean);
  if (segments.length > 0) {
    const crumbs = [{ name: "Home", path: "/" }];
    if (segments.length > 1 && crumbNames[segments[0]]) crumbs.push({ name: crumbNames[segments[0]], path: `/${segments[0]}` });
    crumbs.push({ name: title, path });
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: absolute(crumb.path) })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** The page's SEO tags as HTML. The server puts this in <head>; the browser swaps it in on navigation. */
export function seoHeadHtml(props: SeoProps) {
  const { path = "/", image = DEFAULT_IMAGE, article } = props;
  const title = `${props.title} | ${SITE_NAME}`;
  const description = clampDescription(props.description);
  const url = absolute(path);
  const imageUrl = absolute(image);
  const robots = props.noIndex || props.notFound || path.startsWith("/admin") ? "noindex, nofollow" : "index, follow, max-image-preview:large";
  const meta: [string, string, string | undefined][] = [
    ["name", "description", description],
    ["name", "robots", robots],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:type", article ? "article" : "website"],
    ["property", "og:url", url],
    ["property", "og:site_name", SITE_NAME],
    ["property", "og:locale", "en_IN"],
    ["property", "og:image", imageUrl],
    ["property", "article:published_time", article?.publishedTime],
    ["property", "article:modified_time", article?.modifiedTime],
    ["property", "article:author", article?.author],
    ["property", "article:section", article?.section],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
    ["name", "twitter:image", imageUrl],
  ];
  const jsonLd = JSON.stringify(structuredData({ ...props, title: props.title, description, path, image })).replace(/</g, "\\u003c");
  return [
    `<title data-seo>${escapeAttribute(title)}</title>`,
    ...meta.filter(([, , content]) => content).map(([attribute, key, content]) => `<meta ${attribute}="${key}" content="${escapeAttribute(content!)}" data-seo>`),
    props.notFound ? "" : `<link rel="canonical" href="${escapeAttribute(url)}" data-seo>`,
    `<script type="application/ld+json" data-seo>${jsonLd}</script>`,
  ].join("\n");
}
