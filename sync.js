// Only sealed game saves, encrypted step summaries and one-way authentication
// proofs cross this boundary. The class link does not grant access to a save.
const classSync = (() => {
  const endpoint = "https://ctrl-academy-sync.racingelm2048.chatgpt.site";
  const hex = (s) => typeof s === "string" && /^[0-9a-f]{64}$/.test(s);
  const sha = (s) => typeof s === "string" && /^[0-9a-f]{40}$/.test(s);
  async function hash(text) {
    const bits = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(text),
    );
    return [...new Uint8Array(bits)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("");
  }
  const proof = (ticketKey) =>
    hash("Ctrl Academy class access v1/" + ticketKey);
  const link = (room) =>
    "https://kkieren999.github.io/Ctrl-Academy/#class=" +
    room.id +
    "." +
    room.sync.invite;
  function invitation() {
    const id = new URLSearchParams(location.hash.slice(1)).get("class") || "";
    const [room, key] = id.split(".");
    return /^[0-9a-f-]{36}$/.test(room) && hex(key) ? { room, key } : null;
  }
  async function request(action, values) {
    const body = JSON.stringify(values);
    const response = await fetch(endpoint + "/" + action, {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal: AbortSignal.timeout(action === "reports" ? 30000 : 12500),
      keepalive: action === "write" && body.length < 60000,
      headers: { "Content-Type": "application/json" },
      body,
    });
    if (!response.ok)
      throw Object.assign(new Error("Class sync unavailable"), {
        status: response.status,
      });
    return response.json();
  }
  async function pair(room, key) {
    if (!hex(key)) throw new Error("Invalid pairing key");
    const { admin, invite } = await request("pair", { room: room.id, key });
    if (!hex(admin) || !hex(invite)) throw new Error("Pairing unsuccessful");
    return { admin, invite, sha: null, revision: 0 };
  }
  async function publish(room, people, tickets) {
    const sync = room.sync;
    const agents = await Promise.all(
      people.map(async (p) => ({
        id: p.id,
        hash: await hash(await proof(p.ticket)),
        ticket: tickets[p.lookup],
      })),
    );
    // Identical retries use the same version even though ticket IVs rotate.
    const version = await hash(
      JSON.stringify([
        sync.sha,
        room.id,
        room.revision,
        room.muted,
        room.unlocked,
        people.map((p) => [p.id, p.approved]),
      ]),
    );
    const result = await request("publish", {
      room: room.id,
      key: sync.admin,
      agents,
      revision: room.revision,
      version,
      sha: sync.sha,
    });
    if (!sha(result.sha)) throw new Error("Invalid class revision");
    sync.sha = result.sha;
    sync.revision = room.revision;
  }
  async function reports(room, people, merge) {
    for (let i = 0; i < people.length; i += 20) {
      const group = people.slice(i, i + 20);
      const result = await request("reports", {
        room: room.id,
        key: room.sync.admin,
        ids: group.map((p) => p.id),
      });
      if (result.sha !== room.sync.sha)
        throw Object.assign(new Error("Class updated elsewhere"), {
          status: 409,
        });
      for (const p of group)
        if (result.reports[p.id]) await merge(p, result.reports[p.id]);
    }
  }
  // Each signed-in student has one writer. A Git blob SHA is required to
  // replace an existing file. The last acknowledged local IV tracks offline work.
  function writer(access, credential, onStatus) {
    let timer,
      flight,
      queued,
      lastSent = 0,
      stopped = false,
      offline = false,
      identity,
      marker,
      blocked = false;
    const auth = { ...access, proof: credential };
    const read = () => request("open", auth);
    const setStudent = (id) => {
      identity = id;
      marker = JSON.parse(localStorage.getItem("caAck." + id) || "null");
    };
    const acknowledged = (encrypted) => marker?.tag === encrypted?.slice(0, 16);
    const stillLocal = (local, remote) =>
      !!local && !acknowledged(local) && local !== remote.encrypted;
    function remember(encrypted, sha) {
      marker = { sha, tag: encrypted?.slice(0, 16) || null };
      localStorage.setItem("caAck." + identity, JSON.stringify(marker));
    }
    function choose(local, remote) {
      if (!remote.encrypted) return "local";
      if (!stillLocal(local, remote)) return "remote";
      return remote.sha === marker?.sha ? "local" : "conflict";
    }
    function queue(encrypted, report) {
      if (blocked || stopped) return;
      if (!offline && acknowledged(encrypted)) {
        onStatus("synced");
        return;
      }
      queued = { encrypted, report };
      onStatus(offline ? "offline" : "queued");
      // Consolidate quick actions and keep a class inside GitHub write limits.
      if (!timer && !flight)
        timer = setTimeout(
          send,
          Math.max(
            2500 + Math.random() * 1800,
            90000 - (Date.now() - lastSent),
          ),
        );
    }
    function send() {
      clearTimeout(timer);
      timer = null;
      if (flight) return flight;
      if (!queued || stopped || blocked) return Promise.resolve(!queued);
      const job = queued;
      onStatus("syncing");
      flight = (async () => {
        try {
          if (offline) {
            const remote = await read();
            if (remote.encrypted === job.encrypted)
              remember(job.encrypted, remote.sha);
            else if (remote.sha !== (marker?.sha || null))
              throw Object.assign(new Error(), { status: 409 });
            offline = false;
          }
          if (!acknowledged(job.encrypted)) {
            let revision;
            try {
              ({ sha: revision } = await request("write", {
                ...auth,
                id: identity,
                sha: marker?.sha || null,
                ...job,
              }));
            } catch (e) {
              if (e.status !== 409) throw e;
              // A classmate may have updated the branch at the same instant.
              // Check this file before retrying any rejected write.
              const current = await read();
              if (current.encrypted === job.encrypted) revision = current.sha;
              else if (current.sha === (marker?.sha || null))
                throw new Error("Branch busy");
              else throw e;
            }
            if (!sha(revision)) throw new Error("Invalid progress revision");
            remember(job.encrypted, revision);
          }
          if (queued === job) queued = null;
          lastSent = Date.now();
          onStatus(queued ? "queued" : "synced");
          return true;
        } catch (e) {
          blocked = [403, 409, 413].includes(e.status);
          offline = true;
          onStatus(
            e.status === 409
              ? "conflict"
              : e.status === 403
                ? "expired"
                : e.status === 413
                  ? "large"
                  : "offline",
          );
          if (!blocked && !stopped)
            timer = setTimeout(
              send,
              (e.status === 429 ? 120000 : 30000) + Math.random() * 15000,
            );
          return false;
        } finally {
          flight = null;
          if (queued && !timer && !stopped && !blocked)
            queue(queued.encrypted, queued.report);
        }
      })();
      return flight;
    }
    async function finish() {
      while (queued) if (!(await send())) return false;
      return true;
    }
    return {
      read,
      choose,
      setStudent,
      remember,
      queue,
      send,
      finish,
      disconnected() {
        offline = true;
      },
      stop() {
        stopped = true;
        clearTimeout(timer);
      },
    };
  }
  return {
    endpoint,
    hex,
    sha,
    link,
    invitation,
    pair,
    publish,
    reports,
    async student(access, key, status) {
      return writer(access, await proof(key.ticket), status);
    },
  };
})();
