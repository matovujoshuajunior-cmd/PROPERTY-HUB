import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { VERIFICATION_FEE, VERIFICATION_FIELDS } from '../lib/verification';
import { type Property } from '../lib/api';

interface VerificationPanelProps {
  properties: Property[];
  walletBalance: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function VerificationPanel({ properties, walletBalance, onSuccess, onClose }: VerificationPanelProps) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(null);

  const openVerification = (property: Property) => {
    if (walletBalance < VERIFICATION_FEE) {
      alert(`⚠️ Insufficient wallet balance.\nVerification costs ${VERIFICATION_FEE.toLocaleString()} UGX.\nPlease top up first.`);
      return;
    }
    setSelectedProperty(property);
    setFormData({});
    setStatus(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;
    setSubmitting(true);
    setStatus({ type: 'info', text: 'Submitting for free verification...' });

    try {
      // Note: Since verification is now FREE, we skip wallet deduction. 
      // If you ever re-enable the fee, uncomment the wallet deduction block below.
      /*
      const { error: walletError } = await supabase.rpc('deduct_wallet', {
        p_user_id: selectedProperty.owner_id,
        p_amount: VERIFICATION_FEE,
        p_type: 'verification_fee',
        p_reference: selectedProperty.id,
        p_description: 'Property verification fee'
      });
      if (walletError) throw new Error(walletError.message);
      */

      await supabase.from('property_verification_requests').insert({
        property_id: selectedProperty.id,
        broker_id: selectedProperty.owner_id,
        submitted_data: formData,
        fee_amount: 0,
        fee_paid: true,
        status: 'pending'
      });

      await supabase.from('properties').update({ verification_status: 'pending' }).eq('id', selectedProperty.id);

      setStatus({ type: 'success', text: '✅ Submitted! Your property will be reviewed within 24h.' });
      setTimeout(() => {
        setSelectedProperty(null);
        onSuccess();
      }, 2000);
    } catch (err: any) {
      setStatus({ type: 'error', text: '❌ ' + err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const fields = selectedProperty
    ? VERIFICATION_FIELDS[selectedProperty.property_type as keyof typeof VERIFICATION_FIELDS] || VERIFICATION_FIELDS.rental
    : [];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-lg text-slate-900">🛡️ Property Verification (FREE)</h4>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
      </div>

      {!selectedProperty ? (
        <div className="space-y-2">
          {properties.length === 0 ? (
            <p className="text-slate-500 text-sm">You have no properties yet.</p>
          ) : (
            properties.map(p => {
              const s = p.verification_status || 'unverified';
              const canRequest = s === 'unverified' || s === 'pending' || s === 'rejected';
              const statusLabel = s === 'approved' ? '✅ Approved' : s === 'pending' ? '⏳ Pending' : s === 'rejected' ? '❌ Rejected' : '⚪ Unverified';
              const statusCls = s === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                               s === 'pending' ? 'bg-amber-100 text-amber-800' :
                               s === 'rejected' ? 'bg-red-100 text-red-800' :
                               'bg-slate-100 text-slate-600';
              return (
                <div key={p.id} className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.address}</p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusCls}`}>{statusLabel}</span>
                  {canRequest && (
                    <button onClick={() => openVerification(p)}
                      className="bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-emerald-600">
                      <i className="fas fa-shield-alt mr-1" />Request Verification
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-800">
            <i className="fas fa-info-circle mr-2" />
            Verification is currently <strong>100% FREE</strong> to help you get started.
          </div>
          <div className="bg-slate-50 rounded-xl p-3 text-sm">
            <strong>Property:</strong> {selectedProperty.title}
          </div>

          {status && (
            <div className={`text-sm rounded-xl p-3 ${
              status.type === 'error' ? 'bg-red-50 text-red-700' :
              status.type === 'success' ? 'bg-emerald-50 text-emerald-700' :
              'bg-indigo-50 text-indigo-700'
            }`}>{status.text}</div>
          )}

          {fields.map(field => (
            <div key={field.id}>
              <label className="block text-xs font-bold mb-1 text-slate-700">
                {field.label} {field.required && '*'}
              </label>
              {field.textarea ? (
                <textarea rows={3} required={field.required}
                  value={formData[field.id] || ''}
                  onChange={e => setFormData({ ...formData, [field.id]: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
              ) : (
                <input type="text" required={field.required}
                  value={formData[field.id] || ''}
                  onChange={e => setFormData({ ...formData, [field.id]: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
              )}
            </div>
          ))}

          <div className="flex gap-2">
            <button type="submit" disabled={submitting}
              className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-60">
              {submitting ? 'Processing...' : 'Submit for Verification'}
            </button>
            <button type="button" onClick={() => setSelectedProperty(null)}
              className="px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
