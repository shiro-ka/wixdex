import type { R2Bucket } from '@cloudflare/workers-types';
import { OG_DESIGN } from './design';

export function ogVersion(updatedAt: number): string {
  return `${updatedAt}-v${OG_DESIGN.version}`;
}

export function ogKey(deckId: string, updatedAt: number): string {
  return `deck/${deckId}/${ogVersion(updatedAt)}.png`;
}

export async function deleteDeckOg(bucket: R2Bucket, deckId: string, keep?: string): Promise<void> {
  const listed = await bucket.list({ prefix: `deck/${deckId}/` });
  const keys = listed.objects.map((o) => o.key).filter((k) => k !== keep);
  if (keys.length) await bucket.delete(keys);
}
