"use client";

import dynamic from "next/dynamic";

// Shell shows the public introduction before loading this signed-in view.
const TodayPage = dynamic(() => import("@/components/exam-foundation").then(module => module.TodayPage));
export default TodayPage;
