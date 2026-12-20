import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Layout } from '@/components/layout';
import NotFound from '@/pages/not-found';
import HomePage from '@/pages/home';
import AuthPage from '@/pages/auth';
import PlayPage from '@/pages/play';
import CompetePage from '@/pages/compete';
import RoomPage from '@/pages/room';
import LeaderboardPage from '@/pages/leaderboard';
import { MyProfilePage, PlayerPage } from '@/pages/profile';
import AdminPage from '@/pages/admin';
import EntrySelectorPage from '@/pages/entry-selector';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

function Router() {
  const [location] = useLocation();
  if (location === "/") return <EntrySelectorPage />;

  return (
    <Layout>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/tahaddi" component={HomePage} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/play" component={PlayPage} />
          <Route path="/achievement" component={PlayPage} />
          <Route path="/compete" component={CompetePage} />
          <Route path="/compete/:code" component={RoomPage} />
          <Route path="/leaderboard" component={LeaderboardPage} />
          <Route path="/profile" component={MyProfilePage} />
          <Route path="/players/:id" component={PlayerPage} />
          <Route path="/admin" component={AdminPage} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Layout>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
