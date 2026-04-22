import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, CheckCircle2, XCircle, HelpCircle, Send, Loader2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";

export default function ConvocatoriaVer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [conv, setConv] = useState<any>(null);
  const [respostas, setRespostas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingReminder, setSendingReminder] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  async function fetchData() {
    const [convRes, respRes] = await Promise.all([
      supabase.from("convocatorias").select("*").eq("id", id).single(),
      supabase.from("respostas").select("*, atleta:atletas(*)").eq("convocatoria_id", id)
    ]);

    if (convRes.error) {
      toast.error("Convocatória não encontrada");
      navigate("/painel");
      return;
    }

    setConv(convRes.data);
    setRespostas(respRes.data || []);
    setLoading(false);
  }

  const stats = {
    confirmados: respostas.filter(r => r.status === 'confirmado').length,
    recusados: respostas.filter(r => r.status === 'recusado').length,
    pendentes: respostas.filter(r => r.status === 'pendente').length,
  };

  async function handleSendReminder() {
    setSendingReminder(true);
    try {
      const { error } = await supabase.functions.invoke('send-reminder', {
        body: { convocatoriaId: id }
      });
      if (error) throw error;
      toast.success("Lembretes enviados para os atletas pendentes!");
    } catch (e) {
      console.error("Erro ao enviar lembretes:", e);
      toast.error("Erro ao enviar lembretes. Verifica se a API do Resend está configurada.");
    } finally {
      setSendingReminder(false);
    }
  }

  if (loading) return <Layout><div className="flex justify-center py-20"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div></Layout>;

  return (
    <Layout>
      <div className="space-y-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">{conv.titulo}</h1>
            <div className="flex flex-wrap gap-4 text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {format(new Date(conv.data_evento), "PPP", { locale: pt })}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {format(new Date(conv.data_evento), "HH:mm", { locale: pt })}
              </div>
              {conv.local && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {conv.local}
                </div>
              )}
            </div>
          </div>

          <Button 
            onClick={handleSendReminder} 
            disabled={stats.pendentes === 0 || sendingReminder}
            className="btn-primary gap-2"
          >
            {sendingReminder ? <Loader2 className="animate-spin" /> : <Send className="w-4 h-4" />}
            Enviar Lembrete ({stats.pendentes})
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-green-500/10 border-green-500/20">
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-500">Confirmados</p>
                <p className="text-3xl font-bold text-green-500">{stats.confirmados}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </CardContent>
          </Card>
          <Card className="bg-red-500/10 border-red-500/20">
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-500">Recusados</p>
                <p className="text-3xl font-bold text-red-500">{stats.recusados}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </CardContent>
          </Card>
          <Card className="bg-yellow-500/10 border-yellow-500/20">
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-500">Pendentes</p>
                <p className="text-3xl font-bold text-yellow-500">{stats.pendentes}</p>
              </div>
              <HelpCircle className="w-8 h-8 text-yellow-500" />
            </CardContent>
          </Card>
        </div>

        {/* Responses Table */}
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <h3 className="font-bold">Lista de Atletas</h3>
          </div>
          <div className="divide-y divide-white/10">
            {respostas.map((resp) => (
              <div key={resp.id} className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${
                    resp.status === 'confirmado' ? 'bg-green-500' : 
                    resp.status === 'recusado' ? 'bg-red-500' : 'bg-yellow-500'
                  }`} />
                  <div>
                    <p className="font-medium">{resp.atleta.nome}</p>
                    {resp.justificacao && (
                      <p className="text-sm text-muted-foreground italic">"{resp.justificacao}"</p>
                    )}
                  </div>
                </div>
                <Badge variant={
                  resp.status === 'confirmado' ? 'default' : 
                  resp.status === 'recusado' ? 'destructive' : 'outline'
                } className={resp.status === 'confirmado' ? 'bg-green-500 hover:bg-green-600' : ''}>
                  {resp.status.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
