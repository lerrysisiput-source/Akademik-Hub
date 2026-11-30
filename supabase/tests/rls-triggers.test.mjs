// Uji trigger & RLS memakai Postgres in-process (PGlite), tanpa Supabase.
// Pakai:  npm i -D @electric-sql/pglite  &&  node supabase/tests/rls-triggers.test.mjs . before|after
//   before = baseline schema.sql + rls.sql;  after = ditambah migrations/0004_* sampai 0006_*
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

// Verdict otomatis dari teks "harapan": ditolak / boleh / "N baris" / daftar hasil dipisah " | ".
function defaultPass(expect, got) {
  if (expect.startsWith("ditolak")) return got.includes("DITOLAK");
  if (expect.startsWith("boleh")) {
    if (expect.includes("tgl_kmpl")) return got.startsWith("OK") && got.includes("diperbarui=true");
    return got.startsWith("OK");
  }
  if (expect === "1 baris, 3 baris, boleh") return got === "OK (1 baris) | OK (3 baris) | OK (1 baris)";
  const m = expect.match(/^(\d+) baris$/);
  if (m) return got.startsWith(`OK (${m[1]} baris)`);
  return false;
}

// Setiap skenario membuat database baru; instance ditutup di rec() agar memori tidak habis.
const opened = [];

async function build(withMigration) {
  const db = new PGlite();
  opened.push(db);
  await db.exec(STUBS);
  await db.exec(read("supabase/schema.sql").replace(/CREATE EXTENSION[^;]*;/g, ""));
  await db.exec(read("supabase/rls.sql"));
  if (withMigration) {
    for (const f of fs.readdirSync(`${proj}/supabase/migrations`).sort()) {
      if (/^000[456]_/.test(f)) await db.exec(read(`supabase/migrations/${f}`));
    }
  }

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
  const krsus2 = (await q(`insert into kursus (id_admin,id_tutor,nm_krsus) values ('${adminId}','${tutorId}','Pemrograman Web') returning id_krsus`))[0].id_krsus;
  await db.exec(`insert into materi (id_krsus,jdl_mtr,tp_mtr,fl_mtr) values ('${krsus}','Bab 1','pdf','${krsus}/bab1.pdf')`);
  await db.exec(`insert into mendaftar (id_agta,id_krsus) values ('${agta}','${krsus}'),('${agta2}','${krsus}')`);
  return { db, ids: { agta, agta2, tgsOpen, tgsClosed, tgsOther, krsus, krsus2 } };
}

// Jalankan SQL sebagai user tertentu (role authenticated + auth.uid() terisi). Mengembalikan "OK" atau pesan error.
async function as(db, uid, sql) {
  await db.exec(`SET ROLE authenticated; SELECT set_config('test.uid','${uid}',false);`);
  try {
    const r = await db.query(sql);
    const isSelect = /^\s*select/i.test(sql);
    const n = isSelect ? r.rows.length : r.affectedRows;
    return `OK${n !== undefined ? ` (${n} baris)` : ""}`;
  } catch (e) {
    return `DITOLAK: ${e.message}`;
  } finally {
    await db.exec(`RESET ROLE; SELECT set_config('test.uid','',false);`);
  }
}

