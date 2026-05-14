import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';
import { driveServiceAccount, driveRootFolderId, getDriveClient, findOrCreateFolder } from '../lib/drive';
import { requireScouter } from '../lib/auth';

/**
 * Crea la estructura de carpetas en Drive para una actividad:
 *   ACTIVIDADES/{YYYY}/{slug-titulo}/
 *     ├── Fotos/
 *     ├── Finanzas/
 *     └── Documentos/
 */
export const createActivityFolder = onCall(
  { region: 'europe-west1', secrets: [driveServiceAccount, driveRootFolderId] },
  async (req) => {
    await requireScouter(req.auth?.uid);

    const { actividadId, titulo, fecha } = req.data as {
      actividadId: string;
      titulo: string;
      fecha: string;
    };
    if (!actividadId || !titulo || !fecha) {
      throw new HttpsError('invalid-argument', 'actividadId, titulo y fecha son obligatorios.');
    }

    const drive = getDriveClient(driveServiceAccount.value());
    const root = driveRootFolderId.value();
    const year = new Date(fecha).getFullYear().toString();
    const slug = slugify(titulo);

    const actividadesFolder = await findOrCreateFolder(drive, 'ACTIVIDADES', root);
    const yearFolder = await findOrCreateFolder(drive, year, actividadesFolder);
    const folder = await findOrCreateFolder(drive, slug, yearFolder);

    await Promise.all([
      findOrCreateFolder(drive, 'Fotos', folder),
      findOrCreateFolder(drive, 'Finanzas', folder),
      findOrCreateFolder(drive, 'Documentos', folder),
    ]);

    await getFirestore().doc(`actividades/${actividadId}`).update({ driveFolderId: folder });

    return { folderId: folder };
  },
);

function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
