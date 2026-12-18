import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { fetchPortfolioBundle } from '../services/portfolioApi';

export function usePortfolioData() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['portfolio-bundle'],
    queryFn: fetchPortfolioBundle,
    staleTime: 60_000,
    retry: 2,
  });

  // Selective realtime subscription for instant admin publish updates
  useEffect(() => {
    const sb = supabase;
    if (!sb) return;
    const channel = sb
      .channel('portfolio-public-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile' }, () => {
        queryClient.invalidateQueries({ queryKey: ['portfolio-bundle'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        queryClient.invalidateQueries({ queryKey: ['portfolio-bundle'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'skills' }, () => {
        queryClient.invalidateQueries({ queryKey: ['portfolio-bundle'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'resume_versions' }, () => {
        queryClient.invalidateQueries({ queryKey: ['portfolio-bundle'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
        queryClient.invalidateQueries({ queryKey: ['portfolio-bundle'] });
      })
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [queryClient]);

  return query;
}
