"use client";

import { useState } from "react";
import { buttonClasses } from "@/lib/ui";

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className={buttonClasses("secondary")}
    >
      {loading ? "Logging out…" : "Log out"}
    </button>
  );
}
