import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarIcon, Clock, MapPin, Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function ConvocatoriaCriar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [atletas, setAtletas] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    titulo: "",
    descricao: "",
    data_evento: "",
    hora_evento: "",
    local: "",
    hora_limite: "",
    data_limite: "",
  });

  useEffect(() => {
    async function fetchAtletas() {
      if (!user) return;
      const { data } = await supabase.from("atletas").select("*").eq("clube_id", user.id).eq("ativo", true);
      setAtletas(data || []);
    }
    fetchAtletas();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (atletas.length === 0) {
      toast.error("Precisas de ter atletas ativos para criar uma convocatória.");
      return;
    }

    setLoading(true);

    try {
      const dataEvento = new Date(`${formData.data_evento}T${formData.hora_evento}`);
      const dataLimite = new Date(`${formData.data_limite}T${formData.hora_limite}`);

      // 1. Create Convocatoria
      const { data: conv, error: convError } = await supabase
        .from("convocatorias")
        .insert([{
          clube_id: user.id,
          titulo: formData.titulo,
          descricao: formData.descricao,
          data_evento: dataEvento.toISOString(),
          local: formData.local,
          hora_limite: dataLimite.toISOString(),
        }])
        .select()
        .single();

      if (convError) throw convError;

      // 2. Create Respostas (Tokens) for each athlete
      const respostas = atletas.map(atleta => ({
        convocatoria_id: conv.id,
        atleta_id: atleta.id,
        status: 'pendente'
      }));

      const { error: respError } = await supabase.from("respostas").insert(respostas);
      if (respError) throw respError;

      // 3. Trigger Email Sending
      try {
        await supabase.functions.invoke('send-convocatoria', {
          body: { convocatoriaId: conv.id }
        });
      } catch (e) {
        console.error("Erro ao disparar emails:", e);
        toast.error("Convocatória criada, mas houve um erro ao enviar os emails. Tenta enviar lembretes mais tarde.");
      }
      
      toast.success("Convocatória criada com sucesso!");
      navigate(`/convocatorias/${conv.id}`);
    } catch (error: any) {
      toast.error(error.message || "Erro ao criar convocatória");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Nova Convocatória</h1>
          <p className="text-muted-foreground">Preenche os detalhes do próximo jogo ou treino.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="glass-card p-8 rounded-3xl space-y-6">
            <div className="space-y-2">
              <Label htmlFor="titulo">Título da Convocatória</Label>
              <Input
                id="titulo"
                placeholder="Ex: Jogo vs FC Porto"
                required
                value={formData.titulo}
                onChange={e => setFormData({...formData, titulo: e.target.value})}
                className="bg-white/5 border-white/10 h-12"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Data do Evento</Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="date"
                    required
                    value={formData.data_evento}
                    onChange={e => setFormData({...formData, data_evento: e.target.value})}
                    className="pl-10 bg-white/5 border-white/10 h-12"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Hora do Evento</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="time"
                    required
                    value={formData.hora_evento}
                    onChange={e => setFormData({...formData, hora_evento: e.target.value})}
                    className="pl-10 bg-white/5 border-white/10 h-12"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Local</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Ex: Estádio Municipal"
                  value={formData.local}
                  onChange={e => setFormData({...formData, local: e.target.value})}
                  className="pl-10 bg-white/5 border-white/10 h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descrição / Notas</Label>
              <Textarea
                placeholder="Equipamento principal, ponto de encontro, etc."
                value={formData.descricao}
                onChange={e => setFormData({...formData, descricao: e.target.value})}
                className="bg-white/5 border-white/10 min-h-[100px]"
              />
            </div>
          </div>

          <div className="glass-card p-8 rounded-3xl space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Prazo de Resposta
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Data Limite</Label>
                <Input
                  type="date"
                  required
                  value={formData.data_limite}
                  onChange={e => setFormData({...formData, data_limite: e.target.value})}
                  className="bg-white/5 border-white/10 h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Hora Limite</Label>
                <Input
                  type="time"
                  required
                  value={formData.hora_limite}
                  onChange={e => setFormData({...formData, hora_limite: e.target.value})}
                  className="bg-white/5 border-white/10 h-12"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="ghost" className="flex-1 h-14" onClick={() => navigate(-1)}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-[2] btn-primary h-14 text-lg gap-2" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : <><Send className="w-5 h-5" /> Criar e Enviar</>}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
