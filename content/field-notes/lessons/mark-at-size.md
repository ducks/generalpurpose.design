+++
path = "projects/general-purpose-design/mark-at-size"
title = "Testing a logo at different sizes"
description = "Make a size strip and find the first detail that changes how you read a mark."
draft = true
[extra]
project = "GP-003"
label = "GP–003 / CONSTRUCTION"
next = "/projects/general-purpose-design/duck/"
action = "Notes · How small can a duck get?"
+++
Before you shrink a drawing, write down the smallest thing you’re willing to lose. For the Soft Serve duck I’d give up the two holes in the bill before I’d give up the gap above it.

You can test that decision in about the width of a phone.

## 01 / Make a size strip

Set your browser to 100% zoom. Read each row from the small end first. Look away between rows so you have to find the face again.

<figure>
<div class="samples">
<img src="/soft/soft-serve-light.svg" alt="Dark eyes and a vermilion bill on paper." width="16">
<img src="/soft/soft-serve-light.svg" alt="" width="24">
<img src="/soft/soft-serve-light.svg" alt="" width="32">
<img src="/soft/soft-serve-light.svg" alt="" width="52">
<img src="/soft/soft-serve-light.svg" alt="" width="76">
</div>
<div class="samples">
<img src="/soft/soft-serve-dark.svg" alt="Cream eyes and an orange bill on charcoal." width="16">
<img src="/soft/soft-serve-dark.svg" alt="" width="24">
<img src="/soft/soft-serve-dark.svg" alt="" width="32">
<img src="/soft/soft-serve-dark.svg" alt="" width="52">
<img src="/soft/soft-serve-dark.svg" alt="" width="76">
</div>
<figcaption>Fig. 1 / Both rows run 16, 24, 32, 52 and 76 CSS pixels wide. The drawings keep their proportions.</figcaption>
</figure>

Pick out the two eyes. Find a sliver of background between them and the bill. Now look for the two openings in the bill. Write down the first width where you can see each feature comfortably. Your phone and laptop may give you different answers.

## 02 / Measure the gap

In the original drawing the bottom of each eye sits 6.4 units above the flat top of the bill. The drawing is 120 units wide. To estimate the gap at 16 pixels, shrink both measurements by the same amount.

**6.4 × 16 ÷ 120 ≈ 0.85 pixels**

That’s a good place to look for trouble. A screen with several device pixels to each CSS pixel has more room to draw that gap. Try the strip on a second display before you redraw anything.

## 03 / Put it back to work

A mark in a row of identical marks is easy to recognize. Open this page among a dozen other tabs. Switch away, wait a moment and find the duck again.

If the holes disappear but you can still find the face, keep the drawing. If the eyes run into the bill, try moving them up slightly in a separate small-size study. Put both versions back in the strip. Stop as soon as you can read the expression again.
