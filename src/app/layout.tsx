import type { Metadata } from 'next';
import './globals.css';
import { StudentProvider } from '@/contexts/student-provider';
import AppLayout from '@/components/app-layout';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { CameraProvider } from '@/contexts/camera-provider';

export const metadata: Metadata = {
  title: 'SecureAttend',
  description: 'AI-powered attendance system',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('font-body antialiased')}>
        <CameraProvider>
          <StudentProvider>
            <AppLayout>{children}</AppLayout>
          </StudentProvider>
        </CameraProvider>
        <Toaster />
      </body>
    </html>
  );
}
