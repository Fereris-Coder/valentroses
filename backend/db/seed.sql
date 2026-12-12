-- Datos de ejemplo para desarrollo (no son datos reales de la finca)
INSERT INTO plagas (codigo, nombre) VALUES
  ('ACAROS', 'Ácaros'),
  ('TRIPS', 'Trips'),
  ('BOTRITIS', 'Botritis')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO bloques (codigo, nombre) VALUES ('B01', 'Bloque 1'), ('B02', 'Bloque 2')
ON CONFLICT (codigo) DO NOTHING;

-- 2 bloques x 2 naves x 3 camas x 4 cuadros = 48 cuadros
INSERT INTO naves (bloque_id, codigo)
SELECT b.id, 'N' || n FROM bloques b, generate_series(1, 2) n
ON CONFLICT DO NOTHING;

INSERT INTO camas (nave_id, codigo)
SELECT nv.id, 'C' || lpad(c::text, 2, '0') FROM naves nv, generate_series(1, 3) c
ON CONFLICT DO NOTHING;

INSERT INTO cuadros (cama_id, codigo)
SELECT cm.id, 'Q' || q FROM camas cm, generate_series(1, 4) q
ON CONFLICT DO NOTHING;
