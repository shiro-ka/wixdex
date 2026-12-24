import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { ctx } from '$lib/server/context';
import { cardImageUrl } from '$lib/utils/cardImages';
import { loadDeckCards, ogThumbPath, pickOgCard } from '$lib/server/og/card';
import { fetchImageDataUri, renderOg } from '$lib/server/og/render';
import { deleteDeckOg, ogKey, ogVersion } from '$lib/server/og/store';

export const POST: RequestHandler = async (event) => {
  const { env, decks } = ctx(event);
  const deck = await decks.getPublicDeckForOg(event.params.id);
  if (!deck) return json({ ready: false }, { status: 404 });

  const key = ogKey(deck.id, deck.updatedAt);
  const version = ogVersion(deck.updatedAt);
  if (await env.OG_IMAGES.head(key)) return json({ ready: true, version });

  const cards = await loadDeckCards(deck.slots, event.fetch);
  const card = pickOgCard(deck.slots, cards);
  const [imageSrc, logoSrc] = await Promise.all([
    card ? fetchImageDataUri(cardImageUrl(ogThumbPath(card.image))) : Promise.resolve(null),
    fetchImageDataUri(new URL('/wixdex.png', event.url).href, event.fetch),
  ]);
  if (!logoSrc) return json({ ready: false }, { status: 503 });

  const res = await renderOg({ name: deck.name, atName: deck.atName, imageSrc }, logoSrc, event.platform?.context);
  await env.OG_IMAGES.put(key, await res.arrayBuffer(), { httpMetadata: { contentType: 'image/png' } });
  event.platform?.context.waitUntil(deleteDeckOg(env.OG_IMAGES, deck.id, key));
  return json({ ready: true, version });
};
