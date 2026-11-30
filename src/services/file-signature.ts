/**
 * Pengecekan "magic bytes" berkas di server.
 *
 * `File.type` dikirim oleh browser dan mudah dipalsukan (mis. HTML diberi tipe application/pdf).
 * Fungsi ini memastikan beberapa byte pertama isi berkas cocok dengan tipe yang diklaim.
 * Ini lapisan tambahan di atas allowed_mime_types bucket Supabase, bukan pengganti antivirus.
 */

type SignatureKind =
  | "pdf"
  | "png"
  | "jpeg"
  | "webp"
  | "mp4"
  | "webm"
  | "zip"
  | "ole" // format Office lama (.doc, .ppt)
  | "text";

const DECLARED_TYPE_TO_KINDS: Record<string, SignatureKind[]> = {
  "application/pdf": ["pdf"],
  "application/msword": ["ole"],
  "application/vnd.ms-powerpoint": ["ole"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["zip"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ["zip"],
  "application/zip": ["zip"],
  "application/x-zip-compressed": ["zip"],
  "image/png": ["png"],
  "image/jpeg": ["jpeg"],
  "image/webp": ["webp"],
  "video/mp4": ["mp4"],
  "video/webm": ["webm"],
  "text/plain": ["text"],
};

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((value, index) => bytes[offset + index] === value);
}

function hasKind(bytes: Uint8Array, kind: SignatureKind): boolean {
  switch (kind) {
    case "pdf":
      return startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
    case "png":
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "jpeg":
      return startsWith(bytes, [0xff, 0xd8, 0xff]);
    case "webp":
      return (
        startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && // RIFF
        startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8) // WEBP
      );
    case "mp4":
      return startsWith(bytes, [0x66, 0x74, 0x79, 0x70], 4); // ....ftyp
    case "webm":
      return startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3]); // EBML
    case "zip":
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]); // PK..
    case "ole":
      return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case "text": {
      // Teks biasa tidak punya signature: tolak jika ada byte NUL (tanda berkas biner).
      const sample = bytes.subarray(0, 8192);
      return !sample.includes(0x00);
    }
  }
}

/** true jika isi berkas cocok dengan tipe MIME yang diklaim. Tipe tak dikenal selalu ditolak. */
export function matchesDeclaredType(declaredType: string, bytes: Uint8Array): boolean {
  const kinds = DECLARED_TYPE_TO_KINDS[declaredType];
  if (!kinds) return false;
  return kinds.some((kind) => hasKind(bytes, kind));
}
