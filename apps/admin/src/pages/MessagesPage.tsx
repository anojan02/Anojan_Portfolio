import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, Archive, Trash2, CheckCheck, ExternalLink } from 'lucide-react';
import { formatDate, type ContactMessage, type MessageStatus } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { useToast } from '../lib/toast';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  LoadingSpinner,
  Modal,
  PageHeader,
} from '../components/ui';

export function MessagesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MessageStatus>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['admin-messages'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ContactMessage[];
    },
  });

  const updateStatus = async (msg: ContactMessage, status: MessageStatus) => {
    const sb = requireSupabase();
    const { error } = await sb.from('contact_messages').update({ status }).eq('id', msg.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
    queryClient.invalidateQueries({ queryKey: ['unread-messages-count'] });
    if (selected?.id === msg.id) {
      setSelected({ ...msg, status });
    }
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('contact_messages').delete().eq('id', deleteTarget.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['unread-messages-count'] });
      if (selected?.id === deleteTarget?.id) setSelected(null);
      setDeleteTarget(null);
      showToast('Message deleted.', 'success');
    },
  });

  if (isLoading) return <LoadingSpinner label="Loading contact messages..." />;

  const filtered = messages.filter((m) => {
    const matchesSearch =
      m.sender_name.toLowerCase().includes(search.toLowerCase()) ||
      m.sender_email.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contact Inbox"
        description="Private messages submitted from your public portfolio contact form."
      />

      <Card className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search by sender, email, or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | MessageStatus)}
          className="rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        >
          <option value="all">All ({messages.length})</option>
          <option value="unread">Unread ({messages.filter((m) => m.status === 'unread').length})</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No messages" description="Submitted contact inquiries will appear here securely." />
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <Card
              key={msg.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:border-sky-500/40"
            >
              <div
                className="space-y-1 min-w-0 flex-1"
                onClick={() => {
                  setSelected(msg);
                  if (msg.status === 'unread') updateStatus(msg, 'read');
                }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Mail className="h-4 w-4 text-sky-400 shrink-0" />
                  <span className="font-semibold text-sm">{msg.subject}</span>
                  <Badge
                    variant={
                      msg.status === 'unread' ? 'info' : msg.status === 'archived' ? 'default' : 'success'
                    }
                  >
                    {msg.status}
                  </Badge>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  From <strong>{msg.sender_name}</strong> ({msg.sender_email}) · {formatDate(msg.created_at)}
                </p>
                <p className="text-xs line-clamp-1" style={{ color: 'var(--text-secondary)' }}>
                  {msg.message}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="sm" variant="ghost" onClick={() => updateStatus(msg, 'read')} aria-label="Mark read">
                  <CheckCheck className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => updateStatus(msg, 'archived')} aria-label="Archive">
                  <Archive className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(msg)} aria-label="Delete">
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.subject || 'Message'}>
        {selected && (
          <div className="space-y-4">
            <div className="text-xs space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <p>
                <strong>From:</strong> {selected.sender_name} &lt;{selected.sender_email}&gt;
              </p>
              <p>
                <strong>Received:</strong> {formatDate(selected.created_at)}
              </p>
            </div>
            <div
              className="rounded-lg border p-4 text-sm whitespace-pre-wrap"
              style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
            >
              {selected.message}
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <a
                href={`mailto:${encodeURIComponent(selected.sender_email)}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-sm font-medium"
              >
                Reply via Email Client <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => updateStatus(selected, 'archived')}>
                  Archive
                </Button>
                <Button variant="danger" onClick={() => setDeleteTarget(selected)}>
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        message={`Delete message "${deleteTarget?.subject}" from ${deleteTarget?.sender_name}?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
