import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div className={cn("relative group overflow-visible", className)}>
      <div 
        className="relative overflow-hidden rounded-lg bg-muted"
        style={{ aspectRatio }}
      >
        <img
          src={images[currentIndex]}
          alt={`Imagem ${currentIndex + 1} de ${images.length}`}
          className="w-full h-full object-contain"
          data-testid={`img-carousel-${currentIndex}`}
        />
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
  );
}
