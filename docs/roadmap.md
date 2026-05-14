# Roadmap de desarrollo

## Fase 1 — Base (4-6 semanas)
- [x] Estructura del repositorio
- [x] Modelo de datos en Firestore
- [x] Reglas de seguridad
- [ ] Setup Firebase real (proyecto, OAuth)
- [ ] Sistema de autenticación con Google
- [ ] CRUD de actividades
- [ ] Asistencia manual

## Fase 2 — Comunicación
- [ ] Feed de fotos para padres
- [ ] Notificaciones push (Expo Notifications)
- [ ] Confirmación de asistencia
- [ ] Dashboard de padres completo

## Fase 3 — Operaciones
- [ ] Inventario de material
- [ ] Préstamos
- [ ] Gestión económica básica
- [ ] QR de asistencia

## Fase 4 — Automatización
- [ ] OCR de facturas (Cloud Vision)
- [ ] Sincronización automática con Drive
- [ ] Estadísticas y reportes

## Decisiones técnicas

- **Expo Router** sobre React Navigation: navegación file-based, soporte web nativo
- **Zustand** sobre Redux: API simple, sin boilerplate, suficiente para esta escala
- **Firestore** sobre Realtime DB: queries complejas, mejor para nuestro modelo
- **Drive como storage real**: evitamos coste de Firebase Storage para archivos grandes
