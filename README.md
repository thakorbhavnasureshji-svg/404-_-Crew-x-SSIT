# SecureAttend: AI-Powered Attendance System

SecureAttend is a modern, AI-driven application designed to streamline the attendance process using real-time face recognition. Built with Next.js and powered by Google's Genkit, this system offers a secure and efficient way to manage student or employee attendance.

## Features

- **Real-time Face Recognition**: Mark attendance instantly using a live camera feed.
- **Liveness Detection**: Prevents users from fooling the system with static photos or videos.
- **Image-Assisted Enrollment**: Quickly enroll new students by extracting their details from document images.
- **Admin Dashboard**: An analytics dashboard provides a high-level overview of attendance, including total students, present/absent counts, and attendance rates.
- **Attendance History**: A calendar-based view allows administrators to review attendance records for any past date.
- **Centralized Student Management**: Easily view and manage all enrolled students.
- **Client-Side Storage**: All student and attendance data is stored locally in the user's browser, ensuring privacy and data separation between users.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **AI/Generative AI**: [Firebase Genkit](https://firebase.google.com/docs/genkit) with Google AI models.
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/guide/packages/lucide-react)
- **State Management**: React Context API

## Project Structure Walkthrough

This section provides a detailed breakdown of the entire codebase, explaining the purpose of each file and directory.

```
/
├── src/
│   ├── app/                    # Next.js App Router: Pages and layouts
│   │   ├── dashboard/          # Admin Dashboard page
│   │   ├── enroll/             # New student enrollment page
│   │   ├── enrolled-students/  # Page to display all enrolled students
│   │   ├── attendance-history/ # Page to view past attendance records
│   │   ├── layout.tsx          # Root layout for the entire application
│   │   └── page.tsx            # The main attendance marking page (homepage)
│   │
│   ├── ai/                     # Genkit AI flows and configuration
│   │   ├── flows/              # Directory for all AI-powered workflows
│   │   │   ├── image-assisted-enrollment.ts
│   │   │   ├── real-time-face-recognition-attendance.ts
│   │   │   └── text-to-speech.ts
│   │   └── genkit.ts           # Genkit initialization and configuration
│   │
│   ├── components/             # Reusable React components
│   │   ├── ui/                 # ShadCN UI components
│   │   └── app-layout.tsx      # Main application layout with sidebar navigation
│   │
│   ├── contexts/               # React Context providers for global state
│   │   ├── camera-provider.tsx # Manages camera access and stream
│   │   └── student-provider.tsx# Manages student and attendance data
│   │
│   ├── hooks/                  # Custom React hooks for shared logic
│   │   ├── use-camera.ts       # Hook to access camera context
│   │   ├── use-is-client.ts    # Hook to check if code is running on the client
│   │   ├── use-students.ts     # Hook to access student/attendance context
│   │   └── use-toast.ts        # Hook for displaying toast notifications
│   │
│   ├── lib/                    # Utility functions and library configurations
│   │   ├── placeholder-images.json # Data for placeholder images
│   │   └── utils.ts            # Utility functions (e.g., `cn` for Tailwind)
│   │
│   └── types/                  # TypeScript type definitions
│       └── index.ts            # Defines core types like `Student`
│
├── public/                     # Static assets (images, fonts, etc.)
│
└── package.json                # Project dependencies and scripts
```

## Backend Logic (AI Flows)

In a Next.js application like this one, the "backend" logic is handled by server-side code that runs in a Node.js environment, separate from the user's browser. In SecureAttend, all backend intelligence is powered by **Genkit AI flows**.

These flows are TypeScript files located in the `src/ai/flows/` directory. They are designed as self-contained, server-side functions that can be called directly from our frontend components (thanks to Next.js Server Actions).

Here’s a breakdown of each backend flow:

### 1. `real-time-face-recognition-attendance.ts`

-   **Purpose**: This is the most critical backend component. It handles the core task of identifying a student from a camera image and marking their attendance.
-   **How it Works**:
    1.  It receives a live camera image (`photoDataUri`) and the list of all `enrolledStudents` from the frontend.
    2.  It uses a powerful multimodal AI model to perform two key checks:
        -   **Liveness Check**: It first verifies if the image contains a real, live person, not just a static photo (e.g., a picture on a phone). This prevents basic forms of cheating.
        -   **Face Recognition**: If the liveness check passes, the model compares the face in the camera image against the profile photos of all enrolled students.
    3.  It returns a structured object indicating whether a student was recognized, if the liveness check failed, and the matched student's details (`studentName`, `rollNumber`).

### 2. `image-assisted-enrollment.ts`

-   **Purpose**: This flow powers the "Scan Document" feature on the enrollment page, making it faster to add new students.
-   **How it Works**:
    1.  It receives an image of a student's ID card or document (`photoDataUri`).
    2.  It uses a multimodal AI model to "read" the image and extract key text fields: `name`, `department`, `division`, and `rollNumber`.
    3.  It returns the extracted information as a structured JSON object, which the frontend then uses to pre-fill the enrollment form.

### 3. `text-to-speech.ts`

-   **Purpose**: This flow provides auditory feedback to the user, enhancing the user experience.
-   **How it Works**:
    1.  It receives a simple text string (e.g., "Welcome, John Doe!").
    2.  It calls a specialized text-to-speech AI model to convert that string into audio.
    3.  It returns the audio as a `base64`-encoded data URI, which can be played directly in the browser using the `<audio>` HTML element.

### How Frontend and Backend Communicate

The frontend pages (located in `src/app/`) call these backend flows as if they were regular TypeScript functions. For example, on the main attendance page (`src/app/page.tsx`), the `handleMarkAttendance` function directly `await`s the result from `realTimeFaceRecognitionAttendance(...)`.

This seamless integration is made possible by the `'use server';` directive at the top of each flow file, which tells Next.js to treat these functions as server-side actions that can be securely called from client components.

## Getting Started

To run this project locally, follow these steps:

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Set up Environment Variables**:
    Create a `.env` file in the root of the project and add your Google AI API key:
    ```
    GEMINI_API_KEY=your_google_ai_api_key_here
    ```
3.  **Run Genkit and the Dev Server**:
    You need to run two processes in separate terminals.

    -   **Terminal 1 (Genkit)**: Start the Genkit AI flows.
        ```bash
        npm run genkit:watch
        ```
    -   **Terminal 2 (Next.js)**: Start the Next.js development server.
        ```bash
        npm run dev
        ```
4.  **Open the App**:
    Navigate to `http://localhost:9002` in your browser to use the application.
