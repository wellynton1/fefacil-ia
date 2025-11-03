CREATE TABLE asientos_contables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    documento_id UUID REFERENCES documentos(id),
    numero_asiento INTEGER NOT NULL,
    fecha_asiento DATE NOT NULL,
    glosa TEXT,
    debe DECIMAL(12,2) DEFAULT 0,
    haber DECIMAL(12,2) DEFAULT 0,
    cuenta_contable VARCHAR(20) NOT NULL,
    tipo_cambio DECIMAL(6,4) DEFAULT 1.000,
    moneda VARCHAR(3) DEFAULT 'PEN',
    created_at TIMESTAMP DEFAULT NOW()
);