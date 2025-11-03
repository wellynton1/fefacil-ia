# 🎯 Guía Completa: Certificado de Llama.pe para SUNAT Beta

## 📋 Resumen
Esta guía te ayudará a configurar el certificado .PFX obtenido de Llama.pe para SUNAT Beta, solucionando el error "Incorrect reference digest value".

## ✅ Certificado Ya Obtenido
Perfecto, ya tienes el certificado .PFX de Llama.pe. Ahora solo necesitamos configurarlo.

## 🚀 Configuración Rápida (2 minutos)

### Opción 1: Configuración Automática (Recomendada)
```bash
cd backend
node configurar-llama-certificado.js
```
El script te guiará paso a paso para configurar tu certificado.

### Opción 2: Configuración Manual
1. **Renombra el archivo descargado** de Llama.pe a: `certificado-prueba-llama.pfx`
2. **Mueve el archivo** a: `./backend/certificados/`
3. **Actualiza el script:** Abre `./backend/generar_xml_firmado_sunat.js`
4. **Cambia la contraseña:** Busca `CONFIG_CERTIFICADO.password` y actualiza con la contraseña que usaste en Llama.pe

### Paso 3: Probar Sistema
```bash
cd backend

# 1. Verificar configuración
node verificar-configuracion.js

# 2. Probar conectividad SUNAT Beta (opcional)
node test-sunat-beta.js

# 3. Generar XML firmado
node generar_xml_firmado_sunat.js
```

## 📂 Estructura de Archivos
```
backend/
├── generar_xml_firmado_sunat.js      # Script principal (ACTUALIZADO)
├── configurar-llama-certificado.js   # Configuración automática
├── verificar-configuracion.js         # Verifica que todo esté listo
├── test-sunat-beta.js                # Prueba conectividad
├── certificados/
│   ├── certificado-prueba-llama.pfx  # TU CERTIFICADO .PFX AQUÍ
│   └── README.md                     # Instrucciones
└── src/services/
    ├── generadorXML.js              # Genera XML UBL 2.1
    └── firmaDigital.js              # Firma XML (ACTUALIZADO para .PFX)
```

## 🔧 Cambios Realizados

### Script Principal (`generar_xml_firmado_sunat.js`)
- ✅ Agregada configuración fácil de certificado .P12
- ✅ Validación de existencia de certificado
- ✅ Mensajes de error mejorados con instrucciones
- ✅ Soporte para certificados .P12 y PEM

### Módulo de Firma (`firmaDigital.js`)
- ✅ Soporte completo para certificados .P12/.PFX
- ✅ Extracción automática de certificado y clave privada
- ✅ Validación de contraseña
- ✅ Compatible con certificados PEM anteriores

### Scripts de Ayuda
- ✅ `verificar-configuracion.js` - Verifica que todo esté configurado
- ✅ `test-sunat-beta.js` - Prueba conectividad sin certificado

## ⚠️ Solución del Error Original

**Error anterior:** "Incorrect reference digest value (fault code 2335)"
**Causa:** Certificado inválido para SUNAT Beta
**Solución:** Certificado de prueba compatible con SUNAT Beta

## 🎯 Resultado Esperado

Después de configurar el certificado, deberías ver:
```
✅ XML generado: 20123456789-01-F001-00015.xml
✅ Certificado .P12 cargado correctamente  
✅ XML firmado: 20123456789-01-F001-00015_FIRMADO.xml
✅ ZIP creado: 20123456789-01-F001-00015.zip
✅ SUNAT Beta responde sin errores de certificado
```

## 🔄 Próximos Pasos

1. **Generar certificado** en BMTech o Llama.pe
2. **Configurar archivos** según esta guía
3. **Ejecutar script** y verificar funcionamiento
4. **Una vez funcionando:** El sistema estará listo para producción con certificado real de SUNAT

## 📞 Soporte

Si encuentras problemas:
1. Ejecuta `node verificar-configuracion.js` para diagnóstico
2. Verifica que el certificado .P12 esté en la ubicación correcta
3. Confirma que la contraseña sea correcta
4. Revisa los mensajes de error en la consola

¡Con esta configuración tendrás un sistema completamente funcional para pruebas con SUNAT Beta!