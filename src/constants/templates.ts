import type {
  FontFamilyName,
  TemplateId,
  TypographyElementKey,
  TypographyElementStyle,
  WeddingTypography,
} from '../types/wedding';

export type FontGroup = 'serif' | 'script' | 'sans';

export const FONT_LIBRARY: { name: FontFamilyName; category: string; group: FontGroup }[] = [
  // Serifs
  { name: 'Playfair Display', category: 'Classic Serif', group: 'serif' },
  { name: 'Cormorant Garamond', category: 'Editorial Serif', group: 'serif' },
  { name: 'Bodoni Moda', category: 'High-Contrast Luxury', group: 'serif' },
  { name: 'Cinzel', category: 'Classical Display', group: 'serif' },
  { name: 'EB Garamond', category: 'Heritage Serif', group: 'serif' },
  { name: 'Libre Baskerville', category: 'Book Serif', group: 'serif' },
  { name: 'Lora', category: 'Warm Serif', group: 'serif' },
  { name: 'Merriweather', category: 'Readable Serif', group: 'serif' },
  // Calligraphy & Scripts
  { name: 'Great Vibes', category: 'Calligraphic Script', group: 'script' },
  { name: 'Alex Brush', category: 'Flowing Brush Script', group: 'script' },
  { name: 'Allura', category: 'Graceful Script', group: 'script' },
  { name: 'Pinyon Script', category: 'Formal Copperplate', group: 'script' },
  { name: 'Parisienne', category: 'Romantic Script', group: 'script' },
  { name: 'Tangerine', category: 'Tall Calligraphy', group: 'script' },
  { name: 'Sacramento', category: 'Monoline Script', group: 'script' },
  { name: 'Dancing Script', category: 'Lively Script', group: 'script' },
  // Clean Sans
  { name: 'Montserrat', category: 'Clean Sans', group: 'sans' },
  { name: 'Poppins', category: 'Modern Geometric', group: 'sans' },
  { name: 'Raleway', category: 'Elegant Thin Sans', group: 'sans' },
  { name: 'DM Sans', category: 'Contemporary Sans', group: 'sans' },
];

export const PRESET_TEXT_COLORS: { label: string; hex: string }[] = [
  { label: 'Forest Green', hex: '#1B4332' },
  { label: 'Deep Emerald', hex: '#0D3B2E' },
  { label: 'Muted Gold', hex: '#9A7B3E' },
  { label: 'Champagne Gold', hex: '#C9A96E' },
  { label: 'Royal Crimson', hex: '#7A1C24' },
  { label: 'Rosewood', hex: '#6B3646' },
  { label: 'Charcoal Ink', hex: '#1F2933' },
  { label: 'Warm Taupe', hex: '#5C544B' },
  { label: 'Pure Ivory', hex: '#FBF9F4' },
  { label: 'Soft Slate', hex: '#475569' },
];

