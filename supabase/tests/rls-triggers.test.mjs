// Uji trigger & RLS memakai Postgres in-process (PGlite), tanpa Supabase.
// Pakai:  npm i -D @electric-sql/pglite  &&  node supabase/tests/rls-triggers.test.mjs . before|after
//   before = baseline schema.sql + rls.sql;  after = ditambah migrations/0004_enforce_rules_in_db.sql
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const proj = process.argv[2] ?? process.cwd();
const read = (p) => fs.readFileSync(`${proj}/${p}`, "utf8");

const STUBS = `
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb DEFAULT '{}'::jsonb);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
`;

const U = {
  admin: "00000000-0000-0000-0000-0000000000a1",
  tutor: "00000000-0000-0000-0000-0000000000b1",
  agta: "00000000-0000-0000-0000-0000000000c1",
  agta2: "00000000-0000-0000-0000-0000000000c2",
};

async function build(withMigration) {
  const db = new PGlite();
  await db.exec(STUBS);
  await db.exec(read("supabase/schema.sql").replace(/CREATE EXTENSION[^;]*;/g, ""));
  await db.exec(read("supabase/rls.sql"));
  if (withMigration) await db.exec(read("supabase/migrations/0004_enforce_rules_in_db.sql"));

  await db.exec(`
    INSERT INTO auth.users (id,email) VALUES ('${U.admin}','a@x.id');
    INSERT INTO public.admin (auth_user_id,nm_admin,usrnm) VALUES ('${U.admin}','Admin','admin1');
    INSERT INTO auth.users (id,email,raw_user_meta_data) VALUES
      ('${U.tutor}','t@x.id','{"role":"tutor","nm_tutor":"Tutor","kehlian":"DB"}'),
      ('${U.agta}','m@x.id','{"role":"anggota","nm_agta":"Mhs 1"}'),
      ('${U.agta2}','m2@x.id','{"role":"anggota","nm_agta":"Mhs 2"}');
  `);
  const q = async (sql) => (await db.query(sql)).rows;
  const tutorId = (await q(`select id_tutor from tutor`))[0].id_tutor;
  const adminId = (await q(`select id_admin from admin`))[0].id_admin;
  const agta = (await q(`select id_agta from anggota where auth_user_id='${U.agta}'`))[0].id_agta;
  const agta2 = (await q(`select id_agta from anggota where auth_user_id='${U.agta2}'`))[0].id_agta;
  const krsus = (await q(`insert into kursus (id_admin,id_tutor,nm_krsus) values ('${adminId}','${tutorId}','Basis Data') returning id_krsus`))[0].id_krsus;
  const tgsOpen = (await q(`insert into tugas (id_krsus,jdl_tgs,deadline) values ('${krsus}','Terbuka', now() + interval '7 days') returning id_tgs`))[0].id_tgs;
  const tgsClosed = (await q(`insert into tugas (id_krsus,jdl_tgs,deadline) values ('${krsus}','Lewat', now() - interval '1 day') returning id_tgs`))[0].id_tgs;
  const tgsOther = (await q(`insert into tugas (id_krsus,jdl_tgs,deadline) values ('${krsus}','Lain', now() + interval '3 days') returning id_tgs`))[0].id_tgs;
  await db.exec(`insert into mendaftar (id_agta,id_krsus) values ('${agta}','${krsus}'),('${agta2}','${krsus}')`);
  return { db, ids: { agta, agta2, tgsOpen, tgsClosed, tgsOther, krsus } };
}

// Jalankan SQL sebagai user tertentu (role authenticated + auth.uid() terisi). Mengembalikan "OK" atau pesan error.
async function as(db, uid, sql) {
  await db.exec(`SET ROLE authenticated; SELECT set_config('test.uid','${uid}',false);`);
  try {
    const r = await db.query(sql);
    return `OK${r.affectedRows !== undefined ? ` (${r.affectedRows} baris)` : ""}`;
  } catch (e) {
    return `DITOLAK: ${e.message}`;
  } finally {
    await db.exec(`RESET ROLE; SELECT set_config('test.uid','',false);`);
  }
}

