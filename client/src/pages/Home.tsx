import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Calendar, Share2, BarChart3, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CampaignWithOptions } from "@shared/schema";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { queryClient } from "@/lib/queryClient";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, logout } = useAuth();
  const { data: campaigns, isLoading } = useQuery<CampaignWithOptions[]>({
    queryKey: ["/api/campaigns"],
  });

  const handleLogout = () => {
    logout();
    queryClient.clear();
    toast({
      title: "Logout realizado",
      description: "Você saiu do painel administrativo.",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Carregando campanhas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold text-sm">
              JA
            </div>
            <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]" data-testid="text-app-title">
              Vote JA
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <Button 
                variant="ghost" 
                className="gap-2" 
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </Button>
            )}
            <Link href="/campaigns/new">
              <Button className="gap-2" data-testid="button-create-campaign">
                <Plus className="w-4 h-4" />
                Nova Campanha
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-12">
        {!campaigns || campaigns.length === 0 ? (
          <div className="text-center py-20 space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center">
              <BarChart3 className="w-10 h-10 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold">Nenhuma campanha criada</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Comece criando sua primeira campanha de votação de fantasias
              </p>
            </div>
            <Link href="/campaigns/new">
              <Button size="lg" className="gap-2" data-testid="button-create-first">
                <Plus className="w-5 h-5" />
                Criar Primeira Campanha
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold font-[family-name:var(--font-display)]">
                Minhas Campanhas
              </h2>
              <p className="text-muted-foreground mt-2">
                Gerencie suas votações e acompanhe os resultados
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((campaign) => (
                <Card 
                  key={campaign.id} 
                  className="hover-elevate transition-all overflow-visible"
                  data-testid={`card-campaign-${campaign.id}`}
                >
                  <CardHeader className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-xl line-clamp-2 font-[family-name:var(--font-display)]">
                        {campaign.name}
                      </h3>
                      <Badge variant="secondary" className="shrink-0">
                        {campaign.votingMode === "single" ? "Voto Único" : "Múltiplo"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {campaign.operation}
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{format(new Date(campaign.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Opções: </span>
                      <span className="font-medium">{campaign.options?.length || 0}</span>
                    </div>
                  </CardContent>

                  <CardFooter className="flex gap-2 flex-wrap">
                    <Link href={`/vote/${campaign.id}`} className="flex-1 min-w-[120px]">
                      <Button variant="outline" size="sm" className="w-full gap-2" data-testid={`button-vote-${campaign.id}`}>
                        <Share2 className="w-4 h-4" />
                        Votar
                      </Button>
                    </Link>
                    <Link href={`/admin/${campaign.id}`} className="flex-1 min-w-[120px]">
                      <Button variant="default" size="sm" className="w-full gap-2" data-testid={`button-admin-${campaign.id}`}>
                        <BarChart3 className="w-4 h-4" />
                        Resultados
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
