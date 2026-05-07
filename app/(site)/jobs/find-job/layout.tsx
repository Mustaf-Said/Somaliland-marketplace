import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Raadi Shaqo",
  description:
    "Hel shaqooyinka ugu fiican ee Somaliland iyo Soomaaliya. Raadi shaqo cusub, codso online, hel fursad shaqo wanaagsan oo ku haboon xirfaddaada.",
  keywords: [
    "raadi shaqo",
    "shaqo Somaliland",
    "shaqo Hargeysa",
    "shaqooyinka cusub",
    "jobs Somaliland",
    "shaqo online",
    "fursad shaqo",
    "employment Somaliland",
    "find job Somalia",
    "shaqo lacag badan",
  ],
  openGraph: {
    title: "Raadi Shaqo | Sahal Jobs",
    description:
      "Hel shaqooyinka ugu fiican ee Somaliland iyo Soomaaliya. Raadi shaqo cusub oo ku haboon xirfaddaada.",
    url: "https://www.sahal.one/jobs/find-job",
    siteName: "Sahal",
    images: [{ url: "/sahal.png", width: 1200, height: 630 }],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raadi Shaqo | Sahal Jobs",
    description:
      "Hel shaqooyinka ugu fiican ee Somaliland iyo Soomaaliya.",
    images: ["/sahal.png"],
  },
  alternates: {
    canonical: "https://www.sahal.one/jobs/find-job",
  },
};

export default function FindJobLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "JobPosting",
            name: "Raadi Shaqo - Sahal Jobs",
            description:
              "Hel shaqooyinka ugu fiican ee Somaliland iyo Soomaaliya",
            url: "https://www.sahal.one/jobs/find-job",
            hiringOrganization: {
              "@type": "Organization",
              name: "Sahal",
              sameAs: "https://www.sahal.one",
            },
            jobLocation: {
              "@type": "Place",
              address: {
                "@type": "PostalAddress",
                addressCountry: "SO",
                addressRegion: "Somaliland",
              },
            },
          }),
        }}
      />
    </>
  );
}
