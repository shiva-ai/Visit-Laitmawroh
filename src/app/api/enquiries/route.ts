import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(24).regex(/^[+\d\s().-]+$/),
  preferred_date: z.iso.date(),
  group_size: z.number().int().min(1).max(30),
  package_name: z.string().trim().min(2).max(160),
  message: z.string().trim().max(1000).default(""),
  website: z.string().max(0).optional().default(""),
});

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    return NextResponse.json({ error: "Your enquiry is too large." }, { status: 413 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Enquiries are not configured yet. Please contact the cooperative directly." },
      { status: 503 },
    );
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit a valid enquiry." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your details and try again." },
      { status: 400 },
    );
  }

  if (parsed.data.preferred_date < new Date().toISOString().slice(0, 10)) {
    return NextResponse.json({ error: "Choose today or a future date for your visit." }, { status: 400 });
  }

  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    (process.env.NODE_ENV === "development" ? "local-development" : null);
  if (!ip) {
    return NextResponse.json(
      { error: "We couldn’t verify your connection. Please try again." },
      { status: 400 },
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const rateLimitKey = createHmac(
    "sha256",
    process.env.RATE_LIMIT_SECRET ?? serviceRoleKey,
  )
    .update(ip)
    .digest("hex");
  const { data: allowed, error: rateLimitError } = await supabase.rpc(
    "consume_enquiry_rate_limit",
    {
      p_key_hash: rateLimitKey,
      p_window_seconds: 900,
      p_max_requests: 5,
    },
  );

  if (rateLimitError) {
    console.error("Unable to apply enquiry rate limit:", rateLimitError.message);
    return NextResponse.json(
      { error: "Enquiries are temporarily unavailable. Please try again shortly." },
      { status: 503 },
    );
  }

  if (!allowed) {
    return NextResponse.json(
      { error: "Too many enquiries. Please wait a little and try again." },
      { status: 429, headers: { "Retry-After": "900" } },
    );
  }

  const { error } = await supabase.from("enquiries").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    preferred_date: parsed.data.preferred_date,
    group_size: parsed.data.group_size,
    package_name: parsed.data.package_name,
    message: parsed.data.message,
    status: "new",
  });

  if (error) {
    console.error("Unable to save public enquiry:", error.message);
    return NextResponse.json(
      { error: "We couldn’t save your enquiry. Please try again in a moment." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
