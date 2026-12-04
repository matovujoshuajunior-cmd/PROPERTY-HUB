import { SEO } from '../components/SEO';

type PageKey = 'about' | 'contact' | 'privacy' | 'terms';

const content: Record<PageKey, { title: string; description: string; body: string }> = {
  about: {
    title: 'About Property Hub Uganda',
    description: 'Property Hub Uganda connects property seekers with verified brokers across Uganda.',
    body: 'Property Hub Uganda is a marketplace connecting property seekers with verified brokers across Uganda. Our mission is to make renting, buying, and finding land in Uganda transparent, direct, and scam-free.',
  },
  contact: {
    title: 'Contact Property Hub Uganda',
    description: 'Get in touch with the Property Hub team.',
    body: 'Email: hello@propertyhub.dpdns.org\nWhatsApp: available on request\nOffice: Mulago, Kampala, Uganda',
  },
  privacy: {
    title: 'Privacy Policy | Property Hub Uganda',
    description: 'How Property Hub Uganda handles your data.',
    body: 'We collect only the information required to operate the platform: account details for brokers, contact details for leads, and anonymous usage analytics. We do not sell personal data. You may request deletion of your account at any time.',
  },
  terms: {
    title: 'Terms of Service | Property Hub Uganda',
    description: 'Terms and conditions for using Property Hub Uganda.',
    body: 'By using Property Hub Uganda you agree to provide accurate information, not to post fake listings, and to treat other users with respect. Brokers are responsible for the accuracy of their listings. Property Hub acts as a marketplace and is not party to any transaction between brokers and property seekers.',
  },
};

export default function StaticInfoPage({ page }: { page: PageKey }) {
  const data = content[page];
  return (
    <>
      <SEO title={data.title} description={data.description} />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-4">{data.title}</h1>
        <div className="text-slate-600 whitespace-pre-line leading-relaxed">
          {data.body}
        </div>
      </div>
    </>
  );
}
