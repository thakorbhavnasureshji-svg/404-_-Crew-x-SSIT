'use client';

import { extractStudentDetails } from '@/ai/flows/image-assisted-enrollment';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ScanLine, UserPlus, Image as ImageIcon } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useStudents } from '@/hooks/use-students';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  department: z.string().min(2, { message: 'Department is required.' }),
  division: z.string().min(1, { message: 'Division is required.' }),
  rollNumber: z.string().min(1, { message: 'Roll number is required.' }),
});

export default function EnrollPage() {
  const { toast } = useToast();
  const { addEnrolledStudent } = useStudents();
  const [isScanning, setIsScanning] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const scanInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      department: '',
      division: '',
      rollNumber: '',
    },
  });
  
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fileHandler: (file: File) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      fileHandler(file);
    }
  };

  const handlePhotoUpload = (file: File) => {
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleScanDocument = async (file: File) => {
    setIsScanning(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const photoDataUri = reader.result as string;
      try {
        const details = await extractStudentDetails({ photoDataUri });
        if (details.name) form.setValue('name', details.name);
        if (details.department) form.setValue('department', details.department);
        if (details.division) form.setValue('division', details.division);
        if (details.rollNumber) form.setValue('rollNumber', details.rollNumber);
        toast({
          title: 'Scan Successful',
          description: 'Student details extracted from the document.',
        });
      } catch (error) {
        console.error('Error scanning document:', error);
        toast({
          variant: 'destructive',
          title: 'Scan Failed',
          description: 'Could not extract details from the document.',
        });
      } finally {
        setIsScanning(false);
      }
    };
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!photoPreview) {
      toast({
        variant: 'destructive',
        title: 'Photo Required',
        description: 'Please upload a student photo.',
      });
      return;
    }
    
    addEnrolledStudent({ ...values, photoDataUri: photoPreview });
    
    toast({
      title: 'Enrollment Successful!',
      description: `${values.name} has been enrolled.`,
    });
    form.reset();
    setPhotoPreview(null);
    setPhotoFile(null);
  }

  return (
    <div className="container mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">Enroll New Student</h1>
        <p className="text-muted-foreground">
          Add a new student to the system manually or by scanning a document.
        </p>
      </div>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Student Information</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="flex items-center space-x-6">
                 <Avatar className="w-24 h-24">
                  <AvatarImage src={photoPreview || undefined} alt="Student photo"/>
                  <AvatarFallback className="text-3xl">
                    <ImageIcon/>
                  </AvatarFallback>
                </Avatar>
                <FormField
                  control={form.control}
                  name="photo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student Photo</FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, handlePhotoUpload)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Computer Science" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="division"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Division</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. A" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="rollNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Roll Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. CS101" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => scanInputRef.current?.click()}
                    disabled={isScanning}
                    className="w-full"
                >
                    {isScanning ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <ScanLine className="mr-2 h-4 w-4" />
                    )}
                    Scan Document
                </Button>
                <Input
                    type="file"
                    accept="image/*"
                    ref={scanInputRef}
                    className="hidden"
                    onChange={(e) => handleFileChange(e, handleScanDocument)}
                />
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Enroll Student
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
