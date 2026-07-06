#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

require('dotenv').config();

const rootDir = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
const shouldReset = args.has('--reset');
const shouldSeed = args.has('--seed');
const forceReset = args.has('--force-reset');
const showHelp = args.has('--help') || args.has('-h');
const isProduction = process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'production';

const dbName = process.env.DB_NAME || 'zakoinn';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || '3306';
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const mysqlBin = process.env.MYSQL_BIN || 'mysql';

function quoteIdentifier(identifier) {
  if (!/^[A-Za-z0-9_$]+$/.test(identifier)) {
    throw new Error('DB_NAME 只能包含字母、数字、下划线和 $');
  }

  return '`' + identifier.replace(/`/g, '``') + '`';
}

function readSql(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), 'utf8');
}

function buildPreflightSql() {
  return `
DELIMITER $$
DROP PROCEDURE IF EXISTS __zakoinn_init_preflight$$
CREATE PROCEDURE __zakoinn_init_preflight()
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'hotel_order'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'hotel_order'
      AND column_name = 'order_status'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = '检测到旧版数据库结构，生产初始化已中止。请先编写迁移脚本，开发环境可使用 npm run reset-db。';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'repair'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'repair'
      AND column_name = 'repair_status'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = '检测到旧版故障报修表结构，生产初始化已中止。请先编写迁移脚本，开发环境可使用 npm run reset-db。';
  END IF;
END$$
DELIMITER ;
CALL __zakoinn_init_preflight();
DROP PROCEDURE IF EXISTS __zakoinn_init_preflight;
`;
}

function buildSql() {
  const quotedDbName = quoteIdentifier(dbName);
  const chunks = [
    'SET NAMES utf8mb4;',
    shouldReset ? `DROP DATABASE IF EXISTS ${quotedDbName};` : '',
    `CREATE DATABASE IF NOT EXISTS ${quotedDbName} DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_0900_ai_ci;`,
    `USE ${quotedDbName};`,
    shouldReset ? '' : buildPreflightSql(),
    readSql('sql/schema.sql'),
    readSql('sql/triggers.sql'),
    readSql('sql/procedures.sql')
  ];

  if (shouldSeed) {
    chunks.push(readSql('sql/seed.sql'));
  }

  return chunks.filter(Boolean).join('\n\n') + '\n';
}

function assertSafeMode() {
  if (shouldReset && isProduction) {
    throw new Error('生产环境禁止重置数据库。请移除 --reset，改用 npm run db:init。');
  }

  if (shouldReset && !forceReset) {
    throw new Error('重置数据库会删除所有数据。开发环境如需重置，请使用 --force-reset。');
  }
}

function runMysql(sqlFilePath) {
  const mysqlArgs = [
    '--default-character-set=utf8mb4',
    '--host',
    dbHost,
    '--port',
    String(dbPort),
    '--user',
    dbUser
  ];

  const env = Object.assign({}, process.env);

  if (dbPassword) {
    env.MYSQL_PWD = dbPassword;
  }

  return spawnSync(mysqlBin, mysqlArgs, {
    cwd: rootDir,
    env,
    input: fs.readFileSync(sqlFilePath, 'utf8'),
    stdio: ['pipe', 'inherit', 'inherit']
  });
}

function main() {
  if (showHelp) {
    console.log('Usage:');
    console.log('  npm run db:init            # 幂等初始化结构，不写入种子数据');
    console.log('  npm run db:init:seed       # 幂等初始化结构，并写入可重复执行的种子数据');
    console.log('  npm run reset-db           # 开发环境重置数据库，会删除所有数据');
    console.log('');
    console.log('Options:');
    console.log('  --seed                     写入种子数据');
    console.log('  --reset --force-reset      删除并重建数据库，生产环境禁止');
    return;
  }

  assertSafeMode();

  const tempFilePath = path.join(os.tmpdir(), `zakoinn-db-init-${process.pid}.sql`);

  console.log('========================================');
  console.log(shouldReset ? 'ZakoInn database reset' : 'ZakoInn database init');
  console.log('========================================');
  console.log(`Database: ${dbName}`);
  console.log(`MySQL: ${dbUser}@${dbHost}:${dbPort}`);
  console.log(`Seed data: ${shouldSeed ? 'yes' : 'no'}`);

  try {
    fs.writeFileSync(tempFilePath, buildSql(), 'utf8');
    const result = runMysql(tempFilePath);

    if (result.status !== 0) {
      process.exit(result.status || 1);
    }

    console.log('');
    console.log('Database initialization finished.');
  } finally {
    if (fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
    }
  }
}

try {
  main();
} catch (error) {
  console.error('');
  console.error('Database initialization failed.');
  console.error(error.message);
  process.exit(1);
}
