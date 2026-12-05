import { useState } from 'react';
import { submitLead } from '../lib/api';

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
    try {
      const leadQuality = calculateLeadQuality();
      const score = Number(formData.q1) + Number(formData.q2) + Number(formData.q3) + Number(formData.q4);
      
      await submitLead({
        property_id: propertyId,
        property_title: propertyTitle,
        broker_id: brokerId,
        client_name: formData.name,
        client_email: formData.email,
        client_whatsapp: formData.whatsapp,
        q1_move_in: formData.q1,
        q2_budget: formData.q2,
        q3_view_ready: formData.q3,
        q4_seriousness: formData.q4,
        lead_quality: leadQuality,
        lead_score: score,
        status: 'new'
      });
      
      alert('Request submitted successfully! The broker will contact you soon.');
      onClose();
      setStep(1);
      setFormData({ name: '', email: '', whatsapp: '', q1: '', q2: '', q3: '', q4: '' });
    } catch (err) {
      console.error(err);
      alert('Failed to submit. Please ensure all fields are filled.');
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
