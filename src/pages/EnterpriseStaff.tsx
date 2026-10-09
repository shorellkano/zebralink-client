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

type MemberVerificationStatus =
  | 'unreviewed'
  | 'pending'
  | 'approved'
  | 'rejected';

type OrganizationMemberVerification = {
  id: string;
  organization_id: string;
  membership_id: string;
  status: MemberVerificationStatus;
  reviewed_by_member_id: string | null;
  review_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type RepresentativeOnboardingState =
  | 'no_card'
  | 'unlinked'
  | 'pending'
  | 'verified'
  | 'rejected';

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
    myMemberVerification,
    setMyMemberVerification,
  ] =
    useState<OrganizationMemberVerification | null>(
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

      const [
        profilesResult,
        profileLinkResult,
        memberVerificationResult,
      ] = await Promise.all([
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

        supabase
          .from('organization_member_verifications')
          .select(`
            id,
            organization_id,
            membership_id,
            status,
            reviewed_by_member_id,
            review_notes,
            reviewed_at,
            created_at,
            updated_at
          `)
          .eq('membership_id', currentMember.id)
          .maybeSingle(),
      ]);

      if (profilesResult.error) {
        throw profilesResult.error;
      }

      if (profileLinkResult.error) {
        throw profileLinkResult.error;
      }

      if (memberVerificationResult.error) {
        throw memberVerificationResult.error;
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

      setMyMemberVerification(
        memberVerificationResult.data as
          | OrganizationMemberVerification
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

  const onboardingState =
    useMemo<RepresentativeOnboardingState>(() => {
      if (myProfiles.length === 0) {
        return 'no_card';
      }

      if (!myProfileLink) {
        return 'unlinked';
      }

      if (
        myMemberVerification?.status ===
        'approved'
      ) {
        return 'verified';
      }

      if (
        myMemberVerification?.status ===
        'rejected'
      ) {
        return 'rejected';
      }

      return 'pending';
    }, [
      myProfiles.length,
      myProfileLink,
      myMemberVerification?.status,
    ]);

  const onboardingSteps = {
    membership: true,
    cardLinked: Boolean(myProfileLink),
    representativeVerified:
      myMemberVerification?.status === 'approved',
  };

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
        'Your ZebraLink card is now linked to this organisation. Representative verification is now awaiting organisation approval.',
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
    async function handleResendInvitation(
    member: OrganizationMember,
  ) {
    if (member.status !== 'invited') {
      return;
    }

    setWorkingId(member.id);
    setError(null);
    setMessage(null);

    try {
      const {
        data: deliveryResult,
        error: deliveryError,
      } = await supabase.functions.invoke(
        'enterprise-send-invitation',
        {
          body: {
            membership_id: member.id,
            resend: true,
          },
        },
      );

      if (
        deliveryError ||
        !deliveryResult?.success ||
        deliveryResult?.email_sent !== true
      ) {
        throw (
          deliveryError ??
          new Error(
            deliveryResult?.message ??
              'Invitation email could not be delivered.',
          )
        );
      }

      setMessage(
        `Invitation resent${
          member.invited_email
            ? ` to ${member.invited_email}`
            : ''
        }.`,
      );
    } catch (caughtError) {
      console.error(
        'Resend invitation failed:',
        caughtError,
      );

      setError(errorMessage(caughtError));
    } finally {
      setWorkingId(null);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="flex min-h-screen items-center justify-center">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading Enterprise staff...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <main className="container mx-auto px-4 py-16">
          <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-primary" />

            <h1 className="mt-5 text-2xl font-bold">
              Sign in required
            </h1>

            <p className="mt-3 text-muted-foreground">
              Sign in to access your ZebraLink Enterprise
              organisation.
            </p>

            <Button
              className="mt-6"
              onClick={() =>
                navigate(
                  `/auth?redirect=${encodeURIComponent(
                    window.location.pathname +
                      window.location.search,
                  )}`,
                )
              }
            >
              Sign in
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (
    !organizationId ||
    !organization ||
    !currentMembership
  ) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border bg-background/95">
          <div className="container mx-auto flex items-center justify-between px-4 py-4">
            <button
              type="button"
              onClick={() => navigate('/enterprise')}
              className="flex items-center gap-3"
            >
              <img
                src={zebraLinkLogo}
                alt="ZebraLink"
                className="h-9 w-9"
              />

              <div className="text-left">
                <p className="font-bold leading-none">
                  ZebraLink
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Enterprise
                </p>
              </div>
            </button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-16">
          <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
            <Building2 className="mx-auto h-10 w-10 text-primary" />

            <h1 className="mt-5 text-2xl font-bold">
              Organisation unavailable
            </h1>

            <p className="mt-3 text-muted-foreground">
              ZebraLink could not find an active
              organisation membership for this workspace.
            </p>

            {error && (
              <div className="mt-5 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
                {error}
              </div>
            )}

            <Button
              className="mt-6"
              variant="outline"
              onClick={() => navigate('/enterprise')}
            >
              Return to Enterprise
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const linkedProfile =
    myProfileLink
      ? myProfiles.find(
          (profile) =>
            profile.id === myProfileLink.profile_id,
        ) ?? null
      : null;

  const verificationStatus =
    myMemberVerification?.status ?? 'unreviewed';

  const reviewNote =
    myMemberVerification?.review_notes?.trim() ??
    null;

  function memberIdentity(
    member: OrganizationMember,
  ) {
    if (member.invited_email) {
      return member.invited_email;
    }

    if (
      member.user_id === user.id &&
      user.email
    ) {
      return user.email;
    }

    if (member.employee_reference) {
      return member.employee_reference;
    }

    return `${roleLabels[member.role]} member`;
  }

  function memberCard(
    member: OrganizationMember,
  ) {
    const manageable =
      canManage &&
      canManageTarget(member);

    const isWorking =
      workingId === member.id;

    return (
      <div
        key={member.id}
        className="rounded-2xl border border-border bg-card p-5"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="break-all text-lg font-bold">
                {memberIdentity(member)}
              </p>

              <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold">
                {roleLabels[member.role]}
              </span>

              <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {statusLabels[member.status]}
              </span>

              {member.id ===
                currentMembership.id && (
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  You
                </span>
              )}
            </div>

            <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <p>
                {member.job_title ||
                  'No job title'}
              </p>

              <p>
                Team:{' '}
                {teamName(member.team_id)}
              </p>

              {member.employee_reference && (
                <p>
                  Employee reference:{' '}
                  {member.employee_reference}
                </p>
              )}

              {member.user_id && (
                <p className="break-all text-xs">
                  User ID: {member.user_id}
                </p>
              )}
            </div>
          </div>

          {manageable && (
            <div className="grid w-full gap-3 xl:w-[360px]">
              {member.status === 'active' && (
                <>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">
                      Role
                    </span>

                    <select
                      value={member.role}
                      disabled={isWorking}
                      onChange={(event) =>
                        void handleRoleChange(
                          member.id,
                          event.target
                            .value as OrganizationRole,
                        )
                      }
                      className="h-10 rounded-md border border-input bg-background px-3"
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
                  </label>

                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">
                      Team
                    </span>

                    <select
                      value={
                        member.team_id ?? ''
                      }
                      disabled={isWorking}
                      onChange={(event) =>
                        void handleTeamChange(
                          member.id,
                          event.target.value,
                        )
                      }
                      className="h-10 rounded-md border border-input bg-background px-3"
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
                  </label>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button
                      variant="outline"
                      disabled={isWorking}
                      onClick={() =>
                        void handleSuspend(
                          member,
                        )
                      }
                    >
                      {isWorking ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <UserCog className="mr-2 h-4 w-4" />
                      )}
                      Suspend
                    </Button>

                    <Button
                      variant="outline"
                      disabled={isWorking}
                      onClick={() =>
                        void handleRemove(
                          member,
                        )
                      }
                    >
                      <UserMinus className="mr-2 h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                </>
              )}

              {member.status ===
                'suspended' && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    variant="outline"
                    disabled={isWorking}
                    onClick={() =>
                      void handleRestore(member)
                    }
                  >
                    {isWorking ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="mr-2 h-4 w-4" />
                    )}
                    Restore
                  </Button>

                  <Button
                    variant="outline"
                    disabled={isWorking}
                    onClick={() =>
                      void handleRemove(member)
                    }
                  >
                    <UserMinus className="mr-2 h-4 w-4" />
                    Remove
                  </Button>
                </div>
              )}

              {member.status === 'invited' && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    variant="outline"
                    disabled={isWorking}
                    onClick={() =>
                      void handleResendInvitation(
                        member,
                      )
                    }
                  >
                    {isWorking ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <MailPlus className="mr-2 h-4 w-4" />
                    )}
                    Resend invite
                  </Button>

                  <Button
                    variant="outline"
                    disabled={isWorking}
                    onClick={() =>
                      void handleRemove(member)
                    }
                  >
                    <UserMinus className="mr-2 h-4 w-4" />
                    Remove invite
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-4">
          <button
            type="button"
            onClick={() => navigate('/enterprise')}
            className="flex items-center gap-3"
          >
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="h-9 w-9"
            />

            <div className="text-left">
              <p className="font-bold leading-none">
                ZebraLink
              </p>

              <p className="mt-1 text-[11px] text-muted-foreground">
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
            <ArrowLeft className="mr-2 h-4 w-4" />
            Workspace
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
              <UsersRound className="h-5 w-5" />
              Staff & Roles
            </div>

            <h1 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">
              {organization.name}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold">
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
            <RefreshCw className="mr-2 h-4 w-4" />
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

        {/* ==================================================
            SELF-LINKING / REPRESENTATIVE ONBOARDING
           ================================================== */}

        <section className="mt-8 rounded-2xl border border-border bg-card p-5 md:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <div className="flex items-center gap-2">
                <UserRoundCheck className="h-5 w-5 text-primary" />

                <h2 className="text-xl font-bold">
                  My ZebraLink Representative Setup
                </h2>
              </div>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Connect your ZebraLink card to{' '}
                <strong className="text-foreground">
                  {organization.name}
                </strong>{' '}
                and complete organisation
                representative verification.
              </p>
            </div>

            {onboardingState ===
              'verified' && (
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                Verified Representative
              </span>
            )}

            {onboardingState ===
              'pending' && (
              <span className="inline-flex w-fit rounded-full border border-yellow-400/40 bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-300">
                Pending approval
              </span>
            )}

            {onboardingState ===
              'rejected' && (
              <span className="inline-flex w-fit rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400">
                Action required
              </span>
            )}

            {onboardingState ===
              'unlinked' && (
              <span className="inline-flex w-fit rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
                Card not linked
              </span>
            )}

            {onboardingState ===
              'no_card' && (
              <span className="inline-flex w-fit rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
                Card required
              </span>
            )}
          </div>

          {/* Progress */}
          <div className="mt-7 grid gap-3 md:grid-cols-3">
            <div
              className={`rounded-xl border p-4 ${
                onboardingSteps.membership
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-border bg-background'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Step 1
                </span>

                <span className="text-sm font-bold text-emerald-400">
                  ✓
                </span>
              </div>

              <p className="mt-2 font-bold">
                Organisation membership
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Active member of{' '}
                {organization.name}.
              </p>
            </div>

            <div
              className={`rounded-xl border p-4 ${
                onboardingSteps.cardLinked
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-border bg-background'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Step 2
                </span>

                <span
                  className={
                    onboardingSteps.cardLinked
                      ? 'text-sm font-bold text-emerald-400'
                      : 'text-sm font-bold text-muted-foreground'
                  }
                >
                  {onboardingSteps.cardLinked
                    ? '✓'
                    : '○'}
                </span>
              </div>

              <p className="mt-2 font-bold">
                ZebraLink card linked
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {onboardingSteps.cardLinked
                  ? 'Your organisation identity is connected.'
                  : 'Choose which ZebraLink card represents you.'}
              </p>
            </div>

            <div
              className={`rounded-xl border p-4 ${
                onboardingSteps.representativeVerified
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : onboardingState ===
                      'rejected'
                    ? 'border-red-500/40 bg-red-500/10'
                    : onboardingState ===
                        'pending'
                      ? 'border-yellow-400/40 bg-yellow-400/10'
                      : 'border-border bg-background'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Step 3
                </span>

                <span
                  className={`text-sm font-bold ${
                    onboardingSteps.representativeVerified
                      ? 'text-emerald-400'
                      : onboardingState ===
                          'rejected'
                        ? 'text-red-400'
                        : onboardingState ===
                            'pending'
                          ? 'text-yellow-300'
                          : 'text-muted-foreground'
                  }`}
                >
                  {onboardingSteps.representativeVerified
                    ? '✓'
                    : onboardingState ===
                        'rejected'
                      ? '!'
                      : '○'}
                </span>
              </div>

              <p className="mt-2 font-bold">
                Representative verification
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {onboardingState ===
                'verified'
                  ? 'Approved by your organisation.'
                  : onboardingState ===
                      'rejected'
                    ? 'Organisation approval is required.'
                    : onboardingState ===
                        'pending'
                      ? 'Awaiting organisation review.'
                      : 'Available after your card is linked.'}
              </p>
            </div>
          </div>

          {/* NO CARD */}
          {onboardingState ===
            'no_card' && (
            <div className="mt-7 rounded-2xl border border-border bg-background p-6">
              <h3 className="text-lg font-bold">
                Create your ZebraLink card
              </h3>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Your Enterprise membership is
                active, but this account does not
                currently have an active ZebraLink
                card. Create your card first, then
                return here to connect it to{' '}
                {organization.name}.
              </p>

              <Button
                className="mt-5"
                onClick={() =>
                  navigate('/my-card')
                }
              >
                Create My ZebraLink Card
              </Button>
            </div>
          )}

          {/* HAS CARD, NOT LINKED */}
          {onboardingState ===
            'unlinked' && (
            <div className="mt-7">
              <div className="rounded-xl border border-primary/30 bg-primary/10 p-4">
                <p className="font-bold">
                  Choose your organisation
                  representative card
                </p>

                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Select the ZebraLink card you
                  want customers and contacts to
                  associate with{' '}
                  {organization.name}. Your
                  organisation can then review your
                  representative status.
                </p>
              </div>

              <div className="mt-4 space-y-3">
                {myProfiles.map(
                  (profile) => (
                    <div
                      key={profile.id}
                      className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        {profile.profile_photo_url ? (
                          <img
                            src={
                              profile.profile_photo_url
                            }
                            alt=""
                            className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-lg font-bold text-muted-foreground">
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
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold">
                              {profile.name ||
                                profile.username}
                            </p>

                            {profile.is_primary && (
                              <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                                Primary
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-sm text-muted-foreground">
                            @{profile.username}
                          </p>

                          {(profile.title ||
                            profile.company) && (
                            <p className="mt-1 text-sm text-muted-foreground">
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
                        {profileLinkLoading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <UserRoundCheck className="mr-2 h-4 w-4" />
                        )}
                        Link This Card
                      </Button>
                    </div>
                  ),
                )}
              </div>

              <Button
                className="mt-4"
                variant="ghost"
                onClick={() =>
                  navigate('/my-card')
                }
              >
                Manage my ZebraLink cards
              </Button>
            </div>
          )}

          {/* PENDING */}
          {onboardingState ===
            'pending' && (
            <div className="mt-7 rounded-2xl border border-yellow-400/30 bg-yellow-400/10 p-6">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div>
                  <h3 className="text-lg font-bold">
                    Card linked — awaiting
                    organisation approval
                  </h3>

                  <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                    Your ZebraLink card is
                    connected to{' '}
                    {organization.name}. An
                    organisation Owner or Admin
                    must approve your
                    representative status before
                    ZebraLink can issue a public
                    verification credential.
                  </p>

                  {linkedProfile && (
                    <div className="mt-4 flex items-center gap-3">
                      {linkedProfile.profile_photo_url ? (
                        <img
                          src={
                            linkedProfile.profile_photo_url
                          }
                          alt=""
                          className="h-12 w-12 rounded-xl border border-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background font-bold">
                          {(
                            linkedProfile.name ??
                            linkedProfile.username
                          )
                            .slice(0, 1)
                            .toUpperCase()}
                        </div>
                      )}

                      <div>
                        <p className="font-semibold">
                          {linkedProfile.name ||
                            linkedProfile.username}
                        </p>

                        <p className="text-sm text-muted-foreground">
                          @
                          {
                            linkedProfile.username
                          }
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {canManage && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      navigate(
                        `/enterprise/verification?organization=${organization.id}`,
                      )
                    }
                  >
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Open Verification Management
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* REJECTED */}
          {onboardingState ===
            'rejected' && (
            <div className="mt-7 rounded-2xl border border-red-500/40 bg-red-500/10 p-6">
              <h3 className="text-lg font-bold text-red-300">
                Representative verification
                requires attention
              </h3>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Your organisation has not
                approved this ZebraLink card as
                your representative identity.
              </p>

              {reviewNote && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-background/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-red-300">
                    Review note
                  </p>

                  <p className="mt-2 text-sm leading-6">
                    {reviewNote}
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate('/my-card')
                  }
                >
                  Review My ZebraLink Card
                </Button>

                {canManage && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      navigate(
                        `/enterprise/verification?organization=${organization.id}`,
                      )
                    }
                  >
                    Open Verification Management
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* VERIFIED */}
          {onboardingState ===
            'verified' && (
            <div className="mt-7 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  {linkedProfile?.profile_photo_url ? (
                    <img
                      src={
                        linkedProfile.profile_photo_url
                      }
                      alt=""
                      className="h-14 w-14 rounded-xl border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-background font-bold">
                      {(
                        linkedProfile?.name ??
                        linkedProfile?.username ??
                        'Z'
                      )
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold">
                        {linkedProfile?.name ||
                          linkedProfile?.username ||
                          'Linked ZebraLink Card'}
                      </p>

                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    </div>

                    {linkedProfile && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        @
                        {
                          linkedProfile.username
                        }
                      </p>
                    )}

                    <p className="mt-2 text-sm text-muted-foreground">
                      Approved representative of{' '}
                      {organization.name}.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  {myVerificationLoading ? (
                    <Button
                      variant="outline"
                      disabled
                    >
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading verification
                    </Button>
                  ) : myVerificationUrl ? (
                    <>
                      <Button
                        variant="outline"
                        onClick={
                          handleViewVerification
                        }
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Public Verification
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() =>
                          void handleCopyVerificationLink()
                        }
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Verification Link
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() =>
                          setVerificationQrOpen(
                            true,
                          )
                        }
                      >
                        <QrCode className="mr-2 h-4 w-4" />
                        Verification QR
                      </Button>
                    </>
                  ) : (
                    <div className="max-w-sm rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                      Your representative status is
                      approved. A public credential
                      will be available when all
                      ZebraLink verification
                      requirements are active.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ==================================================
            INVITATION MANAGEMENT
           ================================================== */}

        {canManage && (
          <section className="mt-8 rounded-2xl border border-border bg-card p-5 md:p-7">
            <div className="flex items-start gap-3">
              <MailPlus className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

              <div>
                <h2 className="text-xl font-bold">
                  Invite staff
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Send a secure Enterprise
                  invitation and choose the
                  organisation role for the new
                  member.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <label className="grid gap-2">
                <span className="text-sm font-medium">
                  Email address
                </span>

                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(event) =>
                    setInviteEmail(
                      event.target.value,
                    )
                  }
                  placeholder="name@company.com"
                  className="h-11 rounded-md border border-input bg-background px-3"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium">
                  Role
                </span>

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
                  className="h-11 rounded-md border border-input bg-background px-3"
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
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium">
                  Team
                </span>

                <select
                  value={inviteTeamId}
                  onChange={(event) =>
                    setInviteTeamId(
                      event.target.value,
                    )
                  }
                  className="h-11 rounded-md border border-input bg-background px-3"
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
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium">
                  Job title
                </span>

                <input
                  value={inviteJobTitle}
                  onChange={(event) =>
                    setInviteJobTitle(
                      event.target.value,
                    )
                  }
                  placeholder="Relationship Manager"
                  className="h-11 rounded-md border border-input bg-background px-3"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium">
                  Employee reference
                </span>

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
                  className="h-11 rounded-md border border-input bg-background px-3"
                />
              </label>

              <div className="flex items-end">
                <Button
                  className="h-11 w-full"
                  disabled={inviteLoading}
                  onClick={() =>
                    void handleInvite()
                  }
                >
                  {inviteLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <MailPlus className="mr-2 h-4 w-4" />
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
              <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />

              <div>
                <h2 className="font-semibold">
                  View-only staff access
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Owners and Admins manage
                  invitations, roles and membership
                  changes.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            ACTIVE STAFF
           ================================================== */}

        <section className="mt-10">
          <div className="mb-5 flex items-center gap-3">
            <UserRoundCheck className="h-5 w-5 text-primary" />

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

        {/* ==================================================
            PENDING INVITATIONS
           ================================================== */}

        {pendingMembers.length > 0 && (
          <section className="mt-10">
            <div className="mb-5 flex items-center gap-3">
              <MailPlus className="h-5 w-5 text-primary" />

              <h2 className="text-2xl font-bold">
                Pending invitations
              </h2>
            </div>

            <div className="space-y-4">
              {pendingMembers.map(memberCard)}
            </div>
          </section>
        )}

        {/* ==================================================
            SUSPENDED STAFF
           ================================================== */}

        {suspendedMembers.length > 0 && (
          <section className="mt-10">
            <div className="mb-5 flex items-center gap-3">
              <UserCog className="h-5 w-5 text-primary" />

              <h2 className="text-2xl font-bold">
                Suspended staff
              </h2>
            </div>

            <div className="space-y-4">
              {suspendedMembers.map(memberCard)}
            </div>
          </section>
        )}

        {/* ==================================================
            SECURITY
           ================================================== */}

        <section className="mt-10 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

            <div>
              <p className="font-semibold">
                Organisation security
              </p>

              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Owner protection, role boundaries,
                suspension, removal, card linking and
                membership changes remain enforced by
                ZebraLink Enterprise database functions
                rather than trusting the browser
                interface.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* ====================================================
          VERIFICATION QR MODAL
         ==================================================== */}

      {verificationQrOpen &&
        myVerificationUrl && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Representative verification QR code"
            onClick={() =>
              setVerificationQrOpen(false)
            }
          >
            <div
              className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              <button
                type="button"
                aria-label="Close verification QR code"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={() =>
                  setVerificationQrOpen(false)
                }
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-10">
                <div className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="h-5 w-5" />

                  <p className="text-sm font-semibold uppercase tracking-wide">
                    ZebraLink Verification
                  </p>
                </div>

                <h2 className="mt-3 text-2xl font-bold">
                  Representative QR
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Anyone can scan this QR code to
                  verify your current organisation
                  status directly with ZebraLink.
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
                  <Copy className="mr-2 h-4 w-4" />
                  Copy link
                </Button>

                <Button
                  type="button"
                  onClick={
                    handleViewVerification
                  }
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open verification
                </Button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}