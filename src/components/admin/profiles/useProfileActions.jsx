import { useState } from 'react'
import { deleteProfile } from '@/adminApi.js'
import { useCopy } from '@/Ui.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import { fullName } from '../shared/format.js'
import { useAdminAction } from '../shared/useAdminAction.js'
import ProfileEditModal from './ProfileEditModal.jsx'

export function useProfileActions(kind, list, onChanged) {
  const copy = useCopy()
  const action = useAdminAction()
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const role = kind === 'workers' ? 'WORKER' : 'CUSTOMER'
  const closeRemoval = () => {
    action.clearError()
    setRemoving(null)
  }
  const remove = async () => {
    const done = await action.run(
      () => deleteProfile(kind, removing.id),
      copy('Profile deleted.', 'پروفائل حذف ہو گیا۔')
    )
    if (!done) return
    setRemoving(null)
    list.refreshAfterRemoval()
    onChanged()
  }

  const dialogs = (
    <>
      {editing && (
        <ProfileEditModal
          profile={editing}
          role={role}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            list.retry()
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          destructive
          title={copy('Delete this profile?', 'یہ پروفائل حذف کریں؟')}
          description={copy(
            'Only the profile is deleted; the user account is kept. Profiles linked to jobs or bookings cannot be deleted.',
            'صرف پروفائل حذف ہوگا، اکاؤنٹ برقرار رہے گا۔ کام یا بکنگ سے منسلک پروفائل حذف نہیں ہو سکتے۔'
          )}
          subject={`${fullName(removing) || copy('Name not provided', 'نام درج نہیں')} · #${removing.id}`}
          confirmLabel={copy('Delete profile', 'پروفائل حذف کریں')}
          action={action}
          onConfirm={remove}
          onClose={closeRemoval}
        />
      )}
    </>
  )

  return { edit: setEditing, remove: setRemoving, dialogs }
}
