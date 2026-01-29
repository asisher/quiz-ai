"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if user has a valid session from the reset link
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login");
      }
    });
  }, [router]);

  async function handleResetPassword() {
    if (!newPassword || !confirmPassword) {
      setMsg("Please fill in both fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMsg("Passwords don't match");
      return;
    }

    if (newPassword.length < 6) {
      setMsg("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setMsg(`Error: ${error.message}`);
      } else {
        setMsg("Password updated successfully! Redirecting...");
        setTimeout(() => {
          router.push("/");
        }, 2000);
      }
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white rounded-lg p-8 shadow-sm space-y-4 border border-gray-300">
          <h1 className="text-2xl font-bold text-gray-900">Set New Password</h1>
          <p className="text-sm text-gray-600">
            Enter your new password below.
          </p>

          <input
            type="password"
            className="w-full border border-gray-300 rounded-lg p-3 text-black bg-white focus:outline-none focus:border-blue-500"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <input
            type="password"
            className="w-full border border-gray-300 rounded-lg p-3 text-black bg-white focus:outline-none focus:border-blue-500"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleResetPassword()}
          />

          <button
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition duration-200"
            onClick={handleResetPassword}
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Password"}
          </button>

          {msg && (
            <div
              className={`text-sm p-3 rounded-lg ${
                msg.includes("Error") || msg.includes("don't match") || msg.includes("fill in")
                  ? "bg-red-50 text-red-600"
                  : "bg-green-50 text-green-600"
              }`}
            >
              {msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
