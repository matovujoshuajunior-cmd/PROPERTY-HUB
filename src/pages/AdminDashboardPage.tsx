import { useEffect, useState } from 'react';
import { SEO } from '../components/SEO';
import { supabase } from '../lib/supabase';
import { Broker, Lead, Property, formatPrice } from '../lib/api';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<'brokers' | 'properties' | 'leads'>('brokers');
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('*').order('business_name'),
      supabase.from('properties').select('*').order('created_at', { ascending: false }),
      supabase.from('lead_requests').select('*').order('created_at', { ascending: false }).limit(100),
    ])
      .then(([b, p, l]) => {
        setBrokers((b.data ?? []) as Broker[]);
        setProperties((p.data ?? []) as Property[]);
        setLeads((l.data ?? []) as Lead[]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const tabs: Array<{ key: typeof tab; label: string; count: number }> = [
    { key: 'brokers', label: 'Brokers', count: brokers.length },
    { key: 'properties', label: 'Properties', count: properties.length },
    { key: 'leads', label: 'Leads', count: leads.length },
  ];

  return (
    <>
      <SEO title="Admin Dashboard | Property Hub" description="Platform administration." noindex />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                tab === t.key ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : tab === 'brokers' ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3">Business</th>
                  <th className="text-left p-3">Rating</th>
                  <th className="text-left p-3">Reviews</th>
                  <th className="text-left p-3">Lead score</th>
                  <th className="text-left p-3">Admin</th>
                </tr>
              </thead>
              <tbody>
                {brokers.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="p-3 font-medium">{b.business_name}</td>
                    <td className="p-3">{(b.average_rating ?? 0).toFixed(1)}</td>
                    <td className="p-3">{b.review_count ?? 0}</td>
                    <td className="p-3">{b.lead_score ?? 0}</td>
                    <td className="p-3">{b.is_admin ? 'Yes' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'properties' ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3">Title</th>
                  <th className="text-left p-3">Price</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Address</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="p-3 font-medium">{p.title}</td>
                    <td className="p-3">{formatPrice(p.price_amount)}</td>
                    <td className="p-3">{p.verification_status}</td>
                    <td className="p-3">{p.address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3">Type</th>
                  <th className="text-left p-3">Score</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Cost</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} className="border-t border-slate-100">
                    <td className="p-3">{l.lead_type}</td>
                    <td className="p-3">{l.total_score}/12</td>
                    <td className="p-3">{l.status}</td>
                    <td className="p-3">{formatPrice(l.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
