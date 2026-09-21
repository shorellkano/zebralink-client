import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const adminEmail = Deno.env.get("ADMIN_EMAIL");

    if (!supabaseUrl || !anonKey || !serviceRoleKey || !adminEmail) {
      console.error("Missing required environment variables");
      return jsonResponse({ error: "Server configuration error" }, 500);
    }

    const authHeader = req.headers.get("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    if (
      !user.email ||
      user.email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()
    ) {
      return jsonResponse({ error: "Forbidden" }, 403);
    }

    const body = await req.json();

    const email =
      typeof body?.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const value = body?.value;

    if (!email || typeof value !== "boolean") {
      return jsonResponse(
        { error: "Valid email and boolean value are required" },
        400
      );
    }

    const serviceClient = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await serviceClient.rpc(
      "admin_set_nfc_purchased",
      {
        p_email: email,
        p_value: value,
      }
    );

    if (error) {
      console.error("admin_set_nfc_purchased RPC failed:", error);

      return jsonResponse(
        {
          error:
            error.message ||
            "Failed to update NFC access",
        },
        500
      );
    }

    return jsonResponse({
      success: true,
      result: data,
    });
  } catch (error) {
    console.error(
      "Unexpected admin-set-nfc-purchased error:",
      error instanceof Error ? error.message : String(error)
    );

    return jsonResponse(
      { error: "Internal server error" },
      500
    );
  }
});