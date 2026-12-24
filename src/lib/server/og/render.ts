import { OG_DESIGN, type OgCardPlacement } from './design';
import { ogLayout, type OgDeck } from './layout';

export const OG_CACHE = 'public, max-age=86400, s-maxage=86400';

export async function fetchImageDataUri(url: string, fetchImpl: typeof fetch = fetch): Promise<string | null> {
  try {
    const res = await fetchImpl(url);
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') ?? '';
    if (!/^image\/(png|jpe?g)$/.test(ct)) return null;
    const b64 = Buffer.from(new Uint8Array(await res.arrayBuffer())).toString('base64');
    return `data:${ct};base64,${b64}`;
  } catch {
    return null;
  }
}

export async function renderOg(
  deck: OgDeck,
  logoSrc: string,
  ctx: { waitUntil(p: Promise<unknown>): void } | undefined,
  placement?: OgCardPlacement,
): Promise<Response> {
  const { ImageResponse, GoogleFont, cache } = await import('@cf-wasm/og/workerd');
  if (ctx) cache.setExecutionContext(ctx as never);
  const d = OG_DESIGN;
  const text = `wixdex${deck.name}@${deck.atName}…無題のデッキ`;
  const font = (weight: 400 | 700) => new GoogleFont(d.fontFamily, { name: d.fontFamily, weight, text });
  const res = await ImageResponse.async(ogLayout(deck, d, logoSrc, placement) as never, {
    width: d.width,
    height: d.height,
    format: 'png',
    fonts: [font(400), font(700)],
  });
  res.headers.set('Cache-Control', OG_CACHE);
  return res;
}
