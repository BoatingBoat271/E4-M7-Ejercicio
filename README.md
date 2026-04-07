# E4-M7 Ejercicio

Transaccion de transferencia bancaria segura con Node.js y PostgreSQL.

## Requisitos
- PostgreSQL en ejecucion.
- Variables de entorno:
  - PGHOST
  - PGPORT
  - PGUSER
  - PGPASSWORD
  - PGDATABASE

## Preparacion de tabla
Ejecuta el SQL de setup:
- setup_cuentas.sql

## Ejecutar
```bash
npm install
npm run transferencia
```

El script prueba:
1. Transferencia exitosa (1 -> 2, 100.00).
2. Transferencia con saldo insuficiente (2 -> 1, 700.00) con rollback.
