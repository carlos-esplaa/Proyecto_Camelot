import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';
import { driveServiceAccount, driveRootFolderId, getDriveClient, findOrCreateFolder } from '../lib/drive';
import { requireScouter } from '../lib/auth';

/**
 * Mueve la carpeta de una actividad a HISTORICO/{YYYY}/ y marca la actividad como cerrada.
 */
export const archiveActivity = onCall(
  { region: 'europe-west1', secrets: [driveServiceAccount, driveRootFolderId] },
  async (req) => {
    await requireScouter(req.auth?.uid);
    const { actividadId } = req.data as { actividadId: string };
    if (!actividadId) throw new HttpsError('invalid-argument', 'actividadId obligatorio');

    const fs = getFirestore();
    const ref = fs.doc(`actividades/${actividadId}`);
    const snap = await ref.get();
    if (!snap.exists) throw new HttpsError('not-found', 'Actividad no encontrada');

    const data = snap.data()!;
    const folderId = data.driveFolderId as string | undefined;
    if (!folderId) throw new HttpsError('failed-precondition', 'La actividad no tiene carpeta en Drive');

    const drive = getDriveClient(driveServiceAccount.value());
    const root = driveRootFolderId.value();
    const fecha = data.fechaInicio?.toDate?.() ?? new Date();
    const year = fecha.getFullYear().toString();

    const historicoFolder = await findOrCreateFolder(drive, 'HISTORICO', root);
    const yearFolder = await findOrCreateFolder(drive, year, historicoFolder);

    const current = await drive.files.get({
      fileId: folderId,
      fields: 'parents',
      supportsAllDrives: true,
    });
    const previousParents = (current.data.parents ?? []).join(',');

    await drive.files.update({
      fileId: folderId,
      addParents: yearFolder,
      removeParents: previousParents,
      fields: 'id,parents',
      supportsAllDrives: true,
    });

    await ref.update({ estado: 'cerrada' });

    return { archivedFolderId: yearFolder };
  },
);
