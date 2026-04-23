/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";


import Image from "next/image";
import Link from "next/link";
import SignupForm from "./SignupForm";

const SignupComponent = () => {
  const handleSignup = (data: any) => {
    console.log("Signup data:", data);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          Create account
        </h2>
        <p className="text-muted-foreground font-medium">
          Fill in the details to get started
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
          Sign up with Google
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

      <SignupForm onSubmit={handleSignup} />

      <p className="text-center text-sm text-muted-foreground font-medium">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-white font-bold hover:text-[#f8a982] transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default SignupComponent;
