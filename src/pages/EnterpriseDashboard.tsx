import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useNavigate } from 'react-router-dom';

import {
  Activity,
  ArrowLeft,
  BadgeCheck,
  Building2,
  Check,
  ChevronRight,
  Circle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserRoundCog,
  Users,
  UsersRound,
} from 'lucide-react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

type OrganizationRole =
  | 'owner'
  | 'admin'
  | 'manager'
  | 'member'
  | 'viewer';

type Membership = {
  id: string;
  organization_id: string;
  user_id: string | null;
  team_id: string | null;
  role: OrganizationRole;
  status: string;
  job_title: string | null;
};

type Organization = {
  id: string;
  name: string;
  slug: string;
  status: string;
  verification_status: string;
};

type EnterpriseContext = {
  membership: Membership;
  organization: Organization;
};

type OrganizationOnboardingState = {
  organization_id: string;
  organization_name: string;
  organization_status: string;
  verification_status: string;
  current_user_membership_id: string;
  current_user_role: OrganizationRole;
  owner_assigned: boolean;
  organization_profile_complete: boolean;
  verification_request_exists: boolean;
  verification_request_id: string | null;
  verification_request_status: string | null;
  verification_submitted: boolean;
  organization_verified: boolean;
  team_count: number;
  active_staff_count: number;
  invited_staff_count: number;
  teams_configured: boolean;
  staff_configured: boolean;
  onboarding_stage:
    | 'organization_created'
    | 'owner_assigned'
    | 'profile_completed'
    | 'verification_preparation'
    | 'verification_review'
    | 'organization_verified'
    | 'workforce_setup'
    | 'operational'
    | string;
  onboarding_stage_number: number;
  onboarding_complete: boolean;
  next_action: string;
};

type RpcError = {
  message: string;
};

type OnboardingRpcResponse = {
  data: unknown;
  error: RpcError | null;
};

const roleLabels: Record<OrganizationRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  manager: 'Manager',
  member: 'Member',
  viewer: 'Viewer',
};

