/**
 * Airtable table/field names in one place so they're easy to line up with the
 * real bases. Adjust these strings to match your actual Airtable schema —
 * nothing else in the app needs to change.
 */

export const SUBMISSIONS_TABLE = "tbldMvIKcZdvKxuCx"; // "YSWS Project Submission"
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
	repoUrl: "Code URL",
	demoUrl: "Playable URL",
	imageUrls: "Screenshot",
	submitterId: "Submitter ID",
	submitterName: "Submitter name",
	submitterEmail: "Email",
	submitterSlackId: "Submitter slack ID",
	firstName: "First Name",
	lastName: "Last Name",
	githubProfile: "GitHub Username",
	hoursSpent: "Optional - Override Hours Spent",
	email: "Email",
	addressLine1: "Address (Line 1)",
	addressCity: "City",
	addressState: "State / Province",
	addressZip: "ZIP / Postal Code",
	addressCountry: "Country",
} as const;

/** Extra fields that only exist on the Submissions table. */
export const SUBMISSION_ONLY_FIELDS = {
	/* 	status: "Status", */
	movedToApproved: "Moved To Approved",
} as const;
