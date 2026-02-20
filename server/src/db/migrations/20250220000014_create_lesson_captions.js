/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('lesson_captions', (t) => {
    t.string('id', 36).primary();
    t.string('lesson_id', 36).notNullable().references('id').inTable('lessons').onDelete('CASCADE');
    t.string('language', 10).notNullable().defaultTo('en'); // en, es, etc.
    t.string('url', 2048); // S3/VTT URL
    t.text('content'); // or inline VTT text
    t.timestamps(true, true);
    t.unique(['lesson_id', 'language']);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('lesson_captions');
}
