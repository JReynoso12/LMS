/** @param { import("knex").Knex } knex */
export function up(knex) {
  return knex.schema.createTable('courses', (t) => {
    t.string('id', 36).primary();
    t.string('creator_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('title').notNullable();
    t.string('slug').notNullable();
    t.text('description');
    t.string('thumbnail_url');
    t.string('pricing_type', 20).notNullable().defaultTo('free'); // free, one_time, subscription
    t.decimal('price', 10, 2).defaultTo(0);
    t.string('currency', 3).defaultTo('USD');
    t.string('subscription_interval', 20); // monthly, yearly
    t.string('status', 20).notNullable().defaultTo('draft'); // draft, published, archived
    t.timestamp('published_at');
    t.timestamps(true, true);
    t.unique(['creator_id', 'slug']);
  });
}

/** @param { import("knex").Knex } knex */
export function down(knex) {
  return knex.schema.dropTableIfExists('courses');
}
