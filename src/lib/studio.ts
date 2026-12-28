import { z } from 'zod';
import { parseSettings } from './invitation-data';

export const collections = {
  taman: {
    label: 'Taman Jawa',
    ink: '#384737',
    accent: '#986431',
    paper: '#faf7ee',
    effect: 'petals',
  },
  malam: {
    label: 'Rembulan',
    ink: '#fff5df',
    accent: '#e4bd80',
    paper: '#10233e',
    effect: 'stars',
  },
  mawar: {
    label: 'Rosé Klasik',
    ink: '#642939',
    accent: '#9c5261',
    paper: '#ffede9',
    effect: 'petals',
  },
} as const;
export type Collection = keyof typeof collections;
export const collectionKeys = Object.keys(collections) as Collection[];
export const sections = {
  quote: 'Kutipan',
  couple: 'Mempelai',
  countdown: 'Hitung mundur',
  events: 'Acara',
  info: 'Informasi',
  story: 'Kisah cinta',
  gallery: 'Galeri',
  video: 'Video',
  rsvp: 'RSVP',
  gift: 'Hadiah',
  wishes: 'Buku tamu',
  share: 'Bagikan',
};
export type Section = keyof typeof sections;
export const sectionKeys = Object.keys(sections) as Section[];
export const fonts = {
  serif: 'Playfair Display',
  cormorant: 'Cormorant Garamond',
  lora: 'Lora',
  script: 'Great Vibes',
  dancing: 'Dancing Script',
  sans: 'Jakarta Sans',
  montserrat: 'Montserrat',
  classic: 'Georgia',
};
export const ornaments = {
  divider: 'Pembatas Garis',
  crest: 'Monogram Bingkai',
  'arch-frame': 'Bingkai Lengkung',
  'floral-sprig': 'Ranting Bunga',
  heart: 'Hati',
  'star-cluster': 'Rasi Bintang',
} as const;
export type Ornament = keyof typeof ornaments;
export const ornamentKeys = Object.keys(ornaments) as Ornament[];
export const buttonStyles = {
  solid: 'Solid',
  outline: 'Garis Luar',
  glass: 'Kaca Transparan',
} as const;
export const eventStyles = {
  cards: 'Kartu',
  timeline: 'Linimasa',
} as const;
export const motions = {
  none: 'Diam',
  rise: 'Naik',
  fade: 'Pudar',
  zoom: 'Perbesar',
  float: 'Melayang',
  swing: 'Berayun',
  pulse: 'Berdenyut',
};
export const effects = {
  none: 'Tanpa efek',
  petals: 'Kelopak 3D',
  stars: 'Bintang 3D',
};
export const stock = (key: Collection) => '/studio/' + key + '.webp';
export const imageSource = z
  .string()
  .max(2048)
  .refine((src) => {
    if (
      collectionKeys.some((key) => stock(key) === src) ||
      src === '/studio/kupu.webp'
    )
      return true;
    try {
      const url = new URL(src);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
      return false;
    }
  }, 'Gunakan URL gambar HTTPS');
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const MAX_LAYERS = 40;
export const MAX_EXTRA_PAGES = 4;
export const layerSchema = z
  .object({
    id: z.string().regex(/^[\w-]{1,50}$/),
    x: z.number().min(0).max(360),
    y: z.number().min(0).max(640),
    width: z.number().min(20).max(720),
    height: z.number().min(8).max(1280),
    angle: z.number().min(-180).max(180),
    opacity: z.number().min(0).max(1),
    locked: z.boolean(),
    hidden: z.boolean(),
    motion: z.enum(Object.keys(motions) as (keyof typeof motions)[]),
    duration: z.number().min(0.2).max(10),
    delay: z.number().min(0).max(10),
    kind: z.enum(['text', 'image', 'oval', 'box', 'line', 'arch', 'ornament']),
    src: imageSource.optional(),
    ornament: z.enum(ornamentKeys).optional(),
    fit: z.enum(['cover', 'contain']),
    round: z.number().min(0).max(50),
    text: z.string().max(350),
    font: z.enum(Object.keys(fonts) as (keyof typeof fonts)[]),
    size: z.number().min(8).max(140),
    color,
    strokeColor: color.optional(),
    strokeWidth: z.number().min(0).max(20).optional(),
    shadow: z.boolean().optional(),
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    align: z.enum(['left', 'center', 'right']),
    spacing: z.number().min(0).max(12),
  })
  .strict()
  .refine((l) => l.kind !== 'image' || !!l.src)
  .refine((l) => l.kind !== 'ornament' || !!l.ornament);
