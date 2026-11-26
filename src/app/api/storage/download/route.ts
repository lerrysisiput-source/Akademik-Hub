import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentAuthProfile } from "@/services/auth.service";
import {
  isExternalHttpUrl,
  JAWABAN_BUCKET,
  MATERI_BUCKET,
} from "@/services/storage.service";

export async function GET(request: NextRequest) {
  const profile = await getCurrentAuthProfile();
  if (!profile) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan untuk mengunduh berkas." },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(request.url);
  const bucket = searchParams.get("bucket");
  const path = searchParams.get("path");

  if (
    (bucket !== MATERI_BUCKET && bucket !== JAWABAN_BUCKET) ||
    !path ||
    path.includes("..") ||
    isExternalHttpUrl(path)
  ) {
    return NextResponse.json(
      { error: "Parameter bucket atau path berkas tidak valid." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 60, { download: true });

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Berkas tidak ditemukan atau Anda tidak memiliki akses." },
      { status: 403 },
    );
  }

  return NextResponse.redirect(data.signedUrl);
}
