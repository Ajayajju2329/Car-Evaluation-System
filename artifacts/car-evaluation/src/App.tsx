import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Dataset from "@/pages/dataset";
import Eda from "@/pages/eda";
import Models from "@/pages/models";
import Predict from "@/pages/predict";
import Visualize from "@/pages/visualize";
import Export from "@/pages/export";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/dataset" component={Dataset} />
        <Route path="/eda" component={Eda} />
        <Route path="/models" component={Models} />
        <Route path="/predict" component={Predict} />
        <Route path="/visualize" component={Visualize} />
        <Route path="/export" component={Export} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
