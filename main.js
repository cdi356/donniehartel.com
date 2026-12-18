// Link straight to an entry, e.g. /#ottofest
function openFromHash() {
  const entry = location.hash && document.getElementById(location.hash.slice(1));
  if (entry instanceof HTMLDetailsElement) {
    entry.open = true;
    entry.scrollIntoView();
  }
}
addEventListener("hashchange", openFromHash);
openFromHash();
