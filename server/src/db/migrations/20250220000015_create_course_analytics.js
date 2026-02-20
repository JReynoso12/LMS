/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('course_analytics', (t) => {
    t.string('id', 36).primary();
    t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.date('date').notNullable();
    t.integer('enrollments').notNullable().defaultTo(0);
    t.integer('completions').notNullable().defaultTo(0);
    t.integer('revenue_cents').notNullable().defaultTo(0);
    t.integer('creator_payout_cents').notNullable().defaultTo(0);
    t.timestamps(true, true);
    t.unique(['course_id', 'date']);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('course_analytics');
}
