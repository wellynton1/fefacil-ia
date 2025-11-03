# FEFACIL IA - Guía de Despliegue

## Estructura del Proyecto

```
fefacil-ia/
├── backend/                 # API Node.js + Express
│   ├── src/
│   │   ├── ai/             # Módulo IA (OpenAI, Gemini)
│   │   ├── config/         # Configuración Supabase
│   │   ├── contabilidad/   # Servicios contables
│   │   ├── controllers/    # Controladores API REST
│   │   ├── services/       # Servicios SUNAT (XML, SOAP, CDR)
│   │   └── utils/          # Utilidades
│   ├── certificados/       # Certificados digitales PEM
│   ├── output/             # Archivos XML, ZIP, CDR generados
│   └── .env                # Variables de entorno
│
└── frontend/               # React + Vite + Tailwind
    └── fefacil-ia-frontend/
        ├── src/
        │   ├── pages/      # Páginas (Dashboard, Facturación, etc.)
        │   ├── components/ # Componentes reutilizables
        │   └── services/   # Cliente API
        └── .env            # URL del backend
```

## Instalación y Configuración

### 1. Requisitos Previos

- Node.js >= 18.x
- pnpm (recomendado) o npm
- Cuenta Supabase (ya configurada)
- Credenciales SUNAT (RUC, Usuario SOL, Clave SOL)
- Certificado digital PEM (para producción)
- API Key de OpenAI o Google Gemini (opcional, para IA)

### 2. Configuración del Backend

```bash
cd backend

# Instalar dependencias
pnpm install --store-dir /tmp/backend/.pnpm

# Configurar variables de entorno
cp .env.example .env

# Editar .env con tus credenciales:
# - Supabase (ya configurado)
# - SUNAT (RUC, Usuario SOL, Clave SOL)
# - IA (opcional): IA_PROVIDER, IA_API_KEY, IA_MODEL

# Colocar certificados digitales en:
# - ./certificados/certificado.pem
# - ./certificados/clave_privada.pem

# Ejecutar servidor
pnpm dev        # Desarrollo
pnpm start      # Producción
```

**Backend estará en:** `http://localhost:4000`

### 3. Configuración del Frontend

```bash
cd frontend/fefacil-ia-frontend

# Instalar dependencias
pnpm install

# Verificar .env
cat .env
# Debe contener: VITE_API_URL=http://localhost:4000/api

# Ejecutar aplicación
pnpm dev        # Desarrollo (puerto 5173)
pnpm build      # Build producción
pnpm preview    # Preview producción
```

**Frontend estará en:** `http://localhost:5173`

## Uso del Sistema

### 4. Primer Uso

1. **Registrar Empresa:**
   - Desde el dashboard o mediante API POST /api/empresas
   - Completar: RUC, Razón Social, Usuario SOL, Clave SOL

2. **Verificar Conexión SUNAT:**
   - El sistema está configurado para entorno BETA por defecto
   - URL: https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService
   - Credenciales de prueba: MODDATOS / moddatos

3. **Crear Primera Factura:**
   - Ir a módulo "Facturación"
   - Completar formulario con datos del cliente e items
   - El sistema automáticamente:
     * Genera XML UBL 2.1
     * Firma digitalmente (si hay certificado)
     * Envía a SUNAT
     * Procesa CDR (respuesta)
     * Crea asientos contables

4. **Consultar Asistente IA (opcional):**
   - Si configuraste IA_API_KEY:
     * Ir a "Asistente IA"
     * Hacer consultas sobre obligaciones tributarias
     * Analizar documentos antes de enviar
     * Solicitar explicaciones de códigos SUNAT

## Base de Datos (Supabase)

### Tablas Creadas

- `empresas`: Datos de empresas emisoras
- `documentos`: Facturas, boletas, notas emitidas
- `detalle_documentos`: Items/líneas de documentos
- `cdrs`: Respuestas de SUNAT
- `asientos_contables`: Registros contables automáticos

