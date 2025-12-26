import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, ZoomIn, ZoomOut, Maximize2, CheckCircle2, Circle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface InstrumentImage {
  name: string;
  url: string | null;
  fallbackUrls?: {
    thumbnail: string;
    preview: string;
    uc: string;
    original: string;
  } | null;
}

interface InstrumentImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  instruments: InstrumentImage[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  selectedImages: Set<string>;
  onToggleSelection: (instrumentName: string) => void;
}

export function InstrumentImageModal({
  isOpen,
  onClose,
  instruments,
  currentIndex,
  onIndexChange,
  selectedImages,
  onToggleSelection,
}: InstrumentImageModalProps) {
  const [currentImageError, setCurrentImageError] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentInstrument = instruments[currentIndex];

  useEffect(() => {
    if (isOpen && currentInstrument) {
      setCurrentImageError(false);
      setRotation(0);
      setZoom(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isOpen, currentIndex, currentInstrument]);

  const handlePrevious = () => {
    if (currentIndex > 0) {
      onIndexChange(currentIndex - 1);
      setRotation(0);
    }
  };

  const handleNext = () => {
    if (currentIndex < instruments.length - 1) {
      onIndexChange(currentIndex + 1);
      setRotation(0);
    }
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 5));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleToggleSelection = () => {
    if (currentInstrument) {
      const wasSelected = selectedImages.has(currentInstrument.name);
      onToggleSelection(currentInstrument.name);
      
      // If image was just selected (now hidden), navigate to next or close
      if (!wasSelected) {
        if (currentIndex < instruments.length - 1) {
          // Navigate to next image
          onIndexChange(currentIndex + 1);
        } else if (currentIndex > 0) {
          // Navigate to previous image
          onIndexChange(currentIndex - 1);
        } else {
          // Only one image, close modal
          onClose();
        }
      }
    }
  };

  const isCurrentImageSelected = currentInstrument ? selectedImages.has(currentInstrument.name) : false;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoom((prev) => Math.max(0.5, Math.min(5, prev + delta)));
    }
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRotate();
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-') {
        handleZoomOut();
      } else if (e.key === '0') {
        handleResetZoom();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isOpen, currentIndex, instruments.length, onClose, onIndexChange]);

  const handleImageError = () => {
    if (!currentImageError && currentInstrument?.fallbackUrls) {
      setCurrentImageError(true);
    }
  };

  const handleImageLoad = () => {
    setCurrentImageError(false);
  };

  const getImageUrl = () => {
    if (!currentInstrument) return '';
    if (currentInstrument.fallbackUrls) {
      return currentInstrument.fallbackUrls.thumbnail;
    }
    return currentInstrument.url || '';
  };

  const getFallbackUrl = () => {
    if (!currentInstrument?.fallbackUrls) return null;
    if (currentImageError) {
      return currentInstrument.fallbackUrls.uc || currentInstrument.fallbackUrls.original;
    }
    return null;
  };

  if (!currentInstrument) return null;

  const imageUrl = getImageUrl();
  const fallbackUrl = getFallbackUrl();
  const displayUrl = fallbackUrl || imageUrl;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{currentInstrument.name}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleSelection}
              className="h-8 w-8"
              title={isCurrentImageSelected ? "Deselect (show in list)" : "Select (hide from list)"}
            >
              {isCurrentImageSelected ? (
                <CheckCircle2 className="w-5 h-5 text-primary" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground" />
              )}
            </Button>
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center min-h-[200px] p-4 relative">
          {currentImageError && currentInstrument.fallbackUrls && (
            <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              Trying alternative URL format...
            </div>
          )}

          {/* Navigation and Controls */}
          <div className="flex items-center justify-center gap-4 w-full mb-4">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="h-12 w-12 rounded-full bg-primary/10 hover:bg-primary/20 border-2 border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-6 h-6 text-primary" />
            </Button>

            <div 
              ref={containerRef}
              className="relative flex-1 flex justify-center overflow-hidden"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={handleWheel}
              style={{ cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
            >
              <div
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg) scale(${zoom})`,
                  transition: isDragging ? 'none' : 'transform 0.3s ease',
                  transformOrigin: 'center center',
                }}
                className="inline-block"
              >
                <img
                  ref={imageRef}
                  key={displayUrl}
                  src={displayUrl}
                  alt={currentInstrument.name}
                  className="max-w-full max-h-[60vh] object-contain rounded border border-border select-none"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  draggable={false}
                />
              </div>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={currentIndex === instruments.length - 1}
              className="h-12 w-12 rounded-full bg-primary/10 hover:bg-primary/20 border-2 border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-6 h-6 text-primary" />
            </Button>
          </div>

          {/* Controls */}
          <div className="flex justify-center items-center gap-2 mb-4 flex-wrap">
            <Button
              variant="outline"
              size="icon"
              onClick={handleRotate}
              className="h-10 w-10"
              title={`Rotate (${rotation}°)`}
            >
              <RotateCw className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleZoomIn}
              disabled={zoom >= 5}
              className="h-10 w-10"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleZoomOut}
              disabled={zoom <= 0.5}
              className="h-10 w-10"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            {zoom !== 1 && (
              <Button
                variant="outline"
                size="icon"
                onClick={handleResetZoom}
                className="h-10 w-10"
                title={`Reset Zoom (${Math.round(zoom * 100)}%)`}
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
            )}
            <span className="text-xs text-black font-light">
              {currentIndex + 1} / {instruments.length}
            </span>
          </div>

          <div className="mt-4 text-xs text-muted-foreground text-center break-all max-w-full">
            {(() => {
              // Get the best URL for viewing in browser (not downloading)
              let viewUrl = '';
              if (currentInstrument.fallbackUrls) {
                // Use preview URL first (best for viewing), then uc, then original
                viewUrl = currentInstrument.fallbackUrls.preview || 
                         currentInstrument.fallbackUrls.uc || 
                         currentInstrument.fallbackUrls.original;
              } else if (currentInstrument.url) {
                // Try to convert to preview format if it's a Google Drive URL
                const url = currentInstrument.url;
                const fileIdMatch = url.match(/[?&]id=([^&]+)/) || url.match(/\/file\/d\/([^\/]+)/);
                if (fileIdMatch) {
                  viewUrl = `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
                } else {
                  viewUrl = url;
                }
              }
              
              return viewUrl ? (
                <a
                  href={viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline hover:text-primary/80"
                >
                  Open in new tab
                </a>
              ) : null;
            })()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
