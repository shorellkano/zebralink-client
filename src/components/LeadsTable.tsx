import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { format, isThisWeek, isThisMonth, subDays, isAfter } from 'date-fns';
import { Users, Calendar, Mail, Phone, MapPin, Download, Search, Filter, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  event_name: string | null;
  created_at: string;
}

interface LeadsTableProps {
  profileId: string;
}

type DateFilter = 'all' | 'today' | 'week' | 'month';

export function LeadsTable({ profileId }: LeadsTableProps) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  useEffect(() => {
    fetchLeads();
  }, [profileId]);

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching leads:', error);
    } else {
      setLeads(data || []);
    }
    setLoading(false);
  };

  const uniqueEvents = useMemo(() => {
    const events = leads.map((l) => l.event_name).filter((e): e is string => Boolean(e));
    return [...new Set(events)];
  }, [leads]);

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      const matchSearch =
        !search ||
        lead.name.toLowerCase().includes(search.toLowerCase()) ||
        lead.email.toLowerCase().includes(search.toLowerCase()) ||
        (lead.phone || '').includes(search);

      const matchEvent = !eventFilter || lead.event_name === eventFilter;

      let matchDate = true;
      if (dateFilter === 'today') {
        matchDate = isAfter(new Date(lead.created_at), subDays(new Date(), 1));
      } else if (dateFilter === 'week') {
        matchDate = isThisWeek(new Date(lead.created_at));
      } else if (dateFilter === 'month') {
        matchDate = isThisMonth(new Date(lead.created_at));
      }

      return matchSearch && matchEvent && matchDate;
    });
  }, [leads, search, eventFilter, dateFilter]);

  const stats = useMemo(() => ({
    total: leads.length,
    thisWeek: leads.filter((l) => isThisWeek(new Date(l.created_at))).length,
    thisMonth: leads.filter((l) => isThisMonth(new Date(l.created_at))).length,
  }), [leads]);

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = ['Name', 'Email', 'Phone', 'Event', 'Date'];
    const rows = filtered.map((l) => [
      `"${l.name}"`,
      `"${l.email}"`,
      `"${l.phone || ''}"`,
      `"${l.event_name || ''}"`,
      `"${format(new Date(l.created_at), 'yyyy-MM-dd HH:mm')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zebralink-leads-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-primary">Loading leads...</div>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <Users className="w-10 h-10 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No leads yet</h3>
        <p className="text-muted-foreground max-w-xs mx-auto">
          When someone shares their contact on your public profile, they'll appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Leads', value: stats.total, icon: Users, highlight: false },
          { label: 'This Week', value: stats.thisWeek, icon: TrendingUp, highlight: stats.thisWeek > 0 },
          { label: 'This Month', value: stats.thisMonth, icon: Calendar, highlight: stats.thisMonth > 0 },
        ].map(({ label, value, icon: Icon, highlight }) => (
          <div
            key={label}
            className={`rounded-xl p-4 border text-center ${
              highlight ? 'bg-primary/10 border-primary/30' : 'bg-card border-border'
            }`}
          >
            <Icon className={`w-5 h-5 mx-auto mb-1 ${highlight ? 'text-primary' : 'text-muted-foreground'}`} />
            <div className={`text-2xl font-bold ${highlight ? 'text-primary' : 'text-foreground'}`}>{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or phone..."
              className="pl-9"
            />
          </div>
          <Button
            variant="gold-outline"
            size="sm"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="shrink-0"
          >
            <Download className="w-4 h-4 mr-1" />
            CSV
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'today', 'week', 'month'] as DateFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setDateFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                dateFilter === f
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
              }`}
            >
              {f === 'all' ? 'All time' : f === 'today' ? 'Today' : f === 'week' ? 'This week' : 'This month'}
            </button>
          ))}

          {uniqueEvents.length > 0 && (
            <div className="flex items-center gap-1 ml-1">
              <Filter className="w-3 h-3 text-muted-foreground" />
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="text-xs bg-muted border border-border rounded-full px-3 py-1.5 text-muted-foreground cursor-pointer hover:border-primary/50 transition-colors"
              >
                <option value="">All events</option>
                {uniqueEvents.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Results count */}
      <h2 className="text-base font-semibold text-foreground">
        {filtered.length === leads.length
          ? `${leads.length} lead${leads.length !== 1 ? 's' : ''}`
          : `${filtered.length} of ${leads.length} leads`}
      </h2>

      {filtered.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground text-sm">
          No leads match your filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="bg-card rounded-xl p-4 border border-border hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <h3 className="font-semibold text-foreground truncate">{lead.name}</h3>

                  <a
                    href={`mailto:${lead.email}`}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{lead.email}</span>
                  </a>

                  {lead.phone && (
                    <a
                      href={`tel:${lead.phone}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      {lead.phone}
                    </a>
                  )}

                  {lead.event_name && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="text-primary font-medium">{lead.event_name}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-0.5 text-xs text-muted-foreground shrink-0">
                  <Calendar className="w-3 h-3 mb-0.5" />
                  <span>{format(new Date(lead.created_at), 'MMM d')}</span>
                  <span>{format(new Date(lead.created_at), 'h:mm a')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
