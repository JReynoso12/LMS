/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('users', (t) => {
    t.string('id', 36).primary();
    t.string('email').notNullable().unique();
    t.string('password_hash').notNullable();
    t.string('name').notNullable();
    t.string('avatar_url');
    t.string('role', 20).notNullable().defaultTo('student'); // admin, creator, student
    t.string('stripe_customer_id');
    t.string('stripe_account_id');
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('users');
}
