import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './components/Home'
import About from './components/About'
import ProductsServices from './components/ProductsServices'
import Support from './components/Support'
import Login from './components/Login'
import AdminLogin from './components/AdminLogin'
import Register from './components/Register'
import GetQuote from './components/GetQuote'
import FahariAcademia from './components/FahariAcademia'
import FahariLedger from './components/FahariLedger'
import FahariNexus from './components/FahariNexus'
import UpdatesNews from './components/UpdatesNews'
import Footer from './components/Footer'
import { NavProvider, useNav } from './context/NavContext'

// Admin / Staff Portal
import PortalLayout from './portal/PortalLayout'
import Dashboard from './portal/Dashboard'
import FinanceAccounting from './portal/FinanceAccounting'
import CustomerSupport from './portal/CustomerSupport'
import SalesManagement from './portal/SalesManagement'
import ProjectManagement from './portal/ProjectManagement'
import HRStaff from './portal/HRStaff'
import ClientManagement from './portal/ClientManagement'
import UserProfile from './portal/UserProfile'
import SettingsPage from './portal/Settings'
import UsersRoles from './portal/UsersRoles'
import DocumentStudio from './portal/document-studio/DocumentStudio'
import PlannerHub from './portal/planner/PlannerHub'
import NewsUpdatesManager from './portal/NewsUpdatesManager'
import AuditTrailView from './portal/audit/AuditTrailView'
import ModuleRouteGuard from './portal/shared/ModuleRouteGuard'

// Client Portal
import ClientPortalLayout from './portal/ClientPortalLayout'
import ClientDashboard from './portal/ClientDashboard'
import ClientProjects from './portal/ClientProjects'
import ClientBilling from './portal/ClientBilling'
import ClientSupport from './portal/ClientSupport'

import FounderPortfolio from './components/founder/FounderPortfolio'
import { useLocation } from 'react-router-dom'

function AppContent() {
  const location = useLocation()
  const { isMenuOpen } = useNav()
  const isAuthRoute = ['/login', '/register', '/admin/login'].some(path => location.pathname.includes(path))
  const isPortalRoute = location.pathname.startsWith('/portal')
  const isPortfolioRoute = ['/james', '/founder', '/portfolio', '/james-mbugua'].some(path => location.pathname.startsWith(path))
  
  const showFooter = !isAuthRoute && !isPortalRoute && !isPortfolioRoute
  const showNavbar = !isAuthRoute && !isPortalRoute && !isPortfolioRoute
  const showWhatsApp = !isAuthRoute && !isPortalRoute && !isPortfolioRoute

  return (
    <>
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/products-services" element={<ProductsServices />} />
        <Route path="/support" element={<Support />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/get-quote" element={<GetQuote />} />
        <Route path="/fahari-academia" element={<FahariAcademia />} />
        <Route path="/fahari-ledger" element={<FahariLedger />} />
        <Route path="/fahari-nexus" element={<FahariNexus />} />
        <Route path="/updates" element={<UpdatesNews standalone />} />

        {/* Founder Portfolio - Direct Unlinked URL */}
        <Route path="/james" element={<FounderPortfolio />} />
        <Route path="/founder" element={<FounderPortfolio />} />
        <Route path="/portfolio" element={<FounderPortfolio />} />
        <Route path="/james-mbugua" element={<FounderPortfolio />} />

        {/* Legacy redirect - /portal goes to admin dashboard */}
        <Route path="/portal" element={<Navigate to="/portal/admin/dashboard" replace />} />
        <Route path="/portal/dashboard" element={<Navigate to="/portal/admin/dashboard" replace />} />

        {/* Admin / Staff Portal Routes */}
        <Route path="/portal/admin" element={<PortalLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="finance" element={<ModuleRouteGuard moduleId="finance"><FinanceAccounting /></ModuleRouteGuard>} />
          <Route path="hr" element={<ModuleRouteGuard moduleId="hr"><HRStaff /></ModuleRouteGuard>} />
          <Route path="sales" element={<ModuleRouteGuard moduleId="sales"><SalesManagement /></ModuleRouteGuard>} />
          <Route path="clients" element={<ModuleRouteGuard moduleId="clients"><ClientManagement /></ModuleRouteGuard>} />
          <Route path="projects" element={<ModuleRouteGuard moduleId="projects"><ProjectManagement /></ModuleRouteGuard>} />
          <Route path="support-tickets" element={<ModuleRouteGuard moduleId="support-tickets"><CustomerSupport /></ModuleRouteGuard>} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="settings" element={<ModuleRouteGuard moduleId="settings"><SettingsPage /></ModuleRouteGuard>} />
          <Route path="users-roles" element={<ModuleRouteGuard moduleId="users-roles"><UsersRoles /></ModuleRouteGuard>} />
          <Route path="document-studio" element={<ModuleRouteGuard moduleId="document-studio"><DocumentStudio /></ModuleRouteGuard>} />
          <Route path="planner" element={<ModuleRouteGuard moduleId="planner"><PlannerHub /></ModuleRouteGuard>} />
          <Route path="news-updates" element={<NewsUpdatesManager />} />
          <Route path="audit-trail" element={<AuditTrailView />} />
        </Route>

        {/* Client Portal Routes */}
        <Route path="/portal/client" element={<ClientPortalLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="projects" element={<ClientProjects />} />
          <Route path="billing" element={<ClientBilling />} />
          <Route path="support" element={<ClientSupport />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>
      </Routes>
      {showFooter && <Footer />}
      {showWhatsApp && (
        <a
          href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari."
          target="_blank"
          rel="noopener noreferrer"
          className={`whatsapp-float${isMenuOpen ? ' menu-open' : ''}`}
          aria-label="Chat on WhatsApp"
        >
          <svg viewBox="0 0 448 512" width="24" height="24" fill="currentColor">
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.2-8.5-44.2-27.1-16.4-14.6-27.4-32.7-30.6-38.1-3.2-5.5-.3-8.4 2.4-11.1 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.2 3.7-5.5 5.5-9.2 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.7 23.5 9.2 31.6 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.5 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
          </svg>
          <span className="whatsapp-text">Chat with Us</span>
        </a>
      )}
    </>
  )
}

function App() {
  return (
    <Router>
      <NavProvider>
        <AppContent />
      </NavProvider>
    </Router>
  )
}

export default App
