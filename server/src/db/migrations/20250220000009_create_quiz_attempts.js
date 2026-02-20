/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('quiz_attempts', (t) => {
    t.string('id', 36).primary();
    t.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('quiz_id', 36).notNullable().references('id').inTable('quizzes').onDelete('CASCADE');
    t.integer('score').notNullable(); // percentage
    t.boolean('passed').notNullable();
    t.json('answers'); // { questionId: optionId or optionIds }
    t.timestamp('completed_at').notNullable();
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('quiz_attempts');
}
