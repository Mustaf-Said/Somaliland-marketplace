"use client";

import Link from "next/link";

function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-gray-500">

      <header className="mb-8 border-b border-gray-700 pb-6">
        {/*   <p className="text-sm uppercase tracking-wider text-amber-400 mb-2">About</p> */}
        <h1 className="text-3xl font-bold text-white mb-3">About Sahal</h1>
        <p className="text-sm text-gray-400 max-w-2xl">
          Learn more about our platform, what we offer, and how we help people buy, sell, and rent with confidence.
        </p>
        {/* <Link href="/" className="inline-block mt-4 text-sm text-amber-400 hover:text-amber-300 transition-colors">
          Back to Home
        </Link> */}
      </header>

      {/* Intro */}
      <p className="mb-6 leading-relaxed">
        Sahal is a local marketplace built to make it easy for you to
        <span className="text-white font-medium"> buy, sell, and rent </span>
        both new and used items — from cars, homes, and land to everyday products.
      </p>

      {/* Section */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-white mb-2">
            What we offer
          </h2>
          <p className="leading-relaxed">
            Our platform connects people in a simple and trusted way.
            You can explore listings, post your own items, and find everything
            from small everyday needs to big investments like vehicles and property.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-2">
            Our goal
          </h2>
          <p className="leading-relaxed">
            We aim to simplify the marketplace experience and help users connect
            quickly and safely. Sahal is designed to be easy to use, reliable,
            and accessible for everyone.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-2">
            Support & Contact
          </h2>
          <p className="leading-relaxed">
            You can contact us anytime if you need help, have questions,
            or need support using the platform. We are here to assist you.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-2">
            Responsibility
          </h2>
          <p className="leading-relaxed">
            Sahal provides a platform for users to connect. We are not responsible
            for agreements, transactions, or outcomes between buyers and sellers.
            Always communicate clearly, follow the rules, and make safe decisions
            when buying, selling, or renting.
          </p>
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-10 p-4 border border-gray-700 rounded-xl bg-gray-900/40 text-sm">
        <p>
          By using Sahal, you agree to follow our platform guidelines and respect
          other users. We continuously work to keep the marketplace safe and useful for everyone.
        </p>
      </div>

    </div>
  );
}

export default AboutPage;