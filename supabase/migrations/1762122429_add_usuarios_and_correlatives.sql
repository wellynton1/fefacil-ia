-- Migration: add_usuarios_and_correlatives
-- Created at: 1762122429

-- Tabla de configuración de series y correlativos
CREATE TABLE IF NOT EXISTS series_correlativos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID REFERENCES empresas(id) ON DELETE CASCADE,
  tipo_documento VARCHAR(2) NOT NULL,
  serie VARCHAR(4) NOT NULL,
  correlativo_actual INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(empresa_id, tipo_documento, serie)
);

-- Función para obtener siguiente correlativo
CREATE OR REPLACE FUNCTION obtener_siguiente_correlativo(
  p_empresa_id UUID,
  p_tipo_documento VARCHAR(2),
  p_serie VARCHAR(4)
) RETURNS INTEGER AS $$
DECLARE
  v_correlativo INTEGER;
BEGIN
  -- Insertar si no existe
  INSERT INTO series_correlativos (empresa_id, tipo_documento, serie, correlativo_actual)
  VALUES (p_empresa_id, p_tipo_documento, p_serie, 1)
  ON CONFLICT (empresa_id, tipo_documento, serie) DO NOTHING;
  
  -- Incrementar y retornar
  UPDATE series_correlativos
  SET correlativo_actual = correlativo_actual + 1,
      updated_at = NOW()
  WHERE empresa_id = p_empresa_id 
    AND tipo_documento = p_tipo_documento 
    AND serie = p_serie
  RETURNING correlativo_actual INTO v_correlativo;
  
  RETURN v_correlativo;
END;
$$ LANGUAGE plpgsql;

-- Agregar columna user_id a empresas
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS user_id UUID;

-- Crear índice para búsquedas por usuario
CREATE INDEX IF NOT EXISTS idx_empresas_user_id ON empresas(user_id);
CREATE INDEX IF NOT EXISTS idx_documentos_empresa_id ON documentos(empresa_id);

-- RLS (Row Level Security) para empresas
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver sus propias empresas"
ON empresas FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden crear sus propias empresas"
ON empresas FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus propias empresas"
ON empresas FOR UPDATE
USING (auth.uid() = user_id);

-- RLS para documentos
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver documentos de sus empresas"
ON documentos FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM empresas 
    WHERE empresas.id = documentos.empresa_id 
    AND empresas.user_id = auth.uid()
  )
);

CREATE POLICY "Usuarios pueden crear documentos en sus empresas"
ON documentos FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM empresas 
    WHERE empresas.id = documentos.empresa_id 
    AND empresas.user_id = auth.uid()
  )
);

-- RLS para series_correlativos
ALTER TABLE series_correlativos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden gestionar correlativos de sus empresas"
ON series_correlativos FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM empresas 
    WHERE empresas.id = series_correlativos.empresa_id 
    AND empresas.user_id = auth.uid()
  )
);

COMMENT ON TABLE series_correlativos IS 'Gestión de series y correlativos secuenciales por empresa';
COMMENT ON FUNCTION obtener_siguiente_correlativo IS 'Obtiene el siguiente correlativo de forma atómica';;