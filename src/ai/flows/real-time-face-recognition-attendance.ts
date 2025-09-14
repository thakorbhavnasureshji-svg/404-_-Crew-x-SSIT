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

const RealTimeFaceRecognitionAttendanceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a face captured from the device's camera, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RealTimeFaceRecognitionAttendanceInput = z.infer<typeof RealTimeFaceRecognitionAttendanceInputSchema>;

const RealTimeFaceRecognitionAttendanceOutputSchema = z.object({
  studentName: z.string().describe('The name of the student recognized in the photo, or null if no student is recognized.'),
  rollNumber: z.string().describe('The roll number of the student recognized in the photo, or null if no student is recognized.'),
  isRecognized: z.boolean().describe('Whether or not a student was recognized in the image.'),
});
export type RealTimeFaceRecognitionAttendanceOutput = z.infer<typeof RealTimeFaceRecognitionAttendanceOutputSchema>;

export async function realTimeFaceRecognitionAttendance(input: RealTimeFaceRecognitionAttendanceInput): Promise<RealTimeFaceRecognitionAttendanceOutput> {
  return realTimeFaceRecognitionAttendanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realTimeFaceRecognitionAttendancePrompt',
  input: {schema: RealTimeFaceRecognitionAttendanceInputSchema},
  output: {schema: RealTimeFaceRecognitionAttendanceOutputSchema},
  prompt: `You are an AI attendance tracker that takes in an image and tries to identify the person in the image.

  Based on the image, determine if a student is present and extract their name and roll number. If no student is recognized, return null values for studentName and rollNumber, and set isRecognized to false.

  Image: {{media url=photoDataUri}}
  `,
});

const realTimeFaceRecognitionAttendanceFlow = ai.defineFlow(
  {
    name: 'realTimeFaceRecognitionAttendanceFlow',
    inputSchema: RealTimeFaceRecognitionAttendanceInputSchema,
    outputSchema: RealTimeFaceRecognitionAttendanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
