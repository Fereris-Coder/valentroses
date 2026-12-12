-- Rol de gerente: solo lectura de indicadores, listado y mapa (también sirve para docentes evaluadores)
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_rol_check;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_rol_check
  CHECK (rol IN ('monitoreador', 'supervisor', 'gerente', 'administrador'));
