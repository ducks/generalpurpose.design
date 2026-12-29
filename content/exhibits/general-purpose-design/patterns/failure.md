+++
path = "projects/general-purpose-design/patterns/failure"
title = "Make failure useful"
weight = 2
[extra]
problem = "The build stopped. What can I do next?"
next = "/projects/general-purpose-design/examples/tributary/"
action = "Follow the Tributary example"
+++
A developer opens a static site project and starts a preview. The build stops because the site generator is missing.

## Name the missing piece

Show what stopped, what the reader can change and what success looks like. For a project built with Zola, the message could read like this.

> Preview stopped. This shell can’t find Zola. Open the project’s development shell or install the Zola version listed in the README. Run `zola --version` here and compare the result with the README. Then retry the preview.

## Where it breaks

“Build failed. Retry?” invites the same failure. A full log alone makes the reader hunt for the one line they can act on.

## Keep the evidence

A short remedy saves time, but a missing executable can also mean a misconfigured search path. Keep the original error below the remedy. If the cause is uncertain, describe the failed check and leave the diagnosis open.

## Test recovery

Try the preview in a shell without Zola. Follow the message. Check the version, restart the preview and open the local address it prints. Change a heading and confirm the browser shows the new wording. A stale preview can look healthy.
