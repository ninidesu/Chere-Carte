import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useSearchParams } from 'react-router-dom';
import { EventsManager } from './components/EventsManager';
import { InvitationEditor } from './components/InvitationEditor';
import { InvitationWebsiteView } from './components/InvitationWebsiteView';
import { RsvpTracker } from './components/RsvpTracker';
import { TemplateGallery } from './components/TemplateGallery';
import { INVITATION_TEMPLATES } from './data/templates';
import { auth, db, googleProvider } from './firebase';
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

export default function App() {
  const [account, setAccount] = useState<User | null>();
  const [owner, setOwner] = useState<User | null>();
  const [accessError, setAccessError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [params] = useSearchParams();
  const publicInviteId = params.get('invite')?.trim();

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    setAccount(currentUser);
    setOwner(undefined);
    setAccessError('');
  }), []);

  useEffect(() => {
    if (!account || publicInviteId) return;
    // Require a server-confirmed owner record before mounting the private workspace.
    return onSnapshot(
      doc(db, 'config', 'studio'),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
          setAccessError('Connect to the internet to verify Studio access.');
          return;
        }
        setOwner(snapshot.data()?.ownerUid === account.uid ? account : null);
        setAccessError('');
      },
      (error) => {
        setOwner(null);
        setAccessError(error.code === 'permission-denied'
          ? 'This Google account does not have Studio access.'
          : 'Studio access could not be verified. Please try again.');
      },
    );
  }, [account, publicInviteId]);

  async function handleSignIn() {
    setSigningIn(true);
    setAccessError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAccessError('Sign-in was interrupted. Allow the Google sign-in window and try again.');
    } finally {
      setSigningIn(false);
    }
  }

  if (publicInviteId) {
    return <PublicInvitation key={publicInviteId} id={publicInviteId} account={account} />;
  }

  if (owner && owner.uid === account?.uid) {
    return <StudioWorkspace user={owner} />;
  }

  const loading = account === undefined || (account && owner === undefined && !accessError);
  return (
    <main className="min-h-screen grid place-items-center bg-[#f8f5ef] px-6 py-12 text-[#302820]">
      <div className="w-full max-w-sm text-center space-y-6">
        <h1 className="text-4xl leading-tight" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
          Chère Carte Studio
        </h1>
        <p role="status">{accessError || (loading ? 'Checking access…' : 'Sign in with the studio owner’s Google account.')}</p>
        {!loading && (
          <button
            type="button"
            className="w-full bg-[#702d3b] py-3 px-5 text-white font-medium cursor-pointer disabled:opacity-60"
            onClick={account ? () => signOut(auth) : handleSignIn}
            disabled={signingIn}
          >
            {account ? 'Sign out' : signingIn ? 'Signing in…' : 'Sign in with Google'}
          </button>
        )}
        <a className="inline-block underline underline-offset-4" href="/">Browse Chère Carte</a>
      </div>
    </main>
  );
}

function PublicInvitation({ id, account }: { id: string; account: User | null | undefined }) {
  const [invitation, setInvitation] = useState<Invitation | null>();

  useEffect(() => {
    let cancelled = false;
    getPublicInvitation(id)
      .then((result) => {
        if (!cancelled) setInvitation(result?.status === 'published' ? result : null);
      })
      .catch(() => {
        if (!cancelled) setInvitation(null);
      });
    return () => { cancelled = true; };
  }, [id]);

  if (invitation === undefined) {
    return <p className="p-8 text-center" role="status">Loading invitation…</p>;
  }
  if (!invitation) {
    return (
      <main className="min-h-screen grid place-items-center bg-[#f8f5ef] p-6 text-[#302820]">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl">Invitation unavailable</h1>
          <p>Check your link or contact the host for the latest invitation.</p>
          <a className="inline-block underline underline-offset-4" href="/">Browse Chère Carte</a>
        </div>
      </main>
    );
  }
  return (
    <InvitationWebsiteView
      invitation={invitation}
      isOwnerViewingPublic={account?.uid === invitation.ownerId}
      onBackToStudio={() => window.location.assign('/studio')}
    />
  );
}

function StudioWorkspace({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState<StudioTab>('templates');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  const [editorDraft, setEditorDraft] = useState<Invitation>(() =>
    createDraftFromTemplate(INVITATION_TEMPLATES[0], user.uid),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [selectedRsvpEventId, setSelectedRsvpEventId] = useState<string | null>(null);

  useEffect(() => {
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
  }, [user.uid]);

  async function handleSignOut() {
    await signOut(auth);
    setActiveTab('templates');
  }

  function handleSelectTemplate(template: TemplateDefinition) {
    setEditorDraft(createDraftFromTemplate(template, user.uid));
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
    setIsSaving(true);
    setSaveFeedback(null);
    try {
      const nextDraft: Invitation = {
        ...editorDraft,
        ownerId: user.uid,
        status: targetStatus,
      };
      const saved = isSavedInCloud
        ? await updateExistingInvitation(nextDraft, user.uid)
        : await saveNewInvitation(nextDraft, user.uid);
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
    window.open('/?invite=' + encodeURIComponent(inv.id), '_blank', 'noopener,noreferrer');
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
          Chère Carte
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
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Invitation
          </button>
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
            userEmail={user.email}
            onSignOut={handleSignOut}
            onCreateNew={() => setActiveTab('templates')}
            onEdit={handleOpenSavedInEditor}
            onOpenRsvps={(id) => {
              setSelectedRsvpEventId(id);
              setActiveTab('rsvps');
            }}
            onOpenPublic={openGuestPage}
            onArchive={async (inv) => {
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
            onSelectInvitation={setSelectedRsvpEventId}
            onBrowseTemplates={() => setActiveTab('templates')}
          />
        )}
      </main>
    </div>
  );
}