async function scenarios(withMigration) {
  const out = [];
  const rec = (name, expect, got) => out.push({ name, expect, got });

  // 1. F-01: anggota nonaktif mengaktifkan dirinya sendiri
  {
    const { db } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.agta, `update anggota set status='aktif' where auth_user_id='${U.agta}' returning 1`);
    const after = (await db.query(`select status from anggota where auth_user_id='${U.agta}'`)).rows[0].status;
    rec("F-01 anggota nonaktif → aktif sendiri", "ditolak", `${r} [status akhir=${after}]`);
  }
  // 2. admin tetap boleh mengaktifkan
  {
    const { db } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.admin, `update anggota set status='aktif' where auth_user_id='${U.agta}' returning 1`);
    const after = (await db.query(`select status from anggota where auth_user_id='${U.agta}'`)).rows[0].status;
    rec("admin mengaktifkan anggota (regresi)", "boleh", `${r} [status akhir=${after}]`);
  }
  // 3. anggota ganti kategori
  {
    const { db } = await build(withMigration);
    const r = await as(db, U.agta, `update anggota set status='mahasiswa' where auth_user_id='${U.agta}'`);
    rec("anggota aktif → mahasiswa (regresi)", "boleh", r);
  }
  // 4. F-03: kumpul setelah deadline
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsClosed}','${ids.tgsClosed}/${ids.agta}/a.pdf')`);
    rec("F-03 insert jawaban setelah deadline", "ditolak", r);
  }
  // 5. kumpul normal
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    rec("insert jawaban normal (regresi)", "boleh", r);
  }
  // 6. F-05: path bukan miliknya
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta2}/punya-orang.pdf')`);
    rec("F-05 fl_jwbn menunjuk folder anggota lain", "ditolak", r);
  }
  // 7. F-04: ganti jawaban setelah dinilai
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn,nilai) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf', 80)`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set fl_jwbn='${ids.tgsOpen}/${ids.agta}/baru.pdf' where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    rec("F-04 ganti jawaban setelah dinilai", "ditolak", r);
  }
  // 8. ganti jawaban sebelum dinilai & sebelum deadline
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn,tgl_kmpl) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf', now() - interval '2 days')`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set fl_jwbn='${ids.tgsOpen}/${ids.agta}/baru.pdf' where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    const fresh = (await db.query(`select tgl_kmpl > now() - interval '1 minute' as fresh from mengumpulkan_tugas`)).rows[0].fresh;
    rec("ganti jawaban sebelum dinilai/deadline (regresi)", "boleh + tgl_kmpl diperbarui", `${r} [tgl_kmpl diperbarui=${fresh}]`);
  }
  // 9. ganti jawaban setelah deadline
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsClosed}','${ids.tgsClosed}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set fl_jwbn='${ids.tgsClosed}/${ids.agta}/baru.pdf' where id_agta='${ids.agta}' and id_tgs='${ids.tgsClosed}'`);
    rec("F-03 ganti jawaban setelah deadline", "ditolak", r);
  }
  // 10. tutor menilai setelah deadline
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsClosed}','${ids.tgsClosed}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.tutor, `update mengumpulkan_tugas set nilai=90 where id_agta='${ids.agta}' and id_tgs='${ids.tgsClosed}'`);
    const n = (await db.query(`select nilai from mengumpulkan_tugas`)).rows[0].nilai;
    rec("tutor menilai setelah deadline (regresi)", "boleh", `${r} [nilai=${n}]`);
  }
  // 11. tutor mencoba memindahkan pengumpulan ke anggota lain
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.tutor, `update mengumpulkan_tugas set id_agta='${ids.agta2}', nilai=100 where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    rec("tutor memindahkan pengumpulan ke anggota lain", "ditolak", r);
  }
  // 12. anggota memindahkan pengumpulan ke tugas lain
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set id_tgs='${ids.tgsOther}' where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    rec("anggota memindahkan pengumpulan ke tugas lain", "ditolak", r);
  }
  // 13. service role / tanpa sesi (verifikasi script, seed) tidak terhalang
  {
    const { db, ids } = await build(withMigration);
    let r;
    try {
      await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn,nilai) values ('${ids.agta}','${ids.tgsClosed}','dummy/jawaban.pdf', 95)`);
      r = "OK";
    } catch (e) { r = `DITOLAK: ${e.message}`; }
    rec("insert tanpa sesi user, mis. SQL Editor (regresi)", "boleh", r);
  }
  return out;
}

const mode = process.argv[3];
const res = await scenarios(mode === "after");
console.log(`\n=== ${mode === "after" ? "SESUDAH migration 0004" : "SEBELUM migration 0004 (baseline schema.sql + rls.sql)"} ===`);
for (const r of res) console.log(`- ${r.name}\n    harapan: ${r.expect}\n    hasil  : ${r.got}`);
