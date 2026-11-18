import { useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export const SIGNUP_ROLES = ['CUSTOMER', 'WORKER']

export default function SignupRolePicker({ role = '', onRole, busy }) {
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
      'Already have an account? Skip this and sign in below.',
      'پہلے سے اکاؤنٹ ہے؟ یہ چھوڑ کر نیچے سائن ان کریں۔'
    ),
  }
  const pick = (key) => {
    if (busy || !onRole) return
    onRole(role === key ? '' : key)
  }
  return (
    <fieldset
      className="gw-roles"
      disabled={busy}
      aria-describedby="gw-roles-hint"
    >
      <legend>
        <span>{copy('New here?', 'نئے ہیں؟')}</span>
        {copy('Tell us what brings you in', 'بتائیں آپ کیا چاہتے ہیں')}
      </legend>
      <div className="gw-roles-list">
        {options.map((option) => (
          <label
            key={option.key}
            className={`gw-role${role === option.key ? ' selected' : ''}`}
          >
            <input
              type="radio"
              name="signup-role"
              value={option.key}
              checked={role === option.key}
              onChange={() => pick(option.key)}
              onClick={() => role === option.key && pick(option.key)}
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
