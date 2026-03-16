import { Switch, Route, useRoute } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Itinerary from "@/pages/itinerary";
import Bookings from "@/pages/bookings";
import MapPage from "@/pages/map";
import LinksPage from "@/pages/links";
import Admin from "@/pages/admin";
import BottomNav from "@/components/bottom-nav";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/itinerary" component={Itinerary} />
      <Route path="/bookings" component={Bookings} />
      <Route path="/map" component={MapPage} />
      <Route path="/links" component={LinksPage} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ShowcaseNav() {
  const [isAdmin] = useRoute("/admin");
  if (isAdmin) return null;
  return <BottomNav />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <ShowcaseNav />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
