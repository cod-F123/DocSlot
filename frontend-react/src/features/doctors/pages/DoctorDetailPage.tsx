import { Link } from 'react-router-dom'
import { PlaceholderPage } from '../../../components/ui/PlaceholderPage'
import { doctorsMessages } from '../doctorsMessages'
import { secondaryButtonClassName } from '../components/doctorStyles'

/**
 * Placeholder doctor profile route (`/doctors/:id`). A full profile and booking
 * flow are out of scope for the directory task.
 */
export function DoctorDetailPage() {
  return (
    <PlaceholderPage
      title={doctorsMessages.detail.title}
      description={doctorsMessages.detail.description}
    >
      <Link to="/doctors" className={`mt-6 ${secondaryButtonClassName}`}>
        {doctorsMessages.detail.back}
      </Link>
    </PlaceholderPage>
  )
}
