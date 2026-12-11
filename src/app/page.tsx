"use client";

import dynamic from "next/dynamic";

const EntryPage = dynamic(() => import("@/components/exam-foundation").then(module => module.EntryPage));
export default EntryPage;
