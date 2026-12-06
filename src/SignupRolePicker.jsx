import { useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'
import { spotlight } from './components/luxe/motion.jsx'

export const SIGNUP_ROLES = ['CUSTOMER', 'WORKER']

export default function SignupRolePicker({ role = '', onRole, busy, pickerRef }) {
  const copy = useCopy()
  const options = [
    {
      key: 'CUSTOMER',
      icon: 'home',
      title: copy('Hire help for my home', 'گھر کے لیے مدد چاہیے'),
      sub: copy(
        'Post a job and get matched with trusted workers',
        'کام پوسٹ کریں اور قابلِ اعتماد ورکر سے جڑیں'
      ),
    },
    {
      key: 'WORKER',
      icon: 'tool',
      title: copy('Offer my services', 'اپنی سروسز پیش کریں'),
      sub: copy(
        'Build a profile and get hired for your skills',
        'پروفائل بنائیں اور اپنی مہارت سے کام پائیں'
      ),
    },
  ]
  const hints = {
    WORKER: copy(
      'You will set up your worker profile after signing in. This choice is permanent.',
      'سائن ان کے بعد آپ ورکر پروفائل بنائیں گے۔ یہ انتخاب مستقل ہے۔'
    ),
    CUSTOMER: copy(
      'You will add your name and address after signing in. This choice is permanent.',
      'سائن ان کے بعد آپ نام اور پتہ درج کریں گے۔ یہ انتخاب مستقل ہے۔'
    ),
    '': copy(
      'Choose how you use GharWork to continue.',
      'آگے بڑھنے کے لیے اپنا کردار منتخب کریں۔'
    ),
  }
  const pick = (key) => {
    if (busy || !onRole) return
    onRole(key)
  }
  return (
    <fieldset
      ref={pickerRef}
      className="gw-roles"
      disabled={busy}
      aria-describedby="gw-roles-hint"
    >
      <legend>
        {copy('Choose your account type', 'اپنے اکاؤنٹ کی قسم منتخب کریں')}
      </legend>
      <div className="gw-roles-list">
        {options.map((option) => (
          <label
            key={option.key}
            onPointerMove={spotlight}
            className={`gw-role lx-spot${role === option.key ? ' selected' : ''}`}
          >
            <input
              type="radio"
              required
              name="signup-role"
              value={option.key}
              checked={role === option.key}
              onChange={() => pick(option.key)}
            />
            <span className="gw-role-icon" aria-hidden="true">
              <Icon name={option.icon} size={19} />
            </span>
            <span className="gw-role-text">
              <strong>{option.title}</strong>
              <small>{option.sub}</small>
            </span>
            <span className="gw-role-radio" aria-hidden="true">
              <Icon name="check" size={11} />
            </span>
          </label>
        ))}
      </div>
      <p id="gw-roles-hint" className="gw-roles-hint">
        <Icon name="info" size={12} />
        {hints[role] ?? hints['']}
      </p>
    </fieldset>
  )
}
