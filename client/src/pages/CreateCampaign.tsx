import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Plus, X, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ImageCarousel } from "@/components/ImageCarousel";

const campaignFormSchema = z.object({
  name: z.string().min(1, "Nome da campanha é obrigatório"),
  operation: z.string().min(1, "Operação é obrigatória"),
  date: z.string().min(1, "Data é obrigatória"),
  votingMode: z.enum(["single", "multiple"]),
});

type CampaignFormData = z.infer<typeof campaignFormSchema>;

interface CampaignOption {
  label: string;
  imagePaths: string[];
}

export default function CreateCampaign() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [options, setOptions] = useState<CampaignOption[]>([
    { label: "Opção A", imagePaths: [] },
    { label: "Opção B", imagePaths: [] },
    { label: "Opção C", imagePaths: [] },
  ]);
  const [uploadingOptionIndex, setUploadingOptionIndex] = useState<number | null>(null);

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: "",
      operation: "",
      date: "",
      votingMode: "single",
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: CampaignFormData & { options: CampaignOption[] }) => {
      return await apiRequest("POST", "/api/campaigns", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      toast({
        title: "Campanha criada!",
        description: "Sua campanha foi criada com sucesso.",
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Erro ao criar campanha",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/objects/upload", {
      method: "POST",
      credentials: "include",
    });
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (
    optionIndex: number,
    result: { successful: { uploadURL: string }[] }
  ) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedPaths = await Promise.all(
        result.successful.map(async (file) => {
          const response = await apiRequest("PUT", "/api/campaign-images", {
            imageURL: file.uploadURL,
          });
          const data = await response.json();
          return data.objectPath;
        })
      );

      setOptions((prevOptions) => {
        return prevOptions.map((opt, idx) => {
          if (idx === optionIndex) {
            return { ...opt, imagePaths: [...opt.imagePaths, ...uploadedPaths] };
          }
          return opt;
        });
      });

      toast({
        title: "Imagens enviadas!",
        description: `${uploadedPaths.length} imagem(ns) adicionada(s)`,
      });
    }
    setUploadingOptionIndex(null);
  };

  const handleRemoveImage = (optionIndex: number, imageIndex: number) => {
    setOptions((prev) =>
      prev.map((opt, idx) =>
        idx === optionIndex
          ? {
              ...opt,
              imagePaths: opt.imagePaths.filter((_, imgIdx) => imgIdx !== imageIndex),
            }
          : opt
      )
    );
  };

  const handleAddOption = () => {
    const nextLabel = String.fromCharCode(65 + options.length);
    setOptions([...options, { label: `Opção ${nextLabel}`, imagePaths: [] }]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) {
      toast({
        title: "Mínimo de opções",
        description: "É necessário ter pelo menos 2 opções.",
        variant: "destructive",
      });
      return;
    }
    setOptions(options.filter((_, idx) => idx !== index));
  };

  const onSubmit = (data: CampaignFormData) => {
    const invalidOptions = options.filter((opt) => opt.imagePaths.length === 0);
    if (invalidOptions.length > 0) {
      toast({
        title: "Imagens obrigatórias",
        description: "Todas as opções devem ter pelo menos uma imagem.",
        variant: "destructive",
      });
      return;
    }

    createCampaignMutation.mutate({
      ...data,
      options,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold text-sm">
            JA
          </div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
            Nova Campanha
          </h1>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto px-4 py-12">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Campanha</Label>
                <Input
                  id="name"
                  placeholder="Ex: Concurso de Fantasias 2024"
                  {...form.register("name")}
                  data-testid="input-name"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="operation">Operação</Label>
                <Textarea
                  id="operation"
                  placeholder="Descreva a operação ou evento..."
                  rows={3}
                  {...form.register("operation")}
                  data-testid="input-operation"
                />
                {form.formState.errors.operation && (
                  <p className="text-sm text-destructive">{form.formState.errors.operation.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Data da Campanha</Label>
                <Input
                  id="date"
                  type="date"
                  {...form.register("date")}
                  data-testid="input-date"
                />
                {form.formState.errors.date && (
                  <p className="text-sm text-destructive">{form.formState.errors.date.message}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label>Modo de Votação</Label>
                <RadioGroup
                  value={form.watch("votingMode")}
                  onValueChange={(value) => form.setValue("votingMode", value as "single" | "multiple")}
                >
                  <div className="flex items-center space-x-2 hover-elevate rounded-lg p-3 border">
                    <RadioGroupItem value="single" id="single" data-testid="radio-single" />
                    <Label htmlFor="single" className="cursor-pointer flex-1 font-normal">
                      <span className="font-medium">Voto Único</span>
                      <p className="text-sm text-muted-foreground">Cada pessoa pode votar em apenas uma opção</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 hover-elevate rounded-lg p-3 border">
                    <RadioGroupItem value="multiple" id="multiple" data-testid="radio-multiple" />
                    <Label htmlFor="multiple" className="cursor-pointer flex-1 font-normal">
                      <span className="font-medium">Voto Múltiplo</span>
                      <p className="text-sm text-muted-foreground">Cada pessoa pode votar em várias opções</p>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle>Opções de Votação</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddOption}
                className="gap-2"
                data-testid="button-add-option"
              >
                <Plus className="w-4 h-4" />
                Adicionar Opção
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {options.map((option, optionIndex) => (
                <div
                  key={optionIndex}
                  className="space-y-4 p-6 border rounded-lg bg-card"
                  data-testid={`option-${optionIndex}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor={`option-name-${optionIndex}`}>Nome da Opção</Label>
                      <Input
                        id={`option-name-${optionIndex}`}
                        value={option.label}
                        onChange={(e) => {
                          setOptions((prev) =>
                            prev.map((opt, idx) =>
                              idx === optionIndex ? { ...opt, label: e.target.value } : opt
                            )
                          );
                        }}
                        placeholder={`Ex: Fantasia ${String.fromCharCode(65 + optionIndex)}`}
                        data-testid={`input-option-name-${optionIndex}`}
                      />
                    </div>
                    {options.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveOption(optionIndex)}
                        className="mt-7"
                        data-testid={`button-remove-option-${optionIndex}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  {option.imagePaths.length > 0 && (
                    <div className="space-y-3">
                      <ImageCarousel
                        images={option.imagePaths}
                        aspectRatio="4/3"
                        className="max-w-md"
                      />
                      <div className="flex flex-wrap gap-2">
                        {option.imagePaths.map((_, imageIndex) => (
                          <Button
                            key={imageIndex}
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveImage(optionIndex, imageIndex)}
                            className="gap-1"
                            data-testid={`button-remove-image-${optionIndex}-${imageIndex}`}
                          >
                            <X className="w-3 h-3" />
                            Remover imagem {imageIndex + 1}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <ObjectUploader
                    maxNumberOfFiles={10}
                    maxFileSize={10485760}
                    onGetUploadParameters={handleGetUploadParameters}
                    onComplete={(result) => handleUploadComplete(optionIndex, result)}
                    variant="outline"
                    buttonClassName="w-full"
                  >
                    <div className="flex items-center gap-2">
                      {uploadingOptionIndex === optionIndex ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Enviando...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>
                            {option.imagePaths.length > 0
                              ? "Adicionar mais imagens"
                              : "Selecionar imagens"}
                          </span>
                        </>
                      )}
                    </div>
                  </ObjectUploader>

                  <p className="text-xs text-muted-foreground">
                    {option.imagePaths.length} imagem(ns) adicionada(s)
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/")}
              className="flex-1"
              data-testid="button-cancel"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={createCampaignMutation.isPending}
              className="flex-1 gap-2"
              data-testid="button-submit"
            >
              {createCampaignMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Criando...
                </>
              ) : (
                "Criar Campanha"
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
