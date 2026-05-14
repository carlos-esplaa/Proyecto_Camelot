import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { logger } from 'firebase-functions';
import { driveServiceAccount, driveRootFolderId, getDriveClient, findOrCreateFolder } from '../lib/drive';
import { getFirestore } from 'firebase-admin/firestore';

/**
 * Trigger automático: cuando se crea una actividad, crear su carpeta en Drive
 * (sin necesidad de que el cliente llame a createActivityFolder explícitamente).
 */
export const onActividadCreated = onDocumentCreated(
  {
    document: 'actividades/{actividadId}',
    region: 'europe-west1',
    secrets: [driveServiceAccount, driveRootFolderId],
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const data = snap.data();
    if (data.driveFolderId) return;

    try {
      const drive = getDriveClient(driveServiceAccount.value());
      const root = driveRootFolderId.value();
      const fecha = data.fechaInicio?.toDate?.() ?? new Date();
      const year = fecha.getFullYear().toString();
      const slug = slugify(data.titulo);

      const actividadesFolder = await findOrCreateFolder(drive, 'ACTIVIDADES', root);
      const yearFolder = await findOrCreateFolder(drive, year, actividadesFolder);
      const folder = await findOrCreateFolder(drive, slug, yearFolder);

      await Promise.all([
        findOrCreateFolder(drive, 'Fotos', folder),
        findOrCreateFolder(drive, 'Finanzas', folder),
        findOrCreateFolder(drive, 'Documentos', folder),
      ]);

      await getFirestore().doc(`actividades/${event.params.actividadId}`).update({
        driveFolderId: folder,
      });
    } catch (err) {
      logger.error('Failed to provision Drive folder for actividad', err);
    }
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
