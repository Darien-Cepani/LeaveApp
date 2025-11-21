import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'remixicon/fonts/remixicon.css'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from './components/ui/sonner'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>  
        <App />
        <Toaster
          richColors
          position="bottom-right"
          closeButton
          offset={16}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
  