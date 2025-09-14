// src/app/attendance-history/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { useStudents } from '@/hooks/use-students';
import type { Student } from '@/types';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCheck, UserX, Calendar as CalendarIcon } from 'lucide-react';
import { useIsClient } from '@/hooks/use-is-client';

export default function AttendanceHistoryPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { getAttendanceForDate, enrolledStudents } = useStudents();
  const isClient = useIsClient();
  
  const [present, setPresent] = useState<Student[]>([]);
  const [absent, setAbsent] = useState<Student[]>([]);

  useEffect(() => {
    if (!isClient) return;

    const selectedDate = date || new Date();
    const attendanceRecord = getAttendanceForDate(selectedDate);

    let currentPresent: Student[] = [];
    let currentAbsent: Student[] = [];

    if (attendanceRecord) {
      currentPresent = attendanceRecord.present || [];
      const presentIds = new Set(currentPresent.map(s => s.id));
      currentAbsent = enrolledStudents.filter(s => !presentIds.has(s.id));
    } else {
        // If no record, all are absent (unless it's today and no record has been created yet)
        const todayString = format(new Date(), 'yyyy-MM-dd');
        if (format(selectedDate, 'yyyy-MM-dd') === todayString) {
             const todaysAttendance = getAttendanceForDate(new Date());
             if(todaysAttendance) {
                const presentIds = new Set(todaysAttendance.present.map(p => p.id));
                currentAbsent = enrolledStudents.filter(s => !presentIds.has(s.id));
                currentPresent = todaysAttendance.present;
             } else {
                currentAbsent = enrolledStudents;
             }
        } else {
             currentAbsent = enrolledStudents;
        }
    }
    
    setPresent(currentPresent);
    setAbsent(currentAbsent);

  }, [date, getAttendanceForDate, enrolledStudents, isClient]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
  };

  const selectedDate = date || new Date();

  return (
    <div className="container mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline flex items-center justify-center gap-3">
          <CalendarIcon className="w-10 h-10" /> Attendance History
        </h1>
        <p className="text-muted-foreground">
          Select a date to view attendance records.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Select Date</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              disabled={(date) => date > new Date() || date < new Date('2000-01-01')}
              initialFocus
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck /> Present Students ({isClient ? present.length : 0})
              </CardTitle>
              <p className="text-sm text-muted-foreground">{format(selectedDate, 'PPP')}</p>
            </CardHeader>
            <CardContent>
              {!isClient ? (
                <div className="text-center text-muted-foreground py-8">
                  <p>Loading attendance...</p>
                </div>
              ) : present.length > 0 ? (
                <ul className="space-y-4 max-h-[350px] overflow-y-auto">
                  {present.map((student) => (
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
                  <p>No students were marked present on this day.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserX /> Absent Students ({isClient ? absent.length : 0})
              </CardTitle>
               <p className="text-sm text-muted-foreground">{format(selectedDate, 'PPP')}</p>
            </CardHeader>
            <CardContent>
              {!isClient ? (
                 <div className="text-center text-muted-foreground py-8">
                  <p>Loading attendance...</p>
                </div>
              ) : absent.length > 0 ? (
                <ul className="space-y-4 max-h-[350px] overflow-y-auto">
                  {absent.map((student) => (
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
                   <p>No students were marked absent on this day.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
