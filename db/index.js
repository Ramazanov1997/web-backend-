const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const initDb = async () => {
    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL is not set. Create a file named .env in the project folder (copy .env.example to .env) and fill in your PostgreSQL connection string.');
    }
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(sql);
};

module.exports = { pool, initDb };
