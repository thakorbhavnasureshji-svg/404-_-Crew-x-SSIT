// src/ai/flows/image-assisted-enrollment.ts
'use server';

/**
 * @fileOverview Extracts student details from images of documents using Genkit.
 *
 * - extractStudentDetails - Extracts student information from an image.
 * - ExtractStudentDetailsInput - The input type for the extractStudentDetails function.
 * - ExtractStudentDetailsOutput - The return type for the extractStudentDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractStudentDetailsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a student document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractStudentDetailsInput = z.infer<typeof ExtractStudentDetailsInputSchema>;

const ExtractStudentDetailsOutputSchema = z.object({
  name: z.string().describe("The student's full name.").optional(),
  department: z.string().describe("The student's department.").optional(),
  division: z.string().describe("The student's division.").optional(),
  rollNumber: z.string().describe("The student's roll number.").optional(),
});
export type ExtractStudentDetailsOutput = z.infer<typeof ExtractStudentDetailsOutputSchema>;

export async function extractStudentDetails(input: ExtractStudentDetailsInput): Promise<ExtractStudentDetailsOutput> {
  return extractStudentDetailsFlow(input);
}

const extractStudentDetailsPrompt = ai.definePrompt({
  name: 'extractStudentDetailsPrompt',
  input: {schema: ExtractStudentDetailsInputSchema},
  output: {schema: ExtractStudentDetailsOutputSchema},
  prompt: `You are an expert data extraction specialist.

  Extract the following information from the student document image: name, department, division, and roll number. If any of the information is not present, leave the field blank.

  Image: {{media url=photoDataUri}}`,
});

const extractStudentDetailsFlow = ai.defineFlow(
  {
    name: 'extractStudentDetailsFlow',
    inputSchema: ExtractStudentDetailsInputSchema,
    outputSchema: ExtractStudentDetailsOutputSchema,
  },
  async input => {
    const {output} = await extractStudentDetailsPrompt(input);
    return output!;
  }
);
