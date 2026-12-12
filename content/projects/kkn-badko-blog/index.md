---
title: "KKN Badko Blog"
date: 2026-07-14
weight: 110
summary: "A Next.js blog that reads from the Blogger API with ten-minute ISR, so the people writing it keep using the tool they already know."
tags: ["Next.js", "TypeScript", "Blogger API", "Tailwind CSS", "ISR"]
---

**July 2026**

A public blog for a KKN (university community service) team. The brief was a fast, SEO-friendly
reading experience while keeping content authoring in Blogger, so the site doesn't replace Blogger.
It reads from it.

- A Next.js App Router front end, with content pulled through the **Google Blogger API v3**: post
  lists, post pages, labels, search, and Blogger's native comments.
- **ISR with a ten-minute revalidation window**, which keeps pages static-fast and stays inside the
  Blogger API quota.
- The API credentials are used server-side only, post HTML is sanitised before it is rendered, and
  the site is deliberately read-only against Blogger.

The repository is as much documentation as code. Alongside the website it carries the project plan
(three phases, 208 estimated hours), an SRS and wireframes, a content migration plan with scripts to
inventory and archive the existing blog, a QA report, and a runbook and user guide for handing the
site over to the people who will run it.

**Built with** Next.js, TypeScript, Tailwind CSS, the Google Blogger API v3, Vercel, and GitHub
Actions.

{{< button href="https://github.com/runsdev/kkn-badko" target="_blank" rel="noopener" >}}Source{{< /button >}}
