import type { APIRoute } from "astro";

type Post = { slug: string; status: string; last_edited_time: string };
const posts = import.meta.glob<Post>("./posts/*.mdx", {
  eager: true,
  import: "frontmatter",
});

export const GET: APIRoute = ({ site }) => {
  // Include public articles only, even when a local sync also has drafts.
  const entries = ["/", "/blog/", "/contact/"].map(
    (path) => `<url><loc>${new URL(path, site)}</loc></url>`,
  );
  for (const post of Object.values(posts)) {
    if (post.status !== "published") continue;
    const url = new URL(`/posts/${encodeURIComponent(post.slug)}/`, site);
    const modified = new Date(post.last_edited_time).toISOString();
    entries.push(`<url><loc>${url}</loc><lastmod>${modified}</lastmod></url>`);
  }
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
