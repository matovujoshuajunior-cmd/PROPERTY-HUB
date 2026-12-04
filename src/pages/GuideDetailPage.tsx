import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { fetchGuideBySlug } from '../lib/api';

export default function GuideDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [guide, setGuide] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    fetchGuideBySlug(slug)
      .then(setGuide)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-4xl mx-auto p-8">Loading guide…</div>;
  if (!guide) return <div className="max-w-4xl mx-auto p-8">Guide not found.</div>;

  return (
    <>
      <SEO
        title={guide.title}
        description={guide.meta_description}
        canonical={`https://propertyhub.dpdns.org/guides/${slug}`}
      />
      <article className="max-w-4xl mx-auto px-4 py-8 prose">
        <h1 className="text-3xl font-bold mb-4">{guide.h1 || guide.title}</h1>
        <p className="text-slate-600 mb-6">{guide.meta_description}</p>
        {guide.content && <div dangerouslySetInnerHTML={{ __html: guide.content }} />}
      </article>
    </>
  );
}
