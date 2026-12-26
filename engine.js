'use strict';
const Game = (() => {
  const pick = (n, rng) => Math.floor(rng() * n);
  const fruit = {
    start(rng = Math.random) {
      const g = { board: Array.from({ length:36 }, () => pick(5,rng)), score:0,
        moves:15, target:pick(5,rng), quota:6, baskets:0 };
      fruit.ensure(g,rng);
      return g;
    },
    group(board, i) {
      if (!(i >= 0 && i < 36)) return [];
      const found = new Set([i]);
      for (const k of found) {
        for (const j of [k-6,k+6,k%6 ? k-1 : -1,k%6 < 5 ? k+1 : -1])
          if (board[j] === board[i]) found.add(j);
      }
      return [...found];
    },
    ensure(g, rng) {
      if (g.board.some((_,i) => fruit.group(g.board,i).length >= 2)) return;
      const i = pick(6,rng)*6 + pick(5,rng);
      g.board[i] = g.board[i+1] = g.target;
    },
    play(g, i, rng = Math.random) {
      const group = fruit.group(g.board,i);
      const count = group.length;
      if (g.moves === 0 || count < 2) return null;
      let gain = 5 * count * count;
      let bonus = false;
      if (g.target === g.board[i]) {
        g.quota -= count;
        if (g.quota <= 0) {
          g.baskets++;
          gain += 180;
          bonus = true;
          g.target = (g.target + 1 + pick(4,rng)) % 5;
          g.quota = 6;
        }
      }
      g.score += gain;
      g.moves--;
      const fall = Array(36).fill(0);
      for (let col = 0; col < 6; col++) {
        let into = col + 30;
        for (let from = into; from >= 0; from -= 6) {
          if (group.includes(from)) continue;
          g.board[into] = g.board[from];
          fall[into] = (into-from)/6;
          into -= 6;
        }
        const depth = (into-col)/6+1;
        for (; into >= 0; into -= 6) {
          fall[into] = depth;
          g.board[into] = pick(5,rng);
        }
      }
      fruit.ensure(g,rng);
      return { gain, count, bonus, fall };
    }
  };

  const grill = {
    order(done, rng) {
      const count = Math.min(6, 3 + Math.floor(done/4));
      const order = Array.from({length:count}, () => pick(4,rng));
      if (order.every(v => v === order[0])) order[1] = (order[0]+1)%4;
      return order;
    },
    start(rng = Math.random) {
      return { order:grill.order(0,rng), position:0, done:0, score:0, time:45, combo:0, clean:true };
    },
    play(g, i, rng = Math.random) {
      if (g.time <= 0) return null;
      if (i !== g.order[g.position]) {
        g.clean = false;
        g.combo = 0;
        g.time = Math.max(0, g.time-1);
        return { miss:true };
      }
      if (++g.position < g.order.length) return { hit:true };
      g.combo = g.clean ? Math.min(5,g.combo+1) : 0;
      const gain = 10 * g.order.length + g.combo * 10;
      g.score += gain;
      g.order = grill.order(++g.done,rng);
      g.position = 0;
      g.clean = true;
      return { gain };
    }
  };

  // A wave has at most two blocked lanes. Every lane change is instantaneous.
  const ride = {
    start() {
      return { lane:1, hearts:3, time:60, score:0, bread:0, combo:0, shield:0,
        travel:0, spawnAt:0, wave:0, objects:[] };
    },
    move(g,dir) { g.lane = Math.max(0,Math.min(2,g.lane+dir)); },
    step(g, dt, rng = Math.random) {
      const events = [];
      if (g.time <= 0 || g.hearts <= 0) return events;
      dt = Math.min(dt,g.time);
      g.time -= dt;
      g.shield = Math.max(0, g.shield-dt);
      const speed = 0.38 + 0.32 * (1-g.time/60);
      g.travel += dt*speed;
      if (g.travel >= g.spawnAt) {
        const safe = g.wave === 0 ? 1 : pick(3,rng);
        const block = (safe + 1 + pick(2,rng))%3;
        g.objects.push({kind:'bread', lane:safe, y:0});
        if (g.wave > 0) g.objects.push({kind:'cone', lane:block, y:0});
        if (g.wave > 6 && rng() < 0.45) g.objects.push({kind:'cone', lane:3-safe-block, y:0});
        g.wave++;
        g.spawnAt = g.travel + .415;
      }
      for (const o of g.objects) {
        o.y += dt*speed;
        if (o.checked || o.y < .795) continue;
        o.checked = true;
        if (o.lane !== g.lane) {
          if (o.kind === 'bread') g.combo = 0;
          continue;
        }
        o.taken = true;
        if (o.kind === 'bread') {
          g.bread++;
          g.combo++;
          const gain = g.combo % 5 === 0 ? 50 : 10;
          g.score += gain;
          events.push({gain});
        } else if (g.shield === 0) {
          g.hearts--;
          g.shield = 1.4;
          events.push({miss:true});
        }
      }
      g.objects = g.objects.filter(o => !o.taken && o.y < 1.12);
      return events;
    }
  };

  function day(date = new Date()) {
    return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  }
  function goals(d) {
    return [650+50*(d%4), 240+40*((d+2)%4), 100+20*((d+1)%4)];
  }
  const milestones = [[1,800,1350,2000],[1,300,700,1150],[1,150,340,560]];
  return {fruit,grill,ride,day,goals,milestones};
})();
if (typeof module !== 'undefined') module.exports = Game;
