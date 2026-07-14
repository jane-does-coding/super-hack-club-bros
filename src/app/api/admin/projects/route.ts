import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/session";
import { listSubmissions } from "@/lib/airtable";
import {
  SUBMISSION_STATUS,
  type SubmissionStatus,
} from "@/lib/airtable-schema";

export const runtime = "nodejs";

const VALID_STATUSES = Object.values(SUBMISSION_STATUS);

export async function GET(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const statusParam = request.nextUrl.searchParams.get("status");
  const status = statusParam ?? SUBMISSION_STATUS.pending;

  if (!VALID_STATUSES.includes(status as SubmissionStatus)) {
    return NextResponse.json(
      { error: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const records = await listSubmissions(status as SubmissionStatus);
    return NextResponse.json({ records });
  } catch (error) {
    console.error("Failed to list Airtable submissions:", error);
    return NextResponse.json(
      { error: "Failed to load submissions." },
      { status: 502 }
    );
  }
}
