/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('enrollments', (t) => {
    t.string('id', 36).primary();
    t.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.string('status', 20).notNullable().defaultTo('active'); // active, expired, cancelled
    t.timestamp('completed_at');
    t.timestamp('expires_at'); // for subscription-based access
    t.timestamps(true, true);
    t.unique(['user_id', 'course_id']);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('enrollments');
}
