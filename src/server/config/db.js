import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const dbUser = process.env.DB_USER || process.env.USER || 'eventro';
const dbPassword = process.env.DB_PASSWORD || undefined;
const dbHost = process.env.DB_HOST || '/var/run/postgresql';
const dbPort = process.env.DB_PORT || 5432;
const dbName = process.env.DB_NAME || 'handylink';

const poolConfig = {
  user: dbUser,
  host: dbHost,
  port: dbPort,
  database: dbName,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

if (dbPassword) {
  poolConfig.password = dbPassword;
}

const pool = new pg.Pool(poolConfig);

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
});

export default {
  query: (text, params) => pool.query(text, params),
  pool,
};
