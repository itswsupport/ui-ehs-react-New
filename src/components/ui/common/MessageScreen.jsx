"use client";

import { isPortalLogin, PORTAL_HOME_URL } from "@/config/loginMode";
import { withBasePath } from "@/lib/basePath";

/** Full-screen card for "you could not get in", with the way back out. */
export default function MessageScreen({ title, message }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-[#3482AE] to-[#1a5276] p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow-2xl">
        <h1 className="text-xl font-bold text-[#3482AE]">{title}</h1>
        <p className="mt-3 text-sm text-gray-600">{message}</p>
        <a
          href={isPortalLogin ? PORTAL_HOME_URL : withBasePath("/Login")}
          className="mt-6 inline-block rounded bg-[#3482AE] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a6d8f]"
        >
          {isPortalLogin ? "BACK TO PORTAL" : "BACK TO LOGIN"}
        </a>
      </div>
    </div>
  );
}
