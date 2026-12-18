---
name: linkedin-profile-audit
description: Audit a LinkedIn profile (headline, About, activity, photo, banner, Featured) and rewrite the weak parts. Use when someone shares their LinkedIn headline or About section, or asks how to improve their profile.
---

# LinkedIn profile audit

1. Collect what you can: headline, About section (keep the line breaks), posts in the last 30 days, Featured section (none, other content, or an offer such as a lead magnet or booking link), whether they have a clear photo and a custom banner. Ask only for what is missing and matters; default the rest.
2. Call the `analyze_linkedin_profile` tool from the `consulsales-tools` MCP server.
3. Show the result as returned, including the section table and the links at the end.
4. Then rewrite the headline and the first two lines of the About section to fix the failed checks. Use the pattern: who you help + the result + a proof point. Run `analyze_linkedin_profile` again on the rewrite and show the new score.

Writing rules: plain words, short sentences, no buzzwords ("passionate", "results-driven", "guru"), no em dashes.
