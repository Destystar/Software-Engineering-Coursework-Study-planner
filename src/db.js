require('dotenv').config();
const { Pool } = require('pg');

const password = process.env.PGPASSWORD;
if (password == null || String(password).length === 0) {
  throw new Error(
    'Missing PGPASSWORD. Create a .env file next to package.json (copy .env.example) and set PGHOST, PGPORT, PGDATABASE, PGUSER, and PGPASSWORD for your PostgreSQL server.'
  );
}

const pool = new Pool({
  password: String(password),
  options: '-c search_path=flamingo,public,extensions',
});

pool.connect(err => {
    console.log('Starting postgres Connection') // Enables easier debugging indication for the database throwing errors
    if (err) { throw err };
    console.log('Connected to postgres database');
});

module.exports = pool;
