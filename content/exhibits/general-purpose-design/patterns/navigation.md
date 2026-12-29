+++
path = "projects/general-purpose-design/patterns/navigation"
title = "Give each destination a page"
weight = 1
[extra]
problem = "I need to send a teammate straight to setup."
next = "/projects/general-purpose-design/patterns/failure/"
action = "Plan for a missing dependency"
+++
If someone would bookmark the answer, give it a stable address. A developer opening setup on a second machine should start at the prerequisites.

## Link to the task

Give setup a title, a heading and a link to the first working example. Use an ordinary link to get there. Use a button for actions that leave the reader in place, like copying the example.

## Where it breaks

Imagine a Setup tab on the homepage. A teammate opens it, copies the address and sends it to you. You see the marketing introduction. The address lost the decision they already made.

## The cost of a page

Every separate page needs enough context for a first visit. Keep short explanations beside the step they clarify. A single supported version number can sit beside the download.

## Test a second visit

Open setup in a new tab at phone width. Reload, follow the example by keyboard and press Back. You should return to setup with the same heading and address.
