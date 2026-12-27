"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

// Auth lives in localStorage, so the shell renders client-side only (ssr:false)
// to avoid a hydration mismatch — same approach as the Payroll project.
const ProtectedLayout = dynamic(() => import("./ProtectedLayout"), { ssr: false });

export default function ProtectedLayoutWrapper({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center text-[#3482AE]">
          Loading…
        </div>
      }
    >
      <ProtectedLayout>{children}</ProtectedLayout>
    </Suspense>
  );
}
