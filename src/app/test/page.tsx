"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function TestPage() {
  const [msg, setMsg] = useState("Checking Supabase connection...");

  useEffect(() => {
    (async () => {
      const { error } = await supabase.auth.getSession();
      setMsg(error ? `❌ Error: ${error.message}` : "✅ Supabase connected!");
    })();
  }, []);

  return <div className="p-6 text-xl">{msg}</div>;
}
