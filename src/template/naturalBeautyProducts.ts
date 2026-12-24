export interface NaturalProduct {
  id: string
  name: string
  price: number
  category: string
  image: string
  highlights: string[]
}

export const NATURAL_BEAUTY_PRODUCTS: NaturalProduct[] = [
  {
    id: 'restorative-anti-wrinkle-daily-face-cream',
    image: '/products/restorative-anti-wrinkle-daily-face-cream.jpg',
    name: 'Restorative Anti-Wrinkle Daily Face Cream',
    price: 292.49,
    category: 'Beauty & Skincare',
    highlights: [
      '1 oz (30 mL) of rich daily hydration',
      'Formulated to soften the look of fine lines',
      'Layers beautifully under makeup',
    ],
  },
  {
    id: 'peptide-wrinkle-cream',
    image: '/products/peptide-wrinkle-cream.jpg',
    name: 'Peptide Wrinkle Cream',
    price: 22.97,
    category: 'Beauty & Skincare',
    highlights: [
      'Peptide-rich anti-aging formula',
      'Targets fine lines and loss of firmness',
      'Lightweight, fast-absorbing finish',
    ],
  },
  {
    id: 'ginseng-gold-polypeptide-anti-wrinkle-serum-2-bottles',
    image: '/products/ginseng-gold-polypeptide-anti-wrinkle-serum-2-bottles.jpg',
    name: 'Ginseng Gold Polypeptide Anti-Wrinkle Serum (2 Bottles)',
    price: 18.70,
    category: 'Beauty & Skincare',
    highlights: [
      'One whole ginseng root in every bottle',
      'Set of two 15 mL bottles',
      'Helps improve firmness and moisture retention',
    ],
  },
  {
    id: 'embryolisse-lait-cr-me-concentr-moisturizer-primer',
    image: '/products/embryolisse-lait-cr-me-concentr-moisturizer-primer.jpg',
    name: 'Embryolisse Lait-Crème Concentré Moisturizer & Primer',
    price: 39.90,
    category: 'Beauty & Skincare',
    highlights: [
      'Shea butter and aloe vera formula',
      'Non-comedogenic, suitable for all skin types',
      'Moisturizer, primer and makeup remover in one',
    ],
  },
  {
    id: 'the-mist-have-hydrating-toner-face-mist',
    image: '/products/the-mist-have-hydrating-toner-face-mist.jpg',
    name: 'The Mist Have Hydrating Toner Face Mist',
    price: 30.00,
    category: 'Beauty & Skincare',
    highlights: [
      '50 mL vegan, cruelty-free formula',
      'Works as toner, refresher and light moisturizer',
      'Preps skin for serums and makeup',
    ],
  },
  {
    id: 'glow-restore-batana-oil-hair-mask',
    image: '/products/glow-restore-batana-oil-hair-mask.jpg',
    name: 'Glow Restore Batana Oil Hair Mask',
    price: 28.92,
    category: 'Haircare & Body Care',
    highlights: [
      'Powered by nourishing batana oil',
      'Repairs frizz, dryness and breakage',
      'Suitable for all hair types',
    ],
  },
  {
    id: 'comb-scalp-massager',
    image: '/products/comb-scalp-massager.jpg',
    name: 'Comb Scalp Massager',
    price: 102.11,
    category: 'Self-Care & Spa Essentials',
    highlights: [
      'Soft flexible bristles for daily use',
      'Encourages circulation and relieves tension',
      'Lightweight, comfortable grip',
    ],
  },
  {
    id: 'collagen-lifting-face-mask',
    image: '/products/collagen-lifting-face-mask.jpg',
    name: 'Collagen Lifting Face Mask',
    price: 44.93,
    category: 'Self-Care & Spa Essentials',
    highlights: [
      'Infused with skin-plumping collagen',
      'Full-face 23.5 × 16.8 cm sheet',
      'Perfect for a weekly at-home spa night',
    ],
  },
  {
    id: 'body-face-massage-ice-roller',
    image: '/products/body-face-massage-ice-roller.jpg',
    name: 'Body & Face Massage Ice Roller',
    price: 51.97,
    category: 'Self-Care & Spa Essentials',
    highlights: [
      'Cryotherapy cooling and massage in one',
      'De-puffs and refreshes tired skin',
      'Reusable freezer core, easy to clean',
    ],
  },
  {
    id: 'purebrush-uv-sanitizer',
    image: '/products/purebrush-uv-sanitizer.jpg',
    name: 'PureBrush UV Sanitizer',
    price: 79.61,
    category: 'Beauty Tools & Accessories',
    highlights: [
      'Advanced UV-C light technology',
      'Doubles as a compact holder',
      'Ideal for travel and shared bathrooms',
    ],
  },
  {
    id: 'rechargeable-makeup-brush-cleaner',
    image: '/products/rechargeable-makeup-brush-cleaner.jpg',
    name: 'Rechargeable Makeup Brush Cleaner',
    price: 39.06,
    category: 'Beauty Tools & Accessories',
    highlights: [
      '8W motor with 7000 rpm spin speed',
      'Cleans and dries brushes in seconds',
      'Fits most brush sizes with included collars',
    ],
  },
  {
    id: 'skin-rejuvenation-led-facial-device',
    image: '/products/skin-rejuvenation-led-facial-beauty-device.jpg',
    name: 'Skin Rejuvenation LED Facial Beauty Device',
    price: 51.53,
    category: 'Beauty Tools & Accessories',
    highlights: [
      'Multi-spectrum LED light therapy',
      'Targets dullness, fine lines and texture',
      'Rechargeable and travel friendly',
    ],
  },
  {
    id: 'lemon-turmeric-kojic-soap',
    image: '/products/lemon-turmeric-kojic-soap.jpg',
    name: 'Lemon Turmeric Kojic Soap',
    price: 27.29,
    category: 'Haircare & Body Care',
    highlights: [
      'Kojic acid helps soften dark spots',
      'Turmeric calms and soothes irritation',
      'Gentle enough for face and body',
    ],
  },
  {
    id: 'oilwise-anti-stretch-cream-argan-serum-set',
    image: '/products/oilwise-anti-stretch-cream-argan-hair-serum-set.jpg',
    name: 'Oilwise Anti-Stretch Cream & Argan Hair Serum Set',
    price: 172.98,
    category: 'Haircare & Body Care',
    highlights: [
      'Coconut, sesame, lavender, macadamia and shea oils',
      'Argan serum smooths and protects hair',
      'GMP-registered production',
    ],
  },
  {
    id: 'soothing-natural-body-oil',
    image: '/products/soothing-natural-body-oil.jpg',
    name: 'Soothing Natural Body Oil',
    price: 55.55,
    category: 'Haircare & Body Care',
    highlights: [
      'Blend of naturally derived nourishing oils',
      'Ideal for dry and sensitive skin',
      'Absorbs quickly with a soft, non-greasy finish',
    ],
  },
]