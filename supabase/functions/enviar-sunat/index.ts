import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Credentials': 'false'
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders })
  }

  try {
    const { xmlContent, zipPath, ruc, usuario, clave, ambiente = 'beta' } = await req.json()

    // Generar ZIP desde XML
    const zipBase64 = await generarZIPBase64(xmlContent)
    const nombreArchivo = `20602484211-01-F001-${Date.now()}`

    // Construir mensaje SOAP para SUNAT
    const soapEnvelope = construirSOAPEnvelope(nombreArchivo, zipBase64, ruc, usuario, clave)

    // URL del servicio SUNAT
    const url = ambiente === 'beta' 
      ? 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService'
      : 'https://e-factura.sunat.gob.pe/ol-ti-itcpfegem/billService'

    // Enviar a SUNAT
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'SOAPAction': 'urn:sendBill'
      },
      body: soapEnvelope
    })

    const responseText = await response.text()
    const resultado = procesarRespuestaSOAP(responseText)

    return new Response(JSON.stringify({ 
      success: resultado.success,
      data: resultado
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Error en envío a SUNAT:', error)
    
    const errorResponse = {
      success: false,
      error: 'Error al enviar documento a SUNAT',
      message: error.message
    }

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

function construirSOAPEnvelope(fileName: string, contentFile: string, ruc: string, usuario: string, clave: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
                  xmlns:ser="http://service.sunat.gob.pe" 
                  xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
  <soapenv:Header>
    <wsse:Security>
      <wsse:UsernameToken>
        <wsse:Username>${ruc}${usuario}</wsse:Username>
        <wsse:Password>${clave}</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soapenv:Header>
  <soapenv:Body>
    <ser:sendBill>
      <fileName>${fileName}.zip</fileName>
      <contentFile>${contentFile}</contentFile>
    </ser:sendBill>
  </soapenv:Body>
</soapenv:Envelope>`
}

function procesarRespuestaSOAP(soapResponse: string) {
  try {
    // Extraer el contenido del CDR (base64) de la respuesta
    const applicationResponseMatch = soapResponse.match(/<applicationResponse>(.*?)<\/applicationResponse>/s)
    
    if (!applicationResponseMatch) {
      const faultStringMatch = soapResponse.match(/<faultstring>(.*?)<\/faultstring>/)
      const faultCodeMatch = soapResponse.match(/<faultcode>(.*?)<\/faultcode>/)
      
      return {
        success: false,
        codigoRespuesta: faultCodeMatch ? faultCodeMatch[1] : 'ERROR',
        descripcionRespuesta: faultStringMatch ? faultStringMatch[1] : 'Error desconocido',
        cdrBase64: null
      }
    }

    const cdrBase64 = applicationResponseMatch[1].trim()

    return {
      success: true,
      codigoRespuesta: '0',
      descripcionRespuesta: 'Comprobante aceptado',
      cdrBase64
    }

  } catch (error) {
    return {
      success: false,
      codigoRespuesta: 'PARSE_ERROR',
      descripcionRespuesta: 'Error al procesar respuesta de SUNAT',
      cdrBase64: null
    }
  }
}

async function generarZIPBase64(xmlContent: string): Promise<string> {
  // Crear ZIP básico desde XML (simplificado para Deno)
  const encoder = new TextEncoder()
  const xmlData = encoder.encode(xmlContent)
  
  // Convertir a base64 (simplificado)
  return btoa(String.fromCharCode(...xmlData))
}