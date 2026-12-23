// rohith-portfolio-v4/src/js/parts/hover.js
function hover(el) {
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.hidden = true;
  el.append(tip);
  let cur = null;
  const show = (m) => {
    if (m === cur) return;
    cur?.classList.remove("hot");
    cur = m;
    if (!m) {
      tip.hidden = true;
      return;
    }
    m.classList.add("hot");
    const [head, ...rest] = m.dataset.tip.split("|");
    tip.textContent = "";
    const h = document.createElement("p");
    h.textContent = head;
    tip.append(h);
    for (let i = 0; i < rest.length; i += 2) {
      const p = document.createElement("p"), b = document.createElement("b");
      b.textContent = rest[i];
      p.append(b, " " + (rest[i + 1] || ""));
      tip.append(p);
    }
    tip.hidden = false;
    const a = el.getBoundingClientRect(), r = (m.querySelector(".track") || m).getBoundingClientRect(), t = tip.getBoundingClientRect();
    const x = Math.max(0, Math.min(a.width - t.width, r.left - a.left + r.width / 2 - t.width / 2)), up = r.top - t.height - 12 > 70;
    tip.style.transform = `translate(${x}px, ${up ? r.top - a.top - t.height - 10 : r.bottom - a.top + 10}px)`;
  };
  el.addEventListener("pointerover", (e) => show(e.target.closest("[data-tip]")));
  el.addEventListener("pointerleave", () => show(null));
  el.addEventListener("focusin", (e) => show(e.target.closest("[data-tip]")));
  el.addEventListener("focusout", () => show(null));
  el.addEventListener("keydown", (e) => {
    if (e.key === "Escape") show(null);
  });
}
export {
  hover as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vc3JjL2pzL3BhcnRzL2hvdmVyLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvLyBPbmUgc21hbGwgYm94IHRoYXQgc2hvd3MgdGhlIGV4YWN0IHZhbHVlcyBvZiBhIG1hcmssIGZvciB0aGUgcG9pbnRlciBhbmQgZm9yIHRoZSBrZXlib2FyZC4gVGV4dCBpcyBzZXQgYXMgdGV4dCwgbmV2ZXIgYXMgbWFya3VwLlxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gaG92ZXIoZWwpIHtcbiAgY29uc3QgdGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7IHRpcC5jbGFzc05hbWUgPSAndGlwJzsgdGlwLmhpZGRlbiA9IHRydWU7IGVsLmFwcGVuZCh0aXApOyBsZXQgY3VyID0gbnVsbDtcbiAgY29uc3Qgc2hvdyA9IChtKSA9PiB7IGlmIChtID09PSBjdXIpIHJldHVybjsgY3VyPy5jbGFzc0xpc3QucmVtb3ZlKCdob3QnKTsgY3VyID0gbTsgaWYgKCFtKSB7IHRpcC5oaWRkZW4gPSB0cnVlOyByZXR1cm47IH0gbS5jbGFzc0xpc3QuYWRkKCdob3QnKTsgY29uc3QgW2hlYWQsIC4uLnJlc3RdID0gbS5kYXRhc2V0LnRpcC5zcGxpdCgnfCcpOyB0aXAudGV4dENvbnRlbnQgPSAnJzsgY29uc3QgaCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTsgaC50ZXh0Q29udGVudCA9IGhlYWQ7IHRpcC5hcHBlbmQoaCk7IGZvciAobGV0IGkgPSAwOyBpIDwgcmVzdC5sZW5ndGg7IGkgKz0gMikgeyBjb25zdCBwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgncCcpLCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYicpOyBiLnRleHRDb250ZW50ID0gcmVzdFtpXTsgcC5hcHBlbmQoYiwgJyAnICsgKHJlc3RbaSArIDFdIHx8ICcnKSk7IHRpcC5hcHBlbmQocCk7IH0gdGlwLmhpZGRlbiA9IGZhbHNlOyBjb25zdCBhID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCksIHIgPSAobS5xdWVyeVNlbGVjdG9yKCcudHJhY2snKSB8fCBtKS5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSwgdCA9IHRpcC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTsgY29uc3QgeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGEud2lkdGggLSB0LndpZHRoLCByLmxlZnQgLSBhLmxlZnQgKyByLndpZHRoIC8gMiAtIHQud2lkdGggLyAyKSksIHVwID0gci50b3AgLSB0LmhlaWdodCAtIDEyID4gNzA7IHRpcC5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlKCR7eH1weCwgJHsodXAgPyByLnRvcCAtIGEudG9wIC0gdC5oZWlnaHQgLSAxMCA6IHIuYm90dG9tIC0gYS50b3AgKyAxMCl9cHgpYDsgfTtcbiAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm92ZXInLCAoZSkgPT4gc2hvdyhlLnRhcmdldC5jbG9zZXN0KCdbZGF0YS10aXBdJykpKTsgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4gc2hvdyhudWxsKSk7IGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2ZvY3VzaW4nLCAoZSkgPT4gc2hvdyhlLnRhcmdldC5jbG9zZXN0KCdbZGF0YS10aXBdJykpKTsgZWwuYWRkRXZlbnRMaXN0ZW5lcignZm9jdXNvdXQnLCAoKSA9PiBzaG93KG51bGwpKTsgZWwuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7IGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHNob3cobnVsbCk7IH0pO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUNlLFNBQVIsTUFBdUIsSUFBSTtBQUNoQyxRQUFNLE1BQU0sU0FBUyxjQUFjLEtBQUs7QUFBRyxNQUFJLFlBQVk7QUFBTyxNQUFJLFNBQVM7QUFBTSxLQUFHLE9BQU8sR0FBRztBQUFHLE1BQUksTUFBTTtBQUMvRyxRQUFNLE9BQU8sQ0FBQyxNQUFNO0FBQUUsUUFBSSxNQUFNLElBQUs7QUFBUSxTQUFLLFVBQVUsT0FBTyxLQUFLO0FBQUcsVUFBTTtBQUFHLFFBQUksQ0FBQyxHQUFHO0FBQUUsVUFBSSxTQUFTO0FBQU07QUFBQSxJQUFRO0FBQUUsTUFBRSxVQUFVLElBQUksS0FBSztBQUFHLFVBQU0sQ0FBQyxNQUFNLEdBQUcsSUFBSSxJQUFJLEVBQUUsUUFBUSxJQUFJLE1BQU0sR0FBRztBQUFHLFFBQUksY0FBYztBQUFJLFVBQU0sSUFBSSxTQUFTLGNBQWMsR0FBRztBQUFHLE1BQUUsY0FBYztBQUFNLFFBQUksT0FBTyxDQUFDO0FBQUcsYUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUUsWUFBTSxJQUFJLFNBQVMsY0FBYyxHQUFHLEdBQUcsSUFBSSxTQUFTLGNBQWMsR0FBRztBQUFHLFFBQUUsY0FBYyxLQUFLLENBQUM7QUFBRyxRQUFFLE9BQU8sR0FBRyxPQUFPLEtBQUssSUFBSSxDQUFDLEtBQUssR0FBRztBQUFHLFVBQUksT0FBTyxDQUFDO0FBQUEsSUFBRztBQUFFLFFBQUksU0FBUztBQUFPLFVBQU0sSUFBSSxHQUFHLHNCQUFzQixHQUFHLEtBQUssRUFBRSxjQUFjLFFBQVEsS0FBSyxHQUFHLHNCQUFzQixHQUFHLElBQUksSUFBSSxzQkFBc0I7QUFBRyxVQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEVBQUUsUUFBUSxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLFFBQVEsSUFBSSxFQUFFLFFBQVEsQ0FBQyxDQUFDLEdBQUcsS0FBSyxFQUFFLE1BQU0sRUFBRSxTQUFTLEtBQUs7QUFBSSxRQUFJLE1BQU0sWUFBWSxhQUFhLENBQUMsT0FBUSxLQUFLLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxTQUFTLEtBQUssRUFBRSxTQUFTLEVBQUUsTUFBTSxFQUFHO0FBQUEsRUFBTztBQUNyM0IsS0FBRyxpQkFBaUIsZUFBZSxDQUFDLE1BQU0sS0FBSyxFQUFFLE9BQU8sUUFBUSxZQUFZLENBQUMsQ0FBQztBQUFHLEtBQUcsaUJBQWlCLGdCQUFnQixNQUFNLEtBQUssSUFBSSxDQUFDO0FBQUcsS0FBRyxpQkFBaUIsV0FBVyxDQUFDLE1BQU0sS0FBSyxFQUFFLE9BQU8sUUFBUSxZQUFZLENBQUMsQ0FBQztBQUFHLEtBQUcsaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksQ0FBQztBQUFHLEtBQUcsaUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQUUsUUFBSSxFQUFFLFFBQVEsU0FBVSxNQUFLLElBQUk7QUFBQSxFQUFHLENBQUM7QUFDdlY7IiwKICAibmFtZXMiOiBbXQp9Cg==
