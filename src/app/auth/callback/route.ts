import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
} from "@/services/auth.service";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/login", requestUrl.origin));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=callback_failed", requestUrl.origin),
    );
  }

  const profile = await getCurrentAuthProfile();
  const destination = profile ? getDashboardPathByRole(profile.role) : "/login";

  return NextResponse.redirect(new URL(destination, requestUrl.origin));
}
