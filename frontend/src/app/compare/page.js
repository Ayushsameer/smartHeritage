"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CompareRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/saved-sites");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#111215] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#D85A25]/10 border border-[#D85A25]/30 flex items-center justify-center text-[#D85A25] mb-4 animate-pulse">
        <Sparkles className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-serif font-bold text-white mb-2">
        Destination Comparison Has Moved
      </h1>
      <p className="text-zinc-400 max-w-md mb-6 text-sm">
        Heritage comparison is now seamlessly integrated into your <strong>Saved Destinations</strong> with category-wise discovery and smart evaluations. Redirecting you now...
      </p>
      <Link
        href="/saved-sites"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D85A25] to-[#B34515] text-white text-sm font-semibold hover:brightness-110 transition-all shadow-lg shadow-[#D85A25]/20"
      >
        Go to Saved Destinations <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
