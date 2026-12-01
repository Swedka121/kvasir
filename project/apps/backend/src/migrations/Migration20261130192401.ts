import { Migration } from '@mikro-orm/migrations';

export class Migration20261130192401 extends Migration {

  override name = 'Migration20261130192401';

  override up(): void | Promise<void> {
    this.addSql(`create table "rune_test" ("id" uuid not null default gen_random_uuid(), "title" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "rune_id_id" uuid not null, primary key ("id"));`);
    this.addSql(`create index "rune_test_rune_id_id_index" on "rune_test" ("rune_id_id");`);

    this.addSql(`create table "rune_test_question" ("id" uuid not null default gen_random_uuid(), "question" text not null, "type" text not null, "answer" jsonb not null, "open" boolean not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "rune_test_id_id" uuid not null, primary key ("id"));`);
    this.addSql(`create index "rune_test_question_rune_test_id_id_index" on "rune_test_question" ("rune_test_id_id");`);

    this.addSql(`alter table "rune_test" add constraint "rune_test_rune_id_id_foreign" foreign key ("rune_id_id") references "rune" ("id") on delete cascade;`);

    this.addSql(`alter table "rune_test_question" add constraint "rune_test_question_rune_test_id_id_foreign" foreign key ("rune_test_id_id") references "rune_test" ("id") on delete cascade;`);
    this.addSql(`alter table "rune_test_question" add constraint "rune_test_question_type_check" check ("type" in ('true_false', 'single_choice'));`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "rune_test_question" drop constraint "rune_test_question_rune_test_id_id_foreign";`);

    this.addSql(`drop table if exists "rune_test" cascade;`);
    this.addSql(`drop table if exists "rune_test_question" cascade;`);
  }

}
