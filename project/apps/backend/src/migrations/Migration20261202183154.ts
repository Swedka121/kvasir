import { Migration } from '@mikro-orm/migrations';

export class Migration20261202183154 extends Migration {

  override name = 'Migration20261202183154';

  override up(): void | Promise<void> {
    this.addSql(`create table "job" ("id" uuid not null default gen_random_uuid(), "status" text not null default 'pending', "error_message" text null, "processing_stage" varchar(255) null, "processing_current" int null, "processing_total" int null, "processing_message" text null, "user_id_id" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "job_user_id_id_index" on "job" ("user_id_id");`);

    this.addSql(`alter table "tom" drop constraint "tom_processing_status_check";`);
    this.addSql(`alter table "tom" drop column "processing_current", drop column "processing_message", drop column "processing_stage", drop column "processing_status", drop column "processing_total";`);
    this.addSql(`alter table "tom" add "job_id_id" uuid null;`);
    this.addSql(`alter table "tom" add constraint "tom_job_id_id_foreign" foreign key ("job_id_id") references "job" ("id") on delete set null;`);
    this.addSql(`alter table "tom" add constraint "tom_job_id_id_unique" unique ("job_id_id");`);

    this.addSql(`alter table "rune_test" drop constraint "rune_test_status_check";`);
    this.addSql(`alter table "rune_test" drop column "processing_current", drop column "processing_message", drop column "processing_stage", drop column "processing_total", drop column "status";`);
    this.addSql(`alter table "rune_test" add "job_id_id" uuid null;`);
    this.addSql(`alter table "rune_test" add constraint "rune_test_job_id_id_foreign" foreign key ("job_id_id") references "job" ("id") on delete set null;`);
    this.addSql(`alter table "rune_test" add constraint "rune_test_job_id_id_unique" unique ("job_id_id");`);

    this.addSql(`alter table "job" add constraint "job_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);
    this.addSql(`alter table "job" add constraint "job_status_check" check ("status" in ('pending', 'processing', 'completed', 'failed'));`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "tom" drop constraint "tom_job_id_id_foreign";`);
    this.addSql(`alter table "rune_test" drop constraint "rune_test_job_id_id_foreign";`);

    this.addSql(`drop table if exists "job" cascade;`);

    this.addSql(`alter table "rune_test" drop constraint "rune_test_job_id_id_unique";`);
    this.addSql(`alter table "rune_test" drop column "job_id_id";`);
    this.addSql(`alter table "rune_test" add "processing_current" int null, add "processing_message" text null, add "processing_stage" varchar(255) null, add "processing_total" int null, add "status" text not null default 'pending';`);
    this.addSql(`alter table "rune_test" add constraint "rune_test_status_check" check ("status" in ('pending', 'processing', 'completed', 'failed'));`);

    this.addSql(`alter table "tom" drop constraint "tom_job_id_id_unique";`);
    this.addSql(`alter table "tom" drop column "job_id_id";`);
    this.addSql(`alter table "tom" add "processing_current" int null, add "processing_message" text null, add "processing_stage" varchar(255) null, add "processing_status" text not null default 'pending', add "processing_total" int null;`);
    this.addSql(`alter table "tom" add constraint "tom_processing_status_check" check ("processing_status" in ('pending', 'processing', 'completed'));`);
  }

}
