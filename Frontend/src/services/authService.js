import { seedFarm } from '../mocks/seed'
import { store, newId } from './store'
const session = 'gau.session'
const list = () => JSON.parse(localStorage.getItem('gau.accounts') || '[]')
const save = (users) => localStorage.setItem('gau.accounts', JSON.stringify(users))
const start = (id, remember) => {
  localStorage.removeItem(session)
  sessionStorage.removeItem(session)
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(session, id)
  return id
}
const find = (identifier) =>
  list().find((u) => u.email === identifier.trim().toLowerCase() || u.phone === identifier.trim())
const validate = (id, profile) => {
  const email = profile.email.trim().toLowerCase(),
    phone = profile.phone
  if (list().some((u) => u.id !== id && (u.email === email || u.phone === phone)))
    throw Error('duplicateUser')
  return { id, email, phone }
}
// Only a simulated identity is stored. Passwords never leave the form.
export const authService = {
  current() {
    if (!localStorage.getItem('gau.accounts')) {
      const farm = seedFarm()
      store.save('sample', farm)
      save([validate('sample', farm.profile)])
      return start('sample', true)
    }
    const id = sessionStorage.getItem(session) || localStorage.getItem(session)
    return list().some((u) => u.id === id) ? id : null
  },
  login(identifier, remember) {
    const user = find(identifier)
    if (!user) throw Error('unknownUser')
    return start(user.id, remember)
  },
  register(profile) {
    const user = validate(newId(), profile)
    store.save(user.id, seedFarm(profile))
    save([...list(), user])
    return start(user.id, true)
  },
  update(id, profile) {
    const user = validate(id, profile)
    save(list().map((u) => (u.id === id ? user : u)))
  },
  reset(identifier) {
    if (!find(identifier)) throw Error('unknownUser')
  },
  logout() {
    sessionStorage.removeItem(session)
    localStorage.removeItem(session)
  },
}
