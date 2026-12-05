import { useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useRealtimeProperties(onUpdate: () => void) {
  useEffect(() => {
    const channel = supabase
      .channel('properties-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'properties' },
        () => {
          console.log('🔄 Properties updated in real-time');
          onUpdate();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onUpdate]);
}
