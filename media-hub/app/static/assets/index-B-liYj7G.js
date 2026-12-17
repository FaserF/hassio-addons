(function () {
  const l = document.createElement('link').relList;
  if (l && l.supports && l.supports('modulepreload')) return;
  for (const c of document.querySelectorAll('link[rel="modulepreload"]')) r(c);
  new MutationObserver((c) => {
    for (const m of c)
      if (m.type === 'childList')
        for (const h of m.addedNodes) h.tagName === 'LINK' && h.rel === 'modulepreload' && r(h);
  }).observe(document, { childList: !0, subtree: !0 });
  function o(c) {
    const m = {};
    return (
      c.integrity && (m.integrity = c.integrity),
      c.referrerPolicy && (m.referrerPolicy = c.referrerPolicy),
      c.crossOrigin === 'use-credentials'
        ? (m.credentials = 'include')
        : c.crossOrigin === 'anonymous'
          ? (m.credentials = 'omit')
          : (m.credentials = 'same-origin'),
      m
    );
  }
  function r(c) {
    if (c.ep) return;
    c.ep = !0;
    const m = o(c);
    fetch(c.href, m);
  }
})();
var Kf = { exports: {} },
  Ls = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Hy;
function ew() {
  if (Hy) return Ls;
  Hy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.fragment');
  function o(r, c, m) {
    var h = null;
    if ((m !== void 0 && (h = '' + m), c.key !== void 0 && (h = '' + c.key), 'key' in c)) {
      m = {};
      for (var p in c) p !== 'key' && (m[p] = c[p]);
    } else m = c;
    return ((c = m.ref), { $$typeof: i, type: r, key: h, ref: c !== void 0 ? c : null, props: m });
  }
  return ((Ls.Fragment = l), (Ls.jsx = o), (Ls.jsxs = o), Ls);
}
var ky;
function nw() {
  return (ky || ((ky = 1), (Kf.exports = ew())), Kf.exports);
}
var f = nw(),
  Pf = { exports: {} },
  yt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var qy;
function aw() {
  if (qy) return yt;
  qy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.portal'),
    o = Symbol.for('react.fragment'),
    r = Symbol.for('react.strict_mode'),
    c = Symbol.for('react.profiler'),
    m = Symbol.for('react.consumer'),
    h = Symbol.for('react.context'),
    p = Symbol.for('react.forward_ref'),
    v = Symbol.for('react.suspense'),
    b = Symbol.for('react.memo'),
    x = Symbol.for('react.lazy'),
    y = Symbol.for('react.activity'),
    w = Symbol.for('react.view_transition'),
    j = Symbol.iterator;
  function N(C) {
    return C === null || typeof C != 'object'
      ? null
      : ((C = (j && C[j]) || C['@@iterator']), typeof C == 'function' ? C : null);
  }
  var E = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    T = Object.assign,
    V = {};
  function L(C, P, rt) {
    ((this.props = C), (this.context = P), (this.refs = V), (this.updater = rt || E));
  }
  ((L.prototype.isReactComponent = {}),
    (L.prototype.setState = function (C, P) {
      if (typeof C != 'object' && typeof C != 'function' && C != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, C, P, 'setState');
    }),
    (L.prototype.forceUpdate = function (C) {
      this.updater.enqueueForceUpdate(this, C, 'forceUpdate');
    }));
  function Y() {}
  Y.prototype = L.prototype;
  function Q(C, P, rt) {
    ((this.props = C), (this.context = P), (this.refs = V), (this.updater = rt || E));
  }
  var X = (Q.prototype = new Y());
  ((X.constructor = Q), T(X, L.prototype), (X.isPureReactComponent = !0));
  var W = Array.isArray;
  function Z() {}
  var G = { H: null, A: null, T: null, S: null },
    nt = Object.prototype.hasOwnProperty;
  function J(C, P, rt) {
    var ot = rt.ref;
    return { $$typeof: i, type: C, key: P, ref: ot !== void 0 ? ot : null, props: rt };
  }
  function st(C, P) {
    return J(C.type, P, C.props);
  }
  function pt(C) {
    return typeof C == 'object' && C !== null && C.$$typeof === i;
  }
  function wt(C) {
    var P = { '=': '=0', ':': '=2' };
    return (
      '$' +
      C.replace(/[=:]/g, function (rt) {
        return P[rt];
      })
    );
  }
  var Vt = /\/+/g;
  function ct(C, P) {
    return typeof C == 'object' && C !== null && C.key != null ? wt('' + C.key) : P.toString(36);
  }
  function F(C) {
    switch (C.status) {
      case 'fulfilled':
        return C.value;
      case 'rejected':
        throw C.reason;
      default:
        switch (
          (typeof C.status == 'string'
            ? C.then(Z, Z)
            : ((C.status = 'pending'),
              C.then(
                function (P) {
                  C.status === 'pending' && ((C.status = 'fulfilled'), (C.value = P));
                },
                function (P) {
                  C.status === 'pending' && ((C.status = 'rejected'), (C.reason = P));
                }
              )),
          C.status)
        ) {
          case 'fulfilled':
            return C.value;
          case 'rejected':
            throw C.reason;
        }
    }
    throw C;
  }
  function H(C, P, rt, ot, At) {
    var Et = typeof C;
    (Et === 'undefined' || Et === 'boolean') && (C = null);
    var Dt = !1;
    if (C === null) Dt = !0;
    else
      switch (Et) {
        case 'bigint':
        case 'string':
        case 'number':
          Dt = !0;
          break;
        case 'object':
          switch (C.$$typeof) {
            case i:
            case l:
              Dt = !0;
              break;
            case x:
              return ((Dt = C._init), H(Dt(C._payload), P, rt, ot, At));
          }
      }
    if (Dt)
      return (
        (At = At(C)),
        (Dt = ot === '' ? '.' + ct(C, 0) : ot),
        W(At)
          ? ((rt = ''),
            Dt != null && (rt = Dt.replace(Vt, '$&/') + '/'),
            H(At, P, rt, '', function (Sn) {
              return Sn;
            }))
          : At != null &&
            (pt(At) &&
              (At = st(
                At,
                rt +
                  (At.key == null || (C && C.key === At.key)
                    ? ''
                    : ('' + At.key).replace(Vt, '$&/') + '/') +
                  Dt
              )),
            P.push(At)),
        1
      );
    Dt = 0;
    var lt = ot === '' ? '.' : ot + ':';
    if (W(C))
      for (var ht = 0; ht < C.length; ht++)
        ((ot = C[ht]), (Et = lt + ct(ot, ht)), (Dt += H(ot, P, rt, Et, At)));
    else if (((ht = N(C)), typeof ht == 'function'))
      for (C = ht.call(C), ht = 0; !(ot = C.next()).done;)
        ((ot = ot.value), (Et = lt + ct(ot, ht++)), (Dt += H(ot, P, rt, Et, At)));
    else if (Et === 'object') {
      if (typeof C.then == 'function') return H(F(C), P, rt, ot, At);
      throw (
        (P = String(C)),
        Error(
          'Objects are not valid as a React child (found: ' +
            (P === '[object Object]' ? 'object with keys {' + Object.keys(C).join(', ') + '}' : P) +
            '). If you meant to render a collection of children, use an array instead.'
        )
      );
    }
    return Dt;
  }
  function K(C, P, rt) {
    if (C == null) return C;
    var ot = [],
      At = 0;
    return (
      H(C, ot, '', '', function (Et) {
        return P.call(rt, Et, At++);
      }),
      ot
    );
  }
  function ft(C) {
    if (C._status === -1) {
      var P = C._result,
        rt = P();
      (rt.then(
        function (ot) {
          (C._status === 0 || C._status === -1) &&
            ((C._status = 1),
            (C._result = ot),
            rt.status === void 0 && ((rt.status = 'fulfilled'), (rt.value = ot)));
        },
        function (ot) {
          (C._status === 0 || C._status === -1) &&
            ((C._status = 2),
            (C._result = ot),
            rt.status === void 0 && ((rt.status = 'rejected'), (rt.reason = ot)));
        }
      ),
        C._status === -1 && ((C._status = 0), (C._result = rt)));
    }
    if (C._status === 1) return C._result.default;
    throw C._result;
  }
  var $ =
    typeof reportError == 'function'
      ? reportError
      : function (C) {
          if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
            var P = new window.ErrorEvent('error', {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof C == 'object' && C !== null && typeof C.message == 'string'
                  ? String(C.message)
                  : String(C),
              error: C,
            });
            if (!window.dispatchEvent(P)) return;
          } else if (typeof process == 'object' && typeof process.emit == 'function') {
            process.emit('uncaughtException', C);
            return;
          }
          console.error(C);
        };
  function gt(C) {
    var P = G.T,
      rt = {};
    ((rt.types = P !== null ? P.types : null), (G.T = rt));
    try {
      var ot = C(),
        At = G.S;
      (At !== null && At(rt, ot),
        typeof ot == 'object' && ot !== null && typeof ot.then == 'function' && ot.then(Z, $));
    } catch (Et) {
      $(Et);
    } finally {
      (P !== null && rt.types !== null && (P.types = rt.types), (G.T = P));
    }
  }
  function tt(C) {
    var P = G.T;
    if (P !== null) {
      var rt = P.types;
      rt === null ? (P.types = [C]) : rt.indexOf(C) === -1 && rt.push(C);
    } else gt(tt.bind(null, C));
  }
  var Kt = {
    map: K,
    forEach: function (C, P, rt) {
      K(
        C,
        function () {
          P.apply(this, arguments);
        },
        rt
      );
    },
    count: function (C) {
      var P = 0;
      return (
        K(C, function () {
          P++;
        }),
        P
      );
    },
    toArray: function (C) {
      return (
        K(C, function (P) {
          return P;
        }) || []
      );
    },
    only: function (C) {
      if (!pt(C))
        throw Error('React.Children.only expected to receive a single React element child.');
      return C;
    },
  };
  return (
    (yt.Activity = y),
    (yt.Children = Kt),
    (yt.Component = L),
    (yt.Fragment = o),
    (yt.Profiler = c),
    (yt.PureComponent = Q),
    (yt.StrictMode = r),
    (yt.Suspense = v),
    (yt.ViewTransition = w),
    (yt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G),
    (yt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (C) {
        return G.H.useMemoCache(C);
      },
    }),
    (yt.addTransitionType = tt),
    (yt.cache = function (C) {
      return function () {
        return C.apply(null, arguments);
      };
    }),
    (yt.cacheSignal = function () {
      return null;
    }),
    (yt.cloneElement = function (C, P, rt) {
      if (C == null) throw Error('The argument must be a React element, but you passed ' + C + '.');
      var ot = T({}, C.props),
        At = C.key;
      if (P != null)
        for (Et in (P.key !== void 0 && (At = '' + P.key), P))
          !nt.call(P, Et) ||
            Et === 'key' ||
            Et === '__self' ||
            Et === '__source' ||
            (Et === 'ref' && P.ref === void 0) ||
            (ot[Et] = P[Et]);
      var Et = arguments.length - 2;
      if (Et === 1) ot.children = rt;
      else if (1 < Et) {
        for (var Dt = Array(Et), lt = 0; lt < Et; lt++) Dt[lt] = arguments[lt + 2];
        ot.children = Dt;
      }
      return J(C.type, At, ot);
    }),
    (yt.createContext = function (C) {
      return (
        (C = {
          $$typeof: h,
          _currentValue: C,
          _currentValue2: C,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (C.Provider = C),
        (C.Consumer = { $$typeof: m, _context: C }),
        C
      );
    }),
    (yt.createElement = function (C, P, rt) {
      var ot,
        At = {},
        Et = null;
      if (P != null)
        for (ot in (P.key !== void 0 && (Et = '' + P.key), P))
          nt.call(P, ot) &&
            ot !== 'key' &&
            ot !== '__self' &&
            ot !== '__source' &&
            (At[ot] = P[ot]);
      var Dt = arguments.length - 2;
      if (Dt === 1) At.children = rt;
      else if (1 < Dt) {
        for (var lt = Array(Dt), ht = 0; ht < Dt; ht++) lt[ht] = arguments[ht + 2];
        At.children = lt;
      }
      if (C && C.defaultProps)
        for (ot in ((Dt = C.defaultProps), Dt)) At[ot] === void 0 && (At[ot] = Dt[ot]);
      return J(C, Et, At);
    }),
    (yt.createRef = function () {
      return { current: null };
    }),
    (yt.forwardRef = function (C) {
      return { $$typeof: p, render: C };
    }),
    (yt.isValidElement = pt),
    (yt.lazy = function (C) {
      return { $$typeof: x, _payload: { _status: -1, _result: C }, _init: ft };
    }),
    (yt.memo = function (C, P) {
      return { $$typeof: b, type: C, compare: P === void 0 ? null : P };
    }),
    (yt.startTransition = gt),
    (yt.unstable_useCacheRefresh = function () {
      return G.H.useCacheRefresh();
    }),
    (yt.use = function (C) {
      return G.H.use(C);
    }),
    (yt.useActionState = function (C, P, rt) {
      return G.H.useActionState(C, P, rt);
    }),
    (yt.useCallback = function (C, P) {
      return G.H.useCallback(C, P);
    }),
    (yt.useContext = function (C) {
      return G.H.useContext(C);
    }),
    (yt.useDebugValue = function () {}),
    (yt.useDeferredValue = function (C, P) {
      return G.H.useDeferredValue(C, P);
    }),
    (yt.useEffect = function (C, P) {
      return G.H.useEffect(C, P);
    }),
    (yt.useEffectEvent = function (C) {
      return G.H.useEffectEvent(C);
    }),
    (yt.useId = function () {
      return G.H.useId();
    }),
    (yt.useImperativeHandle = function (C, P, rt) {
      return G.H.useImperativeHandle(C, P, rt);
    }),
    (yt.useInsertionEffect = function (C, P) {
      return G.H.useInsertionEffect(C, P);
    }),
    (yt.useLayoutEffect = function (C, P) {
      return G.H.useLayoutEffect(C, P);
    }),
    (yt.useMemo = function (C, P) {
      return G.H.useMemo(C, P);
    }),
    (yt.useOptimistic = function (C, P) {
      return G.H.useOptimistic(C, P);
    }),
    (yt.useReducer = function (C, P, rt) {
      return G.H.useReducer(C, P, rt);
    }),
    (yt.useRef = function (C) {
      return G.H.useRef(C);
    }),
    (yt.useState = function (C) {
      return G.H.useState(C);
    }),
    (yt.useSyncExternalStore = function (C, P, rt) {
      return G.H.useSyncExternalStore(C, P, rt);
    }),
    (yt.useTransition = function () {
      return G.H.useTransition();
    }),
    (yt.version = '19.3.1'),
    yt
  );
}
var Yy;
function Pd() {
  return (Yy || ((Yy = 1), (Pf.exports = aw())), Pf.exports);
}
var R = Pd(),
  Jf = { exports: {} },
  Bs = {},
  Ff = { exports: {} },
  $f = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Gy;
function iw() {
  return (
    Gy ||
      ((Gy = 1),
      (function (i) {
        function l(F, H) {
          var K = F.length;
          F.push(H);
          t: for (; 0 < K;) {
            var ft = (K - 1) >>> 1,
              $ = F[ft];
            if (0 < c($, H)) ((F[ft] = H), (F[K] = $), (K = ft));
            else break t;
          }
        }
        function o(F) {
          return F.length === 0 ? null : F[0];
        }
        function r(F) {
          if (F.length === 0) return null;
          var H = F[0],
            K = F.pop();
          if (K !== H) {
            F[0] = K;
            t: for (var ft = 0, $ = F.length, gt = $ >>> 1; ft < gt;) {
              var tt = 2 * (ft + 1) - 1,
                Kt = F[tt],
                C = tt + 1,
                P = F[C];
              if (0 > c(Kt, K))
                C < $ && 0 > c(P, Kt)
                  ? ((F[ft] = P), (F[C] = K), (ft = C))
                  : ((F[ft] = Kt), (F[tt] = K), (ft = tt));
              else if (C < $ && 0 > c(P, K)) ((F[ft] = P), (F[C] = K), (ft = C));
              else break t;
            }
          }
          return H;
        }
        function c(F, H) {
          var K = F.sortIndex - H.sortIndex;
          return K !== 0 ? K : F.id - H.id;
        }
        if (
          ((i.unstable_now = void 0),
          typeof performance == 'object' && typeof performance.now == 'function')
        ) {
          var m = performance;
          i.unstable_now = function () {
            return m.now();
          };
        } else {
          var h = Date,
            p = h.now();
          i.unstable_now = function () {
            return h.now() - p;
          };
        }
        var v = [],
          b = [],
          x = 1,
          y = null,
          w = 3,
          j = !1,
          N = !1,
          E = !1,
          T = !1,
          V = typeof setTimeout == 'function' ? setTimeout : null,
          L = typeof clearTimeout == 'function' ? clearTimeout : null,
          Y = typeof setImmediate < 'u' ? setImmediate : null;
        function Q(F) {
          for (var H = o(b); H !== null;) {
            if (H.callback === null) r(b);
            else if (H.startTime <= F) (r(b), (H.sortIndex = H.expirationTime), l(v, H));
            else break;
            H = o(b);
          }
        }
        function X(F) {
          if (((E = !1), Q(F), !N))
            if (o(v) !== null) ((N = !0), W || ((W = !0), pt()));
            else {
              var H = o(b);
              H !== null && ct(X, H.startTime - F);
            }
        }
        var W = !1,
          Z = -1,
          G = 5,
          nt = -1;
        function J() {
          return T ? !0 : !(i.unstable_now() - nt < G);
        }
        function st() {
          if (((T = !1), W)) {
            var F = i.unstable_now();
            nt = F;
            var H = !0;
            try {
              t: {
                ((N = !1), E && ((E = !1), L(Z), (Z = -1)), (j = !0));
                var K = w;
                try {
                  e: {
                    for (Q(F), y = o(v); y !== null && !(y.expirationTime > F && J());) {
                      var ft = y.callback;
                      if (typeof ft == 'function') {
                        ((y.callback = null), (w = y.priorityLevel));
                        var $ = ft(y.expirationTime <= F);
                        if (((F = i.unstable_now()), typeof $ == 'function')) {
                          ((y.callback = $), Q(F), (H = !0));
                          break e;
                        }
                        (y === o(v) && r(v), Q(F));
                      } else r(v);
                      y = o(v);
                    }
                    if (y !== null) H = !0;
                    else {
                      var gt = o(b);
                      (gt !== null && ct(X, gt.startTime - F), (H = !1));
                    }
                  }
                  break t;
                } finally {
                  ((y = null), (w = K), (j = !1));
                }
                H = void 0;
              }
            } finally {
              H ? pt() : (W = !1);
            }
          }
        }
        var pt;
        if (typeof Y == 'function')
          pt = function () {
            Y(st);
          };
        else if (typeof MessageChannel < 'u') {
          var wt = new MessageChannel(),
            Vt = wt.port2;
          ((wt.port1.onmessage = st),
            (pt = function () {
              Vt.postMessage(null);
            }));
        } else
          pt = function () {
            V(st, 0);
          };
        function ct(F, H) {
          Z = V(function () {
            F(i.unstable_now());
          }, H);
        }
        ((i.unstable_IdlePriority = 5),
          (i.unstable_ImmediatePriority = 1),
          (i.unstable_LowPriority = 4),
          (i.unstable_NormalPriority = 3),
          (i.unstable_Profiling = null),
          (i.unstable_UserBlockingPriority = 2),
          (i.unstable_cancelCallback = function (F) {
            F.callback = null;
          }),
          (i.unstable_forceFrameRate = function (F) {
            0 > F || 125 < F
              ? console.error(
                  'forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported'
                )
              : (G = 0 < F ? Math.floor(1e3 / F) : 5);
          }),
          (i.unstable_getCurrentPriorityLevel = function () {
            return w;
          }),
          (i.unstable_next = function (F) {
            switch (w) {
              case 1:
              case 2:
              case 3:
                var H = 3;
                break;
              default:
                H = w;
            }
            var K = w;
            w = H;
            try {
              return F();
            } finally {
              w = K;
            }
          }),
          (i.unstable_requestPaint = function () {
            T = !0;
          }),
          (i.unstable_runWithPriority = function (F, H) {
            switch (F) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                F = 3;
            }
            var K = w;
            w = F;
            try {
              return H();
            } finally {
              w = K;
            }
          }),
          (i.unstable_scheduleCallback = function (F, H, K) {
            var ft = i.unstable_now();
            switch (
              (typeof K == 'object' && K !== null
                ? ((K = K.delay), (K = typeof K == 'number' && 0 < K ? ft + K : ft))
                : (K = ft),
              F)
            ) {
              case 1:
                var $ = -1;
                break;
              case 2:
                $ = 250;
                break;
              case 5:
                $ = 1073741823;
                break;
              case 4:
                $ = 1e4;
                break;
              default:
                $ = 5e3;
            }
            return (
              ($ = K + $),
              (F = {
                id: x++,
                callback: H,
                priorityLevel: F,
                startTime: K,
                expirationTime: $,
                sortIndex: -1,
              }),
              K > ft
                ? ((F.sortIndex = K),
                  l(b, F),
                  o(v) === null && F === o(b) && (E ? (L(Z), (Z = -1)) : (E = !0), ct(X, K - ft)))
                : ((F.sortIndex = $), l(v, F), N || j || ((N = !0), W || ((W = !0), pt()))),
              F
            );
          }),
          (i.unstable_shouldYield = J),
          (i.unstable_wrapCallback = function (F) {
            var H = w;
            return function () {
              var K = w;
              w = H;
              try {
                return F.apply(this, arguments);
              } finally {
                w = K;
              }
            };
          }));
      })($f)),
    $f
  );
}
var Xy;
function lw() {
  return (Xy || ((Xy = 1), (Ff.exports = iw())), Ff.exports);
}
var If = { exports: {} },
  Ce = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Qy;
function sw() {
  if (Qy) return Ce;
  Qy = 1;
  var i = Pd();
  function l(x) {
    var y = 'https://react.dev/errors/' + x;
    if (1 < arguments.length) {
      y += '?args[]=' + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++) y += '&args[]=' + encodeURIComponent(arguments[w]);
    }
    return (
      'Minified React error #' +
      x +
      '; visit ' +
      y +
      ' for the full message or use the non-minified dev environment for full errors and additional helpful warnings.'
    );
  }
  function o() {}
  var r = {
      d: {
        f: o,
        r: function () {
          throw Error(l(522));
        },
        D: o,
        C: o,
        L: o,
        m: o,
        X: o,
        S: o,
        M: o,
      },
      p: 0,
      findDOMNode: null,
    },
    c = Symbol.for('react.portal'),
    m = Symbol.for('react.recoverable'),
    h = Symbol.for('react.optimistic_key');
  function p(x, y, w) {
    var j = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: j == null ? null : j === h ? h : '' + j,
      children: x,
      containerInfo: y,
      implementation: w,
    };
  }
  var v = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function b(x, y) {
    if (x === 'font') return '';
    if (typeof y == 'string') return y === 'use-credentials' ? y : '';
  }
  return (
    (Ce.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r),
    (Ce.browser = function (x) {
      return { $$typeof: m, _reason: x };
    }),
    (Ce.createPortal = function (x, y) {
      var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!y || (y.nodeType !== 1 && y.nodeType !== 9 && y.nodeType !== 11)) throw Error(l(299));
      return p(x, y, null, w);
    }),
    (Ce.flushSync = function (x) {
      var y = v.T,
        w = r.p;
      try {
        if (((v.T = null), (r.p = 2), x)) return x();
      } finally {
        ((v.T = y), (r.p = w), r.d.f());
      }
    }),
    (Ce.preconnect = function (x, y) {
      typeof x == 'string' &&
        (y
          ? ((y = y.crossOrigin),
            (y = typeof y == 'string' ? (y === 'use-credentials' ? y : '') : void 0))
          : (y = null),
        r.d.C(x, y));
    }),
    (Ce.prefetchDNS = function (x) {
      typeof x == 'string' && r.d.D(x);
    }),
    (Ce.preinit = function (x, y) {
      if (typeof x == 'string' && y && typeof y.as == 'string') {
        var w = y.as,
          j = b(w, y.crossOrigin),
          N = typeof y.integrity == 'string' ? y.integrity : void 0,
          E = typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0;
        w === 'style'
          ? r.d.S(x, typeof y.precedence == 'string' ? y.precedence : void 0, {
              crossOrigin: j,
              integrity: N,
              fetchPriority: E,
            })
          : w === 'script' &&
            r.d.X(x, {
              crossOrigin: j,
              integrity: N,
              fetchPriority: E,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            });
      }
    }),
    (Ce.preinitModule = function (x, y) {
      if (typeof x == 'string')
        if (typeof y == 'object' && y !== null) {
          if (y.as == null || y.as === 'script') {
            var w = b(y.as, y.crossOrigin);
            r.d.M(x, {
              crossOrigin: w,
              integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
              fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
            });
          }
        } else y == null && r.d.M(x);
    }),
    (Ce.preload = function (x, y) {
      if (typeof x == 'string' && typeof y == 'object' && y !== null && typeof y.as == 'string') {
        var w = y.as,
          j = b(w, y.crossOrigin);
        r.d.L(x, w, {
          crossOrigin: j,
          integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
          nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
          type: typeof y.type == 'string' ? y.type : void 0,
          fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
          referrerPolicy: typeof y.referrerPolicy == 'string' ? y.referrerPolicy : void 0,
          imageSrcSet: typeof y.imageSrcSet == 'string' ? y.imageSrcSet : void 0,
          imageSizes: typeof y.imageSizes == 'string' ? y.imageSizes : void 0,
          media: typeof y.media == 'string' ? y.media : void 0,
        });
      }
    }),
    (Ce.preloadModule = function (x, y) {
      if (typeof x == 'string')
        if (y) {
          var w = b(y.as, y.crossOrigin);
          r.d.m(x, {
            as: typeof y.as == 'string' && y.as !== 'script' ? y.as : void 0,
            crossOrigin: w,
            integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
            nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
          });
        } else r.d.m(x);
    }),
    (Ce.requestFormReset = function (x) {
      r.d.r(x);
    }),
    (Ce.unstable_batchedUpdates = function (x, y) {
      return x(y);
    }),
    (Ce.useFormState = function (x, y, w) {
      return v.H.useFormState(x, y, w);
    }),
    (Ce.useFormStatus = function () {
      return v.H.useHostTransitionStatus();
    }),
    (Ce.version = '19.3.1'),
    Ce
  );
}
var Zy;
function ow() {
  if (Zy) return If.exports;
  Zy = 1;
  function i() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > 'u' ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != 'function'
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i);
      } catch (l) {
        console.error(l);
      }
  }
  return (i(), (If.exports = sw()), If.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Ky;
function rw() {
  if (Ky) return Bs;
  Ky = 1;
  var i = lw(),
    l = Pd(),
    o = ow();
  function r(t) {
    var e = 'https://react.dev/errors/' + t;
    if (1 < arguments.length) {
      e += '?args[]=' + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++) e += '&args[]=' + encodeURIComponent(arguments[n]);
    }
    return (
      'Minified React error #' +
      t +
      '; visit ' +
      e +
      ' for the full message or use the non-minified dev environment for full errors and additional helpful warnings.'
    );
  }
  function c(t) {
    return !(!t || (t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11));
  }
  function m(t) {
    for (var e = t, n = e; n && !n.alternate;)
      ((e = n), (e.flags & 4098) !== 0 && (t = e.return), (n = e.return));
    for (; e.return;) e = e.return;
    return e.tag === 3 ? t : null;
  }
  function h(t) {
    if (t.tag === 13) {
      var e = t.memoizedState;
      if ((e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)), e !== null))
        return e.dehydrated;
    }
    return null;
  }
  function p(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if ((e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)), e !== null))
        return e.dehydrated;
    }
    return null;
  }
  function v(t) {
    if (m(t) !== t) throw Error(r(188));
  }
  function b(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = m(t)), e === null)) throw Error(r(188));
      return e !== t ? null : t;
    }
    for (var n = t, a = e; ;) {
      var s = n.return;
      if (s === null) break;
      var u = s.alternate;
      if (u === null) {
        if (((a = s.return), a !== null)) {
          n = a;
          continue;
        }
        break;
      }
      if (s.child === u.child) {
        for (u = s.child; u;) {
          if (u === n) return (v(s), t);
          if (u === a) return (v(s), e);
          u = u.sibling;
        }
        throw Error(r(188));
      }
      if (n.return !== a.return) ((n = s), (a = u));
      else {
        for (var d = !1, g = s.child; g;) {
          if (g === n) {
            ((d = !0), (n = s), (a = u));
            break;
          }
          if (g === a) {
            ((d = !0), (a = s), (n = u));
            break;
          }
          g = g.sibling;
        }
        if (!d) {
          for (g = u.child; g;) {
            if (g === n) {
              ((d = !0), (n = u), (a = s));
              break;
            }
            if (g === a) {
              ((d = !0), (a = u), (n = s));
              break;
            }
            g = g.sibling;
          }
          if (!d) throw Error(r(189));
        }
      }
      if (n.alternate !== a) throw Error(r(190));
    }
    if (n.tag !== 3) throw Error(r(188));
    return n.stateNode.current === n ? t : e;
  }
  function x(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null;) {
      if (((e = x(t)), e !== null)) return e;
      t = t.sibling;
    }
    return null;
  }
  function y(t, e, n, a, s, u) {
    for (; t !== null;) {
      if (
        ((t.tag === 5 || t.tag === 27 || t.tag === 6) && n(t, a, s, u)) ||
        ((t.tag !== 22 || t.memoizedState === null) &&
          (e || (t.tag !== 5 && t.tag !== 27)) &&
          y(t.child, e, n, a, s, u))
      )
        return !0;
      t = t.sibling;
    }
    return !1;
  }
  function w(t) {
    for (t = t.return; t !== null;) {
      if (t.tag === 3 || t.tag === 5 || t.tag === 27) return t;
      t = t.return;
    }
    return null;
  }
  function j(t) {
    var e = !1;
    for (
      t = t.return;
      t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27));
    )
      t = t.return;
    return e;
  }
  function N(t) {
    var e = [null, null],
      n = w(t);
    return (n === null || E(e, t, n.child, { foundSelf: !1 }), e);
  }
  function E(t, e, n, a) {
    for (; n !== null;) {
      if (n === e) a.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (a.foundSelf) return ((t[1] = n), !0);
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && E(t, e, n.child, a)) return !0;
      n = n.sibling;
    }
    return !1;
  }
  function T(t) {
    switch (t.tag) {
      case 5:
      case 27:
      case 6:
        return t.stateNode;
      case 3:
        return t.stateNode.containerInfo;
      default:
        throw Error(r(559));
    }
  }
  var V = null,
    L = null;
  function Y(t, e, n) {
    return t === n ? !0 : t === e ? ((V = t), !0) : !1;
  }
  function Q(t, e, n) {
    return t === n ? ((L = t), !1) : t === e ? (L !== null && (V = t), !0) : !1;
  }
  function X(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function W(t, e, n) {
    for (var a = 0, s = t; s; s = n(s)) a++;
    s = 0;
    for (var u = e; u; u = n(u)) s++;
    for (; 0 < a - s;) ((t = n(t)), a--);
    for (; 0 < s - a;) ((e = n(e)), s--);
    for (; a--;) {
      if (t === e || (e !== null && t === e.alternate)) return t;
      ((t = n(t)), (e = n(e)));
    }
    return null;
  }
  var Z = Object.assign,
    G = Symbol.for('react.element'),
    nt = Symbol.for('react.transitional.element'),
    J = Symbol.for('react.portal'),
    st = Symbol.for('react.fragment'),
    pt = Symbol.for('react.strict_mode'),
    wt = Symbol.for('react.profiler'),
    Vt = Symbol.for('react.consumer'),
    ct = Symbol.for('react.context'),
    F = Symbol.for('react.forward_ref'),
    H = Symbol.for('react.suspense'),
    K = Symbol.for('react.suspense_list'),
    ft = Symbol.for('react.memo'),
    $ = Symbol.for('react.lazy'),
    gt = Symbol.for('react.activity'),
    tt = Symbol.for('react.legacy_hidden'),
    Kt = Symbol.for('react.memo_cache_sentinel'),
    C = Symbol.for('react.view_transition'),
    P = Symbol.for('react.recoverable'),
    rt = Symbol.iterator;
  function ot(t) {
    return t === null || typeof t != 'object'
      ? null
      : ((t = (rt && t[rt]) || t['@@iterator']), typeof t == 'function' ? t : null);
  }
  var At = Symbol.for('react.client.reference');
  function Et(t) {
    if (t == null) return null;
    if (typeof t == 'function') return t.$$typeof === At ? null : t.displayName || t.name || null;
    if (typeof t == 'string') return t;
    switch (t) {
      case st:
        return 'Fragment';
      case wt:
        return 'Profiler';
      case pt:
        return 'StrictMode';
      case H:
        return 'Suspense';
      case K:
        return 'SuspenseList';
      case gt:
        return 'Activity';
      case C:
        return 'ViewTransition';
    }
    if (typeof t == 'object')
      switch (t.$$typeof) {
        case J:
          return 'Portal';
        case ct:
          return t.displayName || 'Context';
        case Vt:
          return (t._context.displayName || 'Context') + '.Consumer';
        case F:
          var e = t.render;
          return (
            (t = t.displayName),
            t ||
              ((t = e.displayName || e.name || ''),
              (t = t !== '' ? 'ForwardRef(' + t + ')' : 'ForwardRef')),
            t
          );
        case ft:
          return ((e = t.displayName || null), e !== null ? e : Et(t.type) || 'Memo');
        case $:
          ((e = t._payload), (t = t._init));
          try {
            return Et(t(e));
          } catch {}
      }
    return null;
  }
  var Dt = Array.isArray,
    lt = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    ht = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    Sn = { pending: !1, data: null, method: null, action: null },
    Fn = [],
    $n = -1;
  function we(t) {
    return { current: t };
  }
  function $t(t) {
    0 > $n || ((t.current = Fn[$n]), (Fn[$n] = null), $n--);
  }
  function Bt(t, e) {
    ($n++, (Fn[$n] = t.current), (t.current = e));
  }
  var Ge = we(null),
    $a = we(null),
    Tn = we(null),
    Vi = we(null);
  function Ui(t, e) {
    switch ((Bt(Tn, e), Bt($a, t), Bt(Ge, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? P0(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = P0(e)), (t = J0(e, t)));
        else
          switch (t) {
            case 'svg':
              t = 1;
              break;
            case 'math':
              t = 2;
              break;
            default:
              t = 0;
          }
    }
    ($t(Ge), Bt(Ge, t));
  }
  function xa() {
    ($t(Ge), $t($a), $t(Tn));
  }
  function Hl(t) {
    var e = t.memoizedState;
    (e !== null && ((Cl._currentValue = e.memoizedState), Bt(Vi, t)), (e = Ge.current));
    var n = J0(e, t.type);
    e !== n && (Bt($a, t), Bt(Ge, n));
  }
  function Li(t) {
    ($a.current === t && ($t(Ge), $t($a)), Vi.current === t && ($t(Vi), (Cl._currentValue = Sn)));
  }
  var Nn, Bi;
  function rn(t) {
    if (Nn === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((Nn = (e && e[1]) || ''),
          (Bi =
            -1 <
            n.stack.indexOf(`
    at`)
              ? ' (<anonymous>)'
              : -1 < n.stack.indexOf('@')
                ? '@unknown:0:0'
                : ''));
      }
    return (
      `
` +
      Nn +
      t +
      Bi
    );
  }
  var kl = !1;
  function ql(t, e) {
    if (!t || kl) return '';
    kl = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function () {
          try {
            if (e) {
              var q = function () {
                throw Error();
              };
              if (
                (Object.defineProperty(q.prototype, 'props', {
                  set: function () {
                    throw Error();
                  },
                }),
                typeof Reflect == 'object' && Reflect.construct)
              ) {
                try {
                  Reflect.construct(q, []);
                } catch (I) {
                  var M = I;
                }
                Reflect.construct(t, [], q);
              } else {
                try {
                  q.call();
                } catch (I) {
                  M = I;
                }
                q = !1;
                try {
                  var _ = Object.getOwnPropertyDescriptor(t.prototype, 'props');
                  (Object.defineProperty(t.prototype, 'props', {
                    configurable: !0,
                    set: function () {
                      throw Error();
                    },
                  }),
                    (q = !0),
                    new t());
                } finally {
                  q &&
                    (_ !== void 0
                      ? Object.defineProperty(t.prototype, 'props', _)
                      : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (I) {
                M = I;
              }
              (q = t()) && typeof q.catch == 'function' && q.catch(function () {});
            }
          } catch (I) {
            if (I && M && typeof I.stack == 'string') return [I.stack, M.stack];
          }
          return [null, null];
        },
      };
      a.DetermineComponentFrameRoot.displayName = 'DetermineComponentFrameRoot';
      var s = Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot, 'name');
      s &&
        s.configurable &&
        Object.defineProperty(a.DetermineComponentFrameRoot, 'name', {
          value: 'DetermineComponentFrameRoot',
        });
      var u = a.DetermineComponentFrameRoot(),
        d = u[0],
        g = u[1];
      if (d && g) {
        var S = d.split(`
`),
          O = g.split(`
`);
        for (s = a = 0; a < S.length && !S[a].includes('DetermineComponentFrameRoot');) a++;
        for (; s < O.length && !O[s].includes('DetermineComponentFrameRoot');) s++;
        if (a === S.length || s === O.length)
          for (a = S.length - 1, s = O.length - 1; 1 <= a && 0 <= s && S[a] !== O[s];) s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (S[a] !== O[s]) {
            if (a !== 1 || s !== 1)
              do
                if ((a--, s--, 0 > s || S[a] !== O[s])) {
                  var U =
                    `
` + S[a].replace(' at new ', ' at ');
                  return (
                    t.displayName &&
                      U.includes('<anonymous>') &&
                      (U = U.replace('<anonymous>', t.displayName)),
                    U
                  );
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      ((kl = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? rn(n) : '';
  }
  function bu(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return rn(t.type);
      case 16:
        return rn('Lazy');
      case 13:
        return t.child !== e && e !== null ? rn('Suspense Fallback') : rn('Suspense');
      case 19:
        return rn('SuspenseList');
      case 0:
      case 15:
        return ql(t.type, !1);
      case 11:
        return ql(t.type.render, !1);
      case 1:
        return ql(t.type, !0);
      case 31:
        return rn('Activity');
      case 30:
        return rn('ViewTransition');
      default:
        return '';
    }
  }
  function oo(t) {
    try {
      var e = '',
        n = null;
      do ((e += bu(t, n)), (n = t), (t = t.return));
      while (t);
      return e;
    } catch (a) {
      return (
        `
Error generating stack: ` +
        a.message +
        `
` +
        a.stack
      );
    }
  }
  var Yl = Object.prototype.hasOwnProperty,
    Rt = i.unstable_scheduleCallback,
    Gl = i.unstable_cancelCallback,
    wu = i.unstable_shouldYield,
    Hi = i.unstable_requestPaint,
    _e = i.unstable_now,
    ki = i.unstable_getCurrentPriorityLevel,
    un = i.unstable_ImmediatePriority,
    qi = i.unstable_UserBlockingPriority,
    Ia = i.unstable_NormalPriority,
    ro = i.unstable_LowPriority,
    le = i.unstable_IdlePriority,
    pe = i.log,
    Ve = i.unstable_setDisableYieldValue,
    Xe = null,
    Ue = null;
  function cn(t) {
    if ((typeof pe == 'function' && Ve(t), Ue && typeof Ue.setStrictMode == 'function'))
      try {
        Ue.setStrictMode(Xe, t);
      } catch {}
  }
  var Oe = Math.clz32 ? Math.clz32 : co,
    In = Math.log,
    uo = Math.LN2;
  function co(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((In(t) / uo) | 0)) | 0);
  }
  var Wa = 256,
    ti = 262144,
    ei = 4194304;
  function Wn(t) {
    var e = t & 42;
    if (e !== 0) return e;
    switch (t & -t) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return t & -t;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return t & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return t;
    }
  }
  function B(t, e, n) {
    var a = t.pendingLanes;
    if (a === 0) return 0;
    var s = 0,
      u = t.suspendedLanes,
      d = t.pingedLanes;
    t = t.warmLanes;
    var g = a & 134217727;
    return (
      g !== 0
        ? ((a = g & ~u),
          a !== 0
            ? (s = Wn(a))
            : ((d &= g), d !== 0 ? (s = Wn(d)) : n || ((n = g & ~t), n !== 0 && (s = Wn(n)))))
        : ((g = a & ~u),
          g !== 0
            ? (s = Wn(g))
            : d !== 0
              ? (s = Wn(d))
              : n || ((n = a & ~t), n !== 0 && (s = Wn(n)))),
      s === 0
        ? 0
        : e !== 0 &&
            e !== s &&
            (e & u) === 0 &&
            ((u = s & -s), (n = e & -e), u >= n || (u === 32 && (n & 4194048) !== 0))
          ? e
          : s
    );
  }
  function vt(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function Ut(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n;) {
        var a = 31 - Oe(n),
          s = 1 << a;
        ((e |= t[a]), (n &= ~s));
      }
    return e;
  }
  function Pt(t, e) {
    switch (t) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return e + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Re() {
    var t = ei;
    return ((ei <<= 1), (ei & 62914560) === 0 && (ei = 4194304), t);
  }
  function Qe(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function Se(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function ta(t, e, n, a, s, u) {
    var d = t.pendingLanes;
    ((t.pendingLanes = n),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= n),
      (t.entangledLanes &= n),
      (t.errorRecoveryDisabledLanes &= n),
      (t.shellSuspendCounter = 0));
    var g = t.entanglements,
      S = t.expirationTimes,
      O = t.hiddenUpdates;
    for (n = d & ~n; 0 < n;) {
      var U = 31 - Oe(n),
        q = 1 << U;
      ((g[U] = 0), (S[U] = -1));
      var M = O[U];
      if (M !== null)
        for (O[U] = null, U = 0; U < M.length; U++) {
          var _ = M[U];
          _ !== null && (_.lane &= -536870913);
        }
      n &= ~q;
    }
    (a !== 0 && _n(t, a, 0),
      u !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(d & ~e)));
  }
  function _n(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - Oe(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (n & 261930)));
  }
  function ae(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var a = 31 - Oe(n),
        s = 1 << a;
      ((s & e) | (t[a] & e) && (t[a] |= e), (n &= ~s));
    }
  }
  function Xl(t, e) {
    var n = e & -e;
    return ((n = (n & 42) !== 0 ? 1 : Ql(n)), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n);
  }
  function Ql(t) {
    switch (t) {
      case 2:
        t = 1;
        break;
      case 8:
        t = 4;
        break;
      case 32:
        t = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        t = 128;
        break;
      case 268435456:
        t = 134217728;
        break;
      default:
        t = 0;
    }
    return t;
  }
  function Zl(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function fo() {
    var t = ht.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : Ry(t.type));
  }
  function ea(t, e) {
    var n = ht.p;
    try {
      return ((ht.p = t), e());
    } finally {
      ht.p = n;
    }
  }
  var se = Math.random().toString(36).slice(2),
    oe = '__reactFiber$' + se,
    Ze = '__reactProps$' + se,
    Yi = '__reactContainer$' + se,
    Eh = '__reactEvents$' + se,
    gx = '__reactListeners$' + se,
    vx = '__reactHandles$' + se,
    Ch = '__reactResources$' + se,
    Kl = '__reactMarker$' + se,
    ho = '__reactLoad$' + se;
  function mo(t) {
    (delete t[oe], delete t[Ze], delete t[gx], delete t[vx]);
  }
  function ni(t) {
    var e;
    if ((e = t[oe])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[Yi] || n[oe])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = dy(t); t !== null;) {
            if ((n = t[oe])) return n;
            t = dy(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function Gi(t) {
    if ((t = t[oe] || t[Yi])) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function Pl(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(r(33));
  }
  function Xi(t) {
    var e = t[Ch];
    return (e || (e = t[Ch] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function ye(t) {
    t[Kl] = !0;
  }
  function Mh(t) {
    t[ho] = void 0;
  }
  var Dh = new Set(),
    Oh = {};
  function ai(t, e) {
    (Qi(t, e), Qi(t + 'Capture', e));
  }
  function Qi(t, e) {
    for (Oh[t] = e, t = 0; t < e.length; t++) Dh.add(e[t]);
  }
  var xx = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    Rh = {},
    zh = {};
  function bx(t) {
    return Yl.call(zh, t)
      ? !0
      : Yl.call(Rh, t)
        ? !1
        : xx.test(t)
          ? (zh[t] = !0)
          : ((Rh[t] = !0), !1);
  }
  var zt = !1;
  function _h() {
    var t = zt;
    return ((zt = !1), t);
  }
  function po(t, e, n) {
    if (bx(e))
      if (n === null) t.removeAttribute(e);
      else {
        switch (typeof n) {
          case 'undefined':
          case 'function':
          case 'symbol':
            t.removeAttribute(e);
            return;
          case 'boolean':
            var a = e.toLowerCase().slice(0, 5);
            if (a !== 'data-' && a !== 'aria-') {
              t.removeAttribute(e);
              return;
            }
        }
        t.setAttribute(e, n);
      }
  }
  function yo(t, e, n) {
    if (n === null) t.removeAttribute(e);
    else {
      switch (typeof n) {
        case 'undefined':
        case 'function':
        case 'symbol':
        case 'boolean':
          t.removeAttribute(e);
          return;
      }
      t.setAttribute(e, n);
    }
  }
  function na(t, e, n, a) {
    if (a === null) t.removeAttribute(n);
    else {
      switch (typeof a) {
        case 'undefined':
        case 'function':
        case 'symbol':
        case 'boolean':
          t.removeAttribute(n);
          return;
      }
      t.setAttributeNS(e, n, a);
    }
  }
  function Ie(t) {
    switch (typeof t) {
      case 'bigint':
      case 'boolean':
      case 'number':
      case 'string':
      case 'undefined':
        return t;
      case 'object':
        return t;
      default:
        return '';
    }
  }
  function Vh(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === 'input' && (e === 'checkbox' || e === 'radio');
  }
  function wx(t, e, n) {
    var a = Object.getOwnPropertyDescriptor(t.constructor.prototype, e);
    if (
      !t.hasOwnProperty(e) &&
      typeof a < 'u' &&
      typeof a.get == 'function' &&
      typeof a.set == 'function'
    ) {
      var s = a.get,
        u = a.set;
      return (
        Object.defineProperty(t, e, {
          configurable: !0,
          get: function () {
            return s.call(this);
          },
          set: function (d) {
            ((n = '' + d), u.call(this, d));
          },
        }),
        Object.defineProperty(t, e, { enumerable: a.enumerable }),
        {
          getValue: function () {
            return n;
          },
          setValue: function (d) {
            n = '' + d;
          },
          stopTracking: function () {
            ((t._valueTracker = null), delete t[e]);
          },
        }
      );
    }
  }
  function Su(t) {
    if (!t._valueTracker) {
      var e = Vh(t) ? 'checked' : 'value';
      t._valueTracker = wx(t, e, '' + t[e]);
    }
  }
  function Uh(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      a = '';
    return (
      t && (a = Vh(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = a),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var Sx = /[\n"\\]/g;
  function fn(t) {
    return t.replace(Sx, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function Tu(t, e, n, a, s, u, d, g) {
    ((t.name = ''),
      d != null && typeof d != 'function' && typeof d != 'symbol' && typeof d != 'boolean'
        ? (t.type = d)
        : t.removeAttribute('type'),
      e != null
        ? d === 'number'
          ? ((e === 0 && t.value === '') || t.value != e) && (t.value = '' + Ie(e))
          : t.value !== '' + Ie(e) && (t.value = '' + Ie(e))
        : (d !== 'submit' && d !== 'reset') || t.removeAttribute('value'),
      e != null
        ? d === 'number' && t.value == e
          ? Nu(t, Ie(t.value))
          : Nu(t, Ie(e))
        : n != null
          ? Nu(t, Ie(n))
          : a != null && t.removeAttribute('value'),
      s == null && u != null && (t.defaultChecked = !!u),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      g != null && typeof g != 'function' && typeof g != 'symbol' && typeof g != 'boolean'
        ? (t.name = '' + Ie(g))
        : t.removeAttribute('name'));
  }
  function Lh(t, e, n, a, s, u, d, g) {
    if (
      (u != null &&
        typeof u != 'function' &&
        typeof u != 'symbol' &&
        typeof u != 'boolean' &&
        (t.type = u),
      e != null || n != null)
    ) {
      if (!((u !== 'submit' && u !== 'reset') || e != null)) {
        Su(t);
        return;
      }
      ((n = n != null ? '' + Ie(n) : ''),
        (e = e != null ? '' + Ie(e) : n),
        g || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((a = a ?? s),
      (a = typeof a != 'function' && typeof a != 'symbol' && !!a),
      (t.checked = g ? t.checked : !!a),
      (t.defaultChecked = !!a),
      d != null &&
        typeof d != 'function' &&
        typeof d != 'symbol' &&
        typeof d != 'boolean' &&
        (t.name = d),
      Su(t));
  }
  function Nu(t, e) {
    t.defaultValue !== '' + e && (t.defaultValue = '' + e);
  }
  function Zi(t, e, n, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && a && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + Ie(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), a && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function Bh(t, e, n) {
    if (e != null && ((e = '' + Ie(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + Ie(n) : '';
  }
  function Hh(t, e, n, a) {
    if (e == null) {
      if (a != null) {
        if (n != null) throw Error(r(92));
        if (Dt(a)) {
          if (1 < a.length) throw Error(r(93));
          a = a[0];
        }
        n = a;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = Ie(e)),
      (t.defaultValue = n),
      (a = t.textContent),
      a === n && a !== '' && a !== null && (t.value = a),
      Su(t));
  }
  function Ki(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var Tx = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function kh(t, e, n) {
    var a = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? a
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : a
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || Tx.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function qh(t, e, n) {
    if (e != null && typeof e != 'object') throw Error(r(62));
    if (((t = t.style), n != null)) {
      for (var a in n)
        !n.hasOwnProperty(a) ||
          (e != null && e.hasOwnProperty(a)) ||
          (a.indexOf('--') === 0
            ? t.setProperty(a, '')
            : a === 'float'
              ? (t.cssFloat = '')
              : (t[a] = ''),
          (zt = !0));
      for (var s in e) ((a = e[s]), e.hasOwnProperty(s) && n[s] !== a && (kh(t, s, a), (zt = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && kh(t, u, e[u]);
  }
  function ju(t) {
    if (t.indexOf('-') === -1) return !1;
    switch (t) {
      case 'annotation-xml':
      case 'color-profile':
      case 'font-face':
      case 'font-face-src':
      case 'font-face-uri':
      case 'font-face-format':
      case 'font-face-name':
      case 'missing-glyph':
        return !1;
      default:
        return !0;
    }
  }
  var Nx = new Map([
      ['acceptCharset', 'accept-charset'],
      ['htmlFor', 'for'],
      ['httpEquiv', 'http-equiv'],
      ['crossOrigin', 'crossorigin'],
      ['accentHeight', 'accent-height'],
      ['alignmentBaseline', 'alignment-baseline'],
      ['arabicForm', 'arabic-form'],
      ['baselineShift', 'baseline-shift'],
      ['capHeight', 'cap-height'],
      ['clipPath', 'clip-path'],
      ['clipRule', 'clip-rule'],
      ['colorInterpolation', 'color-interpolation'],
      ['colorInterpolationFilters', 'color-interpolation-filters'],
      ['colorProfile', 'color-profile'],
      ['colorRendering', 'color-rendering'],
      ['dominantBaseline', 'dominant-baseline'],
      ['enableBackground', 'enable-background'],
      ['fillOpacity', 'fill-opacity'],
      ['fillRule', 'fill-rule'],
      ['floodColor', 'flood-color'],
      ['floodOpacity', 'flood-opacity'],
      ['fontFamily', 'font-family'],
      ['fontSize', 'font-size'],
      ['fontSizeAdjust', 'font-size-adjust'],
      ['fontStretch', 'font-stretch'],
      ['fontStyle', 'font-style'],
      ['fontVariant', 'font-variant'],
      ['fontWeight', 'font-weight'],
      ['glyphName', 'glyph-name'],
      ['glyphOrientationHorizontal', 'glyph-orientation-horizontal'],
      ['glyphOrientationVertical', 'glyph-orientation-vertical'],
      ['horizAdvX', 'horiz-adv-x'],
      ['horizOriginX', 'horiz-origin-x'],
      ['imageRendering', 'image-rendering'],
      ['letterSpacing', 'letter-spacing'],
      ['lightingColor', 'lighting-color'],
      ['markerEnd', 'marker-end'],
      ['markerMid', 'marker-mid'],
      ['markerStart', 'marker-start'],
      ['maskType', 'mask-type'],
      ['overlinePosition', 'overline-position'],
      ['overlineThickness', 'overline-thickness'],
      ['paintOrder', 'paint-order'],
      ['panose-1', 'panose-1'],
      ['pointerEvents', 'pointer-events'],
      ['renderingIntent', 'rendering-intent'],
      ['shapeRendering', 'shape-rendering'],
      ['stopColor', 'stop-color'],
      ['stopOpacity', 'stop-opacity'],
      ['strikethroughPosition', 'strikethrough-position'],
      ['strikethroughThickness', 'strikethrough-thickness'],
      ['strokeDasharray', 'stroke-dasharray'],
      ['strokeDashoffset', 'stroke-dashoffset'],
      ['strokeLinecap', 'stroke-linecap'],
      ['strokeLinejoin', 'stroke-linejoin'],
      ['strokeMiterlimit', 'stroke-miterlimit'],
      ['strokeOpacity', 'stroke-opacity'],
      ['strokeWidth', 'stroke-width'],
      ['textAnchor', 'text-anchor'],
      ['textDecoration', 'text-decoration'],
      ['textRendering', 'text-rendering'],
      ['transformOrigin', 'transform-origin'],
      ['underlinePosition', 'underline-position'],
      ['underlineThickness', 'underline-thickness'],
      ['unicodeBidi', 'unicode-bidi'],
      ['unicodeRange', 'unicode-range'],
      ['unitsPerEm', 'units-per-em'],
      ['vAlphabetic', 'v-alphabetic'],
      ['vHanging', 'v-hanging'],
      ['vIdeographic', 'v-ideographic'],
      ['vMathematical', 'v-mathematical'],
      ['vectorEffect', 'vector-effect'],
      ['vertAdvY', 'vert-adv-y'],
      ['vertOriginX', 'vert-origin-x'],
      ['vertOriginY', 'vert-origin-y'],
      ['wordSpacing', 'word-spacing'],
      ['writingMode', 'writing-mode'],
      ['xmlnsXlink', 'xmlns:xlink'],
      ['xHeight', 'x-height'],
    ]),
    jx =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function go(t) {
    return jx.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function Vn() {}
  var Au = null;
  function Eu(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var Pi = null,
    Ji = null;
  function Yh(t) {
    var e = Gi(t);
    if (e && (t = e.stateNode)) {
      var n = t[Ze] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case 'input':
          if (
            (Tu(
              t,
              n.value,
              n.defaultValue,
              n.defaultValue,
              n.checked,
              n.defaultChecked,
              n.type,
              n.name
            ),
            (e = n.name),
            n.type === 'radio' && e != null)
          ) {
            for (n = t; n.parentNode;) n = n.parentNode;
            for (
              n = n.querySelectorAll('input[name="' + fn('' + e) + '"][type="radio"]'), e = 0;
              e < n.length;
              e++
            ) {
              var a = n[e];
              if (a !== t && a.form === t.form) {
                var s = a[Ze] || null;
                if (!s) throw Error(r(90));
                Tu(
                  a,
                  s.value,
                  s.defaultValue,
                  s.defaultValue,
                  s.checked,
                  s.defaultChecked,
                  s.type,
                  s.name
                );
              }
            }
            for (e = 0; e < n.length; e++) ((a = n[e]), a.form === t.form && Uh(a));
          }
          break t;
        case 'textarea':
          Bh(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && Zi(t, !!n.multiple, e, !1));
      }
    }
  }
  var Cu = !1;
  function Gh(t, e, n) {
    if (Cu) return t(e, n);
    Cu = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((Cu = !1),
        (Pi !== null || Ji !== null) &&
          (gr(), Pi && ((e = Pi), (t = Ji), (Ji = Pi = null), Yh(e), t)))
      )
        for (e = 0; e < t.length; e++) Yh(t[e]);
    }
  }
  function Jl(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var a = n[Ze] || null;
    if (a === null) return null;
    n = a[e];
    t: switch (e) {
      case 'onClick':
      case 'onClickCapture':
      case 'onDoubleClick':
      case 'onDoubleClickCapture':
      case 'onMouseDown':
      case 'onMouseDownCapture':
      case 'onMouseMove':
      case 'onMouseMoveCapture':
      case 'onMouseUp':
      case 'onMouseUpCapture':
      case 'onMouseEnter':
        ((a = !a.disabled) ||
          ((t = t.type),
          (a = !(t === 'button' || t === 'input' || t === 'select' || t === 'textarea'))),
          (t = !a));
        break t;
      default:
        t = !1;
    }
    if (t) return null;
    if (n && typeof n != 'function') throw Error(r(231, e, typeof n));
    return n;
  }
  var aa = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    Mu = !1;
  if (aa)
    try {
      var Fl = {};
      (Object.defineProperty(Fl, 'passive', {
        get: function () {
          Mu = !0;
        },
      }),
        window.addEventListener('test', Fl, Fl),
        window.removeEventListener('test', Fl, Fl));
    } catch {
      Mu = !1;
    }
  var ba = null,
    Du = null,
    vo = null;
  function Xh() {
    if (vo) return vo;
    var t,
      e = Du,
      n = e.length,
      a,
      s = 'value' in ba ? ba.value : ba.textContent,
      u = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var d = n - t;
    for (a = 1; a <= d && e[n - a] === s[u - a]; a++);
    return (vo = s.slice(t, 1 < a ? 1 - a : void 0));
  }
  function xo(t) {
    var e = t.keyCode;
    return (
      'charCode' in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function bo() {
    return !0;
  }
  function Qh() {
    return !1;
  }
  function Le(t) {
    function e(n, a, s, u, d) {
      ((this._reactName = n),
        (this._targetInst = s),
        (this.type = a),
        (this.nativeEvent = u),
        (this.target = d),
        (this.currentTarget = null));
      for (var g in t) t.hasOwnProperty(g) && ((n = t[g]), (this[g] = n ? n(u) : u[g]));
      return (
        (this.isDefaultPrevented = (
          u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1
        )
          ? bo
          : Qh),
        (this.isPropagationStopped = Qh),
        this
      );
    }
    return (
      Z(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != 'unknown' && (n.returnValue = !1),
            (this.isDefaultPrevented = bo));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != 'unknown' && (n.cancelBubble = !0),
            (this.isPropagationStopped = bo));
        },
        persist: function () {},
        isPersistent: bo,
      }),
      e
    );
  }
  var wa = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    wo = Le(wa),
    $l = Z({}, wa, { view: 0, detail: 0 }),
    Ax = Le($l),
    Ou,
    Ru,
    Il,
    So = Z({}, $l, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: _u,
      button: 0,
      buttons: 0,
      relatedTarget: function (t) {
        return t.relatedTarget === void 0
          ? t.fromElement === t.srcElement
            ? t.toElement
            : t.fromElement
          : t.relatedTarget;
      },
      movementX: function (t) {
        return 'movementX' in t
          ? t.movementX
          : (t !== Il &&
              (Il && t.type === 'mousemove'
                ? ((Ou = t.screenX - Il.screenX), (Ru = t.screenY - Il.screenY))
                : (Ru = Ou = 0),
              (Il = t)),
            Ou);
      },
      movementY: function (t) {
        return 'movementY' in t ? t.movementY : Ru;
      },
    }),
    Zh = Le(So),
    Ex = Z({}, So, { dataTransfer: 0 }),
    Cx = Le(Ex),
    Mx = Z({}, $l, { relatedTarget: 0 }),
    zu = Le(Mx),
    Dx = Z({}, wa, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Ox = Le(Dx),
    Rx = Z({}, wa, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    zx = Le(Rx),
    _x = Z({}, wa, { data: 0 }),
    Kh = Le(_x),
    Vx = {
      Esc: 'Escape',
      Spacebar: ' ',
      Left: 'ArrowLeft',
      Up: 'ArrowUp',
      Right: 'ArrowRight',
      Down: 'ArrowDown',
      Del: 'Delete',
      Win: 'OS',
      Menu: 'ContextMenu',
      Apps: 'ContextMenu',
      Scroll: 'ScrollLock',
      MozPrintableKey: 'Unidentified',
    },
    Ux = {
      8: 'Backspace',
      9: 'Tab',
      12: 'Clear',
      13: 'Enter',
      16: 'Shift',
      17: 'Control',
      18: 'Alt',
      19: 'Pause',
      20: 'CapsLock',
      27: 'Escape',
      32: ' ',
      33: 'PageUp',
      34: 'PageDown',
      35: 'End',
      36: 'Home',
      37: 'ArrowLeft',
      38: 'ArrowUp',
      39: 'ArrowRight',
      40: 'ArrowDown',
      45: 'Insert',
      46: 'Delete',
      112: 'F1',
      113: 'F2',
      114: 'F3',
      115: 'F4',
      116: 'F5',
      117: 'F6',
      118: 'F7',
      119: 'F8',
      120: 'F9',
      121: 'F10',
      122: 'F11',
      123: 'F12',
      144: 'NumLock',
      145: 'ScrollLock',
      224: 'Meta',
    },
    Lx = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function Bx(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = Lx[t]) ? !!e[t] : !1;
  }
  function _u() {
    return Bx;
  }
  var Hx = Z({}, $l, {
      key: function (t) {
        if (t.key) {
          var e = Vx[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = xo(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? Ux[t.keyCode] || 'Unidentified'
            : '';
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: _u,
      charCode: function (t) {
        return t.type === 'keypress' ? xo(t) : 0;
      },
      keyCode: function (t) {
        return t.type === 'keydown' || t.type === 'keyup' ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === 'keypress'
          ? xo(t)
          : t.type === 'keydown' || t.type === 'keyup'
            ? t.keyCode
            : 0;
      },
    }),
    kx = Le(Hx),
    qx = Z({}, So, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0,
    }),
    Ph = Le(qx),
    Yx = Z({}, wa, { submitter: 0 }),
    Gx = Le(Yx),
    Xx = Z({}, $l, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: _u,
    }),
    Qx = Le(Xx),
    Zx = Z({}, wa, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Kx = Le(Zx),
    Px = Z({}, So, {
      deltaX: function (t) {
        return 'deltaX' in t ? t.deltaX : 'wheelDeltaX' in t ? -t.wheelDeltaX : 0;
      },
      deltaY: function (t) {
        return 'deltaY' in t
          ? t.deltaY
          : 'wheelDeltaY' in t
            ? -t.wheelDeltaY
            : 'wheelDelta' in t
              ? -t.wheelDelta
              : 0;
      },
      deltaZ: 0,
      deltaMode: 0,
    }),
    Jx = Le(Px),
    Fx = Z({}, wa, { newState: 0, oldState: 0, source: 0 }),
    $x = Le(Fx),
    Ix = [9, 13, 27, 32],
    Vu = aa && 'CompositionEvent' in window,
    Wl = null;
  aa && 'documentMode' in document && (Wl = document.documentMode);
  var Wx = aa && 'TextEvent' in window && !Wl,
    Jh = aa && (!Vu || (Wl && 8 < Wl && 11 >= Wl)),
    Fh = ' ',
    $h = !1;
  function Ih(t, e) {
    switch (t) {
      case 'keyup':
        return Ix.indexOf(e.keyCode) !== -1;
      case 'keydown':
        return e.keyCode !== 229;
      case 'keypress':
      case 'mousedown':
      case 'focusout':
        return !0;
      default:
        return !1;
    }
  }
  function Wh(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var Fi = !1;
  function tb(t, e) {
    switch (t) {
      case 'compositionend':
        return Wh(e);
      case 'keypress':
        return e.which !== 32 ? null : (($h = !0), Fh);
      case 'textInput':
        return ((t = e.data), t === Fh && $h ? null : t);
      default:
        return null;
    }
  }
  function eb(t, e) {
    if (Fi)
      return t === 'compositionend' || (!Vu && Ih(t, e))
        ? ((t = Xh()), (vo = Du = ba = null), (Fi = !1), t)
        : null;
    switch (t) {
      case 'paste':
        return null;
      case 'keypress':
        if (!(e.ctrlKey || e.altKey || e.metaKey) || (e.ctrlKey && e.altKey)) {
          if (e.char && 1 < e.char.length) return e.char;
          if (e.which) return String.fromCharCode(e.which);
        }
        return null;
      case 'compositionend':
        return Jh && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var nb = {
    color: !0,
    date: !0,
    datetime: !0,
    'datetime-local': !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0,
  };
  function tm(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!nb[t.type] : e === 'textarea';
  }
  function em(t, e, n, a) {
    (Pi ? (Ji ? Ji.push(a) : (Ji = [a])) : (Pi = a),
      (e = Tr(e, 'onChange')),
      0 < e.length &&
        ((n = new wo('onChange', 'change', null, n, a)), t.push({ event: n, listeners: e })));
  }
  var ts = null,
    es = null;
  function ab(t) {
    Y0(t, 0);
  }
  function To(t) {
    var e = Pl(t);
    if (Uh(e)) return t;
  }
  function nm(t, e) {
    if (t === 'change') return e;
  }
  var am = !1;
  if (aa) {
    var Uu;
    if (aa) {
      var Lu = 'oninput' in document;
      if (!Lu) {
        var im = document.createElement('div');
        (im.setAttribute('oninput', 'return;'), (Lu = typeof im.oninput == 'function'));
      }
      Uu = Lu;
    } else Uu = !1;
    am = Uu && (!document.documentMode || 9 < document.documentMode);
  }
  function lm() {
    ts && (ts.detachEvent('onpropertychange', sm), (es = ts = null));
  }
  function sm(t) {
    if (t.propertyName === 'value' && To(es)) {
      var e = [];
      (em(e, es, t, Eu(t)), Gh(ab, e));
    }
  }
  function ib(t, e, n) {
    t === 'focusin'
      ? (lm(), (ts = e), (es = n), ts.attachEvent('onpropertychange', sm))
      : t === 'focusout' && lm();
  }
  function lb(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return To(es);
  }
  function sb(t, e) {
    if (t === 'click') return To(e);
  }
  function ob(t, e) {
    if (t === 'input' || t === 'change') return To(e);
  }
  function rb(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var We = typeof Object.is == 'function' ? Object.is : rb;
  function ns(t, e) {
    if (We(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      a = Object.keys(e);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var s = n[a];
      if (!Yl.call(e, s) || !We(t[s], e[s])) return !1;
    }
    return !0;
  }
  function Bu(t) {
    if (((t = t || (typeof document < 'u' ? document : void 0)), typeof t > 'u')) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function om(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function rm(t, e) {
    var n = om(t);
    t = 0;
    for (var a; n;) {
      if (n.nodeType === 3) {
        if (((a = t + n.textContent.length), t <= e && a >= e)) return { node: n, offset: e - t };
        t = a;
      }
      t: {
        for (; n;) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break t;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = om(n);
    }
  }
  function um(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? um(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function cm(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = Bu(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var n = typeof e.contentWindow.location.href == 'string';
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = Bu(t.document);
    }
    return e;
  }
  function Hu(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return (
      e &&
      ((e === 'input' &&
        (t.type === 'text' ||
          t.type === 'search' ||
          t.type === 'tel' ||
          t.type === 'url' ||
          t.type === 'password')) ||
        e === 'textarea' ||
        t.contentEditable === 'true')
    );
  }
  var ub = aa && 'documentMode' in document && 11 >= document.documentMode,
    $i = null,
    ku = null,
    as = null,
    qu = !1;
  function fm(t, e, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    qu ||
      $i == null ||
      $i !== Bu(a) ||
      ((a = $i),
      'selectionStart' in a && Hu(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = ((a.ownerDocument && a.ownerDocument.defaultView) || window).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (as && ns(as, a)) ||
        ((as = a),
        (a = Tr(ku, 'onSelect')),
        0 < a.length &&
          ((e = new wo('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: a }),
          (e.target = $i))));
  }
  function ii(t, e) {
    var n = {};
    return (
      (n[t.toLowerCase()] = e.toLowerCase()),
      (n['Webkit' + t] = 'webkit' + e),
      (n['Moz' + t] = 'moz' + e),
      n
    );
  }
  var Ii = {
      animationend: ii('Animation', 'AnimationEnd'),
      animationiteration: ii('Animation', 'AnimationIteration'),
      animationstart: ii('Animation', 'AnimationStart'),
      transitionrun: ii('Transition', 'TransitionRun'),
      transitionstart: ii('Transition', 'TransitionStart'),
      transitioncancel: ii('Transition', 'TransitionCancel'),
      transitionend: ii('Transition', 'TransitionEnd'),
    },
    Yu = {},
    dm = {};
  aa &&
    ((dm = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete Ii.animationend.animation,
      delete Ii.animationiteration.animation,
      delete Ii.animationstart.animation),
    'TransitionEvent' in window || delete Ii.transitionend.transition);
  function li(t) {
    if (Yu[t]) return Yu[t];
    if (!Ii[t]) return t;
    var e = Ii[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in dm) return (Yu[t] = e[n]);
    return t;
  }
  var hm = li('animationend'),
    mm = li('animationiteration'),
    pm = li('animationstart'),
    cb = li('transitionrun'),
    fb = li('transitionstart'),
    db = li('transitioncancel'),
    ym = li('transitionend'),
    gm = new Map(),
    Gu =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  Gu.push('scrollEnd');
  function jn(t, e) {
    (gm.set(t, e), ai(e, [t]));
  }
  var hb = 0;
  function ia(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = Mn.identifierPrefix;
    var n = hb++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function vm(t) {
    if (t == null || typeof t == 'string') return t;
    var e = null,
      n = vl;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = t[n[a]];
        if (s != null) {
          if (s === 'none') return 'none';
          e = e == null ? s : e + (' ' + s);
        }
      }
    return e ?? t.default;
  }
  function la(t, e) {
    return (
      (t = vm(t)),
      (e = vm(e)),
      e == null ? (t === 'auto' ? null : t) : e === 'auto' ? null : e
    );
  }
  var No =
      typeof reportError == 'function'
        ? reportError
        : function (t) {
            if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
              var e = new window.ErrorEvent('error', {
                bubbles: !0,
                cancelable: !0,
                message:
                  typeof t == 'object' && t !== null && typeof t.message == 'string'
                    ? String(t.message)
                    : String(t),
                error: t,
              });
              if (!window.dispatchEvent(e)) return;
            } else if (typeof process == 'object' && typeof process.emit == 'function') {
              process.emit('uncaughtException', t);
              return;
            }
            console.error(t);
          },
    dn = [],
    Wi = 0,
    Xu = 0;
  function jo() {
    for (var t = Wi, e = (Xu = Wi = 0); e < t;) {
      var n = dn[e];
      dn[e++] = null;
      var a = dn[e];
      dn[e++] = null;
      var s = dn[e];
      dn[e++] = null;
      var u = dn[e];
      if (((dn[e++] = null), a !== null && s !== null)) {
        var d = a.pending;
        (d === null ? (s.next = s) : ((s.next = d.next), (d.next = s)), (a.pending = s));
      }
      u !== 0 && xm(n, s, u);
    }
  }
  function Ao(t, e, n, a) {
    ((dn[Wi++] = t),
      (dn[Wi++] = e),
      (dn[Wi++] = n),
      (dn[Wi++] = a),
      (Xu |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function Qu(t, e, n, a) {
    return (Ao(t, e, n, a), Eo(t));
  }
  function si(t, e) {
    return (Ao(t, null, null, e), Eo(t));
  }
  function xm(t, e, n) {
    t.lanes |= n;
    var a = t.alternate;
    a !== null && (a.lanes |= n);
    for (var s = !1, u = t.return; u !== null;)
      ((u.childLanes |= n),
        (a = u.alternate),
        a !== null && (a.childLanes |= n),
        u.tag === 22 && ((t = u.stateNode), t === null || t._visibility & 1 || (s = !0)),
        (t = u),
        (u = u.return));
    return t.tag === 3
      ? ((u = t.stateNode),
        s &&
          e !== null &&
          ((s = 31 - Oe(n)),
          (t = u.hiddenUpdates),
          (a = t[s]),
          a === null ? (t[s] = [e]) : a.push(e),
          (e.lane = n | 536870912)),
        u)
      : null;
  }
  function Eo(t) {
    if (50 < js) throw ((js = 0), (yr = null), Error(r(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var tl = {};
  function mb(t, e, n, a) {
    ((this.tag = t),
      (this.key = n),
      (this.sibling =
        this.child =
        this.return =
        this.stateNode =
        this.type =
        this.elementType =
          null),
      (this.index = 0),
      (this.refCleanup = this.ref = null),
      (this.pendingProps = e),
      (this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null),
      (this.mode = a),
      (this.subtreeFlags = this.flags = 0),
      (this.deletions = null),
      (this.childLanes = this.lanes = 0),
      (this.alternate = null));
  }
  function Ke(t, e, n, a) {
    return new mb(t, e, n, a);
  }
  function Zu(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function sa(t, e) {
    var n = t.alternate;
    return (
      n === null
        ? ((n = Ke(t.tag, e, t.key, t.mode)),
          (n.elementType = t.elementType),
          (n.type = t.type),
          (n.stateNode = t.stateNode),
          (n.alternate = t),
          (t.alternate = n))
        : ((n.pendingProps = e),
          (n.type = t.type),
          (n.flags = 0),
          (n.subtreeFlags = 0),
          (n.deletions = null)),
      (n.flags = t.flags & 1206910976),
      (n.childLanes = t.childLanes),
      (n.lanes = t.lanes),
      (n.child = t.child),
      (n.memoizedProps = t.memoizedProps),
      (n.memoizedState = t.memoizedState),
      (n.updateQueue = t.updateQueue),
      (e = t.dependencies),
      (n.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }),
      (n.sibling = t.sibling),
      (n.index = t.index),
      (n.ref = t.ref),
      (n.refCleanup = t.refCleanup),
      n
    );
  }
  function bm(t, e) {
    t.flags &= 1206910978;
    var n = t.alternate;
    return (
      n === null
        ? ((t.childLanes = 0),
          (t.lanes = e),
          (t.child = null),
          (t.subtreeFlags = 0),
          (t.memoizedProps = null),
          (t.memoizedState = null),
          (t.updateQueue = null),
          (t.dependencies = null),
          (t.stateNode = null))
        : ((t.childLanes = n.childLanes),
          (t.lanes = n.lanes),
          (t.child = n.child),
          (t.subtreeFlags = 0),
          (t.deletions = null),
          (t.memoizedProps = n.memoizedProps),
          (t.memoizedState = n.memoizedState),
          (t.updateQueue = n.updateQueue),
          (t.type = n.type),
          (e = n.dependencies),
          (t.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext })),
      t
    );
  }
  function Co(t, e, n, a, s, u) {
    var d = 0;
    if (((a = t), typeof a == 'function')) Zu(a) && (d = 1);
    else if (typeof a == 'string')
      d = Y2(t, n, Ge.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (a) {
        case gt:
          return ((t = Ke(31, n, e, s)), (t.elementType = gt), (t.lanes = u), t);
        case st:
          return oi(n.children, s, u, e);
        case pt:
          ((d = 8), (s |= 24));
          break;
        case wt:
          return ((t = Ke(12, n, e, s | 2)), (t.elementType = wt), (t.lanes = u), t);
        case H:
          return ((t = Ke(13, n, e, s)), (t.elementType = H), (t.lanes = u), t);
        case K:
          return ((t = Ke(19, n, e, s)), (t.elementType = K), (t.lanes = u), t);
        case tt:
        case C:
          return (
            (t = s | 32),
            (t = Ke(30, n, e, t)),
            (t.elementType = C),
            (t.lanes = u),
            (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
            t
          );
        default:
          if (typeof a == 'object' && a !== null)
            switch (a.$$typeof) {
              case ct:
                d = 10;
                break t;
              case Vt:
                d = 9;
                break t;
              case F:
                d = 11;
                break t;
              case ft:
                d = 14;
                break t;
              case $:
                ((d = 16), (a = null));
                break t;
            }
          ((d = 29), (n = Error(r(130, t === null ? 'null' : typeof t, ''))), (a = null));
      }
    return ((e = Ke(d, n, e, s)), (e.elementType = t), (e.type = a), (e.lanes = u), e);
  }
  function oi(t, e, n, a) {
    return ((t = Ke(7, t, a, e)), (t.lanes = n), t);
  }
  function Ku(t, e, n) {
    return ((t = Ke(6, t, null, e)), (t.lanes = n), t);
  }
  function wm(t) {
    var e = Ke(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function Pu(t, e, n) {
    return (
      (e = Ke(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = n),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var Sm = new WeakMap();
  function hn(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = Sm.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: oo(e) }), Sm.set(t, e), e);
    }
    return { value: t, source: e, stack: oo(e) };
  }
  var el = [],
    nl = 0,
    Mo = null,
    is = 0,
    mn = [],
    pn = 0,
    Sa = null,
    Un = 1,
    Ln = '';
  function oa(t, e) {
    ((el[nl++] = is), (el[nl++] = Mo), (Mo = t), (is = e));
  }
  function Tm(t, e, n) {
    ((mn[pn++] = Un), (mn[pn++] = Ln), (mn[pn++] = Sa), (Sa = t));
    var a = Un;
    t = Ln;
    var s = 32 - Oe(a) - 1;
    ((a &= ~(1 << s)), (n += 1));
    var u = 32 - Oe(e) + s;
    if (30 < u) {
      var d = s - (s % 5);
      ((u = (a & ((1 << d) - 1)).toString(32)),
        (a >>= d),
        (s -= d),
        (Un = (1 << (32 - Oe(e) + s)) | (n << s) | a),
        (Ln = u + t));
    } else ((Un = (1 << u) | (n << s) | a), (Ln = t));
  }
  function Do(t) {
    t.return !== null && (oa(t, 1), Tm(t, 1, 0));
  }
  function Ju(t) {
    for (; t === Mo;) ((Mo = el[--nl]), (el[nl] = null), (is = el[--nl]), (el[nl] = null));
    for (; t === Sa;)
      ((Sa = mn[--pn]),
        (mn[pn] = null),
        (Ln = mn[--pn]),
        (mn[pn] = null),
        (Un = mn[--pn]),
        (mn[pn] = null));
  }
  function Nm(t, e) {
    ((mn[pn++] = Un), (mn[pn++] = Ln), (mn[pn++] = Sa), (Un = e.id), (Ln = e.overflow), (Sa = t));
  }
  var ge = null,
    Jt = null,
    Tt = !1,
    Ta = null,
    yn = !1,
    Fu = Error(r(519));
  function Na(t) {
    var e = Error(
      r(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (ls(hn(e, t)), Fu);
  }
  function jm(t) {
    var e = t.stateNode,
      n = t.type,
      a = t.memoizedProps;
    switch (((e[oe] = t), (e[Ze] = a), n)) {
      case 'dialog':
        (jt('cancel', e), jt('close', e));
        break;
      case 'iframe':
      case 'object':
      case 'embed':
        jt('load', e);
        break;
      case 'video':
      case 'audio':
        for (n = 0; n < Es.length; n++) jt(Es[n], e);
        break;
      case 'source':
        jt('error', e);
        break;
      case 'img':
      case 'image':
      case 'link':
        (jt('error', e), jt('load', e));
        break;
      case 'details':
        jt('toggle', e);
        break;
      case 'input':
        (jt('invalid', e),
          Lh(e, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0));
        break;
      case 'select':
        jt('invalid', e);
        break;
      case 'textarea':
        (jt('invalid', e), Hh(e, a.value, a.defaultValue, a.children));
    }
    ((n = a.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      a.suppressHydrationWarning === !0 ||
      Z0(e.textContent, n)
        ? (a.popover != null && (jt('beforetoggle', e), jt('toggle', e)),
          a.onScroll != null && jt('scroll', e),
          a.onScrollEnd != null && jt('scrollend', e),
          a.onClick != null && (e.onclick = Vn),
          (e = !0))
        : (e = !1),
      e || Na(t, !0));
  }
  function Oo(t) {
    for (ge = t.return; ge;)
      switch (ge.tag) {
        case 5:
        case 31:
        case 13:
          yn = !1;
          return;
        case 27:
        case 3:
          yn = !0;
          return;
        default:
          ge = ge.return;
      }
  }
  function al(t) {
    if (t !== ge) return !1;
    if (!Tt) return (Oo(t), (Tt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || Ef(t.type, t.memoizedProps))),
        (n = !n)),
      n && Jt && Na(t),
      Oo(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Jt = fy(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Jt = fy(t);
    } else
      e === 27
        ? ((e = Jt), ka(t.type) ? ((t = Uf), (Uf = null), (Jt = t)) : (Jt = e))
        : (Jt = ge ? vn(t.stateNode.nextSibling) : null);
    return !0;
  }
  function ri() {
    ((Jt = ge = null), (Tt = !1));
  }
  function $u() {
    var t = Ta;
    return (t !== null && (Fe === null ? (Fe = t) : Fe.push.apply(Fe, t), (Ta = null)), t);
  }
  function ls(t) {
    Ta === null ? (Ta = [t]) : Ta.push(t);
  }
  var Iu = we(null),
    ui = null,
    ra = null;
  function ja(t, e, n) {
    (Bt(Iu, e._currentValue), (e._currentValue = n));
  }
  function ua(t) {
    ((t._currentValue = Iu.current), $t(Iu));
  }
  function Ro(t, e, n) {
    for (; t !== null;) {
      var a = t.alternate;
      if (
        ((t.childLanes & e) !== e
          ? ((t.childLanes |= e), a !== null && (a.childLanes |= e))
          : a !== null && (a.childLanes & e) !== e && (a.childLanes |= e),
        t === n)
      )
        break;
      t = t.return;
    }
  }
  function Wu(t, e, n, a) {
    var s = t.child;
    for (s !== null && (s.return = t); s !== null;) {
      var u = s.dependencies;
      if (u !== null) {
        var d = s.child;
        u = u.firstContext;
        t: for (; u !== null;) {
          var g = u;
          u = s;
          for (var S = 0; S < e.length; S++)
            if (g.context === e[S]) {
              ((u.lanes |= n),
                (g = u.alternate),
                g !== null && (g.lanes |= n),
                Ro(u.return, n, t),
                a || (d = null));
              break t;
            }
          u = g.next;
        }
      } else if (s.tag === 18) {
        if (((d = s.return), d === null)) throw Error(r(341));
        ((d.lanes |= n), (u = d.alternate), u !== null && (u.lanes |= n), Ro(d, n, t), (d = null));
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null
          ? ((s.lanes |= n),
            (d = s.alternate),
            d !== null && (d.lanes |= n),
            Ro(s.return, n, t),
            (d = s.child),
            (d = d !== null ? d.sibling : null))
          : (d = s.child);
      if (d !== null) d.return = s;
      else
        for (d = s; d !== null;) {
          if (d === t) {
            d = null;
            break;
          }
          if (((s = d.sibling), s !== null)) {
            ((s.return = d.return), (d = s));
            break;
          }
          d = d.return;
        }
      s = d;
    }
  }
  function ci(t, e, n, a) {
    t = null;
    for (var s = e, u = !1; s !== null;) {
      if (!u) {
        if ((s.flags & 524288) !== 0) u = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var d = s.alternate;
        if (d === null) throw Error(r(387));
        if (((d = d.memoizedProps), d !== null)) {
          var g = s.type;
          We(s.pendingProps.value, d.value) || (t !== null ? t.push(g) : (t = [g]));
        }
      } else if (s === Vi.current) {
        if (((d = s.alternate), d === null)) throw Error(r(387));
        d.memoizedState.memoizedState !== s.memoizedState.memoizedState &&
          (t !== null ? t.push(Cl) : (t = [Cl]));
      }
      s = s.return;
    }
    return (t !== null && Wu(e, t, n, a), (e.flags |= 262144), t !== null);
  }
  function zo(t) {
    for (t = t.firstContext; t !== null;) {
      if (!We(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function fi(t) {
    ((ui = t), (ra = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function Te(t) {
    return Am(ui, t);
  }
  function _o(t, e) {
    return (ui === null && fi(t), Am(t, e));
  }
  function Am(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), ra === null)) {
      if (t === null) throw Error(r(308));
      ((ra = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else ra = ra.next = e;
    return n;
  }
  var pb =
      typeof AbortController < 'u'
        ? AbortController
        : function () {
            var t = [],
              e = (this.signal = {
                aborted: !1,
                addEventListener: function (n, a) {
                  t.push(a);
                },
              });
            this.abort = function () {
              ((e.aborted = !0),
                t.forEach(function (n) {
                  return n();
                }));
            };
          },
    yb = i.unstable_scheduleCallback,
    gb = i.unstable_NormalPriority,
    re = {
      $$typeof: ct,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function tc() {
    return { controller: new pb(), data: new Map(), refCount: 0 };
  }
  function ss(t) {
    (t.refCount--,
      t.refCount === 0 &&
        yb(gb, function () {
          t.controller.abort();
        }));
  }
  function Em(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var a = e[t];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var os = null;
  function vb(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var rs = null,
    ec = 0,
    di = 0,
    il = null;
  function xb(t, e) {
    if (rs === null) {
      var n = (rs = []);
      ((ec = 0),
        (di = vf()),
        (il = {
          status: 'pending',
          value: void 0,
          then: function (a) {
            n.push(a);
          },
        }));
    }
    return (ec++, e.then(Cm, Cm), e);
  }
  function Cm() {
    if (--ec === 0 && ((os = null), rs !== null)) {
      il !== null && (il.status = 'fulfilled');
      var t = rs;
      ((rs = null), (di = 0), (il = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function bb(t, e) {
    var n = [],
      a = {
        status: 'pending',
        value: null,
        reason: null,
        then: function (s) {
          n.push(s);
        },
      };
    return (
      t.then(
        function () {
          ((a.status = 'fulfilled'), (a.value = e));
          for (var s = 0; s < n.length; s++) (0, n[s])(e);
        },
        function (s) {
          for (a.status = 'rejected', a.reason = s, s = 0; s < n.length; s++) (0, n[s])(void 0);
        }
      ),
      a
    );
  }
  var Mm = lt.S;
  lt.S = function (t, e) {
    if (
      ((w0 = _e()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && xb(t, e),
      os !== null)
    )
      for (var n = Sl; n !== null;) (Em(n, os), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var a = Sl; a !== null;) (Em(a, n), (a = a.next));
      if (di !== 0) {
        ((a = os), a === null && (a = os = []));
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    Mm !== null && Mm(t, e);
  };
  var hi = we(null);
  function nc() {
    var t = hi.current;
    return t !== null ? t : Zt.pooledCache;
  }
  function Vo(t, e) {
    e === null ? Bt(hi, hi.current) : Bt(hi, e.pool);
  }
  function Dm() {
    var t = nc();
    return t === null ? null : { parent: re._currentValue, pool: t };
  }
  var ll = Error(r(460)),
    ac = Error(r(474)),
    Uo = Error(r(542)),
    Lo = { then: function () {} };
  function Om(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function Rm(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(Vn, Vn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), _m(t), t === void 0 && !('reason' in e) ? Error(r(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(Vn, Vn);
        else {
          if (((t = Zt), t !== null && 100 < t.shellSuspendCounter)) throw Error(r(482));
          ((t = e),
            (t.status = 'pending'),
            t.then(
              function (a) {
                if (e.status === 'pending') {
                  var s = e;
                  ((s.status = 'fulfilled'), (s.value = a));
                }
              },
              function (a) {
                if (e.status === 'pending') {
                  var s = e;
                  ((s.status = 'rejected'), (s.reason = a));
                }
              }
            ));
        }
        switch (e.status) {
          case 'fulfilled':
            return e.value;
          case 'rejected':
            throw ((t = e.reason), _m(t), t);
        }
        throw ((pi = e), ll);
    }
  }
  function mi(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((pi = n), ll) : n;
    }
  }
  var pi = null;
  function zm() {
    if (pi === null) throw Error(r(459));
    var t = pi;
    return ((pi = null), t);
  }
  function _m(t) {
    if (t === ll || t === Uo) throw Error(r(483));
  }
  var sl = null,
    us = 0;
  function Bo(t) {
    var e = us;
    return ((us += 1), sl === null && (sl = []), Rm(sl, t, e));
  }
  function Aa(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function Ho(t, e) {
    throw e.$$typeof === G
      ? Error(r(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          r(
            31,
            t === '[object Object]' ? 'object with keys {' + Object.keys(e).join(', ') + '}' : t
          )
        ));
  }
  function Vm(t) {
    function e(D, A) {
      if (t) {
        var z = D.deletions;
        z === null ? ((D.deletions = [A]), (D.flags |= 16)) : z.push(A);
      }
    }
    function n(D, A) {
      if (!t) return null;
      for (; A !== null;) (e(D, A), (A = A.sibling));
      return null;
    }
    function a(D) {
      for (var A = new Map(); D !== null;)
        (D.key === null ? A.set(D.index, D) : A.set(D.key, D), (D = D.sibling));
      return A;
    }
    function s(D, A) {
      return ((D = sa(D, A)), (D.index = 0), (D.sibling = null), D);
    }
    function u(D, A, z) {
      return (
        (D.index = z),
        t
          ? ((z = D.alternate),
            z !== null
              ? ((z = z.index), z < A ? ((D.flags |= 2), A) : z)
              : ((D.flags |= 134217730), A))
          : ((D.flags |= 1048576), A)
      );
    }
    function d(D) {
      return (t && D.alternate === null && (D.flags |= 134217730), D);
    }
    function g(D, A, z, k) {
      return A === null || A.tag !== 6
        ? ((A = Ku(z, D.mode, k)), (A.return = D), A)
        : ((A = s(A, z)), (A.return = D), A);
    }
    function S(D, A, z, k) {
      var et = z.type;
      return et === st
        ? ((D = U(D, A, z.props.children, k, z.key)), Aa(D, z), D)
        : A !== null &&
            (A.elementType === et ||
              (typeof et == 'object' && et !== null && et.$$typeof === $ && mi(et) === A.type))
          ? ((A = s(A, z.props)), Aa(A, z), (A.return = D), A)
          : ((A = Co(z.type, z.key, z.props, null, D.mode, k)), Aa(A, z), (A.return = D), A);
    }
    function O(D, A, z, k) {
      return A === null ||
        A.tag !== 4 ||
        A.stateNode.containerInfo !== z.containerInfo ||
        A.stateNode.implementation !== z.implementation
        ? ((A = Pu(z, D.mode, k)), (A.return = D), A)
        : ((A = s(A, z.children || [])), (A.return = D), A);
    }
    function U(D, A, z, k, et) {
      return A === null || A.tag !== 7
        ? ((A = oi(z, D.mode, k, et)), (A.return = D), A)
        : ((A = s(A, z)), (A.return = D), A);
    }
    function q(D, A, z) {
      if ((typeof A == 'string' && A !== '') || typeof A == 'number' || typeof A == 'bigint')
        return ((A = Ku('' + A, D.mode, z)), (A.return = D), A);
      if (typeof A == 'object' && A !== null) {
        switch (A.$$typeof) {
          case nt:
            return ((z = Co(A.type, A.key, A.props, null, D.mode, z)), Aa(z, A), (z.return = D), z);
          case J:
            return ((A = Pu(A, D.mode, z)), (A.return = D), A);
          case $:
            return ((A = mi(A)), q(D, A, z));
        }
        if (Dt(A) || ot(A)) return ((A = oi(A, D.mode, z, null)), (A.return = D), A);
        if (typeof A.then == 'function') return q(D, Bo(A), z);
        if (A.$$typeof === ct) return q(D, _o(D, A), z);
        Ho(D, A);
      }
      return null;
    }
    function M(D, A, z, k) {
      var et = A !== null ? A.key : null;
      if ((typeof z == 'string' && z !== '') || typeof z == 'number' || typeof z == 'bigint')
        return et !== null ? null : g(D, A, '' + z, k);
      if (typeof z == 'object' && z !== null) {
        switch (z.$$typeof) {
          case nt:
            return z.key === et ? S(D, A, z, k) : null;
          case J:
            return z.key === et ? O(D, A, z, k) : null;
          case $:
            return ((z = mi(z)), M(D, A, z, k));
        }
        if (Dt(z) || ot(z)) return et !== null ? null : U(D, A, z, k, null);
        if (typeof z.then == 'function') return M(D, A, Bo(z), k);
        if (z.$$typeof === ct) return M(D, A, _o(D, z), k);
        Ho(D, z);
      }
      return null;
    }
    function _(D, A, z, k, et) {
      if ((typeof k == 'string' && k !== '') || typeof k == 'number' || typeof k == 'bigint')
        return ((D = D.get(z) || null), g(A, D, '' + k, et));
      if (typeof k == 'object' && k !== null) {
        switch (k.$$typeof) {
          case nt:
            return ((D = D.get(k.key === null ? z : k.key) || null), S(A, D, k, et));
          case J:
            return ((D = D.get(k.key === null ? z : k.key) || null), O(A, D, k, et));
          case $:
            return ((k = mi(k)), _(D, A, z, k, et));
        }
        if (Dt(k) || ot(k)) return ((D = D.get(z) || null), U(A, D, k, et, null));
        if (typeof k.then == 'function') return _(D, A, z, Bo(k), et);
        if (k.$$typeof === ct) return _(D, A, z, _o(A, k), et);
        Ho(A, k);
      }
      return null;
    }
    function I(D, A, z, k) {
      for (
        var et = null, Mt = null, ut = A, mt = (A = 0), fe = null;
        ut !== null && mt < z.length;
        mt++
      ) {
        ut.index > mt ? ((fe = ut), (ut = null)) : (fe = ut.sibling);
        var Ot = M(D, ut, z[mt], k);
        if (Ot === null) {
          ut === null && (ut = fe);
          break;
        }
        (t && ut && Ot.alternate === null && e(D, ut),
          (A = u(Ot, A, mt)),
          Mt === null ? (et = Ot) : (Mt.sibling = Ot),
          (Mt = Ot),
          (ut = fe));
      }
      if (mt === z.length) return (n(D, ut), Tt && oa(D, mt), et);
      if (ut === null) {
        for (; mt < z.length; mt++)
          ((ut = q(D, z[mt], k)),
            ut !== null &&
              ((A = u(ut, A, mt)), Mt === null ? (et = ut) : (Mt.sibling = ut), (Mt = ut)));
        return (Tt && oa(D, mt), et);
      }
      for (ut = a(ut); mt < z.length; mt++)
        ((fe = _(ut, D, mt, z[mt], k)),
          fe !== null &&
            (t && ((Ot = fe.alternate), Ot !== null && ut.delete(Ot.key === null ? mt : Ot.key)),
            (A = u(fe, A, mt)),
            Mt === null ? (et = fe) : (Mt.sibling = fe),
            (Mt = fe)));
      return (
        t &&
          ut.forEach(function (Qa) {
            return e(D, Qa);
          }),
        Tt && oa(D, mt),
        et
      );
    }
    function at(D, A, z, k) {
      if (z == null) throw Error(r(151));
      for (
        var et = null, Mt = null, ut = A, mt = (A = 0), fe = null, Ot = z.next();
        ut !== null && !Ot.done;
        mt++, Ot = z.next()
      ) {
        ut.index > mt ? ((fe = ut), (ut = null)) : (fe = ut.sibling);
        var Qa = M(D, ut, Ot.value, k);
        if (Qa === null) {
          ut === null && (ut = fe);
          break;
        }
        (t && ut && Qa.alternate === null && e(D, ut),
          (A = u(Qa, A, mt)),
          Mt === null ? (et = Qa) : (Mt.sibling = Qa),
          (Mt = Qa),
          (ut = fe));
      }
      if (Ot.done) return (n(D, ut), Tt && oa(D, mt), et);
      if (ut === null) {
        for (; !Ot.done; mt++, Ot = z.next())
          ((Ot = q(D, Ot.value, k)),
            Ot !== null &&
              ((A = u(Ot, A, mt)), Mt === null ? (et = Ot) : (Mt.sibling = Ot), (Mt = Ot)));
        return (Tt && oa(D, mt), et);
      }
      for (ut = a(ut); !Ot.done; mt++, Ot = z.next())
        ((Ot = _(ut, D, mt, Ot.value, k)),
          Ot !== null &&
            (t && ((fe = Ot.alternate), fe !== null && ut.delete(fe.key === null ? mt : fe.key)),
            (A = u(Ot, A, mt)),
            Mt === null ? (et = Ot) : (Mt.sibling = Ot),
            (Mt = Ot)));
      return (
        t &&
          ut.forEach(function (tw) {
            return e(D, tw);
          }),
        Tt && oa(D, mt),
        et
      );
    }
    function bt(D, A, z, k) {
      if (
        (typeof z == 'object' &&
          z !== null &&
          z.type === st &&
          z.key === null &&
          z.props.ref === void 0 &&
          (z = z.props.children),
        typeof z == 'object' && z !== null)
      ) {
        switch (z.$$typeof) {
          case nt:
            t: {
              for (var et = z.key; A !== null;) {
                if (A.key === et) {
                  if (((et = z.type), et === st)) {
                    if (A.tag === 7) {
                      (n(D, A.sibling),
                        (k = s(A, z.props.children)),
                        Aa(k, z),
                        (k.return = D),
                        (D = k));
                      break t;
                    }
                  } else if (
                    A.elementType === et ||
                    (typeof et == 'object' && et !== null && et.$$typeof === $ && mi(et) === A.type)
                  ) {
                    (n(D, A.sibling), (k = s(A, z.props)), Aa(k, z), (k.return = D), (D = k));
                    break t;
                  }
                  n(D, A);
                  break;
                } else e(D, A);
                A = A.sibling;
              }
              z.type === st
                ? ((k = oi(z.props.children, D.mode, k, z.key)), Aa(k, z), (k.return = D), (D = k))
                : ((k = Co(z.type, z.key, z.props, null, D.mode, k)),
                  Aa(k, z),
                  (k.return = D),
                  (D = k));
            }
            return d(D);
          case J:
            t: {
              for (et = z.key; A !== null;) {
                if (A.key === et)
                  if (
                    A.tag === 4 &&
                    A.stateNode.containerInfo === z.containerInfo &&
                    A.stateNode.implementation === z.implementation
                  ) {
                    (n(D, A.sibling), (k = s(A, z.children || [])), (k.return = D), (D = k));
                    break t;
                  } else {
                    n(D, A);
                    break;
                  }
                else e(D, A);
                A = A.sibling;
              }
              ((k = Pu(z, D.mode, k)), (k.return = D), (D = k));
            }
            return d(D);
          case $:
            return ((z = mi(z)), bt(D, A, z, k));
        }
        if (Dt(z)) return I(D, A, z, k);
        if (ot(z)) {
          if (((et = ot(z)), typeof et != 'function')) throw Error(r(150));
          return ((z = et.call(z)), at(D, A, z, k));
        }
        if (typeof z.then == 'function') return bt(D, A, Bo(z), k);
        if (z.$$typeof === ct) return bt(D, A, _o(D, z), k);
        Ho(D, z);
      }
      return (typeof z == 'string' && z !== '') || typeof z == 'number' || typeof z == 'bigint'
        ? ((z = '' + z),
          A !== null && A.tag === 6
            ? (n(D, A.sibling), (k = s(A, z)), (k.return = D), (D = k))
            : (n(D, A), (k = Ku(z, D.mode, k)), (k.return = D), (D = k)),
          d(D))
        : n(D, A);
    }
    return function (D, A, z, k) {
      try {
        us = 0;
        var et = bt(D, A, z, k);
        return ((sl = null), et);
      } catch (ut) {
        if (ut === ll || ut === Uo) throw ut;
        var Mt = Ke(29, ut, null, D.mode);
        return ((Mt.lanes = k), (Mt.return = D), Mt);
      } finally {
      }
    };
  }
  var yi = Vm(!0),
    Um = Vm(!1),
    Ea = !1;
  function ic(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function lc(t, e) {
    ((t = t.updateQueue),
      e.updateQueue === t &&
        (e.updateQueue = {
          baseState: t.baseState,
          firstBaseUpdate: t.firstBaseUpdate,
          lastBaseUpdate: t.lastBaseUpdate,
          shared: t.shared,
          callbacks: null,
        }));
  }
  function Ca(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function Ma(t, e, n) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (_t & 2) !== 0)) {
      var s = a.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (a.pending = e),
        (e = Eo(t)),
        xm(t, null, n),
        e
      );
    }
    return (Ao(t, a, e, n), Eo(t));
  }
  function cs(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), ae(t, n));
    }
  }
  function sc(t, e) {
    var n = t.updateQueue,
      a = t.alternate;
    if (a !== null && ((a = a.updateQueue), n === a)) {
      var s = null,
        u = null;
      if (((n = n.firstBaseUpdate), n !== null)) {
        do {
          var d = { lane: n.lane, tag: n.tag, payload: n.payload, callback: null, next: null };
          (u === null ? (s = u = d) : (u = u.next = d), (n = n.next));
        } while (n !== null);
        u === null ? (s = u = e) : (u = u.next = e);
      } else s = u = e;
      ((n = {
        baseState: a.baseState,
        firstBaseUpdate: s,
        lastBaseUpdate: u,
        shared: a.shared,
        callbacks: a.callbacks,
      }),
        (t.updateQueue = n));
      return;
    }
    ((t = n.lastBaseUpdate),
      t === null ? (n.firstBaseUpdate = e) : (t.next = e),
      (n.lastBaseUpdate = e));
  }
  var oc = !1;
  function fs() {
    if (oc) {
      var t = il;
      if (t !== null) throw t;
    }
  }
  function ds(t, e, n, a) {
    oc = !1;
    var s = t.updateQueue;
    Ea = !1;
    var u = s.firstBaseUpdate,
      d = s.lastBaseUpdate,
      g = s.shared.pending;
    if (g !== null) {
      s.shared.pending = null;
      var S = g,
        O = S.next;
      ((S.next = null), d === null ? (u = O) : (d.next = O), (d = S));
      var U = t.alternate;
      U !== null &&
        ((U = U.updateQueue),
        (g = U.lastBaseUpdate),
        g !== d && (g === null ? (U.firstBaseUpdate = O) : (g.next = O), (U.lastBaseUpdate = S)));
    }
    if (u !== null) {
      var q = s.baseState;
      ((d = 0), (U = O = S = null), (g = u));
      do {
        var M = g.lane & -536870913,
          _ = M !== g.lane;
        if (_ ? (Ct & M) === M : (a & M) === M) {
          (M !== 0 && M === di && (oc = !0),
            U !== null &&
              (U = U.next =
                { lane: 0, tag: g.tag, payload: g.payload, callback: null, next: null }));
          t: {
            var I = t,
              at = g;
            M = e;
            var bt = n;
            switch (at.tag) {
              case 1:
                if (((I = at.payload), typeof I == 'function')) {
                  q = I.call(bt, q, M);
                  break t;
                }
                q = I;
                break t;
              case 3:
                I.flags = (I.flags & -65537) | 128;
              case 0:
                if (
                  ((I = at.payload), (M = typeof I == 'function' ? I.call(bt, q, M) : I), M == null)
                )
                  break t;
                q = Z({}, q, M);
                break t;
              case 2:
                Ea = !0;
            }
          }
          ((M = g.callback),
            M !== null &&
              ((t.flags |= 64),
              _ && (t.flags |= 8192),
              (_ = s.callbacks),
              _ === null ? (s.callbacks = [M]) : _.push(M)));
        } else
          ((_ = { lane: M, tag: g.tag, payload: g.payload, callback: g.callback, next: null }),
            U === null ? ((O = U = _), (S = q)) : (U = U.next = _),
            (d |= M));
        if (((g = g.next), g === null)) {
          if (((g = s.shared.pending), g === null)) break;
          ((_ = g),
            (g = _.next),
            (_.next = null),
            (s.lastBaseUpdate = _),
            (s.shared.pending = null));
        }
      } while (!0);
      (U === null && (S = q),
        (s.baseState = S),
        (s.firstBaseUpdate = O),
        (s.lastBaseUpdate = U),
        u === null && (s.shared.lanes = 0),
        (Ua |= d),
        (t.lanes = d),
        (t.memoizedState = q));
    }
  }
  function Lm(t, e) {
    if (typeof t != 'function') throw Error(r(191, t));
    t.call(e);
  }
  function Bm(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) Lm(n[t], e);
  }
  var Da = we(null),
    ko = we(0);
  function Hm(t, e) {
    ((t = ma), Bt(ko, t), Bt(Da, e), (ma = t | e.baseLanes));
  }
  function rc() {
    (Bt(ko, ma), Bt(Da, Da.current));
  }
  function uc() {
    ((ma = ko.current), $t(Da), $t(ko));
  }
  var Ne = we(null),
    ze = null;
  function Oa(t) {
    var e = t.alternate;
    (Bt(je, je.current & 1),
      Bt(Ne, t),
      ze === null && (e === null || Da.current !== null || e.memoizedState !== null) && (ze = t));
  }
  function cc(t) {
    (Bt(je, je.current), Bt(Ne, t), ze === null && (ze = t));
  }
  function km(t) {
    t.tag === 22 ? (Bt(je, je.current), Bt(Ne, t), ze === null && (ze = t)) : Ra();
  }
  function Ra() {
    (Bt(je, je.current), Bt(Ne, Ne.current));
  }
  function tn(t) {
    ($t(Ne), ze === t && (ze = null), $t(je));
  }
  var je = we(0);
  function hs(t, e) {
    (Bt(Ne, Ne.current), Bt(je, e));
  }
  function fc(t) {
    ($t(je), $t(Ne), ze === t && (ze = null));
  }
  function qo(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && ((n = n.dehydrated), n === null || _f(n) || Vf(n))) return e;
      } else if (e.tag === 19 && e.memoizedProps.revealOrder !== 'independent') {
        if ((e.flags & 128) !== 0) return e;
      } else if (e.child !== null) {
        ((e.child.return = e), (e = e.child));
        continue;
      }
      if (e === t) break;
      for (; e.sibling === null;) {
        if (e.return === null || e.return === t) return null;
        e = e.return;
      }
      ((e.sibling.return = e.return), (e = e.sibling));
    }
    return null;
  }
  var ca = 0,
    xt = null,
    Yt = null,
    ue = null,
    Yo = !1,
    ol = !1,
    gi = !1,
    Go = 0,
    ms = 0,
    rl = null,
    wb = 0;
  function te() {
    throw Error(r(321));
  }
  function dc(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!We(t[n], e[n])) return !1;
    return !0;
  }
  function hc(t, e, n, a, s, u) {
    return (
      (ca = u),
      (xt = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (lt.H = t === null || t.memoizedState === null ? Tp : Np),
      (gi = !1),
      (u = n(a, s)),
      (gi = !1),
      ol && (u = Ym(e, n, a, s)),
      qm(t),
      u
    );
  }
  function qm(t) {
    lt.H = Fo;
    var e = Yt !== null && Yt.next !== null;
    if (((ca = 0), (ue = Yt = xt = null), (Yo = !1), (ms = 0), (rl = null), e)) throw Error(r(300));
    t === null || ce || ((t = t.dependencies), t !== null && zo(t) && (ce = !0));
  }
  function Ym(t, e, n, a) {
    xt = t;
    var s = 0;
    do {
      if ((ol && (rl = null), (ms = 0), (ol = !1), 25 <= s)) throw Error(r(301));
      if (((s += 1), (ue = Yt = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((lt.H = Mb), (u = e(n, a)));
    } while (ol);
    return u;
  }
  function Sb() {
    var t = lt.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == 'function' ? ps(e) : e),
      (t = t.useState()[0]),
      (Yt !== null ? Yt.memoizedState : null) !== t && (xt.flags |= 1024),
      e
    );
  }
  function mc() {
    var t = Go !== 0;
    return ((Go = 0), t);
  }
  function pc(t, e, n) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~n));
  }
  function yc(t) {
    if (Yo) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      Yo = !1;
    }
    ((ca = 0), (ue = Yt = xt = null), (ol = !1), (ms = Go = 0), (rl = null));
  }
  function Be() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (ue === null ? (xt.memoizedState = ue = t) : (ue = ue.next = t), ue);
  }
  function ie() {
    if (Yt === null) {
      var t = xt.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Yt.next;
    var e = ue === null ? xt.memoizedState : ue.next;
    if (e !== null) ((ue = e), (Yt = t));
    else {
      if (t === null) throw xt.alternate === null ? Error(r(467)) : Error(r(310));
      ((Yt = t),
        (t = {
          memoizedState: Yt.memoizedState,
          baseState: Yt.baseState,
          baseQueue: Yt.baseQueue,
          queue: Yt.queue,
          next: null,
        }),
        ue === null ? (xt.memoizedState = ue = t) : (ue = ue.next = t));
    }
    return ue;
  }
  function Xo() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function ps(t) {
    var e = ms;
    return (
      (ms += 1),
      rl === null && (rl = []),
      (t = Rm(rl, t, e)),
      (e = xt),
      (ue === null ? e.memoizedState : ue.next) === null &&
        ((e = e.alternate), (lt.H = e === null || e.memoizedState === null ? Tp : Np)),
      t
    );
  }
  function Qo(t) {
    if (t !== null && typeof t == 'object') {
      if (typeof t.then == 'function') return ps(t);
      if (t.$$typeof === P) return;
      if (t.$$typeof === ct) return Te(t);
    }
    throw Error(r(438, String(t)));
  }
  function gc(t) {
    var e = null,
      n = xt.updateQueue;
    if ((n !== null && (e = n.memoCache), e == null)) {
      var a = xt.alternate;
      a !== null &&
        ((a = a.updateQueue),
        a !== null &&
          ((a = a.memoCache),
          a != null &&
            (e = {
              data: a.data.map(function (s) {
                return s.slice();
              }),
              index: 0,
            })));
    }
    if (
      (e == null && (e = { data: [], index: 0 }),
      n === null && ((n = Xo()), (xt.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), a = 0; a < t; a++) n[a] = Kt;
    return (e.index++, n);
  }
  function fa(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function Zo(t) {
    var e = ie();
    return vc(e, Yt, t);
  }
  function vc(t, e, n) {
    var a = t.queue;
    if (a === null) throw Error(r(311));
    a.lastRenderedReducer = n;
    var s = t.baseQueue,
      u = a.pending;
    if (u !== null) {
      if (s !== null) {
        var d = s.next;
        ((s.next = u.next), (u.next = d));
      }
      ((e.baseQueue = s = u), (a.pending = null));
    }
    if (((u = t.baseState), s === null)) t.memoizedState = u;
    else {
      e = s.next;
      var g = (d = null),
        S = null,
        O = e,
        U = !1;
      do {
        var q = O.lane & -536870913;
        if (q !== O.lane ? (Ct & q) === q : (ca & q) === q) {
          var M = O.revertLane;
          if (M === 0)
            (S !== null &&
              (S = S.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: O.action,
                  hasEagerState: O.hasEagerState,
                  eagerState: O.eagerState,
                  next: null,
                }),
              q === di && (U = !0));
          else if ((ca & M) === M) {
            ((O = O.next), M === di && (U = !0));
            continue;
          } else
            ((q = {
              lane: 0,
              revertLane: O.revertLane,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null,
            }),
              S === null ? ((g = S = q), (d = u)) : (S = S.next = q),
              (xt.lanes |= M),
              (Ua |= M));
          ((q = O.action), gi && n(u, q), (u = O.hasEagerState ? O.eagerState : n(u, q)));
        } else
          ((M = {
            lane: q,
            revertLane: O.revertLane,
            gesture: O.gesture,
            action: O.action,
            hasEagerState: O.hasEagerState,
            eagerState: O.eagerState,
            next: null,
          }),
            S === null ? ((g = S = M), (d = u)) : (S = S.next = M),
            (xt.lanes |= q),
            (Ua |= q));
        O = O.next;
      } while (O !== null && O !== e);
      if (
        (S === null ? (d = u) : (S.next = g),
        !We(u, t.memoizedState) && ((ce = !0), U && ((n = il), n !== null)))
      )
        throw n;
      ((t.memoizedState = u), (t.baseState = d), (t.baseQueue = S), (a.lastRenderedState = u));
    }
    return (s === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function xc(t) {
    var e = ie(),
      n = e.queue;
    if (n === null) throw Error(r(311));
    n.lastRenderedReducer = t;
    var a = n.dispatch,
      s = n.pending,
      u = e.memoizedState;
    if (s !== null) {
      n.pending = null;
      var d = (s = s.next);
      do ((u = t(u, d.action)), (d = d.next));
      while (d !== s);
      (We(u, e.memoizedState) || (ce = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (n.lastRenderedState = u));
    }
    return [u, a];
  }
  function Gm(t, e, n) {
    var a = xt,
      s = ie(),
      u = Tt;
    if (u) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = e();
    var d = !We((Yt || s).memoizedState, n);
    if (
      (d && ((s.memoizedState = n), (ce = !0)),
      (s = s.queue),
      Sc(Zm.bind(null, a, s, t), [t]),
      (t = s.getSnapshot !== e || d || (ue !== null && (ue.memoizedState.tag & 1) !== 0)),
      ul(t ? 9 : 8, { destroy: void 0 }, Qm.bind(null, a, s, n, e), null),
      t)
    ) {
      if (((a.flags |= 2048), Zt === null)) throw Error(r(349));
      u || (ca & 127) !== 0 || Xm(a, e, n);
    }
    return n;
  }
  function Xm(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = xt.updateQueue),
      e === null
        ? ((e = Xo()), (xt.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function Qm(t, e, n, a) {
    ((e.value = n), (e.getSnapshot = a), Km(e) && Pm(t));
  }
  function Zm(t, e, n) {
    return n(function () {
      Km(e) && Pm(t);
    });
  }
  function Km(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !We(t, n);
    } catch {
      return !0;
    }
  }
  function Pm(t) {
    var e = si(t, 2);
    e !== null && $e(e, t, 2);
  }
  function bc(t) {
    var e = Be();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), gi)) {
        cn(!0);
        try {
          n();
        } finally {
          cn(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: fa,
        lastRenderedState: t,
      }),
      e
    );
  }
  function Jm(t, e, n, a) {
    return ((t.baseState = n), vc(t, Yt, typeof a == 'function' ? a : fa));
  }
  function Tb(t, e, n, a, s) {
    if (Jo(t)) throw Error(r(485));
    if (((t = e.action), t !== null)) {
      var u = {
        payload: s,
        action: t,
        next: null,
        isTransition: !0,
        status: 'pending',
        value: null,
        reason: null,
        listeners: [],
        then: function (d) {
          u.listeners.push(d);
        },
      };
      (lt.T !== null ? n(!0) : (u.isTransition = !1),
        a(u),
        (n = e.pending),
        n === null
          ? ((u.next = e.pending = u), Fm(e, u))
          : ((u.next = n.next), (e.pending = n.next = u)));
    }
  }
  function Fm(t, e) {
    var n = e.action,
      a = e.payload,
      s = t.state;
    if (e.isTransition) {
      var u = lt.T,
        d = {};
      ((d.types = u !== null ? u.types : null), (lt.T = d));
      try {
        var g = n(s, a),
          S = lt.S;
        (S !== null && S(d, g), $m(t, e, g));
      } catch (O) {
        wc(t, e, O);
      } finally {
        (u !== null && d.types !== null && (u.types = d.types), (lt.T = u));
      }
    } else
      try {
        ((u = n(s, a)), $m(t, e, u));
      } catch (O) {
        wc(t, e, O);
      }
  }
  function $m(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (a) {
            Im(t, e, a);
          },
          function (a) {
            return wc(t, e, a);
          }
        )
      : Im(t, e, n);
  }
  function Im(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      Wm(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), Fm(t, n))));
  }
  function wc(t, e, n) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = 'rejected'), (e.reason = n), Wm(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function Wm(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function tp(t, e) {
    return e;
  }
  function ep(t, e) {
    if (Tt) {
      var n = Zt.formState;
      if (n !== null) {
        t: {
          var a = xt;
          if (Tt) {
            if (Jt) {
              e: {
                for (var s = Jt, u = yn; s.nodeType !== 8;) {
                  if (!u) {
                    s = null;
                    break e;
                  }
                  if (((s = vn(s.nextSibling)), s === null)) {
                    s = null;
                    break e;
                  }
                }
                ((u = s.data), (s = u === 'F!' || u === 'F' ? s : null));
              }
              if (s) {
                ((Jt = vn(s.nextSibling)), (a = s.data === 'F!'));
                break t;
              }
            }
            Na(a);
          }
          a = !1;
        }
        a && (e = n[0]);
      }
    }
    return (
      (n = Be()),
      (n.memoizedState = n.baseState = e),
      (a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: tp,
        lastRenderedState: e,
      }),
      (n.queue = a),
      (n = bp.bind(null, xt, a)),
      (a.dispatch = n),
      (a = bc(!1)),
      (u = Ec.bind(null, xt, !1, a.queue)),
      (a = Be()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = s),
      (n = Tb.bind(null, xt, s, u, n)),
      (s.dispatch = n),
      (a.memoizedState = t),
      [e, n, !1]
    );
  }
  function np(t) {
    var e = ie();
    return ap(e, Yt, t);
  }
  function ap(t, e, n) {
    if (
      ((e = vc(t, e, tp)[0]),
      (t = Zo(fa)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var a = ps(e);
      } catch (d) {
        throw d === ll ? Uo : d;
      }
    else a = e;
    e = ie();
    var s = e.queue,
      u = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((xt.flags |= 2048), ul(9, { destroy: void 0 }, Nb.bind(null, s, n), null)),
      [a, u, t]
    );
  }
  function Nb(t, e) {
    t.action = e;
  }
  function ip(t) {
    var e = ie(),
      n = Yt;
    if (n !== null) return ap(e, n, t);
    (ie(), (e = e.memoizedState), (n = ie()));
    var a = n.queue.dispatch;
    return ((n.memoizedState = t), [e, a, !1]);
  }
  function ul(t, e, n, a) {
    return (
      (t = { tag: t, create: n, deps: a, inst: e, next: null }),
      (e = xt.updateQueue),
      e === null && ((e = Xo()), (xt.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((a = n.next), (n.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function lp() {
    return ie().memoizedState;
  }
  function Ko(t, e, n, a) {
    var s = Be();
    ((xt.flags |= t),
      (s.memoizedState = ul(1 | e, { destroy: void 0 }, n, a === void 0 ? null : a)));
  }
  function Po(t, e, n, a) {
    var s = ie();
    a = a === void 0 ? null : a;
    var u = s.memoizedState.inst;
    Yt !== null && a !== null && dc(a, Yt.memoizedState.deps)
      ? (s.memoizedState = ul(e, u, n, a))
      : ((xt.flags |= t), (s.memoizedState = ul(1 | e, u, n, a)));
  }
  function sp(t, e) {
    Ko(8390656, 8, t, e);
  }
  function Sc(t, e) {
    Po(2048, 8, t, e);
  }
  function jb(t) {
    xt.flags |= 4;
    var e = xt.updateQueue;
    if (e === null) ((e = Xo()), (xt.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function op(t) {
    var e = ie().memoizedState;
    return (
      jb({ ref: e, nextImpl: t }),
      function () {
        if ((_t & 2) !== 0) throw Error(r(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function rp(t, e) {
    return Po(4, 2, t, e);
  }
  function up(t, e) {
    return Po(4, 4, t, e);
  }
  function cp(t, e) {
    if (typeof e == 'function') {
      t = t();
      var n = e(t);
      return function () {
        typeof n == 'function' ? n() : e(null);
      };
    }
    if (e != null)
      return (
        (t = t()),
        (e.current = t),
        function () {
          e.current = null;
        }
      );
  }
  function fp(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), Po(4, 4, cp.bind(null, e, t), n));
  }
  function Tc() {}
  function dp(t, e) {
    var n = ie();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    return e !== null && dc(e, a[1]) ? a[0] : ((n.memoizedState = [t, e]), t);
  }
  function hp(t, e) {
    var n = ie();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    if (e !== null && dc(e, a[1])) return a[0];
    if (((a = t()), gi)) {
      cn(!0);
      try {
        t();
      } finally {
        cn(!1);
      }
    }
    return ((n.memoizedState = [a, e]), a);
  }
  function Nc(t, e, n) {
    return n === void 0 || ((ca & 1073741824) !== 0 && (Ct & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = T0()), (xt.lanes |= t), (Ua |= t), n);
  }
  function mp(t, e, n, a) {
    return We(n, e)
      ? n
      : Da.current !== null
        ? ((t = Nc(t, n, a)), We(t, e) || (ce = !0), t)
        : (ca & 106) === 0 || ((ca & 1073741824) !== 0 && (Ct & 261930) === 0)
          ? ((ce = !0), (t.memoizedState = n))
          : ((t = T0()), (xt.lanes |= t), (Ua |= t), e);
  }
  function pp(t, e, n, a, s) {
    var u = ht.p;
    ht.p = u !== 0 && 8 > u ? u : 8;
    var d = lt.T,
      g = {};
    ((g.types = d !== null ? d.types : null), (lt.T = g), Ec(t, !1, e, n));
    try {
      var S = s(),
        O = lt.S;
      if (
        (O !== null && O(g, S), S !== null && typeof S == 'object' && typeof S.then == 'function')
      ) {
        var U = bb(S, a);
        ys(t, e, U, ln(t));
      } else ys(t, e, a, ln(t));
    } catch (q) {
      ys(t, e, { then: function () {}, status: 'rejected', reason: q }, ln());
    } finally {
      ((ht.p = u), d !== null && g.types !== null && (d.types = g.types), (lt.T = d));
    }
  }
  function Ab() {}
  function jc(t, e, n, a) {
    if (t.tag !== 5) throw Error(r(476));
    var s = yp(t).queue;
    pp(
      t,
      s,
      e,
      Sn,
      n === null
        ? Ab
        : function () {
            return (gp(t), n(a));
          }
    );
  }
  function yp(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: Sn,
      baseState: Sn,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: fa,
        lastRenderedState: Sn,
      },
      next: null,
    };
    var n = {};
    return (
      (e.next = {
        memoizedState: n,
        baseState: n,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: fa,
          lastRenderedState: n,
        },
        next: null,
      }),
      (t.memoizedState = e),
      (t = t.alternate),
      t !== null && (t.memoizedState = e),
      e
    );
  }
  function gp(t) {
    var e = yp(t);
    (e.next === null && (e = t.alternate.memoizedState), ys(t, e.next.queue, {}, ln()));
  }
  function Ac() {
    return Te(Cl);
  }
  function vp() {
    return ie().memoizedState;
  }
  function xp() {
    return ie().memoizedState;
  }
  function Eb(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = ln();
          t = Ca(n);
          var a = Ma(e, t, n);
          (a !== null && ($e(a, e, n), cs(a, e, n)), (e = { cache: tc() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function Cb(t, e, n) {
    var a = ln();
    ((n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      Jo(t) ? wp(e, n) : ((n = Qu(t, e, n, a)), n !== null && ($e(n, t, a), Sp(n, e, a))));
  }
  function bp(t, e, n) {
    var a = ln();
    ys(t, e, n, a);
  }
  function ys(t, e, n, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (Jo(t)) wp(e, s);
    else {
      var u = t.alternate;
      if (
        t.lanes === 0 &&
        (u === null || u.lanes === 0) &&
        ((u = e.lastRenderedReducer), u !== null)
      )
        try {
          var d = e.lastRenderedState,
            g = u(d, n);
          if (((s.hasEagerState = !0), (s.eagerState = g), We(g, d)))
            return (Ao(t, e, s, 0), Zt === null && jo(), !1);
        } catch {
        } finally {
        }
      if (((n = Qu(t, e, s, a)), n !== null)) return ($e(n, t, a), Sp(n, e, a), !0);
    }
    return !1;
  }
  function Ec(t, e, n, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: vf(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      Jo(t))
    ) {
      if (e) throw Error(r(479));
    } else ((e = Qu(t, n, a, 2)), e !== null && $e(e, t, 2));
  }
  function Jo(t) {
    var e = t.alternate;
    return t === xt || (e !== null && e === xt);
  }
  function wp(t, e) {
    ol = Yo = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function Sp(t, e, n) {
    if ((n & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), ae(t, n));
    }
  }
  var Fo = {
      readContext: Te,
      use: Qo,
      useCallback: te,
      useContext: te,
      useEffect: te,
      useImperativeHandle: te,
      useLayoutEffect: te,
      useInsertionEffect: te,
      useMemo: te,
      useReducer: te,
      useRef: te,
      useState: te,
      useDebugValue: te,
      useDeferredValue: te,
      useTransition: te,
      useSyncExternalStore: te,
      useId: te,
      useHostTransitionStatus: te,
      useFormState: te,
      useActionState: te,
      useOptimistic: te,
      useMemoCache: te,
      useCacheRefresh: te,
      useEffectEvent: te,
    },
    Tp = {
      readContext: Te,
      use: Qo,
      useCallback: function (t, e) {
        return ((Be().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: Te,
      useEffect: sp,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), Ko(4194308, 4, cp.bind(null, e, t), n));
      },
      useLayoutEffect: function (t, e) {
        return Ko(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        Ko(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var n = Be();
        e = e === void 0 ? null : e;
        var a = t();
        if (gi) {
          cn(!0);
          try {
            t();
          } finally {
            cn(!1);
          }
        }
        return ((n.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, n) {
        var a = Be();
        if (n !== void 0) {
          var s = n(e);
          if (gi) {
            cn(!0);
            try {
              n(e);
            } finally {
              cn(!1);
            }
          }
        } else s = e;
        return (
          (a.memoizedState = a.baseState = s),
          (t = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: t,
            lastRenderedState: s,
          }),
          (a.queue = t),
          (t = t.dispatch = Cb.bind(null, xt, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Be();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = bc(t);
        var e = t.queue,
          n = bp.bind(null, xt, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: Tc,
      useDeferredValue: function (t, e) {
        var n = Be();
        return Nc(n, t, e);
      },
      useTransition: function () {
        var t = bc(!1);
        return ((t = pp.bind(null, xt, t.queue, !0, !1)), (Be().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var a = xt,
          s = Be();
        if (Tt) {
          if (n === void 0) throw Error(r(407));
          n = n();
        } else {
          if (((n = e()), Zt === null)) throw Error(r(349));
          (Ct & 127) !== 0 || Xm(a, e, n);
        }
        s.memoizedState = n;
        var u = { value: n, getSnapshot: e };
        return (
          (s.queue = u),
          sp(Zm.bind(null, a, u, t), [t]),
          (a.flags |= 2048),
          ul(9, { destroy: void 0 }, Qm.bind(null, a, u, n, e), null),
          n
        );
      },
      useId: function () {
        var t = Be(),
          e = Zt.identifierPrefix;
        if (Tt) {
          var n = Ln,
            a = Un;
          ((n = (a & ~(1 << (32 - Oe(a) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = Go++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = wb++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: Ac,
      useFormState: ep,
      useActionState: ep,
      useOptimistic: function (t) {
        var e = Be();
        e.memoizedState = e.baseState = t;
        var n = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return ((e.queue = n), (e = Ec.bind(null, xt, !0, n)), (n.dispatch = e), [t, e]);
      },
      useMemoCache: gc,
      useCacheRefresh: function () {
        return (Be().memoizedState = Eb.bind(null, xt));
      },
      useEffectEvent: function (t) {
        var e = Be(),
          n = { impl: t };
        return (
          (e.memoizedState = n),
          function () {
            if ((_t & 2) !== 0) throw Error(r(440));
            return n.impl.apply(void 0, arguments);
          }
        );
      },
    },
    Np = {
      readContext: Te,
      use: Qo,
      useCallback: dp,
      useContext: Te,
      useEffect: Sc,
      useImperativeHandle: fp,
      useInsertionEffect: rp,
      useLayoutEffect: up,
      useMemo: hp,
      useReducer: Zo,
      useRef: lp,
      useState: function () {
        return Zo(fa);
      },
      useDebugValue: Tc,
      useDeferredValue: function (t, e) {
        var n = ie();
        return mp(n, Yt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Zo(fa)[0],
          e = ie().memoizedState;
        return [typeof t == 'boolean' ? t : ps(t), e];
      },
      useSyncExternalStore: Gm,
      useId: vp,
      useHostTransitionStatus: Ac,
      useFormState: np,
      useActionState: np,
      useOptimistic: function (t, e) {
        var n = ie();
        return Jm(n, Yt, t, e);
      },
      useMemoCache: gc,
      useCacheRefresh: xp,
      useEffectEvent: op,
    },
    Mb = {
      readContext: Te,
      use: Qo,
      useCallback: dp,
      useContext: Te,
      useEffect: Sc,
      useImperativeHandle: fp,
      useInsertionEffect: rp,
      useLayoutEffect: up,
      useMemo: hp,
      useReducer: xc,
      useRef: lp,
      useState: function () {
        return xc(fa);
      },
      useDebugValue: Tc,
      useDeferredValue: function (t, e) {
        var n = ie();
        return Yt === null ? Nc(n, t, e) : mp(n, Yt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = xc(fa)[0],
          e = ie().memoizedState;
        return [typeof t == 'boolean' ? t : ps(t), e];
      },
      useSyncExternalStore: Gm,
      useId: vp,
      useHostTransitionStatus: Ac,
      useFormState: ip,
      useActionState: ip,
      useOptimistic: function (t, e) {
        var n = ie();
        return Yt !== null ? Jm(n, Yt, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: gc,
      useCacheRefresh: xp,
      useEffectEvent: op,
    };
  function Cc(t, e, n, a) {
    ((e = t.memoizedState),
      (n = n(a, e)),
      (n = n == null ? e : Z({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var Mc = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var a = ln(),
        s = Ca(a);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = Ma(t, s, a)),
        e !== null && ($e(e, t, a), cs(e, t, a)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var a = ln(),
        s = Ca(a);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = Ma(t, s, a)),
        e !== null && ($e(e, t, a), cs(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = ln(),
        a = Ca(n);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = Ma(t, a, n)),
        e !== null && ($e(e, t, n), cs(e, t, n)));
    },
  };
  function jp(t, e, n, a, s, u, d) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(a, u, d)
        : e.prototype && e.prototype.isPureReactComponent
          ? !ns(n, a) || !ns(s, u)
          : !0
    );
  }
  function Ap(t, e, n, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, a),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, a),
      e.state !== t && Mc.enqueueReplaceState(e, e.state, null));
  }
  function vi(t, e) {
    var n = e;
    if ('ref' in e) {
      n = {};
      for (var a in e) a !== 'ref' && (n[a] = e[a]);
    }
    if ((t = t.defaultProps)) {
      n === e && (n = Z({}, n));
      for (var s in t) n[s] === void 0 && (n[s] = t[s]);
    }
    return n;
  }
  function Ep(t) {
    No(t);
  }
  function Cp(t) {
    console.error(t);
  }
  function Mp(t) {
    No(t);
  }
  function $o(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function Dp(t, e, n) {
    try {
      var a = t.onCaughtError;
      a(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function Dc(t, e, n) {
    return (
      (n = Ca(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        $o(t, e);
      }),
      n
    );
  }
  function Op(t) {
    return ((t = Ca(t)), (t.tag = 3), t);
  }
  function Rp(t, e, n, a) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var u = a.value;
      ((t.payload = function () {
        return s(u);
      }),
        (t.callback = function () {
          Dp(e, n, a);
        }));
    }
    var d = n.stateNode;
    d !== null &&
      typeof d.componentDidCatch == 'function' &&
      (t.callback = function () {
        (Dp(e, n, a),
          typeof s != 'function' && (La === null ? (La = new Set([this])) : La.add(this)));
        var g = a.stack;
        this.componentDidCatch(a.value, { componentStack: g !== null ? g : '' });
      });
  }
  function Db(t, e, n, a, s) {
    if (((n.flags |= 32768), a !== null && typeof a == 'object' && typeof a.then == 'function')) {
      if (((e = n.alternate), e !== null && ci(e, n, s, !0), (n = Ne.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              ze === null ? vr() : n.alternate === null && ee === 0 && (ee = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              a === Lo
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([a])) : e.add(a),
                  pf(t, a, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              a === Lo
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([a]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([a])) : n.add(a)),
                  pf(t, a, s)),
              !1
            );
        }
        throw Error(r(435, n.tag));
      }
      return (pf(t, a, s), vr(), !1);
    }
    if (Tt)
      return (
        (e = Ne.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            a !== Fu && ((t = Error(r(422), { cause: a })), ls(hn(t, n))))
          : (a !== Fu && ((e = Error(r(423), { cause: a })), ls(hn(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (a = hn(a, n)),
            (s = Dc(t.stateNode, a, s)),
            sc(t, s),
            ee !== 4 && (ee = 2)),
        !1
      );
    var u = Error(r(520), { cause: a });
    if (((u = hn(u, n)), Ns === null ? (Ns = [u]) : Ns.push(u), ee !== 4 && (ee = 2), e === null))
      return !0;
    ((a = hn(a, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = Dc(n.stateNode, a, t)),
            sc(n, t),
            !1
          );
        case 1:
          if (
            ((e = n.type),
            (u = n.stateNode),
            (n.flags & 128) === 0 &&
              (typeof e.getDerivedStateFromError == 'function' ||
                (u !== null &&
                  typeof u.componentDidCatch == 'function' &&
                  (La === null || !La.has(u)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = Op(s)),
              Rp(s, t, n, a),
              sc(n, s),
              !1
            );
          break;
        case 22:
          if (n.memoizedState !== null) return ((n.flags |= 65536), !1);
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Oc = Error(r(461)),
    ce = !1;
  function he(t, e, n, a) {
    e.child = t === null ? Um(e, null, n, a) : yi(e, t.child, n, a);
  }
  function zp(t, e, n, a, s) {
    n = n.render;
    var u = e.ref;
    if ('ref' in a) {
      var d = {};
      for (var g in a) g !== 'ref' && (d[g] = a[g]);
    } else d = a;
    return (
      fi(e),
      (a = hc(t, e, n, d, u, s)),
      (g = mc()),
      t !== null && !ce
        ? (pc(t, e, s), da(t, e, s))
        : (Tt && g && Do(e), (e.flags |= 1), he(t, e, a, s), e.child)
    );
  }
  function _p(t, e, n, a, s) {
    if (t === null) {
      var u = n.type;
      return typeof u == 'function' && !Zu(u) && u.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = u), Vp(t, e, u, a, s))
        : ((t = Co(n.type, null, a, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((u = t.child), !Hc(t, s))) {
      var d = u.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : ns), n(d, a) && t.ref === e.ref))
        return da(t, e, s);
    }
    return ((e.flags |= 1), (t = sa(u, a)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function Vp(t, e, n, a, s) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (ns(u, a) && t.ref === e.ref)
        if (((ce = !1), (e.pendingProps = a = u), Hc(t, s))) (t.flags & 131072) !== 0 && (ce = !0);
        else return ((e.lanes = t.lanes), da(t, e, s));
    }
    return Rc(t, e, n, a, s);
  }
  function Up(t, e, n, a) {
    var s = a.children,
      u = t !== null ? t.memoizedState : null;
    if (
      (t === null &&
        e.stateNode === null &&
        (e.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null,
        }),
      a.mode === 'hidden')
    ) {
      if ((e.flags & 128) !== 0) {
        if (((u = u !== null ? u.baseLanes | n : n), t !== null)) {
          for (a = e.child = t.child, s = 0; a !== null;)
            ((s = s | a.lanes | a.childLanes), (a = a.sibling));
          a = s & ~u;
        } else ((a = 0), (e.child = null));
        return Lp(t, e, u, n, a);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && Vo(e, u !== null ? u.cachePool : null),
          u !== null ? Hm(e, u) : rc(),
          km(e));
      else return ((a = e.lanes = 536870912), Lp(t, e, u !== null ? u.baseLanes | n : n, n, a));
    } else
      u !== null
        ? (Vo(e, u.cachePool), Hm(e, u), Ra(), (e.memoizedState = null))
        : (t !== null && Vo(e, null), rc(), Ra());
    return (he(t, e, s, n), e.child);
  }
  function gs(t, e) {
    return (
      (t !== null && t.tag === 22) ||
        e.stateNode !== null ||
        (e.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null,
        }),
      e.sibling
    );
  }
  function Lp(t, e, n, a, s) {
    var u = nc();
    return (
      (u = u === null ? null : { parent: re._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: n, cachePool: u }),
      t !== null && Vo(e, null),
      rc(),
      km(e),
      t !== null && ci(t, e, a, !0),
      (e.childLanes = s),
      null
    );
  }
  function Io(t, e) {
    return (
      (e = Wo({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function Bp(t, e, n) {
    return (
      yi(e, t.child, null, n),
      (t = Io(e, e.pendingProps)),
      (t.flags |= 2),
      tn(e),
      (e.memoizedState = null),
      t
    );
  }
  function Ob(t, e, n) {
    var a = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (Tt) {
        if (a.mode === 'hidden')
          return (
            (t = Io(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            gs(null, t)
          );
        if (
          (cc(e),
          (t = Jt)
            ? ((t = cy(t, yn)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: Sa !== null ? { id: Un, overflow: Ln } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = wm(t)),
                (n.return = e),
                (e.child = n),
                (ge = e),
                (Jt = null)))
            : (t = null),
          t === null)
        )
          throw Na(e);
        return ((e.lanes = 536870912), null);
      }
      return Io(e, a);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var d = u.dehydrated;
      if ((cc(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = Bp(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(r(558));
      else if ((ce || ci(t, e, n, !1), (s = (n & t.childLanes) !== 0), ce || s)) {
        if (Da.current === null) {
          if (((a = Zt), a !== null && ((d = Xl(a, n)), d !== 0 && d !== u.retryLane)))
            throw ((u.retryLane = d), si(t, d), $e(a, t, d), Oc);
          vr();
        }
        e = Bp(t, e, n);
      } else
        ((t = u.treeContext),
          (Jt = vn(d.nextSibling)),
          (ge = e),
          (Tt = !0),
          (Ta = null),
          (yn = !1),
          t !== null && Nm(e, t),
          (e = Io(e, a)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = sa(t.child, { mode: a.mode, children: a.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function cl(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(r(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function Rc(t, e, n, a, s) {
    return (
      fi(e),
      (n = hc(t, e, n, a, void 0, s)),
      (a = mc()),
      t !== null && !ce
        ? (pc(t, e, s), da(t, e, s))
        : (Tt && a && Do(e), (e.flags |= 1), he(t, e, n, s), e.child)
    );
  }
  function Hp(t, e, n, a, s, u) {
    return (
      fi(e),
      (e.updateQueue = null),
      (n = Ym(e, a, n, s)),
      qm(t),
      (a = mc()),
      t !== null && !ce
        ? (pc(t, e, u), da(t, e, u))
        : (Tt && a && Do(e), (e.flags |= 1), he(t, e, n, u), e.child)
    );
  }
  function kp(t, e, n, a, s) {
    if ((fi(e), e.stateNode === null)) {
      var u = tl,
        d = n.contextType;
      (typeof d == 'object' && d !== null && (u = Te(d)),
        (u = new n(a, u)),
        (e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = Mc),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = a),
        (u.state = e.memoizedState),
        (u.refs = {}),
        ic(e),
        (d = n.contextType),
        (u.context = typeof d == 'object' && d !== null ? Te(d) : tl),
        (u.state = e.memoizedState),
        (d = n.getDerivedStateFromProps),
        typeof d == 'function' && (Cc(e, n, d, a), (u.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof u.getSnapshotBeforeUpdate == 'function' ||
          (typeof u.UNSAFE_componentWillMount != 'function' &&
            typeof u.componentWillMount != 'function') ||
          ((d = u.state),
          typeof u.componentWillMount == 'function' && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == 'function' && u.UNSAFE_componentWillMount(),
          d !== u.state && Mc.enqueueReplaceState(u, u.state, null),
          ds(e, a, u, s),
          fs(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      u = e.stateNode;
      var g = e.memoizedProps,
        S = vi(n, g);
      u.props = S;
      var O = u.context,
        U = n.contextType;
      ((d = tl), typeof U == 'object' && U !== null && (d = Te(U)));
      var q = n.getDerivedStateFromProps;
      ((U = typeof q == 'function' || typeof u.getSnapshotBeforeUpdate == 'function'),
        (g = e.pendingProps !== g),
        U ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((g || O !== d) && Ap(e, u, a, d)),
        (Ea = !1));
      var M = e.memoizedState;
      ((u.state = M),
        ds(e, a, u, s),
        fs(),
        (O = e.memoizedState),
        g || M !== O || Ea
          ? (typeof q == 'function' && (Cc(e, n, q, a), (O = e.memoizedState)),
            (S = Ea || jp(e, n, S, a, M, O, d))
              ? (U ||
                  (typeof u.UNSAFE_componentWillMount != 'function' &&
                    typeof u.componentWillMount != 'function') ||
                  (typeof u.componentWillMount == 'function' && u.componentWillMount(),
                  typeof u.UNSAFE_componentWillMount == 'function' &&
                    u.UNSAFE_componentWillMount()),
                typeof u.componentDidMount == 'function' && (e.flags |= 4194308))
              : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
                (e.memoizedProps = a),
                (e.memoizedState = O)),
            (u.props = a),
            (u.state = O),
            (u.context = d),
            (a = S))
          : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308), (a = !1)));
    } else {
      ((u = e.stateNode),
        lc(t, e),
        (d = e.memoizedProps),
        (U = vi(n, d)),
        (u.props = U),
        (q = e.pendingProps),
        (M = u.context),
        (O = n.contextType),
        (S = tl),
        typeof O == 'object' && O !== null && (S = Te(O)),
        (g = n.getDerivedStateFromProps),
        (O = typeof g == 'function' || typeof u.getSnapshotBeforeUpdate == 'function') ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((d !== q || M !== S) && Ap(e, u, a, S)),
        (Ea = !1),
        (M = e.memoizedState),
        (u.state = M),
        ds(e, a, u, s),
        fs());
      var _ = e.memoizedState;
      d !== q || M !== _ || Ea || (t !== null && t.dependencies !== null && zo(t.dependencies))
        ? (typeof g == 'function' && (Cc(e, n, g, a), (_ = e.memoizedState)),
          (U =
            Ea ||
            jp(e, n, U, a, M, _, S) ||
            (t !== null && t.dependencies !== null && zo(t.dependencies)))
            ? (O ||
                (typeof u.UNSAFE_componentWillUpdate != 'function' &&
                  typeof u.componentWillUpdate != 'function') ||
                (typeof u.componentWillUpdate == 'function' && u.componentWillUpdate(a, _, S),
                typeof u.UNSAFE_componentWillUpdate == 'function' &&
                  u.UNSAFE_componentWillUpdate(a, _, S)),
              typeof u.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof u.componentDidUpdate != 'function' ||
                (d === t.memoizedProps && M === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != 'function' ||
                (d === t.memoizedProps && M === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = _)),
          (u.props = a),
          (u.state = _),
          (u.context = S),
          (a = U))
        : (typeof u.componentDidUpdate != 'function' ||
            (d === t.memoizedProps && M === t.memoizedState) ||
            (e.flags |= 4),
          typeof u.getSnapshotBeforeUpdate != 'function' ||
            (d === t.memoizedProps && M === t.memoizedState) ||
            (e.flags |= 1024),
          (a = !1));
    }
    return (
      (u = a),
      cl(t, e),
      (a = (e.flags & 128) !== 0),
      u || a
        ? ((u = e.stateNode),
          (n = a && typeof n.getDerivedStateFromError != 'function' ? null : u.render()),
          (e.flags |= 1),
          t !== null && a
            ? ((e.child = yi(e, t.child, null, s)), (e.child = yi(e, null, n, s)))
            : he(t, e, n, s),
          (e.memoizedState = u.state),
          (t = e.child))
        : (t = da(t, e, s)),
      t
    );
  }
  function qp(t, e, n, a) {
    return (ri(), (e.flags |= 256), he(t, e, n, a), e.child);
  }
  var zc = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function _c(t) {
    return { baseLanes: t, cachePool: Dm() };
  }
  function Vc(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= an), t);
  }
  function Yp(t, e, n) {
    var a = e.pendingProps,
      s = !1,
      u = (e.flags & 128) !== 0,
      d;
    if (
      ((d = u) || (d = t !== null && t.memoizedState === null ? !1 : (je.current & 2) !== 0),
      d && ((s = !0), (e.flags &= -129)),
      (d = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (Tt) {
        if (
          (s ? Oa(e) : Ra(),
          (t = Jt)
            ? ((t = cy(t, yn)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: Sa !== null ? { id: Un, overflow: Ln } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = wm(t)),
                (n.return = e),
                (e.child = n),
                (ge = e),
                (Jt = null)))
            : (t = null),
          t === null)
        )
          throw Na(e);
        return (Vf(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = a.children),
        (a = a.fallback),
        s
          ? (Ra(),
            (s = e.mode),
            (u = Wo({ mode: 'hidden', children: u }, s)),
            (a = oi(a, s, n, null)),
            (u.return = e),
            (a.return = e),
            (u.sibling = a),
            (e.child = u),
            (a = e.child),
            (a.memoizedState = _c(n)),
            (a.childLanes = Vc(t, d, n)),
            (e.memoizedState = zc),
            gs(null, a))
          : (Oa(e), Uc(e, u))
      );
    }
    var g = t.memoizedState;
    if (g !== null) {
      var S = g.dehydrated;
      if (S !== null) return Rb(t, e, u, d, a, S, g, n);
    }
    return s
      ? (Ra(),
        (s = a.fallback),
        (u = e.mode),
        (g = t.child),
        (S = g.sibling),
        (a = sa(g, { mode: 'hidden', children: a.children })),
        (a.subtreeFlags = g.subtreeFlags & 1206910976),
        S !== null ? (s = sa(S, s)) : ((s = oi(s, u, n, null)), (s.flags |= 2)),
        (s.return = e),
        (a.return = e),
        (a.sibling = s),
        (e.child = a),
        gs(null, a),
        (a = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = _c(n))
          : ((u = s.cachePool),
            u !== null
              ? ((g = re._currentValue), (u = u.parent !== g ? { parent: g, pool: g } : u))
              : (u = Dm()),
            (s = { baseLanes: s.baseLanes | n, cachePool: u })),
        (a.memoizedState = s),
        (a.childLanes = Vc(t, d, n)),
        (e.memoizedState = zc),
        gs(t.child, a))
      : (Oa(e),
        (n = t.child),
        (t = n.sibling),
        (n = sa(n, { mode: 'visible', children: a.children })),
        (n.return = e),
        (n.sibling = null),
        t !== null &&
          ((d = e.deletions), d === null ? ((e.deletions = [t]), (e.flags |= 16)) : d.push(t)),
        (e.child = n),
        (e.memoizedState = null),
        n);
  }
  function Uc(t, e) {
    return ((e = Wo({ mode: 'visible', children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function Wo(t, e) {
    return ((t = Ke(22, t, null, e)), (t.lanes = 0), t);
  }
  function tr(t, e, n) {
    return (
      yi(e, t.child, null, n),
      (t = Uc(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function Rb(t, e, n, a, s, u, d, g) {
    if (n)
      return e.flags & 256
        ? (Oa(e), (e.flags &= -257), tr(t, e, g))
        : e.memoizedState !== null
          ? (Ra(), (e.child = t.child), (e.flags |= 128), null)
          : (Ra(),
            (u = s.fallback),
            (d = e.mode),
            (s = Wo({ mode: 'visible', children: s.children }, d)),
            (u = oi(u, d, g, null)),
            (u.flags |= 2),
            (s.return = e),
            (u.return = e),
            (s.sibling = u),
            (e.child = s),
            yi(e, t.child, null, g),
            (s = e.child),
            (s.memoizedState = _c(g)),
            (s.childLanes = Vc(t, a, g)),
            (e.memoizedState = zc),
            gs(null, s));
    if ((Oa(e), Vf(u))) {
      if (((a = u.nextSibling && u.nextSibling.dataset), a)) var S = a.dgst;
      return (
        (a = S),
        a !== '' &&
          ((s = Error(r(419))),
          (s.stack = ''),
          (s.digest = a),
          ls({ value: s, source: null, stack: null })),
        tr(t, e, g)
      );
    }
    if ((ce || ci(t, e, g, !1), (a = (g & t.childLanes) !== 0), ce || a)) {
      if (Da.current !== null) return tr(t, e, g);
      if (((a = Zt), a !== null && ((s = Xl(a, g)), s !== 0 && s !== d.retryLane)))
        throw ((d.retryLane = s), si(t, s), $e(a, t, s), Oc);
      return (_f(u) || vr(), tr(t, e, g));
    }
    return _f(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = d.treeContext),
        (Jt = vn(u.nextSibling)),
        (ge = e),
        (Tt = !0),
        (Ta = null),
        (yn = !1),
        t !== null && Nm(e, t),
        (e = Uc(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function Gp(t, e, n) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), Ro(t.return, e, n));
  }
  function Xp(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && qo(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function er(t, e, n, a, s, u) {
    var d = t.memoizedState;
    d === null
      ? (t.memoizedState = {
          isBackwards: e,
          rendering: null,
          renderingStartTime: 0,
          last: a,
          tail: n,
          tailMode: s,
          treeForkCount: u,
        })
      : ((d.isBackwards = e),
        (d.rendering = null),
        (d.renderingStartTime = 0),
        (d.last = a),
        (d.tail = n),
        (d.tailMode = s),
        (d.treeForkCount = u));
  }
  function Lc(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function Bc(t, e, n) {
    var a = e.pendingProps,
      s = a.revealOrder,
      u = a.tail;
    a = a.children;
    var d = je.current;
    if (e.flags & 128) return (hs(e, d), null);
    var g = (d & 2) !== 0;
    if (
      (g ? ((d = (d & 1) | 2), (e.flags |= 128)) : (d &= 1),
      hs(e, d),
      s === 'backwards' && t !== null ? (Lc(t), he(t, e, a, n), Lc(t)) : he(t, e, a, n),
      (a = Tt ? is : 0),
      !g && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && Gp(t, n, e);
        else if (t.tag === 19) Gp(t, n, e);
        else if (t.child !== null) {
          ((t.child.return = t), (t = t.child));
          continue;
        }
        if (t === e) break t;
        for (; t.sibling === null;) {
          if (t.return === null || t.return === e) break t;
          t = t.return;
        }
        ((t.sibling.return = t.return), (t = t.sibling));
      }
    switch (s) {
      case 'backwards':
        ((n = Xp(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), Lc(e)),
          er(e, !0, s, null, u, a));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && qo(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        er(e, !0, n, null, u, a);
        break;
      case 'together':
        er(e, !1, null, null, void 0, a);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = Xp(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          er(e, !1, s, n, u, a));
    }
    return e.child;
  }
  function Qp(t, e, n) {
    var a = e.pendingProps;
    return (ja(e, e.type, a.value), he(t, e, a.children, n), e.child);
  }
  function da(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (Ua |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((ci(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(r(153));
    if (e.child !== null) {
      for (t = e.child, n = sa(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = sa(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function Hc(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && zo(t)));
  }
  function zb(t, e, n) {
    switch (e.tag) {
      case 3:
        (Ui(e, e.stateNode.containerInfo), ja(e, re, t.memoizedState.cache), ri());
        break;
      case 27:
      case 5:
        Hl(e);
        break;
      case 4:
        Ui(e, e.stateNode.containerInfo);
        break;
      case 10:
        ja(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), cc(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (Oa(e), (e.flags |= 128), null);
          a = ci(t, e, n, !1);
          var s = e.child.childLanes;
          return a || (n & s) !== 0
            ? Yp(t, e, n)
            : (Oa(e), (t = da(t, e, n)), t !== null ? t.sibling : null);
        }
        Oa(e);
        break;
      case 19:
        if (e.flags & 128) return Bc(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (a = (n & e.childLanes) !== 0),
          a || (ci(t, e, n, !1), (a = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (a) return Bc(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          hs(e, je.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), Up(t, e, n, e.pendingProps));
      case 24:
        ja(e, re, t.memoizedState.cache);
    }
    return da(t, e, n);
  }
  function Zp(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) ce = !0;
      else {
        if (!Hc(t, n) && (e.flags & 128) === 0) return ((ce = !1), zb(t, e, n));
        ce = (t.flags & 131072) !== 0;
      }
    else ((ce = !1), Tt && (e.flags & 1048576) !== 0 && Tm(e, is, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = mi(e.elementType)), (e.type = t), typeof t == 'function'))
            Zu(t)
              ? ((a = vi(t, a)), (e.tag = 1), (e = kp(null, e, t, a, n)))
              : ((e.tag = 0), (e = Rc(null, e, t, a, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === F) {
                ((e.tag = 11), (e = zp(null, e, t, a, n)));
                break t;
              } else if (s === ft) {
                ((e.tag = 14), (e = _p(null, e, t, a, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 10), (e.type = t), (e = Qp(null, e, n)));
                break t;
              }
            }
            throw ((e = Et(t) || t), Error(r(306, e, '')));
          }
        }
        return e;
      case 0:
        return Rc(t, e, e.type, e.pendingProps, n);
      case 1:
        return ((a = e.type), (s = vi(a, e.pendingProps)), kp(t, e, a, s, n));
      case 3:
        t: {
          if ((Ui(e, e.stateNode.containerInfo), t === null)) throw Error(r(387));
          a = e.pendingProps;
          var u = e.memoizedState;
          ((s = u.element), lc(t, e), ds(e, a, null, n));
          var d = e.memoizedState;
          if (
            ((a = d.cache),
            ja(e, re, a),
            a !== u.cache && Wu(e, [re], n, !0),
            fs(),
            (a = d.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: a, isDehydrated: !1, cache: d.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = qp(t, e, a, n);
              break t;
            } else if (a !== s) {
              ((s = hn(Error(r(424)), e)), ls(s), (e = qp(t, e, a, n)));
              break t;
            } else {
              switch (((t = e.stateNode.containerInfo), t.nodeType)) {
                case 9:
                  t = t.body;
                  break;
                default:
                  t = t.nodeName === 'HTML' ? t.ownerDocument.body : t;
              }
              for (
                Jt = vn(t.firstChild),
                  ge = e,
                  Tt = !0,
                  Ta = null,
                  yn = !0,
                  n = Um(e, null, a, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((ri(), a === s)) {
              e = da(t, e, n);
              break t;
            }
            he(t, e, a, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          cl(t, e),
          t === null
            ? (n = gy(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : Tt || (e.stateNode = F0(e.type, e.pendingProps, Tn.current, e))
            : (e.memoizedState = gy(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          Hl(e),
          t === null &&
            Tt &&
            ((a = e.stateNode = hy(e.type, e.pendingProps, Tn.current)),
            (ge = e),
            (yn = !0),
            (s = Jt),
            ka(e.type) ? ((Uf = s), (Jt = vn(a.firstChild))) : (Jt = s)),
          he(t, e, e.pendingProps.children, n),
          cl(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            Tt &&
            ((s = a = Jt) &&
              ((a = E2(a, e.type, e.pendingProps, yn)),
              a !== null
                ? ((e.stateNode = a), (ge = e), (Jt = vn(a.firstChild)), (yn = !1), (s = !0))
                : (s = !1)),
            s || Na(e)),
          Hl(e),
          (s = e.type),
          (u = e.pendingProps),
          (d = t !== null ? t.memoizedProps : null),
          (a = u.children),
          Ef(s, u) ? (a = null) : d !== null && Ef(s, d) && (e.flags |= 32),
          e.memoizedState !== null && ((s = hc(t, e, Sb, null, null, n)), (Cl._currentValue = s)),
          cl(t, e),
          he(t, e, a, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            Tt &&
            ((t = n = Jt) &&
              ((n = C2(n, e.pendingProps, yn)),
              n !== null ? ((e.stateNode = n), (ge = e), (Jt = null), (t = !0)) : (t = !1)),
            t || Na(e)),
          null
        );
      case 13:
        return Yp(t, e, n);
      case 4:
        return (
          Ui(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = yi(e, null, a, n)) : he(t, e, a, n),
          e.child
        );
      case 11:
        return zp(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((a = e.pendingProps), cl(t, e), he(t, e, a, n), e.child);
      case 8:
        return (he(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (he(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return Qp(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (a = e.pendingProps.children),
          fi(e),
          (s = Te(s)),
          (a = a(s)),
          (e.flags |= 1),
          he(t, e, a, n),
          e.child
        );
      case 14:
        return _p(t, e, e.type, e.pendingProps, n);
      case 15:
        return Vp(t, e, e.type, e.pendingProps, n);
      case 19:
        return Bc(t, e, n);
      case 31:
        return Ob(t, e, n);
      case 22:
        return Up(t, e, n, e.pendingProps);
      case 24:
        return (
          fi(e),
          (a = Te(re)),
          t === null
            ? ((s = nc()),
              s === null &&
                ((s = Zt),
                (u = tc()),
                (s.pooledCache = u),
                u.refCount++,
                u !== null && (s.pooledCacheLanes |= n),
                (s = u)),
              (e.memoizedState = { parent: a, cache: s }),
              ic(e),
              ja(e, re, s))
            : ((t.lanes & n) !== 0 && (lc(t, e), ds(e, null, null, n), fs()),
              (s = t.memoizedState),
              (u = e.memoizedState),
              s.parent !== a
                ? ((s = { parent: a, cache: a }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  ja(e, re, a))
                : ((a = u.cache), ja(e, re, a), a !== s.cache && Wu(e, [re], n, !0))),
          he(t, e, e.pendingProps.children, n),
          e.child
        );
      case 30:
        return (
          e.stateNode === null &&
            (e.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
          (a = e.pendingProps),
          a.name != null && a.name !== 'auto'
            ? (e.flags |= t === null ? 18882560 : 18874368)
            : Tt && Do(e),
          t !== null && t.memoizedProps.name !== a.name ? (e.flags |= 4194816) : cl(t, e),
          he(t, e, a.children, n),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(r(156, e.tag));
  }
  function ha(t) {
    t.flags |= 4;
  }
  function kc(t, e, n, a, s) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u = n === null ? wy(e, a) : wy(e, a) && (a.src !== n.src || a.srcSet !== n.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (E0()) t.flags |= 8192;
        else throw ((pi = Lo), ac);
    } else t.flags &= -16777217;
  }
  function Kp(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !Sy(e)))
      if (E0()) t.flags |= 8192;
      else throw ((pi = Lo), ac);
  }
  function nr(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? Re() : 536870912), (t.lanes |= e), (pl |= e)));
  }
  function vs(t, e) {
    if (!Tt)
      switch (t.tailMode) {
        case 'visible':
          break;
        case 'collapsed':
          for (var n = t.tail, a = null; n !== null;)
            (n.alternate !== null && (a = n), (n = n.sibling));
          a === null
            ? e || t.tail === null
              ? (t.tail = null)
              : (t.tail.sibling = null)
            : (a.sibling = null);
          break;
        default:
          for (e = t.tail, n = null; e !== null;)
            (e.alternate !== null && (n = e), (e = e.sibling));
          n === null ? (t.tail = null) : (n.sibling = null);
      }
  }
  function Ft(t) {
    var e = t.alternate !== null && t.alternate.child === t.child,
      n = 0,
      a = 0;
    if (e)
      for (var s = t.child; s !== null;)
        ((n |= s.lanes | s.childLanes),
          (a |= s.subtreeFlags & 1206910976),
          (a |= s.flags & 1206910976),
          (s.return = t),
          (s = s.sibling));
    else
      for (s = t.child; s !== null;)
        ((n |= s.lanes | s.childLanes),
          (a |= s.subtreeFlags),
          (a |= s.flags),
          (s.return = t),
          (s = s.sibling));
    return ((t.subtreeFlags |= a), (t.childLanes = n), e);
  }
  function _b(t, e, n) {
    var a = e.pendingProps;
    switch ((Ju(e), e.tag)) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (Ft(e), null);
      case 1:
        return (Ft(e), null);
      case 3:
        return (
          (n = e.stateNode),
          (a = null),
          t !== null && (a = t.memoizedState.cache),
          e.memoizedState.cache !== a && (e.flags |= 2048),
          ua(re),
          xa(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (al(e)
              ? ha(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), $u())),
          Ft(e),
          null
        );
      case 26:
        var s = e.type,
          u = e.memoizedState;
        return (
          t === null
            ? (ha(e), u !== null ? (Ft(e), Kp(e, u)) : (Ft(e), kc(e, s, null, a, n)))
            : u
              ? u !== t.memoizedState
                ? (ha(e), Ft(e), Kp(e, u))
                : (Ft(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== a && ha(e), Ft(e), kc(e, s, t, a, n)),
          null
        );
      case 27:
        if ((Li(e), (n = Tn.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && ha(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (Ft(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = Ge.current), al(e) ? jm(e) : ((t = hy(s, a, n)), (e.stateNode = t), ha(e)));
        }
        return (Ft(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((Li(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && ha(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (Ft(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = Ge.current), al(e))) jm(e);
          else {
            var d = Ms(Tn.current);
            switch (u) {
              case 1:
                u = d.createElementNS('http://www.w3.org/2000/svg', s);
                break;
              case 2:
                u = d.createElementNS('http://www.w3.org/1998/Math/MathML', s);
                break;
              default:
                switch (s) {
                  case 'svg':
                    u = d.createElementNS('http://www.w3.org/2000/svg', s);
                    break;
                  case 'math':
                    u = d.createElementNS('http://www.w3.org/1998/Math/MathML', s);
                    break;
                  case 'script':
                    ((u = d.createElement('div')),
                      (u.innerHTML = '<script><\/script>'),
                      (u = u.removeChild(u.firstChild)));
                    break;
                  case 'select':
                    ((u =
                      typeof a.is == 'string'
                        ? d.createElement('select', { is: a.is })
                        : d.createElement('select')),
                      a.multiple ? (u.multiple = !0) : a.size && (u.size = a.size));
                    break;
                  default:
                    u =
                      typeof a.is == 'string'
                        ? d.createElement(s, { is: a.is })
                        : d.createElement(s);
                }
            }
            ((u[oe] = e), (u[Ze] = a));
            t: for (d = e.child; d !== null;) {
              if (d.tag === 5 || d.tag === 6) u.appendChild(d.stateNode);
              else if (d.tag !== 4 && d.tag !== 27 && d.child !== null) {
                ((d.child.return = d), (d = d.child));
                continue;
              }
              if (d === e) break t;
              for (; d.sibling === null;) {
                if (d.return === null || d.return === e) break t;
                d = d.return;
              }
              ((d.sibling.return = d.return), (d = d.sibling));
            }
            e.stateNode = u;
            t: switch ((Ee(u, s, a), s)) {
              case 'button':
              case 'input':
              case 'select':
              case 'textarea':
                a = !!a.autoFocus;
                break t;
              case 'img':
                a = !0;
                break t;
              default:
                a = !1;
            }
            a && ha(e);
          }
        }
        return (
          Ft(e),
          (e.subtreeFlags &= -33554433),
          kc(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && ha(e);
        else {
          if (typeof a != 'string' && e.stateNode === null) throw Error(r(166));
          if (((t = Tn.current), al(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (a = null), (s = ge), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            ((t[oe] = e),
              (t = !!(
                t.nodeValue === n ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                Z0(t.nodeValue, n)
              )),
              t || Na(e, !0));
          } else ((t = Ms(t).createTextNode(a)), (t[oe] = e), (e.stateNode = t));
        }
        return (Ft(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = al(e)), n !== null)) {
            if (t === null) {
              if (!a) throw Error(r(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(r(557));
              t[oe] = e;
            } else (ri(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Ft(e), (t = !1));
          } else
            ((n = $u()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (t = !0));
          if (!t) return e.flags & 256 ? (tn(e), e) : (tn(e), null);
          if ((e.flags & 128) !== 0) throw Error(r(558));
        }
        return (Ft(e), null);
      case 13:
        if (
          ((a = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((s = al(e)), a !== null && a.dehydrated !== null)) {
            if (t === null) {
              if (!s) throw Error(r(318));
              if (((s = e.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(r(317));
              s[oe] = e;
            } else (ri(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Ft(e), (s = !1));
          } else
            ((s = $u()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = s),
              (s = !0));
          if (!s) return e.flags & 256 ? (tn(e), e) : (tn(e), null);
        }
        return (
          tn(e),
          (e.flags & 128) !== 0
            ? ((e.lanes = n), e)
            : ((n = a !== null),
              (t = t !== null && t.memoizedState !== null),
              n &&
                ((a = e.child),
                (s = null),
                a.alternate !== null &&
                  a.alternate.memoizedState !== null &&
                  a.alternate.memoizedState.cachePool !== null &&
                  (s = a.alternate.memoizedState.cachePool.pool),
                (u = null),
                a.memoizedState !== null &&
                  a.memoizedState.cachePool !== null &&
                  (u = a.memoizedState.cachePool.pool),
                u !== s && (a.flags |= 2048)),
              n !== t && n && (e.child.flags |= 8192),
              nr(e, e.updateQueue),
              Ft(e),
              null)
        );
      case 4:
        return (
          xa(),
          t === null && Sf(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          Ft(e),
          null
        );
      case 10:
        return (ua(e.type), Ft(e), null);
      case 19:
        if ((fc(e), (a = e.memoizedState), a === null)) return (Ft(e), null);
        if (((s = (e.flags & 128) !== 0), (u = a.rendering), u === null))
          if (s) vs(a, !1);
          else {
            if (ee !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = qo(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      vs(a, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      nr(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    (bm(n, t), (n = n.sibling));
                  return (hs(e, (je.current & 1) | 2), Tt && oa(e, a.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            a.tail !== null &&
              _e() > mr &&
              ((e.flags |= 128), (s = !0), vs(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = qo(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                nr(e, t),
                vs(a, !0),
                a.tail === null &&
                  a.tailMode !== 'collapsed' &&
                  a.tailMode !== 'visible' &&
                  !u.alternate &&
                  !Tt)
              )
                return (Ft(e), null);
            } else
              2 * _e() - a.renderingStartTime > mr &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), vs(a, !1), (e.lanes = 4194304));
          a.isBackwards
            ? ((u.sibling = e.child), (e.child = u))
            : ((t = a.last), t !== null ? (t.sibling = u) : (e.child = u), (a.last = u));
        }
        if (a.tail !== null) {
          t = a.tail;
          t: {
            for (n = t; n !== null;) {
              if (n.alternate !== null) {
                n = !1;
                break t;
              }
              n = n.sibling;
            }
            n = !0;
          }
          return (
            (a.rendering = t),
            (a.tail = t.sibling),
            (a.renderingStartTime = _e()),
            (t.sibling = null),
            (u = je.current),
            (u = s ? (u & 1) | 2 : u & 1),
            a.tailMode === 'visible' || a.tailMode === 'collapsed' || !n || Tt
              ? hs(e, u)
              : ((n = u), Bt(Ne, e), Bt(je, n), ze === null && (ze = e)),
            Tt && oa(e, a.treeForkCount),
            t
          );
        }
        return (Ft(e), null);
      case 22:
      case 23:
        return (
          tn(e),
          uc(),
          (a = e.memoizedState !== null),
          t !== null
            ? (t.memoizedState !== null) !== a && (e.flags |= 8192)
            : a && (e.flags |= 8192),
          a
            ? (n & 536870912) !== 0 &&
              (e.flags & 128) === 0 &&
              (Ft(e), e.subtreeFlags & 6 && (e.flags |= 8192))
            : Ft(e),
          (n = e.updateQueue),
          n !== null && nr(e, n.retryQueue),
          (n = null),
          t !== null &&
            t.memoizedState !== null &&
            t.memoizedState.cachePool !== null &&
            (n = t.memoizedState.cachePool.pool),
          (a = null),
          e.memoizedState !== null &&
            e.memoizedState.cachePool !== null &&
            (a = e.memoizedState.cachePool.pool),
          a !== n && (e.flags |= 2048),
          t !== null && $t(hi),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          ua(re),
          Ft(e),
          null
        );
      case 25:
        return null;
      case 30:
        return ((e.flags |= 33554432), Ft(e), null);
    }
    throw Error(r(156, e.tag));
  }
  function Vb(t, e) {
    switch ((Ju(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          ua(re),
          xa(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (Li(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((tn(e), e.alternate === null)) throw Error(r(340));
          ri();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((tn(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(r(340));
          ri();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (
          fc(e),
          (t = e.flags),
          t & 65536
            ? ((e.flags = (t & -65537) | 128),
              (t = e.memoizedState),
              t !== null && ((t.rendering = null), (t.tail = null)),
              (e.flags |= 4),
              e)
            : null
        );
      case 4:
        return (xa(), null);
      case 10:
        return (ua(e.type), null);
      case 22:
      case 23:
        return (
          tn(e),
          uc(),
          t !== null && $t(hi),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (ua(re), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Pp(t, e) {
    switch ((Ju(e), e.tag)) {
      case 3:
        (ua(re), xa());
        break;
      case 26:
      case 27:
      case 5:
        Li(e);
        break;
      case 4:
        xa();
        break;
      case 31:
        e.memoizedState !== null && tn(e);
        break;
      case 13:
        tn(e);
        break;
      case 19:
        fc(e);
        break;
      case 10:
        ua(e.type);
        break;
      case 22:
      case 23:
        (tn(e), uc(), t !== null && $t(hi));
        break;
      case 24:
        ua(re);
    }
  }
  function xs(t, e) {
    try {
      var n = e.updateQueue,
        a = n !== null ? n.lastEffect : null;
      if (a !== null) {
        var s = a.next;
        n = s;
        do {
          if ((n.tag & t) === t) {
            a = void 0;
            var u = n.create,
              d = n.inst;
            ((a = u()), (d.destroy = a));
          }
          n = n.next;
        } while (n !== s);
      }
    } catch (g) {
      kt(e, e.return, g);
    }
  }
  function za(t, e, n) {
    try {
      var a = e.updateQueue,
        s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var u = s.next;
        a = u;
        do {
          if ((a.tag & t) === t) {
            var d = a.inst,
              g = d.destroy;
            if (g !== void 0) {
              ((d.destroy = void 0), (s = e));
              var S = n,
                O = g;
              try {
                O();
              } catch (U) {
                kt(s, S, U);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (U) {
      kt(e, e.return, U);
    }
  }
  function Jp(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        Bm(e, n);
      } catch (a) {
        kt(t, t.return, a);
      }
    }
  }
  function Fp(t, e, n) {
    ((n.props = vi(t.type, t.memoizedProps)), (n.state = t.memoizedState));
    try {
      n.componentWillUnmount();
    } catch (a) {
      kt(t, e, a);
    }
  }
  function Bn(t, e) {
    try {
      var n = t.ref;
      if (n !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var a = t.stateNode;
            break;
          case 30:
            var s = t.stateNode,
              u = ia(t.memoizedProps, s);
            ((s.ref === null || s.ref.name !== u) && (s.ref = ay(u)), (a = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var d = new sn(t);
              (y(t.child, !1, j2, d, void 0, void 0), (t.stateNode = d));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(a)) : (n.current = a);
      }
    } catch (g) {
      kt(t, e, g);
    }
  }
  function Ae(t, e) {
    var n = t.ref,
      a = t.refCleanup;
    if (n !== null)
      if (typeof a == 'function')
        try {
          a();
        } catch (s) {
          kt(t, e, s);
        } finally {
          ((t.refCleanup = null), (t = t.alternate), t != null && (t.refCleanup = null));
        }
      else if (typeof n == 'function')
        try {
          n(null);
        } catch (s) {
          kt(t, e, s);
        }
      else n.current = null;
  }
  function ar(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++) uy(t.stateNode, e[n]);
  }
  function $p(t) {
    for (var e = t.return; e !== null && (Yc(e) && uy(t.stateNode, e.stateNode), !qc(e));)
      e = e.return;
  }
  function bs(t) {
    for (var e = t.return; e !== null && (Yc(e) && A2(t.stateNode, e.stateNode), !qc(e));)
      e = e.return;
  }
  function qc(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function Yc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function Gc(t) {
    var e = t.type,
      n = t.memoizedProps,
      a = t.stateNode;
    try {
      t: switch (e) {
        case 'button':
        case 'input':
        case 'select':
        case 'textarea':
          n.autoFocus && a.focus();
          break t;
        case 'img':
          n.src ? (a.src = n.src) : n.srcSet && (a.srcset = n.srcSet);
      }
    } catch (s) {
      kt(t, t.return, s);
    }
  }
  function Xc(t, e, n) {
    try {
      var a = t.stateNode;
      (o2(a, t.type, n, e), (a[Ze] = e));
    } catch (s) {
      kt(t, t.return, s);
    }
  }
  function Ip(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && ka(t.type)) || t.tag === 4
    );
  }
  function Qc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || Ip(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && ka(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function Zc(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode),
        e
          ? (n.nodeType === 9
              ? n.body
              : n.nodeName === 'HTML'
                ? n.ownerDocument.body
                : n
            ).insertBefore(s, e)
          : ((e = n.nodeType === 9 ? n.body : n.nodeName === 'HTML' ? n.ownerDocument.body : n),
            e.appendChild(s),
            (n = n._reactRootContainer),
            n != null || e.onclick !== null || (e.onclick = Vn)),
        ar(t, a),
        (zt = !0));
    else if (
      s !== 4 &&
      (s === 27 && (ar(t, a), (a = null), ka(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (Zc(t, e, n, a), t = t.sibling; t !== null;) (Zc(t, e, n, a), (t = t.sibling));
  }
  function ir(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), ar(t, a), (zt = !0));
    else if (
      s !== 4 &&
      (s === 27 && (ar(t, a), (a = null), ka(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (ir(t, e, n, a), t = t.sibling; t !== null;) (ir(t, e, n, a), (t = t.sibling));
  }
  function Wp(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var a = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (Ee(e, a, n), (e[oe] = t), (e[Ze] = n));
    } catch (u) {
      kt(t, t.return, u);
    }
  }
  var lr = !1,
    en = null;
  function t0(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (lr = !0);
  }
  var Hn = null;
  function e0() {
    var t = Hn;
    return ((Hn = null), t);
  }
  var Pe = 0;
  function fl(t, e, n, a, s) {
    return ((Pe = 0), n0(t.child, e, n, a, s));
  }
  function n0(t, e, n, a, s) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var d = t.stateNode;
        if (a !== null) {
          var g = Df(d);
          (a.push(g), g.view && (u = !0));
        } else u || (Df(d).view && (u = !0));
        ((lr = !0), ey(d, Pe === 0 ? e : e + '_' + Pe, n), Pe++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (n0(t.child, e, n, a, s) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function kn(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? ny(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || kn(t.child, e)),
        (t = t.sibling));
  }
  function sr(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (sr(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === 'auto') throw Error(r(544));
          var n = e.name;
          ((e = la(e.default, e.share)),
            e !== 'none' && (fl(t, n, e, null, !1) || kn(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function Kc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        a = t.memoizedProps,
        s = ia(a, n),
        u = la(a.default, n.paired ? a.share : a.enter);
      u !== 'none'
        ? fl(t, s, u, null, !1)
          ? (sr(t), n.paired || e || xl(t, a.onEnter))
          : kn(t.child, !1)
        : sr(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Kc(t, e), (t = t.sibling));
    else sr(t);
  }
  function Pc(t) {
    if (en !== null && en.size !== 0) {
      var e = en;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null;) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var n = t.memoizedProps,
                a = n.name;
              if (a != null && a !== 'auto') {
                var s = e.get(a);
                if (s !== void 0) {
                  var u = la(n.default, n.share);
                  if (
                    (u !== 'none' &&
                      (fl(t, a, u, null, !1)
                        ? ((u = t.stateNode), (s.paired = u), (u.paired = s), xl(t, n.onShare))
                        : kn(t.child, !1)),
                    e.delete(a),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            Pc(t);
          }
          t = t.sibling;
        }
    }
  }
  function Jc(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        n = ia(e, t.stateNode),
        a = en !== null ? en.get(n) : void 0,
        s = la(e.default, a !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (fl(t, n, s, null, !1)
          ? a !== void 0
            ? ((s = t.stateNode), (a.paired = s), (s.paired = a), en.delete(n), xl(t, e.onShare))
            : xl(t, e.onExit)
          : kn(t.child, !1)),
        en !== null && Pc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Jc(t), (t = t.sibling));
    else en !== null && Pc(t);
  }
  function a0(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = ia(e, t.stateNode);
        ((e = la(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && fl(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && a0(t);
      t = t.sibling;
    }
  }
  function Fc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), kn(t.child, !1));
          }
          Fc(t);
        }
        t = t.sibling;
      }
  }
  function or(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), kn(t.child, !1), Fc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (or(t), (t = t.sibling));
    else Fc(t);
  }
  function i0(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? kn(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && i0(t),
        (t = t.sibling));
  }
  function $c(t, e, n, a, s, u, d) {
    for (var g = !1; e !== null;) {
      if (e.tag === 5) {
        var S = e.stateNode;
        if (u !== null && Pe < u.length) {
          var O = u[Pe],
            U = Df(S);
          (O.view || U.view) && (g = !0);
          var q;
          if ((q = (t.flags & 4) === 0))
            if (U.clip) q = !0;
            else {
              q = O.rect;
              var M = U.rect;
              q = q.y !== M.y || q.x !== M.x || q.height !== M.height || q.width !== M.width;
            }
          (q && (t.flags |= 4),
            U.abs
              ? (U = !O.abs)
              : ((O = O.rect), (U = U.rect), (U = O.height !== U.height || O.width !== U.width)),
            U && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && ey(S, Pe === 0 ? n : n + '_' + Pe, s),
          (g && (t.flags & 4) !== 0) ||
            (Hn === null && (Hn = []), Hn.push(S, Pe === 0 ? a : a + '_' + Pe, e.memoizedProps)),
          Pe++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && d
            ? (t.flags |= e.flags & 32)
            : $c(t, e.child, n, a, s, u, d) && (g = !0));
      e = e.sibling;
    }
    return g;
  }
  function l0(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          a = t.stateNode,
          s = ia(n, a),
          u = la(n.default, n.update),
          d;
        ((d = t.memoizedState), (t.memoizedState = null), (a = t));
        var g = t.child;
        ((Pe = 0), (s = $c(a, g, s, s, u, d, !1)), (t.flags & 4) !== 0 && s && xl(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && l0(t);
      t = t.sibling;
    }
  }
  var ve = !1,
    Lt = !1,
    qn = !1,
    Ic = !1,
    s0 = typeof WeakSet == 'function' ? WeakSet : Set,
    xe = null,
    Yn = !1,
    ws = !1,
    rr = !1,
    Wc = !1;
  function Ub(t, e, n) {
    if (((t = t.containerInfo), (jf = Ml), (t = cm(t)), Hu(t))) {
      if ('selectionStart' in t) var a = { start: t.selectionStart, end: t.selectionEnd };
      else
        t: {
          a = ((a = t.ownerDocument) && a.defaultView) || window;
          var s = a.getSelection && a.getSelection();
          if (s && s.rangeCount !== 0) {
            a = s.anchorNode;
            var u = s.anchorOffset,
              d = s.focusNode;
            s = s.focusOffset;
            try {
              (a.nodeType, d.nodeType);
            } catch {
              a = null;
              break t;
            }
            var g = 0,
              S = -1,
              O = -1,
              U = 0,
              q = 0,
              M = t,
              _ = null;
            e: for (;;) {
              for (
                var I;
                M !== a || (u !== 0 && M.nodeType !== 3) || (S = g + u),
                  M !== d || (s !== 0 && M.nodeType !== 3) || (O = g + s),
                  M.nodeType === 3 && (g += M.nodeValue.length),
                  (I = M.firstChild) !== null;
              )
                ((_ = M), (M = I));
              for (;;) {
                if (M === t) break e;
                if (
                  (_ === a && ++U === u && (S = g),
                  _ === d && ++q === s && (O = g),
                  (I = M.nextSibling) !== null)
                )
                  break;
                ((M = _), (_ = M.parentNode));
              }
              M = I;
            }
            a = S === -1 || O === -1 ? null : { start: S, end: O };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      Af = { focusedElem: t, selectionRange: a },
        Ml = !1,
        n = (n & 335544064) === n,
        xe = e,
        e = n ? 9270 : 1024;
      xe !== null;
    ) {
      if (((t = xe), n && ((a = t.deletions), a !== null)))
        for (u = 0; u < a.length; u++) n && Jc(a[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && t0(t), ur(n));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && n && Jc(a), ur(n));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (n && t0(t), ur(n));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (xe = a))
            : (n && a0(t), ur(n)));
      }
    }
    en = null;
  }
  function ur(t) {
    for (; xe !== null;) {
      var e = xe,
        n = t,
        a = e.alternate,
        s = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((s & 1024) !== 0 && a !== null) {
            ((n = void 0), (s = a.memoizedProps), (a = a.memoizedState));
            var u = e.stateNode;
            try {
              var d = vi(e.type, s);
              ((n = u.getSnapshotBeforeUpdate(d, a)), (u.__reactInternalSnapshotBeforeUpdate = n));
            } catch (g) {
              kt(e, e.return, g);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (n = a.nodeType), n === 9)) zf(a);
            else if (n === 1)
              switch (a.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  zf(a);
                  break;
                default:
                  a.textContent = '';
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          n &&
            a !== null &&
            ((n = ia(a.memoizedProps, a.stateNode)),
            (s = e.memoizedProps),
            (s = la(s.default, s.update)),
            s !== 'none' && fl(a, n, s, (a.memoizedState = []), !0));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(r(163));
      }
      if (((a = e.sibling), a !== null)) {
        ((a.return = e.return), (xe = a));
        break;
      }
      xe = e.return;
    }
  }
  function o0(t, e, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (Gn(t, n), a & 4 && xs(5, n));
        break;
      case 1:
        if ((Gn(t, n), a & 4))
          if (((t = n.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (d) {
              kt(n, n.return, d);
            }
          else {
            var s = vi(n.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(s, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (d) {
              kt(n, n.return, d);
            }
          }
        (a & 64 && Jp(n), a & 512 && Bn(n, n.return));
        break;
      case 3:
        if ((Gn(t, n), a & 64 && ((t = n.updateQueue), t !== null))) {
          if (((e = null), n.child !== null))
            switch (n.child.tag) {
              case 27:
              case 5:
                e = n.child.stateNode;
                break;
              case 1:
                e = n.child.stateNode;
            }
          try {
            Bm(t, e);
          } catch (d) {
            kt(n, n.return, d);
          }
        }
        break;
      case 27:
        e === null && a & 4 && Wp(n);
      case 26:
      case 5:
        (Gn(t, n), e === null && a & 4 && Gc(n), a & 512 && Bn(n, n.return));
        break;
      case 12:
        Gn(t, n);
        break;
      case 31:
        (Gn(t, n), a & 4 && f0(t, n));
        break;
      case 13:
        (Gn(t, n),
          a & 4 && d0(t, n),
          a & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = Pb.bind(null, n)), M2(t, n)))));
        break;
      case 22:
        if (((a = n.memoizedState !== null || ve), !a)) {
          var u = (e !== null && e.memoizedState !== null) || Lt;
          ((e = ve),
            (s = Lt),
            (ve = a),
            (Lt = u) && !s
              ? ((a = 2), (n.subtreeFlags & 8772) !== 0 && (a |= 1), Cn(t, n, a))
              : Gn(t, n),
            (ve = e),
            (Lt = s));
        }
        break;
      case 30:
        (Gn(t, n), a & 512 && Bn(n, n.return));
        break;
      case 7:
        a & 512 && Bn(n, n.return);
      default:
        Gn(t, n);
    }
  }
  function tf(t, e) {
    for (t = t.child; t !== null;) (r0(t, e), (t = t.sibling));
  }
  function r0(t, e) {
    switch (t.tag) {
      case 5:
      case 26:
        try {
          var n = t.stateNode;
          if (e) {
            var a = n.style;
            typeof a.setProperty == 'function'
              ? a.setProperty('display', 'none', 'important')
              : (a.display = 'none');
          } else {
            var s = t.stateNode,
              u = t.memoizedProps.style,
              d = u != null && u.hasOwnProperty('display') ? u.display : null;
            s.style.display = d == null || typeof d == 'boolean' ? '' : ('' + d).trim();
          }
        } catch (S) {
          kt(t, t.return, S);
        }
        ef(t, e);
        break;
      case 6:
        try {
          ((t.stateNode.nodeValue = e ? '' : t.memoizedProps), (zt = !0));
        } catch (S) {
          kt(t, t.return, S);
        }
        break;
      case 18:
        try {
          var g = t.stateNode;
          e ? ty(g, !0) : ty(t.stateNode, !1);
        } catch (S) {
          kt(t, t.return, S);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && tf(t, e);
        break;
      default:
        tf(t, e);
    }
  }
  function ef(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var n = t,
            a = e;
          switch (n.tag) {
            case 4:
              r0(n, a);
              break t;
            case 22:
              n.memoizedState === null && ef(n, a);
              break t;
            default:
              ef(n, a);
          }
        }
        t = t.sibling;
      }
  }
  function u0(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), u0(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && mo(e)),
      (t.stateNode = null),
      (t.return = null),
      (t.dependencies = null),
      (t.memoizedProps = null),
      (t.memoizedState = null),
      (t.pendingProps = null),
      (t.stateNode = null),
      (t.updateQueue = null));
  }
  var It = null,
    Je = !1;
  function An(t, e, n) {
    for (n = n.child; n !== null;) (c0(t, e, n), (n = n.sibling));
  }
  function c0(t, e, n) {
    if (Ue && typeof Ue.onCommitFiberUnmount == 'function')
      try {
        Ue.onCommitFiberUnmount(Xe, n);
      } catch {}
    switch (n.tag) {
      case 26:
        (Lt || Ae(n, e),
          An(t, e, n),
          n.memoizedState
            ? n.memoizedState.count--
            : n.stateNode && !Lt && ((n = n.stateNode), n.parentNode.removeChild(n)));
        break;
      case 27:
        (Lt || Ae(n, e), bs(n));
        var a = It,
          s = Je;
        (ka(n.type) && ((It = n.stateNode), (Je = !1)),
          An(t, e, n),
          my(n.stateNode, n.type, n.memoizedProps),
          (It = a),
          (Je = s));
        break;
      case 5:
        (Lt || Ae(n, e), bs(n));
      case 6:
        if (
          (n.tag === 6 && bs(n),
          (a = It),
          (s = Je),
          (It = null),
          An(t, e, n),
          (It = a),
          (Je = s),
          It !== null)
        )
          if (Je)
            try {
              ((It.nodeType === 9
                ? It.body
                : It.nodeName === 'HTML'
                  ? It.ownerDocument.body
                  : It
              ).removeChild(n.stateNode),
                (zt = !0));
            } catch (u) {
              kt(n, e, u);
            }
          else
            try {
              (It.removeChild(n.stateNode), (zt = !0));
            } catch (u) {
              kt(n, e, u);
            }
        break;
      case 18:
        It !== null &&
          (Je
            ? ((t = It),
              W0(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              Dl(t))
            : W0(It, n.stateNode));
        break;
      case 4:
        ((a = It),
          (s = Je),
          (It = n.stateNode.containerInfo),
          (Je = !0),
          An(t, e, n),
          (It = a),
          (Je = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (za(2, n, e), Lt || za(4, n, e), An(t, e, n));
        break;
      case 1:
        (Lt ||
          (Ae(n, e), (a = n.stateNode), typeof a.componentWillUnmount == 'function' && Fp(n, e, a)),
          An(t, e, n));
        break;
      case 21:
        An(t, e, n);
        break;
      case 22:
        ((Lt = (a = Lt) || n.memoizedState !== null), An(t, e, n), (Lt = a));
        break;
      case 30:
        (Ae(n, e), An(t, e, n));
        break;
      case 7:
        (Lt || Ae(n, e), An(t, e, n));
        break;
      default:
        An(t, e, n);
    }
  }
  function f0(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        Dl(t);
      } catch (n) {
        kt(e, e.return, n);
      }
    }
  }
  function d0(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        Dl(t);
      } catch (n) {
        kt(e, e.return, n);
      }
  }
  function Lb(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new s0()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new s0()),
          e
        );
      default:
        throw Error(r(435, t.tag));
    }
  }
  function cr(t, e) {
    var n = Lb(t);
    e.forEach(function (a) {
      if (!n.has(a)) {
        n.add(a);
        var s = Jb.bind(null, t, a);
        a.then(s, s);
      }
    });
  }
  function He(t, e, n) {
    var a = e.deletions;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var u = a[s],
          d = t,
          g = e,
          S = g;
        t: for (; S !== null;) {
          switch (S.tag) {
            case 27:
              if (ka(S.type)) {
                ((It = S.stateNode), (Je = !1));
                break t;
              }
              break;
            case 5:
              ((It = S.stateNode), (Je = !1));
              break t;
            case 3:
            case 4:
              ((It = S.stateNode.containerInfo), (Je = !0));
              break t;
          }
          S = S.return;
        }
        if (It === null) throw Error(r(160));
        (c0(d, g, u),
          (It = null),
          (Je = !1),
          (d = u.alternate),
          d !== null && (d.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (h0(e, t, n), (e = e.sibling));
  }
  var En = null;
  function h0(t, e, n) {
    var a = t.alternate,
      s = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && ((a = t.updateQueue), (a = a !== null ? a.events : null), a !== null))
          for (var u = 0; u < a.length; u++) {
            var d = a[u];
            d.ref.impl = d.nextImpl;
          }
        (He(e, t, n), ke(t), s & 4 && (za(3, t, t.return), xs(3, t), za(5, t, t.return)));
        break;
      case 1:
        (He(e, t, n),
          ke(t),
          s & 512 && (Lt || a === null || Ae(a, a.return)),
          s & 64 &&
            ve &&
            ((t = t.updateQueue),
            t !== null &&
              ((e = t.callbacks),
              e !== null &&
                ((n = t.shared.hiddenCallbacks),
                (t.shared.hiddenCallbacks = n === null ? e : n.concat(e))))));
        break;
      case 26:
        if (((u = En), He(e, t, n), ke(t), s & 512 && (Lt || a === null || Ae(a, a.return)), s & 4))
          if (((s = a !== null ? a.memoizedState : null), (n = t.memoizedState), a === null))
            if (n === null)
              if (t.stateNode === null)
                if (ve) t.stateNode = F0(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = u.ownerDocument || u));
                    e: switch (e) {
                      case 'title':
                        ((a = s.getElementsByTagName('title')[0]),
                          (!a ||
                            a[Kl] ||
                            a[oe] ||
                            a.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            a.hasAttribute('itemprop')) &&
                            ((a = s.createElement(e)),
                            s.head.insertBefore(a, s.querySelector('head > title'))),
                          Ee(a, e, n),
                          (a[oe] = t),
                          ye(a),
                          (e = a));
                        break t;
                      case 'link':
                        if ((u = by('link', 'href', s).get(e + (n.href || '')))) {
                          for (d = 0; d < u.length; d++)
                            if (
                              ((a = u[d]),
                              a.getAttribute('href') ===
                                (n.href == null || n.href === '' ? null : n.href) &&
                                a.getAttribute('rel') === (n.rel == null ? null : n.rel) &&
                                a.getAttribute('title') === (n.title == null ? null : n.title) &&
                                a.getAttribute('crossorigin') ===
                                  (n.crossOrigin == null ? null : n.crossOrigin))
                            ) {
                              u.splice(d, 1);
                              break e;
                            }
                        }
                        ((a = s.createElement(e)), Ee(a, e, n), s.head.appendChild(a));
                        break;
                      case 'meta':
                        if ((u = by('meta', 'content', s).get(e + (n.content || '')))) {
                          for (d = 0; d < u.length; d++)
                            if (
                              ((a = u[d]),
                              a.getAttribute('content') ===
                                (n.content == null ? null : '' + n.content) &&
                                a.getAttribute('name') === (n.name == null ? null : n.name) &&
                                a.getAttribute('property') ===
                                  (n.property == null ? null : n.property) &&
                                a.getAttribute('http-equiv') ===
                                  (n.httpEquiv == null ? null : n.httpEquiv) &&
                                a.getAttribute('charset') ===
                                  (n.charSet == null ? null : n.charSet))
                            ) {
                              u.splice(d, 1);
                              break e;
                            }
                        }
                        ((a = s.createElement(e)), Ee(a, e, n), s.head.appendChild(a));
                        break;
                      default:
                        throw Error(r(468, e));
                    }
                    ((a[oe] = t), ye(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else ve || kf(u, t.type, t.stateNode);
            else t.stateNode = xy(u, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = a.stateNode), e === null || Lt || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? ve || kf(u, t.type, t.stateNode) : xy(u, n, t.memoizedProps))
              : n === null && t.stateNode !== null && Xc(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (He(e, t, n),
          ke(t),
          s & 512 && (Lt || a === null || Ae(a, a.return)),
          a !== null && s & 4 && Xc(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((u = qn),
          (qn = !1),
          He(e, t, n),
          (qn = u),
          ke(t),
          s & 512 && (Lt || a === null || Ae(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (Ki(e, ''), (zt = !0));
          } catch (U) {
            kt(t, t.return, U);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), Xc(t, e, a !== null ? a.memoizedProps : e)),
          s & 1024 && (Ic = !0));
        break;
      case 6:
        if ((He(e, t, n), ke(t), s & 4)) {
          if (t.stateNode === null) throw Error(r(162));
          ((e = t.memoizedProps), (n = t.stateNode));
          try {
            ((n.nodeValue = e), (zt = !0));
          } catch (U) {
            kt(t, t.return, U);
          }
        }
        break;
      case 3:
        if (
          ((zt = !1),
          (jr = null),
          (u = En),
          (En = Ds(e.containerInfo)),
          He(e, t, n),
          (En = u),
          ke(t),
          s & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            Dl(e.containerInfo);
          } catch (U) {
            kt(t, t.return, U);
          }
        (Ic && ((Ic = !1), m0(t)), (zt = !1));
        break;
      case 4:
        ((s = qn),
          (qn = ve),
          (a = _h()),
          (u = En),
          (En = Ds(t.stateNode.containerInfo)),
          He(e, t, n),
          ke(t),
          (En = u),
          zt && ws && (rr = !0),
          (zt = a),
          (qn = s));
        break;
      case 12:
        (He(e, t, n), ke(t));
        break;
      case 31:
        (He(e, t, n),
          ke(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), cr(t, e))));
        break;
      case 13:
        (He(e, t, n),
          ke(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (hr = _e()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), cr(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null), (d = a !== null && a.memoizedState !== null));
        var g = ve,
          S = Lt,
          O = qn;
        ((ve = g || u),
          (qn = O || u),
          (Lt = S || d),
          He(e, t, n),
          (Lt = S),
          (qn = O),
          (ve = g),
          ke(t),
          s & 8192 &&
            ((e = t.stateNode),
            (e._visibility = u ? e._visibility & -2 : e._visibility | 1),
            !u ||
              a === null ||
              d ||
              ve ||
              Lt ||
              ((e = d || Lt),
              (n = ve),
              (a = Lt),
              (ve = u || ve),
              (Lt = e),
              _a(t, 2),
              (ve = n),
              (Lt = a)),
            (!u && qn) || tf(t, u)),
          s & 4 &&
            ((e = t.updateQueue),
            e !== null && ((n = e.retryQueue), n !== null && ((e.retryQueue = null), cr(t, n)))));
        break;
      case 19:
        (He(e, t, n),
          ke(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), cr(t, e))));
        break;
      case 30:
        (s & 512 && (Lt || a === null || Ae(a, a.return)),
          (s = _h()),
          (u = ws),
          (d = (n & 335544064) === n),
          (g = t.memoizedProps),
          (ws = d && la(g.default, g.update) !== 'none'),
          He(e, t, n),
          ke(t),
          d && a !== null && zt && (t.flags |= 4),
          (ws = u),
          (zt = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (Lt || a === null || Ae(a, a.return)),
          a && a.stateNode !== null && (a.stateNode._fragmentFiber = t));
      default:
        (He(e, t, n), ke(t));
    }
  }
  function ke(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var n, a = t.return; a !== null;) {
          if (Ip(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = t.return; s !== null;) {
          if (Yc(s)) {
            var u = s.stateNode;
            a === null ? (a = [u]) : a.push(u);
          }
          if (qc(s)) break;
          s = s.return;
        }
        var d = a;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var g = n.stateNode,
              S = Qc(t);
            ir(t, S, g, d);
            break;
          case 5:
            var O = n.stateNode;
            n.flags & 32 && (Ki(O, ''), (n.flags &= -33));
            var U = Qc(t);
            ir(t, U, O, d);
            break;
          case 3:
          case 4:
            var q = n.stateNode.containerInfo,
              M = Qc(t);
            Zc(t, M, q, d);
            break;
          default:
            throw Error(r(161));
        }
      } catch (_) {
        kt(t, t.return, _);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function m0(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (m0(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (Ml = !0), e.reset(), (Ml = !1)),
          (t = t.sibling));
      }
  }
  function dl(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (p0(e, t), (e = e.sibling));
    else l0(e);
  }
  function p0(t, e) {
    var n = t.alternate;
    if (n === null) Kc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((Wc = Yn = !1), e0(), dl(e, t), !Yn && !rr)) {
            if (((t = Hn), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                n = t[a];
                var s = t[a + 1];
                (ny(n, t[a + 2]),
                  (n = n.ownerDocument.documentElement),
                  n !== null &&
                    n.animate(
                      { opacity: [0, 0], pointerEvents: ['none', 'none'] },
                      {
                        duration: 0,
                        fill: 'forwards',
                        pseudoElement: '::view-transition-group(' + s + ')',
                      }
                    ));
              }
            ((t = e.containerInfo),
              (t = t.nodeType === 9 ? t.documentElement : t.ownerDocument.documentElement),
              t !== null &&
                t.style.viewTransitionName === '' &&
                ((t.style.viewTransitionName = 'none'),
                t.animate(
                  { opacity: [0, 0], pointerEvents: ['none', 'none'] },
                  { duration: 0, fill: 'forwards', pseudoElement: '::view-transition-group(root)' }
                ),
                t.animate(
                  { width: [0, 0], height: [0, 0] },
                  { duration: 0, fill: 'forwards', pseudoElement: '::view-transition' }
                )),
              (Wc = !0));
          }
          Hn = null;
          break;
        case 5:
          dl(e, t);
          break;
        case 4:
          ((a = Yn), (Yn = !1), dl(e, t), Yn && (rr = !0), (Yn = a));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? Kc(t, !1) : dl(e, t));
          break;
        case 30:
          ((a = Yn), (s = e0()), (Yn = !1), dl(e, t), Yn && (t.flags |= 4));
          var u = t.memoizedProps,
            d = t.stateNode;
          ((e = ia(u, d)), (d = ia(n.memoizedProps, d)));
          var g = la(u.default, u.update);
          (g === 'none'
            ? (e = !1)
            : ((u = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (Pe = 0),
              (e = $c(t, n, e, d, g, u, !0)),
              Pe !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (xl(t, t.memoizedProps.onUpdate), (Hn = s))
              : s !== null && (s.push.apply(s, Hn), (Hn = s)),
            (Yn = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          dl(e, t);
      }
  }
  function Gn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (o0(t, e.alternate, e), (e = e.sibling));
  }
  function _a(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        a = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (za(4, n, n.return), _a(n, a));
          break;
        case 1:
          Ae(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && Fp(n, n.return, s), _a(n, a));
          break;
        case 27:
          (a & 2) !== 0 && my(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (Ae(n, n.return), (n.tag !== 5 && n.tag !== 27) || bs(n), _a(n, a));
          break;
        case 6:
          bs(n);
          break;
        case 26:
          (Ae(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || Lt || s.parentNode.removeChild(s),
            _a(n, a));
          break;
        case 22:
          n.memoizedState === null && _a(n, a);
          break;
        case 30:
          (Ae(n, n.return), _a(n, a));
          break;
        case 7:
          Ae(n, n.return);
        default:
          _a(n, a);
      }
      t = t.sibling;
    }
  }
  function Cn(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null;) {
      var a = e.alternate,
        s = t,
        u = e,
        d = u.flags,
        g = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          (Cn(s, u, n), xs(4, u));
          break;
        case 1:
          if ((Cn(s, u, n), (a = u), (s = a.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (U) {
              kt(a, a.return, U);
            }
          if (((a = u), (s = a.updateQueue), s !== null)) {
            var S = a.stateNode;
            try {
              var O = s.shared.hiddenCallbacks;
              if (O !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < O.length; s++) Lm(O[s], S);
            } catch (U) {
              kt(a, a.return, U);
            }
          }
          (g && d & 64 && Jp(u), Bn(u, u.return));
          break;
        case 27:
          (n & 2) !== 0 && Wp(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || $p(u),
            Cn(s, u, n),
            g && a === null && d & 4 && Gc(u),
            Bn(u, u.return));
          break;
        case 6:
          $p(u);
          break;
        case 26:
          ((S = u.stateNode),
            u.memoizedState !== null || S === null || ve || kf(Ds(S.ownerDocument), u.type, S),
            Cn(s, u, n),
            g && a === null && d & 4 && Gc(u),
            Bn(u, u.return));
          break;
        case 12:
          Cn(s, u, n);
          break;
        case 31:
          (Cn(s, u, n), g && d & 4 && f0(s, u));
          break;
        case 13:
          (Cn(s, u, n), g && d & 4 && d0(s, u));
          break;
        case 22:
          (u.memoizedState === null && Cn(s, u, n), Bn(u, u.return));
          break;
        case 30:
          (Cn(s, u, n), Bn(u, u.return));
          break;
        case 7:
          Bn(u, u.return);
        default:
          Cn(s, u, n);
      }
      e = e.sibling;
    }
  }
  function nf(t, e) {
    var n = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (n = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== n && (t != null && t.refCount++, n != null && ss(n)));
  }
  function af(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && ss(t)));
  }
  function gn(t, e, n, a) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (y0(t, e, n, a), (e = e.sibling));
    else s && i0(e);
  }
  function y0(t, e, n, a) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && or(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (gn(t, e, n, a), u & 2048 && xs(9, e));
        break;
      case 1:
        gn(t, e, n, a);
        break;
      case 3:
        (gn(t, e, n, a),
          s &&
            Wc &&
            ((t = t.containerInfo),
            (t = t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t),
            t.style.viewTransitionName === 'root' && (t.style.viewTransitionName = ''),
            (t = t.ownerDocument.documentElement),
            t !== null &&
              t.style.viewTransitionName === 'none' &&
              (t.style.viewTransitionName = '')),
          u & 2048 &&
            ((u = null),
            e.alternate !== null && (u = e.alternate.memoizedState.cache),
            (e = e.memoizedState.cache),
            e !== u && (e.refCount++, u != null && ss(u))));
        break;
      case 12:
        if (u & 2048) {
          (gn(t, e, n, a), (u = e.stateNode));
          try {
            var d = e.memoizedProps,
              g = d.id,
              S = d.onPostCommit;
            typeof S == 'function' &&
              S(g, e.alternate === null ? 'mount' : 'update', u.passiveEffectDuration, -0);
          } catch (O) {
            kt(e, e.return, O);
          }
        } else gn(t, e, n, a);
        break;
      case 31:
        gn(t, e, n, a);
        break;
      case 13:
        gn(t, e, n, a);
        break;
      case 23:
        break;
      case 22:
        ((d = e.stateNode),
          (g = e.alternate),
          e.memoizedState !== null
            ? (s && g !== null && g.memoizedState === null && or(g),
              d._visibility & 2 ? gn(t, e, n, a) : Ss(t, e))
            : (s && g !== null && g.memoizedState !== null && or(e),
              d._visibility & 2
                ? gn(t, e, n, a)
                : ((d._visibility |= 2), hl(t, e, n, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && nf(g, e));
        break;
      case 24:
        (gn(t, e, n, a), u & 2048 && af(e.alternate, e));
        break;
      case 30:
        (s && ((u = e.alternate), u !== null && (kn(u.child, !0), kn(e.child, !0))),
          gn(t, e, n, a));
        break;
      default:
        gn(t, e, n, a);
    }
  }
  function hl(t, e, n, a, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var u = t,
        d = e,
        g = n,
        S = a,
        O = d.flags;
      switch (d.tag) {
        case 0:
        case 11:
        case 15:
          (hl(u, d, g, S, s), xs(8, d));
          break;
        case 23:
          break;
        case 22:
          var U = d.stateNode;
          (d.memoizedState !== null
            ? U._visibility & 2
              ? hl(u, d, g, S, s)
              : Ss(u, d)
            : ((U._visibility |= 2), hl(u, d, g, S, s)),
            s && O & 2048 && nf(d.alternate, d));
          break;
        case 24:
          (hl(u, d, g, S, s), s && O & 2048 && af(d.alternate, d));
          break;
        default:
          hl(u, d, g, S, s);
      }
      e = e.sibling;
    }
  }
  function Ss(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          a = e,
          s = a.flags;
        switch (a.tag) {
          case 22:
            (Ss(n, a), s & 2048 && nf(a.alternate, a));
            break;
          case 24:
            (Ss(n, a), s & 2048 && af(a.alternate, a));
            break;
          default:
            Ss(n, a);
        }
        e = e.sibling;
      }
  }
  var xi = 8192;
  function bi(t, e, n) {
    if (t.subtreeFlags & xi) for (t = t.child; t !== null;) (g0(t, e, n), (t = t.sibling));
  }
  function g0(t, e, n) {
    switch (t.tag) {
      case 26:
        (bi(t, e, n),
          t.flags & xi &&
            (t.memoizedState !== null
              ? G2(n, En, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && Ny(n, t))));
        break;
      case 5:
        (bi(t, e, n), t.flags & xi && ((t = t.stateNode), (e & 335544128) === e && Ny(n, t)));
        break;
      case 3:
      case 4:
        var a = En;
        ((En = Ds(t.stateNode.containerInfo)), bi(t, e, n), (En = a));
        break;
      case 22:
        t.memoizedState === null &&
          ((a = t.alternate),
          a !== null && a.memoizedState !== null
            ? ((a = xi), (xi = 16777216), bi(t, e, n), (xi = a))
            : bi(t, e, n));
        break;
      case 30:
        if ((t.flags & xi) !== 0 && ((a = t.memoizedProps.name), a != null && a !== 'auto')) {
          var s = t.stateNode;
          ((s.paired = null), en === null && (en = new Map()), en.set(a, s));
        }
        bi(t, e, n);
        break;
      default:
        bi(t, e, n);
    }
  }
  function v0(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function Ts(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((xe = a), b0(a, t));
        }
      v0(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (x0(t), (t = t.sibling));
  }
  function x0(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Ts(t), t.flags & 2048 && za(9, t, t.return));
        break;
      case 3:
        Ts(t);
        break;
      case 12:
        Ts(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), fr(t))
          : Ts(t);
        break;
      default:
        Ts(t);
    }
  }
  function fr(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((xe = a), b0(a, t));
        }
      v0(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (za(8, e, e.return), fr(e));
          break;
        case 22:
          ((n = e.stateNode), n._visibility & 2 && ((n._visibility &= -3), fr(e)));
          break;
        default:
          fr(e);
      }
      t = t.sibling;
    }
  }
  function b0(t, e) {
    for (; xe !== null;) {
      var n = xe;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          za(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var a = n.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          ss(n.memoizedState.cache);
      }
      if (((a = n.child), a !== null)) ((a.return = n), (xe = a));
      else
        t: for (n = t; xe !== null;) {
          a = xe;
          var s = a.sibling,
            u = a.return;
          if ((u0(a), a === n)) {
            xe = null;
            break t;
          }
          if (s !== null) {
            ((s.return = u), (xe = s));
            break t;
          }
          xe = u;
        }
    }
  }
  var Bb = {
      getCacheForType: function (t) {
        var e = Te(re),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return Te(re).controller.signal;
      },
    },
    Hb = typeof WeakMap == 'function' ? WeakMap : Map,
    _t = 0,
    Zt = null,
    Nt = null,
    Ct = 0,
    Ht = 0,
    nn = null,
    Va = !1,
    ml = !1,
    lf = !1,
    ma = 0,
    ee = 0,
    Ua = 0,
    wi = 0,
    dr = 0,
    an = 0,
    pl = 0,
    Ns = null,
    Fe = null,
    sf = !1,
    hr = 0,
    w0 = 0,
    mr = 1 / 0,
    pr = null,
    La = null,
    Wt = 0,
    Mn = null,
    Si = null,
    Xn = 0,
    of = 0,
    rf = null,
    S0 = null,
    yl = null,
    gl = null,
    vl = null,
    js = 0,
    yr = null;
  function ln() {
    return (_t & 2) !== 0 && Ct !== 0 ? Ct & -Ct : lt.T !== null ? vf() : fo();
  }
  function T0() {
    if (an === 0)
      if ((Ct & 536870912) === 0 || Tt) {
        var t = ti;
        ((ti <<= 1), (ti & 3932160) === 0 && (ti = 262144), (an = t));
      } else an = 536870912;
    return ((t = Ne.current), t !== null && (t.flags |= 32), an);
  }
  function xl(t, e) {
    if (e != null) {
      var n = t.stateNode,
        a = n.ref;
      (a === null && (a = n.ref = ay(ia(t.memoizedProps, n))),
        gl === null && (gl = []),
        gl.push(e.bind(null, a)));
    }
  }
  function $e(t, e, n) {
    (((t === Zt && (Ht === 2 || Ht === 9)) || t.cancelPendingCommit !== null) &&
      (bl(t, 0), Ba(t, Ct, an, !1)),
      Se(t, n),
      ((_t & 2) === 0 || t !== Zt) &&
        (t === Zt && ((_t & 2) === 0 && (wi |= n), ee === 4 && Ba(t, Ct, an, !1)), Qn(t)));
  }
  function N0(t, e, n) {
    if ((_t & 6) !== 0) throw Error(r(327));
    var a = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || vt(t, e),
      s = a ? Yb(t, e) : cf(t, e, !0),
      u = a;
    do {
      if (s === 0) {
        ml && !a && Ba(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), u && !kb(n))) {
          ((s = cf(t, e, !1)), (u = !1));
          continue;
        }
        if (s === 2) {
          if (((u = e), t.errorRecoveryDisabledLanes & u)) var d = 0;
          else
            ((d = t.pendingLanes & -536870913), (d = d !== 0 ? d : d & 536870912 ? 536870912 : 0));
          if (d !== 0) {
            e = d;
            t: {
              var g = t;
              s = Ns;
              var S = g.current.memoizedState.isDehydrated;
              if ((S && (bl(g, d).flags |= 256), (d = cf(g, d, !1)), d !== 2 && d !== 6)) {
                if (lf && !S) {
                  ((g.errorRecoveryDisabledLanes |= u), (wi |= u), (s = 4));
                  break t;
                }
                ((u = Fe), (Fe = s), u !== null && (Fe === null ? (Fe = u) : Fe.push.apply(Fe, u)));
              }
              s = d;
            }
            if (((u = !1), s !== 2)) continue;
          }
        }
        if (s === 1) {
          (bl(t, 0), Ba(t, e, 0, !0));
          break;
        }
        t: {
          switch (((a = t), (u = s), u)) {
            case 0:
            case 1:
              throw Error(r(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e) break;
            case 6:
              Ba(a, e, an, !Va);
              break t;
            case 2:
              Fe = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((e & 62914560) === e && ((s = hr + 300 - _e()), 10 < s)) {
            if ((Ba(a, e, an, !Va), B(a, 0, !0) !== 0)) break t;
            ((Xn = e),
              (a.timeoutHandle = Mf(
                j0.bind(null, a, n, Fe, pr, sf, e, an, wi, pl, Va, u, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          j0(a, n, Fe, pr, sf, e, an, wi, pl, Va, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    Qn(t);
  }
  function j0(t, e, n, a, s, u, d, g, S, O, U, q, M, _) {
    t.timeoutHandle = -1;
    var I = e.subtreeFlags,
      at = (u & 335544064) === u;
    if (
      ((q = null),
      (at || I & 8192 || (I & 16785408) === 16785408) &&
        ((q = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: Vn,
        }),
        (en = null),
        g0(e, u, q),
        at &&
          ((I = q),
          (at = t.containerInfo),
          (at = (at.nodeType === 9 ? at : at.ownerDocument).__reactViewTransition),
          at != null &&
            (I.count++,
            (I.waitingForViewTransition = !0),
            (I = zs.bind(I)),
            at.finished.then(I, I))),
        (I = (u & 62914560) === u ? hr - _e() : (u & 4194048) === u ? w0 - _e() : 0),
        (I = X2(q, I)),
        I !== null))
    ) {
      ((Xn = u),
        (t.cancelPendingCommit = I(z0.bind(null, t, e, u, n, a, s, d, g, S, O, U, q, null, M, _))),
        Ba(t, u, d, !O));
      return;
    }
    z0(t, e, u, n, a, s, d, g, S, O, U, q);
  }
  function kb(t) {
    for (var e = t; ;) {
      var n = e.tag;
      if (
        (n === 0 || n === 11 || n === 15) &&
        e.flags & 16384 &&
        ((n = e.updateQueue), n !== null && ((n = n.stores), n !== null))
      )
        for (var a = 0; a < n.length; a++) {
          var s = n[a],
            u = s.getSnapshot;
          s = s.value;
          try {
            if (!We(u(), s)) return !1;
          } catch {
            return !1;
          }
        }
      if (((n = e.child), e.subtreeFlags & 16384 && n !== null)) ((n.return = e), (e = n));
      else {
        if (e === t) break;
        for (; e.sibling === null;) {
          if (e.return === null || e.return === t) return !0;
          e = e.return;
        }
        ((e.sibling.return = e.return), (e = e.sibling));
      }
    }
    return !0;
  }
  function Ba(t, e, n, a) {
    ((e = Ut(t, e)),
      (e &= ~dr),
      (e &= ~wi),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      a && (t.warmLanes |= e),
      (a = t.expirationTimes));
    for (var s = e; 0 < s;) {
      var u = 31 - Oe(s),
        d = 1 << u;
      ((a[u] = -1), (s &= ~d));
    }
    n !== 0 && _n(t, n, e);
  }
  function gr() {
    return (_t & 6) === 0 ? (As(0), !1) : !0;
  }
  function uf() {
    if (Nt !== null) {
      if (Ht === 0) var t = Nt.return;
      else ((t = Nt), (ra = ui = null), yc(t), (sl = null), (us = 0), (t = Nt));
      for (; t !== null;) (Pp(t.alternate, t), (t = t.return));
      Nt = null;
    }
  }
  function bl(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), c2(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (Xn = 0),
      uf(),
      (Zt = t),
      (Nt = n = sa(t.current, null)),
      (Ct = e),
      (Ht = 0),
      (nn = null),
      (Va = !1),
      (ml = vt(t, e)),
      (lf = !1),
      (pl = an = dr = wi = Ua = ee = 0),
      (Fe = Ns = null),
      (sf = !1),
      (ma = Ut(t, e)),
      jo(),
      n
    );
  }
  function A0(t, e) {
    ((xt = null),
      (lt.H = Fo),
      e === ll || e === Uo
        ? ((e = zm()), (Ht = 3))
        : e === ac
          ? ((e = zm()), (Ht = 4))
          : (Ht =
              e === Oc
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      (nn = e),
      Nt === null && ((ee = 1), $o(t, hn(e, t.current))));
  }
  function E0() {
    var t = Ne.current;
    return t === null
      ? !0
      : (Ct & 4194048) === Ct
        ? ze === null
        : (Ct & 62914560) === Ct || (Ct & 536870912) !== 0
          ? t === ze
          : !1;
  }
  function C0() {
    var t = lt.H;
    return ((lt.H = Fo), t === null ? Fo : t);
  }
  function M0() {
    var t = lt.A;
    return ((lt.A = Bb), t);
  }
  function vr() {
    ((ee = 4),
      Va || ((Ct & 4194048) !== Ct && Ne.current !== null) || (ml = !0),
      ((Ua & 134217727) === 0 && (wi & 134217727) === 0) || Zt === null || Ba(Zt, Ct, an, !1));
  }
  function cf(t, e, n) {
    var a = _t;
    _t |= 2;
    var s = C0(),
      u = M0();
    ((Zt !== t || Ct !== e) && ((pr = null), bl(t, e)), (e = !1));
    var d = ee;
    t: do
      try {
        if (Ht !== 0 && Nt !== null) {
          var g = Nt,
            S = nn;
          switch (Ht) {
            case 8:
              (uf(), (d = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              Ne.current === null && (e = !0);
              var O = Ht;
              if (((Ht = 0), (nn = null), wl(t, g, S, O), n && ml)) {
                d = 0;
                break t;
              }
              break;
            default:
              ((O = Ht), (Ht = 0), (nn = null), wl(t, g, S, O));
          }
        }
        (qb(), (d = ee));
        break;
      } catch (U) {
        A0(t, U);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (ra = ui = null),
      (_t = a),
      (lt.H = s),
      (lt.A = u),
      Nt === null && ((Zt = null), (Ct = 0), jo()),
      d
    );
  }
  function qb() {
    for (; Nt !== null;) D0(Nt);
  }
  function Yb(t, e) {
    var n = _t;
    _t |= 2;
    var a = C0(),
      s = M0();
    Zt !== t || Ct !== e ? ((pr = null), (mr = _e() + 500), bl(t, e)) : (ml = vt(t, e));
    t: do
      try {
        if (Ht !== 0 && Nt !== null) {
          e = Nt;
          var u = nn;
          e: switch (Ht) {
            case 1:
              ((Ht = 0), (nn = null), wl(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (Om(u)) {
                ((Ht = 0), (nn = null), O0(e));
                break;
              }
              ((e = function () {
                ((Ht !== 2 && Ht !== 9) || Zt !== t || (Ht = 7), Qn(t));
              }),
                u.then(e, e));
              break t;
            case 3:
              Ht = 7;
              break t;
            case 4:
              Ht = 5;
              break t;
            case 7:
              Om(u) ? ((Ht = 0), (nn = null), O0(e)) : ((Ht = 0), (nn = null), wl(t, e, u, 7));
              break;
            case 5:
              var d = null;
              switch (Nt.tag) {
                case 26:
                  d = Nt.memoizedState;
                case 5:
                case 27:
                  var g = Nt;
                  if (d ? Sy(d) : g.stateNode.complete) {
                    ((Ht = 0), (nn = null));
                    var S = g.sibling;
                    if (S !== null) Nt = S;
                    else {
                      var O = g.return;
                      O !== null ? ((Nt = O), xr(O)) : (Nt = null);
                    }
                    break e;
                  }
              }
              ((Ht = 0), (nn = null), wl(t, e, u, 5));
              break;
            case 6:
              ((Ht = 0), (nn = null), wl(t, e, u, 6));
              break;
            case 8:
              (uf(), (ee = 6));
              break t;
            default:
              throw Error(r(462));
          }
        }
        Gb();
        break;
      } catch (U) {
        A0(t, U);
      }
    while (!0);
    return (
      (ra = ui = null),
      (lt.H = a),
      (lt.A = s),
      (_t = n),
      Nt !== null ? 0 : ((Zt = null), (Ct = 0), jo(), ee)
    );
  }
  function Gb() {
    for (; Nt !== null && !wu();) D0(Nt);
  }
  function D0(t) {
    var e = Zp(t.alternate, t, ma);
    ((t.memoizedProps = t.pendingProps), e === null ? xr(t) : (Nt = e));
  }
  function O0(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = Hp(n, e, e.pendingProps, e.type, void 0, Ct);
        break;
      case 11:
        e = Hp(n, e, e.pendingProps, e.type.render, e.ref, Ct);
        break;
      case 5:
        yc(e);
        var a = e;
        a === ge &&
          (Tt
            ? (Oo(a), a.tag === 5 && a.stateNode != null && (Jt = a.stateNode))
            : (Oo(a), (Tt = !0)));
      default:
        (Pp(n, e), (e = Nt = bm(e, ma)), (e = Zp(n, e, ma)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? xr(t) : (Nt = e));
  }
  function wl(t, e, n, a) {
    ((ra = ui = null), yc(e), (sl = null), (us = 0));
    var s = e.return;
    try {
      if (Db(t, s, e, n, Ct)) {
        ((ee = 1), $o(t, hn(n, t.current)), (Nt = null));
        return;
      }
    } catch (u) {
      if (s !== null) throw ((Nt = s), u);
      ((ee = 1), $o(t, hn(n, t.current)), (Nt = null));
      return;
    }
    e.flags & 32768
      ? (Tt || a === 1
          ? (t = !0)
          : ml || (Ct & 536870912) !== 0
            ? (t = !1)
            : ((Va = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = Ne.current), a !== null && a.tag === 13 && (a.flags |= 16384))),
        R0(e, t))
      : xr(e);
  }
  function xr(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        R0(e, Va);
        return;
      }
      t = e.return;
      var n = _b(e.alternate, e, ma);
      if (n !== null) {
        Nt = n;
        return;
      }
      if (((e = e.sibling), e !== null)) {
        Nt = e;
        return;
      }
      Nt = e = t;
    } while (e !== null);
    ee === 0 && (ee = 5);
  }
  function R0(t, e) {
    do {
      var n = Vb(t.alternate, t);
      if (n !== null) {
        ((n.flags &= 32767), (Nt = n));
        return;
      }
      if (
        ((n = t.return),
        n !== null && ((n.flags |= 32768), (n.subtreeFlags = 0), (n.deletions = null)),
        !e && ((t = t.sibling), t !== null))
      ) {
        Nt = t;
        return;
      }
      Nt = t = n;
    } while (t !== null);
    ((ee = 6), (Nt = null));
  }
  function z0(t, e, n, a, s, u, d, g, S, O, U, q) {
    t.cancelPendingCommit = null;
    do br();
    while (Wt !== 0);
    if ((_t & 6) !== 0) throw Error(r(327));
    if (e !== null) {
      if (e === t.current) throw Error(r(177));
      (t === Zt && ((Nt = Zt = null), (Ct = 0)),
        (Si = e),
        (Mn = t),
        (Xn = n),
        (rf = s),
        (S0 = a),
        Xb(t, e, n, d, g, S, q));
    }
  }
  function Xb(t, e, n, a, s, u, d) {
    var g = e.lanes | e.childLanes;
    if (
      ((of = g),
      (g |= Xu),
      ta(t, n, g, a, s, u),
      (gl = null),
      (n & 335544064) === n ? ((vl = vb(t)), (a = 10262)) : ((vl = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          Fb(Ia, function () {
            return (mf(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (lr = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = lt.T), (lt.T = null), (s = ht.p), (ht.p = 2), (u = _t), (_t |= 4));
      try {
        Ub(t, e, n);
      } finally {
        ((_t = u), (ht.p = s), (lt.T = a));
      }
    }
    ((Wt = 1), lr ? (yl = y2(d, t.containerInfo, vl, ff, df, Zb, hf, mf, Qb)) : (ff(), df(), hf()));
  }
  function Qb(t) {
    if (Wt !== 0) {
      var e = Mn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function Zb() {
    Wt === 3 && ((Wt = 0), p0(Si, Mn), (Wt = 4));
  }
  function ff() {
    if (Wt === 1) {
      Wt = 0;
      var t = Mn,
        e = Si,
        n = Xn,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = lt.T), (lt.T = null));
        var s = ht.p;
        ht.p = 2;
        var u = _t;
        _t |= 4;
        try {
          ((ws = rr = !1), h0(e, t, n), (n = Af));
          var d = cm(t.containerInfo),
            g = n.focusedElem,
            S = n.selectionRange;
          if (d !== g && g && g.ownerDocument && um(g.ownerDocument.documentElement, g)) {
            if (S !== null && Hu(g)) {
              var O = S.start,
                U = S.end;
              if ((U === void 0 && (U = O), 'selectionStart' in g))
                ((g.selectionStart = O), (g.selectionEnd = Math.min(U, g.value.length)));
              else {
                var q = g.ownerDocument || document,
                  M = (q && q.defaultView) || window;
                if (M.getSelection) {
                  var _ = M.getSelection(),
                    I = g.textContent.length,
                    at = Math.min(S.start, I),
                    bt = S.end === void 0 ? at : Math.min(S.end, I);
                  !_.extend && at > bt && ((d = bt), (bt = at), (at = d));
                  var D = rm(g, at),
                    A = rm(g, bt);
                  if (
                    D &&
                    A &&
                    (_.rangeCount !== 1 ||
                      _.anchorNode !== D.node ||
                      _.anchorOffset !== D.offset ||
                      _.focusNode !== A.node ||
                      _.focusOffset !== A.offset)
                  ) {
                    var z = q.createRange();
                    (z.setStart(D.node, D.offset),
                      _.removeAllRanges(),
                      at > bt
                        ? (_.addRange(z), _.extend(A.node, A.offset))
                        : (z.setEnd(A.node, A.offset), _.addRange(z)));
                  }
                }
              }
            }
            for (q = [], _ = g; (_ = _.parentNode);)
              _.nodeType === 1 && q.push({ element: _, left: _.scrollLeft, top: _.scrollTop });
            for (typeof g.focus == 'function' && g.focus(), g = 0; g < q.length; g++) {
              var k = q[g];
              ((k.element.scrollLeft = k.left), (k.element.scrollTop = k.top));
            }
          }
          ((Ml = !!jf), (Af = jf = null));
        } finally {
          ((_t = u), (ht.p = s), (lt.T = a));
        }
      }
      ((t.current = e), (Wt = 2));
    }
  }
  function df() {
    if (Wt === 2) {
      Wt = 0;
      var t = Mn,
        e = Si,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = lt.T), (lt.T = null));
        var a = ht.p;
        ht.p = 2;
        var s = _t;
        _t |= 4;
        try {
          o0(t, e.alternate, e);
        } finally {
          ((_t = s), (ht.p = a), (lt.T = n));
        }
      }
      Wt = 3;
    }
  }
  function hf() {
    if (Wt === 4 || Wt === 3) {
      Wt = 0;
      var t = yl;
      ((yl = null), Hi());
      var e = Mn,
        n = Si,
        a = Xn,
        s = S0,
        u = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0
          ? (Wt = 5)
          : ((Wt = 0), (Si = Mn = null), _0(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (La = null),
        Zl(a),
        (n = n.stateNode),
        Ue && typeof Ue.onCommitFiberRoot == 'function')
      )
        try {
          Ue.onCommitFiberRoot(Xe, n, void 0, (n.current.flags & 128) === 128);
        } catch {}
      if (s !== null) {
        ((n = lt.T), (u = ht.p), (ht.p = 2), (lt.T = null));
        try {
          for (var d = e.onRecoverableError, g = 0; g < s.length; g++) {
            var S = s[g];
            d(S.value, { componentStack: S.stack });
          }
        } finally {
          ((lt.T = n), (ht.p = u));
        }
      }
      if (
        ((s = gl),
        (d = vl),
        (vl = null),
        s !== null && ((gl = null), d === null && (d = []), t !== null))
      )
        for (S = 0; S < s.length; S++) ((n = (0, s[S])(d)), n !== void 0 && t.finished.finally(n));
      ((Xn & 3) !== 0 && br(),
        Qn(e),
        (u = e.pendingLanes),
        (a & 261930) !== 0 && (u & 42) !== 0
          ? e === yr
            ? js++
            : ((js = 0), (yr = e))
          : ((js = 0), (yr = null)),
        As(0));
    }
  }
  function _0(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), ss(e)));
  }
  function br() {
    return (yl !== null && (yl.skipTransition(), (yl = null)), ff(), df(), hf(), mf());
  }
  function mf() {
    if (Wt !== 5) return !1;
    var t = Mn,
      e = of;
    of = 0;
    var n = Zl(Xn),
      a = lt.T,
      s = ht.p;
    try {
      ((ht.p = 32 > n ? 32 : n), (lt.T = null), (n = rf), (rf = null));
      var u = Mn,
        d = Xn;
      if (((Wt = 0), (Si = Mn = null), (Xn = 0), (_t & 6) !== 0)) throw Error(r(331));
      var g = _t;
      if (
        ((_t |= 4),
        x0(u.current),
        y0(u, u.current, d, n),
        (_t = g),
        As(0, !1),
        Ue && typeof Ue.onPostCommitFiberRoot == 'function')
      )
        try {
          Ue.onPostCommitFiberRoot(Xe, u);
        } catch {}
      return !0;
    } finally {
      ((ht.p = s), (lt.T = a), _0(t, e));
    }
  }
  function V0(t, e, n) {
    ((e = hn(n, e)),
      (e = Dc(t.stateNode, e, 2)),
      (t = Ma(t, e, 2)),
      t !== null && (Se(t, 2), Qn(t)));
  }
  function kt(t, e, n) {
    if (t.tag === 3) V0(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          V0(e, t, n);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof a.componentDidCatch == 'function' && (La === null || !La.has(a)))
          ) {
            ((t = hn(n, t)),
              (n = Op(2)),
              (a = Ma(e, n, 2)),
              a !== null && (Rp(n, a, e, t), Se(a, 2), Qn(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function pf(t, e, n) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new Hb();
      var s = new Set();
      a.set(e, s);
    } else ((s = a.get(e)), s === void 0 && ((s = new Set()), a.set(e, s)));
    s.has(n) || ((lf = !0), s.add(n), (t = Kb.bind(null, t, e, n)), e.then(t, t));
  }
  function Kb(t, e, n) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Zt === t &&
        (Ct & n) === n &&
        ((ee === 4 || (ee === 3 && (Ct & 62914560) === Ct && 300 > _e() - hr)) && (_t & 2) === 0
          ? bl(t, 0)
          : (dr |= n),
        pl === Ct && (pl = 0)),
      Qn(t));
  }
  function U0(t, e) {
    (e === 0 && (e = Re()), (t = si(t, e)), t !== null && (Se(t, e), Qn(t)));
  }
  function Pb(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), U0(t, n));
  }
  function Jb(t, e) {
    var n = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var a = t.stateNode,
          s = t.memoizedState;
        s !== null && (n = s.retryLane);
        break;
      case 19:
        a = t.stateNode;
        break;
      case 22:
        a = t.stateNode._retryCache;
        break;
      default:
        throw Error(r(314));
    }
    (a !== null && a.delete(e), U0(t, n));
  }
  function Fb(t, e) {
    return Rt(t, e);
  }
  var Sl = null,
    Tl = null,
    yf = !1,
    wr = !1,
    gf = !1,
    Ha = 0;
  function Qn(t) {
    (t !== Tl && t.next === null && (Tl === null ? (Sl = Tl = t) : (Tl = Tl.next = t)),
      (wr = !0),
      yf || ((yf = !0), Ib()));
  }
  function As(t, e) {
    if (!gf && wr) {
      gf = !0;
      do
        for (var n = !1, a = Sl; a !== null;) {
          if (t !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var d = a.suspendedLanes,
                g = a.pingedLanes;
              ((u = (1 << (31 - Oe(42 | t) + 1)) - 1),
                (u &= s & ~(d & ~g)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((n = !0), k0(a, u));
          } else
            ((u = Ct),
              (u = B(
                a,
                a === Zt ? u : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1
              )),
              (u & 3) === 0 || vt(a, u) || ((n = !0), k0(a, u)));
          a = a.next;
        }
      while (n);
      gf = !1;
    }
  }
  function $b() {
    L0();
  }
  function L0() {
    wr = yf = !1;
    var t = 0;
    Ha !== 0 && u2() && (t = Ha);
    for (var e = _e(), n = null, a = Sl; a !== null;) {
      var s = a.next,
        u = B0(a, e);
      (u === 0
        ? ((a.next = null), n === null ? (Sl = s) : (n.next = s), s === null && (Tl = n))
        : ((n = a), (t !== 0 || (u & 3) !== 0) && (wr = !0)),
        (a = s));
    }
    ((Wt !== 0 && Wt !== 5) || As(t), Ha !== 0 && (Ha = 0));
  }
  function B0(t, e) {
    for (
      var n = t.suspendedLanes,
        a = t.pingedLanes,
        s = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var d = 31 - Oe(u),
        g = 1 << d,
        S = s[d];
      (S === -1
        ? ((g & n) === 0 || (g & a) !== 0) && (s[d] = Pt(g, e))
        : S <= e && (t.expiredLanes |= g),
        (u &= ~g));
    }
    if (
      ((e = Zt),
      (n = Ct),
      (n = B(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (a = t.callbackNode),
      n === 0 || (t === e && (Ht === 2 || Ht === 9)) || t.cancelPendingCommit !== null)
    )
      return (a !== null && a !== null && Gl(a), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || vt(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((a !== null && Gl(a), Zl(n))) {
        case 2:
        case 8:
          n = qi;
          break;
        case 32:
          n = Ia;
          break;
        case 268435456:
          n = le;
          break;
        default:
          n = Ia;
      }
      return (
        (a = H0.bind(null, t)),
        (n = Rt(n, a)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      a !== null && a !== null && Gl(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function H0(t, e) {
    if (Wt !== 0 && Wt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (br() && t.callbackNode !== n) return null;
    var a = Ct;
    return (
      (a = B(t, t === Zt ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      a === 0
        ? null
        : (N0(t, a, e),
          B0(t, _e()),
          t.callbackNode != null && t.callbackNode === n ? H0.bind(null, t) : null)
    );
  }
  function k0(t, e) {
    if (br()) return null;
    N0(t, e, !0);
  }
  function Ib() {
    f2(function () {
      (_t & 6) !== 0 ? Rt(un, $b) : L0();
    });
  }
  function vf() {
    if (Ha === 0) {
      var t = di;
      (t === 0 && ((t = Wa), (Wa <<= 1), (Wa & 261888) === 0 && (Wa = 256)), (Ha = t));
    }
    return Ha;
  }
  function q0(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : go(t);
  }
  function Wb(t, e, n, a, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var u = q0((s[Ze] || null).action),
        d = a.submitter;
      d &&
        ((e = (e = d[Ze] || null) ? q0(e.formAction) : d.getAttribute('formAction')),
        e !== null && ((u = e), (d = null)));
      var g = new wo('action', 'action', null, a, s);
      t.push({
        event: g,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Ha !== 0) {
                  var S = new FormData(s, d);
                  jc(n, { pending: !0, data: S, method: s.method, action: u }, null, S);
                }
              } else
                typeof u == 'function' &&
                  (g.preventDefault(),
                  (S = new FormData(s, d)),
                  jc(n, { pending: !0, data: S, method: s.method, action: u }, u, S));
            },
            currentTarget: s,
          },
        ],
      });
    }
  }
  for (var xf = 0; xf < Gu.length; xf++) {
    var bf = Gu[xf],
      t2 = bf.toLowerCase(),
      e2 = bf[0].toUpperCase() + bf.slice(1);
    jn(t2, 'on' + e2);
  }
  (jn(hm, 'onAnimationEnd'),
    jn(mm, 'onAnimationIteration'),
    jn(pm, 'onAnimationStart'),
    jn('dblclick', 'onDoubleClick'),
    jn('focusin', 'onFocus'),
    jn('focusout', 'onBlur'),
    jn(cb, 'onTransitionRun'),
    jn(fb, 'onTransitionStart'),
    jn(db, 'onTransitionCancel'),
    jn(ym, 'onTransitionEnd'),
    Qi('onMouseEnter', ['mouseout', 'mouseover']),
    Qi('onMouseLeave', ['mouseout', 'mouseover']),
    Qi('onPointerEnter', ['pointerout', 'pointerover']),
    Qi('onPointerLeave', ['pointerout', 'pointerover']),
    ai('onChange', 'change click focusin focusout input keydown keyup selectionchange'.split(' ')),
    ai(
      'onSelect',
      'focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange'.split(
        ' '
      )
    ),
    ai('onBeforeInput', ['compositionend', 'keypress', 'textInput', 'paste']),
    ai('onCompositionEnd', 'compositionend focusout keydown keypress keyup mousedown'.split(' ')),
    ai(
      'onCompositionStart',
      'compositionstart focusout keydown keypress keyup mousedown'.split(' ')
    ),
    ai(
      'onCompositionUpdate',
      'compositionupdate focusout keydown keypress keyup mousedown'.split(' ')
    ));
  var Es =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    n2 = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat(Es)
    );
  function Y0(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var a = t[n],
        s = a.event;
      a = a.listeners;
      t: {
        var u = void 0;
        if (e)
          for (var d = a.length - 1; 0 <= d; d--) {
            var g = a[d],
              S = g.instance,
              O = g.currentTarget;
            if (((g = g.listener), S !== u && s.isPropagationStopped())) break t;
            ((u = g), (s.currentTarget = O));
            try {
              u(s);
            } catch (U) {
              No(U);
            }
            ((s.currentTarget = null), (u = S));
          }
        else
          for (d = 0; d < a.length; d++) {
            if (
              ((g = a[d]),
              (S = g.instance),
              (O = g.currentTarget),
              (g = g.listener),
              S !== u && s.isPropagationStopped())
            )
              break t;
            ((u = g), (s.currentTarget = O));
            try {
              u(s);
            } catch (U) {
              No(U);
            }
            ((s.currentTarget = null), (u = S));
          }
      }
    }
  }
  function jt(t, e) {
    var n = e[Eh];
    n === void 0 && (n = e[Eh] = new Set());
    var a = t + '__bubble';
    n.has(a) || (G0(e, t, 2, !1), n.add(a));
  }
  function wf(t, e, n) {
    var a = 0;
    (e && (a |= 4), G0(n, t, a, e));
  }
  var Sr = '_reactListening' + Math.random().toString(36).slice(2);
  function Sf(t) {
    if (!t[Sr]) {
      ((t[Sr] = !0),
        Dh.forEach(function (n) {
          n !== 'selectionchange' && (n2.has(n) || wf(n, !1, t), wf(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[Sr] || ((e[Sr] = !0), wf('selectionchange', !1, e));
    }
  }
  function G0(t, e, n, a) {
    switch (Ry(e)) {
      case 2:
        var s = P2;
        break;
      case 8:
        s = J2;
        break;
      default:
        s = Yf;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !Mu || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      a
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function Tf(t, e, n, a, s) {
    var u = a;
    if ((e & 1) === 0 && (e & 2) === 0 && a !== null)
      t: for (;;) {
        if (a === null) return;
        var d = a.tag;
        if (d === 3 || d === 4) {
          var g = a.stateNode.containerInfo;
          if (g === s) break;
          if (d === 4)
            for (d = a.return; d !== null;) {
              var S = d.tag;
              if ((S === 3 || S === 4) && d.stateNode.containerInfo === s) return;
              d = d.return;
            }
          for (; g !== null;) {
            if (((d = ni(g)), d === null)) return;
            if (((S = d.tag), S === 5 || S === 6 || S === 26 || S === 27)) {
              a = u = d;
              continue t;
            }
            g = g.parentNode;
          }
        }
        a = a.return;
      }
    Gh(function () {
      var O = u,
        U = Eu(n),
        q = [];
      t: {
        var M = gm.get(t);
        if (M !== void 0) {
          var _ = wo,
            I = t;
          switch (t) {
            case 'keypress':
              if (xo(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              _ = kx;
              break;
            case 'focusin':
              ((I = 'focus'), (_ = zu));
              break;
            case 'focusout':
              ((I = 'blur'), (_ = zu));
              break;
            case 'beforeblur':
            case 'afterblur':
              _ = zu;
              break;
            case 'click':
              if (n.button === 2) break t;
            case 'auxclick':
            case 'dblclick':
            case 'mousedown':
            case 'mousemove':
            case 'mouseup':
            case 'mouseout':
            case 'mouseover':
            case 'contextmenu':
              _ = Zh;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              _ = Cx;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              _ = Qx;
              break;
            case hm:
            case mm:
            case pm:
              _ = Ox;
              break;
            case ym:
              _ = Kx;
              break;
            case 'scroll':
            case 'scrollend':
              _ = Ax;
              break;
            case 'wheel':
              _ = Jx;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              _ = zx;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              _ = Ph;
              break;
            case 'submit':
              _ = Gx;
              break;
            case 'toggle':
            case 'beforetoggle':
              _ = $x;
          }
          var at = (e & 4) !== 0,
            bt = !at && (t === 'scroll' || t === 'scrollend'),
            D = at ? (M !== null ? M + 'Capture' : null) : M;
          at = [];
          for (var A = O, z; A !== null;) {
            var k = A;
            if (
              ((z = k.stateNode),
              (k = k.tag),
              (k !== 5 && k !== 26 && k !== 27) ||
                z === null ||
                D === null ||
                ((k = Jl(A, D)), k != null && at.push(Cs(A, k, z))),
              bt)
            )
              break;
            A = A.return;
          }
          0 < at.length && ((M = new _(M, I, null, n, U)), q.push({ event: M, listeners: at }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((_ = t === 'mouseover' || t === 'pointerover'),
            (M = t === 'mouseout' || t === 'pointerout'),
            _ && n !== Au && (I = n.relatedTarget || n.fromElement) && (ni(I) || I[Yi]))
          )
            break t;
          (M || _) &&
            ((I =
              U.window === U
                ? U
                : (_ = U.ownerDocument)
                  ? _.defaultView || _.parentWindow
                  : window),
            M
              ? ((_ = n.relatedTarget || n.toElement),
                (M = O),
                (_ = _ ? ni(_) : null),
                _ !== null &&
                  ((bt = m(_)), (at = _.tag), _ !== bt || (at !== 5 && at !== 27 && at !== 6)) &&
                  (_ = null))
              : ((M = null), (_ = O)),
            M !== _ &&
              ((at = Zh),
              (k = 'onMouseLeave'),
              (D = 'onMouseEnter'),
              (A = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                ((at = Ph), (k = 'onPointerLeave'), (D = 'onPointerEnter'), (A = 'pointer')),
              (bt = M == null ? I : Pl(M)),
              (z = _ == null ? I : Pl(_)),
              (I = new at(k, A + 'leave', M, n, U)),
              (I.target = bt),
              (I.relatedTarget = z),
              (k = null),
              ni(U) === O &&
                ((at = new at(D, A + 'enter', _, n, U)),
                (at.target = z),
                (at.relatedTarget = bt),
                (k = at)),
              (bt = k),
              (at = M && _ ? W(M, _, a2) : null),
              M !== null && X0(q, I, M, at, !1),
              _ !== null && bt !== null && X0(q, bt, _, at, !0)));
        }
        t: {
          if (
            ((M = O ? Pl(O) : window),
            (_ = M.nodeName && M.nodeName.toLowerCase()),
            _ === 'select' || (_ === 'input' && M.type === 'file'))
          )
            var et = nm;
          else if (tm(M))
            if (am) et = ob;
            else {
              et = lb;
              var Mt = ib;
            }
          else
            ((_ = M.nodeName),
              !_ || _.toLowerCase() !== 'input' || (M.type !== 'checkbox' && M.type !== 'radio')
                ? O && ju(O.elementType) && (et = nm)
                : (et = sb));
          if (et && (et = et(t, O))) {
            em(q, et, n, U);
            break t;
          }
          Mt && Mt(t, M, O);
        }
        switch (((Mt = O ? Pl(O) : window), t)) {
          case 'focusin':
            (tm(Mt) || Mt.contentEditable === 'true') && (($i = Mt), (ku = O), (as = null));
            break;
          case 'focusout':
            as = ku = $i = null;
            break;
          case 'mousedown':
            qu = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((qu = !1), fm(q, n, U));
            break;
          case 'selectionchange':
            if (ub) break;
          case 'keydown':
          case 'keyup':
            fm(q, n, U);
        }
        var ut;
        if (Vu)
          t: {
            switch (t) {
              case 'compositionstart':
                var mt = 'onCompositionStart';
                break t;
              case 'compositionend':
                mt = 'onCompositionEnd';
                break t;
              case 'compositionupdate':
                mt = 'onCompositionUpdate';
                break t;
            }
            mt = void 0;
          }
        else
          Fi
            ? Ih(t, n) && (mt = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (mt = 'onCompositionStart');
        (mt &&
          (Jh &&
            n.locale !== 'ko' &&
            (Fi || mt !== 'onCompositionStart'
              ? mt === 'onCompositionEnd' && Fi && (ut = Xh())
              : ((ba = U), (Du = 'value' in ba ? ba.value : ba.textContent), (Fi = !0))),
          (Mt = Tr(O, mt)),
          0 < Mt.length &&
            ((mt = new Kh(mt, t, null, n, U)),
            q.push({ event: mt, listeners: Mt }),
            ut ? (mt.data = ut) : ((ut = Wh(n)), ut !== null && (mt.data = ut)))),
          (ut = Wx ? tb(t, n) : eb(t, n)) &&
            ((mt = Tr(O, 'onBeforeInput')),
            0 < mt.length &&
              ((Mt = new Kh('onBeforeInput', 'beforeinput', null, n, U)),
              q.push({ event: Mt, listeners: mt }),
              (Mt.data = ut))),
          Wb(q, t, O, n, U));
      }
      Y0(q, e);
    });
  }
  function Cs(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function Tr(t, e) {
    for (var n = e + 'Capture', a = []; t !== null;) {
      var s = t,
        u = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          u === null ||
          ((s = Jl(t, n)),
          s != null && a.unshift(Cs(t, s, u)),
          (s = Jl(t, e)),
          s != null && a.push(Cs(t, s, u))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function a2(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function X0(t, e, n, a, s) {
    for (var u = e._reactName, d = []; n !== null && n !== a;) {
      var g = n,
        S = g.alternate,
        O = g.stateNode;
      if (((g = g.tag), S !== null && S === a)) break;
      ((g !== 5 && g !== 26 && g !== 27) ||
        O === null ||
        ((S = O),
        s
          ? ((O = Jl(n, u)), O != null && d.unshift(Cs(n, O, S)))
          : s || ((O = Jl(n, u)), O != null && d.push(Cs(n, O, S)))),
        (n = n.return));
    }
    d.length !== 0 && t.push({ event: e, listeners: d });
  }
  var i2 = /\r\n?/g,
    l2 = /\u0000|\uFFFD/g;
  function Q0(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        i2,
        `
`
      )
      .replace(l2, '');
  }
  function Z0(t, e) {
    return ((e = Q0(e)), Q0(t) === e);
  }
  function qt(t, e, n, a, s, u) {
    switch (n) {
      case 'children':
        if (typeof a == 'string') e === 'body' || (e === 'textarea' && a === '') || Ki(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') e !== 'body' && Ki(t, '' + a);
        else return;
        break;
      case 'className':
        yo(t, 'class', a);
        break;
      case 'tabIndex':
        yo(t, 'tabindex', a);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        yo(t, n, a);
        break;
      case 'style':
        qh(t, a, u);
        return;
      case 'data':
        if (e !== 'object') {
          yo(t, 'data', a);
          break;
        }
      case 'src':
      case 'href':
        if (a === '' && (e !== 'a' || n !== 'href')) {
          t.removeAttribute(n);
          break;
        }
        if (a == null || typeof a == 'function' || typeof a == 'symbol' || typeof a == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((a = go(a)), t.setAttribute(n, a));
        break;
      case 'action':
      case 'formAction':
        if (typeof a == 'function') {
          t.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == 'function' &&
            (n === 'formAction'
              ? (e !== 'input' && qt(t, e, 'name', s.name, s, null),
                qt(t, e, 'formEncType', s.formEncType, s, null),
                qt(t, e, 'formMethod', s.formMethod, s, null),
                qt(t, e, 'formTarget', s.formTarget, s, null))
              : (qt(t, e, 'encType', s.encType, s, null),
                qt(t, e, 'method', s.method, s, null),
                qt(t, e, 'target', s.target, s, null)));
        if (a == null || typeof a == 'symbol' || typeof a == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((a = go(a)), t.setAttribute(n, a));
        break;
      case 'onClick':
        a != null && (t.onclick = Vn);
        return;
      case 'onScroll':
        a != null && jt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && jt('scrollend', t);
        return;
      case 'dangerouslySetInnerHTML':
        if (a != null) {
          if (typeof a != 'object' || !('__html' in a)) throw Error(r(61));
          if (((n = a.__html), n != null)) {
            if (s.children != null) throw Error(r(60));
            (u != null ? u.__html : void 0) !== n && (t.innerHTML = n);
          }
        }
        break;
      case 'multiple':
        t.multiple = a && typeof a != 'function' && typeof a != 'symbol';
        break;
      case 'muted':
        t.muted = a && typeof a != 'function' && typeof a != 'symbol';
        break;
      case 'suppressContentEditableWarning':
      case 'suppressHydrationWarning':
      case 'defaultValue':
      case 'defaultChecked':
      case 'innerHTML':
      case 'ref':
        break;
      case 'autoFocus':
        break;
      case 'xlinkHref':
        if (a == null || typeof a == 'function' || typeof a == 'boolean' || typeof a == 'symbol') {
          t.removeAttribute('xlink:href');
          break;
        }
        ((n = go(a)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
        break;
      case 'contentEditable':
      case 'spellCheck':
      case 'draggable':
      case 'value':
      case 'autoReverse':
      case 'externalResourcesRequired':
      case 'focusable':
      case 'preserveAlpha':
        a != null && typeof a != 'function' && typeof a != 'symbol'
          ? t.setAttribute(n, a)
          : t.removeAttribute(n);
        break;
      case 'inert':
      case 'allowFullScreen':
      case 'async':
      case 'autoPlay':
      case 'controls':
      case 'credentialless':
      case 'default':
      case 'defer':
      case 'disabled':
      case 'disablePictureInPicture':
      case 'disableRemotePlayback':
      case 'formNoValidate':
      case 'hidden':
      case 'loop':
      case 'noModule':
      case 'noValidate':
      case 'open':
      case 'playsInline':
      case 'readOnly':
      case 'required':
      case 'reversed':
      case 'scoped':
      case 'seamless':
      case 'itemScope':
        a && typeof a != 'function' && typeof a != 'symbol'
          ? t.setAttribute(n, '')
          : t.removeAttribute(n);
        break;
      case 'capture':
      case 'download':
        a === !0
          ? t.setAttribute(n, '')
          : a !== !1 && a != null && typeof a != 'function' && typeof a != 'symbol'
            ? t.setAttribute(n, a)
            : t.removeAttribute(n);
        break;
      case 'cols':
      case 'rows':
      case 'size':
      case 'span':
        a != null && typeof a != 'function' && typeof a != 'symbol' && !isNaN(a) && 1 <= a
          ? t.setAttribute(n, a)
          : t.removeAttribute(n);
        break;
      case 'rowSpan':
      case 'start':
        a == null || typeof a == 'function' || typeof a == 'symbol' || isNaN(a)
          ? t.removeAttribute(n)
          : t.setAttribute(n, a);
        break;
      case 'popover':
        (jt('beforetoggle', t), jt('toggle', t), po(t, 'popover', a));
        break;
      case 'xlinkActuate':
        na(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', a);
        break;
      case 'xlinkArcrole':
        na(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', a);
        break;
      case 'xlinkRole':
        na(t, 'http://www.w3.org/1999/xlink', 'xlink:role', a);
        break;
      case 'xlinkShow':
        na(t, 'http://www.w3.org/1999/xlink', 'xlink:show', a);
        break;
      case 'xlinkTitle':
        na(t, 'http://www.w3.org/1999/xlink', 'xlink:title', a);
        break;
      case 'xlinkType':
        na(t, 'http://www.w3.org/1999/xlink', 'xlink:type', a);
        break;
      case 'xmlBase':
        na(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', a);
        break;
      case 'xmlLang':
        na(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', a);
        break;
      case 'xmlSpace':
        na(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', a);
        break;
      case 'is':
        po(t, 'is', a);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = Nx.get(n) || n), po(t, n, a));
        else return;
    }
    zt = !0;
  }
  function Nf(t, e, n, a, s, u) {
    switch (n) {
      case 'style':
        qh(t, a, u);
        return;
      case 'dangerouslySetInnerHTML':
        if (a != null) {
          if (typeof a != 'object' || !('__html' in a)) throw Error(r(61));
          if (((n = a.__html), n != null)) {
            if (s.children != null) throw Error(r(60));
            (u != null ? u.__html : void 0) !== n && (t.innerHTML = n);
          }
        }
        break;
      case 'children':
        if (typeof a == 'string') Ki(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') Ki(t, '' + a);
        else return;
        break;
      case 'onScroll':
        a != null && jt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && jt('scrollend', t);
        return;
      case 'onClick':
        a != null && (t.onclick = Vn);
        return;
      case 'suppressContentEditableWarning':
      case 'suppressHydrationWarning':
      case 'innerHTML':
      case 'ref':
        return;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!Oh.hasOwnProperty(n))
          t: {
            if (
              n[0] === 'o' &&
              n[1] === 'n' &&
              ((s = n.endsWith('Capture')),
              (u = n.slice(2, s ? n.length - 7 : void 0)),
              (e = t[Ze] || null),
              (e = e != null ? e[n] : null),
              typeof e == 'function' && t.removeEventListener(u, e, s),
              typeof a == 'function')
            ) {
              (typeof e != 'function' &&
                e !== null &&
                (n in t ? (t[n] = null) : t.hasAttribute(n) && t.removeAttribute(n)),
                t.addEventListener(u, a, s));
              break t;
            }
            ((zt = !0), n in t ? (t[n] = a) : a === !0 ? t.setAttribute(n, '') : po(t, n, a));
          }
        return;
    }
    zt = !0;
  }
  function Ee(t, e, n) {
    switch (e) {
      case 'div':
      case 'span':
      case 'svg':
      case 'path':
      case 'a':
      case 'g':
      case 'p':
      case 'li':
        break;
      case 'img':
        (jt('error', t), jt('load', t));
        var a = !1,
          s = !1,
          u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var d = n[u];
            if (d != null)
              switch (u) {
                case 'src':
                  a = !0;
                  break;
                case 'srcSet':
                  s = !0;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  throw Error(r(137, e));
                default:
                  qt(t, e, u, d, n, null);
              }
          }
        (s && qt(t, e, 'srcSet', n.srcSet, n, null), a && qt(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        jt('invalid', t);
        var g = (u = d = s = null),
          S = null,
          O = null;
        for (a in n)
          if (n.hasOwnProperty(a)) {
            var U = n[a];
            if (U != null)
              switch (a) {
                case 'name':
                  s = U;
                  break;
                case 'type':
                  d = U;
                  break;
                case 'checked':
                  S = U;
                  break;
                case 'defaultChecked':
                  O = U;
                  break;
                case 'value':
                  u = U;
                  break;
                case 'defaultValue':
                  g = U;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  if (U != null) throw Error(r(137, e));
                  break;
                default:
                  qt(t, e, a, U, n, null);
              }
          }
        Lh(t, u, g, S, O, d, s, !1);
        return;
      case 'select':
        (jt('invalid', t), (a = d = u = null));
        for (s in n)
          if (n.hasOwnProperty(s) && ((g = n[s]), g != null))
            switch (s) {
              case 'value':
                u = g;
                break;
              case 'defaultValue':
                d = g;
                break;
              case 'multiple':
                a = g;
              default:
                qt(t, e, s, g, n, null);
            }
        ((e = u),
          (n = d),
          (t.multiple = !!a),
          e != null ? Zi(t, !!a, e, !1) : n != null && Zi(t, !!a, n, !0));
        return;
      case 'textarea':
        (jt('invalid', t), (u = s = a = null));
        for (d in n)
          if (n.hasOwnProperty(d) && ((g = n[d]), g != null))
            switch (d) {
              case 'value':
                a = g;
                break;
              case 'defaultValue':
                s = g;
                break;
              case 'children':
                u = g;
                break;
              case 'dangerouslySetInnerHTML':
                if (g != null) throw Error(r(91));
                break;
              default:
                qt(t, e, d, g, n, null);
            }
        Hh(t, a, s, u);
        return;
      case 'option':
        for (S in n)
          if (n.hasOwnProperty(S) && ((a = n[S]), a != null))
            switch (S) {
              case 'selected':
                t.selected = a && typeof a != 'function' && typeof a != 'symbol';
                break;
              default:
                qt(t, e, S, a, n, null);
            }
        return;
      case 'dialog':
        (jt('beforetoggle', t), jt('toggle', t), jt('cancel', t), jt('close', t));
        break;
      case 'iframe':
      case 'object':
        jt('load', t);
        break;
      case 'video':
      case 'audio':
        for (a = 0; a < Es.length; a++) jt(Es[a], t);
        break;
      case 'image':
        (jt('error', t), jt('load', t));
        break;
      case 'details':
        jt('toggle', t);
        break;
      case 'embed':
      case 'source':
      case 'link':
        (jt('error', t), jt('load', t));
      case 'area':
      case 'base':
      case 'br':
      case 'col':
      case 'hr':
      case 'keygen':
      case 'meta':
      case 'param':
      case 'track':
      case 'wbr':
      case 'menuitem':
        for (O in n)
          if (n.hasOwnProperty(O) && ((a = n[O]), a != null))
            switch (O) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                throw Error(r(137, e));
              default:
                qt(t, e, O, a, n, null);
            }
        return;
      default:
        if (ju(e)) {
          for (U in n)
            n.hasOwnProperty(U) && ((a = n[U]), a !== void 0 && Nf(t, e, U, a, n, void 0));
          return;
        }
    }
    for (g in n) n.hasOwnProperty(g) && ((a = n[g]), a != null && qt(t, e, g, a, n, null));
  }
  var s2 = {};
  function o2(t, e, n, a) {
    switch (e) {
      case 'div':
      case 'span':
      case 'svg':
      case 'path':
      case 'a':
      case 'g':
      case 'p':
      case 'li':
        break;
      case 'input':
        var s = null,
          u = null,
          d = null,
          g = null,
          S = null,
          O = null,
          U = null;
        for (_ in n) {
          var q = n[_];
          if (n.hasOwnProperty(_) && q != null)
            switch (_) {
              case 'checked':
                break;
              case 'value':
                break;
              case 'defaultValue':
                S = q;
              default:
                a.hasOwnProperty(_) || qt(t, e, _, null, a, q);
            }
        }
        for (var M in a) {
          var _ = a[M];
          if (((q = n[M]), a.hasOwnProperty(M) && (_ != null || q != null)))
            switch (M) {
              case 'type':
                (_ !== q && (zt = !0), (u = _));
                break;
              case 'name':
                (_ !== q && (zt = !0), (s = _));
                break;
              case 'checked':
                (_ !== q && (zt = !0), (O = _));
                break;
              case 'defaultChecked':
                (_ !== q && (zt = !0), (U = _));
                break;
              case 'value':
                (_ !== q && (zt = !0), (d = _));
                break;
              case 'defaultValue':
                (_ !== q && (zt = !0), (g = _));
                break;
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (_ != null) throw Error(r(137, e));
                break;
              default:
                _ !== q && qt(t, e, M, _, a, q);
            }
        }
        Tu(t, d, g, S, O, U, u, s);
        return;
      case 'select':
        _ = d = g = M = null;
        for (u in n)
          if (((S = n[u]), n.hasOwnProperty(u) && S != null))
            switch (u) {
              case 'value':
                break;
              case 'multiple':
                _ = S;
              default:
                a.hasOwnProperty(u) || qt(t, e, u, null, a, S);
            }
        for (s in a)
          if (((u = a[s]), (S = n[s]), a.hasOwnProperty(s) && (u != null || S != null)))
            switch (s) {
              case 'value':
                (u !== S && (zt = !0), (M = u));
                break;
              case 'defaultValue':
                (u !== S && (zt = !0), (g = u));
                break;
              case 'multiple':
                (u !== S && (zt = !0), (d = u));
              default:
                u !== S && qt(t, e, s, u, a, S);
            }
        ((e = g),
          (n = d),
          (a = _),
          M != null
            ? Zi(t, !!n, M, !1)
            : !!a != !!n && (e != null ? Zi(t, !!n, e, !0) : Zi(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        _ = M = null;
        for (g in n)
          if (((s = n[g]), n.hasOwnProperty(g) && s != null && !a.hasOwnProperty(g)))
            switch (g) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                qt(t, e, g, null, a, s);
            }
        for (d in a)
          if (((s = a[d]), (u = n[d]), a.hasOwnProperty(d) && (s != null || u != null)))
            switch (d) {
              case 'value':
                (s !== u && (zt = !0), (M = s));
                break;
              case 'defaultValue':
                (s !== u && (zt = !0), (_ = s));
                break;
              case 'children':
                break;
              case 'dangerouslySetInnerHTML':
                if (s != null) throw Error(r(91));
                break;
              default:
                s !== u && qt(t, e, d, s, a, u);
            }
        Bh(t, M, _);
        return;
      case 'option':
        for (var I in n)
          if (((M = n[I]), n.hasOwnProperty(I) && M != null && !a.hasOwnProperty(I)))
            switch (I) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                qt(t, e, I, null, a, M);
            }
        for (S in a)
          if (((M = a[S]), (_ = n[S]), a.hasOwnProperty(S) && M !== _ && (M != null || _ != null)))
            switch (S) {
              case 'selected':
                (M !== _ && (zt = !0),
                  (t.selected = M && typeof M != 'function' && typeof M != 'symbol'));
                break;
              default:
                qt(t, e, S, M, a, _);
            }
        return;
      case 'img':
      case 'link':
      case 'area':
      case 'base':
      case 'br':
      case 'col':
      case 'embed':
      case 'hr':
      case 'keygen':
      case 'meta':
      case 'param':
      case 'source':
      case 'track':
      case 'wbr':
      case 'menuitem':
        for (var at in n)
          ((M = n[at]),
            n.hasOwnProperty(at) && M != null && !a.hasOwnProperty(at) && qt(t, e, at, null, a, M));
        for (O in a)
          if (((M = a[O]), (_ = n[O]), a.hasOwnProperty(O) && M !== _ && (M != null || _ != null)))
            switch (O) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (M != null) throw Error(r(137, e));
                break;
              default:
                qt(t, e, O, M, a, _);
            }
        return;
      default:
        if (ju(e)) {
          for (var bt in n)
            ((M = n[bt]),
              n.hasOwnProperty(bt) &&
                M !== void 0 &&
                !a.hasOwnProperty(bt) &&
                Nf(t, e, bt, void 0, a, M));
          for (U in a)
            ((M = a[U]),
              (_ = n[U]),
              !a.hasOwnProperty(U) ||
                M === _ ||
                (M === void 0 && _ === void 0) ||
                Nf(t, e, U, M, a, _));
          return;
        }
    }
    for (var D in n)
      ((M = n[D]),
        n.hasOwnProperty(D) && M != null && !a.hasOwnProperty(D) && qt(t, e, D, null, a, M));
    for (q in a)
      ((M = a[q]),
        (_ = n[q]),
        !a.hasOwnProperty(q) || M === _ || (M == null && _ == null) || qt(t, e, q, M, a, _));
  }
  function K0(t) {
    switch (t) {
      case 'css':
      case 'script':
      case 'font':
      case 'img':
      case 'image':
      case 'input':
      case 'link':
        return !0;
      default:
        return !1;
    }
  }
  function r2() {
    if (typeof performance.getEntriesByType == 'function') {
      for (
        var t = 0, e = 0, n = performance.getEntriesByType('resource'), a = 0;
        a < n.length;
        a++
      ) {
        var s = n[a],
          u = s.transferSize,
          d = s.initiatorType,
          g = s.duration;
        if (u && g && K0(d)) {
          for (d = 0, g = s.responseEnd, a += 1; a < n.length; a++) {
            var S = n[a],
              O = S.startTime;
            if (O > g) break;
            var U = S.transferSize,
              q = S.initiatorType;
            U && K0(q) && ((S = S.responseEnd), (d += U * (S < g ? 1 : (g - O) / (S - O))));
          }
          if ((--a, (e += (8 * (u + d)) / (s.duration / 1e3)), t++, 10 < t)) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && ((t = navigator.connection.downlink), typeof t == 'number')
      ? t
      : 5;
  }
  var jf = null,
    Af = null;
  function Ms(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function P0(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function J0(t, e) {
    if (t === 0)
      switch (e) {
        case 'svg':
          return 1;
        case 'math':
          return 2;
        default:
          return 0;
      }
    return t === 1 && e === 'foreignObject' ? 0 : t;
  }
  function F0(t, e, n, a) {
    return ((n = Ms(n).createElement(t)), (n[oe] = a), (n[Ze] = e), Ee(n, t, e), ye(n), n);
  }
  function Ef(t, e) {
    return (
      t === 'textarea' ||
      t === 'noscript' ||
      typeof e.children == 'string' ||
      typeof e.children == 'number' ||
      typeof e.children == 'bigint' ||
      (typeof e.dangerouslySetInnerHTML == 'object' &&
        e.dangerouslySetInnerHTML !== null &&
        e.dangerouslySetInnerHTML.__html != null)
    );
  }
  var Cf = null;
  function u2() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === Cf ? !1 : ((Cf = t), !0)) : ((Cf = null), !1);
  }
  var Mf = typeof setTimeout == 'function' ? setTimeout : void 0,
    c2 = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    $0 = typeof Promise == 'function' ? Promise : void 0,
    I0 = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : Mf,
    f2 =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof $0 < 'u'
          ? function (t) {
              return $0.resolve(null).then(t).catch(d2);
            }
          : Mf;
  function d2(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function ka(t) {
    return t === 'head';
  }
  function W0(t, e) {
    var n = e,
      a = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (a === 0) {
            (t.removeChild(s), Dl(e));
            return;
          }
          a--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') a++;
        else if (n === 'html') Lf(t.ownerDocument.documentElement);
        else if (n === 'head') {
          ((n = t.ownerDocument.head), Lf(n));
          for (var u = n.firstChild; u;) {
            var d = u.nextSibling,
              g = u.nodeName;
            (u[Kl] ||
              g === 'SCRIPT' ||
              g === 'STYLE' ||
              (g === 'LINK' && u.rel.toLowerCase() === 'stylesheet') ||
              n.removeChild(u),
              (u = d));
          }
        } else n === 'body' && Lf(t.ownerDocument.body);
      n = s;
    } while (n);
    Dl(e);
  }
  function ty(t, e) {
    var n = t;
    t = 0;
    do {
      var a = n.nextSibling;
      if (
        (n.nodeType === 1
          ? e
            ? ((n._stashedDisplay = n.style.display), (n.style.display = 'none'))
            : ((n.style.display = n._stashedDisplay || ''),
              n.getAttribute('style') === '' && n.removeAttribute('style'))
          : n.nodeType === 3 &&
            (e
              ? ((n._stashedText = n.nodeValue), (n.nodeValue = ''))
              : (n.nodeValue = n._stashedText || '')),
        a && a.nodeType === 8)
      )
        if (((n = a.data), n === '/$')) {
          if (t === 0) break;
          t--;
        } else (n !== '$' && n !== '$?' && n !== '$~' && n !== '$!') || t++;
      n = a;
    } while (n);
  }
  function ey(t, e, n) {
    if (
      ((e = CSS.escape(e) !== e ? 'r-' + btoa(e).replace(/=/g, '') : e),
      (t.style.viewTransitionName = e),
      n != null && (t.style.viewTransitionClass = n),
      (n = getComputedStyle(t)),
      n.display === 'inline')
    ) {
      if (((e = t.getClientRects()), e.length === 1)) var a = 1;
      else
        for (var s = (a = 0); s < e.length; s++) {
          var u = e[s];
          0 < u.width && 0 < u.height && a++;
        }
      a === 1 &&
        ((t = t.style),
        (t.display = e.length === 1 ? 'inline-block' : 'block'),
        (t.marginTop = '-' + n.paddingTop),
        (t.marginBottom = '-' + n.paddingBottom));
    }
  }
  function ny(t, e) {
    ((t = t.style), (e = e.style));
    var n =
      e != null
        ? e.hasOwnProperty('viewTransitionName')
          ? e.viewTransitionName
          : e.hasOwnProperty('view-transition-name')
            ? e['view-transition-name']
            : null
        : null;
    ((t.viewTransitionName = n == null || typeof n == 'boolean' ? '' : ('' + n).trim()),
      (n =
        e != null
          ? e.hasOwnProperty('viewTransitionClass')
            ? e.viewTransitionClass
            : e.hasOwnProperty('view-transition-class')
              ? e['view-transition-class']
              : null
          : null),
      (t.viewTransitionClass = n == null || typeof n == 'boolean' ? '' : ('' + n).trim()),
      t.display === 'inline-block' &&
        (e == null
          ? (t.display = t.margin = '')
          : ((n = e.display),
            (t.display = n == null || typeof n == 'boolean' ? '' : n),
            (n = e.margin),
            n != null
              ? (t.margin = n)
              : ((n = e.hasOwnProperty('marginTop') ? e.marginTop : e['margin-top']),
                (t.marginTop = n == null || typeof n == 'boolean' ? '' : n),
                (e = e.hasOwnProperty('marginBottom') ? e.marginBottom : e['margin-bottom']),
                (t.marginBottom = e == null || typeof e == 'boolean' ? '' : e)))));
  }
  function h2(t, e, n) {
    return (
      (n = n.ownerDocument.defaultView),
      {
        rect: t,
        abs: e.position === 'absolute' || e.position === 'fixed',
        clip:
          e.clipPath !== 'none' ||
          e.overflow !== 'visible' ||
          e.filter !== 'none' ||
          e.mask !== 'none' ||
          e.mask !== 'none' ||
          e.borderRadius !== '0px',
        view: 0 <= t.bottom && 0 <= t.right && t.top <= n.innerHeight && t.left <= n.innerWidth,
      }
    );
  }
  function Df(t) {
    var e = t.getBoundingClientRect(),
      n = getComputedStyle(t);
    return h2(e, n, t);
  }
  function m2(t) {
    return t.documentElement.clientHeight;
  }
  function p2(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function y2(t, e, n, a, s, u, d, g, S) {
    var O = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var U = O.startViewTransition({
        update: function () {
          var M = O.defaultView,
            _ = M.navigation && M.navigation.transition,
            I = O.fonts.status;
          a();
          var at = [];
          if (
            (I === 'loaded' && (m2(O), O.fonts.status === 'loading' && at.push(O.fonts.ready)),
            (I = at.length),
            t !== null)
          )
            for (var bt = t.suspenseyImages, D = 0, A = 0; A < bt.length; A++) {
              var z = bt[A];
              if (!z.complete) {
                var k = z.getBoundingClientRect();
                if (0 < k.bottom && 0 < k.right && k.top < M.innerHeight && k.left < M.innerWidth) {
                  if (((D += Ty(z)), D > Ar)) {
                    at.length = I;
                    break;
                  }
                  ((z = new Promise(p2.bind(z))), at.push(z));
                }
              }
            }
          if (0 < at.length)
            return (
              (M = Promise.race([
                Promise.all(at),
                new Promise(function (et) {
                  return setTimeout(et, 500);
                }),
              ]).then(s, s)),
              (_ ? Promise.allSettled([_.finished, M]) : M).then(u, u)
            );
          if ((s(), _)) return _.finished.then(u, u);
          u();
        },
        types: n,
      });
      O.__reactViewTransition = U;
      var q = [];
      return (
        U.ready.then(
          function () {
            for (
              var M = O.documentElement.getAnimations({ subtree: !0 }), _ = 0;
              _ < M.length;
              _++
            ) {
              var I = M[_],
                at = I.effect,
                bt = at.pseudoElement;
              if (bt != null && bt.startsWith('::view-transition')) {
                (q.push(I), (I = at.getKeyframes()));
                for (var D = (bt = void 0), A = !0, z = 0; z < I.length; z++) {
                  var k = I[z],
                    et = k.width;
                  if (bt === void 0) bt = et;
                  else if (bt !== et) {
                    A = !1;
                    break;
                  }
                  if (((et = k.height), D === void 0)) D = et;
                  else if (D !== et) {
                    A = !1;
                    break;
                  }
                  (delete k.width, delete k.height, k.transform === 'none' && delete k.transform);
                }
                A &&
                  bt !== void 0 &&
                  D !== void 0 &&
                  (at.setKeyframes(I),
                  (A = getComputedStyle(at.target, at.pseudoElement)),
                  A.width !== bt || A.height !== D) &&
                  ((A = I[0]),
                  (A.width = bt),
                  (A.height = D),
                  (A = I[I.length - 1]),
                  (A.width = bt),
                  (A.height = D),
                  at.setKeyframes(I));
              }
            }
            d();
          },
          function (M) {
            O.__reactViewTransition === U && (O.__reactViewTransition = null);
            try {
              if (typeof M == 'object' && M !== null)
                switch (M.name) {
                  case 'InvalidStateError':
                    (M.message ===
                      'View transition was skipped because document visibility state is hidden.' ||
                      M.message ===
                        'Skipping view transition because document visibility state has become hidden.' ||
                      M.message === 'Skipping view transition because viewport size changed.' ||
                      M.message === 'Transition was aborted because of invalid state') &&
                      (M = null);
                }
              M !== null && S(M);
            } finally {
              (a(), s(), d());
            }
          }
        ),
        U.finished.finally(function () {
          for (var M = 0; M < q.length; M++) q[M].cancel();
          (O.__reactViewTransition === U && (O.__reactViewTransition = null), g());
        }),
        U
      );
    } catch {
      return (a(), s(), d(), null);
    }
  }
  function Ti(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = '::view-transition-' + t + '(' + e + ')'));
  }
  ((Ti.prototype.animate = function (t, e) {
    return (
      (e = typeof e == 'number' ? { duration: e } : Z({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    (Ti.prototype.getAnimations = function () {
      for (
        var t = this._scope,
          e = this._selector,
          n = t.getAnimations({ subtree: !0 }),
          a = [],
          s = 0;
        s < n.length;
        s++
      ) {
        var u = n[s].effect;
        u !== null && u.target === t && u.pseudoElement === e && a.push(n[s]);
      }
      return a;
    }),
    (Ti.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function ay(t) {
    return {
      name: t,
      group: new Ti('group', t),
      imagePair: new Ti('image-pair', t),
      old: new Ti('old', t),
      new: new Ti('new', t),
    };
  }
  function sn(t) {
    ((this._fragmentFiber = t), (this._observers = this._eventListeners = null));
  }
  sn.prototype.addEventListener = function (t, e, n) {
    var a = null,
      s = null;
    if (!(
      n != null &&
      typeof n != 'boolean' &&
      ((a = n.signal || null), a !== null && a.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (ly(u, t, e, n) === -1) {
        var d = this,
          g = e;
        (n != null &&
          typeof n != 'boolean' &&
          n.once === !0 &&
          (g = function (S) {
            (d.removeEventListener(t, e, n),
              typeof e == 'function' ? e.call(this, S) : e.handleEvent(S));
          }),
          a !== null &&
            ((s = d.removeEventListener.bind(d, t, e, n)),
            a.addEventListener('abort', s, { once: !0 }),
            (s = a.removeEventListener.bind(a, 'abort', s))),
          (a = Nl(n)),
          u.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: g, cleanup: s }),
          y(this._fragmentFiber.child, !1, g2, t, g, a));
      }
      this._eventListeners = u;
    }
  };
  function g2(t, e, n, a) {
    return (T(t).addEventListener(e, n, a), !1);
  }
  sn.prototype.removeEventListener = function (t, e, n) {
    var a = this._eventListeners;
    if (a !== null && ((e = ly(a, t, e, n)), e !== -1)) {
      var s = a[e];
      n = s.attachedListener;
      var u = s.cleanup;
      ((s = Nl(s.optionsOrUseCapture)),
        y(this._fragmentFiber.child, !1, v2, t, n, s),
        a.splice(e, 1),
        u !== null && u());
    }
  };
  function v2(t, e, n, a) {
    return (T(t).removeEventListener(e, n, a), !1);
  }
  function Nl(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function iy(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function ly(t, e, n, a) {
    if (t.length === 0) return -1;
    a = iy(a);
    for (var s = 0; s < t.length; s++) {
      var u = t[s];
      if (u.type === e && u.listener === n && iy(u.optionsOrUseCapture) === a) return s;
    }
    return -1;
  }
  ((sn.prototype.dispatchEvent = function (t) {
    var e = w(this._fragmentFiber);
    if (e === null) return !0;
    e = T(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var a = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.addEventListener(u.type, u.attachedListener, Nl(u.optionsOrUseCapture));
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((u = n[s]),
            a.removeEventListener(u.type, u.attachedListener, Nl(u.optionsOrUseCapture)));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    (sn.prototype.focus = function (t) {
      y(this._fragmentFiber.child, !0, sy, t, void 0, void 0);
    }));
  function sy(t, e) {
    return t.tag === 6 ? !1 : ((t = T(t)), D2(t, e));
  }
  sn.prototype.focusLast = function (t) {
    var e = [];
    y(this._fragmentFiber.child, !0, Of, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !sy(e[n], t); n--);
  };
  function Of(t, e) {
    return (e.push(t), !1);
  }
  sn.prototype.blur = function () {
    var t = w(this._fragmentFiber);
    t !== null &&
      ((t = T(t)),
      (t = Ms(t).activeElement),
      t !== null && y(this._fragmentFiber.child, !1, x2, t, void 0, void 0));
  };
  function x2(t, e) {
    return t.tag === 6 ? !1 : ((t = T(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  sn.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      y(this._fragmentFiber.child, !1, b2, t, void 0, void 0));
  };
  function b2(t, e) {
    return (t.tag === 6 || ((t = T(t)), e.observe(t)), !1);
  }
  sn.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), y(this._fragmentFiber.child, !1, w2, t, void 0, void 0));
      for (var n = (e = 0); n < Dn.length; n++) {
        var a = Dn[n];
        a.fragmentInstance === this && a.observer === t ? t.unobserve(a.instance) : (Dn[e++] = a);
      }
      Dn.length = e;
    }
  };
  function w2(t, e) {
    return (t.tag === 6 || ((t = T(t)), e.unobserve(t)), !1);
  }
  var Dn = [],
    Rf = !1;
  function S2(t, e, n) {
    (Dn.push({ fragmentInstance: t, observer: e, instance: n }),
      Rf ||
        ((Rf = !0),
        O2(function () {
          Rf = !1;
          var a = Dn;
          Dn = [];
          for (var s = 0; s < a.length; s++) {
            var u = a[s];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  sn.prototype.getClientRects = function () {
    var t = [];
    return (y(this._fragmentFiber.child, !1, T2, t, void 0, void 0), t);
  };
  function T2(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      (n.selectNodeContents(t), e.push.apply(e, n.getClientRects()));
    } else ((t = T(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  ((sn.prototype.getRootNode = function (t) {
    var e = w(this._fragmentFiber);
    return e === null ? this : T(e).getRootNode(t);
  }),
    (sn.prototype.compareDocumentPosition = function (t) {
      var e = w(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var n = [];
      y(this._fragmentFiber.child, !1, Of, n, void 0, void 0);
      var a = T(e);
      if (n.length === 0) {
        if (((n = a), j(this._fragmentFiber))) {
          t: {
            for (e = this._fragmentFiber.return; e !== null;) {
              if (e.tag === 4) {
                e = e.stateNode.containerInfo;
                break t;
              }
              if (e.tag === 3 || e.tag === 5 || e.tag === 27) break;
              e = e.return;
            }
            e = null;
          }
          e != null && (n = e);
        }
        e = this._fragmentFiber;
        var s = (a = n.compareDocumentPosition(t));
        return (
          n === t
            ? (s = Node.DOCUMENT_POSITION_CONTAINS)
            : a & Node.DOCUMENT_POSITION_CONTAINED_BY &&
              ((n = N(e)[1]),
              n === null
                ? (s = Node.DOCUMENT_POSITION_PRECEDING)
                : ((t = T(n).compareDocumentPosition(t)),
                  (s =
                    t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING
                      ? Node.DOCUMENT_POSITION_FOLLOWING
                      : Node.DOCUMENT_POSITION_PRECEDING))),
          (s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC)
        );
      }
      ((e = T(n[0])), (s = T(n[n.length - 1])));
      var u = j(this._fragmentFiber) ? e.parentElement : a;
      if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((a = u.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (u = u.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var d = e.compareDocumentPosition(t),
        g = s.compareDocumentPosition(t),
        S = d & Node.DOCUMENT_POSITION_CONTAINED_BY || g & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (g =
          a && u && d & Node.DOCUMENT_POSITION_FOLLOWING && g & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (a && e === t) || (u && s === t) || S || g
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!a && e === t) || (!u && s === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : d),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        N2(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function N2(t, e, n, a, s) {
    var u = ni(s);
    if (t & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if ((n = !!u))
        t: {
          for (; u !== null;) {
            if (u.tag === 7 && (u === e || u.alternate === e)) {
              n = !0;
              break t;
            }
            u = u.return;
          }
          n = !1;
        }
      return n;
    }
    if (t & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null)
        return ((u = s.ownerDocument), s === u || s === u.documentElement || s === u.body);
      t: {
        for (u = e, e = w(e); u !== null;) {
          if (!((u.tag !== 5 && u.tag !== 3 && u.tag !== 27) || (u !== e && u.alternate !== e))) {
            u = !0;
            break t;
          }
          u = u.return;
        }
        u = !1;
      }
      return u;
    }
    return t & Node.DOCUMENT_POSITION_PRECEDING
      ? ((e = !!u) &&
          !(e = u === n) &&
          ((e = W(n, u, X)),
          e === null ? (e = !1) : (y(e, !0, Y, u, n), (u = V), (V = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === a) &&
            ((e = W(a, u, X)),
            e === null ? (e = !1) : (y(e, !0, Q, u, a), (u = V), (L = V = null), (e = u !== null))),
          e)
        : !1;
  }
  function oy(t, e) {
    var n = t.ownerDocument.createRange();
    (n.selectNodeContents(t),
      (t = n.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
      ));
  }
  sn.prototype.scrollIntoView = function (t) {
    if (typeof t == 'object') throw Error(r(566));
    var e = [];
    y(this._fragmentFiber.child, !1, Of, e, void 0, void 0);
    var n = t !== !1;
    if (e.length === 0) {
      var a = N(this._fragmentFiber);
      if (((a = n ? a[1] || a[0] || w(this._fragmentFiber) : a[0] || a[1]), a === null)) return;
      if (a.tag === 6) {
        ((t = T(a)), oy(t, n));
        return;
      }
      if (((a = T(a)), a.nodeType !== 9)) {
        if (a.nodeType === 11) {
          ((n = 'host' in a ? a.host : null), n !== null && n.scrollIntoView(t));
          return;
        }
        a.scrollIntoView(t);
      }
    }
    for (a = n ? e.length - 1 : 0; a !== (n ? -1 : e.length);) {
      var s = e[a];
      (s.tag === 6 ? ((s = T(s)), oy(s, n)) : T(s).scrollIntoView(t), (a += n ? -1 : 1));
    }
  };
  function j2(t, e) {
    return ((t = T(t)), ry(t, e), !1);
  }
  function ry(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function uy(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.addEventListener(s.type, s.attachedListener, Nl(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          for (var d = 0, g = 0; g < Dn.length; g++) {
            var S = Dn[g];
            (S.fragmentInstance !== e || S.observer !== u || S.instance !== t) && (Dn[d++] = S);
          }
          ((Dn.length = d), u.observe(t));
        }),
      ry(t, e));
  }
  function A2(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.removeEventListener(s.type, s.attachedListener, Nl(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          typeof u.rootMargin == 'string' ? S2(e, u, t) : u.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function zf(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var n = e;
      switch (((e = e.nextSibling), n.nodeName)) {
        case 'HTML':
        case 'HEAD':
        case 'BODY':
          (zf(n), mo(n));
          continue;
        case 'SCRIPT':
        case 'STYLE':
          continue;
        case 'LINK':
          if (n.rel.toLowerCase() === 'stylesheet') continue;
      }
      t.removeChild(n);
    }
  }
  function E2(t, e, n, a) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (a) {
        if (!t[Kl])
          switch (e) {
            case 'meta':
              if (!t.hasAttribute('itemprop')) break;
              return t;
            case 'link':
              if (
                ((u = t.getAttribute('rel')),
                u === 'stylesheet' && t.hasAttribute('data-precedence'))
              )
                break;
              if (
                u !== s.rel ||
                t.getAttribute('href') !== (s.href == null || s.href === '' ? null : s.href) ||
                t.getAttribute('crossorigin') !== (s.crossOrigin == null ? null : s.crossOrigin) ||
                t.getAttribute('title') !== (s.title == null ? null : s.title)
              )
                break;
              return t;
            case 'style':
              if (t.hasAttribute('data-precedence')) break;
              return t;
            case 'script':
              if (
                ((u = t.getAttribute('src')),
                (u !== (s.src == null ? null : s.src) ||
                  t.getAttribute('type') !== (s.type == null ? null : s.type) ||
                  t.getAttribute('crossorigin') !==
                    (s.crossOrigin == null ? null : s.crossOrigin)) &&
                  u &&
                  t.hasAttribute('async') &&
                  !t.hasAttribute('itemprop'))
              )
                break;
              return t;
            default:
              return t;
          }
      } else if (e === 'input' && t.type === 'hidden') {
        var u = s.name == null ? null : '' + s.name;
        if (s.type === 'hidden' && t.getAttribute('name') === u) return t;
      } else return t;
      if (((t = vn(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function C2(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = vn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function cy(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !e) ||
        ((t = vn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function _f(t) {
    return t.data === '$?' || t.data === '$~';
  }
  function Vf(t) {
    return t.data === '$!' || (t.data === '$?' && t.ownerDocument.readyState !== 'loading');
  }
  function M2(t, e) {
    var n = t.ownerDocument;
    if (t.data === '$~') t._reactRetry = e;
    else if (t.data !== '$?' || n.readyState !== 'loading') e();
    else {
      var a = function () {
        (e(), n.removeEventListener('DOMContentLoaded', a));
      };
      (n.addEventListener('DOMContentLoaded', a), (t._reactRetry = a));
    }
  }
  function vn(t) {
    for (; t != null; t = t.nextSibling) {
      var e = t.nodeType;
      if (e === 1 || e === 3) break;
      if (e === 8) {
        if (
          ((e = t.data),
          e === '$' ||
            e === '$!' ||
            e === '$?' ||
            e === '$~' ||
            e === '&' ||
            e === 'F!' ||
            e === 'F')
        )
          break;
        if (e === '/$' || e === '/&') return null;
      }
    }
    return t;
  }
  var Uf = null;
  function fy(t) {
    t = t.nextSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === '/$' || n === '/&') {
          if (e === 0) return vn(t.nextSibling);
          e--;
        } else (n !== '$' && n !== '$!' && n !== '$?' && n !== '$~' && n !== '&') || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function dy(t) {
    t = t.previousSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === '$' || n === '$!' || n === '$?' || n === '$~' || n === '&') {
          if (e === 0) return t;
          e--;
        } else (n !== '/$' && n !== '/&') || e++;
      }
      t = t.previousSibling;
    }
    return null;
  }
  function D2(t, e) {
    function n() {
      a = !0;
    }
    if (t.ownerDocument.activeElement === t) return !0;
    var a = !1;
    try {
      (t.ownerDocument.addEventListener('focus', n, !0),
        (t.focus || HTMLElement.prototype.focus).call(t, e));
    } finally {
      t.ownerDocument.removeEventListener('focus', n, !0);
    }
    return a;
  }
  function O2(t) {
    I0(function () {
      I0(function (e) {
        return t(e);
      });
    });
  }
  function hy(t, e, n) {
    switch (((e = Ms(n)), t)) {
      case 'html':
        if (((t = e.documentElement), !t)) throw Error(r(452));
        return t;
      case 'head':
        if (((t = e.head), !t)) throw Error(r(453));
        return t;
      case 'body':
        if (((t = e.body), !t)) throw Error(r(454));
        return t;
      default:
        throw Error(r(451));
    }
  }
  function my(t, e, n) {
    for (var a in n) {
      var s = n[a];
      n.hasOwnProperty(a) && s != null && qt(t, e, a, null, s2, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === Vn && (t.onclick = null),
      mo(t));
  }
  function Lf(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    mo(t);
  }
  var xn = new Map(),
    py = new Set();
  function Ds(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var pa = ht.d;
  ht.d = { f: R2, r: z2, D: _2, C: V2, L: U2, m: L2, X: H2, S: B2, M: k2 };
  function R2() {
    var t = pa.f(),
      e = gr();
    return t || e;
  }
  function z2(t) {
    var e = Gi(t);
    e !== null && e.tag === 5 && e.type === 'form' ? gp(e) : pa.r(t);
  }
  var jl = typeof document > 'u' ? null : document;
  function yy(t, e, n) {
    var a = jl;
    if (a && typeof e == 'string' && e) {
      var s = fn(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        py.has(s) ||
          (py.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          a.querySelector(s) === null &&
            ((e = a.createElement('link')), Ee(e, 'link', t), ye(e), a.head.appendChild(e))));
    }
  }
  function _2(t) {
    (pa.D(t), yy('dns-prefetch', t, null));
  }
  function V2(t, e) {
    (pa.C(t, e), yy('preconnect', t, e));
  }
  function U2(t, e, n) {
    pa.L(t, e, n);
    var a = jl;
    if (a && t && e) {
      var s = 'link[rel="preload"][as="' + fn(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + fn(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + fn(n.imageSizes) + '"]'))
        : (s += '[href="' + fn(t) + '"]');
      var u = s;
      switch (e) {
        case 'style':
          u = Al(t);
          break;
        case 'script':
          u = El(t);
      }
      if (!(
        xn.has(u) ||
        ((t = Z(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        xn.set(u, t),
        a.querySelector(s) !== null ||
          (e === 'style' && a.querySelector(Os(u))) ||
          (e === 'script' && a.querySelector(Rs(u))))
      )) {
        var d = a.createElement('link');
        (Ee(d, 'link', t),
          e === 'style' &&
            ((d[ho] = !0),
            (d.onload = d.onerror =
              function () {
                Mh(d);
              })),
          ye(d),
          a.head.appendChild(d));
      }
    }
  }
  function L2(t, e) {
    pa.m(t, e);
    var n = jl;
    if (n && t) {
      var a = e && typeof e.as == 'string' ? e.as : 'script',
        s = 'link[rel="modulepreload"][as="' + fn(a) + '"][href="' + fn(t) + '"]',
        u = s;
      switch (a) {
        case 'audioworklet':
        case 'paintworklet':
        case 'serviceworker':
        case 'sharedworker':
        case 'worker':
        case 'script':
          u = El(t);
      }
      if (
        !xn.has(u) &&
        ((t = Z({ rel: 'modulepreload', href: t }, e)), xn.set(u, t), n.querySelector(s) === null)
      ) {
        switch (a) {
          case 'audioworklet':
          case 'paintworklet':
          case 'serviceworker':
          case 'sharedworker':
          case 'worker':
          case 'script':
            if (n.querySelector(Rs(u))) return;
        }
        ((a = n.createElement('link')), Ee(a, 'link', t), ye(a), n.head.appendChild(a));
      }
    }
  }
  function B2(t, e, n) {
    pa.S(t, e, n);
    var a = jl;
    if (a && t) {
      var s = Xi(a).hoistableStyles,
        u = Al(t);
      e = e || 'default';
      var d = s.get(u);
      if (!d) {
        var g = { loading: 0, preload: null };
        if ((d = a.querySelector(Os(u)))) g.loading = 5;
        else {
          ((t = Z({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = xn.get(u)) && Bf(t, n));
          var S = (d = a.createElement('link'));
          (ye(S),
            Ee(S, 'link', t),
            (S._p = new Promise(function (O, U) {
              ((S.onload = O), (S.onerror = U));
            })),
            S.addEventListener('load', function () {
              g.loading |= 1;
            }),
            S.addEventListener('error', function () {
              g.loading |= 2;
            }),
            (g.loading |= 4),
            Nr(d, e, a));
        }
        ((d = { type: 'stylesheet', instance: d, count: 1, state: g }), s.set(u, d));
      }
    }
  }
  function H2(t, e) {
    pa.X(t, e);
    var n = jl;
    if (n && t) {
      var a = Xi(n).hoistableScripts,
        s = El(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(Rs(s))),
        u ||
          ((t = Z({ src: t, async: !0 }, e)),
          (e = xn.get(s)) && Hf(t, e),
          (u = n.createElement('script')),
          ye(u),
          Ee(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function k2(t, e) {
    pa.M(t, e);
    var n = jl;
    if (n && t) {
      var a = Xi(n).hoistableScripts,
        s = El(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(Rs(s))),
        u ||
          ((t = Z({ src: t, async: !0, type: 'module' }, e)),
          (e = xn.get(s)) && Hf(t, e),
          (u = n.createElement('script')),
          ye(u),
          Ee(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function gy(t, e, n, a) {
    var s = (s = Tn.current) ? Ds(s) : null;
    if (!s) throw Error(r(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = Al(n.href)),
            (e = Xi(s).hoistableStyles),
            (a = e.get(n)),
            a || ((a = { type: 'style', instance: null, count: 0, state: null }), e.set(n, a)),
            a)
          : { type: 'void', instance: null, count: 0, state: null };
      case 'link':
        if (
          n.rel === 'stylesheet' &&
          typeof n.href == 'string' &&
          typeof n.precedence == 'string'
        ) {
          t = Al(n.href);
          var u = Xi(s).hoistableStyles,
            d = u.get(t);
          if (
            (d ||
              ((s = s.ownerDocument || s),
              (d = {
                type: 'stylesheet',
                instance: null,
                count: 0,
                state: { loading: 0, preload: null },
              }),
              u.set(t, d),
              (u = s.querySelector(Os(t)))
                ? u._p || ((d.instance = u), (d.state.loading = 5))
                : ((u = xn.get(t)),
                  u ||
                    ((u = {
                      rel: 'preload',
                      as: 'style',
                      href: n.href,
                      crossOrigin: n.crossOrigin,
                      integrity: n.integrity,
                      media: n.media,
                      hrefLang: n.hrefLang,
                      referrerPolicy: n.referrerPolicy,
                    }),
                    xn.set(t, u)),
                  q2(s, t, u, d.state))),
            e && a === null)
          )
            throw Error(r(528, ''));
          return d;
        }
        if (e && a !== null) throw Error(r(529, ''));
        return null;
      case 'script':
        return (
          (e = n.async),
          (n = n.src),
          typeof n == 'string' && e && typeof e != 'function' && typeof e != 'symbol'
            ? ((n = El(n)),
              (e = Xi(s).hoistableScripts),
              (a = e.get(n)),
              a || ((a = { type: 'script', instance: null, count: 0, state: null }), e.set(n, a)),
              a)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(r(444, t));
    }
  }
  function Al(t) {
    return 'href="' + fn(t) + '"';
  }
  function Os(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function vy(t) {
    return Z({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function q2(t, e, n, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[ho] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[ho] = !0),
        (e.onload = e.onerror = Mh.bind(null, e)),
        Ee(e, 'link', n),
        ye(e),
        t.head.appendChild(e));
    ((a.preload = e),
      e.addEventListener('load', function () {
        return (a.loading |= 1);
      }),
      e.addEventListener('error', function () {
        return (a.loading |= 2);
      }));
  }
  function El(t) {
    return '[src="' + fn(t) + '"]';
  }
  function Rs(t) {
    return 'script[async]' + t;
  }
  function xy(t, e, n) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case 'style':
          var a = t.querySelector('style[data-href~="' + fn(n.href) + '"]');
          if (a) return ((e.instance = a), ye(a), a);
          var s = Z({}, n, {
            'data-href': n.href,
            'data-precedence': n.precedence,
            href: null,
            precedence: null,
          });
          return (
            (a = (t.ownerDocument || t).createElement('style')),
            ye(a),
            Ee(a, 'style', s),
            Nr(a, n.precedence, t),
            (e.instance = a)
          );
        case 'stylesheet':
          s = Al(n.href);
          var u = t.querySelector(Os(s));
          if (u) return ((e.state.loading |= 4), (e.instance = u), ye(u), u);
          ((a = vy(n)),
            (s = xn.get(s)) && Bf(a, s),
            (u = (t.ownerDocument || t).createElement('link')),
            ye(u));
          var d = u;
          return (
            (d._p = new Promise(function (g, S) {
              ((d.onload = g), (d.onerror = S));
            })),
            Ee(u, 'link', a),
            (e.state.loading |= 4),
            Nr(u, n.precedence, t),
            (e.instance = u)
          );
        case 'script':
          return (
            (u = El(n.src)),
            (s = t.querySelector(Rs(u)))
              ? ((e.instance = s), ye(s), s)
              : ((a = n),
                (s = xn.get(u)) && ((a = Z({}, n)), Hf(a, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                ye(s),
                Ee(s, 'link', a),
                t.head.appendChild(s),
                (e.instance = s))
          );
        case 'void':
          return null;
        default:
          throw Error(r(443, e.type));
      }
    else
      e.type === 'stylesheet' &&
        (e.state.loading & 4) === 0 &&
        ((a = e.instance), (e.state.loading |= 4), Nr(a, n.precedence, t));
    return e.instance;
  }
  function Nr(t, e, n) {
    for (
      var a = n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),
        s = a.length ? a[a.length - 1] : null,
        u = s,
        d = 0;
      d < a.length;
      d++
    ) {
      var g = a[d];
      if (g.dataset.precedence === e) u = g;
      else if (u !== s) break;
    }
    u
      ? u.parentNode.insertBefore(t, u.nextSibling)
      : ((e = n.nodeType === 9 ? n.head : n), e.insertBefore(t, e.firstChild));
  }
  function Bf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function Hf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var jr = null;
  function by(t, e, n) {
    if (jr === null) {
      var a = new Map(),
        s = (jr = new Map());
      s.set(n, a);
    } else ((s = jr), (a = s.get(n)), a || ((a = new Map()), s.set(n, a)));
    if (a.has(t)) return a;
    for (a.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var u = n[s];
      if (
        !(u[Kl] || u[oe] || (t === 'link' && u.getAttribute('rel') === 'stylesheet')) &&
        u.namespaceURI !== 'http://www.w3.org/2000/svg'
      ) {
        var d = u.getAttribute(e) || '';
        d = t + d;
        var g = a.get(d);
        g ? g.push(u) : a.set(d, [u]);
      }
    }
    return a;
  }
  function kf(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function Y2(t, e, n) {
    if (n === 1 || e.itemProp != null) return !1;
    switch (t) {
      case 'meta':
      case 'title':
        return !0;
      case 'style':
        if (typeof e.precedence != 'string' || typeof e.href != 'string' || e.href === '') break;
        return !0;
      case 'link':
        if (
          typeof e.rel != 'string' ||
          typeof e.href != 'string' ||
          e.href === '' ||
          e.onLoad ||
          e.onError
        )
          break;
        switch (e.rel) {
          case 'stylesheet':
            return ((t = e.disabled), typeof e.precedence == 'string' && t == null);
          default:
            return !0;
        }
      case 'script':
        if (
          e.async &&
          typeof e.async != 'function' &&
          typeof e.async != 'symbol' &&
          !e.onLoad &&
          !e.onError &&
          e.src &&
          typeof e.src == 'string'
        )
          return !0;
    }
    return !1;
  }
  function wy(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function Sy(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function Ty(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function Ny(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += Ty(e)), t.suspenseyImages.push(e)),
      (t = Q2.bind(t)),
      e.decode().then(t, t));
  }
  function G2(t, e, n, a) {
    if (
      n.type === 'stylesheet' &&
      (typeof a.media != 'string' || matchMedia(a.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = Al(a.href),
          u = e.querySelector(Os(s));
        if (u) {
          ((e = u._p),
            e !== null &&
              typeof e == 'object' &&
              typeof e.then == 'function' &&
              (t.count++, (t = zs.bind(t)), e.then(t, t)),
            (n.state.loading |= 4),
            (n.instance = u),
            ye(u));
          return;
        }
        ((u = e.ownerDocument || e),
          (a = vy(a)),
          (s = xn.get(s)) && Bf(a, s),
          (u = u.createElement('link')),
          ye(u));
        var d = u;
        ((d._p = new Promise(function (g, S) {
          ((d.onload = g), (d.onerror = S));
        })),
          Ee(u, 'link', a),
          (n.instance = u));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(n, e),
        (e = n.state.preload) &&
          (n.state.loading & 3) === 0 &&
          (t.count++,
          (n = zs.bind(t)),
          e.addEventListener('load', n),
          e.addEventListener('error', n)));
    }
  }
  var Ar = 0;
  function X2(t, e) {
    return (
      t.stylesheets && t.count === 0 && Cr(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var a = setTimeout(function () {
              if ((t.stylesheets && Cr(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && Ar === 0 && (Ar = 62500 * r2());
            var s = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && Cr(t, t.stylesheets), t.unsuspend))
                ) {
                  var u = t.unsuspend;
                  ((t.unsuspend = null), u());
                }
              },
              (t.imgBytes > Ar ? 50 : 800) + e
            );
            return (
              (t.unsuspend = n),
              function () {
                ((t.unsuspend = null), clearTimeout(a), clearTimeout(s));
              }
            );
          }
        : null
    );
  }
  function jy(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) Cr(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function zs() {
    (this.count--, jy(this));
  }
  function Q2() {
    (this.imgCount--, jy(this));
  }
  var Er = null;
  function Cr(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (Er = new Map()), e.forEach(Z2, t), (Er = null), zs.call(t)));
  }
  function Z2(t, e) {
    if (!(e.state.loading & 4)) {
      var n = Er.get(t);
      if (n) var a = n.get(null);
      else {
        ((n = new Map()), Er.set(t, n));
        for (
          var s = t.querySelectorAll('link[data-precedence],style[data-precedence]'), u = 0;
          u < s.length;
          u++
        ) {
          var d = s[u];
          (d.nodeName === 'LINK' || d.getAttribute('media') !== 'not all') &&
            (n.set(d.dataset.precedence, d), (a = d));
        }
        a && n.set(null, a);
      }
      ((s = e.instance),
        (d = s.getAttribute('data-precedence')),
        (u = n.get(d) || a),
        u === a && n.set(null, s),
        n.set(d, s),
        this.count++,
        (a = zs.bind(this)),
        s.addEventListener('load', a),
        s.addEventListener('error', a),
        u
          ? u.parentNode.insertBefore(s, u.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(s, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var Cl = {
    $$typeof: ct,
    Provider: null,
    Consumer: null,
    _currentValue: Sn,
    _currentValue2: Sn,
    _threadCount: 0,
  };
  function K2(t, e, n, a, s, u, d, g, S) {
    ((this.tag = 1),
      (this.containerInfo = t),
      (this.pingCache = this.current = this.pendingChildren = null),
      (this.timeoutHandle = -1),
      (this.callbackNode =
        this.next =
        this.pendingContext =
        this.context =
        this.cancelPendingCommit =
          null),
      (this.callbackPriority = 0),
      (this.expirationTimes = Qe(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Qe(0)),
      (this.hiddenUpdates = Qe(null)),
      (this.identifierPrefix = a),
      (this.onUncaughtError = s),
      (this.onCaughtError = u),
      (this.onRecoverableError = d),
      (this.pooledCache = null),
      (this.pooledCacheLanes = 0),
      (this.formState = S),
      (this.transitionTypes = null),
      (this.incompleteTransitions = new Map()));
  }
  function Ay(t, e, n, a, s, u, d, g, S, O, U, q) {
    return (
      (t = new K2(t, e, n, d, S, O, U, q, g)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = Ke(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = tc()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: a, isDehydrated: n, cache: e }),
      ic(u),
      t
    );
  }
  function Ey(t) {
    return t ? ((t = tl), t) : tl;
  }
  function Cy(t, e, n, a, s, u) {
    ((s = Ey(s)),
      a.context === null ? (a.context = s) : (a.pendingContext = s),
      (a = Ca(e)),
      (a.payload = { element: n }),
      (u = u === void 0 ? null : u),
      u !== null && (a.callback = u),
      (n = Ma(t, a, e)),
      n !== null && ($e(n, t, e), cs(n, t, e)));
  }
  function My(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function qf(t, e) {
    (My(t, e), (t = t.alternate) && My(t, e));
  }
  function Dy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = si(t, 67108864);
      (e !== null && $e(e, t, 67108864), qf(t, 67108864));
    }
  }
  function Oy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = ln();
      e = Ql(e);
      var n = si(t, e);
      (n !== null && $e(n, t, e), qf(t, e));
    }
  }
  var Ml = !0;
  function P2(t, e, n, a) {
    var s = lt.T;
    lt.T = null;
    var u = ht.p;
    try {
      ((ht.p = 2), Yf(t, e, n, a));
    } finally {
      ((ht.p = u), (lt.T = s));
    }
  }
  function J2(t, e, n, a) {
    var s = lt.T;
    lt.T = null;
    var u = ht.p;
    try {
      ((ht.p = 8), Yf(t, e, n, a));
    } finally {
      ((ht.p = u), (lt.T = s));
    }
  }
  function Yf(t, e, n, a) {
    if (Ml) {
      var s = Gf(a);
      if (s === null) (Tf(t, e, a, Mr, n), zy(t, a));
      else if ($2(s, t, e, n, a)) a.stopPropagation();
      else if ((zy(t, a), e & 4 && -1 < F2.indexOf(t))) {
        for (; s !== null;) {
          var u = Gi(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var d = Wn(u.pendingLanes);
                  if (d !== 0) {
                    var g = u;
                    for (g.pendingLanes |= 2, g.entangledLanes |= 2; d;) {
                      var S = 1 << (31 - Oe(d));
                      ((g.entanglements[1] |= S), (d &= ~S));
                    }
                    (Qn(u), (_t & 6) === 0 && ((mr = _e() + 500), As(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((g = si(u, 2)), g !== null && $e(g, u, 2), gr(), qf(u, 2));
            }
          if (((u = Gf(a)), u === null && Tf(t, e, a, Mr, n), u === s)) break;
          s = u;
        }
        s !== null && a.stopPropagation();
      } else Tf(t, e, a, null, n);
    }
  }
  function Gf(t) {
    return ((t = Eu(t)), Xf(t));
  }
  var Mr = null;
  function Xf(t) {
    if (((Mr = null), (t = ni(t)), t !== null)) {
      var e = m(t);
      if (e === null) t = null;
      else {
        var n = e.tag;
        if (n === 13) {
          if (((t = h(e)), t !== null)) return t;
          t = null;
        } else if (n === 31) {
          if (((t = p(e)), t !== null)) return t;
          t = null;
        } else if (n === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated)
            return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return ((Mr = t), null);
  }
  function Ry(t) {
    switch (t) {
      case 'beforetoggle':
      case 'cancel':
      case 'click':
      case 'close':
      case 'contextmenu':
      case 'copy':
      case 'cut':
      case 'auxclick':
      case 'dblclick':
      case 'dragend':
      case 'dragstart':
      case 'drop':
      case 'focusin':
      case 'focusout':
      case 'input':
      case 'invalid':
      case 'keydown':
      case 'keypress':
      case 'keyup':
      case 'mousedown':
      case 'mouseup':
      case 'paste':
      case 'pause':
      case 'play':
      case 'pointercancel':
      case 'pointerdown':
      case 'pointerup':
      case 'ratechange':
      case 'reset':
      case 'seeked':
      case 'submit':
      case 'toggle':
      case 'touchcancel':
      case 'touchend':
      case 'touchstart':
      case 'volumechange':
      case 'change':
      case 'selectionchange':
      case 'textInput':
      case 'compositionstart':
      case 'compositionend':
      case 'compositionupdate':
      case 'beforeblur':
      case 'afterblur':
      case 'beforeinput':
      case 'blur':
      case 'fullscreenchange':
      case 'fullscreenerror':
      case 'focus':
      case 'hashchange':
      case 'popstate':
      case 'select':
      case 'selectstart':
        return 2;
      case 'drag':
      case 'dragenter':
      case 'dragexit':
      case 'dragleave':
      case 'dragover':
      case 'mousemove':
      case 'mouseout':
      case 'mouseover':
      case 'pointermove':
      case 'pointerout':
      case 'pointerover':
      case 'resize':
      case 'scroll':
      case 'touchmove':
      case 'wheel':
      case 'mouseenter':
      case 'mouseleave':
      case 'pointerenter':
      case 'pointerleave':
        return 8;
      case 'message':
        switch (ki()) {
          case un:
            return 2;
          case qi:
            return 8;
          case Ia:
          case ro:
            return 32;
          case le:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Qf = !1,
    qa = null,
    Ya = null,
    Ga = null,
    _s = new Map(),
    Vs = new Map(),
    Xa = [],
    F2 =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function zy(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        qa = null;
        break;
      case 'dragenter':
      case 'dragleave':
        Ya = null;
        break;
      case 'mouseover':
      case 'mouseout':
        Ga = null;
        break;
      case 'pointerover':
      case 'pointerout':
        _s.delete(e.pointerId);
        break;
      case 'gotpointercapture':
      case 'lostpointercapture':
        Vs.delete(e.pointerId);
    }
  }
  function Us(t, e, n, a, s, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: a,
          nativeEvent: u,
          targetContainers: [s],
        }),
        e !== null && ((e = Gi(e)), e !== null && Dy(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function $2(t, e, n, a, s) {
    switch (e) {
      case 'focusin':
        return ((qa = Us(qa, t, e, n, a, s)), !0);
      case 'dragenter':
        return ((Ya = Us(Ya, t, e, n, a, s)), !0);
      case 'mouseover':
        return ((Ga = Us(Ga, t, e, n, a, s)), !0);
      case 'pointerover':
        var u = s.pointerId;
        return (_s.set(u, Us(_s.get(u) || null, t, e, n, a, s)), !0);
      case 'gotpointercapture':
        return ((u = s.pointerId), Vs.set(u, Us(Vs.get(u) || null, t, e, n, a, s)), !0);
    }
    return !1;
  }
  function _y(t) {
    var e = ni(t.target);
    if (e !== null) {
      var n = m(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = h(n)), e !== null)) {
            ((t.blockedOn = e),
              ea(t.priority, function () {
                Oy(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = p(n)), e !== null)) {
            ((t.blockedOn = e),
              ea(t.priority, function () {
                Oy(n);
              }));
            return;
          }
        } else if (e === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          t.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    t.blockedOn = null;
  }
  function Dr(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var n = Gf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var a = new n.constructor(n.type, n);
        ((Au = a), n.target.dispatchEvent(a), (Au = null));
      } else return ((e = Gi(n)), e !== null && Dy(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function Vy(t, e, n) {
    Dr(t) && n.delete(e);
  }
  function I2() {
    ((Qf = !1),
      qa !== null && Dr(qa) && (qa = null),
      Ya !== null && Dr(Ya) && (Ya = null),
      Ga !== null && Dr(Ga) && (Ga = null),
      _s.forEach(Vy),
      Vs.forEach(Vy));
  }
  function Or(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      Qf || ((Qf = !0), i.unstable_scheduleCallback(i.unstable_NormalPriority, I2)));
  }
  var Rr = null;
  function Uy(t) {
    Rr !== t &&
      ((Rr = t),
      i.unstable_scheduleCallback(i.unstable_NormalPriority, function () {
        Rr === t && (Rr = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            a = t[e + 1],
            s = t[e + 2];
          if (typeof a != 'function') {
            if (Xf(a || n) === null) continue;
            break;
          }
          var u = Gi(n);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            jc(u, { pending: !0, data: s, method: n.method, action: a }, a, s));
        }
      }));
  }
  function Dl(t) {
    function e(S) {
      return Or(S, t);
    }
    (qa !== null && Or(qa, t),
      Ya !== null && Or(Ya, t),
      Ga !== null && Or(Ga, t),
      _s.forEach(e),
      Vs.forEach(e));
    for (var n = 0; n < Xa.length; n++) {
      var a = Xa[n];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < Xa.length && ((n = Xa[0]), n.blockedOn === null);)
      (_y(n), n.blockedOn === null && Xa.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (a = 0; a < n.length; a += 3) {
        var s = n[a],
          u = n[a + 1],
          d = s[Ze] || null;
        if (typeof u == 'function') d || Uy(n);
        else if (d) {
          var g = null;
          if (u && u.hasAttribute('formAction')) {
            if (((s = u), (d = u[Ze] || null))) g = d.formAction;
            else if (Xf(s) !== null) continue;
          } else g = d.action;
          (typeof g == 'function' ? (n[a + 1] = g) : (n.splice(a, 3), (a -= 3)), Uy(n));
        }
      }
  }
  function Ly() {
    function t(u) {
      u.canIntercept &&
        u.info === 'react-transition' &&
        u.intercept({
          handler: function () {
            return new Promise(function (d) {
              return (s = d);
            });
          },
          focusReset: 'manual',
          scroll: 'manual',
        });
    }
    function e() {
      (s !== null && (s(), (s = null)), a || setTimeout(n, 20));
    }
    function n() {
      if (!a && !navigation.transition) {
        var u = navigation.currentEntry;
        u &&
          u.url != null &&
          navigation.navigate(u.url, {
            state: u.getState(),
            info: 'react-transition',
            history: 'replace',
          });
      }
    }
    if (typeof navigation == 'object') {
      var a = !1,
        s = null;
      return (
        navigation.addEventListener('navigate', t),
        navigation.addEventListener('navigatesuccess', e),
        navigation.addEventListener('navigateerror', e),
        setTimeout(n, 100),
        function () {
          ((a = !0),
            navigation.removeEventListener('navigate', t),
            navigation.removeEventListener('navigatesuccess', e),
            navigation.removeEventListener('navigateerror', e),
            s !== null && (s(), (s = null)));
        }
      );
    }
  }
  function Zf(t) {
    this._internalRoot = t;
  }
  ((zr.prototype.render = Zf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(r(409));
      var n = e.current,
        a = ln();
      Cy(n, a, t, e, null, null);
    }),
    (zr.prototype.unmount = Zf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (Cy(t.current, 2, null, t, null, null), gr(), (e[Yi] = null));
        }
      }));
  function zr(t) {
    this._internalRoot = t;
  }
  zr.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = fo();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Xa.length && e !== 0 && e < Xa[n].priority; n++);
      (Xa.splice(n, 0, t), n === 0 && _y(t));
    }
  };
  var By = l.version;
  if (By !== '19.3.1') throw Error(r(527, By, '19.3.1'));
  ht.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(r(188))
        : ((t = Object.keys(t).join(',')), Error(r(268, t)));
    return ((t = b(e)), (t = t !== null ? x(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var W2 = {
    bundleType: 0,
    version: '19.3.1',
    rendererPackageName: 'react-dom',
    currentDispatcherRef: lt,
    reconcilerVersion: '19.3.1',
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < 'u') {
    var _r = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!_r.isDisabled && _r.supportsFiber)
      try {
        ((Xe = _r.inject(W2)), (Ue = _r));
      } catch {}
  }
  return (
    (Bs.createRoot = function (t, e) {
      if (!c(t)) throw Error(r(299));
      var n = !1,
        a = '',
        s = Ep,
        u = Cp,
        d = Mp;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (d = e.onRecoverableError)),
        (e = Ay(t, 1, !1, null, null, n, a, null, s, u, d, Ly)),
        (t[Yi] = e.current),
        Sf(t),
        new Zf(e)
      );
    }),
    (Bs.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(r(299));
      var a = !1,
        s = '',
        u = Ep,
        d = Cp,
        g = Mp,
        S = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (a = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (u = n.onUncaughtError),
          n.onCaughtError !== void 0 && (d = n.onCaughtError),
          n.onRecoverableError !== void 0 && (g = n.onRecoverableError),
          n.formState !== void 0 && (S = n.formState)),
        (e = Ay(t, 1, !0, e, n ?? null, a, s, S, u, d, g, Ly)),
        (e.context = Ey(null)),
        (n = e.current),
        (a = ln()),
        (a = Ql(a)),
        (s = Ca(a)),
        (s.callback = null),
        Ma(n, s, a),
        (n = a),
        (e.current.lanes = n),
        Se(e, n),
        Qn(e),
        (t[Yi] = e.current),
        Sf(t),
        new zr(e)
      );
    }),
    (Bs.version = '19.3.1'),
    Bs
  );
}
var Py;
function uw() {
  if (Py) return Jf.exports;
  Py = 1;
  function i() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > 'u' ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != 'function'
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i);
      } catch (l) {
        console.error(l);
      }
  }
  return (i(), (Jf.exports = rw()), Jf.exports);
}
var cw = uw();
const Jd = R.createContext({});
function _i(i) {
  const l = R.useRef(null);
  return (l.current === null && (l.current = i()), l.current);
}
const fw = typeof window < 'u',
  ou = fw ? R.useLayoutEffect : R.useEffect,
  ru = R.createContext(null);
function Fd(i, l) {
  i.indexOf(l) === -1 && i.push(l);
}
function Jr(i, l) {
  const o = i.indexOf(l);
  o > -1 && i.splice(o, 1);
}
function dw([...i], l, o) {
  const r = l < 0 ? i.length + l : l;
  if (r >= 0 && r < i.length) {
    const c = o < 0 ? i.length + o : o,
      [m] = i.splice(l, 1);
    i.splice(c, 0, m);
  }
  return i;
}
const Jn = (i, l, o) => (o > l ? l : o < i ? i : o);
let uu = () => {};
const Ja = {},
  bv = (i) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(i),
  wv = (i) => typeof i == 'object' && i !== null,
  Sv = (i) => /^0[^.\s]+$/u.test(i);
function Tv(i) {
  let l;
  return () => (l === void 0 && (l = i()), l);
}
const wn = (i) => i,
  no = (...i) => i.reduce((l, o) => (r) => o(l(r))),
  Js = (i, l, o) => {
    const r = l - i;
    return r ? (o - i) / r : 1;
  };
class $d {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (Fd(this.subscriptions, l), () => Jr(this.subscriptions, l));
  }
  notify(l, o, r) {
    const c = this.subscriptions.length;
    if (c)
      if (c === 1) this.subscriptions[0](l, o, r);
      else
        for (let m = 0; m < c; m++) {
          const h = this.subscriptions[m];
          h && h(l, o, r);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const on = (i) => i * 1e3,
  bn = (i) => i / 1e3,
  Nv = (i, l) => (l ? i * (1e3 / l) : 0),
  jv = (i, l, o) => (((1 - 3 * o + 3 * l) * i + (3 * o - 6 * l)) * i + 3 * l) * i,
  hw = 1e-7,
  mw = 12;
function pw(i, l, o, r, c) {
  let m,
    h,
    p = 0;
  do ((h = l + (o - l) / 2), (m = jv(h, r, c) - i), m > 0 ? (o = h) : (l = h));
  while (Math.abs(m) > hw && ++p < mw);
  return h;
}
function ao(i, l, o, r) {
  if (i === l && o === r) return wn;
  const c = (m) => pw(m, 0, 1, i, o);
  return (m) => (m === 0 || m === 1 ? m : jv(c(m), l, r));
}
const Av = (i) => (l) => (l <= 0.5 ? i(2 * l) / 2 : (2 - i(2 * (1 - l))) / 2),
  Ev = (i) => (l) => 1 - i(1 - l),
  Cv = ao(0.33, 1.53, 0.69, 0.99),
  Id = Ev(Cv),
  Mv = Av(Id),
  Dv = (i) => (i >= 1 ? 1 : (i *= 2) < 1 ? 0.5 * Id(i) : 0.5 * (2 - Math.pow(2, -10 * (i - 1)))),
  Wd = (i) => 1 - Math.sin(Math.acos(i)),
  Ov = Ev(Wd),
  Rv = Av(Wd),
  yw = ao(0.42, 0, 1, 1),
  gw = ao(0, 0, 0.58, 1),
  zv = ao(0.42, 0, 0.58, 1),
  vw = (i) => Array.isArray(i) && typeof i[0] != 'number',
  _v = (i) => Array.isArray(i) && typeof i[0] == 'number',
  xw = {
    linear: wn,
    easeIn: yw,
    easeInOut: zv,
    easeOut: gw,
    circIn: Wd,
    circInOut: Rv,
    circOut: Ov,
    backIn: Id,
    backInOut: Mv,
    backOut: Cv,
    anticipate: Dv,
  },
  bw = (i) => typeof i == 'string',
  Jy = (i) => {
    if (_v(i)) {
      uu(i.length === 4);
      const [l, o, r, c] = i;
      return ao(l, o, r, c);
    } else if (bw(i)) return xw[i];
    return i;
  },
  Vr = [
    'setup',
    'read',
    'resolveKeyframes',
    'preUpdate',
    'update',
    'preRender',
    'render',
    'postRender',
  ];
function ww(i) {
  let l = new Set(),
    o = new Set(),
    r = !1,
    c = !1;
  const m = new WeakSet();
  let h = { delta: 0, timestamp: 0, isProcessing: !1 };
  function p(b) {
    (m.has(b) && (v.schedule(b), i()), b(h));
  }
  const v = {
    schedule: (b, x = !1, y = !1) => {
      const j = y && r ? l : o;
      return (x && m.add(b), j.add(b), b);
    },
    cancel: (b) => {
      (o.delete(b), m.delete(b));
    },
    process: (b) => {
      if (((h = b), r)) {
        c = !0;
        return;
      }
      r = !0;
      const x = l;
      ((l = o), (o = x), l.forEach(p), l.clear(), (r = !1), c && ((c = !1), v.process(b)));
    },
  };
  return v;
}
const Sw = 40;
function Vv(i, l) {
  let o = !1,
    r = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    m = () => (o = !0),
    h = Vr.reduce((Y, Q) => ((Y[Q] = ww(m)), Y), {}),
    {
      setup: p,
      read: v,
      resolveKeyframes: b,
      preUpdate: x,
      update: y,
      preRender: w,
      render: j,
      postRender: N,
    } = h,
    E = () => {
      const Y = Ja.useManualTiming,
        Q = Y ? c.timestamp : performance.now();
      ((o = !1),
        Y || (c.delta = r ? 1e3 / 60 : Math.max(Math.min(Q - c.timestamp, Sw), 1)),
        (c.timestamp = Q),
        (c.isProcessing = !0),
        p.process(c),
        v.process(c),
        b.process(c),
        x.process(c),
        y.process(c),
        w.process(c),
        j.process(c),
        N.process(c),
        (c.isProcessing = !1),
        o && l && ((r = !1), i(E)));
    },
    T = () => {
      ((o = !0), (r = !0), c.isProcessing || i(E));
    };
  return {
    schedule: Vr.reduce((Y, Q) => {
      const X = h[Q];
      return ((Y[Q] = (W, Z = !1, G = !1) => (o || T(), X.schedule(W, Z, G))), Y);
    }, {}),
    cancel: (Y) => {
      for (let Q = 0; Q < Vr.length; Q++) h[Vr[Q]].cancel(Y);
    },
    state: c,
    steps: h,
  };
}
const {
  schedule: Qt,
  cancel: va,
  state: Me,
  steps: Wf,
} = Vv(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : wn, !0);
let qr;
function Tw() {
  qr = void 0;
}
const qe = {
    now: () => (
      qr === void 0 &&
        qe.set(Me.isProcessing || Ja.useManualTiming ? Me.timestamp : performance.now()),
      qr
    ),
    set: (i) => {
      ((qr = i), queueMicrotask(Tw));
    },
  },
  Uv = (i) => (l) => typeof l == 'string' && l.startsWith(i),
  Lv = Uv('--'),
  Nw = Uv('var(--'),
  th = (i) => (Nw(i) ? jw.test(i.split('/*')[0].trim()) : !1),
  jw = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Fy(i) {
  return typeof i != 'string' ? !1 : i.split('/*')[0].includes('var(--');
}
const Ul = { test: (i) => typeof i == 'number', parse: parseFloat, transform: (i) => i },
  Fs = { ...Ul, transform: (i) => Jn(0, 1, i) },
  Ur = { ...Ul, default: 1 },
  Ys = (i) => Math.round(i * 1e5) / 1e5,
  eh = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Aw(i) {
  return i == null;
}
const Ew =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  nh = (i, l) => (o) =>
    !!(
      (typeof o == 'string' && Ew.test(o) && o.startsWith(i)) ||
      (l && !Aw(o) && Object.prototype.hasOwnProperty.call(o, l))
    ),
  Bv = (i, l, o) => (r) => {
    if (typeof r != 'string') return r;
    const [c, m, h, p] = r.match(eh);
    return {
      [i]: parseFloat(c),
      [l]: parseFloat(m),
      [o]: parseFloat(h),
      alpha: p !== void 0 ? parseFloat(p) : 1,
    };
  },
  Cw = (i) => Jn(0, 255, i),
  td = { ...Ul, transform: (i) => Math.round(Cw(i)) },
  Ei = {
    test: nh('rgb', 'red'),
    parse: Bv('red', 'green', 'blue'),
    transform: ({ red: i, green: l, blue: o, alpha: r = 1 }) =>
      'rgba(' +
      td.transform(i) +
      ', ' +
      td.transform(l) +
      ', ' +
      td.transform(o) +
      ', ' +
      Ys(Fs.transform(r)) +
      ')',
  };
function Mw(i) {
  let l = '',
    o = '',
    r = '',
    c = '';
  return (
    i.length > 5
      ? ((l = i.substring(1, 3)),
        (o = i.substring(3, 5)),
        (r = i.substring(5, 7)),
        (c = i.substring(7, 9)))
      : ((l = i.substring(1, 2)),
        (o = i.substring(2, 3)),
        (r = i.substring(3, 4)),
        (c = i.substring(4, 5)),
        (l += l),
        (o += o),
        (r += r),
        (c += c)),
    {
      red: parseInt(l, 16),
      green: parseInt(o, 16),
      blue: parseInt(r, 16),
      alpha: c ? parseInt(c, 16) / 255 : 1,
    }
  );
}
const bd = { test: nh('#'), parse: Mw, transform: Ei.transform },
  io = (i) => ({
    test: (l) => typeof l == 'string' && l.endsWith(i) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${i}`,
  }),
  ya = io('deg'),
  Pn = io('%'),
  it = io('px'),
  Dw = io('vh'),
  Ow = io('vw'),
  $y = { ...Pn, parse: (i) => Pn.parse(i) / 100, transform: (i) => Pn.transform(i * 100) },
  Rl = {
    test: nh('hsl', 'hue'),
    parse: Bv('hue', 'saturation', 'lightness'),
    transform: ({ hue: i, saturation: l, lightness: o, alpha: r = 1 }) =>
      'hsla(' +
      Math.round(i) +
      ', ' +
      Pn.transform(Ys(l)) +
      ', ' +
      Pn.transform(Ys(o)) +
      ', ' +
      Ys(Fs.transform(r)) +
      ')',
  },
  de = {
    test: (i) => Ei.test(i) || bd.test(i) || Rl.test(i),
    parse: (i) => (Ei.test(i) ? Ei.parse(i) : Rl.test(i) ? Rl.parse(i) : bd.parse(i)),
    transform: (i) =>
      typeof i == 'string' ? i : i.hasOwnProperty('red') ? Ei.transform(i) : Rl.transform(i),
    getAnimatableNone: (i) => {
      const l = de.parse(i);
      return ((l.alpha = 0), de.transform(l));
    },
  },
  Rw =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function zw(i) {
  var l, o;
  return (
    isNaN(i) &&
    typeof i == 'string' &&
    (((l = i.match(eh)) == null ? void 0 : l.length) || 0) +
      (((o = i.match(Rw)) == null ? void 0 : o.length) || 0) >
      0
  );
}
const Hv = 'number',
  kv = 'color',
  _w = 'var',
  Vw = 'var(',
  Iy = '${}',
  Uw =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Vl(i) {
  const l = i.toString(),
    o = [],
    r = { color: [], number: [], var: [] },
    c = [];
  let m = 0;
  const p = l
    .replace(
      Uw,
      (v) => (
        de.test(v)
          ? (r.color.push(m), c.push(kv), o.push(de.parse(v)))
          : v.startsWith(Vw)
            ? (r.var.push(m), c.push(_w), o.push(v))
            : (r.number.push(m), c.push(Hv), o.push(parseFloat(v))),
        ++m,
        Iy
      )
    )
    .split(Iy);
  return { values: o, split: p, indexes: r, types: c };
}
function Lw(i) {
  return Vl(i).values;
}
function qv({ split: i, types: l }) {
  const o = i.length;
  return (r) => {
    let c = '';
    for (let m = 0; m < o; m++)
      if (((c += i[m]), r[m] !== void 0)) {
        const h = l[m];
        h === Hv ? (c += Ys(r[m])) : h === kv ? (c += de.transform(r[m])) : (c += r[m]);
      }
    return c;
  };
}
function Bw(i) {
  return qv(Vl(i));
}
const Hw = (i) => (typeof i == 'number' ? 0 : de.test(i) ? de.getAnimatableNone(i) : i),
  kw = (i, l) => (typeof i == 'number' ? (l != null && l.trim().endsWith('/') ? i : 0) : Hw(i));
function qw(i) {
  const l = Vl(i);
  return qv(l)(l.values.map((r, c) => kw(r, l.split[c])));
}
const zn = { test: zw, parse: Lw, createTransformer: Bw, getAnimatableNone: qw };
function ed(i, l, o) {
  return (
    o < 0 && (o += 1),
    o > 1 && (o -= 1),
    o < 1 / 6 ? i + (l - i) * 6 * o : o < 1 / 2 ? l : o < 2 / 3 ? i + (l - i) * (2 / 3 - o) * 6 : i
  );
}
function Yw({ hue: i, saturation: l, lightness: o, alpha: r }) {
  ((i /= 360), (l /= 100), (o /= 100));
  let c = 0,
    m = 0,
    h = 0;
  if (!l) c = m = h = o;
  else {
    const p = o < 0.5 ? o * (1 + l) : o + l - o * l,
      v = 2 * o - p;
    ((c = ed(v, p, i + 1 / 3)), (m = ed(v, p, i)), (h = ed(v, p, i - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(m * 255),
    blue: Math.round(h * 255),
    alpha: r,
  };
}
function Fr(i, l) {
  return (o) => (o > 0 ? l : i);
}
const Xt = (i, l, o) => i + (l - i) * o,
  nd = (i, l, o) => {
    const r = i * i,
      c = o * (l * l - r) + r;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  Gw = [bd, Ei, Rl],
  Xw = (i) => Gw.find((l) => l.test(i));
function Wy(i) {
  const l = Xw(i);
  if (!l) return !1;
  let o = l.parse(i);
  return (l === Rl && (o = Yw(o)), o);
}
const tg = (i, l) => {
    const o = Wy(i),
      r = Wy(l);
    if (!o || !r) return Fr(i, l);
    const c = { ...o };
    return (m) => (
      (c.red = nd(o.red, r.red, m)),
      (c.green = nd(o.green, r.green, m)),
      (c.blue = nd(o.blue, r.blue, m)),
      (c.alpha = Xt(o.alpha, r.alpha, m)),
      Ei.transform(c)
    );
  },
  wd = new Set(['none', 'hidden']);
function Qw(i, l) {
  return wd.has(i) ? (o) => (o <= 0 ? i : l) : (o) => (o >= 1 ? l : i);
}
function Zw(i, l) {
  return (o) => Xt(i, l, o);
}
function ah(i) {
  return typeof i == 'number'
    ? Zw
    : typeof i == 'string'
      ? th(i)
        ? Fr
        : de.test(i)
          ? tg
          : Jw
      : Array.isArray(i)
        ? Yv
        : typeof i == 'object'
          ? de.test(i)
            ? tg
            : Kw
          : Fr;
}
function Yv(i, l) {
  const o = [...i],
    r = o.length,
    c = i.map((m, h) => ah(m)(m, l[h]));
  return (m) => {
    for (let h = 0; h < r; h++) o[h] = c[h](m);
    return o;
  };
}
function Kw(i, l) {
  const o = { ...i, ...l },
    r = {};
  for (const c in o) i[c] !== void 0 && l[c] !== void 0 && (r[c] = ah(i[c])(i[c], l[c]));
  return (c) => {
    for (const m in r) o[m] = r[m](c);
    return o;
  };
}
function Pw(i, l) {
  const o = [],
    r = { color: 0, var: 0, number: 0 };
  for (let c = 0; c < l.values.length; c++) {
    const m = l.types[c],
      h = i.indexes[m][r[m]],
      p = i.values[h] ?? 0;
    ((o[c] = p), r[m]++);
  }
  return o;
}
const Jw = (i, l) => {
  const o = zn.createTransformer(l),
    r = Vl(i),
    c = Vl(l);
  return r.indexes.var.length === c.indexes.var.length &&
    r.indexes.color.length === c.indexes.color.length &&
    r.indexes.number.length >= c.indexes.number.length
    ? (wd.has(i) && !c.values.length) || (wd.has(l) && !r.values.length)
      ? Qw(i, l)
      : no(Yv(Pw(r, c), c.values), o)
    : Fr(i, l);
};
function Gv(i, l, o) {
  return typeof i == 'number' && typeof l == 'number' && typeof o == 'number'
    ? Xt(i, l, o)
    : ah(i)(i, l);
}
const Fw = (i) => {
    const l = ({ timestamp: o }) => i(o);
    return {
      start: (o = !0) => Qt.update(l, o),
      stop: () => va(l),
      now: () => (Me.isProcessing ? Me.timestamp : qe.now()),
    };
  },
  Xv = (i, l, o = 10) => {
    let r = '';
    const c = Math.max(Math.round(l / o), 2);
    for (let m = 0; m < c; m++) r += Math.round(i(m / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${r.substring(0, r.length - 2)})`;
  },
  $r = 2e4;
function ih(i) {
  let l = 0;
  const o = 50;
  let r = i.next(l);
  for (; !r.done && l < $r;) ((l += o), (r = i.next(l)));
  return l >= $r ? 1 / 0 : l;
}
function $w(i, l = 100, o) {
  const r = o({ ...i, keyframes: [0, l] }),
    c = Math.min(ih(r), $r);
  return { type: 'keyframes', ease: (m) => r.next(c * m).value / l, duration: bn(c) };
}
const ne = {
  stiffness: 100,
  damping: 10,
  mass: 1,
  velocity: 0,
  duration: 800,
  bounce: 0.3,
  visualDuration: 0.3,
  restSpeed: { granular: 0.01, default: 2 },
  restDelta: { granular: 0.005, default: 0.5 },
  minDuration: 0.01,
  maxDuration: 10,
  minDamping: 0.05,
  maxDamping: 1,
};
function Sd(i, l) {
  return i * Math.sqrt(1 - l * l);
}
const Iw = 12;
function Ww(i, l, o) {
  let r = o;
  for (let c = 1; c < Iw; c++) r = r - i(r) / l(r);
  return r;
}
const ad = 0.001;
function tS({
  duration: i = ne.duration,
  bounce: l = ne.bounce,
  velocity: o = ne.velocity,
  mass: r = ne.mass,
}) {
  let c,
    m,
    h = 1 - l;
  ((h = Jn(ne.minDamping, ne.maxDamping, h)),
    (i = Jn(ne.minDuration, ne.maxDuration, bn(i))),
    h < 1
      ? ((c = (b) => {
          const x = b * h,
            y = x * i,
            w = x - o,
            j = Sd(b, h),
            N = Math.exp(-y);
          return ad - (w / j) * N;
        }),
        (m = (b) => {
          const y = b * h * i,
            w = y * o + o,
            j = Math.pow(h, 2) * Math.pow(b, 2) * i,
            N = Math.exp(-y),
            E = Sd(Math.pow(b, 2), h);
          return ((-c(b) + ad > 0 ? -1 : 1) * ((w - j) * N)) / E;
        }))
      : ((c = (b) => {
          const x = Math.exp(-b * i),
            y = (b - o) * i + 1;
          return -ad + x * y;
        }),
        (m = (b) => {
          const x = Math.exp(-b * i),
            y = (o - b) * (i * i);
          return x * y;
        })));
  const p = 5 / i,
    v = Ww(c, m, p);
  if (((i = on(i)), isNaN(v))) return { stiffness: ne.stiffness, damping: ne.damping, duration: i };
  {
    const b = Math.pow(v, 2) * r;
    return { stiffness: b, damping: h * 2 * Math.sqrt(r * b), duration: i };
  }
}
const eS = ['duration', 'bounce'],
  nS = ['stiffness', 'damping', 'mass'];
function eg(i, l) {
  return l.some((o) => i[o] !== void 0);
}
function aS(i) {
  let l = {
    velocity: ne.velocity,
    stiffness: ne.stiffness,
    damping: ne.damping,
    mass: ne.mass,
    isResolvedFromDuration: !1,
    ...i,
  };
  if (!eg(i, nS) && eg(i, eS))
    if (((l.velocity = 0), i.visualDuration)) {
      const o = i.visualDuration,
        r = (2 * Math.PI) / (o * 1.2),
        c = r * r,
        m = 2 * Jn(0.05, 1, 1 - (i.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: ne.mass, stiffness: c, damping: m };
    } else {
      const o = tS({ ...i, velocity: 0 });
      ((l = { ...l, ...o, mass: ne.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function Ir(i = ne.visualDuration, l = ne.bounce) {
  const o = typeof i != 'object' ? { visualDuration: i, keyframes: [0, 1], bounce: l } : i;
  let { restSpeed: r, restDelta: c } = o;
  const m = o.keyframes[0],
    h = o.keyframes[o.keyframes.length - 1],
    p = { done: !1, value: m },
    {
      stiffness: v,
      damping: b,
      mass: x,
      duration: y,
      velocity: w,
      isResolvedFromDuration: j,
    } = aS({ ...o, velocity: -bn(o.velocity || 0) }),
    N = w || 0,
    E = b / (2 * Math.sqrt(v * x)),
    T = h - m,
    V = bn(Math.sqrt(v / x)),
    L = Math.abs(T) < 5;
  (r || (r = L ? ne.restSpeed.granular : ne.restSpeed.default),
    c || (c = L ? ne.restDelta.granular : ne.restDelta.default));
  let Y, Q, X, W, Z, G;
  if (E < 1)
    ((X = Sd(V, E)),
      (W = (N + E * V * T) / X),
      (Y = (J) => {
        const st = Math.exp(-E * V * J);
        return h - st * (W * Math.sin(X * J) + T * Math.cos(X * J));
      }),
      (Z = E * V * W + T * X),
      (G = E * V * T - W * X),
      (Q = (J) => Math.exp(-E * V * J) * (Z * Math.sin(X * J) + G * Math.cos(X * J))));
  else if (E === 1) {
    Y = (st) => h - Math.exp(-V * st) * (T + (N + V * T) * st);
    const J = N + V * T;
    Q = (st) => Math.exp(-V * st) * (V * J * st - N);
  } else {
    const J = V * Math.sqrt(E * E - 1);
    Y = (Vt) => {
      const ct = Math.exp(-E * V * Vt),
        F = Math.min(J * Vt, 300);
      return h - (ct * ((N + E * V * T) * Math.sinh(F) + J * T * Math.cosh(F))) / J;
    };
    const st = (N + E * V * T) / J,
      pt = E * V * st - T * J,
      wt = E * V * T - st * J;
    Q = (Vt) => {
      const ct = Math.exp(-E * V * Vt),
        F = Math.min(J * Vt, 300);
      return ct * (pt * Math.sinh(F) + wt * Math.cosh(F));
    };
  }
  const nt = {
    calculatedDuration: (j && y) || null,
    velocity: (J) => on(Q(J)),
    next: (J) => {
      if (!j && E < 1) {
        const pt = Math.exp(-E * V * J),
          wt = Math.sin(X * J),
          Vt = Math.cos(X * J),
          ct = h - pt * (W * wt + T * Vt),
          F = on(pt * (Z * wt + G * Vt));
        return (
          (p.done = Math.abs(F) <= r && Math.abs(h - ct) <= c),
          (p.value = p.done ? h : ct),
          p
        );
      }
      const st = Y(J);
      if (j) p.done = J >= y;
      else {
        const pt = on(Q(J));
        p.done = Math.abs(pt) <= r && Math.abs(h - st) <= c;
      }
      return ((p.value = p.done ? h : st), p);
    },
    toString: () => {
      const J = Math.min(ih(nt), $r),
        st = Xv((pt) => nt.next(J * pt).value, J, 30);
      return J + 'ms ' + st;
    },
    toTransition: () => {},
  };
  return nt;
}
Ir.applyToOptions = (i) => {
  const l = $w(i, 100, Ir);
  return ((i.ease = l.ease), (i.duration = on(l.duration)), (i.type = 'keyframes'), i);
};
const iS = 5;
function Qv(i, l, o) {
  const r = Math.max(l - iS, 0);
  return Nv(o - i(r), l - r);
}
function Td({
  keyframes: i,
  velocity: l = 0,
  power: o = 0.8,
  timeConstant: r = 325,
  bounceDamping: c = 10,
  bounceStiffness: m = 500,
  modifyTarget: h,
  min: p,
  max: v,
  restDelta: b = 0.5,
  restSpeed: x,
}) {
  const y = i[0],
    w = { done: !1, value: y },
    j = (G) => (p !== void 0 && G < p) || (v !== void 0 && G > v),
    N = (G) => (p === void 0 ? v : v === void 0 || Math.abs(p - G) < Math.abs(v - G) ? p : v);
  let E = o * l;
  const T = y + E,
    V = h === void 0 ? T : h(T);
  V !== T && (E = V - y);
  const L = (G) => -E * Math.exp(-G / r),
    Y = (G) => V + L(G),
    Q = (G) => {
      const nt = L(G),
        J = Y(G);
      ((w.done = Math.abs(nt) <= b), (w.value = w.done ? V : J));
    };
  let X, W;
  const Z = (G) => {
    j(w.value) &&
      ((X = G),
      (W = Ir({
        keyframes: [w.value, N(w.value)],
        velocity: Qv(Y, G, w.value),
        damping: c,
        stiffness: m,
        restDelta: b,
        restSpeed: x,
      })));
  };
  return (
    Z(0),
    {
      calculatedDuration: null,
      next: (G) => {
        let nt = !1;
        return (
          !W && X === void 0 && ((nt = !0), Q(G), Z(G)),
          X !== void 0 && G >= X ? W.next(G - X) : (!nt && Q(G), w)
        );
      },
    }
  );
}
function lS(i, l, o) {
  const r = [],
    c = o || Ja.mix || Gv,
    m = i.length - 1;
  for (let h = 0; h < m; h++) {
    let p = c(i[h], i[h + 1]);
    if (l) {
      const v = Array.isArray(l) ? l[h] || wn : l;
      p = no(v, p);
    }
    r.push(p);
  }
  return r;
}
function Zv(i, l, { clamp: o = !0, ease: r, mixer: c } = {}) {
  const m = i.length;
  if ((uu(m === l.length), m === 1)) return () => l[0];
  if (m === 2 && l[0] === l[1]) return () => l[1];
  const h = i[0] === i[1];
  i[0] > i[m - 1] && ((i = [...i].reverse()), (l = [...l].reverse()));
  const p = lS(l, r, c),
    v = p.length,
    b = (x) => {
      if (h && x < i[0]) return l[0];
      let y = 0;
      if (v > 1) for (; y < i.length - 2 && !(x < i[y + 1]); y++);
      const w = Js(i[y], i[y + 1], x);
      return p[y](w);
    };
  return o ? (x) => b(Jn(i[0], i[m - 1], x)) : b;
}
function sS(i, l) {
  const o = i[i.length - 1];
  for (let r = 1; r <= l; r++) {
    const c = Js(0, l, r);
    i.push(Xt(o, 1, c));
  }
}
function oS(i) {
  const l = [0];
  return (sS(l, i.length - 1), l);
}
function rS(i, l) {
  return i.map((o) => o * l);
}
function uS(i, l) {
  return i.map(() => l || zv).splice(0, i.length - 1);
}
function Gs({ duration: i = 300, keyframes: l, times: o, ease: r = 'easeInOut' }) {
  const c = vw(r) ? r.map(Jy) : Jy(r),
    m = { done: !1, value: l[0] },
    h = rS(o && o.length === l.length ? o : oS(l), i),
    p = Zv(h, l, { ease: Array.isArray(c) ? c : uS(l, c) });
  return { calculatedDuration: i, next: (v) => ((m.value = p(v)), (m.done = v >= i), m) };
}
const cS = (i) => i !== null;
function cu(i, { repeat: l, repeatType: o = 'loop' }, r, c = 1) {
  const m = i.filter(cS),
    p = c < 0 || (l && o !== 'loop' && l % 2 === 1) ? 0 : m.length - 1;
  return !p || r === void 0 ? m[p] : r;
}
const fS = { decay: Td, inertia: Td, tween: Gs, keyframes: Gs, spring: Ir };
function Kv(i) {
  typeof i.type == 'string' && (i.type = fS[i.type]);
}
class lh {
  constructor() {
    this.updateFinished();
  }
  get finished() {
    return this._finished;
  }
  updateFinished() {
    this._finished = new Promise((l) => {
      this.resolve = l;
    });
  }
  notifyFinished() {
    this.resolve();
  }
  then(l, o) {
    return this.finished.then(l, o);
  }
}
const dS = (i) => i / 100;
class Wr extends lh {
  constructor(l) {
    (super(),
      (this.state = 'idle'),
      (this.startTime = null),
      (this.isStopped = !1),
      (this.currentTime = 0),
      (this.holdTime = null),
      (this.playbackSpeed = 1),
      (this.delayState = { done: !1, value: void 0 }),
      (this.stop = () => {
        var r, c;
        const { motionValue: o } = this.options;
        (o && o.updatedAt !== qe.now() && this.tick(qe.now()),
          (this.isStopped = !0),
          this.state !== 'idle' &&
            (this.teardown(), (c = (r = this.options).onStop) == null || c.call(r)));
      }),
      (this.options = l),
      this.initAnimation(),
      this.play(),
      l.autoplay === !1 && this.pause());
  }
  initAnimation() {
    const { options: l } = this;
    Kv(l);
    const { type: o = Gs, repeat: r = 0, repeatDelay: c = 0, repeatType: m, velocity: h = 0 } = l;
    let { keyframes: p } = l;
    const v = o || Gs;
    v !== Gs &&
      typeof p[0] != 'number' &&
      ((this.mixKeyframes = no(dS, Gv(p[0], p[1]))), (p = [0, 100]));
    const b = v({ ...l, keyframes: p });
    (m === 'mirror' &&
      (this.mirroredGenerator = v({ ...l, keyframes: [...p].reverse(), velocity: -h })),
      b.calculatedDuration === null && (b.calculatedDuration = ih(b)));
    const { calculatedDuration: x } = b;
    ((this.calculatedDuration = x),
      (this.resolvedDuration = x + c),
      (this.totalDuration = this.resolvedDuration * (r + 1) - c),
      (this.generator = b));
  }
  updateTime(l) {
    const o = Math.round(l - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? (this.currentTime = this.holdTime) : (this.currentTime = o);
  }
  tick(l, o = !1) {
    const {
      generator: r,
      totalDuration: c,
      mixKeyframes: m,
      mirroredGenerator: h,
      resolvedDuration: p,
      calculatedDuration: v,
    } = this;
    if (this.startTime === null) return r.next(0);
    const {
      delay: b = 0,
      keyframes: x,
      repeat: y,
      repeatType: w,
      repeatDelay: j,
      type: N,
      onUpdate: E,
      finalKeyframe: T,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      o ? (this.currentTime = l) : this.updateTime(l));
    const V = this.currentTime - b * (this.playbackSpeed >= 0 ? 1 : -1),
      L = this.playbackSpeed >= 0 ? V < 0 : V > c;
    ((this.currentTime = Math.max(V, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let Y = this.currentTime,
      Q = r;
    if (y) {
      const G = Math.min(this.currentTime, c) / p;
      let nt = Math.floor(G),
        J = G % 1;
      (!J && G >= 1 && (J = 1),
        J === 1 && nt--,
        (nt = Math.min(nt, y + 1)),
        !!(nt % 2) &&
          (w === 'reverse' ? ((J = 1 - J), j && (J -= j / p)) : w === 'mirror' && (Q = h)),
        (Y = Jn(0, 1, J) * p));
    }
    let X;
    (L ? ((this.delayState.value = x[0]), (X = this.delayState)) : (X = Q.next(Y)),
      m && !L && (X.value = m(X.value)));
    let { done: W } = X;
    !L &&
      v !== null &&
      (W = this.playbackSpeed >= 0 ? this.currentTime >= c : this.currentTime <= 0);
    const Z =
      this.holdTime === null && (this.state === 'finished' || (this.state === 'running' && W));
    return (
      Z && N !== Td && (X.value = cu(x, this.options, T, this.speed)),
      E && E(X.value),
      Z && this.finish(),
      X
    );
  }
  then(l, o) {
    return this.finished.then(l, o);
  }
  get duration() {
    return bn(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + bn(l);
  }
  get time() {
    return bn(this.currentTime);
  }
  set time(l) {
    ((l = on(l)),
      (this.currentTime = l),
      this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0
        ? (this.holdTime = l)
        : this.driver && (this.startTime = this.driver.now() - l / this.playbackSpeed),
      this.driver
        ? this.driver.start(!1)
        : ((this.startTime = 0), (this.state = 'paused'), (this.holdTime = l), this.tick(l)));
  }
  getGeneratorVelocity() {
    const l = this.currentTime;
    if (l <= 0) return this.options.velocity || 0;
    if (this.generator.velocity) return this.generator.velocity(l);
    const o = this.generator.next(l).value;
    return Qv((r) => this.generator.next(r).value, l, o);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const o = this.playbackSpeed !== l;
    (o && this.driver && this.updateTime(qe.now()),
      (this.playbackSpeed = l),
      o && this.driver && (this.time = bn(this.currentTime)));
  }
  play() {
    var c, m;
    if (this.isStopped) return;
    const { driver: l = Fw, startTime: o } = this.options;
    (this.driver || (this.driver = l((h) => this.tick(h))),
      (m = (c = this.options).onPlay) == null || m.call(c));
    const r = this.driver.now();
    (this.state === 'finished'
      ? (this.updateFinished(), (this.startTime = r))
      : this.holdTime !== null
        ? (this.startTime = r - this.holdTime)
        : this.startTime || (this.startTime = o ?? r),
      this.state === 'finished' && this.speed < 0 && (this.startTime += this.calculatedDuration),
      (this.holdTime = null),
      (this.state = 'running'),
      this.driver.start());
  }
  pause() {
    ((this.state = 'paused'), this.updateTime(qe.now()), (this.holdTime = this.currentTime));
  }
  complete() {
    (this.state !== 'running' && this.play(), (this.state = 'finished'), (this.holdTime = null));
  }
  finish() {
    var l, o;
    (this.notifyFinished(),
      this.teardown(),
      (this.state = 'finished'),
      (o = (l = this.options).onComplete) == null || o.call(l));
  }
  cancel() {
    var l, o;
    ((this.holdTime = null),
      (this.startTime = 0),
      this.tick(0),
      this.teardown(),
      (o = (l = this.options).onCancel) == null || o.call(l));
  }
  teardown() {
    ((this.state = 'idle'), this.stopDriver(), (this.startTime = this.holdTime = null));
  }
  stopDriver() {
    this.driver && (this.driver.stop(), (this.driver = void 0));
  }
  sample(l) {
    return ((this.startTime = 0), this.tick(l, !0));
  }
  attachTimeline(l) {
    var o;
    return (
      this.options.allowFlatten &&
        ((this.options.type = 'keyframes'), (this.options.ease = 'linear'), this.initAnimation()),
      (o = this.driver) == null || o.stop(),
      l.observe(this)
    );
  }
}
function hS(i) {
  for (let l = 1; l < i.length; l++) i[l] ?? (i[l] = i[l - 1]);
}
const Ci = (i) => (i * 180) / Math.PI,
  Nd = (i) => {
    const l = Ci(Math.atan2(i[1], i[0]));
    return jd(l);
  },
  mS = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (i) => (Math.abs(i[0]) + Math.abs(i[3])) / 2,
    rotate: Nd,
    rotateZ: Nd,
    skewX: (i) => Ci(Math.atan(i[1])),
    skewY: (i) => Ci(Math.atan(i[2])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[2])) / 2,
  },
  jd = (i) => ((i = i % 360), i < 0 && (i += 360), i),
  ng = Nd,
  ag = (i) => Math.sqrt(i[0] * i[0] + i[1] * i[1]),
  ig = (i) => Math.sqrt(i[4] * i[4] + i[5] * i[5]),
  pS = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: ag,
    scaleY: ig,
    scale: (i) => (ag(i) + ig(i)) / 2,
    rotateX: (i) => jd(Ci(Math.atan2(i[6], i[5]))),
    rotateY: (i) => jd(Ci(Math.atan2(-i[2], i[0]))),
    rotateZ: ng,
    rotate: ng,
    skewX: (i) => Ci(Math.atan(i[4])),
    skewY: (i) => Ci(Math.atan(i[1])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[4])) / 2,
  };
function Ad(i) {
  return i.includes('scale') ? 1 : 0;
}
function Ed(i, l) {
  if (!i || i === 'none') return Ad(l);
  const o = i.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let r, c;
  if (o) ((r = pS), (c = o));
  else {
    const p = i.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((r = mS), (c = p));
  }
  if (!c) return Ad(l);
  const m = r[l],
    h = c[1].split(',').map(gS);
  return typeof m == 'function' ? m(h) : h[m];
}
const yS = (i, l) => {
  const { transform: o = 'none' } = getComputedStyle(i);
  return Ed(o, l);
};
function gS(i) {
  return parseFloat(i.trim());
}
const Ll = [
    'transformPerspective',
    'x',
    'y',
    'z',
    'translateX',
    'translateY',
    'translateZ',
    'scale',
    'scaleX',
    'scaleY',
    'rotate',
    'rotateX',
    'rotateY',
    'rotateZ',
    'skew',
    'skewX',
    'skewY',
  ],
  Bl = new Set([...Ll, 'pathRotation']),
  lg = (i) => i === Ul || i === it,
  vS = new Set(['x', 'y', 'z']),
  xS = Ll.filter((i) => !vS.has(i));
function bS(i) {
  const l = [];
  return (
    xS.forEach((o) => {
      const r = i.getValue(o);
      r !== void 0 && (l.push([o, r.get()]), r.set(o.startsWith('scale') ? 1 : 0));
    }),
    l
  );
}
const Ka = {
  width: ({ x: i }, { paddingLeft: l = '0', paddingRight: o = '0', boxSizing: r }) => {
    const c = i.max - i.min;
    return r === 'border-box' ? c : c - parseFloat(l) - parseFloat(o);
  },
  height: ({ y: i }, { paddingTop: l = '0', paddingBottom: o = '0', boxSizing: r }) => {
    const c = i.max - i.min;
    return r === 'border-box' ? c : c - parseFloat(l) - parseFloat(o);
  },
  top: (i, { top: l }) => parseFloat(l),
  left: (i, { left: l }) => parseFloat(l),
  bottom: ({ y: i }, { top: l }) => parseFloat(l) + (i.max - i.min),
  right: ({ x: i }, { left: l }) => parseFloat(l) + (i.max - i.min),
  x: (i, { transform: l }) => Ed(l, 'x'),
  y: (i, { transform: l }) => Ed(l, 'y'),
};
Ka.translateX = Ka.x;
Ka.translateY = Ka.y;
const Di = new Set();
let Cd = !1,
  Md = !1,
  Dd = !1;
function Pv() {
  if (Md) {
    const i = Array.from(Di).filter((r) => r.needsMeasurement),
      l = new Set(i.map((r) => r.element)),
      o = new Map();
    (l.forEach((r) => {
      const c = bS(r);
      c.length && (o.set(r, c), r.render());
    }),
      i.forEach((r) => r.measureInitialState()),
      l.forEach((r) => {
        r.render();
        const c = o.get(r);
        c &&
          c.forEach(([m, h]) => {
            var p;
            (p = r.getValue(m)) == null || p.set(h);
          });
      }),
      i.forEach((r) => r.measureEndState()),
      i.forEach((r) => {
        r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
      }));
  }
  ((Md = !1), (Cd = !1), Di.forEach((i) => i.complete(Dd)), Di.clear());
}
function Jv() {
  Di.forEach((i) => {
    (i.readKeyframes(), i.needsMeasurement && (Md = !0));
  });
}
function wS() {
  ((Dd = !0), Jv(), Pv(), (Dd = !1));
}
class sh {
  constructor(l, o, r, c, m, h = !1) {
    ((this.state = 'pending'),
      (this.isAsync = !1),
      (this.needsMeasurement = !1),
      (this.unresolvedKeyframes = [...l]),
      (this.onComplete = o),
      (this.name = r),
      (this.motionValue = c),
      (this.element = m),
      (this.isAsync = h));
  }
  scheduleResolve() {
    ((this.state = 'scheduled'),
      this.isAsync
        ? (Di.add(this), Cd || ((Cd = !0), Qt.read(Jv), Qt.resolveKeyframes(Pv)))
        : (this.readKeyframes(), this.complete()));
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, name: o, element: r, motionValue: c } = this;
    if (l[0] === null) {
      const m = c == null ? void 0 : c.get(),
        h = l[l.length - 1];
      if (m !== void 0) l[0] = m;
      else if (r && o) {
        const p = r.readValue(o, h);
        p != null && (l[0] = p);
      }
      (l[0] === void 0 && (l[0] = h), c && m === void 0 && c.set(l[0]));
    }
    hS(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      Di.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (Di.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const SS = (i) => i.startsWith('--');
function Fv(i, l, o) {
  SS(l) ? i.style.setProperty(l, o) : (i.style[l] = o);
}
const TS = {};
function $v(i, l) {
  const o = Tv(i);
  return () => TS[l] ?? o();
}
const NS = $v(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  Iv = $v(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  ks = ([i, l, o, r]) => `cubic-bezier(${i}, ${l}, ${o}, ${r})`,
  sg = {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    circIn: ks([0, 0.65, 0.55, 1]),
    circOut: ks([0.55, 0, 1, 0.45]),
    backIn: ks([0.31, 0.01, 0.66, -0.59]),
    backOut: ks([0.33, 1.53, 0.69, 0.99]),
  };
function Wv(i, l) {
  if (i)
    return typeof i == 'function'
      ? Iv()
        ? Xv(i, l)
        : 'ease-out'
      : _v(i)
        ? ks(i)
        : Array.isArray(i)
          ? i.map((o) => Wv(o, l) || sg.easeOut)
          : sg[i];
}
function jS(
  i,
  l,
  o,
  {
    delay: r = 0,
    duration: c = 300,
    repeat: m = 0,
    repeatType: h = 'loop',
    ease: p = 'easeOut',
    times: v,
  } = {},
  b = void 0
) {
  const x = { [l]: o };
  v && (x.offset = v);
  const y = Wv(p, c);
  Array.isArray(y) && (x.easing = y);
  const w = {
    delay: r,
    duration: c,
    easing: Array.isArray(y) ? 'linear' : y,
    fill: 'both',
    iterations: m + 1,
    direction: h === 'reverse' ? 'alternate' : 'normal',
  };
  return (b && (w.pseudoElement = b), i.animate(x, w));
}
function t1(i) {
  return typeof i == 'function' && 'applyToOptions' in i;
}
function AS({ type: i, ...l }) {
  return t1(i) && Iv()
    ? i.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class e1 extends lh {
  constructor(l) {
    if (
      (super(),
      (this.finishedTime = null),
      (this.isStopped = !1),
      (this.manualStartTime = null),
      !l)
    )
      return;
    const {
      element: o,
      name: r,
      keyframes: c,
      pseudoElement: m,
      allowFlatten: h = !1,
      finalKeyframe: p,
      onComplete: v,
    } = l;
    ((this.isPseudoElement = !!m),
      (this.allowFlatten = h),
      (this.options = l),
      uu(typeof l.type != 'string'));
    const b = AS(l);
    ((this.animation = jS(o, r, c, b, m)),
      b.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !m)) {
          const x = cu(c, this.options, p, this.speed);
          (this.updateMotionValue && this.updateMotionValue(x),
            Fv(o, r, x),
            this.animation.cancel());
        }
        (v == null || v(), this.notifyFinished());
      }));
  }
  play() {
    this.isStopped ||
      ((this.manualStartTime = null),
      this.animation.play(),
      this.state === 'finished' && this.updateFinished());
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    var l, o;
    (o = (l = this.animation).finish) == null || o.call(l);
  }
  cancel() {
    try {
      this.animation.cancel();
    } catch {}
  }
  stop() {
    if (this.isStopped) return;
    this.isStopped = !0;
    const { state: l } = this;
    l === 'idle' ||
      l === 'finished' ||
      (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(),
      this.isPseudoElement || this.cancel());
  }
  commitStyles() {
    var o, r, c;
    const l = (o = this.options) == null ? void 0 : o.element;
    !this.isPseudoElement &&
      l != null &&
      l.isConnected &&
      ((c = (r = this.animation).commitStyles) == null || c.call(r));
  }
  get duration() {
    var o, r;
    const l =
      ((r = (o = this.animation.effect) == null ? void 0 : o.getComputedTiming) == null
        ? void 0
        : r.call(o).duration) || 0;
    return bn(Number(l));
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + bn(l);
  }
  get time() {
    return bn(Number(this.animation.currentTime) || 0);
  }
  set time(l) {
    const o = this.finishedTime !== null;
    ((this.manualStartTime = null),
      (this.finishedTime = null),
      (this.animation.currentTime = on(l)),
      o && this.animation.pause());
  }
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(l) {
    (l < 0 && (this.finishedTime = null), (this.animation.playbackRate = l));
  }
  get state() {
    return this.finishedTime !== null ? 'finished' : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(l) {
    this.manualStartTime = this.animation.startTime = l;
  }
  attachTimeline({ timeline: l, rangeStart: o, rangeEnd: r, observe: c }) {
    var m;
    return (
      this.allowFlatten &&
        ((m = this.animation.effect) == null || m.updateTiming({ easing: 'linear' })),
      (this.animation.onfinish = null),
      l && NS()
        ? ((this.animation.timeline = l),
          o && (this.animation.rangeStart = o),
          r && (this.animation.rangeEnd = r),
          wn)
        : c(this)
    );
  }
}
const n1 = { anticipate: Dv, backInOut: Mv, circInOut: Rv };
function ES(i) {
  return i in n1;
}
function CS(i) {
  typeof i.ease == 'string' && ES(i.ease) && (i.ease = n1[i.ease]);
}
const id = 10;
class MS extends e1 {
  constructor(l) {
    (CS(l),
      Kv(l),
      super(l),
      l.startTime !== void 0 && l.autoplay !== !1 && (this.startTime = l.startTime),
      (this.options = l));
  }
  updateMotionValue(l) {
    const { motionValue: o, onUpdate: r, onComplete: c, element: m, ...h } = this.options;
    if (!o) return;
    if (l !== void 0) {
      o.set(l);
      return;
    }
    const p = new Wr({ ...h, autoplay: !1 }),
      v = Math.max(id, qe.now() - this.startTime),
      b = Jn(0, id, v - id),
      x = p.sample(v).value,
      { name: y } = this.options;
    (m && y && Fv(m, y, x), o.setWithVelocity(p.sample(Math.max(0, v - b)).value, x, b), p.stop());
  }
}
const og = (i, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof i == 'number' ||
        Array.isArray(i) ||
        (typeof i == 'string' && (zn.test(i) || i === '0') && !i.startsWith('url('))
      );
function DS(i) {
  const l = i[0];
  if (i.length === 1) return !0;
  for (let o = 0; o < i.length; o++) if (i[o] !== l) return !0;
}
function OS(i, l, o, r) {
  const c = i[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const m = i[i.length - 1],
    h = og(c, l),
    p = og(m, l);
  return !h || !p ? !1 : DS(i) || ((o === 'spring' || t1(o)) && r);
}
function Od(i) {
  ((i.duration = 0), (i.type = 'keyframes'));
}
const a1 = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  RS = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function zS(i) {
  for (let l = 0; l < i.length; l++) if (typeof i[l] == 'string' && RS.test(i[l])) return !0;
  return !1;
}
const _S = new Set([
    'color',
    'backgroundColor',
    'outlineColor',
    'fill',
    'stroke',
    'borderColor',
    'borderTopColor',
    'borderRightColor',
    'borderBottomColor',
    'borderLeftColor',
  ]),
  VS = Tv(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function US(i) {
  var y;
  const {
      motionValue: l,
      name: o,
      repeatDelay: r,
      repeatType: c,
      damping: m,
      type: h,
      keyframes: p,
    } = i,
    v = (y = l == null ? void 0 : l.owner) == null ? void 0 : y.current;
  if (!(v instanceof HTMLElement) && !(v instanceof SVGElement)) return !1;
  const { onUpdate: b, transformTemplate: x } = l.owner.getProps();
  return (
    VS() &&
    o &&
    (a1.has(o) || (_S.has(o) && zS(p))) &&
    (o !== 'transform' || !x) &&
    !b &&
    !r &&
    c !== 'mirror' &&
    m !== 0 &&
    h !== 'inertia'
  );
}
const LS = 40;
class BS extends lh {
  constructor({
    autoplay: l = !0,
    delay: o = 0,
    type: r = 'keyframes',
    repeat: c = 0,
    repeatDelay: m = 0,
    repeatType: h = 'loop',
    keyframes: p,
    name: v,
    motionValue: b,
    element: x,
    ...y
  }) {
    var N;
    (super(),
      (this.stop = () => {
        var E, T;
        (this._animation &&
          (this._animation.stop(), (E = this.stopTimeline) == null || E.call(this)),
          (T = this.keyframeResolver) == null || T.cancel());
      }),
      (this.createdAt = qe.now()));
    const w = {
        autoplay: l,
        delay: o,
        type: r,
        repeat: c,
        repeatDelay: m,
        repeatType: h,
        name: v,
        motionValue: b,
        element: x,
        ...y,
      },
      j = (x == null ? void 0 : x.KeyframeResolver) || sh;
    ((this.keyframeResolver = new j(
      p,
      (E, T, V) => this.onKeyframesResolved(E, T, w, !V),
      v,
      b,
      x
    )),
      (N = this.keyframeResolver) == null || N.scheduleResolve());
  }
  onKeyframesResolved(l, o, r, c) {
    var V, L;
    this.keyframeResolver = void 0;
    const { name: m, type: h, velocity: p, delay: v, isHandoff: b, onUpdate: x } = r;
    this.resolvedAt = qe.now();
    let y = !0;
    OS(l, m, h, p) ||
      ((y = !1),
      (Ja.instantAnimations || !v) && (x == null || x(cu(l, r, o))),
      (l[0] = l[l.length - 1]),
      Od(r),
      (r.repeat = 0));
    const j = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > LS
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: o,
        ...r,
        keyframes: l,
      },
      N = y && !b && US(j),
      E = (L = (V = j.motionValue) == null ? void 0 : V.owner) == null ? void 0 : L.current;
    let T;
    if (N)
      try {
        T = new MS({ ...j, element: E });
      } catch {
        T = new Wr(j);
      }
    else T = new Wr(j);
    (T.finished
      .then(() => {
        this.notifyFinished();
      })
      .catch(wn),
      this.pendingTimeline &&
        ((this.stopTimeline = T.attachTimeline(this.pendingTimeline)),
        (this.pendingTimeline = void 0)),
      (this._animation = T));
  }
  get finished() {
    return this._animation ? this.animation.finished : this._finished;
  }
  then(l, o) {
    return this.finished.finally(l).then(() => {});
  }
  get animation() {
    var l;
    return (
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), wS()),
      this._animation
    );
  }
  get duration() {
    return this.animation.duration;
  }
  get iterationDuration() {
    return this.animation.iterationDuration;
  }
  get time() {
    return this.animation.time;
  }
  set time(l) {
    this.animation.time = l;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(l) {
    this.animation.speed = l;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(l) {
    return (
      this._animation
        ? (this.stopTimeline = this.animation.attachTimeline(l))
        : (this.pendingTimeline = l),
      () => this.stop()
    );
  }
  play() {
    this.animation.play();
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.complete();
  }
  cancel() {
    var l;
    (this._animation && this.animation.cancel(), (l = this.keyframeResolver) == null || l.cancel());
  }
}
function i1(i, l, o, r = 0, c = 1) {
  const m = Array.from(i)
      .sort((b, x) => b.sortNodePosition(x))
      .indexOf(l),
    h = i.size,
    p = (h - 1) * r;
  return typeof o == 'function' ? o(m, h) : c === 1 ? m * r : p - m * r;
}
const rg = 30,
  HS = (i) => !isNaN(parseFloat(i)),
  Xs = { current: void 0 };
class kS {
  constructor(l, o = {}) {
    ((this.canTrackVelocity = null),
      (this.events = {}),
      (this.updateAndNotify = (r) => {
        var m;
        const c = qe.now();
        if (
          (this.updatedAt !== c && this.setPrevFrameValue(),
          (this.prev = this.current),
          this.setCurrent(r),
          this.current !== this.prev &&
            ((m = this.events.change) == null || m.notify(this.current), this.dependents))
        )
          for (const h of this.dependents) h.dirty();
      }),
      (this.hasAnimated = !1),
      this.setCurrent(l),
      (this.owner = o.owner));
  }
  setCurrent(l) {
    ((this.current = l),
      (this.updatedAt = qe.now()),
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = HS(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, o) {
    this.events[l] || (this.events[l] = new $d());
    const r = this.events[l].add(o);
    return l === 'change'
      ? () => {
          (r(),
            Qt.read(() => {
              this.events.change.getSize() || this.stop();
            }));
        }
      : r;
  }
  clearListeners() {
    for (const l in this.events) this.events[l].clear();
  }
  attach(l, o) {
    ((this.passiveEffect = l), (this.stopPassiveEffect = o));
  }
  set(l) {
    this.passiveEffect ? this.passiveEffect(l, this.updateAndNotify) : this.updateAndNotify(l);
  }
  setWithVelocity(l, o, r) {
    (this.set(o),
      (this.prev = void 0),
      (this.prevFrameValue = l),
      (this.prevUpdatedAt = this.updatedAt - r));
  }
  jump(l, o = !0) {
    (this.updateAndNotify(l),
      (this.prev = l),
      (this.prevUpdatedAt = this.prevFrameValue = void 0),
      o && this.stop(),
      this.stopPassiveEffect && this.stopPassiveEffect());
  }
  dirty() {
    var l;
    (l = this.events.change) == null || l.notify(this.current);
  }
  addDependent(l) {
    (this.dependents || (this.dependents = new Set()), this.dependents.add(l));
  }
  removeDependent(l) {
    this.dependents && this.dependents.delete(l);
  }
  get() {
    return (Xs.current && Xs.current.push(this), this.current);
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const l = qe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > rg)
      return 0;
    const o = Math.min(this.updatedAt - this.prevUpdatedAt, rg);
    return Nv(parseFloat(this.current) - parseFloat(this.prevFrameValue), o);
  }
  start(l) {
    return (
      this.stop(),
      new Promise((o) => {
        ((this.hasAnimated = !0),
          (this.animation = l(o)),
          this.events.animationStart && this.events.animationStart.notify());
      }).then(() => {
        (this.events.animationComplete && this.events.animationComplete.notify(),
          this.clearAnimation());
      })
    );
  }
  stop() {
    (this.animation &&
      (this.animation.stop(), this.events.animationCancel && this.events.animationCancel.notify()),
      this.clearAnimation());
  }
  isAnimating() {
    return !!this.animation;
  }
  clearAnimation() {
    delete this.animation;
  }
  destroy() {
    var l, o;
    ((l = this.dependents) == null || l.clear(),
      (o = this.events.destroy) == null || o.notify(),
      this.clearListeners(),
      this.stop(),
      this.stopPassiveEffect && this.stopPassiveEffect());
  }
}
function Ri(i, l) {
  return new kS(i, l);
}
function l1(i, l) {
  if (i != null && i.inherit && l) {
    const { inherit: o, ...r } = i;
    return { ...l, ...r };
  }
  return i;
}
function oh(i, l) {
  const o = (i == null ? void 0 : i[l]) ?? (i == null ? void 0 : i.default) ?? i;
  return o !== i ? l1(o, i) : o;
}
const qS = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  YS = (i) => ({
    type: 'spring',
    stiffness: 550,
    damping: i === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  GS = { type: 'keyframes', duration: 0.8 },
  XS = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  QS = (i, { keyframes: l }) =>
    l.length > 2 ? GS : Bl.has(i) ? (i.startsWith('scale') ? YS(l[1]) : qS) : XS,
  ZS = new Set([
    'when',
    'delay',
    'delayChildren',
    'staggerChildren',
    'staggerDirection',
    'repeat',
    'repeatType',
    'repeatDelay',
    'from',
    'elapsed',
  ]);
function KS(i) {
  for (const l in i) if (!ZS.has(l)) return !0;
  return !1;
}
const rh =
    (i, l, o, r = {}, c, m) =>
    (h) => {
      const p = oh(r, i) || {},
        v = p.delay || r.delay || 0;
      let { elapsed: b = 0 } = r;
      b = b - on(v);
      const x = {
        keyframes: Array.isArray(o) ? o : [null, o],
        ease: 'easeOut',
        velocity: l.getVelocity(),
        ...p,
        delay: -b,
        onUpdate: (w) => {
          (l.set(w), p.onUpdate && p.onUpdate(w));
        },
        onComplete: () => {
          (h(), p.onComplete && p.onComplete());
        },
        name: i,
        motionValue: l,
        element: m ? void 0 : c,
      };
      (KS(p) || Object.assign(x, QS(i, x)),
        x.duration && (x.duration = on(x.duration)),
        x.repeatDelay && (x.repeatDelay = on(x.repeatDelay)),
        x.from !== void 0 && (x.keyframes[0] = x.from));
      let y = !1;
      if (
        ((x.type === !1 || (x.duration === 0 && !x.repeatDelay)) &&
          (Od(x), x.delay === 0 && (y = !0)),
        (Ja.instantAnimations ||
          Ja.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          p.skipAnimations) &&
          ((y = !0), Od(x), (x.delay = 0)),
        (x.allowFlatten = !p.type && !p.ease),
        y && !m && l.get() !== void 0)
      ) {
        const w = cu(x.keyframes, p);
        if (w !== void 0) {
          Qt.update(() => {
            (x.onUpdate(w), x.onComplete());
          });
          return;
        }
      }
      return p.isSync ? new Wr(x) : new BS(x);
    },
  PS = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function JS(i) {
  const l = PS.exec(i);
  if (!l) return [,];
  const [, o, r, c] = l;
  return [`--${o ?? r}`, c];
}
function s1(i, l, o = 1) {
  const [r, c] = JS(i);
  if (!r) return;
  const m = window.getComputedStyle(l).getPropertyValue(r);
  if (m) {
    const h = m.trim();
    return bv(h) ? parseFloat(h) : h;
  }
  return th(c) ? s1(c, l, o + 1) : c;
}
function ug(i) {
  const l = [{}, {}];
  return (
    i == null ||
      i.values.forEach((o, r) => {
        ((l[0][r] = o.get()), (l[1][r] = o.getVelocity()));
      }),
    l
  );
}
function uh(i, l, o, r) {
  if (typeof l == 'function') {
    const [c, m] = ug(r);
    l = l(o !== void 0 ? o : i.custom, c, m);
  }
  if ((typeof l == 'string' && (l = i.variants && i.variants[l]), typeof l == 'function')) {
    const [c, m] = ug(r);
    l = l(o !== void 0 ? o : i.custom, c, m);
  }
  return l;
}
function Oi(i, l, o) {
  const r = i.getProps();
  return uh(r, l, o !== void 0 ? o : r.custom, i);
}
const o1 = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...Ll]),
  Rd = (i) => Array.isArray(i);
function FS(i, l, o) {
  i.hasValue(l) ? i.getValue(l).set(o) : i.addValue(l, Ri(o));
}
function $S(i) {
  return Rd(i) ? i[i.length - 1] || 0 : i;
}
function IS(i, l) {
  const o = Oi(i, l);
  let { transitionEnd: r = {}, transition: c = {}, ...m } = o || {};
  m = { ...m, ...r };
  for (const h in m) {
    const p = $S(m[h]);
    FS(i, h, p);
  }
}
const be = (i) => !!(i && i.getVelocity);
function WS(i) {
  return !!(be(i) && i.add);
}
function zd(i, l) {
  const o = i.getValue('willChange');
  if (WS(o)) return o.add(l);
  if (!o && Ja.WillChange) {
    const r = new Ja.WillChange('auto');
    (i.addValue('willChange', r), r.add(l));
  }
}
function ch(i) {
  return i.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const t5 = 'framerAppearId',
  r1 = 'data-' + ch(t5);
function u1(i) {
  return i.props[r1];
}
function e5({ protectedKeys: i, needsAnimating: l }, o) {
  const r = i.hasOwnProperty(o) && l[o] !== !0;
  return ((l[o] = !1), r);
}
function c1(i, l, { delay: o = 0, transitionOverride: r, type: c } = {}) {
  let { transition: m, transitionEnd: h, ...p } = l;
  const v = i.getDefaultTransition();
  m = m ? l1(m, v) : v;
  const b = m == null ? void 0 : m.reduceMotion,
    x = m == null ? void 0 : m.skipAnimations;
  r && (m = r);
  const y = [],
    w = c && i.animationState && i.animationState.getState()[c],
    j = m == null ? void 0 : m.path;
  j && j.animateVisualElement(i, p, m, o, y);
  for (const N in p) {
    const E = i.getValue(N, i.latestValues[N] ?? null),
      T = p[N];
    if (T === void 0 || (w && e5(w, N))) continue;
    const V = { delay: o, ...oh(m || {}, N) };
    x && (V.skipAnimations = !0);
    const L = E.get();
    if (L !== void 0 && !E.isAnimating() && !Array.isArray(T) && T === L && !V.velocity) {
      Qt.update(() => E.set(T));
      continue;
    }
    let Y = !1;
    if (window.MotionHandoffAnimation) {
      const W = u1(i);
      if (W) {
        const Z = window.MotionHandoffAnimation(W, N, Qt);
        Z !== null && ((V.startTime = Z), (Y = !0));
      }
    }
    zd(i, N);
    const Q = b ?? i.shouldReduceMotion;
    E.start(rh(N, E, T, Q && o1.has(N) ? { type: !1 } : V, i, Y));
    const X = E.animation;
    X && y.push(X);
  }
  if (h) {
    const N = () =>
      Qt.update(() => {
        h && IS(i, h);
      });
    y.length ? Promise.all(y).then(N) : N();
  }
  return y;
}
function _d(i, l, o = {}) {
  var v;
  const r = Oi(
    i,
    l,
    o.type === 'exit' ? ((v = i.presenceContext) == null ? void 0 : v.custom) : void 0
  );
  let { transition: c = i.getDefaultTransition() || {} } = r || {};
  o.transitionOverride && (c = o.transitionOverride);
  const m = r ? () => Promise.all(c1(i, r, o)) : () => Promise.resolve(),
    h =
      i.variantChildren && i.variantChildren.size
        ? (b = 0) => {
            const { delayChildren: x = 0, staggerChildren: y, staggerDirection: w } = c;
            return n5(i, l, b, x, y, w, o);
          }
        : () => Promise.resolve(),
    { when: p } = c;
  if (p) {
    const [b, x] = p === 'beforeChildren' ? [m, h] : [h, m];
    return b().then(() => x());
  } else return Promise.all([m(), h(o.delay)]);
}
function n5(i, l, o = 0, r = 0, c = 0, m = 1, h) {
  const p = [];
  for (const v of i.variantChildren)
    (v.notify('AnimationStart', l),
      p.push(
        _d(v, l, {
          ...h,
          delay: o + (typeof r == 'function' ? 0 : r) + i1(i.variantChildren, v, r, c, m),
        }).then(() => v.notify('AnimationComplete', l))
      ));
  return Promise.all(p);
}
function a5(i, l, o = {}) {
  i.notify('AnimationStart', l);
  let r;
  if (Array.isArray(l)) {
    const c = l.map((m) => _d(i, m, o));
    r = Promise.all(c);
  } else if (typeof l == 'string') r = _d(i, l, o);
  else {
    const c = typeof l == 'function' ? Oi(i, l, o.custom) : l;
    r = Promise.all(c1(i, c, o));
  }
  return r.then(() => {
    i.notify('AnimationComplete', l);
  });
}
const i5 = { test: (i) => i === 'auto', parse: (i) => i },
  f1 = (i) => (l) => l.test(i),
  d1 = [Ul, it, Pn, ya, Ow, Dw, i5],
  cg = (i) => d1.find(f1(i));
function l5(i) {
  return typeof i == 'number' ? i === 0 : i !== null ? i === 'none' || i === '0' || Sv(i) : !0;
}
const s5 = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function o5(i) {
  const [l, o] = i.slice(0, -1).split('(');
  if (l === 'drop-shadow') return i;
  const [r] = o.match(eh) || [];
  if (!r) return i;
  const c = o.replace(r, '');
  let m = s5.has(l) ? 1 : 0;
  return (r !== o && (m *= 100), l + '(' + m + c + ')');
}
const r5 = /\b([a-z-]*)\(.*?\)/gu,
  Vd = {
    ...zn,
    getAnimatableNone: (i) => {
      const l = i.match(r5);
      return l ? l.map(o5).join(' ') : i;
    },
  },
  Ud = {
    ...zn,
    getAnimatableNone: (i) => {
      const l = zn.parse(i);
      return zn.createTransformer(i)(
        l.map((r) => (typeof r == 'number' ? 0 : typeof r == 'object' ? { ...r, alpha: 1 } : r))
      );
    },
  },
  fg = { ...Ul, transform: Math.round },
  u5 = {
    rotate: ya,
    pathRotation: ya,
    rotateX: ya,
    rotateY: ya,
    rotateZ: ya,
    scale: Ur,
    scaleX: Ur,
    scaleY: Ur,
    scaleZ: Ur,
    skew: ya,
    skewX: ya,
    skewY: ya,
    distance: it,
    translateX: it,
    translateY: it,
    translateZ: it,
    x: it,
    y: it,
    z: it,
    perspective: it,
    transformPerspective: it,
    opacity: Fs,
    originX: $y,
    originY: $y,
    originZ: it,
  },
  tu = {
    borderWidth: it,
    borderTopWidth: it,
    borderRightWidth: it,
    borderBottomWidth: it,
    borderLeftWidth: it,
    borderRadius: it,
    borderTopLeftRadius: it,
    borderTopRightRadius: it,
    borderBottomRightRadius: it,
    borderBottomLeftRadius: it,
    width: it,
    maxWidth: it,
    height: it,
    maxHeight: it,
    top: it,
    right: it,
    bottom: it,
    left: it,
    inset: it,
    insetBlock: it,
    insetBlockStart: it,
    insetBlockEnd: it,
    insetInline: it,
    insetInlineStart: it,
    insetInlineEnd: it,
    padding: it,
    paddingTop: it,
    paddingRight: it,
    paddingBottom: it,
    paddingLeft: it,
    paddingBlock: it,
    paddingBlockStart: it,
    paddingBlockEnd: it,
    paddingInline: it,
    paddingInlineStart: it,
    paddingInlineEnd: it,
    margin: it,
    marginTop: it,
    marginRight: it,
    marginBottom: it,
    marginLeft: it,
    marginBlock: it,
    marginBlockStart: it,
    marginBlockEnd: it,
    marginInline: it,
    marginInlineStart: it,
    marginInlineEnd: it,
    fontSize: it,
    backgroundPositionX: it,
    backgroundPositionY: it,
    ...u5,
    zIndex: fg,
    fillOpacity: Fs,
    strokeOpacity: Fs,
    numOctaves: fg,
  },
  c5 = {
    ...tu,
    color: de,
    backgroundColor: de,
    outlineColor: de,
    fill: de,
    stroke: de,
    borderColor: de,
    borderTopColor: de,
    borderRightColor: de,
    borderBottomColor: de,
    borderLeftColor: de,
    filter: Vd,
    WebkitFilter: Vd,
    mask: Ud,
    WebkitMask: Ud,
  },
  h1 = (i) => c5[i],
  f5 = new Set([Vd, Ud]);
function m1(i, l) {
  let o = h1(i);
  return (f5.has(o) || (o = zn), o.getAnimatableNone ? o.getAnimatableNone(l) : void 0);
}
const d5 = new Set(['auto', 'none', '0']);
function h5(i, l, o) {
  let r = 0,
    c;
  for (; r < i.length && !c;) {
    const m = i[r];
    (typeof m == 'string' && !d5.has(m) && Vl(m).values.length && (c = i[r]), r++);
  }
  if (c && o) for (const m of l) i[m] = m1(o, c);
}
class m5 extends sh {
  constructor(l, o, r, c, m) {
    super(l, o, r, c, m, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: o, name: r } = this;
    if (!o || !o.current) return;
    super.readKeyframes();
    for (let x = 0; x < l.length; x++) {
      let y = l[x];
      if (typeof y == 'string' && ((y = y.trim()), th(y))) {
        const w = s1(y, o.current);
        (w !== void 0 && (l[x] = w), x === l.length - 1 && (this.finalKeyframe = y));
      }
    }
    if ((this.resolveNoneKeyframes(), !o1.has(r) || l.length !== 2)) return;
    const [c, m] = l,
      h = cg(c),
      p = cg(m),
      v = Fy(c),
      b = Fy(m);
    if (v !== b && Ka[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (h !== p)
      if (lg(h) && lg(p))
        for (let x = 0; x < l.length; x++) {
          const y = l[x];
          typeof y == 'string' && (l[x] = parseFloat(y));
        }
      else Ka[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: o } = this,
      r = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || l5(l[c])) && r.push(c);
    r.length && h5(l, r, o);
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: o, name: r } = this;
    if (!l || !l.current) return;
    (r === 'height' && (this.suspendedScrollY = window.pageYOffset),
      (this.measuredOrigin = Ka[r](l.measureViewportBox(), window.getComputedStyle(l.current))),
      (o[0] = this.measuredOrigin));
    const c = o[o.length - 1];
    c !== void 0 && l.getValue(r, c).jump(c, !1);
  }
  measureEndState() {
    var p;
    const { element: l, name: o, unresolvedKeyframes: r } = this;
    if (!l || !l.current) return;
    const c = l.getValue(o);
    c && c.jump(this.measuredOrigin, !1);
    const m = r.length - 1,
      h = r[m];
    ((r[m] = Ka[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      h !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = h),
      (p = this.removedTransforms) != null &&
        p.length &&
        this.removedTransforms.forEach(([v, b]) => {
          l.getValue(v).set(b);
        }),
      this.resolveNoneKeyframes());
  }
}
const fh = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function p1(i, l, o) {
  if (i == null) return [];
  if (i instanceof EventTarget) return [i];
  if (typeof i == 'string') {
    let r = document;
    const c = (o == null ? void 0 : o[i]) ?? r.querySelectorAll(i);
    return c ? Array.from(c) : [];
  }
  return Array.from(i).filter((r) => r != null);
}
const Ld = (i, l) => (l && typeof i == 'number' ? l.transform(i) : i);
function Yr(i) {
  return wv(i) && 'offsetHeight' in i && !('ownerSVGElement' in i);
}
const { schedule: dh } = Vv(queueMicrotask, !1),
  Rn = { x: !1, y: !1 };
function y1() {
  return Rn.x || Rn.y;
}
function p5(i) {
  return i === 'x' || i === 'y'
    ? Rn[i]
      ? null
      : ((Rn[i] = !0),
        () => {
          Rn[i] = !1;
        })
    : Rn.x || Rn.y
      ? null
      : ((Rn.x = Rn.y = !0),
        () => {
          Rn.x = Rn.y = !1;
        });
}
function g1(i, l) {
  const o = p1(i),
    r = new AbortController(),
    c = { passive: !0, ...l, signal: r.signal };
  return [o, c, () => r.abort()];
}
function y5(i) {
  return !(i.pointerType === 'touch' || y1());
}
function g5(i, l, o = {}) {
  const [r, c, m] = g1(i, o);
  return (
    r.forEach((h) => {
      let p = !1,
        v = !1,
        b;
      const x = () => {
          h.removeEventListener('pointerleave', N);
        },
        y = (T) => {
          (b && (b(T), (b = void 0)), x());
        },
        w = (T) => {
          ((p = !1),
            window.removeEventListener('pointerup', w),
            window.removeEventListener('pointercancel', w),
            v && ((v = !1), y(T)));
        },
        j = () => {
          ((p = !0),
            window.addEventListener('pointerup', w, c),
            window.addEventListener('pointercancel', w, c));
        },
        N = (T) => {
          if (T.pointerType !== 'touch') {
            if (p) {
              v = !0;
              return;
            }
            y(T);
          }
        },
        E = (T) => {
          if (!y5(T)) return;
          v = !1;
          const V = l(h, T);
          typeof V == 'function' && ((b = V), h.addEventListener('pointerleave', N, c));
        };
      (h.addEventListener('pointerenter', E, c), h.addEventListener('pointerdown', j, c));
    }),
    m
  );
}
const v1 = (i, l) => (l ? (i === l ? !0 : v1(i, l.parentElement)) : !1),
  hh = (i) =>
    i.pointerType === 'mouse' ? typeof i.button != 'number' || i.button <= 0 : i.isPrimary !== !1,
  v5 = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function x5(i) {
  return v5.has(i.tagName) || i.isContentEditable === !0;
}
const b5 = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function w5(i) {
  return b5.has(i.tagName) || i.isContentEditable === !0;
}
const Gr = new WeakSet();
function dg(i) {
  return (l) => {
    l.key === 'Enter' && i(l);
  };
}
function ld(i, l) {
  i.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const S5 = (i, l) => {
  const o = i.currentTarget;
  if (!o) return;
  const r = dg(() => {
    if (Gr.has(o)) return;
    ld(o, 'down');
    const c = dg(() => {
        ld(o, 'up');
      }),
      m = () => ld(o, 'cancel');
    (o.addEventListener('keyup', c, l), o.addEventListener('blur', m, l));
  });
  (o.addEventListener('keydown', r, l),
    o.addEventListener('blur', () => o.removeEventListener('keydown', r), l));
};
function hg(i) {
  return hh(i) && !y1();
}
const mg = new WeakSet();
function T5(i, l, o = {}) {
  const [r, c, m] = g1(i, o),
    h = (p) => {
      const v = p.currentTarget;
      if (!hg(p) || mg.has(p)) return;
      (Gr.add(v), o.stopPropagation && mg.add(p));
      const b = l(v, p),
        x = { ...c, capture: !0 },
        y = (N, E) => {
          (window.removeEventListener('pointerup', w, x),
            window.removeEventListener('pointercancel', j, x),
            Gr.has(v) && Gr.delete(v),
            hg(N) && typeof b == 'function' && b(N, { success: E }));
        },
        w = (N) => {
          y(N, v === window || v === document || o.useGlobalTarget || v1(v, N.target));
        },
        j = (N) => {
          y(N, !1);
        };
      (window.addEventListener('pointerup', w, x), window.addEventListener('pointercancel', j, x));
    };
  return (
    r.forEach((p) => {
      ((o.useGlobalTarget ? window : p).addEventListener('pointerdown', h, c),
        Yr(p) &&
          (p.addEventListener('focus', (b) => S5(b, c)),
          !x5(p) && !p.hasAttribute('tabindex') && (p.tabIndex = 0)));
    }),
    m
  );
}
function mh(i) {
  return wv(i) && 'ownerSVGElement' in i;
}
const Xr = new WeakMap();
let Za;
const x1 = (i, l, o) => (r, c) =>
    c && c[0] ? c[0][i + 'Size'] : mh(r) && 'getBBox' in r ? r.getBBox()[l] : r[o],
  N5 = x1('inline', 'width', 'offsetWidth'),
  j5 = x1('block', 'height', 'offsetHeight');
function A5({ target: i, borderBoxSize: l }) {
  var o;
  (o = Xr.get(i)) == null ||
    o.forEach((r) => {
      r(i, {
        get width() {
          return N5(i, l);
        },
        get height() {
          return j5(i, l);
        },
      });
    });
}
function E5(i) {
  i.forEach(A5);
}
function C5() {
  typeof ResizeObserver > 'u' || (Za = new ResizeObserver(E5));
}
function M5(i, l) {
  Za || C5();
  const o = p1(i);
  return (
    o.forEach((r) => {
      let c = Xr.get(r);
      (c || ((c = new Set()), Xr.set(r, c)), c.add(l), Za == null || Za.observe(r));
    }),
    () => {
      o.forEach((r) => {
        const c = Xr.get(r);
        (c == null || c.delete(l), (c != null && c.size) || Za == null || Za.unobserve(r));
      });
    }
  );
}
const Qr = new Set();
let zl;
function D5() {
  ((zl = () => {
    const i = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    Qr.forEach((l) => l(i));
  }),
    window.addEventListener('resize', zl));
}
function O5(i) {
  return (
    Qr.add(i),
    zl || D5(),
    () => {
      (Qr.delete(i),
        !Qr.size &&
          typeof zl == 'function' &&
          (window.removeEventListener('resize', zl), (zl = void 0)));
    }
  );
}
function pg(i, l) {
  return typeof i == 'function' ? O5(i) : M5(i, l);
}
function R5(i) {
  return mh(i) && i.tagName === 'svg';
}
function z5(...i) {
  const l = !Array.isArray(i[0]),
    o = l ? 0 : -1,
    r = i[0 + o],
    c = i[1 + o],
    m = i[2 + o],
    h = i[3 + o],
    p = Zv(c, m, h);
  return l ? p(r) : p;
}
const _5 = [...d1, de, zn],
  V5 = (i) => _5.find(f1(i)),
  yg = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  _l = () => ({ x: yg(), y: yg() }),
  gg = () => ({ min: 0, max: 0 }),
  me = () => ({ x: gg(), y: gg() }),
  U5 = new WeakMap();
function fu(i) {
  return i !== null && typeof i == 'object' && typeof i.start == 'function';
}
function $s(i) {
  return typeof i == 'string' || Array.isArray(i);
}
const ph = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  yh = ['initial', ...ph];
function du(i) {
  return fu(i.animate) || yh.some((l) => $s(i[l]));
}
function b1(i) {
  return !!(du(i) || i.variants);
}
function L5(i, l, o) {
  for (const r in l) {
    const c = l[r],
      m = o[r];
    if (be(c)) i.addValue(r, c);
    else if (be(m)) i.addValue(r, Ri(c, { owner: i }));
    else if (m !== c)
      if (i.hasValue(r)) {
        const h = i.getValue(r);
        h.liveStyle === !0 ? h.jump(c) : h.hasAnimated || h.set(c);
      } else {
        const h = i.getStaticValue(r);
        i.addValue(r, Ri(h !== void 0 ? h : c, { owner: i }));
      }
  }
  for (const r in o) l[r] === void 0 && i.removeValue(r);
  return l;
}
const Bd = { current: null },
  w1 = { current: !1 },
  B5 = typeof window < 'u';
function H5() {
  if (((w1.current = !0), !!B5))
    if (window.matchMedia) {
      const i = window.matchMedia('(prefers-reduced-motion)'),
        l = () => (Bd.current = i.matches);
      (i.addEventListener('change', l), l());
    } else Bd.current = !1;
}
const vg = [
  'AnimationStart',
  'AnimationComplete',
  'Update',
  'BeforeLayoutMeasure',
  'LayoutMeasure',
  'LayoutAnimationStart',
  'LayoutAnimationComplete',
];
let eu = {};
function S1(i) {
  eu = i;
}
function k5() {
  return eu;
}
class q5 {
  scrapeMotionValuesFromProps(l, o, r) {
    return {};
  }
  constructor(
    {
      parent: l,
      props: o,
      presenceContext: r,
      reducedMotionConfig: c,
      skipAnimations: m,
      blockInitialAnimation: h,
      visualState: p,
    },
    v = {}
  ) {
    ((this.current = null),
      (this.children = new Set()),
      (this.isVariantNode = !1),
      (this.isControllingVariants = !1),
      (this.shouldReduceMotion = null),
      (this.shouldSkipAnimations = !1),
      (this.values = new Map()),
      (this.KeyframeResolver = sh),
      (this.features = {}),
      (this.valueSubscriptions = new Map()),
      (this.prevMotionValues = {}),
      (this.hasBeenMounted = !1),
      (this.events = {}),
      (this.propEventSubscriptions = {}),
      (this.notifyUpdate = () => this.notify('Update', this.latestValues)),
      (this.render = () => {
        this.current &&
          (this.triggerBuild(),
          this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
      }),
      (this.renderScheduledAt = 0),
      (this.scheduleRender = () => {
        const j = qe.now();
        this.renderScheduledAt < j &&
          ((this.renderScheduledAt = j), Qt.render(this.render, !1, !0));
      }));
    const { latestValues: b, renderState: x } = p;
    ((this.latestValues = b),
      (this.baseTarget = { ...b }),
      (this.initialValues = o.initial ? { ...b } : {}),
      (this.renderState = x),
      (this.parent = l),
      (this.props = o),
      (this.presenceContext = r),
      (this.depth = l ? l.depth + 1 : 0),
      (this.reducedMotionConfig = c),
      (this.skipAnimationsConfig = m),
      (this.options = v),
      (this.blockInitialAnimation = !!h),
      (this.isControllingVariants = du(o)),
      (this.isVariantNode = b1(o)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: y, ...w } = this.scrapeMotionValuesFromProps(o, {}, this);
    for (const j in w) {
      const N = w[j];
      b[j] !== void 0 && be(N) && N.set(b[j]);
    }
  }
  mount(l) {
    var o, r;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((o = this.values.get(c)) == null || o.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      U5.set(l, this),
      this.projection && !this.projection.instance && this.projection.mount(l),
      this.parent &&
        this.isVariantNode &&
        !this.isControllingVariants &&
        (this.removeFromVariantTree = this.parent.addVariantChild(this)),
      this.values.forEach((c, m) => this.bindToMotionValue(m, c)),
      this.reducedMotionConfig === 'never'
        ? (this.shouldReduceMotion = !1)
        : this.reducedMotionConfig === 'always'
          ? (this.shouldReduceMotion = !0)
          : (w1.current || H5(), (this.shouldReduceMotion = Bd.current)),
      (this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1),
      (r = this.parent) == null || r.addChild(this),
      this.update(this.props, this.presenceContext),
      (this.hasBeenMounted = !0));
  }
  unmount() {
    var l;
    (this.projection && this.projection.unmount(),
      va(this.notifyUpdate),
      va(this.render),
      this.valueSubscriptions.forEach((o) => o()),
      this.valueSubscriptions.clear(),
      this.removeFromVariantTree && this.removeFromVariantTree(),
      (l = this.parent) == null || l.removeChild(this));
    for (const o in this.events) this.events[o].clear();
    for (const o in this.features) {
      const r = this.features[o];
      r && (r.unmount(), (r.isMounted = !1));
    }
    this.current = null;
  }
  addChild(l) {
    (this.children.add(l),
      this.enteringChildren ?? (this.enteringChildren = new Set()),
      this.enteringChildren.add(l));
  }
  removeChild(l) {
    (this.children.delete(l), this.enteringChildren && this.enteringChildren.delete(l));
  }
  bindToMotionValue(l, o) {
    if (
      (this.valueSubscriptions.has(l) && this.valueSubscriptions.get(l)(),
      o.accelerate && a1.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: h, keyframes: p, times: v, ease: b, duration: x } = o.accelerate,
        y = new e1({
          element: this.current,
          name: l,
          keyframes: p,
          times: v,
          ease: b,
          duration: on(x),
        }),
        w = h(y);
      this.valueSubscriptions.set(l, () => {
        (w(), y.cancel());
      });
      return;
    }
    const r = Bl.has(l);
    r && this.onBindTransform && this.onBindTransform();
    const c = o.on('change', (h) => {
      ((this.latestValues[l] = h),
        this.props.onUpdate && Qt.preRender(this.notifyUpdate),
        r && this.projection && (this.projection.isTransformDirty = !0),
        this.scheduleRender());
    });
    let m;
    (typeof window < 'u' &&
      window.MotionCheckAppearSync &&
      (m = window.MotionCheckAppearSync(this, l, o)),
      this.valueSubscriptions.set(l, () => {
        (c(), m && m());
      }));
  }
  sortNodePosition(l) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== l.type
      ? 0
      : this.sortInstanceNodePosition(this.current, l.current);
  }
  updateFeatures() {
    let l = 'animation';
    for (l in eu) {
      const o = eu[l];
      if (!o) continue;
      const { isEnabled: r, Feature: c } = o;
      if (
        (!this.features[l] && c && r(this.props) && (this.features[l] = new c(this)),
        this.features[l])
      ) {
        const m = this.features[l];
        m.isMounted ? m.update() : (m.mount(), (m.isMounted = !0));
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : me();
  }
  getStaticValue(l) {
    return this.latestValues[l];
  }
  setStaticValue(l, o) {
    this.latestValues[l] = o;
  }
  update(l, o) {
    ((l.transformTemplate || this.props.transformTemplate) && this.scheduleRender(),
      (this.prevProps = this.props),
      (this.props = l),
      (this.prevPresenceContext = this.presenceContext),
      (this.presenceContext = o));
    for (let r = 0; r < vg.length; r++) {
      const c = vg[r];
      this.propEventSubscriptions[c] &&
        (this.propEventSubscriptions[c](), delete this.propEventSubscriptions[c]);
      const m = 'on' + c,
        h = l[m];
      h && (this.propEventSubscriptions[c] = this.on(c, h));
    }
    ((this.prevMotionValues = L5(
      this,
      this.scrapeMotionValuesFromProps(l, this.prevProps || {}, this),
      this.prevMotionValues
    )),
      this.handleChildMotionValue && this.handleChildMotionValue());
  }
  getProps() {
    return this.props;
  }
  getVariant(l) {
    return this.props.variants ? this.props.variants[l] : void 0;
  }
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  getClosestVariantNode() {
    return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : void 0;
  }
  addVariantChild(l) {
    const o = this.getClosestVariantNode();
    if (o)
      return (o.variantChildren && o.variantChildren.add(l), () => o.variantChildren.delete(l));
  }
  addValue(l, o) {
    const r = this.values.get(l);
    o !== r &&
      (r && this.removeValue(l),
      this.bindToMotionValue(l, o),
      this.values.set(l, o),
      (this.latestValues[l] = o.get()));
  }
  removeValue(l) {
    this.values.delete(l);
    const o = this.valueSubscriptions.get(l);
    (o && (o(), this.valueSubscriptions.delete(l)),
      delete this.latestValues[l],
      this.removeValueFromRenderState(l, this.renderState));
  }
  hasValue(l) {
    return this.values.has(l);
  }
  getValue(l, o) {
    if (this.props.values && this.props.values[l]) return this.props.values[l];
    let r = this.values.get(l);
    return (
      r === void 0 &&
        o !== void 0 &&
        ((r = Ri(o === null ? void 0 : o, { owner: this })), this.addValue(l, r)),
      r
    );
  }
  readValue(l, o) {
    let r =
      this.latestValues[l] !== void 0 || !this.current
        ? this.latestValues[l]
        : (this.getBaseTargetFromProps(this.props, l) ??
          this.readValueFromInstance(this.current, l, this.options));
    return (
      r != null &&
        (typeof r == 'string' && (bv(r) || Sv(r))
          ? (r = parseFloat(r))
          : !V5(r) && zn.test(o) && (r = m1(l, o)),
        this.setBaseTarget(l, be(r) ? r.get() : r)),
      be(r) ? r.get() : r
    );
  }
  setBaseTarget(l, o) {
    this.baseTarget[l] = o;
  }
  getBaseTarget(l) {
    var m;
    const { initial: o } = this.props;
    let r;
    if (typeof o == 'string' || typeof o == 'object') {
      const h = uh(this.props, o, (m = this.presenceContext) == null ? void 0 : m.custom);
      h && (r = h[l]);
    }
    if (o && r !== void 0) return r;
    const c = this.getBaseTargetFromProps(this.props, l);
    return c !== void 0 && !be(c)
      ? c
      : this.initialValues[l] !== void 0 && r === void 0
        ? void 0
        : this.baseTarget[l];
  }
  on(l, o) {
    return (this.events[l] || (this.events[l] = new $d()), this.events[l].add(o));
  }
  notify(l, ...o) {
    this.events[l] && this.events[l].notify(...o);
  }
  scheduleRenderMicrotask() {
    dh.render(this.render);
  }
}
class T1 extends q5 {
  constructor() {
    (super(...arguments), (this.KeyframeResolver = m5));
  }
  sortInstanceNodePosition(l, o) {
    return l.compareDocumentPosition(o) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(l, o) {
    const r = l.style;
    return r ? r[o] : void 0;
  }
  removeValueFromRenderState(l, { vars: o, style: r }) {
    (delete o[l], delete r[l]);
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: l } = this.props;
    be(l) &&
      (this.childSubscription = l.on('change', (o) => {
        this.current && (this.current.textContent = `${o}`);
      }));
  }
}
class Fa {
  constructor(l) {
    ((this.isMounted = !1), (this.node = l));
  }
  update() {}
}
function N1({ top: i, left: l, right: o, bottom: r }) {
  return { x: { min: l, max: o }, y: { min: i, max: r } };
}
function Y5({ x: i, y: l }) {
  return { top: l.min, right: i.max, bottom: l.max, left: i.min };
}
function G5(i, l) {
  if (!l) return i;
  const o = l({ x: i.left, y: i.top }),
    r = l({ x: i.right, y: i.bottom });
  return { top: o.y, left: o.x, bottom: r.y, right: r.x };
}
function sd(i) {
  return i === void 0 || i === 1;
}
function Hd({ scale: i, scaleX: l, scaleY: o }) {
  return !sd(i) || !sd(l) || !sd(o);
}
function Ai(i) {
  return Hd(i) || j1(i) || i.z || i.rotate || i.rotateX || i.rotateY || i.skewX || i.skewY;
}
function j1(i) {
  return xg(i.x) || xg(i.y);
}
function xg(i) {
  return i && i !== '0%';
}
function nu(i, l, o) {
  const r = i - o,
    c = l * r;
  return o + c;
}
function bg(i, l, o, r, c) {
  return (c !== void 0 && (i = nu(i, c, r)), nu(i, o, r) + l);
}
function kd(i, l = 0, o = 1, r, c) {
  ((i.min = bg(i.min, l, o, r, c)), (i.max = bg(i.max, l, o, r, c)));
}
function A1(i, { x: l, y: o }) {
  (kd(i.x, l.translate, l.scale, l.originPoint), kd(i.y, o.translate, o.scale, o.originPoint));
}
const wg = 0.999999999999,
  Sg = 1.0000000000001;
function X5(i, l, o, r = !1) {
  var p;
  const c = o.length;
  if (!c) return;
  l.x = l.y = 1;
  let m, h;
  for (let v = 0; v < c; v++) {
    ((m = o[v]), (h = m.projectionDelta));
    const { visualElement: b } = m.options;
    (b && b.props.style && b.props.style.display === 'contents') ||
      (r &&
        m.options.layoutScroll &&
        m.scroll &&
        m !== m.root &&
        (Kn(i.x, -m.scroll.offset.x), Kn(i.y, -m.scroll.offset.y)),
      h && ((l.x *= h.x.scale), (l.y *= h.y.scale), A1(i, h)),
      r &&
        Ai(m.latestValues) &&
        Zr(i, m.latestValues, (p = m.layout) == null ? void 0 : p.layoutBox));
  }
  (l.x < Sg && l.x > wg && (l.x = 1), l.y < Sg && l.y > wg && (l.y = 1));
}
function Kn(i, l) {
  ((i.min += l), (i.max += l));
}
function Tg(i, l, o, r, c = 0.5) {
  const m = Xt(i.min, i.max, c);
  kd(i, l, o, m, r);
}
function Ng(i, l) {
  return typeof i == 'string' ? (parseFloat(i) / 100) * (l.max - l.min) : i;
}
function Zr(i, l, o) {
  const r = o ?? i;
  (Tg(i.x, Ng(l.x, r.x), l.scaleX, l.scale, l.originX),
    Tg(i.y, Ng(l.y, r.y), l.scaleY, l.scale, l.originY));
}
function E1(i, l) {
  return N1(G5(i.getBoundingClientRect(), l));
}
function Q5(i, l, o) {
  const r = E1(i, o),
    { scroll: c } = l;
  return (c && (Kn(r.x, c.offset.x), Kn(r.y, c.offset.y)), r);
}
const Z5 = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  K5 = Ll.length;
function P5(i, l, o) {
  let r = '',
    c = !0;
  for (let h = 0; h < K5; h++) {
    const p = Ll[h],
      v = i[p];
    if (v === void 0) continue;
    let b = !0;
    if (typeof v == 'number') b = v === (p.startsWith('scale') ? 1 : 0);
    else {
      const x = parseFloat(v);
      b = p.startsWith('scale') ? x === 1 : x === 0;
    }
    if (!b || o) {
      const x = Ld(v, tu[p]);
      if (!b) {
        c = !1;
        const y = Z5[p] || p;
        r += `${y}(${x}) `;
      }
      o && (l[p] = x);
    }
  }
  const m = i.pathRotation;
  return (
    m && ((c = !1), (r += `rotate(${Ld(m, tu.pathRotation)}) `)),
    (r = r.trim()),
    o ? (r = o(l, c ? '' : r)) : c && (r = 'none'),
    r
  );
}
function gh(i, l, o) {
  const { style: r, vars: c, transformOrigin: m } = i;
  let h = !1,
    p = !1;
  for (const v in l) {
    const b = l[v];
    if (Bl.has(v)) {
      h = !0;
      continue;
    } else if (Lv(v)) {
      c[v] = b;
      continue;
    } else {
      const x = Ld(b, tu[v]);
      v.startsWith('origin') ? ((p = !0), (m[v] = x)) : (r[v] = x);
    }
  }
  if (
    (l.transform ||
      (h || o ? (r.transform = P5(l, i.transform, o)) : r.transform && (r.transform = 'none')),
    p)
  ) {
    const { originX: v = '50%', originY: b = '50%', originZ: x = 0 } = m;
    r.transformOrigin = `${v} ${b} ${x}`;
  }
}
function C1(i, { style: l, vars: o }, r, c) {
  const m = i.style;
  let h;
  for (h in l) m[h] = l[h];
  c == null || c.applyProjectionStyles(m, r);
  for (h in o) m.setProperty(h, o[h]);
}
function jg(i, l) {
  return l.max === l.min ? 0 : (i / (l.max - l.min)) * 100;
}
const Hs = {
    correct: (i, l) => {
      if (!l.target) return i;
      if (typeof i == 'string')
        if (it.test(i)) i = parseFloat(i);
        else return i;
      const o = jg(i, l.target.x),
        r = jg(i, l.target.y);
      return `${o}% ${r}%`;
    },
  },
  J5 = {
    correct: (i, { treeScale: l, projectionDelta: o }) => {
      const r = i,
        c = zn.parse(i);
      if (c.length > 5) return r;
      const m = zn.createTransformer(i),
        h = typeof c[0] != 'number' ? 1 : 0,
        p = o.x.scale * l.x,
        v = o.y.scale * l.y;
      ((c[0 + h] /= p), (c[1 + h] /= v));
      const b = Xt(p, v, 0.5);
      return (
        typeof c[2 + h] == 'number' && (c[2 + h] /= b),
        typeof c[3 + h] == 'number' && (c[3 + h] /= b),
        m(c)
      );
    },
  },
  qd = {
    borderRadius: { ...Hs, applyTo: [...fh] },
    borderTopLeftRadius: Hs,
    borderTopRightRadius: Hs,
    borderBottomLeftRadius: Hs,
    borderBottomRightRadius: Hs,
    boxShadow: J5,
  };
function M1(i, { layout: l, layoutId: o }) {
  return (
    Bl.has(i) || i.startsWith('origin') || ((l || o !== void 0) && (!!qd[i] || i === 'opacity'))
  );
}
function vh(i, l, o) {
  var h;
  const r = i.style,
    c = l == null ? void 0 : l.style,
    m = {};
  if (!r) return m;
  for (const p in r)
    (be(r[p]) ||
      (c && be(c[p])) ||
      M1(p, i) ||
      ((h = o == null ? void 0 : o.getValue(p)) == null ? void 0 : h.liveStyle) !== void 0) &&
      (m[p] = r[p]);
  return m;
}
function F5(i) {
  return window.getComputedStyle(i);
}
class $5 extends T1 {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = C1));
  }
  mount(l) {
    (uu(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, o) {
    var r;
    if (Bl.has(o)) return (r = this.projection) != null && r.isProjecting ? Ad(o) : yS(l, o);
    {
      const c = F5(l),
        m = (Lv(o) ? c.getPropertyValue(o) : c[o]) || 0;
      return typeof m == 'string' ? m.trim() : m;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: o }) {
    return E1(l, o);
  }
  build(l, o, r) {
    gh(l, o, r.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return vh(l, o, r);
  }
}
const I5 = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  W5 = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function tT(i, l, o = 1, r = 0, c = !0) {
  i.pathLength = 1;
  const m = c ? I5 : W5;
  ((i[m.offset] = `${-r}`), (i[m.array] = `${l} ${o}`));
}
const eT = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function D1(
  i,
  { attrX: l, attrY: o, attrScale: r, pathLength: c, pathSpacing: m = 1, pathOffset: h = 0, ...p },
  v,
  b,
  x
) {
  if ((gh(i, p, b), v)) {
    i.style.viewBox && (i.attrs.viewBox = i.style.viewBox);
    return;
  }
  ((i.attrs = i.style), (i.style = {}));
  const { attrs: y, style: w } = i;
  (y.transform && ((w.transform = y.transform), delete y.transform),
    (w.transform || y.transformOrigin) &&
      ((w.transformOrigin = y.transformOrigin ?? '50% 50%'), delete y.transformOrigin),
    w.transform &&
      ((w.transformBox = (x == null ? void 0 : x.transformBox) ?? 'fill-box'),
      delete y.transformBox));
  for (const j of eT) y[j] !== void 0 && ((w[j] = y[j]), delete y[j]);
  (l !== void 0 && (y.x = l),
    o !== void 0 && (y.y = o),
    r !== void 0 && (y.scale = r),
    c !== void 0 && tT(y, c, m, h, !1));
}
const O1 = new Set([
    'baseFrequency',
    'diffuseConstant',
    'kernelMatrix',
    'kernelUnitLength',
    'keySplines',
    'keyTimes',
    'limitingConeAngle',
    'markerHeight',
    'markerWidth',
    'numOctaves',
    'targetX',
    'targetY',
    'surfaceScale',
    'specularConstant',
    'specularExponent',
    'stdDeviation',
    'tableValues',
    'viewBox',
    'gradientTransform',
    'pathLength',
    'startOffset',
    'textLength',
    'lengthAdjust',
  ]),
  R1 = (i) => typeof i == 'string' && i.toLowerCase() === 'svg';
function nT(i, l, o, r) {
  C1(i, l, void 0, r);
  for (const c in l.attrs) i.setAttribute(O1.has(c) ? c : ch(c), l.attrs[c]);
}
function z1(i, l, o) {
  const r = vh(i, l, o);
  for (const c in i)
    if (be(i[c]) || be(l[c])) {
      const m = Ll.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      r[m] = i[c];
    }
  return r;
}
class aT extends T1 {
  constructor() {
    (super(...arguments),
      (this.type = 'svg'),
      (this.isSVGTag = !1),
      (this.measureInstanceViewportBox = me));
  }
  getBaseTargetFromProps(l, o) {
    return l[o];
  }
  readValueFromInstance(l, o) {
    if (Bl.has(o)) {
      const r = h1(o);
      return (r && r.default) || 0;
    }
    return ((o = O1.has(o) ? o : ch(o)), l.getAttribute(o));
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return z1(l, o, r);
  }
  build(l, o, r) {
    D1(l, o, this.isSVGTag, r.transformTemplate, r.style);
  }
  renderInstance(l, o, r, c) {
    nT(l, o, r, c);
  }
  mount(l) {
    ((this.isSVGTag = R1(l.tagName)), super.mount(l));
  }
}
const iT = yh.length;
function _1(i) {
  if (!i) return;
  if (!i.isControllingVariants) {
    const o = i.parent ? _1(i.parent) || {} : {};
    return (i.props.initial !== void 0 && (o.initial = i.props.initial), o);
  }
  const l = {};
  for (let o = 0; o < iT; o++) {
    const r = yh[o],
      c = i.props[r];
    ($s(c) || c === !1) && (l[r] = c);
  }
  return l;
}
function V1(i, l) {
  if (!Array.isArray(l)) return !1;
  const o = l.length;
  if (o !== i.length) return !1;
  for (let r = 0; r < o; r++) if (l[r] !== i[r]) return !1;
  return !0;
}
const lT = [...ph].reverse(),
  sT = ph.length;
function oT(i) {
  return (l) => Promise.all(l.map(({ animation: o, options: r }) => a5(i, o, r)));
}
function rT(i) {
  let l = oT(i),
    o = Ag(),
    r = !0,
    c = !1;
  const m = (b) => (x, y) => {
    var j;
    const w = Oi(
      i,
      y,
      b === 'exit' ? ((j = i.presenceContext) == null ? void 0 : j.custom) : void 0
    );
    if (w) {
      const { transition: N, transitionEnd: E, ...T } = w;
      x = { ...x, ...T, ...E };
    }
    return x;
  };
  function h(b) {
    l = b(i);
  }
  function p(b) {
    const { props: x } = i,
      y = _1(i.parent) || {},
      w = [],
      j = new Set();
    let N = {},
      E = 1 / 0;
    for (let V = 0; V < sT; V++) {
      const L = lT[V],
        Y = o[L],
        Q = x[L] !== void 0 ? x[L] : y[L],
        X = $s(Q),
        W = L === b ? Y.isActive : null;
      W === !1 && (E = V);
      let Z = Q === y[L] && Q !== x[L] && X;
      if (
        (Z && (r || c) && i.manuallyAnimateOnMount && (Z = !1),
        (Y.protectedKeys = { ...N }),
        (!Y.isActive && W === null) || (!Q && !Y.prevProp) || fu(Q) || typeof Q == 'boolean')
      )
        continue;
      if (L === 'exit' && Y.isActive && W !== !0) {
        Y.prevResolvedValues && (N = { ...N, ...Y.prevResolvedValues });
        continue;
      }
      const G = uT(Y.prevProp, Q);
      let nt = G || (L === b && Y.isActive && !Z && X) || (V > E && X),
        J = !1;
      const st = Array.isArray(Q) ? Q : [Q];
      let pt = st.reduce(m(L), {});
      W === !1 && (pt = {});
      const { prevResolvedValues: wt = {} } = Y,
        Vt = { ...wt, ...pt },
        ct = (K) => {
          ((nt = !0), j.has(K) && ((J = !0), j.delete(K)), (Y.needsAnimating[K] = !0));
          const ft = i.getValue(K);
          ft && (ft.liveStyle = !1);
        };
      for (const K in Vt) {
        const ft = pt[K],
          $ = wt[K];
        if (N.hasOwnProperty(K)) continue;
        let gt = !1;
        (Rd(ft) && Rd($) ? (gt = !V1(ft, $) || G) : (gt = ft !== $),
          gt
            ? ft != null
              ? ct(K)
              : j.add(K)
            : ft !== void 0 && j.has(K)
              ? ct(K)
              : (Y.protectedKeys[K] = !0));
      }
      ((Y.prevProp = Q),
        (Y.prevResolvedValues = pt),
        Y.isActive && (N = { ...N, ...pt }),
        (r || c) && i.blockInitialAnimation && (nt = !1));
      const F = Z && G;
      nt &&
        (!F || J) &&
        w.push(
          ...st.map((K) => {
            const ft = { type: L };
            if (typeof K == 'string' && (r || c) && !F && i.manuallyAnimateOnMount && i.parent) {
              const { parent: $ } = i,
                gt = Oi($, K);
              if ($.enteringChildren && gt) {
                const { delayChildren: tt } = gt.transition || {};
                ft.delay = i1($.enteringChildren, i, tt);
              }
            }
            return { animation: K, options: ft };
          })
        );
    }
    if (j.size) {
      const V = {};
      if (typeof x.initial != 'boolean') {
        const L = Oi(i, Array.isArray(x.initial) ? x.initial[0] : x.initial);
        L && L.transition && (V.transition = L.transition);
      }
      (j.forEach((L) => {
        const Y = i.getBaseTarget(L),
          Q = i.getValue(L);
        (Q && (Q.liveStyle = !0), (V[L] = Y ?? null));
      }),
        w.push({ animation: V }));
    }
    let T = !!w.length;
    return (
      r && (x.initial === !1 || x.initial === x.animate) && !i.manuallyAnimateOnMount && (T = !1),
      (r = !1),
      (c = !1),
      T ? l(w) : Promise.resolve()
    );
  }
  function v(b, x) {
    var w;
    if (o[b].isActive === x) return Promise.resolve();
    ((w = i.variantChildren) == null ||
      w.forEach((j) => {
        var N;
        return (N = j.animationState) == null ? void 0 : N.setActive(b, x);
      }),
      (o[b].isActive = x));
    const y = p(b);
    for (const j in o) o[j].protectedKeys = {};
    return y;
  }
  return {
    animateChanges: p,
    setActive: v,
    setAnimateFunction: h,
    getState: () => o,
    reset: () => {
      ((o = Ag()), (c = !0));
    },
  };
}
function uT(i, l) {
  return typeof l == 'string' ? l !== i : Array.isArray(l) ? !V1(l, i) : !1;
}
function Ni(i = !1) {
  return { isActive: i, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function Ag() {
  return {
    animate: Ni(!0),
    whileInView: Ni(),
    whileHover: Ni(),
    whileTap: Ni(),
    whileDrag: Ni(),
    whileFocus: Ni(),
    exit: Ni(),
  };
}
function Yd(i, l) {
  ((i.min = l.min), (i.max = l.max));
}
function On(i, l) {
  (Yd(i.x, l.x), Yd(i.y, l.y));
}
function Eg(i, l) {
  ((i.translate = l.translate),
    (i.scale = l.scale),
    (i.originPoint = l.originPoint),
    (i.origin = l.origin));
}
const U1 = 1e-4,
  cT = 1 - U1,
  fT = 1 + U1,
  L1 = 0.01,
  dT = 0 - L1,
  hT = 0 + L1;
function Ye(i) {
  return i.max - i.min;
}
function mT(i, l, o) {
  return Math.abs(i - l) <= o;
}
function Cg(i, l, o, r = 0.5) {
  ((i.origin = r),
    (i.originPoint = Xt(l.min, l.max, i.origin)),
    (i.scale = Ye(o) / Ye(l)),
    (i.translate = Xt(o.min, o.max, i.origin) - i.originPoint),
    ((i.scale >= cT && i.scale <= fT) || isNaN(i.scale)) && (i.scale = 1),
    ((i.translate >= dT && i.translate <= hT) || isNaN(i.translate)) && (i.translate = 0));
}
function Qs(i, l, o, r) {
  (Cg(i.x, l.x, o.x, r ? r.originX : void 0), Cg(i.y, l.y, o.y, r ? r.originY : void 0));
}
function Mg(i, l, o, r = 0) {
  const c = r ? Xt(o.min, o.max, r) : o.min;
  ((i.min = c + l.min), (i.max = i.min + Ye(l)));
}
function pT(i, l, o, r) {
  (Mg(i.x, l.x, o.x, r == null ? void 0 : r.x), Mg(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function Dg(i, l, o, r = 0) {
  const c = r ? Xt(o.min, o.max, r) : o.min;
  ((i.min = l.min - c), (i.max = i.min + Ye(l)));
}
function au(i, l, o, r) {
  (Dg(i.x, l.x, o.x, r == null ? void 0 : r.x), Dg(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function Og(i, l, o, r, c) {
  return ((i -= l), (i = nu(i, 1 / o, r)), c !== void 0 && (i = nu(i, 1 / c, r)), i);
}
function yT(i, l = 0, o = 1, r = 0.5, c, m = i, h = i) {
  if (
    (Pn.test(l) && ((l = parseFloat(l)), (l = Xt(h.min, h.max, l / 100) - h.min)),
    typeof l != 'number')
  )
    return;
  let p = Xt(m.min, m.max, r);
  (i === m && (p -= l), (i.min = Og(i.min, l, o, p, c)), (i.max = Og(i.max, l, o, p, c)));
}
function Rg(i, l, [o, r, c], m, h) {
  yT(i, l[o], l[r], l[c], l.scale, m, h);
}
const gT = ['x', 'scaleX', 'originX'],
  vT = ['y', 'scaleY', 'originY'];
function zg(i, l, o, r) {
  (Rg(i.x, l, gT, o ? o.x : void 0, r ? r.x : void 0),
    Rg(i.y, l, vT, o ? o.y : void 0, r ? r.y : void 0));
}
function _g(i) {
  return i.translate === 0 && i.scale === 1;
}
function B1(i) {
  return _g(i.x) && _g(i.y);
}
function Vg(i, l) {
  return i.min === l.min && i.max === l.max;
}
function xT(i, l) {
  return Vg(i.x, l.x) && Vg(i.y, l.y);
}
function Ug(i, l) {
  return Math.round(i.min) === Math.round(l.min) && Math.round(i.max) === Math.round(l.max);
}
function H1(i, l) {
  return Ug(i.x, l.x) && Ug(i.y, l.y);
}
function Lg(i) {
  return Ye(i.x) / Ye(i.y);
}
function Bg(i, l) {
  return i.translate === l.translate && i.scale === l.scale && i.originPoint === l.originPoint;
}
function Zn(i) {
  return [i('x'), i('y')];
}
function bT(i, l, o) {
  let r = '';
  const c = i.x.translate / l.x,
    m = i.y.translate / l.y,
    h = (o == null ? void 0 : o.z) || 0;
  if (
    ((c || m || h) && (r = `translate3d(${c}px, ${m}px, ${h}px) `),
    (l.x !== 1 || l.y !== 1) && (r += `scale(${1 / l.x}, ${1 / l.y}) `),
    o)
  ) {
    const {
      transformPerspective: b,
      rotate: x,
      pathRotation: y,
      rotateX: w,
      rotateY: j,
      skewX: N,
      skewY: E,
    } = o;
    (b && (r = `perspective(${b}px) ${r}`),
      x && (r += `rotate(${x}deg) `),
      y && (r += `rotate(${y}deg) `),
      w && (r += `rotateX(${w}deg) `),
      j && (r += `rotateY(${j}deg) `),
      N && (r += `skewX(${N}deg) `),
      E && (r += `skewY(${E}deg) `));
  }
  const p = i.x.scale * l.x,
    v = i.y.scale * l.y;
  return ((p !== 1 || v !== 1) && (r += `scale(${p}, ${v})`), r || 'none');
}
const wT = fh.length,
  Hg = (i) => (typeof i == 'string' ? parseFloat(i) : i),
  kg = (i) => typeof i == 'number' || it.test(i);
function ST(i, l, o, r, c, m) {
  c
    ? ((i.opacity = Xt(0, o.opacity ?? 1, TT(r))), (i.opacityExit = Xt(l.opacity ?? 1, 0, NT(r))))
    : m && (i.opacity = Xt(l.opacity ?? 1, o.opacity ?? 1, r));
  for (let h = 0; h < wT; h++) {
    const p = fh[h];
    let v = qg(l, p),
      b = qg(o, p);
    if (v === void 0 && b === void 0) continue;
    (v || (v = 0),
      b || (b = 0),
      v === 0 || b === 0 || kg(v) === kg(b)
        ? ((i[p] = Math.max(Xt(Hg(v), Hg(b), r), 0)), (Pn.test(b) || Pn.test(v)) && (i[p] += '%'))
        : (i[p] = b));
  }
  (l.rotate || o.rotate) && (i.rotate = Xt(l.rotate || 0, o.rotate || 0, r));
}
function qg(i, l) {
  return i[l] !== void 0 ? i[l] : i.borderRadius;
}
const TT = k1(0, 0.5, Ov),
  NT = k1(0.5, 0.95, wn);
function k1(i, l, o) {
  return (r) => (r < i ? 0 : r > l ? 1 : o(Js(i, l, r)));
}
function jT(i, l, o) {
  const r = be(i) ? i : Ri(i);
  return (r.start(rh('', r, l, o)), r.animation);
}
function Is(i, l, o, r = { passive: !0 }) {
  return (i.addEventListener(l, o, r), () => i.removeEventListener(l, o, r));
}
const AT = (i, l) => i.depth - l.depth;
class ET {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (Fd(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (Jr(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(AT), (this.isDirty = !1), this.children.forEach(l));
  }
}
function CT(i, l) {
  const o = qe.now(),
    r = ({ timestamp: c }) => {
      const m = c - o;
      m >= l && (va(r), i(m - l));
    };
  return (Qt.setup(r, !0), () => va(r));
}
function Kr(i) {
  return be(i) ? i.get() : i;
}
class MT {
  constructor() {
    this.members = [];
  }
  add(l) {
    Fd(this.members, l);
    for (let o = this.members.length - 1; o >= 0; o--) {
      const r = this.members[o];
      if (r === l || r === this.lead || r === this.prevLead) continue;
      const c = r.instance;
      (!c || c.isConnected === !1) && !r.snapshot && (Jr(this.members, r), r.unmount());
    }
    l.scheduleRender();
  }
  remove(l) {
    if ((Jr(this.members, l), l === this.prevLead && (this.prevLead = void 0), l === this.lead)) {
      const o = this.members[this.members.length - 1];
      o && this.promote(o);
    }
  }
  relegate(l) {
    var o;
    for (let r = this.members.indexOf(l) - 1; r >= 0; r--) {
      const c = this.members[r];
      if (c.isPresent !== !1 && ((o = c.instance) == null ? void 0 : o.isConnected) !== !1)
        return (this.promote(c), !0);
    }
    return !1;
  }
  promote(l, o) {
    var c;
    const r = this.lead;
    if (l !== r && ((this.prevLead = r), (this.lead = l), l.show(), r)) {
      (r.updateSnapshot(), l.scheduleRender());
      const { layoutDependency: m } = r.options,
        { layoutDependency: h } = l.options;
      ((m === void 0 || m !== h) &&
        ((l.resumeFrom = r),
        o && (r.preserveOpacity = !0),
        r.snapshot &&
          ((l.snapshot = r.snapshot),
          (l.snapshot.latestValues = r.animationValues || r.latestValues)),
        (c = l.root) != null && c.isUpdating && (l.isLayoutDirty = !0)),
        l.options.crossfade === !1 && r.hide());
    }
  }
  exitAnimationComplete() {
    this.members.forEach((l) => {
      var o, r, c, m, h;
      ((r = (o = l.options).onExitComplete) == null || r.call(o),
        (h = (c = l.resumingFrom) == null ? void 0 : (m = c.options).onExitComplete) == null ||
          h.call(m));
    });
  }
  scheduleRender() {
    this.members.forEach((l) => l.instance && l.scheduleRender(!1));
  }
  removeLeadSnapshot() {
    var l;
    (l = this.lead) != null && l.snapshot && (this.lead.snapshot = void 0);
  }
}
const Pr = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 },
  od = ['', 'X', 'Y', 'Z'],
  DT = 1e3;
let OT = 0;
function rd(i, l, o, r) {
  const { latestValues: c } = l;
  c[i] && ((o[i] = c[i]), l.setStaticValue(i, 0), r && (r[i] = 0));
}
function q1(i) {
  if (((i.hasCheckedOptimisedAppear = !0), i.root === i)) return;
  const { visualElement: l } = i.options;
  if (!l) return;
  const o = u1(l);
  if (window.MotionHasOptimisedAnimation(o, 'transform')) {
    const { layout: c, layoutId: m } = i.options;
    window.MotionCancelOptimisedAnimation(o, 'transform', Qt, !(c || m));
  }
  const { parent: r } = i;
  r && !r.hasCheckedOptimisedAppear && q1(r);
}
function Y1({
  attachResizeListener: i,
  defaultParent: l,
  measureScroll: o,
  checkIsScrollRoot: r,
  resetTransform: c,
}) {
  return class {
    constructor(h = {}, p = l == null ? void 0 : l()) {
      ((this.id = OT++),
        (this.animationId = 0),
        (this.animationCommitId = 0),
        (this.children = new Set()),
        (this.options = {}),
        (this.isTreeAnimating = !1),
        (this.isAnimationBlocked = !1),
        (this.isLayoutDirty = !1),
        (this.isProjectionDirty = !1),
        (this.isSharedProjectionDirty = !1),
        (this.isTransformDirty = !1),
        (this.updateManuallyBlocked = !1),
        (this.updateBlockedByResize = !1),
        (this.isUpdating = !1),
        (this.isSVG = !1),
        (this.needsReset = !1),
        (this.shouldResetTransform = !1),
        (this.hasCheckedOptimisedAppear = !1),
        (this.treeScale = { x: 1, y: 1 }),
        (this.eventHandlers = new Map()),
        (this.hasTreeAnimated = !1),
        (this.layoutVersion = 0),
        (this.updateScheduled = !1),
        (this.scheduleUpdate = () => this.update()),
        (this.projectionUpdateScheduled = !1),
        (this.checkUpdateFailed = () => {
          this.isUpdating && ((this.isUpdating = !1), this.clearAllSnapshots());
        }),
        (this.updateProjection = () => {
          ((this.projectionUpdateScheduled = !1),
            this.nodes.forEach(_T),
            this.nodes.forEach(kT),
            this.nodes.forEach(qT),
            this.nodes.forEach(VT));
        }),
        (this.resolvedRelativeTargetAt = 0),
        (this.linkedParentVersion = 0),
        (this.hasProjected = !1),
        (this.isVisible = !0),
        (this.animationProgress = 0),
        (this.sharedNodes = new Map()),
        (this.latestValues = h),
        (this.root = p ? p.root || p : this),
        (this.path = p ? [...p.path, p] : []),
        (this.parent = p),
        (this.depth = p ? p.depth + 1 : 0));
      for (let v = 0; v < this.path.length; v++) this.path[v].shouldResetTransform = !0;
      this.root === this && (this.nodes = new ET());
    }
    addEventListener(h, p) {
      return (
        this.eventHandlers.has(h) || this.eventHandlers.set(h, new $d()),
        this.eventHandlers.get(h).add(p)
      );
    }
    notifyListeners(h, ...p) {
      const v = this.eventHandlers.get(h);
      v && v.notify(...p);
    }
    hasListeners(h) {
      return this.eventHandlers.has(h);
    }
    mount(h) {
      if (this.instance) return;
      ((this.isSVG = mh(h) && !R5(h)), (this.instance = h));
      const { layoutId: p, layout: v, visualElement: b } = this.options;
      if (
        (b && !b.current && b.mount(h),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        this.root.hasTreeAnimated && (v || p) && (this.isLayoutDirty = !0),
        i)
      ) {
        let x,
          y = 0;
        const w = () => (this.root.updateBlockedByResize = !1);
        (Qt.read(() => {
          y = window.innerWidth;
        }),
          i(h, () => {
            const j = window.innerWidth;
            j !== y &&
              ((y = j),
              (this.root.updateBlockedByResize = !0),
              x && x(),
              (x = CT(w, 250)),
              Pr.hasAnimatedSinceResize &&
                ((Pr.hasAnimatedSinceResize = !1), this.nodes.forEach(Xg)));
          }));
      }
      (p && this.root.registerSharedNode(p, this),
        this.options.animate !== !1 &&
          b &&
          (p || v) &&
          this.addEventListener(
            'didUpdate',
            ({ delta: x, hasLayoutChanged: y, hasRelativeLayoutChanged: w, layout: j }) => {
              if (this.isTreeAnimationBlocked()) {
                ((this.target = void 0), (this.relativeTarget = void 0));
                return;
              }
              const N = this.options.transition || b.getDefaultTransition() || ZT,
                { onLayoutAnimationStart: E, onLayoutAnimationComplete: T } = b.getProps(),
                V = !this.targetLayout || !H1(this.targetLayout, j),
                L = !y && w;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                L ||
                (y && (V || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const Y = { ...oh(N, 'layout'), onPlay: E, onComplete: T };
                ((b.shouldReduceMotion || this.options.layoutRoot) &&
                  ((Y.delay = 0), (Y.type = !1)),
                  this.startAnimation(Y),
                  this.setAnimationOrigin(x, L, Y.path));
              } else
                (y || Xg(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete());
              this.targetLayout = j;
            }
          ));
    }
    unmount() {
      (this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this));
      const h = this.getStack();
      (h && h.remove(this),
        this.parent && this.parent.children.delete(this),
        (this.instance = void 0),
        this.eventHandlers.clear(),
        va(this.updateProjection));
    }
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    isTreeAnimationBlocked() {
      return this.isAnimationBlocked || (this.parent && this.parent.isTreeAnimationBlocked()) || !1;
    }
    startUpdate() {
      this.isUpdateBlocked() ||
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(YT), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: h } = this.options;
      return h && h.getProps().transformTemplate;
    }
    willUpdate(h = !0) {
      if (((this.root.hasTreeAnimated = !0), this.root.isUpdateBlocked())) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && q1(this),
        !this.root.isUpdating && this.root.startUpdate(),
        this.isLayoutDirty)
      )
        return;
      this.isLayoutDirty = !0;
      for (let x = 0; x < this.path.length; x++) {
        const y = this.path[x];
        ((y.shouldResetTransform = !0),
          (typeof y.latestValues.x == 'string' || typeof y.latestValues.y == 'string') &&
            (y.isLayoutDirty = !0),
          y.updateScroll('snapshot'),
          y.options.layoutRoot && y.willUpdate(!1));
      }
      const { layoutId: p, layout: v } = this.options;
      if (p === void 0 && !v) return;
      const b = this.getTransformTemplate();
      ((this.prevTransformTemplateValue = b ? b(this.latestValues, '') : void 0),
        this.updateSnapshot(),
        h && this.notifyListeners('willUpdate'));
    }
    update() {
      if (((this.updateScheduled = !1), this.isUpdateBlocked())) {
        const v = this.updateBlockedByResize;
        (this.unblockUpdate(),
          (this.updateBlockedByResize = !1),
          this.clearAllSnapshots(),
          v && this.nodes.forEach(LT),
          this.nodes.forEach(Yg));
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Gg);
        return;
      }
      ((this.animationCommitId = this.animationId),
        this.isUpdating
          ? ((this.isUpdating = !1),
            this.nodes.forEach(BT),
            this.nodes.forEach(HT),
            this.nodes.forEach(RT),
            this.nodes.forEach(zT))
          : this.nodes.forEach(Gg),
        this.clearAllSnapshots());
      const p = qe.now();
      ((Me.delta = Jn(0, 1e3 / 60, p - Me.timestamp)),
        (Me.timestamp = p),
        (Me.isProcessing = !0),
        Wf.update.process(Me),
        Wf.preRender.process(Me),
        Wf.render.process(Me),
        (Me.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), dh.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(UT), this.sharedNodes.forEach(GT));
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled ||
        ((this.projectionUpdateScheduled = !0), Qt.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Qt.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot ||
        !this.instance ||
        ((this.snapshot = this.measure()),
        this.snapshot &&
          !Ye(this.snapshot.measuredBox.x) &&
          !Ye(this.snapshot.measuredBox.y) &&
          (this.snapshot = void 0));
    }
    updateLayout() {
      if (
        !this.instance ||
        (this.updateScroll(),
        !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty)
      )
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let v = 0; v < this.path.length; v++) this.path[v].updateScroll();
      const h = this.layout;
      ((this.layout = this.measure(!1)),
        this.layoutVersion++,
        this.layoutCorrected || (this.layoutCorrected = me()),
        (this.isLayoutDirty = !1),
        (this.projectionDelta = void 0),
        this.notifyListeners('measure', this.layout.layoutBox));
      const { visualElement: p } = this.options;
      p && p.notify('LayoutMeasure', this.layout.layoutBox, h ? h.layoutBox : void 0);
    }
    updateScroll(h = 'measure') {
      let p = !!(this.options.layoutScroll && this.instance);
      if (
        (this.scroll &&
          this.scroll.animationId === this.root.animationId &&
          this.scroll.phase === h &&
          (p = !1),
        p && this.instance)
      ) {
        const v = r(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: h,
          isRoot: v,
          offset: o(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : v,
        };
      }
    }
    resetTransform() {
      if (!c) return;
      const h = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout,
        p = this.projectionDelta && !B1(this.projectionDelta),
        v = this.getTransformTemplate(),
        b = v ? v(this.latestValues, '') : void 0,
        x = b !== this.prevTransformTemplateValue;
      h &&
        this.instance &&
        (p || Ai(this.latestValues) || x) &&
        (c(this.instance, b), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(h = !0) {
      const p = this.measurePageBox();
      let v = this.removeElementScroll(p);
      return (
        h && (v = this.removeTransform(v)),
        KT(v),
        {
          animationId: this.root.animationId,
          measuredBox: p,
          layoutBox: v,
          latestValues: {},
          source: this.id,
        }
      );
    }
    measurePageBox() {
      var b;
      const { visualElement: h } = this.options;
      if (!h) return me();
      const p = h.measureViewportBox();
      if (!(((b = this.scroll) == null ? void 0 : b.wasRoot) || this.path.some(PT))) {
        const { scroll: x } = this.root;
        x && (Kn(p.x, x.offset.x), Kn(p.y, x.offset.y));
      }
      return p;
    }
    removeElementScroll(h) {
      var v;
      const p = me();
      if ((On(p, h), (v = this.scroll) != null && v.wasRoot)) return p;
      for (let b = 0; b < this.path.length; b++) {
        const x = this.path[b],
          { scroll: y, options: w } = x;
        x !== this.root &&
          y &&
          w.layoutScroll &&
          (y.wasRoot && On(p, h), Kn(p.x, y.offset.x), Kn(p.y, y.offset.y));
      }
      return p;
    }
    applyTransform(h, p = !1, v) {
      var x, y;
      const b = v || me();
      On(b, h);
      for (let w = 0; w < this.path.length; w++) {
        const j = this.path[w];
        (!p &&
          j.options.layoutScroll &&
          j.scroll &&
          j !== j.root &&
          (Kn(b.x, -j.scroll.offset.x), Kn(b.y, -j.scroll.offset.y)),
          Ai(j.latestValues) &&
            Zr(b, j.latestValues, (x = j.layout) == null ? void 0 : x.layoutBox));
      }
      return (
        Ai(this.latestValues) &&
          Zr(b, this.latestValues, (y = this.layout) == null ? void 0 : y.layoutBox),
        b
      );
    }
    removeTransform(h) {
      var v;
      const p = me();
      On(p, h);
      for (let b = 0; b < this.path.length; b++) {
        const x = this.path[b];
        if (!Ai(x.latestValues)) continue;
        let y;
        (x.instance &&
          (Hd(x.latestValues) && x.updateSnapshot(), (y = me()), On(y, x.measurePageBox())),
          zg(p, x.latestValues, (v = x.snapshot) == null ? void 0 : v.layoutBox, y));
      }
      return (Ai(this.latestValues) && zg(p, this.latestValues), p);
    }
    setTargetDelta(h) {
      ((this.targetDelta = h), this.root.scheduleUpdateProjection(), (this.isProjectionDirty = !0));
    }
    setOptions(h) {
      this.options = {
        ...this.options,
        ...h,
        crossfade: h.crossfade !== void 0 ? h.crossfade : !0,
      };
    }
    clearMeasurements() {
      ((this.scroll = void 0),
        (this.layout = void 0),
        (this.snapshot = void 0),
        (this.prevTransformTemplateValue = void 0),
        (this.targetDelta = void 0),
        (this.target = void 0),
        (this.isLayoutDirty = !1));
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent &&
        this.relativeParent.resolvedRelativeTargetAt !== Me.timestamp &&
        this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(h = !1) {
      var j;
      const p = this.getLead();
      (this.isProjectionDirty || (this.isProjectionDirty = p.isProjectionDirty),
        this.isTransformDirty || (this.isTransformDirty = p.isTransformDirty),
        this.isSharedProjectionDirty || (this.isSharedProjectionDirty = p.isSharedProjectionDirty));
      const v = !!this.resumingFrom || this !== p;
      if (!(
        h ||
        (v && this.isSharedProjectionDirty) ||
        this.isProjectionDirty ||
        ((j = this.parent) != null && j.isProjectionDirty) ||
        this.attemptToResolveRelativeTarget ||
        this.root.updateBlockedByResize
      ))
        return;
      const { layout: x, layoutId: y } = this.options;
      if (!this.layout || !(x || y)) return;
      this.resolvedRelativeTargetAt = Me.timestamp;
      const w = this.getClosestProjectingParent();
      (w &&
        this.linkedParentVersion !== w.layoutVersion &&
        !w.options.layoutRoot &&
        this.removeRelativeTarget(),
        !this.targetDelta &&
          !this.relativeTarget &&
          (this.options.layoutAnchor !== !1 && w && w.layout
            ? this.createRelativeTarget(w, this.layout.layoutBox, w.layout.layoutBox)
            : this.removeRelativeTarget()),
        !(!this.relativeTarget && !this.targetDelta) &&
          (this.target || ((this.target = me()), (this.targetWithTransforms = me())),
          this.relativeTarget &&
          this.relativeTargetOrigin &&
          this.relativeParent &&
          this.relativeParent.target
            ? (this.forceRelativeParentToResolveTarget(),
              pT(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : On(this.target, this.layout.layoutBox),
                A1(this.target, this.targetDelta))
              : On(this.target, this.layout.layoutBox),
          this.attemptToResolveRelativeTarget &&
            ((this.attemptToResolveRelativeTarget = !1),
            this.options.layoutAnchor !== !1 &&
            w &&
            !!w.resumingFrom == !!this.resumingFrom &&
            !w.options.layoutScroll &&
            w.target &&
            this.animationProgress !== 1
              ? this.createRelativeTarget(w, this.target, w.target)
              : (this.relativeParent = this.relativeTarget = void 0))));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Hd(this.parent.latestValues) || j1(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!(
        (this.relativeTarget || this.targetDelta || this.options.layoutRoot) &&
        this.layout
      );
    }
    createRelativeTarget(h, p, v) {
      ((this.relativeParent = h),
        (this.linkedParentVersion = h.layoutVersion),
        this.forceRelativeParentToResolveTarget(),
        (this.relativeTarget = me()),
        (this.relativeTargetOrigin = me()),
        au(this.relativeTargetOrigin, p, v, this.options.layoutAnchor || void 0),
        On(this.relativeTarget, this.relativeTargetOrigin));
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var N;
      const h = this.getLead(),
        p = !!this.resumingFrom || this !== h;
      let v = !0;
      if (
        ((this.isProjectionDirty || ((N = this.parent) != null && N.isProjectionDirty)) && (v = !1),
        p && (this.isSharedProjectionDirty || this.isTransformDirty) && (v = !1),
        this.resolvedRelativeTargetAt === Me.timestamp && (v = !1),
        v)
      )
        return;
      const { layout: b, layoutId: x } = this.options;
      if (
        ((this.isTreeAnimating = !!(
          (this.parent && this.parent.isTreeAnimating) ||
          this.currentAnimation ||
          this.pendingAnimation
        )),
        this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0),
        !this.layout || !(b || x))
      )
        return;
      On(this.layoutCorrected, this.layout.layoutBox);
      const y = this.treeScale.x,
        w = this.treeScale.y;
      (X5(this.layoutCorrected, this.treeScale, this.path, p),
        h.layout &&
          !h.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((h.target = h.layout.layoutBox), (h.targetWithTransforms = me())));
      const { target: j } = h;
      if (!j) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      (!this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (Eg(this.prevProjectionDelta.x, this.projectionDelta.x),
          Eg(this.prevProjectionDelta.y, this.projectionDelta.y)),
        Qs(this.projectionDelta, this.layoutCorrected, j, this.latestValues),
        (this.treeScale.x !== y ||
          this.treeScale.y !== w ||
          !Bg(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !Bg(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners('projectionUpdate', j)));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(h = !0) {
      var p;
      if (((p = this.options.visualElement) == null || p.scheduleRender(), h)) {
        const v = this.getStack();
        v && v.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      ((this.prevProjectionDelta = _l()),
        (this.projectionDelta = _l()),
        (this.projectionDeltaWithTransform = _l()));
    }
    setAnimationOrigin(h, p = !1, v) {
      const b = this.snapshot,
        x = b ? b.latestValues : {},
        y = { ...this.latestValues },
        w = _l();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !p));
      const j = me(),
        N = b ? b.source : void 0,
        E = this.layout ? this.layout.source : void 0,
        T = N !== E,
        V = this.getStack(),
        L = !V || V.members.length <= 1,
        Y = !!(T && !L && this.options.crossfade === !0 && !this.path.some(QT));
      this.animationProgress = 0;
      let Q;
      const X = v == null ? void 0 : v.interpolateProjection(h);
      ((this.mixTargetDelta = (W) => {
        const Z = W / 1e3,
          G = X == null ? void 0 : X(Z);
        (G
          ? ((w.x.translate = G.x),
            (w.x.scale = Xt(h.x.scale, 1, Z)),
            (w.x.origin = h.x.origin),
            (w.x.originPoint = h.x.originPoint),
            (w.y.translate = G.y),
            (w.y.scale = Xt(h.y.scale, 1, Z)),
            (w.y.origin = h.y.origin),
            (w.y.originPoint = h.y.originPoint))
          : (Qg(w.x, h.x, Z), Qg(w.y, h.y, Z)),
          this.setTargetDelta(w),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (au(
              j,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            XT(this.relativeTarget, this.relativeTargetOrigin, j, Z),
            Q && xT(this.relativeTarget, Q) && (this.isProjectionDirty = !1),
            Q || (Q = me()),
            On(Q, this.relativeTarget)),
          T && ((this.animationValues = y), ST(y, x, this.latestValues, Z, Y, L)),
          G &&
            G.rotate !== void 0 &&
            (this.animationValues || (this.animationValues = y),
            (this.animationValues.pathRotation = G.rotate)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = Z));
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0));
    }
    startAnimation(h) {
      var p, v, b;
      (this.notifyListeners('animationStart'),
        (p = this.currentAnimation) == null || p.stop(),
        (b = (v = this.resumingFrom) == null ? void 0 : v.currentAnimation) == null || b.stop(),
        this.pendingAnimation && (va(this.pendingAnimation), (this.pendingAnimation = void 0)),
        (this.pendingAnimation = Qt.update(() => {
          ((Pr.hasAnimatedSinceResize = !0),
            this.motionValue || (this.motionValue = Ri(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = jT(this.motionValue, [0, 1e3], {
              ...h,
              velocity: 0,
              isSync: !0,
              onUpdate: (x) => {
                (this.mixTargetDelta(x), h.onUpdate && h.onUpdate(x));
              },
              onComplete: () => {
                (h.onComplete && h.onComplete(), this.completeAnimation());
              },
            })),
            this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation),
            (this.pendingAnimation = void 0));
        })));
    }
    completeAnimation() {
      this.resumingFrom &&
        ((this.resumingFrom.currentAnimation = void 0),
        (this.resumingFrom.preserveOpacity = void 0));
      const h = this.getStack();
      (h && h.exitAnimationComplete(),
        (this.resumingFrom = this.currentAnimation = this.animationValues = void 0),
        this.notifyListeners('animationComplete'));
    }
    finishAnimation() {
      (this.currentAnimation &&
        (this.mixTargetDelta && this.mixTargetDelta(DT), this.currentAnimation.stop()),
        this.completeAnimation());
    }
    applyTransformsToTarget() {
      const h = this.getLead();
      let { targetWithTransforms: p, target: v, layout: b, latestValues: x } = h;
      if (!(!p || !v || !b)) {
        if (
          this !== h &&
          this.layout &&
          b &&
          G1(this.options.animationType, this.layout.layoutBox, b.layoutBox)
        ) {
          v = this.target || me();
          const y = Ye(this.layout.layoutBox.x);
          ((v.x.min = h.target.x.min), (v.x.max = v.x.min + y));
          const w = Ye(this.layout.layoutBox.y);
          ((v.y.min = h.target.y.min), (v.y.max = v.y.min + w));
        }
        (On(p, v), Zr(p, x), Qs(this.projectionDeltaWithTransform, this.layoutCorrected, p, x));
      }
    }
    registerSharedNode(h, p) {
      (this.sharedNodes.has(h) || this.sharedNodes.set(h, new MT()),
        this.sharedNodes.get(h).add(p));
      const b = p.options.initialPromotionConfig;
      p.promote({
        transition: b ? b.transition : void 0,
        preserveFollowOpacity:
          b && b.shouldPreserveFollowOpacity ? b.shouldPreserveFollowOpacity(p) : void 0,
      });
    }
    isLead() {
      const h = this.getStack();
      return h ? h.lead === this : !0;
    }
    getLead() {
      var p;
      const { layoutId: h } = this.options;
      return h ? ((p = this.getStack()) == null ? void 0 : p.lead) || this : this;
    }
    getPrevLead() {
      var p;
      const { layoutId: h } = this.options;
      return h ? ((p = this.getStack()) == null ? void 0 : p.prevLead) : void 0;
    }
    getStack() {
      const { layoutId: h } = this.options;
      if (h) return this.root.sharedNodes.get(h);
    }
    promote({ needsReset: h, transition: p, preserveFollowOpacity: v } = {}) {
      const b = this.getStack();
      (b && b.promote(this, v),
        h && ((this.projectionDelta = void 0), (this.needsReset = !0)),
        p && this.setOptions({ transition: p }));
    }
    relegate() {
      const h = this.getStack();
      return h ? h.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: h } = this.options;
      if (!h) return;
      let p = !1;
      const { latestValues: v } = h;
      if (
        ((v.z || v.rotate || v.rotateX || v.rotateY || v.rotateZ || v.skewX || v.skewY) && (p = !0),
        !p)
      )
        return;
      const b = {};
      v.z && rd('z', h, b, this.animationValues);
      for (let x = 0; x < od.length; x++)
        (rd(`rotate${od[x]}`, h, b, this.animationValues),
          rd(`skew${od[x]}`, h, b, this.animationValues));
      h.render();
      for (const x in b)
        (h.setStaticValue(x, b[x]), this.animationValues && (this.animationValues[x] = b[x]));
      h.scheduleRender();
    }
    applyProjectionStyles(h, p) {
      if (!this.instance || this.isSVG) return;
      if (!this.isVisible) {
        h.visibility = 'hidden';
        return;
      }
      const v = this.getTransformTemplate();
      if (this.needsReset) {
        ((this.needsReset = !1),
          (h.visibility = ''),
          (h.opacity = ''),
          (h.pointerEvents = Kr(p == null ? void 0 : p.pointerEvents) || ''),
          (h.transform = v ? v(this.latestValues, '') : 'none'));
        return;
      }
      const b = this.getLead();
      if (!this.projectionDelta || !this.layout || !b.target) {
        (this.options.layoutId &&
          ((h.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1),
          (h.pointerEvents = Kr(p == null ? void 0 : p.pointerEvents) || '')),
          this.hasProjected &&
            !Ai(this.latestValues) &&
            ((h.transform = v ? v({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      h.visibility = '';
      const x = b.animationValues || b.latestValues;
      this.applyTransformsToTarget();
      let y = bT(this.projectionDeltaWithTransform, this.treeScale, x);
      (v && (y = v(x, y)), (h.transform = y));
      const { x: w, y: j } = this.projectionDelta;
      ((h.transformOrigin = `${w.origin * 100}% ${j.origin * 100}% 0`),
        b.animationValues
          ? (h.opacity =
              b === this
                ? (x.opacity ?? this.latestValues.opacity ?? 1)
                : this.preserveOpacity
                  ? this.latestValues.opacity
                  : x.opacityExit)
          : (h.opacity =
              b === this
                ? x.opacity !== void 0
                  ? x.opacity
                  : ''
                : x.opacityExit !== void 0
                  ? x.opacityExit
                  : 0));
      for (const N in qd) {
        if (x[N] === void 0) continue;
        const { correct: E, applyTo: T, isCSSVariable: V } = qd[N],
          L = y === 'none' ? x[N] : E(x[N], b);
        if (T) {
          const Y = T.length;
          for (let Q = 0; Q < Y; Q++) h[T[Q]] = L;
        } else V ? (this.options.visualElement.renderState.vars[N] = L) : (h[N] = L);
      }
      this.options.layoutId &&
        (h.pointerEvents = b === this ? Kr(p == null ? void 0 : p.pointerEvents) || '' : 'none');
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      (this.root.nodes.forEach((h) => {
        var p;
        return (p = h.currentAnimation) == null ? void 0 : p.stop();
      }),
        this.root.nodes.forEach(Yg),
        this.root.sharedNodes.clear());
    }
  };
}
function RT(i) {
  i.updateLayout();
}
function zT(i) {
  var o;
  const l = ((o = i.resumeFrom) == null ? void 0 : o.snapshot) || i.snapshot;
  if (i.isLead() && i.layout && l && i.hasListeners('didUpdate')) {
    const { layoutBox: r, measuredBox: c } = i.layout,
      { animationType: m } = i.options,
      h = l.source !== i.layout.source;
    if (m === 'size')
      Zn((y) => {
        const w = h ? l.measuredBox[y] : l.layoutBox[y],
          j = Ye(w);
        ((w.min = r[y].min), (w.max = w.min + j));
      });
    else if (m === 'x' || m === 'y') {
      const y = m === 'x' ? 'y' : 'x';
      Yd(h ? l.measuredBox[y] : l.layoutBox[y], r[y]);
    } else
      G1(m, l.layoutBox, r) &&
        Zn((y) => {
          const w = h ? l.measuredBox[y] : l.layoutBox[y],
            j = Ye(r[y]);
          ((w.max = w.min + j),
            i.relativeTarget &&
              !i.currentAnimation &&
              ((i.isProjectionDirty = !0),
              (i.relativeTarget[y].max = i.relativeTarget[y].min + j)));
        });
    const p = _l();
    Qs(p, r, l.layoutBox);
    const v = _l();
    h ? Qs(v, i.applyTransform(c, !0), l.measuredBox) : Qs(v, r, l.layoutBox);
    const b = !B1(p);
    let x = !1;
    if (!i.resumeFrom) {
      const y = i.getClosestProjectingParent();
      if (y && !y.resumeFrom) {
        const { snapshot: w, layout: j } = y;
        if (w && j) {
          const N = i.options.layoutAnchor || void 0,
            E = me();
          au(E, l.layoutBox, w.layoutBox, N);
          const T = me();
          (au(T, r, j.layoutBox, N),
            H1(E, T) || (x = !0),
            y.options.layoutRoot &&
              ((i.relativeTarget = T), (i.relativeTargetOrigin = E), (i.relativeParent = y)));
        }
      }
    }
    i.notifyListeners('didUpdate', {
      layout: r,
      snapshot: l,
      delta: v,
      layoutDelta: p,
      hasLayoutChanged: b,
      hasRelativeLayoutChanged: x,
    });
  } else if (i.isLead()) {
    const { onExitComplete: r } = i.options;
    r && r();
  }
  i.options.transition = void 0;
}
function _T(i) {
  i.parent &&
    (i.isProjecting() || (i.isProjectionDirty = i.parent.isProjectionDirty),
    i.isSharedProjectionDirty ||
      (i.isSharedProjectionDirty = !!(
        i.isProjectionDirty ||
        i.parent.isProjectionDirty ||
        i.parent.isSharedProjectionDirty
      )),
    i.isTransformDirty || (i.isTransformDirty = i.parent.isTransformDirty));
}
function VT(i) {
  i.isProjectionDirty = i.isSharedProjectionDirty = i.isTransformDirty = !1;
}
function UT(i) {
  i.clearSnapshot();
}
function Yg(i) {
  i.clearMeasurements();
}
function LT(i) {
  ((i.isLayoutDirty = !0), i.updateLayout());
}
function Gg(i) {
  i.isLayoutDirty = !1;
}
function BT(i) {
  i.isAnimationBlocked &&
    i.layout &&
    !i.isLayoutDirty &&
    ((i.snapshot = i.layout), (i.isLayoutDirty = !0));
}
function HT(i) {
  const { visualElement: l } = i.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), i.resetTransform());
}
function Xg(i) {
  (i.finishAnimation(),
    (i.targetDelta = i.relativeTarget = i.target = void 0),
    (i.isProjectionDirty = !0));
}
function kT(i) {
  i.resolveTargetDelta();
}
function qT(i) {
  i.calcProjection();
}
function YT(i) {
  i.resetSkewAndRotation();
}
function GT(i) {
  i.removeLeadSnapshot();
}
function Qg(i, l, o) {
  ((i.translate = Xt(l.translate, 0, o)),
    (i.scale = Xt(l.scale, 1, o)),
    (i.origin = l.origin),
    (i.originPoint = l.originPoint));
}
function Zg(i, l, o, r) {
  ((i.min = Xt(l.min, o.min, r)), (i.max = Xt(l.max, o.max, r)));
}
function XT(i, l, o, r) {
  (Zg(i.x, l.x, o.x, r), Zg(i.y, l.y, o.y, r));
}
function QT(i) {
  return i.animationValues && i.animationValues.opacityExit !== void 0;
}
const ZT = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  Kg = (i) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(i),
  Pg = Kg('applewebkit/') && !Kg('chrome/') ? Math.round : wn;
function Jg(i) {
  ((i.min = Pg(i.min)), (i.max = Pg(i.max)));
}
function KT(i) {
  (Jg(i.x), Jg(i.y));
}
function G1(i, l, o) {
  return i === 'position' || (i === 'preserve-aspect' && !mT(Lg(l), Lg(o), 0.2));
}
function PT(i) {
  var l;
  return i !== i.root && ((l = i.scroll) == null ? void 0 : l.wasRoot);
}
const JT = Y1({
    attachResizeListener: (i, l) => Is(i, 'resize', l),
    measureScroll: () => {
      var i, l;
      return {
        x:
          document.documentElement.scrollLeft ||
          ((i = document.body) == null ? void 0 : i.scrollLeft) ||
          0,
        y:
          document.documentElement.scrollTop ||
          ((l = document.body) == null ? void 0 : l.scrollTop) ||
          0,
      };
    },
    checkIsScrollRoot: () => !0,
  }),
  ud = { current: void 0 },
  X1 = Y1({
    measureScroll: (i) => ({ x: i.scrollLeft, y: i.scrollTop }),
    defaultParent: () => {
      if (!ud.current) {
        const i = new JT({});
        (i.mount(window), i.setOptions({ layoutScroll: !0 }), (ud.current = i));
      }
      return ud.current;
    },
    resetTransform: (i, l) => {
      i.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (i) => window.getComputedStyle(i).position === 'fixed',
  }),
  hu = R.createContext({ transformPagePoint: (i) => i, isStatic: !1, reducedMotion: 'never' });
function Fg(i, l) {
  if (typeof i == 'function') return i(l);
  i != null && (i.current = l);
}
function FT(...i) {
  return (l) => {
    let o = !1;
    const r = i.map((c) => {
      const m = Fg(c, l);
      return (!o && typeof m == 'function' && (o = !0), m);
    });
    if (o)
      return () => {
        for (let c = 0; c < r.length; c++) {
          const m = r[c];
          typeof m == 'function' ? m() : Fg(i[c], null);
        }
      };
  };
}
function $T(...i) {
  return R.useCallback(FT(...i), i);
}
class IT extends R.Component {
  getSnapshotBeforeUpdate(l) {
    const o = this.props.childRef.current;
    if (Yr(o) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const r = o.offsetParent,
        c = (Yr(r) && r.offsetWidth) || 0,
        m = (Yr(r) && r.offsetHeight) || 0,
        h = getComputedStyle(o),
        p = this.props.sizeRef.current;
      ((p.height = parseFloat(h.height)),
        (p.width = parseFloat(h.width)),
        (p.top = o.offsetTop),
        (p.left = o.offsetLeft),
        (p.right = c - p.width - p.left),
        (p.bottom = m - p.height - p.top),
        (p.direction = h.direction));
    }
    return null;
  }
  componentDidUpdate() {}
  render() {
    return this.props.children;
  }
}
function WT({ children: i, isPresent: l, anchorX: o, anchorY: r, root: c, pop: m }) {
  var w;
  const h = R.useId(),
    p = R.useRef(null),
    v = R.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: b } = R.useContext(hu),
    x =
      m !== !1
        ? (((w = i.props) == null ? void 0 : w.ref) ?? (i == null ? void 0 : i.ref))
        : void 0,
    y = $T(p, x);
  return (
    R.useInsertionEffect(() => {
      const { width: j, height: N, top: E, left: T, right: V, bottom: L, direction: Y } = v.current;
      if (l || m === !1 || !p.current || !j || !N) return;
      const Q = Y === 'rtl',
        X = o === 'left' ? (Q ? `right: ${V}` : `left: ${T}`) : Q ? `left: ${T}` : `right: ${V}`,
        W = r === 'bottom' ? `bottom: ${L}` : `top: ${E}`;
      p.current.dataset.motionPopId = h;
      const Z = document.createElement('style');
      b && (Z.nonce = b);
      const G = c ?? document.head;
      return (
        G.appendChild(Z),
        Z.sheet &&
          Z.sheet.insertRule(`
          [data-motion-pop-id="${h}"] {
            position: absolute !important;
            width: ${j}px !important;
            height: ${N}px !important;
            ${X}px !important;
            ${W}px !important;
          }
        `),
        () => {
          var nt;
          ((nt = p.current) == null || nt.removeAttribute('data-motion-pop-id'),
            G.contains(Z) && G.removeChild(Z));
        }
      );
    }, [l]),
    f.jsx(IT, {
      isPresent: l,
      childRef: p,
      sizeRef: v,
      pop: m,
      children: m === !1 ? i : R.cloneElement(i, { ref: y }),
    })
  );
}
const t3 = ({
  children: i,
  initial: l,
  isPresent: o,
  onExitComplete: r,
  custom: c,
  presenceAffectsLayout: m,
  mode: h,
  anchorX: p,
  anchorY: v,
  root: b,
}) => {
  const x = _i(e3),
    y = R.useId(),
    w = R.useRef(o),
    j = R.useRef(r);
  ou(() => {
    ((w.current = o), (j.current = r));
  });
  let N = !0,
    E = R.useMemo(
      () => (
        (N = !1),
        {
          id: y,
          initial: l,
          isPresent: o,
          custom: c,
          onExitComplete: (T) => {
            x.set(T, !0);
            for (const V of x.values()) if (!V) return;
            r && r();
          },
          register: (T) => (
            x.set(T, !1),
            () => {
              var V;
              (x.delete(T), !w.current && !x.size && ((V = j.current) == null || V.call(j)));
            }
          ),
        }
      ),
      [o, x, r]
    );
  return (
    m && N && (E = { ...E }),
    R.useMemo(() => {
      x.forEach((T, V) => x.set(V, !1));
    }, [o]),
    R.useEffect(() => {
      !o && !x.size && r && r();
    }, [o]),
    (i = f.jsx(WT, {
      pop: h === 'popLayout',
      isPresent: o,
      anchorX: p,
      anchorY: v,
      root: b,
      children: i,
    })),
    f.jsx(ru.Provider, { value: E, children: i })
  );
};
function e3() {
  return new Map();
}
function Q1(i = !0) {
  const l = R.useContext(ru);
  if (l === null) return [!0, null];
  const { isPresent: o, onExitComplete: r, register: c } = l,
    m = R.useId();
  R.useEffect(() => {
    if (i) return c(m);
  }, [i]);
  const h = R.useCallback(() => i && r && r(m), [m, r, i]);
  return !o && r ? [!1, h] : [!0];
}
const Lr = (i) => i.key || '';
function $g(i) {
  const l = [];
  return (
    R.Children.forEach(i, (o) => {
      R.isValidElement(o) && l.push(o);
    }),
    l
  );
}
const lo = ({
    children: i,
    custom: l,
    initial: o = !0,
    onExitComplete: r,
    presenceAffectsLayout: c = !0,
    mode: m = 'sync',
    propagate: h = !1,
    anchorX: p = 'left',
    anchorY: v = 'top',
    root: b,
  }) => {
    const [x, y] = Q1(h),
      w = R.useMemo(() => $g(i), [i]),
      j = h && !x ? [] : w.map(Lr),
      N = R.useRef(!0),
      E = R.useRef(w),
      T = _i(() => new Map()),
      V = R.useRef(new Set()),
      [L, Y] = R.useState(w),
      [Q, X] = R.useState(w);
    ou(() => {
      ((N.current = !1), (E.current = w));
      for (let G = 0; G < Q.length; G++) {
        const nt = Lr(Q[G]);
        j.includes(nt) ? (T.delete(nt), V.current.delete(nt)) : T.get(nt) !== !0 && T.set(nt, !1);
      }
    }, [Q, j.length, j.join('-')]);
    const W = [];
    if (w !== L) {
      let G = [...w];
      for (let nt = 0; nt < Q.length; nt++) {
        const J = Q[nt],
          st = Lr(J);
        j.includes(st) || (G.splice(nt, 0, J), W.push(J));
      }
      return (m === 'wait' && W.length && (G = W), X($g(G)), Y(w), null);
    }
    const { forceRender: Z } = R.useContext(Jd);
    return f.jsx(f.Fragment, {
      children: Q.map((G) => {
        const nt = Lr(G),
          J = h && !x ? !1 : w === Q || j.includes(nt),
          st = () => {
            if (V.current.has(nt)) return;
            if (T.has(nt)) (V.current.add(nt), T.set(nt, !0));
            else return;
            let pt = !0;
            (T.forEach((wt) => {
              wt || (pt = !1);
            }),
              pt && (Z == null || Z(), X(E.current), h && (y == null || y()), r && r()));
          };
        return f.jsx(
          t3,
          {
            isPresent: J,
            initial: !N.current || o ? void 0 : !1,
            custom: l,
            presenceAffectsLayout: c,
            mode: m,
            root: b,
            onExitComplete: J ? void 0 : st,
            anchorX: p,
            anchorY: v,
            children: G,
          },
          nt
        );
      }),
    });
  },
  Z1 = R.createContext({ strict: !1 }),
  Ig = {
    animation: [
      'animate',
      'variants',
      'whileHover',
      'whileTap',
      'exit',
      'whileInView',
      'whileFocus',
      'whileDrag',
    ],
    exit: ['exit'],
    drag: ['drag', 'dragControls'],
    focus: ['whileFocus'],
    hover: ['whileHover', 'onHoverStart', 'onHoverEnd'],
    tap: ['whileTap', 'onTap', 'onTapStart', 'onTapCancel'],
    pan: ['onPan', 'onPanStart', 'onPanSessionStart', 'onPanEnd'],
    inView: ['whileInView', 'onViewportEnter', 'onViewportLeave'],
    layout: ['layout', 'layoutId'],
  };
let Wg = !1;
function n3() {
  if (Wg) return;
  const i = {};
  for (const l in Ig) i[l] = { isEnabled: (o) => Ig[l].some((r) => !!o[r]) };
  (S1(i), (Wg = !0));
}
function K1() {
  return (n3(), k5());
}
function a3(i) {
  const l = K1();
  for (const o in i) l[o] = { ...l[o], ...i[o] };
  S1(l);
}
const i3 = new Set([
  'animate',
  'exit',
  'variants',
  'initial',
  'style',
  'values',
  'variants',
  'transition',
  'transformTemplate',
  'custom',
  'inherit',
  'onBeforeLayoutMeasure',
  'onAnimationStart',
  'onAnimationComplete',
  'onUpdate',
  'onDragStart',
  'onDrag',
  'onDragEnd',
  'onMeasureDragConstraints',
  'onDirectionLock',
  'onDragTransitionEnd',
  '_dragX',
  '_dragY',
  'onHoverStart',
  'onHoverEnd',
  'onViewportEnter',
  'onViewportLeave',
  'globalTapTarget',
  'propagate',
  'ignoreStrict',
  'viewport',
]);
function iu(i) {
  return (
    i.startsWith('while') ||
    (i.startsWith('drag') && i !== 'draggable') ||
    i.startsWith('layout') ||
    i.startsWith('onTap') ||
    i.startsWith('onPan') ||
    i.startsWith('onLayout') ||
    i3.has(i)
  );
}
let P1 = (i) => !iu(i);
function l3(i) {
  typeof i == 'function' && (P1 = (l) => (l.startsWith('on') ? !iu(l) : i(l)));
}
try {
  l3(require('@emotion/is-prop-valid').default);
} catch {}
function s3(i, l, o) {
  const r = {};
  for (const c in i)
    (c === 'values' && typeof i.values == 'object') ||
      be(i[c]) ||
      ((P1(c) ||
        (o === !0 && iu(c)) ||
        (!l && !iu(c)) ||
        (i.draggable && c.startsWith('onDrag'))) &&
        (r[c] = i[c]));
  return r;
}
const mu = R.createContext({});
function o3(i, l) {
  if (du(i)) {
    const { initial: o, animate: r } = i;
    return { initial: o === !1 || $s(o) ? o : void 0, animate: $s(r) ? r : void 0 };
  }
  return i.inherit !== !1 ? l : {};
}
function r3(i) {
  const { initial: l, animate: o } = o3(i, R.useContext(mu));
  return R.useMemo(() => ({ initial: l, animate: o }), [tv(l), tv(o)]);
}
function tv(i) {
  return Array.isArray(i) ? i.join(' ') : i;
}
const xh = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function J1(i, l, o) {
  for (const r in l) !be(l[r]) && !M1(r, o) && (i[r] = l[r]);
}
function u3({ transformTemplate: i }, l) {
  return R.useMemo(() => {
    const o = xh();
    return (gh(o, l, i), Object.assign({}, o.vars, o.style));
  }, [l]);
}
function c3(i, l) {
  const o = i.style || {},
    r = {};
  return (J1(r, o, i), Object.assign(r, u3(i, l)), r);
}
function f3(i, l) {
  const o = {},
    r = c3(i, l);
  return (
    i.drag &&
      i.dragListener !== !1 &&
      ((o.draggable = !1),
      (r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = 'none'),
      (r.touchAction = i.drag === !0 ? 'none' : `pan-${i.drag === 'x' ? 'y' : 'x'}`)),
    i.tabIndex === void 0 && (i.onTap || i.onTapStart || i.whileTap) && (o.tabIndex = 0),
    (o.style = r),
    o
  );
}
const F1 = () => ({ ...xh(), attrs: {} });
function d3(i, l, o, r) {
  const c = R.useMemo(() => {
    const m = F1();
    return (D1(m, l, R1(r), i.transformTemplate, i.style), { ...m.attrs, style: { ...m.style } });
  }, [l]);
  if (i.style) {
    const m = {};
    (J1(m, i.style, i), (c.style = { ...m, ...c.style }));
  }
  return c;
}
const h3 = [
  'animate',
  'circle',
  'defs',
  'desc',
  'ellipse',
  'g',
  'image',
  'line',
  'filter',
  'marker',
  'mask',
  'metadata',
  'path',
  'pattern',
  'polygon',
  'polyline',
  'rect',
  'stop',
  'switch',
  'symbol',
  'svg',
  'text',
  'tspan',
  'use',
  'view',
];
function bh(i) {
  return typeof i != 'string' || i.includes('-') ? !1 : !!(h3.indexOf(i) > -1 || /[A-Z]/u.test(i));
}
function m3(i, l, o, { latestValues: r }, c, m = !1, h) {
  const v = ((h ?? bh(i)) ? d3 : f3)(l, r, c, i),
    b = s3(l, typeof i == 'string', m),
    x = i !== R.Fragment ? { ...b, ...v, ref: o } : {},
    { children: y } = l,
    w = R.useMemo(() => (be(y) ? y.get() : y), [y]);
  return R.createElement(i, { ...x, children: w });
}
function p3({ scrapeMotionValuesFromProps: i, createRenderState: l }, o, r, c) {
  return { latestValues: y3(o, r, c, i), renderState: l() };
}
function y3(i, l, o, r) {
  const c = {},
    m = r(i, {});
  for (const w in m) c[w] = Kr(m[w]);
  let { initial: h, animate: p } = i;
  const v = du(i),
    b = b1(i);
  l &&
    b &&
    !v &&
    i.inherit !== !1 &&
    (h === void 0 && (h = l.initial), p === void 0 && (p = l.animate));
  let x = o ? o.initial === !1 : !1;
  x = x || h === !1;
  const y = x ? p : h;
  if (y && typeof y != 'boolean' && !fu(y)) {
    const w = Array.isArray(y) ? y : [y];
    for (let j = 0; j < w.length; j++) {
      const N = uh(i, w[j]);
      if (N) {
        const { transitionEnd: E, transition: T, ...V } = N;
        for (const L in V) {
          let Y = V[L];
          if (Array.isArray(Y)) {
            const Q = x ? Y.length - 1 : 0;
            Y = Y[Q];
          }
          Y !== null && (c[L] = Y);
        }
        for (const L in E) c[L] = E[L];
      }
    }
  }
  return c;
}
const $1 = (i) => (l, o) => {
    const r = R.useContext(mu),
      c = R.useContext(ru),
      m = () => p3(i, l, r, c);
    return o ? m() : _i(m);
  },
  g3 = $1({ scrapeMotionValuesFromProps: vh, createRenderState: xh }),
  v3 = $1({ scrapeMotionValuesFromProps: z1, createRenderState: F1 }),
  x3 = Symbol.for('motionComponentSymbol');
function b3(i, l, o) {
  const r = R.useRef(o);
  R.useInsertionEffect(() => {
    r.current = o;
  });
  const c = R.useRef(null);
  return R.useCallback(
    (m) => {
      var p;
      (m && ((p = i.onMount) == null || p.call(i, m)), l && (m ? l.mount(m) : l.unmount()));
      const h = r.current;
      if (typeof h == 'function')
        if (m) {
          const v = h(m);
          typeof v == 'function' && (c.current = v);
        } else c.current ? (c.current(), (c.current = null)) : h(m);
      else h && (h.current = m);
    },
    [l]
  );
}
const I1 = R.createContext({});
function Ol(i) {
  return i && typeof i == 'object' && Object.prototype.hasOwnProperty.call(i, 'current');
}
function w3(i, l, o, r, c, m) {
  var Y, Q;
  const { visualElement: h } = R.useContext(mu),
    p = R.useContext(Z1),
    v = R.useContext(ru),
    b = R.useContext(hu),
    x = b.reducedMotion,
    y = b.skipAnimations,
    w = R.useRef(null),
    j = R.useRef(!1);
  ((r = r || p.renderer),
    !w.current &&
      r &&
      ((w.current = r(i, {
        visualState: l,
        parent: h,
        props: o,
        presenceContext: v,
        blockInitialAnimation: v ? v.initial === !1 : !1,
        reducedMotionConfig: x,
        skipAnimations: y,
        isSVG: m,
      })),
      j.current && w.current && (w.current.manuallyAnimateOnMount = !0)));
  const N = w.current,
    E = R.useContext(I1);
  N && !N.projection && c && (N.type === 'html' || N.type === 'svg') && S3(w.current, o, c, E);
  const T = R.useRef(!1);
  R.useInsertionEffect(() => {
    N && T.current && N.update(o, v);
  });
  const V = o[r1],
    L = R.useRef(
      !!V &&
        typeof window < 'u' &&
        !((Y = window.MotionHandoffIsComplete) != null && Y.call(window, V)) &&
        ((Q = window.MotionHasOptimisedAnimation) == null ? void 0 : Q.call(window, V))
    );
  return (
    ou(() => {
      ((j.current = !0),
        N &&
          ((T.current = !0),
          (window.MotionIsMounted = !0),
          N.updateFeatures(),
          N.scheduleRenderMicrotask(),
          L.current && N.animationState && N.animationState.animateChanges()));
    }),
    R.useEffect(() => {
      N &&
        (!L.current && N.animationState && N.animationState.animateChanges(),
        L.current &&
          (queueMicrotask(() => {
            var X;
            (X = window.MotionHandoffMarkAsComplete) == null || X.call(window, V);
          }),
          (L.current = !1)),
        (N.enteringChildren = void 0));
    }),
    N
  );
}
function S3(i, l, o, r) {
  const {
    layoutId: c,
    layout: m,
    drag: h,
    dragConstraints: p,
    layoutScroll: v,
    layoutRoot: b,
    layoutAnchor: x,
    layoutCrossfade: y,
  } = l;
  ((i.projection = new o(i.latestValues, l['data-framer-portal-id'] ? void 0 : W1(i.parent))),
    i.projection.setOptions({
      layoutId: c,
      layout: m,
      alwaysMeasureLayout: !!h || (p && Ol(p)),
      visualElement: i,
      animationType: typeof m == 'string' ? m : 'both',
      initialPromotionConfig: r,
      crossfade: y,
      layoutScroll: v,
      layoutRoot: b,
      layoutAnchor: x,
    }));
}
function W1(i) {
  if (i) return i.options.allowProjection !== !1 ? i.projection : W1(i.parent);
}
function cd(i, { forwardMotionProps: l = !1, type: o } = {}, r, c) {
  r && a3(r);
  const m = o ? o === 'svg' : bh(i),
    h = m ? v3 : g3;
  function p(b, x) {
    let y;
    const w = { ...R.useContext(hu), ...b, layoutId: T3(b) },
      { isStatic: j } = w,
      N = r3(b),
      E = h(b, j);
    if (!j && typeof window < 'u') {
      N3();
      const T = j3(w);
      ((y = T.MeasureLayout), (N.visualElement = w3(i, E, w, c, T.ProjectionNode, m)));
    }
    return f.jsxs(mu.Provider, {
      value: N,
      children: [
        y && N.visualElement ? f.jsx(y, { visualElement: N.visualElement, ...w }) : null,
        m3(i, b, b3(E, N.visualElement, x), E, j, l, m),
      ],
    });
  }
  p.displayName = `motion.${typeof i == 'string' ? i : `create(${i.displayName ?? i.name ?? ''})`}`;
  const v = R.forwardRef(p);
  return ((v[x3] = i), v);
}
function T3({ layoutId: i }) {
  const l = R.useContext(Jd).id;
  return l && i !== void 0 ? l + '-' + i : i;
}
function N3(i, l) {
  R.useContext(Z1).strict;
}
function j3(i) {
  const l = K1(),
    { drag: o, layout: r } = l;
  if (!o && !r) return {};
  const c = { ...o, ...r };
  return {
    MeasureLayout:
      (o != null && o.isEnabled(i)) || (r != null && r.isEnabled(i)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function A3(i, l) {
  if (typeof Proxy > 'u') return cd;
  const o = new Map(),
    r = (m, h) => cd(m, h, i, l),
    c = (m, h) => r(m, h);
  return new Proxy(c, {
    get: (m, h) => (h === 'create' ? r : (o.has(h) || o.set(h, cd(h, void 0, i, l)), o.get(h))),
  });
}
const E3 = (i, l) =>
  (l.isSVG ?? bh(i)) ? new aT(l) : new $5(l, { allowProjection: i !== R.Fragment });
class C3 extends Fa {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = rT(l)));
  }
  updateAnimationControlsSubscription() {
    const { animate: l } = this.node.getProps();
    fu(l) && (this.unmountControls = l.subscribe(this.node));
  }
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    const { animate: l } = this.node.getProps(),
      { animate: o } = this.node.prevProps || {};
    l !== o && this.updateAnimationControlsSubscription();
  }
  unmount() {
    var l;
    (this.node.animationState.reset(), (l = this.unmountControls) == null || l.call(this));
  }
}
let M3 = 0;
class D3 extends Fa {
  constructor() {
    (super(...arguments), (this.id = M3++), (this.isExitComplete = !1));
  }
  update() {
    var m;
    if (!this.node.presenceContext) return;
    const { isPresent: l, onExitComplete: o } = this.node.presenceContext,
      { isPresent: r } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || l === r) return;
    if (l && r === !1) {
      if (this.isExitComplete) {
        const { initial: h, custom: p } = this.node.getProps();
        if (typeof h == 'string' || (typeof h == 'object' && h !== null && !Array.isArray(h))) {
          const v = Oi(this.node, h, p);
          if (v) {
            const { transition: b, transitionEnd: x, ...y } = v;
            for (const w in y) (m = this.node.getValue(w)) == null || m.jump(y[w]);
          }
        }
        (this.node.animationState.reset(), this.node.animationState.animateChanges());
      } else this.node.animationState.setActive('exit', !1);
      this.isExitComplete = !1;
      return;
    }
    const c = this.node.animationState.setActive('exit', !l);
    o &&
      !l &&
      c.then(() => {
        ((this.isExitComplete = !0), o(this.id));
      });
  }
  mount() {
    const { register: l, onExitComplete: o } = this.node.presenceContext || {};
    (o && o(this.id), l && (this.unmount = l(this.id)));
  }
  unmount() {}
}
const O3 = { animation: { Feature: C3 }, exit: { Feature: D3 } };
function so(i) {
  return { point: { x: i.pageX, y: i.pageY } };
}
const R3 = (i) => (l) => hh(l) && i(l, so(l));
function Zs(i, l, o, r) {
  return Is(i, l, R3(o), r);
}
const tx = ({ current: i }) => (i ? i.ownerDocument.defaultView : null),
  ev = (i, l) => Math.abs(i - l);
function z3(i, l) {
  const o = ev(i.x, l.x),
    r = ev(i.y, l.y);
  return Math.sqrt(o ** 2 + r ** 2);
}
const nv = new Set(['auto', 'scroll']);
class ex {
  constructor(
    l,
    o,
    {
      transformPagePoint: r,
      contextWindow: c = window,
      dragSnapToOrigin: m = !1,
      distanceThreshold: h = 3,
      element: p,
    } = {}
  ) {
    if (
      ((this.startEvent = null),
      (this.lastMoveEvent = null),
      (this.lastMoveEventInfo = null),
      (this.lastRawMoveEventInfo = null),
      (this.handlers = {}),
      (this.contextWindow = window),
      (this.scrollPositions = new Map()),
      (this.removeScrollListeners = null),
      (this.onElementScroll = (N) => {
        this.handleScroll(N.target);
      }),
      (this.onWindowScroll = () => {
        this.handleScroll(window);
      }),
      (this.updatePoint = () => {
        if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
        this.lastRawMoveEventInfo &&
          (this.lastMoveEventInfo = Br(this.lastRawMoveEventInfo, this.transformPagePoint));
        const N = fd(this.lastMoveEventInfo, this.history),
          E = this.startEvent !== null,
          T = z3(N.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!E && !T) return;
        const { point: V } = N,
          { timestamp: L } = Me;
        this.history.push({ ...V, timestamp: L });
        const { onStart: Y, onMove: Q } = this.handlers;
        (E || (Y && Y(this.lastMoveEvent, N), (this.startEvent = this.lastMoveEvent)),
          Q && Q(this.lastMoveEvent, N));
      }),
      (this.handlePointerMove = (N, E) => {
        ((this.lastMoveEvent = N),
          (this.lastRawMoveEventInfo = E),
          (this.lastMoveEventInfo = Br(E, this.transformPagePoint)),
          Qt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (N, E) => {
        this.end();
        const { onEnd: T, onSessionEnd: V, resumeAnimation: L } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && L && L(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const Y = fd(
          N.type === 'pointercancel' ? this.lastMoveEventInfo : Br(E, this.transformPagePoint),
          this.history
        );
        (this.startEvent && T && T(N, Y), V && V(N, Y));
      }),
      !hh(l))
    )
      return;
    ((this.dragSnapToOrigin = m),
      (this.handlers = o),
      (this.transformPagePoint = r),
      (this.distanceThreshold = h),
      (this.contextWindow = c || window));
    const v = so(l),
      b = Br(v, this.transformPagePoint),
      { point: x } = b,
      { timestamp: y } = Me;
    this.history = [{ ...x, timestamp: y }];
    const { onSessionStart: w } = o;
    w && w(l, fd(b, this.history));
    const j = { passive: !0, capture: !0 };
    ((this.removeListeners = no(
      Zs(this.contextWindow, 'pointermove', this.handlePointerMove, j),
      Zs(this.contextWindow, 'pointerup', this.handlePointerUp, j),
      Zs(this.contextWindow, 'pointercancel', this.handlePointerUp, j)
    )),
      p && this.startScrollTracking(p));
  }
  startScrollTracking(l) {
    let o = l.parentElement;
    for (; o;) {
      const r = getComputedStyle(o);
      ((nv.has(r.overflowX) || nv.has(r.overflowY)) &&
        this.scrollPositions.set(o, { x: o.scrollLeft, y: o.scrollTop }),
        (o = o.parentElement));
    }
    (this.scrollPositions.set(window, { x: window.scrollX, y: window.scrollY }),
      window.addEventListener('scroll', this.onElementScroll, { capture: !0 }),
      window.addEventListener('scroll', this.onWindowScroll),
      (this.removeScrollListeners = () => {
        (window.removeEventListener('scroll', this.onElementScroll, { capture: !0 }),
          window.removeEventListener('scroll', this.onWindowScroll));
      }));
  }
  handleScroll(l) {
    const o = this.scrollPositions.get(l);
    if (!o) return;
    const r = l === window,
      c = r ? { x: window.scrollX, y: window.scrollY } : { x: l.scrollLeft, y: l.scrollTop },
      m = { x: c.x - o.x, y: c.y - o.y };
    (m.x === 0 && m.y === 0) ||
      (r
        ? this.lastMoveEventInfo &&
          ((this.lastMoveEventInfo.point.x += m.x), (this.lastMoveEventInfo.point.y += m.y))
        : this.history.length > 0 && ((this.history[0].x -= m.x), (this.history[0].y -= m.y)),
      this.scrollPositions.set(l, c),
      Qt.update(this.updatePoint, !0));
  }
  updateHandlers(l) {
    this.handlers = l;
  }
  end() {
    (this.removeListeners && this.removeListeners(),
      this.removeScrollListeners && this.removeScrollListeners(),
      this.scrollPositions.clear(),
      va(this.updatePoint));
  }
}
function Br(i, l) {
  return l ? { point: l(i.point) } : i;
}
function av(i, l) {
  return { x: i.x - l.x, y: i.y - l.y };
}
function fd({ point: i }, l) {
  return { point: i, delta: av(i, nx(l)), offset: av(i, _3(l)), velocity: V3(l, 0.1) };
}
function _3(i) {
  return i[0];
}
function nx(i) {
  return i[i.length - 1];
}
function V3(i, l) {
  if (i.length < 2) return { x: 0, y: 0 };
  let o = i.length - 1,
    r = null;
  const c = nx(i);
  for (; o >= 0 && ((r = i[o]), !(c.timestamp - r.timestamp > on(l)));) o--;
  if (!r) return { x: 0, y: 0 };
  r === i[0] && i.length > 2 && c.timestamp - r.timestamp > on(l) * 2 && (r = i[1]);
  const m = bn(c.timestamp - r.timestamp);
  if (m === 0) return { x: 0, y: 0 };
  const h = { x: (c.x - r.x) / m, y: (c.y - r.y) / m };
  return (h.x === 1 / 0 && (h.x = 0), h.y === 1 / 0 && (h.y = 0), h);
}
function U3(i, { min: l, max: o }, r) {
  return (
    l !== void 0 && i < l
      ? (i = r ? Xt(l, i, r.min) : Math.max(i, l))
      : o !== void 0 && i > o && (i = r ? Xt(o, i, r.max) : Math.min(i, o)),
    i
  );
}
function iv(i, l, o) {
  return {
    min: l !== void 0 ? i.min + l : void 0,
    max: o !== void 0 ? i.max + o - (i.max - i.min) : void 0,
  };
}
function L3(i, { top: l, left: o, bottom: r, right: c }) {
  return { x: iv(i.x, o, c), y: iv(i.y, l, r) };
}
function lv(i, l) {
  let o = l.min - i.min,
    r = l.max - i.max;
  return (l.max - l.min < i.max - i.min && ([o, r] = [r, o]), { min: o, max: r });
}
function B3(i, l) {
  return { x: lv(i.x, l.x), y: lv(i.y, l.y) };
}
function H3(i, l) {
  let o = 0.5;
  const r = Ye(i),
    c = Ye(l);
  return (
    c > r ? (o = Js(l.min, l.max - r, i.min)) : r > c && (o = Js(i.min, i.max - c, l.min)),
    Jn(0, 1, o)
  );
}
function k3(i, l) {
  const o = {};
  return (
    l.min !== void 0 && (o.min = l.min - i.min),
    l.max !== void 0 && (o.max = l.max - i.min),
    o
  );
}
const Gd = 0.35;
function q3(i = Gd) {
  return (
    i === !1 ? (i = 0) : i === !0 && (i = Gd),
    { x: sv(i, 'left', 'right'), y: sv(i, 'top', 'bottom') }
  );
}
function sv(i, l, o) {
  return { min: ov(i, l), max: ov(i, o) };
}
function ov(i, l) {
  return typeof i == 'number' ? i : i[l] || 0;
}
const Y3 = new WeakMap();
class G3 {
  constructor(l) {
    ((this.openDragLock = null),
      (this.isDragging = !1),
      (this.currentDirection = null),
      (this.originPoint = { x: 0, y: 0 }),
      (this.constraints = !1),
      (this.hasMutatedConstraints = !1),
      (this.elastic = me()),
      (this.latestPointerEvent = null),
      (this.latestPanInfo = null),
      (this.visualElement = l));
  }
  start(l, { snapToCursor: o = !1, distanceThreshold: r } = {}) {
    const { presenceContext: c } = this.visualElement;
    if (c && c.isPresent === !1) return;
    const m = (y) => {
        (o && this.snapToCursor(so(y).point), this.stopAnimation());
      },
      h = (y, w) => {
        const { drag: j, dragPropagation: N, onDragStart: E } = this.getProps();
        if (
          j &&
          !N &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = p5(j)),
          !this.openDragLock)
        )
          return;
        ((this.latestPointerEvent = y),
          (this.latestPanInfo = w),
          (this.isDragging = !0),
          (this.currentDirection = null),
          this.resolveConstraints(),
          this.visualElement.projection &&
            ((this.visualElement.projection.isAnimationBlocked = !0),
            (this.visualElement.projection.target = void 0)),
          Zn((V) => {
            let L = this.getAxisMotionValue(V).get() || 0;
            if (Pn.test(L)) {
              const { projection: Y } = this.visualElement;
              if (Y && Y.layout) {
                const Q = Y.layout.layoutBox[V];
                Q && (L = Ye(Q) * (parseFloat(L) / 100));
              }
            }
            this.originPoint[V] = L;
          }),
          E && Qt.update(() => E(y, w), !1, !0),
          zd(this.visualElement, 'transform'));
        const { animationState: T } = this.visualElement;
        T && T.setActive('whileDrag', !0);
      },
      p = (y, w) => {
        ((this.latestPointerEvent = y), (this.latestPanInfo = w));
        const {
          dragPropagation: j,
          dragDirectionLock: N,
          onDirectionLock: E,
          onDrag: T,
        } = this.getProps();
        if (!j && !this.openDragLock) return;
        const { offset: V } = w;
        if (N && this.currentDirection === null) {
          ((this.currentDirection = Q3(V)),
            this.currentDirection !== null && E && E(this.currentDirection));
          return;
        }
        (this.updateAxis('x', w.point, V),
          this.updateAxis('y', w.point, V),
          this.visualElement.render(),
          T && Qt.update(() => T(y, w), !1, !0));
      },
      v = (y, w) => {
        ((this.latestPointerEvent = y),
          (this.latestPanInfo = w),
          this.stop(y, w),
          (this.latestPointerEvent = null),
          (this.latestPanInfo = null));
      },
      b = () => {
        const { dragSnapToOrigin: y } = this.getProps();
        (y || this.constraints) && this.startAnimation({ x: 0, y: 0 });
      },
      { dragSnapToOrigin: x } = this.getProps();
    this.panSession = new ex(
      l,
      { onSessionStart: m, onStart: h, onMove: p, onSessionEnd: v, resumeAnimation: b },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: x,
        distanceThreshold: r,
        contextWindow: tx(this.visualElement),
        element: this.visualElement.current,
      }
    );
  }
  stop(l, o) {
    const r = l || this.latestPointerEvent,
      c = o || this.latestPanInfo,
      m = this.isDragging;
    if ((this.cancel(), !m || !c || !r)) return;
    const { velocity: h } = c;
    this.startAnimation(h);
    const { onDragEnd: p } = this.getProps();
    p && Qt.postRender(() => p(r, c));
  }
  cancel() {
    this.isDragging = !1;
    const { projection: l, animationState: o } = this.visualElement;
    (l && (l.isAnimationBlocked = !1), this.endPanSession());
    const { dragPropagation: r } = this.getProps();
    (!r && this.openDragLock && (this.openDragLock(), (this.openDragLock = null)),
      o && o.setActive('whileDrag', !1));
  }
  endPanSession() {
    (this.panSession && this.panSession.end(), (this.panSession = void 0));
  }
  updateAxis(l, o, r) {
    const { drag: c } = this.getProps();
    if (!r || !Hr(l, c, this.currentDirection)) return;
    const m = this.getAxisMotionValue(l);
    let h = this.originPoint[l] + r[l];
    (this.constraints && this.constraints[l] && (h = U3(h, this.constraints[l], this.elastic[l])),
      m.set(h));
  }
  resolveConstraints() {
    var m;
    const { dragConstraints: l, dragElastic: o } = this.getProps(),
      r =
        this.visualElement.projection && !this.visualElement.projection.layout
          ? this.visualElement.projection.measure(!1)
          : (m = this.visualElement.projection) == null
            ? void 0
            : m.layout,
      c = this.constraints;
    (l && Ol(l)
      ? this.constraints || (this.constraints = this.resolveRefConstraints())
      : l && r
        ? (this.constraints = L3(r.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = q3(o)),
      c !== this.constraints &&
        !Ol(l) &&
        r &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        Zn((h) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(h) &&
            (this.constraints[h] = k3(r.layoutBox[h], this.constraints[h]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: o } = this.getProps();
    if (!l || !Ol(l)) return !1;
    const r = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const m = Q5(r, c.root, this.visualElement.getTransformPagePoint());
    let h = B3(c.layout.layoutBox, m);
    if (o) {
      const p = o(Y5(h));
      ((this.hasMutatedConstraints = !!p), p && (h = N1(p)));
    }
    return h;
  }
  startAnimation(l) {
    const {
        drag: o,
        dragMomentum: r,
        dragElastic: c,
        dragTransition: m,
        dragSnapToOrigin: h,
        onDragTransitionEnd: p,
      } = this.getProps(),
      v = this.constraints || {},
      b = Zn((x) => {
        if (!Hr(x, o, this.currentDirection)) return;
        let y = (v && v[x]) || {};
        (h === !0 || h === x) && (y = { min: 0, max: 0 });
        const w = c ? 200 : 1e6,
          j = c ? 40 : 1e7,
          N = {
            type: 'inertia',
            velocity: r ? l[x] : 0,
            bounceStiffness: w,
            bounceDamping: j,
            timeConstant: 750,
            restDelta: 1,
            restSpeed: 10,
            ...m,
            ...y,
          };
        return this.startAxisValueAnimation(x, N);
      });
    return Promise.all(b).then(p);
  }
  startAxisValueAnimation(l, o) {
    const r = this.getAxisMotionValue(l);
    return (zd(this.visualElement, l), r.start(rh(l, r, 0, o, this.visualElement, !1)));
  }
  stopAnimation() {
    Zn((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const o = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[o];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    Zn((o) => {
      const { drag: r } = this.getProps();
      if (!Hr(o, r, this.currentDirection)) return;
      const { projection: c } = this.visualElement,
        m = this.getAxisMotionValue(o);
      if (c && c.layout) {
        const { min: h, max: p } = c.layout.layoutBox[o],
          v = m.get() || 0;
        m.set(l[o] - Xt(h, p, 0.5) + v);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: l, dragConstraints: o } = this.getProps(),
      { projection: r } = this.visualElement;
    if (!Ol(o) || !r || !this.constraints) return;
    this.stopAnimation();
    const c = { x: 0, y: 0 };
    Zn((h) => {
      const p = this.getAxisMotionValue(h);
      if (p && this.constraints !== !1) {
        const v = p.get();
        c[h] = H3({ min: v, max: v }, this.constraints[h]);
      }
    });
    const { transformTemplate: m } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = m ? m({}, '') : 'none'),
      r.root && r.root.updateScroll(),
      r.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      Zn((h) => {
        if (!Hr(h, l, null)) return;
        const p = this.getAxisMotionValue(h),
          { min: v, max: b } = this.constraints[h];
        p.set(Xt(v, b, c[h]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    Y3.set(this.visualElement, this);
    const l = this.visualElement.current,
      o = Zs(l, 'pointerdown', (b) => {
        const { drag: x, dragListener: y = !0 } = this.getProps(),
          w = b.target,
          j = w !== l && w5(w);
        x && y && !j && this.start(b);
      });
    let r;
    const c = () => {
        const { dragConstraints: b } = this.getProps();
        Ol(b) &&
          b.current &&
          ((this.constraints = this.resolveRefConstraints()),
          r || (r = X3(l, b.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: m } = this.visualElement,
      h = m.addEventListener('measure', c);
    (m && !m.layout && (m.root && m.root.updateScroll(), m.updateLayout()), Qt.read(c));
    const p = Is(window, 'resize', () => this.scalePositionWithinConstraints()),
      v = m.addEventListener('didUpdate', ({ delta: b, hasLayoutChanged: x }) => {
        this.isDragging &&
          x &&
          (Zn((y) => {
            const w = this.getAxisMotionValue(y);
            w && ((this.originPoint[y] += b[y].translate), w.set(w.get() + b[y].translate));
          }),
          this.visualElement.render());
      });
    return () => {
      (p(), o(), h(), v && v(), r && r());
    };
  }
  getProps() {
    const l = this.visualElement.getProps(),
      {
        drag: o = !1,
        dragDirectionLock: r = !1,
        dragPropagation: c = !1,
        dragConstraints: m = !1,
        dragElastic: h = Gd,
        dragMomentum: p = !0,
      } = l;
    return {
      ...l,
      drag: o,
      dragDirectionLock: r,
      dragPropagation: c,
      dragConstraints: m,
      dragElastic: h,
      dragMomentum: p,
    };
  }
}
function rv(i) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    i();
  };
}
function X3(i, l, o) {
  const r = pg(i, rv(o)),
    c = pg(l, rv(o));
  return () => {
    (r(), c());
  };
}
function Hr(i, l, o) {
  return (l === !0 || l === i) && (o === null || o === i);
}
function Q3(i, l = 10) {
  let o = null;
  return (Math.abs(i.y) > l ? (o = 'y') : Math.abs(i.x) > l && (o = 'x'), o);
}
class Z3 extends Fa {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = wn),
      (this.removeListeners = wn),
      (this.controls = new G3(l)));
  }
  mount() {
    const { dragControls: l } = this.node.getProps();
    (l && (this.removeGroupControls = l.subscribe(this.controls)),
      (this.removeListeners = this.controls.addListeners() || wn));
  }
  update() {
    const { dragControls: l } = this.node.getProps(),
      { dragControls: o } = this.node.prevProps || {};
    l !== o &&
      (this.removeGroupControls(), l && (this.removeGroupControls = l.subscribe(this.controls)));
  }
  unmount() {
    (this.removeGroupControls(),
      this.removeListeners(),
      this.controls.isDragging || this.controls.endPanSession());
  }
}
const dd = (i) => (l, o) => {
  i && Qt.update(() => i(l, o), !1, !0);
};
class K3 extends Fa {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = wn));
  }
  onPointerDown(l) {
    this.session = new ex(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: tx(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: o, onPan: r, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: dd(l),
      onStart: dd(o),
      onMove: dd(r),
      onEnd: (m, h) => {
        (delete this.session, c && Qt.postRender(() => c(m, h)));
      },
    };
  }
  mount() {
    this.removePointerDownListener = Zs(this.node.current, 'pointerdown', (l) =>
      this.onPointerDown(l)
    );
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    (this.removePointerDownListener(), this.session && this.session.end());
  }
}
let hd = !1;
class P3 extends R.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r, layoutId: c } = this.props,
      { projection: m } = l;
    (m &&
      (o.group && o.group.add(m),
      r && r.register && c && r.register(m),
      hd && m.root.didUpdate(),
      m.addEventListener('animationComplete', () => {
        this.safeToRemove();
      }),
      m.setOptions({
        ...m.options,
        layoutDependency: this.props.layoutDependency,
        onExitComplete: () => this.safeToRemove(),
      })),
      (Pr.hasEverUpdated = !0));
  }
  getSnapshotBeforeUpdate(l) {
    const { layoutDependency: o, visualElement: r, drag: c, isPresent: m } = this.props,
      { projection: h } = r;
    return (
      h &&
        ((h.isPresent = m),
        l.layoutDependency !== o && h.setOptions({ ...h.options, layoutDependency: o }),
        (hd = !0),
        c || l.layoutDependency !== o || o === void 0 || l.isPresent !== m
          ? h.willUpdate()
          : this.safeToRemove(),
        l.isPresent !== m &&
          (m
            ? h.promote()
            : h.relegate() ||
              Qt.postRender(() => {
                const p = h.getStack();
                (!p || !p.members.length) && this.safeToRemove();
              }))),
      null
    );
  }
  componentDidUpdate() {
    const { visualElement: l, layoutAnchor: o } = this.props,
      { projection: r } = l;
    r &&
      ((r.options.layoutAnchor = o),
      r.root.didUpdate(),
      dh.postRender(() => {
        !r.currentAnimation && r.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r } = this.props,
      { projection: c } = l;
    ((hd = !0),
      c &&
        (c.scheduleCheckAfterUnmount(),
        o && o.group && o.group.remove(c),
        r && r.deregister && r.deregister(c)));
  }
  safeToRemove() {
    const { safeToRemove: l } = this.props;
    l && l();
  }
  render() {
    return null;
  }
}
function ax(i) {
  const [l, o] = Q1(),
    r = R.useContext(Jd);
  return f.jsx(P3, {
    ...i,
    layoutGroup: r,
    switchLayoutGroup: R.useContext(I1),
    isPresent: l,
    safeToRemove: o,
  });
}
const J3 = { pan: { Feature: K3 }, drag: { Feature: Z3, ProjectionNode: X1, MeasureLayout: ax } };
function uv(i, l, o) {
  const { props: r } = i;
  i.animationState && r.whileHover && i.animationState.setActive('whileHover', o === 'Start');
  const c = 'onHover' + o,
    m = r[c];
  m && Qt.postRender(() => m(l, so(l)));
}
class F3 extends Fa {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = g5(l, (o, r) => (uv(this.node, r, 'Start'), (c) => uv(this.node, c, 'End'))));
  }
  unmount() {}
}
class $3 extends Fa {
  constructor() {
    (super(...arguments), (this.isActive = !1));
  }
  onFocus() {
    let l = !1;
    try {
      l = this.node.current.matches(':focus-visible');
    } catch {
      l = !0;
    }
    !l ||
      !this.node.animationState ||
      (this.node.animationState.setActive('whileFocus', !0), (this.isActive = !0));
  }
  onBlur() {
    !this.isActive ||
      !this.node.animationState ||
      (this.node.animationState.setActive('whileFocus', !1), (this.isActive = !1));
  }
  mount() {
    this.unmount = no(
      Is(this.node.current, 'focus', () => this.onFocus()),
      Is(this.node.current, 'blur', () => this.onBlur())
    );
  }
  unmount() {}
}
function cv(i, l, o) {
  const { props: r } = i;
  if (i.current instanceof HTMLButtonElement && i.current.disabled) return;
  i.animationState && r.whileTap && i.animationState.setActive('whileTap', o === 'Start');
  const c = 'onTap' + (o === 'End' ? '' : o),
    m = r[c];
  m && Qt.postRender(() => m(l, so(l)));
}
class I3 extends Fa {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: o, propagate: r } = this.node.props;
    this.unmount = T5(
      l,
      (c, m) => (
        cv(this.node, m, 'Start'),
        (h, { success: p }) => cv(this.node, h, p ? 'End' : 'Cancel')
      ),
      { useGlobalTarget: o, stopPropagation: (r == null ? void 0 : r.tap) === !1 }
    );
  }
  unmount() {}
}
const Xd = new WeakMap(),
  md = new WeakMap(),
  W3 = (i) => {
    const l = Xd.get(i.target);
    l && l(i);
  },
  tN = (i) => {
    i.forEach(W3);
  };
function eN({ root: i, ...l }) {
  const o = i || document;
  md.has(o) || md.set(o, {});
  const r = md.get(o),
    c = JSON.stringify(l);
  return (r[c] || (r[c] = new IntersectionObserver(tN, { root: i, ...l })), r[c]);
}
function nN(i, l, o) {
  const r = eN(l);
  return (
    Xd.set(i, o),
    r.observe(i),
    () => {
      (Xd.delete(i), r.unobserve(i));
    }
  );
}
const aN = { some: 0, all: 1 };
class iN extends Fa {
  constructor() {
    (super(...arguments), (this.hasEnteredView = !1), (this.isInView = !1));
  }
  startObserver() {
    var v;
    (v = this.stopObserver) == null || v.call(this);
    const { viewport: l = {} } = this.node.getProps(),
      { root: o, margin: r, amount: c = 'some', once: m } = l,
      h = {
        root: o ? o.current : void 0,
        rootMargin: r,
        threshold: typeof c == 'number' ? c : aN[c],
      },
      p = (b) => {
        const { isIntersecting: x } = b;
        if (this.isInView === x || ((this.isInView = x), m && !x && this.hasEnteredView)) return;
        (x && (this.hasEnteredView = !0),
          this.node.animationState && this.node.animationState.setActive('whileInView', x));
        const { onViewportEnter: y, onViewportLeave: w } = this.node.getProps(),
          j = x ? y : w;
        j && j(b);
      };
    this.stopObserver = nN(this.node.current, h, p);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: o } = this.node;
    ['amount', 'margin', 'root'].some(lN(l, o)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function lN({ viewport: i = {} }, { viewport: l = {} } = {}) {
  return (o) => i[o] !== l[o];
}
const sN = {
    inView: { Feature: iN },
    tap: { Feature: I3 },
    focus: { Feature: $3 },
    hover: { Feature: F3 },
  },
  oN = { layout: { ProjectionNode: X1, MeasureLayout: ax } },
  rN = { ...O3, ...sN, ...J3, ...oN },
  Gt = A3(rN, E3);
function ix(i) {
  const l = _i(() => Ri(i)),
    { isStatic: o } = R.useContext(hu);
  if (o) {
    const [, r] = R.useState(i);
    R.useEffect(() => l.on('change', r), []);
  }
  return l;
}
function lx(i, l) {
  const o = ix(l()),
    r = () => o.set(l());
  return (
    r(),
    ou(() => {
      const c = () => Qt.preRender(r, !1, !0),
        m = i.map((h) => h.on('change', c));
      return () => {
        (m.forEach((h) => h()), va(r));
      };
    }),
    o
  );
}
function uN(i) {
  ((Xs.current = []), i());
  const l = lx(Xs.current, i);
  return ((Xs.current = void 0), l);
}
function cN(i, l, o, r) {
  if (typeof i == 'function') return uN(i);
  const m = typeof l == 'function' ? l : z5(l, o, r),
    h = Array.isArray(i) ? fv(i, m) : fv([i], ([v]) => m(v)),
    p = Array.isArray(i) ? void 0 : i.accelerate;
  return (
    p &&
      !p.isTransformed &&
      typeof l != 'function' &&
      Array.isArray(o) &&
      (r == null ? void 0 : r.clamp) !== !1 &&
      (h.accelerate = { ...p, times: l, keyframes: o, isTransformed: !0 }),
    h
  );
}
function fv(i, l) {
  const o = _i(() => []);
  return lx(i, () => {
    o.length = 0;
    const r = i.length;
    for (let c = 0; c < r; c++) o[c] = i[c].get();
    return l(o);
  });
}
const sx = R.createContext(null);
function fN(i, l, o, r) {
  if (!r) return i;
  const c = i.findIndex((x) => x.value === l);
  if (c === -1) return i;
  const m = r > 0 ? 1 : -1,
    h = i[c + m];
  if (!h) return i;
  const p = i[c],
    v = h.layout,
    b = Xt(v.min, v.max, 0.5);
  return (m === 1 && p.layout.max + o > b) || (m === -1 && p.layout.min + o < b)
    ? dw(i, c, c + m)
    : i;
}
function dN({ children: i, as: l = 'ul', axis: o = 'y', onReorder: r, values: c, ...m }, h) {
  const p = _i(() => Gt[l]),
    v = [],
    b = R.useRef(!1),
    x = R.useRef(null),
    y = {
      axis: o,
      groupRef: x,
      registerItem: (N, E) => {
        const T = v.findIndex((V) => N === V.value);
        (T !== -1 ? (v[T].layout = E[o]) : v.push({ value: N, layout: E[o] }), v.sort(mN));
      },
      updateOrder: (N, E, T) => {
        if (b.current) return;
        const V = fN(v, N, E, T);
        if (v !== V) {
          b.current = !0;
          const L = [...c];
          for (let Y = 0; Y < V.length; Y++)
            if (v[Y].value !== V[Y].value) {
              const Q = c.indexOf(v[Y].value),
                X = c.indexOf(V[Y].value);
              Q !== -1 && X !== -1 && ([L[Q], L[X]] = [L[X], L[Q]]);
              break;
            }
          r(L);
        }
      },
    };
  R.useEffect(() => {
    b.current = !1;
  });
  const w = (N) => {
      ((x.current = N), typeof h == 'function' ? h(N) : h && (h.current = N));
    },
    j = { overflowAnchor: 'none', ...m.style };
  return f.jsx(p, {
    ...m,
    style: j,
    ref: w,
    ignoreStrict: !0,
    children: f.jsx(sx.Provider, { value: y, children: i }),
  });
}
const hN = R.forwardRef(dN);
function mN(i, l) {
  return i.layout.min - l.layout.min;
}
const kr = 50,
  dv = 25,
  pN = new Set(['auto', 'scroll']),
  Ks = new WeakMap(),
  Ps = new WeakMap();
let qs = null;
function yN() {
  if (qs) {
    const i = Qd(qs, 'y');
    i && (Ps.delete(i), Ks.delete(i));
    const l = Qd(qs, 'x');
    (l && l !== i && (Ps.delete(l), Ks.delete(l)), (qs = null));
  }
}
function gN(i, l) {
  const o = getComputedStyle(i),
    r = l === 'x' ? o.overflowX : o.overflowY,
    c = i === document.body || i === document.documentElement;
  return pN.has(r) || c;
}
function Qd(i, l) {
  let o = i == null ? void 0 : i.parentElement;
  for (; o;) {
    if (gN(o, l)) return o;
    o = o.parentElement;
  }
  return null;
}
function vN(i, l, o) {
  const r = l.getBoundingClientRect(),
    c = o === 'x' ? Math.max(0, r.left) : Math.max(0, r.top),
    m = o === 'x' ? Math.min(window.innerWidth, r.right) : Math.min(window.innerHeight, r.bottom),
    h = i - c,
    p = m - i;
  if (h < kr) {
    const v = 1 - h / kr;
    return { amount: -dv * v * v, edge: 'start' };
  } else if (p < kr) {
    const v = 1 - p / kr;
    return { amount: dv * v * v, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function xN(i, l, o, r) {
  if (!i) return;
  qs = i;
  const c = Qd(i, o);
  if (!c) return;
  const m = l - (o === 'x' ? window.scrollX : window.scrollY),
    { amount: h, edge: p } = vN(m, c, o);
  if (p === null) {
    (Ps.delete(c), Ks.delete(c));
    return;
  }
  const v = Ps.get(c),
    b = c === document.body || c === document.documentElement;
  if (v !== p) {
    if (!((p === 'start' && r < 0) || (p === 'end' && r > 0))) return;
    Ps.set(c, p);
    const y =
      o === 'x'
        ? c.scrollWidth - (b ? window.innerWidth : c.clientWidth)
        : c.scrollHeight - (b ? window.innerHeight : c.clientHeight);
    Ks.set(c, y);
  }
  if (h > 0) {
    const x = Ks.get(c);
    if ((o === 'x' ? (b ? window.scrollX : c.scrollLeft) : b ? window.scrollY : c.scrollTop) >= x)
      return;
  }
  o === 'x'
    ? b
      ? window.scrollBy({ left: h })
      : (c.scrollLeft += h)
    : b
      ? window.scrollBy({ top: h })
      : (c.scrollTop += h);
}
function hv(i, l = 0) {
  return be(i) ? i : ix(l);
}
function bN(
  {
    children: i,
    style: l = {},
    value: o,
    as: r = 'li',
    onDrag: c,
    onDragEnd: m,
    layout: h = !0,
    ...p
  },
  v
) {
  const b = _i(() => Gt[r]),
    x = R.useContext(sx),
    y = { x: hv(l.x), y: hv(l.y) },
    w = cN([y.x, y.y], ([V, L]) => (V || L ? 1 : 'unset')),
    { axis: j, registerItem: N, updateOrder: E, groupRef: T } = x;
  return f.jsx(b, {
    drag: j,
    ...p,
    dragSnapToOrigin: !0,
    style: { ...l, x: y.x, y: y.y, zIndex: w },
    layout: h,
    onDrag: (V, L) => {
      const { velocity: Y, point: Q } = L,
        X = y[j].get();
      (E(o, X, Y[j]), xN(T.current, Q[j], j, Y[j]), c && c(V, L));
    },
    onDragEnd: (V, L) => {
      (yN(), m && m(V, L));
    },
    onLayoutMeasure: (V) => {
      N(o, V);
    },
    ref: v,
    ignoreStrict: !0,
    children: i,
  });
}
const wN = R.forwardRef(bN);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const SN = (i) => i.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  ox = (...i) =>
    i
      .filter((l, o, r) => !!l && l.trim() !== '' && r.indexOf(l) === o)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var TN = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const NN = R.forwardRef(
  (
    {
      color: i = 'currentColor',
      size: l = 24,
      strokeWidth: o = 2,
      absoluteStrokeWidth: r,
      className: c = '',
      children: m,
      iconNode: h,
      ...p
    },
    v
  ) =>
    R.createElement(
      'svg',
      {
        ref: v,
        ...TN,
        width: l,
        height: l,
        stroke: i,
        strokeWidth: r ? (Number(o) * 24) / Number(l) : o,
        className: ox('lucide', c),
        ...p,
      },
      [...h.map(([b, x]) => R.createElement(b, x)), ...(Array.isArray(m) ? m : [m])]
    )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const dt = (i, l) => {
  const o = R.forwardRef(({ className: r, ...c }, m) =>
    R.createElement(NN, { ref: m, iconNode: l, className: ox(`lucide-${SN(i)}`, r), ...c })
  );
  return ((o.displayName = `${i}`), o);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jN = dt('Airplay', [
  [
    'path',
    {
      d: 'M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1',
      key: 'ns4c3b',
    },
  ],
  ['path', { d: 'm12 15 5 6H7Z', key: '14qnn2' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const AN = dt('ArrowDown', [
  ['path', { d: 'M12 5v14', key: 's699le' }],
  ['path', { d: 'm19 12-7 7-7-7', key: '1idqje' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const EN = dt('ArrowLeft', [
  ['path', { d: 'm12 19-7-7 7-7', key: '1l729n' }],
  ['path', { d: 'M19 12H5', key: 'x3x0zl' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const CN = dt('ArrowUp', [
  ['path', { d: 'm5 12 7-7 7 7', key: 'hav0vg' }],
  ['path', { d: 'M12 19V5', key: 'x0mq9r' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const MN = dt('Bell', [
  ['path', { d: 'M10.268 21a2 2 0 0 0 3.464 0', key: 'vwvbt9' }],
  [
    'path',
    {
      d: 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
      key: '11g9vi',
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Pa = dt('Cast', [
  ['path', { d: 'M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6', key: '3zrzxg' }],
  ['path', { d: 'M2 12a9 9 0 0 1 8 8', key: 'g6cvee' }],
  ['path', { d: 'M2 16a5 5 0 0 1 4 4', key: '1y1dii' }],
  ['line', { x1: '2', x2: '2.01', y1: '20', y2: '20', key: 'xu2jvo' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const DN = dt('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ON = dt('ChevronLeft', [['path', { d: 'm15 18-6-6 6-6', key: '1wnfg3' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const RN = dt('ChevronRight', [['path', { d: 'm9 18 6-6-6-6', key: 'mthhwq' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const rx = dt('CircleCheck', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zN = dt('Cookie', [
  ['path', { d: 'M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5', key: 'laymnq' }],
  ['path', { d: 'M8.5 8.5v.01', key: 'ue8clq' }],
  ['path', { d: 'M16 15.5v.01', key: '14dtrp' }],
  ['path', { d: 'M12 12v.01', key: 'u5ubse' }],
  ['path', { d: 'M11 17v.01', key: '1hyl5a' }],
  ['path', { d: 'M7 14v.01', key: 'uct60s' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wh = dt('Copy', [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const _N = dt('Database', [
  ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3', key: 'msslwz' }],
  ['path', { d: 'M3 5V19A9 3 0 0 0 21 19V5', key: '1wlel7' }],
  ['path', { d: 'M3 12A9 3 0 0 0 21 12', key: 'mv7ke4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Mi = dt('Disc3', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'M6 12c0-1.7.7-3.2 1.8-4.2', key: 'oqkarx' }],
  ['circle', { cx: '12', cy: '12', r: '2', key: '1c9p78' }],
  ['path', { d: 'M18 12c0 1.7-.7 3.2-1.8 4.2', key: '1eah9h' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const VN = dt('Download', [
  ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ['polyline', { points: '7 10 12 15 17 10', key: '2ggqvy' }],
  ['line', { x1: '12', x2: '12', y1: '15', y2: '3', key: '1vk2je' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const UN = dt('FolderOpen', [
  [
    'path',
    {
      d: 'm6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2',
      key: 'usdka0',
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const LN = dt('HardDriveDownload', [
  ['path', { d: 'M12 2v8', key: '1q4o3n' }],
  ['path', { d: 'm16 6-4 4-4-4', key: '6wukr' }],
  ['rect', { width: '20', height: '8', x: '2', y: '14', rx: '2', key: 'w68u3i' }],
  ['path', { d: 'M6 18h.01', key: 'uhywen' }],
  ['path', { d: 'M10 18h.01', key: 'h775k' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Sh = dt('Heart', [
  [
    'path',
    {
      d: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
      key: 'c3ymky',
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Zd = dt('House', [
  ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8', key: '5wwlr5' }],
  [
    'path',
    {
      d: 'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
      key: '1d0kgt',
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const BN = dt('Info', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'M12 16v-4', key: '1dtifu' }],
  ['path', { d: 'M12 8h.01', key: 'e9boi3' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const HN = dt('KeyRound', [
  [
    'path',
    {
      d: 'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z',
      key: '1s6t7t',
    },
  ],
  ['circle', { cx: '16.5', cy: '7.5', r: '.5', fill: 'currentColor', key: 'w0ekpg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Kd = dt('Library', [
  ['path', { d: 'm16 6 4 14', key: 'ji33uf' }],
  ['path', { d: 'M12 6v14', key: '1n7gus' }],
  ['path', { d: 'M8 8v12', key: '1gg7y9' }],
  ['path', { d: 'M4 4v16', key: '6qkkli' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ux = dt('ListMusic', [
  ['path', { d: 'M21 15V6', key: 'h1cx4g' }],
  ['path', { d: 'M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', key: '8saifv' }],
  ['path', { d: 'M12 12H3', key: '18klou' }],
  ['path', { d: 'M16 6H3', key: '1wxfjs' }],
  ['path', { d: 'M12 18H3', key: '11ftsu' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ga = dt('LoaderCircle', [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const kN = dt('LogOut', [
  ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ['polyline', { points: '16 17 21 12 16 7', key: '1gabdz' }],
  ['line', { x1: '21', x2: '9', y1: '12', y2: '12', key: '1uyos4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const qN = dt('Maximize2', [
  ['polyline', { points: '15 3 21 3 21 9', key: 'mznyad' }],
  ['polyline', { points: '9 21 3 21 3 15', key: '1avn1i' }],
  ['line', { x1: '21', x2: '14', y1: '3', y2: '10', key: 'ota7mn' }],
  ['line', { x1: '3', x2: '10', y1: '21', y2: '14', key: '1atl0r' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const YN = dt('MicVocal', [
  [
    'path',
    {
      d: 'm11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12',
      key: '80a601',
    },
  ],
  [
    'path',
    {
      d: 'M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5',
      key: 'j0ngtp',
    },
  ],
  ['circle', { cx: '16', cy: '7', r: '5', key: 'd08jfb' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const GN = dt('Monitor', [
  ['rect', { width: '20', height: '14', x: '2', y: '3', rx: '2', key: '48i651' }],
  ['line', { x1: '8', x2: '16', y1: '21', y2: '21', key: '1svkeh' }],
  ['line', { x1: '12', x2: '12', y1: '17', y2: '21', key: 'vw1qmm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const XN = dt('Music2', [
  ['circle', { cx: '8', cy: '18', r: '4', key: '1fc0mg' }],
  ['path', { d: 'M12 18V2l7 4', key: 'g04rme' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const QN = dt('Palette', [
  ['circle', { cx: '13.5', cy: '6.5', r: '.5', fill: 'currentColor', key: '1okk4w' }],
  ['circle', { cx: '17.5', cy: '10.5', r: '.5', fill: 'currentColor', key: 'f64h9f' }],
  ['circle', { cx: '8.5', cy: '7.5', r: '.5', fill: 'currentColor', key: 'fotxhn' }],
  ['circle', { cx: '6.5', cy: '12.5', r: '.5', fill: 'currentColor', key: 'qy21gx' }],
  [
    'path',
    {
      d: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z',
      key: '12rzf8',
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const pu = dt('Pause', [
  ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1', key: 'zuxfzm' }],
  ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1', key: '1okwgv' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zi = dt('Play', [['polygon', { points: '6 3 20 12 6 21 6 3', key: '1oa8hb' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const cx = dt('Plus', [
  ['path', { d: 'M5 12h14', key: '1ays0h' }],
  ['path', { d: 'M12 5v14', key: 's699le' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Th = dt('QrCode', [
  ['rect', { width: '5', height: '5', x: '3', y: '3', rx: '1', key: '1tu5fj' }],
  ['rect', { width: '5', height: '5', x: '16', y: '3', rx: '1', key: '1v8r4q' }],
  ['rect', { width: '5', height: '5', x: '3', y: '16', rx: '1', key: '1x03jg' }],
  ['path', { d: 'M21 16h-3a2 2 0 0 0-2 2v3', key: '177gqh' }],
  ['path', { d: 'M21 21v.01', key: 'ents32' }],
  ['path', { d: 'M12 7v3a2 2 0 0 1-2 2H7', key: '8crl2c' }],
  ['path', { d: 'M3 12h.01', key: 'nlz23k' }],
  ['path', { d: 'M12 3h.01', key: 'n36tog' }],
  ['path', { d: 'M12 16v.01', key: '133mhm' }],
  ['path', { d: 'M16 12h1', key: '1slzba' }],
  ['path', { d: 'M21 12v.01', key: '1lwtk9' }],
  ['path', { d: 'M12 21v-1', key: '1880an' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ZN = dt('Radio', [
  ['path', { d: 'M4.9 19.1C1 15.2 1 8.8 4.9 4.9', key: '1vaf9d' }],
  ['path', { d: 'M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5', key: 'u1ii0m' }],
  ['circle', { cx: '12', cy: '12', r: '2', key: '1c9p78' }],
  ['path', { d: 'M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5', key: '1j5fej' }],
  ['path', { d: 'M19.1 4.9C23 8.8 23 15.1 19.1 19', key: '10b0cb' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const fx = dt('RefreshCw', [
  ['path', { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', key: 'v9h5vc' }],
  ['path', { d: 'M21 3v5h-5', key: '1q7to0' }],
  ['path', { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', key: '3uifl3' }],
  ['path', { d: 'M8 16H3v5', key: '1cv678' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const dx = dt('Repeat', [
  ['path', { d: 'm17 2 4 4-4 4', key: 'nntrym' }],
  ['path', { d: 'M3 11v-1a4 4 0 0 1 4-4h14', key: '84bu3i' }],
  ['path', { d: 'm7 22-4-4 4-4', key: '1wqhfi' }],
  ['path', { d: 'M21 13v1a4 4 0 0 1-4 4H3', key: '1rx37r' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const lu = dt('Search', [
  ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ['path', { d: 'm21 21-4.3-4.3', key: '1qie3q' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const KN = dt('Settings2', [
  ['path', { d: 'M20 7h-9', key: '3s1dr2' }],
  ['path', { d: 'M14 17H5', key: 'gfn3mx' }],
  ['circle', { cx: '17', cy: '17', r: '3', key: '18b49y' }],
  ['circle', { cx: '7', cy: '7', r: '3', key: 'dfmy0x' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const PN = dt('ShieldCheck', [
  [
    'path',
    {
      d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
      key: 'oel41y',
    },
  ],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const hx = dt('Shuffle', [
  ['path', { d: 'm18 14 4 4-4 4', key: '10pe0f' }],
  ['path', { d: 'm18 2 4 4-4 4', key: 'pucp1d' }],
  ['path', { d: 'M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22', key: '1ailkh' }],
  ['path', { d: 'M2 6h1.972a4 4 0 0 1 3.6 2.2', key: 'km57vx' }],
  ['path', { d: 'M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45', key: 'os18l9' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const yu = dt('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const gu = dt('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ws = dt('SlidersVertical', [
  ['line', { x1: '4', x2: '4', y1: '21', y2: '14', key: '1p332r' }],
  ['line', { x1: '4', x2: '4', y1: '10', y2: '3', key: 'gb41h5' }],
  ['line', { x1: '12', x2: '12', y1: '21', y2: '12', key: 'hf2csr' }],
  ['line', { x1: '12', x2: '12', y1: '8', y2: '3', key: '1kfi7u' }],
  ['line', { x1: '20', x2: '20', y1: '21', y2: '16', key: '1lhrwl' }],
  ['line', { x1: '20', x2: '20', y1: '12', y2: '3', key: '16vvfq' }],
  ['line', { x1: '2', x2: '6', y1: '14', y2: '14', key: '1uebub' }],
  ['line', { x1: '10', x2: '14', y1: '8', y2: '8', key: '1yglbp' }],
  ['line', { x1: '18', x2: '22', y1: '16', y2: '16', key: '1jxqpz' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const JN = dt('Smartphone', [
  ['rect', { width: '14', height: '20', x: '5', y: '2', rx: '2', ry: '2', key: '1yt0o3' }],
  ['path', { d: 'M12 18h.01', key: 'mhygvu' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Nh = dt('Sparkles', [
  [
    'path',
    {
      d: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
      key: '4pj2yx',
    },
  ],
  ['path', { d: 'M20 3v4', key: '1olli1' }],
  ['path', { d: 'M22 5h-4', key: '1gvqau' }],
  ['path', { d: 'M4 17v2', key: 'vumght' }],
  ['path', { d: 'M5 18H3', key: 'zchphs' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const FN = dt('Speaker', [
  ['rect', { width: '16', height: '20', x: '4', y: '2', rx: '2', key: '1nb95v' }],
  ['path', { d: 'M12 6h.01', key: '1vi96p' }],
  ['circle', { cx: '12', cy: '14', r: '4', key: '1jruaj' }],
  ['path', { d: 'M12 14h.01', key: '1etili' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const vu = dt('Store', [
  ['path', { d: 'm2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7', key: 'ztvudi' }],
  ['path', { d: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8', key: '1b2hhj' }],
  ['path', { d: 'M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4', key: '2ebpfo' }],
  ['path', { d: 'M2 7h20', key: '1fcdvo' }],
  [
    'path',
    {
      d: 'M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7',
      key: '6c3vgh',
    },
  ],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jh = dt('Trash2', [
  ['path', { d: 'M3 6h18', key: 'd0wm0j' }],
  ['path', { d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', key: '4alrt4' }],
  ['path', { d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', key: 'v07s0e' }],
  ['line', { x1: '10', x2: '10', y1: '11', y2: '17', key: '1uufr5' }],
  ['line', { x1: '14', x2: '14', y1: '11', y2: '17', key: 'xtxkd' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const $N = dt('TriangleAlert', [
  [
    'path',
    {
      d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
      key: 'wmoenq',
    },
  ],
  ['path', { d: 'M12 9v4', key: 'juzpu7' }],
  ['path', { d: 'M12 17h.01', key: 'p32p05' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ah = dt('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const IN = dt('UserCheck', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['polyline', { points: '16 11 18 13 22 9', key: '1pwet4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const mx = dt('Users', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87', key: 'kshegd' }],
  ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75', key: '1da9ce' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const px = dt('Volume2', [
  [
    'path',
    {
      d: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z',
      key: 'uqj9uw',
    },
  ],
  ['path', { d: 'M16 9a5 5 0 0 1 0 6', key: '1q6k2b' }],
  ['path', { d: 'M19.364 18.364a9 9 0 0 0 0-12.728', key: 'ijwkga' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const to = dt('X', [
  ['path', { d: 'M18 6 6 18', key: '1bl5f8' }],
  ['path', { d: 'm6 6 12 12', key: 'd8bk6v' }],
]);
function WN() {
  const i = window.location.pathname,
    l = i.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const r = i.slice(l).split('/').filter(Boolean);
    if (r.length >= 3) return `/${r.slice(0, 3).join('/')}`;
  }
  return '';
}
const De = WN();
function su(i, l) {
  if (typeof window > 'u') return;
  window.__reveraDebug || (window.__reveraDebug = { events: [], lastError: '' });
  const o = window.__reveraDebug;
  (o.events.push({ ts: new Date().toISOString(), kind: i, detail: l }),
    o.events.length > 80 && o.events.shift(),
    i.includes('error') && (o.lastError = l));
}
typeof window < 'u' &&
  (window.addEventListener('error', (i) => su('window_error', i.message || 'Script error')),
  window.addEventListener('unhandledrejection', (i) => {
    var l;
    return su(
      'promise_error',
      String(((l = i.reason) == null ? void 0 : l.message) || i.reason || 'Rejection')
    );
  }));
async function St(i, l) {
  const o = performance.now(),
    r = await fetch(`${De}${i}`, l),
    c = Math.round(performance.now() - o);
  if (!r.ok) {
    const h = (await r.json().catch(() => ({}))).detail || `HTTP ${r.status}`;
    throw (
      su(
        'api_error',
        `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${r.status} (${c}ms): ${h}`
      ),
      new Error(h)
    );
  }
  return (
    su('api_ok', `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${r.status} (${c}ms)`),
    await r.json()
  );
}
async function t4(i) {
  const l = ['#1ed760', '#4f46e5', '#0ea5e9'];
  return !i || i.startsWith('icon.png')
    ? l
    : new Promise((o) => {
        const r = new Image();
        ((r.crossOrigin = 'anonymous'),
          (r.onload = () => {
            try {
              const c = document.createElement('canvas');
              ((c.width = 16), (c.height = 16));
              const m = c.getContext('2d');
              if (!m) return o(l);
              m.drawImage(r, 0, 0, 16, 16);
              const h = m.getImageData(0, 0, 16, 16).data,
                p = (v) => {
                  const b = h[v] ?? 30,
                    x = h[v + 1] ?? 215,
                    y = h[v + 2] ?? 96;
                  return `rgb(${b}, ${x}, ${y})`;
                };
              o([p(40), p(320), p(640)]);
            } catch {
              o(l);
            }
          }),
          (r.onerror = () => o(l)),
          (r.src = i));
      });
}
async function e4(i) {
  var x, y, w;
  if (!((x = navigator.storage) != null && x.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const o =
    (w =
      (y = (
        await St('/api/v1/resolve/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: i.title, artist: i.artist, quality: 'flac' }),
        })
      ).source) == null
        ? void 0
        : y.result) == null
      ? void 0
      : w.url;
  if (!o) throw new Error('No download stream URL returned');
  const c = await (await fetch(o)).blob(),
    h = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    p = `${i.artist} - ${i.title}.audio`.replace(/[^\w.-]+/g, '_'),
    b = await (await h.getFileHandle(p, { create: !0 })).createWritable();
  return (await b.write(c), await b.close(), p);
}
async function n4() {
  var r;
  if (!((r = navigator.storage) != null && r.getDirectory)) return [];
  const l = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    o = [];
  for await (const [c, m] of l)
    m.kind === 'file' && o.push({ name: c, getFile: () => m.getFile() });
  return o;
}
async function a4(i) {
  var r;
  if (!((r = navigator.storage) != null && r.getDirectory)) return;
  await (
    await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 })
  ).removeEntry(i);
}
const pd = { type: 'spring', stiffness: 420, damping: 34 };
function i4({ tabs: i, activeTab: l, onSelect: o, actionButton: r, className: c = '' }) {
  return f.jsxs('nav', {
    className: `fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 sm:bottom-5 ${c}`,
    'aria-label': 'Primary navigation',
    children: [
      f.jsx('div', {
        className: 'glass-pill relative flex flex-1 items-center justify-around rounded-full p-1.5',
        children: i.map((m) => {
          const h = m.activeMatch ?? l === m.id;
          return f.jsxs(
            Gt.button,
            {
              type: 'button',
              whileTap: { scale: 0.94 },
              transition: pd,
              onClick: () => o(m.id),
              'aria-current': h ? 'page' : void 0,
              className: `relative z-10 flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold transition-colors ${h ? 'text-[#f43f72]' : 'text-white/75 hover:text-white'}`,
              children: [
                h &&
                  f.jsx(Gt.span, {
                    layoutId: 'faserf-dock-pill',
                    transition: pd,
                    className: 'absolute inset-0 -z-10 rounded-full bg-white/[0.12]',
                  }),
                f.jsx('span', {
                  className: 'mb-0.5 flex h-5 w-5 items-center justify-center',
                  children: m.icon,
                }),
                m.label,
              ],
            },
            m.id
          );
        }),
      }),
      r &&
        f.jsx(Gt.button, {
          type: 'button',
          whileTap: { scale: 0.92 },
          transition: pd,
          onClick: r.onClick,
          'aria-label': r.ariaLabel,
          className: `glass-pill grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full transition-colors ${r.active ? 'text-[#f43f72]' : 'text-white/85 hover:text-white'}`,
          children: r.icon,
        }),
    ],
  });
}
function yx({
  title: i,
  subtitle: l,
  headerAction: o,
  children: r,
  className: c = '',
  scrollStepPx: m = 320,
}) {
  const h = R.useRef(null),
    [p, v] = R.useState(!1),
    [b, x] = R.useState(!1),
    y = R.useRef({ down: !1, startX: 0, scrollLeft: 0, moved: !1 }),
    w = R.useCallback(() => {
      const N = h.current;
      if (!N) return;
      const E = N.scrollWidth - N.clientWidth;
      (v(N.scrollLeft > 8), x(E - N.scrollLeft > 8));
    }, []);
  R.useEffect(() => {
    w();
    const N = h.current;
    if (!N) return;
    const E = new ResizeObserver(() => w());
    return (E.observe(N), () => E.disconnect());
  }, [w, r]);
  const j = (N) => {
    var E;
    (E = h.current) == null || E.scrollBy({ left: N, behavior: 'smooth' });
  };
  return f.jsxs('section', {
    className: `group/shelf relative ${c}`,
    children: [
      (i || o) &&
        f.jsxs('div', {
          className: 'mb-3 flex items-end justify-between gap-3',
          children: [
            f.jsxs('div', {
              className: 'min-w-0',
              children: [
                i &&
                  f.jsx('h2', {
                    className: 'truncate text-[19px] font-bold tracking-tight text-white',
                    children: i,
                  }),
                l && f.jsx('p', { className: 'truncate text-xs text-white/55', children: l }),
              ],
            }),
            f.jsxs('div', {
              className: 'flex shrink-0 items-center gap-1.5',
              children: [
                o,
                (p || b) &&
                  f.jsxs('div', {
                    className: 'hidden items-center gap-1 sm:flex',
                    children: [
                      f.jsx('button', {
                        type: 'button',
                        'aria-label': 'Scroll left',
                        disabled: !p,
                        onClick: () => j(-m),
                        className:
                          'grid h-7 w-7 place-items-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-white/[0.16] disabled:opacity-25',
                        children: f.jsx(ON, { className: 'h-4 w-4' }),
                      }),
                      f.jsx('button', {
                        type: 'button',
                        'aria-label': 'Scroll right',
                        disabled: !b,
                        onClick: () => j(m),
                        className:
                          'grid h-7 w-7 place-items-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-white/[0.16] disabled:opacity-25',
                        children: f.jsx(RN, { className: 'h-4 w-4' }),
                      }),
                    ],
                  }),
              ],
            }),
          ],
        }),
      f.jsx('div', {
        className: 'relative',
        children: f.jsx('div', {
          ref: h,
          onScroll: w,
          onWheel: (N) => {
            const E = h.current;
            if (!E || Math.abs(N.deltaY) <= Math.abs(N.deltaX)) return;
            const T = E.scrollWidth - E.clientWidth;
            if (T <= 2) return;
            const V = E.scrollLeft <= 1 && N.deltaY < 0,
              L = E.scrollLeft >= T - 1 && N.deltaY > 0;
            !V && !L && (E.scrollLeft += N.deltaY);
          },
          onMouseDown: (N) => {
            const E = h.current;
            !E ||
              N.button !== 0 ||
              (y.current = { down: !0, startX: N.pageX, scrollLeft: E.scrollLeft, moved: !1 });
          },
          onMouseMove: (N) => {
            const E = h.current;
            if (!E || !y.current.down) return;
            const T = N.pageX - y.current.startX;
            (Math.abs(T) > 5 && (y.current.moved = !0),
              y.current.moved && (E.scrollLeft = y.current.scrollLeft - T));
          },
          onMouseUp: () => {
            y.current.down = !1;
          },
          onMouseLeave: () => {
            y.current.down = !1;
          },
          onClickCapture: (N) => {
            y.current.moved && (N.stopPropagation(), (y.current.moved = !1));
          },
          className:
            'no-scrollbar faserf-touch-scroll flex gap-3.5 overflow-x-auto pb-1 select-none',
          children: r,
        }),
      }),
    ],
  });
}
const l4 = { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 };
function eo({
  open: i,
  onClose: l,
  title: o,
  subtitle: r,
  maxWidthClass: c = 'max-w-lg',
  children: m,
}) {
  return (
    R.useEffect(() => {
      if (!i) return;
      const h = (p) => {
        p.key === 'Escape' && l();
      };
      return (
        window.addEventListener('keydown', h),
        () => window.removeEventListener('keydown', h)
      );
    }, [i, l]),
    f.jsx(lo, {
      children:
        i &&
        f.jsx(Gt.div, {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
          transition: { duration: 0.18 },
          onClick: l,
          className:
            'fixed inset-0 z-50 flex items-end justify-center bg-black/78 p-0 backdrop-blur-xl sm:items-center sm:p-4',
          children: f.jsxs(Gt.div, {
            initial: { opacity: 0, y: 36, scale: 0.98 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 28, scale: 0.98 },
            transition: l4,
            onClick: (h) => h.stopPropagation(),
            className: `glass-panel faserf-gpu-layer flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#101219]/92 sm:rounded-3xl ${c}`,
            children: [
              (o || r) &&
                f.jsxs('div', {
                  className:
                    'flex items-center justify-between border-b border-white/[0.08] px-5 py-4',
                  children: [
                    f.jsxs('div', {
                      className: 'min-w-0',
                      children: [
                        o &&
                          f.jsx('div', {
                            className: 'truncate text-base font-bold text-white',
                            children: o,
                          }),
                        r &&
                          f.jsx('div', {
                            className: 'truncate text-xs text-white/55',
                            children: r,
                          }),
                      ],
                    }),
                    f.jsx('button', {
                      type: 'button',
                      onClick: l,
                      'aria-label': 'Close',
                      className:
                        'rounded-full bg-white/10 p-2 text-white/75 transition hover:bg-white/20 hover:text-white',
                      children: f.jsx(to, { className: 'h-4 w-4' }),
                    }),
                  ],
                }),
              f.jsx('div', {
                className: 'faserf-touch-scroll flex-1 overflow-y-auto p-5',
                children: m,
              }),
            ],
          }),
        }),
    })
  );
}
function yd({ title: i, description: l, icon: o, children: r }) {
  return f.jsxs('section', {
    className: 'space-y-2.5',
    children: [
      f.jsxs('div', {
        className: 'px-1',
        children: [
          f.jsxs('h3', {
            className:
              'flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/60',
            children: [o, f.jsx('span', { children: i })],
          }),
          l && f.jsx('p', { className: 'mt-0.5 text-[11px] text-white/45', children: l }),
        ],
      }),
      f.jsx('div', {
        className:
          'divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.045] backdrop-blur-xl',
        children: r,
      }),
    ],
  });
}
function ji({ title: i, subtitle: l, right: o }) {
  return f.jsxs('div', {
    className: 'flex items-center justify-between gap-4 px-4 py-3',
    children: [
      f.jsxs('div', {
        className: 'min-w-0 flex-1',
        children: [
          f.jsx('div', { className: 'text-sm font-semibold text-white', children: i }),
          l && f.jsx('div', { className: 'text-xs text-white/50', children: l }),
        ],
      }),
      f.jsx('div', { className: 'shrink-0', children: o }),
    ],
  });
}
function gd({ checked: i, onChange: l, ariaLabel: o, disabled: r = !1 }) {
  return f.jsx('button', {
    type: 'button',
    role: 'switch',
    'aria-checked': i,
    'aria-label': o,
    disabled: r,
    onClick: () => l(!i),
    className: `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-45 ${i ? 'bg-[#1ed760]' : 'bg-white/15'}`,
    children: f.jsx('span', {
      className: `inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-200 ${i ? 'translate-x-5.5' : 'translate-x-1'}`,
    }),
  });
}
function vd({ value: i, options: l, onChange: o, ariaLabel: r }) {
  return f.jsx('select', {
    'aria-label': r,
    value: i,
    onChange: (c) => o(c.target.value),
    className:
      'rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-[#1ed760]',
    children: l.map((c) =>
      f.jsx(
        'option',
        { value: c.value, className: 'bg-[#111218] text-white', children: c.label },
        c.value
      )
    ),
  });
}
function mv({ message: i }) {
  return f.jsx(lo, {
    children:
      i &&
      f.jsx(Gt.div, {
        initial: { opacity: 0, y: -14, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -10, scale: 0.96 },
        transition: { type: 'spring', stiffness: 420, damping: 30 },
        className:
          'fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#1ed760]/35 bg-[#0f1713]/90 px-4 py-2 text-xs font-semibold text-[#1ed760] shadow-xl backdrop-blur-xl',
        children: i,
      }),
  });
}
function s4(i, l) {
  const o = Array.from(document.querySelectorAll('[data-tv-focusable="true"]')).filter(
    (v) => v !== i && !v.hasAttribute('disabled') && v.offsetParent !== null
  );
  if (!o.length) return null;
  const r = i.getBoundingClientRect(),
    c = r.left + r.width / 2,
    m = r.top + r.height / 2;
  let h = null,
    p = 1 / 0;
  for (const v of o) {
    const b = v.getBoundingClientRect(),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2,
      w = x - c,
      j = y - m;
    if (!(
      (l === 'ArrowRight' && w > 12) ||
      (l === 'ArrowLeft' && w < -12) ||
      (l === 'ArrowDown' && j > 12) ||
      (l === 'ArrowUp' && j < -12)
    ))
      continue;
    const E = Math.abs(l === 'ArrowLeft' || l === 'ArrowRight' ? w : j),
      T = Math.abs(l === 'ArrowLeft' || l === 'ArrowRight' ? j : w),
      V = E + T * 2.2;
    V < p && ((p = V), (h = v));
  }
  return h;
}
function o4({
  items: i,
  activeId: l,
  onSelect: o,
  onBack: r,
  onMediaToggle: c,
  onMediaNext: m,
  onMediaPrev: h,
  title: p = 'TV',
  children: v,
  bottomBar: b,
}) {
  return (
    R.useEffect(() => {
      const x = window.setTimeout(() => {
        const y = document.querySelector('[data-tv-focusable="true"]');
        y && (!document.activeElement || document.activeElement === document.body) && y.focus();
      }, 80);
      return () => window.clearTimeout(x);
    }, [l]),
    R.useEffect(() => {
      const x = (y) => {
        const w = document.activeElement,
          j =
            (w == null ? void 0 : w.tagName) === 'INPUT' ||
            (w == null ? void 0 : w.tagName) === 'TEXTAREA';
        if (y.key === 'MediaPlayPause' && c) {
          (y.preventDefault(), c());
          return;
        }
        if (y.key === 'MediaTrackNext' && m) {
          (y.preventDefault(), m());
          return;
        }
        if (y.key === 'MediaTrackPrevious' && h) {
          (y.preventDefault(), h());
          return;
        }
        if ((y.key === 'Escape' || (y.key === 'Backspace' && !j)) && r) {
          (y.preventDefault(), r());
          return;
        }
        if (
          y.key === 'ArrowUp' ||
          y.key === 'ArrowDown' ||
          y.key === 'ArrowLeft' ||
          y.key === 'ArrowRight'
        ) {
          if (j && (y.key === 'ArrowLeft' || y.key === 'ArrowRight')) return;
          const N = w ? s4(w, y.key) : null;
          if (N)
            (y.preventDefault(),
              N.focus(),
              N.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }));
          else if (!w || w === document.body) {
            const E = document.querySelector('[data-tv-focusable="true"]');
            E == null || E.focus();
          }
        }
      };
      return (
        window.addEventListener('keydown', x),
        () => window.removeEventListener('keydown', x)
      );
    }, [r, c, m, h]),
    f.jsxs('div', {
      className: 'relative z-10 flex min-h-screen bg-transparent text-white',
      children: [
        f.jsxs('aside', {
          className:
            'group sticky top-0 z-20 flex h-screen w-20 shrink-0 flex-col gap-2 border-r border-white/[0.08] bg-black/55 px-3 py-6 backdrop-blur-2xl transition-all duration-300 focus-within:w-56 hover:w-56',
          children: [
            f.jsxs('div', {
              className: 'mb-5 flex items-center gap-3 overflow-hidden px-2',
              children: [
                f.jsx('div', {
                  className:
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1ed760] text-sm font-black text-black',
                  children: p.slice(0, 1).toUpperCase(),
                }),
                f.jsx('span', {
                  className:
                    'truncate text-base font-bold opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100',
                  children: p,
                }),
              ],
            }),
            i.map((x) => {
              const y = x.id === l;
              return f.jsxs(
                'button',
                {
                  'data-tv-focusable': 'true',
                  onClick: () => o(x.id),
                  className: `tv-focus relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all ${y ? 'text-black' : 'text-white/75 hover:bg-white/10 focus:bg-white/15 focus:text-white'}`,
                  children: [
                    y &&
                      f.jsx(Gt.span, {
                        layoutId: 'tv-nav-pill',
                        transition: { type: 'spring', stiffness: 380, damping: 32 },
                        className: 'absolute inset-0 -z-10 rounded-2xl bg-white',
                      }),
                    f.jsx('span', { className: 'shrink-0', children: x.icon }),
                    f.jsx('span', {
                      className:
                        'truncate opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100',
                      children: x.label,
                    }),
                  ],
                },
                x.id
              );
            }),
          ],
        }),
        f.jsxs('div', {
          className: 'flex min-w-0 flex-1 flex-col',
          children: [f.jsx('div', { className: 'flex-1 px-8 py-6 pb-28', children: v }), b],
        }),
      ],
    })
  );
}
function r4({ open: i, onClose: l, currentTrack: o, audioElement: r, onOpenTv: c, onNotify: m }) {
  var Q;
  const [h, p] = R.useState([]),
    [v, b] = R.useState(!1),
    [x, y] = R.useState(null),
    [w, j] = R.useState(''),
    N = async () => {
      b(!0);
      try {
        const X = await St('/api/v1/cast/devices');
        p(X.devices || []);
      } catch {
        p([]);
      } finally {
        b(!1);
      }
    };
  R.useEffect(() => {
    i && (j(''), N());
  }, [i]);
  const E = r,
    T = typeof (E == null ? void 0 : E.webkitShowPlaybackTargetPicker) == 'function',
    V = typeof ((Q = E == null ? void 0 : E.remote) == null ? void 0 : Q.prompt) == 'function',
    L = async (X) => {
      y(X.id);
      try {
        (X.kind === 'home_assistant'
          ? await St('/api/v1/cast/ha-play', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                entity_id: X.id,
                track_url: (o == null ? void 0 : o.streamUrl) || '',
                title: (o == null ? void 0 : o.title) || 'Revera Media Hub',
              }),
            })
          : await St('/api/v1/cast/play', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                device_id: X.id,
                title: (o == null ? void 0 : o.title) || 'Revera Media Hub',
              }),
            }),
          m(`Casting to ${X.name}`),
          l());
      } catch (W) {
        m(W.message);
      } finally {
        y(null);
      }
    },
    Y = async () => {
      if (!(o != null && o.streamUrl)) {
        m('Play a track first to create a shareable stream URL');
        return;
      }
      try {
        const X = await St('/api/v1/cast/remote-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ track_url: o.streamUrl }),
        });
        j(X.stream_url);
      } catch (X) {
        m(X.message);
      }
    };
  return f.jsx(eo, {
    open: i,
    onClose: l,
    title: f.jsxs('span', {
      className: 'flex items-center gap-2',
      children: [f.jsx(Pa, { className: 'h-4 w-4 text-[#1ed760]' }), ' Connect, AirPlay & Cast'],
    }),
    subtitle: o ? `Ready: ${o.title} · ${o.artist}` : 'Select an output target',
    children: f.jsxs('div', {
      className: 'space-y-4',
      children: [
        f.jsxs('div', {
          className: 'grid grid-cols-1 gap-2 sm:grid-cols-2',
          children: [
            f.jsxs('button', {
              type: 'button',
              onClick: () => {
                T && E != null && E.webkitShowPlaybackTargetPicker
                  ? E.webkitShowPlaybackTargetPicker()
                  : m('Native AirPlay is available in Safari on iOS/macOS');
              },
              className:
                'flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-left transition hover:bg-white/[0.12]',
              children: [
                f.jsx('div', {
                  className:
                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-sky-400',
                  children: f.jsx(jN, { className: 'h-5 w-5' }),
                }),
                f.jsxs('div', {
                  className: 'min-w-0',
                  children: [
                    f.jsx('div', {
                      className: 'text-sm font-semibold text-white',
                      children: 'AirPlay',
                    }),
                    f.jsx('div', {
                      className: 'truncate text-[11px] text-white/55',
                      children: T ? 'Open Apple AirPlay picker' : 'Safari / iOS / macOS',
                    }),
                  ],
                }),
              ],
            }),
            f.jsxs('button', {
              type: 'button',
              onClick: async () => {
                var X;
                if (V && (X = E == null ? void 0 : E.remote) != null && X.prompt)
                  try {
                    await E.remote.prompt();
                  } catch (W) {
                    m(W.message || 'No browser cast targets found');
                  }
                else m('Browser Remote Playback requires Chrome/Edge');
              },
              className:
                'flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-left transition hover:bg-white/[0.12]',
              children: [
                f.jsx('div', {
                  className:
                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/20 text-[#1ed760]',
                  children: f.jsx(Pa, { className: 'h-5 w-5' }),
                }),
                f.jsxs('div', {
                  className: 'min-w-0',
                  children: [
                    f.jsx('div', {
                      className: 'text-sm font-semibold text-white',
                      children: 'Browser Cast',
                    }),
                    f.jsx('div', {
                      className: 'truncate text-[11px] text-white/55',
                      children: V ? 'Web Remote Playback' : 'Use LAN devices below',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        f.jsxs('div', {
          className: 'space-y-2',
          children: [
            f.jsxs('div', {
              className: 'flex items-center justify-between px-1',
              children: [
                f.jsx('span', {
                  className: 'text-xs font-bold uppercase tracking-wider text-white/55',
                  children: 'LAN & Home Assistant Speakers',
                }),
                f.jsxs('button', {
                  type: 'button',
                  onClick: () => void N(),
                  className:
                    'flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80 hover:bg-white/15',
                  children: [
                    f.jsx(fx, { className: `h-3 w-3 ${v ? 'animate-spin' : ''}` }),
                    ' Refresh',
                  ],
                }),
              ],
            }),
            v
              ? f.jsxs('div', {
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.04] py-6 text-xs text-white/55',
                  children: [
                    f.jsx(ga, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
                    ' Scanning Chromecasts & HA media players...',
                  ],
                })
              : h.length === 0
                ? f.jsx('div', {
                    className:
                      'rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4 text-center text-xs text-white/55',
                    children:
                      'No LAN Chromecast or HA media_player targets discovered. Ensure host networking / mDNS is active or use TV Mode.',
                  })
                : f.jsx('div', {
                    className: 'space-y-1.5',
                    children: h.map((X) =>
                      f.jsxs(
                        'button',
                        {
                          type: 'button',
                          disabled: x === X.id,
                          onClick: () => void L(X),
                          className:
                            'flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3 text-left transition hover:bg-white/[0.11] disabled:opacity-60',
                          children: [
                            f.jsxs('div', {
                              className: 'flex min-w-0 items-center gap-3',
                              children: [
                                f.jsx('div', {
                                  className:
                                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#1ed760]',
                                  children:
                                    X.kind === 'home_assistant'
                                      ? f.jsx(ZN, { className: 'h-4 w-4' })
                                      : f.jsx(FN, { className: 'h-4 w-4' }),
                                }),
                                f.jsxs('div', {
                                  className: 'min-w-0',
                                  children: [
                                    f.jsx('div', {
                                      className: 'truncate text-sm font-semibold text-white',
                                      children: X.name,
                                    }),
                                    f.jsxs('div', {
                                      className: 'truncate text-[11px] text-white/50',
                                      children: [
                                        X.kind === 'home_assistant'
                                          ? 'Home Assistant Speaker'
                                          : 'Chromecast',
                                        ' · ',
                                        X.model || 'Ready',
                                      ],
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            x === X.id
                              ? f.jsx(ga, {
                                  className: 'h-4 w-4 shrink-0 animate-spin text-[#1ed760]',
                                })
                              : f.jsx('span', {
                                  className:
                                    'shrink-0 rounded-full bg-[#1ed760]/15 px-3 py-1 text-[11px] font-bold text-[#1ed760]',
                                  children: 'Cast',
                                }),
                          ],
                        },
                        X.id
                      )
                    ),
                  }),
          ],
        }),
        f.jsxs('div', {
          className:
            'flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3',
          children: [
            f.jsxs('button', {
              type: 'button',
              onClick: () => {
                (l(), c());
              },
              className:
                'flex items-center gap-2 rounded-full bg-purple-500/20 px-4 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/30',
              children: [f.jsx(Ah, { className: 'h-3.5 w-3.5' }), ' Open Android TV / Receiver UI'],
            }),
            f.jsxs('button', {
              type: 'button',
              onClick: () => void Y(),
              className:
                'flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/15',
              children: [f.jsx(wh, { className: 'h-3.5 w-3.5' }), ' Signed Cast URL'],
            }),
          ],
        }),
        w &&
          f.jsxs('div', {
            className:
              'flex items-center justify-between gap-2 rounded-2xl bg-black/50 px-3.5 py-2.5 text-xs',
            children: [
              f.jsx('span', { className: 'truncate text-white/75', children: w }),
              f.jsx('button', {
                type: 'button',
                onClick: () => {
                  (navigator.clipboard.writeText(w), m('Signed stream URL copied'));
                },
                className: 'shrink-0 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black',
                children: 'Copy',
              }),
            ],
          }),
      ],
    }),
  });
}
const u4 = ['All', 'Music', 'Recent', 'Offline'],
  xd = { type: 'spring', stiffness: 360, damping: 28, mass: 0.75 };
function c4({
  loading: i,
  shelves: l,
  recentTracks: o,
  offlineTracks: r,
  onPlayTrack: c,
  onOpenStore: m,
  onOpenSearch: h,
}) {
  const [p, v] = R.useState('All'),
    [b, x] = R.useState(!1),
    y = [];
  (o.length > 0 &&
    y.push({
      id: 'local-recent',
      title: 'Jump Back In',
      layout: 'featured',
      items: o.slice(0, 16),
    }),
    r.length > 0 &&
      y.push({
        id: 'local-offline',
        title: 'Downloaded & Ready Offline',
        layout: 'grid',
        items: r.slice(0, 16),
      }));
  const j = [...l, ...y].filter((E) =>
      p === 'All'
        ? !0
        : p === 'Recent'
          ? E.id.includes('recent')
          : p === 'Offline'
            ? E.id.includes('offline')
            : !E.id.includes('offline')
    ),
    N = [...o, ...r].slice(0, 6);
  return f.jsxs('div', {
    className: 'space-y-6',
    children: [
      f.jsx('div', {
        className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
        children: u4.map((E) => {
          const T = p === E;
          return f.jsx(
            Gt.button,
            {
              whileTap: { scale: 0.94 },
              transition: xd,
              onClick: () => v(E),
              className: `shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors ${T ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
              children: E,
            },
            E
          );
        }),
      }),
      !i &&
        N.length > 0 &&
        p === 'All' &&
        f.jsx('div', {
          className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
          children: N.map((E, T) =>
            f.jsxs(
              Gt.button,
              {
                initial: { opacity: 0, y: 8 },
                animate: { opacity: 1, y: 0 },
                transition: { ...xd, delay: T * 0.03 },
                whileTap: { scale: 0.97 },
                onClick: () => c(E),
                className:
                  'group flex items-center gap-2.5 overflow-hidden rounded-xl bg-white/[0.07] pr-2.5 text-left transition hover:bg-white/[0.13]',
                children: [
                  E.artwork
                    ? f.jsx('img', {
                        src: E.artwork,
                        alt: '',
                        className:
                          'h-12 w-12 shrink-0 object-cover transition-transform duration-300 group-hover:scale-105',
                      })
                    : f.jsx('div', {
                        className: 'grid h-12 w-12 shrink-0 place-items-center bg-white/[0.08]',
                        children: f.jsx(Mi, { className: 'h-5 w-5 text-white/50' }),
                      }),
                  f.jsx('span', {
                    className: 'line-clamp-2 text-xs font-semibold leading-tight text-white',
                    children: E.title,
                  }),
                ],
              },
              `sd-${T}`
            )
          ),
        }),
      i
        ? f.jsxs('div', {
            className: 'space-y-6',
            children: [
              f.jsx('div', {
                className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
                children: [0, 1, 2, 3, 4, 5].map((E) =>
                  f.jsx('div', { className: 'revera-skeleton h-12 rounded-xl' }, E)
                ),
              }),
              f.jsxs('div', {
                children: [
                  f.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-36 rounded-md' }),
                  f.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1].map((E) =>
                      f.jsx(
                        'div',
                        {
                          className:
                            'revera-skeleton h-72 w-[74vw] max-w-[300px] shrink-0 rounded-2xl',
                        },
                        E
                      )
                    ),
                  }),
                ],
              }),
            ],
          })
        : f.jsxs(f.Fragment, {
            children: [
              l.length === 0 &&
                !b &&
                f.jsxs('div', {
                  className:
                    'glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3',
                  children: [
                    f.jsxs('button', {
                      onClick: m,
                      className: 'flex flex-1 items-center gap-3 text-left',
                      children: [
                        f.jsx('div', {
                          className:
                            'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1ed760]/15 text-[#1ed760]',
                          children: f.jsx(Nh, { className: 'h-4 w-4' }),
                        }),
                        f.jsxs('div', {
                          children: [
                            f.jsx('div', {
                              className: 'text-xs font-semibold text-white',
                              children: 'Enhance Home with Extensions',
                            }),
                            f.jsxs('div', {
                              className: 'text-[11px] text-white/55',
                              children: [
                                'Install or sync ',
                                f.jsx('span', {
                                  className: 'text-white/80',
                                  children: 'orpheon-fresh-home',
                                }),
                                ' in Store for dynamic shelves',
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    f.jsx('button', {
                      onClick: () => x(!0),
                      className:
                        'rounded-full p-1.5 text-white/45 hover:bg-white/10 hover:text-white',
                      children: f.jsx(to, { className: 'h-3.5 w-3.5' }),
                    }),
                  ],
                }),
              j.length === 0
                ? f.jsx('div', {
                    className: 'space-y-7',
                    children: f.jsxs('div', {
                      children: [
                        f.jsx('h2', {
                          className: 'mb-3 text-lg font-bold tracking-tight',
                          children: 'Quick Picks',
                        }),
                        f.jsx('div', {
                          className: 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4',
                          children: [
                            {
                              title: 'Search Any Song',
                              sub: 'Find tracks across plugins',
                              action: h || m,
                              icon: lu,
                            },
                            {
                              title: 'Extension Store',
                              sub: 'Manage Home & Audio sources',
                              action: m,
                              icon: Mi,
                            },
                          ].map((E) => {
                            const T = E.icon;
                            return f.jsxs(
                              'button',
                              {
                                onClick: E.action,
                                className:
                                  'revera-spring group rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.1] active:scale-[0.97]',
                                children: [
                                  f.jsx('div', {
                                    className:
                                      'mb-2.5 grid aspect-square w-full place-items-center rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]',
                                    children: f.jsx(T, {
                                      className:
                                        'h-9 w-9 text-white/50 transition-transform duration-300 group-hover:scale-110',
                                    }),
                                  }),
                                  f.jsx('div', {
                                    className: 'truncate text-sm font-semibold',
                                    children: E.title,
                                  }),
                                  f.jsx('div', {
                                    className: 'truncate text-xs text-white/55',
                                    children: E.sub,
                                  }),
                                ],
                              },
                              E.title
                            );
                          }),
                        }),
                      ],
                    }),
                  })
                : f.jsx('div', {
                    className: 'space-y-7',
                    children: j.map((E, T) => {
                      const V = T === 0 || E.layout === 'featured';
                      return f.jsx(
                        yx,
                        {
                          title: E.title,
                          children: E.items.map((L, Y) =>
                            f.jsxs(
                              Gt.button,
                              {
                                initial: { opacity: 0, y: 10 },
                                animate: { opacity: 1, y: 0 },
                                transition: { ...xd, delay: Math.min(Y * 0.03, 0.25) },
                                whileTap: { scale: 0.96 },
                                onClick: () => c(L),
                                className: `group shrink-0 text-left ${V ? 'w-[72vw] max-w-[260px]' : 'w-[39vw] max-w-[164px]'}`,
                                children: [
                                  f.jsxs('div', {
                                    className: `relative overflow-hidden bg-white/[0.06] shadow-lg ${V ? 'aspect-[4/4.2] rounded-2xl' : 'aspect-square rounded-xl'}`,
                                    children: [
                                      L.artwork
                                        ? f.jsx('img', {
                                            src: L.artwork,
                                            alt: L.title,
                                            loading: 'lazy',
                                            className:
                                              'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
                                          })
                                        : f.jsx('div', {
                                            className:
                                              'grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500/20 via-indigo-500/15 to-black',
                                            children: f.jsx(Mi, {
                                              className: 'h-10 w-10 text-white/40',
                                            }),
                                          }),
                                      f.jsx('div', {
                                        className:
                                          'absolute right-2.5 bottom-2.5 grid h-10 w-10 translate-y-1 place-items-center rounded-full bg-[#1ed760] text-black opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100',
                                        children: f.jsx(zi, { className: 'h-4 w-4 fill-current' }),
                                      }),
                                    ],
                                  }),
                                  f.jsx('div', {
                                    className: 'mt-2 truncate text-[13px] font-semibold text-white',
                                    children: L.title,
                                  }),
                                  f.jsx('div', {
                                    className: 'truncate text-[12px] text-white/55',
                                    children: L.artist || L.subtitle || 'Track',
                                  }),
                                ],
                              },
                              `${E.id}-${Y}`
                            )
                          ),
                        },
                        E.id
                      );
                    }),
                  }),
            ],
          }),
    ],
  });
}
function xu({ colors: i, amoled: l }) {
  return l
    ? f.jsx('div', { className: 'pointer-events-none fixed inset-0 z-0 bg-black' })
    : f.jsxs('div', {
        className: 'pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07070b]',
        children: [
          f.jsx(Gt.div, {
            className:
              'gpu-layer absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-45 blur-[110px]',
            animate: { x: [0, 60, -30, 0], y: [0, -40, 50, 0], scale: [1, 1.08, 0.96, 1] },
            transition: { duration: 18, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[0]}, transparent 70%)` },
          }),
          f.jsx(Gt.div, {
            className:
              'gpu-layer absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-35 blur-[120px]',
            animate: { x: [0, -50, 40, 0], y: [0, 60, -30, 0], scale: [1, 0.94, 1.07, 1] },
            transition: { duration: 22, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[1]}, transparent 70%)` },
          }),
          f.jsx(Gt.div, {
            className:
              'gpu-layer absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-30 blur-[120px]',
            animate: { x: [0, 35, -45, 0], y: [0, -35, 25, 0] },
            transition: { duration: 24, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[2]}, transparent 70%)` },
          }),
        ],
      });
}
const pv = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function yv(i) {
  if (!Number.isFinite(i) || i <= 0) return '0:00';
  const l = Math.floor(i / 60),
    o = Math.floor(i % 60);
  return `${l}:${o < 10 ? '0' : ''}${o}`;
}
function f4({
  open: i,
  onClose: l,
  track: o,
  isPlaying: r,
  colors: c,
  amoled: m = !1,
  currentTime: h,
  duration: p,
  volume: v,
  shuffle: b,
  repeat: x,
  liked: y,
  onTogglePlay: w,
  onPrev: j,
  onNext: N,
  onSeek: E,
  onVolumeChange: T,
  onToggleShuffle: V,
  onToggleRepeat: L,
  onToggleLike: Y,
  onCast: Q,
  queue: X,
  onReorderQueue: W,
  onSelectTrack: Z,
  onRemoveQueueItem: G,
  lyricsLines: nt,
  romanizationLines: J = [],
  trackInfo: st = [],
}) {
  const [pt, wt] = R.useState(!1),
    [Vt, ct] = R.useState(!1),
    F = R.useRef(null),
    H = pt && J.length ? J : nt,
    K = H.length ? Math.min(H.length - 1, Math.floor(p > 0 ? (h / p) * H.length : h / 4)) : 0;
  R.useEffect(() => {
    i && F.current && F.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [i, K]);
  const ft = p > 0 ? Math.min(100, (h / p) * 100) : 0;
  return f.jsx(lo, {
    children:
      i &&
      f.jsxs(
        Gt.div,
        {
          initial: { opacity: 0, y: 56 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 56 },
          transition: pv,
          drag: 'y',
          dragConstraints: { top: 0, bottom: 0 },
          dragElastic: { top: 0, bottom: 0.3 },
          onDragEnd: ($, gt) => {
            gt.offset.y > 120 && l();
          },
          className: `gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto p-5 backdrop-blur-3xl md:p-10 ${m ? 'bg-black/95' : 'bg-black/82'}`,
          children: [
            f.jsx(xu, { colors: c, amoled: m }),
            f.jsxs('div', {
              className: 'relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between',
              children: [
                f.jsxs('button', {
                  onClick: l,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [f.jsx(DN, { className: 'h-4 w-4' }), ' Minimize'],
                }),
                f.jsxs('div', {
                  className: 'flex items-center gap-2',
                  children: [
                    (o == null ? void 0 : o.provider) &&
                      f.jsx('span', {
                        className:
                          'hidden rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white/75 sm:inline-flex',
                        children: o.provider,
                      }),
                    st.length > 0 &&
                      f.jsxs('button', {
                        type: 'button',
                        onClick: () => ct(($) => !$),
                        className:
                          'glass-panel flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10',
                        children: [
                          f.jsx(BN, { className: 'h-3.5 w-3.5 text-sky-400' }),
                          ' Track Info',
                        ],
                      }),
                    f.jsxs('button', {
                      onClick: Q,
                      className:
                        'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                      children: [
                        f.jsx(Pa, { className: 'h-4 w-4 text-[#1ed760]' }),
                        ' Cast / AirPlay',
                      ],
                    }),
                  ],
                }),
              ],
            }),
            f.jsxs('div', {
              className:
                'relative z-10 mx-auto mt-6 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12',
              children: [
                f.jsxs('div', {
                  className: 'flex flex-col items-center text-center',
                  children: [
                    f.jsxs('div', {
                      className: 'relative',
                      children: [
                        f.jsx('div', {
                          className: `pointer-events-none absolute -inset-4 rounded-[2rem] opacity-60 blur-2xl transition-opacity duration-700 ${r ? 'faserf-ambient-glow' : 'opacity-25'}`,
                          style: {
                            background: `radial-gradient(circle, ${c[0]}, ${c[1]} 60%, transparent)`,
                          },
                        }),
                        f.jsx(Gt.img, {
                          src: (o == null ? void 0 : o.artwork) || `${De}/icon.png`,
                          alt: (o == null ? void 0 : o.title) || 'Cover',
                          drag: 'x',
                          dragConstraints: { left: 0, right: 0 },
                          dragElastic: 0.22,
                          onDragEnd: ($, gt) => {
                            gt.offset.x < -70 ? N() : gt.offset.x > 70 && j();
                          },
                          animate: { scale: r ? 1 : 0.92 },
                          transition: pv,
                          className:
                            'gpu-layer relative aspect-square w-64 cursor-grab rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.75)] active:cursor-grabbing sm:w-80',
                        }),
                      ],
                    }),
                    f.jsxs('div', {
                      className:
                        'mt-6 flex w-full max-w-sm items-center justify-between gap-3 px-1 text-left',
                      children: [
                        f.jsxs('div', {
                          className: 'min-w-0',
                          children: [
                            f.jsx('h2', {
                              className: 'truncate text-2xl font-bold tracking-tight text-white',
                              children: (o == null ? void 0 : o.title) || 'Not Playing',
                            }),
                            f.jsx('p', {
                              className: 'mt-0.5 truncate text-sm text-zinc-400',
                              children: (o == null ? void 0 : o.artist) || 'Select a track',
                            }),
                          ],
                        }),
                        f.jsx(Gt.button, {
                          whileTap: { scale: 0.85 },
                          onClick: Y,
                          'aria-label': 'Like track',
                          className: `shrink-0 rounded-full p-2.5 transition ${y ? 'text-[#f43f72]' : 'text-white/50 hover:text-white'}`,
                          children: f.jsx(Sh, { className: `h-5 w-5 ${y ? 'fill-current' : ''}` }),
                        }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'mt-5 w-full max-w-sm space-y-1.5 px-1',
                      children: [
                        f.jsxs('div', {
                          className: 'relative flex items-center',
                          children: [
                            f.jsx('div', {
                              className: 'h-1.5 w-full overflow-hidden rounded-full bg-white/15',
                              children: f.jsx('div', {
                                className:
                                  'h-full rounded-full bg-[#1ed760] transition-[width] duration-150',
                                style: { width: `${ft}%` },
                              }),
                            }),
                            f.jsx('input', {
                              type: 'range',
                              'aria-label': 'Seek',
                              min: 0,
                              max: Math.max(p, 1),
                              step: 0.5,
                              value: Math.min(h, Math.max(p, 1)),
                              onChange: ($) => E(Number($.target.value)),
                              className: 'absolute inset-0 h-5 w-full cursor-pointer opacity-0',
                            }),
                          ],
                        }),
                        f.jsxs('div', {
                          className:
                            'flex justify-between text-[11px] font-medium tabular-nums text-white/50',
                          children: [
                            f.jsx('span', { children: yv(h) }),
                            f.jsx('span', { children: yv(p) }),
                          ],
                        }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'mt-4 flex items-center gap-4 sm:gap-5',
                      children: [
                        f.jsx(Gt.button, {
                          whileTap: { scale: 0.88 },
                          onClick: V,
                          'aria-label': 'Shuffle',
                          className: `rounded-full p-2.5 transition ${b ? 'text-[#1ed760]' : 'text-white/50 hover:text-white'}`,
                          children: f.jsx(hx, { className: 'h-4 w-4' }),
                        }),
                        f.jsx(Gt.button, {
                          whileTap: { scale: 0.9 },
                          onClick: j,
                          'aria-label': 'Previous',
                          className:
                            'glass-panel rounded-full p-3.5 text-zinc-200 hover:bg-white/15',
                          children: f.jsx(yu, { className: 'h-5 w-5' }),
                        }),
                        f.jsx(Gt.button, {
                          whileTap: { scale: 0.92 },
                          onClick: w,
                          'aria-label': r ? 'Pause' : 'Play',
                          className:
                            'rounded-full bg-[#1ed760] p-5 text-black shadow-xl shadow-emerald-500/30 hover:brightness-105',
                          children: r
                            ? f.jsx(pu, { className: 'h-6 w-6' })
                            : f.jsx(zi, { className: 'h-6 w-6 fill-current' }),
                        }),
                        f.jsx(Gt.button, {
                          whileTap: { scale: 0.9 },
                          onClick: N,
                          'aria-label': 'Next',
                          className:
                            'glass-panel rounded-full p-3.5 text-zinc-200 hover:bg-white/15',
                          children: f.jsx(gu, { className: 'h-5 w-5' }),
                        }),
                        f.jsx(Gt.button, {
                          whileTap: { scale: 0.88 },
                          onClick: L,
                          'aria-label': 'Repeat',
                          className: `rounded-full p-2.5 transition ${x ? 'text-[#1ed760]' : 'text-white/50 hover:text-white'}`,
                          children: f.jsx(dx, { className: 'h-4 w-4' }),
                        }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'mt-5 flex w-full max-w-xs items-center gap-3 px-2',
                      children: [
                        f.jsx(px, { className: 'h-4 w-4 shrink-0 text-white/55' }),
                        f.jsx('input', {
                          type: 'range',
                          'aria-label': 'Volume',
                          min: 0,
                          max: 1,
                          step: 0.02,
                          value: v,
                          onChange: ($) => T(Number($.target.value)),
                          className: 'h-1.5 flex-1 cursor-pointer accent-[#1ed760]',
                        }),
                      ],
                    }),
                  ],
                }),
                f.jsxs('div', {
                  className: 'flex flex-col gap-5',
                  children: [
                    Vt &&
                      st.length > 0 &&
                      f.jsxs('div', {
                        className: 'glass-panel space-y-2 rounded-3xl p-4 text-xs',
                        children: [
                          f.jsx('div', {
                            className: 'font-bold uppercase tracking-wider text-sky-400',
                            children: 'Audio & Metadata Info',
                          }),
                          st.map(($, gt) =>
                            f.jsxs(
                              'div',
                              {
                                className: 'rounded-xl bg-white/5 p-2.5 text-white/80',
                                children: [
                                  f.jsx('div', {
                                    className: 'font-semibold text-white',
                                    children: $.extension_name || $.extension_id,
                                  }),
                                  f.jsx('div', {
                                    className: 'mt-1 break-words text-[11px] text-white/60',
                                    children: JSON.stringify($.result || {}),
                                  }),
                                ],
                              },
                              gt
                            )
                          ),
                        ],
                      }),
                    f.jsxs('div', {
                      className:
                        'glass-panel no-scrollbar max-h-64 overflow-y-auto rounded-3xl p-5',
                      children: [
                        f.jsxs('div', {
                          className: 'mb-3 flex items-center justify-between gap-2',
                          children: [
                            f.jsxs('div', {
                              className:
                                'flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1ed760]',
                              children: [f.jsx(Nh, { className: 'h-3.5 w-3.5' }), ' Synced Lyrics'],
                            }),
                            J.length > 0 &&
                              f.jsx('button', {
                                type: 'button',
                                onClick: () => wt(($) => !$),
                                className: `rounded-full px-2.5 py-1 text-[10px] font-bold ${pt ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                                children: 'Romanize',
                              }),
                          ],
                        }),
                        H.length
                          ? f.jsx('div', {
                              className: 'space-y-3',
                              children: H.map(($, gt) => {
                                const tt = gt === K;
                                return f.jsx(
                                  Gt.p,
                                  {
                                    ref: tt ? F : null,
                                    animate: { opacity: tt ? 1 : 0.38, scale: tt ? 1.02 : 1 },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-semibold leading-snug ${tt ? 'text-white' : 'text-zinc-400'}`,
                                    children: $,
                                  },
                                  `${gt}-${$.slice(0, 12)}`
                                );
                              }),
                            })
                          : f.jsx('p', {
                              className: 'text-sm text-zinc-400',
                              children:
                                'Synced lyrics appear here when resolved by an active lyrics extension.',
                            }),
                      ],
                    }),
                    f.jsxs('div', {
                      className:
                        'glass-panel no-scrollbar max-h-60 overflow-y-auto rounded-3xl p-5',
                      children: [
                        f.jsxs('div', {
                          className:
                            'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400',
                          children: [
                            f.jsx(ux, { className: 'h-3.5 w-3.5' }),
                            ' Up Next (',
                            X.length,
                            ')',
                          ],
                        }),
                        X.length === 0
                          ? f.jsx('p', {
                              className: 'text-sm text-zinc-400',
                              children: 'Queue is empty.',
                            })
                          : f.jsx(hN, {
                              axis: 'y',
                              values: X,
                              onReorder: W,
                              className: 'space-y-2',
                              children: X.map(($, gt) => {
                                const tt =
                                  (o == null ? void 0 : o.title) === $.title &&
                                  (o == null ? void 0 : o.artist) === $.artist;
                                return f.jsxs(
                                  wN,
                                  {
                                    value: $,
                                    className: `flex cursor-grab items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm transition active:cursor-grabbing ${tt ? 'border border-[#1ed760]/40 bg-[#1ed760]/12' : 'bg-white/5 hover:bg-white/10'}`,
                                    children: [
                                      f.jsxs('button', {
                                        type: 'button',
                                        onClick: () => Z($),
                                        className:
                                          'flex min-w-0 flex-1 items-center gap-2.5 text-left',
                                        children: [
                                          f.jsx('img', {
                                            src: $.artwork || `${De}/icon.png`,
                                            alt: '',
                                            className: 'h-8 w-8 shrink-0 rounded-lg object-cover',
                                          }),
                                          f.jsxs('div', {
                                            className: 'min-w-0',
                                            children: [
                                              f.jsx('div', {
                                                className: `truncate font-medium ${tt ? 'text-[#1ed760]' : 'text-zinc-200'}`,
                                                children: $.title,
                                              }),
                                              f.jsx('div', {
                                                className: 'truncate text-xs text-zinc-400',
                                                children: $.artist,
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                      G &&
                                        f.jsx('button', {
                                          type: 'button',
                                          'aria-label': 'Remove from queue',
                                          onClick: () => G(gt),
                                          className:
                                            'shrink-0 rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-red-300',
                                          children: f.jsx(jh, { className: 'h-3.5 w-3.5' }),
                                        }),
                                    ],
                                  },
                                  `${$.title}-${$.artist}-${gt}`
                                );
                              }),
                            }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
        'immersive'
      ),
  });
}
const d4 = ['All', 'Liked', 'Offline', 'Local Files', 'Recent'];
function h4({
  offlineTracks: i,
  localTracks: l,
  recentTracks: o,
  likedTracks: r,
  onPlayTrack: c,
  onDeleteOffline: m,
  onPickLocalFolder: h,
  onOpenStore: p,
}) {
  const [v, b] = R.useState('All'),
    x = [];
  return (
    (v === 'All' || v === 'Liked') &&
      x.push({ label: `Liked Songs (${r.length})`, kind: 'liked', items: r }),
    (v === 'All' || v === 'Offline') &&
      x.push({ label: `Offline Downloads (${i.length})`, kind: 'offline', items: i }),
    (v === 'All' || v === 'Local Files') &&
      x.push({ label: `Local Device Audio (${l.length})`, kind: 'local', items: l }),
    (v === 'All' || v === 'Recent') &&
      x.push({ label: `Recently Played (${o.length})`, kind: 'recent', items: o }),
    f.jsxs('div', {
      className: 'space-y-5',
      children: [
        f.jsx('div', {
          className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
          children: d4.map((y) => {
            const w = v === y;
            return f.jsx(
              'button',
              {
                onClick: () => b(y),
                className: `revera-spring shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold active:scale-95 ${w ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
                children: y,
              },
              y
            );
          }),
        }),
        f.jsxs('div', {
          className: 'flex flex-wrap gap-2.5',
          children: [
            f.jsxs('label', {
              className:
                'revera-spring flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [
                f.jsx(UN, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
                'Open Local Folder',
                f.jsx('input', {
                  type: 'file',
                  multiple: !0,
                  accept: 'audio/*',
                  onChange: (y) => h(y.target.files),
                  className: 'hidden',
                }),
              ],
            }),
            f.jsxs('button', {
              onClick: p,
              className:
                'revera-spring flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(vu, { className: 'h-3.5 w-3.5 text-[#1ed760]' }), 'Extension Store'],
            }),
          ],
        }),
        f.jsx('div', {
          className: 'space-y-6',
          children: x.map((y) =>
            f.jsxs(
              'section',
              {
                className: 'space-y-2',
                children: [
                  f.jsx('h3', {
                    className: 'text-xs font-semibold uppercase tracking-wider text-white/45',
                    children: y.label,
                  }),
                  y.items.length === 0
                    ? f.jsx('div', {
                        className: 'rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-white/45',
                        children: 'Nothing here yet.',
                      })
                    : f.jsx('div', {
                        className: 'space-y-1.5',
                        children: y.items.map((w, j) =>
                          f.jsxs(
                            'div',
                            {
                              className:
                                'revera-spring flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5 hover:bg-white/[0.09]',
                              children: [
                                f.jsxs('button', {
                                  onClick: () => c(w),
                                  className: 'flex min-w-0 flex-1 items-center gap-3 text-left',
                                  children: [
                                    w.artwork
                                      ? f.jsx('img', {
                                          src: w.artwork,
                                          alt: '',
                                          className: 'h-11 w-11 shrink-0 rounded-xl object-cover',
                                        })
                                      : f.jsx('div', {
                                          className:
                                            'grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]',
                                          children:
                                            y.kind === 'liked'
                                              ? f.jsx(Sh, { className: 'h-4 w-4 text-[#f43f72]' })
                                              : f.jsx(LN, { className: 'h-4 w-4 text-white/55' }),
                                        }),
                                    f.jsxs('div', {
                                      className: 'min-w-0',
                                      children: [
                                        f.jsx('div', {
                                          className: 'truncate text-sm font-semibold text-white',
                                          children: w.title,
                                        }),
                                        f.jsx('div', {
                                          className: 'truncate text-xs text-white/55',
                                          children: w.artist,
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                                f.jsxs('div', {
                                  className: 'flex shrink-0 items-center gap-1.5',
                                  children: [
                                    y.kind === 'offline' &&
                                      f.jsx('button', {
                                        type: 'button',
                                        'aria-label': 'Delete offline track',
                                        onClick: () => void m(w.title),
                                        className:
                                          'rounded-full p-2 text-white/45 hover:bg-white/10 hover:text-red-300',
                                        children: f.jsx(jh, { className: 'h-4 w-4' }),
                                      }),
                                    f.jsx('button', {
                                      type: 'button',
                                      onClick: () => c(w),
                                      className: 'rounded-full p-2 text-white/60 hover:text-white',
                                      children: f.jsx(zi, { className: 'h-4 w-4' }),
                                    }),
                                  ],
                                }),
                              ],
                            },
                            `${y.label}-${j}`
                          )
                        ),
                      }),
                ],
              },
              y.label
            )
          ),
        }),
      ],
    })
  );
}
function m4({
  open: i,
  guestEnabled: l,
  isAuthenticated: o = !1,
  oidc: r,
  onClose: c,
  onAuthenticated: m,
  onShowPassQr: h,
}) {
  const [p, v] = R.useState(null),
    [b, x] = R.useState('stream'),
    [y, w] = R.useState(''),
    [j, N] = R.useState(''),
    [E, T] = R.useState({ w: 980, h: 720 }),
    [V, L] = R.useState(''),
    [Y, Q] = R.useState(''),
    [X, W] = R.useState(''),
    [Z, G] = R.useState(null),
    nt = R.useRef(null),
    J = R.useRef(null);
  if (
    (R.useEffect(() => {
      !i ||
        o ||
        !(r != null && r.enabled) ||
        !r.force_sso ||
        sessionStorage.getItem('revera_oidc_auto_tried') ||
        (sessionStorage.setItem('revera_oidc_auto_tried', '1'),
        St('/api/v1/auth/oidc/login')
          .then((H) => {
            H.url && (window.location.href = H.url);
          })
          .catch(() => {}));
    }, [i, o, r]),
    R.useEffect(() => {
      if (!i || !p) return;
      let H = !1;
      const K = async () => {
          try {
            const $ = await St(`/api/v1/auth/provider-login/poll?provider=${p}`);
            !H && $.authenticated && (Q(`Signed in as ${$.display_name || p}`), v(null), await m());
          } catch ($) {
            H || (W($.message), v(null));
          }
        },
        ft = window.setInterval(K, 2500);
      return () => {
        ((H = !0), window.clearInterval(ft));
      };
    }, [i, p, m]),
    R.useEffect(() => {
      var ft;
      if (!i || !p || b !== 'stream') {
        ((ft = nt.current) == null || ft.close(), (nt.current = null));
        return;
      }
      const H = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
        K = new WebSocket(`${H}//${window.location.host}${De}/api/v1/auth/provider-login/stream`);
      return (
        (nt.current = K),
        (K.onmessage = ($) => {
          try {
            const gt = JSON.parse($.data);
            gt.type === 'frame' &&
              gt.data &&
              (N(`data:image/jpeg;base64,${gt.data}`),
              gt.width && gt.height && T({ w: gt.width, h: gt.height }));
          } catch {}
        }),
        () => {
          (K.close(), (nt.current = null));
        }
      );
    }, [i, p, b]),
    !i)
  )
    return null;
  const st = (H) => {
      var K;
      ((K = nt.current) == null ? void 0 : K.readyState) === WebSocket.OPEN &&
        nt.current.send(JSON.stringify(H));
    },
    pt = (H, K) => {
      const ft = J.current;
      if (!ft) return { x: 0, y: 0 };
      const $ = ft.getBoundingClientRect();
      return {
        x: Math.round(((H - $.left) / Math.max($.width, 1)) * E.w),
        y: Math.round(((K - $.top) / Math.max($.height, 1)) * E.h),
      };
    },
    wt = async (H) => {
      (G(H), W(''), Q(''));
      try {
        const K = await St('/api/v1/auth/provider-login/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: H }),
        });
        (w(K.novnc_enabled ? `${De}/${K.novnc_url}` : ''), x('stream'), v(H));
      } catch (K) {
        W(K.message);
      } finally {
        G(null);
      }
    },
    Vt = async () => {
      if (!(!p || !V.trim())) {
        (G('cookie'), W(''));
        try {
          const H = await St('/api/v1/auth/provider-login/cookies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: p, cookie_value: V.trim() }),
          });
          H.authenticated
            ? (Q(`Signed in as ${H.display_name || p}`), v(null), L(''), await m())
            : W('Cookie accepted, but profile detection failed. Verify cookie value.');
        } catch (H) {
          W(H.message);
        } finally {
          G(null);
        }
      }
    },
    ct = async () => {
      (G('oidc'), W(''));
      try {
        const H = await St('/api/v1/auth/oidc/login');
        if (!H.url) throw new Error('OIDC authorization URL unavailable');
        window.location.href = H.url;
      } catch (H) {
        (W(H.message), G(null));
      }
    },
    F = async () => {
      (G('guest'), W(''));
      try {
        (await St('/api/v1/auth/guest', { method: 'POST' }), await m());
      } catch (H) {
        W(H.message);
      } finally {
        G(null);
      }
    };
  return f.jsx('div', {
    className:
      'fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-2xl md:p-6',
    children: f.jsx(Gt.div, {
      initial: { opacity: 0, scale: 0.97, y: 12 },
      animate: { opacity: 1, scale: 1, y: 0 },
      transition: { type: 'spring', stiffness: 360, damping: 30 },
      className: `glass-panel gpu-layer relative flex flex-col overflow-hidden rounded-3xl ${p ? 'h-[88vh] w-full max-w-4xl' : 'w-full max-w-md p-6'}`,
      children: p
        ? f.jsxs(f.Fragment, {
            children: [
              f.jsxs('div', {
                className:
                  'flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3',
                children: [
                  f.jsxs('div', {
                    className: 'flex items-center gap-2.5',
                    children: [
                      f.jsx(ga, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
                      f.jsxs('div', {
                        children: [
                          f.jsxs('div', {
                            className: 'text-sm font-semibold',
                            children: [
                              'Sign in with ',
                              p === 'spotify' ? 'Spotify' : 'YouTube Music',
                            ],
                          }),
                          f.jsx('div', {
                            className: 'text-[11px] text-white/55',
                            children:
                              'Direct browser stream — Revera detects your session automatically.',
                          }),
                        ],
                      }),
                    ],
                  }),
                  f.jsxs('div', {
                    className: 'flex items-center gap-1.5',
                    children: [
                      f.jsxs('button', {
                        type: 'button',
                        onClick: () => x('stream'),
                        className: `flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${b === 'stream' ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                        children: [f.jsx(GN, { className: 'h-3 w-3' }), ' Browser Stream'],
                      }),
                      f.jsxs('button', {
                        type: 'button',
                        onClick: () => x('cookie'),
                        className: `flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${b === 'cookie' ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                        children: [f.jsx(zN, { className: 'h-3 w-3' }), ' Quick Cookie'],
                      }),
                      y &&
                        f.jsx('button', {
                          type: 'button',
                          onClick: () => x('novnc'),
                          className: `rounded-full px-3 py-1.5 text-[11px] font-semibold ${b === 'novnc' ? 'bg-white text-black' : 'bg-white/10 text-white/75'}`,
                          children: 'noVNC',
                        }),
                      f.jsx('button', {
                        type: 'button',
                        onClick: () => v(null),
                        className:
                          'ml-1 rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white',
                        children: f.jsx(to, { className: 'h-4 w-4' }),
                      }),
                    ],
                  }),
                ],
              }),
              X &&
                f.jsx('div', {
                  className:
                    'mx-4 mt-3 rounded-xl border border-red-500/35 bg-red-500/15 px-3 py-2 text-xs text-red-200',
                  children: X,
                }),
              b === 'stream'
                ? f.jsx('div', {
                    tabIndex: 0,
                    onKeyDown: (H) => {
                      H.key.length === 1 && !H.ctrlKey && !H.metaKey
                        ? (H.preventDefault(), st({ type: 'text', text: H.key }))
                        : ((H.key === 'Backspace' || H.key === 'Enter' || H.key === 'Tab') &&
                            H.preventDefault(),
                          st({
                            type: 'key',
                            action: 'keyDown',
                            key: H.key,
                            code: H.code,
                            keyCode: H.keyCode,
                          }));
                    },
                    onPaste: (H) => {
                      const K = H.clipboardData.getData('text');
                      K && (H.preventDefault(), st({ type: 'text', text: K }));
                    },
                    className:
                      'relative flex flex-1 items-center justify-center overflow-hidden bg-black outline-none',
                    children: j
                      ? f.jsx('img', {
                          ref: J,
                          src: j,
                          alt: 'Browser Login Stream',
                          draggable: !1,
                          onMouseDown: (H) => {
                            const K = pt(H.clientX, H.clientY);
                            st({
                              type: 'mouse',
                              action: 'mousePressed',
                              ...K,
                              button: 'left',
                              clickCount: 1,
                            });
                          },
                          onMouseUp: (H) => {
                            const K = pt(H.clientX, H.clientY);
                            st({
                              type: 'mouse',
                              action: 'mouseReleased',
                              ...K,
                              button: 'left',
                              clickCount: 1,
                            });
                          },
                          onWheel: (H) => {
                            const K = pt(H.clientX, H.clientY);
                            st({
                              type: 'mouse',
                              action: 'mouseWheel',
                              ...K,
                              deltaX: H.deltaX,
                              deltaY: H.deltaY,
                            });
                          },
                          className:
                            'max-h-full max-w-full cursor-pointer object-contain select-none',
                        })
                      : f.jsxs('div', {
                          className: 'flex flex-col items-center gap-3 text-xs text-white/60',
                          children: [
                            f.jsx(ga, { className: 'h-6 w-6 animate-spin text-[#1ed760]' }),
                            f.jsx('span', {
                              children: 'Connecting lightweight CDP browser stream...',
                            }),
                          ],
                        }),
                  })
                : b === 'cookie'
                  ? f.jsx('div', {
                      className: 'flex flex-1 flex-col justify-center gap-4 p-6',
                      children: f.jsxs('div', {
                        className: 'mx-auto w-full max-w-md space-y-3',
                        children: [
                          f.jsxs('h3', {
                            className: 'text-base font-bold text-white',
                            children: [
                              'Instant ',
                              p === 'spotify' ? 'Spotify (sp_dc)' : 'YouTube Music (SAPISID)',
                              ' Cookie Login',
                            ],
                          }),
                          f.jsxs('p', {
                            className: 'text-xs text-white/60',
                            children: [
                              'Paste your',
                              ' ',
                              f.jsx('code', {
                                className: 'rounded bg-white/10 px-1.5 py-0.5 text-[#1ed760]',
                                children: p === 'spotify' ? 'sp_dc' : 'SAPISID',
                              }),
                              ' ',
                              'cookie from your browser DevTools (Application → Cookies).',
                            ],
                          }),
                          f.jsx('input', {
                            value: V,
                            onChange: (H) => L(H.target.value),
                            placeholder: p === 'spotify' ? 'AQB...' : 'Paste SAPISID value...',
                            className:
                              'w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-[#1ed760]',
                          }),
                          f.jsx('button', {
                            type: 'button',
                            disabled: Z === 'cookie' || !V.trim(),
                            onClick: () => void Vt(),
                            className:
                              'w-full rounded-full bg-[#1ed760] py-3 text-sm font-bold text-black disabled:opacity-50',
                            children: Z === 'cookie' ? 'Verifying...' : 'Sign In Instantly',
                          }),
                        ],
                      }),
                    })
                  : f.jsx('iframe', {
                      src: y,
                      title: 'Interactive Provider Login',
                      className: 'h-full w-full flex-1 border-0 bg-black',
                    }),
            ],
          })
        : f.jsxs(f.Fragment, {
            children: [
              f.jsxs('div', {
                className: 'mb-6 flex items-center justify-between',
                children: [
                  f.jsxs('div', {
                    className: 'flex items-center gap-3',
                    children: [
                      f.jsx('img', {
                        src: `${De}/icon.png`,
                        alt: 'Revera',
                        className: 'h-11 w-11 rounded-2xl object-cover',
                      }),
                      f.jsxs('div', {
                        children: [
                          f.jsx('h2', {
                            className: 'text-xl font-bold tracking-tight',
                            children: 'Revera Media Hub',
                          }),
                          f.jsx('p', {
                            className: 'text-xs text-white/55',
                            children: 'Sign in with your streaming or SSO account',
                          }),
                        ],
                      }),
                    ],
                  }),
                  c &&
                    f.jsx('button', {
                      onClick: c,
                      className:
                        'rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white',
                      children: f.jsx(to, { className: 'h-4 w-4' }),
                    }),
                ],
              }),
              X &&
                f.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200',
                  children: X,
                }),
              Y &&
                f.jsxs('div', {
                  className:
                    'mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200',
                  children: [f.jsx(rx, { className: 'h-4 w-4' }), ' ', Y],
                }),
              f.jsxs('div', {
                className: 'space-y-3',
                children: [
                  (r == null ? void 0 : r.enabled) &&
                    f.jsxs('button', {
                      disabled: Z !== null,
                      onClick: ct,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-sky-400 px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                      children: [
                        Z === 'oidc'
                          ? f.jsx(ga, { className: 'h-4 w-4 animate-spin' })
                          : f.jsx(HN, { className: 'h-4 w-4' }),
                        r.provider_name || 'SSO via OIDC',
                      ],
                    }),
                  f.jsxs('button', {
                    disabled: Z !== null,
                    onClick: () => wt('spotify'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      Z === 'spotify'
                        ? f.jsx(ga, { className: 'h-4 w-4 animate-spin' })
                        : f.jsx(PN, { className: 'h-4 w-4' }),
                      'Continue with Spotify',
                    ],
                  }),
                  f.jsxs('button', {
                    disabled: Z !== null,
                    onClick: () => wt('youtube_music'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      Z === 'youtube_music'
                        ? f.jsx(ga, { className: 'h-4 w-4 animate-spin' })
                        : f.jsx('span', {
                            className: 'inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]',
                          }),
                      'Continue with YouTube Music',
                    ],
                  }),
                  h &&
                    f.jsxs('button', {
                      disabled: Z !== null,
                      onClick: h,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10 disabled:opacity-60',
                      children: [
                        f.jsx(Th, { className: 'h-4 w-4' }),
                        ' Sync from Revera Android App (QR)',
                      ],
                    }),
                  l &&
                    f.jsxs('button', {
                      disabled: Z !== null,
                      onClick: F,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white disabled:opacity-60',
                      children: [
                        f.jsx(IN, { className: 'h-3.5 w-3.5' }),
                        ' Continue in Anonymous Guest Mode',
                      ],
                    }),
                ],
              }),
            ],
          }),
    }),
  });
}
function gv({ open: i, onClose: l, prefs: o, onUpdatePrefs: r, onNotify: c }) {
  return f.jsx(eo, {
    open: i,
    onClose: l,
    title: f.jsxs('span', {
      className: 'flex items-center gap-2',
      children: [f.jsx(Ws, { className: 'h-4 w-4 text-[#1ed760]' }), ' Media Hub Settings'],
    }),
    subtitle: 'Audio pipeline, visual theme, fallback providers & cache',
    children: f.jsxs('div', {
      className: 'space-y-5',
      children: [
        f.jsxs(yd, {
          title: 'Audio & Playback',
          icon: f.jsx(px, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
          children: [
            f.jsx(ji, {
              title: 'Preferred Stream Format',
              subtitle: 'Used by server audio pipeline & offline downloads',
              right: f.jsx(vd, {
                ariaLabel: 'Audio format',
                value: o.audio_format,
                options: [
                  { value: 'flac', label: 'FLAC (Lossless)' },
                  { value: 'opus', label: 'Opus (High Efficiency)' },
                  { value: 'aac', label: 'AAC' },
                  { value: 'mp3', label: 'MP3' },
                ],
                onChange: (m) => void r({ audio_format: m }),
              }),
            }),
            f.jsx(ji, {
              title: 'Target Bitrate',
              subtitle: 'Applies to lossy transcoding & casting',
              right: f.jsx(vd, {
                ariaLabel: 'Audio bitrate',
                value: o.audio_bitrate,
                options: [
                  { value: '320k', label: '320 kbps' },
                  { value: '256k', label: '256 kbps' },
                  { value: '192k', label: '192 kbps' },
                  { value: '128k', label: '128 kbps' },
                ],
                onChange: (m) => void r({ audio_bitrate: m }),
              }),
            }),
            f.jsx(ji, {
              title: 'Automix Crossfade',
              subtitle: 'Smooth overlap transition between queued tracks',
              right: f.jsx(vd, {
                ariaLabel: 'Crossfade duration',
                value: String(o.crossfade_s),
                options: [
                  { value: '0', label: 'Off' },
                  { value: '2', label: '2s' },
                  { value: '4', label: '4s' },
                  { value: '8', label: '8s' },
                ],
                onChange: (m) => void r({ crossfade_s: Number(m) }),
              }),
            }),
            f.jsx(ji, {
              title: 'Volume Normalization',
              subtitle: 'Keep perceived loudness consistent across providers',
              right: f.jsx(gd, {
                ariaLabel: 'Volume normalization',
                checked: o.normalize_volume,
                onChange: (m) => void r({ normalize_volume: m }),
              }),
            }),
          ],
        }),
        f.jsx(yd, {
          title: 'Appearance & Effects',
          icon: f.jsx(QN, { className: 'h-3.5 w-3.5 text-sky-400' }),
          children: f.jsx(ji, {
            title: 'AMOLED Pure Black',
            subtitle: 'True #000000 background for OLED displays',
            right: f.jsx(gd, {
              ariaLabel: 'AMOLED mode',
              checked: o.amoled_mode,
              onChange: (m) => void r({ amoled_mode: m }),
            }),
          }),
        }),
        f.jsxs(yd, {
          title: 'Providers & Cache',
          icon: f.jsx(Nh, { className: 'h-3.5 w-3.5 text-amber-400' }),
          children: [
            f.jsx(ji, {
              title: 'Built-in Fallback Providers',
              subtitle:
                'Use YouTube Music & Deezer Charts automatically when extensions return empty',
              right: f.jsx(gd, {
                ariaLabel: 'Built-in fallback providers',
                checked: o.builtin_fallback,
                onChange: (m) => void r({ builtin_fallback: m }),
              }),
            }),
            f.jsx(ji, {
              title: 'Stream & Metadata Cache',
              subtitle: 'Clear cached audio URLs & home shelf snapshots',
              right: f.jsxs('button', {
                type: 'button',
                onClick: async () => {
                  try {
                    (await St('/api/v1/cache/clear', { method: 'POST' }), c('Cache cleared'));
                  } catch (m) {
                    c(m.message);
                  }
                },
                className:
                  'flex items-center gap-1.5 rounded-full bg-red-500/20 px-3.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/30',
                children: [f.jsx(jh, { className: 'h-3.5 w-3.5' }), ' Clear'],
              }),
            }),
          ],
        }),
        f.jsxs('div', {
          className:
            'flex items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[11px] text-white/50',
          children: [
            f.jsx(_N, { className: 'h-4 w-4 shrink-0 text-[#1ed760]' }),
            f.jsx('span', { children: 'Changes sync immediately to your Media Hub instance.' }),
          ],
        }),
      ],
    }),
  });
}
const p4 = [
  { label: 'orpheon-fresh-home', url: 'https://github.com/VanshBhardwaj24/orpheon-fresh-home' },
  { label: 'scadify-soundcloud', url: 'https://github.com/TScadden/scadify-soundcloud' },
  { label: 'youtubemusic-myspoti', url: 'https://gitlab.com/solidsnakeater/youtubemusic-myspoti' },
  {
    label: 'lossless-flac-myspoti',
    url: 'https://gitlab.com/solidsnakeater/lossless-flac-myspoti',
  },
  { label: 'solid-source-myspoti', url: 'https://gitlab.com/solidsnakeater/solid-source-myspoti' },
  {
    label: 'ha-revera',
    url: 'https://raw.githubusercontent.com/FaserF/ha-revera/main/revera_extensions/index.json',
  },
];
function y4({
  extensions: i,
  availableExtensions: l = [],
  repos: o,
  onRefresh: r,
  onAddRepo: c,
  onUploadZip: m,
  onInstallExtension: h,
  onToggleExtension: p,
  onApproveUpdate: v,
  onMoveExtension: b,
}) {
  const [x, y] = R.useState(''),
    [w, j] = R.useState(null),
    N = async (T) => {
      try {
        const V = await St(`/api/v1/extensions/${T.id}/settings`);
        j(V);
      } catch {
        j({ id: T.id, name: T.name, settings: {}, schema: [] });
      }
    },
    E = async () => {
      w &&
        (await St(`/api/v1/extensions/${w.id}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ settings: w.settings }),
        }),
        j(null),
        r());
    };
  return f.jsxs('div', {
    className: 'space-y-4',
    children: [
      f.jsxs('div', {
        className: 'glass-panel space-y-3 rounded-2xl p-4',
        children: [
          f.jsxs('div', {
            className: 'flex items-center justify-between',
            children: [
              f.jsxs('h3', {
                className: 'flex items-center gap-2 text-sm font-bold',
                children: [
                  f.jsx(vu, { className: 'h-4 w-4 text-[#1ed760]' }),
                  ' Revera Extension Store',
                ],
              }),
              f.jsxs('button', {
                onClick: r,
                className:
                  'flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15',
                children: [f.jsx(fx, { className: 'h-3 w-3' }), ' Sync'],
              }),
            ],
          }),
          f.jsxs('div', {
            className: 'flex flex-wrap gap-2',
            children: [
              f.jsx('input', {
                value: x,
                onChange: (T) => y(T.target.value),
                placeholder: 'Add index.json repo URL...',
                className:
                  'min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40',
              }),
              f.jsx('button', {
                onClick: async () => {
                  x.trim() && (await c(x.trim()), y(''));
                },
                className: 'rounded-full bg-[#1ed760] px-4 py-2 text-xs font-bold text-black',
                children: 'Add Repo',
              }),
              f.jsxs('label', {
                className:
                  'flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/15',
                children: [
                  f.jsx(VN, { className: 'h-3.5 w-3.5' }),
                  ' .zip',
                  f.jsx('input', {
                    type: 'file',
                    accept: '.zip',
                    className: 'hidden',
                    onChange: (T) => {
                      var L;
                      const V = (L = T.target.files) == null ? void 0 : L[0];
                      V && m(V);
                    },
                  }),
                ],
              }),
            ],
          }),
          f.jsx('div', {
            className: 'flex flex-wrap gap-1.5',
            children: p4
              .filter((T) => !o.includes(T.url))
              .map((T) =>
                f.jsxs(
                  'button',
                  {
                    type: 'button',
                    onClick: () => void c(T.url),
                    className:
                      'flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/75 hover:bg-white/10',
                    children: [
                      f.jsx(cx, { className: 'h-2.5 w-2.5 text-[#1ed760]' }),
                      ' ',
                      T.label,
                    ],
                  },
                  T.url
                )
              ),
          }),
          o.length > 0 &&
            f.jsx('div', {
              className: 'flex flex-wrap gap-1.5',
              children: o.map((T) =>
                f.jsx(
                  'span',
                  {
                    className: 'rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] text-white/60',
                    children: T,
                  },
                  T
                )
              ),
            }),
        ],
      }),
      l.length > 0 &&
        h &&
        f.jsxs('div', {
          className: 'space-y-2',
          children: [
            f.jsxs('div', {
              className: 'px-1 text-xs font-bold uppercase tracking-wider text-white/55',
              children: ['Available from Repos (', l.length, ')'],
            }),
            l.map((T) =>
              f.jsxs(
                'div',
                {
                  className:
                    'glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5',
                  children: [
                    f.jsxs('div', {
                      className: 'min-w-0',
                      children: [
                        f.jsxs('div', {
                          className: 'flex items-center gap-2 text-sm font-semibold',
                          children: [
                            f.jsx('span', { className: 'truncate', children: T.name }),
                            f.jsxs('span', {
                              className: 'text-[11px] text-white/45',
                              children: ['v', T.version],
                            }),
                          ],
                        }),
                        f.jsxs('div', {
                          className: 'truncate text-xs text-white/50',
                          children: [
                            'by ',
                            T.author,
                            ' ',
                            T.description ? `· ${T.description}` : '',
                          ],
                        }),
                      ],
                    }),
                    f.jsx('button', {
                      type: 'button',
                      onClick: () => void h(T.id),
                      className:
                        'shrink-0 rounded-full bg-[#1ed760] px-4 py-1.5 text-xs font-bold text-black hover:brightness-105',
                      children: 'Install',
                    }),
                  ],
                },
                T.id
              )
            ),
          ],
        }),
      f.jsx('div', {
        className: 'space-y-2.5',
        children: i.map((T, V) =>
          f.jsxs(
            'div',
            {
              className: 'glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5',
              children: [
                f.jsxs('div', {
                  className: 'min-w-0',
                  children: [
                    f.jsxs('div', {
                      className: 'flex flex-wrap items-center gap-2 text-sm font-semibold',
                      children: [
                        f.jsx('span', { className: 'truncate', children: T.name }),
                        f.jsxs('span', {
                          className: 'text-[11px] text-white/45',
                          children: ['v', T.version],
                        }),
                        T.private &&
                          f.jsx('span', {
                            className:
                              'rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300',
                            children: 'Private',
                          }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'text-xs text-white/50',
                      children: ['by ', T.author],
                    }),
                    T.error_count > 0 &&
                      f.jsxs('div', {
                        className: 'mt-1 flex items-center gap-1 text-[11px] text-amber-300',
                        children: [
                          f.jsx($N, { className: 'h-3 w-3' }),
                          ' Errors: ',
                          T.error_count,
                          '/3 (',
                          T.last_error,
                          ')',
                        ],
                      }),
                  ],
                }),
                f.jsxs('div', {
                  className: 'flex shrink-0 items-center gap-1.5',
                  children: [
                    f.jsx('button', {
                      type: 'button',
                      'aria-label': 'Extension settings',
                      onClick: () => void N(T),
                      className:
                        'rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15',
                      children: f.jsx(KN, { className: 'h-3.5 w-3.5' }),
                    }),
                    b &&
                      f.jsxs(f.Fragment, {
                        children: [
                          f.jsx('button', {
                            type: 'button',
                            'aria-label': 'Move priority up',
                            disabled: V === 0,
                            onClick: () => void b(T.id, -1),
                            className:
                              'rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25',
                            children: f.jsx(CN, { className: 'h-3.5 w-3.5' }),
                          }),
                          f.jsx('button', {
                            type: 'button',
                            'aria-label': 'Move priority down',
                            disabled: V === i.length - 1,
                            onClick: () => void b(T.id, 1),
                            className:
                              'rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25',
                            children: f.jsx(AN, { className: 'h-3.5 w-3.5' }),
                          }),
                        ],
                      }),
                    T.pending_update &&
                      f.jsxs('button', {
                        onClick: () => void v(T.id),
                        className:
                          'rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black',
                        children: ['Approve v', T.pending_update.version],
                      }),
                    f.jsx('button', {
                      onClick: () => void p(T.id, !T.enabled),
                      className: `rounded-full px-3.5 py-1.5 text-xs font-bold ${T.enabled ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                      children: T.enabled ? 'Enabled' : 'Disabled',
                    }),
                  ],
                }),
              ],
            },
            T.id
          )
        ),
      }),
      f.jsx(eo, {
        open: !!w,
        onClose: () => j(null),
        title: w ? `${w.name} Settings` : 'Extension Settings',
        children:
          w &&
          f.jsxs('div', {
            className: 'space-y-4',
            children: [
              w.schema.length === 0
                ? f.jsx('p', {
                    className: 'text-xs text-white/60',
                    children: 'This extension does not declare configurable schema fields.',
                  })
                : w.schema.map((T, V) => {
                    const L = String(T.key || T.name || `opt_${V}`),
                      Y = String(T.title || T.name || L),
                      Q = w.settings[L] ?? T.default ?? '';
                    return f.jsxs(
                      'div',
                      {
                        className: 'space-y-1.5',
                        children: [
                          f.jsx('label', {
                            className: 'block text-xs font-semibold text-white/80',
                            children: Y,
                          }),
                          f.jsx('input', {
                            value: String(Q),
                            onChange: (X) =>
                              j(
                                (W) =>
                                  W && { ...W, settings: { ...W.settings, [L]: X.target.value } }
                              ),
                            className:
                              'w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#1ed760]',
                          }),
                        ],
                      },
                      L
                    );
                  }),
              f.jsx('button', {
                type: 'button',
                onClick: () => void E(),
                className: 'w-full rounded-full bg-[#1ed760] py-2.5 text-xs font-bold text-black',
                children: 'Save Extension Settings',
              }),
            ],
          }),
      }),
    ],
  });
}
const g4 = {
  spotify_cdp: 'Spotify Bridge',
  ad_mute: 'Ad-Mute',
  connect_control: 'Connect Control',
};
function v4({
  open: i,
  user: l,
  capabilities: o,
  sessionUrl: r,
  onClose: c,
  onOpenLogin: m,
  onOpenStore: h,
  onOpenSettings: p,
  onOpenTv: v,
  onOpenPassQr: b,
  onCreateSession: x,
  onLogout: y,
}) {
  if (!i) return null;
  const w = Object.entries(g4).map(([N, E]) => {
      const T = o[N] === 'available';
      return { key: N, label: E, active: T };
    }),
    j = Array.isArray(o.private_plugins_loaded) ? o.private_plugins_loaded : [];
  return f.jsx('div', {
    onClick: c,
    className:
      'fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-4',
    children: f.jsxs('div', {
      onClick: (N) => N.stopPropagation(),
      className: 'glass-panel gpu-layer w-full max-w-md space-y-4 rounded-t-3xl p-5 sm:rounded-3xl',
      children: [
        f.jsxs('div', {
          className: 'flex items-center justify-between',
          children: [
            f.jsxs('div', {
              className: 'flex items-center gap-3',
              children: [
                f.jsx('div', {
                  className:
                    'grid h-11 w-11 place-items-center rounded-full bg-[#f43f72] text-base font-bold text-white',
                  children: ((l == null ? void 0 : l.display_name) || 'R')
                    .slice(0, 1)
                    .toUpperCase(),
                }),
                f.jsxs('div', {
                  children: [
                    f.jsx('div', {
                      className: 'text-base font-bold',
                      children: (l == null ? void 0 : l.display_name) || 'Revera Listener',
                    }),
                    f.jsxs('div', {
                      className: 'text-xs text-white/55',
                      children: [
                        (l == null ? void 0 : l.provider) === 'oidc'
                          ? 'Home Assistant SSO'
                          : (l == null ? void 0 : l.provider) || 'local',
                        ' · ',
                        (l == null ? void 0 : l.role) || 'owner',
                      ],
                    }),
                  ],
                }),
              ],
            }),
            f.jsx('button', {
              onClick: c,
              className: 'rounded-full bg-white/10 p-2 text-white/70 hover:text-white',
              children: f.jsx(to, { className: 'h-4 w-4' }),
            }),
          ],
        }),
        f.jsxs('div', {
          className: 'grid grid-cols-2 gap-2.5',
          children: [
            f.jsxs('button', {
              onClick: () => {
                (c(), m());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(rx, { className: 'h-4 w-4 text-[#1ed760]' }), ' Switch Account'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), h());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(vu, { className: 'h-4 w-4 text-[#1ed760]' }), ' Extension Store'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), p());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(Ws, { className: 'h-4 w-4 text-amber-400' }), ' Settings'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), v());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(Ah, { className: 'h-4 w-4 text-purple-400' }), ' TV / Cast UI'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), x());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(mx, { className: 'h-4 w-4 text-sky-400' }), ' Group Session'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), b());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(Th, { className: 'h-4 w-4 text-white/75' }), ' PassSender QR'],
            }),
          ],
        }),
        r &&
          f.jsxs('div', {
            className:
              'flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs',
            children: [
              f.jsx('span', { className: 'truncate text-white/80', children: r }),
              f.jsxs('button', {
                onClick: () => navigator.clipboard.writeText(r),
                className:
                  'flex shrink-0 items-center gap-1 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black',
                children: [f.jsx(wh, { className: 'h-3 w-3' }), ' Copy'],
              }),
            ],
          }),
        f.jsxs('div', {
          className: 'flex flex-wrap gap-1.5',
          children: [
            w.map((N) =>
              f.jsxs(
                'span',
                {
                  className: `rounded-full px-2.5 py-1 text-[10px] font-medium ${N.active ? 'bg-[#1ed760]/15 text-[#1ed760]' : 'bg-white/[0.07] text-white/45'}`,
                  children: [N.label, ': ', N.active ? 'Ready' : 'Off'],
                },
                N.key
              )
            ),
            j.length > 0 &&
              f.jsx('span', {
                className:
                  'rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] font-medium text-white/70',
                children: 'Bridge Plugin Active',
              }),
          ],
        }),
        f.jsxs('button', {
          onClick: () => void y(),
          className:
            'flex w-full items-center justify-center gap-2 rounded-full border border-white/10 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/10 hover:text-white',
          children: [f.jsx(kN, { className: 'h-3.5 w-3.5' }), ' Sign Out'],
        }),
      ],
    }),
  });
}
function vv(i) {
  if (!Number.isFinite(i) || i <= 0) return '0:00';
  const l = Math.floor(i / 60),
    o = Math.floor(i % 60);
  return `${l}:${o < 10 ? '0' : ''}${o}`;
}
function x4({
  track: i,
  isPlaying: l,
  colors: o,
  currentTime: r,
  duration: c,
  shuffle: m,
  repeat: h,
  liked: p,
  lyrics: v,
  queue: b,
  onBack: x,
  onTogglePlay: y,
  onPrev: w,
  onNext: j,
  onSeek: N,
  onToggleShuffle: E,
  onToggleRepeat: T,
  onToggleLike: V,
  onSelectTrack: L,
}) {
  const [Y, Q] = R.useState('lyrics'),
    [X, W] = R.useState([]),
    Z = R.useRef(null),
    G = v.length ? Math.min(v.length - 1, Math.floor(c > 0 ? (r / c) * v.length : r / 4)) : 0;
  (R.useEffect(() => {
    Y === 'lyrics' &&
      Z.current &&
      Z.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [Y, G]),
    R.useEffect(() => {
      Y === 'devices' &&
        St('/api/v1/cast/devices')
          .then((J) => W(J.devices || []))
          .catch(() => W([]));
    }, [Y]));
  const nt = c > 0 ? Math.min(100, (r / c) * 100) : 0;
  return f.jsxs('div', {
    className:
      'relative flex min-h-[82vh] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-black/75 p-8',
    children: [
      f.jsx(xu, { colors: o, amoled: !1 }),
      f.jsxs('div', {
        className: 'relative z-10 flex items-center justify-between',
        children: [
          f.jsxs('button', {
            'data-tv-focusable': 'true',
            onClick: x,
            className:
              'tv-focus glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold',
            children: [f.jsx(EN, { className: 'h-4 w-4' }), ' Back'],
          }),
          f.jsx('div', {
            className: 'flex items-center gap-2',
            children: [
              ['lyrics', 'Lyrics', YN],
              ['queue', 'Queue', ux],
              ['devices', 'Connect', Pa],
            ].map(([J, st, pt]) =>
              f.jsxs(
                'button',
                {
                  'data-tv-focusable': 'true',
                  onClick: () => Q(J),
                  className: `tv-focus flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${Y === J ? 'bg-white text-black' : 'bg-white/10 text-white/80 hover:bg-white/15'}`,
                  children: [f.jsx(pt, { className: 'h-3.5 w-3.5' }), ' ', st],
                },
                J
              )
            ),
          }),
        ],
      }),
      f.jsxs('div', {
        className: 'relative z-10 my-6 grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-12',
        children: [
          f.jsxs('div', {
            className: 'flex flex-col items-center text-center lg:col-span-6',
            children: [
              f.jsxs('div', {
                className: 'relative',
                children: [
                  f.jsx('div', {
                    className: `pointer-events-none absolute -inset-4 rounded-[2rem] opacity-60 blur-2xl ${l ? 'faserf-ambient-glow' : 'opacity-25'}`,
                    style: {
                      background: `radial-gradient(circle, ${o[0]}, ${o[1]} 60%, transparent)`,
                    },
                  }),
                  f.jsx(Gt.img, {
                    src: (i == null ? void 0 : i.artwork) || `${De}/icon.png`,
                    alt: (i == null ? void 0 : i.title) || 'Artwork',
                    animate: { scale: l ? 1 : 0.93 },
                    transition: { type: 'spring', stiffness: 280, damping: 28 },
                    className:
                      'relative aspect-square w-64 rounded-3xl object-cover shadow-[0_28px_80px_rgba(0,0,0,0.75)] xl:w-80',
                  }),
                ],
              }),
              f.jsx('h2', {
                className: 'mt-6 max-w-md truncate text-3xl font-bold tracking-tight',
                children: (i == null ? void 0 : i.title) || 'Ready to Play',
              }),
              f.jsx('p', {
                className: 'mt-1 max-w-md truncate text-base text-white/60',
                children:
                  (i == null ? void 0 : i.artist) || 'Pick a track from Home, Search, or Library',
              }),
              f.jsxs('div', {
                className: 'mt-5 w-full max-w-md space-y-1.5',
                children: [
                  f.jsxs('div', {
                    className: 'relative flex items-center',
                    children: [
                      f.jsx('div', {
                        className: 'h-1.5 w-full overflow-hidden rounded-full bg-white/15',
                        children: f.jsx('div', {
                          className:
                            'h-full rounded-full bg-[#1ed760] transition-[width] duration-150',
                          style: { width: `${nt}%` },
                        }),
                      }),
                      f.jsx('input', {
                        type: 'range',
                        'aria-label': 'Seek',
                        min: 0,
                        max: Math.max(c, 1),
                        step: 1,
                        value: Math.min(r, Math.max(c, 1)),
                        onChange: (J) => N(Number(J.target.value)),
                        className: 'absolute inset-0 h-5 w-full cursor-pointer opacity-0',
                      }),
                    ],
                  }),
                  f.jsxs('div', {
                    className:
                      'flex justify-between text-xs font-medium tabular-nums text-white/50',
                    children: [
                      f.jsx('span', { children: vv(r) }),
                      f.jsx('span', { children: vv(c) }),
                    ],
                  }),
                ],
              }),
              f.jsxs('div', {
                className: 'mt-5 flex items-center gap-3',
                children: [
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: E,
                    className: `tv-focus rounded-full p-3 ${m ? 'text-[#1ed760]' : 'text-white/60'}`,
                    children: f.jsx(hx, { className: 'h-5 w-5' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: w,
                    className: 'tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20',
                    children: f.jsx(yu, { className: 'h-6 w-6' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: y,
                    className: 'tv-focus rounded-full bg-[#1ed760] p-5 text-black shadow-lg',
                    children: l
                      ? f.jsx(pu, { className: 'h-7 w-7' })
                      : f.jsx(zi, { className: 'h-7 w-7 fill-current' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: j,
                    className: 'tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20',
                    children: f.jsx(gu, { className: 'h-6 w-6' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: T,
                    className: `tv-focus rounded-full p-3 ${h ? 'text-[#1ed760]' : 'text-white/60'}`,
                    children: f.jsx(dx, { className: 'h-5 w-5' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: V,
                    className: `tv-focus rounded-full p-3 ${p ? 'text-[#f43f72]' : 'text-white/60'}`,
                    children: f.jsx(Sh, { className: `h-5 w-5 ${p ? 'fill-current' : ''}` }),
                  }),
                ],
              }),
            ],
          }),
          f.jsxs('div', {
            className:
              'glass-panel no-scrollbar h-[420px] overflow-y-auto rounded-3xl p-6 lg:col-span-6',
            children: [
              Y === 'lyrics' &&
                f.jsx('div', {
                  className: 'space-y-3',
                  children:
                    v.length === 0
                      ? f.jsx('p', {
                          className: 'text-sm text-white/50',
                          children: 'Synced lyrics will appear here once a track plays.',
                        })
                      : v.map((J, st) => {
                          const pt = st === G;
                          return f.jsx(
                            'p',
                            {
                              ref: pt ? Z : null,
                              className: `text-lg font-semibold leading-relaxed transition-opacity ${pt ? 'text-white' : 'text-white/40'}`,
                              children: J,
                            },
                            st
                          );
                        }),
                }),
              Y === 'queue' &&
                f.jsx('div', {
                  className: 'space-y-2',
                  children:
                    b.length === 0
                      ? f.jsx('p', {
                          className: 'text-sm text-white/50',
                          children: 'Queue is empty.',
                        })
                      : b.map((J, st) =>
                          f.jsxs(
                            'button',
                            {
                              'data-tv-focusable': 'true',
                              onClick: () => L(J),
                              className:
                                'tv-focus flex w-full items-center gap-3 rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                              children: [
                                f.jsx('img', {
                                  src: J.artwork || `${De}/icon.png`,
                                  alt: '',
                                  className: 'h-11 w-11 rounded-xl object-cover',
                                }),
                                f.jsxs('div', {
                                  className: 'min-w-0',
                                  children: [
                                    f.jsx('div', {
                                      className: 'truncate text-sm font-semibold',
                                      children: J.title,
                                    }),
                                    f.jsx('div', {
                                      className: 'truncate text-xs text-white/55',
                                      children: J.artist,
                                    }),
                                  ],
                                }),
                              ],
                            },
                            `${J.title}-${st}`
                          )
                        ),
                }),
              Y === 'devices' &&
                f.jsx('div', {
                  className: 'space-y-2',
                  children:
                    X.length === 0
                      ? f.jsx('p', {
                          className: 'text-sm text-white/50',
                          children: 'No LAN Chromecast or HA speakers discovered yet.',
                        })
                      : X.map((J) =>
                          f.jsxs(
                            'button',
                            {
                              'data-tv-focusable': 'true',
                              onClick: () => {
                                J.kind === 'home_assistant'
                                  ? St('/api/v1/cast/ha-play', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        entity_id: J.id,
                                        track_url: (i == null ? void 0 : i.streamUrl) || '',
                                        title: (i == null ? void 0 : i.title) || 'Revera Media Hub',
                                      }),
                                    })
                                  : St('/api/v1/cast/play', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        device_id: J.id,
                                        title: (i == null ? void 0 : i.title) || 'Revera Media Hub',
                                      }),
                                    });
                              },
                              className:
                                'tv-focus flex w-full items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3 text-sm font-semibold hover:bg-white/[0.12]',
                              children: [
                                f.jsx('span', { children: J.name }),
                                f.jsx(Pa, { className: 'h-4 w-4 text-[#1ed760]' }),
                              ],
                            },
                            J.id
                          )
                        ),
                }),
            ],
          }),
        ],
      }),
    ],
  });
}
function b4({
  shelves: i,
  recentTracks: l,
  offlineTracks: o,
  track: r,
  isPlaying: c,
  colors: m,
  currentTime: h,
  duration: p,
  shuffle: v,
  repeat: b,
  liked: x,
  lyrics: y,
  queue: w,
  onPlayTrack: j,
  onTogglePlay: N,
  onPrev: E,
  onNext: T,
  onSeek: V,
  onToggleShuffle: L,
  onToggleRepeat: Y,
  onToggleLike: Q,
  onOpenSettings: X,
  onExitTv: W,
}) {
  var gt;
  const [Z, G] = R.useState('home'),
    [nt, J] = R.useState(''),
    [st, pt] = R.useState(!1),
    [wt, Vt] = R.useState([]),
    ct = [...l, ...o].slice(0, 6),
    F = [
      ...i,
      ...(l.length ? [{ id: 'tv-recent', title: 'Jump Back In', layout: 'grid', items: l }] : []),
      ...(o.length
        ? [{ id: 'tv-offline', title: 'Offline Library', layout: 'grid', items: o }]
        : []),
    ],
    H = r || ((gt = F[0]) == null ? void 0 : gt.items[0]) || l[0] || null,
    K = async () => {
      if (nt.trim()) {
        pt(!0);
        try {
          const tt = await St(`/api/v1/search?q=${encodeURIComponent(nt)}`);
          Vt(
            Array.isArray(tt.items) && tt.items.length
              ? tt.items
              : (tt.results || []).flatMap((Kt) => (Array.isArray(Kt.result) ? Kt.result : []))
          );
        } catch {
          Vt([]);
        } finally {
          pt(!1);
        }
      }
    },
    ft = [
      { id: 'home', label: 'Home', icon: f.jsx(Zd, { className: 'h-5 w-5' }) },
      { id: 'search', label: 'Search', icon: f.jsx(lu, { className: 'h-5 w-5' }) },
      { id: 'library', label: 'Your Library', icon: f.jsx(Kd, { className: 'h-5 w-5' }) },
      { id: 'now_playing', label: 'Now Playing', icon: f.jsx(XN, { className: 'h-5 w-5' }) },
      { id: 'settings', label: 'Settings', icon: f.jsx(Ws, { className: 'h-5 w-5' }) },
      { id: 'exit', label: 'Mobile UI', icon: f.jsx(JN, { className: 'h-5 w-5' }) },
    ],
    $ =
      Z !== 'now_playing'
        ? f.jsx('div', {
            className: 'fixed right-6 bottom-5 left-28 z-30',
            children: f.jsxs('button', {
              'data-tv-focusable': 'true',
              onClick: () => G('now_playing'),
              className:
                'tv-focus glass-pill flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left',
              children: [
                f.jsxs('div', {
                  className: 'flex min-w-0 items-center gap-3.5',
                  children: [
                    f.jsx('img', {
                      src: (r == null ? void 0 : r.artwork) || `${De}/icon.png`,
                      alt: '',
                      className: 'h-12 w-12 shrink-0 rounded-xl object-cover',
                    }),
                    f.jsxs('div', {
                      className: 'min-w-0',
                      children: [
                        f.jsx('div', {
                          className: 'truncate text-base font-bold',
                          children: (r == null ? void 0 : r.title) || 'Revera Media Hub TV',
                        }),
                        f.jsx('div', {
                          className: 'truncate text-xs text-white/60',
                          children:
                            (r == null ? void 0 : r.artist) ||
                            'Press OK to open Now Playing · Use D-Pad to browse',
                        }),
                      ],
                    }),
                  ],
                }),
                f.jsxs('div', {
                  className: 'flex items-center gap-2',
                  children: [
                    f.jsx('span', {
                      className: 'rounded-full bg-white/10 p-2.5',
                      onClick: (tt) => {
                        (tt.stopPropagation(), E());
                      },
                      children: f.jsx(yu, { className: 'h-4 w-4' }),
                    }),
                    f.jsx('span', {
                      className: 'rounded-full bg-[#1ed760] p-3 text-black',
                      onClick: (tt) => {
                        (tt.stopPropagation(), N());
                      },
                      children: c
                        ? f.jsx(pu, { className: 'h-4 w-4' })
                        : f.jsx(zi, { className: 'h-4 w-4 fill-current' }),
                    }),
                    f.jsx('span', {
                      className: 'rounded-full bg-white/10 p-2.5',
                      onClick: (tt) => {
                        (tt.stopPropagation(), T());
                      },
                      children: f.jsx(gu, { className: 'h-4 w-4' }),
                    }),
                  ],
                }),
              ],
            }),
          })
        : null;
  return f.jsxs('div', {
    className: 'relative min-h-screen bg-[#07070b]',
    children: [
      f.jsx(xu, { colors: m, amoled: !1 }),
      f.jsx(o4, {
        items: ft,
        activeId: Z,
        title: 'Revera TV',
        onSelect: (tt) => {
          tt === 'exit' ? W() : tt === 'settings' ? X() : G(tt);
        },
        onBack: () => (Z !== 'home' ? G('home') : void 0),
        onMediaToggle: N,
        onMediaNext: T,
        onMediaPrev: E,
        bottomBar: $,
        children: f.jsx(lo, {
          mode: 'wait',
          children: f.jsx(
            Gt.div,
            {
              initial: { opacity: 0, y: 12 },
              animate: { opacity: 1, y: 0 },
              exit: { opacity: 0, y: -8 },
              transition: { duration: 0.2 },
              children:
                Z === 'now_playing'
                  ? f.jsx(x4, {
                      track: r,
                      isPlaying: c,
                      colors: m,
                      currentTime: h,
                      duration: p,
                      shuffle: v,
                      repeat: b,
                      liked: x,
                      lyrics: y,
                      queue: w,
                      onBack: () => G('home'),
                      onTogglePlay: N,
                      onPrev: E,
                      onNext: T,
                      onSeek: V,
                      onToggleShuffle: L,
                      onToggleRepeat: Y,
                      onToggleLike: Q,
                      onSelectTrack: j,
                    })
                  : Z === 'search'
                    ? f.jsxs('div', {
                        className: 'space-y-6',
                        children: [
                          f.jsx('h1', {
                            className: 'text-3xl font-bold tracking-tight',
                            children: 'Search',
                          }),
                          f.jsxs('div', {
                            className: 'flex gap-3',
                            children: [
                              f.jsx('input', {
                                'data-tv-focusable': 'true',
                                value: nt,
                                onChange: (tt) => J(tt.target.value),
                                onKeyDown: (tt) => tt.key === 'Enter' && void K(),
                                placeholder: 'Search tracks, artists, or albums...',
                                className:
                                  'tv-focus flex-1 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-3.5 text-base text-white outline-none placeholder:text-white/40',
                              }),
                              f.jsxs('button', {
                                'data-tv-focusable': 'true',
                                onClick: () => void K(),
                                className:
                                  'tv-focus flex items-center gap-2 rounded-2xl bg-[#1ed760] px-7 py-3.5 text-base font-bold text-black',
                                children: [
                                  st && f.jsx(ga, { className: 'h-4 w-4 animate-spin' }),
                                  ' Search',
                                ],
                              }),
                            ],
                          }),
                          f.jsx('div', {
                            className: 'grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4',
                            children: wt.map((tt, Kt) =>
                              f.jsxs(
                                'button',
                                {
                                  'data-tv-focusable': 'true',
                                  onClick: () => {
                                    (j(tt), G('now_playing'));
                                  },
                                  className:
                                    'tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                  children: [
                                    f.jsx('div', {
                                      className:
                                        'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                      children: tt.artwork
                                        ? f.jsx('img', {
                                            src: tt.artwork,
                                            alt: '',
                                            className: 'h-full w-full object-cover',
                                          })
                                        : f.jsx('div', {
                                            className: 'grid h-full w-full place-items-center',
                                            children: f.jsx(Mi, {
                                              className: 'h-10 w-10 text-white/40',
                                            }),
                                          }),
                                    }),
                                    f.jsx('div', {
                                      className: 'truncate text-sm font-bold',
                                      children: tt.title,
                                    }),
                                    f.jsx('div', {
                                      className: 'truncate text-xs text-white/55',
                                      children: tt.artist,
                                    }),
                                  ],
                                },
                                `${tt.title}-${Kt}`
                              )
                            ),
                          }),
                        ],
                      })
                    : Z === 'library'
                      ? f.jsxs('div', {
                          className: 'space-y-6',
                          children: [
                            f.jsx('h1', {
                              className: 'text-3xl font-bold tracking-tight',
                              children: 'Your Library',
                            }),
                            f.jsx('div', {
                              className: 'grid grid-cols-2 gap-4 lg:grid-cols-4',
                              children: [...o, ...l].map((tt, Kt) =>
                                f.jsxs(
                                  'button',
                                  {
                                    'data-tv-focusable': 'true',
                                    onClick: () => {
                                      (j(tt), G('now_playing'));
                                    },
                                    className:
                                      'tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                    children: [
                                      f.jsx('div', {
                                        className:
                                          'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                        children: tt.artwork
                                          ? f.jsx('img', {
                                              src: tt.artwork,
                                              alt: '',
                                              className: 'h-full w-full object-cover',
                                            })
                                          : f.jsx('div', {
                                              className: 'grid h-full w-full place-items-center',
                                              children: f.jsx(Mi, {
                                                className: 'h-10 w-10 text-white/40',
                                              }),
                                            }),
                                      }),
                                      f.jsx('div', {
                                        className: 'truncate text-sm font-bold',
                                        children: tt.title,
                                      }),
                                      f.jsx('div', {
                                        className: 'truncate text-xs text-white/55',
                                        children: tt.artist,
                                      }),
                                    ],
                                  },
                                  `lib-${Kt}`
                                )
                              ),
                            }),
                          ],
                        })
                      : f.jsxs('div', {
                          className: 'space-y-8 pb-24',
                          children: [
                            H &&
                              f.jsxs('div', {
                                className:
                                  'glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 md:flex-row md:items-center',
                                children: [
                                  f.jsxs('div', {
                                    className: 'flex items-center gap-5',
                                    children: [
                                      f.jsx('img', {
                                        src: H.artwork || `${De}/icon.png`,
                                        alt: H.title,
                                        className:
                                          'h-24 w-24 shrink-0 rounded-2xl object-cover shadow-2xl',
                                      }),
                                      f.jsxs('div', {
                                        className: 'min-w-0',
                                        children: [
                                          f.jsx('div', {
                                            className:
                                              'text-xs font-bold uppercase tracking-wider text-[#1ed760]',
                                            children: r ? 'Now Playing' : 'Featured',
                                          }),
                                          f.jsx('div', {
                                            className: 'truncate text-2xl font-bold',
                                            children: H.title,
                                          }),
                                          f.jsx('div', {
                                            className: 'truncate text-sm text-white/60',
                                            children: H.artist,
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                  f.jsxs('button', {
                                    'data-tv-focusable': 'true',
                                    onClick: () => {
                                      (j(H), G('now_playing'));
                                    },
                                    className:
                                      'tv-focus flex shrink-0 items-center gap-2 rounded-full bg-[#1ed760] px-6 py-3 text-sm font-bold text-black',
                                    children: [
                                      f.jsx(zi, { className: 'h-4 w-4 fill-current' }),
                                      ' Play Now',
                                    ],
                                  }),
                                ],
                              }),
                            ct.length > 0 &&
                              f.jsx('div', {
                                className: 'grid grid-cols-3 gap-3',
                                children: ct.map((tt, Kt) =>
                                  f.jsxs(
                                    'button',
                                    {
                                      'data-tv-focusable': 'true',
                                      onClick: () => {
                                        (j(tt), G('now_playing'));
                                      },
                                      className:
                                        'tv-focus flex items-center gap-3 overflow-hidden rounded-2xl bg-white/[0.08] pr-3 text-left hover:bg-white/[0.14]',
                                      children: [
                                        f.jsx('img', {
                                          src: tt.artwork || `${De}/icon.png`,
                                          alt: '',
                                          className: 'h-14 w-14 shrink-0 object-cover',
                                        }),
                                        f.jsxs('div', {
                                          className: 'min-w-0',
                                          children: [
                                            f.jsx('div', {
                                              className: 'truncate text-sm font-bold',
                                              children: tt.title,
                                            }),
                                            f.jsx('div', {
                                              className: 'truncate text-xs text-white/55',
                                              children: tt.artist,
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                    `tv-sd-${Kt}`
                                  )
                                ),
                              }),
                            F.length === 0
                              ? f.jsx('div', {
                                  className: 'grid grid-cols-3 gap-4',
                                  children: [
                                    {
                                      title: 'Open Search',
                                      sub: 'Find songs across installed plugins',
                                      go: 'search',
                                    },
                                    {
                                      title: 'Your Library',
                                      sub: 'Offline & recently played tracks',
                                      go: 'library',
                                    },
                                    {
                                      title: 'Now Playing',
                                      sub: 'Lyrics, Queue & Cast devices',
                                      go: 'now_playing',
                                    },
                                  ].map((tt) =>
                                    f.jsxs(
                                      'button',
                                      {
                                        'data-tv-focusable': 'true',
                                        onClick: () => G(tt.go),
                                        className:
                                          'tv-focus rounded-2xl bg-white/[0.06] p-5 text-left hover:bg-white/[0.12]',
                                        children: [
                                          f.jsx('div', {
                                            className:
                                              'mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#1ed760]/15 text-[#1ed760]',
                                            children: f.jsx(Mi, { className: 'h-6 w-6' }),
                                          }),
                                          f.jsx('div', {
                                            className: 'text-base font-bold',
                                            children: tt.title,
                                          }),
                                          f.jsx('div', {
                                            className: 'mt-1 text-xs text-white/55',
                                            children: tt.sub,
                                          }),
                                        ],
                                      },
                                      tt.title
                                    )
                                  ),
                                })
                              : F.map((tt) =>
                                  f.jsx(
                                    yx,
                                    {
                                      title: tt.title,
                                      children: tt.items.map((Kt, C) =>
                                        f.jsxs(
                                          'button',
                                          {
                                            'data-tv-focusable': 'true',
                                            onClick: () => {
                                              (j(Kt), G('now_playing'));
                                            },
                                            className:
                                              'tv-focus w-44 shrink-0 rounded-2xl bg-white/[0.05] p-3 text-left hover:bg-white/[0.12]',
                                            children: [
                                              f.jsx('div', {
                                                className:
                                                  'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                                children: Kt.artwork
                                                  ? f.jsx('img', {
                                                      src: Kt.artwork,
                                                      alt: '',
                                                      className: 'h-full w-full object-cover',
                                                    })
                                                  : f.jsx('div', {
                                                      className:
                                                        'grid h-full w-full place-items-center',
                                                      children: f.jsx(Mi, {
                                                        className: 'h-10 w-10 text-white/40',
                                                      }),
                                                    }),
                                              }),
                                              f.jsx('div', {
                                                className: 'truncate text-sm font-bold',
                                                children: Kt.title,
                                              }),
                                              f.jsx('div', {
                                                className: 'truncate text-xs text-white/55',
                                                children: Kt.artist,
                                              }),
                                            ],
                                          },
                                          `${tt.id}-${C}`
                                        )
                                      ),
                                    },
                                    tt.id
                                  )
                                ),
                          ],
                        }),
            },
            Z
          ),
        }),
      }),
    ],
  });
}
const xv = {
  audio_format: 'flac',
  audio_bitrate: '320k',
  crossfade_s: 4,
  amoled_mode: !1,
  accent_color: '#1ed760',
  builtin_fallback: !0,
  normalize_volume: !0,
};
function w4() {
  const i =
      window.location.pathname.endsWith('/tv') ||
      window.location.pathname.endsWith('/cast-receiver'),
    [l, o] = R.useState(i),
    [r, c] = R.useState('home'),
    [m, h] = R.useState(!0),
    [p, v] = R.useState([]),
    [b, x] = R.useState([]),
    [y, w] = R.useState([]),
    [j, N] = R.useState([]),
    [E, T] = R.useState([]),
    [V, L] = R.useState([]),
    [Y, Q] = R.useState({}),
    [X, W] = R.useState(null),
    [Z, G] = R.useState(''),
    [nt, J] = R.useState(!1),
    [st, pt] = R.useState([]),
    [wt, Vt] = R.useState([]),
    [ct, F] = R.useState(null),
    [H, K] = R.useState(!1),
    [ft, $] = R.useState(0),
    [gt, tt] = R.useState(0),
    [Kt, C] = R.useState(1),
    [P, rt] = R.useState(!1),
    [ot, At] = R.useState(!1),
    [Et, Dt] = R.useState(!1),
    [lt, ht] = R.useState(!1),
    [Sn, Fn] = R.useState(!1),
    [$n, we] = R.useState(!1),
    [$t, Bt] = R.useState(xv),
    [Ge, $a] = R.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [Tn, Vi] = R.useState([]),
    [Ui, xa] = R.useState([]),
    [Hl, Li] = R.useState([]),
    [Nn, Bi] = R.useState(null),
    [rn, kl] = R.useState([]),
    [ql, bu] = R.useState([]),
    [oo, Yl] = R.useState(''),
    [Rt, Gl] = R.useState(null),
    [wu, Hi] = R.useState(!1),
    [_e, ki] = R.useState(!1),
    [un, qi] = R.useState(null),
    [Ia, ro] = R.useState(''),
    le = R.useRef(null),
    pe = R.useCallback((B) => {
      (ro(B), window.setTimeout(() => ro(''), 3200));
    }, []),
    Ve = R.useCallback(async () => {
      try {
        const B = await St('/api/v1/auth/me');
        if ((Gl(B), !B.authenticated)) {
          (Hi(!0), h(!1));
          return;
        }
        Hi(!1);
        const [vt, Ut, Pt, Re, Qe] = await Promise.all([
          St('/api/v1/status'),
          St('/api/v1/library/home'),
          St('/api/v1/extensions').catch(() => ({
            extensions: [],
            available_extensions: [],
            repos: [],
          })),
          St('/api/v1/history/recent').catch(() => ({ items: [], liked: [] })),
          St('/api/v1/settings').catch(() => ({ prefs: xv })),
        ]);
        (Q(vt.capabilities || {}),
          v(Ut.shelves || []),
          Ut.ui_look && W(Ut.ui_look),
          N(Pt.extensions || []),
          T(Pt.available_extensions || []),
          L(Pt.repos || []),
          x(Re.items || []),
          w(Re.liked || []),
          Qe.prefs && Bt(Qe.prefs));
        const Se = await n4();
        kl(Se.map((ta) => ({ title: ta.name, artist: 'Offline OPFS' })));
      } catch {
      } finally {
        h(!1);
      }
    }, []);
  (R.useEffect(() => {
    Ve();
    const B = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      vt = new WebSocket(`${B}//${window.location.host}${De}/ws`);
    return (
      (vt.onmessage = (Ut) => {
        try {
          const Pt = JSON.parse(Ut.data);
          (Pt.event === 'extensions_changed' ||
            Pt.event === 'extensions_updated' ||
            Pt.event === 'pass_received') &&
            Ve();
        } catch {}
      }),
      () => vt.close()
    );
  }, [Ve]),
    R.useEffect(() => {
      ct != null && ct.artwork && t4(ct.artwork).then($a);
    }, [ct]),
    R.useEffect(() => {
      le.current && (le.current.volume = Kt);
    }, [Kt]),
    R.useEffect(() => {
      var B;
      (B = X == null ? void 0 : X.colors) != null &&
        B.accent &&
        document.documentElement.style.setProperty('--revera-accent', X.colors.accent);
    }, [X]),
    R.useEffect(() => {
      if (!(Rt != null && Rt.authenticated) || wt.length === 0) return;
      const B = window.setTimeout(() => {
        St('/api/v1/user/queue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(wt),
        }).catch(() => {});
      }, 600);
      return () => window.clearTimeout(B);
    }, [wt, Rt == null ? void 0 : Rt.authenticated]));
  const Xe = async (B) => {
      var vt, Ut, Pt, Re, Qe, Se, ta, _n;
      (F(B),
        $(0),
        tt(B.duration_s || 0),
        Dt(!1),
        wt.some((ae) => ae.title === B.title && ae.artist === B.artist) || Vt((ae) => [...ae, B]));
      try {
        let ae = B.objectUrl || '';
        if (!ae) {
          const ea = await St('/api/v1/resolve/audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: B.title, artist: B.artist, uri: B.uri }),
          });
          ((ae =
            ((Ut = (vt = ea.source) == null ? void 0 : vt.result) == null ? void 0 : Ut.url) || ''),
            ae &&
              F((se) => {
                var oe;
                return (
                  se && {
                    ...se,
                    streamUrl: ae,
                    provider:
                      se.provider || ((oe = ea.source) == null ? void 0 : oe.extension_name),
                  }
                );
              }));
        }
        (ae && le.current
          ? ((le.current.src = ae), await le.current.play(), K(!0))
          : ae || pe('No audio-source plugin resolved this track'),
          'mediaSession' in navigator &&
            (navigator.mediaSession.metadata = new MediaMetadata({
              title: B.title,
              artist: B.artist,
              artwork: B.artwork ? [{ src: B.artwork }] : [],
            })));
        const [Xl, Ql] = await Promise.all([
            St('/api/v1/resolve/lyrics', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title: B.title, artist: B.artist }),
            }).catch(() => ({ lyrics: [], romanization: [] })),
            St('/api/v1/resolve/trackinfo', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title: B.title, artist: B.artist, uri: B.uri }),
            }).catch(() => ({ trackinfo: [] })),
          ]),
          Zl =
            ((Qe =
              (Re =
                (Pt = Xl.lyrics) == null
                  ? void 0
                  : Pt.find((ea) => {
                      var se;
                      return Array.isArray((se = ea.result) == null ? void 0 : se.lines);
                    })) == null
                ? void 0
                : Re.result) == null
              ? void 0
              : Qe.lines) || [],
          fo =
            ((_n =
              (ta =
                (Se = Xl.romanization) == null
                  ? void 0
                  : Se.find((ea) => {
                      var se;
                      return Array.isArray((se = ea.result) == null ? void 0 : se.lines);
                    })) == null
                ? void 0
                : ta.result) == null
              ? void 0
              : _n.lines) || [];
        (Vi(Zl), xa(fo), Li(Ql.trackinfo || []));
      } catch (ae) {
        pe(ae.message);
      }
    },
    Ue = async (B) => {
      var Ut, Pt, Re, Qe, Se, ta;
      const vt = String(B.uri || '');
      if (vt && (vt.includes(':album:') || vt.includes(':playlist:') || vt.includes(':artist:')))
        try {
          const _n = await St('/api/v1/extensions/tap', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(B),
            }),
            ae =
              ((Pt = (Ut = _n.result) == null ? void 0 : Ut.result) == null ? void 0 : Pt.items) ||
              ((Qe = (Re = _n.result) == null ? void 0 : Re.result) == null ? void 0 : Qe.tracks);
          if (_n.handled && Array.isArray(ae) && ae.length > 0) {
            Bi({
              title:
                ((ta = (Se = _n.result) == null ? void 0 : Se.result) == null
                  ? void 0
                  : ta.title) || B.title,
              items: ae,
            });
            return;
          }
        } catch {}
      await Xe(B);
    },
    cn = () => {
      le.current && (H ? (le.current.pause(), K(!1)) : (le.current.play(), K(!0)));
    },
    Oe = (B) => {
      le.current && ((le.current.currentTime = B), $(B));
    },
    In = (B) => {
      if (!wt.length) return;
      if (P && wt.length > 1) {
        const Pt = Math.floor(Math.random() * wt.length);
        Xe(wt[Pt]);
        return;
      }
      const Ut =
        ((ct ? wt.findIndex((Pt) => Pt.title === ct.title && Pt.artist === ct.artist) : -1) +
          B +
          wt.length) %
        wt.length;
      Xe(wt[Ut]);
    },
    uo = async () => {
      if (Z.trim()) {
        J(!0);
        try {
          const B = await St(`/api/v1/search?q=${encodeURIComponent(Z)}`),
            vt =
              Array.isArray(B.items) && B.items.length
                ? B.items
                : (B.results || []).flatMap((Ut) => (Array.isArray(Ut.result) ? Ut.result : []));
          (pt(vt), vt.length === 0 && pe('No results from active search plugins'));
        } catch (B) {
          pe(B.message);
        } finally {
          J(!1);
        }
      }
    },
    co = async () => {
      try {
        const B = await St('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Live Collaborative Session' }),
        });
        (Yl(B.share_url), pe('Collaborative session ready'));
      } catch (B) {
        pe(B.message);
      }
    },
    Wa = async (B) => {
      const vt = { ...$t, ...B };
      Bt(vt);
      try {
        (await St('/api/v1/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(B),
        }),
          pe('Settings saved'));
      } catch (Ut) {
        pe(Ut.message);
      }
    },
    ti = async () => {
      const B = !Et;
      (Dt(B),
        ct &&
          (await St(`/api/v1/user/like?liked=${B}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ct),
          }).catch(() => {})));
    },
    ei = f.jsx('audio', {
      ref: le,
      'x-webkit-airplay': 'allow',
      onTimeUpdate: () => {
        var B;
        return $(((B = le.current) == null ? void 0 : B.currentTime) || 0);
      },
      onLoadedMetadata: () => {
        var B;
        return tt(
          ((B = le.current) == null ? void 0 : B.duration) ||
            (ct == null ? void 0 : ct.duration_s) ||
            0
        );
      },
      onEnded: () => {
        ot && le.current
          ? ((le.current.currentTime = 0), le.current.play())
          : wt.length > 1
            ? In(1)
            : K(!1);
      },
    });
  if (l)
    return f.jsxs(f.Fragment, {
      children: [
        ei,
        f.jsx(mv, { message: Ia }),
        f.jsx(b4, {
          shelves: p,
          recentTracks: b,
          offlineTracks: rn,
          track: ct,
          isPlaying: H,
          colors: Ge,
          currentTime: ft,
          duration: gt,
          shuffle: P,
          repeat: ot,
          liked: Et,
          lyrics: Tn,
          queue: wt,
          onPlayTrack: Xe,
          onTogglePlay: cn,
          onPrev: () => In(-1),
          onNext: () => In(1),
          onSeek: Oe,
          onToggleShuffle: () => rt((B) => !B),
          onToggleRepeat: () => At((B) => !B),
          onToggleLike: () => void ti(),
          onOpenSettings: () => we(!0),
          onExitTv: () => o(!1),
        }),
        f.jsx(gv, { open: $n, onClose: () => we(!1), prefs: $t, onUpdatePrefs: Wa, onNotify: pe }),
      ],
    });
  const Wn =
    r === 'home'
      ? 'Home'
      : r === 'search'
        ? 'Search'
        : r === 'library'
          ? 'Your Library'
          : 'Extension Store';
  return f.jsxs('div', {
    className: `relative min-h-screen text-white ${$t.amoled_mode ? 'bg-black' : 'bg-[#07070b]'}`,
    children: [
      f.jsx(xu, { colors: Ge, amoled: $t.amoled_mode }),
      ei,
      f.jsx(mv, { message: Ia }),
      f.jsxs('div', {
        className: 'relative z-10 mx-auto flex max-w-7xl',
        children: [
          f.jsxs('aside', {
            className:
              'hidden w-60 shrink-0 flex-col gap-2 border-r border-white/[0.08] p-4 md:sticky md:top-0 md:flex md:h-screen',
            children: [
              f.jsxs('div', {
                className: 'mb-4 flex items-center gap-3 px-2',
                children: [
                  f.jsx('img', {
                    src: `${De}/icon.png`,
                    alt: 'Revera',
                    className: 'h-9 w-9 rounded-xl object-cover',
                  }),
                  f.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      f.jsx('div', {
                        className: 'truncate text-sm font-bold',
                        children: 'Revera Hub',
                      }),
                      f.jsx('div', {
                        className: 'truncate text-[11px] text-white/50',
                        children: (Rt == null ? void 0 : Rt.display_name) || 'Home Assistant',
                      }),
                    ],
                  }),
                ],
              }),
              [
                ['home', 'Home', Zd],
                ['search', 'Search', lu],
                ['library', 'Your Library', Kd],
                ['store', 'Extension Store', vu],
              ].map(([B, vt, Ut]) =>
                f.jsxs(
                  'button',
                  {
                    onClick: () => c(B),
                    className: `revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${r === B ? 'bg-white text-black' : 'text-white/75 hover:bg-white/[0.08] hover:text-white'}`,
                    children: [f.jsx(Ut, { className: 'h-4 w-4' }), ' ', vt],
                  },
                  B
                )
              ),
              f.jsxs('div', {
                className: 'mt-auto space-y-1.5 border-t border-white/[0.08] pt-3',
                children: [
                  f.jsxs('button', {
                    onClick: () => we(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(Ws, { className: 'h-4 w-4' }), ' Settings'],
                  }),
                  f.jsxs('button', {
                    onClick: () => Fn(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(Pa, { className: 'h-4 w-4' }), ' Cast / AirPlay'],
                  }),
                  f.jsxs('button', {
                    onClick: () => void co(),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(mx, { className: 'h-4 w-4' }), ' Group Session'],
                  }),
                  f.jsxs('button', {
                    onClick: () => o(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(Ah, { className: 'h-4 w-4' }), ' TV / Cast UI'],
                  }),
                ],
              }),
            ],
          }),
          f.jsxs('main', {
            className: 'min-h-screen flex-1 px-4 pt-4 pb-40 md:px-8 md:pt-6 md:pb-28',
            children: [
              f.jsxs('header', {
                className: 'mb-4 flex items-center justify-between',
                children: [
                  f.jsx('h1', { className: 'text-[26px] font-bold tracking-tight', children: Wn }),
                  f.jsxs('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      f.jsx('button', {
                        onClick: () => Fn(!0),
                        title: 'Cast / AirPlay',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: f.jsx(Pa, { className: 'h-5 w-5' }),
                      }),
                      f.jsx('button', {
                        onClick: () => we(!0),
                        title: 'Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: f.jsx(Ws, { className: 'h-5 w-5' }),
                      }),
                      f.jsxs('button', {
                        onClick: () => ki(!0),
                        title: 'Status & Alerts',
                        className:
                          'relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: [
                          f.jsx(MN, { className: 'h-5 w-5' }),
                          f.jsx('span', {
                            className: 'absolute top-2 right-2 h-2 w-2 rounded-full bg-[#1ed760]',
                          }),
                        ],
                      }),
                      f.jsx('button', {
                        onClick: () => ki(!0),
                        title: 'Account & Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full bg-[#f43f72] text-sm font-bold text-black shadow-md transition-transform active:scale-95',
                        children:
                          Rt != null && Rt.avatar_url
                            ? f.jsx('img', {
                                src: Rt.avatar_url,
                                alt: '',
                                className: 'h-9 w-9 rounded-full object-cover',
                              })
                            : ((Rt == null ? void 0 : Rt.display_name) || 'R')
                                .slice(0, 1)
                                .toUpperCase(),
                      }),
                    ],
                  }),
                ],
              }),
              f.jsx(lo, {
                mode: 'wait',
                children: f.jsxs(
                  Gt.div,
                  {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    exit: { opacity: 0, y: -8 },
                    transition: { duration: 0.18 },
                    children: [
                      r === 'home' &&
                        f.jsx(c4, {
                          loading: m,
                          shelves: p,
                          recentTracks: b,
                          offlineTracks: rn,
                          onPlayTrack: (B) => void Ue(B),
                          onOpenStore: () => c('store'),
                          onOpenSearch: () => c('search'),
                        }),
                      r === 'search' &&
                        f.jsxs('div', {
                          className: 'space-y-4',
                          children: [
                            f.jsxs('div', {
                              className: 'flex gap-2',
                              children: [
                                f.jsx('input', {
                                  value: Z,
                                  onChange: (B) => G(B.target.value),
                                  onKeyDown: (B) => B.key === 'Enter' && void uo(),
                                  placeholder: 'Songs, artists, podcasts...',
                                  className:
                                    'flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[#1ed760]',
                                }),
                                f.jsxs('button', {
                                  onClick: () => void uo(),
                                  disabled: nt,
                                  className:
                                    'flex items-center gap-2 rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black disabled:opacity-60',
                                  children: [
                                    nt && f.jsx(ga, { className: 'h-4 w-4 animate-spin' }),
                                    ' Search',
                                  ],
                                }),
                              ],
                            }),
                            f.jsx('div', {
                              className: 'space-y-2',
                              children: st.map((B, vt) =>
                                f.jsxs(
                                  'div',
                                  {
                                    className:
                                      'flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5 transition hover:bg-white/[0.09]',
                                    children: [
                                      f.jsxs('button', {
                                        onClick: () => void Xe(B),
                                        className:
                                          'flex min-w-0 flex-1 items-center gap-3 text-left',
                                        children: [
                                          f.jsx('img', {
                                            src: B.artwork || `${De}/icon.png`,
                                            alt: '',
                                            className: 'h-11 w-11 shrink-0 rounded-xl object-cover',
                                          }),
                                          f.jsxs('div', {
                                            className: 'min-w-0',
                                            children: [
                                              f.jsx('div', {
                                                className: 'truncate text-sm font-semibold',
                                                children: B.title,
                                              }),
                                              f.jsxs('div', {
                                                className: 'truncate text-xs text-white/55',
                                                children: [
                                                  B.artist,
                                                  B.provider ? ` · ${B.provider}` : '',
                                                ],
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                      f.jsxs('div', {
                                        className: 'flex shrink-0 items-center gap-1.5',
                                        children: [
                                          f.jsx('button', {
                                            onClick: () => {
                                              (Vt((Ut) => [...Ut, B]), pe('Added to queue'));
                                            },
                                            title: 'Add to Queue',
                                            className:
                                              'rounded-full bg-white/10 p-2 text-white/80 hover:bg-white/15',
                                            children: f.jsx(cx, { className: 'h-3.5 w-3.5' }),
                                          }),
                                          f.jsx('button', {
                                            onClick: () => void e4(B).then(() => void Ve()),
                                            className:
                                              'rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15',
                                            children: 'Save Offline',
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  `${B.title}-${vt}`
                                )
                              ),
                            }),
                          ],
                        }),
                      r === 'library' &&
                        f.jsx(h4, {
                          offlineTracks: rn,
                          localTracks: ql,
                          recentTracks: b,
                          likedTracks: y,
                          onPlayTrack: Xe,
                          onDeleteOffline: async (B) => {
                            (await a4(B), pe('Deleted offline track'), await Ve());
                          },
                          onPickLocalFolder: (B) => {
                            B &&
                              bu(
                                Array.from(B)
                                  .filter((vt) => vt.type.startsWith('audio/'))
                                  .map((vt) => ({
                                    title: vt.name,
                                    artist: 'Local File',
                                    objectUrl: URL.createObjectURL(vt),
                                  }))
                              );
                          },
                          onOpenStore: () => c('store'),
                        }),
                      r === 'store' &&
                        f.jsx(y4, {
                          extensions: j,
                          availableExtensions: E,
                          repos: V,
                          onRefresh: () => void Ve(),
                          onAddRepo: async (B) => {
                            (await St('/api/v1/extensions/repos', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ url: B }),
                            }),
                              await Ve());
                          },
                          onUploadZip: async (B) => {
                            const vt = new FormData();
                            (vt.append('file', B),
                              await fetch(`${De}/api/v1/extensions/upload`, {
                                method: 'POST',
                                body: vt,
                              }),
                              await Ve());
                          },
                          onInstallExtension: async (B) => {
                            (await St('/api/v1/extensions/install', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ id: B }),
                            }),
                              pe(`Installed ${B}`),
                              await Ve());
                          },
                          onToggleExtension: async (B, vt) => {
                            (await St(`/api/v1/extensions/${B}/toggle?enabled=${vt}`, {
                              method: 'POST',
                            }),
                              await Ve());
                          },
                          onApproveUpdate: async (B) => {
                            (await St(`/api/v1/extensions/${B}/approve-update`, { method: 'POST' }),
                              await Ve());
                          },
                          onMoveExtension: async (B, vt) => {
                            const Ut = j.findIndex((Se) => Se.id === B),
                              Pt = Ut + vt;
                            if (Ut < 0 || Pt < 0 || Pt >= j.length) return;
                            const Re = [...j],
                              [Qe] = Re.splice(Ut, 1);
                            (Re.splice(Pt, 0, Qe),
                              N(Re),
                              await St('/api/v1/extensions/priority', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  area: 'audio-source',
                                  ordered_ids: Re.map((Se) => Se.id),
                                }),
                              }),
                              pe('Extension priority updated'));
                          },
                        }),
                    ],
                  },
                  r
                ),
              }),
            ],
          }),
        ],
      }),
      ct &&
        f.jsx('div', {
          className: 'fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96',
          style: { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' },
          children: f.jsxs('div', {
            className:
              'glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5',
            children: [
              f.jsxs('button', {
                onClick: () => ht(!0),
                className: 'flex min-w-0 flex-1 items-center gap-3 text-left',
                children: [
                  f.jsx('img', {
                    src: ct.artwork || `${De}/icon.png`,
                    alt: '',
                    className: 'h-10 w-10 shrink-0 rounded-xl object-cover',
                  }),
                  f.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      f.jsx('div', {
                        className: 'truncate text-sm font-semibold',
                        children: ct.title,
                      }),
                      f.jsx('div', {
                        className: 'truncate text-xs text-white/55',
                        children: ct.artist,
                      }),
                    ],
                  }),
                ],
              }),
              f.jsxs('div', {
                className: 'flex items-center gap-1',
                children: [
                  f.jsx('button', {
                    onClick: () => In(-1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: f.jsx(yu, { className: 'h-4 w-4' }),
                  }),
                  f.jsx('button', {
                    onClick: cn,
                    className: 'grid h-9 w-9 place-items-center rounded-full bg-white text-black',
                    children: H
                      ? f.jsx(pu, { className: 'h-4 w-4' })
                      : f.jsx(zi, { className: 'h-4 w-4 fill-current' }),
                  }),
                  f.jsx('button', {
                    onClick: () => In(1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: f.jsx(gu, { className: 'h-4 w-4' }),
                  }),
                  f.jsx('button', {
                    onClick: () => Fn(!0),
                    className: 'hidden p-2 text-white/65 hover:text-white sm:block',
                    children: f.jsx(Pa, { className: 'h-4 w-4' }),
                  }),
                  f.jsx('button', {
                    onClick: () => ht(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: f.jsx(qN, { className: 'h-3.5 w-3.5' }),
                  }),
                ],
              }),
            ],
          }),
        }),
      f.jsx(i4, {
        className: 'md:hidden',
        tabs: [
          { id: 'home', label: 'Home', icon: f.jsx(Zd, { className: 'h-5 w-5' }) },
          {
            id: 'library',
            label: 'Your Library',
            icon: f.jsx(Kd, { className: 'h-5 w-5' }),
            activeMatch: r === 'library' || r === 'store',
          },
        ],
        activeTab: r,
        onSelect: (B) => c(B),
        actionButton: {
          ariaLabel: 'Search',
          icon: f.jsx(lu, { className: 'h-5 w-5' }),
          active: r === 'search',
          onClick: () => c('search'),
        },
      }),
      f.jsx(m4, {
        open: wu,
        guestEnabled: !!(Rt != null && Rt.public_guest_mode_enabled),
        isAuthenticated: !!(Rt != null && Rt.authenticated),
        oidc: Rt == null ? void 0 : Rt.oidc,
        onClose: Rt != null && Rt.authenticated ? () => Hi(!1) : void 0,
        onAuthenticated: Ve,
        onShowPassQr: async () => {
          const B = await St('/api/v1/pass/qr');
          qi(B);
        },
      }),
      f.jsx(v4, {
        open: _e,
        user: Rt,
        capabilities: Y,
        sessionUrl: oo,
        onClose: () => ki(!1),
        onOpenLogin: () => Hi(!0),
        onOpenStore: () => c('store'),
        onOpenSettings: () => we(!0),
        onOpenTv: () => o(!0),
        onOpenPassQr: async () => {
          const B = await St('/api/v1/pass/qr');
          qi(B);
        },
        onCreateSession: co,
        onLogout: async () => {
          (await St('/api/v1/auth/logout', { method: 'POST' }), ki(!1), await Ve());
        },
      }),
      f.jsx(eo, {
        open: !!un,
        onClose: () => qi(null),
        title: f.jsxs('span', {
          className: 'flex items-center gap-2',
          children: [f.jsx(Th, { className: 'h-4 w-4 text-[#1ed760]' }), ' Revera PassSender'],
        }),
        subtitle: 'Scan in the Revera Android app to transfer cookies & extensions',
        maxWidthClass: 'max-w-sm',
        children: f.jsxs('div', {
          className: 'space-y-4 text-center',
          children: [
            un != null && un.qr_png_base64
              ? f.jsx('div', {
                  className: 'mx-auto inline-block rounded-2xl bg-white p-3 shadow-xl',
                  children: f.jsx('img', {
                    src: `data:image/png;base64,${un.qr_png_base64}`,
                    alt: 'Revera PassSender QR Code',
                    className: 'h-52 w-52 object-contain',
                  }),
                })
              : f.jsx('div', {
                  className: 'rounded-2xl bg-white/5 py-10 text-xs text-white/55',
                  children: 'QR generation unavailable',
                }),
            (un == null ? void 0 : un.invite_uri) &&
              f.jsxs('button', {
                type: 'button',
                onClick: () => {
                  (navigator.clipboard.writeText(un.invite_uri || ''), pe('PassSender URI copied'));
                },
                className:
                  'flex w-full items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-white/15',
                children: [f.jsx(wh, { className: 'h-3.5 w-3.5' }), ' Copy Pairing URI'],
              }),
          ],
        }),
      }),
      f.jsx(r4, {
        open: Sn,
        onClose: () => Fn(!1),
        currentTrack: ct,
        audioElement: le.current,
        onOpenTv: () => o(!0),
        onNotify: pe,
      }),
      f.jsx(gv, { open: $n, onClose: () => we(!1), prefs: $t, onUpdatePrefs: Wa, onNotify: pe }),
      f.jsx(eo, {
        open: !!Nn,
        onClose: () => Bi(null),
        title: (Nn == null ? void 0 : Nn.title) || 'Collection',
        children: f.jsx('div', {
          className: 'space-y-2',
          children: ((Nn == null ? void 0 : Nn.items) || []).map((B, vt) =>
            f.jsxs(
              'button',
              {
                onClick: () => {
                  (Bi(null), Xe(B));
                },
                className:
                  'flex w-full items-center gap-3 rounded-2xl bg-white/[0.05] px-3 py-2.5 text-left hover:bg-white/10',
                children: [
                  f.jsx('img', {
                    src: B.artwork || `${De}/icon.png`,
                    alt: '',
                    className: 'h-10 w-10 rounded-xl object-cover',
                  }),
                  f.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      f.jsx('div', {
                        className: 'truncate text-sm font-semibold',
                        children: B.title,
                      }),
                      f.jsx('div', {
                        className: 'truncate text-xs text-white/55',
                        children: B.artist,
                      }),
                    ],
                  }),
                ],
              },
              `${B.title}-${vt}`
            )
          ),
        }),
      }),
      f.jsx(f4, {
        open: lt,
        onClose: () => ht(!1),
        track: ct,
        isPlaying: H,
        colors: Ge,
        amoled: $t.amoled_mode,
        currentTime: ft,
        duration: gt,
        volume: Kt,
        shuffle: P,
        repeat: ot,
        liked: Et,
        onTogglePlay: cn,
        onPrev: () => In(-1),
        onNext: () => In(1),
        onSeek: Oe,
        onVolumeChange: C,
        onToggleShuffle: () => rt((B) => !B),
        onToggleRepeat: () => At((B) => !B),
        onToggleLike: () => void ti(),
        onCast: () => Fn(!0),
        queue: wt,
        onReorderQueue: Vt,
        onSelectTrack: Xe,
        onRemoveQueueItem: (B) => Vt((vt) => vt.filter((Ut, Pt) => Pt !== B)),
        lyricsLines: Tn,
        romanizationLines: Ui,
        trackInfo: Hl,
      }),
    ],
  });
}
cw.createRoot(document.getElementById('root')).render(
  f.jsx(R.StrictMode, { children: f.jsx(w4, {}) })
);
