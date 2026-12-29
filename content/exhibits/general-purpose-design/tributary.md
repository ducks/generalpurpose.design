+++
title = "Tributary"
path = "projects/general-purpose-design/examples/tributary"
template = "gpd/book.html"
[extra]
next = "/projects/general-purpose-design/brief/"
action = "Map your project in the brief"
+++
A terminal screenshot on Mastodon catches your eye. There’s a room, a message and a cursor. Could you chat there too?

**Proposed page map** — These addresses sketch a possible Tributary site. The walkthrough uses its offline demo.

## `/`  What am I looking at?

Tributary is a keyboard-driven terminal client for River on Freenet. In the demo you can reply to a simulated message without joining a live room. Lead with that promise and link to the first launch.

## `/install/`  Can I run it?

For a reader with the extracted Linux release, show one path. From the extracted folder run `./tributary --demo`. Press **Space**, type **place** and press **Enter**. Look for the room name **Placeville**.

## `/controls/`  How do I reply?

Press **+** to simulate an incoming message. Press **r**, type a reply and press **Enter**. Look for your reply in the room. It stays in memory. To pause while typing, press **Esc** to keep the draft in that room.

## `/help/`  Why is the room quiet?

Check whether you started the demo. In Placeville, try **+** again. A new simulated message confirms that the demo is responding. Live rooms require a separate River CLI and a running Freenet node.

## Check the map

Send a newcomer straight to Controls. Can they tell whether anyone else will receive their reply? Keep the demo label beside the send key even if setup already explained it.
