import { useId, useState } from 'react'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'

export default function AdminLoginForm({ busy, error, notice, onSubmit }) {
  const copy = useCopy()
  const usernameId = useId()
  const passwordId = useId()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const incomplete = !username.trim() || !password
  const VisibilityIcon = visible ? EyeOff : Eye

  return (
    <main className="ui-scope grid min-h-dvh place-items-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-sm">
        <CardContent className="grid gap-6 p-7">
          <header className="grid justify-items-center gap-3 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <div className="grid gap-1">
              <h1 className="text-xl font-extrabold tracking-tight">
                {copy('GharWork admin', 'گھر ورک ایڈمن')}
              </h1>
              <p className="text-sm text-muted-foreground">
                {copy('Sign in with your administrator account.', 'اپنے ایڈمن اکاؤنٹ سے سائن ان کریں۔')}
              </p>
            </div>
          </header>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!incomplete) onSubmit(username.trim(), password)
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor={usernameId}>{copy('Username', 'یوزر نیم')}</Label>
              <Input
                id={usernameId}
                autoFocus
                required
                maxLength={150}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={passwordId}>{copy('Password', 'پاس ورڈ')}</Label>
              <div className="relative">
                <Input
                  id={passwordId}
                  required
                  className="pe-11"
                  maxLength={128}
                  type={visible ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  aria-pressed={visible}
                  aria-label={visible ? copy('Hide password', 'پاس ورڈ چھپائیں') : copy('Show password', 'پاس ورڈ دکھائیں')}
                  onClick={() => setVisible(!visible)}
                  className="absolute end-1 top-1/2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <VisibilityIcon className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            {notice && !error && (
              <p role="status" className="rounded-md bg-warning-soft px-3 py-2 text-sm font-semibold text-warning">
                {notice}
              </p>
            )}
            <ErrorNotice error={error} />
            <Button type="submit" size="lg" busy={busy} disabled={incomplete}>
              {copy('Sign in', 'سائن ان')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
