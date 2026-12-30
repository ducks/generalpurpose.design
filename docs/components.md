# Assembly

soft.html supplies the studio shell. project-extras.html matches writing to a GP number for links inside the exhibits. design-brief.html supplies the common project layout. See the fields in docs/content.md. directory.html lists examples. catalog.html lists dated projects. The style guide and cover each extend soft.html.

For the original exhibit layouts, base.html supplies the skip link, navigation, SEO, optional scripts and footer. The title, theme, head and content blocks are overridable. record.html, photo.html and spec.html consume a project variable named p. The page template can set p to page before including them. Supply cover and alt together. The optional small source is 900 pixels wide. Match the full image width to the photo template or customize the source set.

Markdown examples for trusted authors

    {{ figure(src="plan.svg", alt="Side elevation", caption="Fig. 1 / Side") }}

    {{ compare(before="v1.webp", before_alt="Initial", after="v2.webp", after_alt="Revision") }}

    {{ prototype(src="demo.html", title="Working example", height=540) }}

    {% gallery() %}
    ![Front](front.webp)

    ![Back](back.webp)
    {% end %}

The prototype runs in a sandbox with scripts only. Use custom shortcodes or a dedicated template for interactive pieces needing more control. Place drawings, CSS and media next to project Markdown. Provide a readable static baseline, keyboard controls and an alternative to motion. Mainline’s selector opens native details even without scripts. Ticket changes live in the document only.
