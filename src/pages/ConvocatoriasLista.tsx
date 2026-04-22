import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Calendar, MapPin, Clock, ChevronRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

export default function ConvocatoriasLista() {
  const { user } = useAuth();
  const [convocatorias, setConvocatorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchConvocatorias() {
      if (!user) return;
      const { data } = await supabase
        .from("convocatorias")
        .select("*")
        .eq("clube_id", user.id)
        .order("data_evento", { ascending: false });
      
      setConvocatorias(data || []);
      setLoading(false);
    }

    fetchConvocatorias();
  }, [user]);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Convocatórias</h1>
            <p className="text-muted-foreground">Histórico e próximas convocatórias.</p>
          </div>
          <Link to="/convocatorias/criar">
            <Button className="btn-primary gap-2">
              <Plus className="w-5 h-5" />
              Nova Convocatória
            </Button>
          </Link>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin w-10 h-10 text-primary" />
            </div>
          ) : convocatorias.length > 0 ? (
            convocatorias.map((conv) => (
              <Link key={conv.id} to={`/convocatorias/${conv.id}`}>
                <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between hover:bg-white/10 transition-all group">
                  <div className="flex items-center gap-6">
                    <div className="bg-primary/20 p-4 rounded-2xl group-hover:scale-110 transition-transform">
                      <Calendar className="w-8 h-8 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold">{conv.titulo}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {format(new Date(conv.data_evento), "PPP 'às' HH:mm", { locale: pt })}
                        </div>
                        {conv.local && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {conv.local}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 md:mt-0 flex items-center gap-2 text-primary font-medium">
                    Gerir Presenças
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="glass-card p-20 rounded-3xl text-center space-y-4">
              <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
                <Calendar className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold">Nenhuma convocatória</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                Ainda não criaste nenhuma convocatória para a tua equipa.
              </p>
              <Link to="/convocatorias/criar">
                <Button className="btn-primary mt-4">Criar a Primeira</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
