# 2026-03-16 Consumer Auth And AI Session Bridge

## Summary
- Added a shared consumer session bridge for stable local consumer identity and AI conversation session persistence.
- Wired the bridge into `aiService`, the AI page, and the chat page so both views reuse identity and persisted session ids.
- Kept the implementation lightweight and local-first so it can later swap to real WeChat login without rewriting page state handling.

## Delivered
- New helper: `src/core/auth/consumerSessionBridge.js`
- New tests for stable consumer identity and AI conversation session persistence.
- Updated AI/chat request payloads to include `openid` and `user_id`, and persist `session_id` across visits.

## Verification
- Targeted Vitest suite passed for the new bridge helper and existing auth/flow tests.
