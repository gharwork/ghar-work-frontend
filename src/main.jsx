import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ServiceStatus from './ServiceStatus.jsx'
import { LangProvider } from './i18n.jsx'
import { ThemeProvider } from './theme.jsx'
import { ErrorBoundary, UiProvider } from './Ui.jsx'
import './theme.css'
import './styles.css'
import './dark.css'
import './professional.css'
import './api-ui.css'
import './worker.css'
import './jobs.css'
import './profile.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <LangProvider>
        <ErrorBoundary>
          <UiProvider>
            <ServiceStatus />
            <App />
          </UiProvider>
        </ErrorBoundary>
      </LangProvider>
    </ThemeProvider>
  </React.StrictMode>
)
