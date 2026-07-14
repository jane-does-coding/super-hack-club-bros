/**
 * Airtable table/field names in one place so they're easy to line up with the
 * real bases. Adjust these strings to match your actual Airtable schema —
 * nothing else in the app needs to change.
 */

export const SUBMISSIONS_TABLE = "Submissions";
export const APPROVED_TABLE = "Approved";

export const SUBMISSION_STATUS = {
	pending: "pending",
	approved: "approved",
	rejected: "rejected",
} as const;

export type SubmissionStatus =
	(typeof SUBMISSION_STATUS)[keyof typeof SUBMISSION_STATUS];

/** Field names shared by both the Submissions and Approved tables. */
export const PROJECT_FIELDS = {
	name: "Project Name",
	description: "Description",
	repoUrl: "Code link",
	demoUrl: "Play link",
	imageUrls: "Image",
	submitterId: "Submitter ID",
	submitterName: "Submitter Name",
	submitterEmail: "Submitter Email",
	submitterSlackId: "Submitter Slack ID",
	firstName: "First name",
	lastName: "Last name",
	githubProfile: "Github profile",
	hoursSpent: "Hours override",
	email: "Email",
	addressLine1: "Address line 1",
	addressCity: "Address city",
	addressState: "Address state",
	addressZip: "Address zip",
	addressCountry: "Address country",
} as const;

/** Extra fields that only exist on the Submissions table. */
export const SUBMISSION_ONLY_FIELDS = {
	status: "Status",
	movedToApproved: "Moved To Approved",
} as const;
