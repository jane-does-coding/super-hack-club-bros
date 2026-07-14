import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/session";
import {
  createApprovedRecord,
  getSubmission,
  updateSubmission,
  type AirtableWriteFields,
} from "@/lib/airtable";
import {
  PROJECT_FIELDS,
  SUBMISSION_ONLY_FIELDS,
  SUBMISSION_STATUS,
} from "@/lib/airtable-schema";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  let submission;
  try {
    submission = await getSubmission(id);
  } catch (error) {
    console.error(`Failed to read submission ${id}:`, error);
    return NextResponse.json(
      { error: "Submission not found." },
      { status: 404 }
    );
  }

  // Only the fields shared with the Approved table get copied — Submissions-only
  // fields like Status/Moved To Approved don't exist there.
  const sharedFields = Object.fromEntries(
    Object.values(PROJECT_FIELDS)
      .filter((fieldName) => fieldName in submission.fields)
      .map((fieldName) => [fieldName, submission.fields[fieldName]])
  ) as AirtableWriteFields;

  try {
    await createApprovedRecord(sharedFields);
  } catch (error) {
    console.error(`Failed to create Approved record for ${id}:`, error);
    return NextResponse.json(
      {
        error:
          "Failed to copy submission to the Approved base. Nothing was changed — safe to retry.",
      },
      { status: 502 }
    );
  }

  try {
    const updated = await updateSubmission(id, {
      [SUBMISSION_ONLY_FIELDS.status]: SUBMISSION_STATUS.approved,
      [SUBMISSION_ONLY_FIELDS.movedToApproved]: true,
    });
    return NextResponse.json({ record: updated });
  } catch (error) {
    console.error(
      `Approved record created but failed to update Submissions status for ${id}:`,
      error
    );
    return NextResponse.json(
      {
        error:
          "Copied to Approved, but failed to update the submission's status. Update it manually to avoid a duplicate on retry.",
      },
      { status: 502 }
    );
  }
}
