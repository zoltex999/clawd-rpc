import { gifName, gifUrl, nextGif } from "./gifs.js";
import { ACTIVITY_TYPES, fit, modelName, toolAction } from "./labels.js";
import { say } from "./languages.js";
import { isHidden } from "./project.js";

const MINUTE = 60_000;
const IDLE_AFTER = 5 * MINUTE;
const FORGET_AFTER = 10 * MINUTE;
const EXIT_AFTER = 10 * MINUTE;

const THINKING = "thinking";
const WAITING = "waiting";
const IDLE = "idle";

const NOTIFICATIONS = new Map([
  ["permission_prompt", WAITING],
  ["elicitation_dialog", WAITING],
  ["agent_needs_input", WAITING],
  ["idle_prompt", IDLE],
]);

export function createStore(now) {
  return { sessions: new Map(), ended: new Map(), emptySince: now };
}

function nextAction(event, current) {
  switch (event.event) {
    case "SessionStart":
      return event.source === "compact" ? current : IDLE;
    case "UserPromptSubmit":
    case "PostToolUse":
    case "PostToolUseFailure":
      return THINKING;
    case "PreToolUse":
      return toolAction(event.tool_name);
    case "PermissionRequest":
    case "Stop":
    case "StopFailure":
    case "Interrupt":
      return WAITING;
    case "Notification":
      return NOTIFICATIONS.get(event.notification_type) ?? current;
    default:
      return current;
  }
}

function removeSession(store, id, now) {
  if (store.sessions.delete(id) && store.sessions.size === 0) store.emptySince = now;
}

export function applyEvent(store, event, now) {
  if (!event || typeof event.session_id !== "string" || !event.session_id) return;
  const id = event.session_id;
  const time = Math.min(Number(event.time) || now, now);
  const session = store.sessions.get(id);
  if (session && time < session.time && session.time <= now) return;
  if (event.event === "SessionEnd") {
    store.ended.set(id, time);
    removeSession(store, id, now);
    return;
  }
  if (store.ended.has(id) && time <= store.ended.get(id)) return;
  if (session && event.event === "Notification" && !NOTIFICATIONS.has(event.notification_type)) return;
  const action = nextAction(event, session?.action ?? IDLE);
  const isQuiet = action === WAITING || action === IDLE;
  store.sessions.set(id, {
    id,
    action,
    time,
    quietSince: isQuiet ? (session?.quietSince ?? time) : null,
    seen: session?.seen ?? nextGif([], []),
    changed: session?.changed ?? time,
    started: session?.started ?? time,
    cwd: event.cwd || session?.cwd || null,
    model: event.to_model || event.model || session?.model || null,
    pid: event.pid || session?.pid || null,
  });
}

export function tick(store, now, isAlive) {
  for (const session of store.sessions.values()) {
    const quiet = now - session.time;
    if (session.pid ? !isAlive(session.pid) : quiet >= FORGET_AFTER) removeSession(store, session.id, now);
    else if (session.action === WAITING && quiet >= IDLE_AFTER) session.action = IDLE;
  }
  for (const [id, time] of store.ended) {
    if (now - time >= FORGET_AFTER) store.ended.delete(id);
  }
}

export function changeGifs(store, { every, playlist, random }, now) {
  if (!random) return;
  for (const session of store.sessions.values()) {
    const isDue = every > 0 && now - session.changed >= every * MINUTE;
    const isRemoved = playlist.length > 0 && !playlist.includes(session.seen.at(-1));
    if (!isDue && !isRemoved) continue;
    session.seen = nextGif(playlist, session.seen);
    session.changed = now;
  }
}

export function shouldExit(store, now) {
  return store.sessions.size === 0 && now - store.emptySince >= EXIT_AFTER;
}

function isPaused({ quietSince }, pause, now) {
  return pause > 0 && quietSince !== null && now - quietSince >= pause * MINUTE;
}

export function describeSession(store, { hidden, language, pause, resolveProject }, now) {
  let session = null;
  let paused = false;
  for (const candidate of store.sessions.values()) {
    const isCandidatePaused = isPaused(candidate, pause, now);
    const isBetter = isCandidatePaused === paused ? candidate.time >= session?.time : paused;
    if (session && !isBetter) continue;
    session = candidate;
    paused = isCandidatePaused;
  }
  if (!session) return null;
  const project = resolveProject(session.cwd);
  const name = project.name ?? say(language, "noProject");
  return {
    project: isHidden(project, hidden) ? say(language, "privateProject") : name,
    action: say(language, session.action),
    model: modelName(session.model),
    start: Math.floor(session.started),
    gif: session.seen.at(-1),
    paused,
  };
}

export function buildCard(store, settings, now) {
  const { activity: type, buttons, language, random, show } = settings;
  const session = describeSession(store, settings, now);
  if (!session || session.paused) return null;
  const gif = random ? session.gif : settings.gif;
  const activity = [show.action && session.action, show.model && session.model].filter(Boolean).join(" · ");
  const [details, state] = [show.project && session.project, activity].filter(Boolean).map(fit);
  return {
    name: "Claude Code",
    type: ACTIVITY_TYPES[type],
    ...(details && { details }),
    ...(state && { state }),
    ...(show.time && { timestamps: { start: session.start } }),
    assets: { large_image: gifUrl(gif), large_text: fit(gifName(language, gif)) },
    ...(buttons.length > 0 && { buttons }),
  };
}
