import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
} from 'lucide-react';
import { getTemplateById } from '../constants/templates';
import { getWeddingByIdAdmin, updateWeddingStatus } from '../services/weddingService';
import type { Wedding } from '../types/wedding';
import { InvitationCard } from '../components/invitation/InvitationCard';
import { ExpandableVenueMap } from '../components/invitation/ExpandableVenueMap';

export const AdminPreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const result = await getWeddingByIdAdmin(id);
        if (active) setWedding(result);
      } catch {
        if (active) setError('Unable to load wedding preview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleTogglePublish = async () => {
    if (!wedding) return;
    setPublishing(true);
    try {
      const nextStatus = wedding.status === 'published' ? 'unpublished' : 'published';
      await updateWeddingStatus(wedding.id, nextStatus);
      setWedding({ ...wedding, status: nextStatus });
    } catch {
      setError('Unable to update publication status.');
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!wedding) return;
    await navigator.clipboard.writeText(`${window.location.origin}/w/${wedding.slug}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F4EC] flex items-center justify-center p-6">
        <Loader2 className="w-7 h-7 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (error || !wedding) {
    return (
      <div className="min-h-screen bg-[#F7F4EC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#D8CDB8] rounded-xl p-8 text-center">
          <AlertCircle className="w-7 h-7 mx-auto mb-3 text-[#991B1B]" />
          <h1 className="text-lg font-semibold text-[#1F2933] mb-2">Preview Unavailable</h1>
          <p className="text-sm text-[#5C544B] mb-5">{error || 'Wedding record was not found.'}</p>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const template = getTemplateById(wedding.templateId);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: template.outerBackground }}
    >
      {/* Admin Preview Bar */}
      <header className="bg-white border-b border-[#E4DDD0] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C544B] hover:text-[#1B4332] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <span aria-hidden="true" className="text-[#D8CDB8]">
            /
          </span>
          <span className="text-xs font-semibold text-[#1F2933] truncate">
            Admin Preview · {wedding.brideName} &amp; {wedding.groomName} ({wedding.status})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/admin/weddings/${wedding.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CDB8] text-xs font-medium text-[#1F2933] hover:bg-[#FAF8F4] whitespace-nowrap"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Wedding
          </Link>

          <button
            type="button"
            onClick={() => void handleCopyUrl()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CDB8] text-xs font-medium text-[#1F2933] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#166534]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied URL' : 'Copy Link'}
          </button>

          {wedding.status === 'published' && (
            <a
              href={`/w/${wedding.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CDB8] text-xs font-medium text-[#1B4332] hover:bg-[#FAF8F4] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Public Page
            </a>
          )}

          <button
            type="button"
            disabled={publishing}
            onClick={() => void handleTogglePublish()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            {wedding.status === 'published' ? 'Unpublish' : 'Publish Now'}
          </button>
        </div>
      </header>

      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 max-w-2xl w-full mx-auto">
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
      </main>
    </div>
  );
};
