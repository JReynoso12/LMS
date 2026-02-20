/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('quizzes', (t) => {
    t.string('id', 36).primary();
    t.string('lesson_id', 36).references('id').inTable('lessons').onDelete('CASCADE');
    t.string('course_id', 36).references('id').inTable('courses').onDelete('CASCADE');
    t.string('title').notNullable();
    t.integer('passing_score').notNullable().defaultTo(70); // percentage
    t.boolean('required_to_complete').notNullable().defaultTo(false);
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('quizzes');
}
