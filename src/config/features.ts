/**
 * Build-time feature flags for work that is finished but deliberately parked.
 *
 * Keep these boolean and dumb — anything that needs to vary per environment
 * belongs in `@/config/env` instead.
 */

/**
 * Course-level resources (Admin Studio "Course Resources" card and the matching
 * section on the course overview page).
 *
 * Parked: the backend, the upload and the signed-URL download all work, but an
 * attachment is write-once — there is no replace flow, and soft-deleting one
 * leaves its object in the bucket forever. See KNOWN_ISSUES.md §1.1 and §1.2.
 * Flip to `true` once those land.
 */
export const SHOW_COURSE_RESOURCES: boolean = false;
