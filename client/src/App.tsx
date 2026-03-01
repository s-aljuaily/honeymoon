import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import DayView from "@/pages/day-view";
import Flights from "@/pages/flights";
import Weather from "@/pages/weather";
import LoveLetter from "@/pages/love-letter";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/days/:dayNumber" component={DayView} />
      <Route path="/flights" component={Flights} />
      <Route path="/weather" component={Weather} />
      <Route path="/love-letter" component={LoveLetter} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
