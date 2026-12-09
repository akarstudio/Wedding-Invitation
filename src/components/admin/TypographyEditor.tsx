import React, { useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Italic,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  FONT_LIBRARY,
  getDefaultTypographyForTemplate,
  getTemplateById,
  PRESET_TEXT_COLORS,
  sanitizeElementStyle,
  TYPOGRAPHY_ELEMENT_LABELS,
  type FontGroup,
} from '../../constants/templates';
import type {
  FontFamilyName,
  FontWeightOption,
  TextAlignOption,
  TextTransformOption,
  TypographyElementKey,
  TypographyElementStyle,
  WeddingFormValues,
  WeddingTypography,
} from '../../types/wedding';
import { InvitationCard } from '../invitation/InvitationCard';

interface TypographyEditorProps {
  wedding: WeddingFormValues;
  onUpdateTypography: (next: WeddingTypography) => void;
  onSaveChanges?: () => Promise<void>;
  saving?: boolean;
}

export const TypographyEditor: React.FC<TypographyEditorProps> = ({
  wedding,
  onUpdateTypography,
  onSaveChanges,
  saving = false,
}) => {
  const [selectedElement, setSelectedElement] = useState<TypographyElementKey>('brideName');
  const [fontFilter, setFontFilter] = useState<'all' | FontGroup>('all');

  const template = getTemplateById(wedding.templateId);
  const currentStyle = wedding.typography[selectedElement];
  const selectedMeta = TYPOGRAPHY_ELEMENT_LABELS.find((item) => item.key === selectedElement);

  const visibleFonts = useMemo(() => {
    if (fontFilter === 'all') return FONT_LIBRARY;
    return FONT_LIBRARY.filter((f) => f.group === fontFilter);
  }, [fontFilter]);

  const updateCurrentStyle = (patch: Partial<TypographyElementStyle>) => {
    const defaults = getDefaultTypographyForTemplate(wedding.templateId)[selectedElement];
    const nextStyle = sanitizeElementStyle({ ...currentStyle, ...patch }, defaults);
    onUpdateTypography({
      ...wedding.typography,
      [selectedElement]: nextStyle,
    });
  };

  const handleResetElement = () => {
    const defaults = getDefaultTypographyForTemplate(wedding.templateId);
    onUpdateTypography({
      ...wedding.typography,
      [selectedElement]: defaults[selectedElement],
    });
  };

  const handleResetAll = () => {
    onUpdateTypography(getDefaultTypographyForTemplate(wedding.templateId));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#1F2933]">
            Typography Customization Studio
          </h3>
          <p className="text-xs text-[#6E6558]">
            Choose from 20 curated serif, script, and modern fonts, weight variants, case transforms, and spacing. Click any text on the preview card to edit.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8CDB8] bg-white text-xs font-medium text-[#3B3935] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default
          </button>
          {onSaveChanges && (
            <button
              type="button"
              onClick={() => void onSaveChanges()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="xl:col-span-5 bg-white border border-[#E2D9C8] rounded-xl p-5 space-y-5">
          {/* Element Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
              1. Select Text Element ({TYPOGRAPHY_ELEMENT_LABELS.length} elements)
            </label>
            <select
              value={selectedElement}
              onChange={(e) => setSelectedElement(e.target.value as TypographyElementKey)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#D8CDB8] bg-[#FAF8F4] text-sm font-medium text-[#1F2933]"
            >
              {TYPOGRAPHY_ELEMENT_LABELS.map((el) => (
                <option key={el.key} value={el.key}>
                  {el.label}
                </option>
              ))}
            </select>
            {selectedMeta && (
              <p className="text-[11px] text-[#73695C] mt-1">{selectedMeta.description}</p>
            )}
          </div>

          <div className="h-px bg-[#EFEAE0]" />

          {/* Visual Font Family Picker with Category Filter */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold text-[#3B3935]">
                Font Family ({FONT_LIBRARY.length} fonts)
              </label>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#F4EFE4]">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'script', label: 'Script' },
                    { id: 'serif', label: 'Serif' },
                    { id: 'sans', label: 'Sans' },
                  ] as { id: 'all' | FontGroup; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFontFilter(tab.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      fontFilter === tab.id
                        ? 'bg-white text-[#1B4332] shadow-xs'
                        : 'text-[#5C544B] hover:text-[#1F2933]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto border border-[#D8CDB8] rounded-lg divide-y divide-[#F2ECE1] bg-[#FAF8F4]/40">
              {visibleFonts.map((font) => {
                const isSelected = currentStyle.fontFamily === font.name;
                return (
                  <button
                    key={font.name}
                    type="button"
                    onClick={() => updateCurrentStyle({ fontFamily: font.name as FontFamilyName })}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1B4332] text-[#FBF9F4]'
                        : 'hover:bg-[#F4EFE4] text-[#1F2933]'
                    }`}
                  >
                    <span
                      className="text-base truncate"
                      style={{ fontFamily: `'${font.name}', serif` }}
                    >
                      {font.name}
                    </span>
                    <span
                      className={`text-[11px] shrink-0 ${
                        isSelected ? 'text-[#E9D3A3]' : 'text-[#73695C]'
                      }`}
                    >
                      {font.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size (12px - 60px) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#3B3935]">Font Size</label>
              <span className="text-xs font-mono tabular-nums text-[#1B4332] font-medium">
                {currentStyle.fontSize}px
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={12}
                max={60}
                value={currentStyle.fontSize}
                onChange={(e) => updateCurrentStyle({ fontSize: Number(e.target.value) })}
                className="flex-1 accent-[#1B4332] cursor-pointer"
              />
              <input
                type="number"
                min={12}
                max={60}
                value={currentStyle.fontSize}
                onChange={(e) => updateCurrentStyle({ fontSize: Number(e.target.value) })}
                className="w-16 px-2 py-1 rounded-md border border-[#D8CDB8] text-xs font-mono tabular-nums text-center"
              />
            </div>
          </div>

          {/* Weight Variants (300 - 700) + Italic */}
          <div>
            <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
              Weight Variant &amp; Italic
            </label>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F4EFE4]">
              {(
                [
                  { value: '300', label: 'Light' },
                  { value: '400', label: 'Regular' },
                  { value: '500', label: 'Medium' },
                  { value: '600', label: 'Semi' },
                  { value: '700', label: 'Bold' },
                ] as { value: FontWeightOption; label: string }[]
              ).map((w) => (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => updateCurrentStyle({ fontWeight: w.value })}
                  className={`flex-1 py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    currentStyle.fontWeight === w.value
                      ? 'bg-white text-[#1B4332] shadow-xs'
                      : 'text-[#5C544B] hover:text-[#1F2933]'
                  }`}
                >
                  {w.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  updateCurrentStyle({
                    fontStyle: currentStyle.fontStyle === 'italic' ? 'normal' : 'italic',
                  })
                }
                aria-pressed={currentStyle.fontStyle === 'italic'}
                title="Toggle Italic"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  currentStyle.fontStyle === 'italic'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#5C544B] hover:text-[#1F2933]'
                }`}
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Alignment & Letter Case Variants */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                Text Alignment
              </label>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F4EFE4]">
                {(
                  [
                    { value: 'left', icon: AlignLeft, label: 'Left' },
                    { value: 'center', icon: AlignCenter, label: 'Center' },
                    { value: 'right', icon: AlignRight, label: 'Right' },
                  ] as { value: TextAlignOption; icon: typeof AlignLeft; label: string }[]
                ).map((align) => {
                  const Icon = align.icon;
                  return (
                    <button
                      key={align.value}
                      type="button"
                      onClick={() => updateCurrentStyle({ textAlign: align.value })}
                      aria-label={`Align ${align.label}`}
                      className={`flex-1 py-1.5 flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                        currentStyle.textAlign === align.value
                          ? 'bg-white text-[#1B4332] shadow-xs'
                          : 'text-[#5C544B] hover:text-[#1F2933]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                Text Case
              </label>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F4EFE4]">
                {(
                  [
                    { value: 'none', label: 'Normal' },
                    { value: 'uppercase', label: 'UPPER' },
                    { value: 'capitalize', label: 'Title' },
                  ] as { value: TextTransformOption; label: string }[]
                ).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => updateCurrentStyle({ textTransform: c.value })}
                    className={`flex-1 py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      (currentStyle.textTransform || 'none') === c.value
                        ? 'bg-white text-[#1B4332] shadow-xs'
                        : 'text-[#5C544B] hover:text-[#1F2933]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Text Color Picker + Presets */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#3B3935]">Text Color</label>
              <span className="text-xs font-mono uppercase text-[#5C544B]">
                {currentStyle.color}
              </span>
            </div>
            <div className="flex items-center gap-3 mb-2.5">
              <input
                type="color"
                value={currentStyle.color}
                onChange={(e) => updateCurrentStyle({ color: e.target.value })}
                className="w-10 h-9 p-0.5 rounded-md border border-[#D8CDB8] cursor-pointer bg-white"
                aria-label="Pick custom text color"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESET_TEXT_COLORS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => updateCurrentStyle({ color: preset.hex })}
                    title={`${preset.label} (${preset.hex})`}
                    aria-label={preset.label}
                    className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                      currentStyle.color.toLowerCase() === preset.hex.toLowerCase()
                        ? 'scale-110 ring-2 ring-[#1B4332] ring-offset-1 border-white'
                        : 'border-[#D8CDB8] hover:scale-105'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Letter Spacing & Line Height */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#3B3935]">Letter Spacing</label>
                <span className="text-xs font-mono tabular-nums text-[#5C544B]">
                  {currentStyle.letterSpacing.toFixed(2)}em
                </span>
              </div>
              <input
                type="range"
                min={-0.05}
                max={0.35}
                step={0.01}
                value={currentStyle.letterSpacing}
                onChange={(e) => updateCurrentStyle({ letterSpacing: Number(e.target.value) })}
                className="w-full accent-[#1B4332] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#3B3935]">Line Height</label>
                <span className="text-xs font-mono tabular-nums text-[#5C544B]">
                  {currentStyle.lineHeight.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.2}
                step={0.05}
                value={currentStyle.lineHeight}
                onChange={(e) => updateCurrentStyle({ lineHeight: Number(e.target.value) })}
                className="w-full accent-[#1B4332] cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#EFEAE0] flex justify-end">
            <button
              type="button"
              onClick={handleResetElement}
              className="text-xs font-medium text-[#6E6558] hover:text-[#1B4332] cursor-pointer"
            >
              Reset &ldquo;{selectedMeta?.label}&rdquo; to default
            </button>
          </div>
        </div>

        {/* Live Preview Column */}
        <div
          className="xl:col-span-7 rounded-xl border border-[#E2D9C8] p-4 sm:p-8 transition-colors"
          style={{ backgroundColor: template.outerBackground }}
        >
          <div className="mb-3 flex items-center justify-between text-xs">
            <span
              className="font-medium"
              style={{ color: template.isDarkCard ? '#E9D3A3' : '#5C544B' }}
            >
              Live Invitation Preview ({template.name})
            </span>
            <span
              className="opacity-80"
              style={{ color: template.isDarkCard ? '#C4BBA8' : '#73695C' }}
            >
              Click text on card to edit
            </span>
          </div>
          <InvitationCard
            wedding={wedding}
            selectedElement={selectedElement}
            onSelectElement={setSelectedElement}
            compactPreview
          />
        </div>
      </div>
    </div>
  );
};
