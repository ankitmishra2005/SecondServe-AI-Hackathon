import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './components/Guards.jsx';
import { Loading } from './components/UI.jsx';
import { useAuth } from './context/AuthContext.jsx';

const Landing = lazy(() => import('./pages/Landing.jsx'));
const Auth = lazy(() => import('./pages/Auth.jsx'));
const DonorDashboard = lazy(() => import('./pages/DonorDashboard.jsx'));
const CreateListing = lazy(() => import('./pages/CreateListing.jsx'));
const Feed = lazy(() => import('./pages/Feed.jsx'));
const Claims = lazy(() => import('./pages/Claims.jsx'));
const VerifyPickup = lazy(() => import('./pages/VerifyPickup.jsx'));
const Impact = lazy(() => import('./pages/Impact.jsx'));

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to={user.role === 'donor' ? '/donor/dashboard' : '/claimer/feed'} replace /> : <Landing />;
}
export default function App() {
  return <Suspense fallback={<Loading label="Loading SecondServe" />}><Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<Auth mode="login" />} />
    <Route path="/register" element={<Auth mode="register" />} />
    <Route element={<RequireAuth role="donor" />}>
      <Route path="/donor/dashboard" element={<DonorDashboard />} />
      <Route path="/donor/create-listing" element={<CreateListing />} />
      <Route path="/donor/verify-pickup" element={<VerifyPickup />} />
    </Route>
    <Route element={<RequireAuth role="claimer" />}>
      <Route path="/claimer/feed" element={<Feed />} />
      <Route path="/claimer/claims" element={<Claims />} />
    </Route>
    <Route element={<RequireAuth />}>
      <Route path="/impact" element={<Impact />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense>;
}
