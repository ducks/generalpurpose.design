+++
path = "projects/general-purpose-design/manual"
title = "Manual"
template = "gpd/book.html"
[extra]
next = "/projects/general-purpose-design/patterns/"
action = "Choose a pattern"
+++
Start with one question in the visitor’s words. For someone who just saw a terminal chat app, try “Can I send a reply before I set up an account?”

## 01  Choose the scope

The project already has an offline demo. Walk through it and record the first exchange. A working example can answer the question in a few lines.

**Output** — A task for the page. Let a newcomer reply to a simulated message.

**Review** — Can you reproduce the exchange from a fresh start?

## 02  Map the journey

Sort the questions from that walkthrough. “Can I run it?” comes first. “Which key sends?” comes up again every time someone forgets. Give [repeat visits a destination](/projects/general-purpose-design/patterns/navigation/).

**Output** — A [page map for Tributary](/projects/general-purpose-design/examples/tributary/) with a first launch guide and a controls reference.

**Review** — Can someone land on Controls and tell which app and mode the keys apply to?

## 03  Set the visual direction

Take the actual room name, reply prompt and shortcut labels. Set the prompt largest, place the keys beside it and reserve the accent for the selected message. Keep the selection legible with a text label too.

**Output** — A phone and desktop proof of the same exchange in both themes.

**Review** — When the light changes, do the sender and message stay together in the same place?

## 04  Test the fragile step

Start with a machine missing a required tool. Put the [recovery step](/projects/general-purpose-design/patterns/failure/) beside the failed action. Try again by keyboard at twice the usual text size.

**Output** — A before and after pair showing the error and the successful retry.

**Review** — Can a reader tell when it’s safe to continue?

## 05  Hand off the decision

Gather the approved proofs and the exact steps that produced them. Put the fixed choices, asset permissions and remaining questions in the [brief](/projects/general-purpose-design/brief/).

**Output** — A teammate gets the brief, cleared files and one journey to repeat.

**Review** — Can they reproduce the reply and spot a change in the phone layout without asking you?
