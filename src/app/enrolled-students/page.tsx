'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useStudents } from '@/hooks/use-students';
import { Users } from 'lucide-react';
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useIsClient } from '@/hooks/use-is-client';

export default function EnrolledStudentsPage() {
  const { enrolledStudents } = useStudents();
  const isClient = useIsClient();

  return (
    <div className="container mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline flex items-center justify-center gap-3">
          <Users className="w-10 h-10" /> Enrolled Students
        </h1>
        <p className="text-muted-foreground">
          A list of all students currently enrolled in the system.
        </p>
      </div>

      {!isClient ? (
        <div className="text-center text-muted-foreground py-12">
          <p className="text-lg">Loading students...</p>
        </div>
      ) : enrolledStudents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {enrolledStudents.map((student) => (
            <Card key={student.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-4 flex flex-col items-center text-center">
                <Avatar className="w-24 h-24 mb-4">
                  <AvatarImage src={student.photoDataUri} alt={student.name} />
                  <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <h2 className="text-lg font-semibold">{student.name}</h2>
                <p className="text-sm text-muted-foreground">
                  Roll No: {student.rollNumber}
                </p>
                <p className="text-sm text-muted-foreground">
                  {student.department}
                </p>
                 <p className="text-xs text-muted-foreground">
                  Division: {student.division}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground py-12">
          <p className="text-lg">No students have been enrolled yet.</p>
        </div>
      )}
    </div>
  );
}
