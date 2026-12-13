// Directory view: list students and filter them by centre and by name or UID.
// The centre filter and the search box work together: a student must match BOTH to be shown.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm = s => String(s).toLowerCase().replace(/[\s\-_]+/g, "");
function hi(text, q){
  if(!q) return esc(text);
  const i = String(text).toLowerCase().indexOf(q.toLowerCase());
  if(i < 0) return esc(text);
  return esc(text.slice(0,i)) + "<mark>" + esc(text.slice(i,i+q.length)) + "</mark>" + esc(text.slice(i+q.length));
}

// Build the centre list from the sample records (not hard-coded), with a student count per centre.
const CENTRES = [...new Set(STUDENTS.map(s => s.centre))].sort();
function buildCentreOptions(){
  $("centre").innerHTML = `<option value="">All centres (${STUDENTS.length})</option>` +
    CENTRES.map(c => `<option value="${esc(c)}">${esc(c)} (${STUDENTS.filter(s => s.centre === c).length})</option>`).join("");
}

function render(){
  const raw = $("q").value.trim(), n = norm(raw), centre = $("centre").value;
  const list = STUDENTS.filter(s =>
    (!centre || s.centre === centre) &&
    (!n || norm(s.uid).includes(n) || norm(s.name).includes(n)));

  $("clear").hidden = !raw;
  $("resetall").hidden = !raw && !centre;
  $("rows").innerHTML = list.map(s => `<tr><td>${hi(s.uid,raw)}</td><td>${hi(s.name,raw)}</td><td>${esc(s.centre)}</td>
    <td><span class="pill ${s.status}">${s.status==="active"?"Active":"Exited"}</span></td>
    <td>Kannada ${s.grades.Kannada??"–"} · English ${s.grades.English??"–"} · Maths ${s.grades.Mathematics??"–"}</td></tr>`).join("");
  $("results").hidden = list.length === 0;
  $("empty").hidden = list.length > 0;

  if(!list.length){
    $("emptymsg").textContent = raw && centre ? `No student at ${centre} matches \u201c${raw}\u201d. Try another centre, or clear a filter.`
      : raw ? `Nothing matches \u201c${raw}\u201d. Check the spelling, or try a UID such as SIM-0001.`
      : `No students found at ${centre}.`;
  }
  const parts = [];
  if(centre) parts.push(`centre: ${centre}`);
  if(raw) parts.push(`search: \u201c${raw}\u201d`);
  $("count").textContent = (parts.length ? `Showing ${list.length} of ${STUDENTS.length} students` : `Showing all ${STUDENTS.length} students`)
    + (parts.length ? ` (${parts.join(", ")})` : "");
}

$("q").addEventListener("input", render);
$("centre").addEventListener("change", render);
$("clear").onclick = () => { $("q").value = ""; render(); $("q").focus(); };            // clears search only
$("resetall").onclick = $("showall").onclick = () => { $("q").value = ""; $("centre").value = ""; render(); $("q").focus(); }; // clears both
buildCentreOptions();
render();
