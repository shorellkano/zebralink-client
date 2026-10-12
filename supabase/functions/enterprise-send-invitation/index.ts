import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function normalizeOrigin(value: string | null | undefined) {
  return value?.replace(/\/+$/, "") ?? "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

Deno.serve(async (req: Request) => {
  const appOrigin =
    normalizeOrigin(Deno.env.get("APP_ORIGIN"));

  const requestOrigin =
    normalizeOrigin(req.headers.get("Origin"));

  const additionalAllowedOrigins =
    (Deno.env.get("CORS_ALLOWED_ORIGINS") ?? "")
      .split(",")
      .map((origin) =>
        normalizeOrigin(origin.trim()),
      )
      .filter(Boolean);

  const allowedOrigins = new Set(
    [
      appOrigin,
      ...additionalAllowedOrigins,
    ].filter(Boolean),
  );

  const originAllowed =
    !requestOrigin ||
    allowedOrigins.has(requestOrigin);

  const corsHeaders = {
    "Access-Control-Allow-Origin":
      requestOrigin &&
      allowedOrigins.has(requestOrigin)
        ? requestOrigin
        : "",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods":
      "POST, OPTIONS",
    "Vary":
      "Origin",
  };

  const jsonResponse = (
    body: Record<string, unknown>,
    status = 200,
  ) =>
    new Response(
      JSON.stringify(body),
      {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type":
            "application/json",
        },
      },
    );

  /*
   * Reject browser calls from origins other than
   * the configured ZebraLink application origin.
   */
  if (req.method === "OPTIONS") {
    if (!originAllowed) {
      return new Response(
        "Forbidden",
        {
          status: 403,
          headers: corsHeaders,
        },
      );
    }

    return new Response(
      "ok",
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  }

  try {
    if (req.method !== "POST") {
      return jsonResponse(
        {
          error:
            "Method not allowed",
        },
        405,
      );
    }

    if (!originAllowed) {
      return jsonResponse(
        {
          error:
            "Forbidden origin",
        },
        403,
      );
    }

    const supabaseUrl =
      Deno.env.get("SUPABASE_URL");

    const anonKey =
      Deno.env.get("SUPABASE_ANON_KEY");

    const serviceRoleKey =
      Deno.env.get(
        "SUPABASE_SERVICE_ROLE_KEY",
      );

    const resendApiKey =
      Deno.env.get(
        "RESEND_API_KEY",
      );

    const invitationFromEmail =
      Deno.env.get(
        "INVITATION_FROM_EMAIL",
      );

    if (
      !supabaseUrl ||
      !anonKey ||
      !serviceRoleKey ||
      !resendApiKey ||
      !invitationFromEmail ||
      !appOrigin
    ) {
      console.error(
        "Missing required enterprise invitation environment variables",
      );

      return jsonResponse(
        {
          error:
            "Server configuration error",
        },
        500,
      );
    }

    /*
     * Authenticate the ZebraLink user.
     */
    const authHeader =
      req.headers.get(
        "Authorization",
      );

    if (
      !authHeader?.startsWith(
        "Bearer ",
      )
    ) {
      return jsonResponse(
        {
          error:
            "Unauthorized",
        },
        401,
      );
    }

    /*
     * User-scoped client.
     *
     * This client does not have service-role privileges.
     */
    const userClient =
      createClient(
        supabaseUrl,
        anonKey,
        {
          global: {
            headers: {
              Authorization:
                authHeader,
            },
          },
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        },
      );

    const {
      data: {
        user,
      },
      error: userError,
    } =
      await userClient.auth.getUser();

    if (
      userError ||
      !user
    ) {
      return jsonResponse(
        {
          error:
            "Unauthorized",
        },
        401,
      );
    }

    /*
     * Browser is only allowed to provide membership_id.
     */
    let body: unknown;

    try {
      body =
        await req.json();
    } catch {
      return jsonResponse(
        {
          error:
            "Invalid JSON body",
        },
        400,
      );
    }

    const membershipId =
      typeof body === "object" &&
      body !== null &&
      "membership_id" in body &&
      typeof body.membership_id ===
        "string"
        ? body.membership_id.trim()
        : "";

    if (
      !membershipId ||
      !isUuid(membershipId)
    ) {
      return jsonResponse(
        {
          error:
            "Valid membership_id is required",
        },
        400,
      );
    }

    /*
     * Privileged client.
     *
     * This credential exists only inside the Edge Function.
     */
    const serviceClient =
      createClient(
        supabaseUrl,
        serviceRoleKey,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        },
      );

    /*
     * Load invitation server-side.
     *
     * Do not trust email, token, role or organisation
     * identifiers supplied by the browser.
     */
    const {
      data: invitation,
      error: invitationError,
    } =
      await serviceClient
        .from(
          "organization_members",
        )
        .select(
          `
            id,
            organization_id,
            invited_email,
            role,
            status,
            invitation_token,
            invitation_expires_at
          `,
        )
        .eq(
          "id",
          membershipId,
        )
        .maybeSingle();

    if (invitationError) {
      console.error(
        "Failed to load invitation membership:",
        invitationError.message,
      );

      return jsonResponse(
        {
          error:
            "Could not load invitation",
        },
        500,
      );
    }

    if (!invitation) {
      return jsonResponse(
        {
          error:
            "Invitation not found",
        },
        404,
      );
    }

    /*
     * Only pending invitations can be delivered.
     */
    if (
      invitation.status !==
      "invited"
    ) {
      return jsonResponse(
        {
          error:
            "Invitation is no longer pending",
        },
        409,
      );
    }

    if (
      !invitation.invited_email ||
      !invitation.invitation_token
    ) {
      return jsonResponse(
        {
          error:
            "Invitation is incomplete",
        },
        409,
      );
    }

    /*
     * Match E4.3A invitation expiry behaviour.
     */
    if (
      invitation.invitation_expires_at &&
      new Date(
        invitation.invitation_expires_at,
      ).getTime() <= Date.now()
    ) {
      return jsonResponse(
        {
          error:
            "Invitation has expired",
        },
        410,
      );
    }

    /*
     * Independently verify the sender's active
     * membership inside the same organisation.
     */
    const {
      data: callerMembership,
      error: callerMembershipError,
    } =
      await serviceClient
        .from(
          "organization_members",
        )
        .select(
          `
            id,
            role,
            status
          `,
        )
        .eq(
          "organization_id",
          invitation.organization_id,
        )
        .eq(
          "user_id",
          user.id,
        )
        .eq(
          "status",
          "active",
        )
        .maybeSingle();

    if (
      callerMembershipError
    ) {
      console.error(
        "Failed to authorize invitation sender:",
        callerMembershipError.message,
      );

      return jsonResponse(
        {
          error:
            "Could not authorize request",
        },
        500,
      );
    }

    if (!callerMembership) {
      return jsonResponse(
        {
          error:
            "Forbidden",
        },
        403,
      );
    }

    const senderRole =
      callerMembership.role;

    /*
     * Only Owner and Admin may deliver invitations.
     */
    if (
      senderRole !== "owner" &&
      senderRole !== "admin"
    ) {
      return jsonResponse(
        {
          error:
            "Forbidden",
        },
        403,
      );
    }

    /*
     * Preserve the existing ZebraLink authority boundary.
     *
     * Owner:
     *   Admin / Manager / Member / Viewer
     *
     * Admin:
     *   Manager / Member / Viewer only
     */
    if (
      senderRole === "admin" &&
      (
        invitation.role === "owner" ||
        invitation.role === "admin"
      )
    ) {
      return jsonResponse(
        {
          error:
            "Forbidden",
        },
        403,
      );
    }

    /*
     * Load organisation identity.
     */
    const {
      data: organization,
      error: organizationError,
    } =
      await serviceClient
        .from("organizations")
        .select(
          `
            id,
            name
          `,
        )
        .eq(
          "id",
          invitation.organization_id,
        )
        .maybeSingle();

    if (
      organizationError
    ) {
      console.error(
        "Failed to load invitation organisation:",
        organizationError.message,
      );

      return jsonResponse(
        {
          error:
            "Could not load organisation",
        },
        500,
      );
    }

    if (!organization) {
      return jsonResponse(
        {
          error:
            "Organisation not found",
        },
        404,
      );
    }

    const safeOrganizationName =
      escapeHtml(
        organization.name,
      );

    const invitationUrl =
      `${appOrigin}/enterprise/invite/${invitation.invitation_token}`;

    /*
     * Prevent accidental duplicate sends caused by
     * rapid double-clicks or network retries.
     *
     * A genuine resend after the five-minute window
     * produces a new delivery key.
     */
    const deliveryWindow =
      Math.floor(
        Date.now() /
          (5 * 60 * 1000),
      );

    const idempotencyKey =
      `enterprise-invite/${membershipId}/${deliveryWindow}`;

    const resendResponse =
      await fetch(
        "https://api.resend.com/emails",
        {
          method:
            "POST",

          headers: {
            Authorization:
              `Bearer ${resendApiKey}`,

            "Content-Type":
              "application/json",

            "Idempotency-Key":
              idempotencyKey,
          },

          body:
            JSON.stringify({
              from:
                invitationFromEmail,

              to: [
                invitation.invited_email,
              ],

              subject:
                `You're invited to join ${organization.name} on ZebraLink`,

              html: `
                <!doctype html>
                <html>
                  <body style="
                    font-family:Arial,sans-serif;
                    line-height:1.6;
                    color:#111827;
                  ">
                    <div style="
                      max-width:600px;
                      margin:0 auto;
                      padding:32px 20px;
                    ">

                      <h2 style="margin:0 0 16px;">
                        You're invited to join ${safeOrganizationName}
                      </h2>

                      <p>
                        You have been invited to join
                        <strong>${safeOrganizationName}</strong>
                        on ZebraLink.
                      </p>

                      <p>
                        Use the button below to sign in
                        or create your ZebraLink account
                        and accept the invitation.
                      </p>

                      <p style="margin:28px 0;">
                        <a
                          href="${invitationUrl}"
                          style="
                            display:inline-block;
                            padding:12px 20px;
                            background:#111827;
                            color:#ffffff;
                            text-decoration:none;
                            border-radius:6px;
                          "
                        >
                          Accept invitation
                        </a>
                      </p>

                      <p style="
                        font-size:14px;
                        color:#6b7280;
                      ">
                        This invitation expires in 7 days.
                      </p>

                      <p style="
                        font-size:14px;
                        color:#6b7280;
                      ">
                        If you were not expecting this
                        invitation, you can ignore this email.
                      </p>

                    </div>
                  </body>
                </html>
              `,
            }),
        },
      );

    const resendResult =
      await resendResponse
        .json()
        .catch(
          () => null,
        );

    if (
      !resendResponse.ok
    ) {
      console.error(
        "Resend invitation email failed:",
        resendResult,
      );

      /*
       * Do not delete the pending membership.
       *
       * It remains available for a later resend.
       */
      return jsonResponse(
        {
          error:
            "Invitation exists, but email delivery failed",
        },
        502,
      );
    }

    /*
     * enterprise_invite_member already records member.invited.
     *
     * write_enterprise_audit_log is deliberately not called
     * here because the migration revokes generic execution
     * access to that helper. We will not weaken its permissions
     * merely to log email transport.
     */

    return jsonResponse(
      {
        success: true,
        membership_id:
          membershipId,
        email_sent: true,
      },
    );
  } catch (error) {
    console.error(
      "Unexpected enterprise-send-invitation error:",
      error instanceof Error
        ? error.message
        : String(error),
    );

    return jsonResponse(
      {
        error:
          "Internal server error",
      },
      500,
    );
  }
});