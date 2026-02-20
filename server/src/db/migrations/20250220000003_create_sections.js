/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('sections', (t) => {
    t.string('id', 36).primary();
    t.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.string('title').notNullable();
    t.integer('sort_order').notNullable().defaultTo(0);
    t.timestamps(true, true);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('sections');
}
