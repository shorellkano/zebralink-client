import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  CircleUserRound,
  Mail,
  MessageSquarePlus,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserRoundCheck,
  UsersRound,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

type OrganizationRole =
  | 'owner'
  | 'admin'
  | 'manager'
  | 'member'
  | 'viewer';

type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'follow_up'
  | 'won'
  | 'lost'
  | 'archived';

type LeadPriority =
  | 'low'
  | 'normal'
  | 'high'
  | 'urgent';

type EnterpriseLead = {
  id: string;
  organization_id: string;
  team_id: string | null;
  assigned_member_id: string | null;
  captured_by_member_id: string | null;
  source_profile_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  job_title: string | null;
  source: string;
  event_name: string | null;
  status: LeadStatus;
  priority: LeadPriority;
  notes: string | null;
  follow_up_at: string | null;
  last_contacted_at: string | null;
  created_at: string;
  updated_at: string;
};

type Organization = {
  id: string;
  name: string;
};

type OrganizationMember = {
  id: string;
  organization_id: string;
  user_id: string | null;
  team_id: string | null;
  role: OrganizationRole;
  status: string;
  job_title: string | null;
  invited_email: string | null;
};

type OrganizationTeam = {
  id: string;
  name: string;
  code: string | null;
  team_type: string;
  status: string;
};

type LeadActivity = {
  id: string;
  organization_id: string;
  lead_id: string;
  actor_user_id: string | null;
  actor_member_id: string | null;
  action: string;
  note: string | null;
  previous_status: string | null;
  new_status: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

const statusOptions: Array<{
  value: LeadStatus;
  label: string;
}> = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
  { value: 'archived', label: 'Archived' },
];

const statusLabels: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  follow_up: 'Follow-up',
  won: 'Won',
  lost: 'Lost',
  archived: 'Archived',
};

const priorityLabels: Record<LeadPriority, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  urgent: 'Urgent',
};

function readableError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return 'Not set';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function roleLabel(role: OrganizationRole): string {
  switch (role) {
    case 'owner':
      return 'Owner';
    case 'admin':
      return 'Admin';
    case 'manager':
      return 'Manager';
    case 'member':
      return 'Member';
    case 'viewer':
      return 'Viewer';
    default:
      return role;
  }
}

function sourceLabel(source: string): string {
  return source
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) =>
      character.toUpperCase(),
    );
}

