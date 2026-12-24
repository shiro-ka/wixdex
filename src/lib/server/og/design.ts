export type OgCardPlacement = 'whole' | 'crop' | 'tilt';

export const OG_DESIGN = {
  version: 3,
  width: 1200,
  height: 630,
  padding: 72,
  fontFamily: 'Zen Maru Gothic',
  color: {
    background: '#18181b',
    text: '#ffffff',
    subText: '#a1a1aa',
    accent: '#f97316',
  },
  brand: {
    logoSize: 64,
    wordSize: 44,
    gap: 16,
  },
  name: {
    sizes: [112, 96, 84, 72, 64, 56],
    maxLines: 3,
    lineHeight: 1.25,
    weight: 700,
    gap: 24,
  },
  author: {
    size: 36,
    weight: 400,
    bottom: 120,
  },
  card: {
    placement: 'tilt' as OgCardPlacement,
    thumb: { width: 600, height: 838 },
    whole: { height: 520, right: 72, radius: 20 },
    crop: { width: 520, top: 0.12, height: 0.5 },
    tilt: { height: 620, right: -40, top: 60, angle: 8, radius: 24 },
    textGap: 56,
  },
};

export type OgDesign = typeof OG_DESIGN;
