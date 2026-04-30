import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './contexts/ThemeContext';
import UnifiedGallery from './components/media/UnifiedGallery';
import { Toaster } from './components/ui/Toaster';
import { useToast } from './hooks/useToast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: Infinity,
    },
  },
});

function AppContent() {
  const { toasts } = useToast();
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<UnifiedGallery />} />
          <Route path="/gallery" element={<UnifiedGallery />} />
        </Routes>
      </Router>
      <Toaster toasts={toasts} />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
