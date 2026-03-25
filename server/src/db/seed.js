require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const agents = [
  { username: 'saalim', password: 'saalim123', display_name: 'Patrick Dias', twilio_identity: 'agent_patrick', twilio_phone_number: '' }, //Azekile
  { username: 'hassan', password: 'hassan123', display_name: 'Bryan Davis', twilio_identity: 'agent_bryan', twilio_phone_number: '' }, // Hassan
];

async function seed() {
  const client = await pool.connect();
  try {
    for (const a of agents) {
      const hash = await bcrypt.hash(a.password, 10);
      await client.query(
        `INSERT INTO agents (username, password_hash, display_name, twilio_identity, twilio_phone_number)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (username) DO UPDATE SET twilio_phone_number = EXCLUDED.twilio_phone_number`,
        [a.username, hash, a.display_name, a.twilio_identity, a.twilio_phone_number]
      );
      console.log(`  seeded: ${a.username}`);
    }
    console.log('Seed complete.');
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
