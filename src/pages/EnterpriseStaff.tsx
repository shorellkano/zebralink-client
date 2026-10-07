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
  Copy,
  ExternalLink,
  Loader2,
  MailPlus,
  RefreshCw,
  ShieldCheck,
  UserCog,
  UserMinus,
  UserRoundCheck,
  QrCode,
  UsersRound,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
type OrganizationRole =
  | 'owner'
  | 'admin'
  | 'manager'
  | 'member'
  | 'viewer';
type MemberStatus =
  | 'invited'
  | 'active'
  | 'suspended'
  | 'removed';
type OrganizationMember = {
  id: string;
  organization_id: string;
  user_id: string | null;
  invited_email: string | null;
  team_id: string | null;
  role: OrganizationRole;
  status: MemberStatus;
  job_title: string | null;
  employee_reference: string | null;
  joined_at: string | null;
  created_at: string;
};
type OrganizationTeam = {
  id: string;
  name: string;
};
type Organization = {
  id: string;
  name: string;
  slug: string;
  status: string;
  verification_status: string;
};
type ZebraLinkProfile = {
  id: string;
  username: string;
  name: string | null;
  title: string | null;
  company: string | null;
  profile_photo_url: string | null;
  is_primary: boolean | null;
  is_active: boolean | null;
};
type OrganizationMemberProfileLink = {
  id: string;
  membership_id: string;
  profile_id: string;
  status: string;
};
type PublicVerificationCredential = {
  verification_available: boolean;
  public_token: string | null;
};
type PublicVerificationRpcClient = {
  rpc: (
    functionName: 'enterprise_public_profile_verification',
    args: { p_profile_id: string },
  ) => PromiseLike<{
    data: PublicVerificationCredential[] | null;
    error: { message?: string } | null;
  }>;
};
const roleLabels: Record<OrganizationRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  manager: 'Manager',
  member: 'Member',
  viewer: 'Viewer',
};
const statusLabels: Record<MemberStatus, string> = {
  invited: 'Invitation pending',
  active: 'Active',
  suspended: 'Suspended',
  removed: 'Removed',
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
export default function EnterpriseStaff() {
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
  const [currentMembership, setCurrentMembership] =
    useState<OrganizationMember | null>(null);
  const [members, setMembers] = useState<
    OrganizationMember[]
  >([]);
  const [teams, setTeams] = useState<
    OrganizationTeam[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] =
    useState<string | null>(null);
  const [message, setMessage] =
    useState<string | null>(null);
  const [error, setError] =
    useState<string | null>(null);
  const [inviteEmail, setInviteEmail] =
    useState('');
  const [inviteRole, setInviteRole] =
    useState<Exclude<OrganizationRole, 'owner'>>(
      'member',
    );
  const [inviteTeamId, setInviteTeamId] =
    useState('');
  const [inviteJobTitle, setInviteJobTitle] =
    useState('');
  const [
    inviteEmployeeReference,
    setInviteEmployeeReference,
  ] = useState('');
  const [inviteLoading, setInviteLoading] =
    useState(false);
  const [myProfiles, setMyProfiles] =
    useState<ZebraLinkProfile[]>([]);
  const [myProfileLink, setMyProfileLink] =
    useState<OrganizationMemberProfileLink | null>(
      null,
    );
  const [
    profileLinkLoading,
    setProfileLinkLoading,
  ] = useState(false);
  const [
    myVerification,
    setMyVerification,
  ] = useState<PublicVerificationCredential | null>(
    null,
  );
  const [
    myVerificationLoading,
    setMyVerificationLoading,
  ] = useState(false);
  const [
    verificationQrOpen,
    setVerificationQrOpen,
  ] = useState(false);
  const loadStaff = useCallback(async () => {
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
        membersResult,
        teamsResult,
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
              invited_email,
              team_id,
              role,
              status,
              job_title,
              employee_reference,
              joined_at,
              created_at
            `,
          )
          .eq('organization_id', organizationId)
          .eq('user_id', user.id)
          .eq('status', 'active')
          .single(),
        supabase
          .from('organization_members')
          .select(
            `
              id,
              organization_id,
              user_id,
              invited_email,
              team_id,
              role,
              status,
              job_title,
              employee_reference,
              joined_at,
              created_at
            `,
          )
          .eq('organization_id', organizationId)
          .order('created_at', {
            ascending: true,
          }),
        supabase
          .from('organization_teams')
          .select(
            `
              id,
              name
            `,
          )
          .eq('organization_id', organizationId)
          .order('name'),
      ]);
      if (organizationResult.error) {
        throw organizationResult.error;
      }
      if (membershipResult.error) {
        throw membershipResult.error;
      }
      if (membersResult.error) {
        throw membersResult.error;
      }
      if (teamsResult.error) {
        throw teamsResult.error;
      }
      const currentMember =
        membershipResult.data as OrganizationMember;
      const [profilesResult, profileLinkResult] =
        await Promise.all([
          supabase
            .from('profiles')
            .select(`
              id,
              username,
              name,
              title,
              company,
              profile_photo_url,
              is_primary,
              is_active
            `)
            .eq('user_id', user.id)
            .eq('is_active', true)
            .order('is_primary', {
              ascending: false,
            }),
          supabase
            .from('organization_member_profiles')
            .select(`
              id,
              membership_id,
              profile_id,
              status
            `)
            .eq('membership_id', currentMember.id)
            .eq('status', 'active')
            .maybeSingle(),
        ]);
      if (profilesResult.error) {
        throw profilesResult.error;
      }
      if (profileLinkResult.error) {
        throw profileLinkResult.error;
      }
      setMyProfiles(
        (profilesResult.data ??
          []) as ZebraLinkProfile[],
      );
      setMyProfileLink(
        profileLinkResult.data as
          | OrganizationMemberProfileLink
          | null,
      );
      setOrganization(
        organizationResult.data as Organization,
      );
      setCurrentMembership(
        membershipResult.data as OrganizationMember,
      );
      setMembers(
        (membersResult.data ??
          []) as OrganizationMember[],
      );
      setTeams(
        (teamsResult.data ??
          []) as OrganizationTeam[],
      );
    } catch (caughtError) {
      console.error(
        'Failed to load Enterprise staff:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }, [organizationId, user]);
  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    void loadStaff();
  }, [
    authLoading,
    user,
    loadStaff,
  ]);
  useEffect(() => {
    let cancelled = false;
    async function loadMyVerification() {
      const profileId = myProfileLink?.profile_id;
      if (!profileId) {
        setMyVerification(null);
        setVerificationQrOpen(false);
        setMyVerificationLoading(false);
        return;
      }
      setMyVerificationLoading(true);
      try {
        const verificationClient =
          supabase as unknown as PublicVerificationRpcClient;
        const {
          data: verificationData,
          error: verificationError,
        } = await verificationClient.rpc(
          'enterprise_public_profile_verification',
          {
            p_profile_id: profileId,
          },
        );
        if (verificationError) {
          throw verificationError;
        }
        if (cancelled) return;
        const verification =
          verificationData?.[0] ?? null;
        setMyVerification(
          verification?.verification_available === true &&
            verification.public_token
            ? verification
            : null,
        );
      } catch (caughtError) {
        console.error(
          'Failed to load representative verification:',
          caughtError,
        );
        if (!cancelled) {
          setMyVerification(null);
        }
      } finally {
        if (!cancelled) {
          setMyVerificationLoading(false);
        }
      }
    }
    void loadMyVerification();
    return () => {
      cancelled = true;
    };
  }, [myProfileLink?.profile_id]);
  const myVerificationUrl =
    myVerification?.verification_available === true &&
    myVerification.public_token
      ? `${window.location.origin}/verify/representative/${myVerification.public_token}`
      : null;
  function handleViewVerification() {
    if (!myVerificationUrl) return;
    window.open(
      myVerificationUrl,
      '_blank',
      'noopener,noreferrer',
    );
  }
  async function handleCopyVerificationLink() {
    if (!myVerificationUrl) return;
    setError(null);
    try {
      await navigator.clipboard.writeText(
        myVerificationUrl,
      );
      setMessage(
        'Public verification link copied to clipboard.',
      );
    } catch (caughtError) {
      console.error(
        'Could not copy verification link:',
        caughtError,
      );
      setError(
        'Could not copy the verification link. Please try again.',
      );
    }
  }
  const canManage =
    currentMembership?.role === 'owner' ||
    currentMembership?.role === 'admin';
  const activeMembers = useMemo(
    () =>
      members.filter(
        (member) => member.status === 'active',
      ),
    [members],
  );
  const pendingMembers = useMemo(
    () =>
      members.filter(
        (member) => member.status === 'invited',
      ),
    [members],
  );
  const suspendedMembers = useMemo(
    () =>
      members.filter(
        (member) => member.status === 'suspended',
      ),
    [members],
  );
  function teamName(teamId: string | null) {
    if (!teamId) return 'No team';
    return (
      teams.find((team) => team.id === teamId)
        ?.name ?? 'Unknown team'
    );
  }
  function canManageTarget(
    target: OrganizationMember,
  ) {
    if (!currentMembership) return false;
    if (target.id === currentMembership.id) {
      return false;
    }
    if (target.role === 'owner') {
      return false;
    }
    if (currentMembership.role === 'owner') {
      return true;
    }
    if (currentMembership.role === 'admin') {
  return target.role !== 'admin';
}
    return false;
  }
  function availableRoles() {
    if (currentMembership?.role === 'owner') {
      return [
        'admin',
        'manager',
        'member',
        'viewer',
      ] as OrganizationRole[];
    }
    return [
      'manager',
      'member',
      'viewer',
    ] as OrganizationRole[];
  }
  async function handleInvite() {
    const email = inviteEmail.trim().toLowerCase();
    if (!organizationId) {
      setError('Organisation is unavailable.');
      return;
    }
    if (!email) {
      setError('Enter an email address.');
      return;
    }
    setInviteLoading(true);
    setError(null);
    setMessage(null);
    try {
      const {
        data: membershipId,
        error: inviteError,
      } = await supabase.rpc(
        'enterprise_invite_member',
        {
          p_organization_id: organizationId,
          p_email: email,
          p_role: inviteRole,
          p_team_id:
            inviteTeamId || undefined,
          p_job_title:
            inviteJobTitle.trim() || undefined,
          p_employee_reference:
            inviteEmployeeReference.trim() ||
            undefined,
        },
      );
      if (inviteError) {
        throw inviteError;
      }
      if (
        !membershipId ||
        typeof membershipId !== 'string'
      ) {
        throw new Error(
          'Invitation was created but no membership ID was returned.',
        );
      }
      const {
        data: deliveryResult,
        error: deliveryError,
      } = await supabase.functions.invoke(
        'enterprise-send-invitation',
        {
          body: {
            membership_id: membershipId,
          },
        },
      );
      if (
        deliveryError ||
        !deliveryResult?.success ||
        deliveryResult?.email_sent !== true
      ) {
        console.error(
          'Enterprise invitation email delivery failed:',
          deliveryError ?? deliveryResult,
        );
        setInviteEmail('');
        setInviteRole('member');
        setInviteTeamId('');
        setInviteJobTitle('');
        setInviteEmployeeReference('');
        setMessage(
          `Invitation created for ${email}, but the email could not be delivered yet. Do not create another invitation for this address.`,
        );
        await loadStaff();
        return;
      }
      setInviteEmail('');
      setInviteRole('member');
      setInviteTeamId('');
      setInviteJobTitle('');
      setInviteEmployeeReference('');
      setMessage(
        `Invitation email sent to ${email}.`,
      );
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Enterprise invitation failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setInviteLoading(false);
    }
  }
  async function handleProfileLink(
    profileId: string,
  ) {
    if (!currentMembership) {
      setError(
        'Your organisation membership is unavailable.',
      );
      return;
    }
    setProfileLinkLoading(true);
    setError(null);
    setMessage(null);
    try {
      const { error: linkError } =
        await supabase.rpc(
          'enterprise_link_member_profile',
          {
            p_membership_id:
              currentMembership.id,
            p_profile_id: profileId,
          },
        );
      if (linkError) {
        throw linkError;
      }
      setMessage(
        'Your ZebraLink card is now linked to this organisation.',
      );
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Enterprise profile link failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setProfileLinkLoading(false);
    }
  }
  async function handleRoleChange(
    membershipId: string,
    newRole: OrganizationRole,
  ) {
    setWorkingId(membershipId);
    setError(null);
    setMessage(null);
    try {
      const { error: roleError } =
        await supabase.rpc(
          'enterprise_change_member_role',
          {
            p_membership_id: membershipId,
            p_new_role: newRole,
          },
        );
      if (roleError) {
        throw roleError;
      }
      setMessage('Staff role updated.');
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Role update failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }
  async function handleTeamChange(
    membershipId: string,
    teamId: string,
  ) {
    setWorkingId(membershipId);
    setError(null);
    setMessage(null);
    try {
      const { error: teamError } =
        await supabase.rpc(
          'enterprise_move_member_team',
          {
            p_membership_id: membershipId,
            p_team_id: teamId || undefined,
          },
        );
      if (teamError) {
        throw teamError;
      }
      setMessage('Team assignment updated.');
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Team assignment failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }
  async function handleSuspend(
    member: OrganizationMember,
  ) {
    const confirmed = window.confirm(
      `Suspend ${
        member.invited_email ??
        member.employee_reference ??
        'this staff member'
      }?`,
    );
    if (!confirmed) return;
    setWorkingId(member.id);
    setError(null);
    setMessage(null);
    try {
      const { error: suspendError } =
        await supabase.rpc(
          'enterprise_suspend_member',
          {
            p_membership_id: member.id,
          },
        );
      if (suspendError) {
        throw suspendError;
      }
      setMessage('Staff member suspended.');
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Suspend member failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }
  async function handleRestore(
    member: OrganizationMember,
  ) {
    setWorkingId(member.id);
    setError(null);
    setMessage(null);
    try {
      const { error: restoreError } =
        await supabase.rpc(
          'enterprise_restore_member',
          {
            p_membership_id: member.id,
          },
        );
      if (restoreError) {
        throw restoreError;
      }
      setMessage('Staff member restored.');
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Restore member failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }
  async function handleRemove(
    member: OrganizationMember,
  ) {
    const confirmed = window.confirm(
      `Remove ${
        member.invited_email ??
        member.employee_reference ??
        'this staff member'
      } from the organisation?`,
    );
    if (!confirmed) return;
    setWorkingId(member.id);
    setError(null);
    setMessage(null);
    try {
      const { error: removeError } =
        await supabase.rpc(
          'enterprise_remove_member',
          {
            p_membership_id: member.id,
          },
        );
      if (removeError) {
        throw removeError;
      }
      setMessage(
        member.status === 'invited'
          ? 'Invitation removed.'
          : 'Staff member removed.',
      );
      await loadStaff();
    } catch (caughtError) {
      console.error(
        'Remove member failed:',
        caughtError,
      );
      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 mx-auto animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading staff workspace...
          </p>
        </div>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center">
          <ShieldCheck className="w-10 h-10 mx-auto text-primary" />
          <h1 className="text-2xl font-bold mt-4">
            Sign in required
          </h1>
          <p className="text-muted-foreground mt-2">
            Sign in to access your Enterprise
            workspace.
          </p>
          <Button
            className="mt-6"
            onClick={() => navigate('/auth')}
          >
            Sign in
          </Button>
        </div>
      </div>
    );
  }
  if (!organizationId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-border bg-card p-8">
          <h1 className="text-2xl font-bold">
            Organisation not selected
          </h1>
          <p className="text-muted-foreground mt-2">
            Return to Enterprise and select an
            organisation.
          </p>
          <Button
            className="mt-6"
            onClick={() =>
              navigate('/enterprise')
            }
          >
            Back to Enterprise
          </Button>
        </div>
      </div>
    );
  }
  if (error && !organization) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-destructive/40 bg-card p-8">
          <h1 className="text-2xl font-bold">
            Staff workspace unavailable
          </h1>
          <p className="text-muted-foreground mt-3">
            {error}
          </p>
          <Button
            className="mt-6"
            onClick={() => void loadStaff()}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }
  if (!organization || !currentMembership) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-border bg-card p-8">
          <h1 className="text-2xl font-bold">
            Access unavailable
          </h1>
          <p className="text-muted-foreground mt-3">
            You do not have an active membership in
            this organisation.
          </p>
          <Button
            className="mt-6"
            onClick={() =>
              navigate('/enterprise')
            }
          >
            Back to Enterprise
          </Button>
        </div>
      </div>
    );
  }
  const memberCard = (
    member: OrganizationMember,
  ) => {
    const targetManageable =
      canManageTarget(member);
    const busy = workingId === member.id;
    return (
      <div
        key={member.id}
        className="rounded-2xl border border-border bg-card p-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-lg break-all">
                {member.invited_email ??
                  member.employee_reference ??
                  'Organisation member'}
              </h3>
              <span className="rounded-full border border-border px-2.5 py-1 text-xs">
                {roleLabels[member.role]}
              </span>
              <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                {statusLabels[member.status]}
              </span>
              {member.id ===
                currentMembership.id && (
                <span className="rounded-full bg-primary/10 text-primary px-2.5 py-1 text-xs font-medium">
                  You
                </span>
              )}
            </div>
            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
              <p>
                {member.job_title ||
                  'No job title'}
              </p>
              <p>
                Team: {teamName(member.team_id)}
              </p>
              {member.employee_reference && (
                <p>
                  Employee ID:{' '}
                  {member.employee_reference}
                </p>
              )}
              {member.user_id && (
                <p className="text-xs break-all">
                  User ID: {member.user_id}
                </p>
              )}
            </div>
          </div>
          {canManage && (
            <div className="flex flex-col sm:flex-row gap-2 lg:max-w-xl">
              {member.status === 'active' &&
                targetManageable && (
                  <>
                    <select
                      value={member.role}
                      disabled={busy}
                      onChange={(event) =>
                        void handleRoleChange(
                          member.id,
                          event.target
                            .value as OrganizationRole,
                        )
                      }
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      {availableRoles().map(
                        (role) => (
                          <option
                            key={role}
                            value={role}
                          >
                            {roleLabels[role]}
                          </option>
                        ),
                      )}
                    </select>
                    <select
                      value={
                        member.team_id ?? ''
                      }
                      disabled={busy}
                      onChange={(event) =>
                        void handleTeamChange(
                          member.id,
                          event.target.value,
                        )
                      }
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">
                        No team
                      </option>
                      {teams.map((team) => (
                        <option
                          key={team.id}
                          value={team.id}
                        >
                          {team.name}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        void handleSuspend(member)
                      }
                    >
                      <UserMinus className="w-4 h-4 mr-2" />
                      Suspend
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        void handleRemove(member)
                      }
                    >
                      Remove
                    </Button>
                  </>
                )}
              {member.status ===
                'suspended' &&
                targetManageable && (
                  <>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        void handleRestore(member)
                      }
                    >
                      <UserRoundCheck className="w-4 h-4 mr-2" />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        void handleRemove(member)
                      }
                    >
                      Remove
                    </Button>
                  </>
                )}
              {member.status ===
                'invited' &&
                targetManageable && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      void handleRemove(member)
                    }
                  >
                    Cancel invitation
                  </Button>
                )}
              {member.role === 'owner' && (
                <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Owner protected
                </div>
              )}
              {busy && (
                <Loader2 className="w-5 h-5 animate-spin self-center" />
              )}
            </div>
          )}
        </div>
      </div>
    );
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() =>
              navigate('/enterprise')
            }
            className="flex items-center gap-3"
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
          <Button
            variant="ghost"
            onClick={() =>
              navigate('/enterprise')
            }
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Workspace
          </Button>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-primary text-sm font-semibold uppercase tracking-wide">
              <UsersRound className="w-4 h-4" />
              Staff & Roles
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mt-3">
              {organization.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="rounded-full border border-border px-3 py-1 text-xs font-medium">
                {
                  roleLabels[
                    currentMembership.role
                  ]
                }
              </span>
              <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {activeMembers.length} active
              </span>
              <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {pendingMembers.length} pending
              </span>
              <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {suspendedMembers.length}{' '}
                suspended
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => void loadStaff()}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
        {message && (
          <div className="mt-6 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
            {error}
          </div>
        )}
        <section className="mt-8 rounded-2xl border border-border bg-card p-5 md:p-7">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2">
                <UserRoundCheck className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">
                  My ZebraLink Card
                </h2>
              </div>
              <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                Link one of your ZebraLink cards to
                your organisation membership. This
                becomes the identity used for
                official representative
                verification.
              </p>
            </div>
            {myProfileLink && (
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                Linked to organisation
              </span>
            )}
          </div>
          {myProfiles.length === 0 ? (
            <div className="mt-6 rounded-xl border border-border bg-background p-5">
              <p className="font-medium">
                No active ZebraLink card found
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Create or activate a ZebraLink card
                before linking your organisation
                identity.
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() =>
                  navigate('/my-card')
                }
              >
                Go to My Card
              </Button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {myProfiles.map((profile) => {
                const linked =
                  myProfileLink?.profile_id ===
                  profile.id;
                return (
                  <div
                    key={profile.id}
                    className="rounded-xl border border-border bg-background p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {profile.profile_photo_url ? (
                        <img
                          src={
                            profile.profile_photo_url
                          }
                          alt=""
                          className="w-14 h-14 rounded-xl object-cover border border-border"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl border border-border bg-muted flex items-center justify-center font-bold text-muted-foreground">
                          {(
                            profile.name ??
                            profile.username ??
                            'Z'
                          )
                            .slice(0, 1)
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">
                            {profile.name ||
                              profile.username}
                          </p>
                          {profile.is_primary && (
                            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                              Primary card
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          @{profile.username}
                        </p>
                        {(profile.title ||
                          profile.company) && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {[
                              profile.title,
                              profile.company,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                    </div>
                    {linked ? (
                      <div className="flex flex-col md:items-end gap-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-primary">
                          <ShieldCheck className="w-4 h-4" />
                          Linked
                        </div>
                        {myVerificationLoading ? (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Checking verification...
                          </div>
                        ) : myVerificationUrl ? (
                          <div className="flex flex-wrap md:justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleViewVerification}
                            >
                              <ExternalLink className="w-4 h-4 mr-2" />
                              View Public Verification
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                void handleCopyVerificationLink()
                              }
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Copy Verification Link
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setVerificationQrOpen(true)
                              }
                            >
                              <QrCode className="w-4 h-4 mr-2" />
                              Verification QR
                            </Button>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground md:text-right max-w-sm">
                            This linked card does not currently
                            have an active public verification
                            credential.
                          </p>
                        )}
                      </div>
                    ) : myProfileLink ? (
                      <span className="text-sm text-muted-foreground">
                        Another card is already linked
                      </span>
                    ) : (
                      <Button
                        disabled={
                          profileLinkLoading
                        }
                        onClick={() =>
                          void handleProfileLink(
                            profile.id,
                          )
                        }
                      >
                        {profileLinkLoading && (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        )}
                        Link to organisation
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
        {canManage && (
          <section className="mt-8 rounded-2xl border border-border bg-card p-5 md:p-7">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <MailPlus className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  Invite staff
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Create an organisation invitation
                  and assign the initial access
                  level.
                </p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              <div>
                <label className="text-sm font-medium">
                  Email address
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(event) =>
                    setInviteEmail(
                      event.target.value,
                    )
                  }
                  placeholder="staff@company.com"
                  className="mt-2 w-full h-11 rounded-md border border-input bg-background px-3"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(event) =>
                    setInviteRole(
                      event.target
                        .value as Exclude<
                        OrganizationRole,
                        'owner'
                      >,
                    )
                  }
                  className="mt-2 w-full h-11 rounded-md border border-input bg-background px-3"
                >
                  {availableRoles().map(
                    (role) => (
                      <option
                        key={role}
                        value={role}
                      >
                        {roleLabels[role]}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">
                  Team
                </label>
                <select
                  value={inviteTeamId}
                  onChange={(event) =>
                    setInviteTeamId(
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full h-11 rounded-md border border-input bg-background px-3"
                >
                  <option value="">
                    No team
                  </option>
                  {teams.map((team) => (
                    <option
                      key={team.id}
                      value={team.id}
                    >
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">
                  Job title
                </label>
                <input
                  value={inviteJobTitle}
                  onChange={(event) =>
                    setInviteJobTitle(
                      event.target.value,
                    )
                  }
                  placeholder="Sales Manager"
                  className="mt-2 w-full h-11 rounded-md border border-input bg-background px-3"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  Employee reference
                </label>
                <input
                  value={
                    inviteEmployeeReference
                  }
                  onChange={(event) =>
                    setInviteEmployeeReference(
                      event.target.value,
                    )
                  }
                  placeholder="EMP-001"
                  className="mt-2 w-full h-11 rounded-md border border-input bg-background px-3"
                />
              </div>
              <div className="flex items-end">
                <Button
                  className="w-full h-11"
                  disabled={inviteLoading}
                  onClick={() =>
                    void handleInvite()
                  }
                >
                  {inviteLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <MailPlus className="w-4 h-4 mr-2" />
                  )}
                  Send invitation
                </Button>
              </div>
            </div>
          </section>
        )}
        {!canManage && (
          <div className="mt-8 rounded-2xl border border-border bg-card p-5">
            <div className="flex gap-3">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h2 className="font-semibold">
                  View-only staff access
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Owners and Admins manage
                  invitations, roles and membership
                  changes.
                </p>
              </div>
            </div>
          </div>
        )}
        <section className="mt-10">
          <div className="flex items-center gap-3 mb-5">
            <UserRoundCheck className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold">
              Active staff
            </h2>
          </div>
          <div className="space-y-4">
            {activeMembers.length ? (
              activeMembers.map(memberCard)
            ) : (
              <div className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
                No active staff yet.
              </div>
            )}
          </div>
        </section>
        {pendingMembers.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center gap-3 mb-5">
              <MailPlus className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold">
                Pending invitations
              </h2>
            </div>
            <div className="space-y-4">
              {pendingMembers.map(memberCard)}
            </div>
          </section>
        )}
        {suspendedMembers.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center gap-3 mb-5">
              <UserCog className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold">
                Suspended staff
              </h2>
            </div>
            <div className="space-y-4">
              {suspendedMembers.map(memberCard)}
            </div>
          </section>
        )}
        <section className="mt-10 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start gap-3">
            <Building2 className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="font-semibold">
                Organisation security
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Owner protection, role boundaries,
                suspension, removal and membership
                changes remain enforced by the
                Enterprise database functions
                rather than trusting the browser
                interface.
              </p>
            </div>
          </div>
        </section>
      </main>
      {verificationQrOpen && myVerificationUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Representative verification QR code"
          onClick={() => setVerificationQrOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close verification QR code"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => setVerificationQrOpen(false)}
            >
              <X className="w-4 h-4" />
            </button>
            <div className="pr-10">
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="w-5 h-5" />
                <p className="text-sm font-semibold uppercase tracking-wide">
                  ZebraLink Verification
                </p>
              </div>
              <h2 className="mt-3 text-2xl font-bold">
                Representative QR
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Anyone can scan this QR code to verify
                your current organisation status directly
                with ZebraLink.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-center rounded-2xl bg-white p-5">
              <QRCodeSVG
                value={myVerificationUrl}
                size={240}
                bgColor="#FFFFFF"
                fgColor="#0A0F2C"
                level="M"
                includeMargin={false}
              />
            </div>
            <p className="mt-4 break-all text-center text-xs text-muted-foreground">
              {myVerificationUrl}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  void handleCopyVerificationLink()
                }
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy link
              </Button>
              <Button
                type="button"
                onClick={handleViewVerification}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open verification
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
