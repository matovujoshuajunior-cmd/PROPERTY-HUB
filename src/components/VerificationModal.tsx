import { useState } from 'react';
import { VERIFICATION_FIELDS, VERIFICATION_FEE, submitVerificationRequest } from '../lib/verification';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId: string;
  propertyType: string;
  propertyTitle: string;
  brokerId: string;
  walletBalance: number;
  onSuccess: () => void;
}

export default function VerificationModal({
  isOpen,
  onClose,
  propertyId,
  propertyType,
  propertyTitle,
  brokerId,
  walletBalance,
  onSuccess
}: VerificationModalProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const fields = VERIFICATION_FIELDS[propertyType as keyof typeof VERIFICATION_FIELDS] || VERIFICATION_FIELDS.rental;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await submitVerificationRequest(propertyId, brokerId, propertyType, formData, walletBalance);
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
        setFormData({});
        setSuccess(false);
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit verification request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-slate-900">📋 Property Verification</h2>
          <button onClick={onClose} disabled={submitting} className="text-slate-400 hover:text-slate-600 text-2xl">
            &times;
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Verification Submitted!</h3>
            <p className="text-slate-600">Your property will be reviewed within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              <i className="fas fa-info-circle mr-2"></i>
              Verification fee: <strong>{VERIFICATION_FEE.toLocaleString()} UGX</strong> — deducted from your wallet.
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-sm text-slate-600">
                Property: <strong>{propertyTitle}</strong>
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                <i className="fas fa-exclamation-circle mr-2"></i>
                {error}
              </div>
            )}

            {fields.map((field) => (
              <div key={field.id}>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {field.label} {field.required && '*'}
                </label>
                {field.textarea ? (
                  <textarea
                    rows={3}
                    required={field.required}
                    value={formData[field.id] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm"
                  />
                ) : (
                  <input
                    type="text"
                    required={field.required}
                    value={formData[field.id] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm"
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Processing...
                </>
              ) : (
                `Submit Verification Request (${VERIFICATION_FEE.toLocaleString()} UGX)`
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
