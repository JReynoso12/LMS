/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('payments', (t) => {
    t.string('id', 36).primary();
    t.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.string('creator_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.integer('amount').notNullable(); // cents
    t.string('currency', 3).notNullable().defaultTo('usd');
    t.integer('platform_fee').notNullable().defaultTo(0); // cents
    t.integer('creator_payout').notNullable().defaultTo(0); // cents
    t.string('status', 20).notNullable().defaultTo('pending'); // pending, completed, refunded, failed
    t.string('stripe_payment_intent_id', 255);
    t.string('enrollment_id', 36).references('id').inTable('enrollments').onDelete('SET NULL');
    t.string('payout_id', 36); // when creator payout is made
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('payments');
}
