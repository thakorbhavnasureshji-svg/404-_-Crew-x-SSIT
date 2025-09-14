'use client';

import { realTimeFaceRecognitionAttendance } from '@/ai/flows/real-time-face-recognition-attendance';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useStudents } from '@/hooks/use-students';
import { Loader2, UserCheck, VideoOff, UserX } from 'lucide-react';
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useCamera } from '@/hooks/use-camera';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useIsClient } from '@/hooks/use-is-client';

export default function AttendancePage() {
  const { toast } = useToast();
  const { enrolledStudents, presentStudents, absentStudents, addPresentStudent, setAbsentStudents } = useStudents();
  const { videoRef, stream, isCameraOn, hasCameraPermission } = useCamera();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const isClient = useIsClient();

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, videoRef]);

  const calculateAbsentStudents = useCallback(() => {
    if (!isClient) return;
    const presentIds = new Set(presentStudents.map(s => s.id));
    const absent = enrolledStudents.filter(s => !presentIds.has(s.id));
    setAbsentStudents(absent);
  }, [enrolledStudents, presentStudents, setAbsentStudents, isClient]);

  useEffect(() => {
    calculateAbsentStudents();
  }, [presentStudents, enrolledStudents, calculateAbsentStudents]);


  const playAudio = (audioDataUri: string) => {
    if (audioRef.current) {
      audioRef.current.src = audioDataUri;
      audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
    }
  };
  
  const handleMarkAttendance = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    if (enrolledStudents.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Students Enrolled',
        description: 'Please enroll students before marking attendance.',
      });
      return;
    }

    setIsLoading(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    const photoDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await realTimeFaceRecognitionAttendance({ photoDataUri, enrolledStudents });

      if (result.isLivenessFail) {
        toast({
          variant: 'destructive',
          title: 'Liveness Check Failed',
          description: result.livenessFailReason || 'Phone photos will not be marked as present.',
        });
      } else if (result.isRecognized && result.rollNumber && result.studentName) {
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
            const welcomeMessage = `Welcome, ${result.studentName}! Your attendance is recorded.`;
            toast({
              title: 'Attendance Marked!',
              description: welcomeMessage,
            });
             try {
                const { audioDataUri } = await textToSpeech({ text: welcomeMessage });
                playAudio(audioDataUri);
            } catch (ttsError) {
                console.error('Text-to-speech conversion failed:', ttsError);
            }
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
      <audio ref={audioRef} className="hidden" />
      <div className="text-center">
        <h1 className="text-4xl font-bold font-headline">Live Attendance</h1>
        <p className="text-muted-foreground">
          Use your camera to mark your attendance.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Camera Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center space-y-4">
              <div className="w-full aspect-video bg-muted rounded-md overflow-hidden flex items-center justify-center">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              </div>
              {hasCameraPermission === false && (
                  <Alert variant="destructive">
                    <VideoOff className="h-4 w-4" />
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                      Please allow camera access in your browser settings to use this feature.
                    </AlertDescription>
                  </Alert>
                )}
              <canvas ref={canvasRef} className="hidden" />
              <Button
                size="lg"
                onClick={handleMarkAttendance}
                disabled={isLoading || !isCameraOn}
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
        </div>

        <div className="lg:col-span-1 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck /> Present Students ({isClient ? presentStudents.length : 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isClient && presentStudents.length > 0 ? (
                <ul className="space-y-4 max-h-[350px] overflow-y-auto">
                  {presentStudents.map((student) => (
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
                  <p>No students have been marked present yet.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserX /> Absent Students ({isClient ? absentStudents.length : 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isClient && absentStudents.length > 0 ? (
                <ul className="space-y-4 max-h-[350px] overflow-y-auto">
                  {absentStudents.map((student) => (
                    <li key={student.id} className="flex items-center space-x-4">
                      <Avatar>
                        <AvatarImage src={student.photoDataUri} alt={student.name} />
                        <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{student.name}</p>
                        <p className="text-sm text-muted-foreground">Roll No: {student.rollNumber}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                 <div className="text-center text-muted-foreground py-8">
                    {isClient && enrolledStudents.length > 0 ? (
                        <p>All students are present.</p>
                    ) : (
                        <p>No students are enrolled.</p>
                    )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
