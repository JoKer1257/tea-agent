# 2026-03-16 Consumer AI Auth Context

## Summary
- Added a shared consumer AI request-context helper that combines login state, runtime consumer session, auth headers, and channel session IDs.
- Wired quiz submission to send `openid / user_id / session_id` plus auth headers.
- Extended archived AI sessions with actor and identity context.

## Delivered
- `src/core/auth/consumerAiAuthSession.js`
- `src/stores/flow.js`
- `src/stores/flowSessionArchive.js`

## Verification
- `npx vitest run src/core/auth/__tests__/consumerAiAuthSession.spec.js src/stores/__tests__/flowSessionArchive.spec.js src/stores/__tests__/flow.spec.js`
