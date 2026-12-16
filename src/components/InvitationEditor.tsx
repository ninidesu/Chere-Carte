import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  COVER_ARTWORKS,
  INVITATION_TEMPLATES,
  THEME_PALETTES,
  TYPOGRAPHY_PAIRS,
} from '../data/templates';
import { FIELD_LIMITS } from '../lib/validation';
import type {
  EventCategory,
  Invitation,
  ScheduleItem,
  ThemePaletteId,
  TypographyPairId,
} from '../types';
import { InvitationWebsiteView } from './InvitationWebsiteView';

interface InvitationEditorProps {
  draft: Invitation;
  isSavedInCloud: boolean;
  isSignedIn: boolean;
  isSaving: boolean;
  saveFeedback: string | null;
  onChange: (updated: Invitation) => void;
  onSaveDraft: () => Promise<void>;
  onPublish: () => Promise<void>;
  onOpenGuestView: (invitation: Invitation) => void;
  onOpenRsvps: (invitationId: string) => void;
}

type InspectorTab = 'content' | 'design' | 'schedule' | 'sections';

const ACCENT_SWATCHES = [
  '#485942',
  '#18181B',
  '#C9A86A',
  '#1D4ED8',
  '#7C4D3A',
  '#9F1239',
];

export function InvitationEditor({
  draft,
  isSavedInCloud,
  isSignedIn,
  isSaving,
  saveFeedback,
  onChange,
  onSaveDraft,
  onPublish,
  onOpenGuestView,
  onOpenRsvps,
}: InvitationEditorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('content');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedLink, setCopiedLink] = useState(false);

  const isArchived = draft.status === 'archived';
  const shareUrl = `${window.location.origin}/?invite=${encodeURIComponent(draft.id)}`;

  function updateField<K extends keyof Invitation>(field: K, value: Invitation[K]) {
    if (isArchived) return;
    onChange({ ...draft, [field]: value });
  }

  function applyTemplatePreset(templateId: string) {
    if (isArchived) return;
    const found = INVITATION_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    onChange({
      ...draft,
      templateId: found.id,
      category: found.category,
      coverImage: found.coverImage,
      themePalette: found.themePalette,
      typographyPair: found.typographyPair,
      accentColor: found.accentColor,
    });
  }

  function addScheduleItem() {
    if (isArchived || draft.scheduleItems.length >= FIELD_LIMITS.scheduleMaxItems) return;
    const next: ScheduleItem = {
      time: '20:00',
      title: 'Evening Program',
      location: 'Main Hall',
    };
    updateField('scheduleItems', [...draft.scheduleItems, next]);
  }

  function updateScheduleItem(index: number, patch: Partial<ScheduleItem>) {
    if (isArchived) return;
    const next = draft.scheduleItems.map((item, i) =>
      i === index ? { ...item, ...patch } : item,
    );
    updateField('scheduleItems', next);
  }

  function removeScheduleItem(index: number) {
    if (isArchived) return;
    updateField(
      'scheduleItems',
      draft.scheduleItems.filter((_, i) => i !== index),
    );
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  }

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-65px)] overflow-hidden bg-zinc-50">
      {/* Left Inspector Panel */}
      <aside className="w-full lg:w-[410px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 flex flex-col overflow-hidden">
        {/* Inspector Header & Tabs */}
        <div className="px-5 pt-4 pb-3 border-b border-zinc-200 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-zinc-500">
                {CATEGORY_LABELS[draft.category]} ·{' '}
                {draft.status === 'published'
                  ? 'Published'
                  : draft.status === 'archived'
                    ? 'Archived'
                    : 'Draft'}
              </div>
              <h2 className="text-base font-semibold text-zinc-900 truncate">
                {draft.title || 'Untitled Invitation'}
              </h2>
            </div>
            {isSavedInCloud && (
              <button
                type="button"
                onClick={() => onOpenRsvps(draft.id)}
                className="px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-md hover:bg-zinc-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                View RSVPs
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 rounded-lg">
            {(['content', 'design', 'schedule', 'sections'] as InspectorTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Inspector Controls */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {isArchived && (
            <div className="p-3.5 rounded-lg bg-zinc-100 border border-zinc-200 flex items-start gap-2.5 text-xs text-zinc-700">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-zinc-500" />
              <span>
                This invitation is archived and locked against edits. Duplicate a template in the gallery to start a new event.
              </span>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Event Category
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['wedding', 'birthday', 'debut', 'corporate'] as EventCategory[]).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        disabled={isArchived}
                        onClick={() => updateField('category', cat)}
                        className={`py-1.5 px-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          draft.category === cat
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Invitation Headline *
                </label>
                <input
                  type="text"
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.title}
                  value={draft.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Subtitle / Lead Line
                </label>
                <input
                  type="text"
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.subtitle}
                  value={draft.subtitle}
                  onChange={(e) => updateField('subtitle', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Host Display Name *
                </label>
                <input
                  type="text"
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.hostDisplayName}
                  value={draft.hostDisplayName}
                  onChange={(e) => updateField('hostDisplayName', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    disabled={isArchived}
                    value={draft.eventDate}
                    onChange={(e) => updateField('eventDate', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Start Time
                  </label>
                  <input
                    type="time"
                    disabled={isArchived}
                    value={draft.eventTime}
                    onChange={(e) => updateField('eventTime', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    RSVP Deadline
                  </label>
                  <input
                    type="date"
                    disabled={isArchived}
                    value={draft.rsvpDeadline}
                    onChange={(e) => updateField('rsvpDeadline', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Dress Code
                  </label>
                  <input
                    type="text"
                    disabled={isArchived}
                    maxLength={FIELD_LIMITS.dressCode}
                    value={draft.dressCode}
                    onChange={(e) => updateField('dressCode', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Venue Name *
                </label>
                <input
                  type="text"
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.venueName}
                  value={draft.venueName}
                  onChange={(e) => updateField('venueName', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Venue Address
                </label>
                <input
                  type="text"
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.venueAddress}
                  value={draft.venueAddress}
                  onChange={(e) => updateField('venueAddress', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Welcome Message
                </label>
                <textarea
                  rows={4}
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.welcomeMessage}
                  value={draft.welcomeMessage}
                  onChange={(e) => updateField('welcomeMessage', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Custom RSVP Prompt Label
                </label>
                <input
                  type="text"
                  disabled={isArchived}
                  maxLength={FIELD_LIMITS.customFieldsLabel}
                  value={draft.customFieldsLabel}
                  onChange={(e) => updateField('customFieldsLabel', e.target.value)}
                  placeholder="e.g., Meal Preference, Song Request, or Company Role"
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>
          )}

          {activeTab === 'design' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-700">
                  Quick Visual Preset
                </label>
                <select
                  disabled={isArchived}
                  value={draft.templateId}
                  onChange={(e) => applyTemplatePreset(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                >
                  {INVITATION_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({CATEGORY_LABELS[t.category]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-700">
                  Cover Artwork
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {COVER_ARTWORKS.map((art) => {
                    const selected = draft.coverImage === art.path;
                    return (
                      <button
                        key={art.id}
                        type="button"
                        disabled={isArchived}
                        onClick={() => updateField('coverImage', art.path)}
                        className={`text-left border rounded-lg overflow-hidden transition-colors cursor-pointer ${
                          selected ? 'border-zinc-900 ring-1 ring-zinc-900' : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="h-16 bg-zinc-100">
                          {art.path ? (
                            <img
                              src={art.path}
                              alt={art.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[11px] text-zinc-500 bg-zinc-50">
                              Typography Only
                            </div>
                          )}
                        </div>
                        <div className="px-2.5 py-1.5 text-[11px] font-medium text-zinc-800 truncate">
                          {art.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-700">
                  Color Palette
                </label>
                <div className="space-y-2">
                  {(Object.keys(THEME_PALETTES) as ThemePaletteId[]).map((paletteId) => {
                    const pal = THEME_PALETTES[paletteId];
                    const active = draft.themePalette === paletteId;
                    return (
                      <button
                        key={paletteId}
                        type="button"
                        disabled={isArchived}
                        onClick={() =>
                          onChange({
                            ...draft,
                            themePalette: paletteId,
                            accentColor: pal.defaultAccent,
                          })
                        }
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        <span className="text-xs font-medium text-zinc-900">
                          {pal.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: pal.bg }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: pal.defaultAccent }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-700">
                  Typography Pairing
                </label>
                <div className="space-y-2">
                  {(Object.keys(TYPOGRAPHY_PAIRS) as TypographyPairId[]).map((pairId) => {
                    const pair = TYPOGRAPHY_PAIRS[pairId];
                    const active = draft.typographyPair === pairId;
                    return (
                      <button
                        key={pairId}
                        type="button"
                        disabled={isArchived}
                        onClick={() => updateField('typographyPair', pairId)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left cursor-pointer ${
                          active ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        <span
                          className="text-sm font-medium text-zinc-900"
                          style={{ fontFamily: pair.displayFont }}
                        >
                          {pair.name}
                        </span>
                        <span className="text-[11px] text-zinc-500">Aa</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-700">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      disabled={isArchived}
                      onClick={() => updateField('accentColor', hex)}
                      aria-label={`Select accent color ${hex}`}
                      className={`w-7 h-7 rounded-full border cursor-pointer transition-transform ${
                        draft.accentColor === hex
                          ? 'ring-2 ring-offset-2 ring-zinc-900 scale-105'
                          : 'border-black/15'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    disabled={isArchived}
                    value={draft.accentColor}
                    onChange={(e) => updateField('accentColor', e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border border-zinc-200 p-0.5 bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-zinc-900">
                    Event Itinerary
                  </h3>
                  <p className="text-xs text-zinc-500 tabular-nums">
                    {draft.scheduleItems.length} / {FIELD_LIMITS.scheduleMaxItems} items
                  </p>
                </div>
                <button
                  type="button"
                  disabled={
                    isArchived ||
                    draft.scheduleItems.length >= FIELD_LIMITS.scheduleMaxItems
                  }
                  onClick={addScheduleItem}
                  className="px-3 py-1.5 text-xs font-medium bg-zinc-900 text-white rounded-md hover:bg-zinc-800 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>

              {draft.scheduleItems.length === 0 ? (
                <div className="border border-dashed border-zinc-200 rounded-lg p-6 text-center text-xs text-zinc-500">
                  No schedule items added yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.scheduleItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 border border-zinc-200 rounded-lg space-y-2.5 bg-zinc-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          disabled={isArchived}
                          maxLength={FIELD_LIMITS.scheduleTime}
                          value={item.time}
                          onChange={(e) =>
                            updateScheduleItem(idx, { time: e.target.value })
                          }
                          placeholder="18:00"
                          className="w-24 px-2.5 py-1.5 text-xs font-mono border border-zinc-200 rounded-md bg-white tabular-nums"
                        />
                        <button
                          type="button"
                          disabled={isArchived}
                          onClick={() => removeScheduleItem(idx)}
                          aria-label="Remove schedule item"
                          className="p-1.5 text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        disabled={isArchived}
                        maxLength={FIELD_LIMITS.scheduleTitle}
                        value={item.title}
                        onChange={(e) =>
                          updateScheduleItem(idx, { title: e.target.value })
                        }
                        placeholder="Session or Moment Title"
                        className="w-full px-2.5 py-1.5 text-xs border border-zinc-200 rounded-md bg-white"
                      />
                      <input
                        type="text"
                        disabled={isArchived}
                        maxLength={FIELD_LIMITS.scheduleLocation}
                        value={item.location}
                        onChange={(e) =>
                          updateScheduleItem(idx, { location: e.target.value })
                        }
                        placeholder="Room or Terrace"
                        className="w-full px-2.5 py-1.5 text-xs border border-zinc-200 rounded-md bg-white"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sections' && (
            <div className="space-y-4">
              {(
                [
                  {
                    key: 'showCountdown',
                    label: 'Live Event Countdown',
                    desc: 'Displays days, hours, and minutes remaining until start time.',
                  },
                  {
                    key: 'showDressCode',
                    label: 'Attire & RSVP Deadline',
                    desc: 'Shows dress code guidance alongside the reply-by date.',
                  },
                  {
                    key: 'showSchedule',
                    label: 'Order of Events',
                    desc: 'Displays the chronological itinerary on the website.',
                  },
                  {
                    key: 'showRegistryOrNotes',
                    label: 'Guest Notes & Registry',
                    desc: 'Shows accommodations, travel logistics, or gift notes.',
                  },
                ] as const
              ).map((toggle) => {
                const checked = Boolean(draft[toggle.key]);
                return (
                  <label
                    key={toggle.key}
                    className="flex items-start justify-between gap-4 p-3.5 border border-zinc-200 rounded-lg cursor-pointer hover:bg-zinc-50/70"
                  >
                    <div>
                      <div className="text-xs font-medium text-zinc-900">
                        {toggle.label}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {toggle.desc}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      disabled={isArchived}
                      checked={checked}
                      onChange={(e) => updateField(toggle.key, e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-zinc-900 cursor-pointer"
                    />
                  </label>
                );
              })}

              {draft.showRegistryOrNotes && (
                <div className="pt-2 space-y-3 border-t border-zinc-200">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-700">
                      Notes Section Title
                    </label>
                    <input
                      type="text"
                      disabled={isArchived}
                      maxLength={FIELD_LIMITS.registryTitle}
                      value={draft.registryTitle}
                      onChange={(e) => updateField('registryTitle', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-700">
                      Notes & Details
                    </label>
                    <textarea
                      rows={3}
                      disabled={isArchived}
                      maxLength={FIELD_LIMITS.registryNote}
                      value={draft.registryNote}
                      onChange={(e) => updateField('registryNote', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Right Live Canvas */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Studio Canvas Toolbar */}
        <div className="bg-white border-b border-zinc-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  previewDevice === 'desktop'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  previewDevice === 'mobile'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>

            {saveFeedback && (
              <span className="text-xs text-zinc-600 ml-2">{saveFeedback}</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draft.status === 'published' && isSavedInCloud && (
              <>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Guest Link</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGuestView(draft)}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Guest Page</span>
                </button>
              </>
            )}

            {!isArchived && (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onSaveDraft}
                  className="px-3.5 py-1.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSignedIn ? 'Save Draft' : 'Sign in & Save'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onPublish}
                  className="px-4 py-1.5 text-xs font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>
                    {draft.status === 'published' && isSavedInCloud
                      ? 'Update Published Site'
                      : 'Publish & Share'}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Preview Scroll Viewport */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center bg-zinc-100/80">
          <div
            className={`transition-all duration-200 border border-zinc-200 rounded-xl overflow-hidden bg-white shadow-sm h-fit ${
              previewDevice === 'mobile' ? 'w-[390px] max-w-full' : 'w-full max-w-4xl'
            }`}
          >
            <InvitationWebsiteView
              invitation={draft}
              isPreview={true}
              previewDevice={previewDevice}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
