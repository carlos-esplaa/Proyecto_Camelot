/**
 * Cliente del lado app para Google Drive.
 *
 * La mayoría de operaciones reales (crear carpetas de actividad, mover ficheros,
 * subir facturas tras OCR) se hacen en Cloud Functions con la service account,
 * para no exponer credenciales al cliente.
 *
 * Este módulo expone únicamente:
 *  - getAccessToken(): token OAuth del usuario (solo si lo concedió).
 *  - uploadFileMultipart(): subida directa cuando el usuario tiene scope drive.file.
 *  - llamadas a Cloud Functions vía httpsCallable() para operaciones server-side.
 */
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

export const driveRootFolderId = process.env.EXPO_PUBLIC_DRIVE_ROOT_FOLDER_ID;

let cachedAccessToken: string | null = null;

export function setDriveAccessToken(token: string | null) {
  cachedAccessToken = token;
}

export function getDriveAccessToken() {
  return cachedAccessToken;
}

/** Sube un archivo a Drive desde el cliente (requiere scope drive.file). */
export async function uploadFileMultipart(params: {
  blob: Blob;
  fileName: string;
  mimeType: string;
  parentFolderId: string;
}): Promise<{ id: string; name: string }> {
  if (!cachedAccessToken) throw new Error('No Drive access token');

  const metadata = {
    name: params.fileName,
    mimeType: params.mimeType,
    parents: [params.parentFolderId],
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', params.blob);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${cachedAccessToken}` },
      body: form,
    },
  );
  if (!res.ok) throw new Error(`Drive upload failed: ${res.status}`);
  return res.json();
}

// === Cloud Functions calladas desde la app ===

export const createActivityFolder = httpsCallable<
  { actividadId: string; titulo: string; fecha: string },
  { folderId: string }
>(functions, 'createActivityFolder');

export const processInvoice = httpsCallable<
  { storagePath: string; actividadId: string },
  { gastoId: string; ocrData: Record<string, unknown> }
>(functions, 'processInvoice');

export const archiveActivity = httpsCallable<
  { actividadId: string },
  { archivedFolderId: string }
>(functions, 'archiveActivity');
