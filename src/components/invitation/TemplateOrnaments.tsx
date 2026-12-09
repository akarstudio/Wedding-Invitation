import React from 'react';
import type { TemplateDefinition } from '../../constants/templates';

interface OrnamentProps {
  template: TemplateDefinition;
  position: 'top' | 'divider';
}

export const TemplateOrnament: React.FC<OrnamentProps> = ({ template, position }) => {
  const { ornamentStyle, accentColor, borderColor } = template;

  if (position === 'divider') {
    if (ornamentStyle === 'minimal') {
      return (
        <div className="w-12 h-px mx-auto my-5" style={{ backgroundColor: borderColor }} aria-hidden="true" />
      );
    }

    if (ornamentStyle === 'traditional') {
      return (
        <div className="flex items-center justify-center gap-3 my-5" aria-hidden="true">
          <span className="h-px w-12" style={{ backgroundColor: borderColor }} />
          <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
            <path
              d="M12 1L15 8L12 15L9 8L12 1Z"
              stroke={accentColor}
              strokeWidth="1.2"
              fill={borderColor}
              fillOpacity="0.25"
            />
            <circle cx="4" cy="8" r="1.5" fill={accentColor} />
            <circle cx="20" cy="8" r="1.5" fill={accentColor} />
          </svg>
          <span className="h-px w-12" style={{ backgroundColor: borderColor }} />
        </div>
      );
    }

    if (ornamentStyle === 'floral' || ornamentStyle === 'romantic') {
      return (
        <div className="flex items-center justify-center gap-3 my-5" aria-hidden="true">
          <span className="h-px w-12" style={{ backgroundColor: borderColor }} />
          <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
            <path
              d="M11 2C9.5 4.5 9.5 9.5 11 12C12.5 9.5 12.5 4.5 11 2Z"
              stroke={accentColor}
              strokeWidth="1.1"
              fill={borderColor}
              fillOpacity="0.3"
            />
            <path
              d="M11 7C8 5.5 5 6 3 8C5.5 9 8.5 8.5 11 7Z"
              stroke={accentColor}
              strokeWidth="1.1"
            />
            <path
              d="M11 7C14 5.5 17 6 19 8C16.5 9 13.5 8.5 11 7Z"
              stroke={accentColor}
              strokeWidth="1.1"
            />
          </svg>
          <span className="h-px w-12" style={{ backgroundColor: borderColor }} />
        </div>
      );
    }

    // Classic & Royal divider
    return (
      <div className="flex items-center justify-center gap-3 my-5" aria-hidden="true">
        <span className="h-px w-14" style={{ backgroundColor: borderColor }} />
        <span
          className="w-2 h-2 rotate-45 inline-block border"
          style={{ borderColor: accentColor }}
        />
        <span className="h-px w-14" style={{ backgroundColor: borderColor }} />
      </div>
    );
  }

  // Top crest/ornament
  if (ornamentStyle === 'minimal') {
    return null;
  }

  if (ornamentStyle === 'royal') {
    return (
      <div className="flex justify-center mb-4" aria-hidden="true">
        <svg width="56" height="24" viewBox="0 0 56 24" fill="none">
          <path d="M4 18H52" stroke={borderColor} strokeWidth="0.9" strokeOpacity="0.6" />
          <path
            d="M28 3L33 12L28 16L23 12L28 3Z"
            stroke={accentColor}
            strokeWidth="1.2"
            fill={accentColor}
            fillOpacity="0.18"
          />
          <path d="M18 14C20 10 23 10 25 14" stroke={accentColor} strokeWidth="1.1" />
          <path d="M31 14C33 10 36 10 38 14" stroke={accentColor} strokeWidth="1.1" />
        </svg>
      </div>
    );
  }

  if (ornamentStyle === 'traditional') {
    return (
      <div className="flex justify-center mb-4" aria-hidden="true">
        <svg width="72" height="28" viewBox="0 0 72 28" fill="none">
          <path
            d="M36 3C30 9 22 12 10 14C22 16 30 19 36 25C42 19 50 16 62 14C50 12 42 9 36 3Z"
            stroke={borderColor}
            strokeWidth="1.2"
            fill={accentColor}
            fillOpacity="0.08"
          />
          <circle cx="36" cy="14" r="3" fill={accentColor} />
          <circle cx="19" cy="14" r="1.5" fill={borderColor} />
          <circle cx="53" cy="14" r="1.5" fill={borderColor} />
        </svg>
      </div>
    );
  }

  if (ornamentStyle === 'floral' || ornamentStyle === 'romantic') {
    return (
      <div className="flex justify-center mb-4" aria-hidden="true">
        <svg width="84" height="28" viewBox="0 0 84 28" fill="none">
          <path
            d="M12 16C22 16 28 11 42 11C56 11 62 16 72 16"
            stroke={borderColor}
            strokeWidth="1.1"
          />
          <circle cx="42" cy="11" r="3.5" fill={accentColor} fillOpacity="0.22" stroke={accentColor} strokeWidth="1" />
          <path
            d="M35 12C32 8 28 8 27 11C29 13 32 13 35 12Z"
            stroke={accentColor}
            strokeWidth="1"
            fill={borderColor}
            fillOpacity="0.25"
          />
          <path
            d="M49 12C52 8 56 8 57 11C55 13 52 13 49 12Z"
            stroke={accentColor}
            strokeWidth="1"
            fill={borderColor}
            fillOpacity="0.25"
          />
        </svg>
      </div>
    );
  }

  // Classic Elegant subtle filigree mark
  return (
    <div className="flex justify-center mb-4" aria-hidden="true">
      <svg width="48" height="16" viewBox="0 0 48 16" fill="none">
        <path d="M4 8H18" stroke={borderColor} strokeWidth="1" />
        <path d="M30 8H44" stroke={borderColor} strokeWidth="1" />
        <path d="M24 2L28 8L24 14L20 8L24 2Z" stroke={accentColor} strokeWidth="1.1" />
      </svg>
    </div>
  );
};
