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
  absentStudents: Student[];
  addEnrolledStudent: (student: Omit<Student, 'id'>) => void;
  addPresentStudent: (student: Student) => void;
  setAbsentStudents: (students: Student[]) => void;
  getAttendanceForDate: (date: Date) => AttendanceRecord | null;
}

export const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function StudentProvider({ children }: { children: ReactNode }) {
  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>([]);
  const [presentStudents, setPresentStudents] = useState<Student[]>([]);
  const [absentStudents, setAbsentStudents] = useState<Student[]>([]);

  const getAttendanceKey = (date: Date) => `attendance_${format(date, 'yyyy-MM-dd')}`;
  
  useEffect(() => {
    if (isBrowser) {
      // Clear all previous student and attendance data for a fresh start.
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('enrolledStudents') || key.startsWith('attendance_')) {
          localStorage.removeItem(key);
        }
      });
      setEnrolledStudents([]);
      setPresentStudents([]);
    }
  }, []);
  
  useEffect(() => {
    if (isBrowser) {
        if (enrolledStudents.length > 0) {
            localStorage.setItem('enrolledStudents', JSON.stringify(enrolledStudents));
        } else {
            // If there are no enrolled students, ensure localStorage is cleared
            localStorage.removeItem('enrolledStudents');
        }
    }
  }, [enrolledStudents]);

  useEffect(() => {
    if (isBrowser) {
      const todayKey = getAttendanceKey(new Date());
      const savedAttendance = localStorage.getItem(todayKey);
      if (savedAttendance) {
        const record: AttendanceRecord = JSON.parse(savedAttendance);
        setPresentStudents(record.present || []);
      } else {
        setPresentStudents([]);
      }
    }
  }, []);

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
      
      const allEnrolled = enrolledStudents;

      const newAbsentStudents = allEnrolled.filter((enrolledStudent: Student) => 
        !newPresentStudents.some(presentStudent => presentStudent.id === enrolledStudent.id)
      );

      if (isBrowser) {
        const attendanceRecord: AttendanceRecord = { present: newPresentStudents, absent: newAbsentStudents };
        localStorage.setItem(todayKey, JSON.stringify(attendanceRecord));
      }
      
      setAbsentStudents(newAbsentStudents);
      return newPresentStudents;
    });
  }, [enrolledStudents]);
  
  const getAttendanceForDate = useCallback((date: Date): AttendanceRecord | null => {
    if (!isBrowser) return null;
    const dateKey = getAttendanceKey(date);
    const savedData = localStorage.getItem(dateKey);
    if (savedData) {
      return JSON.parse(savedData) as AttendanceRecord;
    }
    return null;
  }, []);

  const value = { 
    enrolledStudents, 
    presentStudents, 
    absentStudents, 
    addEnrolledStudent, 
    addPresentStudent, 
    setAbsentStudents,
    getAttendanceForDate 
  };

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}
