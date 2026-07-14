import Airtable from "airtable";
import {
  APPROVED_TABLE,
  SUBMISSIONS_TABLE,
  type SubmissionStatus,
} from "@/lib/airtable-schema";

/** Airtable attachment fields expect an array of `{ url }` objects, not strings. */
export interface AirtableAttachment {
  url: string;
  filename?: string;
}

// Values accepted when writing to Airtable (create/update).
export type AirtableWriteFieldValue =
  | string
  | number
  | boolean
  | readonly string[]
  | readonly AirtableAttachment[]
  | undefined;
export type AirtableWriteFields = Record<string, AirtableWriteFieldValue>;

/**
 * The `airtable` package types attachment fields using its read shape
 * (requiring `id`/`size`/`type`), but the REST API only needs `{ url }` on
 * writes — so a straight cast is correct here, not a type-safety hole.
 */
function toFieldSet(fields: AirtableWriteFields): Partial<Airtable.FieldSet> {
  return fields as Partial<Airtable.FieldSet>;
}

// Fields as read back from Airtable — kept loose since a record can contain
// any field type (attachments, linked records, etc.), not just what we write.
export type AirtableFields = Record<string, unknown>;

export interface AirtableRecord {
  id: string;
  fields: AirtableFields;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function airtableApiKey(): string {
  // Support both names: Airtable's docs use "PAT" for the newer token format,
  // but AIRTABLE_API_KEY is the more common env var name for this.
  return process.env.AIRTABLE_API_KEY ?? requireEnv("AIRTABLE_PAT");
}

// Constructed lazily (not at module load) so importing this file never
// throws just because env vars aren't set yet — e.g. during `next build`,
// which imports route modules to collect their config.
let client: Airtable | null = null;

function getClient(): Airtable {
  if (!client) {
    client = new Airtable({ apiKey: airtableApiKey() });
  }
  return client;
}

function submissionsBase() {
  return getClient().base(requireEnv("SUBMISSIONS_BASE_ID"));
}

function approvedBase() {
  return getClient().base(requireEnv("APPROVED_BASE_ID"));
}

export async function createSubmission(
  fields: AirtableWriteFields
): Promise<AirtableRecord> {
  const record = await submissionsBase()(SUBMISSIONS_TABLE).create(
    toFieldSet(fields),
    { typecast: true }
  );
  return { id: record.id, fields: record.fields };
}

export async function listSubmissions(
  status?: SubmissionStatus
): Promise<AirtableRecord[]> {
  const records = await submissionsBase()(SUBMISSIONS_TABLE)
    .select(status ? { filterByFormula: `{Status} = "${status}"` } : {})
    .all();
  return records.map((record) => ({ id: record.id, fields: record.fields }));
}

export async function getSubmission(
  recordId: string
): Promise<AirtableRecord> {
  const record = await submissionsBase()(SUBMISSIONS_TABLE).find(recordId);
  return { id: record.id, fields: record.fields };
}

export async function updateSubmission(
  recordId: string,
  fields: AirtableWriteFields
): Promise<AirtableRecord> {
  const record = await submissionsBase()(SUBMISSIONS_TABLE).update(
    recordId,
    toFieldSet(fields),
    { typecast: true }
  );
  return { id: record.id, fields: record.fields };
}

export async function createApprovedRecord(
  fields: AirtableWriteFields
): Promise<AirtableRecord> {
  const record = await approvedBase()(APPROVED_TABLE).create(
    toFieldSet(fields),
    { typecast: true }
  );
  return { id: record.id, fields: record.fields };
}
