import { useEffect } from 'react';

interface PageMeta {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
}

function setMetaTag(property: string, content: string, isName = false) {
  const attr = isName ? 'name' : 'property';
  let el = document.querySelector(`meta[${attr}="${property}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageMeta({
  title,
  description,
  ogTitle,
  ogDescription,
  ogImage = 'https://zebralinkcard.com/og-image.png',
  ogUrl,
  ogType = 'website',
}: PageMeta) {
  useEffect(() => {
    document.title = title;

    setMetaTag('description', description, true);

    setMetaTag('og:title', ogTitle || title);
    setMetaTag('og:description', ogDescription || description);
    setMetaTag('og:image', ogImage);
    setMetaTag('og:type', ogType);
    setMetaTag('og:url', ogUrl || window.location.href);

    setMetaTag('twitter:title', ogTitle || title, true);
    setMetaTag('twitter:description', ogDescription || description, true);
    setMetaTag('twitter:image', ogImage, true);

    return () => {
      document.title = 'ZebraLink Card - Premium Digital Business Cards for African Professionals';
    };
  }, [title, description, ogTitle, ogDescription, ogImage, ogUrl, ogType]);
}
