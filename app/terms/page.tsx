import type { Metadata } from 'next';
import SafeEmailLink from '@/components/SafeEmailLink';

export const metadata: Metadata = {
  title: 'Terms & Conditions | All USA Lottery',
  description: 'Read the Terms and Conditions of using AllUSALottery.com lottery results, 2026 visual charts, and historical draw archives.',
  alternates: { canonical: 'https://allusalottery.com/terms' },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="mb-16">
        <h1 className="text-4xl font-black text-[#0f172a] tracking-tight mb-4">Terms and Conditions</h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Last Updated: March 19, 2024</p>
      </div>

      <div className="prose prose-slate max-w-none space-y-10 text-slate-600">
        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">1. Agreement to Terms</h2>
          <p>
            By accessing or using **AllUSALottery.com**, you agree to be bound by these Terms and Conditions. If you disagree with any part of the terms, then you may not access the service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">2. Accuracy of Information</h2>
          <p>
            While we strive to provide 100% accurate results, the lottery data provided on AllUSALottery.com is for informational purposes only. Official winning numbers can only be verified by the respective official state lottery commission in each region. We are not responsible for any financial loss or decisions made based on the information provided on this site.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">3. Intellectual Property</h2>
          <p>
            The service and its original content (excluding data sourced from external lottery commissions) are and will remain the exclusive property of AllUSALottery.com.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">4. Limitation of Liability</h2>
          <p>
            In no event shall AllUSALottery.com, nor its directors or employees, be liable for any indirect, consequential, special, incidental or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">5. Contact Information</h2>
          <p>
            For any clarifications regarding these terms, please reach out to{' '}
            <SafeEmailLink user="mahmahesh1980" domain="gmail.com" className="font-bold text-[#0f172a] hover:underline" />.
          </p>
        </section>
      </div>
    </div>
  );
}
