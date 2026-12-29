import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Inbox,
  X,
  AlertCircle,
  Globe,
  Eye,
  EyeOff,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useToastLayer } from '../../context/ToastLayer'
import { useLocale } from '../../hooks/useLocale'
import i18n, { languages } from '../../locales/i18n'
import { number } from '../../utils/dates'

export function CowIcon({ size = 22, ...props }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9 8Q5 6 7 2Q9 5 13 5M23 8Q27 6 25 2Q23 5 19 5M9 8Q5 6 1 9Q2 15 8 13M23 8Q27 6 31 9Q30 15 24 13M9 23C7 13 5 5 16 5C27 5 25 13 23 23" />
      <rect x="8.7" y="18" width="14.6" height="10.5" rx="5" />
      <path d="M12.5 12v.9m7-0.9v.9M13.5 23v.6m5-.6v.6" strokeWidth="2.7" />
    </svg>
  )
}
export function Button({ to, variant = 'primary', icon: Icon, children, className = '', ...rest }) {
  const Tag = to ? Link : 'button'
  return (
    <Tag
      {...(to ? { to } : { type: 'button' })}
      className={['btn', variant, className].join(' ')}
      {...rest}
    >
      {Icon && <Icon size={19} aria-hidden />}
      {children}
    </Tag>
  )
}
export function IconButton({ label, icon: Icon, ...rest }) {
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} {...rest}>
      <Icon size={19} />
    </button>
  )
}
export function Field({ label, error, children, required }) {
  const { t } = useLocale()
  return (
    <div className="field">
      <label>
        <span>
          {label}
          {required && <span className="text-red-600"> *</span>}
        </span>
        {children}
      </label>
      {error && <small role="alert">{t(error.message || error)}</small>}
    </div>
  )
}
export function Input({ label, error, required, type = 'text', ...props }) {
  const [visible, set] = useState(false)
  const { t } = useLocale()
  const Tag = type === 'textarea' ? 'textarea' : 'input'
  return (
    <Field {...{ label, error, required }}>
      <span className="relative block">
        <Tag
          type={visible ? 'text' : type}
          className={type === 'password' ? 'pr-12' : ''}
          aria-required={!!required}
          aria-invalid={!!error}
          {...props}
        />
        {type === 'password' && (
          <span className="absolute right-0 top-0">
            <IconButton
              icon={visible ? EyeOff : Eye}
              onClick={() => set(!visible)}
              label={t(visible ? 'hide' : 'show')}
            />
          </span>
        )}
      </span>
    </Field>
  )
}
export const DatePicker = (props) => <Input type="date" {...props} />
export function Select({ label, options, error, required, ...props }) {
  return (
    <Field {...{ label, error, required }}>
      <select aria-required={!!required} aria-invalid={!!error} {...props}>
        {options.map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </Field>
  )
}
export function LanguageSelector() {
  const { t, lang } = useLocale()
  return (
    <label className="language">
      <Globe size={18} />
      <span>{languages[lang]}</span>
      <ChevronDown size={15} />
      <select
        aria-label={t('language')}
        value={lang}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
      >
        {Object.entries(languages).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Modal({ title, close, children }) {
  const ref = useRef(null),
    id = useId(),
    setDialogs = useToastLayer()
  const latest = useRef(close)
  latest.current = close
  useEffect(() => {
    const dialog = ref.current,
      prev = document.activeElement
    toast.remove()
    dialog.showModal()
    setDialogs((list) => [...list, dialog])
    const onCancel = (e) => {
      e.preventDefault()
      latest.current()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      dialog.close()
      setDialogs((list) => list.filter((node) => node !== dialog))
      prev?.focus?.({ preventScroll: true })
    }
  }, [setDialogs])
  const { t } = useLocale()
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className="modal-heading">
          <h2 id={id}>{title}</h2>
          <IconButton label={t('close')} icon={X} onClick={close} />
        </div>
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </dialog>
  )
}
export function FormActions({ close, save = 'save', busy }) {
  const { t } = useLocale()
  return (
    <div className="form-actions">
      {close && (
        <Button variant="outline" onClick={close}>
          {t('cancel')}
        </Button>
      )}
      <Button disabled={busy} type="submit">
        {t(save)}
      </Button>
    </div>
  )
}
export function ConfirmDialog({ title, body, close, confirm, danger = false }) {
  const { t } = useLocale()
  return (
    <Modal title={title} close={close}>
      <p>{body}</p>
      <div className="form-actions mt-5">
        <Button variant="outline" onClick={close}>
          {t('cancel')}
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={confirm}>
          {t(danger ? 'delete' : 'confirm')}
        </Button>
      </div>
    </Modal>
  )
}
export function PageHeader({ title, children, back }) {
  const { t } = useLocale()
  return (
    <div className="page-heading">
      <h2>
        {back && (
          <Link className="icon-button" aria-label={t('back')} to={back}>
            <ChevronLeft />
          </Link>
        )}
        {title}
      </h2>
      {children}
    </div>
  )
}
export function StatCard({ icon: Icon, tone = 'green', label, value, unit, children, extra }) {
  return (
    <div className="card stat">
      <div className="flex items-center gap-3">
        <span className={'tile ' + tone}>
          <Icon size={24} />
        </span>
        <span className="label">{label}</span>
      </div>
      <div className="stat-value">
        <strong>
          {typeof value === 'number' ? number(value) : value}
          {unit && <span> {unit}</span>}
        </strong>
        {extra}
      </div>
      {children}
    </div>
  )
}
export function StatusBadge({ status }) {
  const { t } = useLocale()
  return (
    <span
      className={
        'badge ' +
        ({ pending: 'amber', pregnant: 'green', completed: 'blue', ended: 'rose' }[status] ||
          'gray')
      }
    >
      {t(status)}
    </span>
  )
}
export function ProgressBar({ percent }) {
  const { t } = useLocale()
  return (
    <div className="flex items-center gap-3 text-sm text-green-800">
      <progress value={percent} max={100} aria-label={t('progress')} className="grow" />
      {percent}%
    </div>
  )
}
export function SearchBar({ value, onChange }) {
  const { t } = useLocale()
  return (
    <label className="relative self-end">
      <Search size={19} className="absolute left-3 top-3.5 text-gray-500" />
      <input
        type="search"
        className="pl-10!"
        aria-label={t('search')}
        placeholder={t('search')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
export const FilterBar = ({ children }) => <div className="filters">{children}</div>
export function EmptyState({ message = 'empty', children }) {
  const { t } = useLocale()
  return (
    <div className="empty">
      <Inbox size={32} />
      <p>{t(message)}</p>
      {children}
    </div>
  )
}
export function LoadingSkeleton() {
  return <div aria-busy className="card h-64 animate-pulse" />
}
export function ErrorState({ reset }) {
  const { t } = useLocale()
  return (
    <div role="alert" className="empty">
      <AlertCircle />
      <p>{t('error')}</p>
      <Button onClick={reset || (() => location.reload())}>{t('retry')}</Button>
    </div>
  )
}
export function DataTable({ headers, rows, renderCard }) {
  if (!rows.length) return <EmptyState />
  return (
    <>
      <table className="records">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id}>
              {cells.map((cell, i) => (
                <td key={headers[i]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="record-list">
        {rows.map((row) => (
          <div key={row.id}>
            {renderCard ? (
              renderCard(row)
            ) : (
              <Details rows={headers.map((key, i) => [key, row.cells[i]])} />
            )}
          </div>
        ))}
      </div>
    </>
  )
}
export function Details({ rows }) {
  return (
    <dl className="details">
      {rows.map(
        ([key, v]) =>
          v != null &&
          v !== '' && (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{v}</dd>
            </div>
          ),
      )}
    </dl>
  )
}
export function Pagination({ items, size = 9, children, empty }) {
  const { t } = useLocale()
  const [page, set] = useState(1)
  const pages = Math.ceil(items.length / size),
    current = Math.min(page, pages)
  if (!items.length) return <EmptyState message={empty} />
  return (
    <>
      {children(items.slice((current - 1) * size, current * size))}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 py-2">
          <IconButton
            label={t('prev')}
            icon={ChevronLeft}
            disabled={current <= 1}
            onClick={() => set(current - 1)}
          />
          <span>
            {current} / {pages}
          </span>
          <IconButton
            label={t('next')}
            icon={ChevronRight}
            disabled={current === pages}
            onClick={() => set(current + 1)}
          />
        </div>
      )}
    </>
  )
}
