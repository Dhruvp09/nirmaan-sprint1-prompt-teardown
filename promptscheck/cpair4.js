const { Client } = require('pg');

async function testConnection() {
    const client = new Client({
        host: process.env.PGHOST,
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE,
        connectionTimeoutMillis: 5000
    });

    try {
        await client.connect();

        const result = await client.query(
            'SELECT current_user, current_database(), version()'
        );

        console.log('PostgreSQL connection successful');
        console.log(result.rows[0]);
    } catch (error) {
        console.error('Connection failed:', error.message);
    } finally {
        await client.end().catch(() => {});
    }
}

testConnection();