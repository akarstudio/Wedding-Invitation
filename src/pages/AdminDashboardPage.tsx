import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Globe,
  Plus,
  Search,
  Trash2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { TEMPLATES } from '../constants/templates';
import {
  deleteWedding,
  listAllWeddingsAdmin,
  updateWeddingStatus,
} from '../services/weddingService';
import type { Wedding, WeddingStatus } from '../types/wedding';
import { AdminLayout } from '../components/admin/AdminLayout';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

type StatusFilter = 'all' | WeddingStatus;

function formatTimestamp(ts: Wedding['updatedAt']): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Wedding | null>(null);
  const [unpublishTarget, setUnpublishTarget] = useState<Wedding | null>(null);

  const loadWeddings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllWeddingsAdmin();
      setWeddings(data);
    } catch {
      setError('Failed to load weddings from Firestore. Please check your permissions or connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWeddings();
  }, [loadWeddings]);

  const stats = useMemo(() => {
    const published = weddings.filter((w) => w.status === 'published').length;
    const draft = weddings.filter((w) => w.status === 'draft').length;
    const unpublished = weddings.filter((w) => w.status === 'unpublished').length;
    return {
      total: weddings.length,
      published,
      draft,
      unpublished,
    };
  }, [weddings]);

  const filteredWeddings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return weddings.filter((w) => {
      const matchesStatus = statusFilter === 'all' || w.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        w.brideName.toLowerCase().includes(q) ||
        w.groomName.toLowerCase().includes(q) ||
        w.slug.toLowerCase().includes(q) ||
        w.venueName.toLowerCase().includes(q)
      );
    });
  }, [weddings, statusFilter, searchTerm]);

  const recentActivity = useMemo(() => weddings.slice(0, 5), [weddings]);

  const handleCopyUrl = async (wedding: Wedding) => {
    const url = `${window.location.origin}/w/${wedding.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(wedding.id);
    setFeedback(`Copied public link: /w/${wedding.slug}`);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handlePublish = async (wedding: Wedding) => {
    setActionLoadingId(wedding.id);
    setError(null);
    try {
      await updateWeddingStatus(wedding.id, 'published');
      setFeedback(`Published invitation for ${wedding.brideName} & ${wedding.groomName}.`);
      await loadWeddings();
    } catch {
      setError('Could not publish this wedding. Please try again.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmUnpublish = async () => {
    if (!unpublishTarget) return;
    setActionLoadingId(unpublishTarget.id);
    setError(null);
    try {
      await updateWeddingStatus(unpublishTarget.id, 'unpublished');
      setFeedback(
        `Unpublished invitation for ${unpublishTarget.brideName} & ${unpublishTarget.groomName}.`
      );
      setUnpublishTarget(null);
      await loadWeddings();
    } catch {
      setError('Could not unpublish this wedding. Please try again.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionLoadingId(deleteTarget.id);
    setError(null);
    try {
      await deleteWedding(deleteTarget);
      setFeedback(`Deleted wedding for ${deleteTarget.brideName} & ${deleteTarget.groomName}.`);
      setDeleteTarget(null);
      await loadWeddings();
    } catch {
      setError('Could not delete this wedding. Please try again.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const renderStatusLabel = (status: WeddingStatus) => {
    if (status === 'published') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534]">
          <Globe className="w-3.5 h-3.5 shrink-0" />
          Published
        </span>
      );
    }
    if (status === 'unpublished') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92400E]">
          <EyeOff className="w-3.5 h-3.5 shrink-0" />
          Unpublished
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C544B]">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        Draft
      </span>
    );
  };

  return (
    <AdminLayout
      title="Weddings Dashboard"
      breadcrumbs={['Wedding Way', 'Dashboard']}
      action={
        <Link
          to="/admin/weddings/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Create Wedding</span>
        </Link>
      }
    >
      {/* Feedback & Errors */}
      {feedback && (
        <div className="mb-5 p-3.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-xs font-medium text-[#166534] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#166534] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-5 p-3.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs font-medium text-[#991B1B] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void loadWeddings()}
            className="underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#6E6558] mb-1">Total Weddings</div>
          <div className="text-2xl font-semibold text-[#1F2933] tabular-nums">{stats.total}</div>
        </div>
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#166534] mb-1">Published</div>
          <div className="text-2xl font-semibold text-[#166534] tabular-nums">{stats.published}</div>
        </div>
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#5C544B] mb-1">Drafts</div>
          <div className="text-2xl font-semibold text-[#1F2933] tabular-nums">{stats.draft}</div>
        </div>
        <div className="bg-white border border-[#E4DDD0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#92400E] mb-1">Unpublished</div>
          <div className="text-2xl font-semibold text-[#92400E] tabular-nums">
            {stats.unpublished}
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Wedding List Section */}
        <div className="xl:col-span-9 bg-white border border-[#E4DDD0] rounded-xl overflow-hidden">
          {/* Search & Status Filter Toolbar */}
          <div className="p-4 sm:p-5 border-b border-[#EFEAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#73695C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search couple, slug, or venue..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CDB8] bg-[#FAF8F4] text-sm text-[#1F2933]"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F4EFE4] overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'published', label: 'Published' },
                  { id: 'draft', label: 'Draft' },
                  { id: 'unpublished', label: 'Unpublished' },
                ] as { id: StatusFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#1B4332] shadow-xs'
                      : 'text-[#5C544B] hover:text-[#1F2933]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-14 rounded-lg bg-[#F7F4EC] animate-pulse border border-[#EFEAE0]"
                />
              ))}
            </div>
          ) : filteredWeddings.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="text-base font-semibold text-[#1F2933] mb-1">
                {weddings.length === 0 ? 'No weddings created yet' : 'No matching weddings'}
              </h2>
              <p className="text-sm text-[#6E6558] mb-5 max-w-sm mx-auto">
                {weddings.length === 0
                  ? 'Create your first wedding invitation to customize its template, typography, venue map, and QR code.'
                  : 'Try adjusting your search query or publication status filter.'}
              </p>
              {weddings.length === 0 && (
                <Link
                  to="/admin/weddings/new"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326]"
                >
                  <Plus className="w-4 h-4" />
                  Create First Wedding
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#EFEAE0]">
              {filteredWeddings.map((wedding) => {
                const tplName =
                  TEMPLATES.find((t) => t.id === wedding.templateId)?.name || 'Classic Elegant';
                const busy = actionLoadingId === wedding.id;

                return (
                  <div
                    key={wedding.id}
                    className="p-4 sm:px-5 sm:py-4 hover:bg-[#FAF8F4]/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-[#1F2933]">
                          {wedding.brideName} {wedding.coupleSeparator || '&'} {wedding.groomName}
                        </h3>
                        <span aria-hidden="true" className="text-[#C5A869]">
                          ·
                        </span>
                        {renderStatusLabel(wedding.status)}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6558]">
                        <span className="font-mono text-[#1B4332]">/w/{wedding.slug}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tplName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[200px]">{wedding.venueName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Updated {formatTimestamp(wedding.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/weddings/${wedding.id}/edit`)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D8CDB8] bg-white text-xs font-medium text-[#1F2933] hover:bg-[#F4EFE4] cursor-pointer whitespace-nowrap"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate(`/admin/weddings/${wedding.id}/preview`)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D8CDB8] bg-white text-xs font-medium text-[#1F2933] hover:bg-[#F4EFE4] cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyUrl(wedding)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D8CDB8] bg-white text-xs font-medium text-[#1F2933] hover:bg-[#F4EFE4] cursor-pointer whitespace-nowrap"
                        title="Copy public invitation URL"
                      >
                        {copiedId === wedding.id ? (
                          <Check className="w-3.5 h-3.5 text-[#166534]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === wedding.id ? 'Copied' : 'Copy URL'}
                      </button>

                      {wedding.status === 'published' && (
                        <a
                          href={`/w/${wedding.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D8CDB8] bg-white text-xs font-medium text-[#1B4332] hover:bg-[#F4EFE4] whitespace-nowrap"
                          title="Open live public invitation"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Live
                        </a>
                      )}

                      {wedding.status === 'published' ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setUnpublishTarget(wedding)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] text-xs font-medium text-[#92400E] hover:bg-[#FEF3C7] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Unpublish
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handlePublish(wedding)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1B4332] text-xs font-medium text-[#FBF9F4] hover:bg-[#143326] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          Publish
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleteTarget(wedding)}
                        className="p-1.5 rounded-md border border-[#FECACA] bg-white text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50 cursor-pointer"
                        title="Delete wedding"
                        aria-label={`Delete ${wedding.brideName} and ${wedding.groomName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity Panel */}
        <aside className="xl:col-span-3 bg-white border border-[#E4DDD0] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[#1F2933] mb-4">Recent Activity</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-[#F7F4EC] rounded animate-pulse" />
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <p className="text-xs text-[#6E6558]">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-3.5 divide-y divide-[#F4EFE4]">
              {recentActivity.map((item) => (
                <li key={item.id} className="pt-3 first:pt-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs font-medium text-[#1F2933] truncate">
                      {item.brideName} &amp; {item.groomName}
                    </span>
                    <span className="text-[11px] text-[#73695C] tabular-nums shrink-0">
                      {formatTimestamp(item.updatedAt)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6E6558] flex items-center gap-1.5">
                    <span className="capitalize">{item.status}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono truncate">/w/{item.slug}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(unpublishTarget)}
        title="Unpublish Wedding Invitation"
        message={
          unpublishTarget
            ? `Unpublishing "${unpublishTarget.brideName} & ${unpublishTarget.groomName}" will immediately restrict public access to /w/${unpublishTarget.slug}. Guests will see an unavailable notice until republished.`
            : ''
        }
        confirmLabel="Unpublish"
        loading={Boolean(unpublishTarget && actionLoadingId === unpublishTarget.id)}
        onConfirm={() => void handleConfirmUnpublish()}
        onCancel={() => setUnpublishTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Wedding Invitation"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.brideName} & ${deleteTarget.groomName}" (/w/${deleteTarget.slug}) and remove its uploaded images? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Permanently"
        destructive
        loading={Boolean(deleteTarget && actionLoadingId === deleteTarget.id)}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};
