import type { Metadata } from 'next';
import SafeEmailLink from '@/components/SafeEmailLink';

export const metadata: Metadata = {
  title: 'Privacy Policy | All USA Lottery',
  description: 'Read the Privacy Policy for AllUSALottery.com covering cookies, analytics, AdSense advertising, and visitor privacy rights.',
  alternates: { canonical: 'https://allusalottery.com/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="mb-16">
        <h1 className="text-4xl font-black text-[#0f172a] tracking-tight mb-4">Privacy Policy</h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Effective Date: March 19, 2024</p>
      </div>

      <div className="prose prose-slate max-w-none space-y-10 text-slate-600">
        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">1. Introduction</h2>
          <p>
            Welcome to **AllUSALottery.com**. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">2. Data We Collect</h2>
          <p>
            We do not require user accounts or registration to view lottery results. However, we may collect technical data such as your IP address, browser type, and usage patterns through cookies and similar technologies to improve our service performance.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">3. How We Use Your Data</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>To provide and maintain our Service.</li>
            <li>To monitor the usage of our Service to ensure reliability.</li>
            <li>To detect, prevent and address technical issues.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">4. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, you can contact us at:{' '}
            <SafeEmailLink user="mahmahesh1980" domain="gmail.com" className="font-bold text-[#0f172a] hover:underline" />
          </p>
        </section>
      </div>
    </div>
  );
}
