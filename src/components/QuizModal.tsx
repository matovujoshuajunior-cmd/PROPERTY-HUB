import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId: string;
  propertyTitle: string;
  brokerId: string;
}

export default function QuizModal({ isOpen, onClose, propertyId, propertyTitle, brokerId }: QuizModalProps) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', whatsapp: '', q1: '', q2: '', q3: '', q4: '' });

  if (!isOpen) return null;

  const calculateLeadQuality = () => {
    const score = Number(formData.q1) + Number(formData.q2) + Number(formData.q3) + Number(formData.q4);
    if (score >= 10) return 'hot';
    if (score >= 7) return 'warm';
    return 'cold';
  };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitting(true);
  setError(null);
  
  try {
    const score = Number(formData.q1) + Number(formData.q2) + Number(formData.q3) + Number(formData.q4);
    const leadType = score >= 9 ? 'hot' : score >= 6 ? 'warm' : 'cold';
    
    // Get property details for cost calculation
    const { data: property, error: propError } = await supabase
      .from('properties')
      .select('price_amount, property_type, owner_id')
      .eq('id', propertyId)
      .single();
    
    if (propError || !property) throw new Error('Property not found');
    
    // Submit lead request with duplicate check and cost calculation
    const { submitLeadRequest } = await import('../lib/leads');
    await submitLeadRequest({
      property_id: propertyId,
      broker_id: property.owner_id,
      visitor_name: formData.name,
      visitor_email: formData.email,
      visitor_whatsapp: formData.whatsapp,
      quiz_answers: { q1: Number(formData.q1), q2: Number(formData.q2), q3: Number(formData.q3), q4: Number(formData.q4) },
      total_score: score,
      lead_type: leadType as 'hot' | 'warm' | 'cold',
      property_price: property.price_amount,
      property_type: property.property_type
    });
    
    setSuccess(true);
    setTimeout(() => {
      onClose();
      setStep(1);
      setSuccess(false);
      setFormData({ name: '', email: '', whatsapp: '', q1: '', q2: '', q3: '', q4: '' });
    }, 2000);
  } catch (err: any) {
    console.error('Quiz submission error:', err);
    setError(err.message || 'Failed to submit request. Please try again.');
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Connect with Broker</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {step === 1 ? (
            <>
              <p className="text-sm text-slate-600 mb-4">Please provide your details so the broker can reach out to you regarding: <strong>{propertyTitle}</strong></p>
              <div><label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label><input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" /></div>
              <div><label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label><input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" /></div>
              <div><label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number *</label><input required type="text" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="e.g., 0771234567" /></div>
              <button type="button" onClick={() => setStep(2)} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition mt-2">Next: Quick Questions →</button>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-600 mb-4">Help us match you with the best service by answering 4 quick questions.</p>
              <div className="space-y-4">
                {[
                  { q: 'q1', title: '1. When do you plan to move in or buy?', options: [{v:'3', l:'Less than 1 month / ASAP'}, {v:'2', l:'1 – 6 months'}, {v:'1', l:'More than 6 months'}] },
                  { q: 'q2', title: '2. How does your budget compare to this property?', options: [{v:'3', l:'Matches or exceeds the price'}, {v:'1', l:'Below the property price'}] },
                  { q: 'q3', title: '3. Are you ready to view within the next 7 days?', options: [{v:'3', l:'Yes, I am ready'}, {v:'2', l:'Maybe – would like more info'}, {v:'1', l:'No, not yet'}] },
                  { q: 'q4', title: '4. How serious are you about this property?', options: [{v:'3', l:'Very serious – top choice'}, {v:'2', l:'Interested but comparing'}, {v:'1', l:'Just browsing'}] }
                ].map((item) => (
                  <div key={item.q} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="font-semibold text-sm text-slate-800 mb-2">{item.title}</p>
                    <div className="space-y-2">
                      {item.options.map(opt => (
                        <label key={opt.v} className="flex items-center gap-2 text-sm cursor-pointer">
                          <input type="radio" name={item.q} value={opt.v} required onChange={e => setFormData({...formData, [item.q]: e.target.value})} className="accent-indigo-600" /> {opt.l}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setStep(1)} className="flex-1 bg-slate-100 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-200 transition">Back</button>
                <button type="submit" disabled={submitting} className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition disabled:opacity-60">{submitting ? 'Submitting...' : 'Submit Request'}</button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
