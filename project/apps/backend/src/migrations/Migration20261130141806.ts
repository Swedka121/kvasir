import { Migration } from '@mikro-orm/migrations';

export class Migration20261130141806 extends Migration {
  override name = 'Migration20261130141806';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "tom" alter column "icon" type text using ("icon"::text);`,
    );
    this.addSql(
      `alter table "tom" add constraint "tom_icon_check" check ("icon" in ('activity', 'alert-circle', 'arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'bell', 'bookmark', 'calendar', 'check', 'chevron-down', 'chevron-left', 'chevron-right', 'chevron-up', 'circle-help', 'clock', 'download', 'file', 'file-text', 'home', 'info', 'log-out', 'menu', 'plus', 'search', 'settings', 'trash-2', 'upload', 'user', 'x'));`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "tom" drop constraint "tom_icon_check";`);
    this.addSql(
      `alter table "tom" alter column "icon" type varchar(255) using ("icon"::varchar(255));`,
    );
  }
}
