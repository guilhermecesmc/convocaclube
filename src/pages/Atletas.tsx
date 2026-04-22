import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, UserPlus, Trash2, Edit2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";

export default function Atletas() {
  const { user } = useAuth();
  const [atletas, setAtletas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAtleta, setNewAtleta] = useState({ nome: "", email: "", telefone: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAtletas();
  }, [user]);

  async function fetchAtletas() {
    if (!user) return;
    const { data, error } = await supabase
      .from("atletas")
      .select("*")
      .eq("clube_id", user.id)
      .order("nome");
    
    if (error) toast.error("Erro ao carregar atletas");
    else setAtletas(data || []);
    setLoading(false);
  }

  async function handleAddAtleta(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    const { error } = await supabase.from("atletas").insert([
      { ...newAtleta, clube_id: user.id }
    ]);

    if (error) {
      toast.error("Erro ao adicionar atleta");
    } else {
      toast.success("Atleta adicionado com sucesso!");
      setIsAddDialogOpen(false);
      setNewAtleta({ nome: "", email: "", telefone: "" });
      fetchAtletas();
    }
    setSubmitting(false);
  }

  async function handleDeleteAtleta(id: string) {
    if (!confirm("Tens a certeza que queres remover este atleta?")) return;

    const { error } = await supabase.from("atletas").delete().eq("id", id);
    if (error) toast.error("Erro ao remover atleta");
    else {
      toast.success("Atleta removido");
      fetchAtletas();
    }
  }

  const filteredAtletas = atletas.filter(a => 
    a.nome.toLowerCase().includes(search.toLowerCase()) || 
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Gestão de Atletas</h1>
            <p className="text-muted-foreground">Adiciona e gere os membros da tua equipa.</p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary gap-2">
                <UserPlus className="w-5 h-5" />
                Adicionar Atleta
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-foreground">
              <DialogHeader>
                <DialogTitle>Novo Atleta</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddAtleta} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Nome Completo</Label>
                  <Input 
                    required 
                    value={newAtleta.nome} 
                    onChange={e => setNewAtleta({...newAtleta, nome: e.target.value})}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input 
                    type="email" 
                    required 
                    value={newAtleta.email} 
                    onChange={e => setNewAtleta({...newAtleta, email: e.target.value})}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telefone (Opcional)</Label>
                  <Input 
                    value={newAtleta.telefone} 
                    onChange={e => setNewAtleta({...newAtleta, telefone: e.target.value})}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <Button type="submit" className="w-full btn-primary" disabled={submitting}>
                  {submitting ? <Loader2 className="animate-spin" /> : "Guardar Atleta"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Pesquisar por nome ou email..." 
            className="pl-10 bg-white/5 border-white/10 h-12"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="glass-card rounded-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-white/10">
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : filteredAtletas.length > 0 ? (
                filteredAtletas.map((atleta) => (
                  <TableRow key={atleta.id} className="hover:bg-white/5 border-white/10">
                    <TableCell className="font-medium">{atleta.nome}</TableCell>
                    <TableCell>{atleta.email}</TableCell>
                    <TableCell>{atleta.telefone || "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="hover:text-primary">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="hover:text-destructive"
                          onClick={() => handleDeleteAtleta(atleta.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                    Nenhum atleta encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
