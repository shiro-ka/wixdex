import type { Card, DeckSlot } from '$lib/types';

export function pickOgCard(slots: DeckSlot[], cardMap: Map<string, Card>): Card | null {
  let best: Card | null = null;
  for (const s of slots) {
    if (s.slot !== 'lrig') continue;
    const card = cardMap.get(s.cardId);
    if (!card || card.cardType?.[0] !== 'ルリグ' || !card.image) continue;
    if (!best || (card.level ?? 0) > (best.level ?? 0)) best = card;
  }
  return best;
}

export function cardSetOf(cardId: string): string | null {
  const i = cardId.lastIndexOf('-');
  return i > 0 ? cardId.slice(0, i) : null;
}

export async function loadDeckCards(slots: DeckSlot[], fetchImpl: typeof fetch): Promise<Map<string, Card>> {
  const sets = new Set<string>();
  for (const s of slots) {
    if (s.slot !== 'lrig') continue;
    const set = cardSetOf(s.cardId);
    if (set && /^[A-Za-z0-9-]+$/.test(set)) sets.add(set);
  }
  const map = new Map<string, Card>();
  await Promise.all(
    [...sets].map(async (set) => {
      const res = await fetchImpl(`/assets/cards_json/${set}.json`);
      if (!res.ok) return;
      for (const card of (await res.json()) as Card[]) if (card.cardID) map.set(card.cardID, card);
    }),
  );
  return map;
}

export function ogThumbPath(image: string): string {
  return `og/${image.replace(/\.webp$/, '.jpg')}`;
}
