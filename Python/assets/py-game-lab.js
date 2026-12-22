/* NLH Teach · Playable Multimedia Game Lab Engine (HTML5 Canvas + Web Audio API + Pyodide)
 * Supports 3 chapter-aligned Python logic games:
 *   1. 'coin_catcher' (Ch 03: if/elif boundary & collision)
 *   2. 'snake'        (Ch 04: list/tuple snake queue movement)
 *   3. 'breakout'     (Ch 05: function & physics bounce)
 */
(function () {
  // ===== Lightweight Retro Web Audio Synthesizer (zero external audio files) =====
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur = 0.1, type = 'sine', vol = 0.12, slideTo = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  const SFX = {
    coin: () => { playTone(880, 0.08, 'triangle', 0.14); setTimeout(() => playTone(1320, 0.12, 'triangle', 0.14), 60); },
    bounce: () => playTone(420, 0.07, 'square', 0.08, 560),
    brick: (row) => playTone(360 + row * 75, 0.09, 'triangle', 0.13),
    hurt: () => playTone(220, 0.22, 'sawtooth', 0.12, 95),
    win: () => {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.16, 'triangle', 0.14), i * 90));
    },
  };

  // ===== Active Game Loop Manager =====
  let activeCleanup = null;

  function stopActiveGame() {
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch {}
      activeCleanup = null;
    }
  }

  // ===== Game 1: Coin Catcher (Ch 03) =====
  function startCoinCatcher(canvas, pyodide, onHud, onError) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    let playerX = W / 2 - 36;
    const playerW = 72, playerH = 16, playerY = H - 36, speed = 6;
    let score = 0, lives = 3, gameOver = false, frame = 0;
    const keys = { left: false, right: false };
    const items = [];
    const particles = [];

    const updateFn = pyodide.globals.get('update_player');
    const catchFn = pyodide.globals.get('check_catch');
    if (!updateFn || !catchFn) {
      onError('找不到 update_player 或 check_catch 函式，請確認函式名稱沒有改動。');
      return () => {};
    }

    function onKeyDown(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; e.preventDefault(); }
    }
    function onKeyUp(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function spawnParticles(x, y, color) {
      for (let i = 0; i < 10; i++) {
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.8) * 5,
          life: 24,
          color,
        });
      }
    }

    let rafId = 0;
    function tick() {
      if (gameOver) return;
      frame++;
      const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      try {
        const nextX = Number(updateFn(playerX, moveDir, speed, 0, W - playerW));
        if (!Number.isNaN(nextX)) playerX = nextX;
      } catch (err) {
        gameOver = true;
        onError('執行 update_player 發生錯誤：' + err.message);
        return;
      }

      if (frame % 42 === 0) {
        const isBomb = Math.random() < 0.22;
        items.push({
          x: 20 + Math.random() * (W - 40),
          y: -12,
          vy: 2.6 + Math.random() * 1.8 + Math.min(2.2, score * 0.04),
          isBomb,
        });
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;
        let caught = false;
        try {
          caught = !!catchFn(playerX, playerW, it.x, it.y, playerY);
        } catch (err) {
          gameOver = true;
          onError('執行 check_catch 發生錯誤：' + err.message);
          return;
        }
        if (caught) {
          if (it.isBomb) {
            lives--;
            SFX.hurt();
            spawnParticles(it.x, it.y, '#ef4444');
          } else {
            score += 10;
            SFX.coin();
            spawnParticles(it.x, it.y, '#facc15');
          }
          items.splice(i, 1);
          if (lives <= 0) gameOver = true;
        } else if (it.y > H + 16) {
          items.splice(i, 1);
        }
      }

      // Draw background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Draw basket (player)
      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.roundRect(playerX, playerY, playerW, playerH, 8);
      ctx.fill();
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw coins & bombs
      items.forEach((it) => {
        ctx.beginPath();
        ctx.arc(it.x, it.y, 11, 0, Math.PI * 2);
        if (it.isBomb) {
          ctx.fillStyle = '#ef4444';
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('💣', it.x, it.y + 4);
        } else {
          ctx.fillStyle = '#facc15';
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('$', it.x, it.y + 4);
        }
      });

      // Draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        ctx.globalAlpha = Math.max(0, pt.life / 24);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, 4, 4);
        ctx.globalAlpha = 1;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      onHud(`🏆 分數：${score}　｜　❤️ 生命：${'❤️'.repeat(Math.max(0, lives)) || '0'}`);
      if (gameOver) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px Noto Sans TC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`遊戲結束！最終分數：${score}`, W / 2, H / 2 - 8);
        ctx.font = '14px Noto Sans TC, sans-serif';
        ctx.fillStyle = '#5eead4';
        ctx.fillText('點擊「▶ 套用邏輯並開始玩」再來一局', W / 2, H / 2 + 24);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      try { updateFn.destroy?.(); catchFn.destroy?.(); } catch {}
    };
  }

  // ===== Game 2: Neon Snake (Ch 04) =====
  function startSnake(canvas, pyodide, onHud, onError) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const CELL = 20;
    const COLS = Math.floor(W / CELL), ROWS = Math.floor(H / CELL);

    let snake = [[8, 7], [7, 7], [6, 7]];
    let dir = 'RIGHT';
    let nextDir = 'RIGHT';
    let food = [14, 7];
    let score = 0;
    let gameOver = false;

    const stepFn = pyodide.globals.get('step_snake');
    if (!stepFn) {
      onError('找不到 step_snake 函式，請確認函式名稱沒有改動。');
      return () => {};
    }

    function placeFood() {
      for (let tries = 0; tries < 200; tries++) {
        const fx = Math.floor(Math.random() * COLS);
        const fy = Math.floor(Math.random() * ROWS);
        if (!snake.some((s) => s[0] === fx && s[1] === fy)) {
          food = [fx, fy];
          return;
        }
      }
    }

    function onKeyDown(e) {
      const map = {
        ArrowUp: 'UP', w: 'UP', W: 'UP',
        ArrowDown: 'DOWN', s: 'DOWN', S: 'DOWN',
        ArrowLeft: 'LEFT', a: 'LEFT', A: 'LEFT',
        ArrowRight: 'RIGHT', d: 'RIGHT', D: 'RIGHT',
      };
      const nd = map[e.key];
      if (!nd) return;
      e.preventDefault();
      const opp = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
      if (opp[nd] !== dir) nextDir = nd;
    }
    window.addEventListener('keydown', onKeyDown);

    function draw() {
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, W, H);
      // Subtle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += CELL) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += CELL) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Food
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(food[0] * CELL + CELL / 2, food[1] * CELL + CELL / 2, CELL * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Snake
      snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? '#2dd4bf' : '#0f766e';
        ctx.beginPath();
        ctx.roundRect(seg[0] * CELL + 2, seg[1] * CELL + 2, CELL - 4, CELL - 4, 5);
        ctx.fill();
      });

      onHud(`🐍 長度：${snake.length}　｜　🍎 分數：${score}　｜　方向鍵 / WASD 操作`);

      if (gameOver) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 24px Noto Sans TC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`撞牆或撞到自己了！分數：${score}`, W / 2, H / 2 - 6);
        ctx.font = '14px Noto Sans TC, sans-serif';
        ctx.fillStyle = '#5eead4';
        ctx.fillText('點擊「▶ 套用邏輯並開始玩」再來一局', W / 2, H / 2 + 24);
      }
    }

    draw();
    const timer = setInterval(() => {
      if (gameOver) return;
      dir = nextDir;
      try {
        pyodide.globals.set('_g_snake', pyodide.toPy(snake.map((s) => [s[0], s[1]])));
        pyodide.globals.set('_g_dir', dir);
        pyodide.globals.set('_g_food', pyodide.toPy([food[0], food[1]]));
        const resJson = pyodide.runPython(
          'import json\n' +
          '_ns, _ate = step_snake([tuple(p) for p in _g_snake], _g_dir, tuple(_g_food))\n' +
          'json.dumps({"snake": [list(p) for p in _ns], "ate": bool(_ate)})\n'
        );
        const res = JSON.parse(resJson);
        const head = res.snake[0];
        if (!head || head[0] < 0 || head[0] >= COLS || head[1] < 0 || head[1] >= ROWS) {
          gameOver = true;
          SFX.hurt();
        } else if (res.snake.slice(1).some((s) => s[0] === head[0] && s[1] === head[1])) {
          gameOver = true;
          SFX.hurt();
        } else {
          snake = res.snake;
          if (res.ate) {
            score += 10;
            SFX.coin();
            placeFood();
          }
        }
      } catch (err) {
        gameOver = true;
        onError('執行 step_snake 發生錯誤：' + err.message);
        clearInterval(timer);
        return;
      }
      draw();
    }, 140);

    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
      try { stepFn.destroy?.(); } catch {}
    };
  }

  // ===== Game 3: Neon Breakout (Ch 05) =====
  function startBreakout(canvas, pyodide, onHud, onError) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const paddleW = 86, paddleH = 12, paddleY = H - 28;
    let paddleX = W / 2 - paddleW / 2;
    let bx = W / 2, by = H - 50, vx = 3.4, vy = -3.6;
    const R = 7;
    let score = 0, ended = false, won = false;
    const keys = { left: false, right: false };

    const bounceFn = pyodide.globals.get('bounce_ball');
    if (!bounceFn) {
      onError('找不到 bounce_ball 函式，請確認函式名稱沒有改動。');
      return () => {};
    }

    const bricks = [];
    const colors = ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        bricks.push({ x: 18 + c * 56, y: 32 + r * 24, w: 50, h: 16, alive: true, row: r, color: colors[r] });
      }
    }

    function onKeyDown(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; e.preventDefault(); }
    }
    function onKeyUp(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    }
    function onMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      paddleX = Math.max(0, Math.min(W - paddleW, mx - paddleW / 2));
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousemove', onMouseMove);

    let rafId = 0;
    function tick() {
      if (ended) return;
      if (keys.left) paddleX = Math.max(0, paddleX - 6);
      if (keys.right) paddleX = Math.min(W - paddleW, paddleX + 6);

      const prevVx = vx, prevVy = vy;
      try {
        const pyRes = bounceFn(bx, by, vx, vy, W, paddleX, paddleW, paddleY);
        const arr = pyRes.toJs ? Array.from(pyRes.toJs()) : Array.from(pyRes);
        if (pyRes.destroy) pyRes.destroy();
        bx = Number(arr[0]);
        by = Number(arr[1]);
        vx = Number(arr[2]);
        vy = Number(arr[3]);
        if (vx !== prevVx || vy !== prevVy) SFX.bounce();
      } catch (err) {
        ended = true;
        onError('執行 bounce_ball 發生錯誤：' + err.message);
        return;
      }

      // Brick collisions
      let aliveCount = 0;
      for (const br of bricks) {
        if (!br.alive) continue;
        if (bx + R >= br.x && bx - R <= br.x + br.w && by + R >= br.y && by - R <= br.y + br.h) {
          br.alive = false;
          vy = -vy;
          score += 10;
          SFX.brick(br.row);
        } else {
          aliveCount++;
        }
      }

      if (aliveCount === 0) {
        ended = true;
        won = true;
        SFX.win();
      } else if (by > H + 12) {
        ended = true;
        SFX.hurt();
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);

      bricks.forEach((br) => {
        if (!br.alive) return;
        ctx.fillStyle = br.color;
        ctx.beginPath();
        ctx.roundRect(br.x, br.y, br.w, br.h, 4);
        ctx.fill();
      });

      // Paddle
      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.roundRect(paddleX, paddleY, paddleW, paddleH, 6);
      ctx.fill();

      // Ball
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(bx, by, R, 0, Math.PI * 2);
      ctx.fill();

      onHud(`🧱 剩餘磚塊：${aliveCount}　｜　🏆 分數：${score}　｜　滑鼠或方向鍵移板`);

      if (ended) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = won ? '#6ee7b7' : '#ffffff';
        ctx.font = 'bold 24px Noto Sans TC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(won ? `🎉 全數擊破！滿分 ${score} 分！` : `球掉了！最終分數：${score}`, W / 2, H / 2 - 6);
        ctx.font = '14px Noto Sans TC, sans-serif';
        ctx.fillStyle = '#5eead4';
        ctx.fillText('點擊「▶ 套用邏輯並開始玩」再來一局', W / 2, H / 2 + 24);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousemove', onMouseMove);
      try { bounceFn.destroy?.(); } catch {}
    };
  }

  window.NLH_GAME_LAB = {
    stop: stopActiveGame,
    setMuted: (m) => { muted = !!m; },
    isMuted: () => muted,
    launch(gameType, canvas, pyodide, onHud, onError) {
      stopActiveGame();
      if (gameType === 'coin_catcher') {
        activeCleanup = startCoinCatcher(canvas, pyodide, onHud, onError);
      } else if (gameType === 'snake') {
        activeCleanup = startSnake(canvas, pyodide, onHud, onError);
      } else if (gameType === 'breakout') {
        activeCleanup = startBreakout(canvas, pyodide, onHud, onError);
      } else {
        onError('未知的遊戲類型：' + gameType);
      }
    },
  };
})();
