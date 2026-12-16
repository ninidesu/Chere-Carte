import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Check, Clock, MapPin, Shirt, Sparkles } from 'lucide-react';
import {
  CATEGORY_LABELS,
  THEME_PALETTES,
  TYPOGRAPHY_PAIRS,
} from '../data/templates';
import { submitRsvpEntry } from '../lib/firestoreService';
import { FIELD_LIMITS } from '../lib/validation';
import type { AttendanceStatus, Invitation } from '../types';

interface InvitationWebsiteViewProps {
  invitation: Invitation;
  isPreview?: boolean;
  previewDevice?: 'desktop' | 'mobile';
  onBackToStudio?: () => void;
  isOwnerViewingPublic?: boolean;
}

function formatEventDate(dateStr: string): string {
  if (!dateStr) return 'Date To Be Announced';
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function computeCountdown(dateStr: string, timeStr: string) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T${timeStr || '17:00'}:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, passed: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes, passed: false };
}

export function InvitationWebsiteView({
  invitation,
  isPreview = false,
  previewDevice = 'desktop',
  onBackToStudio,
  isOwnerViewingPublic = false,
}: InvitationWebsiteViewProps) {
  const palette = THEME_PALETTES[invitation.themePalette] || THEME_PALETTES['alabaster-olive'];
  const typo = TYPOGRAPHY_PAIRS[invitation.typographyPair] || TYPOGRAPHY_PAIRS['cormorant-editorial'];
  const accent = invitation.accentColor || palette.defaultAccent;

  const [imgFailed, setImgFailed] = useState(false);
  const [countdown, setCountdown] = useState(() =>
    computeCountdown(invitation.eventDate, invitation.eventTime),
  );

  // Guest RSVP Form state
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [partySize, setPartySize] = useState(1);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [customResponse, setCustomResponse] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedGuest, setSubmittedGuest] = useState<{
    name: string;
    attendance: AttendanceStatus;
    partySize: number;
  } | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [invitation.coverImage]);

  useEffect(() => {
    setCountdown(computeCountdown(invitation.eventDate, invitation.eventTime));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(invitation.eventDate, invitation.eventTime));
    }, 60000);
    return () => window.clearInterval(timer);
  }, [invitation.eventDate, invitation.eventTime]);

  const hasHeroPhoto = Boolean(invitation.coverImage) && !imgFailed;
  const isCompact = previewDevice === 'mobile';

  async function handleRsvpSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!guestName.trim()) {
      setSubmitError('Please enter your full name.');
      return;
    }

    if (isPreview) {
      setSubmittedGuest({
        name: guestName.trim(),
        attendance,
        partySize,
      });
      return;
    }

    if (invitation.status !== 'published') {
      setSubmitError('This invitation is still a draft and is not accepting live RSVPs yet.');
      return;
    }

    setSubmitting(true);
    try {
      await submitRsvpEntry({
        invitationId: invitation.id,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        attendance,
        partySize: attendance === 'declined' ? 1 : partySize,
        dietaryNotes: dietaryNotes.trim(),
        customResponse: customResponse.trim(),
        message: message.trim(),
        tableAssignment: '',
        checkedIn: false,
        source: 'guest_form',
      });
      setSubmittedGuest({
        name: guestName.trim(),
        attendance,
        partySize: attendance === 'declined' ? 1 : partySize,
      });
    } catch (err) {
      console.error(err);
      setSubmitError('Could not record your RSVP right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="w-full min-h-full transition-colors duration-200"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        fontFamily: typo.bodyFont,
      }}
    >
      {!isPreview && isOwnerViewingPublic && onBackToStudio && (
        <div
          className="sticky top-0 z-30 border-b px-6 py-3 flex items-center justify-between gap-4"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <span className="text-xs font-medium" style={{ color: palette.muted }}>
            Public Guest View · {CATEGORY_LABELS[invitation.category]}
          </span>
          <button
            type="button"
            onClick={onBackToStudio}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md text-white whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            Back to Studio
          </button>
        </div>
      )}

      {/* Hero Section */}
      {hasHeroPhoto ? (
        <section className="relative w-full overflow-hidden">
          <div className={isCompact ? 'h-[420px]' : 'h-[520px]'}>
            <img
              src={invitation.coverImage}
              alt={invitation.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
          </div>
          <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-14 max-w-4xl mx-auto text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs tracking-wide text-white/85 mb-3">
              <span>{CATEGORY_LABELS[invitation.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{formatEventDate(invitation.eventDate)}</span>
              {invitation.venueName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{invitation.venueName}</span>
                </>
              )}
            </div>
            <h1
              className={`font-semibold tracking-tight leading-[1.08] [text-wrap:balance] ${
                isCompact ? 'text-4xl' : 'text-4xl md:text-6xl'
              }`}
              style={{ fontFamily: typo.displayFont }}
            >
              {invitation.title}
            </h1>
            {invitation.subtitle && (
              <p className="mt-3 text-base md:text-lg text-white/90 max-w-2xl leading-relaxed">
                {invitation.subtitle}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href="#rsvp-section"
                className="px-6 py-2.5 text-sm font-medium rounded-lg text-white transition-transform active:scale-[0.99] whitespace-nowrap shrink-0"
                style={{ backgroundColor: accent }}
              >
                Respond to Invitation
              </a>
              <span className="text-xs text-white/80">
                Hosted by {invitation.hostDisplayName}
              </span>
            </div>
          </div>
        </section>
      ) : (
        <section
          className="w-full border-b py-16 md:py-24 px-8 md:px-14"
          style={{ borderColor: palette.border, backgroundColor: palette.surface }}
        >
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <div
              className="flex flex-wrap items-center justify-center gap-2 text-xs tracking-wide"
              style={{ color: palette.muted }}
            >
              <span>{CATEGORY_LABELS[invitation.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{formatEventDate(invitation.eventDate)}</span>
              {invitation.venueName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{invitation.venueName}</span>
                </>
              )}
            </div>
            <h1
              className={`font-semibold tracking-tight leading-[1.08] [text-wrap:balance] ${
                isCompact ? 'text-4xl' : 'text-5xl md:text-6xl'
              }`}
              style={{ fontFamily: typo.displayFont }}
            >
              {invitation.title}
            </h1>
            {invitation.subtitle && (
              <p
                className="text-base md:text-lg max-w-xl mx-auto leading-relaxed"
                style={{ color: palette.muted }}
              >
                {invitation.subtitle}
              </p>
            )}
            <div className="pt-3 flex items-center justify-center gap-4">
              <a
                href="#rsvp-section"
                className="px-6 py-2.5 text-sm font-medium rounded-lg text-white whitespace-nowrap shrink-0"
                style={{ backgroundColor: accent }}
              >
                Respond to Invitation
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Main Content Container */}
      <div className={`max-w-3xl mx-auto px-6 ${isCompact ? 'py-10 space-y-10' : 'py-14 space-y-14'}`}>
        {/* Countdown Strip */}
        {invitation.showCountdown && countdown && (
          <div
            className="border rounded-xl p-6 grid grid-cols-3 gap-4 text-center"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div>
              <div
                className="text-2xl md:text-3xl font-semibold tabular-nums"
                style={{ fontFamily: typo.displayFont }}
              >
                {countdown.days}
              </div>
              <div className="text-xs mt-1" style={{ color: palette.muted }}>
                Days
              </div>
            </div>
            <div className="border-x" style={{ borderColor: palette.border }}>
              <div
                className="text-2xl md:text-3xl font-semibold tabular-nums"
                style={{ fontFamily: typo.displayFont }}
              >
                {countdown.hours}
              </div>
              <div className="text-xs mt-1" style={{ color: palette.muted }}>
                Hours
              </div>
            </div>
            <div>
              <div
                className="text-2xl md:text-3xl font-semibold tabular-nums"
                style={{ fontFamily: typo.displayFont }}
              >
                {countdown.minutes}
              </div>
              <div className="text-xs mt-1" style={{ color: palette.muted }}>
                Minutes
              </div>
            </div>
          </div>
        )}

        {/* Welcome Message */}
        {invitation.welcomeMessage && (
          <section className="space-y-4">
            <h2
              className="text-2xl md:text-3xl font-medium [text-wrap:balance]"
              style={{ fontFamily: typo.displayFont }}
            >
              A Note from {invitation.hostDisplayName}
            </h2>
            <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: palette.muted }}>
              {invitation.welcomeMessage}
            </p>
          </section>
        )}

        {/* Essential Details Grid */}
        <section
          className={`grid gap-6 border-y py-8 ${
            isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
          }`}
          style={{ borderColor: palette.border }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium" style={{ color: accent }}>
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Date & Time</span>
            </div>
            <p className="text-sm font-medium">{formatEventDate(invitation.eventDate)}</p>
            {invitation.eventTime && (
              <p className="text-xs tabular-nums" style={{ color: palette.muted }}>
                Begins at {invitation.eventTime}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium" style={{ color: accent }}>
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Location</span>
            </div>
            <p className="text-sm font-medium">{invitation.venueName}</p>
            {invitation.venueAddress && (
              <p className="text-xs leading-relaxed" style={{ color: palette.muted }}>
                {invitation.venueAddress}
              </p>
            )}
          </div>

          {invitation.showDressCode && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium" style={{ color: accent }}>
                <Shirt className="w-3.5 h-3.5 shrink-0" />
                <span>Attire</span>
              </div>
              <p className="text-sm font-medium">{invitation.dressCode || 'Cocktail Attire'}</p>
              {invitation.rsvpDeadline && (
                <p className="text-xs tabular-nums" style={{ color: palette.muted }}>
                  RSVP by {formatEventDate(invitation.rsvpDeadline)}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Chronological Schedule */}
        {invitation.showSchedule && invitation.scheduleItems.length > 0 && (
          <section className="space-y-5">
            <h2
              className="text-2xl md:text-3xl font-medium"
              style={{ fontFamily: typo.displayFont }}
            >
              Order of Events
            </h2>
            <div
              className="divide-y border rounded-xl overflow-hidden"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              {invitation.scheduleItems.map((item, idx) => (
                <div
                  key={`${item.time}-${idx}`}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  style={{ borderColor: palette.border }}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className="text-xs font-mono tabular-nums w-16 shrink-0 flex items-center gap-1.5"
                      style={{ color: accent }}
                    >
                      <Clock className="w-3 h-3 shrink-0" />
                      {item.time}
                    </span>
                    <span className="text-sm font-medium">{item.title}</span>
                  </div>
                  <span className="text-xs" style={{ color: palette.muted }}>
                    {item.location}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Registry or Event Notes */}
        {invitation.showRegistryOrNotes && (invitation.registryTitle || invitation.registryNote) && (
          <section
            className="border rounded-xl p-6 space-y-2"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="flex items-center gap-2 text-xs font-medium" style={{ color: accent }}>
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Guest Information</span>
            </div>
            <h3
              className="text-xl font-medium"
              style={{ fontFamily: typo.displayFont }}
            >
              {invitation.registryTitle || 'Notes & Accommodations'}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
              {invitation.registryNote}
            </p>
          </section>
        )}

        {/* RSVP Form Section */}
        <section
          id="rsvp-section"
          className="border rounded-xl p-6 md:p-8 space-y-6"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          <div className="space-y-1.5">
            <h2
              className="text-2xl md:text-3xl font-medium"
              style={{ fontFamily: typo.displayFont }}
            >
              Kindly Reply
            </h2>
            <p className="text-sm" style={{ color: palette.muted }}>
              {invitation.rsvpDeadline
                ? `Please confirm your attendance by ${formatEventDate(invitation.rsvpDeadline)}.`
                : 'Please let us know if you will be able to join us.'}
            </p>
          </div>

          {submittedGuest ? (
            <div
              className="border rounded-lg p-6 space-y-3"
              style={{ borderColor: palette.border, backgroundColor: palette.bg }}
            >
              <div className="flex items-center gap-2 text-sm font-medium" style={{ color: accent }}>
                <Check className="w-4 h-4" />
                <span>
                  {isPreview ? 'Preview Submission Validated' : 'RSVP Recorded'}
                </span>
              </div>
              <p className="text-sm leading-relaxed">
                Thank you, <strong>{submittedGuest.name}</strong>. Your response (
                {submittedGuest.attendance === 'attending'
                  ? `Attending · Party of ${submittedGuest.partySize}`
                  : submittedGuest.attendance === 'declined'
                    ? 'Unable to attend'
                    : 'Tentative'}
                ) has been logged for {invitation.title}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedGuest(null);
                  setGuestName('');
                  setGuestEmail('');
                  setDietaryNotes('');
                  setCustomResponse('');
                  setMessage('');
                }}
                className="text-xs font-medium underline underline-offset-4 cursor-pointer"
                style={{ color: accent }}
              >
                Submit another response
              </button>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="space-y-4">
              <div className={`grid gap-4 ${isCompact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.guestName}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Jordan Alvarez"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none focus:ring-2"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    maxLength={FIELD_LIMITS.guestEmail}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none focus:ring-2"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                    }}
                  />
                </div>
              </div>

              <div className={`grid gap-4 ${isCompact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                    Attendance *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['attending', 'declined', 'pending'] as AttendanceStatus[]).map((option) => {
                      const active = attendance === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setAttendance(option)}
                          className="py-2 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap"
                          style={{
                            borderColor: active ? accent : palette.border,
                            backgroundColor: active ? accent : palette.bg,
                            color: active ? '#FFFFFF' : palette.text,
                          }}
                        >
                          {option === 'attending'
                            ? 'Attending'
                            : option === 'declined'
                              ? 'Decline'
                              : 'Maybe'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {attendance !== 'declined' && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                      Party Size (1–10)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={partySize}
                      onChange={(e) =>
                        setPartySize(Math.min(10, Math.max(1, Number(e.target.value) || 1)))
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none tabular-nums"
                      style={{
                        backgroundColor: palette.bg,
                        borderColor: palette.border,
                        color: palette.text,
                      }}
                    />
                  </div>
                )}
              </div>

              {invitation.customFieldsLabel && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                    {invitation.customFieldsLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.customResponse}
                    value={customResponse}
                    onChange={(e) => setCustomResponse(e.target.value)}
                    placeholder="Enter your response"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                    }}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                  Dietary Notes or Allergies
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.dietaryNotes}
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="Vegetarian, gluten-free, nut allergy, etc."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                  Note for the Host
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.message}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Warm wishes or arrival details..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none resize-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                />
              </div>

              {submitError && (
                <p className="text-xs font-medium text-red-600">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium rounded-lg text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                {submitting
                  ? 'Sending RSVP...'
                  : isPreview
                    ? 'Test RSVP Submission'
                    : 'Confirm RSVP'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
