import { useLayoutEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { IconButton } from './UI'

export function ThemeToggle() {
  const { t } = useLocale()
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = dark ? '#162320' : '#15803d'
  }, [dark])

  function toggle() {
    localStorage.setItem('gau.theme', dark ? 'light' : 'dark')
    setDark(!dark)
  }

  return (
    <IconButton
      icon={dark ? Sun : Moon}
      label={t(dark ? 'switchToLight' : 'switchToDark')}
      onClick={toggle}
    />
  )
}
