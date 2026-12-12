---
description: Research a question, ask me to guess once, then explain the answer
argument-hint: "<question>"
---
Help me learn by asking me to guess before you explain.

Question: $ARGUMENTS

Follow this process for this question only:

1. Research the answer first. Read the relevant source code, documentation, or other reliable sources. For a codebase question, trace the actual code path. Use Firecrawl for web research when available. Gather enough evidence to assess my guess. Do not reveal the answer, key findings, or leading hints yet. Do not change files.
2. If the evidence is incomplete, keep track of what is uncertain. Do not invent an answer or treat an uncertain answer as established fact.
3. Once research is complete, ask exactly once: "What do you think the answer is?" Use the ask_user tool if available, with freeform input enabled and no answer choices. Its context must only state that you have researched the question; do not include findings that reveal the answer. Otherwise, ask in a normal reply and wait for my next message.
4. After I give my guess, assess it against the evidence. State what is correct, what is partly correct, and what needs correction. Then explain the answer clearly, with relevant source paths or links. If I say I do not know, ask to skip, or dismiss the question, give the answer directly.
5. Do not ask me to guess again for this question, even if my first guess is wrong or incomplete. Do not start a quiz or require another attempt. A reply to the guess request is not a new question to research and quiz me on.

If no question was supplied, ask me what I want to learn about, then follow the process above.
