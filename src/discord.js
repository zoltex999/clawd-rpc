import { randomUUID } from "node:crypto";
import net from "node:net";
import path from "node:path";
import { identify } from "./system.js";

const HANDSHAKE = 0;
const FRAME = 1;
const CLOSE = 2;
const PING = 3;
const PONG = 4;

const SOCKET_COUNT = 10;
const MAX_FRAME = 1024 * 1024;
const SPACING = 4000;
const READY_TIMEOUT = 10_000;
const FIRST_DELAY = 5000;
const LAST_DELAY = 60_000;

export function nextDelay(delay) {
  return Math.min(delay * 2, LAST_DELAY);
}

function encode(opcode, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  const header = Buffer.alloc(8);
  header.writeUInt32LE(opcode, 0);
  header.writeUInt32LE(body.length, 4);
  return Buffer.concat([header, body]);
}

function createReader(onFrame) {
  let buffer = Buffer.alloc(0);
  return (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length >= 8) {
      const length = buffer.readUInt32LE(4);
      if (length > MAX_FRAME) throw new Error("trame trop longue");
      if (buffer.length < 8 + length) return;
      const opcode = buffer.readUInt32LE(0);
      const payload = JSON.parse(buffer.subarray(8, 8 + length).toString("utf8"));
      buffer = buffer.subarray(8 + length);
      onFrame(opcode, payload);
    }
  };
}

export function createDiscord({ applicationId, addresses, log }) {
  const links = new Map();
  const duplicates = new Map();
  let card = null;
  let delay = FIRST_DELAY;
  let scanTimer = null;
  let closed = false;

  function flush(link) {
    if (!link.user) return;
    clearTimeout(link.timer);
    const wanted = JSON.stringify(card);
    if (wanted === link.sent) return;
    const wait = link.sentAt + SPACING - performance.now();
    if (wait > 0) {
      link.timer = setTimeout(flush, Math.ceil(wait), link);
      return;
    }
    const args = card ? { pid: process.pid, activity: card } : { pid: process.pid };
    link.sent = wanted;
    link.sentAt = performance.now();
    link.socket.write(encode(FRAME, { cmd: "SET_ACTIVITY", args, nonce: randomUUID() }));
  }

  function onReady(link, user) {
    clearTimeout(link.timer);
    const id = String(user?.id ?? link.file);
    if ([...links.values()].some((other) => other.user === id)) {
      duplicates.set(link.file, { user: id, inode: link.inode });
      link.socket.destroy();
      return;
    }
    link.user = id;
    log(`Discord connecté sur ${path.basename(link.file)}`);
    flush(link);
  }

  function onFrame(link, opcode, payload) {
    if (opcode === PING) link.socket.write(encode(PONG, payload));
    if (opcode === CLOSE) {
      log(`Discord a fermé la connexion : ${payload?.code} ${payload?.message}`);
      link.socket.destroy();
    }
    if (opcode !== FRAME) return;
    if (payload?.evt === "READY" && !link.user) onReady(link, payload.data?.user);
    if (payload?.evt === "ERROR") log(`Erreur de Discord : ${payload.data?.code} ${payload.data?.message}`);
  }

  function onClose(link) {
    clearTimeout(link.timer);
    links.delete(link.file);
    if (!link.user || closed) return;
    log(`Discord déconnecté de ${path.basename(link.file)}`);
    for (const [file, duplicate] of duplicates) {
      if (duplicate.user === link.user) duplicates.delete(file);
    }
    delay = FIRST_DELAY;
    schedule();
  }

  function open(file, id) {
    const socket = net.connect(file);
    const link = { file, inode: id, socket, user: null, sent: "null", sentAt: -SPACING, timer: null };
    const read = createReader((opcode, payload) => onFrame(link, opcode, payload));
    link.timer = setTimeout(() => socket.destroy(), READY_TIMEOUT);
    links.set(file, link);
    socket.on("connect", () => socket.write(encode(HANDSHAKE, { v: 1, client_id: applicationId })));
    socket.on("data", (chunk) => {
      try {
        if (!socket.destroyed) read(chunk);
      } catch (error) {
        log(`Trame Discord illisible : ${error.message}`);
        socket.destroy();
      }
    });
    socket.on("error", () => {});
    socket.on("close", () => onClose(link));
  }

  function scan() {
    const files = addresses.flatMap((address) => Array.from({ length: SOCKET_COUNT }, (_, index) => address + index));
    for (const file of files) {
      const id = identify(file);
      if (!id) duplicates.delete(file);
      if (id && !links.has(file) && duplicates.get(file)?.inode !== id) open(file, id);
    }
  }

  function schedule() {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      delay = nextDelay(delay);
      scan();
      schedule();
    }, delay);
  }

  scan();
  schedule();

  return {
    setCard(next, resend = false) {
      card = next;
      for (const link of links.values()) {
        if (resend && card) link.sent = null;
        flush(link);
      }
    },
    status() {
      return { accounts: [...links.values()].filter((link) => link.user).length };
    },
    close() {
      closed = true;
      clearTimeout(scanTimer);
      card = null;
      for (const link of links.values()) {
        flush(link);
        clearTimeout(link.timer);
        link.socket.end();
      }
    },
  };
}
