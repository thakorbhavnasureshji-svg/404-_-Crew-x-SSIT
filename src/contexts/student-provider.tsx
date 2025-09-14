'use client';

import type { Student } from '@/types';
import React, { createContext, useState, ReactNode, useEffect } from 'react';

const isBrowser = typeof window !== 'undefined';

interface StudentContextType {
  enrolledStudents: Student[];
  presentStudents: Student[];
  absentStudents: Student[];
  addEnrolledStudent: (student: Omit<Student, 'id'>) => void;
  addPresentStudent: (student: Student) => void;
  setAbsentStudents: (students: Student[]) => void;
}

export const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function StudentProvider({ children }: { children: ReactNode }) {
  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>(() => {
    if (!isBrowser) return [];
    const savedStudents = localStorage.getItem('enrolledStudents');
    return savedStudents ? JSON.parse(savedStudents) : [];
  });
  
  const [presentStudents, setPresentStudents] = useState<Student[]>([]);
  const [absentStudents, setAbsentStudents] = useState<Student[]>([]);

  useEffect(() => {
    if (isBrowser) {
      localStorage.setItem('enrolledStudents', JSON.stringify(enrolledStudents));
    }
  }, [enrolledStudents]);

  const addEnrolledStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent = { ...studentData, id: crypto.randomUUID() };
    setEnrolledStudents((prev) => [...prev, newStudent]);
  };

  const addPresentStudent = (student: Student) => {
    setPresentStudents((prev) => {
      if (prev.find((s) => s.id === student.id)) {
        return prev;
      }
      return [...prev, student];
    });
    setAbsentStudents((prev) => prev.filter((s) => s.id !== student.id));
  };

  const value = { enrolledStudents, presentStudents, absentStudents, addEnrolledStudent, addPresentStudent, setAbsentStudents };

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}
