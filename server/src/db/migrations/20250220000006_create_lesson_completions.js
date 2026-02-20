/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('lesson_completions', (t) => {
    t.string('id', 36).primary();
    t.string('enrollment_id', 36).notNullable().references('id').inTable('enrollments').onDelete('CASCADE');
    t.string('lesson_id', 36).notNullable().references('id').inTable('lessons').onDelete('CASCADE');
    t.timestamp('completed_at').notNullable();
    t.unique(['enrollment_id', 'lesson_id']);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('lesson_completions');
}
