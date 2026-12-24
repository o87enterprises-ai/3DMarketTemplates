export interface PaymentLinks {
  [productId: string]: string
}

/**
 * Stripe Payment Links keyed by product id.
 * Create links at https://dashboard.stripe.com/payment-links
 * then paste the URL for each SKU here.
 */
export const PAYMENT_LINKS: PaymentLinks = {
  'restorative-anti-wrinkle-daily-face-cream':
    'https://buy.stripe.com/REPLACE_ME',
  'peptide-wrinkle-cream':
    'https://buy.stripe.com/REPLACE_ME',
  'ginseng-gold-polypeptide-anti-wrinkle-serum-2-bottles':
    'https://buy.stripe.com/REPLACE_ME',
  'embryolisse-lait-cr-me-concentr-moisturizer-primer':
    'https://buy.stripe.com/REPLACE_ME',
  'the-mist-have-hydrating-toner-face-mist':
    'https://buy.stripe.com/REPLACE_ME',
  'glow-restore-batana-oil-hair-mask':
    'https://buy.stripe.com/REPLACE_ME',
  'comb-scalp-massager':
    'https://buy.stripe.com/REPLACE_ME_SCALP',
  'collagen-lifting-face-mask':
    'https://buy.stripe.com/REPLACE_ME_COLLAGEN',
  'body-face-massage-ice-roller':
    'https://buy.stripe.com/REPLACE_ME_ICE_ROLLER',
  'purebrush-uv-sanitizer':
    'https://buy.stripe.com/REPLACE_ME_UV',
  'rechargeable-makeup-brush-cleaner':
    'https://buy.stripe.com/REPLACE_ME_CLEANER',
  'skin-rejuvenation-led-facial-device':
    'https://buy.stripe.com/REPLACE_ME_LED',
  'lemon-turmeric-kojic-soap':
    'https://buy.stripe.com/REPLACE_ME_SOAP',
  'oilwise-anti-stretch-cream-argan-serum-set':
    'https://buy.stripe.com/REPLACE_ME_SET',
  'soothing-natural-body-oil':
    'https://buy.stripe.com/REPLACE_ME_BODY_OIL',
}

export interface CheckoutResult {
  ok: boolean
  url?: string
  message?: string
}

export function openCheckout(items: Array<{ productId: string; name: string }>): CheckoutResult {
  if (items.length === 0) {
    return { ok: false, message: 'Bag is empty' }
  }

  // Stripe Payment Links are per-SKU. For multi-item checkout, wire
  // this to open-pay (or Stripe Checkout) when that layer is ready.
  const link = PAYMENT_LINKS[items[0].productId]
  if (!link || link.includes('REPLACE_ME')) {
    return {
      ok: false,
      message:
        'Payment link not configured for this product. Add it to PAYMENT_LINKS in payments.ts.',
    }
  }

  window.open(link, '_blank', 'noopener,noreferrer')
  return { ok: true, url: link }
}