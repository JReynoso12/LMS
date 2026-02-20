/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('subscriptions', (t) => {
    t.string('id', 36).primary();
    t.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('course_id', 36).references('id').inTable('courses').onDelete('CASCADE');
    t.string('creator_id', 36).references('id').inTable('users').onDelete('CASCADE'); // for subscribe-to-creator
    t.string('plan_id', 36); // for platform subscription plans
    t.string('status', 20).notNullable(); // active, cancelled, past_due
    t.timestamp('current_period_end');
    t.string('stripe_subscription_id', 255);
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('subscriptions');
}
