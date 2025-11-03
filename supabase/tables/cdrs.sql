CREATE TABLE cdrs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    documento_id UUID REFERENCES documentos(id),
    codigo_respuesta VARCHAR(10),
    descripcion_respuesta TEXT,
    fecha_respuesta TIMESTAMP,
    archivo_cdr BYTEA,
    cdr_path TEXT,
    notas TEXT[],
    created_at TIMESTAMP DEFAULT NOW()
);