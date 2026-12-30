const $ = (selector) => document.querySelector(selector);
const proofs = [...document.querySelectorAll(".proofs figure")];
const switches = $(".switches");
function proof(index) {
  proofs.forEach((figure, i) => {
    figure.hidden = index !== i;
    switches.children[i].setAttribute("aria-pressed", i === index);
  });
}
proofs.forEach((figure, i) => {
  const button = document.createElement("button");
  button.textContent = figure.dataset.title;
  button.onclick = () => proof(i);
  switches.append(button);
});
switches.hidden = false;
proof(0);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
$("#trace").hidden = motion.matches;
motion.onchange = () => {
  $("#trace").hidden = motion.matches;
};
$("#trace").onclick = () => {
  if (motion.matches) return;
  document.querySelectorAll("#tracks path").forEach((path, i) => {
    path.getAnimations().forEach((a) => a.cancel());
    const length = path.getTotalLength();
    path.animate(
      [
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDasharray: length, strokeDashoffset: 0 },
      ],
      { duration: 1200, delay: i * 130, fill: "backwards" },
    );
  });
};
if (matchMedia("(max-width: 760px)").matches) $("#size").defaultValue = "38";
function specimen() {
  const size = $("#size").value;
  const space = Number($("#space").value) / 100;
  $("#sample").style.fontSize = size + "px";
  $("#sample").style.letterSpacing = space + "em";
  $("#sizeOut").value = size + " px";
  $("#spaceOut").value = space + " em";
}
$("#size").oninput = $("#space").oninput = specimen;
$("#reset").onclick = () => {
  for (const input of document.querySelectorAll(
    ".tester input, .tester textarea",
  ))
    input.value = input.defaultValue;
  specimen();
};
specimen();
const trains = [...document.querySelectorAll(".board details")];
const route = $("#route"),
  rides = $("#rides"),
  ticket = $("#ticket");
function stamp() {
  const name = trains[route.selectedIndex].dataset.name;
  const text = ticket.querySelectorAll("text");
  text[2].textContent = "NO. " + route.value.padStart(3, "0");
  text[3].textContent = name.toUpperCase();
  text[3].setAttribute("font-size", name.length > 8 ? "29" : "32");
  ticket
    .querySelectorAll("circle")
    .forEach((circle, i) =>
      circle.setAttribute("fill", i < +rides.value ? "#bb151b" : "none"),
    );
  ticket.setAttribute(
    "aria-label",
    "Frequent Rider, " + name + ", rides used " + rides.value,
  );
}
trains.forEach((row, i) => {
  row.ontoggle = () => {
    if (!row.open) return;
    route.selectedIndex = i;
    stamp();
  };
});
route.onchange = () => {
  trains[route.selectedIndex].open = true;
  stamp();
};
rides.onchange = stamp;
stamp();
$("#punch").hidden = false;
$("#print").onclick = () => {
  document.body.classList.add("pass-only");
  window.print();
};
window.addEventListener("afterprint", () =>
  document.body.classList.remove("pass-only"),
);

for (const button of document.querySelectorAll("[data-focus]")) {
  button.hidden = false;
  button.onclick = () => document.getElementById(button.dataset.focus).focus();
}
