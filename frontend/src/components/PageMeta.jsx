import { useEffect } from 'react';

export function PageMeta({title,description,image,keywords,structuredData}) {
  useEffect(() => {
    document.title = title;
    const canonicalUrl = window.location.origin + window.location.pathname;
    const setMeta = (selector, attr, value) => {
      if (!value) return;
      let tag = document.head.querySelector(selector);
      if (!tag) { tag = document.createElement('meta'); document.head.appendChild(tag); }
      tag.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]','content',description);
    setMeta('meta[name="keywords"]','content',keywords);
    setMeta('meta[property="og:title"]','content',title);
    setMeta('meta[property="og:description"]','content',description);
    setMeta('meta[property="og:url"]','content',canonicalUrl);
    setMeta('meta[property="og:type"]','content','website');
    setMeta('meta[property="og:site_name"]','content','AH TECHVISION');
    setMeta('meta[property="og:image"]','content',image);
    setMeta('meta[name="twitter:card"]','content',image?'summary_large_image':'summary');
    setMeta('meta[name="twitter:title"]','content',title);
    setMeta('meta[name="twitter:description"]','content',description);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = canonicalUrl;
    let schemaTag = document.getElementById('page-structured-data');
    if (structuredData) {
      if (!schemaTag) { schemaTag = document.createElement('script'); schemaTag.id = 'page-structured-data'; schemaTag.type = 'application/ld+json'; document.head.appendChild(schemaTag); }
      schemaTag.textContent = JSON.stringify(structuredData);
    } else schemaTag?.remove();
  },[title,description,image,keywords,structuredData]);
  return null;
}
