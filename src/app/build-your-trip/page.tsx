import { DayBuilder } from "@/components/day-builder";
import { Suspense } from "react";
export const metadata = { title: "Build your trip" };
export default function Page() {
  return (
    <Suspense fallback={<div className="wrap section" aria-busy="true" />}>
      <DayBuilder />
    </Suspense>
  );
}
