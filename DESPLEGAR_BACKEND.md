# Guía de Despliegue Rápido - FEFACIL IA Backend

## 🚀 OPCIÓN 1: Railway (Más Fácil)

### Paso 1: Preparar Código
```bash
cd /workspace/backend-simple
git init
git add .
git commit -m "FEFACIL IA Backend - Listo para producción"
```

### Paso 2: Desplegar en Railway
1. **Ir a**: https://railway.app
2. **Crear cuenta gratuita** (con GitHub)
3. **"New Project"** → **"Deploy from GitHub repo"**
4. **Seleccionar** tu repositorio
5. **Railway detecta automáticamente** que es Node.js
6. **Esperar despliegue** (~2 minutos)
7. **Obtener URL pública**: Algo como `https://fefacil-backend-xxxxx.railway.app`

### Paso 3: Configurar Frontend
En el archivo `frontend/fefacil-ia-frontend/src/services/api.ts`:

```typescript
const API_BASE_URL = 'https://fefacil-backend-xxxxx.railway.app' // Tu URL real

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})
```

---

## 🚀 OPCIÓN 2: Render

### Paso 1: Crear Web Service
1. **Ir a**: https://render.com
2. **"New +"** → **"Web Service"**
3. **"Build and deploy from a Git repository"**

### Paso 2: Configurar
- **Name**: `fefacil-ia-backend`
- **Branch**: `main`
- **Root Directory**: `./backend-simple` (si está en subdirectorio)
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`

### Paso 3: Deploy
- **"Create Web Service"**
- **Esperar** (~3 minutos)
- **URL pública**: `https://fefacil-ia-backend.onrender.com`

---

## 🧪 Test Rápido del Backend

Una vez desplegado, probar endpoints:

### Test 1: Información del Sistema
```bash
curl https://tu-backend-url.com/
```

### Test 2: Generación de XML
```bash
curl -X POST https://tu-backend-url.com/api/generar-xml \
  -H "Content-Type: application/json" \
  -d '{
    "tipoDocumento": "01",
    "datos": {
      "serie": "F001",
      "correlativo": "1",
      "fechaEmision": "2025-01-15",
      "emisor": {
        "ruc": "20602484211",
        "razonSocial": "EMPRESA SAC"
      },
      "cliente": {
        "tipoDocumento": "6",
        "numeroDocumento": "12345678",
        "razonSocial": "CLIENTE SA"
      },
      "items": [{
        "descripcion": "Producto 1",
        "cantidad": 1,
        "valorUnitario": 100.00
      }],
      "totales": {
        "valorVenta": 100.00,
        "totalIgv": 18.00,
        "importeTotal": 118.00
      }
    }
  }'
```

---

## 🔗 URLs de Servicios Gratuitos

| Plataforma | Límite Gratuito | URL |
|------------|-----------------|-----|
| **Railway** | 500 horas/mes | railway.app |
| **Render** | 750 horas/mes | render.com |
| **Vercel** | 100GB bandwidth | vercel.com |
| **Netlify** | 100GB bandwidth | netlify.com |

---

## ⚠️ Importante

1. **Gratuito**: Todas estas opciones tienen límites gratuitos generosos
2. **Auto-scaling**: Se apagan automáticamente en inactividad (Railway/Render)
3. **No гаc spend**: 100% gratuito para proyectos pequeños/medianos
4. **Logs incluidos**: Todas incluyen logs para debugging

---

## 🎯 Recomendación

**Railway es la opción más fácil**:
- ✅ Deploy automático desde Git
- ✅ URL inmediata
- ✅ Sin configuración compleja
- ✅ Límite gratuito amplio

¡En 5 minutos tienes tu backend público funcionando!