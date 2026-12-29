import { createContext, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { Toaster } from 'react-hot-toast'

// Native modal dialogs occupy the browser's top layer, above ordinary z-indexes.
const ToastContext = createContext(null)
export const useToastLayer = () => useContext(ToastContext)
export function ToastLayer({ children }) {
  const [dialogs, setDialogs] = useState([])
  return (
    <ToastContext.Provider value={setDialogs}>
      {children}
      {createPortal(
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3200,
            style: {
              color: 'var(--color-ink)',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-line)',
            },
          }}
        />,
        dialogs.at(-1) || document.body,
      )}
    </ToastContext.Provider>
  )
}
