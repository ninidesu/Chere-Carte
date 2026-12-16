import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { EventsManager } from './components/EventsManager';
import { InvitationEditor } from './components/InvitationEditor';
import { InvitationWebsiteView } from './components/InvitationWebsiteView';
import { RsvpTracker } from './components/RsvpTracker';
import { TemplateGallery } from './components/TemplateGallery';
import { INVITATION_TEMPLATES } from './data/templates';
import { auth, googleProvider } from './firebase';
import {
  createDraftFromTemplate,
  getPublicInvitation,
  removeInvitation,
  saveNewInvitation,
  subscribeUserInvitations,
  updateExistingInvitation,
} from './lib/firestoreService';
import type { Invitation, TemplateDefinition } from './types';

type StudioTab = 'templates' | 'events' | 'editor' | 'rsvps';

function getInviteParamFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  const val = params.get('invite');
  return val ? val.trim() : null;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [activeTab, setActiveTab] = useState<StudioTab>('templates');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  const [editorDraft, setEditorDraft] = useState<Invitation>(() =>
    createDraftFromTemplate(INVITATION_TEMPLATES[0], 'preview_host'),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [selectedRsvpEventId, setSelectedRsvpEventId] = useState<string | null>(null);

  // Public Guest View state (?invite=...)
  const [publicInviteId, setPublicInviteId] = useState<string | null>(() =>
    getInviteParamFromUrl(),
  );
  const [publicInvitation, setPublicInvitation] = useState<Invitation | null>(null);
  const [loadingPublic, setLoadingPublic] = useState<boolean>(() =>
    Boolean(getInviteParamFromUrl()),
  );
  const [publicError, setPublicError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPublicInviteId(getInviteParamFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setInvitations([]);
      setLoadingEvents(false);
      return;
    }
    setLoadingEvents(true);
    const unsub = subscribeUserInvitations(
      user.uid,
      (list) => {
        setInvitations(list);
        setLoadingEvents(false);
        setSelectedRsvpEventId((prev) => prev || list[0]?.id || null);
      },
      () => {
        setLoadingEvents(false);
      },
    );
    return unsub;
  }, [authReady, user?.uid]);

  useEffect(() => {
    if (!publicInviteId) {
      setPublicInvitation(null);
      setLoadingPublic(false);
      setPublicError(null);
      return;
    }
    let cancelled = false;
    setLoadingPublic(true);
    setPublicError(null);
    getPublicInvitation(publicInviteId)
      .then((inv) => {
        if (cancelled) return;
        if (!inv) {
          setPublicError('This invitation link is unavailable or has not been published yet.');
          setPublicInvitation(null);
        } else {
          setPublicInvitation(inv);
        }
        setLoadingPublic(false);
      })
      .catch(() => {
        if (cancelled) return;
        setPublicError('This invitation is private or not yet published.');
        setPublicInvitation(null);
        setLoadingPublic(false);
      });
    return () => {
      cancelled = true;
    };
  }, [publicInviteId]);

  async function handleSignIn(): Promise<User | null> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      console.error('Sign-in cancelled or failed:', err);
      return null;
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setActiveTab('templates');
  }

  function handleSelectTemplate(template: TemplateDefinition) {
    const owner = user?.uid || 'preview_host';
    setEditorDraft(createDraftFromTemplate(template, owner));
    setSaveFeedback(null);
    setActiveTab('editor');
  }

  function handleOpenSavedInEditor(inv: Invitation) {
    setEditorDraft({
      ...inv,
      scheduleItems: inv.scheduleItems.map((s) => ({ ...s })),
    });
    setSaveFeedback(null);
    setActiveTab('editor');
  }

  const isSavedInCloud = invitations.some((i) => i.id === editorDraft.id);

  async function persistEditorDraft(targetStatus: 'draft' | 'published') {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await handleSignIn();
      if (!activeUser) return;
    }
    setIsSaving(true);
    setSaveFeedback(null);
    try {
      const nextDraft: Invitation = {
        ...editorDraft,
        ownerId: activeUser.uid,
        status: targetStatus,
      };
      const saved = isSavedInCloud
        ? await updateExistingInvitation(nextDraft, activeUser.uid)
        : await saveNewInvitation(nextDraft, activeUser.uid);
      setEditorDraft(saved);
      setSelectedRsvpEventId(saved.id);
      setSaveFeedback(
        targetStatus === 'published' ? 'Published live' : 'Draft saved',
      );
      window.setTimeout(() => setSaveFeedback(null), 3000);
    } finally {
      setIsSaving(false);
    }
  }

  function openGuestPage(inv: Invitation) {
    const nextUrl = `${window.location.pathname}?invite=${encodeURIComponent(inv.id)}`;
    window.history.pushState({}, '', nextUrl);
    setPublicInviteId(inv.id);
    setPublicInvitation(inv);
  }

  function exitGuestPage() {
    window.history.pushState({}, '', window.location.pathname);
    setPublicInviteId(null);
  }

  // Public Guest Invitation Mode
  if (publicInviteId) {
    if (loadingPublic) {
      return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
          <p className="text-sm text-zinc-500">Loading invitation...</p>
        </div>
      );
    }
    if (publicError || !publicInvitation) {
      return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-zinc-200 rounded-xl p-8 text-center space-y-4">
            <h1 className="text-xl font-semibold text-zinc-900">
              Invitation Unavailable
            </h1>
            <p className="text-sm text-zinc-600">
              {publicError || 'We could not find this invitation.'}
            </p>
            <button
              type="button"
              onClick={exitGuestPage}
              className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              Open Atelier Carta Studio
            </button>
          </div>
        </div>
      );
    }

    return (
      <InvitationWebsiteView
        invitation={publicInvitation}
        isPreview={false}
        isOwnerViewingPublic={Boolean(user && user.uid === publicInvitation.ownerId)}
        onBackToStudio={exitGuestPage}
      />
    );
  }

  // Studio Workspace Mode (Strict 3-Zone Top Bar Contract)
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-zinc-200 px-6 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className="text-lg font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 font-studio-display cursor-pointer"
        >
          Atelier Carta
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {(
            [
              { id: 'templates', label: 'Templates' },
              { id: 'events', label: 'My Events' },
              { id: 'editor', label: 'Editor' },
              { id: 'rsvps', label: 'RSVP Tracker' },
            ] as const
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-zinc-900 text-zinc-900'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Invitation
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </header>

      {/* Mobile Nav Bar (visible < md) */}
      <div className="md:hidden bg-white border-b border-zinc-200 px-4 py-2 flex items-center gap-4 overflow-x-auto">
        {(
          [
            { id: 'templates', label: 'Templates' },
            { id: 'events', label: 'My Events' },
            { id: 'editor', label: 'Editor' },
            { id: 'rsvps', label: 'RSVP Tracker' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === item.id
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent text-zinc-500'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <main className="flex-1">
        {activeTab === 'templates' && (
          <TemplateGallery
            onSelectTemplate={handleSelectTemplate}
            onOpenEvents={() => setActiveTab('events')}
            savedCount={invitations.length}
          />
        )}

        {activeTab === 'events' && (
          <EventsManager
            invitations={invitations}
            loading={loadingEvents}
            isSignedIn={Boolean(user)}
            userEmail={user?.email}
            onSignIn={async () => {
              await handleSignIn();
            }}
            onSignOut={handleSignOut}
            onCreateNew={() => setActiveTab('templates')}
            onEdit={handleOpenSavedInEditor}
            onOpenRsvps={(id) => {
              setSelectedRsvpEventId(id);
              setActiveTab('rsvps');
            }}
            onOpenPublic={openGuestPage}
            onArchive={async (inv) => {
              if (!user) return;
              await updateExistingInvitation({ ...inv, status: 'archived' }, user.uid);
            }}
            onDelete={async (id) => {
              await removeInvitation(id);
            }}
          />
        )}

        {activeTab === 'editor' && (
          <InvitationEditor
            draft={editorDraft}
            isSavedInCloud={isSavedInCloud}
            isSignedIn={Boolean(user)}
            isSaving={isSaving}
            saveFeedback={saveFeedback}
            onChange={setEditorDraft}
            onSaveDraft={() => persistEditorDraft('draft')}
            onPublish={() => persistEditorDraft('published')}
            onOpenGuestView={openGuestPage}
            onOpenRsvps={(id) => {
              setSelectedRsvpEventId(id);
              setActiveTab('rsvps');
            }}
          />
        )}

        {activeTab === 'rsvps' && (
          <RsvpTracker
            invitations={invitations}
            selectedInvitationId={selectedRsvpEventId}
            isSignedIn={Boolean(user)}
            onSelectInvitation={setSelectedRsvpEventId}
            onSignIn={async () => {
              await handleSignIn();
            }}
            onBrowseTemplates={() => setActiveTab('templates')}
          />
        )}
      </main>
    </div>
  );
}
