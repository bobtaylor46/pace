/* Python side of the checker. Loaded into Pyodide once; also used by tools/verify.js. */
window.CP_PY_HARNESS = String.raw`
import sys, io, json, traceback

sys.setrecursionlimit(4000)
_USER = "<your code>"
_MAX_OUT = 20000


def _fmt_exc(e):
    if isinstance(e, SyntaxError) and e.filename == _USER:
        return f"SyntaxError: {e.msg} (line {e.lineno})"
    line = None
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == _USER:
            line = fr.lineno
    text = f"{type(e).__name__}: {e}" if str(e) else type(e).__name__
    return text + (f" (your line {line})" if line else "")


class _Input:
    def __init__(self, lines):
        self.lines = list(lines)

    def __call__(self, prompt=""):
        if not self.lines:
            raise EOFError("the program asked for more input than was provided")
        return self.lines.pop(0)


def _exec(code, inputs):
    buf = io.StringIO()
    g = {"__name__": "__main__", "input": _Input(inputs)}
    err = None
    old = sys.stdout
    sys.stdout = buf
    try:
        exec(compile(code, _USER, "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        err = e
    finally:
        sys.stdout = old
    return buf.getvalue(), g, err


def eq(actual, expected):
    if actual != expected:
        raise AssertionError(f"expected {expected!r}, got {actual!r}")


def near(actual, expected, tol=1e-6):
    if not isinstance(actual, (int, float)) or abs(actual - expected) > tol:
        raise AssertionError(f"expected about {expected!r}, got {actual!r}")


def raises(exc, fn, *args, **kwargs):
    try:
        fn(*args, **kwargs)
    except exc as e:
        return e
    except Exception as e:
        raise AssertionError(f"expected {exc.__name__}, got {_fmt_exc(e)}")
    raise AssertionError(f"expected {exc.__name__} to be raised, but nothing was raised")


def capture(fn, *args, **kwargs):
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    try:
        result = fn(*args, **kwargs)
    finally:
        sys.stdout = old
    return result, buf.getvalue()


def _helpers(code):
    def run(inputs=()):
        out, _g, err = _exec(code, [str(x) for x in inputs])
        if err is not None:
            raise err
        return out

    def lines(inputs=()):
        return [ln.rstrip() for ln in run(inputs).strip().splitlines()]

    return {"eq": eq, "near": near, "raises": raises, "capture": capture, "run": run, "lines": lines}


def _run_tests(code, mode, tests):
    results = []
    base = {}
    if mode == "module":
        out, g, err = _exec(code, [])
        if err is not None:
            msg = "your code crashed before the tests ran: " + _fmt_exc(err)
            return out, msg, [{"group": t[0], "name": t[1], "pass": False, "msg": msg} for t in tests]
        base = g
    else:
        out = ""
    helpers = _helpers(code)
    for group, name, src in tests:
        env = dict(base)
        env.update(helpers)
        buf = io.StringIO()
        old = sys.stdout
        sys.stdout = buf
        try:
            exec(compile(src, "<test>", "exec"), env)
            results.append({"group": group, "name": name, "pass": True, "msg": ""})
        except AssertionError as e:
            sys.stdout = old
            text = str(e) or "assertion failed"
            if e.__traceback__ and any(fr.filename == _USER for fr in traceback.extract_tb(e.__traceback__)):
                text = _fmt_exc(e)
            results.append({"group": group, "name": name, "pass": False, "msg": text})
        except BaseException as e:
            results.append({"group": group, "name": name, "pass": False, "msg": _fmt_exc(e)})
        finally:
            sys.stdout = old
    return out, None, results


def cp_execute(code, mode, tests_json, stdin_text, check):
    res = {"stdout": "", "error": None, "tests": []}
    try:
        compile(code, _USER, "exec")
    except SyntaxError as e:
        res["error"] = _fmt_exc(e)
        return json.dumps(res)
    if check:
        out, err, results = _run_tests(code, mode, json.loads(tests_json))
        res["stdout"], res["error"], res["tests"] = out, err, results
    else:
        inputs = stdin_text.split("\n") if stdin_text else []
        out, _g, err = _exec(code, inputs)
        res["stdout"] = out
        res["error"] = _fmt_exc(err) if err is not None else None
    if len(res["stdout"]) > _MAX_OUT:
        res["stdout"] = res["stdout"][:_MAX_OUT] + "\n… output truncated"
    return json.dumps(res)
`;
