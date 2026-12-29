import { Link } from 'react-router-dom'
export function Logo({ compact }) {
  return (
    <Link to="/" aria-label="GauMilkCare" className="brand">
      <img src="/cow.svg" alt="" width="40" height="40" />
      {!compact && <span>GauMilkCare</span>}
    </Link>
  )
}
