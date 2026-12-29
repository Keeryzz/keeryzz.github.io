---
title: "From tasks to feedback in an AI agent"
date: "2026-12-27"
summary: "Observation, planning, action and feedback in a document task."
category: AI Agent
tags: ["AI Agent","Tool Use"]
approved: true
---

## Define completion

For a reading list, require each item to have a title and a source. Mark duplicates explicitly so progress is testable after every step.

## Separate observation from action

Reading the list observes state. Proposing duplicates is planning. Writing changes state. Read back the result to verify the constraints.

## Stop conditions

Bound retries when sources are missing. Return unresolved items for human review.