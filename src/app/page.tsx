import Link from "next/link";
import { getSession } from "@/lib/session";
import { buttonClasses } from "@/lib/ui";

// Reads the session cookie per-request, so this can't be statically prerendered.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const session = await getSession();
  const user = session.user;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-6 py-24 text-center dark:bg-black">
      {error && (
        <p className="max-w-md rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          Login failed: {error.replaceAll("_", " ")}
        </p>
      )}
      <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-black dark:text-zinc-50">
        Show off what you built at Hack Club.
      </h1>
      <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        Submit your project, get it reviewed, and see it featured once
        approved.
      </p>
      {user ? (
        <Link href="/submit" className={buttonClasses("primary")}>
          Submit a project
        </Link>
      ) : (
        <a href="/api/auth/login" className={buttonClasses("primary")}>
          Login with Hack Club
        </a>
      )}
    </main>
  );
}
