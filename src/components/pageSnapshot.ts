// Draws a live page element into a canvas, so the 3D book can use it as a texture.
// The page is wrapped in an SVG image, which cannot load anything: styles, fonts and photos go in inline.

const VIEWPORT = 1440; // the page's lg:/xl: rules are resolved against the SVG's own width
const SCALE = 2;

const dataUrls = new Map<string, Promise<string>>();
function toDataUrl(url: string) {
  let hit = dataUrls.get(url);
  if (!hit) {
    hit = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status} ${url}`);
        return res.blob();
      })
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          })
      );
    dataUrls.set(url, hit);
    hit.catch(() => dataUrls.delete(url));
  }
  return hit;
}

async function inlineFont(rule: CSSFontFaceRule) {
  const url = /url\("?([^")]+)"?\)/.exec(rule.cssText)![1];
  try {
    return rule.cssText.replace(url, await toDataUrl(url));
  } catch (error) {
    console.error('Font missing from the 3D book', url, error); // the other faces still go in
    return '';
  }
}

let styles: Promise<string> | null = null;
function loadStyles() {
  styles ??= (async () => {
    const rules = [...document.styleSheets]
      .filter((sheet) => !sheet.href || sheet.href.startsWith(location.origin))
      .flatMap((sheet) => [...sheet.cssRules]);
    const css = await Promise.all(
      rules.map((rule) => (rule instanceof CSSFontFaceRule ? inlineFont(rule) : rule.cssText))
    );
    return `${css.join('\n').replaceAll('html.dark', '.dark')}\n*,*::before,*::after{animation:none!important;transition:none!important}\n.page-scroll{overflow:hidden!important}`;
  })();
  return styles;
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not draw the page image'));
    img.src = src;
  });
}

/** Copy of a page without the traces of the pointer on it (button tilt, click ripples). */
function printable(page: HTMLElement) {
  const clone = page.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.tactile-ripple').forEach((el) => el.remove());
  clone.querySelectorAll<HTMLElement>('.tactile-btn').forEach((el) => el.removeAttribute('style'));
  return clone;
}

const serialize = (page: HTMLElement) => new XMLSerializer().serializeToString(page);

/** Tells whether a page changed since it was last drawn. */
export const pageMarkup = (page: HTMLElement) => serialize(printable(page));

export async function snapshotPage(page: HTMLElement, width: number, height: number, dark: boolean) {
  const clone = printable(page);
  await Promise.all(
    [...clone.querySelectorAll('img')].map(async (img) => {
      img.src = await toDataUrl(img.src);
      img.removeAttribute('loading');
    })
  );
  const css = (await loadStyles()).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" class="${dark ? 'dark' : ''}" width="${VIEWPORT}" height="${height}">` +
    `<style>${css}</style><foreignObject width="${width}" height="${height}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;line-height:1.5;font-size:16px;-webkit-font-smoothing:antialiased">` +
    `${serialize(clone)}</div></foreignObject></svg>`;
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  const canvas = document.createElement('canvas');
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  canvas.getContext('2d')!.drawImage(img, 0, 0, VIEWPORT * SCALE, height * SCALE);
  return canvas;
}
