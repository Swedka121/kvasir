import { Migration } from '@mikro-orm/migrations';

export class Migration20261130180951 extends Migration {

  override name = 'Migration20261130180951';

  override up(): void | Promise<void> {
    this.addSql(`alter table "tom" add "processing_status" text not null default 'pending', add "processing_stage" varchar(255) null, add "processing_current" int null, add "processing_total" int null, add "processing_message" text null;`);
    this.addSql(`alter table "tom" add constraint "tom_processing_status_check" check ("processing_status" in ('pending', 'processing', 'completed'));`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "tom" drop constraint "tom_processing_status_check";`);
    this.addSql(`alter table "tom" drop column "processing_status", drop column "processing_stage", drop column "processing_current", drop column "processing_total", drop column "processing_message";`);
  }

}
