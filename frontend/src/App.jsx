import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import ChangeCredentials from './pages/ChangeCredentials.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

function dashboardPage(name) {
  return lazy(() => import('./pages/DashboardPages.jsx').then((pages) => ({ default: pages[name] })));
}

const DashboardHome = dashboardPage('DashboardHome');
const PropertiesPage = dashboardPage('PropertiesPage');
const PropertyFormPage = dashboardPage('PropertyFormPage');
const EnquiriesPage = dashboardPage('EnquiriesPage');
const FavouritesPage = dashboardPage('FavouritesPage');
const MessagesPage = dashboardPage('MessagesPage');
const ProfilePage = dashboardPage('ProfilePage');
const UsersPage = dashboardPage('UsersPage');
const ReportsPage = dashboardPage('ReportsPage');
const ActivityPage = dashboardPage('ActivityPage');

function Protected({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="grid min-h-screen place-items-center text-slate-500">Loading your RentNest workspace…</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

function RoleDashboard({ role }) {
  return <Protected roles={[role]}><DashboardLayout /></Protected>;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center text-slate-500">Loading RentNest…</div>;
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-slate-500">Loading your RentNest workspace…</div>}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <AuthPage mode="login" />} />
        <Route path="/register" element={user ? <Navigate to={`/${user.role}`} replace /> : <AuthPage mode="register" />} />
        <Route path="/tenant" element={<RoleDashboard role="tenant" />}>
          <Route index element={<DashboardHome />} />
          <Route path="properties" element={<PropertiesPage />} />
          <Route path="wishlist" element={<FavouritesPage />} />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="recent" element={<PropertiesPage recentlyViewed />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="change-credentials" element={<ChangeCredentials />} />
        </Route>
        <Route path="/owner" element={<RoleDashboard role="owner" />}>
          <Route index element={<DashboardHome />} />
          <Route path="properties" element={<PropertiesPage mine />} />
          <Route path="properties/new" element={<PropertyFormPage />} />
          <Route path="properties/:id/edit" element={<PropertyFormPage />} />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="availability" element={<PropertiesPage mine availabilityOnly />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="change-credentials" element={<ChangeCredentials />} />
        </Route>
        <Route path="/admin" element={<RoleDashboard role="admin" />}>
          <Route index element={<DashboardHome />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="owners" element={<UsersPage ownersOnly />} />
          <Route path="properties" element={<PropertiesPage managed />} />
          <Route path="pending" element={<PropertiesPage managed status="pending" />} />
          <Route path="approved" element={<PropertiesPage managed status="approved" />} />
          <Route path="rejected" element={<PropertiesPage managed status="rejected" />} />
          <Route path="reported" element={<ReportsPage />} />
          <Route path="settings" element={<ProfilePage />} />
          <Route path="change-credentials" element={<ChangeCredentials />} />
          <Route path="activity" element={<ActivityPage />} />
        </Route>
        <Route path="/" element={<Navigate to={user ? `/${user.role}` : '/login'} replace />} />
        <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/login'} replace />} />
      </Routes>
    </Suspense>
  );
}
