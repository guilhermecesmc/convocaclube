import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Trophy } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
      <div className="bg-primary/20 p-6 rounded-3xl mb-8">
        <Trophy className="w-16 h-16 text-primary" />
      </div>
      <h1 className="text-6xl font-extrabold mb-4">404</h1>
      <p className="text-2xl text-muted-foreground mb-8">Oops! Esta página não entrou em campo.</p>
      <Link to="/">
        <Button className="btn-primary h-14 px-8 text-lg">
          Voltar ao Início
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
