import { Migration } from '@mikro-orm/migrations';

export class Migration20261129193444 extends Migration {
  override name = 'Migration20261129193444';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "rune" alter column "body" type text using ("body"::text);`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `alter table "rune" alter column "body" type varchar(255) using ("body"::varchar(255));`,
    );
  }
}
