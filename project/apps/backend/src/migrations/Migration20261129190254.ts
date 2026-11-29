import { Migration } from '@mikro-orm/migrations';

export class Migration20261129190254 extends Migration {

  override name = 'Migration20261129190254';

  override up(): void | Promise<void> {
    this.addSql(`create table "rune_text" ("id" uuid not null default gen_random_uuid(), "text" text not null, "embedding" vector(768) not null, "rune_id" uuid not null, primary key ("id"));`);
    this.addSql(`create index "rune_text_rune_id_index" on "rune_text" ("rune_id");`);

    this.addSql(`alter table "rune" add "body" varchar(255) not null;`);
    this.addSql(`alter table "rune" rename column "name" to "title";`);

    this.addSql(`alter table "rune_text" add constraint "rune_text_rune_id_foreign" foreign key ("rune_id") references "rune" ("id") on delete cascade;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "rune_text" cascade;`);

    this.addSql(`alter table "rune" drop column "body";`);
    this.addSql(`alter table "rune" rename column "title" to "name";`);
  }

}
