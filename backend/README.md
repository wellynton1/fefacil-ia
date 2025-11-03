# FEFACIL IA - Backend

Sistema de Facturación Electrónica con Asistente IA para SUNAT Perú

## Instalación

```bash
npm install
```

## Configuración

1. Copiar `.env.example` a `.env`
2. Configurar credenciales SUNAT
3. Configurar Supabase
4. (Opcional) Configurar proveedor de IA

## Ejecución

```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## API Endpoints

### Documentos
- `POST /api/documentos` - Crear y enviar documento
- `GET /api/documentos` - Listar documentos
- `GET /api/documentos/:id` - Obtener documento

### Empresas
- `GET /api/empresas` - Listar empresas
- `POST /api/empresas` - Crear empresa
- `PUT /api/empresas/:id` - Actualizar empresa

### Contabilidad
- `GET /api/contabilidad/libro-ventas` - Libro de ventas
- `GET /api/contabilidad/balance` - Balance de comprobación
- `GET /api/contabilidad/estado-resultados` - Estado de resultados
- `GET /api/contabilidad/asientos` - Asientos contables

### Asistente IA
- `POST /api/ia/analizar-documento` - Analizar documento
- `POST /api/ia/recordatorios` - Generar recordatorios
- `POST /api/ia/explicar-codigo` - Explicar código SUNAT
- `POST /api/ia/chat` - Chat con asistente
- `POST /api/ia/detectar-problemas` - Detectar problemas preventivos
- `GET /api/ia/estado` - Estado del asistente

## Estructura del Proyecto

```
backend/
├── src/
│   ├── ai/                     # Módulo IA
│   │   ├── adapters/           # Adaptadores (OpenAI, Gemini, etc.)
│   │   └── assistantService.js
│   ├── config/                 # Configuración
│   ├── contabilidad/           # Servicios contables
│   ├── controllers/            # Controladores API
│   ├── services/               # Servicios SUNAT
│   ├── utils/                  # Utilidades
│   └── index.js
├── certificados/               # Certificados digitales
├── output/                     # Archivos generados
└── logs/                       # Logs del sistema
```

## Licencia

Copyright 2025 - FEFACIL IA
