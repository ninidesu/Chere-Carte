# Chère Carte setup

## Public showroom

Run `bun install --frozen-lockfile` and `bun run dev`. Use `bun run lint` and `bun run build` before release. Serve `dist` with a fallback to `index.html` for client-side routes such as `/studio` and `/demo/petit-ange`.

The gallery and fictional demos work without Firebase. Set `VITE_MESSENGER_URL=https://m.me/yourpage` in `.env.local` or the build environment to open the studio's Messenger conversation. The fallback destination is the Messenger homepage. Rebuild after changing settings.

## Owner access and existing invitations

1. Keep the ignored `firebase-applet-config.json` in the project root. For a new environment, copy `firebase-applet-config.example.json` and fill in the Firebase web app settings. Set `firestoreDatabaseId` to the existing database ID or leave it empty for the default database. These values ship to browsers. Keep server credentials out of this file.
2. Enable the Google provider in Firebase Authentication and authorize the site's domain. Publish `firestore.rules` to the same database before connecting the Studio. Configure a collection index on `invitations` with `ownerId` ascending and `updatedAt` descending for the event list.
3. Sign in at `/studio` using the owner's Google account. The first attempt creates an Authentication user. Access stays locked until the owner is designated. In Firebase Authentication, verify that account and copy its UID. Use the original account for existing events.
4. In the Firestore console, create the document `config/studio` with one string field, `ownerUid`, containing that UID. Refresh the Studio. Only the designated verified Google account can enter. No client can change the designation.
5. Check that the owner sees their events and a second account is denied. In a signed-out window verify that an existing published `/?invite=…` link opens, a draft stays private and the guest list is inaccessible. Deploy the updated rules before testing new RSVP writes.
