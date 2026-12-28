import { describe, it, expect } from 'vitest';
import {
  preset,
  collectionKeys,
  designSchema,
  fillText,
  readDesign,
  validSettings,
  demo,
  imageSource,
  MAX_LAYERS,
} from '@/lib/studio';

describe('Studio documents', () => {
  it.each(collectionKeys)('round trips the entire %s composition', (key) => {
    const design = preset(key);
    const raw = JSON.stringify({ design, showInSearch: false });
    expect(validSettings(raw)).toBe(true);
    expect(readDesign(raw)).toEqual(design);
  });
  it('keeps classic invitations readable and ignores corrupt designs', () => {
    expect(validSettings('{"showInSearch":false}')).toBe(true);
    for (const raw of ['{', '{}', '{"design":{"version":2}}'])
      expect(readDesign(raw)).toBeUndefined();
  });
  it('rejects invalid images, sizes, IDs, orders and layer counts', () => {
    for (const src of [
      'data:text/html,hi',
      'http://example.org',
      '/login',
      'javascript:alert(1)',
      '//bad',
    ])
      expect(imageSource.safeParse(src).success).toBe(false);
    expect(
      imageSource.safeParse('https://example.org/animated.webp').success
    ).toBe(true);
    const base = preset();
    const first = base.cover.layers[0];
    for (const layers of [
      [first, first],
      [{ ...first, width: 0 }],
      [{ ...first, angle: 181 }],
      [{ ...first, src: undefined }],
      Array.from({ length: MAX_LAYERS + 1 }, (_, i) => ({
        ...first,
        id: String(i),
      })),
    ]) {
      expect(
        designSchema.safeParse({ ...base, cover: { ...base.cover, layers } })
          .success
      ).toBe(false);
    }
    expect(
      validSettings(
        JSON.stringify({
          design: { ...base, order: base.order.map(() => 'rsvp') },
        })
      )
    ).toBe(false);
  });
  it('formats linked data without recursively substituting guest input', () => {
    expect(
      fillText('{pria} & {wanita} | {tanggal} | {tamu}', {
        ...demo,
        guestName: '{pria}',
      })
    ).toBe('Arga & Kirana | 20 Agustus 2028 | {pria}');
  });
  it('supports extended Studio customization fields and validates extraPages & ornaments', () => {
    const base = preset('taman');
    const extended = {
      ...base,
      openingEyebrow: 'Taman Jawa',
      openingTitle: 'Bismillahirrahmanirrahim',
      openingBody: 'Dengan memohon rahmat dan ridha-Nya.',
      buttonY: 12,
      buttonStyle: 'glass' as const,
      eventsStyle: 'timeline' as const,
      cover: {
        ...base.cover,
        layers: [
          ...base.cover.layers,
          {
            ...base.cover.layers[0],
            id: 'orn-1',
            kind: 'ornament' as const,
            ornament: 'divider' as const,
            strokeWidth: 1.5,
            shadow: true,
          },
          {
            ...base.cover.layers[0],
            id: 'arch-1',
            kind: 'arch' as const,
            strokeColor: '#986431',
            strokeWidth: 2,
          },
        ],
      },
      extraPages: [
        {
          id: 'pg-custom',
          title: 'Doa & Harapan',
          background: '#faf7ee',
          shade: 0,
          effect: 'none' as const,
          layers: [],
        },
      ],
    };
    expect(designSchema.safeParse(extended).success).toBe(true);
    expect(
      designSchema.safeParse({
        ...base,
        cover: {
          ...base.cover,
          layers: [
            {
              ...base.cover.layers[0],
              id: 'bad-orn',
              kind: 'ornament',
              ornament: undefined,
            },
          ],
        },
      }).success
    ).toBe(false);
    const legacy = {
      version: 1,
      collection: 'taman',
      cover: base.cover,
      closing: base.closing,
      order: base.order,
      hidden: base.hidden,
      button: base.button,
      buttonColor: base.buttonColor,
      buttonText: base.buttonText,
      heading: base.heading,
    };
    expect(designSchema.safeParse(legacy).success).toBe(true);
  });
});
