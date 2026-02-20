/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('certificates', (t) => {
    t.string('id', 36).primary(); // UUID public for verification
    t.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.timestamp('issued_at').notNullable();
    t.json('metadata'); // e.g. skills, grade
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('certificates');
}
