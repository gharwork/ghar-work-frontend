import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { DEFAULT_COLORS, readableAccent } from '@/siteTheme.js'
import { useTheme } from '@/theme.jsx'
import PageHeader from '../shared/PageHeader.jsx'
import AppearanceFields from './AppearanceFields.jsx'

function ColorField({ dark, label, value, onChange, disabled }) {
  const Icon = dark ? Moon : Sun
  const accent = readableAccent(value, dark)
  return (
    <label className="grid min-w-0 gap-5 rounded-lg border p-4" style={{
      background: dark ? '#201e24' : '#faf9fc', color: dark ? '#fff' : '#211e26',
    }}>
      <span className="flex items-center gap-2 font-semibold">
        <Icon aria-hidden="true" size={19} style={{ color: accent }} />{label}
      </span>
      <span className="flex items-center gap-3">
        <input type="color" value={value} disabled={disabled} aria-label={label}
          className="h-11 w-14 cursor-pointer rounded-md border p-1"
          onChange={event => onChange(event.target.value)} />
        <output className="font-mono text-sm" style={{ color: accent }}>{value.toUpperCase()}</output>
      </span>
    </label>
  )
}

export default function ThemeSettings() {
  const copy = useCopy()
  const { colors, colorsError, refreshColors, publishColors } = useTheme()
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)
  const values = { ...colors, ...draft }
  const dirty = colors && (Object.keys(DEFAULT_COLORS).some(key => values[key] !== colors[key])
    || JSON.stringify(values.appearance) !== JSON.stringify(colors.appearance))
  function edit(changes) {
    setDraft(previous => ({ ...previous, ...changes }))
    setSaved(false)
    setError(null)
  }
  async function submit(event) {
    event.preventDefault()
    if (busy || !dirty) return
    setBusy(true)
    setError(null)
    try {
      await publishColors(values)
      setDraft(null)
      setSaved(true)
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageHeader title={copy('Site appearance', 'ویب سائٹ کا انداز')}
        description={copy('Manage site colors, fonts, images and navigation.',
          'ہر موڈ کے لیے ایک رنگ چنیں۔ محفوظ کرنے پر سب کو نئے رنگ نظر آئیں گے۔')} />
      {colorsError && <ErrorNotice error={colorsError} onRetry={refreshColors} />}
      {!colors && !colorsError && <p role="status">{copy('Loading colors…', 'رنگ لوڈ ہو رہے ہیں…')}</p>}
      {colors && <form onSubmit={submit} className="grid w-full max-w-2xl gap-5 rounded-xl border bg-card p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {['light_accent', 'dark_accent'].map(key => <ColorField key={key} dark={key === 'dark_accent'}
            label={key === 'dark_accent' ? copy('Dark mode accent', 'ڈارک موڈ کا رنگ') : copy('Light mode accent', 'لائٹ موڈ کا رنگ')}
            value={values[key]} onChange={value => edit({ [key]: value })} disabled={busy} />)}
        </div>
        <p className="text-sm text-muted-foreground">{copy(
          'Text and buttons use a shade of each color that stays readable.',
          'تحریر اور بٹن کے لیے اسی رنگ کا واضح شیڈ استعمال ہوتا ہے۔')}</p>
        <AppearanceFields value={values.appearance || {}} onChange={appearance => edit({ appearance })} busy={busy} />
        <ErrorNotice error={error} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" busy={busy} disabled={!dirty}>{copy('Publish changes', 'تبدیلیاں شائع کریں')}</Button>
          <Button variant="outline" disabled={busy} onClick={() => edit(DEFAULT_COLORS)}>
            {copy('Restore logo colors', 'لوگو کے رنگ بحال کریں')}
          </Button>
        </div>
        {saved && <p role="status" className="text-sm">{copy('Site appearance saved.', 'ویب سائٹ کا انداز محفوظ ہو گیا۔')}</p>}
      </form>}
    </>
  )
}
