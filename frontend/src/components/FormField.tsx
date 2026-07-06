interface InputFieldProps {
  label: string
  value: string
  type?: string
  required?: boolean
  placeholder?: string
  onChange: (value: string) => void
}

interface SelectFieldProps {
  label: string
  value: string
  required?: boolean
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

// 表单输入项：统一必填标记和输入框样式。
export function InputField({ label, value, type = 'text', required, placeholder, onChange }: InputFieldProps) {
  return (
    <label className="form-field">
      <span>{label}{required ? <b>*</b> : null}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

export function SelectField({ label, value, required, options, onChange }: SelectFieldProps) {
  return (
    <label className="form-field">
      <span>{label}{required ? <b>*</b> : null}</span>
      <select value={value} required={required} onChange={(event) => onChange(event.target.value)}>
        {options.map((item) => (
          <option key={item.value} value={item.value}>{item.label}</option>
        ))}
      </select>
    </label>
  )
}
