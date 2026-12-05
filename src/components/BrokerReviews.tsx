import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Review {
  id: string;
  client_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function BrokerReviews({ brokerId }: { brokerId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReviews() {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('broker_id', brokerId)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error && data) {
        setReviews(data);
      }
      setLoading(false);
    }

    if (brokerId) fetchReviews();
  }, [brokerId]);

  if (loading) return <div className="text-sm text-slate-500">Loading reviews...</div>;
  if (reviews.length === 0) return <div className="text-sm text-slate-500">No reviews yet.</div>;

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-slate-900">Recent Reviews</h3>
      {reviews.map((review) => (
        <div key={review.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-slate-800">{review.client_name}</span>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <i key={star} className={`fas fa-star text-xs ${star <= review.rating ? 'text-amber-400' : 'text-slate-300'}`}></i>
              ))}
            </div>
          </div>
          <p className="text-sm text-slate-600">{review.comment}</p>
          <p className="text-xs text-slate-400 mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  );
}
