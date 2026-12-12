---
title: "DOMjudge Custom Theme"
date: 2025-09-13
weight: 130
summary: "A Docker image on top of the official DOMjudge server that reskins the contest judge with custom CSS and Geist fonts."
tags: ["Docker", "CSS", "DOMjudge", "Competitive Programming"]
---

**September 2025**

DOMjudge is the jury system behind many programming contests. This is a drop-in image, built from
`domjudge/domserver:latest`, that leaves the judge exactly as it is and changes only how it looks.

- A custom stylesheet with a glass-style, iOS-inspired treatment that stays responsive across
  screen sizes.
- **Geist** and **Geist Mono** variable fonts, for the interface and for code.
- It runs like the stock image and takes the same `MYSQL_*` environment variables, so it can stand
  in for `domserver` in an existing setup.

**Built with** Docker and plain CSS.

{{< button href="https://github.com/runsdev/domserver-customcss" target="_blank" rel="noopener" >}}Source{{< /button >}}
