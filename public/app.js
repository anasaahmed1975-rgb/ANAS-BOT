document.addEventListener("DOMContentLoaded", () => {
  console.log("ANAS BOT is ready");

  const button = document.querySelector("#status");
  if (button) {
    button.textContent = "المنصة جاهزة للتجربة";
  }
});
