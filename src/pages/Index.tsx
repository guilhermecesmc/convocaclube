import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Trophy, Users, Mail, CheckCircle, ArrowRight } from "lucide-react";

export default function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Trophy className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight">ConvocaClube</span>
        </div>
        <div className="flex gap-4">
          <Link to="/login">
            <Button variant="ghost">Entrar</Button>
          </Link>
          <Link to="/registo">
            <Button className="btn-primary">Começar Grátis</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-20 pb-32 text-center">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
          Convocatórias Profissionais <br />
          <span className="text-primary">em Segundos.</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          A plataforma definitiva para treinadores gerirem presenças, enviarem emails automáticos e manterem a equipa focada no que importa: a vitória.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/registo">
            <Button size="lg" className="btn-primary h-14 px-8 text-lg">
              Criar Clube Agora <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="h-14 px-8 text-lg">
            Ver Demonstração
          </Button>
        </div>

        {/* Stats/Features Preview */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-8 rounded-2xl text-left">
            <div className="bg-primary/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">Gestão de Atletas</h3>
            <p className="text-muted-foreground">Base de dados centralizada com histórico de presenças e contactos.</p>
          </div>
          <div className="glass-card p-8 rounded-2xl text-left">
            <div className="bg-primary/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">Emails Automáticos</h3>
            <p className="text-muted-foreground">Envio real de convocatórias e lembretes via Resend com links únicos.</p>
          </div>
          <div className="glass-card p-8 rounded-2xl text-left">
            <div className="bg-primary/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">Confirmação Instantânea</h3>
            <p className="text-muted-foreground">Os atletas confirmam com um clique, sem necessidade de login ou apps.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© 2024 ConvocaClube. O teu jogo começa aqui.</p>
        </div>
      </footer>
    </div>
  );
}
