# FEFACIL IA - Frontend

Frontend del Sistema de Facturación Electrónica con Asistente IA

## Tecnologías

- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Axios para API calls
- Lucide React para iconos

## Instalación

```bash
pnpm install
```

## Configuración

Crear archivo `.env` con:

```
VITE_API_URL=http://localhost:4000/api
```

## Ejecución

```bash
# Desarrollo
pnpm dev

# Build producción
pnpm build

# Preview
pnpm preview
```

## Módulos

### Dashboard
- Estadísticas generales
- Documentos recientes
- Estado del asistente IA

### Facturación
- Crear facturas, boletas y notas
- Listar documentos
- Filtros y búsqueda
- Envío directo a SUNAT

### Contabilidad
- Libro de ventas
- Balance de comprobación
- Estado de resultados
- Asientos contables automáticos

### Asistente IA
- Chat interactivo
- Análisis de documentos
- Recordatorios tributarios
- Explicación de códigos SUNAT
- Detección preventiva de errores

## Estructura

```
src/
├── components/
│   ├── layout/       # Layout principal
│   ├── documentos/   # Componentes de facturación
│   └── contable/     # Componentes contables
├── pages/
│   ├── dashboard/
│   ├── facturacion/
│   ├── contabilidad/
│   └── ia/
├── services/
│   └── api.ts        # Cliente API
└── App.tsx           # Rutas principales
```

## Licencia

Copyright 2025 - FEFACIL IA
