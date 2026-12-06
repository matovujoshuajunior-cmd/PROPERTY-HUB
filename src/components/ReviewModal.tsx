import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Review {
  id: string;
  client_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface ReviewModalProps {
  brokerId: string;
  brokerName: string;
  onClose: () => void;
}

export default function ReviewModal({ brokerId, brokerName, onClose }: ReviewModalProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', rating: 5, comment: '' });
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadReviews();
  }, [brokerId]);

  async function loadReviews() {
    setLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('broker_id', brokerId)
      .order('created_at', { ascending: false });
    
    if (!error && data) setReviews(data);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const { error } = await supabase.rpc('submit_review', {
        p_broker_id: brokerId,
        p_name: formData.name || 'Anonymous',
        p_email: formData.email,
        p_rating: formData.rating,
        p_comment: formData.comment || null,
        p_followup_token: null
      });

      if (error) throw error;

      setStatus({ type: 'success', text: '✅ Review submitted successfully!' });
      setFormData({ name: '', email: '', rating: 5, comment: '' });
      setShowForm(false);
      loadReviews();
    } catch (err: any) {
      setStatus({ type: 'error', text: '❌ ' + (err.message || 'Failed to submit review') });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-slate-900">⭐ Reviews for {brokerName}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
        </div>

        <div className="p-6">
          {!showForm ? (
            <button 
              onClick={() => setShowForm(true)}
              className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition mb-6 flex items-center justify-center gap-2"
            >
              <i className="fas fa-pen"></i> Write a Review
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h3 className="font-semibold text-slate-900">Write a Review</h3>
              <div>
                <label className="block text-xs font-bold mb-1 text-slate-700">Your Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 text-slate-700">Your Email *</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="john@example.com" />
                <p className="text-xs text-slate-500 mt-1">Required to verify you contacted this broker.</p>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 text-slate-700">Rating</label>
                <select value={formData.rating} onChange={e => setFormData({...formData, rating: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none">
                  <option value={5}>5 Stars - Excellent</option>
                  <option value={4}>4 Stars - Good</option>
                  <option value={3}>3 Stars - Average</option>
                  <option value={2}>2 Stars - Poor</option>
                  <option value={1}>1 Star - Terrible</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 text-slate-700">Comment</label>
                <textarea rows={3} value={formData.comment} onChange={e => setFormData({...formData, comment: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="Share your experience..." />
              </div>
              {status && (
                <div className={`text-sm rounded-xl p-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  {status.text}
                </div>
              )}
              <div className="flex gap-2">
                <button type="submit" disabled={submitting} className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100">Cancel</button>
              </div>
            </form>
          )}

          <h3 className="font-semibold text-slate-900 mb-3">Recent Reviews</h3>
          {loading ? (
            <p className="text-slate-500 text-sm text-center py-4">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-4">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="space-y-3">
              {reviews.map(review => (
                <div key={review.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-800">{review.client_name || 'Anonymous'}</span>
                    <div className="flex gap-0.5 text-amber-400 text-sm">
                      {[1, 2, 3, 4, 5].map(star => (
                        <i key={star} className={`fas fa-star ${star <= review.rating ? '' : 'text-slate-300'}`}></i>
                      ))}
                    </div>
                  </div>
                  {review.comment && <p className="text-sm text-slate-600">{review.comment}</p>}
                  <p className="text-xs text-slate-400 mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
