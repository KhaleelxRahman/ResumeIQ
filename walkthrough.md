# Security Summary

**Reviewed Files**: 36
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Browser Token Storage | `frontend/src/services/apiClient.ts` | 33 | The server-issued workspace session token was stored in `window.localStorage`, making it readable across page reloads or browser storage inspection. | Medium | Fixed | Moved session token storage strictly into in-memory module state and cleared any legacy `localStorage` entry on session reset. |
| Proxy Header Spoofing | `backend/app/api/rate_limit.py` | 61 | Unauthenticated rate limiting trusted client-supplied `X-Forwarded-For` headers unconditionally, allowing callers to rotate headers to bypass session limits. | Medium | Fixed | Restricted proxy header trust behind `TRUST_PROXY_HEADERS` (default `false`), falling back to `request.remote_addr` by default. |
| Missing Endpoint Rate Limits | `backend/app/api/resumes.py` | 129 | PDF exports, parsed section patches, and resume/analysis delete routes lacked request rate limits. | Medium | Fixed | Enforced sliding-window rate limits on resume export, patch, delete, and analysis export/delete endpoints in both Flask and Express. |
| Missing Security Headers | `backend/app/__init__.py` | 81 | API responses lacked protective headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store`, and API CSP). | Medium | Fixed | Added an `after_request` hook setting security headers across all responses and strict `no-store` caching on `/api/*` endpoints. |
| Wildcard CORS & Debug Defaults | `backend/app/config.py` | 13 | Configuring `CORS_ORIGINS=*` was accepted verbatim, and `backend/run.py` enabled Werkzeug debug mode whenever `FLASK_ENV=development` regardless of bind host. | Medium | Fixed | Filtered wildcard `*` origins out of `CORS_ORIGINS` and restricted Flask debug mode to explicit `FLASK_DEBUG` on loopback addresses only. |
| PDF Page & Text Resource Exhaustion | `backend/app/parsers/pdf_parser.py` | 115 | PDF parsing iterated through unlimited pages and extracted unbounded text from sparse under-5 MB PDFs. | Medium | Fixed | Enforced a `MAX_PDF_PAGES = 50` limit and a `250,000`-character extraction cap before text normalization. |
| OOXML Symlinks & UTF-16 XML Entities | `backend/app/parsers/detector.py` | 227 | DOCX ZIP checks inspected UTF-8 XML strings and path prefixes, which could miss UTF-16 null-padded entity declarations or ZIP symbolic link entries. | High | Fixed | Rejected ZIP symlink entries, blocked control characters in entry names, and stripped null bytes across overlapping chunk windows before `<!ENTITY`/`<!DOCTYPE` checks. |
| Control Characters in Analysis PDF Export | `backend/app/reports/analysis_pdf_exporter.py` | 14 | Unlike the resume exporter, the analysis PDF generator did not strip ASCII control characters before ReportLab XML paragraph parsing. | Medium | Fixed | Added control-character sanitization in `_clean_text` and document title metadata before `xml.sax.saxutils.escape`. |
| Unsafe Contact URL Schemes & Malformed JSON | `backend/app/schemas/contracts.py` | 176 | Contact URL fields (`github`, `linkedin`, `portfolio`) did not reject `javascript:` or `data:` schemes server-side, and `/analyze` silently treated malformed JSON bodies as `{}`. | Medium | Fixed | Added Pydantic URL scheme rejection (`javascript:`, `data:`, `vbscript:`, `file:`, `about:`), section-type allowlisting, control-char stripping, and strict non-empty JSON body checks on `/analyze`. |
| Error Output & Stack Exposure | `backend/app/api/__init__.py` | 52 | Validation errors included Pydantic context objects, unexpected 500 logs printed full stack traces, and missing job-role/MIME errors reflected raw user input. | Low | Fixed | Excluded validation context/inputs, logged only sanitized exception type + route path, and replaced reflected route parameters/MIME strings with static error messages. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Workspace Authentication | `backend/app/api/auth_workspace.py` | Generates CSPRNG tokens via `secrets.token_urlsafe(32)`, persists only SHA-256 hashes (`token_hash`), and validates existence and UTC expiration on every protected route. |
| Workspace Isolation | `backend/app/api/auth_workspace.py` | Enforces `assert_workspace_ownership` on resumes, versions, job descriptions, analyses, and PDF exports; returns `404` on cross-workspace access and `403` on read-only sample mutations. |
| Database Queries | `backend/app/services/resume_service.py` | All database operations use parameterized SQLAlchemy 2 ORM queries with foreign-key cascade deletion and strict `extra="forbid"` Pydantic DTOs. |
| Ephemeral File Handling | `backend/app/parsers/storage.py` | Writes uploaded bytes only inside isolated temporary directories with UUID filenames and removes them unconditionally in a `finally:` block with read-only permission recovery. |
| Frontend Rendering | `frontend/src/features/builder/ResumePaperPreview.tsx` | Renders resume content exclusively through React JSX text bindings with zero `dangerouslySetInnerHTML`, `innerHTML`, or executable URL sinks. |
| Dependency Hygiene | `bun.lock` | `bun audit` verified 385 Node packages with zero known advisories; Python environment runs pinned packages (`Flask 3.1.3`, `Werkzeug 3.1.9`, `SQLAlchemy 2.1.9`, `pymupdf 1.28.2`, `python-docx 1.2.0`, `lxml 6.2.0`, `reportlab 4.5.1`). Note: `pip-audit` and `safety` are not installed in this container, so an automated Python CVE database scan could not be run locally. |

## PoC Verification

### Browser Session Token Stored Only in Memory

#### Summary
| Field | Value |
|---|---|
| Issue Type | Persistent Browser Token Storage |
| Impact | Medium |
| Affected File | `frontend/src/services/apiClient.ts:35` |
| Test Scenario | Call `ensureServerWorkspaceSession()` after receiving a token from `POST /api/workspaces/session` and inspect `window.localStorage` and `window.sessionStorage`. |

#### How It Was Fixed
Removed `localStorage` reads and writes for the workspace token and replaced them with a module-scoped `inMemoryWorkspaceToken` variable, while ensuring `clearStoredWorkspaceToken()` also clears any legacy storage key.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `ensureServerWorkspaceSession()` requests a token from `POST /api/workspaces/session`. | Token received in JSON response |
| 2 | `saveWorkspaceToken(created.token)` at `frontend/src/services/apiClient.ts:64` assigns `inMemoryWorkspaceToken = token`. | Token retained only in JS memory |
| 3 | Automated test verifies `localStorage.setItem` / `sessionStorage.setItem` are never invoked and `getItem('resumeiq_server_workspace_token')` stays `null`. | **Web Storage untouched; handled safely** |

#### Conclusion
**Fix Verified** - Server-issued workspace tokens stay solely in JavaScript memory and are never written to browser Web Storage.

---

### UTF-16 XML Entity Declaration & Symlink Upload Rejection

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Archive & XML Entity Payload Upload |
| Impact | High |
| Affected File | `backend/app/parsers/detector.py:227` |
| Test Scenario | Upload a `.docx` ZIP archive containing a UTF-16LE `<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>` inside `word/document.xml` and a second `.docx` containing a Unix symbolic link entry pointing to `/etc/passwd`. |

#### How It Was Fixed
Added ZIP Unix mode symlink detection (`stat.S_ISLNK`), control-character filename rejection, and null-byte stripping across sliding chunk boundaries before scanning OOXML XML/RELS streams for `<!ENTITY` and `<!DOCTYPE`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Uploaded `.docx` arrives at `POST /api/resumes/upload` (`backend/app/api/resumes.py:38`) and enters `validate_file_signature`. | Metadata and ZIP magic bytes checked |
| 2 | `_validate_ooxml_zip_safety` (`backend/app/parsers/detector.py:227`) inspects entry Unix attributes and streams XML bytes with `(prev_tail + chunk).replace(b"\x00", b"").upper()`. | Symlink / UTF-16 `<!ENTITY` detected |
| 3 | `DocumentValidationError(422, "CORRUPTED_OR_UNSAFE_DOCUMENT")` aborts parsing and `ephemeral_upload_path` deletes the temporary directory. | **HTTP 422 returned; temp file deleted** |

#### Conclusion
**Fix Verified** - Both symbolic link entries and UTF-16 encoded XML entity declarations in DOCX uploads are rejected before document parsing.

---

### Rate-Limit Header Spoofing & Unsafe Builder Contact URLs

#### Summary
| Field | Value |
|---|---|
| Issue Type | Rate-Limit Bypass & Unsafe URI Input |
| Impact | Medium |
| Affected File | `backend/app/api/rate_limit.py:52`, `backend/app/schemas/contracts.py:180` |
| Test Scenario | Send repeated `POST /api/workspaces/session` requests with rotating `X-Forwarded-For` headers when `RATE_LIMIT_SESSION_PER_MIN=1`, and submit `portfolio: "javascript:alert(1)"` to `POST /api/resumes/builder`. |

#### How It Was Fixed
Disabled `X-Forwarded-For` trust unless `TRUST_PROXY_HEADERS` is explicitly enabled, and added server-side Pydantic validation rejecting `javascript:`, `data:`, `vbscript:`, `file:`, and `about:` schemes on builder contact URLs.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Second `POST /api/workspaces/session` with spoofed `X-Forwarded-For: 203.0.113.2` hits `_client_identity()` at `backend/app/api/rate_limit.py:61`. | Header ignored (`ip:127.0.0.1` used) |
| 2 | Sliding window exceeds limit and raises `ApiError(429, "RATE_LIMIT_EXCEEDED")` with `Retry-After`. | **Bypass blocked with HTTP 429** |
| 3 | `POST /api/resumes/builder` with `portfolio: "javascript:alert(1)"` hits `BuilderContactDTO._validate_safe_url` (`backend/app/schemas/contracts.py:180`). | **Rejected with HTTP 400 `VALIDATION_ERROR`** |

#### Conclusion
**Fix Verified** - Rate limits cannot be bypassed by forged forwarding headers and dangerous URI schemes are rejected at the API boundary.
