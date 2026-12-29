// Read the rendered styles so the guide stays in sync with the site.
const samples = [...document.querySelectorAll("[data-type]")].map((element) => {
  const measurement = document.createElement("code");
  element.closest("dd").previousElementSibling.append(measurement);
  return { element, measurement };
});

function measure() {
  for (const { element, measurement } of samples) {
    const { fontSize, lineHeight } = getComputedStyle(element);
    const size = Math.round(parseFloat(fontSize));
    const leading =
      lineHeight === "normal"
        ? "normal"
        : Math.round(parseFloat(lineHeight)) + "px";
    const value = size + "px / " + leading;
    if (measurement.textContent !== value) measurement.textContent = value;
  }
}
document.querySelector("#measure-key").hidden = false;
const observer = new ResizeObserver(measure);
for (const { element } of samples) observer.observe(element);

const swatches = [...document.querySelectorAll("[data-swatch]")].map(
  (element) => {
    const hex = document.createElement("code");
    element.parentElement.append(hex);
    return { element, hex };
  },
);
function colors() {
  for (const { element, hex } of swatches) {
    const value = getComputedStyle(element).getPropertyValue("--swatch").trim();
    hex.textContent = value.toUpperCase();
    // Print the palette the reader selected, even when the page prints on white.
    element.style.setProperty("--selected-color", value);
  }
}
colors();
new MutationObserver(colors).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-scheme"],
});
