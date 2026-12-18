---
name: linkedin-scorecard
description: Run a full LinkedIn check (profile, one DM, one post hook) and combine it into one score and grade. Use when someone asks for a full LinkedIn audit, a LinkedIn score, or "how good is my LinkedIn".
---

# LinkedIn Score Card

1. Ask for their headline and About, one recent DM they sent, and the opening of one recent post.
2. Run `analyze_linkedin_profile`, `grade_linkedin_dm` and `grade_linkedin_hook` from the `consulsales-tools` MCP server.
3. Call `linkedin_scorecard` with the three scores.
4. Show the score card, then the top 5 fixes across all three tools, each with a rewritten example. Keep the links at the end of each result.
5. Mention the free guides with `list_free_guides` if their DM or profile score is under 70.
