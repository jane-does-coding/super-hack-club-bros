import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/session";
import { updateSubmission } from "@/lib/airtable";
import { SUBMISSION_ONLY_FIELDS, SUBMISSION_STATUS } from "@/lib/airtable-schema";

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

  try {
    const updated = await updateSubmission(id, {
      [SUBMISSION_ONLY_FIELDS.status]: SUBMISSION_STATUS.rejected,
    });
    return NextResponse.json({ record: updated });
  } catch (error) {
    console.error(`Failed to reject submission ${id}:`, error);
    return NextResponse.json(
      { error: "Failed to reject submission." },
      { status: 502 }
    );
  }
}