### Acceso a Supabase

- URL: https://jifuumciqjmzkjdnkjxb.supabase.co
- Panel: Supabase Dashboard
- Tablas ya creadas y configuradas

## Configuración del Asistente IA

El sistema soporta múltiples proveedores de IA:

### OpenAI

```env
IA_PROVIDER=openai
IA_MODEL=gpt-4o-mini
IA_API_KEY=sk-tu-api-key-de-openai
```

### Google Gemini

```env
IA_PROVIDER=gemini
IA_MODEL=gemini-1.5-pro
IA_API_KEY=tu-api-key-de-gemini
```

**Nota:** Si no se configura, el sistema funciona normalmente pero sin asistente IA.

## Certificados Digitales

### Para Desarrollo (BETA)

Los certificados de desarrollo están en `backend/certificados/README.md`

### Para Producción

1. Obtener certificado de entidad autorizada (ePeru, Reniec, Camerfirma)
2. Convertir a formato PEM si viene en PFX:

```bash
# Extraer certificado
openssl pkcs12 -in certificado.pfx -clcerts -nokeys -out certificado.pem

# Extraer clave privada
openssl pkcs12 -in certificado.pfx -nocerts -nodes -out clave_privada.pem
```

3. Colocar en `backend/certificados/`
4. Actualizar rutas en `.env`

## Migración a Producción

### Cambiar de BETA a Producción

```env
# backend/.env
SUNAT_AMBIENTE=produccion
SUNAT_RUC=20xxxxxxxxx           # Tu RUC real
SUNAT_USUARIO_SOL=tu_usuario    # Tu usuario SOL
SUNAT_CLAVE_SOL=tu_clave        # Tu clave SOL
```

**IMPORTANTE:** 
- Usar certificados digitales VÁLIDOS
- Probar extensivamente en BETA antes de producción
- Verificar datos fiscales correctos

## API Endpoints Principales

### Documentos
- `POST /api/documentos` - Crear y enviar documento
- `GET /api/documentos` - Listar documentos
- `GET /api/documentos/:id` - Detalle de documento

### Empresas
- `GET /api/empresas` - Listar empresas
- `POST /api/empresas` - Crear empresa

### Contabilidad
- `GET /api/contabilidad/libro-ventas` - Libro de ventas
- `GET /api/contabilidad/balance` - Balance
- `GET /api/contabilidad/estado-resultados` - Estado de resultados

### Asistente IA
- `POST /api/ia/chat` - Chat con asistente
- `POST /api/ia/analizar-documento` - Analizar documento
- `GET /api/ia/estado` - Estado del asistente

## Solución de Problemas

### Backend no inicia

```bash
# Verificar logs
tail -f backend/logs/combined.log

# Verificar variables de entorno
cat backend/.env

# Reinstalar dependencias
rm -rf backend/node_modules
pnpm install --store-dir /tmp/backend/.pnpm
```

### Error de conexión a SUNAT

- Verificar credenciales SOL en `.env`
- Confirmar URL correcta (beta vs producción)
- Revisar logs: `backend/logs/sunat.log`

### Error en firma digital

- Verificar que existan los certificados
- Formato debe ser PEM
- Revisar permisos de lectura

### Asistente IA no responde

- Verificar `IA_API_KEY` configurada
- Confirmar `IA_PROVIDER` correcto (openai/gemini)
- Revisar logs: `backend/logs/ai.log`

## Características Implementadas

- Generación XML UBL 2.1 (Facturas, Boletas, Notas)
- Firma digital con certificados PEM
- Envío SOAP a SUNAT (beta y producción)
- Procesamiento de CDR automático
- Asientos contables automáticos
- Libro de ventas electrónico
- Balance de comprobación
- Estado de resultados
- Asistente IA con múltiples proveedores
- Dashboard con estadísticas
- Frontend React moderno

## Licencia

Copyright 2025 - FEFACIL IA
Desarrollado por MiniMax Agent
