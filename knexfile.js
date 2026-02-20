/** @type { import("knex").Knex.Config } */
export default {
  development: {
    client: 'better-sqlite3',
    connection: {
      filename: './data/dev.sqlite3',
    },
    useNullAsDefault: true,
    migrations: {
      directory: './server/src/db/migrations',
      tableName: 'knex_migrations',
    },
  },
  production: {
    client: 'pg',
    connection: process.env.DATABASE_URL,
    pool: { min: 2, max: 10 },
    migrations: {
      directory: './server/src/db/migrations',
      tableName: 'knex_migrations',
    },
  },
};