function prettyStatus(value: string | null | undefined) {
  if (!value) return 'Not started';

  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normaliseCount(value: number | string | null | undefined) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getOnboardingAction(
  state: OrganizationOnboardingState,
  organizationId: string,
) {
  const verificationUrl =
    `/enterprise/verification?organization=${organizationId}`;
  const teamsUrl =
    `/enterprise/teams?organization=${organizationId}`;
  const staffUrl =
    `/enterprise/staff?organization=${organizationId}`;

  switch (state.onboarding_stage) {
    case 'organization_created':
    case 'owner_assigned':
    case 'profile_completed':
    case 'verification_preparation':
    case 'verification_review':
      return {
        label:
          state.onboarding_stage === 'verification_review'
            ? 'Open Verification'
            : 'Continue Verification Setup',
        url: verificationUrl,
      };

    case 'organization_verified':
      return {
        label: 'Set Up Teams',
        url: teamsUrl,
      };

    case 'workforce_setup':
      if (!state.teams_configured) {
        return {
          label: 'Set Up Teams',
          url: teamsUrl,
        };
      }

      return {
        label: 'Manage Staff',
        url: staffUrl,
      };

    case 'operational':
      return {
        label: 'Open Staff & Roles',
        url: staffUrl,
      };

    default:
      return {
        label: 'Open Verification',
        url: verificationUrl,
      };
  }
}

export default function EnterpriseDashboard() {
  const navigate = useNavigate();
  const {
  user,
  signOut,
  loading: authLoading,
} = useAuth();

  const [contexts, setContexts] =
    useState<EnterpriseContext[]>([]);

  const [selectedOrgId, setSelectedOrgId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [onboardingState, setOnboardingState] =
    useState<OrganizationOnboardingState | null>(null);

  const [onboardingLoading, setOnboardingLoading] =
    useState(false);

  const [onboardingError, setOnboardingError] =
    useState<string | null>(null);

  const selectedContext = useMemo(() => {
    if (!contexts.length) return null;

    return (
      contexts.find(
        (context) =>
          context.organization.id === selectedOrgId,
      ) ?? contexts[0]
    );
  }, [contexts, selectedOrgId]);

  const loadEnterpriseContext = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setLoadError(null);

    try {
      const {
        data: memberships,
        error: membershipError,
      } = await supabase
        .from('organization_members')
        .select(
          `
            id,
            organization_id,
            user_id,
            team_id,
            role,
            status,
            job_title
          `,
        )
        .eq('user_id', user.id)
        .eq('status', 'active');

      if (membershipError) {
        throw membershipError;
      }

      if (!memberships?.length) {
        setContexts([]);
        setSelectedOrgId(null);
        return;
      }

      const organizationIds = memberships.map(
        (membership) => membership.organization_id,
      );

      const {
        data: organizations,
        error: organizationError,
      } = await supabase
        .from('organizations')
        .select(
          `
            id,
            name,
            slug,
            status,
            verification_status
          `,
        )
        .in('id', organizationIds);

      if (organizationError) {
        throw organizationError;
      }

      const organizationMap = new Map(
        (organizations ?? []).map((organization) => [
          organization.id,
          organization,
        ]),
      );

      const enterpriseContexts: EnterpriseContext[] =
        memberships
          .map((membership) => {
            const organization = organizationMap.get(
              membership.organization_id,
            );

            if (!organization) return null;

            return {
              membership: membership as Membership,
              organization:
                organization as Organization,
            };
          })
          .filter(
            (
              context,
            ): context is EnterpriseContext =>
              context !== null,
          );

      setContexts(enterpriseContexts);

      if (enterpriseContexts.length > 0) {
        setSelectedOrgId((current) => {
          const stillExists =
            enterpriseContexts.some(
              (context) =>
                context.organization.id === current,
            );

          return stillExists
            ? current
            : enterpriseContexts[0].organization.id;
        });
      }
    } catch (error) {
      console.error(
        'Failed to load Enterprise workspace:',
        error,
      );

      setLoadError(
        'We could not load your organisation workspace.',
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadOnboardingState = useCallback(
    async (organizationId: string) => {
      setOnboardingLoading(true);
      setOnboardingError(null);

      try {
        const rpcClient = supabase as unknown as {
          rpc: (
            functionName: string,
            args: Record<string, unknown>,
          ) => Promise<OnboardingRpcResponse>;
        };

        const { data, error } = await rpcClient.rpc(
          'enterprise_organization_onboarding_state',
          {
            p_organization_id: organizationId,
          },
        );

        if (error) {
          throw new Error(error.message);
        }

        const rawRow = Array.isArray(data)
          ? data[0]
          : data;

        if (!rawRow || typeof rawRow !== 'object') {
          throw new Error(
            'No onboarding state was returned.',
          );
        }

        const row =
          rawRow as OrganizationOnboardingState;

        setOnboardingState({
          ...row,
          team_count: normaliseCount(row.team_count),
          active_staff_count: normaliseCount(
            row.active_staff_count,
          ),
          invited_staff_count: normaliseCount(
            row.invited_staff_count,
          ),
        });
      } catch (error) {
        console.error(
          'Failed to load Enterprise onboarding state:',
          error,
        );

        setOnboardingState(null);
        setOnboardingError(
          'Enterprise setup status could not be loaded. Your workspace modules remain available.',
        );
      } finally {
        setOnboardingLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
  if (authLoading) {
    return;
  }

  if (!user) {
    navigate('/auth?redirect=/enterprise', {
      replace: true,
    });
    return;
  }

  void loadEnterpriseContext();
}, [
  authLoading,
  user,
  navigate,
  loadEnterpriseContext,
]);
  useEffect(() => {
    if (!selectedContext) {
      setOnboardingState(null);
      setOnboardingError(null);
      return;
    }

    void loadOnboardingState(
      selectedContext.organization.id,
    );
  }, [selectedContext, loadOnboardingState]);

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  async function handleRefresh() {
    await loadEnterpriseContext();

    if (selectedContext) {
      await loadOnboardingState(
        selectedContext.organization.id,
      );
    }
  }

if (authLoading || loading) {    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-11 h-11 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-4" />

          <p className="text-sm text-muted-foreground">
            Loading Enterprise workspace...
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-7 text-center">
          <Building2 className="w-10 h-10 text-primary mx-auto mb-4" />

          <h1 className="text-xl font-bold mb-2">
            Enterprise workspace unavailable
          </h1>

          <p className="text-sm text-muted-foreground mb-6">
            {loadError}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="gold"
              onClick={() =>
                void loadEnterpriseContext()
              }
            >
              Try Again
            </Button>

            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedContext) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border bg-background/95 backdrop-blur">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-3"
            >
              <img
                src={zebraLinkLogo}
                alt="ZebraLink"
                className="w-9 h-9"
              />

              <div className="text-left">
                <p className="font-bold leading-none">
                  ZebraLink
                </p>

                <p className="text-[11px] text-muted-foreground mt-1">
                  Enterprise
                </p>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="hidden sm:inline-flex"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/my-card')}
                className="hidden sm:inline-flex"
              >
                My Cards
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => void handleSignOut()}
                aria-label="Sign out"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <Building2 className="w-8 h-8 text-primary" />
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
              You're not part of an Enterprise workspace yet
            </h1>

            <p className="text-muted-foreground leading-relaxed">
              ZebraLink Enterprise workspaces are used by organisations
              to manage staff, teams, leads and representative
              verification.
            </p>

            <div className="mt-7 rounded-2xl border border-border bg-card p-5 text-left">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />

                <div>
                  <p className="font-semibold">
                    Have you been invited by an organisation?
                  </p>

                  <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                    Open the secure invitation link sent to your email.
                    Sign in or create your ZebraLink account using the
                    same email address that received the invitation.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-border bg-card/60 p-5 text-left">
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />

                <div>
                  <p className="font-semibold">
                    Want ZebraLink for your organisation?
                  </p>

                  <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                    Explore ZebraLink for Brands to learn how your
                    organisation can issue, manage and verify digital
                    business identities.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-7">
              <Button
                variant="gold"
                size="lg"
                onClick={() => navigate('/brands')}
                className="w-full"
              >
                ZebraLink for Brands
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/my-card')}
                className="w-full"
              >
                Return to My Cards
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mt-6">
              Enterprise access becomes available automatically once
              your organisation membership is active.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const { organization, membership } =
    selectedContext;

  const canManageStaff =
    membership.role === 'owner' ||
    membership.role === 'admin';

  const canManageTeams =
    membership.role === 'owner' ||
    membership.role === 'admin';

  const canViewVerification =
    membership.role === 'owner' ||
    membership.role === 'admin';

  const canManageOnboarding =
    membership.role === 'owner' ||
    membership.role === 'admin';

  const workspaceCards = [
    {
      title: 'Staff',
      description: canManageStaff
        ? 'Invite staff, manage roles and oversee organisation membership.'
        : 'View staff available within your organisation scope.',
      icon: UsersRound,
      action: () =>
        navigate(
          `/enterprise/staff?organization=${organization.id}`,
        ),
      visible: true,
    },
    {
      title: 'Teams',
      description: canManageTeams
        ? 'Create and manage teams, branches and staff assignments.'
        : 'View your assigned team and organisation structure.',
      icon: Users,
      action: () =>
        navigate(
          `/enterprise/teams?organization=${organization.id}`,
        ),
      visible: true,
    },
    {
      title: 'Enterprise Leads',
      description:
        'Manage captured contacts, assignments, follow-ups and lead activity.',
      icon: UserRoundCog,
      action: () =>
        navigate(
          `/enterprise/leads?organization=${organization.id}`,
        ),
      visible: true,
    },
    {
      title: 'Verification',
      description:
        'Manage staff verification and organisation verification requests.',
      icon: BadgeCheck,
      action: () =>
        navigate(
          `/enterprise/verification?organization=${organization.id}`,
        ),
      visible: canViewVerification,
    },
    {
      title: 'Activity & Audit',
      description:
        'Review important organisation actions and operational history.',
      icon: Activity,
      action: () =>
        navigate(
          `/enterprise/activity?organization=${organization.id}`,
        ),
      visible:
        membership.role === 'owner' ||
        membership.role === 'admin',
    },
  ].filter((item) => item.visible);

  const onboardingAction =
    onboardingState && canManageOnboarding
      ? getOnboardingAction(
          onboardingState,
          organization.id,
        )
      : null;
const currentStageNumber = onboardingState
  ? Math.max(
      0,
      Math.min(
        Number(onboardingState.onboarding_stage_number ?? 0),
        8,
      ),
    )
  : 0;

const isStageComplete = (stepNumber: number) =>
  currentStageNumber >= stepNumber;

const onboardingProgress =
  currentStageNumber === 0
    ? 0
    : Math.round((currentStageNumber / 8) * 100);

  const reviewComplete =
    onboardingState?.organization_verified === true ||
    onboardingState?.verification_request_status ===
      'approved';

  const reviewInProgress =
    onboardingState?.verification_request_status ===
      'submitted' ||
    onboardingState?.verification_request_status ===
      'under_review';

  const onboardingSteps = onboardingState
  ? [
      {
        number: 1,
        title: 'Organisation created',
        description: 'Enterprise workspace has been provisioned.',
        complete: isStageComplete(1),
        current: currentStageNumber === 1,
      },
      {
        number: 2,
        title: 'Owner assigned',
        description: 'An active organisation Owner is in place.',
        complete: isStageComplete(2),
        current: currentStageNumber === 2,
      },
      {
        number: 3,
        title: 'Organisation profile',
        description: 'Core company information is complete.',
        complete: isStageComplete(3),
        current: currentStageNumber === 3,
      },
      {
        number: 4,
        title: 'Verification submitted',
        description: 'Organisation verification has been submitted.',
        complete: isStageComplete(4),
        current: currentStageNumber === 4,
      },
      {
        number: 5,
        title: 'ZebraLink review',
        description: 'ZebraLink verification review completed.',
        complete: isStageComplete(5),
        current: currentStageNumber === 5,
      },
      {
        number: 6,
        title: 'Organisation verified',
        description:
          'Official ZebraLink organisation verification is active.',
        complete: isStageComplete(6),
        current: currentStageNumber === 6,
      },
      {
        number: 7,
        title: 'Teams & staff',
        description:
          'Organisation structure and workforce rollout are configured.',
        complete: isStageComplete(7),
        current: currentStageNumber === 7,
      },
      {
        number: 8,
        title: 'Operational',
        description: 'Enterprise onboarding is complete.',
        complete: isStageComplete(8),
        current: currentStageNumber === 8,
      },
    ]
  : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 shrink-0"
          >
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-9 h-9"
            />

            <div className="text-left hidden sm:block">
              <p className="font-bold leading-none">
                ZebraLink
              </p>

              <p className="text-[11px] text-muted-foreground mt-1">
                Enterprise
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="hidden sm:inline-flex"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/my-card')}
              className="hidden sm:inline-flex"
            >
              My Cards
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-10">
        <section className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-2">
                <ShieldCheck className="w-4 h-4" />
                Enterprise Workspace
              </div>

              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                {organization.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold">
                  {roleLabels[membership.role]}
                </span>

                <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                  {organization.status}
                </span>

                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                    organization.verification_status ===
                    'verified'
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-border bg-card text-muted-foreground'
                  }`}
                >
                  {organization.verification_status ===
                  'verified'
                    ? 'Verified Organisation'
                    : 'Organisation Unverified'}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 lg:items-end">
              {contexts.length > 1 && (
                <div className="w-full sm:w-72">
                  <label
                    htmlFor="enterprise-organization"
                    className="text-xs font-semibold text-muted-foreground block mb-2"
                  >
                    Organisation
                  </label>

                  <select
                    id="enterprise-organization"
                    value={organization.id}
                    onChange={(event) =>
                      setSelectedOrgId(
                        event.target.value,
                      )
                    }
                    className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {contexts.map((context) => (
                      <option
                        key={
                          context.organization.id
                        }
                        value={
                          context.organization.id
                        }
                      >
                        {
                          context.organization
                            .name
                        }
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button
                variant="outline"
                onClick={() => void handleRefresh()}
                disabled={
                  loading || onboardingLoading
                }
                className="shrink-0"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${
                    onboardingLoading
                      ? 'animate-spin'
                      : ''
                  }`}
                />
                Refresh
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card/70 overflow-hidden mb-8">
            <div className="p-5 md:p-6 border-b border-border">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />

                    <h2 className="text-xl md:text-2xl font-bold">
                      Enterprise Setup
                    </h2>
                  </div>

                  <p className="text-sm text-muted-foreground leading-relaxed mt-2 max-w-3xl">
                    Track this organisation from initial provisioning
                    through verification, team setup and staff rollout.
                  </p>
                </div>

                {onboardingState && (
                  <div className="lg:text-right">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Setup progress
                    </p>

                    <p className="text-2xl font-extrabold mt-1">
                      {onboardingProgress}%
                    </p>
                  </div>
                )}
              </div>

              {onboardingState && (
                <div className="mt-5">
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{
                        width: `${onboardingProgress}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {onboardingLoading &&
            !onboardingState ? (
              <div className="p-6 flex items-center gap-3 text-sm text-muted-foreground">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Loading organisation setup status...
              </div>
            ) : onboardingError ? (
              <div className="p-6">
                <div className="rounded-xl border border-border bg-background/50 p-4">
                  <p className="font-semibold">
                    Setup status unavailable
                  </p>

                  <p className="text-sm text-muted-foreground mt-1">
                    {onboardingError}
                  </p>

                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() =>
                      void loadOnboardingState(
                        organization.id,
                      )
                    }
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Try Again
                  </Button>
                </div>
              </div>
            ) : onboardingState ? (
              <>
                <div className="p-5 md:p-6">
                  <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                    {onboardingSteps.map((step) => (
                      <div
                        key={step.number}
                        className={`rounded-xl border p-4 ${
                          step.complete
                            ? 'border-emerald-500/35 bg-emerald-500/10'
                            : step.current
                              ? 'border-primary/45 bg-primary/10'
                              : 'border-border bg-background/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Step {step.number}
                          </p>

                          {step.complete ? (
                            <span className="w-6 h-6 rounded-full bg-emerald-500/15 flex items-center justify-center">
                              <Check className="w-4 h-4 text-emerald-400" />
                            </span>
                          ) : (
                            <Circle
                              className={`w-5 h-5 ${
                                step.current
                                  ? 'text-primary'
                                  : 'text-muted-foreground'
                              }`}
                            />
                          )}
                        </div>

                        <p className="font-semibold mt-3">
                          {step.title}
                        </p>

                        <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border p-5 md:p-6 bg-background/30">
                  <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
                    <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        {onboardingState.onboarding_complete
                          ? 'Setup complete'
                          : 'Your next step'}
                      </p>

                      <h3 className="text-lg font-bold mt-2">
                        {onboardingState.onboarding_complete
                          ? 'This Enterprise workspace is operational.'
                          : onboardingState.next_action}
                      </h3>

                      <p className="text-sm text-muted-foreground mt-2">
                        Current stage:{' '}
                        <span className="font-semibold text-foreground">
                          {prettyStatus(
                            onboardingState.onboarding_stage,
                          )}
                        </span>
                      </p>

                      {canManageOnboarding &&
                      onboardingAction ? (
                        <Button
                          variant="gold"
                          className="mt-4"
                          onClick={() =>
                            navigate(
                              onboardingAction.url,
                            )
                          }
                        >
                          {onboardingAction.label}
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-4">
                          Organisation onboarding actions are managed
                          by Owners and Admins.
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-border bg-card p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Organisation rollout
                      </p>

                      <div className="grid grid-cols-3 gap-3 mt-4">
                        <div>
                          <p className="text-2xl font-extrabold">
                            {onboardingState.team_count}
                          </p>

                          <p className="text-xs text-muted-foreground mt-1">
                            Teams
                          </p>
                        </div>

                        <div>
                          <p className="text-2xl font-extrabold">
                            {
                              onboardingState.active_staff_count
                            }
                          </p>

                          <p className="text-xs text-muted-foreground mt-1">
                            Active staff
                          </p>
                        </div>

                        <div>
                          <p className="text-2xl font-extrabold">
                            {
                              onboardingState.invited_staff_count
                            }
                          </p>

                          <p className="text-xs text-muted-foreground mt-1">
                            Invited
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-border">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-muted-foreground">
                            Verification
                          </span>

                          <span className="font-semibold">
                            {onboardingState.organization_verified
                              ? 'Verified'
                              : prettyStatus(
                                  onboardingState.verification_request_status,
                                )}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3 text-sm mt-3">
                          <span className="text-muted-foreground">
                            Access
                          </span>

                          <span className="font-semibold">
                            {
                              roleLabels[
                                onboardingState
                                  .current_user_role
                              ]
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {workspaceCards.map(
              ({
                title,
                description,
                icon: Icon,
                action,
              }) => (
                <button
                  key={title}
                  type="button"
                  onClick={action}
                  className="group text-left rounded-2xl border border-border bg-card p-5 md:p-6 hover:border-primary/40 hover:bg-card/80 transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>

                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>

                  <h2 className="font-bold text-lg mt-5">
                    {title}
                  </h2>

                  <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                    {description}
                  </p>
                </button>
              ),
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-card/60 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Your Enterprise Access
            </p>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {roleLabels[membership.role]}
                </p>

                <p className="text-sm text-muted-foreground mt-1">
                  {membership.job_title ||
                    'No job title assigned'}
                </p>
              </div>

              <p className="text-xs text-muted-foreground">
                Access is enforced by your organisation role and
                ZebraLink database security.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

