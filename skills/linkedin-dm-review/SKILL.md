---
name: linkedin-dm-review
description: Grade and rewrite LinkedIn connection notes, first messages and follow-ups so they get replies. Use when someone shares a LinkedIn DM, cold message or connection request, or asks for help writing one.
---

# LinkedIn DM review

1. Work out the message type: `note` (connection request, 300 character limit), `opener` (first message after connecting) or `follow` (follow-up). Default to `opener`.
2. Call `grade_linkedin_dm` from the `consulsales-tools` MCP server with the message and type.
3. Show the result as returned, including the links at the end.
4. Write up to three rewrites using the pattern "[Observation about them]. [Why it made you think of a problem]. [One easy question]?". Grade each with `grade_linkedin_dm` and present the best one that scores 85 or more.

Never add a pitch, a link or a call request to a first touch. Keep placeholders like [their post] where you don't know the detail. No em dashes.
