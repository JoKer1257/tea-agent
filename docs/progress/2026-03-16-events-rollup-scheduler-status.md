# 2026-03-16 Events Rollup Scheduler Status

## Summary
- Added a live-capable `analytics.rollup-status` contract for daily rollup scheduling visibility.
- Extended the shared CloudBase gateway client and gateway handler with `getRollupSchedulerStatus`.
- Added repository-level scheduling summary logic so dashboard and ops views can see lag, next run time, and pending dates.

## Delivered
- New repository helper: rollup scheduler status derived from raw event timestamps.
- New HTTP request builder: `createBrandRollupStatusRequest`.
- New route: `analytics.rollup-status`.
- New gateway action: `getRollupSchedulerStatus`.

## Verification
- Targeted Vitest suite passed for repository, route registry, shared client, HTTP skeleton, and gateway handler.
