'use client';

import { realTimeFaceRecognitionAttendance } from '@/ai/flows/real-time-face-recognition-attendance';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useStudents } from '@/hooks/use-students';
import { Camera, Loader2, UserCheck, VideoOff } from 'lucide-react';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function AttendancePage() {
  const { toast } = useToast();
  const { enrolledStudents, presentStudents, addPresentStudent } = useStudents();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAttendanceWindowOpen, setIsAttendanceWindowOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  const checkAttendanceWindow = useCallback(() => {
    const now = new Date();
    setTime(now);
    const currentHour = now.getHours();
    // Attendance is open from 9:00 AM to 9:59 AM
    setIsAttendanceWindowOpen(currentHour >= 9 && currentHour < 10);
  }, []);

  useEffect(() => {
    checkAttendanceWindow();
    const timer = setInterval(checkAttendanceWindow, 1000 * 60); // Check every minute
    return () => clearInterval(timer);
  }, [checkAttendanceWindow]);
  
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
  
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);


  const handleMarkAttendance = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsLoading(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    const photoDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await realTimeFaceRecognitionAttendance({ photoDataUri });
      if (result.isRecognized && result.rollNumber) {
        const student = enrolledStudents.find(
          s => s.rollNumber === result.rollNumber
        );
        if (student) {
          if (presentStudents.some(ps => ps.id === student.id)) {
             toast({
              variant: 'default',
              title: 'Already Marked',
              description: `${student.name} is already marked as present.`,
            });
          } else {
            addPresentStudent(student);
            toast({
              title: 'Attendance Marked!',
              description: `Welcome, ${result.studentName}! Your attendance is recorded.`,
            });
          }
        } else {
          toast({
            variant: 'destructive',
            title: 'Recognition Mismatch',
            description: `Student ${result.studentName} is not enrolled.`,
          });
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Recognition Failed',
          description: 'Could not recognize student. Please try again.',
        });
      }
    } catch (error) {
      console.error('Error during face recognition:', error);
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description: 'Something went wrong while marking attendance.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold font-headline">Live Attendance</h1>
        <p className="text-muted-foreground">
          Use your camera to mark your attendance.
        </p>
        <p className="font-bold mt-2 text-lg text-primary">
          {time.toLocaleTimeString()}
        </p>
        <Badge variant={isAttendanceWindowOpen ? 'default' : 'destructive'} className="mt-2">
            {isAttendanceWindowOpen ? 'Attendance Window is OPEN (9 AM - 10 AM)' : 'Attendance Window is CLOSED'}
        </Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Camera Feed
              <Button variant="ghost" size="icon" onClick={isCameraOn ? stopCamera : startCamera}>
                {isCameraOn ? <VideoOff className="h-5 w-5"/> : <Camera className="h-5 w-5"/>}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center space-y-4">
            <div className="w-full aspect-video bg-muted rounded-md overflow-hidden flex items-center justify-center">
              {isCameraOn ? (
                 <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="text-muted-foreground flex flex-col items-center">
                    <VideoOff className="h-16 w-16" />
                    <p>Camera is off</p>
                </div>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <Button
              size="lg"
              onClick={handleMarkAttendance}
              disabled={isLoading || !isCameraOn || !isAttendanceWindowOpen}
              className="w-full"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserCheck className="mr-2 h-4 w-4" />
              )}
              Mark My Attendance
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Present Students ({presentStudents.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {presentStudents.length > 0 ? (
              <ul className="space-y-4 max-h-[350px] overflow-y-auto">
                {presentStudents.map(student => (
                  <li key={student.id} className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage src={student.photoDataUri} alt={student.name} />
                      <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow">
                      <p className="font-semibold">{student.name}</p>
                      <p className="text-sm text-muted-foreground">Roll No: {student.rollNumber}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <p>No students have marked attendance yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