export default function EnterpriseLeads() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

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

  const [leads, setLeads] = useState<
    EnterpriseLead[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState<
    string | null
  >(null);

  const [message, setMessage] = useState<
    string | null
  >(null);

  const [searchTerm, setSearchTerm] =
    useState('');

  const [statusFilter, setStatusFilter] =
    useState<'all' | LeadStatus>('all');

  const [showCreateForm, setShowCreateForm] =
    useState(false);

  const [creatingLead, setCreatingLead] =
    useState(false);

  const [newLeadName, setNewLeadName] =
    useState('');

  const [newLeadEmail, setNewLeadEmail] =
    useState('');

  const [newLeadPhone, setNewLeadPhone] =
    useState('');

  const [newLeadCompany, setNewLeadCompany] =
    useState('');

  const [newLeadJobTitle, setNewLeadJobTitle] =
    useState('');

  const [newLeadEvent, setNewLeadEvent] =
    useState('');

  const [newLeadNotes, setNewLeadNotes] =
    useState('');

  const [expandedLeadId, setExpandedLeadId] =
    useState<string | null>(null);

  const [activitiesByLead, setActivitiesByLead] =
    useState<Record<string, LeadActivity[]>>({});

  const [activityLoadingId, setActivityLoadingId] =
    useState<string | null>(null);

  const [workingLeadId, setWorkingLeadId] =
    useState<string | null>(null);

  const [leadNotes, setLeadNotes] =
    useState<Record<string, string>>({});

  const [statusNotes, setStatusNotes] =
    useState<Record<string, string>>({});

  const canCreate =
    currentMembership?.role !== 'viewer';

  const canAssign =
    currentMembership?.role === 'owner' ||
    currentMembership?.role === 'admin' ||
    currentMembership?.role === 'manager';

  const canManageVisibleLead =
    currentMembership?.role !== 'viewer';

  const teamMap = useMemo(() => {
    return new Map(
      teams.map((team) => [
        team.id,
        team,
      ]),
    );
  }, [teams]);

  const memberMap = useMemo(() => {
    return new Map(
      members.map((member) => [
        member.id,
        member,
      ]),
    );
  }, [members]);

  const eligibleAssignmentMembers =
    useMemo(() => {
      if (!currentMembership) {
        return [];
      }

      const activeMembers = members.filter(
        (member) => member.status === 'active',
      );

      if (
        currentMembership.role !== 'manager'
      ) {
        return activeMembers;
      }

      if (!currentMembership.team_id) {
        return [];
      }

      return activeMembers.filter(
        (member) =>
          member.team_id ===
          currentMembership.team_id,
      );
    }, [currentMembership, members]);

  const filteredLeads = useMemo(() => {
    const query =
      searchTerm.trim().toLowerCase();

    return leads.filter((lead) => {
      if (
        statusFilter !== 'all' &&
        lead.status !== statusFilter
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.job_title,
        lead.event_name,
        lead.source,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [
    leads,
    searchTerm,
    statusFilter,
  ]);

  const summary = useMemo(() => {
    return {
      total: leads.length,
      new: leads.filter(
        (lead) => lead.status === 'new',
      ).length,
      followUp: leads.filter(
        (lead) =>
          lead.status === 'follow_up',
      ).length,
      won: leads.filter(
        (lead) => lead.status === 'won',
      ).length,
      lost: leads.filter(
        (lead) => lead.status === 'lost',
      ).length,
    };
  }, [leads]);

  const loadWorkspace = useCallback(
    async (showRefreshState = false) => {
      if (!organizationId || !user?.id) {
        setLoading(false);
        return;
      }

      if (showRefreshState) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const [
          organizationResult,
          membershipResult,
          membersResult,
          teamsResult,
          leadsResult,
        ] = await Promise.all([
          supabase
            .from('organizations')
            .select('id, name')
            .eq('id', organizationId)
            .single(),

          supabase
            .from('organization_members')
            .select(
              `
                id,
                organization_id,
                user_id,
                team_id,
                role,
                status,
                job_title,
                invited_email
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
            .from('organization_members')
            .select(
              `
                id,
                organization_id,
                user_id,
                team_id,
                role,
                status,
                job_title,
                invited_email
              `,
            )
            .eq(
              'organization_id',
              organizationId,
            )
            .eq('status', 'active')
            .order('created_at', {
              ascending: true,
            }),

          supabase
            .from('organization_teams')
            .select(
              `
                id,
                name,
                code,
                team_type,
                status
              `,
            )
            .eq(
              'organization_id',
              organizationId,
            )
            .order('name', {
              ascending: true,
            }),

          supabase
            .from('enterprise_leads')
            .select('*')
            .eq(
              'organization_id',
              organizationId,
            )
            .order('created_at', {
              ascending: false,
            }),
        ]);

       console.log("ENTERPRISE LEADS DEBUG", {
        authUserId: user?.id,
       organizationId,
       membership: membershipResult.data,
       leads: leadsResult.data,
      leadsError: leadsResult.error,
      });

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

        if (membersResult.error) {
          throw membersResult.error;
        }

        if (teamsResult.error) {
          throw teamsResult.error;
        }

        if (leadsResult.error) {
          throw leadsResult.error;
        }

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

        setLeads(
          (leadsResult.data ??
            []) as EnterpriseLead[],
        );
      } catch (caughtError) {
        setError(
          readableError(caughtError),
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [organizationId, user?.id],
  );

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  async function loadLeadActivity(
    leadId: string,
  ) {
    setActivityLoadingId(leadId);

    try {
      const { data, error: activityError } =
        await supabase
          .from('enterprise_lead_activity')
          .select('*')
          .eq('lead_id', leadId)
          .order('created_at', {
            ascending: false,
          });

      if (activityError) {
        throw activityError;
      }

      setActivitiesByLead((current) => ({
        ...current,
        [leadId]:
          (data ?? []) as LeadActivity[],
      }));
    } catch (caughtError) {
      setError(
        readableError(caughtError),
      );
    } finally {
      setActivityLoadingId(null);
    }
  }

  async function toggleLeadDetails(
    leadId: string,
  ) {
    if (expandedLeadId === leadId) {
      setExpandedLeadId(null);
      return;
    }

    setExpandedLeadId(leadId);

    if (!activitiesByLead[leadId]) {
      await loadLeadActivity(leadId);
    }
  }

  async function handleCreateLead() {
    if (!organizationId) {
      return;
    }

    const name = newLeadName.trim();
    const email = newLeadEmail.trim();
    const phone = newLeadPhone.trim();

    setError(null);
    setMessage(null);

    if (!name) {
      setError('Lead name is required.');
      return;
    }

    if (!email && !phone) {
      setError(
        'Enter at least an email address or phone number.',
      );
      return;
    }

    setCreatingLead(true);

    try {
      const { data, error: createError } =
        await supabase.rpc(
          'enterprise_create_lead',
          {
            p_organization_id:
              organizationId,
            p_name: name,
            p_email: email || null,
            p_phone: phone || null,
            p_company:
              newLeadCompany.trim() ||
              null,
            p_job_title:
              newLeadJobTitle.trim() ||
              null,
            p_event_name:
              newLeadEvent.trim() ||
              null,
            p_notes:
              newLeadNotes.trim() ||
              null,
          },
        );

      if (createError) {
        throw createError;
      }

      setNewLeadName('');
      setNewLeadEmail('');
      setNewLeadPhone('');
      setNewLeadCompany('');
      setNewLeadJobTitle('');
      setNewLeadEvent('');
      setNewLeadNotes('');
      setShowCreateForm(false);

      setMessage(
        'Enterprise lead created successfully.',
      );

      await loadWorkspace(true);

      if (typeof data === 'string') {
        setExpandedLeadId(data);

        await loadLeadActivity(data);
      }
    } catch (caughtError) {
      setError(
        readableError(caughtError),
      );
    } finally {
      setCreatingLead(false);
    }
  }

  async function handleStatusChange(
    leadId: string,
    status: LeadStatus,
  ) {
    setWorkingLeadId(leadId);
    setError(null);
    setMessage(null);

    try {
      const { error: updateError } =
        await supabase.rpc(
          'enterprise_update_lead_status',
          {
            p_lead_id: leadId,
            p_status: status,
            p_note:
              statusNotes[leadId]?.trim() ||
              null,
          },
        );

      if (updateError) {
        throw updateError;
      }

      setStatusNotes((current) => ({
        ...current,
        [leadId]: '',
      }));

      setMessage(
        `Lead status changed to "${statusLabels[status]}".`,
      );

      await Promise.all([
        loadWorkspace(true),
        loadLeadActivity(leadId),
      ]);
    } catch (caughtError) {
      setError(
        readableError(caughtError),
      );
    } finally {
      setWorkingLeadId(null);
    }
  }

  async function handleAssignLead(
    leadId: string,
    membershipId: string,
  ) {
    if (!membershipId) {
      return;
    }

    setWorkingLeadId(leadId);
    setError(null);
    setMessage(null);

    try {
      const { error: assignmentError } =
        await supabase.rpc(
          'enterprise_assign_lead',
          {
            p_lead_id: leadId,
            p_membership_id:
              membershipId,
          },
        );

      if (assignmentError) {
        throw assignmentError;
      }

      setMessage(
        'Lead assignment updated successfully.',
      );

      await Promise.all([
        loadWorkspace(true),
        loadLeadActivity(leadId),
      ]);
    } catch (caughtError) {
      setError(
        readableError(caughtError),
      );
    } finally {
      setWorkingLeadId(null);
    }
  }

  async function handleAddNote(
    leadId: string,
  ) {
    const note =
      leadNotes[leadId]?.trim() ?? '';

    if (!note) {
      setError(
        'Enter a note before saving.',
      );
      return;
    }

    setWorkingLeadId(leadId);
    setError(null);
    setMessage(null);

    try {
      const { error: noteError } =
        await supabase.rpc(
          'enterprise_add_lead_note',
          {
            p_lead_id: leadId,
            p_note: note,
          },
        );

      if (noteError) {
        throw noteError;
      }

      setLeadNotes((current) => ({
        ...current,
        [leadId]: '',
      }));

      setMessage(
        'Lead note added successfully.',
      );

      await loadLeadActivity(leadId);
    } catch (caughtError) {
      setError(
        readableError(caughtError),
      );
    } finally {
      setWorkingLeadId(null);
    }
  }

  function memberDisplay(
    memberId: string | null,
  ): string {
    if (!memberId) {
      return 'Unassigned';
    }

    const member =
      memberMap.get(memberId);

    if (!member) {
      return 'Organisation member';
    }

    if (member.invited_email) {
      return member.invited_email;
    }

    if (member.job_title) {
      return member.job_title;
    }

    return `${roleLabel(member.role)} member`;
  }

  function activityLabel(
    activity: LeadActivity,
  ): string {
    switch (activity.action) {
      case 'lead_created':
        return 'Lead created';

      case 'lead_captured':
        return 'Lead captured';

      case 'lead_assigned':
        return 'Lead assigned';

      case 'lead_status_changed':
        return 'Status changed';

      case 'lead_note_added':
        return 'Note added';

      default:
        return sourceLabel(
          activity.action,
        );
    }
  }

  if (!organizationId) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="max-w-lg w-full border border-border rounded-2xl p-8 text-center">
          <ShieldCheck className="w-10 h-10 text-primary mx-auto mb-4" />

          <h1 className="text-2xl font-bold mb-2">
            Organisation required
          </h1>

          <p className="text-muted-foreground mb-6">
            Open Enterprise Leads from an
            organisation workspace.
          </p>

          <Button
            variant="gold"
            onClick={() =>
              navigate('/enterprise')
            }
          >
            Return to Enterprise
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-7 h-7 animate-spin text-primary mx-auto mb-3" />

          <p className="text-muted-foreground">
            Loading Enterprise Leads...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() =>
              navigate('/enterprise')
            }
            className="flex items-center gap-3 shrink-0"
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
                Enterprise Leads
              </p>
            </div>
          </button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              navigate('/enterprise')
            }
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Workspace
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 space-y-8">
        <section>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-wide mb-3">
                <CircleUserRound className="w-4 h-4" />
                Enterprise CRM
              </div>

              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                {organization?.name ??
                  'Enterprise Leads'}
              </h1>

              <p className="text-muted-foreground mt-3 max-w-2xl text-lg">
                Manage organisation-owned
                contacts, assignments,
                follow-ups and lead activity.
              </p>

              {currentMembership && (
                <div className="flex flex-wrap gap-2 mt-5">
                  <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold">
                    {roleLabel(
                      currentMembership.role,
                    )}{' '}
                    Access
                  </span>

                  <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                    Database scoped
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  void loadWorkspace(true)
                }
                disabled={refreshing}
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${
                    refreshing
                      ? 'animate-spin'
                      : ''
                  }`}
                />
                Refresh
              </Button>

              {canCreate && (
                <Button
                  variant="gold"
                  onClick={() =>
                    setShowCreateForm(
                      (current) =>
                        !current,
                    )
                  }
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add lead
                </Button>
              )}
            </div>
          </div>
        </section>

        {message && (
          <div className="border border-primary/40 bg-primary/10 rounded-xl px-4 py-3">
            <p className="text-sm font-medium">
              {message}
            </p>
          </div>
        )}

        {error && (
          <div className="border border-destructive/50 bg-destructive/10 rounded-xl px-4 py-3">
            <p className="text-sm font-medium">
              {error}
            </p>
          </div>
        )}

        <section className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <SummaryCard
            label="Visible leads"
            value={summary.total}
          />

          <SummaryCard
            label="New"
            value={summary.new}
          />

          <SummaryCard
            label="Follow-up"
            value={summary.followUp}
          />

          <SummaryCard
            label="Won"
            value={summary.won}
          />

          <SummaryCard
            label="Lost"
            value={summary.lost}
          />
        </section>

        {currentMembership?.role ===
          'viewer' && (
          <section className="border border-border rounded-2xl p-5 bg-card">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />

              <div>
                <h2 className="font-semibold">
                  Read-only lead access
                </h2>

                <p className="text-sm text-muted-foreground mt-1">
                  Viewer access is read-only.
                  Lead updates remain protected
                  by ZebraLink database
                  permissions.
                </p>
              </div>
            </div>
          </section>
        )}

        {showCreateForm &&
          canCreate && (
          <section className="border border-border rounded-2xl bg-card p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5 text-primary" />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Create enterprise lead
                </h2>

                <p className="text-sm text-muted-foreground mt-1">
                  Add a contact directly to
                  your organisation-owned lead
                  pipeline.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Field
                label="Name"
                value={newLeadName}
                onChange={
                  setNewLeadName
                }
                placeholder="Contact name"
              />

              <Field
                label="Company"
                value={newLeadCompany}
                onChange={
                  setNewLeadCompany
                }
                placeholder="Company or organisation"
              />

              <Field
                label="Email"
                type="email"
                value={newLeadEmail}
                onChange={
                  setNewLeadEmail
                }
                placeholder="contact@example.com"
              />

              <Field
                label="Phone"
                value={newLeadPhone}
                onChange={
                  setNewLeadPhone
                }
                placeholder="+234..."
              />

              <Field
                label="Job title"
                value={newLeadJobTitle}
                onChange={
                  setNewLeadJobTitle
                }
                placeholder="Relationship Manager"
              />

              <Field
                label="Event / campaign"
                value={newLeadEvent}
                onChange={
                  setNewLeadEvent
                }
                placeholder="Optional"
              />
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium block mb-2">
                Notes
              </label>

              <textarea
                value={newLeadNotes}
                onChange={(event) =>
                  setNewLeadNotes(
                    event.target.value,
                  )
                }
                rows={4}
                placeholder="Optional context about this lead"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <p className="text-xs text-muted-foreground mt-3">
              A lead must have at least an
              email address or phone number.
            </p>

            <div className="flex flex-wrap justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() =>
                  setShowCreateForm(false)
                }
                disabled={creatingLead}
              >
                Cancel
              </Button>

              <Button
                variant="gold"
                onClick={() =>
                  void handleCreateLead()
                }
                disabled={creatingLead}
              >
                {creatingLead
                  ? 'Creating...'
                  : 'Create lead'}
              </Button>
            </div>
          </section>
        )}

        <section className="border border-border rounded-2xl bg-card p-5">
          <div className="grid md:grid-cols-[1fr_220px] gap-4">
            <div>
              <label className="text-sm font-medium block mb-2">
                Search leads
              </label>

              <input
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value,
                  )
                }
                placeholder="Search name, company, email, phone or event"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">
                Status
              </label>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target
                      .value as
                      | 'all'
                      | LeadStatus,
                  )
                }
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">
                  All statuses
                </option>

                {statusOptions.map(
                  (option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-5">
            <UsersRound className="w-6 h-6 text-primary" />

            <h2 className="text-2xl font-bold">
              Leads
            </h2>

            <span className="text-sm text-muted-foreground">
              {filteredLeads.length}
            </span>
          </div>

          {filteredLeads.length === 0 ? (
            <div className="border border-border rounded-2xl bg-card p-10 text-center">
              <CircleUserRound className="w-10 h-10 text-muted-foreground mx-auto mb-4" />

              <h3 className="font-semibold text-lg">
                No leads found
              </h3>

              <p className="text-muted-foreground text-sm mt-2">
                Leads available within your
                Enterprise permission scope
                will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLeads.map(
                (lead) => {
                  const team = lead.team_id
                    ? teamMap.get(
                        lead.team_id,
                      )
                    : null;

                  const activities =
                    activitiesByLead[
                      lead.id
                    ] ?? [];

                  const expanded =
                    expandedLeadId ===
                    lead.id;

                  const working =
                    workingLeadId ===
                    lead.id;

                  return (
                    <article
                      key={lead.id}
                      className="border border-border rounded-2xl bg-card overflow-hidden"
                    >
                      <div className="p-5 md:p-6">
                        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-bold">
                                {lead.name}
                              </h3>

                              <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium">
                                {
                                  statusLabels[
                                    lead
                                      .status
                                  ]
                                }
                              </span>

                              <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                                {
                                  priorityLabels[
                                    lead
                                      .priority
                                  ]
                                }{' '}
                                priority
                              </span>
                            </div>

                            {(lead.company ||
                              lead.job_title) && (
                              <p className="text-muted-foreground mt-2">
                                {[
                                  lead.job_title,
                                  lead.company,
                                ]
                                  .filter(
                                    Boolean,
                                  )
                                  .join(
                                    ' · ',
                                  )}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-muted-foreground">
                              {lead.email && (
                                <span className="inline-flex items-center gap-2">
                                  <Mail className="w-4 h-4" />
                                  {
                                    lead.email
                                  }
                                </span>
                              )}

                              {lead.phone && (
                                <span className="inline-flex items-center gap-2">
                                  <Phone className="w-4 h-4" />
                                  {
                                    lead.phone
                                  }
                                </span>
                              )}

                              <span className="inline-flex items-center gap-2">
                                <Building2 className="w-4 h-4" />
                                {team?.name ??
                                  'No team'}
                              </span>

                              <span className="inline-flex items-center gap-2">
                                <UserRoundCheck className="w-4 h-4" />
                                {memberDisplay(
                                  lead.assigned_member_id,
                                )}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-4">
                              <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                                Source:{' '}
                                {sourceLabel(
                                  lead.source,
                                )}
                              </span>

                              {lead.event_name && (
                                <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                                  {
                                    lead.event_name
                                  }
                                </span>
                              )}
                            </div>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              void toggleLeadDetails(
                                lead.id,
                              )
                            }
                          >
                            {expanded ? (
                              <>
                                <ChevronUp className="w-4 h-4 mr-2" />
                                Close
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4 mr-2" />
                                Manage
                              </>
                            )}
                          </Button>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-border text-sm">
                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                              Created
                            </p>

                            <p className="mt-1">
                              {formatDate(
                                lead.created_at,
                              )}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                              Last contacted
                            </p>

                            <p className="mt-1">
                              {formatDate(
                                lead.last_contacted_at,
                              )}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                              Follow-up
                            </p>

                            <p className="mt-1">
                              {formatDate(
                                lead.follow_up_at,
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {expanded && (
                        <div className="border-t border-border bg-background/40 p-5 md:p-6 space-y-6">
                          {canManageVisibleLead ? (
                            <div className="grid lg:grid-cols-2 gap-5">
                              <div className="border border-border rounded-xl p-4">
                                <h4 className="font-semibold mb-4">
                                  Lead status
                                </h4>

                                <select
                                  value={
                                    lead.status
                                  }
                                  disabled={
                                    working
                                  }
                                  onChange={(
                                    event,
                                  ) =>
                                    void handleStatusChange(
                                      lead.id,
                                      event
                                        .target
                                        .value as LeadStatus,
                                    )
                                  }
                                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                >
                                  {statusOptions.map(
                                    (
                                      option,
                                    ) => (
                                      <option
                                        key={
                                          option.value
                                        }
                                        value={
                                          option.value
                                        }
                                      >
                                        {
                                          option.label
                                        }
                                      </option>
                                    ),
                                  )}
                                </select>

                                <textarea
                                  value={
                                    statusNotes[
                                      lead.id
                                    ] ?? ''
                                  }
                                  onChange={(
                                    event,
                                  ) =>
                                    setStatusNotes(
                                      (
                                        current,
                                      ) => ({
                                        ...current,
                                        [lead.id]:
                                          event
                                            .target
                                            .value,
                                      }),
                                    )
                                  }
                                  rows={2}
                                  placeholder="Optional status-change note"
                                  className="w-full mt-3 rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                />
                              </div>

                              {canAssign && (
                                <div className="border border-border rounded-xl p-4">
                                  <h4 className="font-semibold mb-4">
                                    Assigned
                                    staff
                                  </h4>

                                  <select
                                    value={
                                      lead.assigned_member_id ??
                                      ''
                                    }
                                    disabled={
                                      working
                                    }
                                    onChange={(
                                      event,
                                    ) =>
                                      void handleAssignLead(
                                        lead.id,
                                        event
                                          .target
                                          .value,
                                      )
                                    }
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                  >
                                    <option value="">
                                      Select
                                      staff
                                    </option>

                                    {eligibleAssignmentMembers.map(
                                      (
                                        member,
                                      ) => (
                                        <option
                                          key={
                                            member.id
                                          }
                                          value={
                                            member.id
                                          }
                                        >
                                          {memberDisplay(
                                            member.id,
                                          )}{' '}
                                          -{' '}
                                          {roleLabel(
                                            member.role,
                                          )}
                                        </option>
                                      ),
                                    )}
                                  </select>

                                  {currentMembership?.role ===
                                    'manager' && (
                                    <p className="text-xs text-muted-foreground mt-3">
                                      Managers
                                      can assign
                                      leads only
                                      within
                                      their own
                                      team.
                                    </p>
                                  )}
                                </div>
                              )}

                              <div className="border border-border rounded-xl p-4 lg:col-span-2">
                                <div className="flex items-center gap-2 mb-4">
                                  <MessageSquarePlus className="w-4 h-4 text-primary" />

                                  <h4 className="font-semibold">
                                    Add note
                                  </h4>
                                </div>

                                <textarea
                                  value={
                                    leadNotes[
                                      lead.id
                                    ] ?? ''
                                  }
                                  onChange={(
                                    event,
                                  ) =>
                                    setLeadNotes(
                                      (
                                        current,
                                      ) => ({
                                        ...current,
                                        [lead.id]:
                                          event
                                            .target
                                            .value,
                                      }),
                                    )
                                  }
                                  rows={3}
                                  placeholder="Add an activity note..."
                                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                />

                                <div className="flex justify-end mt-3">
                                  <Button
                                    variant="gold"
                                    size="sm"
                                    disabled={
                                      working
                                    }
                                    onClick={() =>
                                      void handleAddNote(
                                        lead.id,
                                      )
                                    }
                                  >
                                    Save note
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="border border-border rounded-xl p-4">
                              <div className="flex items-start gap-3">
                                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />

                                <div>
                                  <h4 className="font-semibold">
                                    Read-only
                                    lead
                                  </h4>

                                  <p className="text-sm text-muted-foreground mt-1">
                                    Your
                                    current
                                    Enterprise
                                    role can
                                    view this
                                    lead but
                                    cannot
                                    modify it.
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {lead.notes && (
                            <div className="border border-border rounded-xl p-4">
                              <h4 className="font-semibold mb-2">
                                Initial notes
                              </h4>

                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {lead.notes}
                              </p>
                            </div>
                          )}

                          <div>
                            <div className="flex items-center justify-between gap-3 mb-4">
                              <div className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-primary" />

                                <h4 className="font-semibold">
                                  Activity
                                  timeline
                                </h4>
                              </div>

                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  void loadLeadActivity(
                                    lead.id,
                                  )
                                }
                              >
                                <RefreshCw
                                  className={`w-4 h-4 mr-2 ${
                                    activityLoadingId ===
                                    lead.id
                                      ? 'animate-spin'
                                      : ''
                                  }`}
                                />
                                Refresh
                              </Button>
                            </div>

                            {activityLoadingId ===
                              lead.id &&
                            activities.length ===
                              0 ? (
                              <p className="text-sm text-muted-foreground">
                                Loading
                                activity...
                              </p>
                            ) : activities.length ===
                              0 ? (
                              <p className="text-sm text-muted-foreground">
                                No lead
                                activity
                                recorded yet.
                              </p>
                            ) : (
                              <div className="space-y-3">
                                {activities.map(
                                  (
                                    activity,
                                  ) => (
                                    <div
                                      key={
                                        activity.id
                                      }
                                      className="border border-border rounded-xl p-4"
                                    >
                                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                        <div>
                                          <p className="font-medium text-sm">
                                            {activityLabel(
                                              activity,
                                            )}
                                          </p>

                                          {activity.previous_status &&
                                            activity.new_status && (
                                              <p className="text-xs text-muted-foreground mt-1">
                                                {
                                                  activity.previous_status
                                                }{' '}
                                                →{' '}
                                                {
                                                  activity.new_status
                                                }
                                              </p>
                                            )}

                                          {activity.note && (
                                            <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                                              {
                                                activity.note
                                              }
                                            </p>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                                          <CalendarClock className="w-3.5 h-3.5" />

                                          {formatDate(
                                            activity.created_at,
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ),
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                },
              )}
            </div>
          )}
        </section>

        <section className="border border-border rounded-2xl bg-card p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />

            <div>
              <h2 className="font-semibold">
                Enterprise lead security
              </h2>

              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Lead visibility,
                assignment, status updates
                and notes are enforced by
                ZebraLink database functions
                and Row Level Security.
                Browser controls do not grant
                additional authority.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

type SummaryCardProps = {
  label: string;
  value: number;
};

function SummaryCard({
  label,
  value,
}: SummaryCardProps) {
  return (
    <div className="border border-border rounded-xl bg-card p-4">
      <p className="text-2xl font-bold">
        {value}
      </p>

      <p className="text-xs text-muted-foreground mt-1">
        {label}
      </p>
    </div>
  );
}

type FieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (value: string) => void;
};

function Field({
  label,
  value,
  placeholder,
  type = 'text',
  onChange,
}: FieldProps) {
  return (
    <div>
      <label className="text-sm font-medium block mb-2">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}