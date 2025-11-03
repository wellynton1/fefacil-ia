#!/bin/bash

# 🚀 SCRIPT DE CONFIGURACIÓN FEFACIL IA PARA GITHUB
# Ejecutar después de crear el repositorio en GitHub

echo "🚀 Configurando Fefacil IA para GitHub..."

# Verificar que estamos en el directorio correcto
if [ ! -f "README.md" ] || [ ! -d "backend" ]; then
    echo "❌ Error: No estamos en el directorio raíz de Fefacil IA"
    echo "   Asegúrate de estar en la carpeta del proyecto"
    exit 1
fi

# Configurar git si no está configurado
echo "🔧 Configurando Git..."
git config --global user.name "Fefacil IA"
git config --global user.email "sistema@fefacil.com"

# Cambiar a main (GitHub usa main por defecto)
echo "📋 Cambiando a rama main..."
git branch -M main

# Agregar remote de GitHub
echo "🔗 Configurando remote de GitHub..."
echo "📝 Por favor, ejecuta el siguiente comando después de crear el repositorio:"
echo ""
echo "git remote add origin https://github.com/TU-USUARIO/fefacil-ia.git"
echo ""
echo "💡 Reemplaza 'TU-USUARIO' con tu nombre de usuario de GitHub"

# Hacer push inicial
echo "📤 Para subir el código después:"
echo "git push -u origin main"
echo ""
echo "✅ Configuración lista para GitHub!"

# Mostrar estado actual
echo ""
echo "📊 Estado del repositorio:"
git status --porcelain

echo ""
echo "🎯 Archivos principales listos:"
echo "   ✅ README.md - Documentación completa"
echo "   ✅ .gitignore - Reglas de exclusión optimizadas"
echo "   ✅ backend/ - Servidor Node.js"
echo "   ✅ frontend/ - Interfaz React"
echo "   ✅ docs/ - Documentación técnica"
echo "   ✅ supabase/ - Configuración de base de datos"

echo ""
echo "📋 Próximos pasos:"
echo "1. Crear repositorio en GitHub.com"
echo "2. Ejecutar: git remote add origin https://github.com/TU-USUARIO/fefacil-ia.git"
echo "3. Ejecutar: git push -u origin main"
echo "4. ¡Listo! Tu proyecto estará en GitHub"
