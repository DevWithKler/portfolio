---
title: Kira-Kira, Offline-First Expense Tracker
problem: A personal expense tracker should keep working without a connection and stay in sync across devices.
solution: An Android app with a local SQLite cache and Firestore cloud sync, shipped to testers by a GitHub Actions pipeline.
tools: [Expo, TypeScript, Firebase Auth, Firestore, SQLite, GitHub Actions, Firebase App Distribution]
status: live
priority: 3
period: '2026'
start: '2026'
repo: https://github.com/PrabhjotSinghKler/MY-Expense
---

## Problem

Expense apps that need a connection fail at the moment of spending. I wanted one that works offline and syncs when it can.

## Approach

- Expo and TypeScript app with Firebase Auth, Firestore multi-device sync and a local SQLite cache.
- CI/CD: a commit tagged `[deploy]` triggers a release build, uploads it to Firebase App Distribution and notifies testers with the install link.
- Category-based spend visualization, automated monthly email reports and a scheduled 90-day data purge.

## Outcome

Built and shipped to testers through the automated pipeline.
