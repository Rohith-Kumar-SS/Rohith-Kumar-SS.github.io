// rohith-portfolio-v4/src/js/parts/risk.js
var bands = [[85, "Critical"], [65, "High"], [40, "Medium"], [10, "Low"], [0, "Clean"]];
function risk(el) {
  const boxes = [...el.querySelectorAll("input[type=checkbox]")], ways = [...el.querySelectorAll("input[type=radio]")], num = el.querySelector("[data-score]"), band = el.querySelector("[data-band]"), why = el.querySelector("[data-why]"), ticks = [...el.querySelectorAll("[data-ticks] i")];
  let shown = 0, goal = 0, raf = 0, first = true;
  const paint = (v) => {
    num.textContent = Math.round(v);
    ticks.forEach((t, i) => t.classList.toggle("on", i < Math.round(v)));
  };
  const step = () => {
    shown += (goal - shown) * 0.16;
    if (Math.abs(goal - shown) < 0.4) shown = goal;
    paint(shown);
    raf = shown === goal ? 0 : requestAnimationFrame(step);
  };
  function update() {
    let odds = 1 / 999;
    for (const b of boxes) if (b.checked) odds *= +b.value;
    const raw = 100 * odds / (1 + odds), behaviour = Math.min(75, Math.round(raw)), floor = +(ways.find((w) => w.checked)?.value || 0);
    goal = Math.max(behaviour, floor);
    band.textContent = bands.find(([a]) => goal >= a)[1];
    el.dataset.level = band.textContent.toLowerCase();
    why.textContent = floor && floor > behaviour ? `A path to a marked wallet sets the score to at least ${floor}.` : raw > 75.5 ? `The odds alone would say ${Math.round(raw)}. Behaviour is cut off at 75.` : boxes.some((b) => b.checked) ? "Behaviour only. No path to a marked wallet." : "Nothing found. The starting chance is 1\xA0in\xA01,000.";
    if (first || document.documentElement.classList.contains("still")) {
      shown = goal;
      paint(goal);
      first = false;
    } else if (!raf) raf = requestAnimationFrame(step);
  }
  el.addEventListener("change", update);
  el.querySelector("[data-reset]")?.addEventListener("click", () => {
    boxes.forEach((b) => {
      b.checked = false;
    });
    if (ways[0]) ways[0].checked = true;
    update();
  });
  update();
  return () => cancelAnimationFrame(raf);
}
export {
  risk as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vc3JjL2pzL3BhcnRzL3Jpc2suanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8vIFRoZSByaXNrIHNjb3JlIG9mIENyeXB0byBGb3JlbnNpY3MsIHdpdGggdGhlIHdlaWdodHMgb2YgdGhlIHJlYWwgdG9vbDogYSBjaGFuY2Ugb2YgMSBpbiAxLDAwMCwgbXVsdGlwbGllZCBieSBldmVyeSBwYXR0ZXJuIHRoYXQgaXMgZm91bmQuXG5jb25zdCBiYW5kcyA9IFtbODUsICdDcml0aWNhbCddLCBbNjUsICdIaWdoJ10sIFs0MCwgJ01lZGl1bSddLCBbMTAsICdMb3cnXSwgWzAsICdDbGVhbiddXTtcbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIHJpc2soZWwpIHtcbiAgY29uc3QgYm94ZXMgPSBbLi4uZWwucXVlcnlTZWxlY3RvckFsbCgnaW5wdXRbdHlwZT1jaGVja2JveF0nKV0sIHdheXMgPSBbLi4uZWwucXVlcnlTZWxlY3RvckFsbCgnaW5wdXRbdHlwZT1yYWRpb10nKV0sIG51bSA9IGVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXNjb3JlXScpLCBiYW5kID0gZWwucXVlcnlTZWxlY3RvcignW2RhdGEtYmFuZF0nKSwgd2h5ID0gZWwucXVlcnlTZWxlY3RvcignW2RhdGEtd2h5XScpLCB0aWNrcyA9IFsuLi5lbC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS10aWNrc10gaScpXTtcbiAgbGV0IHNob3duID0gMCwgZ29hbCA9IDAsIHJhZiA9IDAsIGZpcnN0ID0gdHJ1ZTtcbiAgY29uc3QgcGFpbnQgPSAodikgPT4geyBudW0udGV4dENvbnRlbnQgPSBNYXRoLnJvdW5kKHYpOyB0aWNrcy5mb3JFYWNoKCh0LCBpKSA9PiB0LmNsYXNzTGlzdC50b2dnbGUoJ29uJywgaSA8IE1hdGgucm91bmQodikpKTsgfTtcbiAgY29uc3Qgc3RlcCA9ICgpID0+IHsgc2hvd24gKz0gKGdvYWwgLSBzaG93bikgKiAuMTY7IGlmIChNYXRoLmFicyhnb2FsIC0gc2hvd24pIDwgLjQpIHNob3duID0gZ29hbDsgcGFpbnQoc2hvd24pOyByYWYgPSBzaG93biA9PT0gZ29hbCA/IDAgOiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoc3RlcCk7IH07XG4gIGZ1bmN0aW9uIHVwZGF0ZSgpIHtcbiAgICBsZXQgb2RkcyA9IDEgLyA5OTk7IGZvciAoY29uc3QgYiBvZiBib3hlcykgaWYgKGIuY2hlY2tlZCkgb2RkcyAqPSArYi52YWx1ZTsgY29uc3QgcmF3ID0gMTAwICogb2RkcyAvICgxICsgb2RkcyksIGJlaGF2aW91ciA9IE1hdGgubWluKDc1LCBNYXRoLnJvdW5kKHJhdykpLCBmbG9vciA9ICsod2F5cy5maW5kKCh3KSA9PiB3LmNoZWNrZWQpPy52YWx1ZSB8fCAwKTtcbiAgICBnb2FsID0gTWF0aC5tYXgoYmVoYXZpb3VyLCBmbG9vcik7IGJhbmQudGV4dENvbnRlbnQgPSBiYW5kcy5maW5kKChbYV0pID0+IGdvYWwgPj0gYSlbMV07IGVsLmRhdGFzZXQubGV2ZWwgPSBiYW5kLnRleHRDb250ZW50LnRvTG93ZXJDYXNlKCk7XG4gICAgd2h5LnRleHRDb250ZW50ID0gZmxvb3IgJiYgZmxvb3IgPiBiZWhhdmlvdXIgPyBgQSBwYXRoIHRvIGEgbWFya2VkIHdhbGxldCBzZXRzIHRoZSBzY29yZSB0byBhdCBsZWFzdCAke2Zsb29yfS5gIDogcmF3ID4gNzUuNSA/IGBUaGUgb2RkcyBhbG9uZSB3b3VsZCBzYXkgJHtNYXRoLnJvdW5kKHJhdyl9LiBCZWhhdmlvdXIgaXMgY3V0IG9mZiBhdCA3NS5gIDogYm94ZXMuc29tZSgoYikgPT4gYi5jaGVja2VkKSA/ICdCZWhhdmlvdXIgb25seS4gTm8gcGF0aCB0byBhIG1hcmtlZCB3YWxsZXQuJyA6ICdOb3RoaW5nIGZvdW5kLiBUaGUgc3RhcnRpbmcgY2hhbmNlIGlzIDFcdTAwQTBpblx1MDBBMDEsMDAwLic7XG4gICAgaWYgKGZpcnN0IHx8IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5jbGFzc0xpc3QuY29udGFpbnMoJ3N0aWxsJykpIHsgc2hvd24gPSBnb2FsOyBwYWludChnb2FsKTsgZmlyc3QgPSBmYWxzZTsgfSBlbHNlIGlmICghcmFmKSByYWYgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoc3RlcCk7XG4gIH1cbiAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgdXBkYXRlKTsgZWwucXVlcnlTZWxlY3RvcignW2RhdGEtcmVzZXRdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4geyBib3hlcy5mb3JFYWNoKChiKSA9PiB7IGIuY2hlY2tlZCA9IGZhbHNlOyB9KTsgaWYgKHdheXNbMF0pIHdheXNbMF0uY2hlY2tlZCA9IHRydWU7IHVwZGF0ZSgpOyB9KTsgdXBkYXRlKCk7XG4gIHJldHVybiAoKSA9PiBjYW5jZWxBbmltYXRpb25GcmFtZShyYWYpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUNBLElBQU0sUUFBUSxDQUFDLENBQUMsSUFBSSxVQUFVLEdBQUcsQ0FBQyxJQUFJLE1BQU0sR0FBRyxDQUFDLElBQUksUUFBUSxHQUFHLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxHQUFHLE9BQU8sQ0FBQztBQUN6RSxTQUFSLEtBQXNCLElBQUk7QUFDL0IsUUFBTSxRQUFRLENBQUMsR0FBRyxHQUFHLGlCQUFpQixzQkFBc0IsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxHQUFHLEdBQUcsaUJBQWlCLG1CQUFtQixDQUFDLEdBQUcsTUFBTSxHQUFHLGNBQWMsY0FBYyxHQUFHLE9BQU8sR0FBRyxjQUFjLGFBQWEsR0FBRyxNQUFNLEdBQUcsY0FBYyxZQUFZLEdBQUcsUUFBUSxDQUFDLEdBQUcsR0FBRyxpQkFBaUIsZ0JBQWdCLENBQUM7QUFDN1IsTUFBSSxRQUFRLEdBQUcsT0FBTyxHQUFHLE1BQU0sR0FBRyxRQUFRO0FBQzFDLFFBQU0sUUFBUSxDQUFDLE1BQU07QUFBRSxRQUFJLGNBQWMsS0FBSyxNQUFNLENBQUM7QUFBRyxVQUFNLFFBQVEsQ0FBQyxHQUFHLE1BQU0sRUFBRSxVQUFVLE9BQU8sTUFBTSxJQUFJLEtBQUssTUFBTSxDQUFDLENBQUMsQ0FBQztBQUFBLEVBQUc7QUFDOUgsUUFBTSxPQUFPLE1BQU07QUFBRSxjQUFVLE9BQU8sU0FBUztBQUFLLFFBQUksS0FBSyxJQUFJLE9BQU8sS0FBSyxJQUFJLElBQUksU0FBUTtBQUFNLFVBQU0sS0FBSztBQUFHLFVBQU0sVUFBVSxPQUFPLElBQUksc0JBQXNCLElBQUk7QUFBQSxFQUFHO0FBQ3pLLFdBQVMsU0FBUztBQUNoQixRQUFJLE9BQU8sSUFBSTtBQUFLLGVBQVcsS0FBSyxNQUFPLEtBQUksRUFBRSxRQUFTLFNBQVEsQ0FBQyxFQUFFO0FBQU8sVUFBTSxNQUFNLE1BQU0sUUFBUSxJQUFJLE9BQU8sWUFBWSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sR0FBRyxDQUFDLEdBQUcsUUFBUSxFQUFFLEtBQUssS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEdBQUcsU0FBUztBQUM1TSxXQUFPLEtBQUssSUFBSSxXQUFXLEtBQUs7QUFBRyxTQUFLLGNBQWMsTUFBTSxLQUFLLENBQUMsQ0FBQyxDQUFDLE1BQU0sUUFBUSxDQUFDLEVBQUUsQ0FBQztBQUFHLE9BQUcsUUFBUSxRQUFRLEtBQUssWUFBWSxZQUFZO0FBQ3pJLFFBQUksY0FBYyxTQUFTLFFBQVEsWUFBWSx3REFBd0QsS0FBSyxNQUFNLE1BQU0sT0FBTyw0QkFBNEIsS0FBSyxNQUFNLEdBQUcsQ0FBQyxrQ0FBa0MsTUFBTSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sSUFBSSxnREFBZ0Q7QUFDM1IsUUFBSSxTQUFTLFNBQVMsZ0JBQWdCLFVBQVUsU0FBUyxPQUFPLEdBQUc7QUFBRSxjQUFRO0FBQU0sWUFBTSxJQUFJO0FBQUcsY0FBUTtBQUFBLElBQU8sV0FBVyxDQUFDLElBQUssT0FBTSxzQkFBc0IsSUFBSTtBQUFBLEVBQ2xLO0FBQ0EsS0FBRyxpQkFBaUIsVUFBVSxNQUFNO0FBQUcsS0FBRyxjQUFjLGNBQWMsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQUUsVUFBTSxRQUFRLENBQUMsTUFBTTtBQUFFLFFBQUUsVUFBVTtBQUFBLElBQU8sQ0FBQztBQUFHLFFBQUksS0FBSyxDQUFDLEVBQUcsTUFBSyxDQUFDLEVBQUUsVUFBVTtBQUFNLFdBQU87QUFBQSxFQUFHLENBQUM7QUFBRyxTQUFPO0FBQ25OLFNBQU8sTUFBTSxxQkFBcUIsR0FBRztBQUN2QzsiLAogICJuYW1lcyI6IFtdCn0K
