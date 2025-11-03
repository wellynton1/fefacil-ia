# 🚀 Desplegar Backend FEFACIL en Railway - Guía Paso a Paso

## 📋 Tu backend está listo:
- ✅ **1219 líneas** de código completo
- ✅ **Sistema debugging** incluido
- ✅ **Git commit** realizado
- ✅ **Todas las dependencias** en package.json

## 🎯 Proceso (5 minutos total)

### PASO 1: Crear Repositorio GitHub
1. Ir a [github.com](https://github.com) y hacer login
2. Click en "New repository" (botón verde)
3. Configurar:
   - **Nombre**: `fefacil-backend`
   - **Descripción**: "Backend SUNAT para FEFACIL IA"
   - **Privado**: ✅ (recomendado para demo)
   - **No** crear README, .gitignore (ya tenemos)
4. Click "Create repository"

### PASO 2: Subir Código (ya listo en workspace)
Ya tengo tu código en `/workspace/backend-simple/` committeado. Necesitamos subirlo:

```bash
# Agregar origin (reemplaza TU-USUARIO con tu usuario de GitHub)
cd /workspace/backend-simple
git remote add origin https://github.com/TU-USUARIO/fefacil-backend.git

# Push del código
git push -u origin master
```

### PASO 3: Desplegar en Railway
1. Ir a [railway.app](https://railway.app)
2. Click "Login" → Elegir "GitHub"
3. Autorizar Railway acceso a tu GitHub
4. Click "New Project"
5. Seleccionar "Deploy from GitHub repo"
6. Elegir el repositorio `fefacil-backend`
7. Railway detecta automáticamente:
   - ✅ Node.js app (package.json)
   - ✅ Puerto 3000
   - ✅ Comandos de build

### PASO 4: Configurar Variables de Entorno
En Railway dashboard → Variables de entorno:
```
NODE_ENV=production
PORT=3000
# Estas son las credenciales SUNAT que me debes proporcionar:
SUNAT_RUC=20123456789
SUNAT_USUARIO=tu_usuario_sunat
SUNAT_PASSWORD=tu_password_sunat
```

### PASO 5: Esperar Deploy (3-5 minutos)
Railway construye automáticamente:
```
npm install
npm start
```

### PASO 6: Obtener URL Pública
Una vez desplegado, obtienes:
- **URL del backend**: `https://fefacil-backend-production-xxx.up.railway.app`
- **API base**: `https://fefacil-backend-production-xxx.up.railway.app/api`
- **Health check**: `https://fefacil-backend-production-xxx.up.railway.app/health`

### PASO 7: Actualizar Frontend
Actualizar `/workspace/frontend/fefacil-ia-frontend/src/services/api.ts`:
```typescript
const API_BASE_URL = 'https://fefacil-backend-production-xxx.up.railway.app/api'
```

## 🔧 Sistema de Debugging Incluido

Tu backend tiene estos endpoints para monitorear:

### Logs en Tiempo Real
```
GET /logs - Ver logs del sistema
GET /health - Health check completo  
GET /control - Panel de control
```

### Debug SUNAT
```
GET /debug/test-sunat - Probar conexión SUNAT
GET /debug/test-xml - Simular generación XML
GET /debug/metrics - Métricas del sistema
```

### APIs Principales
```
POST /api/sunat/generar-xml - Generar XML UBL 2.1
POST /api/sunat/enviar - Enviar a SUNAT
GET /api/sunat/consultar/:documento - Consultar estado
GET /api/sunat/cdr/:documento - Obtener CDR
```

## 📊 Monitoreo Post-Deploy

### Railway Dashboard
- **Deployments**: Ver logs en tiempo real
- **Analytics**: Métricas de uso y rendimiento
- **Settings**: Configuración y variables

### Endpoints de Tu Backend
- **Estado**: `/health`
- **Logs**: `/logs` 
- **Debug**: `/debug/*`
- **Control**: `/control`

## 🎯 Resultado Final

Después de estos pasos tendrás:
- 🔗 **Backend público** funcionando
- 🔗 **APIs disponibles** para el frontend
- 🔗 **Sistema completo** de debugging
- 🔗 **URL lista** para integrar con el frontend

## ⚠️ Nota Importante: Credenciales SUNAT

Para usar el sistema necesitas:
1. **RUC de tu empresa** (10 dígitos)
2. **Usuario SUNAT** (registro OSE)
3. **Password SUNAT** (registro OSE)

Si no tienes credenciales SUNAT, puedo crear el sistema para trabajar con datos de prueba.

---

## 🤔 ¿Estás listo para empezar?

**¿Necesitas que te guíe con algún paso específico?**

1. **¿Ya tienes cuenta GitHub?** → Sí/No
2. **¿Tienes credenciales SUNAT?** → Sí/No  
3. **¿Procedo con la guía paso a paso?** → Sí/Claro

El proceso completo toma **5 minutos** una vez que tengas GitHub configurado.