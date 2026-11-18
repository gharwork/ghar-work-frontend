import AdminShell from './components/admin/layout/AdminShell.jsx'
import { EmptyState, useCopy } from './Ui.jsx'

export default function AdminPage({ user, ...shell }) {
  const copy = useCopy()
  if (user?.role_key !== 'ADMIN')
    return (
      <EmptyState
        icon="lock"
        title={copy('Admin access only', 'صرف منتظم کے لیے')}
        description={copy(
          'Your account does not have access to administration.',
          'آپ کے اکاؤنٹ کو انتظامی رسائی حاصل نہیں۔'
        )}
      />
    )
  return <AdminShell user={user} {...shell} />
}
