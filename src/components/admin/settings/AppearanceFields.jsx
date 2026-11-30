import { useState } from 'react'
import { useRemote } from '@/ApiUi.jsx'
import { listCategories } from '@/api.js'
import { useCopy } from '@/Ui.jsx'
import { headingFonts, bodyFonts, cardShadows } from '@/appearance.js'
import { navItems } from '@/components/layout/navigation.js'
import { media } from '@/media.js'

export default function AppearanceFields({ value, onChange, busy }) {
  const copy = useCopy()
  const catalog = useRemote(listCategories)
  const [selected, setSelected] = useState('')
  const category = selected || catalog.data?.[0]?.service_key
  const change = (key, next) => onChange({ ...value, [key]: next })
  const field = 'grid gap-2 text-sm'
  const control = 'min-h-11 w-full rounded-md border bg-background px-3 text-foreground'
  return <fieldset disabled={busy} className="grid min-w-0 gap-4">
    <legend className="mb-3 font-semibold">{copy('Typography and images', 'فونٹ اور تصاویر')}</legend>
    <div className="grid gap-4 sm:grid-cols-2">
      {[
        ['heading_font', copy('Heading style', 'عنوان کا فونٹ'), headingFonts],
        ['body_font', copy('Body text', 'متن کا فونٹ'), bodyFonts],
        ['shadow', copy('Card shadows', 'کارڈ کے سائے'), cardShadows],
      ].map(([key, title, choices]) => <label key={key} className={field}>{title}
        <select className={control} value={value[key] || Object.keys(choices)[0]} onChange={e => change(key, e.target.value)}>
          {Object.keys(choices).map(name => <option key={name} value={name}>{name === 'arena' ? 'Arena · Barlow Condensed' : name[0].toUpperCase() + name.slice(1)}</option>)}
        </select></label>)}
    </div>
    <div className="overflow-hidden rounded-lg border bg-background" style={{ boxShadow: cardShadows[value.shadow || 'soft'] }}>
      <img className="h-24 w-full object-cover" alt="" referrerPolicy="no-referrer" src={value.home_image || media.customerHero} />
      <div className="grid gap-1 p-4">
        <strong className="text-2xl" style={{ fontFamily: headingFonts[value.heading_font || 'brand'] }}>GharWork</strong>
        <span style={{ fontFamily: bodyFonts[value.body_font || 'brand'] }}>{copy(value.home_intro || 'Choose a service and find a professional near you.', value.home_intro_ur || 'سروس منتخب کریں اور اپنے قریب ماہر تلاش کریں۔')}</span>
      </div>
    </div>
    {[['home_intro', 'Home introduction (English)'], ['home_intro_ur', 'Home introduction (اردو)']].map(([key, label]) =>
      <label className={field} key={key}>{label}<input className={control} maxLength={180} value={value[key] || ''} onChange={e => change(key, e.target.value)} /></label>)}
    {[
      ['home_image', copy('Customer home image', 'کسٹمر ہوم کی تصویر')],
      ['worker_image', copy('Worker home image', 'ورکر ہوم کی تصویر')],
      ['jobs_image', copy('Jobs page image', 'کاموں کی تصویر')],
    ].map(([key, title]) => <label className={field} key={key}>{title}
      <input className={control} maxLength={1200} value={value[key] || ''} placeholder="https://…" onChange={e => change(key, e.target.value)} /></label>)}
    {category && <div className="grid gap-3 sm:grid-cols-2">
      <label className={field}>{copy('Category', 'سروس')}<select className={control} value={category} onChange={e => setSelected(e.target.value)}>
        {(catalog.data || []).map(item => <option value={item.service_key} key={item.id}>{item.service_name}</option>)}
      </select></label>
      <label className={field}>{copy('Category image', 'سروس کی تصویر')}<input className={control} maxLength={1200}
        value={value.category_images?.[category] || ''} placeholder="https://…" onChange={e => {
          const images = { ...value.category_images }
          if (e.target.value) images[category] = e.target.value
          else delete images[category]
          change('category_images', images)
        }} /></label>
    </div>}
    {['CUSTOMER', 'WORKER'].map(role => {
      const key = role.toLowerCase() + '_hidden'
      const hidden = value[key] || []
      return <fieldset key={role} className="rounded-lg border p-3">
        <legend>{role === 'CUSTOMER' ? copy('Customer menu', 'کسٹمر مینو') : copy('Worker menu', 'ورکر مینو')}</legend>
        <div className="flex flex-wrap gap-3">{navItems({ role_key: role }, copy).filter(item => item.key !== 'home').map(item =>
          <label className="flex items-center gap-2" key={item.key}>
            <input type="checkbox" checked={!hidden.includes(item.key)} onChange={e => change(key, e.target.checked
              ? hidden.filter(v => v !== item.key) : [...hidden, item.key])} />{item.label}</label>)}</div>
      </fieldset>
    })}
  </fieldset>
}
