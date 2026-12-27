"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isPortalLogin, PORTAL_HOME_URL } from "@/config/loginMode";
import Spinner from "@/components/ui/common/Spinner";

// The bare address: your own dashboard if signed in, otherwise wherever signing in happens.
export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) router.replace(user.home);
    else if (isPortalLogin) window.location.replace(PORTAL_HOME_URL);
    else router.replace("/Login");
  }, [user, loading, router]);

  return <Spinner />;
}
