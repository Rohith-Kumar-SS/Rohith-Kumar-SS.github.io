// rohith-portfolio-v4/src/js/parts/compare.js
function compare(el) {
  const range = el.querySelector("input[type=range]"), box = el.querySelector("[data-box]");
  const set = (v) => {
    el.style.setProperty("--at", v + "%");
  };
  range.addEventListener("input", () => set(range.value));
  set(range.value);
  let on = false;
  const move = (e) => {
    const r = box.getBoundingClientRect(), v = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
    range.value = v;
    set(v);
  };
  box.addEventListener("pointerdown", (e) => {
    if (e.target === range) return;
    on = true;
    box.setPointerCapture(e.pointerId);
    move(e);
  });
  box.addEventListener("pointermove", (e) => {
    if (on) move(e);
  });
  for (const k of ["pointerup", "pointercancel"]) box.addEventListener(k, () => {
    on = false;
  });
}
export {
  compare as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vc3JjL2pzL3BhcnRzL2NvbXBhcmUuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8vIFR3byBwaWN0dXJlcyBvbiB0b3Agb2YgZWFjaCBvdGhlci4gVGhlIHJhbmdlIGlucHV0IG1vdmVzIHRoZSBlZGdlOyBkcmFnZ2luZyBvbiB0aGUgcGljdHVyZSBkb2VzIHRoZSBzYW1lLlxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gY29tcGFyZShlbCkge1xuICBjb25zdCByYW5nZSA9IGVsLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0W3R5cGU9cmFuZ2VdJyksIGJveCA9IGVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWJveF0nKTsgY29uc3Qgc2V0ID0gKHYpID0+IHsgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tYXQnLCB2ICsgJyUnKTsgfTsgcmFuZ2UuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiBzZXQocmFuZ2UudmFsdWUpKTsgc2V0KHJhbmdlLnZhbHVlKTtcbiAgbGV0IG9uID0gZmFsc2U7IGNvbnN0IG1vdmUgPSAoZSkgPT4geyBjb25zdCByID0gYm94LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLCB2ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoZS5jbGllbnRYIC0gci5sZWZ0KSAvIHIud2lkdGggKiAxMDApKTsgcmFuZ2UudmFsdWUgPSB2OyBzZXQodik7IH07XG4gIGJveC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7IGlmIChlLnRhcmdldCA9PT0gcmFuZ2UpIHJldHVybjsgb24gPSB0cnVlOyBib3guc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpOyBtb3ZlKGUpOyB9KTsgYm94LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHsgaWYgKG9uKSBtb3ZlKGUpOyB9KTsgZm9yIChjb25zdCBrIG9mIFsncG9pbnRlcnVwJywgJ3BvaW50ZXJjYW5jZWwnXSkgYm94LmFkZEV2ZW50TGlzdGVuZXIoaywgKCkgPT4geyBvbiA9IGZhbHNlOyB9KTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFDZSxTQUFSLFFBQXlCLElBQUk7QUFDbEMsUUFBTSxRQUFRLEdBQUcsY0FBYyxtQkFBbUIsR0FBRyxNQUFNLEdBQUcsY0FBYyxZQUFZO0FBQUcsUUFBTSxNQUFNLENBQUMsTUFBTTtBQUFFLE9BQUcsTUFBTSxZQUFZLFFBQVEsSUFBSSxHQUFHO0FBQUEsRUFBRztBQUFHLFFBQU0saUJBQWlCLFNBQVMsTUFBTSxJQUFJLE1BQU0sS0FBSyxDQUFDO0FBQUcsTUFBSSxNQUFNLEtBQUs7QUFDbE8sTUFBSSxLQUFLO0FBQU8sUUFBTSxPQUFPLENBQUMsTUFBTTtBQUFFLFVBQU0sSUFBSSxJQUFJLHNCQUFzQixHQUFHLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE1BQU0sRUFBRSxVQUFVLEVBQUUsUUFBUSxFQUFFLFFBQVEsR0FBRyxDQUFDO0FBQUcsVUFBTSxRQUFRO0FBQUcsUUFBSSxDQUFDO0FBQUEsRUFBRztBQUM1SyxNQUFJLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUFFLFFBQUksRUFBRSxXQUFXLE1BQU87QUFBUSxTQUFLO0FBQU0sUUFBSSxrQkFBa0IsRUFBRSxTQUFTO0FBQUcsU0FBSyxDQUFDO0FBQUEsRUFBRyxDQUFDO0FBQUcsTUFBSSxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFBRSxRQUFJLEdBQUksTUFBSyxDQUFDO0FBQUEsRUFBRyxDQUFDO0FBQUcsYUFBVyxLQUFLLENBQUMsYUFBYSxlQUFlLEVBQUcsS0FBSSxpQkFBaUIsR0FBRyxNQUFNO0FBQUUsU0FBSztBQUFBLEVBQU8sQ0FBQztBQUMxUzsiLAogICJuYW1lcyI6IFtdCn0K
