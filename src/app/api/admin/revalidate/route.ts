import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Admin authentication is not configured." }, { status: 503 });
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user || data.user.app_metadata.role !== "owner") {
    return NextResponse.json({ error: "Owner access is required." }, { status: 403 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ success: true });
}
