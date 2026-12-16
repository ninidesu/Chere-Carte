import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Download, Plus, Trash2, UserCheck, X } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/templates';
import {
  deleteHostRsvpEntry,
  submitRsvpEntry,
  subscribeInvitationRsvps,
  updateHostRsvpEntry,
} from '../lib/firestoreService';
import { FIELD_LIMITS } from '../lib/validation';
import type { AttendanceStatus, Invitation, RsvpRecord } from '../types';

interface RsvpTrackerProps {
  invitations: Invitation[];
  selectedInvitationId: string | null;
  isSignedIn: boolean;
  onSelectInvitation: (id: string) => void;
  onSignIn: () => Promise<void>;
  onBrowseTemplates: () => void;
}

function escapeCsv(val: string | number | boolean): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function RsvpTracker({
  invitations,
  selectedInvitationId,
  isSignedIn,
  onSelectInvitation,
  onSignIn,
  onBrowseTemplates,
}: RsvpTrackerProps) {
  const activeInvitation =
    invitations.find((inv) => inv.id === selectedInvitationId) || invitations[0] || null;

  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | AttendanceStatus>('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Guest modal state
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [partySize, setPartySize] = useState(1);
  const [tableAssignment, setTableAssignment] = useState('');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [customResponse, setCustomResponse] = useState('');
  const [savingGuest, setSavingGuest] = useState(false);

  useEffect(() => {
    if (!isSignedIn || !activeInvitation) {
      setRsvps([]);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeInvitationRsvps(
      activeInvitation.id,
      (records) => {
        setRsvps(records);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      },
    );
    return unsub;
  }, [isSignedIn, activeInvitation?.id]);

  if (!isSignedIn) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-5">
        <h2 className="text-2xl font-semibold text-zinc-900">
          Sign in to access guest RSVP tracking
        </h2>
        <p className="text-sm text-zinc-600 max-w-md mx-auto">
          Guest names, emails, dietary requests, and seating assignments are kept private to your host account.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="px-5 py-2.5 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (!activeInvitation) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-5">
        <h2 className="text-2xl font-semibold text-zinc-900">
          No saved events yet
        </h2>
        <p className="text-sm text-zinc-600 max-w-md mx-auto">
          Create and save an invitation from a template first to start tracking guest responses.
        </p>
        <button
          type="button"
          onClick={onBrowseTemplates}
          className="px-5 py-2.5 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
        >
          Browse Templates
        </button>
      </div>
    );
  }

  const attendingHeadcount = rsvps
    .filter((r) => r.attendance === 'attending')
    .reduce((acc, r) => acc + (r.partySize || 1), 0);
  const declinedCount = rsvps.filter((r) => r.attendance === 'declined').length;
  const checkedInHeadcount = rsvps
    .filter((r) => r.checkedIn)
    .reduce((acc, r) => acc + (r.partySize || 1), 0);

  const filteredRsvps = rsvps.filter((r) => {
    const matchesFilter = filter === 'all' || r.attendance === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.guestName.toLowerCase().includes(q) ||
      r.guestEmail.toLowerCase().includes(q) ||
      r.tableAssignment.toLowerCase().includes(q) ||
      r.dietaryNotes.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  async function handleAddGuest(e: FormEvent) {
    e.preventDefault();
    if (!activeInvitation || !guestName.trim()) return;
    setSavingGuest(true);
    try {
      await submitRsvpEntry({
        invitationId: activeInvitation.id,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        attendance,
        partySize,
        dietaryNotes: dietaryNotes.trim(),
        customResponse: customResponse.trim(),
        message: '',
        tableAssignment: tableAssignment.trim(),
        checkedIn: false,
        source: 'host_manual',
      });
      setGuestName('');
      setGuestEmail('');
      setAttendance('attending');
      setPartySize(1);
      setTableAssignment('');
      setDietaryNotes('');
      setCustomResponse('');
      setShowAddModal(false);
    } finally {
      setSavingGuest(false);
    }
  }

  async function handleInlineUpdate(record: RsvpRecord, patch: Partial<RsvpRecord>) {
    await updateHostRsvpEntry({ ...record, ...patch });
  }

  async function handleDelete(rsvpId: string) {
    if (!activeInvitation) return;
    await deleteHostRsvpEntry(activeInvitation.id, rsvpId);
  }

  function handleExportCsv() {
    const headers = [
      'Guest Name',
      'Email',
      'Attendance',
      'Party Size',
      'Table',
      'Checked In',
      'Dietary Notes',
      activeInvitation?.customFieldsLabel || 'Custom Response',
      'Message',
      'Source',
    ];
    const rows = rsvps.map((r) =>
      [
        r.guestName,
        r.guestEmail,
        r.attendance,
        r.partySize,
        r.tableAssignment,
        r.checkedIn ? 'Yes' : 'No',
        r.dietaryNotes,
        r.customResponse,
        r.message,
        r.source,
      ]
        .map(escapeCsv)
        .join(','),
    );
    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeInvitation?.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'event'}-rsvps.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      {/* Header & Event Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            RSVP Tracker
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            {CATEGORY_LABELS[activeInvitation.category]} · {activeInvitation.eventDate} ·{' '}
            {activeInvitation.venueName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeInvitation.id}
            onChange={(e) => onSelectInvitation(e.target.value)}
            className="px-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
          >
            {invitations.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.title} ({inv.status})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={rsvps.length === 0}
            className="px-3.5 py-2 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-40 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 text-xs font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Guest</span>
          </button>
        </div>
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-zinc-200 py-5">
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
            {rsvps.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Total Responses</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-emerald-700 tabular-nums">
            {attendingHeadcount}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Confirmed Headcount</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
            {declinedCount}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Declined Parties</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
            {checkedInHeadcount}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Checked-In Guests</div>
        </div>
      </div>

      {/* Search & Attendance Segmented Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg self-start">
          {(['all', 'attending', 'declined', 'pending'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setFilter(opt)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer ${
                filter === opt
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search guest, email, table, or dietary note..."
          className="w-full sm:w-72 px-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
        />
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {/* High-Density Guest Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-10 bg-zinc-100 rounded animate-pulse" />
            ))}
          </div>
        ) : filteredRsvps.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <h3 className="text-base font-medium text-zinc-900">
              {rsvps.length === 0 ? 'No RSVPs logged yet' : 'No matching guest records'}
            </h3>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              {rsvps.length === 0
                ? 'Publish your invitation and share the guest link, or log confirmed guests manually.'
                : 'Try clearing your search or switching attendance filters.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-medium text-zinc-500">
                  <th className="py-3 px-4">Guest</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Party</th>
                  <th className="py-3 px-4">Notes & Details</th>
                  <th className="py-3 px-4">Table</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredRsvps.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="py-3 px-4 align-top">
                      <div className="font-medium text-zinc-900">{r.guestName}</div>
                      {r.guestEmail && (
                        <div className="text-xs text-zinc-500">{r.guestEmail}</div>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top">
                      <select
                        value={r.attendance}
                        onChange={(e) =>
                          handleInlineUpdate(r, {
                            attendance: e.target.value as AttendanceStatus,
                          })
                        }
                        className={`text-xs font-medium px-2 py-1 rounded border bg-white ${
                          r.attendance === 'attending'
                            ? 'text-emerald-700 border-emerald-200'
                            : r.attendance === 'declined'
                              ? 'text-red-700 border-red-200'
                              : 'text-amber-700 border-amber-200'
                        }`}
                      >
                        <option value="attending">Attending</option>
                        <option value="declined">Declined</option>
                        <option value="pending">Pending</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 align-top text-right font-mono tabular-nums text-xs text-zinc-700">
                      {r.partySize}
                    </td>

                    <td className="py-3 px-4 align-top max-w-xs space-y-0.5 text-xs text-zinc-600">
                      {r.customResponse && (
                        <div className="text-zinc-800">{r.customResponse}</div>
                      )}
                      {r.dietaryNotes && (
                        <div className="text-zinc-500">Dietary: {r.dietaryNotes}</div>
                      )}
                      {r.message && (
                        <div className="text-zinc-500 italic">“{r.message}”</div>
                      )}
                      {!r.customResponse && !r.dietaryNotes && !r.message && (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top">
                      <input
                        type="text"
                        defaultValue={r.tableAssignment}
                        maxLength={FIELD_LIMITS.tableAssignment}
                        placeholder="Assign..."
                        onBlur={(e) => {
                          if (e.target.value !== r.tableAssignment) {
                            handleInlineUpdate(r, {
                              tableAssignment: e.target.value.trim(),
                            });
                          }
                        }}
                        className="w-24 px-2 py-1 text-xs border border-zinc-200 rounded bg-white focus:outline-none focus:border-zinc-900"
                      />
                    </td>

                    <td className="py-3 px-4 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleInlineUpdate(r, { checkedIn: !r.checkedIn })
                          }
                          title={r.checkedIn ? 'Checked in' : 'Mark checked in'}
                          className={`px-2.5 py-1 text-xs font-medium rounded border inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                            r.checkedIn
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                          }`}
                        >
                          {r.checkedIn ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5" />
                          )}
                          <span>{r.checkedIn ? 'In' : 'Check In'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id)}
                          aria-label={`Remove ${r.guestName}`}
                          className="p-1.5 text-zinc-400 hover:text-red-600 rounded hover:bg-zinc-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Guest Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-zinc-200 rounded-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-900">
                Log Guest Manually
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddGuest} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Guest Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.guestName}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Email Address
                </label>
                <input
                  type="email"
                  maxLength={FIELD_LIMITS.guestEmail}
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Status
                  </label>
                  <select
                    value={attendance}
                    onChange={(e) => setAttendance(e.target.value as AttendanceStatus)}
                    className="w-full px-2.5 py-2 text-sm border border-zinc-200 rounded-lg bg-white"
                  >
                    <option value="attending">Attending</option>
                    <option value="pending">Pending</option>
                    <option value="declined">Declined</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Party Size
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={partySize}
                    onChange={(e) =>
                      setPartySize(Math.min(10, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Table
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.tableAssignment}
                    value={tableAssignment}
                    onChange={(e) => setTableAssignment(e.target.value)}
                    placeholder="Table 4"
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  {activeInvitation.customFieldsLabel || 'Custom Note'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.customResponse}
                  value={customResponse}
                  onChange={(e) => setCustomResponse(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Dietary Notes
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.dietaryNotes}
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingGuest}
                  className="px-4 py-2 text-xs font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                >
                  {savingGuest ? 'Saving...' : 'Save Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
