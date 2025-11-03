import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Check, Loader2, CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ImageCarousel } from "@/components/ImageCarousel";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { CampaignWithOptions } from "@shared/schema";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function VotingPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { toast } = useToast();
  const [voterName, setVoterName] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set());
  const [voteSubmitted, setVoteSubmitted] = useState(false);

  const { data: campaign, isLoading } = useQuery<CampaignWithOptions>({
    queryKey: ["/api/campaigns", campaignId],
  });

  const submitVoteMutation = useMutation({
    mutationFn: async (data: { voterName: string; optionIds: string[] }) => {
      return await apiRequest("POST", `/api/campaigns/${campaignId}/vote`, data);
    },
    onSuccess: () => {
      setVoteSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns", campaignId, "results"] });
      toast({
        title: "Voto registrado!",
        description: "Seu voto foi registrado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao votar",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  const handleToggleOption = (optionId: string) => {
    if (campaign?.votingMode === "single") {
      setSelectedOptions(new Set([optionId]));
    } else {
      const newSelected = new Set(selectedOptions);
      if (newSelected.has(optionId)) {
        newSelected.delete(optionId);
      } else {
        newSelected.add(optionId);
      }
      setSelectedOptions(newSelected);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (campaign?.status === "closed") {
      toast({
        title: "Votação encerrada",
        description: "Esta votação já foi encerrada e não aceita mais votos.",
        variant: "destructive",
      });
      return;
    }

    if (!voterName.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Por favor, informe seu nome.",
        variant: "destructive",
      });
      return;
    }

    submitVoteMutation.mutate({
      voterName: voterName.trim(),
      optionIds: Array.from(selectedOptions),
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Carregando votação...</p>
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
        </div>
      </div>
    );
  }

  if (voteSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-12 pb-12 text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Voto registrado!</h2>
              <p className="text-muted-foreground">
                Obrigado por participar, {voterName}!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-background border-b">
        <div className="container max-w-4xl mx-auto px-4 h-16 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold text-sm">
            JA
          </div>
          <span className="text-xl font-bold font-[family-name:var(--font-display)]">Vote JA</span>
        </div>
      </header>
      
      <div className="bg-primary text-primary-foreground py-12 mb-8">
        <div className="container max-w-4xl mx-auto px-4 text-center space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-display)]" data-testid="text-campaign-name">
            {campaign.name}
          </h1>
          <p className="text-lg opacity-90">{campaign.operation}</p>
          <p className="text-sm opacity-75">
            {format(new Date(campaign.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}
          </p>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto px-4">
        {campaign.status === "closed" && (
          <Card className="bg-destructive/10 border-destructive mb-8">
            <CardContent className="pt-6 flex items-center justify-center gap-2">
              <Lock className="w-5 h-5 text-destructive" />
              <p className="text-center text-destructive font-semibold">
                Esta votação foi encerrada e não aceita mais votos
              </p>
            </CardContent>
          </Card>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="shadow-lg">
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="voterName" className="text-base">Seu Nome</Label>
                <Input
                  id="voterName"
                  type="text"
                  placeholder="Digite seu nome completo"
                  value={voterName}
                  onChange={(e) => setVoterName(e.target.value)}
                  className="text-lg h-12"
                  data-testid="input-voter-name"
                  disabled={campaign.status === "closed"}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {campaign.votingMode === "single" 
                  ? "Escolha uma opção para votar" 
                  : "Você pode votar em várias opções"}
              </p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-display)]">
              Opções
            </h2>

            {campaign.votingMode === "single" ? (
              <RadioGroup
                value={Array.from(selectedOptions)[0] || ""}
                onValueChange={(value) => setSelectedOptions(new Set([value]))}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {campaign.options?.map((option) => (
                  <Card
                    key={option.id}
                    className={cn(
                      "transition-all overflow-visible",
                      selectedOptions.has(option.id)
                        ? "ring-2 ring-primary shadow-lg"
                        : "hover-elevate"
                    )}
                    data-testid={`option-${option.id}`}
                  >
                    <CardContent className="p-6 space-y-4">
                      <ImageCarousel
                        images={option.imagePaths}
                        aspectRatio="4/3"
                      />
                      <div className="flex items-center gap-3">
                        <RadioGroupItem
                          value={option.id}
                          id={option.id}
                          className="shrink-0"
                        />
                        <Label
                          htmlFor={option.id}
                          className="text-lg font-semibold cursor-pointer flex-1"
                        >
                          {option.label}
                        </Label>
                        {selectedOptions.has(option.id) && (
                          <Check className="w-5 h-5 text-primary shrink-0" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </RadioGroup>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {campaign.options?.map((option) => (
                  <Card
                    key={option.id}
                    className={cn(
                      "transition-all overflow-visible",
                      selectedOptions.has(option.id)
                        ? "ring-2 ring-primary shadow-lg"
                        : "hover-elevate"
                    )}
                    data-testid={`option-${option.id}`}
                  >
                    <CardContent className="p-6 space-y-4">
                      <ImageCarousel
                        images={option.imagePaths}
                        aspectRatio="4/3"
                      />
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id={option.id}
                          checked={selectedOptions.has(option.id)}
                          onCheckedChange={() => handleToggleOption(option.id)}
                          className="shrink-0"
                        />
                        <Label
                          htmlFor={option.id}
                          className="text-lg font-semibold cursor-pointer flex-1"
                        >
                          {option.label}
                        </Label>
                        {selectedOptions.has(option.id) && (
                          <Check className="w-5 h-5 text-primary shrink-0" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t p-4 -mx-4">
            <div className="container max-w-4xl mx-auto">
              <Button
                type="submit"
                size="lg"
                className="w-full gap-2"
                disabled={submitVoteMutation.isPending || campaign.status === "closed"}
                data-testid="button-submit-vote"
              >
                {submitVoteMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enviando voto...
                  </>
                ) : campaign.status === "closed" ? (
                  <>
                    <Lock className="w-5 h-5" />
                    Votação Encerrada
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Confirmar Voto
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