async function scenarios(withMigration) {
  const out = [];
  const rec = async (name, expect, got, pass) => {
    out.push({ name, expect, got, pass: pass ?? defaultPass(expect, got) });
    while (opened.length) await opened.pop().close();
  };

  // 1. F-01: anggota nonaktif mengaktifkan dirinya sendiri
  {
    const { db } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.agta, `update anggota set status='aktif' where auth_user_id='${U.agta}' returning 1`);
    const after = (await db.query(`select status from anggota where auth_user_id='${U.agta}'`)).rows[0].status;
    await rec("F-01 anggota nonaktif → aktif sendiri", "ditolak", `${r} [status akhir=${after}]`);
  }
  // 2. admin tetap boleh mengaktifkan
  {
    const { db } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.admin, `update anggota set status='aktif' where auth_user_id='${U.agta}' returning 1`);
    const after = (await db.query(`select status from anggota where auth_user_id='${U.agta}'`)).rows[0].status;
    await rec("admin mengaktifkan anggota (regresi)", "boleh", `${r} [status akhir=${after}]`);
  }
  // 3. anggota ganti kategori
  {
    const { db } = await build(withMigration);
    const r = await as(db, U.agta, `update anggota set status='mahasiswa' where auth_user_id='${U.agta}'`);
    await rec("anggota aktif → mahasiswa (regresi)", "boleh", r);
  }
  // 4. F-03: kumpul setelah deadline
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsClosed}','${ids.tgsClosed}/${ids.agta}/a.pdf')`);
    await rec("F-03 insert jawaban setelah deadline", "ditolak", r);
  }
  // 5. kumpul normal
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    await rec("insert jawaban normal (regresi)", "boleh", r);
  }
  // 6. F-05: path bukan miliknya
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta2}/punya-orang.pdf')`);
    await rec("F-05 fl_jwbn menunjuk folder anggota lain", "ditolak", r);
  }
  // 7. F-04: ganti jawaban setelah dinilai
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn,nilai) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf', 80)`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set fl_jwbn='${ids.tgsOpen}/${ids.agta}/baru.pdf' where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    await rec("F-04 ganti jawaban setelah dinilai", "ditolak", r);
  }
  // 8. ganti jawaban sebelum dinilai & sebelum deadline
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn,tgl_kmpl) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf', now() - interval '2 days')`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set fl_jwbn='${ids.tgsOpen}/${ids.agta}/baru.pdf' where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    const fresh = (await db.query(`select tgl_kmpl > now() - interval '1 minute' as fresh from mengumpulkan_tugas`)).rows[0].fresh;
    await rec("ganti jawaban sebelum dinilai/deadline (regresi)", "boleh + tgl_kmpl diperbarui", `${r} [tgl_kmpl diperbarui=${fresh}]`);
  }
  // 9. ganti jawaban setelah deadline
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsClosed}','${ids.tgsClosed}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set fl_jwbn='${ids.tgsClosed}/${ids.agta}/baru.pdf' where id_agta='${ids.agta}' and id_tgs='${ids.tgsClosed}'`);
    await rec("F-03 ganti jawaban setelah deadline", "ditolak", r);
  }
  // 10. tutor menilai setelah deadline
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsClosed}','${ids.tgsClosed}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.tutor, `update mengumpulkan_tugas set nilai=90 where id_agta='${ids.agta}' and id_tgs='${ids.tgsClosed}'`);
    const n = (await db.query(`select nilai from mengumpulkan_tugas`)).rows[0].nilai;
    await rec("tutor menilai setelah deadline (regresi)", "boleh", `${r} [nilai=${n}]`);
  }
  // 11. tutor mencoba memindahkan pengumpulan ke anggota lain
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.tutor, `update mengumpulkan_tugas set id_agta='${ids.agta2}', nilai=100 where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    await rec("tutor memindahkan pengumpulan ke anggota lain", "ditolak", r);
  }
  // 12. anggota memindahkan pengumpulan ke tugas lain
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    const r = await as(db, U.agta, `update mengumpulkan_tugas set id_tgs='${ids.tgsOther}' where id_agta='${ids.agta}' and id_tgs='${ids.tgsOpen}'`);
    await rec("anggota memindahkan pengumpulan ke tugas lain", "ditolak", r);
  }
  // 13. service role / tanpa sesi (verifikasi script, seed) tidak terhalang
  {
    const { db, ids } = await build(withMigration);
    let r;
    try {
      await db.exec(`insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn,nilai) values ('${ids.agta}','${ids.tgsClosed}','dummy/jawaban.pdf', 95)`);
      r = "OK";
    } catch (e) { r = `DITOLAK: ${e.message}`; }
    await rec("insert tanpa sesi user, mis. SQL Editor (regresi)", "boleh", r);
  }

  // ---------- 0005: nonaktif di RLS, email tutor, validasi materi ----------
  // 14. F-02: anggota nonaktif membaca materi
  {
    const { db } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.agta, `select * from materi`);
    await rec("F-02 anggota nonaktif membaca materi", "0 baris", r);
  }
  // 15. F-02: anggota nonaktif membaca tugas
  {
    const { db } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.agta, `select * from tugas`);
    await rec("F-02 anggota nonaktif membaca tugas", "0 baris", r);
  }
  // 16. F-02: anggota nonaktif mengumpulkan jawaban
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.agta, `insert into mengumpulkan_tugas (id_agta,id_tgs,fl_jwbn) values ('${ids.agta}','${ids.tgsOpen}','${ids.tgsOpen}/${ids.agta}/a.pdf')`);
    await rec("F-02 anggota nonaktif mengumpulkan jawaban", "ditolak", r);
  }
  // 17. F-02: anggota nonaktif mendaftar kursus baru
  {
    const { db, ids } = await build(withMigration);
    await db.exec(`update anggota set status='nonaktif' where auth_user_id='${U.agta}'`);
    const r = await as(db, U.agta, `insert into mendaftar (id_agta,id_krsus) values ('${ids.agta}','${ids.krsus2}')`);
    await rec("F-02 anggota nonaktif mendaftar kursus baru", "ditolak", r);
  }
  // 18. anggota aktif tetap normal
  {
    const { db, ids } = await build(withMigration);
    const a = await as(db, U.agta, `select * from materi`);
    const b = await as(db, U.agta, `select * from tugas`);
    const c = await as(db, U.agta, `insert into mendaftar (id_agta,id_krsus) values ('${ids.agta}','${ids.krsus2}')`);
    await rec("anggota aktif: baca materi, baca tugas, daftar kursus (regresi)", "1 baris, 3 baris, boleh", `${a} | ${b} | ${c}`);
  }
  // 19. F-06: anggota membaca email tutor
  {
    const { db } = await build(withMigration);
    const r = await as(db, U.agta, `select email from tutor`);
    await rec("F-06 anggota membaca email tutor", "0 baris", r);
  }
  // 20. katalog publik tutor via view (hanya setelah 0005)
  if (withMigration) {
    const { db } = await build(withMigration);
    await db.exec(`SET ROLE authenticated; SELECT set_config('test.uid','${U.agta}',false);`);
    const rows = (await db.query(`select * from tutor_public`)).rows;
    await db.exec(`RESET ROLE; SELECT set_config('test.uid','',false);`);
    await rec("anggota membaca tutor_public (regresi)", "1 baris tanpa kolom email", `${rows.length} baris, kolom=[${Object.keys(rows[0] ?? {}).join(",")}]`, rows.length === 1 && !("email" in rows[0]));
  }
  // 21. tutor membaca profilnya sendiri tetap bisa
  {
    const { db } = await build(withMigration);
    const r = await as(db, U.tutor, `select email from tutor`);
    await rec("tutor membaca emailnya sendiri (regresi)", "1 baris", r);
  }
  // 22. F-07: tutor mengubah emailnya sendiri
  {
    const { db } = await build(withMigration);
    const r = await as(db, U.tutor, `update tutor set email='palsu@x.id' where auth_user_id='${U.tutor}'`);
    await rec("F-07 tutor mengubah email sendiri", "ditolak", r);
  }
  // 23. tutor mengubah nama sendiri
  {
    const { db } = await build(withMigration);
    const r = await as(db, U.tutor, `update tutor set nm_tutor='Nama Baru' where auth_user_id='${U.tutor}'`);
    await rec("tutor mengubah nama sendiri (regresi)", "boleh", r);
  }
  // 24. F-05: materi dengan path milik kursus lain
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.tutor, `insert into materi (id_krsus,jdl_mtr,tp_mtr,fl_mtr) values ('${ids.krsus}','X','pdf','${ids.krsus2}/punya-lain.pdf')`);
    await rec("F-05 materi menunjuk berkas kursus lain", "ditolak", r);
  }
  // 25. materi path benar
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.tutor, `insert into materi (id_krsus,jdl_mtr,tp_mtr,fl_mtr) values ('${ids.krsus}','X','pdf','${ids.krsus}/bab2.pdf')`);
    await rec("materi dengan path benar (regresi)", "boleh", r);
  }
  // 26. tautan javascript:
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.tutor, `insert into materi (id_krsus,jdl_mtr,tp_mtr,fl_mtr) values ('${ids.krsus}','X','tautan','javascript:alert(1)')`);
    await rec("materi tautan bertipe javascript:", "ditolak", r);
  }
  // 27. tautan https
  {
    const { db, ids } = await build(withMigration);
    const r = await as(db, U.tutor, `insert into materi (id_krsus,jdl_mtr,tp_mtr,fl_mtr) values ('${ids.krsus}','X','tautan','https://contoh.id/video')`);
    await rec("materi tautan https (regresi)", "boleh", r);
  }

  // ---------- 0006: statistik admin di DB (hanya setelah migration) ----------
  if (withMigration) {
    // 28. total tidak terpotong 1000 baris (40 anggota x 30 kursus = 1200 pendaftaran), hanya admin
    const { db } = await build(withMigration);
    for (let i = 0; i < 38; i++) {
      const id = `00000000-0000-0000-0000-00000000d${String(i).padStart(3, "0")}`;
      await db.exec(`insert into auth.users (id,email,raw_user_meta_data) values ('${id}','x${i}@x.id','{"role":"anggota","nm_agta":"Mhs ${i}"}')`);
    }
    const admin = (await db.query(`select id_admin from admin`)).rows[0].id_admin;
    const tutor = (await db.query(`select id_tutor from tutor`)).rows[0].id_tutor;
    for (let k = 0; k < 28; k++) {
      await db.exec(`insert into kursus (id_admin,id_tutor,nm_krsus) values ('${admin}','${tutor}','Kursus ${k}')`);
    }
    await db.exec(`insert into mendaftar (id_agta,id_krsus) select a.id_agta, k.id_krsus from anggota a cross join kursus k on conflict do nothing`);
    const total = (await db.query(`select count(*)::int c from mendaftar`)).rows[0].c;
    await db.exec(`SET ROLE authenticated; SELECT set_config('test.uid','${U.admin}',false);`);
    const stats = (await db.query(`select public.admin_overview_stats() as s`)).rows[0].s;
    await db.exec(`RESET ROLE; SELECT set_config('test.uid','',false);`);
    await rec("F-15 statistik admin melewati 1000 pendaftaran", `total_pendaftaran = ${total} (>1000)`, `tabel=${total}, rpc=${stats.total_pendaftaran}, kursus=${stats.total_kursus}, per-kursus=${stats.course_counts.length} baris, aktivitas hari=${stats.activity.length}`, total > 1000 && stats.total_pendaftaran === total && stats.course_counts.length === stats.total_kursus);
  }
  if (withMigration) {
    const { db } = await build(withMigration);
    const r = await as(db, U.agta, `select public.admin_overview_stats()`);
    await rec("admin_overview_stats dipanggil anggota", "ditolak", r);
  }
  return out;
}

const mode = process.argv[3];
const res = await scenarios(mode === "after");
console.log(`\n=== ${mode === "after" ? "SESUDAH migration 0004 + 0005 + 0006" : "SEBELUM migration 0004-0006 (baseline schema.sql + rls.sql)"} ===`);
for (const r of res) console.log(`${r.pass ? "LULUS" : "GAGAL"}  ${r.name}\n    harapan: ${r.expect}\n    hasil  : ${r.got}`);
const failed = res.filter((r) => !r.pass);
console.log(`\n${res.length - failed.length}/${res.length} skenario sesuai harapan.`);
// Mode "before" memang diharapkan banyak GAGAL (itu bukti celahnya); hanya "after" yang menggagalkan proses.
if (mode === "after" && failed.length > 0) process.exit(1);
process.exit(0);
