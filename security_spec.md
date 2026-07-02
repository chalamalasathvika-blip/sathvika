# Firestore Security Specification & TDD

This specification defines the strict security rules governing InternConnect's Firestore database, focusing on Attribute-Based Access Control (ABAC), identity integrity, and state transition security.

## 1. Core Data Invariants

1. **User Profile Integrity**: A user cannot read or write another user's private profile document (unless they are an Admin). Specifically, a student cannot modify their own `role` or `points` arbitrarily after registration to prevent privilege escalation.
2. **Internship Approval Invariant**: Only Admins can set `approved: true` on an internship listing. Employers can create listing draft requests (with `approved: false` and owned by their verified company), but cannot approve their own listings.
3. **Company Verification Invariant**: Only Admins can set `verified: true` on a company document.
4. **Application Ownership Invariant**: Only the student who created the application (`studentId == auth.uid`) or the employer representing the company posting the internship can read or update the application. Students can only create applications for themselves (`studentId == auth.uid`). Only employers can update an application's `status`.
5. **Forum Moderation & Identity**: A user cannot edit or delete another user's post. A user cannot impersonate another author on a post creation.
6. **Leaderboard Consistency**: A student's leaderboard entry can only be updated if their main profile points match. The document ID must strictly equal the user's authenticated UID.
7. **Notification Isolation**: Notifications can only be read, updated (read status), or deleted by the designated recipient (`userId == auth.uid`). System notifications can only be appended (created) but not updated arbitrarily.

---

## 2. The "Dirty Dozen" Payloads

These 12 malicious payloads attempt to break the laws of Identity, Integrity, and State. In a secure fortress, they must all return `PERMISSION_DENIED`.

### Attack 1: Self-Escalation of Role
* **Target Collection**: `/users/{userId}`
* **Payload**: `{"id": "attacker_123", "name": "Evil Student", "email": "evil@student.com", "role": "admin"}`
* **Attack Vector**: Attacker attempts to register a profile directly with the `"admin"` role to bypass security gates.

### Attack 2: Points Inflation Injection
* **Target Collection**: `/users/{userId}`
* **Payload**: `{"id": "attacker_123", "points": 999999, "role": "student"}`
* **Attack Vector**: Attacker attempts to modify their profile directly to inject a massive points bounty.

### Attack 3: Shadow Company Spoofing
* **Target Collection**: `/companies/{companyId}`
* **Payload**: `{"id": "comp_evil", "name": "Fake Google", "verified": true, "employerId": "attacker_123"}`
* **Attack Vector**: Employer registers a new company and immediately sets `"verified": true` to impersonate a trusted employer.

### Attack 4: Self-Approved Internship
* **Target Collection**: `/internships/{internshipId}`
* **Payload**: `{"id": "intern_evil", "companyId": "comp_123", "title": "Evil Internship", "approved": true}`
* **Attack Vector**: Attacker posts an internship listing that is pre-approved to bypass the admin approval workflow.

### Attack 5: Application Identity Spoofing (Impersonation)
* **Target Collection**: `/applications/{appId}`
* **Payload**: `{"studentId": "victim_uid", "studentName": "Victim", "studentEmail": "victim@gmail.com", "internshipId": "intern_1", "status": "Applied"}`
* **Attack Vector**: Attacker submits an application on behalf of a different student to compromise their candidacy.

### Attack 6: Student Auto-Accepting Application Status
* **Target Collection**: `/applications/{appId}`
* **Payload**: `{"status": "Accepted"}`
* **Attack Vector**: A student updates their existing application status from `"Applied"` to `"Accepted"` to force a job offer.

### Attack 7: Forum Post Author Impersonation
* **Target Collection**: `/forum_posts/{postId}`
* **Payload**: `{"authorId": "victim_uid", "authorName": "Victim Author", "title": "Stolen Identity", "content": "Attacker content", "likes": [], "comments": [], "date": "2026-06-24"}`
* **Attack Vector**: Attacker creates a forum post setting `authorId` to a different user's UID.

### Attack 8: Post Likes Manipulation (Blanket Likes Clear)
* **Target Collection**: `/forum_posts/{postId}`
* **Payload**: `{"likes": []}` (where existing likes had multiple users)
* **Attack Vector**: A user updates a forum post to clear the array of likes, erasing other users' positive feedback.

### Attack 9: Notification Intrusion
* **Target Collection**: `/notifications/{notifId}`
* **Request**: `get` on `/notifications/victim_notif_1` by `attacker_123`
* **Attack Vector**: An attacker attempts to read notifications directed to a victim student.

### Attack 10: System-Generated Notification Forgery
* **Target Collection**: `/notifications/{notifId}`
* **Payload**: `{"userId": "victim_uid", "message": "You are fired", "type": "alert", "read": false, "date": "2026-06-24"}`
* **Attack Vector**: A regular user attempts to write a raw system notification directly targeting another user.

### Attack 11: Leaderboard Identity Hijacking
* **Target Collection**: `/leaderboard/{userId}`
* **Payload**: `{"id": "victim_uid", "name": "Victim", "points": 0}` (sent by attacker)
* **Attack Vector**: Attacker writes directly to the leaderboard matching a victim's UID to reset or sabotage their points.

### Attack 12: Invalid ID Characters (Poisoning)
* **Target Collection**: `/users/{userId}`
* **Path**: `/users/attacker_$$%_illegal`
* **Payload**: `{"id": "attacker_$$%_illegal", "name": "Evil", "role": "student"}`
* **Attack Vector**: Attacker registers with non-alphanumeric special characters in the Document ID to trigger query injection or database corruption.

---

## 3. Test Runner Definition (`firestore.rules.test.ts`)

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";

// This template outlines the suite of tests required to run against firestore.rules
// verifying that each of our "Dirty Dozen" payloads gets rejected with PERMISSION_DENIED.
```
