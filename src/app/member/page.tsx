"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Member() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/member/explore");
  }, [router]);

  return null;
}