const pageSchema = z
  .object({
    background: color,
    src: imageSource.optional(),
    shade: z.number().min(0).max(1),
    effect: z.enum(Object.keys(effects) as (keyof typeof effects)[]),
    layers: z
      .array(layerSchema)
      .max(MAX_LAYERS)
      .refine((items) => new Set(items.map((i) => i.id)).size === items.length),
  })
  .strict();
export const extraPageSchema = pageSchema
  .extend({
    id: z.string().regex(/^[\w-]{1,50}$/),
    title: z.string().trim().min(1).max(60),
  })
  .strict();
export const designSchema = z
  .object({
    version: z.literal(1),
    collection: z.enum(collectionKeys),
    cover: pageSchema,
    closing: pageSchema,
    order: z
      .array(z.enum(sectionKeys))
      .length(sectionKeys.length)
      .refine((arr) => new Set(arr).size === arr.length),
    hidden: z.array(z.enum(sectionKeys)).max(sectionKeys.length),
    button: z.string().trim().min(1).max(42),
    buttonColor: color,
    buttonText: color,
    buttonY: z.number().min(2).max(45).optional(),
    buttonStyle: z.enum(['solid', 'outline', 'glass']).optional(),
    heading: z.enum(Object.keys(fonts) as (keyof typeof fonts)[]),
    primary: color.optional(),
    secondary: color.optional(),
    openingEyebrow: z.string().max(80).optional(),
    openingTitle: z.string().max(120).optional(),
    openingBody: z.string().max(400).optional(),
    eventsStyle: z.enum(['cards', 'timeline']).optional(),
    extraPages: z
      .array(extraPageSchema)
      .max(MAX_EXTRA_PAGES)
      .refine((arr) => new Set(arr.map((p) => p.id)).size === arr.length)
      .optional(),
  })
  .strict()
  .refine((d) => JSON.stringify(d).length <= 120000, 'Desain terlalu besar');
export type Design = z.infer<typeof designSchema>;
export type Artboard = Design['cover'];
export type ExtraPage = z.infer<typeof extraPageSchema>;
export type Layer = z.infer<typeof layerSchema>;
export type Details = {
  brideName: string;
  groomName: string;
  weddingDate: string | Date | null;
  guestName?: string;
};
export const demo: Details = {
  groomName: 'Arga',
  brideName: 'Kirana',
  weddingDate: '2028-08-20',
  guestName: 'Dian & Keluarga',
};
export const draftKey = 'wedinvite.studio.v1';

export function readDesign(settings?: string | null) {
  return designSchema.safeParse(parseSettings(settings).design).data;
}

export function validSettings(raw: string) {
  try {
    const data = JSON.parse(raw);
    return (
      data !== null &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      (data.design === undefined || designSchema.safeParse(data.design).success)
    );
  } catch {
    return false;
  }
}

export function fillText(text: string, details: Details) {
  const date = details.weddingDate ? new Date(details.weddingDate) : null;
  const values: Record<string, string> = {
    pria: details.groomName,
    wanita: details.brideName,
    tamu: details.guestName || 'Bapak/Ibu/Saudara/i',
    tanggal:
      date && !isNaN(date.getTime())
        ? date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
          })
        : '',
  };
  return text.replace(
    /\{(pria|wanita|tanggal|tamu)\}/g,
    (_, name) => values[name]
  );
}

