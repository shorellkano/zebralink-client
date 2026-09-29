import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Loader2,
  LogIn,
  Mail,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

type InvitationPreview = {
  membership_id: string;
  organization_id: string;
  organization_name: string;
  invited_email: string | null;
  invited_role: string;
  job_title: string | null;
  invitation_status: string;
  expires_at: string | null;
};

function formatRole(role: string) {
  if (!role) return 'Member';

  return role.charAt(0).toUpperCase() + role.slice(1);
}

export default function EnterpriseInvite() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [invitation, setInvitation] =
    useState<InvitationPreview | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] =
    useState<'accepted' | 'declined' | null>(null);

  const invitePath = useMemo(() => {
    return token ? `/enterprise/invite/${token}` : '/enterprise';
  }, [token]);

  const emailMatches = useMemo(() => {
    if (!user?.email || !invitation?.invited_email) return false;

    return (
      user.email.trim().toLowerCase() ===
      invitation.invited_email.trim().toLowerCase()
    );
  }, [user?.email, invitation?.invited_email]);

  useEffect(() => {
    async function loadInvitation() {
      if (!token) {
        setError('Invitation link is invalid.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const { data, error: previewError } = await supabase.rpc(
          'enterprise_invitation_preview',
          {
            p_token: token,
          },
        );

        if (previewError) {
          throw previewError;
        }

        const preview = data?.[0] as
          | InvitationPreview
          | undefined;

        if (!preview) {
          setError(
            'This invitation is invalid, expired or no longer available.',
          );
          setInvitation(null);
          return;
        }

        if (
          preview.expires_at &&
          new Date(preview.expires_at).getTime() <
            Date.now()
        ) {
          setError('This invitation has expired.');
          setInvitation(null);
          return;
        }

        setInvitation(preview);
      } catch (err) {
        console.error('Failed to load invitation:', err);

        setError(
          err instanceof Error
            ? err.message
            : 'Could not load this invitation.',
        );
      } finally {
        setLoading(false);
      }
    }

    void loadInvitation();
  }, [token]);

  function goToAuth(mode: 'signin' | 'signup') {
    const params = new URLSearchParams();

    if (mode === 'signup') {
      params.set('mode', 'signup');
    }

    params.set('redirect', invitePath);

    if (invitation?.invited_email) {
      params.set(
        'email',
        invitation.invited_email,
      );
    }

    navigate(`/auth?${params.toString()}`);
  }

  async function acceptInvitation() {
    if (!token || !user || !invitation) return;

    if (!emailMatches) {
      setError(
        `This invitation was sent to ${invitation.invited_email}. Please sign in with that email address.`,
      );
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const { error: acceptError } = await supabase.rpc(
        'enterprise_accept_invitation_token',
        {
          p_token: token,
        },
      );

      if (acceptError) {
        throw acceptError;
      }

      setCompleted('accepted');

      window.setTimeout(() => {
        navigate('/enterprise');
      }, 1000);
    } catch (err) {
      console.error(
        'Failed to accept invitation:',
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : 'Could not accept invitation.',
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function declineInvitation() {
    if (!token || !user || !invitation) return;

    if (!emailMatches) {
      setError(
        `This invitation was sent to ${invitation.invited_email}. Please sign in with that email address.`,
      );
      return;
    }

    const confirmed = window.confirm(
      `Decline the invitation to join ${invitation.organization_name}?`,
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError(null);

    try {
      const { error: declineError } = await supabase.rpc(
        'enterprise_decline_invitation_token',
        {
          p_token: token,
        },
      );

      if (declineError) {
        throw declineError;
      }

      setCompleted('declined');
    } catch (err) {
      console.error(
        'Failed to decline invitation:',
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : 'Could not decline invitation.',
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-9 h-9 animate-spin text-primary mx-auto" />

          <p className="mt-4 text-sm text-muted-foreground">
            Loading invitation...
          </p>
        </div>
      </div>
    );
  }

  if (completed === 'accepted') {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />

          <h1 className="text-2xl font-bold mt-5">
            Invitation accepted
          </h1>

          <p className="text-muted-foreground mt-2">
            Your organisation access is now active.
          </p>

          <p className="text-sm text-muted-foreground mt-4">
            Opening your Enterprise workspace...
          </p>
        </div>
      </div>
    );
  }

  if (completed === 'declined') {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
          <XCircle className="w-12 h-12 text-muted-foreground mx-auto" />

          <h1 className="text-2xl font-bold mt-5">
            Invitation declined
          </h1>

          <p className="text-muted-foreground mt-2">
            You have declined this organisation invitation.
          </p>

          <Button
            className="mt-6"
            onClick={() => navigate('/')}
          >
            Return to ZebraLink
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <img
            src={zebraLinkLogo}
            alt="ZebraLink"
            className="w-10 h-10"
          />

          <div>
            <p className="font-bold leading-none">
              ZebraLink
            </p>

            <p className="text-xs text-muted-foreground mt-1">
              Enterprise Invitation
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {error && (
            <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {!invitation ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <XCircle className="w-11 h-11 text-muted-foreground mx-auto" />

              <h1 className="text-2xl font-bold mt-5">
                Invitation unavailable
              </h1>

              <p className="text-muted-foreground mt-2">
                This invitation may have expired, been cancelled,
                declined or already accepted.
              </p>

              <Button
                className="mt-6"
                onClick={() => navigate('/')}
              >
                Return to ZebraLink
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  ENTERPRISE INVITATION
                </div>

                <h1 className="text-3xl sm:text-4xl font-bold mt-3">
                  You&apos;ve been invited to join{' '}
                  {invitation.organization_name}
                </h1>

                <p className="text-muted-foreground mt-3">
                  Review the invitation details below before
                  joining the organisation.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">
                        Organisation
                      </p>

                      <p className="text-xl font-bold mt-1">
                        {invitation.organization_name}
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 mt-7">
                    <div className="rounded-xl border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Invited email
                      </p>

                      <div className="flex items-center gap-2 mt-2">
                        <Mail className="w-4 h-4 text-primary" />

                        <p className="font-medium break-all">
                          {invitation.invited_email}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Role
                      </p>

                      <div className="flex items-center gap-2 mt-2">
                        <BadgeCheck className="w-4 h-4 text-primary" />

                        <p className="font-medium">
                          {formatRole(
                            invitation.invited_role,
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {invitation.job_title && (
                    <div className="mt-4 rounded-xl border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Job title
                      </p>

                      <p className="font-medium mt-2">
                        {invitation.job_title}
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-border bg-muted/20 p-6 sm:p-8">
                  {!user ? (
                    <>
                      <p className="font-semibold">
                        Sign in to continue
                      </p>

                      <p className="text-sm text-muted-foreground mt-1">
                        If you don&apos;t already have a ZebraLink
                        account, create one using the invited email
                        address.
                      </p>

                      <div className="grid sm:grid-cols-2 gap-3 mt-5">
                        <Button
                          onClick={() =>
                            goToAuth('signin')
                          }
                        >
                          <LogIn className="w-4 h-4 mr-2" />
                          Sign in
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            goToAuth('signup')
                          }
                        >
                          Create ZebraLink account
                        </Button>
                      </div>
                    </>
                  ) : !emailMatches ? (
                    <>
                      <p className="font-semibold">
                        Wrong ZebraLink account
                      </p>

                      <p className="text-sm text-muted-foreground mt-1">
                        You are signed in as{' '}
                        <strong>{user.email}</strong>, but this
                        invitation was sent to{' '}
                        <strong>
                          {invitation.invited_email}
                        </strong>
                        .
                      </p>

                      <Button
                        className="mt-5"
                        onClick={() =>
                          goToAuth('signin')
                        }
                      >
                        Sign in with invited email
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">
                        Ready to join
                      </p>

                      <p className="text-sm text-muted-foreground mt-1">
                        You are signed in with the invited email
                        address.
                      </p>

                      <div className="grid sm:grid-cols-2 gap-3 mt-5">
                        <Button
                          disabled={actionLoading}
                          onClick={() =>
                            void acceptInvitation()
                          }
                        >
                          {actionLoading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                          )}

                          Accept invitation
                        </Button>

                        <Button
                          variant="outline"
                          disabled={actionLoading}
                          onClick={() =>
                            void declineInvitation()
                          }
                        >
                          Decline
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}