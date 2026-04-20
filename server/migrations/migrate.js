require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mysql = require('mysql2/promise');

async function migrate() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || 'root',
    multipleStatements: true,
  });

  console.log('✅ Connected to MySQL');

  // Create database
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'study_assistant'}\``);
  await conn.query(`USE \`${process.env.DB_NAME || 'study_assistant'}\``);
  console.log('✅ Database ready');

  // Users
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            VARCHAR(36)  PRIMARY KEY,
      name          VARCHAR(255) NOT NULL,
      email         VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      avatar_url    VARCHAR(512),
      created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ users table ready');

  // Tasks
  await conn.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id                VARCHAR(36)  PRIMARY KEY,
      user_id           VARCHAR(36)  NOT NULL,
      title             VARCHAR(500) NOT NULL,
      description       TEXT,
      subject           VARCHAR(100) DEFAULT 'Other',
      priority          ENUM('low','medium','high') DEFAULT 'medium',
      status            ENUM('pending','in-progress','completed','missed') DEFAULT 'pending',
      due_date          DATE,
      calendar_event_id VARCHAR(255),
      created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_user_due (user_id, due_date),
      INDEX idx_user_status (user_id, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ tasks table ready');

  // Habits
  await conn.query(`
    CREATE TABLE IF NOT EXISTS habits (
      id              VARCHAR(36)  PRIMARY KEY,
      user_id         VARCHAR(36)  NOT NULL,
      name            VARCHAR(255) NOT NULL,
      target_minutes  INT          DEFAULT 30,
      color           VARCHAR(20)  DEFAULT '#7c3aed',
      created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ habits table ready');

  // Habit check-ins
  await conn.query(`
    CREATE TABLE IF NOT EXISTS habit_checkins (
      id         VARCHAR(36) PRIMARY KEY,
      habit_id   VARCHAR(36) NOT NULL,
      user_id    VARCHAR(36) NOT NULL,
      checked_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
      INDEX idx_habit_date (habit_id, checked_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ habit_checkins table ready');

  // Study sessions
  await conn.query(`
    CREATE TABLE IF NOT EXISTS study_sessions (
      id               VARCHAR(36)  PRIMARY KEY,
      user_id          VARCHAR(36)  NOT NULL,
      subject          VARCHAR(100) DEFAULT 'General',
      started_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      ended_at         TIMESTAMP    NULL,
      duration_minutes INT          DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_user_date (user_id, started_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ study_sessions table ready');

  // Insert demo user
  const bcrypt = require('bcryptjs');
  const { v4: uuidv4 } = require('uuid');
  const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', ['demo@studyai.com']);
  if (!existing.length) {
    const hash = await bcrypt.hash('demo123', 12);
    const id   = uuidv4();
    await conn.query(
      'INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)',
      [id, 'Demo Student', 'demo@studyai.com', hash]
    );
    console.log('✅ Demo user created: demo@studyai.com / demo123');
  } else {
    console.log('ℹ️  Demo user already exists');
  }

  await conn.end();
  console.log('\n🎉 Migration complete! Your database is ready.\n');
}

migrate().catch(err => {
  console.error('\n❌ Migration failed:', err.message);
  console.error('Make sure MySQL is running and credentials in .env are correct.\n');
  process.exit(1);
});
