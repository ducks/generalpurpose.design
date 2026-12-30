const size = document.querySelector("#duck-size");
const test = document.querySelector(".duck-test");
function resizeDuck() {
  test.style.setProperty("--mark", size.value + "px");
  test.querySelector("output").value = size.value + " px";
}
size.closest("label").hidden = false;
size.addEventListener("input", resizeDuck);
resizeDuck();

// A trip through Projects can land on this brief inside the preview.
if (window === window.top) {
  const proof = document.querySelector(".studio-proof");
  const frame = proof.querySelector("template").content.firstElementChild.cloneNode(true);
  proof.append(frame);
  proof.hidden = false;
  proof.querySelector("button").addEventListener("click", () => {
    frame.src = "/";
    frame.focus();
  });
}