export function layer(id: string, values: Partial<Layer> = {}): Layer {
  return {
    id,
    kind: 'text',
    text: 'Teks baru',
    x: 180,
    y: 320,
    width: 260,
    height: 50,
    size: 24,
    angle: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    color: '#384737',
    font: 'serif',
    align: 'center',
    spacing: 0,
    motion: 'rise',
    duration: 1,
    delay: 0,
    fit: 'contain',
    round: 0,
    ...values,
  };
}

export function preset(collection: Collection = 'taman'): Design {
  const { ink, accent, paper, effect } = collections[collection];
  const dark = collection === 'malam',
    rose = collection === 'mawar';
  const base = { background: paper, src: stock(collection), shade: 0, effect };
  const label = (
    id: string,
    text: string,
    y: number,
    values: Partial<Layer> = {}
  ) =>
    layer(id, {
      text,
      y,
      font: 'sans',
      size: 11,
      height: 26,
      spacing: 2.6,
      color: ink,
      motion: 'fade',
      ...values,
    });
  const name = (id: string, text: string, y: number, delay: number) =>
    layer(id, {
      text,
      y,
      height: 80,
      width: 320,
      size: rose ? 57 : 48,
      font: rose ? 'script' : 'serif',
      color: ink,
      delay,
    });
  const start = rose ? 165 : dark ? 96 : 90;
  return {
    version: 1,
    collection,
    order: [...sectionKeys],
    hidden: [],
    button: 'Buka Undangan',
    buttonColor: dark ? accent : ink,
    buttonText: dark ? paper : '#ffffff',
    buttonY: 6,
    buttonStyle: 'solid',
    heading: 'serif',
    openingEyebrow: collections[collection].label,
    openingTitle: 'Dengan penuh rasa syukur',
    openingBody:
      'Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.',
    eventsStyle: 'cards',
    extraPages: [],
    cover: {
      ...base,
      layers: [
        ...(collection === 'taman'
          ? [
              layer('butterfly', {
                kind: 'image',
                src: '/studio/kupu.webp',
                x: 298,
                y: 259,
                width: 40,
                height: 40,
                motion: 'float',
                duration: 2.6,
              }),
            ]
          : []),
        label('title', 'THE WEDDING OF', start),
        name('groom', '{pria}', start + 58, 0.15),
        label('and', '&', start + 111, {
          font: 'script',
          size: 30,
          height: 39,
          width: 60,
          color: accent,
          motion: 'pulse',
          duration: 3,
          delay: 0.35,
        }),
        name('bride', '{wanita}', start + 155, 0.45),
        label('date', '{tanggal}', start + 214, {
          delay: 0.7,
          spacing: 1.5,
          size: 13,
        }),
      ],
    },
    closing: {
      ...base,
      layers: [
        label('thanks', 'Terima kasih', start + 58, {
          font: 'script',
          size: 54,
          height: 86,
          spacing: 0,
          width: 310,
        }),
        label('message', 'Atas kehadiran dan doa restu Anda', start + 122, {
          spacing: 0.25,
          size: 13,
          delay: 0.25,
          width: 308,
        }),
        label('couple', '{pria} & {wanita}', start + 175, {
          font: 'serif',
          spacing: 0,
          size: 26,
          height: 60,
          delay: 0.5,
          width: 310,
        }),
      ],
    },
  };
}

export function loadDraft(): { design: Design; details: Details } | undefined {
  try {
    return z
      .object({
        design: designSchema,
        details: z.object({
          groomName: z.string().max(120),
          brideName: z.string().max(120),
          weddingDate: z.union([z.iso.date(), z.literal(''), z.null()]),
        }),
      })
      .safeParse(JSON.parse(localStorage.getItem(draftKey) || 'null')).data;
  } catch {
    return undefined;
  }
}
