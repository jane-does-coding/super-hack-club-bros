import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import SubmitForm from "@/components/SubmitForm";

// Reads the session cookie per-request, so this can't be statically prerendered.
export const dynamic = "force-dynamic";

export default async function SubmitPage() {
  const session = await getSession();
  if (!session.user) {
    redirect("/api/auth/login");
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-16">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Submit a project
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Logged in as {session.user.name}. Submissions are reviewed before
          going live.
        </p>
      </div>
      <SubmitForm />
    </main>
  );
}
