import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool;

export const initDatabase = async () => {
  try {
    let dbUri = process.env.DATABASE_URL || 'mysql://root:SQLAdmin@localhost/htdb';
    
    // Fix: Remove SQLAlchemy specific adapter prefixes (e.g., mysql+pymysql://)
    if (dbUri.startsWith('mysql+pymysql://')) {
      dbUri = dbUri.replace('mysql+pymysql://', 'mysql://');
    }

    pool = mysql.createPool({
      uri: dbUri,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    console.log('✅ MySQL Database connected successfully');

    // Create required tables if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schedule_tokens (
        token VARCHAR(64) PRIMARY KEY,
        lead_id VARCHAR(64),
        lead_data JSON,
        expires_at DATETIME NOT NULL,
        used BOOLEAN DEFAULT FALSE,
        used_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS booked_slots (
        id INT AUTO_INCREMENT PRIMARY KEY,
        date VARCHAR(10) NOT NULL,
        time VARCHAR(15) NOT NULL,
        lead_id VARCHAR(64),
        name VARCHAR(255),
        email VARCHAR(255),
        booked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_slot (date, time)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS jobroles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        type VARCHAR(100) NOT NULL,
        location VARCHAR(100) NOT NULL DEFAULT 'Remote',
        description TEXT NOT NULL,
        tags JSON NOT NULL DEFAULT ('[]'),
        is_active BOOLEAN DEFAULT TRUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Seed default roles if table is empty
    const [existing] = await pool.query('SELECT COUNT(*) AS count FROM jobroles');
    if (existing[0].count === 0) {
      await pool.query(`
        INSERT INTO jobroles (title, type, location, description, tags) VALUES
        (
          'Senior AI/ML Engineer',
          'Full-Time',
          'Remote',
          'We are looking for a senior engineer with strong Python and ML foundations to work on production AI systems in life sciences. You will design and build LLM-powered applications, RAG pipelines, and agent frameworks that serve real users in regulated environments. Familiarity with GxP or validated systems is a strong differentiator, but deep ML and engineering skills are the starting point.',
          '["Python","LLMs","RAG","MLOps","Azure/AWS/GCP"]'
        ),
        (
          'LIMS Implementation Consultant',
          'Full-Time or Contract',
          'Remote',
          'We are hiring consultants with hands-on LIMS implementation experience to work with pharmaceutical, biotech, and CRO clients. You will lead requirements gathering, system configuration, validation planning, and go-live support. Prior experience with platforms such as LabVantage, STARLIMS, or LabWare is valued, as is familiarity with CSV/CSA and GxP compliance obligations.',
          '["LIMS","eQMS","CSV/CSA","GxP","GAMP 5"]'
        ),
        (
          'Validation Engineer (CSA/CSV)',
          'Full-Time or Contract',
          'Remote',
          'We are looking for validation engineers with experience in computer system validation and computer software assurance within regulated life science environments. You will support clients through validation lifecycle activities including risk assessments, test script authoring, IQ/OQ/PQ execution, and summary report preparation. Familiarity with FDA 21 CFR Part 11, EU Annex 11, and GAMP 5 is expected.',
          '["CSV","CSA","GAMP 5","21 CFR Part 11","IQ/OQ/PQ"]'
        ),
        (
          'AI Solutions Architect   Life Sciences',
          'Full-Time',
          'Remote',
          'We are hiring an AI Solutions Architect to work closely with clients and our delivery team on scoping, designing, and overseeing the implementation of AI systems in life sciences. You will translate complex domain problems into technical architectures, define integration patterns, and guide engineering teams through delivery. A background that combines AI/ML depth with understanding of regulated industry workflows is essential.',
          '["AI Architecture","LLMs","Cloud","Life Sciences","Solution Design"]'
        )
      `);
      console.log('✅ Default job roles seeded');
    }

    console.log('✅ Database tables initialized');

  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

export const db = {
  query: (sql, params) => pool.query(sql, params),
  execute: (sql, params) => pool.execute(sql, params),
  getPool: () => pool
};

export default db;
