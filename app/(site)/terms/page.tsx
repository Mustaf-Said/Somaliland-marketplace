import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-gray-500">
      <header className="mb-8 border-b border-gray-700 pb-6">
        {/*  <p className="text-sm uppercase tracking-wider text-amber-400 mb-2">Legal</p> */}
        <h1 className="text-3xl font-bold text-white mb-3">Terms & Conditions</h1>
        <p className="text-sm text-gray-400 max-w-2xl">
          These terms explain how Sahal works, what you can expect from the platform, and the responsibilities of users.
        </p>
        {/*    <Link href="/" className="inline-block mt-4 text-sm text-amber-400 hover:text-amber-300 transition-colors">
          Back to Home
        </Link> */}
      </header>

      <div className="space-y-6 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Platform Use</h2>
          <p>
            Sahal provides a platform for users to publish, browse, and respond to listings and content. You are responsible for the information you submit.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">User Responsibility</h2>
          <p>
            You agree to use the platform lawfully, avoid fraudulent activity, and communicate respectfully with other users.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Listings and Transactions</h2>
          <p>
            Sahal is not a party to transactions between users. Always verify details carefully before making any agreement or payment.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Content Moderation</h2>
          <p>
            We may remove content that violates our rules, is misleading, or is otherwise harmful to the community.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-2">Changes to These Terms</h2>
          <p>
            We may update these terms from time to time. Continued use of the platform means you accept the updated terms.
          </p>
        </section>

        <div className="mt-10 p-4 border border-gray-700 rounded-xl bg-gray-900/40 text-sm">
          <p>
            By using Sahal, you agree to follow these Terms & Conditions.
          </p>
        </div>
      </div>
    </div>
  );
}
