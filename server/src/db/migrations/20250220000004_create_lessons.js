/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('lessons', (t) => {
    t.string('id', 36).primary();
    t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.string('section_id', 36).references('id').inTable('sections').onDelete('SET NULL');
    t.string('title').notNullable();
    t.string('slug').notNullable();
    t.string('type', 20).notNullable(); // video, pdf, text, embed
    t.string('content_url', 2048); // video/PDF URL or embed id
    t.text('body'); // rich text for type=text
    t.integer('duration_minutes').defaultTo(0);
    t.integer('sort_order').notNullable().defaultTo(0);
    t.timestamps(true, true);
    t.unique(['course_id', 'slug']);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('lessons');
}
