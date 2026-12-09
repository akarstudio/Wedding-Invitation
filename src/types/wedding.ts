import type { Timestamp } from 'firebase/firestore';

export type TemplateId =
  | 'classic-elegant'
  | 'royal-luxury'
  | 'floral-romance'
  | 'modern-minimal'
  | 'traditional'
  | 'romantic-pink';

export type WeddingStatus = 'draft' | 'published' | 'unpublished';

export type FontFamilyName =
  | 'Playfair Display'
  | 'Cormorant Garamond'
  | 'Lora'
  | 'Merriweather'
  | 'Bodoni Moda'
  | 'Libre Baskerville'
  | 'EB Garamond'
  | 'Cinzel'
  | 'Great Vibes'
  | 'Alex Brush'
  | 'Allura'
  | 'Sacramento'
  | 'Tangerine'
  | 'Pinyon Script'
  | 'Parisienne'
  | 'Dancing Script'
  | 'Poppins'
  | 'Montserrat'
  | 'Raleway'
  | 'DM Sans';

export type TypographyElementKey =
  | 'mainHeading'
  | 'brideName'
  | 'groomName'
  | 'separator'
  | 'weddingDate'
  | 'weddingTime'
  | 'venueName'
  | 'venueAddress'
  | 'invitationMessage'
  | 'directionsButton'
  | 'footerMessage';

export type FontWeightOption = '300' | '400' | '500' | '600' | '700';
export type FontStyleOption = 'normal' | 'italic';
export type TextAlignOption = 'left' | 'center' | 'right';
export type TextTransformOption = 'none' | 'uppercase' | 'capitalize';

export interface TypographyElementStyle {
  fontFamily: FontFamilyName;
  fontSize: number; // 12 - 60 px
  fontWeight: FontWeightOption;
  fontStyle: FontStyleOption;
  color: string; // Hex #RRGGBB
  textAlign: TextAlignOption;
  letterSpacing: number; // -0.05 to 0.35 em
  lineHeight: number; // 1.0 to 2.2
  textTransform?: TextTransformOption;
}

export type WeddingTypography = Record<TypographyElementKey, TypographyElementStyle>;

export interface Wedding {
  id: string;
  slug: string;
  brideName: string;
  groomName: string;
  invitationHeading: string;
  coupleSeparator: string;
  directionsButtonText: string;
  weddingDate: string;
  weddingTime: string;
  venueName: string;
  venueAddress: string;
  mapsShareUrl: string;
  mapsDirectionsUrl: string;
  latitude: number | null;
  longitude: number | null;
  contactNumber: string;
  invitationMessage: string;
  closingMessage: string;
  coverImageUrl: string;
  coverImagePath: string;
  galleryImageUrls: string[];
  galleryImagePaths: string[];
  templateId: TemplateId;
  typography: WeddingTypography;
  status: WeddingStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  publishedAt: Timestamp | null;
  createdBy: string;
}

export interface WeddingFormValues {
  slug: string;
  brideName: string;
  groomName: string;
  invitationHeading: string;
  coupleSeparator: string;
  directionsButtonText: string;
  weddingDate: string;
  weddingTime: string;
  venueName: string;
  venueAddress: string;
  mapsShareUrl: string;
  mapsDirectionsUrl: string;
  latitude: number | null;
  longitude: number | null;
  contactNumber: string;
  invitationMessage: string;
  closingMessage: string;
  coverImageUrl: string;
  coverImagePath: string;
  galleryImageUrls: string[];
  galleryImagePaths: string[];
  templateId: TemplateId;
  typography: WeddingTypography;
  status: WeddingStatus;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  addedBy: string;
  createdAt: Timestamp | null;
}
