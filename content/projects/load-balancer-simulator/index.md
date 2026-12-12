---
title: "Load Balancer Simulator"
date: 2025-06-01
weight: 120
summary: "A PyGame visualiser that runs seven load-balancing algorithms against light, burst and hostile traffic, then reports how each one coped."
tags: ["Python", "PyGame", "Networking", "Simulation"]
---

**June 2025**

A real-time visual simulation of load balancing. Users spawn, a balancer routes them, servers fill
up, and you watch an algorithm cope or fall over instead of reading about it.

- **Seven algorithms**: round robin, least connections, weighted round robin, least response time,
  resource based, random, and power of two.
- **Four server types**: standard, high-performance, memory optimised, and CPU optimised.
- **Five kinds of user**: light, standard, heavy, burst, and "naughty" users who attack the servers.
  Traffic can run steady, in waves, in spikes, or at random.

Everything is keyboard-driven, so you can switch algorithm in the middle of a run and compare under
the same load. On exit it writes HTML, CSV and JSON reports with per-server statistics and an
algorithm-by-algorithm comparison.

**Built with** Python 3.10+, PyGame, and NumPy.

{{< button href="https://github.com/runsdev/Robot-Perisai-Tempur-Angkasa-I-PETAI" target="_blank" rel="noopener" >}}Source{{< /button >}}
