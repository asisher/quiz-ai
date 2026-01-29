"use client";

import { useEffect, useState, Suspense } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter, useSearchParams } from "next/navigation";

export const dynamic = 'force-dynamic';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [msg, setMsg] = useState("Signing you in...");

  useEffect(() => {
    (async () => {
      // Check if this is a password recovery
      const type = searchParams.get("type");
      
      if (type === "recovery") {
        setMsg("Redirecting to password reset...");
        router.push("/auth/reset-password");
        return;
      }

      // Handles both code flow and hash tokens depending on settings
      await supabase.auth.getSession();
      // clean and go to dashboard/new quiz
      window.location.replace("/quiz/new");
    })().catch((e) => setMsg(`Error: ${String(e)}`));
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-lg text-gray-900">{msg}</div>
    </div>
  );
}

export default function AuthCallback() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-900">Loading...</div>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
}
