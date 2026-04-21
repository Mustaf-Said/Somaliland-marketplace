import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-gray-500">
      <header className="mb-8 border-b border-gray-700 pb-6">
        {/* <p className="text-sm uppercase tracking-wider text-amber-400 mb-2">Legal</p> */}
        <h1 className="text-3xl font-bold text-white mb-3">Privacy Policy</h1>
        <p className="text-sm text-gray-400 max-w-2xl">
          We explain what data we collect, how we use it, and how we protect your information when you use Sahal.
        </p>
        {/*  <Link href="/" className="inline-block mt-4 text-sm text-amber-400 hover:text-amber-300 transition-colors">
          Back to Home
        </Link> */}
      </header>

      <div className="space-y-6 leading-relaxed">
        <p>
          We value your privacy and are committed to protecting your personal information.
        </p>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Name, email, and contact details</li>
            <li>Account and listing information</li>
            <li>Usage data to improve our services</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>To provide and improve our platform</li>
            <li>To communicate with you</li>
            <li>To ensure safety and prevent fraud</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Data Sharing</h2>
          <p>
            We do not sell your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Security</h2>
          <p>
            We use industry-standard measures to protect your data.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Contact</h2>
          <p>
            If you have questions about this policy, contact us through the support channels on the site.
          </p>
        </section>

        <div className="mt-10 p-4 border border-gray-700 rounded-xl bg-gray-900/40 text-sm">
          <p>
            By using Sahal, you agree to this Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
