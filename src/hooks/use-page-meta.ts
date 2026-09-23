import { useEffect } from 'react';

type PageMetaOptions = {
  title: string;
  description: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  canonical?: string;
  noIndex?: boolean;
};

const DEFAULT_IMAGE =
  'https://zebralinkcard.com/og-image.png';

const PRIVATE_PATH_PREFIXES = [
  '/dashboard',
  '/my-card',
  '/auth',
  '/reset-password',
  '/settings',
  '/admin',
];

function upsertMeta(
  selector: string,
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  let element = document.head.querySelector<HTMLMetaElement>(
    selector
  );

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link =
    document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );

  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }

  link.setAttribute('href', href);
}

export function usePageMeta({
  title,
  description,
  ogImage = DEFAULT_IMAGE,
  ogUrl,
  ogType = 'website',
  canonical,
  noIndex = false,
}: PageMetaOptions) {
  useEffect(() => {
    const pathname = window.location.pathname;

    const isPrivatePath =
      PRIVATE_PATH_PREFIXES.some((prefix) =>
        pathname.startsWith(prefix)
      );

    const canonicalUrl =
      canonical ||
      ogUrl ||
      `${window.location.origin}${pathname}`;

    const robotsValue =
      noIndex || isPrivatePath
        ? 'noindex, nofollow, noarchive'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    document.title = title;

    upsertMeta(
      'meta[name="description"]',
      'name',
      'description',
      description
    );

    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      robotsValue
    );

    upsertMeta(
      'meta[name="googlebot"]',
      'name',
      'googlebot',
      robotsValue
    );

    upsertMeta(
      'meta[property="og:title"]',
      'property',
      'og:title',
      title
    );

    upsertMeta(
      'meta[property="og:description"]',
      'property',
      'og:description',
      description
    );

    upsertMeta(
      'meta[property="og:type"]',
      'property',
      'og:type',
      ogType
    );

    upsertMeta(
      'meta[property="og:url"]',
      'property',
      'og:url',
      canonicalUrl
    );

    upsertMeta(
      'meta[property="og:image"]',
      'property',
      'og:image',
      ogImage
    );

    upsertMeta(
      'meta[name="twitter:card"]',
      'name',
      'twitter:card',
      'summary_large_image'
    );

    upsertMeta(
      'meta[name="twitter:title"]',
      'name',
      'twitter:title',
      title
    );

    upsertMeta(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      description
    );

    upsertMeta(
      'meta[name="twitter:image"]',
      'name',
      'twitter:image',
      ogImage
    );

    upsertCanonical(canonicalUrl);
  }, [
    canonical,
    description,
    noIndex,
    ogImage,
    ogType,
    ogUrl,
    title,
  ]);
}
