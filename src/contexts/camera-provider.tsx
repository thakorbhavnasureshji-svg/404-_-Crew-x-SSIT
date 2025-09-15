
'use client';

import { useToast } from '@/hooks/use-toast';
import React, { createContext, useState, ReactNode, useRef, useEffect } from 'react';

interface CameraContextType {
  videoRef: React.RefObject<HTMLVideoElement>;
  stream: MediaStream | null;
  isCameraOn: boolean;
  hasCameraPermission: boolean | null;
}

export const CameraContext = createContext<CameraContextType | undefined>(undefined);

export function CameraProvider({ children }: { children: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        setIsCameraOn(false);
        return;
      }
      
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(mediaStream);
        setHasCameraPermission(true);
        setIsCameraOn(true);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }

      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        setIsCameraOn(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    if (hasCameraPermission === null) {
        getCameraPermission();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast, stream, hasCameraPermission]);
  
  const value = { videoRef, stream, isCameraOn, hasCameraPermission };

  return <CameraContext.Provider value={value}>{children}</CameraContext.Provider>;
}
