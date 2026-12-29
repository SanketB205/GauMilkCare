import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Milk,
  HeartPulse,
  Bell,
  ChartNoAxesCombined,
  Settings,
  ChevronDown,
  PanelLeft,
  House,
  Ellipsis,
  UserRound,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'
import { Logo } from './Logo'
import { ThemeToggle } from '../common/ThemeToggle'
import { CowIcon, LanguageSelector, Modal } from '../common/UI'
import { useFarm } from '../../context/FarmContext'
import { useAuth } from '../../context/AuthContext'
import { useLocale } from '../../hooks/useLocale'
import { NotificationList } from '../notifications/NotificationItem'
import avatar from '../../assets/farmer.svg'
import './layout.css'

const nav = [
  ['dashboard', '/', LayoutDashboard],
  ['milk', '/milk', Milk],
  ['cows', '/cows', CowIcon],
  ['pregnancy', '/pregnancy', HeartPulse],
  ['notifications', '/notifications', Bell],
  ['reports', '/reports', ChartNoAxesCombined],
  ['settings', '/settings', Settings],
]
const profileLink = ['profile', '/profile', UserRound]

export default function Shell() {
  const { pathname } = useLocation(),
    navigate = useNavigate()
  const { profile, unread } = useFarm(),
    { logout, id } = useAuth(),
    { t, lang } = useLocale()
  const [compact, setCompact] = useState(localStorage.getItem('gau.compact') === 'true')
  const [menu, setMenu] = useState('')
  const header = useRef()
  const title = t(pathname.split('/')[1] || 'dashboard')
  useEffect(() => {
    document.title = title + ' · GauMilkCare'
  }, [title])
  useEffect(() => {
    setMenu('')
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    const dismiss = (e) => {
      if (
        e.key === 'Escape' ||
        (e.type === 'pointerdown' &&
          !header.current?.contains(e.target) &&
          !e.target.closest('dialog'))
      )
        setMenu('')
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', dismiss)
    }
  }, [])
  const toggle = () => {
    localStorage.setItem('gau.compact', String(!compact))
    setCompact(!compact)
  }
  const show = (key) => setMenu(menu === key ? '' : key)
  const badge = unread > 0 && <span className="count">{unread}</span>
  const menuLink = ([key, url, Icon]) => (
    <NavLink key={key} to={url} title={t(key)} aria-label={t(key)} onClick={() => setMenu('')}>
      <Icon size={21} />
      <span>{t(key)}</span>
      {key === 'notifications' && badge}
    </NavLink>
  )
  const account = (
    <>
      {menuLink(profileLink)}
      {menuLink(nav[6])}
      <button type="button" onClick={logout}>
        <LogOut size={20} />
        {t('logout')}
      </button>
    </>
  )
  return (
    <div className={'app ' + (compact ? 'collapsed' : '') + ' ' + lang}>
      <aside>
        <div className="brand-row">
          <Logo compact={compact} />
        </div>
        <nav className="nav-links">{nav.map(menuLink)}</nav>
        <div className="aside-bottom">
          <button type="button" onClick={toggle} aria-label={t(compact ? 'expand' : 'collapse')}>
            {compact ? (
              <ChevronsRight size={20} />
            ) : (
              <>
                <ChevronsLeft size={20} />
                {t('collapse')}
              </>
            )}
          </button>
        </div>
      </aside>
      <header className="topbar" ref={header}>
        <div className="desktop-title">
          <button
            type="button"
            className="icon-button"
            onClick={toggle}
            aria-label={t(compact ? 'expand' : 'collapse')}
          >
            <PanelLeft size={21} />
          </button>
          <h1>{title}</h1>
        </div>
        <div className="mobile-brand">
          <Logo />
        </div>
        <div className="toolbar">
          <LanguageSelector />
          <ThemeToggle />
          <div className="relative">
            <button
              className="icon-button relative"
              aria-label={t('notifications') + ' ' + unread}
              aria-expanded={menu === 'alerts'}
              onClick={() =>
                window.matchMedia('(max-width: 899px)').matches
                  ? navigate('/notifications')
                  : show('alerts')
              }
            >
              <Bell size={22} />
              {badge}
            </button>
            {menu === 'alerts' && (
              <div className="dropdown alert-pop">
                <div className="flex items-center justify-between">
                  <h2>{t('notifications')}</h2>
                  <Link className="text-link" to="/notifications" onClick={() => setMenu('')}>
                    {t('viewAll')}
                  </Link>
                </div>
                <NotificationList limit={4} close={() => setMenu('')} />
              </div>
            )}
          </div>
          <div className="relative">
            <button
              className="profile"
              aria-label={t('profile')}
              aria-expanded={menu === 'user'}
              onClick={() => show('user')}
            >
              {id === 'sample' ? (
                <img src={avatar} alt="" />
              ) : (
                <b>{profile.name.slice(0, 1).toUpperCase()}</b>
              )}
              <span>
                {profile.name}
                <small>{t('farmer')}</small>
              </span>
              <ChevronDown size={16} />
            </button>
            {menu === 'user' && (
              <div className="dropdown menu-list">
                <strong>{profile.name}</strong>
                {account}
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="main">
        <div className="inner">
          <Outlet />
        </div>
      </main>
      <nav className="bottom-nav">
        {[
          [0, 'home', House],
          [1, 'milkShort', Milk],
          [2, 'cowsShort', CowIcon],
          [4, 'alerts', Bell],
        ].map(([n, key, Icon]) => (
          <NavLink key={key} to={nav[n][1]}>
            <Icon size={21} />
            {t(key)}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => show('more')}
          className={
            ['pregnancy', 'reports', 'settings', 'profile'].includes(pathname.split('/')[1])
              ? 'active'
              : ''
          }
        >
          <Ellipsis />
          {t('more')}
        </button>
      </nav>
      {menu === 'more' && (
        <Modal title={t('more')} close={() => setMenu('')}>
          <div className="menu-list">
            {menuLink(nav[3])}
            {menuLink(nav[5])}
            {account}
            <LanguageSelector />
          </div>
        </Modal>
      )}
    </div>
  )
}
