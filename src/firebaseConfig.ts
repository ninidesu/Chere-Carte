import type { FirebaseOptions } from 'firebase/app';

type WebConfig = FirebaseOptions & { firestoreDatabaseId?: string };

// A fresh clone can serve the entire showroom without a connected Firebase app.
const configs = import.meta.glob<WebConfig>('../firebase-applet-config.json', {
  eager: true,
  import: 'default',
});
export const firebaseConfig = configs['../firebase-applet-config.json'];
