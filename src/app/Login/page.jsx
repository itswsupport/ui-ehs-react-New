"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isPortalLogin, PORTAL_HOME_URL } from "@/config/loginMode";
import { alertError, alertRequired, alertWarningList } from "@/lib/alerts";
import { TextInput } from "@/components/ui/common/form";
import Spinner from "@/components/ui/common/Spinner";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [empCode, setEmpCode] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isPortalLogin) window.location.replace(PORTAL_HOME_URL);
  }, []);
  if (isPortalLogin) return <Spinner />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!empCode.trim()) return alertRequired("Please enter Employee Code.");
    setLoading(true);
    try {
      router.replace(await login(empCode.trim(), password));
    } catch (err) {
      // No Login Access row: a warning asking to raise a ticket, not an error.
      if (err?.noAccess) alertWarningList("Access Not Given", String(err.message).split("\n"));
      else alertError(err?.message);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-[#3482AE] to-[#1a5276] p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-[#3482AE]">REPL WORKPERMIT</h1>
          <p className="mt-1 text-sm text-gray-500">Work Permit System</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            id="emp_code"
            label="Employee Code"
            placeholder="Enter Employee Code"
            autoComplete="username"
            value={empCode}
            onChange={(e) => setEmpCode(e.target.value)}
          />
          <TextInput
            id="emp_pass"
            type="password"
            label="Password"
            placeholder="Enter Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-[#3482AE] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a6d8f] disabled:opacity-50"
          >
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>
      </div>
    </div>
  );
}
