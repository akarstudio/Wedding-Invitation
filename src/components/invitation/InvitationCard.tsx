import React, { useState } from 'react';
import { Navigation, Phone, X } from 'lucide-react';
import { getTemplateById, normalizeTypography } from '../../constants/templates';
import type {
  TypographyElementKey,
  TypographyElementStyle,
  WeddingFormValues,
} from '../../types/wedding';
import { isSafeHttpUrl } from '../../utils/validation';
import { InvitationQrCode } from './InvitationQrCode';
import { TemplateOrnament } from './TemplateOrnaments';

interface InvitationCardProps {
  wedding: Pick<
    WeddingFormValues,
    | 'brideName'
    | 'groomName'
    | 'invitationHeading'
    | 'coupleSeparator'
    | 'directionsButtonText'
    | 'weddingDate'
    | 'weddingTime'
    | 'venueName'
    | 'venueAddress'
    | 'mapsShareUrl'
    | 'mapsDirectionsUrl'
    | 'contactNumber'
    | 'invitationMessage'
    | 'closingMessage'
    | 'coverImageUrl'
    | 'galleryImageUrls'
    | 'templateId'
    | 'typography'
  >;
  selectedElement?: TypographyElementKey | null;
  onSelectElement?: (key: TypographyElementKey) => void;
  compactPreview?: boolean;
}

function toInlineStyle(style: TypographyElementStyle): React.CSSProperties {
  const minMobileSize = Math.max(12, Math.round(style.fontSize * 0.7));
  const responsiveFontSize =
    style.fontSize <= 15
      ? `${style.fontSize}px`
      : `clamp(${minMobileSize}px, ${(style.fontSize * 0.14).toFixed(2)}vw + ${Math.round(
          style.fontSize * 0.56
        )}px, ${style.fontSize}px)`;

  return {
    fontFamily: `'${style.fontFamily}', serif`,
    fontSize: responsiveFontSize,
    fontWeight: Number(style.fontWeight),
    fontStyle: style.fontStyle,
    color: style.color,
    textAlign: style.textAlign,
    letterSpacing: `${style.letterSpacing}em`,
    lineHeight: style.lineHeight,
    textTransform: style.textTransform || 'none',
    overflowWrap: 'anywhere',
  };
}

