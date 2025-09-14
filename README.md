# SecureAttend: AI-Powered Attendance System

SecureAttend is a modern, AI-driven application designed to streamline the attendance process using real-time face recognition. Built with Next.js and powered by Google's Genkit, this system offers a secure and efficient way to manage student or employee attendance.

## Features

- **Real-time Face Recognition**: Mark attendance instantly using a live camera feed.
- **Liveness Detection**: Prevents users from fooling the system with static photos or videos.
- **Image-Assisted Enrollment**: Quickly enroll new students by extracting their details from document images.
- **Voice Feedback**: The system announces a student's name upon successful attendance marking for clear confirmation.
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

### Core Application Logic (`src/app`)

-   **`layout.tsx`**: Sets up the root HTML structure, including fonts and global providers (`StudentProvider`, `CameraProvider`).
-   **`page.tsx`**: The main page for marking attendance. It features the live camera feed, buttons to capture and verify attendance, and lists of present and absent students for the current day.
-   **`dashboard/page.tsx`**: The Admin Dashboard, which displays key analytics like total enrolled students, present/absent counts for the day, and a chart for weekly attendance trends.
-   **`enroll/page.tsx`**: A form for adding new students. It supports both manual data entry and AI-powered data extraction from a document photo.
-   **`enrolled-students/page.tsx`**: Displays a gallery of all students currently enrolled in the system, showing their photo, name, and other details.
-   **`attendance-history/page.tsx`**: Allows users to select a date from a calendar to view a historical record of present and absent students for that day.

### AI Flows (`src/ai/flows`)

This directory contains the server-side Genkit flows that power the app's AI features.

-   **`real-time-face-recognition-attendance.ts`**: The core AI flow for attendance. It takes a captured camera image and a list of enrolled students. It performs liveness detection and compares the captured face against the enrolled students' photos to find a match.
-   **`image-assisted-enrollment.ts`**: This flow powers the "Scan Document" feature. It takes an image of a student document and uses a multimodal AI model to extract text fields like `name`, `department`, and `rollNumber`.
-   **`text-to-speech.ts`**: Converts a given text string into audible speech. This is used to provide voice feedback when a student's attendance is marked successfully.

### State Management (`src/contexts`)

The application uses React's Context API for managing global state, avoiding the need for a more complex state management library.

-   **`camera-provider.tsx`**: Manages access to the device's camera. It requests permission, handles the media stream, and provides the video feed to any component that needs it.
-   **`student-provider.tsx`**: The main data hub for the application. It manages the list of `enrolledStudents` and the daily `presentStudents` and `absentStudents`. All data is persisted in the browser's `localStorage`.

### UI and Components (`src/components`)

-   **`app-layout.tsx`**: Defines the primary UI structure, including the persistent sidebar for navigation and the main content area where the pages are rendered.
-   **`ui/`**: This directory holds all the UI components (like `Button`, `Card`, `Calendar`, etc.) provided by ShadCN UI. They are highly customizable and form the building blocks of the application's interface.

## How It Works

1.  **Enrollment**: An admin enrolls a new student via the "Enroll Student" page. They can fill out the form manually or scan a document to have the AI pre-fill the fields. A photo of the student is required. All data is saved to the browser's `localStorage`.
2.  **Attendance Marking**: On the homepage, the user points the camera at a student. Pressing "Mark My Attendance" captures a frame from the video feed.
3.  **AI Recognition**: The captured image is sent to the `realTimeFaceRecognitionAttendance` Genkit flow. The AI model checks for liveness and compares the face to the photos of all enrolled students.
4.  **Confirmation**:
    -   If a match is found, the student is added to the "Present Students" list for the day. A toast notification appears, and the system speaks a welcome message.
    -   If no match is found or the liveness check fails, a descriptive error message is shown.
5.  **History and Analytics**: The "Attendance History" page can be used to review past records, and the "Dashboard" provides a visual summary of attendance data.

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
