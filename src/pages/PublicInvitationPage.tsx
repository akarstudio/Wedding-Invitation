import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { getTemplateById } from '../constants/templates';
import { getPublishedWeddingBySlug } from '../services/weddingService';
import type { Wedding } from '../types/wedding';
import { InvitationCard } from '../components/invitation/InvitationCard';
import { ExpandableVenueMap } from '../components/invitation/ExpandableVenueMap';

export const PublicInvitationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setLoading(false);
        setWedding(null);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await getPublishedWeddingBySlug(slug);
        if (active) {
          setWedding(result);
        }
      } catch {
        if (active) {
          setError('Unable to load this wedding invitation right now. Please try again shortly.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [slug]);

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

  if (error) {
    return (
      <div className="min-h-screen bg-[#F4EFE4] flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-[#FCF9F2] border border-[#C5A869] rounded-xl p-8 text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-3 text-[#991B1B]" />
          <h1
            className="text-xl font-semibold text-[#1B4332] mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Unable to Load Invitation
          </h1>
          <p className="text-sm text-[#5C544B] mb-6 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326] cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!wedding) {
    return (
      <div className="min-h-screen bg-[#F4EFE4] flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-[#FCF9F2] border border-[#C5A869] rounded-xl p-8 sm:p-10 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7B3E] mb-3">
            INVITATION UNAVAILABLE
          </p>
          <h1
            className="text-2xl font-semibold text-[#1B4332] mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Invitation Not Found
          </h1>
          <p className="text-sm text-[#5C544B] leading-relaxed mb-6">
            This wedding invitation link does not exist or has not been published yet. Please check the URL shared by the couple.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Wedding Way</span>
          </Link>
        </div>
      </div>
    );
  }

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

        <footer className="mt-10 text-center">
          <p
            className="text-xs opacity-65"
            style={{ color: template.isDarkCard ? '#E9D3A3' : '#665D4C' }}
          >
            Crafted with Wedding Way
          </p>
        </footer>
      </main>
    </div>
  );
};
