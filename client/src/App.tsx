import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Elements } from '@stripe/react-stripe-js';
import { stripePromise } from '@/lib/stripe';
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Products from "@/pages/products";
import Shipping from "@/pages/shipping";
import Summary from "@/pages/summary";
import Payment from "@/pages/payment";
import Confirmation from "@/pages/confirmation";
import Orders from "@/pages/orders";
import Admin from "@/pages/admin";
import MobileNav from "@/components/layout/mobile-nav";

function Router() {
  return (
    <div className="min-h-screen bg-warm-white">
      <MobileNav />
      <div className="pt-16">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/products" component={Products} />
          <Route path="/shipping/:productId" component={Shipping} />
          <Route path="/summary" component={Summary} />
          <Route path="/payment" component={Payment} />
          <Route path="/confirmation/:orderId" component={Confirmation} />
          <Route path="/orders/:customerId" component={Orders} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Elements stripe={stripePromise}>
          <Toaster />
          <Router />
        </Elements>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
