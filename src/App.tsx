import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./components/AuthProvider";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Registo from "./pages/Registo";
import Painel from "./pages/Painel";
import Atletas from "./pages/Atletas";
import ConvocatoriasLista from "./pages/ConvocatoriasLista";
import ConvocatoriaCriar from "./pages/ConvocatoriaCriar";
import ConvocatoriaVer from "./pages/ConvocatoriaVer";
import Confirmar from "./pages/Confirmar";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (!session) return <Navigate to="/login" />;

  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster position="top-center" richColors />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registo" element={<Registo />} />
            <Route path="/confirmar/:token" element={<Confirmar />} />

            {/* Protected Routes */}
            <Route path="/painel" element={<ProtectedRoute><Painel /></ProtectedRoute>} />
            <Route path="/atletas" element={<ProtectedRoute><Atletas /></ProtectedRoute>} />
            <Route path="/convocatorias" element={<ProtectedRoute><ConvocatoriasLista /></ProtectedRoute>} />
            <Route path="/convocatorias/criar" element={<ProtectedRoute><ConvocatoriaCriar /></ProtectedRoute>} />
            <Route path="/convocatorias/:id" element={<ProtectedRoute><ConvocatoriaVer /></ProtectedRoute>} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
