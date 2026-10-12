import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type Organisation = {
  id: string;
  name: string;
  verification_status: string;
};

type Membership = {
  id: string;
  organization_id: string;
  user_id: string | null;
  invited_email: string | null;
  role: string;
  status: string;
  job_title: string | null;
};

type MemberVerification = {
  id: string;
  organization_id: string;
  membership_id: string;
  status: string;
  reviewed_by_member_id: string | null;
  review_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type MemberProfileLink = {
  id: string;
  organization_id: string;
  membership_id: string;
  profile_id: string;
  status: string;
  created_at: string;
  updated_at: string;
};

type StaffVerificationState =
  | "verified"
  | "pending"
  | "rejected"
  | "unlinked";

type StaffVerificationFilter =
  | "all"
  | StaffVerificationState;

const STAFF_FILTERS: Array<{
  value: StaffVerificationFilter;
  label: string;
}> = [
  {
    value: "all",
    label: "All",
  },
  {
    value: "verified",
    label: "Verified",
  },
  {
    value: "pending",
    label: "Pending",
  },
  {
    value: "rejected",
    label: "Rejected",
  },
  {
    value: "unlinked",
    label: "Unlinked",
  },
];

type VerificationRequest = {
  id: string;
  organization_id: string;
  status: string;
  submission: Record<string, unknown>;
  submitted_by_member_id: string | null;
  submitted_at: string | null;
  platform_review_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type SubmissionForm = {
  legal_name: string;
  registration_number: string;
  website: string;
  business_email: string;
  country: string;
  address: string;
  reason: string;
};

const EMPTY_SUBMISSION: SubmissionForm = {
  legal_name: "",
  registration_number: "",
  website: "",
  business_email: "",
  country: "",
  address: "",
  reason: "",
};

function normaliseSubmission(
  value: Record<string, unknown> | null | undefined,
): SubmissionForm {
  return {
    legal_name:
      typeof value?.legal_name === "string"
        ? value.legal_name
        : "",

    registration_number:
      typeof value?.registration_number === "string"
        ? value.registration_number
        : "",

    website:
      typeof value?.website === "string"
        ? value.website
        : "",

    business_email:
      typeof value?.business_email === "string"
        ? value.business_email
        : "",

    country:
      typeof value?.country === "string"
        ? value.country
        : "",

    address:
      typeof value?.address === "string"
        ? value.address
        : "",

    reason:
      typeof value?.reason === "string"
        ? value.reason
        : "",
  };
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusLabel(status: string) {
  return status
    .split("_")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const Icon =
    status === "approved"
      ? CheckCircle2
      : status === "rejected"
        ? XCircle
        : status === "submitted" ||
            status === "under_review"
          ? Clock3
          : BadgeCheck;

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-600 px-3 py-1 text-sm font-semibold text-slate-100">
      <Icon className="h-4 w-4 text-yellow-400" />

      {statusLabel(status)}
    </span>
  );
}

function StaffVerificationBadge({
  state,
}: {
  state: StaffVerificationState;
}) {
  if (state === "verified") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-sm font-bold text-emerald-300">
        <CheckCircle2 className="h-4 w-4" />
        Verified
      </span>
    );
  }

  if (state === "pending") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-sm font-bold text-amber-200">
        <Clock3 className="h-4 w-4" />
        Pending
      </span>
    );
  }

  if (state === "rejected") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-sm font-bold text-red-300">
        <XCircle className="h-4 w-4" />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-500 bg-slate-800/70 px-3 py-1 text-sm font-bold text-slate-300">
      <UserCheck className="h-4 w-4" />
      Unlinked
    </span>
  );
}

