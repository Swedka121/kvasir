import { Migration } from '@mikro-orm/migrations';

export class Migration20261130194955 extends Migration {

  override name = 'Migration20261130194955';

  override up(): void | Promise<void> {
    this.addSql(`alter table "rune_test" add "status" text not null default 'pending', add "error_message" text null, add "processing_stage" varchar(255) null, add "processing_current" int null, add "processing_total" int null, add "processing_message" text null;`);
    this.addSql(`alter table "rune_test" add constraint "rune_test_status_check" check ("status" in ('pending', 'processing', 'completed', 'failed'));`);

    this.addSql(`alter table "rune_image" add "summary" text not null default '';`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "rune_image" drop column "summary";`);

    this.addSql(`alter table "rune_test" drop constraint "rune_test_status_check";`);
    this.addSql(`alter table "rune_test" drop column "status", drop column "error_message", drop column "processing_stage", drop column "processing_current", drop column "processing_total", drop column "processing_message";`);
  }

}
