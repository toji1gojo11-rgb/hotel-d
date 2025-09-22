import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { FirebaseProvider } from "./contexts/FirebaseContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Chambres from "./pages/Chambres";
import Galerie from "./pages/Galerie";
import APropos from "./pages/APropos";
import Services from "./pages/Services";
import AProposHotel from "./pages/AProposHotel";
import Contact from "./pages/Contact";
import AdminReservation from "./pages/AdminReservation";
import AdminDirection from "./pages/AdminDirection";
import ChambreDetail from "./pages/ChambreDetail";

const queryClient = new QueryClient();

// Component to scroll to top on route change
function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return null;
}

import { I18nProvider } from "./contexts/I18nContext";

const App = () => (
  <FirebaseProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/chambres" element={<Chambres />} />
              <Route path="/chambres/:type" element={<Chambres />} />
              <Route path="/chambre/:id" element={<ChambreDetail />} />
              <Route path="/galerie" element={<Galerie />} />
              <Route path="/a-propos" element={<APropos />} />
              <Route path="/a-propos/services" element={<Services />} />
              <Route path="/a-propos/hotel" element={<AProposHotel />} />
              <Route path="/a-propos/:section" element={<APropos />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin/reservation" element={<AdminReservation />} />
              <Route path="/admin/direction" element={<AdminDirection />} />
              <Route path="/AdminDirection" element={<AdminDirection />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </I18nProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </FirebaseProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
