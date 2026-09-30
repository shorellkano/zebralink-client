import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import {
  ArrowLeft,
  Building2,
  GitBranch,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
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

type TeamType =
  | 'region'
  | 'state'
  | 'branch'
  | 'department'
  | 'team'
  | 'unit'
  | 'custom';

type TeamStatus =
  | 'active'
  | 'inactive'
  | 'archived';

type Organization = {
  id: string;
  name: string;
  slug: string;
  status: string;
  verification_status: string;
};

type OrganizationMembership = {
  id: string;
  organization_id: string;
  user_id: string | null;
  role: OrganizationRole;
  status: string;
};

type OrganizationTeam = {
  id: string;
  organization_id: string;
  parent_team_id: string | null;
  name: string;
  code: string | null;
  team_type: TeamType;
  status: TeamStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
};

type TeamMember = {
  id: string;
  team_id: string | null;
  status: string;
};

const teamTypeLabels: Record<TeamType, string> = {
  region: 'Region',
  state: 'State',
  branch: 'Branch',
  department: 'Department',
  team: 'Team',
  unit: 'Unit',
  custom: 'Custom',
};

const statusLabels: Record<TeamStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
  archived: 'Archived',
};

function errorMessage(error: unknown) {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

function sortTeams(
  teams: OrganizationTeam[],
) {
  return [...teams].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export default function EnterpriseTeams() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const organizationId =
    searchParams.get('organization');

  const [organization, setOrganization] =
    useState<Organization | null>(null);

  const [
    currentMembership,
    setCurrentMembership,
  ] =
    useState<OrganizationMembership | null>(
      null,
    );

  const [teams, setTeams] = useState<
    OrganizationTeam[]
  >([]);

  const [members, setMembers] = useState<
    TeamMember[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [workingId, setWorkingId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [createName, setCreateName] =
    useState('');

  const [createCode, setCreateCode] =
    useState('');

  const [
    createType,
    setCreateType,
  ] = useState<TeamType>('team');

  const [
    createParentId,
    setCreateParentId,
  ] = useState('');

  const [
    createLoading,
    setCreateLoading,
  ] = useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editName, setEditName] =
    useState('');

  const [editCode, setEditCode] =
    useState('');

  const [
    editType,
    setEditType,
  ] = useState<TeamType>('team');

  const [
    editParentId,
    setEditParentId,
  ] = useState('');

  const [
    editStatus,
    setEditStatus,
  ] = useState<TeamStatus>('active');

  const canManage =
    currentMembership?.status === 'active' &&
    (
      currentMembership.role === 'owner' ||
      currentMembership.role === 'admin'
    );

  const sortedTeams = useMemo(
    () => sortTeams(teams),
    [teams],
  );

  const activeCount = useMemo(
    () =>
      teams.filter(
        (team) => team.status === 'active',
      ).length,
    [teams],
  );

  const inactiveCount = useMemo(
    () =>
      teams.filter(
        (team) =>
          team.status === 'inactive',
      ).length,
    [teams],
  );

  const archivedCount = useMemo(
    () =>
      teams.filter(
        (team) =>
          team.status === 'archived',
      ).length,
    [teams],
  );

  const memberCountByTeam = useMemo(() => {
    const counts = new Map<string, number>();

    members.forEach((member) => {
      if (
        !member.team_id ||
        member.status === 'removed'
      ) {
        return;
      }

      counts.set(
        member.team_id,
        (counts.get(member.team_id) ?? 0) +
          1,
      );
    });

    return counts;
  }, [members]);

  const teamNameById = useMemo(() => {
    const names = new Map<string, string>();

    teams.forEach((team) => {
      names.set(team.id, team.name);
    });

    return names;
  }, [teams]);

  const loadTeams = useCallback(async () => {
    if (!user || !organizationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [
        organizationResult,
        membershipResult,
        teamsResult,
        membersResult,
      ] = await Promise.all([
        supabase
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
          .eq('id', organizationId)
          .single(),

        supabase
          .from('organization_members')
          .select(
            `
              id,
              organization_id,
              user_id,
              role,
              status
            `,
          )
          .eq(
            'organization_id',
            organizationId,
          )
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle(),

        supabase
          .from('organization_teams')
          .select(
            `
              id,
              organization_id,
              parent_team_id,
              name,
              code,
              team_type,
              status,
              created_by,
              created_at,
              updated_at
            `,
          )
          .eq(
            'organization_id',
            organizationId,
          )
          .order('name'),

        supabase
          .from('organization_members')
          .select(
            `
              id,
              team_id,
              status
            `,
          )
          .eq(
            'organization_id',
            organizationId,
          ),
      ]);

      if (organizationResult.error) {
        throw organizationResult.error;
      }

      if (membershipResult.error) {
        throw membershipResult.error;
      }

      if (!membershipResult.data) {
        throw new Error(
          'You do not have active access to this organisation.',
        );
      }

      if (teamsResult.error) {
        throw teamsResult.error;
      }

      if (membersResult.error) {
        throw membersResult.error;
      }

      setOrganization(
        organizationResult.data,
      );

      setCurrentMembership(
        membershipResult.data as OrganizationMembership,
      );

      setTeams(
        (teamsResult.data ??
          []) as OrganizationTeam[],
      );

      setMembers(
        (membersResult.data ??
          []) as TeamMember[],
      );
    } catch (caughtError) {
      console.error(
        'Enterprise teams load failed:',
        caughtError,
      );

      setError(errorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }, [organizationId, user]);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      navigate(
        `/auth?redirect=${encodeURIComponent(
          `/enterprise/teams${
            organizationId
              ? `?organization=${organizationId}`
              : ''
          }`,
        )}`,
      );

      return;
    }

    void loadTeams();
  }, [
    authLoading,
    loadTeams,
    navigate,
    organizationId,
    user,
  ]);

  async function handleCreateTeam() {
    if (
      !organizationId ||
      !canManage
    ) {
      return;
    }

    const name = createName.trim();

    if (!name) {
      setError('Enter a team name.');
      return;
    }

    setCreateLoading(true);
    setError(null);
    setMessage(null);

    try {
      const {
        error: createError,
      } = await supabase.rpc(
        'enterprise_create_team',
        {
          p_organization_id:
            organizationId,
          p_name: name,
          p_code:
            createCode.trim() ||
            undefined,
          p_team_type: createType,
          p_parent_team_id:
            createParentId ||
            undefined,
        },
      );

      if (createError) {
        throw createError;
      }

      setCreateName('');
      setCreateCode('');
      setCreateType('team');
      setCreateParentId('');

      setMessage(
        `Team "${name}" created successfully.`,
      );

      await loadTeams();
    } catch (caughtError) {
      console.error(
        'Enterprise team creation failed:',
        caughtError,
      );

      setError(errorMessage(caughtError));
    } finally {
      setCreateLoading(false);
    }
  }

  function beginEdit(
    team: OrganizationTeam,
  ) {
    setEditingId(team.id);
    setEditName(team.name);
    setEditCode(team.code ?? '');
    setEditType(team.team_type);
    setEditParentId(
      team.parent_team_id ?? '',
    );
    setEditStatus(team.status);
    setError(null);
    setMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName('');
    setEditCode('');
    setEditType('team');
    setEditParentId('');
    setEditStatus('active');
  }

  async function handleSaveTeam(
    teamId: string,
  ) {
    if (!canManage) {
      return;
    }

    const name = editName.trim();

    if (!name) {
      setError('Enter a team name.');
      return;
    }

    setWorkingId(teamId);
    setError(null);
    setMessage(null);

    try {
      const {
        error: updateError,
      } = await supabase.rpc(
        'enterprise_update_team',
        {
          p_team_id: teamId,
          p_name: name,
          p_code:
            editCode.trim() ||
            undefined,
          p_team_type: editType,
          p_parent_team_id:
            editParentId ||
            undefined,
          p_status: editStatus,
        },
      );

      if (updateError) {
        throw updateError;
      }

      setMessage(
        `Team "${name}" updated successfully.`,
      );

      cancelEdit();

      await loadTeams();
    } catch (caughtError) {
      console.error(
        'Enterprise team update failed:',
        caughtError,
      );

      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }

  async function handleDeleteTeam(
    team: OrganizationTeam,
  ) {
    if (!canManage) {
      return;
    }

    const assignedMembers =
      memberCountByTeam.get(team.id) ?? 0;

    if (assignedMembers > 0) {
      setError(
        `Move the ${assignedMembers} assigned ${
          assignedMembers === 1
            ? 'member'
            : 'members'
        } before deleting "${team.name}".`,
      );

      return;
    }

    const hasChildren = teams.some(
      (candidate) =>
        candidate.parent_team_id ===
        team.id,
    );

    if (hasChildren) {
      setError(
        `Move or delete the child teams under "${team.name}" first.`,
      );

      return;
    }

    const confirmed = window.confirm(
      `Delete "${team.name}"?\n\nThis cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setWorkingId(team.id);
    setError(null);
    setMessage(null);

    try {
      const {
        error: deleteError,
      } = await supabase.rpc(
        'enterprise_delete_team',
        {
          p_team_id: team.id,
        },
      );

      if (deleteError) {
        throw deleteError;
      }

      setMessage(
        `Team "${team.name}" deleted.`,
      );

      if (editingId === team.id) {
        cancelEdit();
      }

      await loadTeams();
    } catch (caughtError) {
      console.error(
        'Enterprise team deletion failed:',
        caughtError,
      );

      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0b1428] text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-white/80">
          <Loader2 className="w-5 h-5 animate-spin text-yellow-400" />
          Loading Enterprise teams...
        </div>
      </div>
    );
  }

  if (!organizationId) {
    return (
      <div className="min-h-screen bg-[#0b1428] text-white">
        <header className="border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={zebraLinkLogo}
                alt="ZebraLink"
                className="w-9 h-9 object-contain bg-white"
              />

              <div>
                <p className="font-bold">
                  ZebraLink
                </p>

                <p className="text-xs text-white/60">
                  Enterprise
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-5 py-16">
          <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-6">
            <h1 className="text-xl font-bold">
              Organisation not selected
            </h1>

            <p className="text-white/70 mt-2">
              Return to your Enterprise
              workspace and select an
              organisation.
            </p>

            <Button
              className="mt-5"
              onClick={() =>
                navigate('/enterprise')
              }
            >
              Return to Enterprise
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1428] text-white">
      <header className="border-b border-white/10 sticky top-0 z-20 bg-[#0b1428]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-9 h-9 object-contain bg-white shrink-0"
            />

            <div className="min-w-0">
              <p className="font-bold truncate">
                ZebraLink
              </p>

              <p className="text-xs text-white/60">
                Enterprise Teams
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate('/enterprise')
            }
            className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-yellow-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Workspace
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-10">
        <section className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-yellow-400 font-bold text-sm uppercase tracking-wide mb-3">
                <GitBranch className="w-4 h-4" />
                Teams & branches
              </div>

              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                {organization?.name ??
                  'Enterprise Teams'}
              </h1>

              <p className="text-white/65 mt-3 max-w-2xl">
                Structure your organisation
                into regions, branches,
                departments, teams and
                operating units.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={() =>
                void loadTeams()
              }
              className="border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 mt-6">
            <span className="rounded-full border border-white/15 px-3 py-1 text-xs">
              {teams.length}{' '}
              {teams.length === 1
                ? 'team'
                : 'teams'}
            </span>

            <span className="rounded-full border border-white/15 px-3 py-1 text-xs">
              {activeCount} active
            </span>

            <span className="rounded-full border border-white/15 px-3 py-1 text-xs">
              {inactiveCount} inactive
            </span>

            <span className="rounded-full border border-white/15 px-3 py-1 text-xs">
              {archivedCount} archived
            </span>

            <span className="rounded-full border border-white/15 px-3 py-1 text-xs capitalize">
              {currentMembership?.role ??
                'member'}{' '}
              access
            </span>
          </div>
        </section>

        {message && (
          <div className="mb-6 rounded-xl border border-yellow-400/30 bg-yellow-400/10 px-4 py-3 text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {canManage ? (
          <section className="rounded-2xl border border-white/10 bg-[#111d36] p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-yellow-400/10 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5 text-yellow-400" />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Create team
                </h2>

                <p className="text-sm text-white/60 mt-1">
                  Add a branch,
                  department, region or
                  operating team to this
                  organisation.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
              <div>
                <label className="text-sm font-medium block mb-2">
                  Name
                </label>

                <input
                  value={createName}
                  onChange={(event) =>
                    setCreateName(
                      event.target.value,
                    )
                  }
                  placeholder="Lagos Sales"
                  className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Code
                </label>

                <input
                  value={createCode}
                  onChange={(event) =>
                    setCreateCode(
                      event.target.value,
                    )
                  }
                  placeholder="LAG-SALES"
                  className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Type
                </label>

                <select
                  value={createType}
                  onChange={(event) =>
                    setCreateType(
                      event.target
                        .value as TeamType,
                    )
                  }
                  className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                >
                  {(
                    Object.keys(
                      teamTypeLabels,
                    ) as TeamType[]
                  ).map((type) => (
                    <option
                      key={type}
                      value={type}
                    >
                      {
                        teamTypeLabels[
                          type
                        ]
                      }
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Parent
                </label>

                <select
                  value={createParentId}
                  onChange={(event) =>
                    setCreateParentId(
                      event.target.value,
                    )
                  }
                  className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                >
                  <option value="">
                    No parent
                  </option>

                  {sortedTeams
                    .filter(
                      (team) =>
                        team.status !==
                        'archived',
                    )
                    .map((team) => (
                      <option
                        key={team.id}
                        value={team.id}
                      >
                        {team.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                disabled={createLoading}
                onClick={() =>
                  void handleCreateTeam()
                }
                className="bg-yellow-400 text-black hover:bg-yellow-300"
              >
                {createLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}

                Create team
              </Button>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-white/10 bg-[#111d36] p-5 mb-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-yellow-400 mt-0.5" />

              <div>
                <p className="font-semibold">
                  Read-only team access
                </p>

                <p className="text-sm text-white/60 mt-1">
                  Team management is
                  restricted to organisation
                  Owners and Admins.
                </p>
              </div>
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center gap-3 mb-5">
            <UsersRound className="w-6 h-6 text-yellow-400" />

            <h2 className="text-2xl font-bold">
              Organisation structure
            </h2>
          </div>

          {sortedTeams.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#111d36] p-10 text-center">
              <Building2 className="w-10 h-10 text-yellow-400 mx-auto" />

              <h3 className="text-xl font-bold mt-4">
                No teams yet
              </h3>

              <p className="text-white/60 mt-2">
                {canManage
                  ? 'Create your first branch, department or team above.'
                  : 'Your organisation has not created any teams yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedTeams.map((team) => {
                const isEditing =
                  editingId === team.id;

                const assignedMembers =
                  memberCountByTeam.get(
                    team.id,
                  ) ?? 0;

                const parentName =
                  team.parent_team_id
                    ? teamNameById.get(
                        team.parent_team_id,
                      ) ?? 'Unknown team'
                    : 'No parent';

                const childCount =
                  teams.filter(
                    (candidate) =>
                      candidate.parent_team_id ===
                      team.id,
                  ).length;

                return (
                  <article
                    key={team.id}
                    className="rounded-2xl border border-white/10 bg-[#111d36] p-6"
                  >
                    {!isEditing ? (
                      <>
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-bold">
                                {team.name}
                              </h3>

                              <span className="rounded-full border border-white/15 px-2.5 py-1 text-xs">
                                {
                                  teamTypeLabels[
                                    team.team_type
                                  ]
                                }
                              </span>

                              <span className="rounded-full border border-white/15 px-2.5 py-1 text-xs">
                                {
                                  statusLabels[
                                    team.status
                                  ]
                                }
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-white/60">
                              <span>
                                Code:{' '}
                                {team.code ||
                                  'None'}
                              </span>

                              <span>
                                Parent:{' '}
                                {parentName}
                              </span>

                              <span>
                                {assignedMembers}{' '}
                                {assignedMembers ===
                                1
                                  ? 'member'
                                  : 'members'}
                              </span>

                              <span>
                                {childCount}{' '}
                                {childCount === 1
                                  ? 'child team'
                                  : 'child teams'}
                              </span>
                            </div>
                          </div>

                          {canManage && (
                            <div className="flex flex-wrap gap-2 shrink-0">
                              <Button
                                variant="outline"
                                disabled={
                                  workingId ===
                                  team.id
                                }
                                onClick={() =>
                                  beginEdit(
                                    team,
                                  )
                                }
                              >
                                <Pencil className="w-4 h-4 mr-2" />
                                Edit
                              </Button>

                              <Button
                                variant="outline"
                                disabled={
                                  workingId ===
                                  team.id
                                }
                                onClick={() =>
                                  void handleDeleteTeam(
                                    team,
                                  )
                                }
                                className="border-red-400/40 text-red-300 hover:bg-red-500/10 hover:text-red-200"
                              >
                                {workingId ===
                                team.id ? (
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4 mr-2" />
                                )}

                                Delete
                              </Button>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between gap-4 mb-5">
                          <div>
                            <h3 className="text-xl font-bold">
                              Edit team
                            </h3>

                            <p className="text-sm text-white/60 mt-1">
                              Changes are
                              enforced by the
                              Enterprise team
                              management RPC.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={
                              cancelEdit
                            }
                            className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center hover:bg-white/5"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4">
                          <div>
                            <label className="text-sm font-medium block mb-2">
                              Name
                            </label>

                            <input
                              value={
                                editName
                              }
                              onChange={(
                                event,
                              ) =>
                                setEditName(
                                  event
                                    .target
                                    .value,
                                )
                              }
                              className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                            />
                          </div>

                          <div>
                            <label className="text-sm font-medium block mb-2">
                              Code
                            </label>

                            <input
                              value={
                                editCode
                              }
                              onChange={(
                                event,
                              ) =>
                                setEditCode(
                                  event
                                    .target
                                    .value,
                                )
                              }
                              className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                            />
                          </div>

                          <div>
                            <label className="text-sm font-medium block mb-2">
                              Type
                            </label>

                            <select
                              value={
                                editType
                              }
                              onChange={(
                                event,
                              ) =>
                                setEditType(
                                  event
                                    .target
                                    .value as TeamType,
                                )
                              }
                              className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                            >
                              {(
                                Object.keys(
                                  teamTypeLabels,
                                ) as TeamType[]
                              ).map(
                                (type) => (
                                  <option
                                    key={
                                      type
                                    }
                                    value={
                                      type
                                    }
                                  >
                                    {
                                      teamTypeLabels[
                                        type
                                      ]
                                    }
                                  </option>
                                ),
                              )}
                            </select>
                          </div>

                          <div>
                            <label className="text-sm font-medium block mb-2">
                              Parent
                            </label>

                            <select
                              value={
                                editParentId
                              }
                              onChange={(
                                event,
                              ) =>
                                setEditParentId(
                                  event
                                    .target
                                    .value,
                                )
                              }
                              className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                            >
                              <option value="">
                                No parent
                              </option>

                              {sortedTeams
                                .filter(
                                  (
                                    candidate,
                                  ) =>
                                    candidate.id !==
                                    team.id,
                                )
                                .map(
                                  (
                                    candidate,
                                  ) => (
                                    <option
                                      key={
                                        candidate.id
                                      }
                                      value={
                                        candidate.id
                                      }
                                    >
                                      {
                                        candidate.name
                                      }
                                    </option>
                                  ),
                                )}
                            </select>
                          </div>

                          <div>
                            <label className="text-sm font-medium block mb-2">
                              Status
                            </label>

                            <select
                              value={
                                editStatus
                              }
                              onChange={(
                                event,
                              ) =>
                                setEditStatus(
                                  event
                                    .target
                                    .value as TeamStatus,
                                )
                              }
                              className="w-full h-11 rounded-lg border border-white/10 bg-[#0b1428] px-3 text-white outline-none focus:border-yellow-400"
                            >
                              {(
                                Object.keys(
                                  statusLabels,
                                ) as TeamStatus[]
                              ).map(
                                (
                                  status,
                                ) => (
                                  <option
                                    key={
                                      status
                                    }
                                    value={
                                      status
                                    }
                                  >
                                    {
                                      statusLabels[
                                        status
                                      ]
                                    }
                                  </option>
                                ),
                              )}
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 mt-5">
                          <Button
                            variant="outline"
                            disabled={
                              workingId ===
                              team.id
                            }
                            onClick={
                              cancelEdit
                            }
                          >
                            Cancel
                          </Button>

                          <Button
                            disabled={
                              workingId ===
                              team.id
                            }
                            onClick={() =>
                              void handleSaveTeam(
                                team.id,
                              )
                            }
                            className="bg-yellow-400 text-black hover:bg-yellow-300"
                          >
                            {workingId ===
                            team.id ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <Save className="w-4 h-4 mr-2" />
                            )}

                            Save changes
                          </Button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111d36] p-5 mt-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" />

            <div>
              <p className="font-semibold">
                Organisation security
              </p>

              <p className="text-sm text-white/60 mt-1">
                Team creation, hierarchy,
                status changes and deletion
                are enforced by ZebraLink
                database functions. Child
                teams and assigned members
                must be moved before a team
                can be deleted.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}