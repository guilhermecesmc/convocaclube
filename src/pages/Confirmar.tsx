import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trophy, Calendar, MapPin, Clock, Check, X, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";

export default function Confirmar() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resposta, setResposta] = useState<any>(null);
  const [conv, setConv] = useState<any>(null);
  const [clube, setClube] = useState<any>(null);
  const [justificacao, setJustificacao] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const { data: resp, error: respError } = await supabase
        .from("respostas")
        .select("*, atleta:atletas(*)")
        .eq("token", token)
        .single();

      if (respError || !resp) {
        setLoading(false);
        return;
      }

      const { data: convData } = await supabase
        .from("convocatorias")
        .select("*")
        .eq("id", resp.convocatoria_id)
        .single();

      const { data: clubeData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", convData.clube_id)
        .single();

      setResposta(resp);
      setConv(convData);
      setClube(clubeData);
      setLoading(false);
    }

    fetchData();
  }, [token]);

  const handleResponder = async (status: 'confirmado' | 'recusado') => {
    setSubmitting(true);
    const { error } = await supabase
      .from("respostas")
      .update({ status, justificacao, updated_at: new Date().toISOString() })
      .eq("id", resposta.id);

    if (error) {
      toast.error("Erro ao enviar resposta");
    } else {
      setSuccess(true);
      toast.success("Resposta enviada com sucesso!");
    }
    setSubmitting(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>;

  if (!resposta) return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 text-center">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Link Inválido</h1>
        <p className="text-muted-foreground">Este link de convocatória não existe ou expirou.</p>
      </div>
    </div>
  );

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 text-center">
      <div className="glass-card p-10 rounded-3xl max-w-md w-full space-y-6">
        <div className="bg-primary/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
          <Check className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold">Obrigado, {resposta.atleta.nome}!</h1>
        <p className="text-muted-foreground">A tua resposta foi registada com sucesso. Boa sorte para o jogo!</p>
      </div>
    </div>
  );

  const isExpirado = new Date() > new Date(conv.hora_limite);

  return (
    <div className="min-h-screen bg-background p-6 flex items-center justify-center">
      <div className="max-w-xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex bg-primary p-3 rounded-2xl">
            <Trophy className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">{clube.nome_clube}</h2>
          <h1 className="text-4xl font-extrabold">{conv.titulo}</h1>
        </div>

        <div className="glass-card p-8 rounded-3xl space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/5 p-3 rounded-xl">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-bold">Data</p>
                <p className="font-medium">{format(new Date(conv.data_evento), "PPP", { locale: pt })}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white/5 p-3 rounded-xl">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-bold">Hora</p>
                <p className="font-medium">{format(new Date(conv.data_evento), "HH:mm", { locale: pt })}</p>
              </div>
            </div>
            {conv.local && (
              <div className="flex items-center gap-4 md:col-span-2">
                <div className="bg-white/5 p-3 rounded-xl">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Local</p>
                  <p className="font-medium">{conv.local}</p>
                </div>
              </div>
            )}
          </div>

          {conv.descricao && (
            <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{conv.descricao}</p>
            </div>
          )}

          {isExpirado ? (
            <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl text-center">
              <p className="text-red-500 font-bold">O prazo para responder expirou.</p>
              <p className="text-sm text-red-500/70">Contacta o teu treinador diretamente.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Justificação (Opcional se recusares)</Label>
                <Textarea 
                  placeholder="Ex: Motivos de saúde, trabalho..." 
                  className="bg-white/5 border-white/10"
                  value={justificacao}
                  onChange={e => setJustificacao(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => handleResponder('confirmado')} 
                  className="flex-1 h-16 text-lg btn-primary gap-2"
                  disabled={submitting}
                >
                  <Check className="w-6 h-6" /> Vou Estar Presente
                </Button>
                <Button 
                  onClick={() => handleResponder('recusado')} 
                  variant="outline" 
                  className="flex-1 h-16 text-lg border-red-500/50 text-red-500 hover:bg-red-500/10 gap-2"
                  disabled={submitting}
                >
                  <X className="w-6 h-6" /> Não Posso Ir
                </Button>
              </div>
              <p className="text-center text-xs text-muted-foreground">
                Prazo limite: {format(new Date(conv.hora_limite), "PPP 'às' HH:mm", { locale: pt })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