export const TYPOGRAPHY_ELEMENT_LABELS: {
  key: TypographyElementKey;
  label: string;
  description: string;
}[] = [
  { key: 'mainHeading', label: 'Main Invitation Heading', description: 'Top ceremonial title above couple names' },
  { key: 'brideName', label: 'Bride Name', description: 'Primary bride display typography' },
  { key: 'groomName', label: 'Groom Name', description: 'Primary groom display typography' },
  { key: 'separator', label: 'Couple Names Separator', description: 'Ampersand or connecting symbol' },
  { key: 'weddingDate', label: 'Wedding Date', description: 'Ceremony date text' },
  { key: 'weddingTime', label: 'Wedding Time', description: 'Ceremony time text' },
  { key: 'venueName', label: 'Venue Name', description: 'Primary venue title' },
  { key: 'venueAddress', label: 'Venue Address', description: 'Street address and city' },
  { key: 'invitationMessage', label: 'Invitation Message', description: 'Personal welcome note for guests' },
  { key: 'directionsButton', label: 'Directions Button Text', description: 'Primary Google Maps action label' },
  { key: 'footerMessage', label: 'Footer Message', description: 'Closing blessing or note' },
];

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  tagline: string;
  cardBackground: string;
  outerBackground: string;
  surfaceTint: string;
  borderColor: string;
  accentColor: string;
  buttonBg: string;
  buttonText: string;
  dividerColor: string;
  headingDefaultColor: string;
  bodyDefaultColor: string;
  mutedDefaultColor: string;
  ornamentStyle: 'classic' | 'royal' | 'floral' | 'minimal' | 'traditional' | 'romantic';
  isDarkCard?: boolean;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'classic-elegant',
    name: 'Classic Elegant',
    tagline: 'Warm ivory, muted gold border & forest green serif',
    cardBackground: '#FCF9F2',
    outerBackground: '#F4EFE4',
    surfaceTint: '#F6F1E5',
    borderColor: '#C5A869',
    accentColor: '#9A7B3E',
    buttonBg: '#1B4332',
    buttonText: '#FBF9F4',
    dividerColor: '#D6C296',
    headingDefaultColor: '#1B4332',
    bodyDefaultColor: '#26382E',
    mutedDefaultColor: '#665D4C',
    ornamentStyle: 'classic',
  },
  {
    id: 'royal-luxury',
    name: 'Royal Luxury',
    tagline: 'Deep emerald velvet with luminous gold crest',
    cardBackground: '#0C2D23',
    outerBackground: '#081F18',
    surfaceTint: '#123A2E',
    borderColor: '#C9A96E',
    accentColor: '#DFC186',
    buttonBg: '#C9A96E',
    buttonText: '#0C2D23',
    dividerColor: '#7F673B',
    headingDefaultColor: '#E9D3A3',
    bodyDefaultColor: '#F3EFE6',
    mutedDefaultColor: '#C4BBA8',
    ornamentStyle: 'royal',
    isDarkCard: true,
  },
  {
    id: 'floral-romance',
    name: 'Floral Romance',
    tagline: 'Crisp porcelain white with delicate botanical accents',
    cardBackground: '#FFFFFF',
    outerBackground: '#F7F4F6',
    surfaceTint: '#FAF5F7',
    borderColor: '#D8BAC4',
    accentColor: '#9E6275',
    buttonBg: '#6B3646',
    buttonText: '#FFFFFF',
    dividerColor: '#E8D5DC',
    headingDefaultColor: '#592B39',
    bodyDefaultColor: '#3B2D32',
    mutedDefaultColor: '#7D686F',
    ornamentStyle: 'floral',
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    tagline: 'Warm stone beige & architectural editorial grid',
    cardBackground: '#FFFFFF',
    outerBackground: '#EFECE6',
    surfaceTint: '#F7F5F0',
    borderColor: '#D6D0C4',
    accentColor: '#4B4842',
    buttonBg: '#232220',
    buttonText: '#FFFFFF',
    dividerColor: '#E3DFD7',
    headingDefaultColor: '#1F1E1C',
    bodyDefaultColor: '#3B3935',
    mutedDefaultColor: '#736E65',
    ornamentStyle: 'minimal',
  },
  {
    id: 'traditional',
    name: 'Traditional',
    tagline: 'Deep vermilion crimson, ivory & Bengali alpana motif',
    cardBackground: '#FAF4E8',
    outerBackground: '#3B0A10',
    surfaceTint: '#F3E8D4',
    borderColor: '#B8893A',
    accentColor: '#7A1C24',
    buttonBg: '#7A1C24',
    buttonText: '#FAF4E8',
    dividerColor: '#C8A35F',
    headingDefaultColor: '#7A1C24',
    bodyDefaultColor: '#351618',
    mutedDefaultColor: '#6D4A4C',
    ornamentStyle: 'traditional',
  },
  {
    id: 'romantic-pink',
    name: 'Romantic Pink',
    tagline: 'Soft blush parchment with pastel floral balance',
    cardBackground: '#FDF4F5',
    outerBackground: '#F6E8EA',
    surfaceTint: '#F9ECEE',
    borderColor: '#DFAAB5',
    accentColor: '#A14E63',
    buttonBg: '#8A3B50',
    buttonText: '#FFFFFF',
    dividerColor: '#E9C5CD',
    headingDefaultColor: '#782F43',
    bodyDefaultColor: '#452630',
    mutedDefaultColor: '#875F6B',
    ornamentStyle: 'romantic',
  },
];

