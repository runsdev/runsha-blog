---
title: "Indonesia Flood What-If"
date: 2026-11-13
weight: 100
summary: "A flood-risk model for a country with no open river gauges: trained on 43,545 satellite-mapped flood days elsewhere, then tested on Indonesian floods it had never seen."
tags: ["Machine Learning", "Python", "scikit-learn", "Open Data", "Leaflet"]
featureimage: "img/home/flood.png"
---

**November 2026 · two-person competition team**

One question, asked of open data: how flood-prone is a place in Indonesia on a given date, compared
with every other day at that same place?

The awkward starting point is that the global AI flood models are trained on open river-gauge data,
and Indonesia contributes none of it: **0 of 19,981 gauges**. Our companion atlas shows 84% of
Indonesia's land sitting outside that data's reach at the standard threshold. So we built a model
that doesn't need gauges at all.

- **Trained elsewhere.** A gradient-boosting classifier (scikit-learn's
  `HistGradientBoostingClassifier`, with monotonic constraints so that more rain or wetter soil can
  never lower the score) learns from 43,545 satellite-mapped flood days, all of them outside
  Indonesia. It reads twelve features: recent rainfall and topsoil moisture from ERA5-Land, the same
  values relative to each location's own record, and a handful of HydroATLAS attributes.
- **Tested at home.** Indonesia was never used for training. On 416 satellite-mapped Indonesian
  flood days the model reaches a within-unit ROC AUC of **0.787**, and on 58,411 news-reported flood
  days, 0.781 and 0.765. A coin flip is 0.5.
- **Runs in the browser.** The live map fetches weather from Open-Meteo directly from the visitor's
  browser, with no API key and no server, for any date from 1950 to nine days ahead.

Acceptance rules were fixed before each experiment ran, and the less flattering results are reported
next to the good ones. Part of the skill is plain seasonality. Inside Indonesia the trained model
does no better than adding its three input signals together. Two follow-up experiments failed their
acceptance rule and are written up as failures.

The number the site shows is a **rank against that location's own history**, not a probability of
flooding and not an official warning. 85% means only 15% of days in that hydrological unit's record
looked more flood-prone.

**Built with** Python 3.12, scikit-learn, pandas and NumPy for the model and notebook, and
JavaScript with Leaflet for the site. All data is open (ERA5-Land, HydroATLAS, DELUGE, Groundsource).

{{< button href="https://indonesia-flood-whatif.pages.dev" target="_blank" rel="noopener" >}}Live demo{{< /button >}} &nbsp;
{{< button href="https://github.com/runsdev/rotten-capybara" target="_blank" rel="noopener" >}}Source{{< /button >}} &nbsp;
{{< button href="https://colab.research.google.com/github/runsdev/rotten-capybara/blob/main/caravan/notebooks/indonesia_flood_whatif_id.ipynb" target="_blank" rel="noopener" >}}Notebook{{< /button >}}
