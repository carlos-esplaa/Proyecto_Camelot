import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { getStorage } from 'firebase-admin/storage';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import vision from '@google-cloud/vision';
import {
  driveServiceAccount,
  driveRootFolderId,
  getDriveClient,
  findOrCreateFolder,
  uploadBufferToDrive,
} from '../lib/drive';
import { requireScouter } from '../lib/auth';
import { extractInvoiceData } from './ocrParser';

/**
 * Pipeline completo:
 *   1) Cliente sube la imagen a Storage (facturas-temp/{uid}/{file})
 *   2) Cliente llama processInvoice con la ruta y la actividadId
 *   3) Esta función:
 *      a) Descarga la imagen
 *      b) Llama Vision API (OCR)
 *      c) Parsea fecha/importe/concepto/proveedor
 *      d) Sube la imagen a Drive (FINANZAS/Facturas/{year}/) y a la carpeta de la actividad
 *      e) Crea documento en `gastos` con los datos extraídos
 *      f) Actualiza gastosReales de la actividad (transacción)
 *      g) Borra la imagen temporal de Storage
 */
export const processInvoice = onCall(
  {
    region: 'europe-west1',
    secrets: [driveServiceAccount, driveRootFolderId],
    memory: '512MiB',
    timeoutSeconds: 120,
  },
  async (req) => {
    await requireScouter(req.auth?.uid);
    const uid = req.auth!.uid;
    const { storagePath, actividadId } = req.data as {
      storagePath: string;
      actividadId: string;
    };
    if (!storagePath || !actividadId) {
      throw new HttpsError('invalid-argument', 'storagePath y actividadId son obligatorios');
    }

    const fs = getFirestore();
    const bucket = getStorage().bucket();
    const file = bucket.file(storagePath);

    const [exists] = await file.exists();
    if (!exists) throw new HttpsError('not-found', 'Imagen no encontrada en Storage');

    const [buffer] = await file.download();
    const [metadata] = await file.getMetadata();
    const mimeType = metadata.contentType ?? 'image/jpeg';

    // === 1. OCR ===
    const client = new vision.ImageAnnotatorClient();
    const [visionRes] = await client.textDetection({ image: { content: buffer } });
    const fullText = visionRes.fullTextAnnotation?.text ?? '';
    if (!fullText) {
      throw new HttpsError('failed-precondition', 'No se ha podido leer texto de la imagen');
    }

    const parsed = extractInvoiceData(fullText);
    logger.info('Invoice parsed', { actividadId, parsed });

    // === 2. Subir a Drive ===
    const actividadSnap = await fs.doc(`actividades/${actividadId}`).get();
    if (!actividadSnap.exists) {
      throw new HttpsError('not-found', `Actividad ${actividadId} no encontrada`);
    }
    const actividad = actividadSnap.data()!;

    const drive = getDriveClient(driveServiceAccount.value());
    const root = driveRootFolderId.value();

    const fechaFactura = parsed.fecha ? new Date(parsed.fecha) : new Date();
    const year = fechaFactura.getFullYear().toString();

    const finanzasRoot = await findOrCreateFolder(drive, 'FINANZAS', root);
    const facturasRoot = await findOrCreateFolder(drive, 'Facturas', finanzasRoot);
    const yearFolder = await findOrCreateFolder(drive, year, facturasRoot);

    const fileName = buildInvoiceFileName(parsed, actividad.titulo as string);
    const uploaded = await uploadBufferToDrive(drive, {
      buffer,
      fileName,
      mimeType,
      parentId: yearFolder,
    });

    // === 3. Crear gasto y actualizar actividad (atómicamente) ===
    const gastoRef = fs.collection('gastos').doc();
    const importe = parsed.importe ?? 0;

    await fs.runTransaction(async (tx) => {
      tx.set(gastoRef, {
        actividadId,
        concepto: parsed.concepto ?? 'Factura',
        importe,
        fecha: Timestamp.fromDate(fechaFactura),
        categoria: 'otro',
        driveFacturaId: uploaded.id,
        ocrData: {
          fecha: parsed.fecha ?? null,
          importe: parsed.importe ?? null,
          concepto: parsed.concepto ?? null,
          proveedor: parsed.proveedor ?? null,
          nif: parsed.nif ?? null,
          confianza: parsed.confianza,
        },
        registradoPor: uid,
        registradoEn: FieldValue.serverTimestamp(),
      });
      tx.update(fs.doc(`actividades/${actividadId}`), {
        gastosReales: FieldValue.increment(importe),
      });
    });

    // === 4. Limpiar Storage ===
    await file.delete().catch((err) => logger.warn('No se pudo borrar la imagen temporal', err));

    return {
      gastoId: gastoRef.id,
      ocrData: parsed,
    };
  },
);

function buildInvoiceFileName(
  parsed: { fecha?: string; proveedor?: string; importe?: number },
  actividadTitulo: string,
): string {
  const fechaPart = parsed.fecha ?? new Date().toISOString().slice(0, 10);
  const proveedor = (parsed.proveedor ?? 'sin-proveedor').slice(0, 32);
  const importe = parsed.importe ? `_${parsed.importe.toFixed(2)}eur` : '';
  return `${fechaPart}_${proveedor}_${actividadTitulo}${importe}.jpg`.replace(/[^\w.\-]+/g, '_');
}
