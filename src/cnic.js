const GROUPS = [5, 7, 1]
export const CNIC_LENGTH = 13
export const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/

export const cnicDigits = (value = '') =>
  String(value).replace(/\D/g, '').slice(0, CNIC_LENGTH)

export function formatCnic(value = '') {
  const digits = cnicDigits(value)
  if (!digits) return ''
  const parts = []
  let offset = 0
  for (const size of GROUPS) {
    if (offset >= digits.length) break
    parts.push(digits.slice(offset, offset + size))
    offset += size
  }
  return parts.join('-')
}

export function nextCnicInput(previous = '', next = '') {
  const before = cnicDigits(previous)
  let digits = cnicDigits(next)
  const deletedOnlyDash =
    next.length < String(previous).length && digits === before && before
  if (deletedOnlyDash) digits = digits.slice(0, -1)
  return formatCnic(digits)
}

const allSame = (digits) => /^(\d)\1+$/.test(digits)

function sequential(digits) {
  const steps = new Set()
  for (let index = 1; index < digits.length; index += 1) {
    const step = (Number(digits[index]) - Number(digits[index - 1]) + 10) % 10
    steps.add(step)
    if (steps.size > 1) return false
  }
  return steps.has(1) || steps.has(9)
}

export function cnicIssue(value = '') {
  const digits = cnicDigits(value)
  if (digits.length !== CNIC_LENGTH) return 'incomplete'
  if (allSame(digits)) return 'repeated'
  if (sequential(digits)) return 'sequential'
  if (digits[0] === '0' || digits[0] === '9') return 'region'
  if (/^0+$/.test(digits.slice(5, 12))) return 'invalid'
  return null
}

export const isValidCnic = (value) => cnicIssue(value) === null

export function cnicError(value, copy = (english) => english) {
  const messages = {
    incomplete: copy(
      'Enter all 13 digits of your CNIC, like 35202-1234567-2.',
      'شناختی کارڈ کے تمام 13 ہندسے درج کریں، مثلاً 35202-1234567-2۔'
    ),
    repeated: copy(
      'This does not look like a real CNIC. Repeated digits are not accepted.',
      'یہ درست شناختی کارڈ نمبر نہیں لگتا۔ ایک جیسے ہندسے قبول نہیں۔'
    ),
    sequential: copy(
      'This does not look like a real CNIC. Sequential digits are not accepted.',
      'یہ درست شناختی کارڈ نمبر نہیں لگتا۔ ترتیب وار ہندسے قبول نہیں۔'
    ),
    region: copy(
      'A CNIC starts with a region code from 1 to 8.',
      'شناختی کارڈ نمبر 1 سے 8 تک کے علاقائی کوڈ سے شروع ہوتا ہے۔'
    ),
    invalid: copy(
      'Enter a valid CNIC number.',
      'درست شناختی کارڈ نمبر درج کریں۔'
    ),
  }
  const issue = cnicIssue(value)
  return issue ? messages[issue] : null
}
