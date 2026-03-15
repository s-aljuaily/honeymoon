import { Switch, Route, useRoute } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import DayGuide from "@/pages/day-guide";
import Bookings from "@/pages/bookings";
import Flights from "@/pages/flights";
import Weather from "@/pages/weather";
import LoveLetter from "@/pages/love-letter";
import Admin from "@/pages/admin";
import BottomNav from "@/components/bottom-nav";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/:dayNumber" component={Dashboard} />
      <Route path="/day/:dayNumber" component={DayGuide} />
      <Route path="/bookings" component={Bookings} />
      <Route path="/flights" component={Flights} />
      <Route path="/weather" component={Weather} />
      <Route path="/love-messages" component={LoveLetter} />
      <Route path="/love-letter" component={LoveLetter} />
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
