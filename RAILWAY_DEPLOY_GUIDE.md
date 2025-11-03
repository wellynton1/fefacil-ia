# 🚀 Guía Rápida de Despliegue - Railway (2 minutos)

## ✅ **Estado Actual**
- ✅ **Repositorio creado**: https://github.com/wellynton1/fefacil-backend
- ✅ **Código subido**: 13 archivos, 18.74 KiB
- ✅ **Credenciales SUNAT**: Configuradas

## 🎯 **PASO FINAL: Railway Deployment**

### 1. **Ir a Railway**
- Abrir: https://railway.app
- **Login con GitHub**

### 2. **Crear Nuevo Proyecto**
- **Click**: "New Project"
- **Seleccionar**: "Deploy from GitHub repo"
- **Autorizar** Railway acceso a GitHub (si no lo ha hecho)

### 3. **Seleccionar Repositorio**
- **Buscar**: `fefacil-backend`
- **Click**: Seleccionar
- **Branch**: `master` (por defecto)

### 4. **Configurar Variables (CRÍTICO)**
En Railway Dashboard → Variables → Add:
```
NODE_ENV=production
PORT=3000
SUNAT_RUC=10434433130
SUNAT_USUARIO=WELLYNTO
SUNAT_PASSWORD=Guillermo123
```

### 5. **Esperar Deploy** (2-3 minutos)
Railway construye automáticamente:
```
npm install
npm start
```

### 6. **Obtener URL**
Una vez deployado:
- **URL**: `https://fefacil-backend-production-xxx.up.railway.app`
- **API**: `https://fefacil-backend-production-xxx.up.railway.app/api`
- **Health**: `https://fefacil-backend-production-xxx.up.railway.app/health`

---

## 🔧 **URLs de Prueba Post-Deploy**

Una vez que tengas la URL, prueba estos endpoints:

### Health Check
```bash
curl https://tu-url.up.railway.app/health
```

### Logs en Tiempo Real
```bash
curl https://tu-url.up.railway.app/logs
```

### Probar Conexión SUNAT
```bash
curl https://tu-url.up.railway.app/debug/test-sunat
```

### Generar XML Test
```bash
curl -X POST https://tu-url.up.railway.app/debug/test-xml
```

---

## 🎯 **¿Listo para Railway?**

**Solo necesitas:**
1. **Ir a railway.app**
2. **Login con GitHub**
3. **Conectar repositorio fefacil-backend**
4. **Configurar variables (las de arriba)**
5. **Esperar 3 minutos**

**¿Vas a proceder con Railway ahora?**