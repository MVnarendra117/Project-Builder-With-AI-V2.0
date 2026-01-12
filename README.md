DevArchitect - Project Builder

DevArchitect is an AI-powered platform designed to help engineering students, developers, and hobbyists bridge the gap between theoretical knowledge and real-world engineering. By generating comprehensive technical specifications, it enables users to build high-impact, portfolio-worthy applications.

🆕 Recent Updates (January 2026)

I have recently implemented major architectural upgrades to transform this into a production-ready application:

   Integrated Firebase Backend: Moved from local state to cloud-based persistence using Firestore.

   Added User Authentication: Secure login/signup flow to protect user-generated project history.

   Security Hardening: Migrated all API keys to environment variables and implemented singleton patterns for Firebase services.

   Analytics Integration: Added tracking to understand user interactions and improve AI prompt engineering.

🚀 The Mission

Many aspiring engineers struggle with the "What should I build?" problem. Simple To-Do lists or weather apps don't demonstrate the complexity required for senior roles.

DevArchitect acts as a virtual Senior Principal Architect. It generates:

   Real-world problem statements.

   Full technical architectures.

   Security and risk analyses.

   Step-by-step implementation roadmaps.

✨ Key Features

   AI-Powered Ideation: Utilizes Google's Gemini 1.5 Flash model to generate unique, high-fidelity project specifications.

   Firebase Persistence:

   User Authentication: Secure sign-in to keep your project architectures private.

   Cloud Storage: All generated projects are saved to Firestore, allowing you to access your history from any device.

   Domain Specific: Tailored suggestions for industries like FinTech, Healthcare, AI/ML, DevOps, and more.

   PDF Export: Built-in "Print to PDF" functionality to save specifications as professional documents.

   Responsive Design: A modern glassmorphism-inspired UI built for both desktop and mobile.

🛠️ Technology Stack

   Frontend: React 19, TypeScript, Vite

   Styling: Pure CSS3 (Custom Variables, Glassmorphism)

   AI Engine: Google GenAI SDK

   Backend: Firebase (Auth & Firestore)

   Icons: Lucide React

📂 Project Structure

    ├── src/
    │   ├── components/
    │   │   ├── LandingPage.tsx    # Hero section and feature overview
    │   │   ├── ProjectCard.tsx    # The detailed report display component
    │   │   └── ProjectForm.tsx    # User input for industry and complexity
    │   ├── services/
    │   │   ├── geminiService.ts   # AI logic for Google Gemini API
    │   │   └── firebase.ts        # Firebase initialization and service config
    │   ├── types.ts               # TypeScript interfaces
    │   ├── App.tsx                # Main application state and routing
    │   └── main.tsx               # Entry point
    ├── .env.local                 # Environment variables (Git-ignored)
    └── index.html                 # HTML shell

🔑 Setup & Environment Variables

To run this project locally, create a .env.local file in the root directory:
Code snippet

# Google Gemini API
VITE_GEMINI_API_KEY=your_gemini_key_here

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

🔒 Security & Privacy

   Client-Side Security: API keys are injected at build time and never hardcoded in the source.

   Data Isolation: Users can only view and edit their own generated projects via Firestore Security Rules.

   Singleton Service Pattern: Prevents memory leaks and multiple redundant connections to Firebase services.
