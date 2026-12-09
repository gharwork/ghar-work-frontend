import { useState } from 'react'
import { Plus } from 'lucide-react'
import { listCategories, updateCategory } from '@/adminApi.js'
import { useCopy } from '@/Ui.jsx'
import { useTheme } from '@/theme.jsx'
import { Button } from '@/components/ui/button'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SearchFilter, SelectFilter } from '../shared/Filters.jsx'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import StatusBadge from '../shared/StatusBadge.jsx'
import { useAdminAction } from '../shared/useAdminAction.js'
import { useAdminList } from '../shared/useAdminList.js'
import CategoryFormDialog from './CategoryFormDialog.jsx'

const DEFAULTS = { search: '', is_active: '' }

export default function CategoriesSection({ onChanged }) {
  const copy = useCopy()
  const { refreshColors } = useTheme()
  const list = useAdminList(listCategories, DEFAULTS)
  const action = useAdminAction()
  const [form, setForm] = useState(null)
  const [toggling, setToggling] = useState(null)
  const refresh = () => {
    list.retry()
    onChanged()
  }
  const closeToggle = () => {
    action.clearError()
    setToggling(null)
  }
  const toggle = async () => {
    const activating = !toggling.is_active
    const done = await action.run(
      () => updateCategory(toggling.id, { is_active: activating }),
      activating ? copy('Category activated.', 'زمرہ فعال ہو گیا۔') : copy('Category hidden.', 'زمرہ چھپا دیا گیا۔')
    )
    if (!done) return
    setToggling(null)
    refresh()
  }
  const columns = [
    {
      key: 'name',
      header: copy('Category', 'زمرہ'),
      cell: (item) => (
        <div className="flex items-center gap-3">
          {item.image_url && <img className="size-10 rounded-md object-cover" src={item.image_url} alt="" loading="lazy" referrerPolicy="no-referrer" />}
          <PersonCell name={item.service_name} meta={item.service_key} />
        </div>
      ),
    },
    {
      key: 'workers',
      header: copy('Workers', 'ورکرز'),
      cell: (item) => <span className="tabular-nums">{item.worker_count}</span>,
    },
    {
      key: 'listings',
      header: copy('Job listings', 'کام'),
      cell: (item) => <span className="tabular-nums">{item.listing_count}</span>,
    },
    {
      key: 'status',
      header: copy('Status', 'حالت'),
      cell: (item) => <StatusBadge status={item.is_active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      header: copy('Actions', 'اقدامات'),
      className: 'text-end',
      cell: (item) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => setForm({ category: item })}>
            {copy('Edit', 'تبدیل کریں')}
          </Button>
          <Button
            size="sm"
            variant={item.is_active ? 'destructive-outline' : 'outline'}
            onClick={() => setToggling(item)}
          >
            {item.is_active ? copy('Hide', 'چھپائیں') : copy('Activate', 'فعال کریں')}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Service categories', 'سروس کے زمرے')}
        description={copy('The services customers can request and workers can offer.', 'وہ سروسز جو کسٹمرز مانگ سکتے اور ورکرز دے سکتے ہیں۔')}
      >
        <Button onClick={() => setForm({ category: null })}>
          <Plus aria-hidden="true" />
          {copy('Add category', 'زمرہ شامل کریں')}
        </Button>
      </PageHeader>
      <FilterBar list={list}>
        <SearchFilter
          list={list}
          label={copy('Search categories', 'زمرہ تلاش کریں')}
          placeholder={copy('Name or key', 'نام یا کی')}
        />
        <SelectFilter
          list={list}
          name="is_active"
          label={copy('Status', 'حالت')}
          options={[
            ['true', copy('Active', 'فعال')],
            ['false', copy('Inactive', 'غیر فعال')],
          ]}
        />
      </FilterBar>
      <DataTable label={copy('Service categories', 'سروس کے زمرے')} columns={columns} list={list} />
      {form && (
        <CategoryFormDialog
          category={form.category}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            refresh()
            refreshColors()
          }}
        />
      )}
      {toggling && (
        <ConfirmDialog
          destructive={toggling.is_active}
          title={toggling.is_active ? copy('Hide this category?', 'یہ زمرہ چھپائیں؟') : copy('Activate this category?', 'یہ زمرہ فعال کریں؟')}
          description={
            toggling.is_active
              ? copy('It disappears from new job posts and worker sign-up. Existing jobs and workers keep it.', 'یہ نئے کام اور ورکر سائن اپ سے ہٹ جائے گا۔ موجودہ کام اور ورکرز برقرار رہیں گے۔')
              : copy('It becomes available for new job posts and worker profiles.', 'یہ نئے کام اور ورکر پروفائل کے لیے دستیاب ہو جائے گا۔')
          }
          subject={`${toggling.service_name} · ${toggling.service_key}`}
          confirmLabel={toggling.is_active ? copy('Hide category', 'زمرہ چھپائیں') : copy('Activate category', 'زمرہ فعال کریں')}
          action={action}
          onConfirm={toggle}
          onClose={closeToggle}
        />
      )}
    </>
  )
}
