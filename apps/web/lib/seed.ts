import { db, sql } from '@/lib/kysely'

// Three sample profiles (the template's three, renamed to people who do not
// exist, with avatars the app serves from public/avatars/), written by the
// page the first time it finds the table empty. Upstream also created the
// table here (`db.schema.createTable('profiles').ifNotExists()`) when the
// first select failed; that is the migrations' job now (packages/db, applied
// by db-migrate before the Worker serves), because two first requests racing
// through that DDL can both miss the table and one of them fails on Postgres's
// own catalog (`duplicate key value violates unique constraint
// "pg_type_typname_nsp_index"`). What is left is data, and it is safe to race:
// each insert is `ON CONFLICT (email) DO NOTHING` against the table's unique
// email, so any number of concurrent first requests leave exactly these three
// rows.
export async function seed() {
  const profiles = await Promise.all([
    sql`
          INSERT INTO profiles (name, email, image)
          VALUES ('Amara Okafor', 'amara@example.com', '/avatars/amara.svg')
          ON CONFLICT (email) DO NOTHING;
      `.execute(db),
    sql`
          INSERT INTO profiles (name, email, image)
          VALUES ('Kenji Watanabe', 'kenji@example.com', '/avatars/kenji.svg')
          ON CONFLICT (email) DO NOTHING;
      `.execute(db),
    sql`
          INSERT INTO profiles (name, email, image)
          VALUES ('Sofia Lindqvist', 'sofia@example.com', '/avatars/sofia.svg')
          ON CONFLICT (email) DO NOTHING;
      `.execute(db),
  ])
  console.log('Seeded database with 3 profiles')
  return {
    addUsers: profiles,
  }
}
