"use client";

import { useState } from "react";
import { buttonClasses } from "@/lib/ui";
import { PROJECT_FIELDS } from "@/lib/airtable-schema";
import type { AirtableRecord } from "@/lib/airtable";

export default function AdminTable({
  initialRecords,
}: {
  initialRecords: AirtableRecord[];
}) {
  const [records, setRecords] = useState(initialRecords);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(id: string, action: "approve" | "reject") {
    setPendingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/projects/${id}/${action}`, {
        method: "POST",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Failed to ${action} submission.`);
      }
      setRecords((prev) => prev.filter((record) => record.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Failed to ${action} submission.`
      );
    } finally {
      setPendingId(null);
    }
  }

  if (records.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        No pending submissions.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      <div className="overflow-x-auto rounded-md border border-black/[.08] dark:border-white/[.145]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/[.08] bg-black/[.02] dark:border-white/[.145] dark:bg-white/[.03]">
            <tr>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Submitter</th>
              <th className="px-4 py-3 font-medium">Links</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => {
              const fields = record.fields;
              const isPending = pendingId === record.id;
              const repoUrl = fields[PROJECT_FIELDS.repoUrl];
              const demoUrl = fields[PROJECT_FIELDS.demoUrl];

              return (
                <tr
                  key={record.id}
                  className="border-b border-black/[.08] last:border-0 dark:border-white/[.145]"
                >
                  <td className="px-4 py-3 align-top">
                    <div className="font-medium">
                      {String(fields[PROJECT_FIELDS.name] ?? "Untitled")}
                    </div>
                    <div className="mt-1 max-w-xs text-zinc-600 dark:text-zinc-400">
                      {String(fields[PROJECT_FIELDS.description] ?? "")}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div>
                      {String(fields[PROJECT_FIELDS.submitterName] ?? "")}
                    </div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      {String(fields[PROJECT_FIELDS.submitterEmail] ?? "")}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex flex-col gap-1">
                      {typeof repoUrl === "string" && repoUrl && (
                        <a
                          href={repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          Repo
                        </a>
                      )}
                      {typeof demoUrl === "string" && demoUrl && (
                        <a
                          href={demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          Demo
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex gap-2">
                      <button
                        disabled={isPending}
                        onClick={() => handleAction(record.id, "approve")}
                        className={buttonClasses("primary")}
                      >
                        {isPending ? "…" : "Approve"}
                      </button>
                      <button
                        disabled={isPending}
                        onClick={() => handleAction(record.id, "reject")}
                        className={buttonClasses("danger")}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
