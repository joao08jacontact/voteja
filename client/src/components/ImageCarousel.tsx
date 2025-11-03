import { useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface ImageCarouselProps {
  images: string[];
  className?: string;
  aspectRatio?: "4/3" | "3/4" | "16/9" | "1/1";
  showControls?: boolean;
}

export function ImageCarousel({ 
  images, 
  className,
  aspectRatio = "4/3",
  showControls = true 
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  if (images.length === 0) {
    return (
      <div 
        className={cn(
          "flex items-center justify-center bg-muted rounded-lg",
          className
        )}
        style={{ aspectRatio }}
      >
        <p className="text-sm text-muted-foreground">Sem imagens</p>
      </div>
    );
  }

  return (
    <>
      <div className={cn("relative group overflow-visible", className)}>
        <div 
          className="relative overflow-hidden rounded-lg bg-muted cursor-pointer"
          style={{ aspectRatio }}
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(true);
          }}
        >
          <img
            src={images[currentIndex]}
            alt={`Imagem ${currentIndex + 1} de ${images.length}`}
            className="w-full h-full object-contain"
            data-testid={`img-carousel-${currentIndex}`}
          />
          <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
            <Maximize2 className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
          </div>
        </div>

        {showControls && images.length > 1 && (
          <>
            <Button
              size="icon"
              variant="secondary"
              className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                goToPrevious();
              }}
              data-testid="button-carousel-prev"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            <Button
              size="icon"
              variant="secondary"
              className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              data-testid="button-carousel-next"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>

            <div className="flex justify-center gap-1.5 mt-3">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(index);
                  }}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all",
                    index === currentIndex 
                      ? "bg-primary w-6" 
                      : "bg-muted-foreground/30 hover-elevate"
                  )}
                  aria-label={`Ver imagem ${index + 1}`}
                  data-testid={`button-carousel-dot-${index}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogContent className="max-w-[90vw] w-full h-[85vh] p-0 bg-black/95 border-0">
          <div className="relative w-full h-full flex items-center justify-center">
            <Button
              size="icon"
              variant="ghost"
              className="absolute top-4 right-4 z-50 text-white hover:bg-white/20 bg-black/30"
              onClick={() => setIsExpanded(false)}
              data-testid="button-close-expanded"
            >
              <X className="w-6 h-6" />
            </Button>

            <div className="absolute top-4 left-4 bg-black/70 px-3 py-1.5 rounded-full text-white text-sm font-medium z-40">
              {currentIndex + 1} / {images.length}
            </div>

            <div className="w-full h-full flex items-center justify-center px-16 py-12">
              <img
                src={images[currentIndex]}
                alt={`Imagem ${currentIndex + 1} de ${images.length}`}
                className="max-w-full max-h-full w-auto h-auto object-contain"
                data-testid={`img-expanded-${currentIndex}`}
              />
            </div>

            {images.length > 1 && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-50 text-white hover:bg-white/30 bg-black/50 h-14 w-14"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                  data-testid="button-expanded-prev"
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>

                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-50 text-white hover:bg-white/30 bg-black/50 h-14 w-14"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                  data-testid="button-expanded-next"
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 flex gap-2 bg-black/70 px-4 py-2 rounded-full">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentIndex(index);
                      }}
                      className={cn(
                        "w-2.5 h-2.5 rounded-full transition-all",
                        index === currentIndex 
                          ? "bg-white w-8" 
                          : "bg-white/50 hover:bg-white/75"
                      )}
                      aria-label={`Ver imagem ${index + 1}`}
                      data-testid={`button-expanded-dot-${index}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
