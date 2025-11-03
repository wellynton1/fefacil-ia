# 🚀 Pasos para Desplegar Backend en Railway

## 📋 Requisitos Previos
- ✅ Backend listo en `/workspace/backend-simple/`
- ✅ Git commit realizado (1505 líneas)
- ✅ Todas las dependencias definidas en `package.json`

## 🎯 Proceso de Despliegue (5 minutos)

### 1. Crear Cuenta en Railway
1. Ir a [railway.app](https://railway.app)
2. Click en "Login" 
3. Usar cuenta GitHub/GitLab/Google

### 2. Nuevo Proyecto
1. Click en "New Project"
2. Seleccionar "Deploy from GitHub repo"
3. **IMPORTANTE**: Railway NO puede acceder directamente a archivos locales

### 3. Subir Repositorio a GitHub
```bash
# Crear nuevo repositorio en GitHub (via web)
# Luego conectar:
cd /workspace/backend-simple
git remote add origin https://github.com/TU-USUARIO/fefacil-backend.git
git push -u origin master
```

### 4. Conectar Repository en Railway
1. En Railway: "New Project" → "Deploy from GitHub repo"
2. Seleccionar repositorio `fefacil-backend`
3. Railway detectará automáticamente:
   - ✅ `package.json` (Node.js app)
   - ✅ `server.js` (punto de entrada)
   - ✅ Puerto 3000 (configurado)

### 5. Variables de Entorno (SUNAT)
En Railway dashboard → Variables:
```
NODE_ENV=production
PORT=3000
# SUNAT Credentials (los que me proporciones):
SUNAT_RUC=tu_ruc_empresa
SUNAT_USUARIO=tu_usuario_sunat  
SUNAT_PASSWORD=tu_password_sunat
```

### 6. Despliegue Automático
1. Railway construye automáticamente:
   ```bash
   npm install
   npm start
   ```
2. Tiempo estimado: **3-5 minutos**
3. Obtienes URL pública: `https://fefacil-backend-production-xxx.up.railway.app`

### 7. Verificar Funcionamiento
Visitar: `https://tu-url-railway.up.railway.app/health`
- ✅ Debe retornar JSON con status "ok"

## 🔄 Actualizar Frontend
Una vez obtenida la URL, actualizar:
```typescript
// En /workspace/frontend/fefacil-ia-frontend/src/services/api.ts
const API_BASE_URL = 'https://tu-url-railway.up.railway.app/api'
```

## 🐛 Sistema de Debugging Incluido
El backend tiene endpoints de debugging:
- `/logs` - Ver logs en tiempo real
- `/control` - Panel de control del sistema  
- `/health` - Health check completo
- `/debug/test-sunat` - Probar conexión SUNAT

## 📊 Monitoreo Post-Despliegue
1. **Logs en tiempo real**: Railway dashboard → Deployments
2. **Métricas**: Railway dashboard → Analytics
3. **Debugging**: Usar endpoints `/debug/*` del backend

## 💰 Costos Railway
- ✅ **Gratis**: 500 horas/mes, $5 créditos mensuales
- ✅ **Suficiente** para desarrollo y pruebas iniciales
- ✅ **Upgrade** disponible si necesitas más recursos

## ✅ Resultado Final
- 🔗 **Backend público**: `https://fefacil-backend-production-xxx.up.railway.app`
- 🔗 **APIs disponibles**: `/api/sunat/*`, `/api/health`, `/logs`, `/debug/*`
- 🔗 **Frontend actualizado** con nueva URL
- 🔗 **Sistema completo** funcionando públicamente

---

## ⚠️ Próximos Pasos Críticos
1. **Probar conexión SUNAT** con credenciales reales
2. **Validar generación XML** UBL 2.1
3. **Verificar firma digital** con certificados
4. **Procesar CDR** de SUNAT

¿Listo para proceder con el despliegue?