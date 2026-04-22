import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Calendar, CheckCircle2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

export default function Painel() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    atletas: 0,
    convocatorias: 0,
    pendentes: 0,
  });
  const [recentConvocatorias, setRecentConvocatorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;

      const [atletasRes, convocatoriasRes, respostasRes] = await Promise.all([
        supabase.from("atletas").select("id", { count: "exact" }).eq("clube_id", user.id),
        supabase.from("convocatorias").select("*").eq("clube_id", user.id).order("created_at", { ascending: false }).limit(5),
        supabase.from("respostas").select("id", { count: "exact" }).eq("status", "pendente").filter("convocatoria_id", "in", 
          supabase.from("convocatorias").select("id").eq("clube_id", user.id)
        ),
      ]);

      setStats({
        atletas: atletasRes.count || 0,
        convocatorias: convocatoriasRes.data?.length || 0,
        pendentes: respostasRes.count || 0,
      });
      setRecentConvocatorias(convocatoriasRes.data || []);
      setLoading(false);
    }

    fetchData();
  }, [user]);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Olá, Treinador</h1>
            <p className="text-muted-foreground">Aqui está o resumo do teu clube.</p>
          </div>
          <Link to="/convocatorias/criar">
            <Button className="btn-primary gap-2">
              <Plus className="w-5 h-5" />
              Nova Convocatória
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Atletas</CardTitle>
              <Users className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.atletas}</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Convocatórias</CardTitle>
              <Calendar className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.convocatorias}</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Respostas Pendentes</CardTitle>
              <Clock className="w-5 h-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.pendentes}</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Convocatorias */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Últimas Convocatórias</h2>
          <div className="grid gap-4">
            {recentConvocatorias.length > 0 ? (
              recentConvocatorias.map((conv) => (
                <Link key={conv.id} to={`/convocatorias/${conv.id}`}>
                  <div className="glass-card p-6 rounded-2xl flex items-center justify-between hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/20 p-3 rounded-xl">
                        <Calendar className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold">{conv.titulo}</h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(conv.data_evento), "PPP 'às' HH:mm", { locale: pt })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary">
                      <span className="text-sm font-medium">Ver Detalhes</span>
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="glass-card p-12 rounded-2xl text-center text-muted-foreground">
                Ainda não criaste nenhuma convocatória.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
