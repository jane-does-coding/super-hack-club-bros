import { redirect } from "next/navigation";
import { getSession, isAdminUserId } from "@/lib/session";
import { listSubmissions } from "@/lib/airtable";
import { SUBMISSION_STATUS } from "@/lib/airtable-schema";
import AdminTable from "@/components/AdminTable";

// Reads the session cookie and live Airtable data per-request, so this can't
// be statically prerendered.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session.user) {
    redirect("/api/auth/login");
  }
  if (!isAdminUserId(session.user.id)) {
    redirect("/");
  }

  const records = await listSubmissions(SUBMISSION_STATUS.pending);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-16">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Pending submissions
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {records.length} awaiting review.
        </p>
      </div>
      <AdminTable initialRecords={records} />
    </main>
  );
}
