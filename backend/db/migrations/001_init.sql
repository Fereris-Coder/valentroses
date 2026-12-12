-- ValentRoses: esquema inicial
-- Jerarquía física de la finca: bloque > nave > cama > cuadro

CREATE TABLE IF NOT EXISTS usuarios (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(120) NOT NULL UNIQUE,
  nombre        VARCHAR(120) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  rol           VARCHAR(20)  NOT NULL CHECK (rol IN ('monitoreador', 'supervisor', 'administrador')),
  activo        BOOLEAN      NOT NULL DEFAULT TRUE,
  creado_en     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bloques (
  id     SERIAL PRIMARY KEY,
  codigo VARCHAR(10) NOT NULL UNIQUE,
  nombre VARCHAR(60) NOT NULL
);

CREATE TABLE IF NOT EXISTS naves (
  id        SERIAL PRIMARY KEY,
  bloque_id INTEGER NOT NULL REFERENCES bloques(id),
  codigo    VARCHAR(10) NOT NULL,
  UNIQUE (bloque_id, codigo)
);

CREATE TABLE IF NOT EXISTS camas (
  id      SERIAL PRIMARY KEY,
  nave_id INTEGER NOT NULL REFERENCES naves(id),
  codigo  VARCHAR(10) NOT NULL,
  UNIQUE (nave_id, codigo)
);

CREATE TABLE IF NOT EXISTS cuadros (
  id      SERIAL PRIMARY KEY,
  cama_id INTEGER NOT NULL REFERENCES camas(id),
  codigo  VARCHAR(10) NOT NULL,
  UNIQUE (cama_id, codigo)
);

CREATE TABLE IF NOT EXISTS plagas (
  id     SERIAL PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(60) NOT NULL
);

-- El id lo genera el teléfono (UUID) para que reenviar un lote no duplique registros.
CREATE TABLE IF NOT EXISTS inspecciones (
  id             UUID PRIMARY KEY,
  cuadro_id      INTEGER NOT NULL REFERENCES cuadros(id),
  plaga_id       INTEGER NOT NULL REFERENCES plagas(id),
  nivel          SMALLINT NOT NULL CHECK (nivel BETWEEN 0 AND 4),
  latitud        DOUBLE PRECISION NOT NULL CHECK (latitud BETWEEN -90 AND 90),
  longitud       DOUBLE PRECISION NOT NULL CHECK (longitud BETWEEN -180 AND 180),
  observacion    VARCHAR(500),
  registrado_en  TIMESTAMPTZ NOT NULL,
  sincronizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  usuario_id     INTEGER NOT NULL REFERENCES usuarios(id)
);

CREATE INDEX IF NOT EXISTS idx_inspecciones_registrado ON inspecciones (registrado_en DESC);
CREATE INDEX IF NOT EXISTS idx_inspecciones_cuadro ON inspecciones (cuadro_id);

CREATE TABLE IF NOT EXISTS auditoria (
  id         BIGSERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id),
  accion     VARCHAR(40) NOT NULL,
  detalle    JSONB,
  ip         VARCHAR(64),
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
