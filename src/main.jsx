import React, { lazy, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ServiceStatus from './ServiceStatus.jsx'
import SplashScreen from './SplashScreen.jsx'
import { LangProvider } from './i18n.jsx'
import { ThemeProvider } from './theme.jsx'
import { ErrorBoundary, UiProvider } from './Ui.jsx'
import InstallAppPrompt from './InstallAppPrompt.jsx'
import { isAdminRoute, workspaceLocation, workspaceRoute } from './routes.js'
import './theme.css'
import './styles.css'
import './dark.css'
import './professional.css'
import './api-ui.css'
import './worker.css'
import './jobs.css'
import './profile.css'
import './welcome.css'
import './signin.css'
import './signin-methods.css'
import './roles.css'
import './shadcn.css'
import './styles/luxe/tokens.css'
import './styles/luxe/shell.css'
import './styles/luxe/controls.css'
import './styles/luxe/motion.css'
import './styles/luxe/effects.css'
import './styles/fx/kit.css'
import './styles/fx/slides.css'
import './styles/fx/auth.css'
import './styles/fx/code.css'
import './styles/fx/surface.css'
import './styles/fx/home.css'
import './styles/fx/flow.css'
import './styles/fx/shell.css'
import './styles/fx/services.css'
import './styles/fx/picker.css'

const AdminPortal = lazy(() => import('./AdminPortal.jsx'))
const { pathname, thread } = workspaceLocation(workspaceRoute(location))
if (thread) {
  history.replaceState({ ...history.state, gwDirectThread: thread }, '', pathname + location.search)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <LangProvider>
        <ErrorBoundary>
          <UiProvider>
            <ServiceStatus />
            {isAdminRoute(location) ? (
              <Suspense fallback={<SplashScreen />}>
                <AdminPortal />
              </Suspense>
            ) : (
              <>
                <App />
                <InstallAppPrompt />
              </>
            )}
          </UiProvider>
        </ErrorBoundary>
      </LangProvider>
    </ThemeProvider>
  </React.StrictMode>
)
