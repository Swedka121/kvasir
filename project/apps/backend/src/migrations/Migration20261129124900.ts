import { Migration } from '@mikro-orm/migrations';

export class Migration20261129124900 extends Migration {
  override name = 'Migration20261129124900';

  override up(): void | Promise<void> {
    this.addSql(`create extension if not exists "vector";`);

    this.addSql(
      `create table "tom" ("id" uuid not null default gen_random_uuid(), "name" varchar(255) not null, "icon" varchar(255) not null, "finished" boolean not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "user_id_id" varchar(255) not null, primary key ("id"));`,
    );
    this.addSql(`create index "tom_user_id_id_index" on "tom" ("user_id_id");`);

    this.addSql(
      `create table "rune" ("id" uuid not null default gen_random_uuid(), "name" varchar(255) not null, "open" boolean not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "tom_id_id" uuid not null, primary key ("id"));`,
    );
    this.addSql(`create index "rune_tom_id_id_index" on "rune" ("tom_id_id");`);

    this.addSql(
      `alter table "tom" add constraint "tom_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`,
    );

    this.addSql(
      `alter table "rune" add constraint "rune_tom_id_id_foreign" foreign key ("tom_id_id") references "tom" ("id") on delete cascade;`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "rune" cascade;`);
    this.addSql(`drop table if exists "tom" cascade;`);
  }
}
