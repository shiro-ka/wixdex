import type { RequestHandler } from './$types';
import { ctx } from '$lib/server/context';
import { resolveAtName } from '$lib/server/resolveUser';
import { cardImageUrl } from '$lib/utils/cardImages';
import { loadDeckCards, ogThumbPath, pickOgCard } from '$lib/server/og/card';
import { fetchImageDataUri, renderOg } from '$lib/server/og/render';
import type { OgCardPlacement } from '$lib/server/og/design';

const PLACEMENTS: OgCardPlacement[] = ['whole', 'crop', 'tilt'];

async function fallback(fetchImpl: typeof fetch): Promise<Response> {
  const res = await fetchImpl('/og.png');
  return new Response(res.body, {
    status: res.ok ? 200 : 404,
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300' },
  });
}

export const GET: RequestHandler = async (event) => {
  try {
    const { db, decks } = ctx(event);
    const resolved = await resolveAtName(db, event.params.username);
    if (!resolved) return fallback(event.fetch);
    const deck = await decks.getPublicDeckBySlug(resolved.user.id, event.params.slug);
    if (!deck) return fallback(event.fetch);

    const cards = await loadDeckCards(deck.slots, event.fetch);
    const card = pickOgCard(deck.slots, cards);
    const [imageSrc, logoSrc] = await Promise.all([
      card ? fetchImageDataUri(cardImageUrl(ogThumbPath(card.image))) : Promise.resolve(null),
      fetchImageDataUri(new URL('/wixdex.png', event.url).href, event.fetch),
    ]);
    if (!logoSrc) return fallback(event.fetch);

    const p = event.url.searchParams.get('p') as OgCardPlacement | null;
    return await renderOg(
      { name: deck.name, atName: resolved.atName, imageSrc },
      logoSrc,
      event.platform?.context,
      p && PLACEMENTS.includes(p) ? p : undefined,
    );
  } catch {
    return fallback(event.fetch);
  }
};
