import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Trophy, Users, Calendar, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { signOut, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: "Painel", path: "/painel" },
    { icon: Users, label: "Atletas", path: "/atletas" },
    { icon: Calendar, label: "Convocatórias", path: "/convocatorias" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-white/10 p-6 gap-8">
        <div className="flex items-center gap-2 px-2">
          <div className="bg-primary p-2 rounded-lg">
            <Trophy className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold">ConvocaClube</span>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path}>
              <Button
                variant={location.pathname === item.path ? "secondary" : "ghost"}
                className={`w-full justify-start gap-3 h-12 rounded-xl ${
                  location.pathname === item.path ? "bg-primary/10 text-primary hover:bg-primary/20" : ""
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="pt-6 border-t border-white/10">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 h-12 text-muted-foreground hover:text-destructive"
            onClick={handleSignOut}
          >
            <LogOut className="w-5 h-5" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Trophy className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold">ConvocaClube</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </Button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background p-6 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <span className="text-xl font-bold">Menu</span>
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
              <X />
            </Button>
          </div>
          <nav className="flex flex-col gap-4">
            {menuItems.map((item) => (
              <Link key={item.path} to={item.path} onClick={() => setIsMobileMenuOpen(false)}>
                <Button
                  variant={location.pathname === item.path ? "secondary" : "ghost"}
                  className="w-full justify-start gap-4 h-14 text-lg"
                >
                  <item.icon className="w-6 h-6" />
                  {item.label}
                </Button>
              </Link>
            ))}
            <Button
              variant="ghost"
              className="w-full justify-start gap-4 h-14 text-lg text-destructive"
              onClick={handleSignOut}
            >
              <LogOut className="w-6 h-6" />
              Sair
            </Button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
