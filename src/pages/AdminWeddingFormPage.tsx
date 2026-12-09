import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Globe,
  Loader2,
  Save,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getDefaultTypographyForTemplate } from '../constants/templates';
import {
  checkSlugAvailability,
  createWedding,
  generateWeddingDocumentId,
  getWeddingByIdAdmin,
  updateWedding,
} from '../services/weddingService';
import type { WeddingFormValues, WeddingTypography } from '../types/wedding';
import { isValidSlugFormat, toSlug, validateWeddingForm } from '../utils/validation';
import { AdminLayout } from '../components/admin/AdminLayout';
import { AdminLocationPicker } from '../components/admin/AdminLocationPicker';
import { ImageUploadSection } from '../components/admin/ImageUploadSection';
import { TemplateGallery } from '../components/admin/TemplateGallery';
import { TypographyEditor } from '../components/admin/TypographyEditor';

type EditorTab = 'details' | 'location' | 'images' | 'templates' | 'typography';

function createInitialFormValues(): WeddingFormValues {
  return {
    slug: '',
    brideName: '',
    groomName: '',
    invitationHeading: 'Together with their families',
    coupleSeparator: '&',
    directionsButtonText: 'Get Directions',
    weddingDate: '',
    weddingTime: '',
    venueName: '',
    venueAddress: '',
    mapsShareUrl: '',
    mapsDirectionsUrl: '',
    latitude: null,
    longitude: null,
    contactNumber: '',
    invitationMessage: 'Request the honor of your presence at the celebration of their marriage.',
    closingMessage: 'We look forward to celebrating this joyous occasion with you.',
    coverImageUrl: '',
    coverImagePath: '',
    galleryImageUrls: [],
    galleryImagePaths: [],
    templateId: 'classic-elegant',
    typography: getDefaultTypographyForTemplate('classic-elegant'),
    status: 'draft',
  };
}

