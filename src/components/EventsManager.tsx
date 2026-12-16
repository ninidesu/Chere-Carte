import { useState } from 'react';
import {
  Archive,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/templates';
import type { Invitation, InvitationStatus } from '../types';

interface EventsManagerProps {
  invitations: Invitation[];
  loading: boolean;
  isSignedIn: boolean;
  userEmail?: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCreateNew: () => void;
  onEdit: (inv: Invitation) => void;
  onOpenRsvps: (invitationId: string) => void;
  onOpenPublic: (inv: Invitation) => void;
  onArchive: (inv: Invitation) => Promise<void>;
  onDelete: (invitationId: string) => Promise<void>;
}

export function EventsManager({
  invitations,
  loading,
  isSignedIn,
  userEmail,
  onSignIn,
  onSignOut,
  onCreateNew,
  onEdit,
  onOpenRsvps,
  onOpenPublic,
  onArchive,
  onDelete,
}: EventsManagerProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | InvitationStatus>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = invitations.filter((inv) => {
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      inv.title.toLowerCase().includes(q) ||
      inv.venueName.toLowerCase().includes(q) ||
      inv.hostDisplayName.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  async function handleCopy(id: string) {
    const url = `${window.location.origin}/?invite=${encodeURIComponent(id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked fallback ignored
    }
  }

  if (!isSignedIn) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-5">
        <h2 className="text-2xl font-semibold text-zinc-900">
          Sign in to manage saved invitations
        </h2>
        <p className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
          Your published invitation websites, shareable guest links, and real-time RSVP records are securely tied to your host account.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="px-5 py-2.5 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            My Events
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage draft and published invitation websites, share links, and inspect guest RSVPs.
          </p>
          {userEmail && (
            <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
              <span>Signed in as {userEmail}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onSignOut}
                className="text-zinc-700 hover:text-zinc-900 underline underline-offset-2 cursor-pointer"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Invitation</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-6 border-y border-zinc-200 py-5">
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
            {invitations.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Total Events</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
            {invitations.filter((i) => i.status === 'published').length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Published Live</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
            {invitations.filter((i) => i.status === 'draft').length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">In Draft</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg self-start">
          {(['all', 'published', 'draft', 'archived'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by title or venue..."
          className="w-full sm:w-64 px-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
        />
      </div>

      {/* Loading / Empty / List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 bg-white border border-zinc-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-4">
          <h3 className="text-lg font-medium text-zinc-900">
            {invitations.length === 0 ? 'No invitations created yet' : 'No matching events'}
          </h3>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            {invitations.length === 0
              ? 'Start with one of our curated wedding, birthday, debut, or corporate templates to publish your first event site.'
              : 'Try adjusting your status filter or search query.'}
          </p>
          {invitations.length === 0 && (
            <button
              type="button"
              onClick={onCreateNew}
              className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              Browse Templates
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((inv) => (
            <article
              key={inv.id}
              className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-zinc-100 relative overflow-hidden">
                  {inv.coverImage ? (
                    <img
                      src={inv.coverImage}
                      alt={inv.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-50 text-zinc-500 text-xs">
                      Editorial Monograph
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span>
                      {CATEGORY_LABELS[inv.category]} · {inv.eventDate}
                    </span>
                    <span
                      className={
                        inv.status === 'published'
                          ? 'text-emerald-700 font-medium'
                          : inv.status === 'archived'
                            ? 'text-zinc-400 font-medium'
                            : 'text-amber-700 font-medium'
                      }
                    >
                      {inv.status === 'published'
                        ? 'Published'
                        : inv.status === 'archived'
                          ? 'Archived'
                          : 'Draft'}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900 truncate">
                    {inv.title}
                  </h3>
                  <p className="text-xs text-zinc-500 truncate">{inv.venueName}</p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(inv)}
                    className="px-2.5 py-1.5 text-xs font-medium text-zinc-800 border border-zinc-200 rounded-md hover:bg-zinc-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRsvps(inv.id)}
                    className="px-2.5 py-1.5 text-xs font-medium text-zinc-800 border border-zinc-200 rounded-md hover:bg-zinc-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>RSVPs</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {inv.status === 'published' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleCopy(inv.id)}
                        title="Copy guest invitation link"
                        className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-100 cursor-pointer"
                      >
                        {copiedId === inv.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPublic(inv)}
                        title="Open public guest website"
                        className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-100 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}

                  {inv.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => onArchive(inv)}
                      title="Archive invitation"
                      className="p-1.5 text-zinc-400 hover:text-zinc-800 rounded-md hover:bg-zinc-100 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {confirmDeleteId === inv.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        onDelete(inv.id);
                      }}
                      className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 rounded hover:bg-red-700 cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(inv.id)}
                      title="Delete invitation"
                      className="p-1.5 text-zinc-400 hover:text-red-600 rounded-md hover:bg-zinc-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
