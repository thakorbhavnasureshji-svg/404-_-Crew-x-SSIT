'use client';

import type { Student } from '@/types';
import { format } from 'date-fns';
import React, { createContext, useState, ReactNode, useEffect, useCallback } from 'react';

const isBrowser = typeof window !== 'undefined';

interface AttendanceRecord {
  present: Student[];
  absent: Student[];
}

interface StudentContextType {
  enrolledStudents: Student[];
  presentStudents: Student[];
  addEnrolledStudent: (student: Omit<Student, 'id'>) => void;
  addPresentStudent: (student: Student) => void;
  getAttendanceForDate: (date: Date) => AttendanceRecord | null;
}

export const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function StudentProvider({ children }: { children: ReactNode }) {
  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>(() => {
    if (!isBrowser) return [];
    const saved = localStorage.getItem('enrolledStudents');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [presentStudents, setPresentStudents] = useState<Student[]>(() => {
    if (!isBrowser) return [];
    const todayKey = getAttendanceKey(new Date());
    const saved = localStorage.getItem(todayKey);
    if (saved) {
      const record: AttendanceRecord = JSON.parse(saved);
      return record.present || [];
    }
    return [];
  });

  const getAttendanceKey = (date: Date) => `attendance_${format(date, 'yyyy-MM-dd')}`;

  useEffect(() => {
    if (isBrowser) {
        // Expose state to window for access in page.tsx
        (window as any).__student_context_state = { presentStudents };
    }
  }, [presentStudents]);
  
  useEffect(() => {
    if (isBrowser) {
      localStorage.setItem('enrolledStudents', JSON.stringify(enrolledStudents));
    }
  }, [enrolledStudents]);


  const addEnrolledStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent = { ...studentData, id: crypto.randomUUID() };
    setEnrolledStudents((prev) => [...prev, newStudent]);
  };

  const addPresentStudent = useCallback((student: Student) => {
    const today = new Date();
    const todayKey = getAttendanceKey(today);

    setPresentStudents((prev) => {
      const isAlreadyPresent = prev.some((s) => s.id === student.id);
      if (isAlreadyPresent) return prev;
      
      const newPresentStudents = [...prev, student];
      
      const allEnrolled = JSON.parse(localStorage.getItem('enrolledStudents') || '[]') as Student[];

      const newAbsentStudents = allEnrolled.filter((enrolledStudent: Student) => 
        !newPresentStudents.some(presentStudent => presentStudent.id === enrolledStudent.id)
      );

      if (isBrowser) {
        const attendanceRecord: AttendanceRecord = { present: newPresentStudents, absent: newAbsentStudents };
        localStorage.setItem(todayKey, JSON.stringify(attendanceRecord));
      }
      
      return newPresentStudents;
    });
  }, []);
  
  const getAttendanceForDate = useCallback((date: Date): AttendanceRecord | null => {
    if (!isBrowser) return null;
    const dateKey = getAttendanceKey(date);
    const savedData = localStorage.getItem(dateKey);
    if (savedData) {
      return JSON.parse(savedData) as AttendanceRecord;
    }
    const allEnrolled = JSON.parse(localStorage.getItem('enrolledStudents') || '[]') as Student[];
    return { present: [], absent: allEnrolled };
  }, []);

  const value = { 
    enrolledStudents, 
    presentStudents, 
    addEnrolledStudent, 
    addPresentStudent, 
    getAttendanceForDate 
  };

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}
