CREATE DATABASE IF NOT EXISTS instituto
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE instituto;

CREATE TABLE IF NOT EXISTS ALUMNO (
  cod_alumno INT AUTO_INCREMENT PRIMARY KEY,
  nom_alumno VARCHAR(100) NOT NULL,
  edad_alumno TINYINT UNSIGNED NOT NULL,
  correo_alumno VARCHAR(120) UNIQUE,
  fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_edad_alumno CHECK (edad_alumno BETWEEN 1 AND 120)
);

INSERT INTO ALUMNO (nom_alumno, edad_alumno, correo_alumno)
VALUES
  ('Ana Torres', 20, 'ana.torres@example.com'),
  ('Luis Mendoza', 22, 'luis.mendoza@example.com'),
  ('María Quispe', 19, 'maria.quispe@example.com');
