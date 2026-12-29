import { Suspense, lazy, useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LoadingBlock } from './components/ui';
import { ProtectedRoute } from './components/ProtectedRoute';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((module) => ({ default: module.CatalogPage })));
const MotorcycleDetailPage = lazy(() => import('./pages/MotorcycleDetailPage').then((module) => ({ default: module.MotorcycleDetailPage })));
const ConfiguratorPage = lazy(() => import('./pages/ConfiguratorPage').then((module) => ({ default: module.ConfiguratorPage })));
const PartsPage = lazy(() => import('./pages/PartsPage').then((module) => ({ default: module.PartsPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((module) => ({ default: module.ProjectsPage })));
const ProjectWizardPage = lazy(() => import('./pages/ProjectWizardPage').then((module) => ({ default: module.ProjectWizardPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then((module) => ({ default: module.ProjectDetailPage })));
const AssistantPage = lazy(() => import('./pages/AssistantPage').then((module) => ({ default: module.AssistantPage })));
const AccountPage = lazy(() => import('./pages/AccountPage').then((module) => ({ default: module.AccountPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));
const LoginPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.ResetPasswordPage })));
const ModelStagePage = lazy(() => import('./pages/ModelStagePage').then((module) => ({ default: module.ModelStagePage })));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function PageFallback() {
  return (
    <div className="container section">
      <LoadingBlock label="Seite wird geladen …" />
    </div>
  );
}

function SiteLayout() {
  return (
    <>
      <Header />
      <main id="main" className="site-main">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

function CategoryOverviewRoute() {
  return <CatalogPage mode="category" />;
}

export function App() {
  return (
    <>
      <ScrollManager />
      <a href="#main" className="skip-link">
        Zum Inhalt springen
      </a>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/motorraeder" element={<CatalogPage />} />
          <Route path="/klassen/:slug" element={<CategoryOverviewRoute />} />
          <Route path="/motorraeder/:slug" element={<MotorcycleDetailPage />} />
          <Route path="/teile" element={<PartsPage />} />
          <Route path="/assistent" element={<AssistantPage />} />
          <Route path="/anmelden" element={<LoginPage />} />
          <Route path="/registrieren" element={<RegisterPage />} />
          <Route path="/passwort-vergessen" element={<ForgotPasswordPage />} />
          <Route path="/passwort-zuruecksetzen" element={<ResetPasswordPage />} />
          <Route
            path="/projekte"
            element={
              <ProtectedRoute>
                <ProjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projekte/neu"
            element={
              <ProtectedRoute>
                <ProjectWizardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projekte/:id/bearbeiten"
            element={
              <ProtectedRoute>
                <ProjectWizardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projekte/:id"
            element={
              <ProtectedRoute>
                <ProjectDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/konto"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path="/modell-buehne/:slug"
          element={
            <Suspense fallback={null}>
              <ModelStagePage />
            </Suspense>
          }
        />

        <Route
          path="/konfigurator"
          element={
            <Suspense
              fallback={
                <div className="configurator configurator--center">
                  <LoadingBlock label="Konfigurator und 3D-Testträger werden geladen …" />
                </div>
              }
            >
              <ConfiguratorPage />
            </Suspense>
          }
        />
      </Routes>
    </>
  );
}
