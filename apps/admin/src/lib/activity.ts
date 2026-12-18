import { requireSupabase } from './supabase';

export async function logActivity(
  action: 'create' | 'update' | 'delete' | 'publish' | 'unpublish' | 'upload' | 'import',
  entityType: string,
  entityId: string | null,
  summary: string
): Promise<void> {
  try {
    const supabase = requireSupabase();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return;

    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('id')
      .eq('user_id', authData.user.id)
      .maybeSingle();

    await supabase.from('activity_logs').insert({
      admin_user_id: adminRow?.id ?? null,
      action,
      entity_type: entityType,
      entity_id: entityId,
      summary,
    });
  } catch {
    // Non-blocking audit log
  }
}
