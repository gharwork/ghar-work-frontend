import { useId } from 'react'

export default function CodeBoxes({ label, value, length = 6, error, invalid, ...props }) {
  const id = useId()
  const text = Array.isArray(error) ? error.join(' ') : error
  return (
    <div className="gw-field fx-code" data-error={text || invalid ? '' : undefined}>
      <label htmlFor={id}>
        {label}
        {props.required ? ' *' : ''}
      </label>
      <div className="fx-code-row" dir="ltr">
        <input
          {...props}
          id={id}
          value={value}
          maxLength={length}
          aria-invalid={!!text}
          aria-describedby={text ? `${id}-error` : undefined}
        />
        {Array.from({ length }, (_, position) => (
          <span
            key={position}
            aria-hidden="true"
            className={value[position] ? 'filled' : position === value.length ? 'next' : ''}
          >
            {value[position] || ''}
          </span>
        ))}
      </div>
      {text && (
        <small id={`${id}-error`} className="gw-input-error">
          {text}
        </small>
      )}
    </div>
  )
}
