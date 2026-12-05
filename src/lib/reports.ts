import { supabase } from './supabase';

export const REPORT_REASONS = [
  { value: 'fraud', label: 'Fraud / Scam' },
  { value: 'fake_listing', label: 'Fake Listing' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'spam', label: 'Spam' },
  { value: 'misleading', label: 'Misleading Information' },
  { value: 'other', label: 'Other' }
];

export async function submitReport(data: {
  broker_id: string;
  reason: string;
  description: string;
  reporter_name?: string;
  reporter_email?: string;
  reporter_id?: string;
}) {
  const { data: report, error } = await supabase
    .from('reports')
    .insert({
      broker_id: data.broker_id,
      reason: data.reason,
      description: data.description,
      reporter_name: data.reporter_name || 'Anonymous',
      reporter_email: data.reporter_email || null,
      reporter_id: data.reporter_id || null,
      status: 'pending'
    })
    .select()
    .single();

  if (error) throw error;
  return report;
}

export async function getBrokerReportCount(brokerId: string): Promise<number> {
  const { data, error } = await supabase
    .from('reports')
    .select('id', { count: 'exact', head: true })
    .eq('broker_id', brokerId)
    .eq('status', 'pending');

  if (error) return 0;
  return data?.length || 0;
}
