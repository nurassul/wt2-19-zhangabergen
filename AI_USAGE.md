# AI Usage Disclosure — Assignment 1

* **Student:** Zhangabergen Nurassyl (`SE-2521`)
* **Student ID:** `254758`
* **Variant:** 19 — Job Board and Internships (Net Salary Calculator)

## Tools Used
* AI coding assistant (Antigravity / Gemini)

## How AI Was Used
1. **Understanding requirements and concepts:** Asked for explanations of Assignment 1 requirements (R1–R9), Node.js `node:http` request/response lifecycle, streaming body parsing, status codes (`400`, `404`, `405`, `413`, `500`), async `fs/promises`, and promise queues for safe concurrent writes.
2. **Code review and debugging:** Used AI to check the implementation against the requirements, identify missing pieces (such as template placeholder rendering on `GET /`, returning `400` HTML with preserved input values, JSON `404` for `/api/*`, and `500` handling for corrupted `data/history.json`), and wire up `lib/validate.js` and `lib/http-utils.js`.
3. **Documentation and verification:** Helped structure `README.md` and verify all routes, edge cases, and unit tests (`node --test`).
4. **Defense preparation:** Reviewed line-by-line request flow and theory questions from the defense bank.

## Verification
All code, unit tests (`tests/calculator.test.js`), HTTP endpoints, and screenshots were tested locally and reviewed by me before submission.
