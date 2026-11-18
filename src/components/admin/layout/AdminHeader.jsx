import { LogOut, Menu, Moon, Sun } from 'lucide-react'
import { useLang } from '@/i18n.jsx'
import { useTheme } from '@/theme.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'

export default function AdminHeader({ title, onMenu, onLogout, signingOut }) {
  const copy = useCopy()
  const { lang, toggle: toggleLanguage } = useLang()
  const { isDark, toggle: toggleTheme } = useTheme()
  const ThemeIcon = isDark ? Sun : Moon

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label={copy('Open admin menu', 'ایڈمن مینو کھولیں')}
        onClick={onMenu}
      >
        <Menu aria-hidden="true" />
      </Button>
      <strong className="flex-1 truncate text-sm font-bold">{title}</strong>
      <Button
        variant="ghost"
        size="icon"
        aria-label={copy('Change theme', 'تھیم تبدیل کریں')}
        onClick={toggleTheme}
      >
        <ThemeIcon aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="sm" onClick={toggleLanguage}>
        {lang === 'en' ? 'اردو' : 'English'}
      </Button>
      <Button variant="outline" size="sm" busy={signingOut} onClick={onLogout}>
        {!signingOut && <LogOut aria-hidden="true" />}
        <span className="hidden sm:inline">{copy('Sign out', 'سائن آؤٹ')}</span>
        <span className="sr-only sm:hidden">{copy('Sign out', 'سائن آؤٹ')}</span>
      </Button>
    </header>
  )
}
