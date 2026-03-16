# 2026-03-16 Consumer WeChat Login

## Summary
- Added a live-capable consumer WeChat login helper that persists auth state and the shared AI consumer session bridge.
- Replaced the `/login` placeholder with a real login page.
- Wired authenticated headers into shared API requests and AI/chat requests.

## Delivered
- `src/core/auth/consumerWechatAuth.js`
- `src/views/LoginPage.vue`
- `src/router/prototypeRoutes.js`
- `src/services/api.js`
- `src/views/ai/index.vue`
- `src/views/chat/index.vue`

## Verification
- `npx vitest run src/core/auth/__tests__/consumerWechatAuth.spec.js src/services/__tests__/api.spec.js src/views/__tests__/LoginPage.spec.js src/router/__tests__/routes.spec.js`
