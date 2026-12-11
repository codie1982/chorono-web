import type { ReactNode } from 'react'
import './account.css'

export const metadata = { robots: { index: false, follow: false } }

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <main className="account-main">{children}</main>
}
