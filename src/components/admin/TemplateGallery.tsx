import React, { useState } from 'react';
import { Check, Eye, X } from 'lucide-react';
import { TEMPLATES } from '../../constants/templates';
import type { TemplateId, WeddingFormValues } from '../../types/wedding';
import { InvitationCard } from '../invitation/InvitationCard';

interface TemplateGalleryProps {
  selectedTemplateId: TemplateId;
  onSelectTemplate: (templateId: TemplateId) => void;
  weddingPreviewData: WeddingFormValues;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  selectedTemplateId,
  onSelectTemplate,
  weddingPreviewData,
}) => {
  const [livePreviewTemplate, setLivePreviewTemplate] = useState<TemplateId | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#1F2933]">Wedding Card Template Gallery</h3>
          <p className="text-xs text-[#6E6558]">
            Select a design template for this invitation. Switching templates preserves all wedding details and typography overrides.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.map((tpl) => {
          const isSelected = selectedTemplateId === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`rounded-xl border p-4 transition-all flex flex-col justify-between bg-white ${
                isSelected
                  ? 'border-[#1B4332] ring-2 ring-[#1B4332]/20'
                  : 'border-[#E2D9C8] hover:border-[#C5A869]'
              }`}
            >
              <div>
                {/* Mini Visual Card Thumbnail */}
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id)}
                  className="w-full aspect-square text-left rounded-none p-4 mb-3.5 border transition-transform hover:scale-[1.01] cursor-pointer flex items-center justify-center"
                  style={{
                    backgroundColor: tpl.outerBackground,
                    borderColor: tpl.borderColor,
                  }}
                >
                  <div
                    className="w-full h-full rounded-none border p-4 text-center flex flex-col items-center justify-center"
                    style={{
                      backgroundColor: tpl.cardBackground,
                      borderColor: tpl.borderColor,
                    }}
                  >
                    <div
                      className="text-[9px] uppercase tracking-[0.2em] mb-1.5"
                      style={{ color: tpl.accentColor }}
                    >
                      VENUE &amp; DIRECTIONS
                    </div>
                    <div
                      className="text-base font-semibold truncate mb-1"
                      style={{
                        color: tpl.headingDefaultColor,
                        fontFamily: "'Playfair Display', serif",
                      }}
                    >
                      {weddingPreviewData.brideName || 'Ayonty'} &amp;{' '}
                      {weddingPreviewData.groomName || 'Abrar'}
                    </div>
                    <div
                      className="w-8 h-px mx-auto my-2"
                      style={{ backgroundColor: tpl.dividerColor }}
                    />
                    <div
                      className="inline-block px-3 py-1 rounded text-[10px] font-medium"
                      style={{
                        backgroundColor: tpl.buttonBg,
                        color: tpl.buttonText,
                      }}
                    >
                      Get Directions
                    </div>
                  </div>
                </button>

                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-semibold text-[#1F2933]">{tpl.name}</h4>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] shrink-0">
                      <Check className="w-3.5 h-3.5" />
                      Selected
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6E6558] leading-relaxed mb-4">{tpl.tagline}</p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#F0EAE0]">
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id)}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#1B4332] text-[#FBF9F4]'
                      : 'bg-[#F4EFE4] text-[#1B4332] hover:bg-[#EAE1CE]'
                  }`}
                >
                  {isSelected ? 'Active Template' : 'Select Template'}
                </button>
                <button
                  type="button"
                  onClick={() => setLivePreviewTemplate(tpl.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CDB8] text-xs font-medium text-[#3B3935] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Preview
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Preview Modal */}
      {livePreviewTemplate && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Template Live Preview"
        >
          <div className="bg-[#F7F4EC] border border-[#D8CDB8] rounded-xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-xl overflow-hidden">
            <div className="bg-white px-5 py-3.5 border-b border-[#E5DFD2] flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-semibold text-[#1F2933]">
                  Live Preview — {TEMPLATES.find((t) => t.id === livePreviewTemplate)?.name}
                </h4>
                <p className="text-xs text-[#6E6558]">
                  Previewing with this wedding&apos;s actual details
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTemplate(livePreviewTemplate);
                    setLivePreviewTemplate(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] cursor-pointer whitespace-nowrap"
                >
                  Use This Template
                </button>
                <button
                  type="button"
                  onClick={() => setLivePreviewTemplate(null)}
                  className="p-1.5 rounded-lg text-[#5C544B] hover:bg-[#F4EFE4] cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className="p-5 sm:p-8 overflow-y-auto"
              style={{
                backgroundColor: TEMPLATES.find((t) => t.id === livePreviewTemplate)?.outerBackground,
              }}
            >
              <InvitationCard
                wedding={{
                  ...weddingPreviewData,
                  templateId: livePreviewTemplate,
                }}
                compactPreview
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
