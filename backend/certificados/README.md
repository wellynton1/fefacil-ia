# 🗂️ Certificados para SUNAT Beta

## 📋 Archivos en esta carpeta

### Certificados de Prueba (.P12)
- `prueba-sunat.p12` - **TU CERTIFICADO DE PRUEBA AQUÍ**
- `password.txt` - Guarda la contraseña aquí (¡NO la subas a git!)

### Certificados PEM (Alternativo)
- `certificado.pem` - Certificado en formato PEM
- `clave_privada.pem` - Clave privada en formato PEM

## 🚀 Pasos para configurar certificado de prueba

### Paso 1: Generar certificado
1. Ve a: https://www2.bmtech.pe/certificado-prueba/
2. Ingresa tu RUC
3. Elige una contraseña segura
4. Descarga el archivo .P12

### Paso 2: Configurar el script
1. Renombra el archivo descargado a: `prueba-sunat.p12`
2. Guárdalo en esta carpeta: `./certificados/`
3. Abre el archivo: `../generar_xml_firmado_sunat.js`
4. Cambia la contraseña en: `CONFIG_CERTIFICADO.password`

### Paso 3: Ejecutar
```bash
cd backend
node generar_xml_firmado_sunat.js
```

## ⚠️ IMPORTANTE
- **NUNCA** subas archivos .P12 a repositorios públicos
- **NUNCA** incluyas contraseñas en el código
- Los certificados de prueba son solo para desarrollo
- No tienen valor legal real

## 🔧 Alternativas de certificados
- **BMTech:** https://www2.bmtech.pe/certificado-prueba/
- **Llama.pe:** https://llama.pe/certificado-digital-de-prueba-sunat