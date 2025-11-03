import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { ArrowLeft, Loader2, Users, Calendar, Share2, Copy, Check, Trash2, Lock, LockOpen, LogOut, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ImageCarousel } from "@/components/ImageCarousel";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { CampaignWithResults } from "@shared/schema";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useState } from "react";

export default function AdminDashboard() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { toast } = useToast();
  const { logout } = useAuth();
  const [copiedLink, setCopiedLink] = useState(false);
  const [, setLocation] = useLocation();
  const [editingCampaignName, setEditingCampaignName] = useState(false);
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);
  const [campaignNameInput, setCampaignNameInput] = useState("");
  const [optionLabelInput, setOptionLabelInput] = useState("");

  const handleLogout = () => {
    logout();
    queryClient.clear();
    toast({
      title: "Logout realizado",
      description: "Você saiu do painel administrativo.",
    });
    setLocation("/");
  };

  const { data: campaign, isLoading } = useQuery<CampaignWithResults>({
    queryKey: ["/api/campaigns", campaignId, "results"],
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/campaigns/${campaignId}`);
    },
    onSuccess: () => {
      toast({
        title: "Campanha excluída!",
        description: "A campanha foi excluída com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir a campanha.",
        variant: "destructive",
      });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async (newStatus: "open" | "closed") => {
      return await apiRequest("PATCH", `/api/campaigns/${campaignId}/status`, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns", campaignId, "results"] });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      toast({
        title: "Status atualizado!",
        description: campaign?.status === "open" ? "Votação encerrada." : "Votação aberta.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o status da campanha.",
        variant: "destructive",
      });
    },
  });

  const updateCampaignNameMutation = useMutation({
    mutationFn: async (name: string) => {
      return await apiRequest("PATCH", `/api/campaigns/${campaignId}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns", campaignId, "results"] });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      setEditingCampaignName(false);
      toast({
        title: "Nome atualizado!",
        description: "O nome da campanha foi atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o nome da campanha.",
        variant: "destructive",
      });
    },
  });

  const updateOptionLabelMutation = useMutation({
    mutationFn: async ({ optionId, label }: { optionId: string; label: string }) => {
      return await apiRequest("PATCH", `/api/campaign-options/${optionId}`, { label });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns", campaignId, "results"] });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      setEditingOptionId(null);
      toast({
        title: "Nome atualizado!",
        description: "O nome da opção foi atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o nome da opção.",
        variant: "destructive",
      });
    },
  });

  const handleStartEditCampaignName = () => {
    setCampaignNameInput(campaign?.name || "");
    setEditingCampaignName(true);
  };

  const handleSaveCampaignName = () => {
    if (campaignNameInput.trim()) {
      updateCampaignNameMutation.mutate(campaignNameInput.trim());
    }
  };

  const handleCancelEditCampaignName = () => {
    setEditingCampaignName(false);
    setCampaignNameInput("");
  };

  const handleStartEditOption = (optionId: string, currentLabel: string) => {
    setOptionLabelInput(currentLabel);
    setEditingOptionId(optionId);
  };

  const handleSaveOptionLabel = (optionId: string) => {
    if (optionLabelInput.trim()) {
      updateOptionLabelMutation.mutate({ optionId, label: optionLabelInput.trim() });
    }
  };

  const handleCancelEditOption = () => {
    setEditingOptionId(null);
    setOptionLabelInput("");
  };

  const handleCopyLink = () => {
    const votingLink = `${window.location.origin}/vote/${campaignId}`;
    navigator.clipboard.writeText(votingLink);
    setCopiedLink(true);
    toast({
      title: "Link copiado!",
      description: "O link de votação foi copiado para a área de transferência.",
    });
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Carregando resultados...</p>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Campanha não encontrada</h2>
          <p className="text-muted-foreground">A campanha que você está procurando não existe.</p>
          <Link href="/">
            <Button>Voltar para Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const chartData = campaign.options.map((option) => ({
    name: option.label,
    votos: option.voteCount,
    percentage: campaign.totalVotes > 0 
      ? ((option.voteCount / campaign.totalVotes) * 100).toFixed(1)
      : 0,
  }));

  const maxVotes = Math.max(...campaign.options.map(o => o.voteCount), 1);
  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold text-sm">
            JA
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
              Resultados
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              className="gap-2" 
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
            <Button
              variant={campaign.status === "open" ? "destructive" : "default"}
              className="gap-2"
              onClick={() => toggleStatusMutation.mutate(campaign.status === "open" ? "closed" : "open")}
              disabled={toggleStatusMutation.isPending}
              data-testid="button-toggle-status"
            >
              {campaign.status === "open" ? (
                <>
                  <Lock className="w-4 h-4" />
                  Encerrar Votação
                </>
              ) : (
                <>
                  <LockOpen className="w-4 h-4" />
                  Abrir Votação
                </>
              )}
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleCopyLink}
              data-testid="button-copy-link"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar Link
                </>
              )}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-delete">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir Campanha</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja excluir esta campanha? Esta ação não pode ser desfeita e todos os votos serão perdidos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <main className="container max-w-6xl mx-auto px-4 py-12 space-y-8">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-2 flex-1">
              {editingCampaignName ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={campaignNameInput}
                    onChange={(e) => setCampaignNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveCampaignName();
                      if (e.key === "Escape") handleCancelEditCampaignName();
                    }}
                    className="text-3xl font-bold font-[family-name:var(--font-display)] h-auto py-2"
                    autoFocus
                    data-testid="input-edit-campaign-name"
                  />
                  <Button
                    size="icon"
                    onClick={handleSaveCampaignName}
                    disabled={updateCampaignNameMutation.isPending}
                    data-testid="button-save-campaign-name"
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleCancelEditCampaignName}
                    data-testid="button-cancel-edit-campaign-name"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-3xl font-bold font-[family-name:var(--font-display)]" data-testid="text-campaign-name">
                    {campaign.name}
                  </h2>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleStartEditCampaignName}
                    className="hover-elevate"
                    data-testid="button-edit-campaign-name"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <p className="text-muted-foreground">{campaign.operation}</p>
            </div>
            <div className="flex gap-2">
              <Badge variant={campaign.status === "open" ? "default" : "secondary"} className="text-sm">
                {campaign.status === "open" ? "Votação Aberta" : "Votação Encerrada"}
              </Badge>
              <Badge variant="secondary" className="text-sm">
                {campaign.votingMode === "single" ? "Voto Único" : "Voto Múltiplo"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{format(new Date(campaign.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Votos</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-votes">{campaign.totalVotes}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Opções Disponíveis</CardTitle>
              <Share2 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{campaign.options.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Opção Vencedora</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {campaign.totalVotes > 0
                  ? campaign.options.reduce((prev, current) =>
                      current.voteCount > prev.voteCount ? current : prev
                    ).label
                  : "-"}
              </div>
            </CardContent>
          </Card>
        </div>

        {campaign.totalVotes > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Votos</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="name" 
                    className="text-sm"
                    tick={{ fill: 'hsl(var(--foreground))' }}
                  />
                  <YAxis 
                    className="text-sm"
                    tick={{ fill: 'hsl(var(--foreground))' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.5rem',
                    }}
                    labelStyle={{ color: 'hsl(var(--popover-foreground))' }}
                    formatter={(value: number, name: string, props: any) => [
                      `${value} votos (${props.payload.percentage}%)`,
                      'Votos'
                    ]}
                  />
                  <Bar dataKey="votos" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          <h3 className="text-2xl font-bold font-[family-name:var(--font-display)]">
            Resultados por Opção
          </h3>

          <div className="grid grid-cols-1 gap-6">
            {campaign.options
              .sort((a, b) => b.voteCount - a.voteCount)
              .map((option, index) => (
                <Card key={option.id} className="overflow-visible" data-testid={`result-card-${option.id}`}>
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-[300px,1fr] gap-6">
                      <ImageCarousel
                        images={option.imagePaths}
                        aspectRatio="4/3"
                      />

                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            {editingOptionId === option.id ? (
                              <div className="flex items-center gap-2 mb-2">
                                <Input
                                  value={optionLabelInput}
                                  onChange={(e) => setOptionLabelInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSaveOptionLabel(option.id);
                                    if (e.key === "Escape") handleCancelEditOption();
                                  }}
                                  className="text-2xl font-bold font-[family-name:var(--font-display)] h-auto py-2"
                                  autoFocus
                                  data-testid={`input-edit-option-${option.id}`}
                                />
                                <Button
                                  size="icon"
                                  onClick={() => handleSaveOptionLabel(option.id)}
                                  disabled={updateOptionLabelMutation.isPending}
                                  data-testid={`button-save-option-${option.id}`}
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={handleCancelEditOption}
                                  data-testid={`button-cancel-edit-option-${option.id}`}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <h4 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                                  {option.label}
                                </h4>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleStartEditOption(option.id, option.label)}
                                  className="hover-elevate"
                                  data-testid={`button-edit-option-${option.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                            <p className="text-muted-foreground">
                              {option.voteCount} {option.voteCount === 1 ? "voto" : "votos"}
                              {campaign.totalVotes > 0 && (
                                <span className="ml-2">
                                  ({((option.voteCount / campaign.totalVotes) * 100).toFixed(1)}%)
                                </span>
                              )}
                            </p>
                          </div>
                          {index === 0 && campaign.totalVotes > 0 && (
                            <Badge className="text-sm">1º Lugar</Badge>
                          )}
                        </div>

                        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-primary h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${(option.voteCount / maxVotes) * 100}%`,
                            }}
                          />
                        </div>

                        {option.votes && option.votes.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Votantes:</p>
                            <div className="flex flex-wrap gap-2">
                              {option.votes.map((vote, voteIdx) => (
                                <Badge key={voteIdx} variant="secondary" className="text-xs">
                                  {vote.voterName}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      </main>
    </div>
  );
}
