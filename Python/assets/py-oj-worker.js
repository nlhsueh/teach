/* Web Worker for NLH Teach Python Online Judge (Pyodide)
 * Runs user Python code against stdin test cases in an isolated thread
 * so infinite loops can be terminated cleanly (TLE).
 */

let pyodideReadyPromise = null;

async function initPyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      self.postMessage({ type: 'status', message: '⏳ 首次載入 Python 評測引擎（Pyodide）...' });
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
      const py = await loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
      });
      self.postMessage({ type: 'status', message: '⚡ Python 評測引擎就緒' });
      return py;
    })();
  }
  return pyodideReadyPromise;
}

const RUNNER_PY = `
import sys, io, traceback, json

def _nlh_run_single(user_code, test_input):
    old_in, old_out, old_err = sys.stdin, sys.stdout, sys.stderr
    sys.stdin = io.StringIO(test_input)
    out_buf = io.StringIO()
    err_buf = io.StringIO()
    sys.stdout = out_buf
    sys.stderr = err_buf
    ok = True
    err_msg = ""
    try:
        ns = {"__name__": "__main__"}
        exec(compile(user_code, "<solution.py>", "exec"), ns)
    except SystemExit:
        pass
    except Exception:
        ok = False
        tb_lines = traceback.format_exc().splitlines()
        # Filter out internal worker frame noise
        clean = []
        skip_next = False
        for ln in tb_lines:
            if "<exec>" in ln or "_nlh_run_single" in ln:
                skip_next = True
                continue
            if skip_next and ln.startswith("    "):
                skip_next = False
                continue
            skip_next = False
            clean.append(ln)
        err_msg = "\\n".join(clean)
    finally:
        sys.stdin, sys.stdout, sys.stderr = old_in, old_out, old_err
    return json.dumps({
        "ok": ok,
        "stdout": out_buf.getvalue(),
        "stderr": err_buf.getvalue(),
        "error": err_msg
    }, ensure_ascii=False)
`;

let runnerInstalled = false;

self.onmessage = async function (ev) {
  const msg = ev.data || {};
  if (msg.type === 'preload') {
    try {
      await initPyodide();
      self.postMessage({ type: 'ready' });
    } catch (err) {
      self.postMessage({ type: 'error', error: String(err && err.message ? err.message : err) });
    }
    return;
  }

  if (msg.type === 'run_case') {
    const { reqId, code, stdin, packages } = msg;
    try {
      const py = await initPyodide();
      if (Array.isArray(packages) && packages.length) {
        self.postMessage({ type: 'status', message: `⏳ 載入套件：${packages.join(', ')}...` });
        await py.loadPackage(packages);
        self.postMessage({ type: 'status', message: '⚡ Python 評測引擎就緒' });
      }
      if (!runnerInstalled) {
        await py.runPythonAsync(RUNNER_PY);
        runnerInstalled = true;
      }
      py.globals.set('_nlh_code', String(code || ''));
      py.globals.set('_nlh_stdin', String(stdin || ''));
      const raw = await py.runPythonAsync('_nlh_run_single(_nlh_code, _nlh_stdin)');
      const res = JSON.parse(raw);
      self.postMessage({ type: 'case_result', reqId, result: res });
    } catch (err) {
      self.postMessage({
        type: 'case_result',
        reqId,
        result: {
          ok: false,
          stdout: '',
          stderr: '',
          error: String(err && err.message ? err.message : err),
        },
      });
    }
  }
};