export function getTemplateById(id: TemplateId): TemplateDefinition {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}

export function getDefaultTypographyForTemplate(templateId: TemplateId = 'classic-elegant'): WeddingTypography {
  const tpl = getTemplateById(templateId);
  const headingColor = tpl.headingDefaultColor;
  const bodyColor = tpl.bodyDefaultColor;
  const mutedColor = tpl.mutedDefaultColor;

  const isModern = templateId === 'modern-minimal';
  const isRoyal = templateId === 'royal-luxury';
  const isRomantic = templateId === 'romantic-pink' || templateId === 'floral-romance';

  const displayFont: FontFamilyName = isRoyal
    ? 'Cinzel'
    : isModern
      ? 'Montserrat'
      : 'Playfair Display';

  const scriptFont: FontFamilyName = isRomantic ? 'Great Vibes' : displayFont;
  const bodyFont: FontFamilyName = isModern ? 'Poppins' : 'Lora';

  return {
    mainHeading: {
      fontFamily: isModern ? 'Montserrat' : 'Cormorant Garamond',
      fontSize: 14,
      fontWeight: '500',
      fontStyle: 'normal',
      color: tpl.accentColor,
      textAlign: 'center',
      letterSpacing: 0.18,
      lineHeight: 1.4,
      textTransform: 'uppercase',
    },
    brideName: {
      fontFamily: scriptFont,
      fontSize: isRomantic ? 44 : 38,
      fontWeight: '700',
      fontStyle: 'normal',
      color: headingColor,
      textAlign: 'center',
      letterSpacing: isRomantic ? 0.01 : 0.02,
      lineHeight: 1.2,
    },
    groomName: {
      fontFamily: scriptFont,
      fontSize: isRomantic ? 44 : 38,
      fontWeight: '700',
      fontStyle: 'normal',
      color: headingColor,
      textAlign: 'center',
      letterSpacing: isRomantic ? 0.01 : 0.02,
      lineHeight: 1.2,
    },
    separator: {
      fontFamily: 'Cormorant Garamond',
      fontSize: 24,
      fontWeight: '400',
      fontStyle: 'italic',
      color: tpl.accentColor,
      textAlign: 'center',
      letterSpacing: 0.05,
      lineHeight: 1.2,
    },
    weddingDate: {
      fontFamily: displayFont,
      fontSize: 18,
      fontWeight: '500',
      fontStyle: 'normal',
      color: headingColor,
      textAlign: 'center',
      letterSpacing: 0.04,
      lineHeight: 1.5,
    },
    weddingTime: {
      fontFamily: bodyFont,
      fontSize: 15,
      fontWeight: '400',
      fontStyle: 'normal',
      color: mutedColor,
      textAlign: 'center',
      letterSpacing: 0.02,
      lineHeight: 1.5,
    },
    venueName: {
      fontFamily: displayFont,
      fontSize: 26,
      fontWeight: '700',
      fontStyle: 'normal',
      color: headingColor,
      textAlign: 'center',
      letterSpacing: 0.01,
      lineHeight: 1.3,
    },
    venueAddress: {
      fontFamily: bodyFont,
      fontSize: 15,
      fontWeight: '400',
      fontStyle: 'normal',
      color: bodyColor,
      textAlign: 'center',
      letterSpacing: 0.01,
      lineHeight: 1.6,
    },
    invitationMessage: {
      fontFamily: bodyFont,
      fontSize: 15,
      fontWeight: '400',
      fontStyle: 'italic',
      color: bodyColor,
      textAlign: 'center',
      letterSpacing: 0.01,
      lineHeight: 1.7,
    },
    directionsButton: {
      fontFamily: isModern ? 'Poppins' : 'Montserrat',
      fontSize: 14,
      fontWeight: '500',
      fontStyle: 'normal',
      color: tpl.buttonText,
      textAlign: 'center',
      letterSpacing: 0.08,
      lineHeight: 1.2,
    },
    footerMessage: {
      fontFamily: 'Cormorant Garamond',
      fontSize: 16,
      fontWeight: '400',
      fontStyle: 'italic',
      color: mutedColor,
      textAlign: 'center',
      letterSpacing: 0.02,
      lineHeight: 1.6,
    },
  };
}

