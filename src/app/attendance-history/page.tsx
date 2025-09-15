// src/app/attendance-history/page.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useStudents } from '@/hooks/use-students';
import type { Student } from '@/types';
import { useIsClient } from '@/hooks/use-is-client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format, getYear, getMonth, setYear, setMonth } from 'date-fns';
import { UserCheck, UserX, CalendarDays } from 'lucide-react';

export default function AttendanceHistoryPage() {
  const { getAttendanceForDate, enrolledStudents } = useStudents();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [presentStudents, setPresentStudents] = useState<Student[]>([]);
  const [absentStudents, setAbsentStudents] = useState<Student[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const isClient = useIsClient();

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const updateAttendanceLists = useCallback(() => {
    if (date && isClient) {
      const record = getAttendanceForDate(date);
      let present = record?.present || [];
      let absent = record?.absent || [];

      if (selectedSection !== 'all') {
        present = present.filter(s => s.division === selectedSection);
        absent = absent.filter(s => s.division === selectedSection);
      }
      
      setPresentStudents(present);
      setAbsentStudents(absent);

    }
  }, [date, isClient, getAttendanceForDate, selectedSection]);

  useEffect(() => {
    updateAttendanceLists();
  }, [updateAttendanceLists]);

  const sections = useMemo(() => {
    if (!isClient) return [];
    const allSections = new Set(enrolledStudents.map(s => s.division));
    return ['all', ...Array.from(allSections)];
  }, [enrolledStudents, isClient]);

  const years = useMemo(() => {
    const currentYear = getYear(new Date());
    return Array.from({ length: 10 }, (_, i) => currentYear - i);
  }, []);

  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      value: i,
      label: format(new Date(2000, i), 'MMMM'),
    }));
  }, []);

  const handleYearChange = (year: string) => {
    if (date) {
      setDate(setYear(date, parseInt(year, 10)));
    }
  };

  const handleMonthChange = (month: string) => {
    if (date) {
      setDate(setMonth(date, parseInt(month, 10)));
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold font-headline flex items-center justify-center gap-3">
            <CalendarDays className="w-10 h-10"/>
            Attendance History
        </h1>
        <p className="text-muted-foreground">
          Review past attendance records.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Date</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                 <Select
                    value={String(getYear(date || new Date()))}
                    onValueChange={handleYearChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map(y => (
                        <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={String(getMonth(date || new Date()))}
                    onValueChange={handleMonthChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Month" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map(m => (
                        <SelectItem key={m.value} value={String(m.value)}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
              </div>
              <Calendar
                mode="single"
                selected={date}
                onSelect={handleDateSelect}
                className="rounded-md border"
                month={date}
                onMonthChange={month => setDate(month)}
              />
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle>Filter by Section</CardTitle>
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

        <div className="md:col-span-2 grid grid-rows-1 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck /> Present Students ({presentStudents.length})
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Date: {date ? format(date, 'PPP') : 'N/A'}
              </p>
            </CardHeader>
            <CardContent>
              {isClient ? (
                presentStudents.length > 0 ? (
                  <ul className="space-y-4 max-h-[400px] overflow-y-auto">
                    {presentStudents.map((student) => (
                      <li key={student.id} className="flex items-center space-x-4">
                        <Avatar>
                          <AvatarImage src={student.photoDataUri} alt={student.name} />
                          <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{student.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Roll No: {student.rollNumber}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No students were present.</p>
                )
              ) : (
                <p>Loading attendance...</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserX /> Absent Students ({absentStudents.length})
                </CardTitle>
            </CardHeader>
            <CardContent>
              {isClient ? (
                absentStudents.length > 0 ? (
                  <ul className="space-y-4 max-h-[400px] overflow-y-auto">
                    {absentStudents.map((student) => (
                      <li key={student.id} className="flex items-center space-x-4">
                        <Avatar>
                          <AvatarImage src={student.photoDataUri} alt={student.name} />
                          <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{student.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Roll No: {student.rollNumber}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No students were absent.</p>
                )
              ) : (
                <p>Loading attendance...</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
