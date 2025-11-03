# 🔍 GUÍA DETALLADA - Despliegue Backend FEFACIL IA

## 🎯 **OPCIONES DE DESPLIEGUE GRATUITAS**

### **1. Railway (RECOMENDADO - Más Fácil)**

#### ✅ **Ventajas:**
- ✅ Deploy automático desde GitHub
- ✅ URL inmediata personalizada
- ✅ 500 horas/mes gratis
- ✅ Auto-scaling incluido
- ✅ Logs en tiempo real
- ✅ Variables de entorno fácil
- ✅ Zero configuración

#### 📋 **Proceso paso a paso:**

**Paso 1: Preparar repositorio**
```bash
# 1. Crear directorio git
cd /workspace/backend-simple
git init
git add .
git commit -m "FEFACIL IA Backend - Production Ready"

# 2. Crear repositorio en GitHub (opcional pero recomendado)
# Ve a GitHub.com → New repository → "fefacil-ia-backend"
```

**Paso 2: Desplegar en Railway**
```
1. Ve a: https://railway.app
2. "Sign up" con GitHub (gratis)
3. "New Project" → "Deploy from GitHub repo"
4. Selecciona tu repositorio (o sube archivos directamente)
5. Railway detecta automáticamente Node.js
6. ⏱️ Espera 2-3 minutos
7. ✅ Obtienes URL: https://fefacil-backend-xxxxx.railway.app
```

**Paso 3: Configurar variables (opcional)**
- Railway automáticamente lee `package.json` 
- Puerto se configura automáticamente (PORT)
- No necesitas configurar nada más

---

### **2. Render**

#### ✅ **Ventajas:**
- ✅ 750 horas/mes gratis
- ✅ GitHub integration
- ✅ SSL automático
- ✅ Build logs detallados

#### 📋 **Proceso:**
```
1. Ve a: https://render.com
2. "Sign up" con GitHub
3. "New +" → "Web Service"
4. Conectar GitHub repo
5. Configurar:
   - Runtime: Node
   - Build Command: npm install
   - Start Command: npm start
6. Deploy → URL: https://fefacil-backend.onrender.com
```

---

### **3. Vercel (Functions)**

#### ✅ **Ventajas:**
- ✅ 100GB bandwidth gratis
- ✅ Deploy super rápido
- ✅ Perfect para APIs

#### 📋 **Proceso:**
```bash
# 1. Instalar CLI
npm install -g vercel

# 2. Deploy desde terminal
cd /workspace/backend-simple
vercel --prod

# 3. Seguir prompts
# 4. URL: https://fefacil-backend-xxx.vercel.app
```

---

## 🔧 **CONFIGURACIÓN DETALLADA**

### **Variables de Entorno Automáticas:**

Railway/Render configuran automáticamente:
```env
PORT=4000
NODE_ENV=production
```

### **Configuración SUNAT (Ya incluida):**
```javascript
// En server.js
const SUNAT_CONFIG = {
  beta: {
    url: 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService',
    ruc: '20000000001',
    usuario: 'MODDATOS',
    clave: 'MODDATOS'
  }
}
```

---

## 🧪 **TESTING DESPUÉS DEL DEPLOY**

### **1. Test básico de conectividad:**
```bash
curl https://tu-backend-url.com/
# Respuesta esperada:
{
  "message": "FEFACIL IA - Sistema de Facturación Electrónica",
  "version": "1.0.0",
  "status": "Funcionando correctamente"
}
```

### **2. Test de generación XML:**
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
        "descripcion": "Producto Test",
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

## 🔗 **INTEGRACIÓN CON FRONTEND**

### **Archivo a modificar:**
`/workspace/frontend/fefacil-ia-frontend/src/services/api.ts`

### **Cambios necesarios:**
```typescript
// ANTES:
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  'http://localhost:4000/api';

// DESPUÉS (cambiar por tu URL real):
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  'https://fefacil-backend-xxxxx.railway.app/api';
```

### **Rebuild del frontend:**
```bash
cd /workspace/frontend/fefacil-ia-frontend
npm run build
# Redesplegar en la misma URL
```

---

## ⚡ **TESTING COMPLETO**

### **Backend Tests:**
1. ✅ `GET /` → Info del sistema
2. ✅ `POST /api/generar-xml` → XML generado
3. ✅ `POST /api/enviar-sunat` → Envío a SUNAT BETA
4. ✅ `GET /api/consultar/01/F001/1` → Consulta
5. ✅ `POST /api/procesar-cdr` → Procesa CDR

### **Frontend Tests:**
1. ✅ Login con credenciales
2. ✅ Dashboard muestra datos
3. ✅ Módulo facturación funcional
4. ✅ Integración con backend
5. ✅ SUNAT BETA conectado

---

## 📊 **MONITOREO Y LOGS**

### **Railway:**
- Dashboard con logs en tiempo real
- Métricas de uso
- Logs de build y runtime

### **Render:**
- Build logs detallados
- Runtime logs
- Métricas de performance

---

## 🚨 **SOLUCIÓN DE PROBLEMAS**

### **Error: "Port not found"**
```javascript
// En server.js línea 13, ya configurado:
const PORT = process.env.PORT || 4000
```

### **Error: "Module not found"**
```bash
# Regenerar package-lock.json
npm install
```

### **Error: "Timeout SUNAT"**
- Normal en primer envío
- Ambiente BETA es más lento
- Retry automático recomendado

---

## 🎯 **RESUMEN EJECUTIVO**

| Aspecto | Estado |
|---------|--------|
| **Backend Code** | ✅ 100% listo |
| **Frontend Code** | ✅ 100% actualizado |
| **Documentación** | ✅ Completa |
| **Despliegue** | ⏳ Pendiente (tú decides) |
| **Integración** | ⏳ Pendiente (post-deploy) |
| **Testing** | ⏳ Pendiente (post-deploy) |

**Próximo paso**: Elegir plataforma y proceder con deploy

¿Tienes alguna pregunta específica sobre el proceso de despliegue?