export async function requestOgImage(deckId: string, tries = 5): Promise<boolean> {
  for (let i = 0; i < tries; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, 800 * i));
    try {
      const res = await fetch(`/api/decks/${encodeURIComponent(deckId)}/og`, { method: 'POST' });
      if (res.ok) return true;
      if (res.status === 404) return false;
    } catch {}
  }
  return false;
}
