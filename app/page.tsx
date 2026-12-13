"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getWeekId } from "@/lib/dates";

// Sends the visitor to this week's planner. It runs in the browser, not on
// the server, because "this week" depends on the visitor's own clock.
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace(`/planner/${getWeekId(new Date())}`);
  }, [router]);
  return <div className="h-dvh bg-paper-cream" />;
}
