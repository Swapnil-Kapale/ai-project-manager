import Image from "next/image";
import Link from "next/link"; // Used for client-side navigation

export default function Home() {
  return (
    // 1. Full screen container with pure black background
    <div className="flex min-h-screen items-center justify-center bg-black font-sans">
      
      {/* 2. Main content centered */}
      <main className="flex w-full max-w-4xl flex-col items-center justify-center p-8 sm:p-16">
        
        {/* Logo/Branding */}
        <div className="flex items-center space-x-2 mb-10">
          {/* Icon and text color are light for contrast */}
          <svg className="h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="text-2xl font-bold text-zinc-50">Project Manager AI</span>
        </div>

        {/* Hero Text Section */}
        <div className="flex flex-col items-center gap-6 text-center">
          <h1 className="max-w-2xl text-5xl font-extrabold tracking-tight text-zinc-50 sm:text-6xl">
            Streamline Your Projects with AI
          </h1>
          <p className="max-w-2xl text-xl leading-relaxed text-zinc-400">
            Automate tasks, prioritize issues, and get instant project insights from your intelligent assistant.
          </p>
        </div>

        {/* CTA Buttons for Login/Register */}
        <div className="mt-10 flex flex-col gap-4 text-base font-medium sm:flex-row">
          
          {/* Login Button (Primary CTA) */}
          <Link
            href="/login" // 👈 Redirect to your login page
            className="flex h-12 w-64 items-center justify-center rounded-lg bg-indigo-500 px-8 text-lg text-white transition-colors shadow-lg shadow-indigo-500/50 hover:bg-indigo-600 sm:w-40"
          >
            Log In
          </Link>
          
          {/* Register Button (Secondary CTA) */}
          <Link
            href="/register" // 👈 Redirect to your registration page
            className="flex h-12 w-64 items-center justify-center rounded-lg border border-solid border-gray-700 bg-transparent px-8 text-lg text-zinc-50 transition-colors hover:bg-gray-800 sm:w-40"
          >
            Sign Up
          </Link>
        </div>
        
      </main>
      
      {/* Footer link */}
      <footer className="absolute bottom-6 text-sm text-gray-700">
         Powered by <a href="https://vercel.com" className="hover:text-gray-500 font-semibold" target="_blank" rel="noopener noreferrer">AWS</a>
      </footer>

    </div>
  );
}