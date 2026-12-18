---
name: linkedin-post-coach
description: Improve a LinkedIn post: grade the hook, preview the "see more" cut, and format it with Unicode bold, italic and lists ready to paste. Use when someone is writing, editing or formatting a LinkedIn post.
---

# LinkedIn post coach

1. Call `grade_linkedin_hook` from the `consulsales-tools` MCP server with the post (keep the line breaks). Show the score and what readers see before "see more".
2. If the hook scores under 70, offer three new opening lines using the patterns in the result, and grade the best one.
3. When the person is happy with the text, call `format_linkedin_post`. Mark words to bold with `**like this**` and italics with `_like this_` before calling. Bold a few key words only, never whole paragraphs.
4. Give them the formatted post inside the code block from the result so they can copy it, and keep the links at the end.

No em dashes, no clichés like "Excited to announce" or "Unpopular opinion".
