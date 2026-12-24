import type { RequestHandler } from './$types';
import { ctx } from '$lib/server/context';
import { resolveAtName } from '$lib/server/resolveUser';
import { OG_CACHE } from '$lib/server/og/render';
import { ogKey } from '$lib/server/og/store';

async function fallback(fetchImpl: typeof fetch): Promise<Response> {
  const res = await fetchImpl('/og.png');
  return new Response(res.body, {
    status: res.ok ? 200 : 404,
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300' },
  });
}

export const GET: RequestHandler = async (event) => {
  const { env, db, decks } = ctx(event);
  const resolved = await resolveAtName(db, event.params.username);
  if (!resolved) return fallback(event.fetch);
  const deck = await decks.getPublicDeckBySlug(resolved.user.id, event.params.slug);
  if (!deck) return fallback(event.fetch);

  const obj = await env.OG_IMAGES.get(ogKey(deck.id, deck.updatedAt));
  if (!obj) return fallback(event.fetch);
  return new Response(obj.body as unknown as ReadableStream, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': OG_CACHE },
  });
};
