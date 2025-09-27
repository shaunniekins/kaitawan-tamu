"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Ident() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/ident/signin");
  }, [router]);

  return null;
}
