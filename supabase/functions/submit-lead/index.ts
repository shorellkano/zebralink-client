import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set([
  "https://zebralinkcard.com",
  "https://www.zebralinkcard.com",
  "http://localhost:5000",
  "http://127.0.0.1:5000",
]);

const MAX_BODY_BYTES = 10_000;

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("origin") ?? "";

  const allowedOrigin = ALLOWED_ORIGINS.has(origin)
    ? origin
    : "https://zebralinkcard.com";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
  };
}

function jsonResponse(
  req: Request,
  body: Record<string, unknown>,
  status = 200
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: getCorsHeaders(req),
  });
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value: string) {
  if (!/^[0-9+\s()-]{7,30}$/.test(value)) {
    return false;
  }

  const digits = value.replace(/\D/g, "");

  return digits.length >= 7 && digits.length <= 15;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: getCorsHeaders(req),
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(req, { error: "Method not allowed" }, 405);
  }

  const origin = req.headers.get("origin");

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse(req, { error: "Origin not allowed" }, 403);
  }

  const contentType = req.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse(
      req,
      { error: "Content-Type must be application/json" },
      415
    );
  }

  const contentLengthHeader = req.headers.get("content-length");

  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);

    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_BODY_BYTES
    ) {
      return jsonResponse(
        req,
        { error: "Request body is too large" },
        413
      );
    }
  }

  try {
    const rawBody = await req.text();

    const bodySize = new TextEncoder().encode(rawBody).byteLength;

    if (bodySize > MAX_BODY_BYTES) {
      return jsonResponse(
        req,
        { error: "Request body is too large" },
        413
      );
    }

    let body: Record<string, unknown>;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse(req, { error: "Invalid JSON body" }, 400);
    }

    const name = normalizeText(body.name);
    const email = normalizeText(body.email).toLowerCase();
    const phone = normalizeText(body.phone);
    const profileId = normalizeText(body.profile_id);

    // Honeypot field for bots.
    // Real users should never populate this field.
    const website = normalizeText(body.website);

    if (website) {
      return jsonResponse(req, { success: true });
    }

    if (name.length < 1 || name.length > 100) {
      return jsonResponse(
        req,
        {
          error:
            "Name is required and must be under 100 characters",
        },
        400
      );
    }

    if (
      email.length < 3 ||
      email.length > 255 ||
      !isValidEmail(email)
    ) {
      return jsonResponse(
        req,
        { error: "A valid email address is required" },
        400
      );
    }

    if (!phone) {
      return jsonResponse(
        req,
        { error: "Phone number is required" },
        400
      );
    }

    if (!isValidPhone(phone)) {
      return jsonResponse(
        req,
        { error: "Invalid phone number format" },
        400
      );
    }

    if (!profileId || !isValidUuid(profileId)) {
      return jsonResponse(
        req,
        { error: "A valid profile ID is required" },
        400
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY"
    );

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        "Missing required Supabase environment variables"
      );

      return jsonResponse(
        req,
        { error: "Service configuration error" },
        500
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const {
      data: profile,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select(
        "id, is_active, lead_capture_enabled, event_mode_enabled, event_name"
      )
      .eq("id", profileId)
      .maybeSingle();

    if (profileError) {
      console.error(
        "Profile lookup failed:",
        profileError.message
      );

      return jsonResponse(
        req,
        { error: "Unable to verify profile" },
        500
      );
    }

    if (!profile) {
      return jsonResponse(
        req,
        { error: "Profile not found" },
        404
      );
    }

    if (profile.is_active === false) {
      return jsonResponse(
        req,
        { error: "This card is currently inactive" },
        403
      );
    }

    if (profile.lead_capture_enabled === false) {
      return jsonResponse(
        req,
        {
          error:
            "Lead capture is not enabled for this card",
        },
        403
      );
    }

    const eventName =
      profile.event_mode_enabled === true
        ? normalizeText(profile.event_name).slice(0, 150) ||
          null
        : null;

    const { error: insertError } = await supabase
      .from("leads")
      .insert({
        profile_id: profile.id,
        name,
        email,
        phone,
        event_name: eventName,
      });

    if (insertError) {
      console.error(
        "Lead insert failed:",
        insertError.message
      );

      return jsonResponse(
        req,
        { error: "Failed to submit lead" },
        500
      );
    }

    return jsonResponse(req, { success: true });
  } catch (error) {
    console.error(
      "Unexpected submit-lead error:",
      error instanceof Error
        ? error.message
        : String(error)
    );

    return jsonResponse(
      req,
      { error: "Failed to submit lead" },
      500
    );
  }
});