import {sessionArt} from './HomeArtwork'

// Home is also bundled into the offline shell, with no separate CSS output.
// Keep the styles static, local to this screen and independent of the artwork.
export const homeStyles = `
[data-aire-home="v3"] {
  --session-art:url('${sessionArt}');
  --ink:#142f2a;
  --green:#155d50;
  --muted:#456159;
  --line:#dae2da;
  --fog:#eaf0e9;
  --paper:#faf9f5;
  --cover:#00382f;
  --cream:#ffefcd;
  --editorial:Georgia,"Iowan Old Style","Times New Roman",serif;
  color:var(--ink);
  overflow-wrap:anywhere;
}
.homeB2[data-aire-home] .homeTitleB2 {margin-bottom:4px}
.homeB2[data-aire-home] h1 {
  font:700 2.2rem/1.1 var(--editorial);
  letter-spacing:-.055em;
}
.homeB2[data-aire-home] h1::after {
  content:"";
  display:inline-block;
  width:.17em;
  height:.17em;
  background:#f48154;
  border-radius:50%;
  margin-inline-start:.06em;
}
[data-aire-home] .homeTitleB2 button {color:var(--green);background:var(--fog);border-radius:50%;width:44px;padding:0}
[data-aire-home] .weekB2 {background:transparent;padding:0;border:0;margin:0 0 16px}
[data-aire-home] .calendarHeadB2 {margin-bottom:4px;flex-wrap:wrap}
[data-aire-home] .calendarHeadB2>div:first-child {display:flex;flex-wrap:wrap;gap:2px 9px;align-items:baseline}
[data-aire-home] .calendarHeadB2 h2 {order:-1;font-size:1.04rem}
[data-aire-home] .calendarHeadB2 small {color:var(--muted)}
[data-aire-home] .calendarActionsB2 {margin-inline-start:auto}
[data-aire-home] .calendarActionsB2 button {min-width:44px;padding-inline:6px;min-height:44px}
[data-aire-home] .weekDaysB2 button {border-radius:20px;min-height:60px;font-variant-numeric:tabular-nums}
[data-aire-home] .weekDaysB2 button.chosen {background:#0b3c35;color:white}
[data-aire-home] .homeDayGridB2>div>.row {flex-wrap:wrap;gap:4px 10px}
[data-aire-home] .homeDayGridB2>div>.row h2 {font:500 1.42rem/1.2 var(--editorial)}
[data-aire-home] .homeDayGridB2 .sub {color:var(--muted)}
[data-aire-home] .studyShortcuts {display:flex;flex-wrap:wrap;padding:6px 0;border-block:1px solid var(--line);margin:12px 0}
[data-aire-home] .studyShortcuts button {flex:1 1 124px;padding:7px 4px;gap:6px;min-height:46px;color:var(--green);font-size:.94rem}
[data-aire-home] .studyShortcuts button+button {box-shadow:inset 1px 0 var(--line);border-radius:0}
[data-aire-home] .sessionRecord .heroAppointmentB2 {background:var(--paper);border-color:var(--line)}
[data-aire-home] .emptyDayB2 {
  color:white;
  background:linear-gradient(90deg,var(--cover) 47%,transparent 84%),var(--session-art) right center / auto 100% no-repeat,var(--cover);
  border:0;
  border-radius:24px;
  padding:24px 18px;
  text-align:left;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:20px;
}
[data-aire-home] .emptyDayB2>svg {display:none}
[data-aire-home] .emptyDayB2 h3 {max-width:56%;margin:0;color:white;font:500 1.65rem/1.12 var(--editorial)}
/* The first five grid rows share a decorative background. The actual controls,
   sync status, title and session outline remain those of Appointment. */
[data-aire-home] .sessionCover .heroAppointmentB2 {
  --inset:clamp(14px,4vw,22px);
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  padding:0;
  gap:0 8px;
  background:transparent;
  border:0;
  border-radius:0;
  overflow:visible;
  isolation:isolate;
}
[data-aire-home] .sessionCover .heroAppointmentB2>* {grid-column:1/-1}
[data-aire-home] .sessionCover .heroAppointmentB2::before {
  content:"";
  grid-column:1/-1;
  grid-row:1/7;
  border-radius:24px;
  background:linear-gradient(90deg,var(--cover) 47%,#00382fee 53%,transparent 69%),var(--session-art) right center / auto 100% no-repeat,var(--cover);
  z-index:-1;
  pointer-events:none;
}
[data-aire-home] .sessionCover .appointmentTopB2 {
  grid-row:1;
  flex-wrap:wrap;
  padding:var(--inset) var(--inset) 0;
  gap:7px;
}
[data-aire-home] .sessionCover .appointmentTimeB2 {color:#ebf3e9;font-size:.86rem}
[data-aire-home] .sessionCover .stateB2 {color:var(--ink);background:#fff5da;white-space:normal}
[data-aire-home] .sessionCover .syncMark42 {
  grid-row:2;
  margin:8px var(--inset) 0;
  justify-self:start;
  background:#fff5da;
  color:var(--ink);
  padding:3px 8px;
  border-radius:8px;
}
[data-aire-home] .sessionCover .heroAppointmentB2>h2 {
  grid-row:3;
  color:white;
  margin:12px 45% 4px var(--inset);
  font:500 clamp(1.6rem,6.6vw,2.2rem)/1.08 var(--editorial);
  letter-spacing:-.035em;
  text-wrap:balance;
  -webkit-hyphens:auto;
  hyphens:auto;
}
[data-aire-home] .sessionCover h2+small {
  grid-row:4;
  color:#d5e8df;
  margin:0 45% 0 var(--inset);
  font-size:.86rem;
}
[data-aire-home] .sessionCover .heroAppointmentB2>.appointmentMetaB2 {
  grid-row:5;
  margin:12px 45% 18px var(--inset);
  color:#ebf3e9;
  gap:1px 12px;
  font-size:.9rem;
  line-height:1.35;
}
[data-aire-home] .sessionCover .appointmentMetaB2 b {color:white;font-size:1rem}
[data-aire-home] .sessionCover .direct717 {display:contents}
[data-aire-home] .sessionCover .direct717>.soft {grid-column:1}
[data-aire-home] .sessionCover .direct717>.flat {grid-column:2}
[data-aire-home] .sessionCover .direct717>button:not(.dark) {margin-top:10px;color:var(--green);min-height:44px}
[data-aire-home] .sessionCover .direct717>.dark,
[data-aire-home] .sessionCover .heroAppointmentB2>button.dark,
[data-aire-home] .sessionCover .resume725 {
  grid-column:1/-1;
  grid-row:6;
  margin:0 var(--inset) var(--inset);
  justify-self:start;
  max-width:calc(100% - 2 * var(--inset));
}
[data-aire-home] .sessionCover .resume725 {justify-self:stretch}
[data-aire-home] .sessionCover .resume725 button:not(.dark) {background:#124a40;color:white;border:1px solid #e8eee8}
[data-aire-home] .sessionCover .direct717>.dark,
[data-aire-home] .sessionCover .heroAppointmentB2>button.dark,
[data-aire-home] .sessionCover .resume725 .dark,
[data-aire-home] .emptyDayB2 button.dark {
  width:fit-content;
  min-height:48px;
  border:0;
  border-radius:28px;
  padding:12px 20px;
  background:var(--cream);
  color:#0b3831;
  font-weight:700;
}
[data-aire-home] .sessionCover .resume725 .dark {width:100%}
[data-aire-home] .sessionCover .now717 {margin:10px 0 4px;padding-top:10px;border-color:var(--line)}
[data-aire-home] .sessionCover .appointmentActionsB2 {margin-top:10px}
[data-aire-home] .sessionCover :focus-visible,
[data-aire-home] .emptyDayB2 :focus-visible {outline:3px solid #fff;box-shadow:0 0 0 7px #155d50}
/* On phones, the calendar button and week share one line. Keep the
   accessible headings, but avoid restating a single session's status. */
@media (max-width:720px) {
  .homeB2[data-aire-home] {position:relative}
  .homeB2[data-aire-home] .homeTitleB2 {position:absolute;left:0;top:0;margin:0;z-index:1}
  .homeB2[data-aire-home] .homeTitleB2 h1,
  .homeB2[data-aire-home] .homeDayGridB2>div>.oneTodayV3 {
    position:absolute;
    width:1px;
    height:1px;
    padding:0;
    margin:-1px;
    overflow:hidden;
    white-space:nowrap;
    clip-path:inset(50%);
  }
  [data-aire-home] .weekB2 .calendarHeadB2 {padding-inline-start:50px;min-height:44px}
  [data-aire-home] .calendarHeadB2>div:first-child {flex:1 1 5rem}
  [data-aire-home] .calendarHeadB2>div:first-child small {line-height:1.15;letter-spacing:normal}
  [data-aire-home] .calendarActionsB2 {flex-wrap:wrap}
  [data-aire-home] .weekB2 {margin-bottom:12px;box-shadow:none}
  [data-aire-home] .sessionCover .appointmentTopB2 {padding-top:13px}
  [data-aire-home] .sessionCover .heroAppointmentB2>h2 {margin-top:8px}
  [data-aire-home] .sessionCover .heroAppointmentB2>.appointmentMetaB2 {margin-block:8px 13px}
}
@media (max-width:360px) {
  [data-aire-home] .sessionCover .heroAppointmentB2>h2,
  [data-aire-home] .sessionCover h2+small,
  [data-aire-home] .sessionCover .heroAppointmentB2>.appointmentMetaB2 {margin-right:32%}
  [data-aire-home] .sessionCover .heroAppointmentB2::before {background-image:linear-gradient(90deg,var(--cover) 58%,#00382fee 68%,transparent 89%),var(--session-art)}
}
@media (forced-colors:active) {
  [data-aire-home] .sessionCover .heroAppointmentB2::before {background:none;border:1px solid CanvasText}
}
`
