-- Crear tabla de cuentas para el ejercicio E4-M7
CREATE TABLE IF NOT EXISTS cuentas (
    id SERIAL PRIMARY KEY,
    titular VARCHAR(100) NOT NULL,
    saldo DECIMAL(10, 2) CHECK (saldo >= 0)
);

-- Limpiar datos anteriores para dejar un estado reproducible
TRUNCATE TABLE cuentas RESTART IDENTITY;

-- Insertar cuentas de prueba
INSERT INTO cuentas (titular, saldo) VALUES
('Juan Perez', 1000.00),
('Maria Lopez', 500.00);

-- Verificar estado inicial
SELECT id, titular, saldo FROM cuentas ORDER BY id;
