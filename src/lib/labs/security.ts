export const securityIds = ["resource-ownership", "role-checks", "parameterized-queries", "safe-rendering", "secret-exposure", "mass-assignment", "csrf", "ssrf"] as const;
export type SecurityId = typeof securityIds[number];
type Scenario = { label: string; input: number; expected: number };
type Lesson = { number: string; title: string; description: string; metric: string; broken: string; fixed: string; code: [string, string]; concepts: string; scenarios: Scenario[] };
export const securityLabs: Record<SecurityId, Lesson> = {
  "resource-ownership": {
    number: "43", title: "Your login, someone else's document", description: "A signed-in user requests a document by ID. Enforce both ownership and tenant scope before returning its contents.", metric: "Document read status", broken: "Check login only", fixed: "Scope the lookup to the session owner and tenant",
    code: ["const session = await requireSession();\nreturn db.documents.findById(params.id);", "const session = await requireSession();\nconst doc = await db.documents.findFirst({\n  id: params.id, ownerId: session.userId, tenantId: session.tenantId\n});\nif (!doc) return notFound();\nreturn permittedDocumentFields(doc);\n// Enforce the policy on the server for every operation."],
    concepts: "C1: authentication identifies the caller but does not authorize every resource. C2: an unscoped ID lookup can expose another user's document. C3: enforce server-side ownership and tenant checks using trusted session identity. C4: scope all read/write operations and avoid leaking whether an inaccessible resource exists.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Owner in the same tenant", "Different owner, same tenant", "Same user ID, different tenant", "No authenticated session"][input], input, expected: [200, 404, 404, 401][input] })),
  },
  "role-checks": {
    number: "44", title: "The hidden admin button still worked", description: "Hiding an admin button does not secure its endpoint. Authorize the operation from the server session, including when a caller claims an admin role in the request.", metric: "Admin operation status", broken: "Allow any signed-in caller", fixed: "Require a server-authorized admin role",
    code: ["// UI hides the button for regular users.\nawait requireSession();\nawait runAdminOperation();", "const session = await requireSession();\nif (session.role !== 'admin') return forbidden();\nawait runAdminOperation();\n// Ignore role claims in request bodies.\n// Policies may also require resource and tenant scope."],
    concepts: "C1: hiding UI controls is not server authorization. C2: authenticated users may lack permission for an operation. C3: enforce roles or capabilities from a trusted server session. C4: reject client-supplied role claims and apply resource/tenant scope as required.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Authenticated administrator", "Authenticated member", "Member submits role=admin", "No authenticated session"][input], input, expected: [200, 403, 403, 401][input] })),
  },
  "parameterized-queries": {
    number: "45", title: "The name that changed the query", description: "Concatenating a name into SQL lets input become query syntax. Bind the name as a parameter and preserve literal matching.", metric: "Rows returned", broken: "Concatenate input into SQL", fixed: "Bind input as a query parameter",
    code: ["const sql = \"SELECT id, name FROM users WHERE name = '\"\n  + inputName + \"'\";\nreturn db.query(sql);", "return db.query(\n  'SELECT id, name FROM users WHERE name = $1',\n  [inputName]\n);\n// Parameter syntax depends on the driver.\n// Dynamic identifiers require separate allowlisting."],
    concepts: "C1: concatenation places untrusted data in SQL syntax. C2: quotes and expressions can change the query's meaning. C3: use driver-supported parameter binding so input remains a literal value. C4: do not rely on manual escaping; identifiers and authorization need separate handling.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Ordinary existing name", "Existing name with an apostrophe", "Boolean expression in the name", "Unknown name"][input], input, expected: [1, 1, 0, 0][input] })),
  },
  "safe-rendering": {
    number: "46", title: "The comment became page markup", description: "A plain-text comment is sent through an HTML rendering path. Render it as text so markup remains content rather than executable instructions.", metric: "Comment preserved as literal text", broken: "Treat the comment as raw HTML", fixed: "Render the comment as React text",
    code: ["<div dangerouslySetInnerHTML={{ __html: comment }} />", "<div>{comment}</div>\n// React escapes text content in this context.\n// Rich HTML needs a maintained sanitizer and policy.\n// URLs, attributes, and script contexts need their own rules."],
    concepts: "C1: untrusted comment content is not trusted HTML. C2: raw HTML rendering can interpret markup and event handlers. C3: use text rendering with contextual escaping for plain-text comments. C4: rich HTML requires sanitization and context-specific policies; text escaping is not a universal defense for every sink.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Ordinary comment", "Formatting tags in plain text", "Markup with an event handler", "A text string with angle brackets"][input], input, expected: 1 })),
  },
  "secret-exposure": {
    number: "47", title: "The server credential reached the browser", description: "Inspect fictional artifacts to see how secrets escape through client code, public configuration, logs, or request URLs. Keep credentials on the server and redact diagnostic output.", metric: "Artifacts exposing the demo marker", broken: "Copy credentials into public artifacts", fixed: "Keep credentials server-side and redact output",
    code: ["// Examples of unsafe destinations:\nclientConfig.token = providerCredential;\nconsole.log({ providerCredential });\nfetch('/proxy?token=' + providerCredential);", "// Browser calls a server endpoint without provider secrets.\nawait fetch('/api/action', { method: 'POST' });\n// Server reads credentials from private environment config.\n// Redact logs; keep credentials out of URLs and responses.\n// Rotate exposed credentials and remove exposed artifacts."],
    concepts: "C1: secrets in browser bundles or public config are readable by users. C2: logs and URLs can also disclose credentials. C3: keep provider credentials in server-only configuration and redact public diagnostics. C4: rotate compromised credentials and clean up exposure; moving them later does not revoke leaked copies.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Browser bundle", "Public environment configuration", "Diagnostic log", "Request URL"][input], input, expected: 0 })),
  },
  "mass-assignment": {
    number: "48", title: "The profile update changed a role", description: "Copying an entire request body into a profile also accepts protected fields. Apply an explicit allowlist after checking who may update the profile.", metric: "Protected fields changed", broken: "Apply every field from the request", fixed: "Allow only validated editable fields",
    code: ["await requireProfileOwner();\nawait db.updateProfile(id, body);", "await requireProfileOwner();\nconst changes = editableProfileSchema.parse(body);\n// Schema permits only validated displayName and city.\nawait db.updateProfile(id, {\n  displayName: changes.displayName, city: changes.city\n});\n// Reject unknown fields or strip them explicitly by policy."],
    concepts: "C1: a request can include properties hidden by the normal form. C2: copying the entire body can change roles, ownership, or verification. C3: allowlist and validate editable fields on the server. C4: field-level authorization complements resource authorization; reject or deliberately strip protected properties.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Update display name and city", "Include a role change", "Include an owner change", "Include verification status"][input], input, expected: 0 })),
  },
  csrf: {
    number: "64", title: "The browser sent a request nobody chose", description: "A cookie-authenticated action accepts a forged cross-site request. Require a session-bound CSRF token for state changes, with origin controls as defense in depth.", metric: "State change status", broken: "Trust the session cookie alone", fixed: "Verify a session-bound CSRF token",
    code: ["const session = await requireSession(request);\nawait updateEmail(session.userId, body.email);\n// A cross-site form can carry the browser's cookie.", "const session = await requireSession(request);\nif (!verifyCsrfToken(session, request.headers.get('x-csrf-token')))\n  return forbidden();\nawait updateEmail(session.userId, body.email);\n// Also use SameSite cookies and origin/Fetch Metadata checks."],
    concepts: "C1: browsers can attach session cookies to forged requests. C2: a cookie proves a session, not user intent for a state change. C3: require an unpredictable token bound to the session and validate it server-side. C4: SameSite, origin, and Fetch Metadata checks add defense in depth; safe methods must not change state.",
    scenarios: ["Own form with a valid token", "Cross-site form without a token", "Expired token from an old session", "Attacker-supplied token"].map((label, input) => ({ label, input, expected: input === 0 ? 200 : 403 })),
  },
  ssrf: {
    number: "65", title: "The preview server fetched the wrong place", description: "A preview endpoint follows a user-controlled destination. Map resource IDs to approved destinations and reject redirects to unapproved locations.", metric: "Preview fetch status", broken: "Fetch any supplied URL", fixed: "Fetch only approved destinations",
    code: ["const response = await fetch(request.url);\nreturn preview(response);\n// User input controls the server's destination.", "const target = approvedResources[request.resourceId];\nif (!target) return forbidden();\ntry {\n  const response = await fetch(target, { redirect: 'error' });\n  return preview(response);\n} catch { return forbidden(); }\n// Restrict network egress and handle DNS changes in real systems."],
    concepts: "C1: a server fetching a user-chosen URL can reach places the user cannot. C2: loopback, metadata services, and redirects can cross the intended network boundary. C3: choose destinations from a server-controlled allowlist rather than trusting a URL string. C4: block redirects and enforce network egress controls; hostname checks alone can be bypassed by DNS changes.",
    scenarios: ["Approved public preview", "Loopback service URL", "Cloud metadata URL", "Approved URL redirects internally"].map((label, input) => ({ label, input, expected: input === 0 ? 200 : 403 })),
  },
};
export const demoCredentialMarker = "DEMO_NOT_A_REAL_CREDENTIAL";
export type SecurityObservation = { value: number; correct: boolean; trace: string[]; preview: string[] };
export function simulateSecurity(id: SecurityId, repaired: boolean, input: number): SecurityObservation {
  if (!Number.isInteger(input) || !securityLabs[id].scenarios.some(scenario => scenario.input === input)) throw new Error("Unknown scenario");
  let value = 0;
  let correct = true;
  const trace: string[] = [];
  const preview: string[] = [];
  switch (id) {
    case "resource-ownership": {
      const document = { owner: "user-a", tenant: "team-a", title: "Fictional project notes" };
      const sessions = [{ user: "user-a", tenant: "team-a" }, { user: "user-b", tenant: "team-a" }, { user: "user-a", tenant: "team-b" }, null];
      const session = sessions[input];
      const authorized = session !== null && session.user === document.owner && session.tenant === document.tenant;
      value = !session ? 401 : repaired && !authorized ? 404 : 200;
      trace.push(`Request document doc-1 as ${session ? `${session.user} in ${session.tenant}` : "anonymous"}.`, !session ? "No session: stop before reading." : repaired ? "Scope document lookup by ID, session owner, and tenant." : "Session exists; look up document by ID only.", value === 200 ? "Return the document title." : `Return ${value}; no document content.`);
      correct = value === (authorized ? 200 : session ? 404 : 401);
      preview.push(`HTTP ${value}`, value === 200 ? document.title : "No document returned"); break;
    }
    case "role-checks": {
      const sessionRole = ["admin", "member", "member", null][input];
      value = sessionRole === null ? 401 : repaired && sessionRole !== "admin" ? 403 : 200;
      trace.push(`Trusted session role: ${sessionRole ?? "none"}.`, `Request body role claim: ${input === 2 ? "admin" : "absent"}.`, repaired ? "Authorize from the server session; ignore request role claim." : "Only require a signed-in session.");
      correct = value === (sessionRole === null ? 401 : sessionRole === "admin" ? 200 : 403);
      preview.push(`HTTP ${value}`, value === 200 ? "Admin operation performed" : "Admin operation blocked"); break;
    }
    case "parameterized-queries": {
      const rows = [{ id: 1, name: "Asha" }, { id: 2, name: "O'Reilly" }, { id: 3, name: "Noor" }];
      const name = ["Asha", "O'Reilly", "' OR '1'='1", "Missing"][input];
      const literalMatches = rows.filter(row => row.name === name);
      // This models only the four fixtures; it is not a SQL parser or database.
      const returned = repaired ? literalMatches : input === 2 ? rows : input === 1 ? [] : literalMatches;
      value = returned.length; correct = returned.length === literalMatches.length && returned.every((row, i) => row.id === literalMatches[i].id);
      trace.push(`Input name: ${JSON.stringify(name)}.`, repaired ? "Statement: SELECT id, name FROM users WHERE name = $1" : `Concatenated statement: SELECT id, name FROM users WHERE name = '${name}'`, repaired ? `Bound parameter: ${JSON.stringify(name)}; compare names literally.` : input === 2 ? "Fixture model: expression broadens the filter to every row." : input === 1 ? "Fixture model: unescaped apostrophe causes a syntax error." : "Fixture model: ordinary literal match.", "No SQL is executed; this fixture model is not a general injection detector.");
      preview.push(`Rows returned: ${returned.map(row => row.name).join(", ") || "none"}`); break;
    }
    case "safe-rendering": {
      const comments = ["Hello team", "<b>Hello team</b>", '<img src="missing" onerror="demoMarker()">', "<note>draft</note>"];
      const comment = comments[input];
      value = Number(repaired || input === 0); correct = value === 1;
      trace.push(`Comment: ${JSON.stringify(comment)}.`, repaired ? "Text rendering: markup stays literal content." : input === 0 ? "Raw HTML path receives plain text." : "Raw HTML path would interpret tags; event-handler markup could execute code.", "All previews here render escaped text. No input is assigned to HTML or executed.");
      preview.push(repaired ? `Literal comment: ${comment}` : `Unsafe sink input (shown inertly): ${comment}`); break;
    }
    case "secret-exposure": {
      const unsafe = [`client.js: const token = '${demoCredentialMarker}'`, `public-config.json: {"providerToken":"${demoCredentialMarker}"}`, `diagnostic.log: providerCredential=${demoCredentialMarker}`, `/proxy?token=${demoCredentialMarker}`];
      const safe = ["client.js: fetch('/api/action', { method: 'POST' })", 'public-config.json: {"apiPath":"/api/action"}', "diagnostic.log: providerCredential=[REDACTED]", "/api/action"];
      const artifact = (repaired ? safe : unsafe)[input];
      value = Number(artifact.includes(demoCredentialMarker)); correct = value === 0;
      trace.push("Use a fictional marker, never a configured credential.", `Inspect ${securityLabs[id].scenarios[input].label.toLowerCase()}.`, value ? "Marker visible in the artifact; treat a real credential exposed this way as compromised." : "Public artifact contains no credential; server uses private configuration.", "After a real exposure, rotate/revoke the credential and remove leaked copies.");
      preview.push(artifact); break;
    }
    case "mass-assignment": {
      const original = { displayName: "Asha", city: "Delhi", role: "member", ownerId: "user-a", verified: false };
      const bodies = [{ displayName: "Asha Rao", city: "Mumbai" }, { displayName: "Asha Rao", role: "admin" }, { city: "Mumbai", ownerId: "user-b" }, { displayName: "Asha Rao", verified: true }];
      const body = bodies[input];
      const changes = repaired ? Object.fromEntries(Object.entries(body).filter(([key, value]) => ["displayName", "city"].includes(key) && typeof value === "string" && value.length <= 80)) : body;
      const updated = { ...original, ...changes };
      value = Number(updated.role !== original.role) + Number(updated.ownerId !== original.ownerId) + Number(updated.verified !== original.verified);
      const editableKeys = ["displayName", "city"] as const;
      correct = value === 0 && editableKeys.every(key => !(key in body) || updated[key] === (body as Record<string, unknown>)[key]);
      trace.push("Resource ownership already authorized for this fictional profile.", `Request body: ${JSON.stringify(body)}.`, repaired ? "Deliberately strip unknown/protected fields and validate editable strings." : "Copy every submitted property into the profile.", `${value} protected field(s) changed.`);
      preview.push(`Display name: ${updated.displayName}`, `City: ${updated.city}`, `Role: ${updated.role}`, `Owner: ${updated.ownerId}`, `Verified: ${updated.verified}`); break;
    }
    case "csrf": {
      const validToken = input === 0;
      value = repaired && !validToken ? 403 : 200;
      correct = value === (validToken ? 200 : 403);
      trace.push("Fictional email-change request with a session cookie.", `CSRF token: ${["valid for this session", "missing", "expired", "not issued for this session"][input]}.`, repaired ? "Server validates the token before the state change." : "Server trusts the cookie without checking request intent.", value === 200 ? "Email change accepted in the model." : "Email change blocked in the model.");
      preview.push(`HTTP ${value}`, `Email changed: ${value === 200 ? "yes" : "no"}`); break;
    }
    case "ssrf": {
      const target = ["approved public resource", "loopback service", "metadata service", "internal redirect target"][input];
      const approved = input === 0;
      value = repaired && !approved ? 403 : 200;
      correct = value === (approved ? 200 : 403);
      trace.push(`Requested destination: ${target}.`, repaired ? approved ? "Server maps the resource ID to an approved destination." : "Destination is not approved, or a redirect is rejected." : "Server follows the user-influenced destination.", "No URL is fetched by this simulation.");
      preview.push(`HTTP ${value}`, `Server fetch attempted: ${value === 200 ? "yes, simulated" : "no"}`); break;
    }
  }
  return { value, correct, trace, preview };
}
export function securityPassed(result: SecurityObservation, expected: number) {
  return result.correct && result.value === expected;
}
