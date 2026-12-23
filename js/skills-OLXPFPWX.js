// rohith-portfolio-v4/src/js/parts/skills.js
function skills(el) {
  const chips = [...el.querySelectorAll("[data-skill]")], names = [...el.querySelectorAll("[data-id]")], say = el.querySelector(".sk-say"), first = say.textContent, small = matchMedia("(max-width: 860px)");
  let held = null, here = null;
  const paint = (ids, on) => {
    el.classList.toggle("picking", !!on);
    names.forEach((n) => n.classList.toggle("hit", !!on && ids.includes(n.dataset.id)));
  };
  const show = (chip) => {
    chips.forEach((c) => c.classList.toggle("hot", c === chip));
    if (!chip) {
      paint([], false);
      say.textContent = first;
      return;
    }
    const ids = chip.dataset.skill.split(" ");
    paint(ids, true);
    say.textContent = `${chip.textContent}: ${ids.length} ${ids.length === 1 ? "project" : "projects"}`;
  };
  const below = (chip) => {
    here?.remove();
    here = null;
    if (!chip || !small.matches) return;
    const ids = chip.dataset.skill.split(" ");
    here = document.createElement("ul");
    here.className = "sk-here d";
    here.append(...names.filter((n) => ids.includes(n.dataset.id)).map((n) => {
      const li = document.createElement("li"), a = n.cloneNode(true);
      a.className = "";
      li.append(a);
      return li;
    }));
    chip.closest(".sk-group").append(here);
  };
  const hold = (chip) => {
    held = held === chip ? null : chip;
    chips.forEach((c) => c.setAttribute("aria-pressed", c === held));
    show(held);
    below(held);
  };
  chips.forEach((c) => {
    c.addEventListener("click", () => hold(c));
    c.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") show(c);
    });
    c.addEventListener("pointerleave", () => show(held));
  });
  names.forEach((n) => {
    const on = () => {
      chips.forEach((c) => c.classList.toggle("hot", c.dataset.skill.split(" ").includes(n.dataset.id)));
      el.classList.add("reading");
    }, off = () => {
      el.classList.remove("reading");
      chips.forEach((c) => c.classList.toggle("hot", c === held));
    };
    n.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") on();
    });
    n.addEventListener("pointerleave", off);
    n.addEventListener("focus", on);
    n.addEventListener("blur", off);
  });
}
export {
  skills as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vc3JjL2pzL3BhcnRzL3NraWxscy5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLy8gQ2hvb3NlIGEgc2tpbGwgYW5kIHRoZSBwcm9qZWN0cyB0aGF0IHVzZWQgaXQgc3RhbmQgb3V0IGluIHRoZSBsaXN0LiBQb2ludGluZyBhdCBhIHByb2plY3Qgc2hvd3MgaXRzIHNraWxscyB0aGUgb3RoZXIgd2F5IHJvdW5kLlxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gc2tpbGxzKGVsKSB7XG4gIGNvbnN0IGNoaXBzID0gWy4uLmVsLnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLXNraWxsXScpXSwgbmFtZXMgPSBbLi4uZWwucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtaWRdJyldLCBzYXkgPSBlbC5xdWVyeVNlbGVjdG9yKCcuc2stc2F5JyksIGZpcnN0ID0gc2F5LnRleHRDb250ZW50LCBzbWFsbCA9IG1hdGNoTWVkaWEoJyhtYXgtd2lkdGg6IDg2MHB4KScpOyBsZXQgaGVsZCA9IG51bGwsIGhlcmUgPSBudWxsO1xuICBjb25zdCBwYWludCA9IChpZHMsIG9uKSA9PiB7IGVsLmNsYXNzTGlzdC50b2dnbGUoJ3BpY2tpbmcnLCAhIW9uKTsgbmFtZXMuZm9yRWFjaCgobikgPT4gbi5jbGFzc0xpc3QudG9nZ2xlKCdoaXQnLCAhIW9uICYmIGlkcy5pbmNsdWRlcyhuLmRhdGFzZXQuaWQpKSk7IH07XG4gIGNvbnN0IHNob3cgPSAoY2hpcCkgPT4geyBjaGlwcy5mb3JFYWNoKChjKSA9PiBjLmNsYXNzTGlzdC50b2dnbGUoJ2hvdCcsIGMgPT09IGNoaXApKTsgaWYgKCFjaGlwKSB7IHBhaW50KFtdLCBmYWxzZSk7IHNheS50ZXh0Q29udGVudCA9IGZpcnN0OyByZXR1cm47IH0gY29uc3QgaWRzID0gY2hpcC5kYXRhc2V0LnNraWxsLnNwbGl0KCcgJyk7IHBhaW50KGlkcywgdHJ1ZSk7IHNheS50ZXh0Q29udGVudCA9IGAke2NoaXAudGV4dENvbnRlbnR9OiAke2lkcy5sZW5ndGh9ICR7aWRzLmxlbmd0aCA9PT0gMSA/ICdwcm9qZWN0JyA6ICdwcm9qZWN0cyd9YDsgfTtcbiAgLy8gb24gYSBwaG9uZSB0aGUgbG9uZyBsaXN0IHdvdWxkIGJlIGZhciBiZWxvdyB0aGUgZmluZ2VyLCBzbyB0aGUgcHJvamVjdHMgb3BlbiByaWdodCB1bmRlciB0aGUgZ3JvdXAgdGhhdCB3YXMgdGFwcGVkXG4gIGNvbnN0IGJlbG93ID0gKGNoaXApID0+IHsgaGVyZT8ucmVtb3ZlKCk7IGhlcmUgPSBudWxsOyBpZiAoIWNoaXAgfHwgIXNtYWxsLm1hdGNoZXMpIHJldHVybjsgY29uc3QgaWRzID0gY2hpcC5kYXRhc2V0LnNraWxsLnNwbGl0KCcgJyk7IGhlcmUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd1bCcpOyBoZXJlLmNsYXNzTmFtZSA9ICdzay1oZXJlIGQnOyBoZXJlLmFwcGVuZCguLi5uYW1lcy5maWx0ZXIoKG4pID0+IGlkcy5pbmNsdWRlcyhuLmRhdGFzZXQuaWQpKS5tYXAoKG4pID0+IHsgY29uc3QgbGkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdsaScpLCBhID0gbi5jbG9uZU5vZGUodHJ1ZSk7IGEuY2xhc3NOYW1lID0gJyc7IGxpLmFwcGVuZChhKTsgcmV0dXJuIGxpOyB9KSk7IGNoaXAuY2xvc2VzdCgnLnNrLWdyb3VwJykuYXBwZW5kKGhlcmUpOyB9O1xuICBjb25zdCBob2xkID0gKGNoaXApID0+IHsgaGVsZCA9IGhlbGQgPT09IGNoaXAgPyBudWxsIDogY2hpcDsgY2hpcHMuZm9yRWFjaCgoYykgPT4gYy5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIGMgPT09IGhlbGQpKTsgc2hvdyhoZWxkKTsgYmVsb3coaGVsZCk7IH07XG4gIGNoaXBzLmZvckVhY2goKGMpID0+IHsgYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhvbGQoYykpOyBjLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJlbnRlcicsIChlKSA9PiB7IGlmIChlLnBvaW50ZXJUeXBlID09PSAnbW91c2UnKSBzaG93KGMpOyB9KTsgYy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiBzaG93KGhlbGQpKTsgfSk7XG4gIG5hbWVzLmZvckVhY2goKG4pID0+IHsgY29uc3Qgb24gPSAoKSA9PiB7IGNoaXBzLmZvckVhY2goKGMpID0+IGMuY2xhc3NMaXN0LnRvZ2dsZSgnaG90JywgYy5kYXRhc2V0LnNraWxsLnNwbGl0KCcgJykuaW5jbHVkZXMobi5kYXRhc2V0LmlkKSkpOyBlbC5jbGFzc0xpc3QuYWRkKCdyZWFkaW5nJyk7IH0sIG9mZiA9ICgpID0+IHsgZWwuY2xhc3NMaXN0LnJlbW92ZSgncmVhZGluZycpOyBjaGlwcy5mb3JFYWNoKChjKSA9PiBjLmNsYXNzTGlzdC50b2dnbGUoJ2hvdCcsIGMgPT09IGhlbGQpKTsgfTsgbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZW50ZXInLCAoZSkgPT4geyBpZiAoZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykgb24oKTsgfSk7IG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgb2ZmKTsgbi5hZGRFdmVudExpc3RlbmVyKCdmb2N1cycsIG9uKTsgbi5hZGRFdmVudExpc3RlbmVyKCdibHVyJywgb2ZmKTsgfSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQ2UsU0FBUixPQUF3QixJQUFJO0FBQ2pDLFFBQU0sUUFBUSxDQUFDLEdBQUcsR0FBRyxpQkFBaUIsY0FBYyxDQUFDLEdBQUcsUUFBUSxDQUFDLEdBQUcsR0FBRyxpQkFBaUIsV0FBVyxDQUFDLEdBQUcsTUFBTSxHQUFHLGNBQWMsU0FBUyxHQUFHLFFBQVEsSUFBSSxhQUFhLFFBQVEsV0FBVyxvQkFBb0I7QUFBRyxNQUFJLE9BQU8sTUFBTSxPQUFPO0FBQ3JPLFFBQU0sUUFBUSxDQUFDLEtBQUssT0FBTztBQUFFLE9BQUcsVUFBVSxPQUFPLFdBQVcsQ0FBQyxDQUFDLEVBQUU7QUFBRyxVQUFNLFFBQVEsQ0FBQyxNQUFNLEVBQUUsVUFBVSxPQUFPLE9BQU8sQ0FBQyxDQUFDLE1BQU0sSUFBSSxTQUFTLEVBQUUsUUFBUSxFQUFFLENBQUMsQ0FBQztBQUFBLEVBQUc7QUFDeEosUUFBTSxPQUFPLENBQUMsU0FBUztBQUFFLFVBQU0sUUFBUSxDQUFDLE1BQU0sRUFBRSxVQUFVLE9BQU8sT0FBTyxNQUFNLElBQUksQ0FBQztBQUFHLFFBQUksQ0FBQyxNQUFNO0FBQUUsWUFBTSxDQUFDLEdBQUcsS0FBSztBQUFHLFVBQUksY0FBYztBQUFPO0FBQUEsSUFBUTtBQUFFLFVBQU0sTUFBTSxLQUFLLFFBQVEsTUFBTSxNQUFNLEdBQUc7QUFBRyxVQUFNLEtBQUssSUFBSTtBQUFHLFFBQUksY0FBYyxHQUFHLEtBQUssV0FBVyxLQUFLLElBQUksTUFBTSxJQUFJLElBQUksV0FBVyxJQUFJLFlBQVksVUFBVTtBQUFBLEVBQUk7QUFFMVQsUUFBTSxRQUFRLENBQUMsU0FBUztBQUFFLFVBQU0sT0FBTztBQUFHLFdBQU87QUFBTSxRQUFJLENBQUMsUUFBUSxDQUFDLE1BQU0sUUFBUztBQUFRLFVBQU0sTUFBTSxLQUFLLFFBQVEsTUFBTSxNQUFNLEdBQUc7QUFBRyxXQUFPLFNBQVMsY0FBYyxJQUFJO0FBQUcsU0FBSyxZQUFZO0FBQWEsU0FBSyxPQUFPLEdBQUcsTUFBTSxPQUFPLENBQUMsTUFBTSxJQUFJLFNBQVMsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLElBQUksQ0FBQyxNQUFNO0FBQUUsWUFBTSxLQUFLLFNBQVMsY0FBYyxJQUFJLEdBQUcsSUFBSSxFQUFFLFVBQVUsSUFBSTtBQUFHLFFBQUUsWUFBWTtBQUFJLFNBQUcsT0FBTyxDQUFDO0FBQUcsYUFBTztBQUFBLElBQUksQ0FBQyxDQUFDO0FBQUcsU0FBSyxRQUFRLFdBQVcsRUFBRSxPQUFPLElBQUk7QUFBQSxFQUFHO0FBQzlhLFFBQU0sT0FBTyxDQUFDLFNBQVM7QUFBRSxXQUFPLFNBQVMsT0FBTyxPQUFPO0FBQU0sVUFBTSxRQUFRLENBQUMsTUFBTSxFQUFFLGFBQWEsZ0JBQWdCLE1BQU0sSUFBSSxDQUFDO0FBQUcsU0FBSyxJQUFJO0FBQUcsVUFBTSxJQUFJO0FBQUEsRUFBRztBQUN4SixRQUFNLFFBQVEsQ0FBQyxNQUFNO0FBQUUsTUFBRSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssQ0FBQyxDQUFDO0FBQUcsTUFBRSxpQkFBaUIsZ0JBQWdCLENBQUMsTUFBTTtBQUFFLFVBQUksRUFBRSxnQkFBZ0IsUUFBUyxNQUFLLENBQUM7QUFBQSxJQUFHLENBQUM7QUFBRyxNQUFFLGlCQUFpQixnQkFBZ0IsTUFBTSxLQUFLLElBQUksQ0FBQztBQUFBLEVBQUcsQ0FBQztBQUNsTixRQUFNLFFBQVEsQ0FBQyxNQUFNO0FBQUUsVUFBTSxLQUFLLE1BQU07QUFBRSxZQUFNLFFBQVEsQ0FBQyxNQUFNLEVBQUUsVUFBVSxPQUFPLE9BQU8sRUFBRSxRQUFRLE1BQU0sTUFBTSxHQUFHLEVBQUUsU0FBUyxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUM7QUFBRyxTQUFHLFVBQVUsSUFBSSxTQUFTO0FBQUEsSUFBRyxHQUFHLE1BQU0sTUFBTTtBQUFFLFNBQUcsVUFBVSxPQUFPLFNBQVM7QUFBRyxZQUFNLFFBQVEsQ0FBQyxNQUFNLEVBQUUsVUFBVSxPQUFPLE9BQU8sTUFBTSxJQUFJLENBQUM7QUFBQSxJQUFHO0FBQUcsTUFBRSxpQkFBaUIsZ0JBQWdCLENBQUMsTUFBTTtBQUFFLFVBQUksRUFBRSxnQkFBZ0IsUUFBUyxJQUFHO0FBQUEsSUFBRyxDQUFDO0FBQUcsTUFBRSxpQkFBaUIsZ0JBQWdCLEdBQUc7QUFBRyxNQUFFLGlCQUFpQixTQUFTLEVBQUU7QUFBRyxNQUFFLGlCQUFpQixRQUFRLEdBQUc7QUFBQSxFQUFHLENBQUM7QUFDL2Q7IiwKICAibmFtZXMiOiBbXQp9Cg==
