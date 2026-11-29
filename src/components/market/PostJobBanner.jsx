import { ClipboardList } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import Cover from '@/components/luxe/Cover.jsx'
import { Eyebrow } from '@/components/luxe/Hero.jsx'
import { media } from '@/media.js'

export default function PostJobBanner({ onPost }) {
  const copy = useCopy()
  return (
    <section className="lx-scroll grid overflow-hidden rounded-[22px] border bg-card shadow-card md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <div className="grid content-center gap-4 p-7 sm:p-10">
        <Eyebrow>{copy('Prefer they come to you?', 'چاہتے ہیں وہ خود رابطہ کریں؟')}</Eyebrow>
        <h2 className="font-display text-[28px] leading-tight font-bold tracking-tight text-balance">
          {copy('Post your job and let professionals reach out.', 'اپنا کام پوسٹ کریں، ماہرین خود رابطہ کریں گے۔')}
        </h2>
        <p className="max-w-[52ch] text-sm text-muted-foreground">
          {copy(
            'Describe the work once. Verified professionals in your area see it and message you in chat. Your phone number stays private.',
            'کام ایک بار بیان کریں۔ آپ کے علاقے کے تصدیق شدہ ماہرین اسے دیکھ کر چیٹ میں پیغام بھیجیں گے۔ آپ کا نمبر نجی رہتا ہے۔'
          )}
        </p>
        <div>
          <Button size="lg" className="lx-sheen" onClick={onPost}>
            <ClipboardList aria-hidden="true" />
            {copy('Post a job', 'کام پوسٹ کریں')}
          </Button>
        </div>
      </div>
      <Cover src={media.postJob} icon="tool" className="min-h-56" />
    </section>
  )
}
