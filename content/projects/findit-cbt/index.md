---
title: "FIND-IT Computer-Based Testing"
date: 2025-06-14
weight: 60
summary: "A real-time collaborative exam platform with role-based access, live monitoring, automatic scoring, and anti-cheating measures — serving 200+ concurrent users."
tags: ["Next.js", "TypeScript", "Supabase", "Real-time"]
featureimage: "img/home/findit.png"
---

**November 2023 — July 2025 · FIND-IT**

A web-based examination system built to replace paper testing, with an unusual twist: it supports
**real-time collaborative tests**, where a team works through an exam together.

The feature set is what you'd expect from something people's grades depend on — test creation and
configuration for administrators, role-based authentication, a participant interface that stays out
of the way, live monitoring of exam activity, automatic scoring and reporting, and anti-cheating
measures.

I integrated Supabase with strongly typed models for tests, questions, and answers, then spent a
good deal of time on the part that actually matters: scaling it to hold **200+ concurrent users**
without the session falling over mid-exam. There is no graceful degradation story for an exam that
drops halfway through.

{{< button href="https://cbt.runsha.dev" target="_blank" rel="noopener" >}}Live{{< /button >}} &nbsp;
{{< button href="https://github.com/runsdev/cbt-runsha" target="_blank" rel="noopener" >}}Source{{< /button >}}