export const InvitationCard: React.FC<InvitationCardProps> = ({
  wedding,
  selectedElement = null,
  onSelectElement,
  compactPreview = false,
}) => {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const template = getTemplateById(wedding.templateId || 'classic-elegant');
  const typography = normalizeTypography(wedding.typography, template.id);

  const directionsHref =
    (wedding.mapsDirectionsUrl && isSafeHttpUrl(wedding.mapsDirectionsUrl)
      ? wedding.mapsDirectionsUrl
      : '') ||
    (wedding.mapsShareUrl && isSafeHttpUrl(wedding.mapsShareUrl) ? wedding.mapsShareUrl : '');

  const interactiveWrap = (key: TypographyElementKey, children: React.ReactNode) => {
    if (!onSelectElement) return children;
    const isSelected = selectedElement === key;
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectElement(key)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectElement(key);
          }
        }}
        className={`rounded-md transition-all cursor-pointer px-2 py-0.5 -mx-2 ${
          isSelected
            ? 'ring-2 ring-[#1B4332] bg-[#1B4332]/5'
            : 'hover:ring-1 hover:ring-[#9A7B3E]/50'
        }`}
        title="Click to edit typography for this element"
      >
        {children}
      </div>
    );
  };

  return (
    <>
      <article
        className={`w-full max-w-[560px] mx-auto rounded-none border transition-colors flex flex-col justify-center ${
          compactPreview
            ? 'p-3 sm:p-7 min-h-[calc(100vw-32px)] sm:min-h-[500px]'
            : 'p-3 sm:p-10 min-h-[calc(100vw-24px)] sm:min-h-[560px]'
        }`}
        style={{
          backgroundColor: template.cardBackground,
          borderColor: template.borderColor,
          boxShadow: template.isDarkCard
            ? '0 18px 48px rgba(0, 0, 0, 0.35)'
            : '0 14px 40px rgba(27, 67, 50, 0.06)',
        }}
      >
        {/* Inner framing hairline for classic/royal/traditional feel */}
        <div
          className={`rounded-none border flex-1 flex flex-col justify-center ${
            compactPreview ? 'p-4 sm:p-6' : 'p-4 sm:p-8'
          }`}
          style={{
            borderColor:
              template.ornamentStyle === 'minimal' ? 'transparent' : `${template.borderColor}66`,
          }}
        >
          {/* Optional Cover Image */}
          {wedding.coverImageUrl && isSafeHttpUrl(wedding.coverImageUrl) && (
            <div className="mb-5 sm:mb-6 overflow-hidden rounded-none border" style={{ borderColor: `${template.borderColor}80` }}>
              <img
                src={wedding.coverImageUrl}
                alt={`${wedding.brideName || 'Bride'} & ${wedding.groomName || 'Groom'}`}
                referrerPolicy="no-referrer"
                className="w-full h-44 sm:h-60 object-cover"
              />
            </div>
          )}

          {/* Top Ceremonial Ornament */}
          <TemplateOrnament template={template} position="top" />

          {/* Editable Element 1: Main Invitation Heading */}
          {interactiveWrap(
            'mainHeading',
            <p
              className="mb-4"
              style={toInlineStyle(typography.mainHeading)}
            >
              {wedding.invitationHeading || 'Together with their families'}
            </p>
          )}

          {/* Editable Elements 2, 3, 4: Bride, Separator, Groom */}
          <div className="space-y-1 my-2">
            {interactiveWrap(
              'brideName',
              <h1 style={toInlineStyle(typography.brideName)}>
                {wedding.brideName || 'Bride Name'}
              </h1>
            )}
            {interactiveWrap(
              'separator',
              <div style={toInlineStyle(typography.separator)}>
                {wedding.coupleSeparator || '&'}
              </div>
            )}
            {interactiveWrap(
              'groomName',
              <h2 style={toInlineStyle(typography.groomName)}>
                {wedding.groomName || 'Groom Name'}
              </h2>
            )}
          </div>

          {/* Editable Element 9: Invitation Message */}
          {wedding.invitationMessage && (
            <div className="mt-4">
              {interactiveWrap(
                'invitationMessage',
                <p style={toInlineStyle(typography.invitationMessage)}>
                  {wedding.invitationMessage}
                </p>
              )}
            </div>
          )}

          {/* Ornament Divider */}
          <TemplateOrnament template={template} position="divider" />

          {/* EXACT CONTENT ORDER (§8) */}
          <section aria-label="Venue and Directions" className="mt-2">
            {/* 1. Small uppercase label: VENUE & DIRECTIONS */}
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-center mb-3"
              style={{ color: template.accentColor }}
            >
              VENUE &amp; DIRECTIONS
            </p>

            {/* 2. Large venue name */}
            {interactiveWrap(
              'venueName',
              <h3 className="mb-2" style={toInlineStyle(typography.venueName)}>
                {wedding.venueName || 'Venue Name'}
              </h3>
            )}

            {/* 3. Venue address/location */}
            {interactiveWrap(
              'venueAddress',
              <p className="mb-2" style={toInlineStyle(typography.venueAddress)}>
                {wedding.venueAddress || 'Complete venue address'}
              </p>
            )}

            {wedding.contactNumber && (
              <p
                className="text-xs flex items-center justify-center gap-1.5 mt-2 opacity-80"
                style={{ color: template.mutedDefaultColor }}
              >
                <Phone className="w-3.5 h-3.5" />
                <span className="tabular-nums">{wedding.contactNumber}</span>
              </p>
            )}

            {/* 4. Thin horizontal divider */}
            <div
              className="h-px w-full my-6"
              style={{ backgroundColor: template.dividerColor }}
              aria-hidden="true"
            />

            {/* 5. Wedding date */}
            <div className="mb-1.5">
              {interactiveWrap(
                'weddingDate',
                <p style={toInlineStyle(typography.weddingDate)}>
                  {wedding.weddingDate || 'Wedding Date'}
                </p>
              )}
            </div>

            {/* 6. Wedding time */}
            <div className="mb-7">
              {interactiveWrap(
                'weddingTime',
                <p style={toInlineStyle(typography.weddingTime)}>
                  {wedding.weddingTime || 'Wedding Time'}
                </p>
              )}
            </div>

            {/* 7. Large dark green Get Directions button */}
            <div className="mb-6 sm:mb-7 flex justify-center">
              {onSelectElement ? (
                interactiveWrap(
                  'directionsButton',
                  <span
                    className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-lg shadow-xs max-w-full"
                    style={{
                      backgroundColor: template.buttonBg,
                      ...toInlineStyle(typography.directionsButton),
                    }}
                  >
                    <Navigation className="w-4 h-4 shrink-0" />
                    <span>{wedding.directionsButtonText || 'Get Directions'}</span>
                  </span>
                )
              ) : directionsHref ? (
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-lg shadow-xs transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: template.buttonBg,
                    ...toInlineStyle(typography.directionsButton),
                  }}
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>{wedding.directionsButtonText || 'Get Directions'}</span>
                </a>
              ) : (
                <span
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg opacity-60 cursor-not-allowed"
                  style={{
                    backgroundColor: template.buttonBg,
                    ...toInlineStyle(typography.directionsButton),
                  }}
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>Directions Link Unavailable</span>
                </span>
              )}
            </div>

            {/* 8. Dynamically generated QR code */}
            <div className="mb-3">
              <InvitationQrCode
                directionsUrl={wedding.mapsDirectionsUrl || wedding.mapsShareUrl}
                fgColor={template.bodyDefaultColor}
                borderColor={template.borderColor}
                isDarkCard={template.isDarkCard}
              />
            </div>

            {/* 9. Small caption: Scan QR code or tap Get Directions */}
            <p
              className="text-xs text-center mb-6"
              style={{ color: template.mutedDefaultColor }}
            >
              Scan QR code or tap Get Directions
            </p>

            {/* 10. Short elegant closing message */}
            {interactiveWrap(
              'footerMessage',
              <p style={toInlineStyle(typography.footerMessage)}>
                {wedding.closingMessage || 'We look forward to celebrating this joyous occasion with you.'}
              </p>
            )}
          </section>

          {/* Optional Gallery Strip */}
          {wedding.galleryImageUrls && wedding.galleryImageUrls.length > 0 && (
            <section className="mt-8 pt-6 border-t" style={{ borderColor: template.dividerColor }}>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-center mb-4"
                style={{ color: template.accentColor }}
              >
                MOMENTS
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {wedding.galleryImageUrls.filter(isSafeHttpUrl).map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setLightboxImage(url)}
                    className="overflow-hidden rounded-md border aspect-square cursor-pointer group focus-visible:ring-2"
                    style={{ borderColor: `${template.borderColor}66` }}
                  >
                    <img
                      src={url}
                      alt={`Wedding gallery photo ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      {/* Simple accessible lightbox for gallery photos */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo preview"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Wedding gallery enlarged view"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[85vh] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};
