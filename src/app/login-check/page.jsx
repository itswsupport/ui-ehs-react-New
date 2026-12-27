"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import MessageScreen from "@/components/ui/common/MessageScreen";
import Spinner from "@/components/ui/common/Spinner";
import { alertWarningList } from "@/lib/alerts";

// Portal hand-off: /login-check?emp_code=..&emp_pass=..
export default function LoginCheck() {
  const params = useSearchParams();
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState(null);
  const attempted = useRef(false); // effects run twice in development

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    login(params.get("emp_code"), params.get("emp_pass"))
      // replace(), so the address carrying the password does not stay in history.
      .then((path) => router.replace(path))
      .catch((e) => {
        setError({ noAccess: Boolean(e?.noAccess), message: e?.message || "Sign-in failed." });
        // No Login Access row: the same warning popup as the login page, asking for a ticket.
        if (e?.noAccess) alertWarningList("Access Not Given", String(e.message).split("\n"));
      });
  }, [params, login, router]);

  return error ? (
    <MessageScreen
      title={error.noAccess ? "Access Not Given" : "Sign-in failed"}
      message={error.message}
    />
  ) : (
    <Spinner text="Checking login…" />
  );
}
