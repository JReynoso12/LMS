/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema
    .createTable('skills', (t) => {
      t.string('id', 36).primary();
      t.string('name').notNullable();
      t.string('slug').notNullable().unique();
      t.text('description');
      t.timestamps(true, true);
    })
    .then(() =>
      knex.schema.createTable('course_skills', (t) => {
        t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
        t.string('skill_id', 36).notNullable().references('id').inTable('skills').onDelete('CASCADE');
        t.primary(['course_id', 'skill_id']);
      })
    )
    .then(() =>
      knex.schema.createTable('user_skill_badges', (t) => {
        t.string('id', 36).primary();
        t.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
        t.string('skill_id', 36).notNullable().references('id').inTable('skills').onDelete('CASCADE');
        t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
        t.string('certificate_id', 36).references('id').inTable('certificates').onDelete('SET NULL');
        t.timestamp('earned_at').notNullable();
      })
    );
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema
    .dropTableIfExists('user_skill_badges')
    .then(() => knex.schema.dropTableIfExists('course_skills'))
    .then(() => knex.schema.dropTableIfExists('skills'));
}
