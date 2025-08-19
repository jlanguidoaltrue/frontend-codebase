import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function OAuthCallback() {
  const router = useRouter();
  const [err, setErr] = useState("");

  useEffect(() => {
    try {
      const hash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : "";
      const params = new URLSearchParams(hash);
      const token = params.get("token");

      if (!token) throw new Error("Missing token in callback.");
      // Save token and clear the fragment so going 'Back' won’t reuse an old token
      localStorage.setItem("token", token);
      window.history.replaceState({}, "", "/dashboard");
      router.replace("/dashboard");
    } catch (e: any) {
      setErr(e.message || "OAuth error");
    }
  }, [router]);

  return <div>{err ? `OAuth error: ${err}` : "Signing you in…"}</div>;
}
