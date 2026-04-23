/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import LoginForm from "./LoginForm";

const LoginComponent = () => {
  const handleLogin = (data: any) => {
    console.log("Login data:", data);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          Welcome back
        </h2>
        <p className="text-muted-foreground font-medium">
          Enter your credentials to access your account
        </p>
      </div>

      <div className="space-y-4">
        <button
          className="w-full h-12 flex items-center justify-center gap-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all font-bold text-white group outline-none focus:ring-2 focus:ring-white/20"
        >
          <div className="relative w-5 h-5 transition-transform group-active:scale-95">
            <Image
              src="/assets/google.png"
              alt="Google"
              fill
              className="object-contain"
            />
          </div>
          Log in with Google
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/5"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0e0e0d] px-4 text-muted-foreground font-bold tracking-wider">
              Or continue with
            </span>
          </div>
        </div>
      </div>

      <LoginForm onSubmit={handleLogin} />

      <p className="text-center text-sm text-muted-foreground font-medium">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-white font-bold hover:text-[#f8a982] transition-colors"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
};

export default LoginComponent;
