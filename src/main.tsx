import { createRoot } from 'react-dom/client';
import BillionDollarApp from './app/BillionDollarApp.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <BillionDollarApp />
    </AuthProvider>
  </ErrorBoundary>
);