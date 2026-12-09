import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock } from 'lucide-react';
import { getTemplateById } from '../constants/templates';
import { getLatestPublishedWedding } from '../services/weddingService';
import type { Wedding } from '../types/wedding';
import { toSlug } from '../utils/validation';
import { InvitationCard } from '../components/invitation/InvitationCard';
import { ExpandableVenueMap } from '../components/invitation/ExpandableVenueMap';

export const PublicHomePage: React.FC = () => {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [slugInput, setSlugInput] = useState('');
  const [slugError, setSlugError] = useState<string | null>(null);
  const [showLookup, setShowLookup] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const slugParam = searchParams.get('slug');
    if (slugParam) {
      const normalized = toSlug(slugParam);
      if (normalized) {
        navigate(`/w/${normalized}`, { replace: true });
        return;
      }
    }

    let active = true;
    async function loadFeaturedWedding() {
      setLoading(true);
      setLoadError(null);
      try {
        const latest = await getLatestPublishedWedding();
        if (active) setWedding(latest);
      } catch {
        if (active) {
          setLoadError('Unable to connect to the invitation database right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadFeaturedWedding();
    return () => {
      active = false;
    };
  }, [searchParams, navigate]);

  const handleOpenInvitation = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = toSlug(slugInput);
    if (!cleaned || cleaned.length < 2) {
      setSlugError('Please enter a valid invitation slug (e.g. abrar-ayonty).');
      return;
    }
    setSlugError(null);
    navigate(`/w/${cleaned}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4EFE4] flex items-center justify-center p-5">
        <div className="w-full max-w-[540px] bg-[#FCF9F2] border border-[#D6C296] rounded-xl p-10 text-center animate-pulse">
          <div className="h-3 w-28 bg-[#E6DEC9] rounded mx-auto mb-5" />
          <div className="h-8 w-52 bg-[#E6DEC9] rounded mx-auto mb-3" />
          <div className="h-8 w-44 bg-[#E6DEC9] rounded mx-auto mb-8" />
          <div className="h-px w-full bg-[#E6DEC9] my-6" />
          <div className="h-5 w-40 bg-[#E6DEC9] rounded mx-auto mb-3" />
          <div className="h-4 w-64 bg-[#E6DEC9] rounded mx-auto mb-8" />
          <div className="h-11 w-48 bg-[#E6DEC9] rounded-lg mx-auto" />
        </div>
      </div>
    );
  }

  // If a published wedding exists in Firestore, show the direct invitation card right in front on /
  if (wedding) {
    const template = getTemplateById(wedding.templateId);

    return (
      <div
        className="min-h-screen py-5 sm:py-12 px-3 sm:px-6 transition-colors"
        style={{ backgroundColor: template.outerBackground }}
      >
        <main className="w-full max-w-2xl mx-auto">
          <InvitationCard wedding={wedding} />

          <ExpandableVenueMap
            venueName={wedding.venueName}
            venueAddress={wedding.venueAddress}
            latitude={wedding.latitude}
            longitude={wedding.longitude}
            mapsDirectionsUrl={wedding.mapsDirectionsUrl}
            mapsShareUrl={wedding.mapsShareUrl}
            accentColor={template.isDarkCard ? '#E9D3A3' : template.headingDefaultColor}
            buttonBg={template.buttonBg}
            buttonText={template.buttonText}
            borderColor={template.borderColor}
          />

          <footer className="mt-10 text-center space-y-3">
            {showLookup && (
              <form
                onSubmit={handleOpenInvitation}
                className="max-w-xs mx-auto flex items-center gap-2 bg-white/95 border border-[#D6C296] rounded-lg p-1.5"
              >
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => {
                    setSlugInput(e.target.value);
                    if (slugError) setSlugError(null);
                  }}
                  placeholder="Enter invitation slug"
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs text-[#1F2933] bg-transparent outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-md bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] cursor-pointer whitespace-nowrap"
                >
                  Open
                </button>
              </form>
            )}
            {slugError && <p className="text-xs text-[#991B1B]">{slugError}</p>}

            <div
              className="flex items-center justify-center gap-3 text-xs opacity-75"
              style={{ color: template.isDarkCard ? '#E9D3A3' : '#665D4C' }}
            >
              <button
                type="button"
                onClick={() => setShowLookup((prev) => !prev)}
                className="hover:underline cursor-pointer"
              >
                {showLookup ? 'Hide Lookup' : 'Open Another Invitation'}
              </button>
              <span aria-hidden="true">·</span>
              <Link to="/admin/login" className="inline-flex items-center gap-1 hover:underline">
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </Link>
            </div>
          </footer>
        </main>
      </div>
    );
  }

  // When no published wedding exists yet in Firestore, present a Classic Elegant invitation card ready for first setup
  return (
    <div className="min-h-screen bg-[#F4EFE4] flex flex-col items-center justify-center px-3 py-5 sm:p-8">
      <main className="w-full max-w-[540px] min-h-[calc(100vw-24px)] sm:min-h-[540px] bg-[#FCF9F2] border border-[#C5A869] rounded-none p-3 sm:p-10 shadow-sm text-center flex flex-col justify-center">
        <div className="rounded-none border border-[#C5A869]/45 p-4 sm:p-9 flex-1 flex flex-col justify-center">
          <div className="flex justify-center mb-4" aria-hidden="true">
            <svg width="48" height="16" viewBox="0 0 48 16" fill="none">
              <path d="M4 8H18" stroke="#C5A869" strokeWidth="1" />
              <path d="M30 8H44" stroke="#C5A869" strokeWidth="1" />
              <path d="M24 2L28 8L24 14L20 8L24 2Z" stroke="#9A7B3E" strokeWidth="1.1" />
            </svg>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7B3E] mb-3">
            WEDDING WAY INVITATIONS
          </p>

          <h1
            className="text-3xl sm:text-4xl font-semibold text-[#1B4332] mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Classic Elegant Card
          </h1>

          {loadError ? (
            <div className="my-4 p-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B] flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loadError}</span>
            </div>
          ) : (
            <p className="text-sm text-[#5C544B] leading-relaxed mb-6">
              No wedding invitation has been published yet. Sign in to the Admin Panel to create and publish your first invitation—it will appear directly here.
            </p>
          )}

          <div className="h-px bg-[#D6C296] my-6" aria-hidden="true" />

          <div className="space-y-4">
            <Link
              to="/admin/login"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326] transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Sign in to Admin Panel</span>
            </Link>

            <form onSubmit={handleOpenInvitation} className="pt-2 space-y-2 text-left">
              <label
                htmlFor="invitation-slug-input"
                className="block text-xs font-medium text-[#5C544B] text-center"
              >
                Or open a specific invitation link
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center rounded-lg border border-[#C5A869]/80 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#1B4332]">
                  <span className="pl-3 pr-1 text-xs font-mono text-[#73695C] select-none">/w/</span>
                  <input
                    id="invitation-slug-input"
                    type="text"
                    value={slugInput}
                    onChange={(e) => {
                      setSlugInput(e.target.value);
                      if (slugError) setSlugError(null);
                    }}
                    placeholder="abrar-ayonty"
                    className="flex-1 min-w-0 py-2.5 sm:py-2 pr-3 text-sm text-[#1F2933] bg-transparent outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#1B4332] text-[#1B4332] text-xs font-medium hover:bg-[#F4EFE4] transition-colors cursor-pointer shrink-0"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {slugError && <p className="text-xs text-[#991B1B] text-center">{slugError}</p>}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
