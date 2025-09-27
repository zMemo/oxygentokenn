import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './config/web3';
import Dashboard from './components/Dashboard';
import { ToastProvider } from './components/ui/Toaster';

// Create a client
const queryClient = new QueryClient();

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
            <Dashboard />
          </div>
        </ToastProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
