// SOLUCIÓN RÁPIDA: Cambiar frontend a backend local
// Archivo: frontend/fefacil-ia-frontend/src/services/api.ts

// CAMBIAR ESTAS LÍNEAS (alrededor de línea 10-14):

// ANTES:
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  `${BACKEND_URL_RAILWAY}/api`; // ❌ URL de Railway

// DESPUÉS:  
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  `${BACKEND_URL_LOCAL}/api`; // ✅ URL local (localhost:4001)

// INSTRUCCIONES:
// 1. Editar: frontend/fefacil-ia-frontend/src/services/api.ts
// 2. Buscar línea 12 aproximadamente
// 3. Cambiar de BACKEND_URL_RAILWAY a BACKEND_URL_LOCAL
// 4. Guardar y recargar la página

console.log("✅ Configuración cambiada a backend local (localhost:4001)");