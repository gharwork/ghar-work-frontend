import { useState } from 'react'
import { ArrowRight, Award, BriefcaseBusiness } from 'lucide-react'
import { useRemote, ErrorNotice } from '@/ApiUi.jsx'
import { isMissingRoute, listCategories, request } from '@/api.js'
import { listDirectoryCategories } from '@/marketApi.js'
import { useCopy } from '@/Ui.jsx'
import Pagination from '@/components/admin/shared/Pagination.jsx'
import { SectionHeading } from '@/components/luxe/Hero.jsx'
import { Avatar } from '@/components/luxe/Person.jsx'
import { money } from '@/JobsUi.jsx'
import CategoryCard from './CategoryCard.jsx'

export default function HomeDirectory({ signedIn, worker = false, onNavigate }) {
  const copy = useCopy()
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('')
  const feed = useRemote(async signal => {
    try {
      return await request('/directory/home/?page_size=5&page=' + page + '&category=' + category, { auth: signedIn, signal })
    } catch (error) {
      if (!isMissingRoute(error)) throw error
      const categories = await listDirectoryCategories(signal).catch(error => {
        if (!isMissingRoute(error)) throw error
        return listCategories(signal)
      })
      return { catalogueOnly: true, categories }
    }
  }, [page, category, signedIn])
  const [previous, setPrevious] = useState(null)
  // Keep navigation and the category strip mounted while paging through jobs.
  if (feed.data && previous !== feed.data) setPrevious(feed.data)
  const result = feed.data || previous
  const categories = result?.categories || []
  const recommended = result?.best_workers || []
  const select = id => { setCategory(String(id)); setPage(1) }
  return <div className="gw-home-sections">
    <section id="services" tabIndex={-1} className="gw-home-section">
      <SectionHeading title={copy('Services', 'سروسز')} />
      <ErrorNotice error={feed.error} onRetry={feed.retry} />
      {!result && feed.loading && <p role="status">{copy('Loading services…', 'سروسز لوڈ ہو رہی ہیں…')}</p>}
      {result && !categories.length && <p>{copy('Services will appear here as they are added.', 'نئی سروسز یہاں دکھائی دیں گی۔')}</p>}
      <div className="fx-service-grid" role="group" aria-label={copy('Service categories', 'سروس کی اقسام')}>
        {categories.map((item, index) => <CategoryCard key={item.id} category={item} index={index}
          onOpen={() => worker && !result.catalogueOnly ? select(item.id) : onNavigate('browse/' + item.id)} />)}
      </div>
    </section>
    {result && !result.catalogueOnly && <><section className="gw-home-section" aria-busy={feed.loading}>
      <SectionHeading title={copy('Open jobs', 'دستیاب کام')}>
        <select className="gw-home-filter" aria-label={copy('Filter home jobs', 'کام کی قسم منتخب کریں')} value={category} onChange={event => select(event.target.value)}>
          <option value="">{copy('All categories', 'تمام سروسز')}</option>
          {categories.map(item => <option key={item.id} value={item.id}>{item.service_name}</option>)}
        </select>
      </SectionHeading>
      {result && !result.data.length && <p className="gw-api-muted">{copy('No open jobs here yet.', 'ابھی یہاں کوئی کام دستیاب نہیں۔')}</p>}
      <ul className="gw-home-job-list">{(result?.data || []).map(job => <li key={job.id}>
        <BriefcaseBusiness size={19} aria-hidden="true" /><div><strong>{job.title}</strong><small>{job.category}</small></div>
        <b>{job.budget == null ? copy('Open budget', 'بجٹ طے ہونا ہے') : money(job.budget)}</b>
        {job.can_open && <button className="gw-icon-button" aria-label={copy('Open job', 'کام دیکھیں') + ' ' + job.title} onClick={() => onNavigate('jobs/' + job.id)}><ArrowRight size={17} /></button>}
      </li>)}</ul>
      {result?.pagination?.total_pages > 1 && <Pagination page={page} pagination={result.pagination} onPage={setPage} />}
    </section>
    <section className="gw-home-section">
      <SectionHeading title={copy('Best Workers', 'بہترین ورکرز')} />
      {recommended.length ? <div className="gw-best-workers">{recommended.map(person => {
        const name = [person.first_name, person.last_name].filter(Boolean).join(' ')
        return <button className="gw-best-person lx-rise" key={person.id} onClick={() => onNavigate('worker/' + person.id)}>
          <Avatar name={name} /><span><strong>{name}</strong><small>{person.city}</small></span><Award className="gw-award" size={20} aria-label={copy('Best Worker award', 'بہترین ورکر کا اعزاز')} />
        </button>
      })}</div> : result && <p className="gw-api-muted">{copy('Workers selected by the GharWork team will appear here.', 'گھر ورک کی ٹیم کے منتخب ورکرز یہاں دکھائی دیں گے۔')}</p>}
    </section></>}
  </div>
}
