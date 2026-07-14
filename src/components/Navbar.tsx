import Link from "next/link";
import { getSession, isAdminUserId, type SessionUser } from "@/lib/session";
import { buttonClasses } from "@/lib/ui";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
  // Swallow session errors here (e.g. a misconfigured SESSION_SECRET, or this
  // component rendering on a build-time-only route like /_not-found) so a nav
  // bar issue never takes down the whole layout — worst case it just shows
  // the logged-out state.
  let user: SessionUser | undefined;
  try {
    const session = await getSession();
    user = session.user;
  } catch (error) {
    console.error("Failed to read session in Navbar:", error);
  }

  return (
    <header className="flex items-center justify-between border-b border-black/[.08] px-6 py-4 dark:border-white/[.145]">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        Super Hack Club Bros
      </Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/submit" className="hover:underline">
          Submit a project
        </Link>
        {user && isAdminUserId(user.id) && (
          <Link href="/admin" className="hover:underline">
            Admin
          </Link>
        )}
        {user ? (
          <>
            <span className="text-zinc-600 dark:text-zinc-400">
              {user.name}
            </span>
            <LogoutButton />
          </>
        ) : (
          <a href="/api/auth/login" className={buttonClasses("primary")}>
            Login with Hack Club
          </a>
        )}
      </nav>
    </header>
  );
}
