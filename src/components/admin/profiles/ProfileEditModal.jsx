import ProfileForm from '@/ProfileForm.jsx'
import { requestNavigation } from '@/navigation.js'
import { Modal, useCopy, useUi } from '@/Ui.jsx'

export default function ProfileEditModal({ profile, role, onClose, onSaved }) {
  const copy = useCopy()
  const { notify } = useUi()

  return (
    <Modal
      wide
      title={copy('Edit profile', 'پروفائل تبدیل کریں')}
      onClose={() => requestNavigation(onClose)}
    >
      <div className="gw-padded-panel">
        <ProfileForm
          user={{ ...profile, role_key: role }}
          profile={profile}
          onCancel={onClose}
          onSaved={() => {
            notify(copy('Profile updated.', 'پروفائل تبدیل ہو گیا۔'))
            onSaved()
          }}
        />
      </div>
    </Modal>
  )
}
