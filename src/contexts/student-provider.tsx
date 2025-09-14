'use client';

import type { Student } from '@/types';
import React, { createContext, useState, ReactNode } from 'react';

const mockStudents: Student[] = [];

interface StudentContextType {
  enrolledStudents: Student[];
  presentStudents: Student[];
  addEnrolledStudent: (student: Omit<Student, 'id'>) => void;
  addPresentStudent: (student: Student) => void;
}

export const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function StudentProvider({ children }: { children: ReactNode }) {
  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>(mockStudents);
  const [presentStudents, setPresentStudents] = useState<Student[]>([]);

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
  };
  
  const value = { enrolledStudents, presentStudents, addEnrolledStudent, addPresentStudent };

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}
