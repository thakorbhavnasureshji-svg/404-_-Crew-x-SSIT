// src/app/attendance-history/page.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { useStudents } from '@/hooks/use-students';
import type { Student } from '@/types';
import { format, isToday, isPast } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCheck, UserX, Calendar as CalendarIcon } from 'lucide-react';
import { useIsClient } from '@/hooks/use-is-client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AttendanceHistoryPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { getAttendanceForDate, enrolledStudents } = useStudents();
  const isClient = useIsClient();
  
  const [present, setPresent] = useState<Student[]>([]);
  const [absent, setAbsent] = useState<Student[]>([]);
  const [selectedSection, setSelectedSection] = useState('all');

  const sections = useMemo(() => {
    if (!isClient) return [];
    const allSections = new Set(enrolledStudents.map(s => s.division));
    return ['all', ...Array.from(allSections)];
  }, [enrolledStudents, isClient]);

  const updateAttendanceLists = useCallback(() => {
    if (!isClient) return;

    const selectedDate = date || new Date();
    const attendanceRecord = getAttendanceForDate(selectedDate);
    
    const sectionFilteredStudents = selectedSection === 'all'
      ? enrolledStudents
      : enrolledStudents.filter(s => s.division === selectedSection);

    let presentStudents: Student[] = [];
    if (attendanceRecord?.present) {
        presentStudents = sectionFilteredStudents.filter(student =>
            (attendanceRecord.present || []).some(p => p.id === student.id)
        );
    }
    
    const presentIds = new Set(presentStudents.map(s => s.id));
    const absentStudents = sectionFilteredStudents.filter(s => !presentIds.has(s.id));
    
    setPresent(presentStudents);
    setAbsent(absentStudents);
  }, [date, getAttendanceForDate, enrolledStudents, isClient, selectedSection]);

  useEffect(() => {
    updateAttendanceLists();
  }, [date, selectedSection, updateAttendanceLists]);


  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
  };

  const selectedDate = date || new Date();
  const noRecordExists = isClient && !getAttendanceForDate(selectedDate)?.present.length;

  return (
    <div className="container mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline flex items-center justify-center gap-3">
          <CalendarIcon className="w-10 h-10" /> Attendance History
        </h1>
        <p className="text-muted-foreground">
          Select a date and section to view attendance records.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <Card>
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
          <Card>
            <CardHeader>
              <CardTitle>Select Section</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedSection} onValueChange={setSelectedSection}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a section" />
                </SelectTrigger>
                <SelectContent>
                  {sections.map(section => (
                    <SelectItem key={section} value={section}>
                      {section === 'all' ? 'All Sections' : `Section ${section}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>


        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck /> Present Students ({present.length})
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
                   {isToday(selectedDate) && noRecordExists ? (
                     <p>No attendance has been taken today.</p>
                   ) : (
                     <p>No students were marked present on this day.</p>
                   )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserX /> Absent Students ({absent.length})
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
                    {(isToday(selectedDate) && noRecordExists) ? (
                        <p>No attendance has been taken today.</p>
                    ) : (enrolledStudents.length > 0 && present.length === (selectedSection === 'all' ? enrolledStudents.length : enrolledStudents.filter(s => s.division === selectedSection).length)) ? (
                        <p>All students were present on this day.</p>
                    ) : (enrolledStudents.length === 0) ? (
                        <p>No students are enrolled in the system.</p>
                    ) : (isPast(selectedDate) && enrolledStudents.length > 0 && present.length === 0) ? (
                        <p>All students were absent on this day.</p>
                    ) : (
                        <p>All students are present.</p>
                    )
                    }
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
