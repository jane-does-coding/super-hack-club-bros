import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { createSubmission } from "@/lib/airtable";
import {
  PROJECT_FIELDS,
  SUBMISSION_ONLY_FIELDS,
  SUBMISSION_STATUS,
} from "@/lib/airtable-schema";

export const runtime = "nodejs";

interface SubmitProjectBody {
  name?: string;
  description?: string;
  repoUrl?: string;
  demoUrl?: string;
  imageUrls?: string[] | string;
  firstName?: string;
  lastName?: string;
  githubProfile?: string;
  hoursSpent?: string | number;
  email?: string;
  addressLine1?: string;
  addressCity?: string;
  addressState?: string;
  addressZip?: string;
  addressCountry?: string;
}

const REQUIRED_STRING_FIELDS: { key: keyof SubmitProjectBody; label: string }[] = [
  { key: "name", label: "Project name" },
  { key: "description", label: "Description" },
  { key: "firstName", label: "First name" },
  { key: "lastName", label: "Last name" },
  { key: "githubProfile", label: "GitHub profile" },
  { key: "email", label: "Email" },
  { key: "addressLine1", label: "Address line 1" },
  { key: "addressCity", label: "City" },
  { key: "addressState", label: "State" },
  { key: "addressZip", label: "Zip code" },
  { key: "addressCountry", label: "Country" },
];

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json(
      { error: "You must be logged in to submit a project." },
      { status: 401 }
    );
  }

  let body: SubmitProjectBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const missing = REQUIRED_STRING_FIELDS.filter(
    ({ key }) => !String(body[key] ?? "").trim()
  );
  if (missing.length > 0) {
    return NextResponse.json(
      {
        error: `${missing.map((field) => field.label).join(", ")} ${
          missing.length === 1 ? "is" : "are"
        } required.`,
      },
      { status: 400 }
    );
  }

  const name = body.name!.trim();
  const description = body.description!.trim();
  const firstName = body.firstName!.trim();
  const lastName = body.lastName!.trim();
  const githubProfile = body.githubProfile!.trim();
  const email = body.email!.trim();
  const addressLine1 = body.addressLine1!.trim();
  const addressCity = body.addressCity!.trim();
  const addressState = body.addressState!.trim();
  const addressZip = body.addressZip!.trim();
  const addressCountry = body.addressCountry!.trim();

  const hoursSpent = Number(body.hoursSpent);
  if (!Number.isFinite(hoursSpent) || hoursSpent < 0) {
    return NextResponse.json(
      { error: "`Hours spent` must be a valid non-negative number." },
      { status: 400 }
    );
  }

  const imageUrlList = Array.isArray(body.imageUrls)
    ? body.imageUrls.map((url) => url.trim()).filter(Boolean)
    : body.imageUrls?.trim()
      ? [body.imageUrls.trim()]
      : [];
  // "Image" is an Airtable Attachment field — it expects an array of
  // { url } objects, not a plain string.
  const imageAttachments = imageUrlList.map((url) => ({ url }));

  try {
    const record = await createSubmission({
      [PROJECT_FIELDS.name]: name,
      [PROJECT_FIELDS.description]: description,
      [PROJECT_FIELDS.repoUrl]: body.repoUrl?.trim() || undefined,
      [PROJECT_FIELDS.demoUrl]: body.demoUrl?.trim() || undefined,
      [PROJECT_FIELDS.imageUrls]:
        imageAttachments.length > 0 ? imageAttachments : undefined,
      [PROJECT_FIELDS.submitterId]: session.user.id,
      [PROJECT_FIELDS.submitterName]: session.user.name,
      [PROJECT_FIELDS.submitterEmail]: session.user.email,
      [PROJECT_FIELDS.submitterSlackId]: session.user.slackId,
      [PROJECT_FIELDS.firstName]: firstName,
      [PROJECT_FIELDS.lastName]: lastName,
      [PROJECT_FIELDS.githubProfile]: githubProfile,
      [PROJECT_FIELDS.hoursSpent]: hoursSpent,
      [PROJECT_FIELDS.email]: email,
      [PROJECT_FIELDS.addressLine1]: addressLine1,
      [PROJECT_FIELDS.addressCity]: addressCity,
      [PROJECT_FIELDS.addressState]: addressState,
      [PROJECT_FIELDS.addressZip]: addressZip,
      [PROJECT_FIELDS.addressCountry]: addressCountry,
      [SUBMISSION_ONLY_FIELDS.status]: SUBMISSION_STATUS.pending,
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("Failed to create Airtable submission:", error);
    return NextResponse.json(
      { error: "Failed to save your submission. Please try again." },
      { status: 502 }
    );
  }
}
