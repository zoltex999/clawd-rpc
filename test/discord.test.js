import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createDiscord, nextDelay } from "../src/discord.js";
import { APPLICATION_ID, fakeDiscord, frame, makeSandbox, sleep, waitFor } from "./helpers.js";

const card = (state) => ({ name: "Claude Code", type: 0, details: "projet", state });

function client(t, ...addresses) {
  const logs = [];
  const discord = createDiscord({ applicationId: APPLICATION_ID, addresses, log: (line) => logs.push(line) });
  t.after(() => discord.close());
  return { discord, logs };
}

describe("client Discord", { concurrency: true }, () => {
  test("Discord est trouvé dans n'importe lequel des dossiers connus", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, `${address}autre-`, 2);
    const { discord } = client(t, address, `${address}autre-`);
    discord.setCard(card("a"));
    await waitFor(() => fake.updates.length === 1);
    assert.equal(discord.status().accounts, 1);
  });

  test("la carte part après READY, avec le pid et un nonce unique", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    const greet = fake.greet;
    let greeted = 0;
    fake.greet = (socket) =>
      setTimeout(() => {
        greeted = Date.now();
        greet(socket);
      }, 300);
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => fake.updates.length === 1);
    assert.deepEqual(fake.frames[0], { opcode: 0, payload: { v: 1, client_id: APPLICATION_ID } });
    assert.ok(fake.updates[0].at >= greeted);
    assert.deepEqual(fake.updates[0].payload.args, { pid: process.pid, activity: card("a") });
    discord.setCard(null);
    await waitFor(() => fake.updates.length === 2, 6000);
    assert.deepEqual(fake.updates[1].payload.args, { pid: process.pid });
    assert.notEqual(fake.updates[0].payload.nonce, fake.updates[1].payload.nonce);
  });

  test("les trames coupées et collées sont lues, un ping reçoit un pong", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    fake.greet = async (socket) => {
      const ready = frame(1, { cmd: "DISPATCH", evt: "READY", data: { user: { id: "é1" } } });
      const all = Buffer.concat([frame(3, { n: 1 }), ready, frame(3, { n: 2 })]);
      for (const [from, to] of [[0, 5], [5, 30], [30, 31], [31, all.length]]) {
        socket.write(all.subarray(from, to));
        await sleep(30);
      }
    };
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => fake.updates.length === 1);
    await waitFor(() => fake.frames.filter((entry) => entry.opcode === 4).length === 2);
    assert.deepEqual(
      fake.frames.filter((entry) => entry.opcode === 4).map((entry) => entry.payload.n),
      [1, 2],
    );
  });

  test("deux Discord sur le même compte : un seul reçoit la carte, l'autre prend le relais", async (t) => {
    const { discord: address } = makeSandbox(t);
    const first = await fakeDiscord(t, address, 0, "même");
    const second = await fakeDiscord(t, address, 1, "même");
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => first.updates.length + second.updates.length === 1);
    await sleep(500);
    assert.equal(first.updates.length + second.updates.length, 1);
    assert.equal(discord.status().accounts, 1);
    const [active, spare] = first.updates.length ? [first, second] : [second, first];
    await active.stop();
    await waitFor(() => spare.updates.length === 1, 8000);
    assert.deepEqual(spare.updates[0].activity, card("a"));
  });

  test("deux Discord sur deux comptes reçoivent la carte", async (t) => {
    const { discord: address } = makeSandbox(t);
    const first = await fakeDiscord(t, address, 0, "un");
    const second = await fakeDiscord(t, address, 3, "deux");
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => first.updates.length === 1 && second.updates.length === 1);
    assert.equal(discord.status().accounts, 2);
  });

  test("30 changements en 5 secondes : espacement respecté, dernier état envoyé", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    const { discord } = client(t, address);
    for (let index = 1; index <= 30; index += 1) {
      discord.setCard(card(`état ${index}`));
      await sleep(165);
    }
    await waitFor(() => fake.updates.at(-1)?.activity.state === "état 30", 6000);
    await sleep(4500);
    assert.equal(fake.updates.at(-1).activity.state, "état 30");
    assert.ok(fake.updates.length <= 4, `${fake.updates.length} envois`);
    for (let index = 1; index < fake.updates.length; index += 1) {
      const gap = fake.updates[index].at - fake.updates[index - 1].at;
      assert.ok(gap >= 3990, `écart de ${gap} ms`);
    }
  });

  test("une carte identique n'est jamais renvoyée", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => fake.updates.length === 1);
    discord.setCard(card("a"));
    discord.setCard(card("b"));
    discord.setCard(card("a"));
    await sleep(4500);
    assert.equal(fake.updates.length, 1);
  });

  test("la même carte repart une seule fois quand on le demande", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => fake.updates.length === 1);
    discord.setCard(card("a"), true);
    discord.setCard(card("a"), true);
    discord.setCard(card("a"));
    await waitFor(() => fake.updates.length === 2, 4500);
    await sleep(4300);
    assert.equal(fake.updates.length, 2);
    assert.deepEqual(fake.updates[1].activity, fake.updates[0].activity);
  });

  test("sans carte rien n'est envoyé", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    const { discord } = client(t, address);
    await waitFor(() => discord.status().accounts === 1);
    discord.setCard(null, true);
    await sleep(200);
    assert.equal(fake.updates.length, 0);
  });

  test("Discord absent puis démarré, puis relancé : la carte revient", async (t) => {
    const { discord: address } = makeSandbox(t);
    const { discord } = client(t, address);
    discord.setCard(card("a"));
    await sleep(300);
    const before = await fakeDiscord(t, address);
    await waitFor(() => before.updates.length === 1, 7000);
    await before.stop();
    const after = await fakeDiscord(t, address);
    await waitFor(() => after.updates.length === 1, 7000);
    assert.deepEqual(after.updates[0].activity, card("a"));
  });

  test("les erreurs de Discord vont dans le journal", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    fake.answer = (socket, payload) =>
      socket.write(
        Buffer.concat([
          frame(1, { cmd: "SET_ACTIVITY", evt: "ERROR", data: { code: 4002, message: "champ refusé" }, nonce: payload.nonce }),
          frame(2, { code: 4000, message: "Invalid Client ID" }),
        ]),
      );
    const { discord, logs } = client(t, address);
    discord.setCard(card("a"));
    await waitFor(() => logs.some((line) => line.includes("4002") && line.includes("champ refusé")));
    await waitFor(() => logs.some((line) => line.includes("4000") && line.includes("Invalid Client ID")));
    await waitFor(() => discord.status().accounts === 0);
  });

  test("une trame illisible ferme la connexion sans planter", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    fake.greet = (socket) => socket.write(Buffer.from([1, 0, 0, 0, 255, 255, 255, 255, 1, 2]));
    const { discord } = client(t, address);
    await waitFor(() => fake.handshakes === 1 && fake.sockets.size === 0);
    assert.equal(discord.status().accounts, 0);
  });

  test("un Discord muet est abandonné même si la carte change", async (t) => {
    const { discord: address } = makeSandbox(t);
    const fake = await fakeDiscord(t, address);
    fake.greet = () => {};
    const { discord } = client(t, address);
    await waitFor(() => fake.handshakes === 1);
    discord.setCard(card("a"));
    await waitFor(() => fake.sockets.size === 0, 11_000);
  });

  test("la reconnexion ralentit de 5 à 60 secondes", () => {
    const delays = [5000];
    while (delays.length < 6) delays.push(nextDelay(delays.at(-1)));
    assert.deepEqual(delays, [5000, 10_000, 20_000, 40_000, 60_000, 60_000]);
  });
});