const VALID_FONT_SET = new Set<string>(FONT_LIBRARY.map((f) => f.name));
const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export function sanitizeElementStyle(
  partial: Partial<TypographyElementStyle> | undefined,
  fallback: TypographyElementStyle
): TypographyElementStyle {
  if (!partial) return fallback;

  const fontFamily =
    partial.fontFamily && VALID_FONT_SET.has(partial.fontFamily)
      ? (partial.fontFamily as FontFamilyName)
      : fallback.fontFamily;

  const rawSize = Number(partial.fontSize);
  const fontSize = Number.isFinite(rawSize)
    ? Math.min(60, Math.max(12, Math.round(rawSize)))
    : fallback.fontSize;

  const fontWeight =
    partial.fontWeight === '300' ||
    partial.fontWeight === '400' ||
    partial.fontWeight === '500' ||
    partial.fontWeight === '600' ||
    partial.fontWeight === '700'
      ? partial.fontWeight
      : fallback.fontWeight;

  const fontStyle =
    partial.fontStyle === 'normal' || partial.fontStyle === 'italic'
      ? partial.fontStyle
      : fallback.fontStyle;

  const color =
    typeof partial.color === 'string' && HEX_COLOR_RE.test(partial.color)
      ? partial.color
      : fallback.color;

  const textAlign =
    partial.textAlign === 'left' || partial.textAlign === 'center' || partial.textAlign === 'right'
      ? partial.textAlign
      : fallback.textAlign;

  const rawSpacing = Number(partial.letterSpacing);
  const letterSpacing = Number.isFinite(rawSpacing)
    ? Math.min(0.35, Math.max(-0.05, Number(rawSpacing.toFixed(2))))
    : fallback.letterSpacing;

  const rawLineHeight = Number(partial.lineHeight);
  const lineHeight = Number.isFinite(rawLineHeight)
    ? Math.min(2.2, Math.max(1.0, Number(rawLineHeight.toFixed(2))))
    : fallback.lineHeight;

  const textTransform =
    partial.textTransform === 'none' ||
    partial.textTransform === 'uppercase' ||
    partial.textTransform === 'capitalize'
      ? partial.textTransform
      : fallback.textTransform || 'none';

  return {
    fontFamily,
    fontSize,
    fontWeight,
    fontStyle,
    color,
    textAlign,
    letterSpacing,
    lineHeight,
    textTransform,
  };
}

export function normalizeTypography(
  raw: Partial<WeddingTypography> | undefined,
  templateId: TemplateId = 'classic-elegant'
): WeddingTypography {
  const defaults = getDefaultTypographyForTemplate(templateId);
  if (!raw || typeof raw !== 'object') return defaults;

  return {
    mainHeading: sanitizeElementStyle(raw.mainHeading, defaults.mainHeading),
    brideName: sanitizeElementStyle(raw.brideName, defaults.brideName),
    groomName: sanitizeElementStyle(raw.groomName, defaults.groomName),
    separator: sanitizeElementStyle(raw.separator, defaults.separator),
    weddingDate: sanitizeElementStyle(raw.weddingDate, defaults.weddingDate),
    weddingTime: sanitizeElementStyle(raw.weddingTime, defaults.weddingTime),
    venueName: sanitizeElementStyle(raw.venueName, defaults.venueName),
    venueAddress: sanitizeElementStyle(raw.venueAddress, defaults.venueAddress),
    invitationMessage: sanitizeElementStyle(raw.invitationMessage, defaults.invitationMessage),
    directionsButton: sanitizeElementStyle(raw.directionsButton, defaults.directionsButton),
    footerMessage: sanitizeElementStyle(raw.footerMessage, defaults.footerMessage),
  };
}
