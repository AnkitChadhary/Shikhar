import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/site.js';

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function Seo({
  title,
  description,
  path = '/',
  image,
  type = 'website',
  noIndex = false,
  jsonLd = null,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${SITE_CONFIG.fullName}`
      : `${SITE_CONFIG.brandName} — Curated Himachal & Uttarakhand Tour Packages`;
    const canonicalUrl = `${SITE_CONFIG.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const ogImage = image
      ? image.startsWith('http')
        ? image
        : `${SITE_CONFIG.siteUrl}${image}`
      : SITE_CONFIG.defaultOgImage;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', canonicalUrl);

    // Open Graph
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', SITE_CONFIG.fullName);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImage);

    // Twitter Card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    // Structured Data (JSON-LD)
    const scriptId = 'shikhar-page-jsonld';
    const prev = document.getElementById(scriptId);
    if (prev) prev.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const activeScript = document.getElementById(scriptId);
      if (activeScript && jsonLd) activeScript.remove();
    };
  }, [title, description, path, image, type, noIndex, jsonLd]);

  return null;
}
