import pg from 'pg';
const { Client } = pg;

const hosts = [
  'db.gzgordpqpvdxrmjoslka.supabase.co',
  'db.gzgordpqpvdxrmjoslka.supabase.net',
  'aws-0-us-east-1.pooler.supabase.com',
  'node-0-ap-southeast-1.pooler.supabase.com'
];

async function test() {
  for (const host of hosts) {
    console.log(`Testing ${host}...`);
    const client = new Client({
      host,
      port: 5432,
      user: 'postgres',
      password: '5.cuLVzT5&.QMU5',
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 5000
    });
    try {
      await client.connect();
      console.log(`Success with ${host}!`);
      await client.end();
      return;
    } catch (err) {
      console.log(`Failed with ${host}: ${err.message}`);
    }
  }
}

test();
