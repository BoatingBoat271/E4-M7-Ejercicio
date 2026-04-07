const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'biblioteca',
  password: process.env.PGPASSWORD,
  port: Number(process.env.PGPORT) || 5432,
});

async function mostrarSaldos() {
  const { rows } = await pool.query('SELECT id, titular, saldo FROM cuentas ORDER BY id');
  console.log('Saldos actuales:');
  rows.forEach((cuenta) => {
    console.log(`- ${cuenta.id} | ${cuenta.titular} | saldo: ${cuenta.saldo}`);
  });
}

async function obtenerSaldo(cuentaId) {
  const { rows } = await pool.query('SELECT saldo FROM cuentas WHERE id = $1', [cuentaId]);

  if (rows.length === 0) {
    throw new Error(`No existe la cuenta con id ${cuentaId}`);
  }

  return Number(rows[0].saldo);
}

async function realizarTransferencia(cuentaOrigenId, cuentaDestinoId, monto) {
  let client;

  try {
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new Error('El monto debe ser un número mayor a 0');
    }

    if (cuentaOrigenId === cuentaDestinoId) {
      throw new Error('La cuenta de origen y destino deben ser diferentes');
    }

    client = await pool.connect();

    await client.query('BEGIN');

    const debito = await client.query(
      'UPDATE cuentas SET saldo = saldo - $1 WHERE id = $2 RETURNING id, titular, saldo',
      [monto, cuentaOrigenId]
    );

    if (debito.rowCount === 0) {
      throw new Error(`No existe la cuenta de origen con id ${cuentaOrigenId}`);
    }

    const credito = await client.query(
      'UPDATE cuentas SET saldo = saldo + $1 WHERE id = $2 RETURNING id, titular, saldo',
      [monto, cuentaDestinoId]
    );

    if (credito.rowCount === 0) {
      throw new Error(`No existe la cuenta de destino con id ${cuentaDestinoId}`);
    }

    await client.query('COMMIT');
    console.log(
      `Transferencia exitosa: $${monto} desde cuenta ${cuentaOrigenId} hacia cuenta ${cuentaDestinoId}`
    );
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Error al intentar ROLLBACK:', rollbackError.message);
      }
    }

    console.error('Error en la transferencia. Se revirtió la transacción.');
    console.error('Detalle:', error.message);
  } finally {
    if (client) {
      client.release();
    }
  }
}

async function main() {
  try {
    await mostrarSaldos();

    console.log('\nCaso 1: transferencia exitosa (1 -> 2, 100.00)');
    await realizarTransferencia(1, 2, 100.0);
    await mostrarSaldos();

    const saldoCuenta2 = await obtenerSaldo(2);
    const montoInsuficiente = saldoCuenta2 + 1;

    console.log(
      `\nCaso 2: transferencia con saldo insuficiente (2 -> 1, ${montoInsuficiente.toFixed(2)})`
    );
    await realizarTransferencia(2, 1, montoInsuficiente);
    await mostrarSaldos();
  } catch (error) {
    console.error('Error en ejecución principal:', error.message);
  } finally {
    await pool.end();
  }
}

main();
