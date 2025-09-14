'use client';

import { useToast } from '@/hooks/use-toast';
import React, { createContext, useState, ReactNode, useRef, useEffect, useCallback } from 'react';

interface CameraContextType {
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraOn: boolean;
}

export const CameraContext = createContext<CameraContextType | undefined>(undefined);

export function CameraProvider({ children }: { children: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraOn(true);
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        toast({
          variant: 'destructive',
          title: 'Camera Error',
          description: 'Could not access the camera. Please check permissions.',
        });
        setIsCameraOn(false);
      }
    }
  }, [toast]);
  
  useEffect(() => {
    startCamera();
  }, [startCamera]);
  
  const value = { videoRef, isCameraOn };

  return <CameraContext.Provider value={value}>{children}</CameraContext.Provider>;
}
