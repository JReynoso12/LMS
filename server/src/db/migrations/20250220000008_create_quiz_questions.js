/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('quiz_questions', (t) => {
    t.string('id', 36).primary();
    t.string('quiz_id', 36).notNullable().references('id').inTable('quizzes').onDelete('CASCADE');
    t.string('type', 30).notNullable(); // multiple_choice, true_false
    t.text('question_text').notNullable();
    t.integer('sort_order').notNullable().defaultTo(0);
    t.json('options'); // [{ id, text, isCorrect }]
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('quiz_questions');
}
