import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type Organisation = {
  id: string;
  name: string;
};

type Membership = {
  id: string;
  organization_id: string;
  user_id: string | null;
  invited_email: string | null;
  role: string;
  status: string;
};

type OrganizationMember = {
  id: string;
  user_id: string | null;
  invited_email: string | null;
  employee_reference: string | null;
  job_title: string | null;
  role: string;
  status: string;
};

type AuditLog = {
  id: string;
  organization_id: string;
  actor_user_id: string | null;
  target_member_id: string | null;
  action: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

function prettyAction(action: string) {
  return action
    .replace(/\./g, " ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function EnterpriseActivity() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const organizationId = searchParams.get("organization");

  const [organisation, setOrganisation] =
    useState<Organisation | null>(null);

  const [membership, setMembership] =
    useState<Membership | null>(null);

  const [logs, setLogs] =
  useState<AuditLog[]>([]);

const [members, setMembers] =
  useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const canViewAudit =
    membership?.role === "owner" ||
    membership?.role === "admin";

  const loadActivity = useCallback(
    async (showRefreshState = false) => {
      if (!organizationId || !user?.id) {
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
        ] = await Promise.all([
          supabase
            .from("organizations")
            .select("id, name")
            .eq("id", organizationId)
            .maybeSingle(),

          supabase
            .from("organization_members")
            .select(
              "id, organization_id, user_id, invited_email, role, status",
            )
            .eq("organization_id", organizationId)
            .eq("user_id", user.id)
            .eq("status", "active")
            .maybeSingle(),
        ]);

        if (organisationResult.error) {
          throw organisationResult.error;
        }

        if (membershipResult.error) {
          throw membershipResult.error;
        }

        if (!membershipResult.data) {
          throw new Error(
            "You do not have active access to this organisation.",
          );
        }

        const loadedMembership =
          membershipResult.data as Membership;

        setOrganisation(
          organisationResult.data as Organisation,
        );

        setMembership(loadedMembership);

        const allowed =
          loadedMembership.role === "owner" ||
          loadedMembership.role === "admin";

        if (!allowed) {
          setLogs([]);
          return;
        }

        const [
  logsResult,
  membersResult,
] = await Promise.all([
  supabase
    .from("organization_audit_logs")
    .select(
      "id, organization_id, actor_user_id, target_member_id, action, metadata, created_at",
    )
    .eq("organization_id", organizationId)
    .order("created_at", {
      ascending: false,
    })
    .limit(100),

  supabase
    .from("organization_members")
    .select(
      "id, user_id, invited_email, employee_reference, job_title, role, status",
    )
    .eq("organization_id", organizationId),
]);

if (logsResult.error) {
  throw logsResult.error;
}

if (membersResult.error) {
  throw membersResult.error;
}

setLogs(
  (logsResult.data ?? []) as AuditLog[],
);

setMembers(
  (membersResult.data ?? []) as OrganizationMember[],
);
      } catch (caughtError) {
        console.error(
          "Unable to load enterprise activity:",
          caughtError,
        );

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Unable to load activity history.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [organizationId, user?.id],
  );

  useEffect(() => {
    void loadActivity();
  }, [loadActivity]);

 const activityCount = useMemo(
  () => logs.length,
  [logs],
);

const memberLookup = useMemo(() => {
  return new Map(
    members.map((member) => [
      member.id,
      member,
    ]),
  );
}, [members]);

function getTargetMemberLabel(
  targetMemberId: string | null,
) {
  if (!targetMemberId) {
    return "Organisation event";
  }

  const member =
    memberLookup.get(targetMemberId);

  if (!member) {
  return "Staff member";
}

if (member.user_id === user?.id) {
  const roleLabel =
    member.role.charAt(0).toUpperCase() +
    member.role.slice(1);

  return `You (${roleLabel})`;
}

if (member.invited_email) {
  return member.invited_email;
}

  if (member.employee_reference) {
    return `Staff ${member.employee_reference}`;
  }

  if (member.job_title) {
    return member.job_title;
  }

  return "Staff member";
}

  if (loading) {
    return (
      <div className="min-h-screen bg-[#071225] text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-300">
          <RefreshCw className="h-5 w-5 animate-spin" />
          Loading Enterprise activity...
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#071225] text-white">
      <header className="border-b border-slate-800 bg-[#071225]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-2 text-slate-950">
              <Activity className="h-5 w-5" />
            </div>

            <div>
              <div className="text-xl font-black">
                ZebraLink
              </div>
              <div className="text-sm text-slate-400">
                Enterprise Activity & Audit
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/enterprise")
            }
            className="flex items-center gap-2 font-bold text-white hover:text-yellow-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Workspace
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-black uppercase tracking-wide text-yellow-400">
              <ShieldCheck className="h-5 w-5" />
              Enterprise Governance
            </div>

            <h1 className="text-4xl font-black md:text-5xl">
              Activity & Audit
            </h1>

            <p className="mt-3 max-w-3xl text-lg text-slate-300">
              Review important organisation actions and
              operational history for{" "}
              <strong className="text-white">
                {organisation?.name ??
                  "this organisation"}
              </strong>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void loadActivity(true)
            }
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-yellow-400 px-6 py-3 font-black text-yellow-400 hover:bg-yellow-400 hover:text-slate-950 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/50 bg-red-500/10 px-5 py-4 text-red-200">
            {error}
          </div>
        )}

        {!canViewAudit ? (
          <div className="rounded-2xl border border-slate-700 bg-[#10203d] p-8">
            <ShieldCheck className="mb-4 h-8 w-8 text-yellow-400" />

            <h2 className="text-2xl font-black">
              Restricted audit access
            </h2>

            <p className="mt-3 text-slate-300">
              Enterprise audit history is available to
              organisation Owners and Admins.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-yellow-400 bg-[#10203d] p-6">
                <div className="text-3xl font-black">
                  {activityCount}
                </div>
                <div className="mt-1 text-slate-300">
                  Recent events
                </div>
              </div>

              <div className="rounded-2xl border border-slate-700 bg-[#10203d] p-6">
                <div className="text-xl font-black capitalize">
                  {membership?.role ?? "—"}
                </div>
                <div className="mt-1 text-slate-300">
                  Your access
                </div>
              </div>

              <div className="rounded-2xl border border-slate-700 bg-[#10203d] p-6">
                <div className="text-xl font-black">
                  Database controlled
                </div>
                <div className="mt-1 text-slate-300">
                  Audit integrity
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#10203d]">
              <div className="border-b border-slate-700 px-6 py-5">
                <h2 className="text-2xl font-black">
                  Organisation timeline
                </h2>

                <p className="mt-1 text-slate-300">
                  Latest controlled Enterprise actions.
                </p>
              </div>

              {logs.length === 0 ? (
                <div className="px-6 py-16 text-center text-slate-400">
                  No audit activity found.
                </div>
              ) : (
                <div className="divide-y divide-slate-700">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col gap-4 px-6 py-5 md:flex-row md:items-start md:justify-between"
                    >
                      <div className="flex gap-4">
                        <div className="mt-1 rounded-xl bg-yellow-400/10 p-2 text-yellow-400">
                          <Activity className="h-5 w-5" />
                        </div>

                        <div>
                          <div className="font-black text-white">
                            {prettyAction(log.action)}
                          </div>

                          <div className="mt-1 text-sm text-slate-400">
  {log.target_member_id
    ? `Target staff: ${getTargetMemberLabel(
        log.target_member_id,
      )}`
    : "Organisation event"}
</div>

                          {log.metadata &&
                            Object.keys(
                              log.metadata,
                            ).length > 0 && (
                              <details className="mt-3">
                                <summary className="cursor-pointer text-sm font-bold text-yellow-400">
                                  View event details
                                </summary>

                                <pre className="mt-3 max-w-3xl overflow-auto rounded-xl bg-[#071225] p-4 text-xs text-slate-300">
                                  {JSON.stringify(
                                    log.metadata,
                                    null,
                                    2,
                                  )}
                                </pre>
                              </details>
                            )}
                        </div>
                      </div>

                      <div className="flex min-w-fit items-center gap-2 text-sm text-slate-400">
                        <UserRound className="h-4 w-4" />
                        {formatDate(log.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="mt-8 rounded-2xl border border-slate-700 bg-[#10203d] p-6">
          <div className="flex gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 flex-none text-yellow-400" />

            <div>
              <div className="font-black">
                ZebraLink audit security
              </div>

              <p className="mt-1 leading-7 text-slate-300">
                Enterprise activity is recorded through
                controlled ZebraLink database operations.
                Audit visibility remains governed by
                organisation permissions and database row
                level security.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}