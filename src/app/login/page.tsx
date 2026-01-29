"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleResetPassword() {
    if (!email) {
      setMsg("Please enter your email address");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
      });

      if (error) {
        setMsg(`Error: ${error.message}`);
      } else {
        setMsg("Password reset link sent! Check your email.");
      }
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleAuth() {
    if (!email || !password) {
      setMsg("Please enter both email and password");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          setMsg(`Error: ${error.message}`);
        } else if (data?.user?.identities?.length === 0) {
          setMsg("Error: This email is already registered. Please login instead.");
          setIsSignUp(false);
        } else {
          setMsg("Account created successfully! Logging you in...");
          // Automatically sign in after signup
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (signInError) {
            setMsg("Account created! Please log in.");
            setIsSignUp(false);
            setPassword("");
          } else {
            router.push("/");
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setMsg(`Error: ${error.message}`);
        } else {
          router.push("/");
        }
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
          <h1 className="text-2xl font-bold text-gray-900">
            {isForgotPassword ? "Reset Password" : isSignUp ? "Sign Up" : "Login"}
          </h1>
          
          {isForgotPassword ? (
            <>
              <p className="text-sm text-gray-600">
                Enter your email and we'll send you a link to reset your password.
              </p>
              <input
                type="email"
                className="w-full border border-gray-300 rounded-lg p-3 text-black bg-white focus:outline-none focus:border-blue-500"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition duration-200"
                onClick={handleResetPassword}
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
              <button
                className="w-full text-blue-600 hover:text-blue-700 font-semibold text-sm transition"
                onClick={() => {
                  setIsForgotPassword(false);
                  setMsg("");
                }}
              >
                Back to Login
              </button>
            </>
          ) : (
            <>
              <input
                type="email"
                className="w-full border border-gray-300 rounded-lg p-3 text-black bg-white focus:outline-none focus:border-blue-500"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              
              <input
                type="password"
                className="w-full border border-gray-300 rounded-lg p-3 text-black bg-white focus:outline-none focus:border-blue-500"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAuth()}
              />
              
              {!isSignUp && (
                <button
                  className="text-sm text-blue-600 hover:text-blue-700 font-semibold transition"
                  onClick={() => {
                    setIsForgotPassword(true);
                    setMsg("");
                  }}
                >
                  Forgot password?
                </button>
              )}
              
              <button
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition duration-200"
                onClick={handleAuth}
                disabled={loading}
              >
                {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Login"}
              </button>

              <button
                className="w-full text-blue-600 hover:text-blue-700 font-semibold text-sm transition"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setMsg("");
                }}
              >
                {isSignUp ? "Already have an account? Login" : "Don't have an account? Sign up"}
              </button>
            </>
          )}

          {msg && (
            <div className={`text-sm p-3 rounded-lg ${
              msg.includes("Error") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
            }`}>
              {msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
