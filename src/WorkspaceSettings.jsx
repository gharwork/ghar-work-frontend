import { Check, Languages, LogOut, MapPin, Moon, Sun } from 'lucide-react'
import JobAlerts from './components/worker/JobAlerts.jsx'
import { PageHeading, useCopy } from './Ui.jsx'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'

export default function WorkspaceSettings({ user, profile, onNavigate, onSession, signingOut, embedded = false }) {
  const copy = useCopy()
  const { lang, setLang } = useLang()
  const { theme, setTheme } = useTheme()
  const themes = [
    ['light', copy('Light', 'روشن'), Sun],
    ['dark', copy('Dark', 'گہرا'), Moon],
  ]
  return <div className="gw-preferences">
    {embedded ? <h2>{copy('My preferences', 'میری ترجیحات')}</h2> : <PageHeading title={copy('Settings', 'ترتیبات')} description={copy('Your display preferences are saved on this device.', 'آپ کی ترجیحات اس ڈیوائس پر محفوظ ہوتی ہیں۔')} />}
    <fieldset className="gw-preference-group">
      <legend>{copy('Appearance', 'ظاہری انداز')}</legend>
      <div className="gw-theme-choices">
        {themes.map(([value, label, Glyph]) => <label key={value} className="gw-theme-choice">
          <input type="radio" name="appearance" checked={theme === value} onChange={() => setTheme(value)} />
          <span className={'gw-theme-sample sample-' + value} aria-hidden="true"><i /><span><b /><i /><i /></span></span>
          <span className="gw-choice-label"><Glyph size={17} aria-hidden="true" />{label}<span className="gw-choice-check">{theme === value && <Check size={13} />}</span></span>
        </label>)}
      </div>
    </fieldset>
    <div className="gw-language-choice">
      <Languages size={22} aria-hidden="true" />
      <label htmlFor="workspace-language">{copy('Language', 'زبان')}</label>
      <select id="workspace-language" value={lang} onChange={e => setLang(e.target.value)}>
        <option lang="en" value="en">English</option><option lang="ur" value="ur">اردو</option>
      </select>
    </div>
    {profile?.formatted_address && <div className="gw-language-choice"><MapPin size={20} /><div><strong>{copy('Saved address', 'محفوظ پتہ')}</strong><p>{profile.formatted_address}</p></div></div>}
    {['CUSTOMER', 'WORKER'].includes(user?.role_key) && <div className="gw-language-choice"><strong>{copy('Notifications', 'اطلاعات')}</strong><JobAlerts role={user.role_key} profile={profile} onNavigate={onNavigate} /></div>}
    <button className="gw-button gw-secondary gw-session-setting" onClick={onSession} disabled={signingOut}><LogOut size={17} />{user ? copy('Sign out', 'سائن آؤٹ') : copy('Sign in', 'سائن ان')}</button>
  </div>
}
