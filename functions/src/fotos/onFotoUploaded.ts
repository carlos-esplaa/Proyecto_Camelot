import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { logger } from 'firebase-functions';
import { getStorage } from 'firebase-admin/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import {
  driveServiceAccount,
  driveRootFolderId,
  getDriveClient,
  findOrCreateFolder,
  uploadBufferToDrive,
} from '../lib/drive';

/**
 * Trigger: cuando se sube una foto a fotos-temp/{actividadId}/{fileName},
 * la movemos a la carpeta Fotos/ de la actividad en Drive y registramos
 * un documento en `fotos`. Después borramos el archivo temporal.
 */
export const onFotoUploaded = onObjectFinalized(
  {
    region: 'europe-west1',
    secrets: [driveServiceAccount, driveRootFolderId],
    memory: '512MiB',
  },
  async (event) => {
    const filePath = event.data.name;
    if (!filePath?.startsWith('fotos-temp/')) return;

    const parts = filePath.split('/');
    if (parts.length < 3) return;
    const actividadId = parts[1];
    const fileName = parts.slice(2).join('/');

    const fs = getFirestore();
    const actividadSnap = await fs.doc(`actividades/${actividadId}`).get();
    if (!actividadSnap.exists) {
      logger.warn(`Foto subida para actividad inexistente: ${actividadId}`);
      return;
    }

    const actividad = actividadSnap.data()!;
    let folderId = actividad.driveFolderId as string | undefined;
    if (!folderId) {
      logger.warn(`Actividad ${actividadId} sin carpeta en Drive aún. Reintentar luego.`);
      return;
    }

    const bucket = getStorage().bucket(event.data.bucket);
    const file = bucket.file(filePath);
    const [buffer] = await file.download();
    const mimeType = event.data.contentType ?? 'image/jpeg';

    const drive = getDriveClient(driveServiceAccount.value());
    const fotosFolder = await findOrCreateFolder(drive, 'Fotos', folderId);
    const uploaded = await uploadBufferToDrive(drive, {
      buffer,
      fileName,
      mimeType,
      parentId: fotosFolder,
    });

    await fs.collection('fotos').add({
      actividadId,
      driveFileId: uploaded.id,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${uploaded.id}&sz=w400`,
      subidaPor: event.data.metadata?.subidaPor ?? null,
      fechaSubida: FieldValue.serverTimestamp(),
      visiblePara: ['padres', 'scouters'],
    });

    await file.delete().catch((err) => logger.warn('No se pudo borrar foto temporal', err));
  },
);
