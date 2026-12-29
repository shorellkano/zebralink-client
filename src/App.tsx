import { Toaster } from "@/components/ui/toaster"; 
import NfcBusinessCardNigeria from "./pages/NfcBusinessCardNigeria";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";


import Index from "./pages/Index";
import EnterpriseMarketing from "./pages/EnterpriseMarketing";
import BusinessCardLeadCapture from "./pages/BusinessCardLeadCapture";
import PaperBusinessCardAlternative from "./pages/PaperBusinessCardAlternative";
import NfcVsQrGuide from "./pages/NfcVsQrGuide";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import MyCard from "./pages/MyCard";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Brands from "./pages/Brands";
import Press from "./pages/Press";
import Demo from "./pages/Demo";
import DigitalBusinessCardNigeria from "./pages/DigitalBusinessCardNigeria";
import DigitalBusinessCardGuide from "./pages/DigitalBusinessCardGuide";
import PublicProfile from "./pages/PublicProfile";
import NotFound from "./pages/NotFound";
import EnterpriseDashboard from "./pages/EnterpriseDashboard"; 
import EnterpriseStaff from "./pages/EnterpriseStaff";
import EnterpriseInvite from "./pages/EnterpriseInvite";
import EnterpriseTeams from "./pages/EnterpriseTeams";
import EnterpriseLeads from './pages/EnterpriseLeads';
import EnterpriseVerification from "./pages/EnterpriseVerification";
import EnterpriseActivity from "./pages/EnterpriseActivity";
import PublicRepresentativeVerification from "./pages/PublicRepresentativeVerification";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>
          <Routes>
  <Route path="/" element={<Index />} />
  <Route path="/for-enterprise" element={<EnterpriseMarketing />} />
  <Route path="/auth" element={<Auth />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/my-card" element={<MyCard />} />
  <Route path="/about" element={<About />} />
  <Route path="/contact" element={<Contact />} />
  <Route path="/privacy" element={<Privacy />} />
  <Route path="/terms" element={<Terms />} />
  <Route path="/brands" element={<Brands />} />
  <Route path="/press" element={<Press />} />
  <Route path="/demo" element={<Demo />} />

  <Route
    path="/digital-business-card-nigeria"
    element={<DigitalBusinessCardNigeria />}
  />

  <Route
    path="/nfc-business-card-nigeria"
    element={<NfcBusinessCardNigeria />}
  />

  <Route
    path="/business-card-lead-capture"
    element={<BusinessCardLeadCapture />}
  />

  <Route
    path="/paper-business-card-alternative"
    element={<PaperBusinessCardAlternative />}
  />
<Route
  path="/guides/what-is-a-digital-business-card"
  element={<DigitalBusinessCardGuide />}
/>
<Route
  path="/guides/nfc-business-card-vs-qr-code"
  element={<NfcVsQrGuide />}
/>

<Route
  path="/enterprise"
  element={<EnterpriseDashboard />}
/>

<Route
  path="/enterprise/staff"
  element={<EnterpriseStaff />}
/>
<Route
  path="/enterprise/activity"
  element={<EnterpriseActivity />}
/>

<Route
  path="/enterprise/invite/:token"
  element={<EnterpriseInvite />}
/>

<Route
  path="/enterprise/teams"
  element={<EnterpriseTeams />}
/>

<Route
  path="/enterprise/leads"
  element={<EnterpriseLeads />}
/>

<Route
  path="/enterprise/verification"
  element={<EnterpriseVerification />}
/>



  <Route path="/verify/representative/:token" element={<PublicRepresentativeVerification />} />
  <Route path="/verify/representative" element={<PublicRepresentativeVerification />} />

  <Route
    path="/:username"
    element={<PublicProfile />}
  />

  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
  <Route path="*" element={<NotFound />} />
</Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

