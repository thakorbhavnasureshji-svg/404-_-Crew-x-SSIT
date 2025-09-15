import type { Metadata } from 'next';
import './globals.css';
import { StudentProvider } from '@/contexts/student-provider';
import AppLayout from '@/components/app-layout';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { CameraProvider } from '@/contexts/camera-provider';
import { Space_Grotesk } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});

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
      <body className={cn('font-body antialiased', spaceGrotesk.variable)}>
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
