import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://allusalottery.com';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/login',
        '/*?q=*',
        '/*?*tab=*',
        '/results/*/*/lucky-numbers',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
