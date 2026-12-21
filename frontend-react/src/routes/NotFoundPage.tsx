import { Link } from 'react-router-dom'
import { PlaceholderPage } from '../components/ui/PlaceholderPage'
import { messages } from '../lib/messages'

export function NotFoundPage() {
  return (
    <PlaceholderPage
      title={messages.pages.notFound.title}
      description={messages.pages.notFound.description}
    >
      <Link
        to="/"
        className="mt-6 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        {messages.pages.notFound.action}
      </Link>
    </PlaceholderPage>
  )
}
