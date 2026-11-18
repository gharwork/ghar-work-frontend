import { useId, useState } from 'react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label, Textarea } from '@/components/ui/input'

const NOTE_MIN = 5
const NOTE_MAX = 500

export default function ConfirmDialog({
  title,
  description,
  subject,
  confirmLabel,
  destructive = false,
  note,
  action,
  onConfirm,
  onClose,
}) {
  const copy = useCopy()
  const noteId = useId()
  const [text, setText] = useState('')
  const trimmed = text.trim()
  const noteMissing = Boolean(note?.required) && trimmed.length < NOTE_MIN

  return (
    <Dialog open onOpenChange={(open) => !open && !action.busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!noteMissing) onConfirm(trimmed)
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            {subject && (
              <p className="rounded-md bg-secondary px-3 py-2 text-sm font-semibold">{subject}</p>
            )}
            {note && (
              <div className="grid gap-1.5">
                <Label htmlFor={noteId}>
                  {note.label}
                  {note.required ? ' *' : ''}
                </Label>
                <Textarea
                  id={noteId}
                  value={text}
                  maxLength={NOTE_MAX}
                  required={note.required}
                  placeholder={note.placeholder}
                  onChange={(event) => setText(event.target.value)}
                />
                {note.required && (
                  <p className="text-xs text-muted-foreground">
                    {copy(
                      `At least ${NOTE_MIN} characters. Saved to the audit log.`,
                      `کم از کم ${NOTE_MIN} حروف۔ آڈٹ لاگ میں محفوظ ہوگا۔`
                    )}
                  </p>
                )}
              </div>
            )}
            <ErrorNotice error={action.error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={action.busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            <Button
              type="submit"
              variant={destructive ? 'destructive' : 'default'}
              busy={action.busy}
              disabled={noteMissing}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