export default function EnterpriseVerification() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const organizationId =
    searchParams.get("organization");

  const { user } = useAuth();

  const [currentAccountEmail, setCurrentAccountEmail] =
  useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [organisation, setOrganisation] =
    useState<Organisation | null>(null);

  const [
    currentMembership,
    setCurrentMembership,
  ] =
    useState<Membership | null>(null);

  const [members, setMembers] =
    useState<Membership[]>([]);

  const [
    memberVerifications,
    setMemberVerifications,
  ] =
    useState<MemberVerification[]>([]);

  const [
    profileLinks,
    setProfileLinks,
  ] =
    useState<MemberProfileLink[]>([]);

  const [
    staffFilter,
    setStaffFilter,
  ] =
    useState<StaffVerificationFilter>("all");

  const [request, setRequest] =
    useState<VerificationRequest | null>(null);

  const [form, setForm] =
    useState<SubmissionForm>(
      EMPTY_SUBMISSION,
    );

  const canManage = useMemo(
    () =>
      currentMembership?.role === "owner" ||
      currentMembership?.role === "admin",
    [currentMembership],
  );

  const requestEditable =
    !request ||
    request.status === "draft" ||
    request.status ===
      "needs_information" ||
    request.status === "rejected";

  const loadVerification =
    useCallback(
      async (
        showRefreshState = false,
      ) => {
        if (
          !organizationId ||
          !user?.id
        ) {
          setError(
            "Missing organisation or authenticated user.",
          );

          setLoading(false);

          return;
        }

        try {
          if (showRefreshState) {
            setRefreshing(true);
          } else {
            setLoading(true);
          }

          setError("");

          const [
            organisationResult,
            membershipResult,
            membersResult,
            requestResult,
            memberVerificationResult,
            profileLinkResult,
          ] =
            await Promise.all([
              supabase
  .from("organizations")
  .select("id, name, verification_status")
  .eq(
    "id",
    organizationId,
  )
  .maybeSingle(),

              supabase
                .from(
                  "organization_members",
                )
                .select(
                  "id, organization_id, user_id, invited_email, role, status, job_title",
                )
                .eq(
                  "organization_id",
                  organizationId,
                )
                .eq(
                  "user_id",
                  user.id,
                )
                .eq(
                  "status",
                  "active",
                )
                .maybeSingle(),

              supabase
                .from(
                  "organization_members",
                )
                .select(
                  "id, organization_id, user_id, invited_email, role, status, job_title",
                )
                .eq(
                  "organization_id",
                  organizationId,
                )
                .eq(
                  "status",
                  "active",
                )
                .order(
                  "created_at",
                  {
                    ascending: true,
                  },
                ),

              supabase
                .from(
                  "organization_verification_requests",
                )
                .select(
                  "id, organization_id, status, submission, submitted_by_member_id, submitted_at, platform_review_notes, reviewed_at, created_at, updated_at",
                )
                .eq(
                  "organization_id",
                  organizationId,
                )
                .order(
                  "created_at",
                  {
                    ascending: false,
                  },
                )
                .limit(1)
                .maybeSingle(),

              supabase
                .from(
                  "organization_member_verifications",
                )
                .select(
                  "id, organization_id, membership_id, status, reviewed_by_member_id, review_notes, reviewed_at, created_at, updated_at",
                )
                .eq(
                  "organization_id",
                  organizationId,
                ),

              supabase
                .from(
                  "organization_member_profiles",
                )
                .select(
                  "id, organization_id, membership_id, profile_id, status, created_at, updated_at",
                )
                .eq(
                  "organization_id",
                  organizationId,
                )
                .eq(
                  "status",
                  "active",
                ),
            ]);

          if (
            organisationResult.error
          ) {
            throw organisationResult.error;
          }

          if (
            membershipResult.error
          ) {
            throw membershipResult.error;
          }

          if (
            !membershipResult.data
          ) {
            throw new Error(
              "You do not have active access to this organisation.",
            );
          }

          if (membersResult.error) {
            throw membersResult.error;
          }

         const loadedMembership =
  membershipResult.data as Membership;

const loadedCanManage =
  loadedMembership.role === "owner" ||
  loadedMembership.role === "admin";

if (
  requestResult.error &&
  loadedCanManage
) {
  throw requestResult.error;
}

          if (
            memberVerificationResult.error
          ) {
            throw memberVerificationResult.error;
          }

          if (
            profileLinkResult.error
          ) {
            throw profileLinkResult.error;
          }

          setOrganisation(
            organisationResult.data as Organisation,
          );

          setCurrentMembership(
  loadedMembership,
);

          setMembers(
            (membersResult.data ??
              []) as Membership[],
          );

          setMemberVerifications(
            (memberVerificationResult.data ??
              []) as MemberVerification[],
          );

          setProfileLinks(
            (profileLinkResult.data ??
              []) as MemberProfileLink[],
          );

          const latestRequest =
  loadedCanManage
    ? ((requestResult.data as
        | VerificationRequest
        | null) ?? null)
    : null;
          setRequest(
            latestRequest,
          );

          setForm(
            latestRequest
              ? normaliseSubmission(
                  latestRequest.submission,
                )
              : EMPTY_SUBMISSION,
          );
        } catch (caughtError) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load verification workspace.",
          );
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [
        organizationId,
        user?.id,
      ],
    );

  useEffect(() => {
    void loadVerification();
  }, [loadVerification]);

  useEffect(() => {
  let mounted = true;

  const loadCurrentAccountIdentity = async () => {
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (!mounted) {
      return;
    }

    if (authError) {
      console.error(
        "Unable to load current ZebraLink account identity:",
        authError,
      );

      return;
    }

    setCurrentAccountEmail(authUser?.email ?? null);
  };

  void loadCurrentAccountIdentity();

  return () => {
    mounted = false;
  };
}, []);

  function updateField(
    field: keyof SubmissionForm,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveDraft() {
    if (
      !organizationId ||
      !canManage
    ) {
      return;
    }

    try {
      setSaving(true);

      setError("");

      setMessage("");

      if (!request) {
        const {
          error: rpcError,
        } =
          await supabase.rpc(
            "enterprise_create_verification_request" as never,
            {
              p_organization_id:
                organizationId,
              p_submission: form,
            } as never,
          );

        if (rpcError) {
          throw rpcError;
        }

        setMessage(
          "Verification draft created successfully.",
        );

        await loadVerification();

        return;
      }

      const {
        error: rpcError,
      } =
        await supabase.rpc(
          "enterprise_update_verification_request" as never,
          {
            p_request_id:
              request.id,
            p_submission:
              form,
          } as never,
        );

      if (rpcError) {
        throw rpcError;
      }

      setMessage(
        "Verification draft saved successfully.",
      );

      await loadVerification();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save verification request.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function submitRequest() {
    if (
      !request ||
      !canManage
    ) {
      return;
    }

    if (
      !window.confirm(
        "Submit this organisation verification request to ZebraLink for review?",
      )
    ) {
      return;
    }

    try {
      setSubmitting(true);

      setError("");

      setMessage("");

      const {
        error: saveError,
      } =
        await supabase.rpc(
          "enterprise_update_verification_request" as never,
          {
            p_request_id:
              request.id,
            p_submission:
              form,
          } as never,
        );

      if (saveError) {
        throw saveError;
      }

      const {
        error: submitError,
      } =
        await supabase.rpc(
          "enterprise_submit_verification_request" as never,
          {
            p_request_id:
              request.id,
          } as never,
        );

      if (submitError) {
        throw submitError;
      }

      setMessage(
        "Verification request submitted to ZebraLink successfully.",
      );

      await loadVerification();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to submit verification request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function setMemberVerification(
    membershipId: string,
    status:
      | "pending"
      | "approved"
      | "rejected",
  ) {
    if (!canManage) {
      return;
    }

    const profileLink =
      profileLinks.find(
        (link) =>
          link.membership_id ===
            membershipId &&
          link.status ===
            "active",
      );

    if (!profileLink) {
      setError(
        "This staff member must link an active ZebraLink card before representative verification can be changed.",
      );

      return;
    }

    const reviewNotes =
      status === "approved"
        ? "Verified by organisation administrator."
        : status === "rejected"
          ? window.prompt(
              "Optional reason for rejecting this staff verification:",
            )
          : null;

    try {
      setError("");

      setMessage("");

      const {
        error: rpcError,
      } =
        await supabase.rpc(
          "enterprise_set_member_verification" as never,
          {
            p_membership_id:
              membershipId,
            p_status: status,
            p_review_notes:
              reviewNotes,
          } as never,
        );

      if (rpcError) {
        throw rpcError;
      }

      setMessage(
        `Staff verification changed to ${statusLabel(
          status,
        )}.`,
      );

      await loadVerification();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update staff verification.",
      );
    }
  }

  const staffRows =
    useMemo(
      () =>
        members.map(
          (member) => {
            const profileLink =
              profileLinks.find(
                (link) =>
                  link.membership_id ===
                    member.id &&
                  link.status ===
                    "active",
              ) ?? null;

            const verification =
              memberVerifications.find(
                (item) =>
                  item.membership_id ===
                  member.id,
              ) ?? null;

            let state:
              StaffVerificationState;

            if (!profileLink) {
              state =
                "unlinked";
            } else if (
              verification?.status ===
              "approved"
            ) {
              state =
                "verified";
            } else if (
              verification?.status ===
              "rejected"
            ) {
              state =
                "rejected";
            } else {
              state =
                "pending";
            }

            return {
              member,
              profileLink,
              verification,
              state,
            };
          },
        ),
      [
        members,
        memberVerifications,
        profileLinks,
      ],
    );

  const staffCounts =
    useMemo(
      () => ({
        all:
          staffRows.length,

        verified:
          staffRows.filter(
            (row) =>
              row.state ===
              "verified",
          ).length,

        pending:
          staffRows.filter(
            (row) =>
              row.state ===
              "pending",
          ).length,

        rejected:
          staffRows.filter(
            (row) =>
              row.state ===
              "rejected",
          ).length,

        unlinked:
          staffRows.filter(
            (row) =>
              row.state ===
              "unlinked",
          ).length,
      }),
      [staffRows],
    );

  const filteredStaffRows =
    useMemo(
      () =>
        staffFilter === "all"
          ? staffRows
          : staffRows.filter(
              (row) =>
                row.state ===
                staffFilter,
            ),
      [
        staffFilter,
        staffRows,
      ],
    );

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09152c] text-white">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex items-center gap-3 text-slate-300">
            <RefreshCw className="h-5 w-5 animate-spin text-yellow-400" />

            Loading verification workspace...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09152c] text-white">
      <header className="border-b border-slate-700/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-white">
              <BadgeCheck className="h-5 w-5 text-slate-900" />
            </div>

            <div>
              <div className="text-xl font-bold">
                ZebraLink
              </div>

              <div className="text-sm text-slate-400">
                Enterprise Verification
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/enterprise?organization=${organizationId ?? ""}`,
              )
            }
            className="inline-flex items-center gap-2 font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />

            Workspace
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
        <section>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-yellow-400">
            <ShieldCheck className="h-5 w-5" />

            Verification & Trust
          </div>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-4xl font-black sm:text-5xl">
                {organisation?.name ??
                  "Organisation"}
              </h1>

              <p className="mt-3 max-w-3xl text-lg text-slate-300">
                Manage internal staff verification
                and submit your organisation for
                official ZebraLink verification.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-slate-600 px-3 py-1 text-sm">
                  {statusLabel(
                    currentMembership?.role ??
                      "member",
                  )}{" "}
                  Access
                </span>

                <span className="rounded-full border border-slate-600 px-3 py-1 text-sm text-slate-300">
                  Database controlled
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                void loadVerification(
                  true,
                )
              }
              disabled={
                refreshing
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-yellow-400 px-6 py-3 font-bold text-yellow-400 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />

              Refresh
            </button>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-500/50 bg-red-950/30 px-5 py-4 text-red-200">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-yellow-400/50 bg-yellow-400/10 px-5 py-4 text-yellow-100">
            {message}
          </div>
        )}

        <section className="rounded-2xl border border-slate-700 bg-[#10203d] p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-yellow-400" />

                <h2 className="text-2xl font-black">
                  Organisation verification
                </h2>
              </div>

              <p className="mt-2 text-slate-300">
                Submit organisation information to
                ZebraLink for platform-controlled
                review.
              </p>
            </div>

            <StatusBadge
  status={
    organisation?.verification_status === "verified"
      ? "approved"
      : request
        ? request.status
        : "not_started"
  }
/>
          </div>

          {request?.platform_review_notes && (
            <div className="mt-6 rounded-xl border border-yellow-400/40 bg-yellow-400/10 p-5">
              <div className="font-bold text-yellow-300">
                ZebraLink review notes
              </div>

              <p className="mt-2 text-slate-200">
                {
                  request.platform_review_notes
                }
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="font-semibold">
                Legal organisation name
              </span>

              <input
                value={
                  form.legal_name
                }
                disabled={
                  !canManage ||
                  !requestEditable
                }
                onChange={(
                  event,
                ) =>
                  updateField(
                    "legal_name",
                    event.target
                      .value,
                  )
                }
                className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
              />
            </label>

            <label className="space-y-2">
              <span className="font-semibold">
                Registration number
              </span>

              <input
                value={
                  form.registration_number
                }
                disabled={
                  !canManage ||
                  !requestEditable
                }
                onChange={(
                  event,
                ) =>
                  updateField(
                    "registration_number",
                    event.target
                      .value,
                  )
                }
                className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
              />
            </label>

            <label className="space-y-2">
              <span className="font-semibold">
                Business email
              </span>

              <input
                type="email"
                value={
                  form.business_email
                }
                disabled={
                  !canManage ||
                  !requestEditable
                }
                onChange={(
                  event,
                ) =>
                  updateField(
                    "business_email",
                    event.target
                      .value,
                  )
                }
                className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
              />
            </label>

            <label className="space-y-2">
              <span className="font-semibold">
                Website
              </span>

              <input
                value={
                  form.website
                }
                disabled={
                  !canManage ||
                  !requestEditable
                }
                onChange={(
                  event,
                ) =>
                  updateField(
                    "website",
                    event.target
                      .value,
                  )
                }
                className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
              />
            </label>

            <label className="space-y-2">
              <span className="font-semibold">
                Country
              </span>

              <input
                value={
                  form.country
                }
                disabled={
                  !canManage ||
                  !requestEditable
                }
                onChange={(
                  event,
                ) =>
                  updateField(
                    "country",
                    event.target
                      .value,
                  )
                }
                className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
              />
            </label>

            <label className="space-y-2">
              <span className="font-semibold">
                Business address
              </span>

              <input
                value={
                  form.address
                }
                disabled={
                  !canManage ||
                  !requestEditable
                }
                onChange={(
                  event,
                ) =>
                  updateField(
                    "address",
                    event.target
                      .value,
                  )
                }
                className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
              />
            </label>
          </div>

          <label className="mt-5 block space-y-2">
            <span className="font-semibold">
              Why should this organisation be
              verified?
            </span>

            <textarea
              rows={5}
              value={
                form.reason
              }
              disabled={
                !canManage ||
                !requestEditable
              }
              onChange={(
                event,
              ) =>
                updateField(
                  "reason",
                  event.target
                    .value,
                )
              }
              className="w-full rounded-xl border border-slate-600 bg-[#09152c] px-4 py-3 outline-none focus:border-yellow-400 disabled:opacity-60"
            />
          </label>

          {request && (
            <div className="mt-6 grid gap-4 border-t border-slate-700 pt-6 sm:grid-cols-3">
              <div>
                <div className="text-xs font-bold uppercase text-slate-400">
                  Created
                </div>

                <div className="mt-1">
                  {formatDate(
                    request.created_at,
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase text-slate-400">
                  Submitted
                </div>

                <div className="mt-1">
                  {formatDate(
                    request.submitted_at,
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase text-slate-400">
                  Reviewed
                </div>

                <div className="mt-1">
                  {formatDate(
                    request.reviewed_at,
                  )}
                </div>
              </div>
            </div>
          )}

          {canManage &&
            requestEditable && (
              <div className="mt-7 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() =>
                    void saveDraft()
                  }
                  disabled={
                    saving ||
                    submitting
                  }
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-yellow-400 px-5 py-3 font-bold text-yellow-400 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />

                  {saving
                    ? "Saving..."
                    : "Save draft"}
                </button>

                {request && (
                  <button
                    type="button"
                    onClick={() =>
                      void submitRequest()
                    }
                    disabled={
                      saving ||
                      submitting
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-black text-slate-950 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />

                    {submitting
                      ? "Submitting..."
                      : "Submit for review"}
                  </button>
                )}
              </div>
            )}

          {!canManage && (
            <div className="mt-7 rounded-xl border border-slate-600 p-4 text-slate-300">
              Organisation verification submissions
              are managed by organisation Owners and
              Admins.
            </div>
          )}

          {request &&
            !requestEditable &&
            request.status !==
              "approved" && (
              <div className="mt-7 rounded-xl border border-slate-600 p-4 text-slate-300">
                This verification request is
                currently{" "}
                <strong>
                  {statusLabel(
                    request.status,
                  )}
                </strong>{" "}
                and cannot be edited while ZebraLink
                is reviewing it.
              </div>
            )}
        </section>

        <section className="rounded-2xl border border-slate-700 bg-[#10203d] p-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="flex items-start gap-3">
              <UserCheck className="mt-1 h-6 w-6 shrink-0 text-yellow-400" />

              <div>
                <h2 className="text-2xl font-black">
                  Staff verification management
                </h2>

                <p className="mt-1 max-w-3xl text-slate-300">
                  Review active staff, confirm who has
                  linked a ZebraLink card and manage
                  representative verification directly
                  from the Enterprise workspace.
                </p>
              </div>
            </div>

            {canManage ? (
              <span className="inline-flex w-fit rounded-full border border-yellow-400/40 bg-yellow-400/10 px-3 py-1 text-sm font-bold text-yellow-300">
                Owner/Admin controls
              </span>
            ) : (
              <span className="inline-flex w-fit rounded-full border border-slate-600 px-3 py-1 text-sm font-semibold text-slate-300">
                Read only
              </span>
            )}
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <button
              type="button"
              onClick={() =>
                setStaffFilter(
                  "all",
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                staffFilter === "all"
                  ? "border-yellow-400 bg-yellow-400/10"
                  : "border-slate-700 bg-[#09152c]"
              }`}
            >
              <div className="text-3xl font-black">
                {
                  staffCounts.all
                }
              </div>

              <div className="mt-1 text-sm text-slate-300">
                Active staff
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStaffFilter(
                  "verified",
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                staffFilter ===
                "verified"
                  ? "border-emerald-400 bg-emerald-400/10"
                  : "border-slate-700 bg-[#09152c]"
              }`}
            >
              <div className="text-3xl font-black text-emerald-300">
                {
                  staffCounts.verified
                }
              </div>

              <div className="mt-1 text-sm text-slate-300">
                Verified
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStaffFilter(
                  "pending",
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                staffFilter ===
                "pending"
                  ? "border-amber-400 bg-amber-400/10"
                  : "border-slate-700 bg-[#09152c]"
              }`}
            >
              <div className="text-3xl font-black text-amber-300">
                {
                  staffCounts.pending
                }
              </div>

              <div className="mt-1 text-sm text-slate-300">
                Pending
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStaffFilter(
                  "rejected",
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                staffFilter ===
                "rejected"
                  ? "border-red-400 bg-red-400/10"
                  : "border-slate-700 bg-[#09152c]"
              }`}
            >
              <div className="text-3xl font-black text-red-300">
                {
                  staffCounts.rejected
                }
              </div>

              <div className="mt-1 text-sm text-slate-300">
                Rejected
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStaffFilter(
                  "unlinked",
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                staffFilter ===
                "unlinked"
                  ? "border-slate-400 bg-slate-700/40"
                  : "border-slate-700 bg-[#09152c]"
              }`}
            >
              <div className="text-3xl font-black text-slate-300">
                {
                  staffCounts.unlinked
                }
              </div>

              <div className="mt-1 text-sm text-slate-300">
                Unlinked
              </div>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {STAFF_FILTERS.map(
              (filter) => (
                <button
                  key={
                    filter.value
                  }
                  type="button"
                  onClick={() =>
                    setStaffFilter(
                      filter.value,
                    )
                  }
                  className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                    staffFilter ===
                    filter.value
                      ? "border-yellow-400 bg-yellow-400 text-slate-950"
                      : "border-slate-600 text-slate-300 hover:border-slate-400"
                  }`}
                >
                  {
                    filter.label
                  }
                </button>
              ),
            )}
          </div>

          <div className="mt-7 space-y-4">
            {filteredStaffRows.map(
              ({
                member,
                profileLink,
                verification,
                state,
              }) => (
                <div
                  key={
                    member.id
                  }
                  className="rounded-xl border border-slate-700 bg-[#09152c] p-5"
                >
                  <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="break-all text-lg font-black">
                          {member.invited_email ??
  (member.user_id === user?.id
    ? currentAccountEmail
    : null) ??
  member.job_title ??
  `${statusLabel(member.role)} member`}
                        </div>

                        <StaffVerificationBadge
                          state={
                            state
                          }
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                        <span>
                          Role:{" "}
                          {statusLabel(
                            member.role,
                          )}
                        </span>

                        {member.job_title && (
                          <span>
                            Job title:{" "}
                            {
                              member.job_title
                            }
                          </span>
                        )}

                        <span>
                          Membership:{" "}
                          {statusLabel(
                            member.status,
                          )}
                        </span>
                      </div>

                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <div className="rounded-lg border border-slate-700 bg-[#10203d] p-4">
                          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            ZebraLink card
                          </div>

                          {profileLink ? (
                            <>
                              <div className="mt-2 font-bold text-emerald-300">
                                Linked
                              </div>

                              <div className="mt-1 break-all text-xs text-slate-400">
                                Profile ID:{" "}
                                {
                                  profileLink.profile_id
                                }
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="mt-2 font-bold text-slate-300">
                                Not linked
                              </div>

                              <div className="mt-1 text-sm leading-6 text-slate-400">
                                This staff member must
                                link a ZebraLink card
                                before representative
                                verification can be
                                approved.
                              </div>
                            </>
                          )}
                        </div>

                        <div className="rounded-lg border border-slate-700 bg-[#10203d] p-4">
                          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Verification review
                          </div>

                          <div className="mt-2 font-bold">
                            {verification
                              ? statusLabel(
                                  verification.status,
                                )
                              : profileLink
                                ? "Not reviewed"
                                : "Unavailable"}
                          </div>

                          <div className="mt-1 text-sm leading-6 text-slate-400">
                            {verification?.reviewed_at
                              ? `Reviewed ${formatDate(
                                  verification.reviewed_at,
                                )}`
                              : profileLink
                                ? "Awaiting organisation review."
                                : "Link a card first."}
                          </div>
                        </div>
                      </div>

                      {verification?.review_notes && (
                        <div className="mt-4 rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300">
                          <span className="font-bold text-slate-200">
                            Review note:
                          </span>{" "}
                          {
                            verification.review_notes
                          }
                        </div>
                      )}
                    </div>

                    <div className="xl:w-72">
                      {canManage ? (
                        profileLink ? (
                          <div className="grid gap-2">
                            <button
                              type="button"
                              disabled={
                                verification?.status ===
                                "approved"
                              }
                              onClick={() =>
                                void setMemberVerification(
                                  member.id,
                                  "approved",
                                )
                              }
                              className="rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-black text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Mark Verified
                            </button>

                            <button
                              type="button"
                              disabled={
                                verification?.status ===
                                "pending"
                              }
                              onClick={() =>
                                void setMemberVerification(
                                  member.id,
                                  "pending",
                                )
                              }
                              className="rounded-lg border border-slate-500 px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Mark Pending
                            </button>

                            <button
                              type="button"
                              disabled={
                                verification?.status ===
                                "rejected"
                              }
                              onClick={() =>
                                void setMemberVerification(
                                  member.id,
                                  "rejected",
                                )
                              }
                              className="rounded-lg border border-red-500 px-4 py-2.5 text-sm font-bold text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Reject Verification
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-slate-600 bg-slate-900/40 p-4">
                            <div className="font-bold text-slate-200">
                              Card link required
                            </div>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                              Verification controls are
                              disabled until this staff
                              member has an active linked
                              ZebraLink card.
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/enterprise/staff?organization=${organizationId ?? ""}`,
                                )
                              }
                              className="mt-4 w-full rounded-lg border border-yellow-400 px-4 py-2 text-sm font-bold text-yellow-300"
                            >
                              Open Staff & Roles
                            </button>
                          </div>
                        )
                      ) : (
                        <div className="rounded-xl border border-slate-700 p-4 text-sm leading-6 text-slate-400">
                          Verification changes are
                          available to organisation
                          Owners and Admins.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ),
            )}

            {staffRows.length ===
              0 && (
              <div className="rounded-xl border border-slate-700 p-8 text-center text-slate-400">
                No active organisation members found.
              </div>
            )}

            {staffRows.length >
              0 &&
              filteredStaffRows.length ===
                0 && (
                <div className="rounded-xl border border-slate-700 p-8 text-center text-slate-400">
                  No staff members match the selected
                  verification filter.
                </div>
              )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-[#10203d] p-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-yellow-400" />

            <div>
              <div className="font-black">
                ZebraLink verification security
              </div>

              <p className="mt-2 leading-7 text-slate-300">
                Staff verification is controlled by
                organisation permissions. Official
                organisation verification is submitted
                through controlled ZebraLink database
                functions. Organisation users cannot
                directly grant themselves official
                ZebraLink organisation verification.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}