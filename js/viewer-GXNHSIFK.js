// rohith-portfolio-v4/src/js/parts/viewer.js
function viewer(el) {
  const tabs = [...el.querySelectorAll("[role=tab]")], figs = [...el.querySelectorAll("[role=tabpanel]")];
  const pick = (i, focus) => {
    i = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", k === i);
      t.tabIndex = k === i ? 0 : -1;
    });
    figs.forEach((f, k) => {
      f.classList.toggle("is", k === i);
      f.classList.toggle("gone", k < i);
      f.inert = k !== i;
    });
    if (focus) tabs[i].focus({ preventScroll: true });
    if (tabs[i].parentElement.parentElement.scrollWidth > tabs[i].parentElement.parentElement.clientWidth) tabs[i].parentElement.parentElement.scrollTo({ left: tabs[i].parentElement.offsetLeft - 20, behavior: "smooth" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(i));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        pick(i + d, true);
      } else if (e.key === "Home") {
        e.preventDefault();
        pick(0, true);
      } else if (e.key === "End") {
        e.preventDefault();
        pick(-1, true);
      }
    });
  });
  pick(0);
}
export {
  viewer as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vc3JjL2pzL3BhcnRzL3ZpZXdlci5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLy8gU2V2ZXJhbCBzY3JlZW5zIGluIG9uZSBwbGFjZTogY2hvb3NlIGEgbmFtZSwgdGhlIHBpY3R1cmUgY2hhbmdlcy4gV29ya3Mgd2l0aCB0aGUgYXJyb3cga2V5cyBsaWtlIGFueSBzZXQgb2YgdGFicy5cbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIHZpZXdlcihlbCkge1xuICBjb25zdCB0YWJzID0gWy4uLmVsLnF1ZXJ5U2VsZWN0b3JBbGwoJ1tyb2xlPXRhYl0nKV0sIGZpZ3MgPSBbLi4uZWwucXVlcnlTZWxlY3RvckFsbCgnW3JvbGU9dGFicGFuZWxdJyldO1xuICBjb25zdCBwaWNrID0gKGksIGZvY3VzKSA9PiB7IGkgPSAoaSArIHRhYnMubGVuZ3RoKSAlIHRhYnMubGVuZ3RoOyB0YWJzLmZvckVhY2goKHQsIGspID0+IHsgdC5zZXRBdHRyaWJ1dGUoJ2FyaWEtc2VsZWN0ZWQnLCBrID09PSBpKTsgdC50YWJJbmRleCA9IGsgPT09IGkgPyAwIDogLTE7IH0pOyBmaWdzLmZvckVhY2goKGYsIGspID0+IHsgZi5jbGFzc0xpc3QudG9nZ2xlKCdpcycsIGsgPT09IGkpOyBmLmNsYXNzTGlzdC50b2dnbGUoJ2dvbmUnLCBrIDwgaSk7IGYuaW5lcnQgPSBrICE9PSBpOyB9KTsgaWYgKGZvY3VzKSB0YWJzW2ldLmZvY3VzKHsgcHJldmVudFNjcm9sbDogdHJ1ZSB9KTsgaWYgKHRhYnNbaV0ucGFyZW50RWxlbWVudC5wYXJlbnRFbGVtZW50LnNjcm9sbFdpZHRoID4gdGFic1tpXS5wYXJlbnRFbGVtZW50LnBhcmVudEVsZW1lbnQuY2xpZW50V2lkdGgpIHRhYnNbaV0ucGFyZW50RWxlbWVudC5wYXJlbnRFbGVtZW50LnNjcm9sbFRvKHsgbGVmdDogdGFic1tpXS5wYXJlbnRFbGVtZW50Lm9mZnNldExlZnQgLSAyMCwgYmVoYXZpb3I6ICdzbW9vdGgnIH0pOyB9O1xuICB0YWJzLmZvckVhY2goKHQsIGkpID0+IHsgdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHBpY2soaSkpOyB0LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4geyBjb25zdCBkID0geyBBcnJvd0Rvd246IDEsIEFycm93UmlnaHQ6IDEsIEFycm93VXA6IC0xLCBBcnJvd0xlZnQ6IC0xIH1bZS5rZXldOyBpZiAoZCkgeyBlLnByZXZlbnREZWZhdWx0KCk7IHBpY2soaSArIGQsIHRydWUpOyB9IGVsc2UgaWYgKGUua2V5ID09PSAnSG9tZScpIHsgZS5wcmV2ZW50RGVmYXVsdCgpOyBwaWNrKDAsIHRydWUpOyB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW5kJykgeyBlLnByZXZlbnREZWZhdWx0KCk7IHBpY2soLTEsIHRydWUpOyB9IH0pOyB9KTsgcGljaygwKTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFDZSxTQUFSLE9BQXdCLElBQUk7QUFDakMsUUFBTSxPQUFPLENBQUMsR0FBRyxHQUFHLGlCQUFpQixZQUFZLENBQUMsR0FBRyxPQUFPLENBQUMsR0FBRyxHQUFHLGlCQUFpQixpQkFBaUIsQ0FBQztBQUN0RyxRQUFNLE9BQU8sQ0FBQyxHQUFHLFVBQVU7QUFBRSxTQUFLLElBQUksS0FBSyxVQUFVLEtBQUs7QUFBUSxTQUFLLFFBQVEsQ0FBQyxHQUFHLE1BQU07QUFBRSxRQUFFLGFBQWEsaUJBQWlCLE1BQU0sQ0FBQztBQUFHLFFBQUUsV0FBVyxNQUFNLElBQUksSUFBSTtBQUFBLElBQUksQ0FBQztBQUFHLFNBQUssUUFBUSxDQUFDLEdBQUcsTUFBTTtBQUFFLFFBQUUsVUFBVSxPQUFPLE1BQU0sTUFBTSxDQUFDO0FBQUcsUUFBRSxVQUFVLE9BQU8sUUFBUSxJQUFJLENBQUM7QUFBRyxRQUFFLFFBQVEsTUFBTTtBQUFBLElBQUcsQ0FBQztBQUFHLFFBQUksTUFBTyxNQUFLLENBQUMsRUFBRSxNQUFNLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFBRyxRQUFJLEtBQUssQ0FBQyxFQUFFLGNBQWMsY0FBYyxjQUFjLEtBQUssQ0FBQyxFQUFFLGNBQWMsY0FBYyxZQUFhLE1BQUssQ0FBQyxFQUFFLGNBQWMsY0FBYyxTQUFTLEVBQUUsTUFBTSxLQUFLLENBQUMsRUFBRSxjQUFjLGFBQWEsSUFBSSxVQUFVLFNBQVMsQ0FBQztBQUFBLEVBQUc7QUFDM2lCLE9BQUssUUFBUSxDQUFDLEdBQUcsTUFBTTtBQUFFLE1BQUUsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLENBQUMsQ0FBQztBQUFHLE1BQUUsaUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQUUsWUFBTSxJQUFJLEVBQUUsV0FBVyxHQUFHLFlBQVksR0FBRyxTQUFTLElBQUksV0FBVyxHQUFHLEVBQUUsRUFBRSxHQUFHO0FBQUcsVUFBSSxHQUFHO0FBQUUsVUFBRSxlQUFlO0FBQUcsYUFBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQUcsV0FBVyxFQUFFLFFBQVEsUUFBUTtBQUFFLFVBQUUsZUFBZTtBQUFHLGFBQUssR0FBRyxJQUFJO0FBQUEsTUFBRyxXQUFXLEVBQUUsUUFBUSxPQUFPO0FBQUUsVUFBRSxlQUFlO0FBQUcsYUFBSyxJQUFJLElBQUk7QUFBQSxNQUFHO0FBQUEsSUFBRSxDQUFDO0FBQUEsRUFBRyxDQUFDO0FBQUcsT0FBSyxDQUFDO0FBQ2hZOyIsCiAgIm5hbWVzIjogW10KfQo=
