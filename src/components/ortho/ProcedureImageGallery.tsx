import { useState, useEffect } from 'react';
import { ArrowLeft, Info, Package, Wrench, CheckCircle2, Circle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Procedure } from '@/types/procedure';
import { InstrumentImageModal } from './InstrumentImageModal';

interface ProcedureImageGalleryProps {
  procedure: Procedure;
  onBack: () => void;
  onRefresh?: () => void;
}

// Helper to convert Google Drive URL to various formats
const convertGoogleDriveUrl = (url: string | null) => {
  if (!url) return null;

  let fileId: string | null = null;
  const ucMatch = url.match(/[?&]id=([^&]+)/);
  if (ucMatch) {
    fileId = ucMatch[1];
  } else {
    const fileMatch = url.match(/\/file\/d\/([^\/]+)/);
    if (fileMatch) {
      fileId = fileMatch[1];
    }
  }

  if (!fileId) return { original: url, thumbnail: url, preview: url, uc: url };

  return {
    thumbnail: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
    preview: `https://drive.google.com/file/d/${fileId}/preview`,
    uc: `https://drive.google.com/uc?export=view&id=${fileId}`,
    original: url,
  };
};

export function ProcedureImageGallery({ procedure, onBack, onRefresh }: ProcedureImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [instrumentsWithImages, setInstrumentsWithImages] = useState<Array<{
    name: string;
    url: string | null;
    fallbackUrls?: {
      thumbnail: string;
      preview: string;
      uc: string;
      original: string;
    } | null;
  }>>([]);

  // Build instruments list with images (excluding selected ones)
  useEffect(() => {
    const instruments = procedure.instruments
      .filter((inst) => {
        // Filter out selected images
        return procedure.instrumentImageMapping?.[inst] && !selectedImages.has(inst);
      })
      .map((instrument) => {
        const imageUrl = procedure.instrumentImageMapping?.[instrument] || null;
        const urlOptions = imageUrl ? convertGoogleDriveUrl(imageUrl) : null;
        return {
          name: instrument,
          url: imageUrl,
          fallbackUrls: urlOptions,
        };
      });
    setInstrumentsWithImages(instruments);
  }, [procedure, selectedImages]);

  const handleToggleSelection = (instrumentName: string) => {
    setSelectedImages((prev) => {
      const next = new Set(prev);
      if (next.has(instrumentName)) {
        next.delete(instrumentName);
      } else {
        next.add(instrumentName);
      }
      return next;
    });
  };

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleCloseModal = () => {
    setSelectedImageIndex(null);
  };

  const handleIndexChange = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleRefresh = () => {
    // Clear selected images to show all images again
    setSelectedImages(new Set());
    setSelectedImageIndex(null); // Close modal if open
    if (onRefresh) {
      onRefresh();
    }
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h2 className="font-display font-bold text-2xl">{procedure.name}</h2>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline">{procedure.type}</Badge>
            <span className="text-sm text-muted-foreground">
              {procedure.instruments.length} instruments
            </span>
          </div>
        </div>
      </div>

      {/* Items List */}
      {procedure.items.length > 0 && (
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Items</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {procedure.items.map((item) => (
              <Badge key={item} variant="secondary" className="text-sm py-1.5 px-3">
                {item}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Fixed Items */}
      {procedure.fixedItems.length > 0 && (
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Fixed Items</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {procedure.fixedItems.map((item) => (
              <Badge key={item.name} variant="secondary" className="text-sm py-1.5 px-3">
                {item.name} (Qty: {item.qty})
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Instruments Image Gallery */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-orange-600" />
            <h3 className="font-semibold text-lg">Instruments</h3>
            <span className="text-sm text-muted-foreground">
              ({instrumentsWithImages.length} with images)
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="flex items-center gap-2"
            title="Refresh to reload all images from sheet"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {instrumentsWithImages.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {instrumentsWithImages.map((instrument, index) => {
              const thumbnailUrl = instrument.fallbackUrls 
                ? instrument.fallbackUrls.thumbnail 
                : instrument.url;
              const isSelected = selectedImages.has(instrument.name);

              return (
                <div
                  key={instrument.name}
                  className="group relative"
                >
                  <div 
                    className="relative aspect-square rounded-lg overflow-hidden border-2 border-border hover:border-primary transition-all bg-muted cursor-pointer"
                    onClick={() => handleImageClick(index)}
                  >
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={instrument.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        onError={(e) => {
                          // Try fallback URL
                          if (instrument.fallbackUrls?.uc) {
                            (e.target as HTMLImageElement).src = instrument.fallbackUrls.uc;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Info className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Info className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleSelection(instrument.name);
                    }}
                    className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm rounded-full p-1.5 hover:bg-background transition-colors z-10"
                    title={isSelected ? "Deselect image" : "Select image (hide from list)"}
                  >
                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  <p className="mt-2 text-sm font-medium text-center truncate">{instrument.name}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Wrench className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>No instrument images available for this procedure</p>
          </div>
        )}

        {/* Instruments without images */}
        {procedure.instruments.filter(
          (inst) => !procedure.instrumentImageMapping?.[inst]
        ).length > 0 && (
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Instruments without images:
            </h4>
            <div className="flex flex-wrap gap-2">
              {procedure.instruments
                .filter((inst) => !procedure.instrumentImageMapping?.[inst])
                .map((instrument) => (
                  <Badge key={instrument} variant="outline" className="text-sm">
                    {instrument}
                  </Badge>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImageIndex !== null && (
        <InstrumentImageModal
          isOpen={selectedImageIndex !== null}
          onClose={handleCloseModal}
          instruments={instrumentsWithImages}
          currentIndex={selectedImageIndex}
          onIndexChange={handleIndexChange}
          selectedImages={selectedImages}
          onToggleSelection={handleToggleSelection}
        />
      )}
    </div>
  );
}

