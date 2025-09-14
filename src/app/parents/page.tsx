'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useStudents } from '@/hooks/use-students';
import { Student } from '@/types';
import { UserX, Users, CalendarDays, CheckCircle2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function ParentsGroupPage() {
  const { enrolledStudents, presentStudents } = useStudents();
  const [absentStudents, setAbsentStudents] = useState<Student[]>([]);
  const [isAfter10AM, setIsAfter10AM] = useState(false);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const now = new Date();
    const currentHour = now.getHours();
    
    setCurrentDate(now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

    if (currentHour >= 10) {
      setIsAfter10AM(true);
      const presentIds = new Set(presentStudents.map(s => s.id));
      const absentees = enrolledStudents.filter(s => !presentIds.has(s.id));
      setAbsentStudents(absentees);
    } else {
        setIsAfter10AM(false);
    }
  }, [enrolledStudents, presentStudents]);

  return (
    <div className="container mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline flex items-center justify-center gap-3">
            <Users className="w-10 h-10"/> Parents Group
        </h1>
        <p className="text-muted-foreground">
          Attendance notifications for parents.
        </p>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays />
            Absentee Report
          </CardTitle>
          <CardDescription>{currentDate}</CardDescription>
        </CardHeader>
        <CardContent>
          {!isAfter10AM ? (
            <div className="text-center text-muted-foreground py-12">
              <p className="text-lg">The absentee report will be generated after 10:00 AM.</p>
            </div>
          ) : absentStudents.length === 0 ? (
             <div className="text-center py-12 text-green-400">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4"/>
              <p className="text-xl font-semibold">Great news!</p>
              <p className="text-lg">All students are present today.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-destructive font-semibold">
                The following {absentStudents.length} student(s) were marked absent today:
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {absentStudents.map(student => (
                  <li key={student.id}>
                    <Card className="hover:bg-card/80 transition-colors">
                        <CardContent className="p-4 flex items-center space-x-4">
                             <Avatar className="w-12 h-12">
                                <AvatarImage src={student.photoDataUri} alt={student.name} />
                                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-bold">{student.name}</p>
                                <p className="text-sm text-muted-foreground">Roll No: {student.rollNumber}</p>
                            </div>
                        </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
