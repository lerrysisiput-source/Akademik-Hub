// Jalankan: npm test   (Node >= 22.6, tanpa dependensi tambahan)
import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesDeclaredType } from "../src/services/file-signature.ts";

const bytes = (...values: number[]) => new Uint8Array(values);
const text = (value: string) => new TextEncoder().encode(value);

test("PDF asli diterima, HTML berkedok PDF ditolak", () => {
  assert.equal(matchesDeclaredType("application/pdf", text("%PDF-1.7\n...")), true);
  assert.equal(matchesDeclaredType("application/pdf", text("<html><script>alert(1)</script>")), false);
});

test("PNG, JPEG, WebP", () => {
  assert.equal(matchesDeclaredType("image/png", bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0)), true);
  assert.equal(matchesDeclaredType("image/jpeg", bytes(0xff, 0xd8, 0xff, 0xe0)), true);
  assert.equal(matchesDeclaredType("image/webp", new Uint8Array([...text("RIFF"), 1, 2, 3, 4, ...text("WEBP")])), true);
  assert.equal(matchesDeclaredType("image/png", bytes(0xff, 0xd8, 0xff)), false);
});

test("DOCX/PPTX/ZIP berformat zip, DOC/PPT berformat OLE", () => {
  const zip = bytes(0x50, 0x4b, 0x03, 0x04, 0, 0);
  assert.equal(matchesDeclaredType("application/vnd.openxmlformats-officedocument.wordprocessingml.document", zip), true);
  assert.equal(matchesDeclaredType("application/zip", zip), true);
  assert.equal(matchesDeclaredType("application/msword", bytes(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)), true);
  assert.equal(matchesDeclaredType("application/msword", zip), false);
});

test("MP4 dan WebM", () => {
  assert.equal(matchesDeclaredType("video/mp4", new Uint8Array([0, 0, 0, 24, ...text("ftypisom")])), true);
  assert.equal(matchesDeclaredType("video/webm", bytes(0x1a, 0x45, 0xdf, 0xa3)), true);
  assert.equal(matchesDeclaredType("video/mp4", text("bukan video")), false);
});

test("teks biasa diterima, biner dengan byte NUL ditolak", () => {
  assert.equal(matchesDeclaredType("text/plain", text("Halo dunia\nini jawaban saya")), true);
  assert.equal(matchesDeclaredType("text/plain", bytes(0x4d, 0x5a, 0x00, 0x03)), false);
});

test("tipe tak dikenal dan berkas kosong ditolak", () => {
  assert.equal(matchesDeclaredType("application/x-msdownload", bytes(0x4d, 0x5a)), false);
  assert.equal(matchesDeclaredType("application/pdf", new Uint8Array()), false);
});
