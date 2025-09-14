
'use client';

import { useContext } from 'react';
import { CameraContext } from '@/contexts/camera-provider';

export const useCamera = () => {
  const context = useContext(CameraContext);
  if (context === undefined) {
    throw new Error('useCamera must be used within a CameraProvider');
  }
  return context;
};
