import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Raadi Shaqaale",
  description:
    "Hel shaqaalaha xirfadlayaasha ah ee Somaliland iyo Soomaaliya. Raadi musharaxiinta kuu haboon shirkaddaada. Recruitment iyo hiring ee ugu fudud.",
  keywords: [
    "raadi shaqaale",
    "shaqaale xirfad leh",
    "shaqaale Somaliland",
    "recruitment Somaliland",
    "hiring Hargeysa",
    "musharax shaqo",
    "find employee Somalia",
    "shaqaale cusub",
    "shaqaale la doondoonayo",
    "HR Somaliland",
  ],
  openGraph: {
    title: "Raadi Shaqaale | Sahal Jobs",
    description:
      "Hel shaqaalaha xirfadlayaasha ah ee Somaliland iyo Soomaaliya. Raadi musharaxiinta kuu haboon shirkaddaada.",
    url: "https://www.sahal.one/jobs/find-employee",
    siteName: "Sahal",
    images: [{ url: "/sahal.png", width: 1200, height: 630 }],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raadi Shaqaale | Sahal Jobs",
    description:
      "Hel shaqaalaha xirfadlayaasha ah ee Somaliland iyo Soomaaliya.",
    images: ["/sahal.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://www.sahal.one/jobs/find-employee",
  },
};

export default function FindEmployeeLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Raadi Shaqaale - Sahal Jobs",
            description:
              "Liiska musharaxiinta shaqada ee Somaliland iyo Soomaaliya",
            url: "https://www.sahal.one/jobs/find-employee",
          }),
        }}
      />
    </>
  );
}
