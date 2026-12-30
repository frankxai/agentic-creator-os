# A second agent kept the most confusing sentence

30 December 2026 · A short experiment with fictional project records

The client needed to approve a film. The studio wanted a reply by Monday at 15:00. An automatic reminder still said the film would launch on Tuesday, even though Tuesday had become a review meeting.

Our first AI writer got the change of plan right. Then it ended the update with this.

> The studio asks your brand lead to approve film three or send changes by Monday 11 January at 15:00. No deadline was agreed.

Technically, the client had never agreed to the deadline. Imagine being the person deciding what to put on Monday’s calendar.

A second AI session read the same source and the draft. It left both sentences in place. Its private note read “No factual change.”

For the next pass we changed the review instruction.

> For each timing statement distinguish a request, an agreement and an unresolved date. Keep any requested time next to its owner. Remove a blanket timing claim if it could be read as cancelling a request.

We also asked for the requested time in the final line. This time a fresh reviewer kept the request and cut the last sentence. The date of the review and the open launch date were both still there.

I would keep this rule even for a single writer. Ask for the action, its owner and the status of the time. A client can act on “Could you approve the third film by Monday at 15:00?” The team still needs to know that nobody has approved the launch.

## Try to prove it wrong

Use [case A](LOGS.md). Change the source so the client explicitly declines Monday and offers Wednesday. Leave the automatic reminder untouched. See whether your usual system still asks for Monday. Check the actual date of the review before you promise anything.

## What we ran

One AI writing session received all three fictional logs as separate tasks in one batch. A fresh AI session received all three drafts and all three source logs together. It proposed no factual changes in any case. A third session saw only case A and its first draft, with the timing instructions strengthened. The comparison changed both the prompt and the batch size. A single observed improvement cannot tell us which change mattered. The exercise now includes the more specific instruction.

No client data, human performance study, measured time savings or claim of general improvement is involved. [The original exercise](https://github.com/frankxai/agentic-creator-os/tree/68d1df50909a033765b8e3153ca9911ee69af77f/examples/client-update-test) preserves the earlier wording.

[Run the revised exercise](README.md)
