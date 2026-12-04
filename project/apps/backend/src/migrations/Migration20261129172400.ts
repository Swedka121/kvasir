import { Migration } from '@mikro-orm/migrations';

export class Migration20261129172400 extends Migration {
  override name = 'Migration20261129172400';

  override up(): void | Promise<void> {
    this.addSql(
      `create table "rune_image" ("id" uuid not null default gen_random_uuid(), "image_link" text not null, "embedding" vector(768) not null, "rune_id" uuid not null, primary key ("id"));`,
    );
    this.addSql(
      `create index "rune_image_rune_id_index" on "rune_image" ("rune_id");`,
    );
    this.addSql(
      `alter table "rune_image" add constraint "rune_image_rune_id_foreign" foreign key ("rune_id") references "rune" ("id") on delete cascade;`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "rune_image" cascade;`);
  }
}
