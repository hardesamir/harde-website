import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { useT } from '../i18n/t';
import type { Locale } from '../i18n/locales';

/**
 * Attributes that turn an <a> into a cinematic-viewer trigger.
 * Spread onto the link that wraps a poster or photo:
 *   <a {...await lightboxAttrs(img, 'works', 'Sara — 2027')}>…</a>
 *
 * Every link with the same group opens in one viewer, in page order, so
 * visitors can swipe from one to the next. The href stays a real full-size
 * image, so the link still works without JavaScript.
 */
export async function lightboxAttrs(img: ImageMetadata, group: string, caption = '', locale: Locale = 'en') {
  const t = useT(locale);
  const [full, thumb] = await Promise.all([
    getImage({ src: img, width: Math.min(img.width, 2200), format: 'webp' }),
    getImage({ src: img, width: 200, format: 'webp' }),
  ]);
  return {
    href: full.src,
    'data-lb': group,
    'data-lb-w': String(full.attributes.width ?? img.width),
    'data-lb-h': String(full.attributes.height ?? img.height),
    'data-lb-thumb': thumb.src,
    'data-lb-caption': caption,
    'data-cursor': 'view',
    'aria-label': t('lightbox_openAria', { caption: caption || t('lightbox_frame') }),
  };
}

/** Same as lightboxAttrs, for a video that plays inside the viewer. */
export async function lightboxVideoAttrs(
  cover: ImageMetadata,
  group: string,
  caption: string,
  embedUrl: string,
  pageUrl: string,
  locale: Locale = 'en'
) {
  const t = useT(locale);
  const thumb = await getImage({ src: cover, width: 200, format: 'webp' });
  return {
    href: pageUrl,
    'data-lb': group,
    'data-lb-video': embedUrl,
    'data-lb-w': '1920',
    'data-lb-h': '1080',
    'data-lb-thumb': thumb.src,
    'data-lb-caption': caption,
    'data-cursor': 'view',
    'aria-label': t('lightbox_playAria', { caption }),
  };
}
