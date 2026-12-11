import '@/components/tutorial/tutorial.css'
import './journal.css'

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <div className="studio-page studio-journal">{children}</div>
}
