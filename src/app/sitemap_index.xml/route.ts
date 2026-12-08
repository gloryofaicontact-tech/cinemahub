export const revalidate = 86400;

export async function GET() {
  // We generated 16 chunks in sitemap.ts
  const chunks = Array.from({ length: 16 }, (_, i) => i);
  
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${chunks.map(i => `
        <sitemap>
          <loc>https://cinemahub.space/sitemap/${i}.xml</loc>
        </sitemap>
      `).join('')}
    </sitemapindex>
  `;
  
  return new Response(xml.trim(), {
    headers: {
      'Content-Type': 'text/xml',
    },
  });
}
