import { $, init, read, write, safe, account, status, label } from "./chain";
import evidence from "./evidence.json";
const names =
  "Aster Bell Coral Dory Echo Finch Gale Heron Iris Jade Kite Lark Moon North Opal Pearl".split(
    " ",
  );
const fresh = () => ({
  pool: names.map((_, i) => i),
  history: [],
  state: "SEARCHING",
});
let row = fresh(),
  replay = false,
  route,
  serial = 0;
function ship(i) {
  const flag = i & 8 ? "#ff6751" : "#3897ff";
  const lamp =
    i & 4
      ? '<circle cx="29" cy="45" r="12" fill="#ffc341" opacity=".3"/><circle cx="29" cy="45" r="6" fill="#ffdb57"/>'
      : '<circle cx="29" cy="45" r="5" fill="#142f40" stroke="#94afaf"/>';
  const cargo =
    i & 2
      ? '<path d="M77 41l5 -6" stroke="#2b7462" stroke-width="4"/><circle cx="76" cy="46" r="7" fill="#ff8c36"/><circle cx="89" cy="46" r="7" fill="#ffae35"/>'
      : '<path fill="#fff3db" d="M71 39h24v14H71z"/><path d="M71 39l12 9 12-9" stroke="#995143" fill="none" stroke-width="2"/>';
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M60 6v52M29 45v10" stroke="#392e29" stroke-width="3"/><path d="M61 5h27l-5 6 5 6H61" fill="${flag}"/><path fill="#fff4d2" d="${i & 1 ? "M55 10L18 36H55Z" : "M17 12H55V36H17Z"}"/><path d="M9 53H111L97 68H25Z" fill="#11344b"/><path stroke="#e56f39" stroke-width="4" d="M15 58H106"/>${cargo}${lamp}<path d="M8 70q8-5 16 0t16 0t16 0t16 0t16 0t16 0t12 0" stroke="#edfbe9" fill="none" stroke-width="3"/></svg>`;
}
function traits(i) {
  return [
    i & 1 ? "triangular sail" : "square sail",
    i & 2 ? "fruit" : "letters",
    i & 4 ? "lit lamp" : "dark lamp",
    i & 8 ? "red flag" : "blue flag",
  ].join(" · ");
}
function render() {
  $("sea").innerHTML = names
    .map(
      (name, i) =>
        `<button title="${traits(i)}" aria-label="${name}, ${traits(i)}" class="${row.pool.includes(i) ? "" : "out"}">${ship(i)}<b>${name}</b></button>`,
    )
    .join("");
  Array.from($("sea").children).forEach(
    (el, i) =>
      (el.onclick = () => {
        $("inspect").textContent = names[i] + " / " + traits(i);
      }),
  );
  $("left").textContent = row.pool.length + " IN SIGHT";
  const n = row.history.length;
  $("pips").textContent = "● ".repeat(n) + "○ ".repeat(5 - n);
  $("turn").textContent =
    row.state === "FOUND"
      ? "Found " + names[row.pool[0]] + "!"
      : row.state === "LOST"
        ? "Lost in fog"
        : "Signal " + (n + 1) + " of 5";
  $("radio").hidden = replay || row.state !== "SEARCHING";
  $("history").innerHTML =
    (replay ? "<small>FINALIZED REPLAY · DAWN</small>" : "") +
    row.history
      .map(
        (h) =>
          `<p>${label(h.question)}<br><b>${h.answer ? "Yes" : "No"} · ${h.filters.join(" + ")} · ${h.left} left</b></p>`,
      )
      .join("");
}
async function load() {
  const id = ++serial;
  const captain = replay ? evidence.events[0].actor : account;
  route = replay ? "dawn" : localStorage.getItem("route:" + account) || "first";
  $("send").disabled = true;
  const data = captain ? await read("voyage", captain, route) : {};
  if (id !== serial) return;
  row = data.pool ? data : fresh();
  $("send").disabled = false;
  render();
}
$("radio").onsubmit = safe(async (e) => {
  e.preventDefault();
  if (!account) return $("connect").click();
  await write(
    "signal",
    [route, $("question").value, row.history.length],
    async () => {
      await load();
      $("question").value = "";
    },
  );
});
$("replay").onclick = safe(async () => {
  replay = true;
  status("Reading the verified crossing…");
  await load();
  status("Read only · Start a new crossing to play.");
});
$("again").onclick = safe(async () => {
  replay = false;
  if (account)
    localStorage.setItem("route:" + account, crypto.randomUUID().slice(0, 12));
  await load();
  status("New crossing · Ready");
});
$("sync").onclick = safe(load);
init(load);
