import type { ReactElement } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatedBackground } from './components/AnimatedBackground';
import { AppShell } from './components/AppShell';
import { Toast } from './components/ui';
import { Activity } from './screens/Activity';
import { Analytics } from './screens/Analytics';
import { Cards } from './screens/Cards';
import { Home } from './screens/Home';
import { Notifications } from './screens/Notifications';
import { About, CardDesignStep, Categories, Ready, SignIn, SignUp, Splash, Verify, Welcome } from './screens/Onboarding';
import { Help, Legal, Profile, Settings } from './screens/Pages';
import { useStore } from './store-context';

/** Only signed-in users may see the app screens. */
function Private({ children }: { children: ReactElement }) {
  const { state } = useStore();
  const loc = useLocation();
  return state.signedIn ? children : <Navigate to="/welcome" replace state={{ from: loc.pathname }} />;
}

/** Signed-in users skip the auth / onboarding screens. */
function Public({ children }: { children: ReactElement }) {
  const { state } = useStore();
  return state.signedIn ? <Navigate to="/home" replace /> : children;
}

export default function App() {
  return (
    <div className="app">
      <AnimatedBackground />
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/welcome" element={<Public><Welcome /></Public>} />
        <Route path="/signup" element={<Public><SignUp /></Public>} />
        <Route path="/signin" element={<Public><SignIn /></Public>} />
        <Route path="/verify" element={<Public><Verify /></Public>} />
        <Route path="/about" element={<Public><About /></Public>} />
        <Route path="/card-design" element={<Public><CardDesignStep /></Public>} />
        <Route path="/categories" element={<Public><Categories /></Public>} />
        <Route path="/ready" element={<Ready />} />

        <Route element={<Private><AppShell /></Private>}>
          <Route path="/home" element={<Home />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help" element={<Help />} />
        </Route>
        <Route path="/legal/:doc" element={<Legal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </div>
  );
}
