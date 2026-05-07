import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://www.sahal.one/listing-detail',
  },
}

export default function ListingDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
