'use client';

import { useState, useEffect, useRef, memo } from 'react';
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';

export const ImageGallery = memo(function ImageGallery({ images, title }: { images: string[]; title: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const openZoom = (index: number) => {
    setSelectedIndex(index);
    setIsZoomed(true);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
    document.body.style.overflow = 'hidden';
  };

  const closeZoom = () => {
    setIsZoomed(false);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
    // Ensure scrolling is restored
    document.body.style.overflow = '';
    document.body.style.overflowX = '';
    document.body.style.overflowY = '';
  };

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomLevel((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomLevel((prev) => {
      const newZoom = Math.max(prev - 0.25, 1);
      if (newZoom === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // More responsive zoom with mouse wheel
    const zoomSensitivity = 0.15;
    const delta = e.deltaY > 0 ? -zoomSensitivity : zoomSensitivity;
    
    // Calculate zoom centered on mouse position
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const mouseX = e.clientX - rect.left - rect.width / 2;
      const mouseY = e.clientY - rect.top - rect.height / 2;
      
      setZoomLevel((prev) => {
        const newZoom = Math.max(1, Math.min(3, prev + delta));
        
        if (newZoom > 1 && prev > 1) {
          // Adjust position to zoom towards mouse cursor
          const zoomFactor = newZoom / prev;
          setPosition((pos) => ({
            x: (pos.x - mouseX) * zoomFactor + mouseX,
            y: (pos.y - mouseY) * zoomFactor + mouseY,
          }));
        } else if (newZoom === 1) {
          setPosition({ x: 0, y: 0 });
        }
        
        return newZoom;
      });
    } else {
      // Fallback if rect is not available
      setZoomLevel((prev) => {
        const newZoom = Math.max(1, Math.min(3, prev + delta));
        if (newZoom === 1) {
          setPosition({ x: 0, y: 0 });
        }
        return newZoom;
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      // High sensitivity - multiplying movement by 3 for very responsive dragging
      const sensitivity = 3.0;
      setPosition({
        x: (e.clientX - dragStart.x) * sensitivity,
        y: (e.clientY - dragStart.y) * sensitivity,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        if (zoomLevel > 1) {
          // High sensitivity - multiplying movement by 3 for very responsive dragging
          const sensitivity = 3.0;
          setPosition({
            x: (e.clientX - dragStart.x) * sensitivity,
            y: (e.clientY - dragStart.y) * sensitivity,
          });
        }
      };

      const handleGlobalMouseUp = () => {
        setIsDragging(false);
      };

      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleGlobalMouseMove);
        window.removeEventListener('mouseup', handleGlobalMouseUp);
      };
    }
  }, [isDragging, dragStart, zoomLevel]);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Handle keyboard navigation
  useEffect(() => {
    if (!isZoomed) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsZoomed(false);
        setZoomLevel(1);
        setPosition({ x: 0, y: 0 });
        document.body.style.overflow = '';
        document.body.style.overflowX = '';
        document.body.style.overflowY = '';
      }
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => (prev + 1) % images.length);
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomed, images.length]);

  // Cleanup: Ensure scrolling is restored when component unmounts
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      document.body.style.overflowX = '';
      document.body.style.overflowY = '';
    };
  }, []);

  return (
    <>
      <div className="space-y-4">
        {/* Main Image */}
        <div className="relative h-96 bg-gray-200 rounded-xl overflow-hidden group cursor-zoom-in">
          {images.length > 0 ? (
            <>
              <SafeImage
                src={images[selectedIndex]}
                alt={title}
                fill
                className="object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <div
                onClick={() => openZoom(selectedIndex)}
                onDoubleClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  // Double-click opens zoom modal and immediately zooms to 2x
                  openZoom(selectedIndex);
                  setTimeout(() => {
                    setZoomLevel(2);
                  }, 100);
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  // Allow quick zoom from main image too
                  const zoomSensitivity = 0.2;
                  const delta = e.deltaY > 0 ? -zoomSensitivity : zoomSensitivity;
                  if (e.deltaY < 0) {
                    // Zoom in - open modal
                    openZoom(selectedIndex);
                    setTimeout(() => {
                      setZoomLevel((prev) => Math.min(prev + 0.3, 3));
                    }, 100);
                  }
                }}
                className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center"
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-3 shadow-lg">
                  <ZoomIn className="h-6 w-6 text-gray-800" />
                </div>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
          )}
        </div>

        {/* Thumbnail Gallery */}
        {images.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                className={`relative h-24 bg-gray-200 rounded-lg overflow-hidden border-2 transition-all ${
                  selectedIndex === idx ? 'border-primary-600 ring-2 ring-primary-200' : 'border-transparent hover:border-gray-300'
                }`}
              >
                <SafeImage src={img} alt={`${title} thumbnail ${idx + 1}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

        {/* Zoom Modal */}
        {isZoomed && (
          <div
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
            onClick={closeZoom}
          >
          {/* Close Button */}
          <button
            onClick={closeZoom}
            className="absolute top-4 right-4 z-10 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors backdrop-blur-sm"
            aria-label="Close zoom"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Navigation Buttons */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-colors backdrop-blur-sm"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-colors backdrop-blur-sm"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Zoom Controls */}
          <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={handleZoomOut}
              disabled={zoomLevel <= 1}
              className="bg-white/10 hover:bg-white/20 text-white rounded p-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <span className="text-white text-sm px-2 min-w-[60px] text-center">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={handleZoomIn}
              disabled={zoomLevel >= 3}
              className="bg-white/10 hover:bg-white/20 text-white rounded p-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
          </div>

          {/* Zoomed Image */}
          <div
            ref={containerRef}
            className="max-w-7xl max-h-[90vh] flex items-center justify-center overflow-hidden"
            onClick={(e) => {
              if (zoomLevel === 1) {
                e.stopPropagation();
                closeZoom();
              }
            }}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
             onDoubleClick={(e) => {
               e.stopPropagation();
               // Double click to zoom in (if not already zoomed) or zoom out (if zoomed)
               if (zoomLevel > 1.5) {
                 // If already zoomed in, reset to 1x
                 setZoomLevel(1);
                 setPosition({ x: 0, y: 0 });
               } else {
                 // Zoom in to 2.5x
                 setZoomLevel(2.5);
               }
             }}
            style={{ cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-out' }}
          >
            <img
              ref={imageRef}
              src={images[selectedIndex]}
              alt={title}
              className="max-w-full max-h-[90vh] object-contain rounded-lg transition-transform duration-200"
              style={{
                transform: `scale(${zoomLevel}) translate(${position.x / zoomLevel}px, ${position.y / zoomLevel}px)`,
                transformOrigin: 'center center',
              }}
              draggable={false}
            />
          </div>

          {/* Image Counter */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm">
              {selectedIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </>
  );
});

