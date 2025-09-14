'use server';
/**
 * @fileOverview A real-time face recognition attendance flow.
 *
 * - realTimeFaceRecognitionAttendance - A function that handles the real-time face recognition attendance process.
 * - RealTimeFaceRecognitionAttendanceInput - The input type for the realTimeFaceRecognitionAttendance function.
 * - RealTimeFaceRecognitionAttendanceOutput - The return type for the realTimeFaceRecognitionAttendance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnrolledStudentSchema = z.object({
  name: z.string().describe('The name of the student.'),
  rollNumber: z.string().describe('The roll number of the student.'),
  photoDataUri: z
    .string()
    .describe(
      'A photo of the student, as a data URI.'
    ),
});

const RealTimeFaceRecognitionAttendanceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a face captured from the device's camera, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  enrolledStudents: z.array(EnrolledStudentSchema).describe("A list of currently enrolled students.")
});
export type RealTimeFaceRecognitionAttendanceInput = z.infer<typeof RealTimeFaceRecognitionAttendanceInputSchema>;

const RealTimeFaceRecognitionAttendanceOutputSchema = z.object({
  studentName: z.string().describe('The name of the student recognized in the photo, or null if no student is recognized.').nullable(),
  rollNumber: z.string().describe('The roll number of the student recognized in the photo, or null if no student is recognized.').nullable(),
  isRecognized: z.boolean().describe('Whether or not a student was recognized in the image.'),
  isLivenessFail: z.boolean().describe('Whether the check for a live person failed.').default(false),
  livenessFailReason: z.string().describe('The reason why liveness check failed.').optional(),
});
export type RealTimeFaceRecognitionAttendanceOutput = z.infer<typeof RealTimeFaceRecognitionAttendanceOutputSchema>;

export async function realTimeFaceRecognitionAttendance(input: RealTimeFaceRecognitionAttendanceInput): Promise<RealTimeFaceRecognitionAttendanceOutput> {
  return realTimeFaceRecognitionAttendanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realTimeFaceRecognitionAttendancePrompt',
  input: {schema: RealTimeFaceRecognitionAttendanceInputSchema},
  output: {schema: RealTimeFaceRecognitionAttendanceOutputSchema},
  prompt: `You are an AI attendance tracker. Your task is to identify if the person in the live camera image matches any of the enrolled students.

  Enrolled Students:
  {{#each enrolledStudents}}
  - Name: {{this.name}}, Roll Number: {{this.rollNumber}}, Photo: {{media url=this.photoDataUri}}
  {{/each}}

  Now, look at this live image captured from the camera:
  Image: {{media url=photoDataUri}}

  First, verify that the image contains a live person and not a photo of a person (e.g., on a phone screen). If you detect it's not a live person, set 'isLivenessFail' to true and provide a reason in 'livenessFailReason'. In this case, 'isRecognized' should be false.

  If it is a live person, compare the person in the camera image with the photos of the enrolled students. If you find a match, provide the student's name and roll number and set 'isRecognized' to true.

  If no match is found for a live person, return null for studentName and rollNumber, and set 'isRecognized' to false. Only identify students from the enrolled list.
  `,
});

const realTimeFaceRecognitionAttendanceFlow = ai.defineFlow(
  {
    name: 'realTimeFaceRecognitionAttendanceFlow',
    inputSchema: RealTimeFaceRecognitionAttendanceInputSchema,
    outputSchema: RealTimeFaceRecognitionAttendanceOutputSchema,
  },
  async input => {
    if (input.enrolledStudents.length === 0) {
      return {
        studentName: null,
        rollNumber: null,
        isRecognized: false,
        isLivenessFail: false,
      };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
