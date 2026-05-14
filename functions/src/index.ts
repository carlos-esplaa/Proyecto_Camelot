import { initializeApp } from 'firebase-admin/app';
initializeApp();

export { createActivityFolder } from './actividades/createActivityFolder';
export { archiveActivity } from './actividades/archiveActivity';
export { onActividadCreated } from './actividades/onActividadCreated';
export { processInvoice } from './economia/processInvoice';
export { onFotoUploaded } from './fotos/onFotoUploaded';
