#!/bin/bash

# Script completo para subir Fefacil IA a GitHub
echo "🚀 INICIANDO SUBIDA COMPLETA DE FEFACIL IA A GITHUB"

# Configurar Git
git config --global user.name "fefacil-ia"
git config --global user.email "info@fefacil.com"

# Inicializar repositorio si no existe
if [ ! -d ".git" ]; then
    echo "📁 Inicializando repositorio Git..."
    git init
fi

# Agregar todos los archivos
echo "📤 Agregando archivos al repositorio..."
git add .

# Crear commit si hay cambios
if git diff --cached --quiet; then
    echo "✅ No hay cambios para commit"
else
    echo "💾 Creando commit..."
    git commit -m "Initial commit: Sistema completo Fefacil IA - Facturación electrónica con IA

✨ Características principales:
- Integración completa con SUNAT (Beta y Producción)
- Generación de XML UBL 2.1
- Firma digital RSA-SHA1
- Backend Node.js + Express
- Frontend React + TypeScript
- Base de datos Supabase
- Asistente IA integrado
- Sistema contable automatizado

🏗️ Arquitectura:
- Backend: Puerto 4000 (Node.js/Express)
- Frontend: Puerto 5173 (React/TypeScript)
- Base de datos: 7 tablas en Supabase
- Certificados digitales configurados
- API REST completa

📋 Componentes incluidos:
- Sistema de facturación electrónica
- Generación de CDR y reportes
- Gestión de empresas y usuarios
- Contabilidad automatizada
- Dashboard administrativo
- Documentación completa"
fi

# Configurar repositorio remoto (requiere que el usuario cree el repo manualmente)
echo "🔗 Configurando repositorio remoto..."
echo "Por favor crea el repositorio en GitHub: https://github.com/new"
echo "Nombre del repositorio: fefacil-ia"
echo "NO inicialices con README, .gitignore o licencia"
echo ""
echo "Después de crear el repositorio, ejecuta:"
echo "git remote add origin https://github.com/USUARIO_GITHUB/fefacil-ia.git"
echo "git push -u origin main"
echo ""

# Comando directo para push (si ya existe el repositorio)
echo "🔄 Intentando push directo..."
if git remote get-url origin > /dev/null 2>&1; then
    echo "✅ Repositorio remoto ya configurado, intentando push..."
    git push -u origin main
else
    echo "⚠️  Repositorio remoto no configurado. Configura el remoto primero."
fi

echo "🎉 ¡Proceso completado!"
echo "📋 Verificar el repositorio en: https://github.com/USUARIO_GITHUB/fefacil-ia"