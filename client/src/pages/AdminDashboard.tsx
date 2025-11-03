import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ArrowLeft, Loader2, Users, Calendar, Share2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ImageCarousel } from "@/components/ImageCarousel";
import { useToast } from "@/hooks/use-toast";
import type { CampaignWithResults } from "@shared/schema";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useState } from "react";

export default function AdminDashboard() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { toast } = useToast();
  const [copiedLink, setCopiedLink] = useState(false);

  const { data: campaign, isLoading } = useQuery<CampaignWithResults>({
    queryKey: ["/api/campaigns", campaignId, "results"],
  });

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
          <div className="flex-1">
            <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
              Resultados
            </h1>
          </div>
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
                Copiar Link de Votação
              </>
            )}
          </Button>
        </div>
      </header>

      <main className="container max-w-6xl mx-auto px-4 py-12 space-y-8">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold font-[family-name:var(--font-display)]" data-testid="text-campaign-name">
                {campaign.name}
              </h2>
              <p className="text-muted-foreground">{campaign.operation}</p>
            </div>
            <div className="flex gap-2">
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
                          <div>
                            <h4 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                              {option.label}
                            </h4>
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
