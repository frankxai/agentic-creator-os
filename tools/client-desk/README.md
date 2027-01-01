# Client desk

An owner opens one page on a phone, watches the film, reads the post, checks the facts and says yes or asks for a change. That yes counts only for the exact film, text, details, channel and client. Without it the desk answers no.

It runs on Node 20 or newer, has no packages to install, needs no server and publishes nothing.

![The review page at 375 px](docs/review-375-light.png)

## Try it

```bash
cd tools/client-desk
node desk.mjs review musterbetrieb-solar/2027-01-dachmontage --root examples
# open examples/musterbetrieb-solar/edits/2027-01-dachmontage/pruefseite.html, approve as "Maria Muster"
node desk.mjs approve --from ~/Downloads/freigabe-musterbetrieb-solar-2027-01-dachmontage.json --root examples
node desk.mjs can-publish musterbetrieb-solar/2027-01-dachmontage --channel instagram --root examples
node desk.mjs handoff musterbetrieb-solar/2027-01-dachmontage --root examples
node desk.mjs week musterbetrieb-solar 2027-W02 --root examples
```

## Draft for the Metricool calendar

`plan` writes one draft row for the calendar import. It publishes nothing.

```bash
node desk.mjs plan <client>/<edition> --channel instagram --template vorlage.csv --at 2027-01-12T09:00 --media-url https://…/film.mp4
```

The template comes from the client's own account (Calendar, Import CSV, Download template), because Metricool rejects files with added, removed or moved columns. The command needs a valid yes, a pack from `handoff`, a date inside the yes, and it downloads the film from the public link to check that it is the approved file. Fields follow [Metricool's help page](https://help.metricool.com/en/article/how-to-schedule-posts-in-batch-with-a-csv-file-in-metricool-3zwxj/), read on 26 December 2026. An import into a real account is untested.


Musterbetrieb Solar is invented and its film is drawn. Set up your own client with `desk.mjs new "<name>" --approver "<name>" --channel instagram`. Another trade needs other words in `vocabulary.json`, not other code. Keep real clients outside this repository: pass `--root` or set `CLIENT_DESK_ROOT`.

The owner sends the answer back as the saved file, by the phone's share sheet, by e-mail (set `contact_email` in the brief) or as a copied message. `approve --from` reads all of them, several at once too.

Exit codes: 0 is yes or done, 1 is no, 2 is an error.

## Why the page looks as it does

1. Frame.io, the leader, lets a client open a link on a phone without an account, comment on a moment of the film, and approve.
2. It is made for teams with many versions and threads. An owner with two films a week needs none of that.
3. Ours is one file with no account and no app. Facts and sources stand beside the film, and there is one decision.

Line 1 rests on Frame.io's older help article as shown in search results. The current version could not be opened from the build machine.

## When the answer is yes

All of these must hold, checked again on every call:

- The record is a valid `approval.v1` for this client and channel, by a name in `approvers.json`.
- The SHA-256 of the film and of the text match the files as they are now.
- `review_sha256` matches. It covers business and channel name, title, link and its label, image description, facts with sources, and the shot list with its illustrations.
- It has not expired. The limit is `approval_days` in the brief, even if the record claims more.
- No later request for a change exists for this film or this edition on this channel, from anyone. Later by phone clock or by arrival is enough. Between two people, times closer than five minutes count as later.
- Every shot has consent for this channel now. People, plates or addresses that are visible or unknown need `checked_by`.

If `handoff` has already packed this post, the `can-publish` command also compares the pack with the approval. An older pack means no until `handoff` runs again.

A file or answer that cannot be read for certain means no.

A typed name records a decision. It does not prove who typed it, and someone who can write to the client folder can write a record. If you need proof of identity, use a signature service.

## Optional fields added to the shared formats

| Format | Field | Meaning |
|---|---|---|
| `edit.v1` | `title`, `film` | heading, and the file name beside `edit.json` |
| `edit.v1` | `posts` | list of `channel`, `text`, `alt` |
| `edit.v1` | `shots[].illustration` | a name for a shot that was not really filmed |
| `approval.v1` | `edition`, `review_sha256` | what was reviewed; both are required here |
| `approval.v1` | `changes` | list of `at_s` (null for the whole film) and `text` |
| `approval.v1` | `opened_sha256` | on a change request, the hash of another copy the owner had open |
| `approval.v1` | `received_at` | set by the desk on arrival |

`review_sha256` is the SHA-256 of this JSON array without spaces: client, edition, channel, business name, channel name, title, link label or null, link with campaign tags or null, image description, `[[fact, source], ...]`, `[[shot sha256, in_s, out_s, hold_s, illustration label], ...]` with null for what is not set.

## Limits

- Films up to 60 MB are packed into the page. Above that, send the film along; the owner picks it and the page checks it.
- The page needs a browser. A mail or chat preview may not run it, and the page then says so.
- `plan` writes a draft row for Metricool from the client's own template. An import into a real account is untested. There is no file for Postiz, because its format could not be checked.
- A recommendation in the weekly page needs four films with complete enquiry numbers in four weeks, at least three enquiries for the best, and twice as many as the second.

## Test

```bash
node --test tools/client-desk/test/*.test.mjs
```

The browser tests need Playwright on the machine and are reported as skipped without it.

The typeface is Schibsted Grotesk (SIL Open Font License, see `lib/font/LICENSE`). It is packed in so the page looks the same offline on every phone.
