import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useNavigate } from 'react-router-dom';

import {
  Activity,
  BadgeCheck,
  Building2,
  ChevronRight,
  LogOut,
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

const roleLabels: Record<OrganizationRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  manager: 'Manager',
  member: 'Member',
  viewer: 'Viewer',
};

export default function EnterpriseDashboard() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [contexts, setContexts] = useState<EnterpriseContext[]>([]);
  const [selectedOrgId, setSelectedOrgId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] =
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

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    void loadEnterpriseContext();
  }, [user, navigate, loadEnterpriseContext]);

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  if (loading) {
    return (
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
              onClick={() =>
                navigate('/dashboard')
              }
            >
              ← Dashboard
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
              ← Dashboard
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
              onClick={() =>
                navigate('/dashboard')
              }
              className="hidden sm:inline-flex"
            >
              ← Dashboard
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                navigate('/my-card')
              }
              className="hidden sm:inline-flex"
            >
              My Cards
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                void handleSignOut()
              }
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

            {contexts.length > 1 && (
              <div className="w-full lg:w-72">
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
                Access is enforced by your
                organisation role and ZebraLink
                database security.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}