export const AdminWeddingFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<EditorTab>('details');
  const [values, setValues] = useState<WeddingFormValues>(createInitialFormValues);
  const [previousSlug, setPreviousSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);

  // Pre-allocate Firestore ID for new weddings so Storage uploads go to weddings/{weddingId}/...
  const allocatedId = useMemo(() => id || generateWeddingDocumentId(), [id]);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadExisting() {
      setLoading(true);
      setErrors([]);
      try {
        const existing = await getWeddingByIdAdmin(id!);
        if (!active) return;
        if (!existing) {
          setErrors(['Wedding record not found.']);
          return;
        }
        setValues({
          slug: existing.slug,
          brideName: existing.brideName,
          groomName: existing.groomName,
          invitationHeading: existing.invitationHeading,
          coupleSeparator: existing.coupleSeparator,
          directionsButtonText: existing.directionsButtonText,
          weddingDate: existing.weddingDate,
          weddingTime: existing.weddingTime,
          venueName: existing.venueName,
          venueAddress: existing.venueAddress,
          mapsShareUrl: existing.mapsShareUrl,
          mapsDirectionsUrl: existing.mapsDirectionsUrl,
          latitude: existing.latitude,
          longitude: existing.longitude,
          contactNumber: existing.contactNumber,
          invitationMessage: existing.invitationMessage,
          closingMessage: existing.closingMessage,
          coverImageUrl: existing.coverImageUrl,
          coverImagePath: existing.coverImagePath,
          galleryImageUrls: existing.galleryImageUrls,
          galleryImagePaths: existing.galleryImagePaths,
          templateId: existing.templateId,
          typography: existing.typography,
          status: existing.status,
        });
        setPreviousSlug(existing.slug);
        setSlugTouched(true);
      } catch {
        if (active) {
          setErrors(['Failed to load wedding details. Please verify permissions and retry.']);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadExisting();
    return () => {
      active = false;
    };
  }, [id]);

  // Auto-suggest slug for new weddings if not manually edited
  useEffect(() => {
    if (isEditing || slugTouched) return;
    const suggested = toSlug(`${values.brideName} ${values.groomName}`);
    if (suggested !== values.slug) {
      setValues((prev) => ({ ...prev, slug: suggested }));
    }
  }, [values.brideName, values.groomName, isEditing, slugTouched, values.slug]);

  // Debounced slug availability check
  useEffect(() => {
    const clean = toSlug(values.slug);
    if (!clean || !isValidSlugFormat(clean)) {
      setSlugStatus('idle');
      return;
    }

    let active = true;
    setSlugStatus('checking');
    const timer = window.setTimeout(async () => {
      try {
        const available = await checkSlugAvailability(clean, id);
        if (active) {
          setSlugStatus(available ? 'available' : 'taken');
        }
      } catch {
        if (active) setSlugStatus('idle');
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [values.slug, id]);

  const handleSave = async (overrideStatus?: WeddingFormValues['status']) => {
    if (!user) return;
    const nextValues: WeddingFormValues = overrideStatus
      ? { ...values, status: overrideStatus }
      : values;

    const validationErrors = validateWeddingForm(nextValues);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setSuccessMsg(null);
      return;
    }

    setSaving(true);
    setErrors([]);
    setSuccessMsg(null);

    try {
      if (isEditing && id) {
        await updateWedding(id, nextValues, previousSlug, user.uid);
        setValues(nextValues);
        setPreviousSlug(toSlug(nextValues.slug));
        setSuccessMsg(
          overrideStatus === 'published'
            ? 'Wedding saved and published successfully.'
            : 'Wedding changes saved successfully.'
        );
      } else {
        const newId = await createWedding(nextValues, user.uid, allocatedId);
        navigate(`/admin/weddings/${newId}/edit`, { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save wedding.';
      if (msg.includes('SLUG_TAKEN')) {
        setErrors(['This URL slug is already used by another wedding. Please choose a unique slug.']);
      } else {
        setErrors(['Failed to save wedding. Please verify all fields and try again.']);
      }
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: EditorTab; label: string }[] = [
    { id: 'details', label: '01. Details & Venue' },
    { id: 'location', label: '02. Location & Map' },
    { id: 'images', label: '03. Images' },
    { id: 'templates', label: '04. Template Gallery' },
    { id: 'typography', label: '05. Typography Studio' },
  ];

  if (loading) {
    return (
      <AdminLayout title="Loading Wedding..." breadcrumbs={['Wedding Way', 'Weddings']}>
        <div className="py-16 flex flex-col items-center justify-center text-sm text-[#5C544B]">
          <Loader2 className="w-6 h-6 animate-spin text-[#1B4332] mb-2" />
          <span>Loading wedding configuration...</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={
        isEditing
          ? `${values.brideName || 'Wedding'} ${values.coupleSeparator || '&'} ${values.groomName || ''}`
          : 'Create New Wedding'
      }
      breadcrumbs={['Wedding Way', 'Weddings', isEditing ? 'Edit' : 'New']}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {isEditing && id && (
            <button
              type="button"
              onClick={() => navigate(`/admin/weddings/${id}/preview`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8CDB8] bg-white text-xs font-medium text-[#1F2933] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#1B4332] bg-white text-xs font-medium text-[#1B4332] hover:bg-[#F4EFE4] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Draft'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            {values.status === 'published' ? 'Update Published' : 'Save & Publish'}
          </button>
        </div>
      }
    >
      {/* Validation Errors */}
      {errors.length > 0 && (
        <div className="mb-5 p-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B]">
          <div className="flex items-center gap-2 font-semibold mb-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Please review the following before saving:</span>
          </div>
          <ul className="list-disc pl-5 space-y-1">
            {errors.map((errMsg, idx) => (
              <li key={idx}>{errMsg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Save Success */}
      {successMsg && (
        <div className="mb-5 p-3.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] text-xs font-medium text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Editor Navigation Tabs */}
      <div className="mb-6 flex items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#E4DDD0] overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#1B4332] text-[#FBF9F4]'
                : 'text-[#5C544B] hover:bg-[#F4EFE4] hover:text-[#1F2933]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Details & Venue */}
      {activeTab === 'details' && (
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5 sm:p-7 space-y-7">
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[#1F2933]">Couple &amp; URL Slug</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Bride Name *
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={values.brideName}
                  onChange={(e) => setValues((prev) => ({ ...prev, brideName: e.target.value }))}
                  placeholder="e.g. Ayonty Rahman"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Groom Name *
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={values.groomName}
                  onChange={(e) => setValues((prev) => ({ ...prev, groomName: e.target.value }))}
                  placeholder="e.g. Abrar Hossain"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Unique Public URL Slug *
                </label>
                <div className="flex items-center rounded-lg border border-[#D8CDB8] overflow-hidden focus-within:ring-2 focus-within:ring-[#1B4332]">
                  <span className="pl-3 pr-1 text-xs font-mono text-[#73695C] bg-[#FAF8F4] py-2 border-r border-[#EFEAE0]">
                    /w/
                  </span>
                  <input
                    type="text"
                    maxLength={80}
                    value={values.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setValues((prev) => ({ ...prev, slug: toSlug(e.target.value) }));
                    }}
                    placeholder="abrar-ayonty"
                    className="flex-1 min-w-0 px-3 py-2 text-sm font-mono text-[#1F2933] outline-none"
                  />
                </div>
                <div className="mt-1 text-[11px]">
                  {slugStatus === 'checking' && (
                    <span className="text-[#73695C]">Checking availability...</span>
                  )}
                  {slugStatus === 'available' && (
                    <span className="text-[#166534]">Slug is available</span>
                  )}
                  {slugStatus === 'taken' && (
                    <span className="text-[#991B1B]">This slug is already taken</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Main Invitation Heading
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={values.invitationHeading}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, invitationHeading: e.target.value }))
                  }
                  placeholder="Together with their families"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Couple Names Separator
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={values.coupleSeparator}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, coupleSeparator: e.target.value }))
                  }
                  placeholder="&"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Publication Status
                </label>
                <select
                  value={values.status}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      status: e.target.value as WeddingFormValues['status'],
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] bg-white text-sm text-[#1F2933]"
                >
                  <option value="draft">Draft (Private)</option>
                  <option value="published">Published (Publicly Accessible)</option>
                  <option value="unpublished">Unpublished (Hidden)</option>
                </select>
              </div>
            </div>
          </section>

          <div className="h-px bg-[#EFEAE0]" />

          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[#1F2933]">Ceremony Schedule &amp; Copy</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Wedding Date *
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={values.weddingDate}
                  onChange={(e) => setValues((prev) => ({ ...prev, weddingDate: e.target.value }))}
                  placeholder="e.g. Saturday, December 19, 2026"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Wedding Time *
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={values.weddingTime}
                  onChange={(e) => setValues((prev) => ({ ...prev, weddingTime: e.target.value }))}
                  placeholder="e.g. 7:00 PM Onwards"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Custom Invitation Message
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={values.invitationMessage}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, invitationMessage: e.target.value }))
                  }
                  placeholder="Request the honor of your presence..."
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Optional Closing Message
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={values.closingMessage}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, closingMessage: e.target.value }))
                  }
                  placeholder="We look forward to celebrating with you."
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>
            </div>
          </section>

          <div className="h-px bg-[#EFEAE0]" />

          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[#1F2933]">Venue Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Venue Name *
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={values.venueName}
                  onChange={(e) => setValues((prev) => ({ ...prev, venueName: e.target.value }))}
                  placeholder="e.g. The Grand Conservatory"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Contact Number
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={values.contactNumber}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, contactNumber: e.target.value }))
                  }
                  placeholder="e.g. +880 1700-000000"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                  Directions Button Text
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={values.directionsButtonText}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, directionsButtonText: e.target.value }))
                  }
                  placeholder="Get Directions"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                Complete Venue Address *
              </label>
              <textarea
                rows={2}
                maxLength={320}
                value={values.venueAddress}
                onChange={(e) => setValues((prev) => ({ ...prev, venueAddress: e.target.value }))}
                placeholder="Street address, neighborhood, city, postal code"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
              />
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Location & Map */}
      {activeTab === 'location' && (
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5 sm:p-7">
          <AdminLocationPicker
            mapsShareUrl={values.mapsShareUrl}
            mapsDirectionsUrl={values.mapsDirectionsUrl}
            latitude={values.latitude}
            longitude={values.longitude}
            onChange={(updates) => setValues((prev) => ({ ...prev, ...updates }))}
          />
        </div>
      )}

      {/* Tab 3: Images */}
      {activeTab === 'images' && (
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5 sm:p-7">
          <ImageUploadSection
            weddingId={allocatedId}
            coverImageUrl={values.coverImageUrl}
            coverImagePath={values.coverImagePath}
            galleryImageUrls={values.galleryImageUrls}
            galleryImagePaths={values.galleryImagePaths}
            onChange={(updates) => setValues((prev) => ({ ...prev, ...updates }))}
          />
        </div>
      )}

      {/* Tab 4: Template Gallery */}
      {activeTab === 'templates' && (
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5 sm:p-7">
          <TemplateGallery
            selectedTemplateId={values.templateId}
            onSelectTemplate={(templateId) => {
              // Selecting a template NEVER overwrites wedding information or custom typography
              setValues((prev) => ({ ...prev, templateId }));
            }}
            weddingPreviewData={values}
          />
        </div>
      )}

      {/* Tab 5: Typography Studio */}
      {activeTab === 'typography' && (
        <TypographyEditor
          wedding={values}
          onUpdateTypography={(nextTypography: WeddingTypography) =>
            setValues((prev) => ({ ...prev, typography: nextTypography }))
          }
          onSaveChanges={() => handleSave()}
          saving={saving}
        />
      )}
    </AdminLayout>
  );
};
