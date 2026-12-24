import type { OgCardPlacement, OgDesign } from './design';

export interface OgDeck {
  name: string;
  atName: string;
  imageSrc: string | null;
}

type Style = Record<string, string | number>;
type Child = OgNode | string;
export interface OgNode {
  type: string;
  props: { style?: Style; src?: string; width?: number; height?: number; children?: Child | Child[] };
}

const el = (type: string, style: Style, children?: Child | Child[]): OgNode => ({ type, props: { style, children } });
const img = (src: string, width: number, height: number, style: Style = {}): OgNode => ({
  type: 'img',
  props: { src, width, height, style: { width, height, ...style } },
});

function charWidth(ch: string): number {
  return (ch.codePointAt(0) ?? 0) <= 0x024f ? 0.6 : 1;
}

export function fitName(name: string, boxWidth: number, boxHeight: number, d: OgDesign): { size: number; text: string } {
  const { sizes, maxLines, lineHeight } = d.name;
  let em = 0;
  for (const ch of name) em += charWidth(ch);
  const perLine = (size: number) => (boxWidth * 0.9) / size;
  const linesFor = (size: number) => Math.min(maxLines, Math.floor(boxHeight / (size * lineHeight)));
  for (const size of sizes) if (Math.ceil(em / perLine(size)) <= linesFor(size)) return { size, text: name };
  const size = sizes[sizes.length - 1];
  const room = perLine(size) * linesFor(size);
  let out = '';
  let w = 0;
  for (const ch of name) {
    w += charWidth(ch);
    if (w > room - 1) break;
    out += ch;
  }
  return { size, text: `${out}…` };
}

function cardNode(src: string, placement: OgCardPlacement, d: OgDesign): { node: OgNode; left: number } {
  const { width: tw, height: th } = d.card.thumb;
  const ratio = tw / th;
  if (placement === 'whole') {
    const { height: h, right, radius } = d.card.whole;
    const w = Math.round(h * ratio);
    const left = d.width - right - w;
    const node = el('div', { position: 'absolute', left, top: (d.height - h) / 2, display: 'flex', width: w, height: h, borderRadius: radius, overflow: 'hidden' }, [img(src, w, h)]);
    return { node, left };
  }
  if (placement === 'crop') {
    const { width: w, top, height } = d.card.crop;
    const left = d.width - w;
    const regionW = tw;
    const regionH = th * height;
    const scale = Math.max(w / regionW, d.height / regionH);
    const iw = Math.round(tw * scale);
    const ih = Math.round(th * scale);
    const ox = Math.round((w - regionW * scale) / 2);
    const oy = Math.round((d.height - regionH * scale) / 2 - th * top * scale);
    const node = el('div', { position: 'absolute', left, top: 0, display: 'flex', width: w, height: d.height, overflow: 'hidden' }, [
      img(src, iw, ih, { position: 'absolute', left: ox, top: oy }),
    ]);
    return { node, left };
  }
  const { height: h, right, top, angle, radius } = d.card.tilt;
  const w = Math.round(h * ratio);
  const left = d.width - right - w;
  const node = el('div', { position: 'absolute', left, top, display: 'flex', width: w, height: h, borderRadius: radius, overflow: 'hidden', transform: `rotate(${angle}deg)` }, [img(src, w, h)]);
  return { node, left: left - 24 };
}

export function ogLayout(deck: OgDeck, d: OgDesign, logoSrc: string, placement: OgCardPlacement = d.card.placement): OgNode {
  const p = d.padding;
  const card = deck.imageSrc ? cardNode(deck.imageSrc, placement, d) : null;
  const textRight = card ? card.left - d.card.textGap : d.width - p;
  const textWidth = textRight - p;
  const textHeight = d.height - p - d.author.bottom;
  const nameHeight = textHeight - d.brand.logoSize - d.author.size * 1.5 - d.name.gap * 2;
  const fit = fitName(deck.name || '無題のデッキ', textWidth, nameHeight, d);

  const text = el(
    'div',
    { position: 'absolute', left: p, top: p, width: textWidth, height: textHeight, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
    [
      el('div', { display: 'flex', alignItems: 'center', gap: d.brand.gap, height: d.brand.logoSize }, [
        img(logoSrc, d.brand.logoSize, d.brand.logoSize),
        el('div', { display: 'flex', fontSize: d.brand.wordSize, fontWeight: 700 }, [
          el('span', { color: d.color.text }, 'wix'),
          el('span', { color: d.color.accent }, 'dex'),
        ]),
      ]),
      el(
        'div',
        { display: 'block', color: d.color.text, fontSize: fit.size, fontWeight: d.name.weight, lineHeight: d.name.lineHeight, lineClamp: d.name.maxLines, wordBreak: 'break-word', overflow: 'hidden' },
        fit.text,
      ),
      el(
        'div',
        { display: 'block', color: d.color.subText, fontSize: d.author.size, fontWeight: d.author.weight, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
        `@${deck.atName}`,
      ),
    ],
  );

  return el(
    'div',
    { display: 'flex', position: 'relative', width: d.width, height: d.height, background: d.color.background, fontFamily: d.fontFamily },
    card ? [card.node, text] : [text],
  );
}
