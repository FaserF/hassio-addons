(function () {
  const l = document.createElement('link').relList;
  if (l && l.supports && l.supports('modulepreload')) return;
  for (const c of document.querySelectorAll('link[rel="modulepreload"]')) o(c);
  new MutationObserver((c) => {
    for (const h of c)
      if (h.type === 'childList')
        for (const d of h.addedNodes) d.tagName === 'LINK' && d.rel === 'modulepreload' && o(d);
  }).observe(document, { childList: !0, subtree: !0 });
  function r(c) {
    const h = {};
    return (
      c.integrity && (h.integrity = c.integrity),
      c.referrerPolicy && (h.referrerPolicy = c.referrerPolicy),
      c.crossOrigin === 'use-credentials'
        ? (h.credentials = 'include')
        : c.crossOrigin === 'anonymous'
          ? (h.credentials = 'omit')
          : (h.credentials = 'same-origin'),
      h
    );
  }
  function o(c) {
    if (c.ep) return;
    c.ep = !0;
    const h = r(c);
    fetch(c.href, h);
  }
})();
var bf = { exports: {} },
  us = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var yy;
function z2() {
  if (yy) return us;
  yy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.fragment');
  function r(o, c, h) {
    var d = null;
    if ((h !== void 0 && (d = '' + h), c.key !== void 0 && (d = '' + c.key), 'key' in c)) {
      h = {};
      for (var p in c) p !== 'key' && (h[p] = c[p]);
    } else h = c;
    return ((c = h.ref), { $$typeof: i, type: o, key: d, ref: c !== void 0 ? c : null, props: h });
  }
  return ((us.Fragment = l), (us.jsx = r), (us.jsxs = r), us);
}
var gy;
function _2() {
  return (gy || ((gy = 1), (bf.exports = z2())), bf.exports);
}
var m = _2(),
  Sf = { exports: {} },
  rt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var vy;
function V2() {
  if (vy) return rt;
  vy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.portal'),
    r = Symbol.for('react.fragment'),
    o = Symbol.for('react.strict_mode'),
    c = Symbol.for('react.profiler'),
    h = Symbol.for('react.consumer'),
    d = Symbol.for('react.context'),
    p = Symbol.for('react.forward_ref'),
    b = Symbol.for('react.suspense'),
    x = Symbol.for('react.memo'),
    g = Symbol.for('react.lazy'),
    y = Symbol.for('react.activity'),
    S = Symbol.for('react.view_transition'),
    w = Symbol.iterator;
  function E(A) {
    return A === null || typeof A != 'object'
      ? null
      : ((A = (w && A[w]) || A['@@iterator']), typeof A == 'function' ? A : null);
  }
  var z = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    R = Object.assign,
    V = {};
  function q(A, k, at) {
    ((this.props = A), (this.context = k), (this.refs = V), (this.updater = at || z));
  }
  ((q.prototype.isReactComponent = {}),
    (q.prototype.setState = function (A, k) {
      if (typeof A != 'object' && typeof A != 'function' && A != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, A, k, 'setState');
    }),
    (q.prototype.forceUpdate = function (A) {
      this.updater.enqueueForceUpdate(this, A, 'forceUpdate');
    }));
  function Y() {}
  Y.prototype = q.prototype;
  function G(A, k, at) {
    ((this.props = A), (this.context = k), (this.refs = V), (this.updater = at || z));
  }
  var Z = (G.prototype = new Y());
  ((Z.constructor = G), R(Z, q.prototype), (Z.isPureReactComponent = !0));
  var K = Array.isArray;
  function X() {}
  var U = { H: null, A: null, T: null, S: null },
    F = Object.prototype.hasOwnProperty;
  function P(A, k, at) {
    var it = at.ref;
    return { $$typeof: i, type: A, key: k, ref: it !== void 0 ? it : null, props: at };
  }
  function mt(A, k) {
    return P(A.type, k, A.props);
  }
  function bt(A) {
    return typeof A == 'object' && A !== null && A.$$typeof === i;
  }
  function Jt(A) {
    var k = { '=': '=0', ':': '=2' };
    return (
      '$' +
      A.replace(/[=:]/g, function (at) {
        return k[at];
      })
    );
  }
  var $t = /\/+/g;
  function Ct(A, k) {
    return typeof A == 'object' && A !== null && A.key != null ? Jt('' + A.key) : k.toString(36);
  }
  function Q(A) {
    switch (A.status) {
      case 'fulfilled':
        return A.value;
      case 'rejected':
        throw A.reason;
      default:
        switch (
          (typeof A.status == 'string'
            ? A.then(X, X)
            : ((A.status = 'pending'),
              A.then(
                function (k) {
                  A.status === 'pending' && ((A.status = 'fulfilled'), (A.value = k));
                },
                function (k) {
                  A.status === 'pending' && ((A.status = 'rejected'), (A.reason = k));
                }
              )),
          A.status)
        ) {
          case 'fulfilled':
            return A.value;
          case 'rejected':
            throw A.reason;
        }
    }
    throw A;
  }
  function st(A, k, at, it, yt) {
    var St = typeof A;
    (St === 'undefined' || St === 'boolean') && (A = null);
    var Nt = !1;
    if (A === null) Nt = !0;
    else
      switch (St) {
        case 'bigint':
        case 'string':
        case 'number':
          Nt = !0;
          break;
        case 'object':
          switch (A.$$typeof) {
            case i:
            case l:
              Nt = !0;
              break;
            case g:
              return ((Nt = A._init), st(Nt(A._payload), k, at, it, yt));
          }
      }
    if (Nt)
      return (
        (yt = yt(A)),
        (Nt = it === '' ? '.' + Ct(A, 0) : it),
        K(yt)
          ? ((at = ''),
            Nt != null && (at = Nt.replace($t, '$&/') + '/'),
            st(yt, k, at, '', function (he) {
              return he;
            }))
          : yt != null &&
            (bt(yt) &&
              (yt = mt(
                yt,
                at +
                  (yt.key == null || (A && A.key === yt.key)
                    ? ''
                    : ('' + yt.key).replace($t, '$&/') + '/') +
                  Nt
              )),
            k.push(yt)),
        1
      );
    Nt = 0;
    var nt = it === '' ? '.' : it + ':';
    if (K(A))
      for (var ot = 0; ot < A.length; ot++)
        ((it = A[ot]), (St = nt + Ct(it, ot)), (Nt += st(it, k, at, St, yt)));
    else if (((ot = E(A)), typeof ot == 'function'))
      for (A = ot.call(A), ot = 0; !(it = A.next()).done;)
        ((it = it.value), (St = nt + Ct(it, ot++)), (Nt += st(it, k, at, St, yt)));
    else if (St === 'object') {
      if (typeof A.then == 'function') return st(Q(A), k, at, it, yt);
      throw (
        (k = String(A)),
        Error(
          'Objects are not valid as a React child (found: ' +
            (k === '[object Object]' ? 'object with keys {' + Object.keys(A).join(', ') + '}' : k) +
            '). If you meant to render a collection of children, use an array instead.'
        )
      );
    }
    return Nt;
  }
  function I(A, k, at) {
    if (A == null) return A;
    var it = [],
      yt = 0;
    return (
      st(A, it, '', '', function (St) {
        return k.call(at, St, yt++);
      }),
      it
    );
  }
  function ct(A) {
    if (A._status === -1) {
      var k = A._result,
        at = k();
      (at.then(
        function (it) {
          (A._status === 0 || A._status === -1) &&
            ((A._status = 1),
            (A._result = it),
            at.status === void 0 && ((at.status = 'fulfilled'), (at.value = it)));
        },
        function (it) {
          (A._status === 0 || A._status === -1) &&
            ((A._status = 2),
            (A._result = it),
            at.status === void 0 && ((at.status = 'rejected'), (at.reason = it)));
        }
      ),
        A._status === -1 && ((A._status = 0), (A._result = at)));
    }
    if (A._status === 1) return A._result.default;
    throw A._result;
  }
  var ht =
    typeof reportError == 'function'
      ? reportError
      : function (A) {
          if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
            var k = new window.ErrorEvent('error', {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof A == 'object' && A !== null && typeof A.message == 'string'
                  ? String(A.message)
                  : String(A),
              error: A,
            });
            if (!window.dispatchEvent(k)) return;
          } else if (typeof process == 'object' && typeof process.emit == 'function') {
            process.emit('uncaughtException', A);
            return;
          }
          console.error(A);
        };
  function It(A) {
    var k = U.T,
      at = {};
    ((at.types = k !== null ? k.types : null), (U.T = at));
    try {
      var it = A(),
        yt = U.S;
      (yt !== null && yt(at, it),
        typeof it == 'object' && it !== null && typeof it.then == 'function' && it.then(X, ht));
    } catch (St) {
      ht(St);
    } finally {
      (k !== null && at.types !== null && (k.types = at.types), (U.T = k));
    }
  }
  function Ye(A) {
    var k = U.T;
    if (k !== null) {
      var at = k.types;
      at === null ? (k.types = [A]) : at.indexOf(A) === -1 && at.push(A);
    } else It(Ye.bind(null, A));
  }
  var Vt = {
    map: I,
    forEach: function (A, k, at) {
      I(
        A,
        function () {
          k.apply(this, arguments);
        },
        at
      );
    },
    count: function (A) {
      var k = 0;
      return (
        I(A, function () {
          k++;
        }),
        k
      );
    },
    toArray: function (A) {
      return (
        I(A, function (k) {
          return k;
        }) || []
      );
    },
    only: function (A) {
      if (!bt(A))
        throw Error('React.Children.only expected to receive a single React element child.');
      return A;
    },
  };
  return (
    (rt.Activity = y),
    (rt.Children = Vt),
    (rt.Component = q),
    (rt.Fragment = r),
    (rt.Profiler = c),
    (rt.PureComponent = G),
    (rt.StrictMode = o),
    (rt.Suspense = b),
    (rt.ViewTransition = S),
    (rt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = U),
    (rt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (A) {
        return U.H.useMemoCache(A);
      },
    }),
    (rt.addTransitionType = Ye),
    (rt.cache = function (A) {
      return function () {
        return A.apply(null, arguments);
      };
    }),
    (rt.cacheSignal = function () {
      return null;
    }),
    (rt.cloneElement = function (A, k, at) {
      if (A == null) throw Error('The argument must be a React element, but you passed ' + A + '.');
      var it = R({}, A.props),
        yt = A.key;
      if (k != null)
        for (St in (k.key !== void 0 && (yt = '' + k.key), k))
          !F.call(k, St) ||
            St === 'key' ||
            St === '__self' ||
            St === '__source' ||
            (St === 'ref' && k.ref === void 0) ||
            (it[St] = k[St]);
      var St = arguments.length - 2;
      if (St === 1) it.children = at;
      else if (1 < St) {
        for (var Nt = Array(St), nt = 0; nt < St; nt++) Nt[nt] = arguments[nt + 2];
        it.children = Nt;
      }
      return P(A.type, yt, it);
    }),
    (rt.createContext = function (A) {
      return (
        (A = {
          $$typeof: d,
          _currentValue: A,
          _currentValue2: A,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (A.Provider = A),
        (A.Consumer = { $$typeof: h, _context: A }),
        A
      );
    }),
    (rt.createElement = function (A, k, at) {
      var it,
        yt = {},
        St = null;
      if (k != null)
        for (it in (k.key !== void 0 && (St = '' + k.key), k))
          F.call(k, it) && it !== 'key' && it !== '__self' && it !== '__source' && (yt[it] = k[it]);
      var Nt = arguments.length - 2;
      if (Nt === 1) yt.children = at;
      else if (1 < Nt) {
        for (var nt = Array(Nt), ot = 0; ot < Nt; ot++) nt[ot] = arguments[ot + 2];
        yt.children = nt;
      }
      if (A && A.defaultProps)
        for (it in ((Nt = A.defaultProps), Nt)) yt[it] === void 0 && (yt[it] = Nt[it]);
      return P(A, St, yt);
    }),
    (rt.createRef = function () {
      return { current: null };
    }),
    (rt.forwardRef = function (A) {
      return { $$typeof: p, render: A };
    }),
    (rt.isValidElement = bt),
    (rt.lazy = function (A) {
      return { $$typeof: g, _payload: { _status: -1, _result: A }, _init: ct };
    }),
    (rt.memo = function (A, k) {
      return { $$typeof: x, type: A, compare: k === void 0 ? null : k };
    }),
    (rt.startTransition = It),
    (rt.unstable_useCacheRefresh = function () {
      return U.H.useCacheRefresh();
    }),
    (rt.use = function (A) {
      return U.H.use(A);
    }),
    (rt.useActionState = function (A, k, at) {
      return U.H.useActionState(A, k, at);
    }),
    (rt.useCallback = function (A, k) {
      return U.H.useCallback(A, k);
    }),
    (rt.useContext = function (A) {
      return U.H.useContext(A);
    }),
    (rt.useDebugValue = function () {}),
    (rt.useDeferredValue = function (A, k) {
      return U.H.useDeferredValue(A, k);
    }),
    (rt.useEffect = function (A, k) {
      return U.H.useEffect(A, k);
    }),
    (rt.useEffectEvent = function (A) {
      return U.H.useEffectEvent(A);
    }),
    (rt.useId = function () {
      return U.H.useId();
    }),
    (rt.useImperativeHandle = function (A, k, at) {
      return U.H.useImperativeHandle(A, k, at);
    }),
    (rt.useInsertionEffect = function (A, k) {
      return U.H.useInsertionEffect(A, k);
    }),
    (rt.useLayoutEffect = function (A, k) {
      return U.H.useLayoutEffect(A, k);
    }),
    (rt.useMemo = function (A, k) {
      return U.H.useMemo(A, k);
    }),
    (rt.useOptimistic = function (A, k) {
      return U.H.useOptimistic(A, k);
    }),
    (rt.useReducer = function (A, k, at) {
      return U.H.useReducer(A, k, at);
    }),
    (rt.useRef = function (A) {
      return U.H.useRef(A);
    }),
    (rt.useState = function (A) {
      return U.H.useState(A);
    }),
    (rt.useSyncExternalStore = function (A, k, at) {
      return U.H.useSyncExternalStore(A, k, at);
    }),
    (rt.useTransition = function () {
      return U.H.useTransition();
    }),
    (rt.version = '19.3.1'),
    rt
  );
}
var xy;
function vd() {
  return (xy || ((xy = 1), (Sf.exports = V2())), Sf.exports);
}
var B = vd(),
  Tf = { exports: {} },
  os = {},
  wf = { exports: {} },
  Nf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var by;
function U2() {
  return (
    by ||
      ((by = 1),
      (function (i) {
        function l(Q, st) {
          var I = Q.length;
          Q.push(st);
          t: for (; 0 < I;) {
            var ct = (I - 1) >>> 1,
              ht = Q[ct];
            if (0 < c(ht, st)) ((Q[ct] = st), (Q[I] = ht), (I = ct));
            else break t;
          }
        }
        function r(Q) {
          return Q.length === 0 ? null : Q[0];
        }
        function o(Q) {
          if (Q.length === 0) return null;
          var st = Q[0],
            I = Q.pop();
          if (I !== st) {
            Q[0] = I;
            t: for (var ct = 0, ht = Q.length, It = ht >>> 1; ct < It;) {
              var Ye = 2 * (ct + 1) - 1,
                Vt = Q[Ye],
                A = Ye + 1,
                k = Q[A];
              if (0 > c(Vt, I))
                A < ht && 0 > c(k, Vt)
                  ? ((Q[ct] = k), (Q[A] = I), (ct = A))
                  : ((Q[ct] = Vt), (Q[Ye] = I), (ct = Ye));
              else if (A < ht && 0 > c(k, I)) ((Q[ct] = k), (Q[A] = I), (ct = A));
              else break t;
            }
          }
          return st;
        }
        function c(Q, st) {
          var I = Q.sortIndex - st.sortIndex;
          return I !== 0 ? I : Q.id - st.id;
        }
        if (
          ((i.unstable_now = void 0),
          typeof performance == 'object' && typeof performance.now == 'function')
        ) {
          var h = performance;
          i.unstable_now = function () {
            return h.now();
          };
        } else {
          var d = Date,
            p = d.now();
          i.unstable_now = function () {
            return d.now() - p;
          };
        }
        var b = [],
          x = [],
          g = 1,
          y = null,
          S = 3,
          w = !1,
          E = !1,
          z = !1,
          R = !1,
          V = typeof setTimeout == 'function' ? setTimeout : null,
          q = typeof clearTimeout == 'function' ? clearTimeout : null,
          Y = typeof setImmediate < 'u' ? setImmediate : null;
        function G(Q) {
          for (var st = r(x); st !== null;) {
            if (st.callback === null) o(x);
            else if (st.startTime <= Q) (o(x), (st.sortIndex = st.expirationTime), l(b, st));
            else break;
            st = r(x);
          }
        }
        function Z(Q) {
          if (((z = !1), G(Q), !E))
            if (r(b) !== null) ((E = !0), K || ((K = !0), bt()));
            else {
              var st = r(x);
              st !== null && Ct(Z, st.startTime - Q);
            }
        }
        var K = !1,
          X = -1,
          U = 5,
          F = -1;
        function P() {
          return R ? !0 : !(i.unstable_now() - F < U);
        }
        function mt() {
          if (((R = !1), K)) {
            var Q = i.unstable_now();
            F = Q;
            var st = !0;
            try {
              t: {
                ((E = !1), z && ((z = !1), q(X), (X = -1)), (w = !0));
                var I = S;
                try {
                  e: {
                    for (G(Q), y = r(b); y !== null && !(y.expirationTime > Q && P());) {
                      var ct = y.callback;
                      if (typeof ct == 'function') {
                        ((y.callback = null), (S = y.priorityLevel));
                        var ht = ct(y.expirationTime <= Q);
                        if (((Q = i.unstable_now()), typeof ht == 'function')) {
                          ((y.callback = ht), G(Q), (st = !0));
                          break e;
                        }
                        (y === r(b) && o(b), G(Q));
                      } else o(b);
                      y = r(b);
                    }
                    if (y !== null) st = !0;
                    else {
                      var It = r(x);
                      (It !== null && Ct(Z, It.startTime - Q), (st = !1));
                    }
                  }
                  break t;
                } finally {
                  ((y = null), (S = I), (w = !1));
                }
                st = void 0;
              }
            } finally {
              st ? bt() : (K = !1);
            }
          }
        }
        var bt;
        if (typeof Y == 'function')
          bt = function () {
            Y(mt);
          };
        else if (typeof MessageChannel < 'u') {
          var Jt = new MessageChannel(),
            $t = Jt.port2;
          ((Jt.port1.onmessage = mt),
            (bt = function () {
              $t.postMessage(null);
            }));
        } else
          bt = function () {
            V(mt, 0);
          };
        function Ct(Q, st) {
          X = V(function () {
            Q(i.unstable_now());
          }, st);
        }
        ((i.unstable_IdlePriority = 5),
          (i.unstable_ImmediatePriority = 1),
          (i.unstable_LowPriority = 4),
          (i.unstable_NormalPriority = 3),
          (i.unstable_Profiling = null),
          (i.unstable_UserBlockingPriority = 2),
          (i.unstable_cancelCallback = function (Q) {
            Q.callback = null;
          }),
          (i.unstable_forceFrameRate = function (Q) {
            0 > Q || 125 < Q
              ? console.error(
                  'forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported'
                )
              : (U = 0 < Q ? Math.floor(1e3 / Q) : 5);
          }),
          (i.unstable_getCurrentPriorityLevel = function () {
            return S;
          }),
          (i.unstable_next = function (Q) {
            switch (S) {
              case 1:
              case 2:
              case 3:
                var st = 3;
                break;
              default:
                st = S;
            }
            var I = S;
            S = st;
            try {
              return Q();
            } finally {
              S = I;
            }
          }),
          (i.unstable_requestPaint = function () {
            R = !0;
          }),
          (i.unstable_runWithPriority = function (Q, st) {
            switch (Q) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                Q = 3;
            }
            var I = S;
            S = Q;
            try {
              return st();
            } finally {
              S = I;
            }
          }),
          (i.unstable_scheduleCallback = function (Q, st, I) {
            var ct = i.unstable_now();
            switch (
              (typeof I == 'object' && I !== null
                ? ((I = I.delay), (I = typeof I == 'number' && 0 < I ? ct + I : ct))
                : (I = ct),
              Q)
            ) {
              case 1:
                var ht = -1;
                break;
              case 2:
                ht = 250;
                break;
              case 5:
                ht = 1073741823;
                break;
              case 4:
                ht = 1e4;
                break;
              default:
                ht = 5e3;
            }
            return (
              (ht = I + ht),
              (Q = {
                id: g++,
                callback: st,
                priorityLevel: Q,
                startTime: I,
                expirationTime: ht,
                sortIndex: -1,
              }),
              I > ct
                ? ((Q.sortIndex = I),
                  l(x, Q),
                  r(b) === null && Q === r(x) && (z ? (q(X), (X = -1)) : (z = !0), Ct(Z, I - ct)))
                : ((Q.sortIndex = ht), l(b, Q), E || w || ((E = !0), K || ((K = !0), bt()))),
              Q
            );
          }),
          (i.unstable_shouldYield = P),
          (i.unstable_wrapCallback = function (Q) {
            var st = S;
            return function () {
              var I = S;
              S = st;
              try {
                return Q.apply(this, arguments);
              } finally {
                S = I;
              }
            };
          }));
      })(Nf)),
    Nf
  );
}
var Sy;
function B2() {
  return (Sy || ((Sy = 1), (wf.exports = U2())), wf.exports);
}
var Ef = { exports: {} },
  Te = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Ty;
function L2() {
  if (Ty) return Te;
  Ty = 1;
  var i = vd();
  function l(g) {
    var y = 'https://react.dev/errors/' + g;
    if (1 < arguments.length) {
      y += '?args[]=' + encodeURIComponent(arguments[1]);
      for (var S = 2; S < arguments.length; S++) y += '&args[]=' + encodeURIComponent(arguments[S]);
    }
    return (
      'Minified React error #' +
      g +
      '; visit ' +
      y +
      ' for the full message or use the non-minified dev environment for full errors and additional helpful warnings.'
    );
  }
  function r() {}
  var o = {
      d: {
        f: r,
        r: function () {
          throw Error(l(522));
        },
        D: r,
        C: r,
        L: r,
        m: r,
        X: r,
        S: r,
        M: r,
      },
      p: 0,
      findDOMNode: null,
    },
    c = Symbol.for('react.portal'),
    h = Symbol.for('react.recoverable'),
    d = Symbol.for('react.optimistic_key');
  function p(g, y, S) {
    var w = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: w == null ? null : w === d ? d : '' + w,
      children: g,
      containerInfo: y,
      implementation: S,
    };
  }
  var b = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function x(g, y) {
    if (g === 'font') return '';
    if (typeof y == 'string') return y === 'use-credentials' ? y : '';
  }
  return (
    (Te.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o),
    (Te.browser = function (g) {
      return { $$typeof: h, _reason: g };
    }),
    (Te.createPortal = function (g, y) {
      var S = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!y || (y.nodeType !== 1 && y.nodeType !== 9 && y.nodeType !== 11)) throw Error(l(299));
      return p(g, y, null, S);
    }),
    (Te.flushSync = function (g) {
      var y = b.T,
        S = o.p;
      try {
        if (((b.T = null), (o.p = 2), g)) return g();
      } finally {
        ((b.T = y), (o.p = S), o.d.f());
      }
    }),
    (Te.preconnect = function (g, y) {
      typeof g == 'string' &&
        (y
          ? ((y = y.crossOrigin),
            (y = typeof y == 'string' ? (y === 'use-credentials' ? y : '') : void 0))
          : (y = null),
        o.d.C(g, y));
    }),
    (Te.prefetchDNS = function (g) {
      typeof g == 'string' && o.d.D(g);
    }),
    (Te.preinit = function (g, y) {
      if (typeof g == 'string' && y && typeof y.as == 'string') {
        var S = y.as,
          w = x(S, y.crossOrigin),
          E = typeof y.integrity == 'string' ? y.integrity : void 0,
          z = typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0;
        S === 'style'
          ? o.d.S(g, typeof y.precedence == 'string' ? y.precedence : void 0, {
              crossOrigin: w,
              integrity: E,
              fetchPriority: z,
            })
          : S === 'script' &&
            o.d.X(g, {
              crossOrigin: w,
              integrity: E,
              fetchPriority: z,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            });
      }
    }),
    (Te.preinitModule = function (g, y) {
      if (typeof g == 'string')
        if (typeof y == 'object' && y !== null) {
          if (y.as == null || y.as === 'script') {
            var S = x(y.as, y.crossOrigin);
            o.d.M(g, {
              crossOrigin: S,
              integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
              fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
            });
          }
        } else y == null && o.d.M(g);
    }),
    (Te.preload = function (g, y) {
      if (typeof g == 'string' && typeof y == 'object' && y !== null && typeof y.as == 'string') {
        var S = y.as,
          w = x(S, y.crossOrigin);
        o.d.L(g, S, {
          crossOrigin: w,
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
    (Te.preloadModule = function (g, y) {
      if (typeof g == 'string')
        if (y) {
          var S = x(y.as, y.crossOrigin);
          o.d.m(g, {
            as: typeof y.as == 'string' && y.as !== 'script' ? y.as : void 0,
            crossOrigin: S,
            integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
            nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
          });
        } else o.d.m(g);
    }),
    (Te.requestFormReset = function (g) {
      o.d.r(g);
    }),
    (Te.unstable_batchedUpdates = function (g, y) {
      return g(y);
    }),
    (Te.useFormState = function (g, y, S) {
      return b.H.useFormState(g, y, S);
    }),
    (Te.useFormStatus = function () {
      return b.H.useHostTransitionStatus();
    }),
    (Te.version = '19.3.1'),
    Te
  );
}
var wy;
function H2() {
  if (wy) return Ef.exports;
  wy = 1;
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
  return (i(), (Ef.exports = L2()), Ef.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Ny;
function Y2() {
  if (Ny) return os;
  Ny = 1;
  var i = B2(),
    l = vd(),
    r = H2();
  function o(t) {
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
  function h(t) {
    for (var e = t, n = e; n && !n.alternate;)
      ((e = n), (e.flags & 4098) !== 0 && (t = e.return), (n = e.return));
    for (; e.return;) e = e.return;
    return e.tag === 3 ? t : null;
  }
  function d(t) {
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
  function b(t) {
    if (h(t) !== t) throw Error(o(188));
  }
  function x(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = h(t)), e === null)) throw Error(o(188));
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
          if (u === n) return (b(s), t);
          if (u === a) return (b(s), e);
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (n.return !== a.return) ((n = s), (a = u));
      else {
        for (var f = !1, v = s.child; v;) {
          if (v === n) {
            ((f = !0), (n = s), (a = u));
            break;
          }
          if (v === a) {
            ((f = !0), (a = s), (n = u));
            break;
          }
          v = v.sibling;
        }
        if (!f) {
          for (v = u.child; v;) {
            if (v === n) {
              ((f = !0), (n = u), (a = s));
              break;
            }
            if (v === a) {
              ((f = !0), (a = u), (n = s));
              break;
            }
            v = v.sibling;
          }
          if (!f) throw Error(o(189));
        }
      }
      if (n.alternate !== a) throw Error(o(190));
    }
    if (n.tag !== 3) throw Error(o(188));
    return n.stateNode.current === n ? t : e;
  }
  function g(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null;) {
      if (((e = g(t)), e !== null)) return e;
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
  function S(t) {
    for (t = t.return; t !== null;) {
      if (t.tag === 3 || t.tag === 5 || t.tag === 27) return t;
      t = t.return;
    }
    return null;
  }
  function w(t) {
    var e = !1;
    for (
      t = t.return;
      t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27));
    )
      t = t.return;
    return e;
  }
  function E(t) {
    var e = [null, null],
      n = S(t);
    return (n === null || z(e, t, n.child, { foundSelf: !1 }), e);
  }
  function z(t, e, n, a) {
    for (; n !== null;) {
      if (n === e) a.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (a.foundSelf) return ((t[1] = n), !0);
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && z(t, e, n.child, a)) return !0;
      n = n.sibling;
    }
    return !1;
  }
  function R(t) {
    switch (t.tag) {
      case 5:
      case 27:
      case 6:
        return t.stateNode;
      case 3:
        return t.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var V = null,
    q = null;
  function Y(t, e, n) {
    return t === n ? !0 : t === e ? ((V = t), !0) : !1;
  }
  function G(t, e, n) {
    return t === n ? ((q = t), !1) : t === e ? (q !== null && (V = t), !0) : !1;
  }
  function Z(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function K(t, e, n) {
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
  var X = Object.assign,
    U = Symbol.for('react.element'),
    F = Symbol.for('react.transitional.element'),
    P = Symbol.for('react.portal'),
    mt = Symbol.for('react.fragment'),
    bt = Symbol.for('react.strict_mode'),
    Jt = Symbol.for('react.profiler'),
    $t = Symbol.for('react.consumer'),
    Ct = Symbol.for('react.context'),
    Q = Symbol.for('react.forward_ref'),
    st = Symbol.for('react.suspense'),
    I = Symbol.for('react.suspense_list'),
    ct = Symbol.for('react.memo'),
    ht = Symbol.for('react.lazy'),
    It = Symbol.for('react.activity'),
    Ye = Symbol.for('react.legacy_hidden'),
    Vt = Symbol.for('react.memo_cache_sentinel'),
    A = Symbol.for('react.view_transition'),
    k = Symbol.for('react.recoverable'),
    at = Symbol.iterator;
  function it(t) {
    return t === null || typeof t != 'object'
      ? null
      : ((t = (at && t[at]) || t['@@iterator']), typeof t == 'function' ? t : null);
  }
  var yt = Symbol.for('react.client.reference');
  function St(t) {
    if (t == null) return null;
    if (typeof t == 'function') return t.$$typeof === yt ? null : t.displayName || t.name || null;
    if (typeof t == 'string') return t;
    switch (t) {
      case mt:
        return 'Fragment';
      case Jt:
        return 'Profiler';
      case bt:
        return 'StrictMode';
      case st:
        return 'Suspense';
      case I:
        return 'SuspenseList';
      case It:
        return 'Activity';
      case A:
        return 'ViewTransition';
    }
    if (typeof t == 'object')
      switch (t.$$typeof) {
        case P:
          return 'Portal';
        case Ct:
          return t.displayName || 'Context';
        case $t:
          return (t._context.displayName || 'Context') + '.Consumer';
        case Q:
          var e = t.render;
          return (
            (t = t.displayName),
            t ||
              ((t = e.displayName || e.name || ''),
              (t = t !== '' ? 'ForwardRef(' + t + ')' : 'ForwardRef')),
            t
          );
        case ct:
          return ((e = t.displayName || null), e !== null ? e : St(t.type) || 'Memo');
        case ht:
          ((e = t._payload), (t = t._init));
          try {
            return St(t(e));
          } catch {}
      }
    return null;
  }
  var Nt = Array.isArray,
    nt = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    ot = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    he = { pending: !1, data: null, method: null, action: null },
    Ln = [],
    se = -1;
  function me(t) {
    return { current: t };
  }
  function Pt(t) {
    0 > se || ((t.current = Ln[se]), (Ln[se] = null), se--);
  }
  function Ot(t, e) {
    (se++, (Ln[se] = t.current), (t.current = e));
  }
  var ze = me(null),
    We = me(null),
    Tn = me(null),
    W = me(null);
  function Mt(t, e) {
    switch ((Ot(Tn, e), Ot(We, t), Ot(ze, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? E0(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = E0(e)), (t = A0(e, t)));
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
    (Pt(ze), Ot(ze, t));
  }
  function pe() {
    (Pt(ze), Pt(We), Pt(Tn));
  }
  function Ae(t) {
    var e = t.memoizedState;
    (e !== null && ((el._currentValue = e.memoizedState), Ot(W, t)), (e = ze.current));
    var n = A0(e, t.type);
    e !== n && (Ot(We, t), Ot(ze, n));
  }
  function Hn(t) {
    (We.current === t && (Pt(ze), Pt(We)), W.current === t && (Pt(W), (el._currentValue = he)));
  }
  var ia, Ne;
  function Yn(t) {
    if (ia === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((ia = (e && e[1]) || ''),
          (Ne =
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
      ia +
      t +
      Ne
    );
  }
  var hl = !1;
  function mi(t, e) {
    if (!t || hl) return '';
    hl = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function () {
          try {
            if (e) {
              var H = function () {
                throw Error();
              };
              if (
                (Object.defineProperty(H.prototype, 'props', {
                  set: function () {
                    throw Error();
                  },
                }),
                typeof Reflect == 'object' && Reflect.construct)
              ) {
                try {
                  Reflect.construct(H, []);
                } catch (J) {
                  var C = J;
                }
                Reflect.construct(t, [], H);
              } else {
                try {
                  H.call();
                } catch (J) {
                  C = J;
                }
                H = !1;
                try {
                  var O = Object.getOwnPropertyDescriptor(t.prototype, 'props');
                  (Object.defineProperty(t.prototype, 'props', {
                    configurable: !0,
                    set: function () {
                      throw Error();
                    },
                  }),
                    (H = !0),
                    new t());
                } finally {
                  H &&
                    (O !== void 0
                      ? Object.defineProperty(t.prototype, 'props', O)
                      : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (J) {
                C = J;
              }
              (H = t()) && typeof H.catch == 'function' && H.catch(function () {});
            }
          } catch (J) {
            if (J && C && typeof J.stack == 'string') return [J.stack, C.stack];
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
        f = u[0],
        v = u[1];
      if (f && v) {
        var T = f.split(`
`),
          M = v.split(`
`);
        for (s = a = 0; a < T.length && !T[a].includes('DetermineComponentFrameRoot');) a++;
        for (; s < M.length && !M[s].includes('DetermineComponentFrameRoot');) s++;
        if (a === T.length || s === M.length)
          for (a = T.length - 1, s = M.length - 1; 1 <= a && 0 <= s && T[a] !== M[s];) s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (T[a] !== M[s]) {
            if (a !== 1 || s !== 1)
              do
                if ((a--, s--, 0 > s || T[a] !== M[s])) {
                  var _ =
                    `
` + T[a].replace(' at new ', ' at ');
                  return (
                    t.displayName &&
                      _.includes('<anonymous>') &&
                      (_ = _.replace('<anonymous>', t.displayName)),
                    _
                  );
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      ((hl = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? Yn(n) : '';
  }
  function js(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return Yn(t.type);
      case 16:
        return Yn('Lazy');
      case 13:
        return t.child !== e && e !== null ? Yn('Suspense Fallback') : Yn('Suspense');
      case 19:
        return Yn('SuspenseList');
      case 0:
      case 15:
        return mi(t.type, !1);
      case 11:
        return mi(t.type.render, !1);
      case 1:
        return mi(t.type, !0);
      case 31:
        return Yn('Activity');
      case 30:
        return Yn('ViewTransition');
      default:
        return '';
    }
  }
  function Kd(t) {
    try {
      var e = '',
        n = null;
      do ((e += js(t, n)), (n = t), (t = t.return));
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
  var Xo = Object.prototype.hasOwnProperty,
    ko = i.unstable_scheduleCallback,
    Qo = i.unstable_cancelCallback,
    L1 = i.unstable_shouldYield,
    H1 = i.unstable_requestPaint,
    qe = i.unstable_now,
    Y1 = i.unstable_getCurrentPriorityLevel,
    Jd = i.unstable_ImmediatePriority,
    Pd = i.unstable_UserBlockingPriority,
    Ms = i.unstable_NormalPriority,
    q1 = i.unstable_LowPriority,
    Fd = i.unstable_IdlePriority,
    G1 = i.log,
    X1 = i.unstable_setDisableYieldValue,
    ml = null,
    Ge = null;
  function la(t) {
    if ((typeof G1 == 'function' && X1(t), Ge && typeof Ge.setStrictMode == 'function'))
      try {
        Ge.setStrictMode(ml, t);
      } catch {}
  }
  var Xe = Math.clz32 ? Math.clz32 : Z1,
    k1 = Math.log,
    Q1 = Math.LN2;
  function Z1(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((k1(t) / Q1) | 0)) | 0);
  }
  var Ds = 256,
    Os = 262144,
    Rs = 4194304;
  function Ua(t) {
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
  function zs(t, e, n) {
    var a = t.pendingLanes;
    if (a === 0) return 0;
    var s = 0,
      u = t.suspendedLanes,
      f = t.pingedLanes;
    t = t.warmLanes;
    var v = a & 134217727;
    return (
      v !== 0
        ? ((a = v & ~u),
          a !== 0
            ? (s = Ua(a))
            : ((f &= v), f !== 0 ? (s = Ua(f)) : n || ((n = v & ~t), n !== 0 && (s = Ua(n)))))
        : ((v = a & ~u),
          v !== 0
            ? (s = Ua(v))
            : f !== 0
              ? (s = Ua(f))
              : n || ((n = a & ~t), n !== 0 && (s = Ua(n)))),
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
  function pl(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function $d(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n;) {
        var a = 31 - Xe(n),
          s = 1 << a;
        ((e |= t[a]), (n &= ~s));
      }
    return e;
  }
  function K1(t, e) {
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
  function Id() {
    var t = Rs;
    return ((Rs <<= 1), (Rs & 62914560) === 0 && (Rs = 4194304), t);
  }
  function Zo(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function yl(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function J1(t, e, n, a, s, u) {
    var f = t.pendingLanes;
    ((t.pendingLanes = n),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= n),
      (t.entangledLanes &= n),
      (t.errorRecoveryDisabledLanes &= n),
      (t.shellSuspendCounter = 0));
    var v = t.entanglements,
      T = t.expirationTimes,
      M = t.hiddenUpdates;
    for (n = f & ~n; 0 < n;) {
      var _ = 31 - Xe(n),
        H = 1 << _;
      ((v[_] = 0), (T[_] = -1));
      var C = M[_];
      if (C !== null)
        for (M[_] = null, _ = 0; _ < C.length; _++) {
          var O = C[_];
          O !== null && (O.lane &= -536870913);
        }
      n &= ~H;
    }
    (a !== 0 && Wd(t, a, 0),
      u !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(f & ~e)));
  }
  function Wd(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - Xe(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (n & 261930)));
  }
  function th(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var a = 31 - Xe(n),
        s = 1 << a;
      ((s & e) | (t[a] & e) && (t[a] |= e), (n &= ~s));
    }
  }
  function eh(t, e) {
    var n = e & -e;
    return ((n = (n & 42) !== 0 ? 1 : Ko(n)), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n);
  }
  function Ko(t) {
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
  function Jo(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function nh() {
    var t = ot.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : ry(t.type));
  }
  function ah(t, e) {
    var n = ot.p;
    try {
      return ((ot.p = t), e());
    } finally {
      ot.p = n;
    }
  }
  var qn = Math.random().toString(36).slice(2),
    ye = '__reactFiber$' + qn,
    _e = '__reactProps$' + qn,
    pi = '__reactContainer$' + qn,
    ih = '__reactEvents$' + qn,
    P1 = '__reactListeners$' + qn,
    F1 = '__reactHandles$' + qn,
    lh = '__reactResources$' + qn,
    gl = '__reactMarker$' + qn,
    _s = '__reactLoad$' + qn;
  function Vs(t) {
    (delete t[ye], delete t[_e], delete t[P1], delete t[F1]);
  }
  function Ba(t) {
    var e;
    if ((e = t[ye])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[pi] || n[ye])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = X0(t); t !== null;) {
            if ((n = t[ye])) return n;
            t = X0(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function yi(t) {
    if ((t = t[ye] || t[pi])) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function vl(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(o(33));
  }
  function gi(t) {
    var e = t[lh];
    return (e || (e = t[lh] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function ue(t) {
    t[gl] = !0;
  }
  function sh(t) {
    t[_s] = void 0;
  }
  var uh = new Set(),
    oh = {};
  function La(t, e) {
    (vi(t, e), vi(t + 'Capture', e));
  }
  function vi(t, e) {
    for (oh[t] = e, t = 0; t < e.length; t++) uh.add(e[t]);
  }
  var $1 = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    rh = {},
    ch = {};
  function I1(t) {
    return Xo.call(ch, t)
      ? !0
      : Xo.call(rh, t)
        ? !1
        : $1.test(t)
          ? (ch[t] = !0)
          : ((rh[t] = !0), !1);
  }
  var At = !1;
  function fh() {
    var t = At;
    return ((At = !1), t);
  }
  function Us(t, e, n) {
    if (I1(e))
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
  function Bs(t, e, n) {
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
  function Gn(t, e, n, a) {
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
  function ke(t) {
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
  function dh(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === 'input' && (e === 'checkbox' || e === 'radio');
  }
  function W1(t, e, n) {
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
          set: function (f) {
            ((n = '' + f), u.call(this, f));
          },
        }),
        Object.defineProperty(t, e, { enumerable: a.enumerable }),
        {
          getValue: function () {
            return n;
          },
          setValue: function (f) {
            n = '' + f;
          },
          stopTracking: function () {
            ((t._valueTracker = null), delete t[e]);
          },
        }
      );
    }
  }
  function Po(t) {
    if (!t._valueTracker) {
      var e = dh(t) ? 'checked' : 'value';
      t._valueTracker = W1(t, e, '' + t[e]);
    }
  }
  function hh(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      a = '';
    return (
      t && (a = dh(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = a),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var tx = /[\n"\\]/g;
  function tn(t) {
    return t.replace(tx, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function Fo(t, e, n, a, s, u, f, v) {
    ((t.name = ''),
      f != null && typeof f != 'function' && typeof f != 'symbol' && typeof f != 'boolean'
        ? (t.type = f)
        : t.removeAttribute('type'),
      e != null
        ? f === 'number'
          ? ((e === 0 && t.value === '') || t.value != e) && (t.value = '' + ke(e))
          : t.value !== '' + ke(e) && (t.value = '' + ke(e))
        : (f !== 'submit' && f !== 'reset') || t.removeAttribute('value'),
      e != null
        ? f === 'number' && t.value == e
          ? $o(t, ke(t.value))
          : $o(t, ke(e))
        : n != null
          ? $o(t, ke(n))
          : a != null && t.removeAttribute('value'),
      s == null && u != null && (t.defaultChecked = !!u),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      v != null && typeof v != 'function' && typeof v != 'symbol' && typeof v != 'boolean'
        ? (t.name = '' + ke(v))
        : t.removeAttribute('name'));
  }
  function mh(t, e, n, a, s, u, f, v) {
    if (
      (u != null &&
        typeof u != 'function' &&
        typeof u != 'symbol' &&
        typeof u != 'boolean' &&
        (t.type = u),
      e != null || n != null)
    ) {
      if (!((u !== 'submit' && u !== 'reset') || e != null)) {
        Po(t);
        return;
      }
      ((n = n != null ? '' + ke(n) : ''),
        (e = e != null ? '' + ke(e) : n),
        v || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((a = a ?? s),
      (a = typeof a != 'function' && typeof a != 'symbol' && !!a),
      (t.checked = v ? t.checked : !!a),
      (t.defaultChecked = !!a),
      f != null &&
        typeof f != 'function' &&
        typeof f != 'symbol' &&
        typeof f != 'boolean' &&
        (t.name = f),
      Po(t));
  }
  function $o(t, e) {
    t.defaultValue !== '' + e && (t.defaultValue = '' + e);
  }
  function xi(t, e, n, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && a && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + ke(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), a && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function ph(t, e, n) {
    if (e != null && ((e = '' + ke(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + ke(n) : '';
  }
  function yh(t, e, n, a) {
    if (e == null) {
      if (a != null) {
        if (n != null) throw Error(o(92));
        if (Nt(a)) {
          if (1 < a.length) throw Error(o(93));
          a = a[0];
        }
        n = a;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = ke(e)),
      (t.defaultValue = n),
      (a = t.textContent),
      a === n && a !== '' && a !== null && (t.value = a),
      Po(t));
  }
  function bi(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var ex = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function gh(t, e, n) {
    var a = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? a
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : a
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || ex.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function vh(t, e, n) {
    if (e != null && typeof e != 'object') throw Error(o(62));
    if (((t = t.style), n != null)) {
      for (var a in n)
        !n.hasOwnProperty(a) ||
          (e != null && e.hasOwnProperty(a)) ||
          (a.indexOf('--') === 0
            ? t.setProperty(a, '')
            : a === 'float'
              ? (t.cssFloat = '')
              : (t[a] = ''),
          (At = !0));
      for (var s in e) ((a = e[s]), e.hasOwnProperty(s) && n[s] !== a && (gh(t, s, a), (At = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && gh(t, u, e[u]);
  }
  function Io(t) {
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
  var nx = new Map([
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
    ax =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Ls(t) {
    return ax.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function wn() {}
  var Wo = null;
  function tr(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var Si = null,
    Ti = null;
  function xh(t) {
    var e = yi(t);
    if (e && (t = e.stateNode)) {
      var n = t[_e] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case 'input':
          if (
            (Fo(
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
              n = n.querySelectorAll('input[name="' + tn('' + e) + '"][type="radio"]'), e = 0;
              e < n.length;
              e++
            ) {
              var a = n[e];
              if (a !== t && a.form === t.form) {
                var s = a[_e] || null;
                if (!s) throw Error(o(90));
                Fo(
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
            for (e = 0; e < n.length; e++) ((a = n[e]), a.form === t.form && hh(a));
          }
          break t;
        case 'textarea':
          ph(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && xi(t, !!n.multiple, e, !1));
      }
    }
  }
  var er = !1;
  function bh(t, e, n) {
    if (er) return t(e, n);
    er = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((er = !1),
        (Si !== null || Ti !== null) &&
          (Lu(), Si && ((e = Si), (t = Ti), (Ti = Si = null), xh(e), t)))
      )
        for (e = 0; e < t.length; e++) xh(t[e]);
    }
  }
  function xl(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var a = n[_e] || null;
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
    if (n && typeof n != 'function') throw Error(o(231, e, typeof n));
    return n;
  }
  var Xn = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    nr = !1;
  if (Xn)
    try {
      var bl = {};
      (Object.defineProperty(bl, 'passive', {
        get: function () {
          nr = !0;
        },
      }),
        window.addEventListener('test', bl, bl),
        window.removeEventListener('test', bl, bl));
    } catch {
      nr = !1;
    }
  var sa = null,
    ar = null,
    Hs = null;
  function Sh() {
    if (Hs) return Hs;
    var t,
      e = ar,
      n = e.length,
      a,
      s = 'value' in sa ? sa.value : sa.textContent,
      u = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var f = n - t;
    for (a = 1; a <= f && e[n - a] === s[u - a]; a++);
    return (Hs = s.slice(t, 1 < a ? 1 - a : void 0));
  }
  function Ys(t) {
    var e = t.keyCode;
    return (
      'charCode' in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function qs() {
    return !0;
  }
  function Th() {
    return !1;
  }
  function Ce(t) {
    function e(n, a, s, u, f) {
      ((this._reactName = n),
        (this._targetInst = s),
        (this.type = a),
        (this.nativeEvent = u),
        (this.target = f),
        (this.currentTarget = null));
      for (var v in t) t.hasOwnProperty(v) && ((n = t[v]), (this[v] = n ? n(u) : u[v]));
      return (
        (this.isDefaultPrevented = (
          u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1
        )
          ? qs
          : Th),
        (this.isPropagationStopped = Th),
        this
      );
    }
    return (
      X(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != 'unknown' && (n.returnValue = !1),
            (this.isDefaultPrevented = qs));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != 'unknown' && (n.cancelBubble = !0),
            (this.isPropagationStopped = qs));
        },
        persist: function () {},
        isPersistent: qs,
      }),
      e
    );
  }
  var ua = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Gs = Ce(ua),
    Sl = X({}, ua, { view: 0, detail: 0 }),
    ix = Ce(Sl),
    ir,
    lr,
    Tl,
    Xs = X({}, Sl, {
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
      getModifierState: ur,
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
          : (t !== Tl &&
              (Tl && t.type === 'mousemove'
                ? ((ir = t.screenX - Tl.screenX), (lr = t.screenY - Tl.screenY))
                : (lr = ir = 0),
              (Tl = t)),
            ir);
      },
      movementY: function (t) {
        return 'movementY' in t ? t.movementY : lr;
      },
    }),
    wh = Ce(Xs),
    lx = X({}, Xs, { dataTransfer: 0 }),
    sx = Ce(lx),
    ux = X({}, Sl, { relatedTarget: 0 }),
    sr = Ce(ux),
    ox = X({}, ua, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    rx = Ce(ox),
    cx = X({}, ua, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    fx = Ce(cx),
    dx = X({}, ua, { data: 0 }),
    Nh = Ce(dx),
    hx = {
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
    mx = {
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
    px = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function yx(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = px[t]) ? !!e[t] : !1;
  }
  function ur() {
    return yx;
  }
  var gx = X({}, Sl, {
      key: function (t) {
        if (t.key) {
          var e = hx[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = Ys(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? mx[t.keyCode] || 'Unidentified'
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
      getModifierState: ur,
      charCode: function (t) {
        return t.type === 'keypress' ? Ys(t) : 0;
      },
      keyCode: function (t) {
        return t.type === 'keydown' || t.type === 'keyup' ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === 'keypress'
          ? Ys(t)
          : t.type === 'keydown' || t.type === 'keyup'
            ? t.keyCode
            : 0;
      },
    }),
    vx = Ce(gx),
    xx = X({}, Xs, {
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
    Eh = Ce(xx),
    bx = X({}, ua, { submitter: 0 }),
    Sx = Ce(bx),
    Tx = X({}, Sl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: ur,
    }),
    wx = Ce(Tx),
    Nx = X({}, ua, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Ex = Ce(Nx),
    Ax = X({}, Xs, {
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
    Cx = Ce(Ax),
    jx = X({}, ua, { newState: 0, oldState: 0, source: 0 }),
    Mx = Ce(jx),
    Dx = [9, 13, 27, 32],
    or = Xn && 'CompositionEvent' in window,
    wl = null;
  Xn && 'documentMode' in document && (wl = document.documentMode);
  var Ox = Xn && 'TextEvent' in window && !wl,
    Ah = Xn && (!or || (wl && 8 < wl && 11 >= wl)),
    Ch = ' ',
    jh = !1;
  function Mh(t, e) {
    switch (t) {
      case 'keyup':
        return Dx.indexOf(e.keyCode) !== -1;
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
  function Dh(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var wi = !1;
  function Rx(t, e) {
    switch (t) {
      case 'compositionend':
        return Dh(e);
      case 'keypress':
        return e.which !== 32 ? null : ((jh = !0), Ch);
      case 'textInput':
        return ((t = e.data), t === Ch && jh ? null : t);
      default:
        return null;
    }
  }
  function zx(t, e) {
    if (wi)
      return t === 'compositionend' || (!or && Mh(t, e))
        ? ((t = Sh()), (Hs = ar = sa = null), (wi = !1), t)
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
        return Ah && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var _x = {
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
  function Oh(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!_x[t.type] : e === 'textarea';
  }
  function Rh(t, e, n, a) {
    (Si ? (Ti ? Ti.push(a) : (Ti = [a])) : (Si = a),
      (e = ku(e, 'onChange')),
      0 < e.length &&
        ((n = new Gs('onChange', 'change', null, n, a)), t.push({ event: n, listeners: e })));
  }
  var Nl = null,
    El = null;
  function Vx(t) {
    x0(t, 0);
  }
  function ks(t) {
    var e = vl(t);
    if (hh(e)) return t;
  }
  function zh(t, e) {
    if (t === 'change') return e;
  }
  var _h = !1;
  if (Xn) {
    var rr;
    if (Xn) {
      var cr = 'oninput' in document;
      if (!cr) {
        var Vh = document.createElement('div');
        (Vh.setAttribute('oninput', 'return;'), (cr = typeof Vh.oninput == 'function'));
      }
      rr = cr;
    } else rr = !1;
    _h = rr && (!document.documentMode || 9 < document.documentMode);
  }
  function Uh() {
    Nl && (Nl.detachEvent('onpropertychange', Bh), (El = Nl = null));
  }
  function Bh(t) {
    if (t.propertyName === 'value' && ks(El)) {
      var e = [];
      (Rh(e, El, t, tr(t)), bh(Vx, e));
    }
  }
  function Ux(t, e, n) {
    t === 'focusin'
      ? (Uh(), (Nl = e), (El = n), Nl.attachEvent('onpropertychange', Bh))
      : t === 'focusout' && Uh();
  }
  function Bx(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return ks(El);
  }
  function Lx(t, e) {
    if (t === 'click') return ks(e);
  }
  function Hx(t, e) {
    if (t === 'input' || t === 'change') return ks(e);
  }
  function Yx(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Qe = typeof Object.is == 'function' ? Object.is : Yx;
  function Al(t, e) {
    if (Qe(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      a = Object.keys(e);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var s = n[a];
      if (!Xo.call(e, s) || !Qe(t[s], e[s])) return !1;
    }
    return !0;
  }
  function fr(t) {
    if (((t = t || (typeof document < 'u' ? document : void 0)), typeof t > 'u')) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function Lh(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function Hh(t, e) {
    var n = Lh(t);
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
      n = Lh(n);
    }
  }
  function Yh(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? Yh(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function qh(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = fr(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var n = typeof e.contentWindow.location.href == 'string';
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = fr(t.document);
    }
    return e;
  }
  function dr(t) {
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
  var qx = Xn && 'documentMode' in document && 11 >= document.documentMode,
    Ni = null,
    hr = null,
    Cl = null,
    mr = !1;
  function Gh(t, e, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    mr ||
      Ni == null ||
      Ni !== fr(a) ||
      ((a = Ni),
      'selectionStart' in a && dr(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = ((a.ownerDocument && a.ownerDocument.defaultView) || window).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (Cl && Al(Cl, a)) ||
        ((Cl = a),
        (a = ku(hr, 'onSelect')),
        0 < a.length &&
          ((e = new Gs('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: a }),
          (e.target = Ni))));
  }
  function Ha(t, e) {
    var n = {};
    return (
      (n[t.toLowerCase()] = e.toLowerCase()),
      (n['Webkit' + t] = 'webkit' + e),
      (n['Moz' + t] = 'moz' + e),
      n
    );
  }
  var Ei = {
      animationend: Ha('Animation', 'AnimationEnd'),
      animationiteration: Ha('Animation', 'AnimationIteration'),
      animationstart: Ha('Animation', 'AnimationStart'),
      transitionrun: Ha('Transition', 'TransitionRun'),
      transitionstart: Ha('Transition', 'TransitionStart'),
      transitioncancel: Ha('Transition', 'TransitionCancel'),
      transitionend: Ha('Transition', 'TransitionEnd'),
    },
    pr = {},
    Xh = {};
  Xn &&
    ((Xh = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete Ei.animationend.animation,
      delete Ei.animationiteration.animation,
      delete Ei.animationstart.animation),
    'TransitionEvent' in window || delete Ei.transitionend.transition);
  function Ya(t) {
    if (pr[t]) return pr[t];
    if (!Ei[t]) return t;
    var e = Ei[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in Xh) return (pr[t] = e[n]);
    return t;
  }
  var kh = Ya('animationend'),
    Qh = Ya('animationiteration'),
    Zh = Ya('animationstart'),
    Gx = Ya('transitionrun'),
    Xx = Ya('transitionstart'),
    kx = Ya('transitioncancel'),
    Kh = Ya('transitionend'),
    Jh = new Map(),
    yr =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  yr.push('scrollEnd');
  function hn(t, e) {
    (Jh.set(t, e), La(e, [t]));
  }
  var Qx = 0;
  function kn(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = gn.identifierPrefix;
    var n = Qx++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function Ph(t) {
    if (t == null || typeof t == 'string') return t;
    var e = null,
      n = Qi;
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
  function Qn(t, e) {
    return (
      (t = Ph(t)),
      (e = Ph(e)),
      e == null ? (t === 'auto' ? null : t) : e === 'auto' ? null : e
    );
  }
  var Qs =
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
    en = [],
    Ai = 0,
    gr = 0;
  function Zs() {
    for (var t = Ai, e = (gr = Ai = 0); e < t;) {
      var n = en[e];
      en[e++] = null;
      var a = en[e];
      en[e++] = null;
      var s = en[e];
      en[e++] = null;
      var u = en[e];
      if (((en[e++] = null), a !== null && s !== null)) {
        var f = a.pending;
        (f === null ? (s.next = s) : ((s.next = f.next), (f.next = s)), (a.pending = s));
      }
      u !== 0 && Fh(n, s, u);
    }
  }
  function Ks(t, e, n, a) {
    ((en[Ai++] = t),
      (en[Ai++] = e),
      (en[Ai++] = n),
      (en[Ai++] = a),
      (gr |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function vr(t, e, n, a) {
    return (Ks(t, e, n, a), Js(t));
  }
  function qa(t, e) {
    return (Ks(t, null, null, e), Js(t));
  }
  function Fh(t, e, n) {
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
          ((s = 31 - Xe(n)),
          (t = u.hiddenUpdates),
          (a = t[s]),
          a === null ? (t[s] = [e]) : a.push(e),
          (e.lane = n | 536870912)),
        u)
      : null;
  }
  function Js(t) {
    if (50 < Pl) throw ((Pl = 0), (Bu = null), Error(o(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var Ci = {};
  function Zx(t, e, n, a) {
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
  function Ve(t, e, n, a) {
    return new Zx(t, e, n, a);
  }
  function xr(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function Zn(t, e) {
    var n = t.alternate;
    return (
      n === null
        ? ((n = Ve(t.tag, e, t.key, t.mode)),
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
  function $h(t, e) {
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
  function Ps(t, e, n, a, s, u) {
    var f = 0;
    if (((a = t), typeof a == 'function')) xr(a) && (f = 1);
    else if (typeof a == 'string')
      f = b2(t, n, ze.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (a) {
        case It:
          return ((t = Ve(31, n, e, s)), (t.elementType = It), (t.lanes = u), t);
        case mt:
          return Ga(n.children, s, u, e);
        case bt:
          ((f = 8), (s |= 24));
          break;
        case Jt:
          return ((t = Ve(12, n, e, s | 2)), (t.elementType = Jt), (t.lanes = u), t);
        case st:
          return ((t = Ve(13, n, e, s)), (t.elementType = st), (t.lanes = u), t);
        case I:
          return ((t = Ve(19, n, e, s)), (t.elementType = I), (t.lanes = u), t);
        case Ye:
        case A:
          return (
            (t = s | 32),
            (t = Ve(30, n, e, t)),
            (t.elementType = A),
            (t.lanes = u),
            (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
            t
          );
        default:
          if (typeof a == 'object' && a !== null)
            switch (a.$$typeof) {
              case Ct:
                f = 10;
                break t;
              case $t:
                f = 9;
                break t;
              case Q:
                f = 11;
                break t;
              case ct:
                f = 14;
                break t;
              case ht:
                ((f = 16), (a = null));
                break t;
            }
          ((f = 29), (n = Error(o(130, t === null ? 'null' : typeof t, ''))), (a = null));
      }
    return ((e = Ve(f, n, e, s)), (e.elementType = t), (e.type = a), (e.lanes = u), e);
  }
  function Ga(t, e, n, a) {
    return ((t = Ve(7, t, a, e)), (t.lanes = n), t);
  }
  function br(t, e, n) {
    return ((t = Ve(6, t, null, e)), (t.lanes = n), t);
  }
  function Ih(t) {
    var e = Ve(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function Sr(t, e, n) {
    return (
      (e = Ve(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = n),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var Wh = new WeakMap();
  function nn(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = Wh.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: Kd(e) }), Wh.set(t, e), e);
    }
    return { value: t, source: e, stack: Kd(e) };
  }
  var ji = [],
    Mi = 0,
    Fs = null,
    jl = 0,
    an = [],
    ln = 0,
    oa = null,
    Nn = 1,
    En = '';
  function Kn(t, e) {
    ((ji[Mi++] = jl), (ji[Mi++] = Fs), (Fs = t), (jl = e));
  }
  function tm(t, e, n) {
    ((an[ln++] = Nn), (an[ln++] = En), (an[ln++] = oa), (oa = t));
    var a = Nn;
    t = En;
    var s = 32 - Xe(a) - 1;
    ((a &= ~(1 << s)), (n += 1));
    var u = 32 - Xe(e) + s;
    if (30 < u) {
      var f = s - (s % 5);
      ((u = (a & ((1 << f) - 1)).toString(32)),
        (a >>= f),
        (s -= f),
        (Nn = (1 << (32 - Xe(e) + s)) | (n << s) | a),
        (En = u + t));
    } else ((Nn = (1 << u) | (n << s) | a), (En = t));
  }
  function $s(t) {
    t.return !== null && (Kn(t, 1), tm(t, 1, 0));
  }
  function Tr(t) {
    for (; t === Fs;) ((Fs = ji[--Mi]), (ji[Mi] = null), (jl = ji[--Mi]), (ji[Mi] = null));
    for (; t === oa;)
      ((oa = an[--ln]),
        (an[ln] = null),
        (En = an[--ln]),
        (an[ln] = null),
        (Nn = an[--ln]),
        (an[ln] = null));
  }
  function em(t, e) {
    ((an[ln++] = Nn), (an[ln++] = En), (an[ln++] = oa), (Nn = e.id), (En = e.overflow), (oa = t));
  }
  var oe = null,
    Yt = null,
    pt = !1,
    ra = null,
    sn = !1,
    wr = Error(o(519));
  function ca(t) {
    var e = Error(
      o(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (Ml(nn(e, t)), wr);
  }
  function nm(t) {
    var e = t.stateNode,
      n = t.type,
      a = t.memoizedProps;
    switch (((e[ye] = t), (e[_e] = a), n)) {
      case 'dialog':
        (xt('cancel', e), xt('close', e));
        break;
      case 'iframe':
      case 'object':
      case 'embed':
        xt('load', e);
        break;
      case 'video':
      case 'audio':
        for (n = 0; n < $l.length; n++) xt($l[n], e);
        break;
      case 'source':
        xt('error', e);
        break;
      case 'img':
      case 'image':
      case 'link':
        (xt('error', e), xt('load', e));
        break;
      case 'details':
        xt('toggle', e);
        break;
      case 'input':
        (xt('invalid', e),
          mh(e, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0));
        break;
      case 'select':
        xt('invalid', e);
        break;
      case 'textarea':
        (xt('invalid', e), yh(e, a.value, a.defaultValue, a.children));
    }
    ((n = a.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      a.suppressHydrationWarning === !0 ||
      w0(e.textContent, n)
        ? (a.popover != null && (xt('beforetoggle', e), xt('toggle', e)),
          a.onScroll != null && xt('scroll', e),
          a.onScrollEnd != null && xt('scrollend', e),
          a.onClick != null && (e.onclick = wn),
          (e = !0))
        : (e = !1),
      e || ca(t, !0));
  }
  function Is(t) {
    for (oe = t.return; oe;)
      switch (oe.tag) {
        case 5:
        case 31:
        case 13:
          sn = !1;
          return;
        case 27:
        case 3:
          sn = !0;
          return;
        default:
          oe = oe.return;
      }
  }
  function Di(t) {
    if (t !== oe) return !1;
    if (!pt) return (Is(t), (pt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || Wc(t.type, t.memoizedProps))),
        (n = !n)),
      n && Yt && ca(t),
      Is(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(o(317));
      Yt = G0(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(o(317));
      Yt = G0(t);
    } else
      e === 27
        ? ((e = Yt), Aa(t.type) ? ((t = rf), (rf = null), (Yt = t)) : (Yt = e))
        : (Yt = oe ? on(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Xa() {
    ((Yt = oe = null), (pt = !1));
  }
  function Nr() {
    var t = ra;
    return (t !== null && (Le === null ? (Le = t) : Le.push.apply(Le, t), (ra = null)), t);
  }
  function Ml(t) {
    ra === null ? (ra = [t]) : ra.push(t);
  }
  var Er = me(null),
    ka = null,
    Jn = null;
  function fa(t, e, n) {
    (Ot(Er, e._currentValue), (e._currentValue = n));
  }
  function Pn(t) {
    ((t._currentValue = Er.current), Pt(Er));
  }
  function Ws(t, e, n) {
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
  function Ar(t, e, n, a) {
    var s = t.child;
    for (s !== null && (s.return = t); s !== null;) {
      var u = s.dependencies;
      if (u !== null) {
        var f = s.child;
        u = u.firstContext;
        t: for (; u !== null;) {
          var v = u;
          u = s;
          for (var T = 0; T < e.length; T++)
            if (v.context === e[T]) {
              ((u.lanes |= n),
                (v = u.alternate),
                v !== null && (v.lanes |= n),
                Ws(u.return, n, t),
                a || (f = null));
              break t;
            }
          u = v.next;
        }
      } else if (s.tag === 18) {
        if (((f = s.return), f === null)) throw Error(o(341));
        ((f.lanes |= n), (u = f.alternate), u !== null && (u.lanes |= n), Ws(f, n, t), (f = null));
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null
          ? ((s.lanes |= n),
            (f = s.alternate),
            f !== null && (f.lanes |= n),
            Ws(s.return, n, t),
            (f = s.child),
            (f = f !== null ? f.sibling : null))
          : (f = s.child);
      if (f !== null) f.return = s;
      else
        for (f = s; f !== null;) {
          if (f === t) {
            f = null;
            break;
          }
          if (((s = f.sibling), s !== null)) {
            ((s.return = f.return), (f = s));
            break;
          }
          f = f.return;
        }
      s = f;
    }
  }
  function Qa(t, e, n, a) {
    t = null;
    for (var s = e, u = !1; s !== null;) {
      if (!u) {
        if ((s.flags & 524288) !== 0) u = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var f = s.alternate;
        if (f === null) throw Error(o(387));
        if (((f = f.memoizedProps), f !== null)) {
          var v = s.type;
          Qe(s.pendingProps.value, f.value) || (t !== null ? t.push(v) : (t = [v]));
        }
      } else if (s === W.current) {
        if (((f = s.alternate), f === null)) throw Error(o(387));
        f.memoizedState.memoizedState !== s.memoizedState.memoizedState &&
          (t !== null ? t.push(el) : (t = [el]));
      }
      s = s.return;
    }
    return (t !== null && Ar(e, t, n, a), (e.flags |= 262144), t !== null);
  }
  function tu(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Qe(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Za(t) {
    ((ka = t), (Jn = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function ge(t) {
    return am(ka, t);
  }
  function eu(t, e) {
    return (ka === null && Za(t), am(t, e));
  }
  function am(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), Jn === null)) {
      if (t === null) throw Error(o(308));
      ((Jn = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else Jn = Jn.next = e;
    return n;
  }
  var Kx =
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
    Jx = i.unstable_scheduleCallback,
    Px = i.unstable_NormalPriority,
    Wt = {
      $$typeof: Ct,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function Cr() {
    return { controller: new Kx(), data: new Map(), refCount: 0 };
  }
  function Dl(t) {
    (t.refCount--,
      t.refCount === 0 &&
        Jx(Px, function () {
          t.controller.abort();
        }));
  }
  function im(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var a = e[t];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var Ol = null;
  function Fx(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var Rl = null,
    jr = 0,
    Ka = 0,
    Oi = null;
  function $x(t, e) {
    if (Rl === null) {
      var n = (Rl = []);
      ((jr = 0),
        (Ka = kc()),
        (Oi = {
          status: 'pending',
          value: void 0,
          then: function (a) {
            n.push(a);
          },
        }));
    }
    return (jr++, e.then(lm, lm), e);
  }
  function lm() {
    if (--jr === 0 && ((Ol = null), Rl !== null)) {
      Oi !== null && (Oi.status = 'fulfilled');
      var t = Rl;
      ((Rl = null), (Ka = 0), (Oi = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function Ix(t, e) {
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
  var sm = nt.S;
  nt.S = function (t, e) {
    if (
      ((Ip = qe()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && $x(t, e),
      Ol !== null)
    )
      for (var n = Pi; n !== null;) (im(n, Ol), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var a = Pi; a !== null;) (im(a, n), (a = a.next));
      if (Ka !== 0) {
        ((a = Ol), a === null && (a = Ol = []));
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    sm !== null && sm(t, e);
  };
  var Ja = me(null);
  function Mr() {
    var t = Ja.current;
    return t !== null ? t : Ht.pooledCache;
  }
  function nu(t, e) {
    e === null ? Ot(Ja, Ja.current) : Ot(Ja, e.pool);
  }
  function um() {
    var t = Mr();
    return t === null ? null : { parent: Wt._currentValue, pool: t };
  }
  var Ri = Error(o(460)),
    Dr = Error(o(474)),
    au = Error(o(542)),
    iu = { then: function () {} };
  function om(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function rm(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(wn, wn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), fm(t), t === void 0 && !('reason' in e) ? Error(o(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(wn, wn);
        else {
          if (((t = Ht), t !== null && 100 < t.shellSuspendCounter)) throw Error(o(482));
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
            throw ((t = e.reason), fm(t), t);
        }
        throw ((Fa = e), Ri);
    }
  }
  function Pa(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((Fa = n), Ri) : n;
    }
  }
  var Fa = null;
  function cm() {
    if (Fa === null) throw Error(o(459));
    var t = Fa;
    return ((Fa = null), t);
  }
  function fm(t) {
    if (t === Ri || t === au) throw Error(o(483));
  }
  var zi = null,
    zl = 0;
  function lu(t) {
    var e = zl;
    return ((zl += 1), zi === null && (zi = []), rm(zi, t, e));
  }
  function da(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function su(t, e) {
    throw e.$$typeof === U
      ? Error(o(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          o(
            31,
            t === '[object Object]' ? 'object with keys {' + Object.keys(e).join(', ') + '}' : t
          )
        ));
  }
  function dm(t) {
    function e(j, N) {
      if (t) {
        var D = j.deletions;
        D === null ? ((j.deletions = [N]), (j.flags |= 16)) : D.push(N);
      }
    }
    function n(j, N) {
      if (!t) return null;
      for (; N !== null;) (e(j, N), (N = N.sibling));
      return null;
    }
    function a(j) {
      for (var N = new Map(); j !== null;)
        (j.key === null ? N.set(j.index, j) : N.set(j.key, j), (j = j.sibling));
      return N;
    }
    function s(j, N) {
      return ((j = Zn(j, N)), (j.index = 0), (j.sibling = null), j);
    }
    function u(j, N, D) {
      return (
        (j.index = D),
        t
          ? ((D = j.alternate),
            D !== null
              ? ((D = D.index), D < N ? ((j.flags |= 2), N) : D)
              : ((j.flags |= 134217730), N))
          : ((j.flags |= 1048576), N)
      );
    }
    function f(j) {
      return (t && j.alternate === null && (j.flags |= 134217730), j);
    }
    function v(j, N, D, L) {
      return N === null || N.tag !== 6
        ? ((N = br(D, j.mode, L)), (N.return = j), N)
        : ((N = s(N, D)), (N.return = j), N);
    }
    function T(j, N, D, L) {
      var $ = D.type;
      return $ === mt
        ? ((j = _(j, N, D.props.children, L, D.key)), da(j, D), j)
        : N !== null &&
            (N.elementType === $ ||
              (typeof $ == 'object' && $ !== null && $.$$typeof === ht && Pa($) === N.type))
          ? ((N = s(N, D.props)), da(N, D), (N.return = j), N)
          : ((N = Ps(D.type, D.key, D.props, null, j.mode, L)), da(N, D), (N.return = j), N);
    }
    function M(j, N, D, L) {
      return N === null ||
        N.tag !== 4 ||
        N.stateNode.containerInfo !== D.containerInfo ||
        N.stateNode.implementation !== D.implementation
        ? ((N = Sr(D, j.mode, L)), (N.return = j), N)
        : ((N = s(N, D.children || [])), (N.return = j), N);
    }
    function _(j, N, D, L, $) {
      return N === null || N.tag !== 7
        ? ((N = Ga(D, j.mode, L, $)), (N.return = j), N)
        : ((N = s(N, D)), (N.return = j), N);
    }
    function H(j, N, D) {
      if ((typeof N == 'string' && N !== '') || typeof N == 'number' || typeof N == 'bigint')
        return ((N = br('' + N, j.mode, D)), (N.return = j), N);
      if (typeof N == 'object' && N !== null) {
        switch (N.$$typeof) {
          case F:
            return ((D = Ps(N.type, N.key, N.props, null, j.mode, D)), da(D, N), (D.return = j), D);
          case P:
            return ((N = Sr(N, j.mode, D)), (N.return = j), N);
          case ht:
            return ((N = Pa(N)), H(j, N, D));
        }
        if (Nt(N) || it(N)) return ((N = Ga(N, j.mode, D, null)), (N.return = j), N);
        if (typeof N.then == 'function') return H(j, lu(N), D);
        if (N.$$typeof === Ct) return H(j, eu(j, N), D);
        su(j, N);
      }
      return null;
    }
    function C(j, N, D, L) {
      var $ = N !== null ? N.key : null;
      if ((typeof D == 'string' && D !== '') || typeof D == 'number' || typeof D == 'bigint')
        return $ !== null ? null : v(j, N, '' + D, L);
      if (typeof D == 'object' && D !== null) {
        switch (D.$$typeof) {
          case F:
            return D.key === $ ? T(j, N, D, L) : null;
          case P:
            return D.key === $ ? M(j, N, D, L) : null;
          case ht:
            return ((D = Pa(D)), C(j, N, D, L));
        }
        if (Nt(D) || it(D)) return $ !== null ? null : _(j, N, D, L, null);
        if (typeof D.then == 'function') return C(j, N, lu(D), L);
        if (D.$$typeof === Ct) return C(j, N, eu(j, D), L);
        su(j, D);
      }
      return null;
    }
    function O(j, N, D, L, $) {
      if ((typeof L == 'string' && L !== '') || typeof L == 'number' || typeof L == 'bigint')
        return ((j = j.get(D) || null), v(N, j, '' + L, $));
      if (typeof L == 'object' && L !== null) {
        switch (L.$$typeof) {
          case F:
            return ((j = j.get(L.key === null ? D : L.key) || null), T(N, j, L, $));
          case P:
            return ((j = j.get(L.key === null ? D : L.key) || null), M(N, j, L, $));
          case ht:
            return ((L = Pa(L)), O(j, N, D, L, $));
        }
        if (Nt(L) || it(L)) return ((j = j.get(D) || null), _(N, j, L, $, null));
        if (typeof L.then == 'function') return O(j, N, D, lu(L), $);
        if (L.$$typeof === Ct) return O(j, N, D, eu(N, L), $);
        su(N, L);
      }
      return null;
    }
    function J(j, N, D, L) {
      for (
        var $ = null, wt = null, lt = N, ut = (N = 0), ne = null;
        lt !== null && ut < D.length;
        ut++
      ) {
        lt.index > ut ? ((ne = lt), (lt = null)) : (ne = lt.sibling);
        var Et = C(j, lt, D[ut], L);
        if (Et === null) {
          lt === null && (lt = ne);
          break;
        }
        (t && lt && Et.alternate === null && e(j, lt),
          (N = u(Et, N, ut)),
          wt === null ? ($ = Et) : (wt.sibling = Et),
          (wt = Et),
          (lt = ne));
      }
      if (ut === D.length) return (n(j, lt), pt && Kn(j, ut), $);
      if (lt === null) {
        for (; ut < D.length; ut++)
          ((lt = H(j, D[ut], L)),
            lt !== null &&
              ((N = u(lt, N, ut)), wt === null ? ($ = lt) : (wt.sibling = lt), (wt = lt)));
        return (pt && Kn(j, ut), $);
      }
      for (lt = a(lt); ut < D.length; ut++)
        ((ne = O(lt, j, ut, D[ut], L)),
          ne !== null &&
            (t && ((Et = ne.alternate), Et !== null && lt.delete(Et.key === null ? ut : Et.key)),
            (N = u(ne, N, ut)),
            wt === null ? ($ = ne) : (wt.sibling = ne),
            (wt = ne)));
      return (
        t &&
          lt.forEach(function (Oa) {
            return e(j, Oa);
          }),
        pt && Kn(j, ut),
        $
      );
    }
    function tt(j, N, D, L) {
      if (D == null) throw Error(o(151));
      for (
        var $ = null, wt = null, lt = N, ut = (N = 0), ne = null, Et = D.next();
        lt !== null && !Et.done;
        ut++, Et = D.next()
      ) {
        lt.index > ut ? ((ne = lt), (lt = null)) : (ne = lt.sibling);
        var Oa = C(j, lt, Et.value, L);
        if (Oa === null) {
          lt === null && (lt = ne);
          break;
        }
        (t && lt && Oa.alternate === null && e(j, lt),
          (N = u(Oa, N, ut)),
          wt === null ? ($ = Oa) : (wt.sibling = Oa),
          (wt = Oa),
          (lt = ne));
      }
      if (Et.done) return (n(j, lt), pt && Kn(j, ut), $);
      if (lt === null) {
        for (; !Et.done; ut++, Et = D.next())
          ((Et = H(j, Et.value, L)),
            Et !== null &&
              ((N = u(Et, N, ut)), wt === null ? ($ = Et) : (wt.sibling = Et), (wt = Et)));
        return (pt && Kn(j, ut), $);
      }
      for (lt = a(lt); !Et.done; ut++, Et = D.next())
        ((Et = O(lt, j, ut, Et.value, L)),
          Et !== null &&
            (t && ((ne = Et.alternate), ne !== null && lt.delete(ne.key === null ? ut : ne.key)),
            (N = u(Et, N, ut)),
            wt === null ? ($ = Et) : (wt.sibling = Et),
            (wt = Et)));
      return (
        t &&
          lt.forEach(function (R2) {
            return e(j, R2);
          }),
        pt && Kn(j, ut),
        $
      );
    }
    function dt(j, N, D, L) {
      if (
        (typeof D == 'object' &&
          D !== null &&
          D.type === mt &&
          D.key === null &&
          D.props.ref === void 0 &&
          (D = D.props.children),
        typeof D == 'object' && D !== null)
      ) {
        switch (D.$$typeof) {
          case F:
            t: {
              for (var $ = D.key; N !== null;) {
                if (N.key === $) {
                  if ((($ = D.type), $ === mt)) {
                    if (N.tag === 7) {
                      (n(j, N.sibling),
                        (L = s(N, D.props.children)),
                        da(L, D),
                        (L.return = j),
                        (j = L));
                      break t;
                    }
                  } else if (
                    N.elementType === $ ||
                    (typeof $ == 'object' && $ !== null && $.$$typeof === ht && Pa($) === N.type)
                  ) {
                    (n(j, N.sibling), (L = s(N, D.props)), da(L, D), (L.return = j), (j = L));
                    break t;
                  }
                  n(j, N);
                  break;
                } else e(j, N);
                N = N.sibling;
              }
              D.type === mt
                ? ((L = Ga(D.props.children, j.mode, L, D.key)), da(L, D), (L.return = j), (j = L))
                : ((L = Ps(D.type, D.key, D.props, null, j.mode, L)),
                  da(L, D),
                  (L.return = j),
                  (j = L));
            }
            return f(j);
          case P:
            t: {
              for ($ = D.key; N !== null;) {
                if (N.key === $)
                  if (
                    N.tag === 4 &&
                    N.stateNode.containerInfo === D.containerInfo &&
                    N.stateNode.implementation === D.implementation
                  ) {
                    (n(j, N.sibling), (L = s(N, D.children || [])), (L.return = j), (j = L));
                    break t;
                  } else {
                    n(j, N);
                    break;
                  }
                else e(j, N);
                N = N.sibling;
              }
              ((L = Sr(D, j.mode, L)), (L.return = j), (j = L));
            }
            return f(j);
          case ht:
            return ((D = Pa(D)), dt(j, N, D, L));
        }
        if (Nt(D)) return J(j, N, D, L);
        if (it(D)) {
          if ((($ = it(D)), typeof $ != 'function')) throw Error(o(150));
          return ((D = $.call(D)), tt(j, N, D, L));
        }
        if (typeof D.then == 'function') return dt(j, N, lu(D), L);
        if (D.$$typeof === Ct) return dt(j, N, eu(j, D), L);
        su(j, D);
      }
      return (typeof D == 'string' && D !== '') || typeof D == 'number' || typeof D == 'bigint'
        ? ((D = '' + D),
          N !== null && N.tag === 6
            ? (n(j, N.sibling), (L = s(N, D)), (L.return = j), (j = L))
            : (n(j, N), (L = br(D, j.mode, L)), (L.return = j), (j = L)),
          f(j))
        : n(j, N);
    }
    return function (j, N, D, L) {
      try {
        zl = 0;
        var $ = dt(j, N, D, L);
        return ((zi = null), $);
      } catch (lt) {
        if (lt === Ri || lt === au) throw lt;
        var wt = Ve(29, lt, null, j.mode);
        return ((wt.lanes = L), (wt.return = j), wt);
      } finally {
      }
    };
  }
  var $a = dm(!0),
    hm = dm(!1),
    ha = !1;
  function Or(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Rr(t, e) {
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
  function ma(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function pa(t, e, n) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (jt & 2) !== 0)) {
      var s = a.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (a.pending = e),
        (e = Js(t)),
        Fh(t, null, n),
        e
      );
    }
    return (Ks(t, a, e, n), Js(t));
  }
  function _l(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), th(t, n));
    }
  }
  function zr(t, e) {
    var n = t.updateQueue,
      a = t.alternate;
    if (a !== null && ((a = a.updateQueue), n === a)) {
      var s = null,
        u = null;
      if (((n = n.firstBaseUpdate), n !== null)) {
        do {
          var f = { lane: n.lane, tag: n.tag, payload: n.payload, callback: null, next: null };
          (u === null ? (s = u = f) : (u = u.next = f), (n = n.next));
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
  var _r = !1;
  function Vl() {
    if (_r) {
      var t = Oi;
      if (t !== null) throw t;
    }
  }
  function Ul(t, e, n, a) {
    _r = !1;
    var s = t.updateQueue;
    ha = !1;
    var u = s.firstBaseUpdate,
      f = s.lastBaseUpdate,
      v = s.shared.pending;
    if (v !== null) {
      s.shared.pending = null;
      var T = v,
        M = T.next;
      ((T.next = null), f === null ? (u = M) : (f.next = M), (f = T));
      var _ = t.alternate;
      _ !== null &&
        ((_ = _.updateQueue),
        (v = _.lastBaseUpdate),
        v !== f && (v === null ? (_.firstBaseUpdate = M) : (v.next = M), (_.lastBaseUpdate = T)));
    }
    if (u !== null) {
      var H = s.baseState;
      ((f = 0), (_ = M = T = null), (v = u));
      do {
        var C = v.lane & -536870913,
          O = C !== v.lane;
        if (O ? (Tt & C) === C : (a & C) === C) {
          (C !== 0 && C === Ka && (_r = !0),
            _ !== null &&
              (_ = _.next =
                { lane: 0, tag: v.tag, payload: v.payload, callback: null, next: null }));
          t: {
            var J = t,
              tt = v;
            C = e;
            var dt = n;
            switch (tt.tag) {
              case 1:
                if (((J = tt.payload), typeof J == 'function')) {
                  H = J.call(dt, H, C);
                  break t;
                }
                H = J;
                break t;
              case 3:
                J.flags = (J.flags & -65537) | 128;
              case 0:
                if (
                  ((J = tt.payload), (C = typeof J == 'function' ? J.call(dt, H, C) : J), C == null)
                )
                  break t;
                H = X({}, H, C);
                break t;
              case 2:
                ha = !0;
            }
          }
          ((C = v.callback),
            C !== null &&
              ((t.flags |= 64),
              O && (t.flags |= 8192),
              (O = s.callbacks),
              O === null ? (s.callbacks = [C]) : O.push(C)));
        } else
          ((O = { lane: C, tag: v.tag, payload: v.payload, callback: v.callback, next: null }),
            _ === null ? ((M = _ = O), (T = H)) : (_ = _.next = O),
            (f |= C));
        if (((v = v.next), v === null)) {
          if (((v = s.shared.pending), v === null)) break;
          ((O = v),
            (v = O.next),
            (O.next = null),
            (s.lastBaseUpdate = O),
            (s.shared.pending = null));
        }
      } while (!0);
      (_ === null && (T = H),
        (s.baseState = T),
        (s.firstBaseUpdate = M),
        (s.lastBaseUpdate = _),
        u === null && (s.shared.lanes = 0),
        (Ta |= f),
        (t.lanes = f),
        (t.memoizedState = H));
    }
  }
  function mm(t, e) {
    if (typeof t != 'function') throw Error(o(191, t));
    t.call(e);
  }
  function pm(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) mm(n[t], e);
  }
  var ya = me(null),
    uu = me(0);
  function ym(t, e) {
    ((t = ta), Ot(uu, t), Ot(ya, e), (ta = t | e.baseLanes));
  }
  function Vr() {
    (Ot(uu, ta), Ot(ya, ya.current));
  }
  function Ur() {
    ((ta = uu.current), Pt(ya), Pt(uu));
  }
  var ve = me(null),
    Ee = null;
  function ga(t) {
    var e = t.alternate;
    (Ot(xe, xe.current & 1),
      Ot(ve, t),
      Ee === null && (e === null || ya.current !== null || e.memoizedState !== null) && (Ee = t));
  }
  function Br(t) {
    (Ot(xe, xe.current), Ot(ve, t), Ee === null && (Ee = t));
  }
  function gm(t) {
    t.tag === 22 ? (Ot(xe, xe.current), Ot(ve, t), Ee === null && (Ee = t)) : va();
  }
  function va() {
    (Ot(xe, xe.current), Ot(ve, ve.current));
  }
  function Ze(t) {
    (Pt(ve), Ee === t && (Ee = null), Pt(xe));
  }
  var xe = me(0);
  function Bl(t, e) {
    (Ot(ve, ve.current), Ot(xe, e));
  }
  function Lr(t) {
    (Pt(xe), Pt(ve), Ee === t && (Ee = null));
  }
  function ou(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && ((n = n.dehydrated), n === null || uf(n) || of(n))) return e;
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
  var Fn = 0,
    ft = null,
    Ut = null,
    te = null,
    ru = !1,
    _i = !1,
    Ia = !1,
    cu = 0,
    Ll = 0,
    Vi = null,
    Wx = 0;
  function Qt() {
    throw Error(o(321));
  }
  function Hr(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!Qe(t[n], e[n])) return !1;
    return !0;
  }
  function Yr(t, e, n, a, s, u) {
    return (
      (Fn = u),
      (ft = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (nt.H = t === null || t.memoizedState === null ? tp : ep),
      (Ia = !1),
      (u = n(a, s)),
      (Ia = !1),
      _i && (u = xm(e, n, a, s)),
      vm(t),
      u
    );
  }
  function vm(t) {
    nt.H = gu;
    var e = Ut !== null && Ut.next !== null;
    if (((Fn = 0), (te = Ut = ft = null), (ru = !1), (Ll = 0), (Vi = null), e)) throw Error(o(300));
    t === null || ee || ((t = t.dependencies), t !== null && tu(t) && (ee = !0));
  }
  function xm(t, e, n, a) {
    ft = t;
    var s = 0;
    do {
      if ((_i && (Vi = null), (Ll = 0), (_i = !1), 25 <= s)) throw Error(o(301));
      if (((s += 1), (te = Ut = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((nt.H = ub), (u = e(n, a)));
    } while (_i);
    return u;
  }
  function tb() {
    var t = nt.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == 'function' ? Hl(e) : e),
      (t = t.useState()[0]),
      (Ut !== null ? Ut.memoizedState : null) !== t && (ft.flags |= 1024),
      e
    );
  }
  function qr() {
    var t = cu !== 0;
    return ((cu = 0), t);
  }
  function Gr(t, e, n) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~n));
  }
  function Xr(t) {
    if (ru) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      ru = !1;
    }
    ((Fn = 0), (te = Ut = ft = null), (_i = !1), (Ll = cu = 0), (Vi = null));
  }
  function je() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (te === null ? (ft.memoizedState = te = t) : (te = te.next = t), te);
  }
  function Ft() {
    if (Ut === null) {
      var t = ft.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Ut.next;
    var e = te === null ? ft.memoizedState : te.next;
    if (e !== null) ((te = e), (Ut = t));
    else {
      if (t === null) throw ft.alternate === null ? Error(o(467)) : Error(o(310));
      ((Ut = t),
        (t = {
          memoizedState: Ut.memoizedState,
          baseState: Ut.baseState,
          baseQueue: Ut.baseQueue,
          queue: Ut.queue,
          next: null,
        }),
        te === null ? (ft.memoizedState = te = t) : (te = te.next = t));
    }
    return te;
  }
  function fu() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Hl(t) {
    var e = Ll;
    return (
      (Ll += 1),
      Vi === null && (Vi = []),
      (t = rm(Vi, t, e)),
      (e = ft),
      (te === null ? e.memoizedState : te.next) === null &&
        ((e = e.alternate), (nt.H = e === null || e.memoizedState === null ? tp : ep)),
      t
    );
  }
  function du(t) {
    if (t !== null && typeof t == 'object') {
      if (typeof t.then == 'function') return Hl(t);
      if (t.$$typeof === k) return;
      if (t.$$typeof === Ct) return ge(t);
    }
    throw Error(o(438, String(t)));
  }
  function kr(t) {
    var e = null,
      n = ft.updateQueue;
    if ((n !== null && (e = n.memoCache), e == null)) {
      var a = ft.alternate;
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
      n === null && ((n = fu()), (ft.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), a = 0; a < t; a++) n[a] = Vt;
    return (e.index++, n);
  }
  function $n(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function hu(t) {
    var e = Ft();
    return Qr(e, Ut, t);
  }
  function Qr(t, e, n) {
    var a = t.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = n;
    var s = t.baseQueue,
      u = a.pending;
    if (u !== null) {
      if (s !== null) {
        var f = s.next;
        ((s.next = u.next), (u.next = f));
      }
      ((e.baseQueue = s = u), (a.pending = null));
    }
    if (((u = t.baseState), s === null)) t.memoizedState = u;
    else {
      e = s.next;
      var v = (f = null),
        T = null,
        M = e,
        _ = !1;
      do {
        var H = M.lane & -536870913;
        if (H !== M.lane ? (Tt & H) === H : (Fn & H) === H) {
          var C = M.revertLane;
          if (C === 0)
            (T !== null &&
              (T = T.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: M.action,
                  hasEagerState: M.hasEagerState,
                  eagerState: M.eagerState,
                  next: null,
                }),
              H === Ka && (_ = !0));
          else if ((Fn & C) === C) {
            ((M = M.next), C === Ka && (_ = !0));
            continue;
          } else
            ((H = {
              lane: 0,
              revertLane: M.revertLane,
              gesture: null,
              action: M.action,
              hasEagerState: M.hasEagerState,
              eagerState: M.eagerState,
              next: null,
            }),
              T === null ? ((v = T = H), (f = u)) : (T = T.next = H),
              (ft.lanes |= C),
              (Ta |= C));
          ((H = M.action), Ia && n(u, H), (u = M.hasEagerState ? M.eagerState : n(u, H)));
        } else
          ((C = {
            lane: H,
            revertLane: M.revertLane,
            gesture: M.gesture,
            action: M.action,
            hasEagerState: M.hasEagerState,
            eagerState: M.eagerState,
            next: null,
          }),
            T === null ? ((v = T = C), (f = u)) : (T = T.next = C),
            (ft.lanes |= H),
            (Ta |= H));
        M = M.next;
      } while (M !== null && M !== e);
      if (
        (T === null ? (f = u) : (T.next = v),
        !Qe(u, t.memoizedState) && ((ee = !0), _ && ((n = Oi), n !== null)))
      )
        throw n;
      ((t.memoizedState = u), (t.baseState = f), (t.baseQueue = T), (a.lastRenderedState = u));
    }
    return (s === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function Zr(t) {
    var e = Ft(),
      n = e.queue;
    if (n === null) throw Error(o(311));
    n.lastRenderedReducer = t;
    var a = n.dispatch,
      s = n.pending,
      u = e.memoizedState;
    if (s !== null) {
      n.pending = null;
      var f = (s = s.next);
      do ((u = t(u, f.action)), (f = f.next));
      while (f !== s);
      (Qe(u, e.memoizedState) || (ee = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (n.lastRenderedState = u));
    }
    return [u, a];
  }
  function bm(t, e, n) {
    var a = ft,
      s = Ft(),
      u = pt;
    if (u) {
      if (n === void 0) throw Error(o(407));
      n = n();
    } else n = e();
    var f = !Qe((Ut || s).memoizedState, n);
    if (
      (f && ((s.memoizedState = n), (ee = !0)),
      (s = s.queue),
      Pr(wm.bind(null, a, s, t), [t]),
      (t = s.getSnapshot !== e || f || (te !== null && (te.memoizedState.tag & 1) !== 0)),
      Ui(t ? 9 : 8, { destroy: void 0 }, Tm.bind(null, a, s, n, e), null),
      t)
    ) {
      if (((a.flags |= 2048), Ht === null)) throw Error(o(349));
      u || (Fn & 127) !== 0 || Sm(a, e, n);
    }
    return n;
  }
  function Sm(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = ft.updateQueue),
      e === null
        ? ((e = fu()), (ft.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function Tm(t, e, n, a) {
    ((e.value = n), (e.getSnapshot = a), Nm(e) && Em(t));
  }
  function wm(t, e, n) {
    return n(function () {
      Nm(e) && Em(t);
    });
  }
  function Nm(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Qe(t, n);
    } catch {
      return !0;
    }
  }
  function Em(t) {
    var e = qa(t, 2);
    e !== null && He(e, t, 2);
  }
  function Kr(t) {
    var e = je();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), Ia)) {
        la(!0);
        try {
          n();
        } finally {
          la(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: $n,
        lastRenderedState: t,
      }),
      e
    );
  }
  function Am(t, e, n, a) {
    return ((t.baseState = n), Qr(t, Ut, typeof a == 'function' ? a : $n));
  }
  function eb(t, e, n, a, s) {
    if (yu(t)) throw Error(o(485));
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
        then: function (f) {
          u.listeners.push(f);
        },
      };
      (nt.T !== null ? n(!0) : (u.isTransition = !1),
        a(u),
        (n = e.pending),
        n === null
          ? ((u.next = e.pending = u), Cm(e, u))
          : ((u.next = n.next), (e.pending = n.next = u)));
    }
  }
  function Cm(t, e) {
    var n = e.action,
      a = e.payload,
      s = t.state;
    if (e.isTransition) {
      var u = nt.T,
        f = {};
      ((f.types = u !== null ? u.types : null), (nt.T = f));
      try {
        var v = n(s, a),
          T = nt.S;
        (T !== null && T(f, v), jm(t, e, v));
      } catch (M) {
        Jr(t, e, M);
      } finally {
        (u !== null && f.types !== null && (u.types = f.types), (nt.T = u));
      }
    } else
      try {
        ((u = n(s, a)), jm(t, e, u));
      } catch (M) {
        Jr(t, e, M);
      }
  }
  function jm(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (a) {
            Mm(t, e, a);
          },
          function (a) {
            return Jr(t, e, a);
          }
        )
      : Mm(t, e, n);
  }
  function Mm(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      Dm(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), Cm(t, n))));
  }
  function Jr(t, e, n) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = 'rejected'), (e.reason = n), Dm(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function Dm(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Om(t, e) {
    return e;
  }
  function Rm(t, e) {
    if (pt) {
      var n = Ht.formState;
      if (n !== null) {
        t: {
          var a = ft;
          if (pt) {
            if (Yt) {
              e: {
                for (var s = Yt, u = sn; s.nodeType !== 8;) {
                  if (!u) {
                    s = null;
                    break e;
                  }
                  if (((s = on(s.nextSibling)), s === null)) {
                    s = null;
                    break e;
                  }
                }
                ((u = s.data), (s = u === 'F!' || u === 'F' ? s : null));
              }
              if (s) {
                ((Yt = on(s.nextSibling)), (a = s.data === 'F!'));
                break t;
              }
            }
            ca(a);
          }
          a = !1;
        }
        a && (e = n[0]);
      }
    }
    return (
      (n = je()),
      (n.memoizedState = n.baseState = e),
      (a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Om,
        lastRenderedState: e,
      }),
      (n.queue = a),
      (n = $m.bind(null, ft, a)),
      (a.dispatch = n),
      (a = Kr(!1)),
      (u = tc.bind(null, ft, !1, a.queue)),
      (a = je()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = s),
      (n = eb.bind(null, ft, s, u, n)),
      (s.dispatch = n),
      (a.memoizedState = t),
      [e, n, !1]
    );
  }
  function zm(t) {
    var e = Ft();
    return _m(e, Ut, t);
  }
  function _m(t, e, n) {
    if (
      ((e = Qr(t, e, Om)[0]),
      (t = hu($n)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var a = Hl(e);
      } catch (f) {
        throw f === Ri ? au : f;
      }
    else a = e;
    e = Ft();
    var s = e.queue,
      u = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((ft.flags |= 2048), Ui(9, { destroy: void 0 }, nb.bind(null, s, n), null)),
      [a, u, t]
    );
  }
  function nb(t, e) {
    t.action = e;
  }
  function Vm(t) {
    var e = Ft(),
      n = Ut;
    if (n !== null) return _m(e, n, t);
    (Ft(), (e = e.memoizedState), (n = Ft()));
    var a = n.queue.dispatch;
    return ((n.memoizedState = t), [e, a, !1]);
  }
  function Ui(t, e, n, a) {
    return (
      (t = { tag: t, create: n, deps: a, inst: e, next: null }),
      (e = ft.updateQueue),
      e === null && ((e = fu()), (ft.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((a = n.next), (n.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function Um() {
    return Ft().memoizedState;
  }
  function mu(t, e, n, a) {
    var s = je();
    ((ft.flags |= t),
      (s.memoizedState = Ui(1 | e, { destroy: void 0 }, n, a === void 0 ? null : a)));
  }
  function pu(t, e, n, a) {
    var s = Ft();
    a = a === void 0 ? null : a;
    var u = s.memoizedState.inst;
    Ut !== null && a !== null && Hr(a, Ut.memoizedState.deps)
      ? (s.memoizedState = Ui(e, u, n, a))
      : ((ft.flags |= t), (s.memoizedState = Ui(1 | e, u, n, a)));
  }
  function Bm(t, e) {
    mu(8390656, 8, t, e);
  }
  function Pr(t, e) {
    pu(2048, 8, t, e);
  }
  function ab(t) {
    ft.flags |= 4;
    var e = ft.updateQueue;
    if (e === null) ((e = fu()), (ft.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function Lm(t) {
    var e = Ft().memoizedState;
    return (
      ab({ ref: e, nextImpl: t }),
      function () {
        if ((jt & 2) !== 0) throw Error(o(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function Hm(t, e) {
    return pu(4, 2, t, e);
  }
  function Ym(t, e) {
    return pu(4, 4, t, e);
  }
  function qm(t, e) {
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
  function Gm(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), pu(4, 4, qm.bind(null, e, t), n));
  }
  function Fr() {}
  function Xm(t, e) {
    var n = Ft();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    return e !== null && Hr(e, a[1]) ? a[0] : ((n.memoizedState = [t, e]), t);
  }
  function km(t, e) {
    var n = Ft();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    if (e !== null && Hr(e, a[1])) return a[0];
    if (((a = t()), Ia)) {
      la(!0);
      try {
        t();
      } finally {
        la(!1);
      }
    }
    return ((n.memoizedState = [a, e]), a);
  }
  function $r(t, e, n) {
    return n === void 0 || ((Fn & 1073741824) !== 0 && (Tt & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = t0()), (ft.lanes |= t), (Ta |= t), n);
  }
  function Qm(t, e, n, a) {
    return Qe(n, e)
      ? n
      : ya.current !== null
        ? ((t = $r(t, n, a)), Qe(t, e) || (ee = !0), t)
        : (Fn & 106) === 0 || ((Fn & 1073741824) !== 0 && (Tt & 261930) === 0)
          ? ((ee = !0), (t.memoizedState = n))
          : ((t = t0()), (ft.lanes |= t), (Ta |= t), e);
  }
  function Zm(t, e, n, a, s) {
    var u = ot.p;
    ot.p = u !== 0 && 8 > u ? u : 8;
    var f = nt.T,
      v = {};
    ((v.types = f !== null ? f.types : null), (nt.T = v), tc(t, !1, e, n));
    try {
      var T = s(),
        M = nt.S;
      if (
        (M !== null && M(v, T), T !== null && typeof T == 'object' && typeof T.then == 'function')
      ) {
        var _ = Ix(T, a);
        Yl(t, e, _, Fe(t));
      } else Yl(t, e, a, Fe(t));
    } catch (H) {
      Yl(t, e, { then: function () {}, status: 'rejected', reason: H }, Fe());
    } finally {
      ((ot.p = u), f !== null && v.types !== null && (f.types = v.types), (nt.T = f));
    }
  }
  function ib() {}
  function Ir(t, e, n, a) {
    if (t.tag !== 5) throw Error(o(476));
    var s = Km(t).queue;
    Zm(
      t,
      s,
      e,
      he,
      n === null
        ? ib
        : function () {
            return (Jm(t), n(a));
          }
    );
  }
  function Km(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: he,
      baseState: he,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: $n,
        lastRenderedState: he,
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
          lastRenderedReducer: $n,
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
  function Jm(t) {
    var e = Km(t);
    (e.next === null && (e = t.alternate.memoizedState), Yl(t, e.next.queue, {}, Fe()));
  }
  function Wr() {
    return ge(el);
  }
  function Pm() {
    return Ft().memoizedState;
  }
  function Fm() {
    return Ft().memoizedState;
  }
  function lb(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = Fe();
          t = ma(n);
          var a = pa(e, t, n);
          (a !== null && (He(a, e, n), _l(a, e, n)), (e = { cache: Cr() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function sb(t, e, n) {
    var a = Fe();
    ((n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      yu(t) ? Im(e, n) : ((n = vr(t, e, n, a)), n !== null && (He(n, t, a), Wm(n, e, a))));
  }
  function $m(t, e, n) {
    var a = Fe();
    Yl(t, e, n, a);
  }
  function Yl(t, e, n, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (yu(t)) Im(e, s);
    else {
      var u = t.alternate;
      if (
        t.lanes === 0 &&
        (u === null || u.lanes === 0) &&
        ((u = e.lastRenderedReducer), u !== null)
      )
        try {
          var f = e.lastRenderedState,
            v = u(f, n);
          if (((s.hasEagerState = !0), (s.eagerState = v), Qe(v, f)))
            return (Ks(t, e, s, 0), Ht === null && Zs(), !1);
        } catch {
        } finally {
        }
      if (((n = vr(t, e, s, a)), n !== null)) return (He(n, t, a), Wm(n, e, a), !0);
    }
    return !1;
  }
  function tc(t, e, n, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: kc(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      yu(t))
    ) {
      if (e) throw Error(o(479));
    } else ((e = vr(t, n, a, 2)), e !== null && He(e, t, 2));
  }
  function yu(t) {
    var e = t.alternate;
    return t === ft || (e !== null && e === ft);
  }
  function Im(t, e) {
    _i = ru = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function Wm(t, e, n) {
    if ((n & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), th(t, n));
    }
  }
  var gu = {
      readContext: ge,
      use: du,
      useCallback: Qt,
      useContext: Qt,
      useEffect: Qt,
      useImperativeHandle: Qt,
      useLayoutEffect: Qt,
      useInsertionEffect: Qt,
      useMemo: Qt,
      useReducer: Qt,
      useRef: Qt,
      useState: Qt,
      useDebugValue: Qt,
      useDeferredValue: Qt,
      useTransition: Qt,
      useSyncExternalStore: Qt,
      useId: Qt,
      useHostTransitionStatus: Qt,
      useFormState: Qt,
      useActionState: Qt,
      useOptimistic: Qt,
      useMemoCache: Qt,
      useCacheRefresh: Qt,
      useEffectEvent: Qt,
    },
    tp = {
      readContext: ge,
      use: du,
      useCallback: function (t, e) {
        return ((je().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: ge,
      useEffect: Bm,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), mu(4194308, 4, qm.bind(null, e, t), n));
      },
      useLayoutEffect: function (t, e) {
        return mu(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        mu(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var n = je();
        e = e === void 0 ? null : e;
        var a = t();
        if (Ia) {
          la(!0);
          try {
            t();
          } finally {
            la(!1);
          }
        }
        return ((n.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, n) {
        var a = je();
        if (n !== void 0) {
          var s = n(e);
          if (Ia) {
            la(!0);
            try {
              n(e);
            } finally {
              la(!1);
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
          (t = t.dispatch = sb.bind(null, ft, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = je();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = Kr(t);
        var e = t.queue,
          n = $m.bind(null, ft, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: Fr,
      useDeferredValue: function (t, e) {
        var n = je();
        return $r(n, t, e);
      },
      useTransition: function () {
        var t = Kr(!1);
        return ((t = Zm.bind(null, ft, t.queue, !0, !1)), (je().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var a = ft,
          s = je();
        if (pt) {
          if (n === void 0) throw Error(o(407));
          n = n();
        } else {
          if (((n = e()), Ht === null)) throw Error(o(349));
          (Tt & 127) !== 0 || Sm(a, e, n);
        }
        s.memoizedState = n;
        var u = { value: n, getSnapshot: e };
        return (
          (s.queue = u),
          Bm(wm.bind(null, a, u, t), [t]),
          (a.flags |= 2048),
          Ui(9, { destroy: void 0 }, Tm.bind(null, a, u, n, e), null),
          n
        );
      },
      useId: function () {
        var t = je(),
          e = Ht.identifierPrefix;
        if (pt) {
          var n = En,
            a = Nn;
          ((n = (a & ~(1 << (32 - Xe(a) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = cu++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = Wx++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: Wr,
      useFormState: Rm,
      useActionState: Rm,
      useOptimistic: function (t) {
        var e = je();
        e.memoizedState = e.baseState = t;
        var n = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return ((e.queue = n), (e = tc.bind(null, ft, !0, n)), (n.dispatch = e), [t, e]);
      },
      useMemoCache: kr,
      useCacheRefresh: function () {
        return (je().memoizedState = lb.bind(null, ft));
      },
      useEffectEvent: function (t) {
        var e = je(),
          n = { impl: t };
        return (
          (e.memoizedState = n),
          function () {
            if ((jt & 2) !== 0) throw Error(o(440));
            return n.impl.apply(void 0, arguments);
          }
        );
      },
    },
    ep = {
      readContext: ge,
      use: du,
      useCallback: Xm,
      useContext: ge,
      useEffect: Pr,
      useImperativeHandle: Gm,
      useInsertionEffect: Hm,
      useLayoutEffect: Ym,
      useMemo: km,
      useReducer: hu,
      useRef: Um,
      useState: function () {
        return hu($n);
      },
      useDebugValue: Fr,
      useDeferredValue: function (t, e) {
        var n = Ft();
        return Qm(n, Ut.memoizedState, t, e);
      },
      useTransition: function () {
        var t = hu($n)[0],
          e = Ft().memoizedState;
        return [typeof t == 'boolean' ? t : Hl(t), e];
      },
      useSyncExternalStore: bm,
      useId: Pm,
      useHostTransitionStatus: Wr,
      useFormState: zm,
      useActionState: zm,
      useOptimistic: function (t, e) {
        var n = Ft();
        return Am(n, Ut, t, e);
      },
      useMemoCache: kr,
      useCacheRefresh: Fm,
      useEffectEvent: Lm,
    },
    ub = {
      readContext: ge,
      use: du,
      useCallback: Xm,
      useContext: ge,
      useEffect: Pr,
      useImperativeHandle: Gm,
      useInsertionEffect: Hm,
      useLayoutEffect: Ym,
      useMemo: km,
      useReducer: Zr,
      useRef: Um,
      useState: function () {
        return Zr($n);
      },
      useDebugValue: Fr,
      useDeferredValue: function (t, e) {
        var n = Ft();
        return Ut === null ? $r(n, t, e) : Qm(n, Ut.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Zr($n)[0],
          e = Ft().memoizedState;
        return [typeof t == 'boolean' ? t : Hl(t), e];
      },
      useSyncExternalStore: bm,
      useId: Pm,
      useHostTransitionStatus: Wr,
      useFormState: Vm,
      useActionState: Vm,
      useOptimistic: function (t, e) {
        var n = Ft();
        return Ut !== null ? Am(n, Ut, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: kr,
      useCacheRefresh: Fm,
      useEffectEvent: Lm,
    };
  function ec(t, e, n, a) {
    ((e = t.memoizedState),
      (n = n(a, e)),
      (n = n == null ? e : X({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var nc = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var a = Fe(),
        s = ma(a);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = pa(t, s, a)),
        e !== null && (He(e, t, a), _l(e, t, a)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var a = Fe(),
        s = ma(a);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = pa(t, s, a)),
        e !== null && (He(e, t, a), _l(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = Fe(),
        a = ma(n);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = pa(t, a, n)),
        e !== null && (He(e, t, n), _l(e, t, n)));
    },
  };
  function np(t, e, n, a, s, u, f) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(a, u, f)
        : e.prototype && e.prototype.isPureReactComponent
          ? !Al(n, a) || !Al(s, u)
          : !0
    );
  }
  function ap(t, e, n, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, a),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, a),
      e.state !== t && nc.enqueueReplaceState(e, e.state, null));
  }
  function Wa(t, e) {
    var n = e;
    if ('ref' in e) {
      n = {};
      for (var a in e) a !== 'ref' && (n[a] = e[a]);
    }
    if ((t = t.defaultProps)) {
      n === e && (n = X({}, n));
      for (var s in t) n[s] === void 0 && (n[s] = t[s]);
    }
    return n;
  }
  function ip(t) {
    Qs(t);
  }
  function lp(t) {
    console.error(t);
  }
  function sp(t) {
    Qs(t);
  }
  function vu(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function up(t, e, n) {
    try {
      var a = t.onCaughtError;
      a(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function ac(t, e, n) {
    return (
      (n = ma(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        vu(t, e);
      }),
      n
    );
  }
  function op(t) {
    return ((t = ma(t)), (t.tag = 3), t);
  }
  function rp(t, e, n, a) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var u = a.value;
      ((t.payload = function () {
        return s(u);
      }),
        (t.callback = function () {
          up(e, n, a);
        }));
    }
    var f = n.stateNode;
    f !== null &&
      typeof f.componentDidCatch == 'function' &&
      (t.callback = function () {
        (up(e, n, a),
          typeof s != 'function' && (wa === null ? (wa = new Set([this])) : wa.add(this)));
        var v = a.stack;
        this.componentDidCatch(a.value, { componentStack: v !== null ? v : '' });
      });
  }
  function ob(t, e, n, a, s) {
    if (((n.flags |= 32768), a !== null && typeof a == 'object' && typeof a.then == 'function')) {
      if (((e = n.alternate), e !== null && Qa(e, n, s, !0), (n = ve.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              Ee === null ? Hu() : n.alternate === null && Zt === 0 && (Zt = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              a === iu
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([a])) : e.add(a),
                  qc(t, a, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              a === iu
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([a]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([a])) : n.add(a)),
                  qc(t, a, s)),
              !1
            );
        }
        throw Error(o(435, n.tag));
      }
      return (qc(t, a, s), Hu(), !1);
    }
    if (pt)
      return (
        (e = ve.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            a !== wr && ((t = Error(o(422), { cause: a })), Ml(nn(t, n))))
          : (a !== wr && ((e = Error(o(423), { cause: a })), Ml(nn(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (a = nn(a, n)),
            (s = ac(t.stateNode, a, s)),
            zr(t, s),
            Zt !== 4 && (Zt = 2)),
        !1
      );
    var u = Error(o(520), { cause: a });
    if (((u = nn(u, n)), Jl === null ? (Jl = [u]) : Jl.push(u), Zt !== 4 && (Zt = 2), e === null))
      return !0;
    ((a = nn(a, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = ac(n.stateNode, a, t)),
            zr(n, t),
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
                  (wa === null || !wa.has(u)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = op(s)),
              rp(s, t, n, a),
              zr(n, s),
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
  var ic = Error(o(461)),
    ee = !1;
  function ie(t, e, n, a) {
    e.child = t === null ? hm(e, null, n, a) : $a(e, t.child, n, a);
  }
  function cp(t, e, n, a, s) {
    n = n.render;
    var u = e.ref;
    if ('ref' in a) {
      var f = {};
      for (var v in a) v !== 'ref' && (f[v] = a[v]);
    } else f = a;
    return (
      Za(e),
      (a = Yr(t, e, n, f, u, s)),
      (v = qr()),
      t !== null && !ee
        ? (Gr(t, e, s), In(t, e, s))
        : (pt && v && $s(e), (e.flags |= 1), ie(t, e, a, s), e.child)
    );
  }
  function fp(t, e, n, a, s) {
    if (t === null) {
      var u = n.type;
      return typeof u == 'function' && !xr(u) && u.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = u), dp(t, e, u, a, s))
        : ((t = Ps(n.type, null, a, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((u = t.child), !dc(t, s))) {
      var f = u.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : Al), n(f, a) && t.ref === e.ref))
        return In(t, e, s);
    }
    return ((e.flags |= 1), (t = Zn(u, a)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function dp(t, e, n, a, s) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (Al(u, a) && t.ref === e.ref)
        if (((ee = !1), (e.pendingProps = a = u), dc(t, s))) (t.flags & 131072) !== 0 && (ee = !0);
        else return ((e.lanes = t.lanes), In(t, e, s));
    }
    return lc(t, e, n, a, s);
  }
  function hp(t, e, n, a) {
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
        return mp(t, e, u, n, a);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && nu(e, u !== null ? u.cachePool : null),
          u !== null ? ym(e, u) : Vr(),
          gm(e));
      else return ((a = e.lanes = 536870912), mp(t, e, u !== null ? u.baseLanes | n : n, n, a));
    } else
      u !== null
        ? (nu(e, u.cachePool), ym(e, u), va(), (e.memoizedState = null))
        : (t !== null && nu(e, null), Vr(), va());
    return (ie(t, e, s, n), e.child);
  }
  function ql(t, e) {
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
  function mp(t, e, n, a, s) {
    var u = Mr();
    return (
      (u = u === null ? null : { parent: Wt._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: n, cachePool: u }),
      t !== null && nu(e, null),
      Vr(),
      gm(e),
      t !== null && Qa(t, e, a, !0),
      (e.childLanes = s),
      null
    );
  }
  function xu(t, e) {
    return (
      (e = bu({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function pp(t, e, n) {
    return (
      $a(e, t.child, null, n),
      (t = xu(e, e.pendingProps)),
      (t.flags |= 2),
      Ze(e),
      (e.memoizedState = null),
      t
    );
  }
  function rb(t, e, n) {
    var a = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (pt) {
        if (a.mode === 'hidden')
          return (
            (t = xu(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            ql(null, t)
          );
        if (
          (Br(e),
          (t = Yt)
            ? ((t = q0(t, sn)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: oa !== null ? { id: Nn, overflow: En } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Ih(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Yt = null)))
            : (t = null),
          t === null)
        )
          throw ca(e);
        return ((e.lanes = 536870912), null);
      }
      return xu(e, a);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var f = u.dehydrated;
      if ((Br(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = pp(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(o(558));
      else if ((ee || Qa(t, e, n, !1), (s = (n & t.childLanes) !== 0), ee || s)) {
        if (ya.current === null) {
          if (((a = Ht), a !== null && ((f = eh(a, n)), f !== 0 && f !== u.retryLane)))
            throw ((u.retryLane = f), qa(t, f), He(a, t, f), ic);
          Hu();
        }
        e = pp(t, e, n);
      } else
        ((t = u.treeContext),
          (Yt = on(f.nextSibling)),
          (oe = e),
          (pt = !0),
          (ra = null),
          (sn = !1),
          t !== null && em(e, t),
          (e = xu(e, a)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = Zn(t.child, { mode: a.mode, children: a.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function Bi(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(o(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function lc(t, e, n, a, s) {
    return (
      Za(e),
      (n = Yr(t, e, n, a, void 0, s)),
      (a = qr()),
      t !== null && !ee
        ? (Gr(t, e, s), In(t, e, s))
        : (pt && a && $s(e), (e.flags |= 1), ie(t, e, n, s), e.child)
    );
  }
  function yp(t, e, n, a, s, u) {
    return (
      Za(e),
      (e.updateQueue = null),
      (n = xm(e, a, n, s)),
      vm(t),
      (a = qr()),
      t !== null && !ee
        ? (Gr(t, e, u), In(t, e, u))
        : (pt && a && $s(e), (e.flags |= 1), ie(t, e, n, u), e.child)
    );
  }
  function gp(t, e, n, a, s) {
    if ((Za(e), e.stateNode === null)) {
      var u = Ci,
        f = n.contextType;
      (typeof f == 'object' && f !== null && (u = ge(f)),
        (u = new n(a, u)),
        (e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = nc),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = a),
        (u.state = e.memoizedState),
        (u.refs = {}),
        Or(e),
        (f = n.contextType),
        (u.context = typeof f == 'object' && f !== null ? ge(f) : Ci),
        (u.state = e.memoizedState),
        (f = n.getDerivedStateFromProps),
        typeof f == 'function' && (ec(e, n, f, a), (u.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof u.getSnapshotBeforeUpdate == 'function' ||
          (typeof u.UNSAFE_componentWillMount != 'function' &&
            typeof u.componentWillMount != 'function') ||
          ((f = u.state),
          typeof u.componentWillMount == 'function' && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == 'function' && u.UNSAFE_componentWillMount(),
          f !== u.state && nc.enqueueReplaceState(u, u.state, null),
          Ul(e, a, u, s),
          Vl(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      u = e.stateNode;
      var v = e.memoizedProps,
        T = Wa(n, v);
      u.props = T;
      var M = u.context,
        _ = n.contextType;
      ((f = Ci), typeof _ == 'object' && _ !== null && (f = ge(_)));
      var H = n.getDerivedStateFromProps;
      ((_ = typeof H == 'function' || typeof u.getSnapshotBeforeUpdate == 'function'),
        (v = e.pendingProps !== v),
        _ ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((v || M !== f) && ap(e, u, a, f)),
        (ha = !1));
      var C = e.memoizedState;
      ((u.state = C),
        Ul(e, a, u, s),
        Vl(),
        (M = e.memoizedState),
        v || C !== M || ha
          ? (typeof H == 'function' && (ec(e, n, H, a), (M = e.memoizedState)),
            (T = ha || np(e, n, T, a, C, M, f))
              ? (_ ||
                  (typeof u.UNSAFE_componentWillMount != 'function' &&
                    typeof u.componentWillMount != 'function') ||
                  (typeof u.componentWillMount == 'function' && u.componentWillMount(),
                  typeof u.UNSAFE_componentWillMount == 'function' &&
                    u.UNSAFE_componentWillMount()),
                typeof u.componentDidMount == 'function' && (e.flags |= 4194308))
              : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
                (e.memoizedProps = a),
                (e.memoizedState = M)),
            (u.props = a),
            (u.state = M),
            (u.context = f),
            (a = T))
          : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308), (a = !1)));
    } else {
      ((u = e.stateNode),
        Rr(t, e),
        (f = e.memoizedProps),
        (_ = Wa(n, f)),
        (u.props = _),
        (H = e.pendingProps),
        (C = u.context),
        (M = n.contextType),
        (T = Ci),
        typeof M == 'object' && M !== null && (T = ge(M)),
        (v = n.getDerivedStateFromProps),
        (M = typeof v == 'function' || typeof u.getSnapshotBeforeUpdate == 'function') ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((f !== H || C !== T) && ap(e, u, a, T)),
        (ha = !1),
        (C = e.memoizedState),
        (u.state = C),
        Ul(e, a, u, s),
        Vl());
      var O = e.memoizedState;
      f !== H || C !== O || ha || (t !== null && t.dependencies !== null && tu(t.dependencies))
        ? (typeof v == 'function' && (ec(e, n, v, a), (O = e.memoizedState)),
          (_ =
            ha ||
            np(e, n, _, a, C, O, T) ||
            (t !== null && t.dependencies !== null && tu(t.dependencies)))
            ? (M ||
                (typeof u.UNSAFE_componentWillUpdate != 'function' &&
                  typeof u.componentWillUpdate != 'function') ||
                (typeof u.componentWillUpdate == 'function' && u.componentWillUpdate(a, O, T),
                typeof u.UNSAFE_componentWillUpdate == 'function' &&
                  u.UNSAFE_componentWillUpdate(a, O, T)),
              typeof u.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof u.componentDidUpdate != 'function' ||
                (f === t.memoizedProps && C === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != 'function' ||
                (f === t.memoizedProps && C === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = O)),
          (u.props = a),
          (u.state = O),
          (u.context = T),
          (a = _))
        : (typeof u.componentDidUpdate != 'function' ||
            (f === t.memoizedProps && C === t.memoizedState) ||
            (e.flags |= 4),
          typeof u.getSnapshotBeforeUpdate != 'function' ||
            (f === t.memoizedProps && C === t.memoizedState) ||
            (e.flags |= 1024),
          (a = !1));
    }
    return (
      (u = a),
      Bi(t, e),
      (a = (e.flags & 128) !== 0),
      u || a
        ? ((u = e.stateNode),
          (n = a && typeof n.getDerivedStateFromError != 'function' ? null : u.render()),
          (e.flags |= 1),
          t !== null && a
            ? ((e.child = $a(e, t.child, null, s)), (e.child = $a(e, null, n, s)))
            : ie(t, e, n, s),
          (e.memoizedState = u.state),
          (t = e.child))
        : (t = In(t, e, s)),
      t
    );
  }
  function vp(t, e, n, a) {
    return (Xa(), (e.flags |= 256), ie(t, e, n, a), e.child);
  }
  var sc = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function uc(t) {
    return { baseLanes: t, cachePool: um() };
  }
  function oc(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= Pe), t);
  }
  function xp(t, e, n) {
    var a = e.pendingProps,
      s = !1,
      u = (e.flags & 128) !== 0,
      f;
    if (
      ((f = u) || (f = t !== null && t.memoizedState === null ? !1 : (xe.current & 2) !== 0),
      f && ((s = !0), (e.flags &= -129)),
      (f = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (pt) {
        if (
          (s ? ga(e) : va(),
          (t = Yt)
            ? ((t = q0(t, sn)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: oa !== null ? { id: Nn, overflow: En } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Ih(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Yt = null)))
            : (t = null),
          t === null)
        )
          throw ca(e);
        return (of(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = a.children),
        (a = a.fallback),
        s
          ? (va(),
            (s = e.mode),
            (u = bu({ mode: 'hidden', children: u }, s)),
            (a = Ga(a, s, n, null)),
            (u.return = e),
            (a.return = e),
            (u.sibling = a),
            (e.child = u),
            (a = e.child),
            (a.memoizedState = uc(n)),
            (a.childLanes = oc(t, f, n)),
            (e.memoizedState = sc),
            ql(null, a))
          : (ga(e), rc(e, u))
      );
    }
    var v = t.memoizedState;
    if (v !== null) {
      var T = v.dehydrated;
      if (T !== null) return cb(t, e, u, f, a, T, v, n);
    }
    return s
      ? (va(),
        (s = a.fallback),
        (u = e.mode),
        (v = t.child),
        (T = v.sibling),
        (a = Zn(v, { mode: 'hidden', children: a.children })),
        (a.subtreeFlags = v.subtreeFlags & 1206910976),
        T !== null ? (s = Zn(T, s)) : ((s = Ga(s, u, n, null)), (s.flags |= 2)),
        (s.return = e),
        (a.return = e),
        (a.sibling = s),
        (e.child = a),
        ql(null, a),
        (a = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = uc(n))
          : ((u = s.cachePool),
            u !== null
              ? ((v = Wt._currentValue), (u = u.parent !== v ? { parent: v, pool: v } : u))
              : (u = um()),
            (s = { baseLanes: s.baseLanes | n, cachePool: u })),
        (a.memoizedState = s),
        (a.childLanes = oc(t, f, n)),
        (e.memoizedState = sc),
        ql(t.child, a))
      : (ga(e),
        (n = t.child),
        (t = n.sibling),
        (n = Zn(n, { mode: 'visible', children: a.children })),
        (n.return = e),
        (n.sibling = null),
        t !== null &&
          ((f = e.deletions), f === null ? ((e.deletions = [t]), (e.flags |= 16)) : f.push(t)),
        (e.child = n),
        (e.memoizedState = null),
        n);
  }
  function rc(t, e) {
    return ((e = bu({ mode: 'visible', children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function bu(t, e) {
    return ((t = Ve(22, t, null, e)), (t.lanes = 0), t);
  }
  function Su(t, e, n) {
    return (
      $a(e, t.child, null, n),
      (t = rc(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function cb(t, e, n, a, s, u, f, v) {
    if (n)
      return e.flags & 256
        ? (ga(e), (e.flags &= -257), Su(t, e, v))
        : e.memoizedState !== null
          ? (va(), (e.child = t.child), (e.flags |= 128), null)
          : (va(),
            (u = s.fallback),
            (f = e.mode),
            (s = bu({ mode: 'visible', children: s.children }, f)),
            (u = Ga(u, f, v, null)),
            (u.flags |= 2),
            (s.return = e),
            (u.return = e),
            (s.sibling = u),
            (e.child = s),
            $a(e, t.child, null, v),
            (s = e.child),
            (s.memoizedState = uc(v)),
            (s.childLanes = oc(t, a, v)),
            (e.memoizedState = sc),
            ql(null, s));
    if ((ga(e), of(u))) {
      if (((a = u.nextSibling && u.nextSibling.dataset), a)) var T = a.dgst;
      return (
        (a = T),
        a !== '' &&
          ((s = Error(o(419))),
          (s.stack = ''),
          (s.digest = a),
          Ml({ value: s, source: null, stack: null })),
        Su(t, e, v)
      );
    }
    if ((ee || Qa(t, e, v, !1), (a = (v & t.childLanes) !== 0), ee || a)) {
      if (ya.current !== null) return Su(t, e, v);
      if (((a = Ht), a !== null && ((s = eh(a, v)), s !== 0 && s !== f.retryLane)))
        throw ((f.retryLane = s), qa(t, s), He(a, t, s), ic);
      return (uf(u) || Hu(), Su(t, e, v));
    }
    return uf(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = f.treeContext),
        (Yt = on(u.nextSibling)),
        (oe = e),
        (pt = !0),
        (ra = null),
        (sn = !1),
        t !== null && em(e, t),
        (e = rc(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function bp(t, e, n) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), Ws(t.return, e, n));
  }
  function Sp(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && ou(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function Tu(t, e, n, a, s, u) {
    var f = t.memoizedState;
    f === null
      ? (t.memoizedState = {
          isBackwards: e,
          rendering: null,
          renderingStartTime: 0,
          last: a,
          tail: n,
          tailMode: s,
          treeForkCount: u,
        })
      : ((f.isBackwards = e),
        (f.rendering = null),
        (f.renderingStartTime = 0),
        (f.last = a),
        (f.tail = n),
        (f.tailMode = s),
        (f.treeForkCount = u));
  }
  function cc(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function fc(t, e, n) {
    var a = e.pendingProps,
      s = a.revealOrder,
      u = a.tail;
    a = a.children;
    var f = xe.current;
    if (e.flags & 128) return (Bl(e, f), null);
    var v = (f & 2) !== 0;
    if (
      (v ? ((f = (f & 1) | 2), (e.flags |= 128)) : (f &= 1),
      Bl(e, f),
      s === 'backwards' && t !== null ? (cc(t), ie(t, e, a, n), cc(t)) : ie(t, e, a, n),
      (a = pt ? jl : 0),
      !v && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && bp(t, n, e);
        else if (t.tag === 19) bp(t, n, e);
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
        ((n = Sp(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), cc(e)),
          Tu(e, !0, s, null, u, a));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && ou(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        Tu(e, !0, n, null, u, a);
        break;
      case 'together':
        Tu(e, !1, null, null, void 0, a);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = Sp(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          Tu(e, !1, s, n, u, a));
    }
    return e.child;
  }
  function Tp(t, e, n) {
    var a = e.pendingProps;
    return (fa(e, e.type, a.value), ie(t, e, a.children, n), e.child);
  }
  function In(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (Ta |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((Qa(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(o(153));
    if (e.child !== null) {
      for (t = e.child, n = Zn(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = Zn(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function dc(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && tu(t)));
  }
  function fb(t, e, n) {
    switch (e.tag) {
      case 3:
        (Mt(e, e.stateNode.containerInfo), fa(e, Wt, t.memoizedState.cache), Xa());
        break;
      case 27:
      case 5:
        Ae(e);
        break;
      case 4:
        Mt(e, e.stateNode.containerInfo);
        break;
      case 10:
        fa(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), Br(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (ga(e), (e.flags |= 128), null);
          a = Qa(t, e, n, !1);
          var s = e.child.childLanes;
          return a || (n & s) !== 0
            ? xp(t, e, n)
            : (ga(e), (t = In(t, e, n)), t !== null ? t.sibling : null);
        }
        ga(e);
        break;
      case 19:
        if (e.flags & 128) return fc(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (a = (n & e.childLanes) !== 0),
          a || (Qa(t, e, n, !1), (a = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (a) return fc(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          Bl(e, xe.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), hp(t, e, n, e.pendingProps));
      case 24:
        fa(e, Wt, t.memoizedState.cache);
    }
    return In(t, e, n);
  }
  function wp(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) ee = !0;
      else {
        if (!dc(t, n) && (e.flags & 128) === 0) return ((ee = !1), fb(t, e, n));
        ee = (t.flags & 131072) !== 0;
      }
    else ((ee = !1), pt && (e.flags & 1048576) !== 0 && tm(e, jl, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = Pa(e.elementType)), (e.type = t), typeof t == 'function'))
            xr(t)
              ? ((a = Wa(t, a)), (e.tag = 1), (e = gp(null, e, t, a, n)))
              : ((e.tag = 0), (e = lc(null, e, t, a, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === Q) {
                ((e.tag = 11), (e = cp(null, e, t, a, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 14), (e = fp(null, e, t, a, n)));
                break t;
              } else if (s === Ct) {
                ((e.tag = 10), (e.type = t), (e = Tp(null, e, n)));
                break t;
              }
            }
            throw ((e = St(t) || t), Error(o(306, e, '')));
          }
        }
        return e;
      case 0:
        return lc(t, e, e.type, e.pendingProps, n);
      case 1:
        return ((a = e.type), (s = Wa(a, e.pendingProps)), gp(t, e, a, s, n));
      case 3:
        t: {
          if ((Mt(e, e.stateNode.containerInfo), t === null)) throw Error(o(387));
          a = e.pendingProps;
          var u = e.memoizedState;
          ((s = u.element), Rr(t, e), Ul(e, a, null, n));
          var f = e.memoizedState;
          if (
            ((a = f.cache),
            fa(e, Wt, a),
            a !== u.cache && Ar(e, [Wt], n, !0),
            Vl(),
            (a = f.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: a, isDehydrated: !1, cache: f.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = vp(t, e, a, n);
              break t;
            } else if (a !== s) {
              ((s = nn(Error(o(424)), e)), Ml(s), (e = vp(t, e, a, n)));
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
                Yt = on(t.firstChild),
                  oe = e,
                  pt = !0,
                  ra = null,
                  sn = !0,
                  n = hm(e, null, a, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((Xa(), a === s)) {
              e = In(t, e, n);
              break t;
            }
            ie(t, e, a, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          Bi(t, e),
          t === null
            ? (n = J0(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : pt || (e.stateNode = C0(e.type, e.pendingProps, Tn.current, e))
            : (e.memoizedState = J0(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          Ae(e),
          t === null &&
            pt &&
            ((a = e.stateNode = k0(e.type, e.pendingProps, Tn.current)),
            (oe = e),
            (sn = !0),
            (s = Yt),
            Aa(e.type) ? ((rf = s), (Yt = on(a.firstChild))) : (Yt = s)),
          ie(t, e, e.pendingProps.children, n),
          Bi(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            pt &&
            ((s = a = Yt) &&
              ((a = l2(a, e.type, e.pendingProps, sn)),
              a !== null
                ? ((e.stateNode = a), (oe = e), (Yt = on(a.firstChild)), (sn = !1), (s = !0))
                : (s = !1)),
            s || ca(e)),
          Ae(e),
          (s = e.type),
          (u = e.pendingProps),
          (f = t !== null ? t.memoizedProps : null),
          (a = u.children),
          Wc(s, u) ? (a = null) : f !== null && Wc(s, f) && (e.flags |= 32),
          e.memoizedState !== null && ((s = Yr(t, e, tb, null, null, n)), (el._currentValue = s)),
          Bi(t, e),
          ie(t, e, a, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            pt &&
            ((t = n = Yt) &&
              ((n = s2(n, e.pendingProps, sn)),
              n !== null ? ((e.stateNode = n), (oe = e), (Yt = null), (t = !0)) : (t = !1)),
            t || ca(e)),
          null
        );
      case 13:
        return xp(t, e, n);
      case 4:
        return (
          Mt(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = $a(e, null, a, n)) : ie(t, e, a, n),
          e.child
        );
      case 11:
        return cp(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((a = e.pendingProps), Bi(t, e), ie(t, e, a, n), e.child);
      case 8:
        return (ie(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (ie(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return Tp(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (a = e.pendingProps.children),
          Za(e),
          (s = ge(s)),
          (a = a(s)),
          (e.flags |= 1),
          ie(t, e, a, n),
          e.child
        );
      case 14:
        return fp(t, e, e.type, e.pendingProps, n);
      case 15:
        return dp(t, e, e.type, e.pendingProps, n);
      case 19:
        return fc(t, e, n);
      case 31:
        return rb(t, e, n);
      case 22:
        return hp(t, e, n, e.pendingProps);
      case 24:
        return (
          Za(e),
          (a = ge(Wt)),
          t === null
            ? ((s = Mr()),
              s === null &&
                ((s = Ht),
                (u = Cr()),
                (s.pooledCache = u),
                u.refCount++,
                u !== null && (s.pooledCacheLanes |= n),
                (s = u)),
              (e.memoizedState = { parent: a, cache: s }),
              Or(e),
              fa(e, Wt, s))
            : ((t.lanes & n) !== 0 && (Rr(t, e), Ul(e, null, null, n), Vl()),
              (s = t.memoizedState),
              (u = e.memoizedState),
              s.parent !== a
                ? ((s = { parent: a, cache: a }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  fa(e, Wt, a))
                : ((a = u.cache), fa(e, Wt, a), a !== s.cache && Ar(e, [Wt], n, !0))),
          ie(t, e, e.pendingProps.children, n),
          e.child
        );
      case 30:
        return (
          e.stateNode === null &&
            (e.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
          (a = e.pendingProps),
          a.name != null && a.name !== 'auto'
            ? (e.flags |= t === null ? 18882560 : 18874368)
            : pt && $s(e),
          t !== null && t.memoizedProps.name !== a.name ? (e.flags |= 4194816) : Bi(t, e),
          ie(t, e, a.children, n),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(o(156, e.tag));
  }
  function Wn(t) {
    t.flags |= 4;
  }
  function hc(t, e, n, a, s) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u = n === null ? I0(e, a) : I0(e, a) && (a.src !== n.src || a.srcSet !== n.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (i0()) t.flags |= 8192;
        else throw ((Fa = iu), Dr);
    } else t.flags &= -16777217;
  }
  function Np(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !W0(e)))
      if (i0()) t.flags |= 8192;
      else throw ((Fa = iu), Dr);
  }
  function wu(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? Id() : 536870912), (t.lanes |= e), (Gi |= e)));
  }
  function Gl(t, e) {
    if (!pt)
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
  function qt(t) {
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
  function db(t, e, n) {
    var a = e.pendingProps;
    switch ((Tr(e), e.tag)) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (qt(e), null);
      case 1:
        return (qt(e), null);
      case 3:
        return (
          (n = e.stateNode),
          (a = null),
          t !== null && (a = t.memoizedState.cache),
          e.memoizedState.cache !== a && (e.flags |= 2048),
          Pn(Wt),
          pe(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (Di(e)
              ? Wn(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), Nr())),
          qt(e),
          null
        );
      case 26:
        var s = e.type,
          u = e.memoizedState;
        return (
          t === null
            ? (Wn(e), u !== null ? (qt(e), Np(e, u)) : (qt(e), hc(e, s, null, a, n)))
            : u
              ? u !== t.memoizedState
                ? (Wn(e), qt(e), Np(e, u))
                : (qt(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== a && Wn(e), qt(e), hc(e, s, t, a, n)),
          null
        );
      case 27:
        if ((Hn(e), (n = Tn.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && Wn(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(o(166));
            return (qt(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = ze.current), Di(e) ? nm(e) : ((t = k0(s, a, n)), (e.stateNode = t), Wn(e)));
        }
        return (qt(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((Hn(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && Wn(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(o(166));
            return (qt(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = ze.current), Di(e))) nm(e);
          else {
            var f = Wl(Tn.current);
            switch (u) {
              case 1:
                u = f.createElementNS('http://www.w3.org/2000/svg', s);
                break;
              case 2:
                u = f.createElementNS('http://www.w3.org/1998/Math/MathML', s);
                break;
              default:
                switch (s) {
                  case 'svg':
                    u = f.createElementNS('http://www.w3.org/2000/svg', s);
                    break;
                  case 'math':
                    u = f.createElementNS('http://www.w3.org/1998/Math/MathML', s);
                    break;
                  case 'script':
                    ((u = f.createElement('div')),
                      (u.innerHTML = '<script><\/script>'),
                      (u = u.removeChild(u.firstChild)));
                    break;
                  case 'select':
                    ((u =
                      typeof a.is == 'string'
                        ? f.createElement('select', { is: a.is })
                        : f.createElement('select')),
                      a.multiple ? (u.multiple = !0) : a.size && (u.size = a.size));
                    break;
                  default:
                    u =
                      typeof a.is == 'string'
                        ? f.createElement(s, { is: a.is })
                        : f.createElement(s);
                }
            }
            ((u[ye] = e), (u[_e] = a));
            t: for (f = e.child; f !== null;) {
              if (f.tag === 5 || f.tag === 6) u.appendChild(f.stateNode);
              else if (f.tag !== 4 && f.tag !== 27 && f.child !== null) {
                ((f.child.return = f), (f = f.child));
                continue;
              }
              if (f === e) break t;
              for (; f.sibling === null;) {
                if (f.return === null || f.return === e) break t;
                f = f.return;
              }
              ((f.sibling.return = f.return), (f = f.sibling));
            }
            e.stateNode = u;
            t: switch ((Se(u, s, a), s)) {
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
            a && Wn(e);
          }
        }
        return (
          qt(e),
          (e.subtreeFlags &= -33554433),
          hc(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && Wn(e);
        else {
          if (typeof a != 'string' && e.stateNode === null) throw Error(o(166));
          if (((t = Tn.current), Di(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (a = null), (s = oe), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            ((t[ye] = e),
              (t = !!(
                t.nodeValue === n ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                w0(t.nodeValue, n)
              )),
              t || ca(e, !0));
          } else ((t = Wl(t).createTextNode(a)), (t[ye] = e), (e.stateNode = t));
        }
        return (qt(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = Di(e)), n !== null)) {
            if (t === null) {
              if (!a) throw Error(o(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(o(557));
              t[ye] = e;
            } else (Xa(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (qt(e), (t = !1));
          } else
            ((n = Nr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (t = !0));
          if (!t) return e.flags & 256 ? (Ze(e), e) : (Ze(e), null);
          if ((e.flags & 128) !== 0) throw Error(o(558));
        }
        return (qt(e), null);
      case 13:
        if (
          ((a = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((s = Di(e)), a !== null && a.dehydrated !== null)) {
            if (t === null) {
              if (!s) throw Error(o(318));
              if (((s = e.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(o(317));
              s[ye] = e;
            } else (Xa(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (qt(e), (s = !1));
          } else
            ((s = Nr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = s),
              (s = !0));
          if (!s) return e.flags & 256 ? (Ze(e), e) : (Ze(e), null);
        }
        return (
          Ze(e),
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
              wu(e, e.updateQueue),
              qt(e),
              null)
        );
      case 4:
        return (
          pe(),
          t === null && Jc(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          qt(e),
          null
        );
      case 10:
        return (Pn(e.type), qt(e), null);
      case 19:
        if ((Lr(e), (a = e.memoizedState), a === null)) return (qt(e), null);
        if (((s = (e.flags & 128) !== 0), (u = a.rendering), u === null))
          if (s) Gl(a, !1);
          else {
            if (Zt !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = ou(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      Gl(a, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      wu(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    ($h(n, t), (n = n.sibling));
                  return (Bl(e, (xe.current & 1) | 2), pt && Kn(e, a.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            a.tail !== null &&
              qe() > Vu &&
              ((e.flags |= 128), (s = !0), Gl(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = ou(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                wu(e, t),
                Gl(a, !0),
                a.tail === null &&
                  a.tailMode !== 'collapsed' &&
                  a.tailMode !== 'visible' &&
                  !u.alternate &&
                  !pt)
              )
                return (qt(e), null);
            } else
              2 * qe() - a.renderingStartTime > Vu &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), Gl(a, !1), (e.lanes = 4194304));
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
            (a.renderingStartTime = qe()),
            (t.sibling = null),
            (u = xe.current),
            (u = s ? (u & 1) | 2 : u & 1),
            a.tailMode === 'visible' || a.tailMode === 'collapsed' || !n || pt
              ? Bl(e, u)
              : ((n = u), Ot(ve, e), Ot(xe, n), Ee === null && (Ee = e)),
            pt && Kn(e, a.treeForkCount),
            t
          );
        }
        return (qt(e), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Ur(),
          (a = e.memoizedState !== null),
          t !== null
            ? (t.memoizedState !== null) !== a && (e.flags |= 8192)
            : a && (e.flags |= 8192),
          a
            ? (n & 536870912) !== 0 &&
              (e.flags & 128) === 0 &&
              (qt(e), e.subtreeFlags & 6 && (e.flags |= 8192))
            : qt(e),
          (n = e.updateQueue),
          n !== null && wu(e, n.retryQueue),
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
          t !== null && Pt(Ja),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          Pn(Wt),
          qt(e),
          null
        );
      case 25:
        return null;
      case 30:
        return ((e.flags |= 33554432), qt(e), null);
    }
    throw Error(o(156, e.tag));
  }
  function hb(t, e) {
    switch ((Tr(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          Pn(Wt),
          pe(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (Hn(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((Ze(e), e.alternate === null)) throw Error(o(340));
          Xa();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((Ze(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(o(340));
          Xa();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (
          Lr(e),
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
        return (pe(), null);
      case 10:
        return (Pn(e.type), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Ur(),
          t !== null && Pt(Ja),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (Pn(Wt), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Ep(t, e) {
    switch ((Tr(e), e.tag)) {
      case 3:
        (Pn(Wt), pe());
        break;
      case 26:
      case 27:
      case 5:
        Hn(e);
        break;
      case 4:
        pe();
        break;
      case 31:
        e.memoizedState !== null && Ze(e);
        break;
      case 13:
        Ze(e);
        break;
      case 19:
        Lr(e);
        break;
      case 10:
        Pn(e.type);
        break;
      case 22:
      case 23:
        (Ze(e), Ur(), t !== null && Pt(Ja));
        break;
      case 24:
        Pn(Wt);
    }
  }
  function Xl(t, e) {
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
              f = n.inst;
            ((a = u()), (f.destroy = a));
          }
          n = n.next;
        } while (n !== s);
      }
    } catch (v) {
      zt(e, e.return, v);
    }
  }
  function xa(t, e, n) {
    try {
      var a = e.updateQueue,
        s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var u = s.next;
        a = u;
        do {
          if ((a.tag & t) === t) {
            var f = a.inst,
              v = f.destroy;
            if (v !== void 0) {
              ((f.destroy = void 0), (s = e));
              var T = n,
                M = v;
              try {
                M();
              } catch (_) {
                zt(s, T, _);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (_) {
      zt(e, e.return, _);
    }
  }
  function Ap(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        pm(e, n);
      } catch (a) {
        zt(t, t.return, a);
      }
    }
  }
  function Cp(t, e, n) {
    ((n.props = Wa(t.type, t.memoizedProps)), (n.state = t.memoizedState));
    try {
      n.componentWillUnmount();
    } catch (a) {
      zt(t, e, a);
    }
  }
  function An(t, e) {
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
              u = kn(t.memoizedProps, s);
            ((s.ref === null || s.ref.name !== u) && (s.ref = _0(u)), (a = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var f = new $e(t);
              (y(t.child, !1, a2, f, void 0, void 0), (t.stateNode = f));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(a)) : (n.current = a);
      }
    } catch (v) {
      zt(t, e, v);
    }
  }
  function be(t, e) {
    var n = t.ref,
      a = t.refCleanup;
    if (n !== null)
      if (typeof a == 'function')
        try {
          a();
        } catch (s) {
          zt(t, e, s);
        } finally {
          ((t.refCleanup = null), (t = t.alternate), t != null && (t.refCleanup = null));
        }
      else if (typeof n == 'function')
        try {
          n(null);
        } catch (s) {
          zt(t, e, s);
        }
      else n.current = null;
  }
  function Nu(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++) Y0(t.stateNode, e[n]);
  }
  function jp(t) {
    for (var e = t.return; e !== null && (pc(e) && Y0(t.stateNode, e.stateNode), !mc(e));)
      e = e.return;
  }
  function kl(t) {
    for (var e = t.return; e !== null && (pc(e) && i2(t.stateNode, e.stateNode), !mc(e));)
      e = e.return;
  }
  function mc(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function pc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function yc(t) {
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
      zt(t, t.return, s);
    }
  }
  function gc(t, e, n) {
    try {
      var a = t.stateNode;
      (Hb(a, t.type, n, e), (a[_e] = e));
    } catch (s) {
      zt(t, t.return, s);
    }
  }
  function Mp(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && Aa(t.type)) || t.tag === 4
    );
  }
  function vc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || Mp(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && Aa(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function xc(t, e, n, a) {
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
            n != null || e.onclick !== null || (e.onclick = wn)),
        Nu(t, a),
        (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (Nu(t, a), (a = null), Aa(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (xc(t, e, n, a), t = t.sibling; t !== null;) (xc(t, e, n, a), (t = t.sibling));
  }
  function Eu(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), Nu(t, a), (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (Nu(t, a), (a = null), Aa(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (Eu(t, e, n, a), t = t.sibling; t !== null;) (Eu(t, e, n, a), (t = t.sibling));
  }
  function Dp(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var a = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (Se(e, a, n), (e[ye] = t), (e[_e] = n));
    } catch (u) {
      zt(t, t.return, u);
    }
  }
  var Au = !1,
    Ke = null;
  function Op(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Au = !0);
  }
  var Cn = null;
  function Rp() {
    var t = Cn;
    return ((Cn = null), t);
  }
  var Ue = 0;
  function Li(t, e, n, a, s) {
    return ((Ue = 0), zp(t.child, e, n, a, s));
  }
  function zp(t, e, n, a, s) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var f = t.stateNode;
        if (a !== null) {
          var v = nf(f);
          (a.push(v), v.view && (u = !0));
        } else u || (nf(f).view && (u = !0));
        ((Au = !0), R0(f, Ue === 0 ? e : e + '_' + Ue, n), Ue++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (zp(t.child, e, n, a, s) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function jn(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? z0(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || jn(t.child, e)),
        (t = t.sibling));
  }
  function Cu(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (Cu(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === 'auto') throw Error(o(544));
          var n = e.name;
          ((e = Qn(e.default, e.share)),
            e !== 'none' && (Li(t, n, e, null, !1) || jn(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function bc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        a = t.memoizedProps,
        s = kn(a, n),
        u = Qn(a.default, n.paired ? a.share : a.enter);
      u !== 'none'
        ? Li(t, s, u, null, !1)
          ? (Cu(t), n.paired || e || Zi(t, a.onEnter))
          : jn(t.child, !1)
        : Cu(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (bc(t, e), (t = t.sibling));
    else Cu(t);
  }
  function Sc(t) {
    if (Ke !== null && Ke.size !== 0) {
      var e = Ke;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null;) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var n = t.memoizedProps,
                a = n.name;
              if (a != null && a !== 'auto') {
                var s = e.get(a);
                if (s !== void 0) {
                  var u = Qn(n.default, n.share);
                  if (
                    (u !== 'none' &&
                      (Li(t, a, u, null, !1)
                        ? ((u = t.stateNode), (s.paired = u), (u.paired = s), Zi(t, n.onShare))
                        : jn(t.child, !1)),
                    e.delete(a),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            Sc(t);
          }
          t = t.sibling;
        }
    }
  }
  function Tc(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        n = kn(e, t.stateNode),
        a = Ke !== null ? Ke.get(n) : void 0,
        s = Qn(e.default, a !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (Li(t, n, s, null, !1)
          ? a !== void 0
            ? ((s = t.stateNode), (a.paired = s), (s.paired = a), Ke.delete(n), Zi(t, e.onShare))
            : Zi(t, e.onExit)
          : jn(t.child, !1)),
        Ke !== null && Sc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Tc(t), (t = t.sibling));
    else Ke !== null && Sc(t);
  }
  function _p(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = kn(e, t.stateNode);
        ((e = Qn(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && Li(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && _p(t);
      t = t.sibling;
    }
  }
  function wc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), jn(t.child, !1));
          }
          wc(t);
        }
        t = t.sibling;
      }
  }
  function ju(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), jn(t.child, !1), wc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (ju(t), (t = t.sibling));
    else wc(t);
  }
  function Vp(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? jn(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && Vp(t),
        (t = t.sibling));
  }
  function Nc(t, e, n, a, s, u, f) {
    for (var v = !1; e !== null;) {
      if (e.tag === 5) {
        var T = e.stateNode;
        if (u !== null && Ue < u.length) {
          var M = u[Ue],
            _ = nf(T);
          (M.view || _.view) && (v = !0);
          var H;
          if ((H = (t.flags & 4) === 0))
            if (_.clip) H = !0;
            else {
              H = M.rect;
              var C = _.rect;
              H = H.y !== C.y || H.x !== C.x || H.height !== C.height || H.width !== C.width;
            }
          (H && (t.flags |= 4),
            _.abs
              ? (_ = !M.abs)
              : ((M = M.rect), (_ = _.rect), (_ = M.height !== _.height || M.width !== _.width)),
            _ && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && R0(T, Ue === 0 ? n : n + '_' + Ue, s),
          (v && (t.flags & 4) !== 0) ||
            (Cn === null && (Cn = []), Cn.push(T, Ue === 0 ? a : a + '_' + Ue, e.memoizedProps)),
          Ue++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && f
            ? (t.flags |= e.flags & 32)
            : Nc(t, e.child, n, a, s, u, f) && (v = !0));
      e = e.sibling;
    }
    return v;
  }
  function Up(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          a = t.stateNode,
          s = kn(n, a),
          u = Qn(n.default, n.update),
          f;
        ((f = t.memoizedState), (t.memoizedState = null), (a = t));
        var v = t.child;
        ((Ue = 0), (s = Nc(a, v, s, s, u, f, !1)), (t.flags & 4) !== 0 && s && Zi(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && Up(t);
      t = t.sibling;
    }
  }
  var re = !1,
    Dt = !1,
    Mn = !1,
    Ec = !1,
    Bp = typeof WeakSet == 'function' ? WeakSet : Set,
    ce = null,
    Dn = !1,
    Ql = !1,
    Mu = !1,
    Ac = !1;
  function mb(t, e, n) {
    if (((t = t.containerInfo), ($c = nl), (t = qh(t)), dr(t))) {
      if ('selectionStart' in t) var a = { start: t.selectionStart, end: t.selectionEnd };
      else
        t: {
          a = ((a = t.ownerDocument) && a.defaultView) || window;
          var s = a.getSelection && a.getSelection();
          if (s && s.rangeCount !== 0) {
            a = s.anchorNode;
            var u = s.anchorOffset,
              f = s.focusNode;
            s = s.focusOffset;
            try {
              (a.nodeType, f.nodeType);
            } catch {
              a = null;
              break t;
            }
            var v = 0,
              T = -1,
              M = -1,
              _ = 0,
              H = 0,
              C = t,
              O = null;
            e: for (;;) {
              for (
                var J;
                C !== a || (u !== 0 && C.nodeType !== 3) || (T = v + u),
                  C !== f || (s !== 0 && C.nodeType !== 3) || (M = v + s),
                  C.nodeType === 3 && (v += C.nodeValue.length),
                  (J = C.firstChild) !== null;
              )
                ((O = C), (C = J));
              for (;;) {
                if (C === t) break e;
                if (
                  (O === a && ++_ === u && (T = v),
                  O === f && ++H === s && (M = v),
                  (J = C.nextSibling) !== null)
                )
                  break;
                ((C = O), (O = C.parentNode));
              }
              C = J;
            }
            a = T === -1 || M === -1 ? null : { start: T, end: M };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      Ic = { focusedElem: t, selectionRange: a },
        nl = !1,
        n = (n & 335544064) === n,
        ce = e,
        e = n ? 9270 : 1024;
      ce !== null;
    ) {
      if (((t = ce), n && ((a = t.deletions), a !== null)))
        for (u = 0; u < a.length; u++) n && Tc(a[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && Op(t), Du(n));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && n && Tc(a), Du(n));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (n && Op(t), Du(n));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (ce = a))
            : (n && _p(t), Du(n)));
      }
    }
    Ke = null;
  }
  function Du(t) {
    for (; ce !== null;) {
      var e = ce,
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
              var f = Wa(e.type, s);
              ((n = u.getSnapshotBeforeUpdate(f, a)), (u.__reactInternalSnapshotBeforeUpdate = n));
            } catch (v) {
              zt(e, e.return, v);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (n = a.nodeType), n === 9)) sf(a);
            else if (n === 1)
              switch (a.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  sf(a);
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
            ((n = kn(a.memoizedProps, a.stateNode)),
            (s = e.memoizedProps),
            (s = Qn(s.default, s.update)),
            s !== 'none' && Li(a, n, s, (a.memoizedState = []), !0));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(o(163));
      }
      if (((a = e.sibling), a !== null)) {
        ((a.return = e.return), (ce = a));
        break;
      }
      ce = e.return;
    }
  }
  function Lp(t, e, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (On(t, n), a & 4 && Xl(5, n));
        break;
      case 1:
        if ((On(t, n), a & 4))
          if (((t = n.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (f) {
              zt(n, n.return, f);
            }
          else {
            var s = Wa(n.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(s, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (f) {
              zt(n, n.return, f);
            }
          }
        (a & 64 && Ap(n), a & 512 && An(n, n.return));
        break;
      case 3:
        if ((On(t, n), a & 64 && ((t = n.updateQueue), t !== null))) {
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
            pm(t, e);
          } catch (f) {
            zt(n, n.return, f);
          }
        }
        break;
      case 27:
        e === null && a & 4 && Dp(n);
      case 26:
      case 5:
        (On(t, n), e === null && a & 4 && yc(n), a & 512 && An(n, n.return));
        break;
      case 12:
        On(t, n);
        break;
      case 31:
        (On(t, n), a & 4 && Gp(t, n));
        break;
      case 13:
        (On(t, n),
          a & 4 && Xp(t, n),
          a & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = Ab.bind(null, n)), u2(t, n)))));
        break;
      case 22:
        if (((a = n.memoizedState !== null || re), !a)) {
          var u = (e !== null && e.memoizedState !== null) || Dt;
          ((e = re),
            (s = Dt),
            (re = a),
            (Dt = u) && !s
              ? ((a = 2), (n.subtreeFlags & 8772) !== 0 && (a |= 1), yn(t, n, a))
              : On(t, n),
            (re = e),
            (Dt = s));
        }
        break;
      case 30:
        (On(t, n), a & 512 && An(n, n.return));
        break;
      case 7:
        a & 512 && An(n, n.return);
      default:
        On(t, n);
    }
  }
  function Cc(t, e) {
    for (t = t.child; t !== null;) (Hp(t, e), (t = t.sibling));
  }
  function Hp(t, e) {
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
              f = u != null && u.hasOwnProperty('display') ? u.display : null;
            s.style.display = f == null || typeof f == 'boolean' ? '' : ('' + f).trim();
          }
        } catch (T) {
          zt(t, t.return, T);
        }
        jc(t, e);
        break;
      case 6:
        try {
          ((t.stateNode.nodeValue = e ? '' : t.memoizedProps), (At = !0));
        } catch (T) {
          zt(t, t.return, T);
        }
        break;
      case 18:
        try {
          var v = t.stateNode;
          e ? O0(v, !0) : O0(t.stateNode, !1);
        } catch (T) {
          zt(t, t.return, T);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && Cc(t, e);
        break;
      default:
        Cc(t, e);
    }
  }
  function jc(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var n = t,
            a = e;
          switch (n.tag) {
            case 4:
              Hp(n, a);
              break t;
            case 22:
              n.memoizedState === null && jc(n, a);
              break t;
            default:
              jc(n, a);
          }
        }
        t = t.sibling;
      }
  }
  function Yp(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), Yp(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && Vs(e)),
      (t.stateNode = null),
      (t.return = null),
      (t.dependencies = null),
      (t.memoizedProps = null),
      (t.memoizedState = null),
      (t.pendingProps = null),
      (t.stateNode = null),
      (t.updateQueue = null));
  }
  var Gt = null,
    Be = !1;
  function mn(t, e, n) {
    for (n = n.child; n !== null;) (qp(t, e, n), (n = n.sibling));
  }
  function qp(t, e, n) {
    if (Ge && typeof Ge.onCommitFiberUnmount == 'function')
      try {
        Ge.onCommitFiberUnmount(ml, n);
      } catch {}
    switch (n.tag) {
      case 26:
        (Dt || be(n, e),
          mn(t, e, n),
          n.memoizedState
            ? n.memoizedState.count--
            : n.stateNode && !Dt && ((n = n.stateNode), n.parentNode.removeChild(n)));
        break;
      case 27:
        (Dt || be(n, e), kl(n));
        var a = Gt,
          s = Be;
        (Aa(n.type) && ((Gt = n.stateNode), (Be = !1)),
          mn(t, e, n),
          Q0(n.stateNode, n.type, n.memoizedProps),
          (Gt = a),
          (Be = s));
        break;
      case 5:
        (Dt || be(n, e), kl(n));
      case 6:
        if (
          (n.tag === 6 && kl(n),
          (a = Gt),
          (s = Be),
          (Gt = null),
          mn(t, e, n),
          (Gt = a),
          (Be = s),
          Gt !== null)
        )
          if (Be)
            try {
              ((Gt.nodeType === 9
                ? Gt.body
                : Gt.nodeName === 'HTML'
                  ? Gt.ownerDocument.body
                  : Gt
              ).removeChild(n.stateNode),
                (At = !0));
            } catch (u) {
              zt(n, e, u);
            }
          else
            try {
              (Gt.removeChild(n.stateNode), (At = !0));
            } catch (u) {
              zt(n, e, u);
            }
        break;
      case 18:
        Gt !== null &&
          (Be
            ? ((t = Gt),
              D0(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              al(t))
            : D0(Gt, n.stateNode));
        break;
      case 4:
        ((a = Gt),
          (s = Be),
          (Gt = n.stateNode.containerInfo),
          (Be = !0),
          mn(t, e, n),
          (Gt = a),
          (Be = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (xa(2, n, e), Dt || xa(4, n, e), mn(t, e, n));
        break;
      case 1:
        (Dt ||
          (be(n, e), (a = n.stateNode), typeof a.componentWillUnmount == 'function' && Cp(n, e, a)),
          mn(t, e, n));
        break;
      case 21:
        mn(t, e, n);
        break;
      case 22:
        ((Dt = (a = Dt) || n.memoizedState !== null), mn(t, e, n), (Dt = a));
        break;
      case 30:
        (be(n, e), mn(t, e, n));
        break;
      case 7:
        (Dt || be(n, e), mn(t, e, n));
        break;
      default:
        mn(t, e, n);
    }
  }
  function Gp(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        al(t);
      } catch (n) {
        zt(e, e.return, n);
      }
    }
  }
  function Xp(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        al(t);
      } catch (n) {
        zt(e, e.return, n);
      }
  }
  function pb(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new Bp()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new Bp()),
          e
        );
      default:
        throw Error(o(435, t.tag));
    }
  }
  function Ou(t, e) {
    var n = pb(t);
    e.forEach(function (a) {
      if (!n.has(a)) {
        n.add(a);
        var s = Cb.bind(null, t, a);
        a.then(s, s);
      }
    });
  }
  function Me(t, e, n) {
    var a = e.deletions;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var u = a[s],
          f = t,
          v = e,
          T = v;
        t: for (; T !== null;) {
          switch (T.tag) {
            case 27:
              if (Aa(T.type)) {
                ((Gt = T.stateNode), (Be = !1));
                break t;
              }
              break;
            case 5:
              ((Gt = T.stateNode), (Be = !1));
              break t;
            case 3:
            case 4:
              ((Gt = T.stateNode.containerInfo), (Be = !0));
              break t;
          }
          T = T.return;
        }
        if (Gt === null) throw Error(o(160));
        (qp(f, v, u),
          (Gt = null),
          (Be = !1),
          (f = u.alternate),
          f !== null && (f.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (kp(e, t, n), (e = e.sibling));
  }
  var pn = null;
  function kp(t, e, n) {
    var a = t.alternate,
      s = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && ((a = t.updateQueue), (a = a !== null ? a.events : null), a !== null))
          for (var u = 0; u < a.length; u++) {
            var f = a[u];
            f.ref.impl = f.nextImpl;
          }
        (Me(e, t, n), De(t), s & 4 && (xa(3, t, t.return), Xl(3, t), xa(5, t, t.return)));
        break;
      case 1:
        (Me(e, t, n),
          De(t),
          s & 512 && (Dt || a === null || be(a, a.return)),
          s & 64 &&
            re &&
            ((t = t.updateQueue),
            t !== null &&
              ((e = t.callbacks),
              e !== null &&
                ((n = t.shared.hiddenCallbacks),
                (t.shared.hiddenCallbacks = n === null ? e : n.concat(e))))));
        break;
      case 26:
        if (((u = pn), Me(e, t, n), De(t), s & 512 && (Dt || a === null || be(a, a.return)), s & 4))
          if (((s = a !== null ? a.memoizedState : null), (n = t.memoizedState), a === null))
            if (n === null)
              if (t.stateNode === null)
                if (re) t.stateNode = C0(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = u.ownerDocument || u));
                    e: switch (e) {
                      case 'title':
                        ((a = s.getElementsByTagName('title')[0]),
                          (!a ||
                            a[gl] ||
                            a[ye] ||
                            a.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            a.hasAttribute('itemprop')) &&
                            ((a = s.createElement(e)),
                            s.head.insertBefore(a, s.querySelector('head > title'))),
                          Se(a, e, n),
                          (a[ye] = t),
                          ue(a),
                          (e = a));
                        break t;
                      case 'link':
                        if ((u = $0('link', 'href', s).get(e + (n.href || '')))) {
                          for (f = 0; f < u.length; f++)
                            if (
                              ((a = u[f]),
                              a.getAttribute('href') ===
                                (n.href == null || n.href === '' ? null : n.href) &&
                                a.getAttribute('rel') === (n.rel == null ? null : n.rel) &&
                                a.getAttribute('title') === (n.title == null ? null : n.title) &&
                                a.getAttribute('crossorigin') ===
                                  (n.crossOrigin == null ? null : n.crossOrigin))
                            ) {
                              u.splice(f, 1);
                              break e;
                            }
                        }
                        ((a = s.createElement(e)), Se(a, e, n), s.head.appendChild(a));
                        break;
                      case 'meta':
                        if ((u = $0('meta', 'content', s).get(e + (n.content || '')))) {
                          for (f = 0; f < u.length; f++)
                            if (
                              ((a = u[f]),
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
                              u.splice(f, 1);
                              break e;
                            }
                        }
                        ((a = s.createElement(e)), Se(a, e, n), s.head.appendChild(a));
                        break;
                      default:
                        throw Error(o(468, e));
                    }
                    ((a[ye] = t), ue(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else re || hf(u, t.type, t.stateNode);
            else t.stateNode = F0(u, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = a.stateNode), e === null || Dt || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? re || hf(u, t.type, t.stateNode) : F0(u, n, t.memoizedProps))
              : n === null && t.stateNode !== null && gc(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (Me(e, t, n),
          De(t),
          s & 512 && (Dt || a === null || be(a, a.return)),
          a !== null && s & 4 && gc(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((u = Mn),
          (Mn = !1),
          Me(e, t, n),
          (Mn = u),
          De(t),
          s & 512 && (Dt || a === null || be(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (bi(e, ''), (At = !0));
          } catch (_) {
            zt(t, t.return, _);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), gc(t, e, a !== null ? a.memoizedProps : e)),
          s & 1024 && (Ec = !0));
        break;
      case 6:
        if ((Me(e, t, n), De(t), s & 4)) {
          if (t.stateNode === null) throw Error(o(162));
          ((e = t.memoizedProps), (n = t.stateNode));
          try {
            ((n.nodeValue = e), (At = !0));
          } catch (_) {
            zt(t, t.return, _);
          }
        }
        break;
      case 3:
        if (
          ((At = !1),
          (Zu = null),
          (u = pn),
          (pn = ts(e.containerInfo)),
          Me(e, t, n),
          (pn = u),
          De(t),
          s & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            al(e.containerInfo);
          } catch (_) {
            zt(t, t.return, _);
          }
        (Ec && ((Ec = !1), Qp(t)), (At = !1));
        break;
      case 4:
        ((s = Mn),
          (Mn = re),
          (a = fh()),
          (u = pn),
          (pn = ts(t.stateNode.containerInfo)),
          Me(e, t, n),
          De(t),
          (pn = u),
          At && Ql && (Mu = !0),
          (At = a),
          (Mn = s));
        break;
      case 12:
        (Me(e, t, n), De(t));
        break;
      case 31:
        (Me(e, t, n),
          De(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Ou(t, e))));
        break;
      case 13:
        (Me(e, t, n),
          De(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (_u = qe()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Ou(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null), (f = a !== null && a.memoizedState !== null));
        var v = re,
          T = Dt,
          M = Mn;
        ((re = v || u),
          (Mn = M || u),
          (Dt = T || f),
          Me(e, t, n),
          (Dt = T),
          (Mn = M),
          (re = v),
          De(t),
          s & 8192 &&
            ((e = t.stateNode),
            (e._visibility = u ? e._visibility & -2 : e._visibility | 1),
            !u ||
              a === null ||
              f ||
              re ||
              Dt ||
              ((e = f || Dt),
              (n = re),
              (a = Dt),
              (re = u || re),
              (Dt = e),
              ba(t, 2),
              (re = n),
              (Dt = a)),
            (!u && Mn) || Cc(t, u)),
          s & 4 &&
            ((e = t.updateQueue),
            e !== null && ((n = e.retryQueue), n !== null && ((e.retryQueue = null), Ou(t, n)))));
        break;
      case 19:
        (Me(e, t, n),
          De(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Ou(t, e))));
        break;
      case 30:
        (s & 512 && (Dt || a === null || be(a, a.return)),
          (s = fh()),
          (u = Ql),
          (f = (n & 335544064) === n),
          (v = t.memoizedProps),
          (Ql = f && Qn(v.default, v.update) !== 'none'),
          Me(e, t, n),
          De(t),
          f && a !== null && At && (t.flags |= 4),
          (Ql = u),
          (At = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (Dt || a === null || be(a, a.return)),
          a && a.stateNode !== null && (a.stateNode._fragmentFiber = t));
      default:
        (Me(e, t, n), De(t));
    }
  }
  function De(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var n, a = t.return; a !== null;) {
          if (Mp(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = t.return; s !== null;) {
          if (pc(s)) {
            var u = s.stateNode;
            a === null ? (a = [u]) : a.push(u);
          }
          if (mc(s)) break;
          s = s.return;
        }
        var f = a;
        if (n == null) throw Error(o(160));
        switch (n.tag) {
          case 27:
            var v = n.stateNode,
              T = vc(t);
            Eu(t, T, v, f);
            break;
          case 5:
            var M = n.stateNode;
            n.flags & 32 && (bi(M, ''), (n.flags &= -33));
            var _ = vc(t);
            Eu(t, _, M, f);
            break;
          case 3:
          case 4:
            var H = n.stateNode.containerInfo,
              C = vc(t);
            xc(t, C, H, f);
            break;
          default:
            throw Error(o(161));
        }
      } catch (O) {
        zt(t, t.return, O);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function Qp(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (Qp(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (nl = !0), e.reset(), (nl = !1)),
          (t = t.sibling));
      }
  }
  function Hi(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (Zp(e, t), (e = e.sibling));
    else Up(e);
  }
  function Zp(t, e) {
    var n = t.alternate;
    if (n === null) bc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((Ac = Dn = !1), Rp(), Hi(e, t), !Dn && !Mu)) {
            if (((t = Cn), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                n = t[a];
                var s = t[a + 1];
                (z0(n, t[a + 2]),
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
              (Ac = !0));
          }
          Cn = null;
          break;
        case 5:
          Hi(e, t);
          break;
        case 4:
          ((a = Dn), (Dn = !1), Hi(e, t), Dn && (Mu = !0), (Dn = a));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? bc(t, !1) : Hi(e, t));
          break;
        case 30:
          ((a = Dn), (s = Rp()), (Dn = !1), Hi(e, t), Dn && (t.flags |= 4));
          var u = t.memoizedProps,
            f = t.stateNode;
          ((e = kn(u, f)), (f = kn(n.memoizedProps, f)));
          var v = Qn(u.default, u.update);
          (v === 'none'
            ? (e = !1)
            : ((u = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (Ue = 0),
              (e = Nc(t, n, e, f, v, u, !0)),
              Ue !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (Zi(t, t.memoizedProps.onUpdate), (Cn = s))
              : s !== null && (s.push.apply(s, Cn), (Cn = s)),
            (Dn = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          Hi(e, t);
      }
  }
  function On(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (Lp(t, e.alternate, e), (e = e.sibling));
  }
  function ba(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        a = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (xa(4, n, n.return), ba(n, a));
          break;
        case 1:
          be(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && Cp(n, n.return, s), ba(n, a));
          break;
        case 27:
          (a & 2) !== 0 && Q0(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (be(n, n.return), (n.tag !== 5 && n.tag !== 27) || kl(n), ba(n, a));
          break;
        case 6:
          kl(n);
          break;
        case 26:
          (be(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || Dt || s.parentNode.removeChild(s),
            ba(n, a));
          break;
        case 22:
          n.memoizedState === null && ba(n, a);
          break;
        case 30:
          (be(n, n.return), ba(n, a));
          break;
        case 7:
          be(n, n.return);
        default:
          ba(n, a);
      }
      t = t.sibling;
    }
  }
  function yn(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null;) {
      var a = e.alternate,
        s = t,
        u = e,
        f = u.flags,
        v = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          (yn(s, u, n), Xl(4, u));
          break;
        case 1:
          if ((yn(s, u, n), (a = u), (s = a.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (_) {
              zt(a, a.return, _);
            }
          if (((a = u), (s = a.updateQueue), s !== null)) {
            var T = a.stateNode;
            try {
              var M = s.shared.hiddenCallbacks;
              if (M !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < M.length; s++) mm(M[s], T);
            } catch (_) {
              zt(a, a.return, _);
            }
          }
          (v && f & 64 && Ap(u), An(u, u.return));
          break;
        case 27:
          (n & 2) !== 0 && Dp(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || jp(u),
            yn(s, u, n),
            v && a === null && f & 4 && yc(u),
            An(u, u.return));
          break;
        case 6:
          jp(u);
          break;
        case 26:
          ((T = u.stateNode),
            u.memoizedState !== null || T === null || re || hf(ts(T.ownerDocument), u.type, T),
            yn(s, u, n),
            v && a === null && f & 4 && yc(u),
            An(u, u.return));
          break;
        case 12:
          yn(s, u, n);
          break;
        case 31:
          (yn(s, u, n), v && f & 4 && Gp(s, u));
          break;
        case 13:
          (yn(s, u, n), v && f & 4 && Xp(s, u));
          break;
        case 22:
          (u.memoizedState === null && yn(s, u, n), An(u, u.return));
          break;
        case 30:
          (yn(s, u, n), An(u, u.return));
          break;
        case 7:
          An(u, u.return);
        default:
          yn(s, u, n);
      }
      e = e.sibling;
    }
  }
  function Mc(t, e) {
    var n = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (n = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== n && (t != null && t.refCount++, n != null && Dl(n)));
  }
  function Dc(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && Dl(t)));
  }
  function un(t, e, n, a) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (Kp(t, e, n, a), (e = e.sibling));
    else s && Vp(e);
  }
  function Kp(t, e, n, a) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && ju(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (un(t, e, n, a), u & 2048 && Xl(9, e));
        break;
      case 1:
        un(t, e, n, a);
        break;
      case 3:
        (un(t, e, n, a),
          s &&
            Ac &&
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
            e !== u && (e.refCount++, u != null && Dl(u))));
        break;
      case 12:
        if (u & 2048) {
          (un(t, e, n, a), (u = e.stateNode));
          try {
            var f = e.memoizedProps,
              v = f.id,
              T = f.onPostCommit;
            typeof T == 'function' &&
              T(v, e.alternate === null ? 'mount' : 'update', u.passiveEffectDuration, -0);
          } catch (M) {
            zt(e, e.return, M);
          }
        } else un(t, e, n, a);
        break;
      case 31:
        un(t, e, n, a);
        break;
      case 13:
        un(t, e, n, a);
        break;
      case 23:
        break;
      case 22:
        ((f = e.stateNode),
          (v = e.alternate),
          e.memoizedState !== null
            ? (s && v !== null && v.memoizedState === null && ju(v),
              f._visibility & 2 ? un(t, e, n, a) : Zl(t, e))
            : (s && v !== null && v.memoizedState !== null && ju(e),
              f._visibility & 2
                ? un(t, e, n, a)
                : ((f._visibility |= 2), Yi(t, e, n, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && Mc(v, e));
        break;
      case 24:
        (un(t, e, n, a), u & 2048 && Dc(e.alternate, e));
        break;
      case 30:
        (s && ((u = e.alternate), u !== null && (jn(u.child, !0), jn(e.child, !0))),
          un(t, e, n, a));
        break;
      default:
        un(t, e, n, a);
    }
  }
  function Yi(t, e, n, a, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var u = t,
        f = e,
        v = n,
        T = a,
        M = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          (Yi(u, f, v, T, s), Xl(8, f));
          break;
        case 23:
          break;
        case 22:
          var _ = f.stateNode;
          (f.memoizedState !== null
            ? _._visibility & 2
              ? Yi(u, f, v, T, s)
              : Zl(u, f)
            : ((_._visibility |= 2), Yi(u, f, v, T, s)),
            s && M & 2048 && Mc(f.alternate, f));
          break;
        case 24:
          (Yi(u, f, v, T, s), s && M & 2048 && Dc(f.alternate, f));
          break;
        default:
          Yi(u, f, v, T, s);
      }
      e = e.sibling;
    }
  }
  function Zl(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          a = e,
          s = a.flags;
        switch (a.tag) {
          case 22:
            (Zl(n, a), s & 2048 && Mc(a.alternate, a));
            break;
          case 24:
            (Zl(n, a), s & 2048 && Dc(a.alternate, a));
            break;
          default:
            Zl(n, a);
        }
        e = e.sibling;
      }
  }
  var ti = 8192;
  function ei(t, e, n) {
    if (t.subtreeFlags & ti) for (t = t.child; t !== null;) (Jp(t, e, n), (t = t.sibling));
  }
  function Jp(t, e, n) {
    switch (t.tag) {
      case 26:
        (ei(t, e, n),
          t.flags & ti &&
            (t.memoizedState !== null
              ? S2(n, pn, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && ey(n, t))));
        break;
      case 5:
        (ei(t, e, n), t.flags & ti && ((t = t.stateNode), (e & 335544128) === e && ey(n, t)));
        break;
      case 3:
      case 4:
        var a = pn;
        ((pn = ts(t.stateNode.containerInfo)), ei(t, e, n), (pn = a));
        break;
      case 22:
        t.memoizedState === null &&
          ((a = t.alternate),
          a !== null && a.memoizedState !== null
            ? ((a = ti), (ti = 16777216), ei(t, e, n), (ti = a))
            : ei(t, e, n));
        break;
      case 30:
        if ((t.flags & ti) !== 0 && ((a = t.memoizedProps.name), a != null && a !== 'auto')) {
          var s = t.stateNode;
          ((s.paired = null), Ke === null && (Ke = new Map()), Ke.set(a, s));
        }
        ei(t, e, n);
        break;
      default:
        ei(t, e, n);
    }
  }
  function Pp(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function Kl(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((ce = a), $p(a, t));
        }
      Pp(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (Fp(t), (t = t.sibling));
  }
  function Fp(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Kl(t), t.flags & 2048 && xa(9, t, t.return));
        break;
      case 3:
        Kl(t);
        break;
      case 12:
        Kl(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), Ru(t))
          : Kl(t);
        break;
      default:
        Kl(t);
    }
  }
  function Ru(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((ce = a), $p(a, t));
        }
      Pp(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (xa(8, e, e.return), Ru(e));
          break;
        case 22:
          ((n = e.stateNode), n._visibility & 2 && ((n._visibility &= -3), Ru(e)));
          break;
        default:
          Ru(e);
      }
      t = t.sibling;
    }
  }
  function $p(t, e) {
    for (; ce !== null;) {
      var n = ce;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          xa(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var a = n.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          Dl(n.memoizedState.cache);
      }
      if (((a = n.child), a !== null)) ((a.return = n), (ce = a));
      else
        t: for (n = t; ce !== null;) {
          a = ce;
          var s = a.sibling,
            u = a.return;
          if ((Yp(a), a === n)) {
            ce = null;
            break t;
          }
          if (s !== null) {
            ((s.return = u), (ce = s));
            break t;
          }
          ce = u;
        }
    }
  }
  var yb = {
      getCacheForType: function (t) {
        var e = ge(Wt),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return ge(Wt).controller.signal;
      },
    },
    gb = typeof WeakMap == 'function' ? WeakMap : Map,
    jt = 0,
    Ht = null,
    vt = null,
    Tt = 0,
    Rt = 0,
    Je = null,
    Sa = !1,
    qi = !1,
    Oc = !1,
    ta = 0,
    Zt = 0,
    Ta = 0,
    ni = 0,
    zu = 0,
    Pe = 0,
    Gi = 0,
    Jl = null,
    Le = null,
    Rc = !1,
    _u = 0,
    Ip = 0,
    Vu = 1 / 0,
    Uu = null,
    wa = null,
    kt = 0,
    gn = null,
    ai = null,
    Rn = 0,
    zc = 0,
    _c = null,
    Wp = null,
    Xi = null,
    ki = null,
    Qi = null,
    Pl = 0,
    Bu = null;
  function Fe() {
    return (jt & 2) !== 0 && Tt !== 0 ? Tt & -Tt : nt.T !== null ? kc() : nh();
  }
  function t0() {
    if (Pe === 0)
      if ((Tt & 536870912) === 0 || pt) {
        var t = Os;
        ((Os <<= 1), (Os & 3932160) === 0 && (Os = 262144), (Pe = t));
      } else Pe = 536870912;
    return ((t = ve.current), t !== null && (t.flags |= 32), Pe);
  }
  function Zi(t, e) {
    if (e != null) {
      var n = t.stateNode,
        a = n.ref;
      (a === null && (a = n.ref = _0(kn(t.memoizedProps, n))),
        ki === null && (ki = []),
        ki.push(e.bind(null, a)));
    }
  }
  function He(t, e, n) {
    (((t === Ht && (Rt === 2 || Rt === 9)) || t.cancelPendingCommit !== null) &&
      (Ki(t, 0), Na(t, Tt, Pe, !1)),
      yl(t, n),
      ((jt & 2) === 0 || t !== Ht) &&
        (t === Ht && ((jt & 2) === 0 && (ni |= n), Zt === 4 && Na(t, Tt, Pe, !1)), zn(t)));
  }
  function e0(t, e, n) {
    if ((jt & 6) !== 0) throw Error(o(327));
    var a = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || pl(t, e),
      s = a ? bb(t, e) : Uc(t, e, !0),
      u = a;
    do {
      if (s === 0) {
        qi && !a && Na(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), u && !vb(n))) {
          ((s = Uc(t, e, !1)), (u = !1));
          continue;
        }
        if (s === 2) {
          if (((u = e), t.errorRecoveryDisabledLanes & u)) var f = 0;
          else
            ((f = t.pendingLanes & -536870913), (f = f !== 0 ? f : f & 536870912 ? 536870912 : 0));
          if (f !== 0) {
            e = f;
            t: {
              var v = t;
              s = Jl;
              var T = v.current.memoizedState.isDehydrated;
              if ((T && (Ki(v, f).flags |= 256), (f = Uc(v, f, !1)), f !== 2 && f !== 6)) {
                if (Oc && !T) {
                  ((v.errorRecoveryDisabledLanes |= u), (ni |= u), (s = 4));
                  break t;
                }
                ((u = Le), (Le = s), u !== null && (Le === null ? (Le = u) : Le.push.apply(Le, u)));
              }
              s = f;
            }
            if (((u = !1), s !== 2)) continue;
          }
        }
        if (s === 1) {
          (Ki(t, 0), Na(t, e, 0, !0));
          break;
        }
        t: {
          switch (((a = t), (u = s), u)) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e) break;
            case 6:
              Na(a, e, Pe, !Sa);
              break t;
            case 2:
              Le = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((e & 62914560) === e && ((s = _u + 300 - qe()), 10 < s)) {
            if ((Na(a, e, Pe, !Sa), zs(a, 0, !0) !== 0)) break t;
            ((Rn = e),
              (a.timeoutHandle = ef(
                n0.bind(null, a, n, Le, Uu, Rc, e, Pe, ni, Gi, Sa, u, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          n0(a, n, Le, Uu, Rc, e, Pe, ni, Gi, Sa, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    zn(t);
  }
  function n0(t, e, n, a, s, u, f, v, T, M, _, H, C, O) {
    t.timeoutHandle = -1;
    var J = e.subtreeFlags,
      tt = (u & 335544064) === u;
    if (
      ((H = null),
      (tt || J & 8192 || (J & 16785408) === 16785408) &&
        ((H = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: wn,
        }),
        (Ke = null),
        Jp(e, u, H),
        tt &&
          ((J = H),
          (tt = t.containerInfo),
          (tt = (tt.nodeType === 9 ? tt : tt.ownerDocument).__reactViewTransition),
          tt != null &&
            (J.count++,
            (J.waitingForViewTransition = !0),
            (J = as.bind(J)),
            tt.finished.then(J, J))),
        (J = (u & 62914560) === u ? _u - qe() : (u & 4194048) === u ? Ip - qe() : 0),
        (J = T2(H, J)),
        J !== null))
    ) {
      ((Rn = u),
        (t.cancelPendingCommit = J(c0.bind(null, t, e, u, n, a, s, f, v, T, M, _, H, null, C, O))),
        Na(t, u, f, !M));
      return;
    }
    c0(t, e, u, n, a, s, f, v, T, M, _, H);
  }
  function vb(t) {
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
            if (!Qe(u(), s)) return !1;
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
  function Na(t, e, n, a) {
    ((e = $d(t, e)),
      (e &= ~zu),
      (e &= ~ni),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      a && (t.warmLanes |= e),
      (a = t.expirationTimes));
    for (var s = e; 0 < s;) {
      var u = 31 - Xe(s),
        f = 1 << u;
      ((a[u] = -1), (s &= ~f));
    }
    n !== 0 && Wd(t, n, e);
  }
  function Lu() {
    return (jt & 6) === 0 ? (Fl(0), !1) : !0;
  }
  function Vc() {
    if (vt !== null) {
      if (Rt === 0) var t = vt.return;
      else ((t = vt), (Jn = ka = null), Xr(t), (zi = null), (zl = 0), (t = vt));
      for (; t !== null;) (Ep(t.alternate, t), (t = t.return));
      vt = null;
    }
  }
  function Ki(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), Gb(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (Rn = 0),
      Vc(),
      (Ht = t),
      (vt = n = Zn(t.current, null)),
      (Tt = e),
      (Rt = 0),
      (Je = null),
      (Sa = !1),
      (qi = pl(t, e)),
      (Oc = !1),
      (Gi = Pe = zu = ni = Ta = Zt = 0),
      (Le = Jl = null),
      (Rc = !1),
      (ta = $d(t, e)),
      Zs(),
      n
    );
  }
  function a0(t, e) {
    ((ft = null),
      (nt.H = gu),
      e === Ri || e === au
        ? ((e = cm()), (Rt = 3))
        : e === Dr
          ? ((e = cm()), (Rt = 4))
          : (Rt =
              e === ic
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      (Je = e),
      vt === null && ((Zt = 1), vu(t, nn(e, t.current))));
  }
  function i0() {
    var t = ve.current;
    return t === null
      ? !0
      : (Tt & 4194048) === Tt
        ? Ee === null
        : (Tt & 62914560) === Tt || (Tt & 536870912) !== 0
          ? t === Ee
          : !1;
  }
  function l0() {
    var t = nt.H;
    return ((nt.H = gu), t === null ? gu : t);
  }
  function s0() {
    var t = nt.A;
    return ((nt.A = yb), t);
  }
  function Hu() {
    ((Zt = 4),
      Sa || ((Tt & 4194048) !== Tt && ve.current !== null) || (qi = !0),
      ((Ta & 134217727) === 0 && (ni & 134217727) === 0) || Ht === null || Na(Ht, Tt, Pe, !1));
  }
  function Uc(t, e, n) {
    var a = jt;
    jt |= 2;
    var s = l0(),
      u = s0();
    ((Ht !== t || Tt !== e) && ((Uu = null), Ki(t, e)), (e = !1));
    var f = Zt;
    t: do
      try {
        if (Rt !== 0 && vt !== null) {
          var v = vt,
            T = Je;
          switch (Rt) {
            case 8:
              (Vc(), (f = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              ve.current === null && (e = !0);
              var M = Rt;
              if (((Rt = 0), (Je = null), Ji(t, v, T, M), n && qi)) {
                f = 0;
                break t;
              }
              break;
            default:
              ((M = Rt), (Rt = 0), (Je = null), Ji(t, v, T, M));
          }
        }
        (xb(), (f = Zt));
        break;
      } catch (_) {
        a0(t, _);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Jn = ka = null),
      (jt = a),
      (nt.H = s),
      (nt.A = u),
      vt === null && ((Ht = null), (Tt = 0), Zs()),
      f
    );
  }
  function xb() {
    for (; vt !== null;) u0(vt);
  }
  function bb(t, e) {
    var n = jt;
    jt |= 2;
    var a = l0(),
      s = s0();
    Ht !== t || Tt !== e ? ((Uu = null), (Vu = qe() + 500), Ki(t, e)) : (qi = pl(t, e));
    t: do
      try {
        if (Rt !== 0 && vt !== null) {
          e = vt;
          var u = Je;
          e: switch (Rt) {
            case 1:
              ((Rt = 0), (Je = null), Ji(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (om(u)) {
                ((Rt = 0), (Je = null), o0(e));
                break;
              }
              ((e = function () {
                ((Rt !== 2 && Rt !== 9) || Ht !== t || (Rt = 7), zn(t));
              }),
                u.then(e, e));
              break t;
            case 3:
              Rt = 7;
              break t;
            case 4:
              Rt = 5;
              break t;
            case 7:
              om(u) ? ((Rt = 0), (Je = null), o0(e)) : ((Rt = 0), (Je = null), Ji(t, e, u, 7));
              break;
            case 5:
              var f = null;
              switch (vt.tag) {
                case 26:
                  f = vt.memoizedState;
                case 5:
                case 27:
                  var v = vt;
                  if (f ? W0(f) : v.stateNode.complete) {
                    ((Rt = 0), (Je = null));
                    var T = v.sibling;
                    if (T !== null) vt = T;
                    else {
                      var M = v.return;
                      M !== null ? ((vt = M), Yu(M)) : (vt = null);
                    }
                    break e;
                  }
              }
              ((Rt = 0), (Je = null), Ji(t, e, u, 5));
              break;
            case 6:
              ((Rt = 0), (Je = null), Ji(t, e, u, 6));
              break;
            case 8:
              (Vc(), (Zt = 6));
              break t;
            default:
              throw Error(o(462));
          }
        }
        Sb();
        break;
      } catch (_) {
        a0(t, _);
      }
    while (!0);
    return (
      (Jn = ka = null),
      (nt.H = a),
      (nt.A = s),
      (jt = n),
      vt !== null ? 0 : ((Ht = null), (Tt = 0), Zs(), Zt)
    );
  }
  function Sb() {
    for (; vt !== null && !L1();) u0(vt);
  }
  function u0(t) {
    var e = wp(t.alternate, t, ta);
    ((t.memoizedProps = t.pendingProps), e === null ? Yu(t) : (vt = e));
  }
  function o0(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = yp(n, e, e.pendingProps, e.type, void 0, Tt);
        break;
      case 11:
        e = yp(n, e, e.pendingProps, e.type.render, e.ref, Tt);
        break;
      case 5:
        Xr(e);
        var a = e;
        a === oe &&
          (pt
            ? (Is(a), a.tag === 5 && a.stateNode != null && (Yt = a.stateNode))
            : (Is(a), (pt = !0)));
      default:
        (Ep(n, e), (e = vt = $h(e, ta)), (e = wp(n, e, ta)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? Yu(t) : (vt = e));
  }
  function Ji(t, e, n, a) {
    ((Jn = ka = null), Xr(e), (zi = null), (zl = 0));
    var s = e.return;
    try {
      if (ob(t, s, e, n, Tt)) {
        ((Zt = 1), vu(t, nn(n, t.current)), (vt = null));
        return;
      }
    } catch (u) {
      if (s !== null) throw ((vt = s), u);
      ((Zt = 1), vu(t, nn(n, t.current)), (vt = null));
      return;
    }
    e.flags & 32768
      ? (pt || a === 1
          ? (t = !0)
          : qi || (Tt & 536870912) !== 0
            ? (t = !1)
            : ((Sa = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = ve.current), a !== null && a.tag === 13 && (a.flags |= 16384))),
        r0(e, t))
      : Yu(e);
  }
  function Yu(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        r0(e, Sa);
        return;
      }
      t = e.return;
      var n = db(e.alternate, e, ta);
      if (n !== null) {
        vt = n;
        return;
      }
      if (((e = e.sibling), e !== null)) {
        vt = e;
        return;
      }
      vt = e = t;
    } while (e !== null);
    Zt === 0 && (Zt = 5);
  }
  function r0(t, e) {
    do {
      var n = hb(t.alternate, t);
      if (n !== null) {
        ((n.flags &= 32767), (vt = n));
        return;
      }
      if (
        ((n = t.return),
        n !== null && ((n.flags |= 32768), (n.subtreeFlags = 0), (n.deletions = null)),
        !e && ((t = t.sibling), t !== null))
      ) {
        vt = t;
        return;
      }
      vt = t = n;
    } while (t !== null);
    ((Zt = 6), (vt = null));
  }
  function c0(t, e, n, a, s, u, f, v, T, M, _, H) {
    t.cancelPendingCommit = null;
    do qu();
    while (kt !== 0);
    if ((jt & 6) !== 0) throw Error(o(327));
    if (e !== null) {
      if (e === t.current) throw Error(o(177));
      (t === Ht && ((vt = Ht = null), (Tt = 0)),
        (ai = e),
        (gn = t),
        (Rn = n),
        (_c = s),
        (Wp = a),
        Tb(t, e, n, f, v, T, H));
    }
  }
  function Tb(t, e, n, a, s, u, f) {
    var v = e.lanes | e.childLanes;
    if (
      ((zc = v),
      (v |= gr),
      J1(t, n, v, a, s, u),
      (ki = null),
      (n & 335544064) === n ? ((Qi = Fx(t)), (a = 10262)) : ((Qi = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          jb(Ms, function () {
            return (Yc(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (Au = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = nt.T), (nt.T = null), (s = ot.p), (ot.p = 2), (u = jt), (jt |= 4));
      try {
        mb(t, e, n);
      } finally {
        ((jt = u), (ot.p = s), (nt.T = a));
      }
    }
    ((kt = 1), Au ? (Xi = Jb(f, t.containerInfo, Qi, Bc, Lc, Nb, Hc, Yc, wb)) : (Bc(), Lc(), Hc()));
  }
  function wb(t) {
    if (kt !== 0) {
      var e = gn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function Nb() {
    kt === 3 && ((kt = 0), Zp(ai, gn), (kt = 4));
  }
  function Bc() {
    if (kt === 1) {
      kt = 0;
      var t = gn,
        e = ai,
        n = Rn,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = nt.T), (nt.T = null));
        var s = ot.p;
        ot.p = 2;
        var u = jt;
        jt |= 4;
        try {
          ((Ql = Mu = !1), kp(e, t, n), (n = Ic));
          var f = qh(t.containerInfo),
            v = n.focusedElem,
            T = n.selectionRange;
          if (f !== v && v && v.ownerDocument && Yh(v.ownerDocument.documentElement, v)) {
            if (T !== null && dr(v)) {
              var M = T.start,
                _ = T.end;
              if ((_ === void 0 && (_ = M), 'selectionStart' in v))
                ((v.selectionStart = M), (v.selectionEnd = Math.min(_, v.value.length)));
              else {
                var H = v.ownerDocument || document,
                  C = (H && H.defaultView) || window;
                if (C.getSelection) {
                  var O = C.getSelection(),
                    J = v.textContent.length,
                    tt = Math.min(T.start, J),
                    dt = T.end === void 0 ? tt : Math.min(T.end, J);
                  !O.extend && tt > dt && ((f = dt), (dt = tt), (tt = f));
                  var j = Hh(v, tt),
                    N = Hh(v, dt);
                  if (
                    j &&
                    N &&
                    (O.rangeCount !== 1 ||
                      O.anchorNode !== j.node ||
                      O.anchorOffset !== j.offset ||
                      O.focusNode !== N.node ||
                      O.focusOffset !== N.offset)
                  ) {
                    var D = H.createRange();
                    (D.setStart(j.node, j.offset),
                      O.removeAllRanges(),
                      tt > dt
                        ? (O.addRange(D), O.extend(N.node, N.offset))
                        : (D.setEnd(N.node, N.offset), O.addRange(D)));
                  }
                }
              }
            }
            for (H = [], O = v; (O = O.parentNode);)
              O.nodeType === 1 && H.push({ element: O, left: O.scrollLeft, top: O.scrollTop });
            for (typeof v.focus == 'function' && v.focus(), v = 0; v < H.length; v++) {
              var L = H[v];
              ((L.element.scrollLeft = L.left), (L.element.scrollTop = L.top));
            }
          }
          ((nl = !!$c), (Ic = $c = null));
        } finally {
          ((jt = u), (ot.p = s), (nt.T = a));
        }
      }
      ((t.current = e), (kt = 2));
    }
  }
  function Lc() {
    if (kt === 2) {
      kt = 0;
      var t = gn,
        e = ai,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = nt.T), (nt.T = null));
        var a = ot.p;
        ot.p = 2;
        var s = jt;
        jt |= 4;
        try {
          Lp(t, e.alternate, e);
        } finally {
          ((jt = s), (ot.p = a), (nt.T = n));
        }
      }
      kt = 3;
    }
  }
  function Hc() {
    if (kt === 4 || kt === 3) {
      kt = 0;
      var t = Xi;
      ((Xi = null), H1());
      var e = gn,
        n = ai,
        a = Rn,
        s = Wp,
        u = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0
          ? (kt = 5)
          : ((kt = 0), (ai = gn = null), f0(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (wa = null),
        Jo(a),
        (n = n.stateNode),
        Ge && typeof Ge.onCommitFiberRoot == 'function')
      )
        try {
          Ge.onCommitFiberRoot(ml, n, void 0, (n.current.flags & 128) === 128);
        } catch {}
      if (s !== null) {
        ((n = nt.T), (u = ot.p), (ot.p = 2), (nt.T = null));
        try {
          for (var f = e.onRecoverableError, v = 0; v < s.length; v++) {
            var T = s[v];
            f(T.value, { componentStack: T.stack });
          }
        } finally {
          ((nt.T = n), (ot.p = u));
        }
      }
      if (
        ((s = ki),
        (f = Qi),
        (Qi = null),
        s !== null && ((ki = null), f === null && (f = []), t !== null))
      )
        for (T = 0; T < s.length; T++) ((n = (0, s[T])(f)), n !== void 0 && t.finished.finally(n));
      ((Rn & 3) !== 0 && qu(),
        zn(e),
        (u = e.pendingLanes),
        (a & 261930) !== 0 && (u & 42) !== 0
          ? e === Bu
            ? Pl++
            : ((Pl = 0), (Bu = e))
          : ((Pl = 0), (Bu = null)),
        Fl(0));
    }
  }
  function f0(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), Dl(e)));
  }
  function qu() {
    return (Xi !== null && (Xi.skipTransition(), (Xi = null)), Bc(), Lc(), Hc(), Yc());
  }
  function Yc() {
    if (kt !== 5) return !1;
    var t = gn,
      e = zc;
    zc = 0;
    var n = Jo(Rn),
      a = nt.T,
      s = ot.p;
    try {
      ((ot.p = 32 > n ? 32 : n), (nt.T = null), (n = _c), (_c = null));
      var u = gn,
        f = Rn;
      if (((kt = 0), (ai = gn = null), (Rn = 0), (jt & 6) !== 0)) throw Error(o(331));
      var v = jt;
      if (
        ((jt |= 4),
        Fp(u.current),
        Kp(u, u.current, f, n),
        (jt = v),
        Fl(0, !1),
        Ge && typeof Ge.onPostCommitFiberRoot == 'function')
      )
        try {
          Ge.onPostCommitFiberRoot(ml, u);
        } catch {}
      return !0;
    } finally {
      ((ot.p = s), (nt.T = a), f0(t, e));
    }
  }
  function d0(t, e, n) {
    ((e = nn(n, e)),
      (e = ac(t.stateNode, e, 2)),
      (t = pa(t, e, 2)),
      t !== null && (yl(t, 2), zn(t)));
  }
  function zt(t, e, n) {
    if (t.tag === 3) d0(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          d0(e, t, n);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof a.componentDidCatch == 'function' && (wa === null || !wa.has(a)))
          ) {
            ((t = nn(n, t)),
              (n = op(2)),
              (a = pa(e, n, 2)),
              a !== null && (rp(n, a, e, t), yl(a, 2), zn(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function qc(t, e, n) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new gb();
      var s = new Set();
      a.set(e, s);
    } else ((s = a.get(e)), s === void 0 && ((s = new Set()), a.set(e, s)));
    s.has(n) || ((Oc = !0), s.add(n), (t = Eb.bind(null, t, e, n)), e.then(t, t));
  }
  function Eb(t, e, n) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Ht === t &&
        (Tt & n) === n &&
        ((Zt === 4 || (Zt === 3 && (Tt & 62914560) === Tt && 300 > qe() - _u)) && (jt & 2) === 0
          ? Ki(t, 0)
          : (zu |= n),
        Gi === Tt && (Gi = 0)),
      zn(t));
  }
  function h0(t, e) {
    (e === 0 && (e = Id()), (t = qa(t, e)), t !== null && (yl(t, e), zn(t)));
  }
  function Ab(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), h0(t, n));
  }
  function Cb(t, e) {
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
        throw Error(o(314));
    }
    (a !== null && a.delete(e), h0(t, n));
  }
  function jb(t, e) {
    return ko(t, e);
  }
  var Pi = null,
    Fi = null,
    Gc = !1,
    Gu = !1,
    Xc = !1,
    Ea = 0;
  function zn(t) {
    (t !== Fi && t.next === null && (Fi === null ? (Pi = Fi = t) : (Fi = Fi.next = t)),
      (Gu = !0),
      Gc || ((Gc = !0), Db()));
  }
  function Fl(t, e) {
    if (!Xc && Gu) {
      Xc = !0;
      do
        for (var n = !1, a = Pi; a !== null;) {
          if (t !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var f = a.suspendedLanes,
                v = a.pingedLanes;
              ((u = (1 << (31 - Xe(42 | t) + 1)) - 1),
                (u &= s & ~(f & ~v)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((n = !0), g0(a, u));
          } else
            ((u = Tt),
              (u = zs(
                a,
                a === Ht ? u : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1
              )),
              (u & 3) === 0 || pl(a, u) || ((n = !0), g0(a, u)));
          a = a.next;
        }
      while (n);
      Xc = !1;
    }
  }
  function Mb() {
    m0();
  }
  function m0() {
    Gu = Gc = !1;
    var t = 0;
    Ea !== 0 && qb() && (t = Ea);
    for (var e = qe(), n = null, a = Pi; a !== null;) {
      var s = a.next,
        u = p0(a, e);
      (u === 0
        ? ((a.next = null), n === null ? (Pi = s) : (n.next = s), s === null && (Fi = n))
        : ((n = a), (t !== 0 || (u & 3) !== 0) && (Gu = !0)),
        (a = s));
    }
    ((kt !== 0 && kt !== 5) || Fl(t), Ea !== 0 && (Ea = 0));
  }
  function p0(t, e) {
    for (
      var n = t.suspendedLanes,
        a = t.pingedLanes,
        s = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var f = 31 - Xe(u),
        v = 1 << f,
        T = s[f];
      (T === -1
        ? ((v & n) === 0 || (v & a) !== 0) && (s[f] = K1(v, e))
        : T <= e && (t.expiredLanes |= v),
        (u &= ~v));
    }
    if (
      ((e = Ht),
      (n = Tt),
      (n = zs(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (a = t.callbackNode),
      n === 0 || (t === e && (Rt === 2 || Rt === 9)) || t.cancelPendingCommit !== null)
    )
      return (a !== null && a !== null && Qo(a), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || pl(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((a !== null && Qo(a), Jo(n))) {
        case 2:
        case 8:
          n = Pd;
          break;
        case 32:
          n = Ms;
          break;
        case 268435456:
          n = Fd;
          break;
        default:
          n = Ms;
      }
      return (
        (a = y0.bind(null, t)),
        (n = ko(n, a)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      a !== null && a !== null && Qo(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function y0(t, e) {
    if (kt !== 0 && kt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (qu() && t.callbackNode !== n) return null;
    var a = Tt;
    return (
      (a = zs(t, t === Ht ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      a === 0
        ? null
        : (e0(t, a, e),
          p0(t, qe()),
          t.callbackNode != null && t.callbackNode === n ? y0.bind(null, t) : null)
    );
  }
  function g0(t, e) {
    if (qu()) return null;
    e0(t, e, !0);
  }
  function Db() {
    Xb(function () {
      (jt & 6) !== 0 ? ko(Jd, Mb) : m0();
    });
  }
  function kc() {
    if (Ea === 0) {
      var t = Ka;
      (t === 0 && ((t = Ds), (Ds <<= 1), (Ds & 261888) === 0 && (Ds = 256)), (Ea = t));
    }
    return Ea;
  }
  function v0(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : Ls(t);
  }
  function Ob(t, e, n, a, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var u = v0((s[_e] || null).action),
        f = a.submitter;
      f &&
        ((e = (e = f[_e] || null) ? v0(e.formAction) : f.getAttribute('formAction')),
        e !== null && ((u = e), (f = null)));
      var v = new Gs('action', 'action', null, a, s);
      t.push({
        event: v,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Ea !== 0) {
                  var T = new FormData(s, f);
                  Ir(n, { pending: !0, data: T, method: s.method, action: u }, null, T);
                }
              } else
                typeof u == 'function' &&
                  (v.preventDefault(),
                  (T = new FormData(s, f)),
                  Ir(n, { pending: !0, data: T, method: s.method, action: u }, u, T));
            },
            currentTarget: s,
          },
        ],
      });
    }
  }
  for (var Qc = 0; Qc < yr.length; Qc++) {
    var Zc = yr[Qc],
      Rb = Zc.toLowerCase(),
      zb = Zc[0].toUpperCase() + Zc.slice(1);
    hn(Rb, 'on' + zb);
  }
  (hn(kh, 'onAnimationEnd'),
    hn(Qh, 'onAnimationIteration'),
    hn(Zh, 'onAnimationStart'),
    hn('dblclick', 'onDoubleClick'),
    hn('focusin', 'onFocus'),
    hn('focusout', 'onBlur'),
    hn(Gx, 'onTransitionRun'),
    hn(Xx, 'onTransitionStart'),
    hn(kx, 'onTransitionCancel'),
    hn(Kh, 'onTransitionEnd'),
    vi('onMouseEnter', ['mouseout', 'mouseover']),
    vi('onMouseLeave', ['mouseout', 'mouseover']),
    vi('onPointerEnter', ['pointerout', 'pointerover']),
    vi('onPointerLeave', ['pointerout', 'pointerover']),
    La('onChange', 'change click focusin focusout input keydown keyup selectionchange'.split(' ')),
    La(
      'onSelect',
      'focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange'.split(
        ' '
      )
    ),
    La('onBeforeInput', ['compositionend', 'keypress', 'textInput', 'paste']),
    La('onCompositionEnd', 'compositionend focusout keydown keypress keyup mousedown'.split(' ')),
    La(
      'onCompositionStart',
      'compositionstart focusout keydown keypress keyup mousedown'.split(' ')
    ),
    La(
      'onCompositionUpdate',
      'compositionupdate focusout keydown keypress keyup mousedown'.split(' ')
    ));
  var $l =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    _b = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat($l)
    );
  function x0(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var a = t[n],
        s = a.event;
      a = a.listeners;
      t: {
        var u = void 0;
        if (e)
          for (var f = a.length - 1; 0 <= f; f--) {
            var v = a[f],
              T = v.instance,
              M = v.currentTarget;
            if (((v = v.listener), T !== u && s.isPropagationStopped())) break t;
            ((u = v), (s.currentTarget = M));
            try {
              u(s);
            } catch (_) {
              Qs(_);
            }
            ((s.currentTarget = null), (u = T));
          }
        else
          for (f = 0; f < a.length; f++) {
            if (
              ((v = a[f]),
              (T = v.instance),
              (M = v.currentTarget),
              (v = v.listener),
              T !== u && s.isPropagationStopped())
            )
              break t;
            ((u = v), (s.currentTarget = M));
            try {
              u(s);
            } catch (_) {
              Qs(_);
            }
            ((s.currentTarget = null), (u = T));
          }
      }
    }
  }
  function xt(t, e) {
    var n = e[ih];
    n === void 0 && (n = e[ih] = new Set());
    var a = t + '__bubble';
    n.has(a) || (b0(e, t, 2, !1), n.add(a));
  }
  function Kc(t, e, n) {
    var a = 0;
    (e && (a |= 4), b0(n, t, a, e));
  }
  var Xu = '_reactListening' + Math.random().toString(36).slice(2);
  function Jc(t) {
    if (!t[Xu]) {
      ((t[Xu] = !0),
        uh.forEach(function (n) {
          n !== 'selectionchange' && (_b.has(n) || Kc(n, !1, t), Kc(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[Xu] || ((e[Xu] = !0), Kc('selectionchange', !1, e));
    }
  }
  function b0(t, e, n, a) {
    switch (ry(e)) {
      case 2:
        var s = A2;
        break;
      case 8:
        s = C2;
        break;
      default:
        s = pf;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !nr || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      a
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function Pc(t, e, n, a, s) {
    var u = a;
    if ((e & 1) === 0 && (e & 2) === 0 && a !== null)
      t: for (;;) {
        if (a === null) return;
        var f = a.tag;
        if (f === 3 || f === 4) {
          var v = a.stateNode.containerInfo;
          if (v === s) break;
          if (f === 4)
            for (f = a.return; f !== null;) {
              var T = f.tag;
              if ((T === 3 || T === 4) && f.stateNode.containerInfo === s) return;
              f = f.return;
            }
          for (; v !== null;) {
            if (((f = Ba(v)), f === null)) return;
            if (((T = f.tag), T === 5 || T === 6 || T === 26 || T === 27)) {
              a = u = f;
              continue t;
            }
            v = v.parentNode;
          }
        }
        a = a.return;
      }
    bh(function () {
      var M = u,
        _ = tr(n),
        H = [];
      t: {
        var C = Jh.get(t);
        if (C !== void 0) {
          var O = Gs,
            J = t;
          switch (t) {
            case 'keypress':
              if (Ys(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              O = vx;
              break;
            case 'focusin':
              ((J = 'focus'), (O = sr));
              break;
            case 'focusout':
              ((J = 'blur'), (O = sr));
              break;
            case 'beforeblur':
            case 'afterblur':
              O = sr;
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
              O = wh;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              O = sx;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              O = wx;
              break;
            case kh:
            case Qh:
            case Zh:
              O = rx;
              break;
            case Kh:
              O = Ex;
              break;
            case 'scroll':
            case 'scrollend':
              O = ix;
              break;
            case 'wheel':
              O = Cx;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              O = fx;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              O = Eh;
              break;
            case 'submit':
              O = Sx;
              break;
            case 'toggle':
            case 'beforetoggle':
              O = Mx;
          }
          var tt = (e & 4) !== 0,
            dt = !tt && (t === 'scroll' || t === 'scrollend'),
            j = tt ? (C !== null ? C + 'Capture' : null) : C;
          tt = [];
          for (var N = M, D; N !== null;) {
            var L = N;
            if (
              ((D = L.stateNode),
              (L = L.tag),
              (L !== 5 && L !== 26 && L !== 27) ||
                D === null ||
                j === null ||
                ((L = xl(N, j)), L != null && tt.push(Il(N, L, D))),
              dt)
            )
              break;
            N = N.return;
          }
          0 < tt.length && ((C = new O(C, J, null, n, _)), H.push({ event: C, listeners: tt }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((O = t === 'mouseover' || t === 'pointerover'),
            (C = t === 'mouseout' || t === 'pointerout'),
            O && n !== Wo && (J = n.relatedTarget || n.fromElement) && (Ba(J) || J[pi]))
          )
            break t;
          (C || O) &&
            ((J =
              _.window === _
                ? _
                : (O = _.ownerDocument)
                  ? O.defaultView || O.parentWindow
                  : window),
            C
              ? ((O = n.relatedTarget || n.toElement),
                (C = M),
                (O = O ? Ba(O) : null),
                O !== null &&
                  ((dt = h(O)), (tt = O.tag), O !== dt || (tt !== 5 && tt !== 27 && tt !== 6)) &&
                  (O = null))
              : ((C = null), (O = M)),
            C !== O &&
              ((tt = wh),
              (L = 'onMouseLeave'),
              (j = 'onMouseEnter'),
              (N = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                ((tt = Eh), (L = 'onPointerLeave'), (j = 'onPointerEnter'), (N = 'pointer')),
              (dt = C == null ? J : vl(C)),
              (D = O == null ? J : vl(O)),
              (J = new tt(L, N + 'leave', C, n, _)),
              (J.target = dt),
              (J.relatedTarget = D),
              (L = null),
              Ba(_) === M &&
                ((tt = new tt(j, N + 'enter', O, n, _)),
                (tt.target = D),
                (tt.relatedTarget = dt),
                (L = tt)),
              (dt = L),
              (tt = C && O ? K(C, O, Vb) : null),
              C !== null && S0(H, J, C, tt, !1),
              O !== null && dt !== null && S0(H, dt, O, tt, !0)));
        }
        t: {
          if (
            ((C = M ? vl(M) : window),
            (O = C.nodeName && C.nodeName.toLowerCase()),
            O === 'select' || (O === 'input' && C.type === 'file'))
          )
            var $ = zh;
          else if (Oh(C))
            if (_h) $ = Hx;
            else {
              $ = Bx;
              var wt = Ux;
            }
          else
            ((O = C.nodeName),
              !O || O.toLowerCase() !== 'input' || (C.type !== 'checkbox' && C.type !== 'radio')
                ? M && Io(M.elementType) && ($ = zh)
                : ($ = Lx));
          if ($ && ($ = $(t, M))) {
            Rh(H, $, n, _);
            break t;
          }
          wt && wt(t, C, M);
        }
        switch (((wt = M ? vl(M) : window), t)) {
          case 'focusin':
            (Oh(wt) || wt.contentEditable === 'true') && ((Ni = wt), (hr = M), (Cl = null));
            break;
          case 'focusout':
            Cl = hr = Ni = null;
            break;
          case 'mousedown':
            mr = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((mr = !1), Gh(H, n, _));
            break;
          case 'selectionchange':
            if (qx) break;
          case 'keydown':
          case 'keyup':
            Gh(H, n, _);
        }
        var lt;
        if (or)
          t: {
            switch (t) {
              case 'compositionstart':
                var ut = 'onCompositionStart';
                break t;
              case 'compositionend':
                ut = 'onCompositionEnd';
                break t;
              case 'compositionupdate':
                ut = 'onCompositionUpdate';
                break t;
            }
            ut = void 0;
          }
        else
          wi
            ? Mh(t, n) && (ut = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (ut = 'onCompositionStart');
        (ut &&
          (Ah &&
            n.locale !== 'ko' &&
            (wi || ut !== 'onCompositionStart'
              ? ut === 'onCompositionEnd' && wi && (lt = Sh())
              : ((sa = _), (ar = 'value' in sa ? sa.value : sa.textContent), (wi = !0))),
          (wt = ku(M, ut)),
          0 < wt.length &&
            ((ut = new Nh(ut, t, null, n, _)),
            H.push({ event: ut, listeners: wt }),
            lt ? (ut.data = lt) : ((lt = Dh(n)), lt !== null && (ut.data = lt)))),
          (lt = Ox ? Rx(t, n) : zx(t, n)) &&
            ((ut = ku(M, 'onBeforeInput')),
            0 < ut.length &&
              ((wt = new Nh('onBeforeInput', 'beforeinput', null, n, _)),
              H.push({ event: wt, listeners: ut }),
              (wt.data = lt))),
          Ob(H, t, M, n, _));
      }
      x0(H, e);
    });
  }
  function Il(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function ku(t, e) {
    for (var n = e + 'Capture', a = []; t !== null;) {
      var s = t,
        u = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          u === null ||
          ((s = xl(t, n)),
          s != null && a.unshift(Il(t, s, u)),
          (s = xl(t, e)),
          s != null && a.push(Il(t, s, u))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function Vb(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function S0(t, e, n, a, s) {
    for (var u = e._reactName, f = []; n !== null && n !== a;) {
      var v = n,
        T = v.alternate,
        M = v.stateNode;
      if (((v = v.tag), T !== null && T === a)) break;
      ((v !== 5 && v !== 26 && v !== 27) ||
        M === null ||
        ((T = M),
        s
          ? ((M = xl(n, u)), M != null && f.unshift(Il(n, M, T)))
          : s || ((M = xl(n, u)), M != null && f.push(Il(n, M, T)))),
        (n = n.return));
    }
    f.length !== 0 && t.push({ event: e, listeners: f });
  }
  var Ub = /\r\n?/g,
    Bb = /\u0000|\uFFFD/g;
  function T0(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        Ub,
        `
`
      )
      .replace(Bb, '');
  }
  function w0(t, e) {
    return ((e = T0(e)), T0(t) === e);
  }
  function _t(t, e, n, a, s, u) {
    switch (n) {
      case 'children':
        if (typeof a == 'string') e === 'body' || (e === 'textarea' && a === '') || bi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') e !== 'body' && bi(t, '' + a);
        else return;
        break;
      case 'className':
        Bs(t, 'class', a);
        break;
      case 'tabIndex':
        Bs(t, 'tabindex', a);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        Bs(t, n, a);
        break;
      case 'style':
        vh(t, a, u);
        return;
      case 'data':
        if (e !== 'object') {
          Bs(t, 'data', a);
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
        ((a = Ls(a)), t.setAttribute(n, a));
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
              ? (e !== 'input' && _t(t, e, 'name', s.name, s, null),
                _t(t, e, 'formEncType', s.formEncType, s, null),
                _t(t, e, 'formMethod', s.formMethod, s, null),
                _t(t, e, 'formTarget', s.formTarget, s, null))
              : (_t(t, e, 'encType', s.encType, s, null),
                _t(t, e, 'method', s.method, s, null),
                _t(t, e, 'target', s.target, s, null)));
        if (a == null || typeof a == 'symbol' || typeof a == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((a = Ls(a)), t.setAttribute(n, a));
        break;
      case 'onClick':
        a != null && (t.onclick = wn);
        return;
      case 'onScroll':
        a != null && xt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && xt('scrollend', t);
        return;
      case 'dangerouslySetInnerHTML':
        if (a != null) {
          if (typeof a != 'object' || !('__html' in a)) throw Error(o(61));
          if (((n = a.__html), n != null)) {
            if (s.children != null) throw Error(o(60));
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
        ((n = Ls(a)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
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
        (xt('beforetoggle', t), xt('toggle', t), Us(t, 'popover', a));
        break;
      case 'xlinkActuate':
        Gn(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', a);
        break;
      case 'xlinkArcrole':
        Gn(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', a);
        break;
      case 'xlinkRole':
        Gn(t, 'http://www.w3.org/1999/xlink', 'xlink:role', a);
        break;
      case 'xlinkShow':
        Gn(t, 'http://www.w3.org/1999/xlink', 'xlink:show', a);
        break;
      case 'xlinkTitle':
        Gn(t, 'http://www.w3.org/1999/xlink', 'xlink:title', a);
        break;
      case 'xlinkType':
        Gn(t, 'http://www.w3.org/1999/xlink', 'xlink:type', a);
        break;
      case 'xmlBase':
        Gn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', a);
        break;
      case 'xmlLang':
        Gn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', a);
        break;
      case 'xmlSpace':
        Gn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', a);
        break;
      case 'is':
        Us(t, 'is', a);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = nx.get(n) || n), Us(t, n, a));
        else return;
    }
    At = !0;
  }
  function Fc(t, e, n, a, s, u) {
    switch (n) {
      case 'style':
        vh(t, a, u);
        return;
      case 'dangerouslySetInnerHTML':
        if (a != null) {
          if (typeof a != 'object' || !('__html' in a)) throw Error(o(61));
          if (((n = a.__html), n != null)) {
            if (s.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== n && (t.innerHTML = n);
          }
        }
        break;
      case 'children':
        if (typeof a == 'string') bi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') bi(t, '' + a);
        else return;
        break;
      case 'onScroll':
        a != null && xt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && xt('scrollend', t);
        return;
      case 'onClick':
        a != null && (t.onclick = wn);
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
        if (!oh.hasOwnProperty(n))
          t: {
            if (
              n[0] === 'o' &&
              n[1] === 'n' &&
              ((s = n.endsWith('Capture')),
              (u = n.slice(2, s ? n.length - 7 : void 0)),
              (e = t[_e] || null),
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
            ((At = !0), n in t ? (t[n] = a) : a === !0 ? t.setAttribute(n, '') : Us(t, n, a));
          }
        return;
    }
    At = !0;
  }
  function Se(t, e, n) {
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
        (xt('error', t), xt('load', t));
        var a = !1,
          s = !1,
          u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var f = n[u];
            if (f != null)
              switch (u) {
                case 'src':
                  a = !0;
                  break;
                case 'srcSet':
                  s = !0;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  throw Error(o(137, e));
                default:
                  _t(t, e, u, f, n, null);
              }
          }
        (s && _t(t, e, 'srcSet', n.srcSet, n, null), a && _t(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        xt('invalid', t);
        var v = (u = f = s = null),
          T = null,
          M = null;
        for (a in n)
          if (n.hasOwnProperty(a)) {
            var _ = n[a];
            if (_ != null)
              switch (a) {
                case 'name':
                  s = _;
                  break;
                case 'type':
                  f = _;
                  break;
                case 'checked':
                  T = _;
                  break;
                case 'defaultChecked':
                  M = _;
                  break;
                case 'value':
                  u = _;
                  break;
                case 'defaultValue':
                  v = _;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  if (_ != null) throw Error(o(137, e));
                  break;
                default:
                  _t(t, e, a, _, n, null);
              }
          }
        mh(t, u, v, T, M, f, s, !1);
        return;
      case 'select':
        (xt('invalid', t), (a = f = u = null));
        for (s in n)
          if (n.hasOwnProperty(s) && ((v = n[s]), v != null))
            switch (s) {
              case 'value':
                u = v;
                break;
              case 'defaultValue':
                f = v;
                break;
              case 'multiple':
                a = v;
              default:
                _t(t, e, s, v, n, null);
            }
        ((e = u),
          (n = f),
          (t.multiple = !!a),
          e != null ? xi(t, !!a, e, !1) : n != null && xi(t, !!a, n, !0));
        return;
      case 'textarea':
        (xt('invalid', t), (u = s = a = null));
        for (f in n)
          if (n.hasOwnProperty(f) && ((v = n[f]), v != null))
            switch (f) {
              case 'value':
                a = v;
                break;
              case 'defaultValue':
                s = v;
                break;
              case 'children':
                u = v;
                break;
              case 'dangerouslySetInnerHTML':
                if (v != null) throw Error(o(91));
                break;
              default:
                _t(t, e, f, v, n, null);
            }
        yh(t, a, s, u);
        return;
      case 'option':
        for (T in n)
          if (n.hasOwnProperty(T) && ((a = n[T]), a != null))
            switch (T) {
              case 'selected':
                t.selected = a && typeof a != 'function' && typeof a != 'symbol';
                break;
              default:
                _t(t, e, T, a, n, null);
            }
        return;
      case 'dialog':
        (xt('beforetoggle', t), xt('toggle', t), xt('cancel', t), xt('close', t));
        break;
      case 'iframe':
      case 'object':
        xt('load', t);
        break;
      case 'video':
      case 'audio':
        for (a = 0; a < $l.length; a++) xt($l[a], t);
        break;
      case 'image':
        (xt('error', t), xt('load', t));
        break;
      case 'details':
        xt('toggle', t);
        break;
      case 'embed':
      case 'source':
      case 'link':
        (xt('error', t), xt('load', t));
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
        for (M in n)
          if (n.hasOwnProperty(M) && ((a = n[M]), a != null))
            switch (M) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                throw Error(o(137, e));
              default:
                _t(t, e, M, a, n, null);
            }
        return;
      default:
        if (Io(e)) {
          for (_ in n)
            n.hasOwnProperty(_) && ((a = n[_]), a !== void 0 && Fc(t, e, _, a, n, void 0));
          return;
        }
    }
    for (v in n) n.hasOwnProperty(v) && ((a = n[v]), a != null && _t(t, e, v, a, n, null));
  }
  var Lb = {};
  function Hb(t, e, n, a) {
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
          f = null,
          v = null,
          T = null,
          M = null,
          _ = null;
        for (O in n) {
          var H = n[O];
          if (n.hasOwnProperty(O) && H != null)
            switch (O) {
              case 'checked':
                break;
              case 'value':
                break;
              case 'defaultValue':
                T = H;
              default:
                a.hasOwnProperty(O) || _t(t, e, O, null, a, H);
            }
        }
        for (var C in a) {
          var O = a[C];
          if (((H = n[C]), a.hasOwnProperty(C) && (O != null || H != null)))
            switch (C) {
              case 'type':
                (O !== H && (At = !0), (u = O));
                break;
              case 'name':
                (O !== H && (At = !0), (s = O));
                break;
              case 'checked':
                (O !== H && (At = !0), (M = O));
                break;
              case 'defaultChecked':
                (O !== H && (At = !0), (_ = O));
                break;
              case 'value':
                (O !== H && (At = !0), (f = O));
                break;
              case 'defaultValue':
                (O !== H && (At = !0), (v = O));
                break;
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (O != null) throw Error(o(137, e));
                break;
              default:
                O !== H && _t(t, e, C, O, a, H);
            }
        }
        Fo(t, f, v, T, M, _, u, s);
        return;
      case 'select':
        O = f = v = C = null;
        for (u in n)
          if (((T = n[u]), n.hasOwnProperty(u) && T != null))
            switch (u) {
              case 'value':
                break;
              case 'multiple':
                O = T;
              default:
                a.hasOwnProperty(u) || _t(t, e, u, null, a, T);
            }
        for (s in a)
          if (((u = a[s]), (T = n[s]), a.hasOwnProperty(s) && (u != null || T != null)))
            switch (s) {
              case 'value':
                (u !== T && (At = !0), (C = u));
                break;
              case 'defaultValue':
                (u !== T && (At = !0), (v = u));
                break;
              case 'multiple':
                (u !== T && (At = !0), (f = u));
              default:
                u !== T && _t(t, e, s, u, a, T);
            }
        ((e = v),
          (n = f),
          (a = O),
          C != null
            ? xi(t, !!n, C, !1)
            : !!a != !!n && (e != null ? xi(t, !!n, e, !0) : xi(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        O = C = null;
        for (v in n)
          if (((s = n[v]), n.hasOwnProperty(v) && s != null && !a.hasOwnProperty(v)))
            switch (v) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                _t(t, e, v, null, a, s);
            }
        for (f in a)
          if (((s = a[f]), (u = n[f]), a.hasOwnProperty(f) && (s != null || u != null)))
            switch (f) {
              case 'value':
                (s !== u && (At = !0), (C = s));
                break;
              case 'defaultValue':
                (s !== u && (At = !0), (O = s));
                break;
              case 'children':
                break;
              case 'dangerouslySetInnerHTML':
                if (s != null) throw Error(o(91));
                break;
              default:
                s !== u && _t(t, e, f, s, a, u);
            }
        ph(t, C, O);
        return;
      case 'option':
        for (var J in n)
          if (((C = n[J]), n.hasOwnProperty(J) && C != null && !a.hasOwnProperty(J)))
            switch (J) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                _t(t, e, J, null, a, C);
            }
        for (T in a)
          if (((C = a[T]), (O = n[T]), a.hasOwnProperty(T) && C !== O && (C != null || O != null)))
            switch (T) {
              case 'selected':
                (C !== O && (At = !0),
                  (t.selected = C && typeof C != 'function' && typeof C != 'symbol'));
                break;
              default:
                _t(t, e, T, C, a, O);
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
        for (var tt in n)
          ((C = n[tt]),
            n.hasOwnProperty(tt) && C != null && !a.hasOwnProperty(tt) && _t(t, e, tt, null, a, C));
        for (M in a)
          if (((C = a[M]), (O = n[M]), a.hasOwnProperty(M) && C !== O && (C != null || O != null)))
            switch (M) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (C != null) throw Error(o(137, e));
                break;
              default:
                _t(t, e, M, C, a, O);
            }
        return;
      default:
        if (Io(e)) {
          for (var dt in n)
            ((C = n[dt]),
              n.hasOwnProperty(dt) &&
                C !== void 0 &&
                !a.hasOwnProperty(dt) &&
                Fc(t, e, dt, void 0, a, C));
          for (_ in a)
            ((C = a[_]),
              (O = n[_]),
              !a.hasOwnProperty(_) ||
                C === O ||
                (C === void 0 && O === void 0) ||
                Fc(t, e, _, C, a, O));
          return;
        }
    }
    for (var j in n)
      ((C = n[j]),
        n.hasOwnProperty(j) && C != null && !a.hasOwnProperty(j) && _t(t, e, j, null, a, C));
    for (H in a)
      ((C = a[H]),
        (O = n[H]),
        !a.hasOwnProperty(H) || C === O || (C == null && O == null) || _t(t, e, H, C, a, O));
  }
  function N0(t) {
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
  function Yb() {
    if (typeof performance.getEntriesByType == 'function') {
      for (
        var t = 0, e = 0, n = performance.getEntriesByType('resource'), a = 0;
        a < n.length;
        a++
      ) {
        var s = n[a],
          u = s.transferSize,
          f = s.initiatorType,
          v = s.duration;
        if (u && v && N0(f)) {
          for (f = 0, v = s.responseEnd, a += 1; a < n.length; a++) {
            var T = n[a],
              M = T.startTime;
            if (M > v) break;
            var _ = T.transferSize,
              H = T.initiatorType;
            _ && N0(H) && ((T = T.responseEnd), (f += _ * (T < v ? 1 : (v - M) / (T - M))));
          }
          if ((--a, (e += (8 * (u + f)) / (s.duration / 1e3)), t++, 10 < t)) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && ((t = navigator.connection.downlink), typeof t == 'number')
      ? t
      : 5;
  }
  var $c = null,
    Ic = null;
  function Wl(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function E0(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function A0(t, e) {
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
  function C0(t, e, n, a) {
    return ((n = Wl(n).createElement(t)), (n[ye] = a), (n[_e] = e), Se(n, t, e), ue(n), n);
  }
  function Wc(t, e) {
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
  var tf = null;
  function qb() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === tf ? !1 : ((tf = t), !0)) : ((tf = null), !1);
  }
  var ef = typeof setTimeout == 'function' ? setTimeout : void 0,
    Gb = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    j0 = typeof Promise == 'function' ? Promise : void 0,
    M0 = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : ef,
    Xb =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof j0 < 'u'
          ? function (t) {
              return j0.resolve(null).then(t).catch(kb);
            }
          : ef;
  function kb(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Aa(t) {
    return t === 'head';
  }
  function D0(t, e) {
    var n = e,
      a = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (a === 0) {
            (t.removeChild(s), al(e));
            return;
          }
          a--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') a++;
        else if (n === 'html') cf(t.ownerDocument.documentElement);
        else if (n === 'head') {
          ((n = t.ownerDocument.head), cf(n));
          for (var u = n.firstChild; u;) {
            var f = u.nextSibling,
              v = u.nodeName;
            (u[gl] ||
              v === 'SCRIPT' ||
              v === 'STYLE' ||
              (v === 'LINK' && u.rel.toLowerCase() === 'stylesheet') ||
              n.removeChild(u),
              (u = f));
          }
        } else n === 'body' && cf(t.ownerDocument.body);
      n = s;
    } while (n);
    al(e);
  }
  function O0(t, e) {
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
  function R0(t, e, n) {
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
  function z0(t, e) {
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
  function Qb(t, e, n) {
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
  function nf(t) {
    var e = t.getBoundingClientRect(),
      n = getComputedStyle(t);
    return Qb(e, n, t);
  }
  function Zb(t) {
    return t.documentElement.clientHeight;
  }
  function Kb(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function Jb(t, e, n, a, s, u, f, v, T) {
    var M = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var _ = M.startViewTransition({
        update: function () {
          var C = M.defaultView,
            O = C.navigation && C.navigation.transition,
            J = M.fonts.status;
          a();
          var tt = [];
          if (
            (J === 'loaded' && (Zb(M), M.fonts.status === 'loading' && tt.push(M.fonts.ready)),
            (J = tt.length),
            t !== null)
          )
            for (var dt = t.suspenseyImages, j = 0, N = 0; N < dt.length; N++) {
              var D = dt[N];
              if (!D.complete) {
                var L = D.getBoundingClientRect();
                if (0 < L.bottom && 0 < L.right && L.top < C.innerHeight && L.left < C.innerWidth) {
                  if (((j += ty(D)), j > Ku)) {
                    tt.length = J;
                    break;
                  }
                  ((D = new Promise(Kb.bind(D))), tt.push(D));
                }
              }
            }
          if (0 < tt.length)
            return (
              (C = Promise.race([
                Promise.all(tt),
                new Promise(function ($) {
                  return setTimeout($, 500);
                }),
              ]).then(s, s)),
              (O ? Promise.allSettled([O.finished, C]) : C).then(u, u)
            );
          if ((s(), O)) return O.finished.then(u, u);
          u();
        },
        types: n,
      });
      M.__reactViewTransition = _;
      var H = [];
      return (
        _.ready.then(
          function () {
            for (
              var C = M.documentElement.getAnimations({ subtree: !0 }), O = 0;
              O < C.length;
              O++
            ) {
              var J = C[O],
                tt = J.effect,
                dt = tt.pseudoElement;
              if (dt != null && dt.startsWith('::view-transition')) {
                (H.push(J), (J = tt.getKeyframes()));
                for (var j = (dt = void 0), N = !0, D = 0; D < J.length; D++) {
                  var L = J[D],
                    $ = L.width;
                  if (dt === void 0) dt = $;
                  else if (dt !== $) {
                    N = !1;
                    break;
                  }
                  if ((($ = L.height), j === void 0)) j = $;
                  else if (j !== $) {
                    N = !1;
                    break;
                  }
                  (delete L.width, delete L.height, L.transform === 'none' && delete L.transform);
                }
                N &&
                  dt !== void 0 &&
                  j !== void 0 &&
                  (tt.setKeyframes(J),
                  (N = getComputedStyle(tt.target, tt.pseudoElement)),
                  N.width !== dt || N.height !== j) &&
                  ((N = J[0]),
                  (N.width = dt),
                  (N.height = j),
                  (N = J[J.length - 1]),
                  (N.width = dt),
                  (N.height = j),
                  tt.setKeyframes(J));
              }
            }
            f();
          },
          function (C) {
            M.__reactViewTransition === _ && (M.__reactViewTransition = null);
            try {
              if (typeof C == 'object' && C !== null)
                switch (C.name) {
                  case 'InvalidStateError':
                    (C.message ===
                      'View transition was skipped because document visibility state is hidden.' ||
                      C.message ===
                        'Skipping view transition because document visibility state has become hidden.' ||
                      C.message === 'Skipping view transition because viewport size changed.' ||
                      C.message === 'Transition was aborted because of invalid state') &&
                      (C = null);
                }
              C !== null && T(C);
            } finally {
              (a(), s(), f());
            }
          }
        ),
        _.finished.finally(function () {
          for (var C = 0; C < H.length; C++) H[C].cancel();
          (M.__reactViewTransition === _ && (M.__reactViewTransition = null), v());
        }),
        _
      );
    } catch {
      return (a(), s(), f(), null);
    }
  }
  function ii(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = '::view-transition-' + t + '(' + e + ')'));
  }
  ((ii.prototype.animate = function (t, e) {
    return (
      (e = typeof e == 'number' ? { duration: e } : X({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    (ii.prototype.getAnimations = function () {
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
    (ii.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function _0(t) {
    return {
      name: t,
      group: new ii('group', t),
      imagePair: new ii('image-pair', t),
      old: new ii('old', t),
      new: new ii('new', t),
    };
  }
  function $e(t) {
    ((this._fragmentFiber = t), (this._observers = this._eventListeners = null));
  }
  $e.prototype.addEventListener = function (t, e, n) {
    var a = null,
      s = null;
    if (!(
      n != null &&
      typeof n != 'boolean' &&
      ((a = n.signal || null), a !== null && a.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (U0(u, t, e, n) === -1) {
        var f = this,
          v = e;
        (n != null &&
          typeof n != 'boolean' &&
          n.once === !0 &&
          (v = function (T) {
            (f.removeEventListener(t, e, n),
              typeof e == 'function' ? e.call(this, T) : e.handleEvent(T));
          }),
          a !== null &&
            ((s = f.removeEventListener.bind(f, t, e, n)),
            a.addEventListener('abort', s, { once: !0 }),
            (s = a.removeEventListener.bind(a, 'abort', s))),
          (a = $i(n)),
          u.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: v, cleanup: s }),
          y(this._fragmentFiber.child, !1, Pb, t, v, a));
      }
      this._eventListeners = u;
    }
  };
  function Pb(t, e, n, a) {
    return (R(t).addEventListener(e, n, a), !1);
  }
  $e.prototype.removeEventListener = function (t, e, n) {
    var a = this._eventListeners;
    if (a !== null && ((e = U0(a, t, e, n)), e !== -1)) {
      var s = a[e];
      n = s.attachedListener;
      var u = s.cleanup;
      ((s = $i(s.optionsOrUseCapture)),
        y(this._fragmentFiber.child, !1, Fb, t, n, s),
        a.splice(e, 1),
        u !== null && u());
    }
  };
  function Fb(t, e, n, a) {
    return (R(t).removeEventListener(e, n, a), !1);
  }
  function $i(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function V0(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function U0(t, e, n, a) {
    if (t.length === 0) return -1;
    a = V0(a);
    for (var s = 0; s < t.length; s++) {
      var u = t[s];
      if (u.type === e && u.listener === n && V0(u.optionsOrUseCapture) === a) return s;
    }
    return -1;
  }
  (($e.prototype.dispatchEvent = function (t) {
    var e = S(this._fragmentFiber);
    if (e === null) return !0;
    e = R(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var a = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.addEventListener(u.type, u.attachedListener, $i(u.optionsOrUseCapture));
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((u = n[s]),
            a.removeEventListener(u.type, u.attachedListener, $i(u.optionsOrUseCapture)));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    ($e.prototype.focus = function (t) {
      y(this._fragmentFiber.child, !0, B0, t, void 0, void 0);
    }));
  function B0(t, e) {
    return t.tag === 6 ? !1 : ((t = R(t)), o2(t, e));
  }
  $e.prototype.focusLast = function (t) {
    var e = [];
    y(this._fragmentFiber.child, !0, af, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !B0(e[n], t); n--);
  };
  function af(t, e) {
    return (e.push(t), !1);
  }
  $e.prototype.blur = function () {
    var t = S(this._fragmentFiber);
    t !== null &&
      ((t = R(t)),
      (t = Wl(t).activeElement),
      t !== null && y(this._fragmentFiber.child, !1, $b, t, void 0, void 0));
  };
  function $b(t, e) {
    return t.tag === 6 ? !1 : ((t = R(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  $e.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      y(this._fragmentFiber.child, !1, Ib, t, void 0, void 0));
  };
  function Ib(t, e) {
    return (t.tag === 6 || ((t = R(t)), e.observe(t)), !1);
  }
  $e.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), y(this._fragmentFiber.child, !1, Wb, t, void 0, void 0));
      for (var n = (e = 0); n < vn.length; n++) {
        var a = vn[n];
        a.fragmentInstance === this && a.observer === t ? t.unobserve(a.instance) : (vn[e++] = a);
      }
      vn.length = e;
    }
  };
  function Wb(t, e) {
    return (t.tag === 6 || ((t = R(t)), e.unobserve(t)), !1);
  }
  var vn = [],
    lf = !1;
  function t2(t, e, n) {
    (vn.push({ fragmentInstance: t, observer: e, instance: n }),
      lf ||
        ((lf = !0),
        r2(function () {
          lf = !1;
          var a = vn;
          vn = [];
          for (var s = 0; s < a.length; s++) {
            var u = a[s];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  $e.prototype.getClientRects = function () {
    var t = [];
    return (y(this._fragmentFiber.child, !1, e2, t, void 0, void 0), t);
  };
  function e2(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      (n.selectNodeContents(t), e.push.apply(e, n.getClientRects()));
    } else ((t = R(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  (($e.prototype.getRootNode = function (t) {
    var e = S(this._fragmentFiber);
    return e === null ? this : R(e).getRootNode(t);
  }),
    ($e.prototype.compareDocumentPosition = function (t) {
      var e = S(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var n = [];
      y(this._fragmentFiber.child, !1, af, n, void 0, void 0);
      var a = R(e);
      if (n.length === 0) {
        if (((n = a), w(this._fragmentFiber))) {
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
              ((n = E(e)[1]),
              n === null
                ? (s = Node.DOCUMENT_POSITION_PRECEDING)
                : ((t = R(n).compareDocumentPosition(t)),
                  (s =
                    t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING
                      ? Node.DOCUMENT_POSITION_FOLLOWING
                      : Node.DOCUMENT_POSITION_PRECEDING))),
          (s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC)
        );
      }
      ((e = R(n[0])), (s = R(n[n.length - 1])));
      var u = w(this._fragmentFiber) ? e.parentElement : a;
      if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((a = u.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (u = u.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var f = e.compareDocumentPosition(t),
        v = s.compareDocumentPosition(t),
        T = f & Node.DOCUMENT_POSITION_CONTAINED_BY || v & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (v =
          a && u && f & Node.DOCUMENT_POSITION_FOLLOWING && v & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (a && e === t) || (u && s === t) || T || v
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!a && e === t) || (!u && s === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : f),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        n2(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function n2(t, e, n, a, s) {
    var u = Ba(s);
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
        for (u = e, e = S(e); u !== null;) {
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
          ((e = K(n, u, Z)),
          e === null ? (e = !1) : (y(e, !0, Y, u, n), (u = V), (V = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === a) &&
            ((e = K(a, u, Z)),
            e === null ? (e = !1) : (y(e, !0, G, u, a), (u = V), (q = V = null), (e = u !== null))),
          e)
        : !1;
  }
  function L0(t, e) {
    var n = t.ownerDocument.createRange();
    (n.selectNodeContents(t),
      (t = n.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
      ));
  }
  $e.prototype.scrollIntoView = function (t) {
    if (typeof t == 'object') throw Error(o(566));
    var e = [];
    y(this._fragmentFiber.child, !1, af, e, void 0, void 0);
    var n = t !== !1;
    if (e.length === 0) {
      var a = E(this._fragmentFiber);
      if (((a = n ? a[1] || a[0] || S(this._fragmentFiber) : a[0] || a[1]), a === null)) return;
      if (a.tag === 6) {
        ((t = R(a)), L0(t, n));
        return;
      }
      if (((a = R(a)), a.nodeType !== 9)) {
        if (a.nodeType === 11) {
          ((n = 'host' in a ? a.host : null), n !== null && n.scrollIntoView(t));
          return;
        }
        a.scrollIntoView(t);
      }
    }
    for (a = n ? e.length - 1 : 0; a !== (n ? -1 : e.length);) {
      var s = e[a];
      (s.tag === 6 ? ((s = R(s)), L0(s, n)) : R(s).scrollIntoView(t), (a += n ? -1 : 1));
    }
  };
  function a2(t, e) {
    return ((t = R(t)), H0(t, e), !1);
  }
  function H0(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function Y0(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.addEventListener(s.type, s.attachedListener, $i(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          for (var f = 0, v = 0; v < vn.length; v++) {
            var T = vn[v];
            (T.fragmentInstance !== e || T.observer !== u || T.instance !== t) && (vn[f++] = T);
          }
          ((vn.length = f), u.observe(t));
        }),
      H0(t, e));
  }
  function i2(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.removeEventListener(s.type, s.attachedListener, $i(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          typeof u.rootMargin == 'string' ? t2(e, u, t) : u.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function sf(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var n = e;
      switch (((e = e.nextSibling), n.nodeName)) {
        case 'HTML':
        case 'HEAD':
        case 'BODY':
          (sf(n), Vs(n));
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
  function l2(t, e, n, a) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (a) {
        if (!t[gl])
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
      if (((t = on(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function s2(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = on(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function q0(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !e) ||
        ((t = on(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function uf(t) {
    return t.data === '$?' || t.data === '$~';
  }
  function of(t) {
    return t.data === '$!' || (t.data === '$?' && t.ownerDocument.readyState !== 'loading');
  }
  function u2(t, e) {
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
  function on(t) {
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
  var rf = null;
  function G0(t) {
    t = t.nextSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === '/$' || n === '/&') {
          if (e === 0) return on(t.nextSibling);
          e--;
        } else (n !== '$' && n !== '$!' && n !== '$?' && n !== '$~' && n !== '&') || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function X0(t) {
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
  function o2(t, e) {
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
  function r2(t) {
    M0(function () {
      M0(function (e) {
        return t(e);
      });
    });
  }
  function k0(t, e, n) {
    switch (((e = Wl(n)), t)) {
      case 'html':
        if (((t = e.documentElement), !t)) throw Error(o(452));
        return t;
      case 'head':
        if (((t = e.head), !t)) throw Error(o(453));
        return t;
      case 'body':
        if (((t = e.body), !t)) throw Error(o(454));
        return t;
      default:
        throw Error(o(451));
    }
  }
  function Q0(t, e, n) {
    for (var a in n) {
      var s = n[a];
      n.hasOwnProperty(a) && s != null && _t(t, e, a, null, Lb, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === wn && (t.onclick = null),
      Vs(t));
  }
  function cf(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    Vs(t);
  }
  var rn = new Map(),
    Z0 = new Set();
  function ts(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var ea = ot.d;
  ot.d = { f: c2, r: f2, D: d2, C: h2, L: m2, m: p2, X: g2, S: y2, M: v2 };
  function c2() {
    var t = ea.f(),
      e = Lu();
    return t || e;
  }
  function f2(t) {
    var e = yi(t);
    e !== null && e.tag === 5 && e.type === 'form' ? Jm(e) : ea.r(t);
  }
  var Ii = typeof document > 'u' ? null : document;
  function K0(t, e, n) {
    var a = Ii;
    if (a && typeof e == 'string' && e) {
      var s = tn(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        Z0.has(s) ||
          (Z0.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          a.querySelector(s) === null &&
            ((e = a.createElement('link')), Se(e, 'link', t), ue(e), a.head.appendChild(e))));
    }
  }
  function d2(t) {
    (ea.D(t), K0('dns-prefetch', t, null));
  }
  function h2(t, e) {
    (ea.C(t, e), K0('preconnect', t, e));
  }
  function m2(t, e, n) {
    ea.L(t, e, n);
    var a = Ii;
    if (a && t && e) {
      var s = 'link[rel="preload"][as="' + tn(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + tn(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + tn(n.imageSizes) + '"]'))
        : (s += '[href="' + tn(t) + '"]');
      var u = s;
      switch (e) {
        case 'style':
          u = Wi(t);
          break;
        case 'script':
          u = tl(t);
      }
      if (!(
        rn.has(u) ||
        ((t = X(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        rn.set(u, t),
        a.querySelector(s) !== null ||
          (e === 'style' && a.querySelector(es(u))) ||
          (e === 'script' && a.querySelector(ns(u))))
      )) {
        var f = a.createElement('link');
        (Se(f, 'link', t),
          e === 'style' &&
            ((f[_s] = !0),
            (f.onload = f.onerror =
              function () {
                sh(f);
              })),
          ue(f),
          a.head.appendChild(f));
      }
    }
  }
  function p2(t, e) {
    ea.m(t, e);
    var n = Ii;
    if (n && t) {
      var a = e && typeof e.as == 'string' ? e.as : 'script',
        s = 'link[rel="modulepreload"][as="' + tn(a) + '"][href="' + tn(t) + '"]',
        u = s;
      switch (a) {
        case 'audioworklet':
        case 'paintworklet':
        case 'serviceworker':
        case 'sharedworker':
        case 'worker':
        case 'script':
          u = tl(t);
      }
      if (
        !rn.has(u) &&
        ((t = X({ rel: 'modulepreload', href: t }, e)), rn.set(u, t), n.querySelector(s) === null)
      ) {
        switch (a) {
          case 'audioworklet':
          case 'paintworklet':
          case 'serviceworker':
          case 'sharedworker':
          case 'worker':
          case 'script':
            if (n.querySelector(ns(u))) return;
        }
        ((a = n.createElement('link')), Se(a, 'link', t), ue(a), n.head.appendChild(a));
      }
    }
  }
  function y2(t, e, n) {
    ea.S(t, e, n);
    var a = Ii;
    if (a && t) {
      var s = gi(a).hoistableStyles,
        u = Wi(t);
      e = e || 'default';
      var f = s.get(u);
      if (!f) {
        var v = { loading: 0, preload: null };
        if ((f = a.querySelector(es(u)))) v.loading = 5;
        else {
          ((t = X({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = rn.get(u)) && ff(t, n));
          var T = (f = a.createElement('link'));
          (ue(T),
            Se(T, 'link', t),
            (T._p = new Promise(function (M, _) {
              ((T.onload = M), (T.onerror = _));
            })),
            T.addEventListener('load', function () {
              v.loading |= 1;
            }),
            T.addEventListener('error', function () {
              v.loading |= 2;
            }),
            (v.loading |= 4),
            Qu(f, e, a));
        }
        ((f = { type: 'stylesheet', instance: f, count: 1, state: v }), s.set(u, f));
      }
    }
  }
  function g2(t, e) {
    ea.X(t, e);
    var n = Ii;
    if (n && t) {
      var a = gi(n).hoistableScripts,
        s = tl(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(ns(s))),
        u ||
          ((t = X({ src: t, async: !0 }, e)),
          (e = rn.get(s)) && df(t, e),
          (u = n.createElement('script')),
          ue(u),
          Se(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function v2(t, e) {
    ea.M(t, e);
    var n = Ii;
    if (n && t) {
      var a = gi(n).hoistableScripts,
        s = tl(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(ns(s))),
        u ||
          ((t = X({ src: t, async: !0, type: 'module' }, e)),
          (e = rn.get(s)) && df(t, e),
          (u = n.createElement('script')),
          ue(u),
          Se(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function J0(t, e, n, a) {
    var s = (s = Tn.current) ? ts(s) : null;
    if (!s) throw Error(o(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = Wi(n.href)),
            (e = gi(s).hoistableStyles),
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
          t = Wi(n.href);
          var u = gi(s).hoistableStyles,
            f = u.get(t);
          if (
            (f ||
              ((s = s.ownerDocument || s),
              (f = {
                type: 'stylesheet',
                instance: null,
                count: 0,
                state: { loading: 0, preload: null },
              }),
              u.set(t, f),
              (u = s.querySelector(es(t)))
                ? u._p || ((f.instance = u), (f.state.loading = 5))
                : ((u = rn.get(t)),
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
                    rn.set(t, u)),
                  x2(s, t, u, f.state))),
            e && a === null)
          )
            throw Error(o(528, ''));
          return f;
        }
        if (e && a !== null) throw Error(o(529, ''));
        return null;
      case 'script':
        return (
          (e = n.async),
          (n = n.src),
          typeof n == 'string' && e && typeof e != 'function' && typeof e != 'symbol'
            ? ((n = tl(n)),
              (e = gi(s).hoistableScripts),
              (a = e.get(n)),
              a || ((a = { type: 'script', instance: null, count: 0, state: null }), e.set(n, a)),
              a)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(o(444, t));
    }
  }
  function Wi(t) {
    return 'href="' + tn(t) + '"';
  }
  function es(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function P0(t) {
    return X({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function x2(t, e, n, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[_s] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[_s] = !0),
        (e.onload = e.onerror = sh.bind(null, e)),
        Se(e, 'link', n),
        ue(e),
        t.head.appendChild(e));
    ((a.preload = e),
      e.addEventListener('load', function () {
        return (a.loading |= 1);
      }),
      e.addEventListener('error', function () {
        return (a.loading |= 2);
      }));
  }
  function tl(t) {
    return '[src="' + tn(t) + '"]';
  }
  function ns(t) {
    return 'script[async]' + t;
  }
  function F0(t, e, n) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case 'style':
          var a = t.querySelector('style[data-href~="' + tn(n.href) + '"]');
          if (a) return ((e.instance = a), ue(a), a);
          var s = X({}, n, {
            'data-href': n.href,
            'data-precedence': n.precedence,
            href: null,
            precedence: null,
          });
          return (
            (a = (t.ownerDocument || t).createElement('style')),
            ue(a),
            Se(a, 'style', s),
            Qu(a, n.precedence, t),
            (e.instance = a)
          );
        case 'stylesheet':
          s = Wi(n.href);
          var u = t.querySelector(es(s));
          if (u) return ((e.state.loading |= 4), (e.instance = u), ue(u), u);
          ((a = P0(n)),
            (s = rn.get(s)) && ff(a, s),
            (u = (t.ownerDocument || t).createElement('link')),
            ue(u));
          var f = u;
          return (
            (f._p = new Promise(function (v, T) {
              ((f.onload = v), (f.onerror = T));
            })),
            Se(u, 'link', a),
            (e.state.loading |= 4),
            Qu(u, n.precedence, t),
            (e.instance = u)
          );
        case 'script':
          return (
            (u = tl(n.src)),
            (s = t.querySelector(ns(u)))
              ? ((e.instance = s), ue(s), s)
              : ((a = n),
                (s = rn.get(u)) && ((a = X({}, n)), df(a, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                ue(s),
                Se(s, 'link', a),
                t.head.appendChild(s),
                (e.instance = s))
          );
        case 'void':
          return null;
        default:
          throw Error(o(443, e.type));
      }
    else
      e.type === 'stylesheet' &&
        (e.state.loading & 4) === 0 &&
        ((a = e.instance), (e.state.loading |= 4), Qu(a, n.precedence, t));
    return e.instance;
  }
  function Qu(t, e, n) {
    for (
      var a = n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),
        s = a.length ? a[a.length - 1] : null,
        u = s,
        f = 0;
      f < a.length;
      f++
    ) {
      var v = a[f];
      if (v.dataset.precedence === e) u = v;
      else if (u !== s) break;
    }
    u
      ? u.parentNode.insertBefore(t, u.nextSibling)
      : ((e = n.nodeType === 9 ? n.head : n), e.insertBefore(t, e.firstChild));
  }
  function ff(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function df(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var Zu = null;
  function $0(t, e, n) {
    if (Zu === null) {
      var a = new Map(),
        s = (Zu = new Map());
      s.set(n, a);
    } else ((s = Zu), (a = s.get(n)), a || ((a = new Map()), s.set(n, a)));
    if (a.has(t)) return a;
    for (a.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var u = n[s];
      if (
        !(u[gl] || u[ye] || (t === 'link' && u.getAttribute('rel') === 'stylesheet')) &&
        u.namespaceURI !== 'http://www.w3.org/2000/svg'
      ) {
        var f = u.getAttribute(e) || '';
        f = t + f;
        var v = a.get(f);
        v ? v.push(u) : a.set(f, [u]);
      }
    }
    return a;
  }
  function hf(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function b2(t, e, n) {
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
  function I0(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function W0(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function ty(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function ey(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += ty(e)), t.suspenseyImages.push(e)),
      (t = w2.bind(t)),
      e.decode().then(t, t));
  }
  function S2(t, e, n, a) {
    if (
      n.type === 'stylesheet' &&
      (typeof a.media != 'string' || matchMedia(a.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = Wi(a.href),
          u = e.querySelector(es(s));
        if (u) {
          ((e = u._p),
            e !== null &&
              typeof e == 'object' &&
              typeof e.then == 'function' &&
              (t.count++, (t = as.bind(t)), e.then(t, t)),
            (n.state.loading |= 4),
            (n.instance = u),
            ue(u));
          return;
        }
        ((u = e.ownerDocument || e),
          (a = P0(a)),
          (s = rn.get(s)) && ff(a, s),
          (u = u.createElement('link')),
          ue(u));
        var f = u;
        ((f._p = new Promise(function (v, T) {
          ((f.onload = v), (f.onerror = T));
        })),
          Se(u, 'link', a),
          (n.instance = u));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(n, e),
        (e = n.state.preload) &&
          (n.state.loading & 3) === 0 &&
          (t.count++,
          (n = as.bind(t)),
          e.addEventListener('load', n),
          e.addEventListener('error', n)));
    }
  }
  var Ku = 0;
  function T2(t, e) {
    return (
      t.stylesheets && t.count === 0 && Pu(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var a = setTimeout(function () {
              if ((t.stylesheets && Pu(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && Ku === 0 && (Ku = 62500 * Yb());
            var s = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && Pu(t, t.stylesheets), t.unsuspend))
                ) {
                  var u = t.unsuspend;
                  ((t.unsuspend = null), u());
                }
              },
              (t.imgBytes > Ku ? 50 : 800) + e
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
  function ny(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) Pu(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function as() {
    (this.count--, ny(this));
  }
  function w2() {
    (this.imgCount--, ny(this));
  }
  var Ju = null;
  function Pu(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (Ju = new Map()), e.forEach(N2, t), (Ju = null), as.call(t)));
  }
  function N2(t, e) {
    if (!(e.state.loading & 4)) {
      var n = Ju.get(t);
      if (n) var a = n.get(null);
      else {
        ((n = new Map()), Ju.set(t, n));
        for (
          var s = t.querySelectorAll('link[data-precedence],style[data-precedence]'), u = 0;
          u < s.length;
          u++
        ) {
          var f = s[u];
          (f.nodeName === 'LINK' || f.getAttribute('media') !== 'not all') &&
            (n.set(f.dataset.precedence, f), (a = f));
        }
        a && n.set(null, a);
      }
      ((s = e.instance),
        (f = s.getAttribute('data-precedence')),
        (u = n.get(f) || a),
        u === a && n.set(null, s),
        n.set(f, s),
        this.count++,
        (a = as.bind(this)),
        s.addEventListener('load', a),
        s.addEventListener('error', a),
        u
          ? u.parentNode.insertBefore(s, u.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(s, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var el = {
    $$typeof: Ct,
    Provider: null,
    Consumer: null,
    _currentValue: he,
    _currentValue2: he,
    _threadCount: 0,
  };
  function E2(t, e, n, a, s, u, f, v, T) {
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
      (this.expirationTimes = Zo(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Zo(0)),
      (this.hiddenUpdates = Zo(null)),
      (this.identifierPrefix = a),
      (this.onUncaughtError = s),
      (this.onCaughtError = u),
      (this.onRecoverableError = f),
      (this.pooledCache = null),
      (this.pooledCacheLanes = 0),
      (this.formState = T),
      (this.transitionTypes = null),
      (this.incompleteTransitions = new Map()));
  }
  function ay(t, e, n, a, s, u, f, v, T, M, _, H) {
    return (
      (t = new E2(t, e, n, f, T, M, _, H, v)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = Ve(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = Cr()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: a, isDehydrated: n, cache: e }),
      Or(u),
      t
    );
  }
  function iy(t) {
    return t ? ((t = Ci), t) : Ci;
  }
  function ly(t, e, n, a, s, u) {
    ((s = iy(s)),
      a.context === null ? (a.context = s) : (a.pendingContext = s),
      (a = ma(e)),
      (a.payload = { element: n }),
      (u = u === void 0 ? null : u),
      u !== null && (a.callback = u),
      (n = pa(t, a, e)),
      n !== null && (He(n, t, e), _l(n, t, e)));
  }
  function sy(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function mf(t, e) {
    (sy(t, e), (t = t.alternate) && sy(t, e));
  }
  function uy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = qa(t, 67108864);
      (e !== null && He(e, t, 67108864), mf(t, 67108864));
    }
  }
  function oy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Fe();
      e = Ko(e);
      var n = qa(t, e);
      (n !== null && He(n, t, e), mf(t, e));
    }
  }
  var nl = !0;
  function A2(t, e, n, a) {
    var s = nt.T;
    nt.T = null;
    var u = ot.p;
    try {
      ((ot.p = 2), pf(t, e, n, a));
    } finally {
      ((ot.p = u), (nt.T = s));
    }
  }
  function C2(t, e, n, a) {
    var s = nt.T;
    nt.T = null;
    var u = ot.p;
    try {
      ((ot.p = 8), pf(t, e, n, a));
    } finally {
      ((ot.p = u), (nt.T = s));
    }
  }
  function pf(t, e, n, a) {
    if (nl) {
      var s = yf(a);
      if (s === null) (Pc(t, e, a, Fu, n), cy(t, a));
      else if (M2(s, t, e, n, a)) a.stopPropagation();
      else if ((cy(t, a), e & 4 && -1 < j2.indexOf(t))) {
        for (; s !== null;) {
          var u = yi(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var f = Ua(u.pendingLanes);
                  if (f !== 0) {
                    var v = u;
                    for (v.pendingLanes |= 2, v.entangledLanes |= 2; f;) {
                      var T = 1 << (31 - Xe(f));
                      ((v.entanglements[1] |= T), (f &= ~T));
                    }
                    (zn(u), (jt & 6) === 0 && ((Vu = qe() + 500), Fl(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((v = qa(u, 2)), v !== null && He(v, u, 2), Lu(), mf(u, 2));
            }
          if (((u = yf(a)), u === null && Pc(t, e, a, Fu, n), u === s)) break;
          s = u;
        }
        s !== null && a.stopPropagation();
      } else Pc(t, e, a, null, n);
    }
  }
  function yf(t) {
    return ((t = tr(t)), gf(t));
  }
  var Fu = null;
  function gf(t) {
    if (((Fu = null), (t = Ba(t)), t !== null)) {
      var e = h(t);
      if (e === null) t = null;
      else {
        var n = e.tag;
        if (n === 13) {
          if (((t = d(e)), t !== null)) return t;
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
    return ((Fu = t), null);
  }
  function ry(t) {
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
        switch (Y1()) {
          case Jd:
            return 2;
          case Pd:
            return 8;
          case Ms:
          case q1:
            return 32;
          case Fd:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var vf = !1,
    Ca = null,
    ja = null,
    Ma = null,
    is = new Map(),
    ls = new Map(),
    Da = [],
    j2 =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function cy(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        Ca = null;
        break;
      case 'dragenter':
      case 'dragleave':
        ja = null;
        break;
      case 'mouseover':
      case 'mouseout':
        Ma = null;
        break;
      case 'pointerover':
      case 'pointerout':
        is.delete(e.pointerId);
        break;
      case 'gotpointercapture':
      case 'lostpointercapture':
        ls.delete(e.pointerId);
    }
  }
  function ss(t, e, n, a, s, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: a,
          nativeEvent: u,
          targetContainers: [s],
        }),
        e !== null && ((e = yi(e)), e !== null && uy(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function M2(t, e, n, a, s) {
    switch (e) {
      case 'focusin':
        return ((Ca = ss(Ca, t, e, n, a, s)), !0);
      case 'dragenter':
        return ((ja = ss(ja, t, e, n, a, s)), !0);
      case 'mouseover':
        return ((Ma = ss(Ma, t, e, n, a, s)), !0);
      case 'pointerover':
        var u = s.pointerId;
        return (is.set(u, ss(is.get(u) || null, t, e, n, a, s)), !0);
      case 'gotpointercapture':
        return ((u = s.pointerId), ls.set(u, ss(ls.get(u) || null, t, e, n, a, s)), !0);
    }
    return !1;
  }
  function fy(t) {
    var e = Ba(t.target);
    if (e !== null) {
      var n = h(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = d(n)), e !== null)) {
            ((t.blockedOn = e),
              ah(t.priority, function () {
                oy(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = p(n)), e !== null)) {
            ((t.blockedOn = e),
              ah(t.priority, function () {
                oy(n);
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
  function $u(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var n = yf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var a = new n.constructor(n.type, n);
        ((Wo = a), n.target.dispatchEvent(a), (Wo = null));
      } else return ((e = yi(n)), e !== null && uy(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function dy(t, e, n) {
    $u(t) && n.delete(e);
  }
  function D2() {
    ((vf = !1),
      Ca !== null && $u(Ca) && (Ca = null),
      ja !== null && $u(ja) && (ja = null),
      Ma !== null && $u(Ma) && (Ma = null),
      is.forEach(dy),
      ls.forEach(dy));
  }
  function Iu(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      vf || ((vf = !0), i.unstable_scheduleCallback(i.unstable_NormalPriority, D2)));
  }
  var Wu = null;
  function hy(t) {
    Wu !== t &&
      ((Wu = t),
      i.unstable_scheduleCallback(i.unstable_NormalPriority, function () {
        Wu === t && (Wu = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            a = t[e + 1],
            s = t[e + 2];
          if (typeof a != 'function') {
            if (gf(a || n) === null) continue;
            break;
          }
          var u = yi(n);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            Ir(u, { pending: !0, data: s, method: n.method, action: a }, a, s));
        }
      }));
  }
  function al(t) {
    function e(T) {
      return Iu(T, t);
    }
    (Ca !== null && Iu(Ca, t),
      ja !== null && Iu(ja, t),
      Ma !== null && Iu(Ma, t),
      is.forEach(e),
      ls.forEach(e));
    for (var n = 0; n < Da.length; n++) {
      var a = Da[n];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < Da.length && ((n = Da[0]), n.blockedOn === null);)
      (fy(n), n.blockedOn === null && Da.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (a = 0; a < n.length; a += 3) {
        var s = n[a],
          u = n[a + 1],
          f = s[_e] || null;
        if (typeof u == 'function') f || hy(n);
        else if (f) {
          var v = null;
          if (u && u.hasAttribute('formAction')) {
            if (((s = u), (f = u[_e] || null))) v = f.formAction;
            else if (gf(s) !== null) continue;
          } else v = f.action;
          (typeof v == 'function' ? (n[a + 1] = v) : (n.splice(a, 3), (a -= 3)), hy(n));
        }
      }
  }
  function my() {
    function t(u) {
      u.canIntercept &&
        u.info === 'react-transition' &&
        u.intercept({
          handler: function () {
            return new Promise(function (f) {
              return (s = f);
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
  function xf(t) {
    this._internalRoot = t;
  }
  ((to.prototype.render = xf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(o(409));
      var n = e.current,
        a = Fe();
      ly(n, a, t, e, null, null);
    }),
    (to.prototype.unmount = xf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (ly(t.current, 2, null, t, null, null), Lu(), (e[pi] = null));
        }
      }));
  function to(t) {
    this._internalRoot = t;
  }
  to.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = nh();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Da.length && e !== 0 && e < Da[n].priority; n++);
      (Da.splice(n, 0, t), n === 0 && fy(t));
    }
  };
  var py = l.version;
  if (py !== '19.3.1') throw Error(o(527, py, '19.3.1'));
  ot.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(o(188))
        : ((t = Object.keys(t).join(',')), Error(o(268, t)));
    return ((t = x(e)), (t = t !== null ? g(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var O2 = {
    bundleType: 0,
    version: '19.3.1',
    rendererPackageName: 'react-dom',
    currentDispatcherRef: nt,
    reconcilerVersion: '19.3.1',
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < 'u') {
    var eo = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!eo.isDisabled && eo.supportsFiber)
      try {
        ((ml = eo.inject(O2)), (Ge = eo));
      } catch {}
  }
  return (
    (os.createRoot = function (t, e) {
      if (!c(t)) throw Error(o(299));
      var n = !1,
        a = '',
        s = ip,
        u = lp,
        f = sp;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (f = e.onRecoverableError)),
        (e = ay(t, 1, !1, null, null, n, a, null, s, u, f, my)),
        (t[pi] = e.current),
        Jc(t),
        new xf(e)
      );
    }),
    (os.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(o(299));
      var a = !1,
        s = '',
        u = ip,
        f = lp,
        v = sp,
        T = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (a = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (u = n.onUncaughtError),
          n.onCaughtError !== void 0 && (f = n.onCaughtError),
          n.onRecoverableError !== void 0 && (v = n.onRecoverableError),
          n.formState !== void 0 && (T = n.formState)),
        (e = ay(t, 1, !0, e, n ?? null, a, s, T, u, f, v, my)),
        (e.context = iy(null)),
        (n = e.current),
        (a = Fe()),
        (a = Ko(a)),
        (s = ma(a)),
        (s.callback = null),
        pa(n, s, a),
        (n = a),
        (e.current.lanes = n),
        yl(e, n),
        zn(e),
        (t[pi] = e.current),
        Jc(t),
        new to(e)
      );
    }),
    (os.version = '19.3.1'),
    os
  );
}
var Ey;
function q2() {
  if (Ey) return Tf.exports;
  Ey = 1;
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
  return (i(), (Tf.exports = Y2()), Tf.exports);
}
var G2 = q2();
const xd = B.createContext({});
function hi(i) {
  const l = B.useRef(null);
  return (l.current === null && (l.current = i()), l.current);
}
const X2 = typeof window < 'u',
  Do = X2 ? B.useLayoutEffect : B.useEffect,
  Oo = B.createContext(null);
function bd(i, l) {
  i.indexOf(l) === -1 && i.push(l);
}
function vo(i, l) {
  const r = i.indexOf(l);
  r > -1 && i.splice(r, 1);
}
function k2([...i], l, r) {
  const o = l < 0 ? i.length + l : l;
  if (o >= 0 && o < i.length) {
    const c = r < 0 ? i.length + r : r,
      [h] = i.splice(l, 1);
    i.splice(c, 0, h);
  }
  return i;
}
const Bn = (i, l, r) => (r > l ? l : r < i ? i : r);
let Ro = () => {};
const _a = {},
  Kg = (i) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(i),
  Jg = (i) => typeof i == 'object' && i !== null,
  Pg = (i) => /^0[^.\s]+$/u.test(i);
function Fg(i) {
  let l;
  return () => (l === void 0 && (l = i()), l);
}
const dn = (i) => i,
  Ns = (...i) => i.reduce((l, r) => (o) => r(l(o))),
  xs = (i, l, r) => {
    const o = l - i;
    return o ? (r - i) / o : 1;
  };
class Sd {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (bd(this.subscriptions, l), () => vo(this.subscriptions, l));
  }
  notify(l, r, o) {
    const c = this.subscriptions.length;
    if (c)
      if (c === 1) this.subscriptions[0](l, r, o);
      else
        for (let h = 0; h < c; h++) {
          const d = this.subscriptions[h];
          d && d(l, r, o);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const Ie = (i) => i * 1e3,
  cn = (i) => i / 1e3,
  $g = (i, l) => (l ? i * (1e3 / l) : 0),
  Ig = (i, l, r) => (((1 - 3 * r + 3 * l) * i + (3 * r - 6 * l)) * i + 3 * l) * i,
  Q2 = 1e-7,
  Z2 = 12;
function K2(i, l, r, o, c) {
  let h,
    d,
    p = 0;
  do ((d = l + (r - l) / 2), (h = Ig(d, o, c) - i), h > 0 ? (r = d) : (l = d));
  while (Math.abs(h) > Q2 && ++p < Z2);
  return d;
}
function Es(i, l, r, o) {
  if (i === l && r === o) return dn;
  const c = (h) => K2(h, 0, 1, i, r);
  return (h) => (h === 0 || h === 1 ? h : Ig(c(h), l, o));
}
const Wg = (i) => (l) => (l <= 0.5 ? i(2 * l) / 2 : (2 - i(2 * (1 - l))) / 2),
  tv = (i) => (l) => 1 - i(1 - l),
  ev = Es(0.33, 1.53, 0.69, 0.99),
  Td = tv(ev),
  nv = Wg(Td),
  av = (i) => (i >= 1 ? 1 : (i *= 2) < 1 ? 0.5 * Td(i) : 0.5 * (2 - Math.pow(2, -10 * (i - 1)))),
  wd = (i) => 1 - Math.sin(Math.acos(i)),
  iv = tv(wd),
  lv = Wg(wd),
  J2 = Es(0.42, 0, 1, 1),
  P2 = Es(0, 0, 0.58, 1),
  sv = Es(0.42, 0, 0.58, 1),
  F2 = (i) => Array.isArray(i) && typeof i[0] != 'number',
  uv = (i) => Array.isArray(i) && typeof i[0] == 'number',
  $2 = {
    linear: dn,
    easeIn: J2,
    easeInOut: sv,
    easeOut: P2,
    circIn: wd,
    circInOut: lv,
    circOut: iv,
    backIn: Td,
    backInOut: nv,
    backOut: ev,
    anticipate: av,
  },
  I2 = (i) => typeof i == 'string',
  Ay = (i) => {
    if (uv(i)) {
      Ro(i.length === 4);
      const [l, r, o, c] = i;
      return Es(l, r, o, c);
    } else if (I2(i)) return $2[i];
    return i;
  },
  no = [
    'setup',
    'read',
    'resolveKeyframes',
    'preUpdate',
    'update',
    'preRender',
    'render',
    'postRender',
  ];
function W2(i) {
  let l = new Set(),
    r = new Set(),
    o = !1,
    c = !1;
  const h = new WeakSet();
  let d = { delta: 0, timestamp: 0, isProcessing: !1 };
  function p(x) {
    (h.has(x) && (b.schedule(x), i()), x(d));
  }
  const b = {
    schedule: (x, g = !1, y = !1) => {
      const w = y && o ? l : r;
      return (g && h.add(x), w.add(x), x);
    },
    cancel: (x) => {
      (r.delete(x), h.delete(x));
    },
    process: (x) => {
      if (((d = x), o)) {
        c = !0;
        return;
      }
      o = !0;
      const g = l;
      ((l = r), (r = g), l.forEach(p), l.clear(), (o = !1), c && ((c = !1), b.process(x)));
    },
  };
  return b;
}
const tS = 40;
function ov(i, l) {
  let r = !1,
    o = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    h = () => (r = !0),
    d = no.reduce((Y, G) => ((Y[G] = W2(h)), Y), {}),
    {
      setup: p,
      read: b,
      resolveKeyframes: x,
      preUpdate: g,
      update: y,
      preRender: S,
      render: w,
      postRender: E,
    } = d,
    z = () => {
      const Y = _a.useManualTiming,
        G = Y ? c.timestamp : performance.now();
      ((r = !1),
        Y || (c.delta = o ? 1e3 / 60 : Math.max(Math.min(G - c.timestamp, tS), 1)),
        (c.timestamp = G),
        (c.isProcessing = !0),
        p.process(c),
        b.process(c),
        x.process(c),
        g.process(c),
        y.process(c),
        S.process(c),
        w.process(c),
        E.process(c),
        (c.isProcessing = !1),
        r && l && ((o = !1), i(z)));
    },
    R = () => {
      ((r = !0), (o = !0), c.isProcessing || i(z));
    };
  return {
    schedule: no.reduce((Y, G) => {
      const Z = d[G];
      return ((Y[G] = (K, X = !1, U = !1) => (r || R(), Z.schedule(K, X, U))), Y);
    }, {}),
    cancel: (Y) => {
      for (let G = 0; G < no.length; G++) d[no[G]].cancel(Y);
    },
    state: c,
    steps: d,
  };
}
const {
  schedule: Lt,
  cancel: aa,
  state: we,
  steps: Af,
} = ov(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : dn, !0);
let ro;
function eS() {
  ro = void 0;
}
const Oe = {
    now: () => (
      ro === void 0 &&
        Oe.set(we.isProcessing || _a.useManualTiming ? we.timestamp : performance.now()),
      ro
    ),
    set: (i) => {
      ((ro = i), queueMicrotask(eS));
    },
  },
  rv = (i) => (l) => typeof l == 'string' && l.startsWith(i),
  cv = rv('--'),
  nS = rv('var(--'),
  Nd = (i) => (nS(i) ? aS.test(i.split('/*')[0].trim()) : !1),
  aS = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Cy(i) {
  return typeof i != 'string' ? !1 : i.split('/*')[0].includes('var(--');
}
const rl = { test: (i) => typeof i == 'number', parse: parseFloat, transform: (i) => i },
  bs = { ...rl, transform: (i) => Bn(0, 1, i) },
  ao = { ...rl, default: 1 },
  ds = (i) => Math.round(i * 1e5) / 1e5,
  Ed = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function iS(i) {
  return i == null;
}
const lS =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  Ad = (i, l) => (r) =>
    !!(
      (typeof r == 'string' && lS.test(r) && r.startsWith(i)) ||
      (l && !iS(r) && Object.prototype.hasOwnProperty.call(r, l))
    ),
  fv = (i, l, r) => (o) => {
    if (typeof o != 'string') return o;
    const [c, h, d, p] = o.match(Ed);
    return {
      [i]: parseFloat(c),
      [l]: parseFloat(h),
      [r]: parseFloat(d),
      alpha: p !== void 0 ? parseFloat(p) : 1,
    };
  },
  sS = (i) => Bn(0, 255, i),
  Cf = { ...rl, transform: (i) => Math.round(sS(i)) },
  ui = {
    test: Ad('rgb', 'red'),
    parse: fv('red', 'green', 'blue'),
    transform: ({ red: i, green: l, blue: r, alpha: o = 1 }) =>
      'rgba(' +
      Cf.transform(i) +
      ', ' +
      Cf.transform(l) +
      ', ' +
      Cf.transform(r) +
      ', ' +
      ds(bs.transform(o)) +
      ')',
  };
function uS(i) {
  let l = '',
    r = '',
    o = '',
    c = '';
  return (
    i.length > 5
      ? ((l = i.substring(1, 3)),
        (r = i.substring(3, 5)),
        (o = i.substring(5, 7)),
        (c = i.substring(7, 9)))
      : ((l = i.substring(1, 2)),
        (r = i.substring(2, 3)),
        (o = i.substring(3, 4)),
        (c = i.substring(4, 5)),
        (l += l),
        (r += r),
        (o += o),
        (c += c)),
    {
      red: parseInt(l, 16),
      green: parseInt(r, 16),
      blue: parseInt(o, 16),
      alpha: c ? parseInt(c, 16) / 255 : 1,
    }
  );
}
const Gf = { test: Ad('#'), parse: uS, transform: ui.transform },
  As = (i) => ({
    test: (l) => typeof l == 'string' && l.endsWith(i) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${i}`,
  }),
  na = As('deg'),
  Un = As('%'),
  et = As('px'),
  oS = As('vh'),
  rS = As('vw'),
  jy = { ...Un, parse: (i) => Un.parse(i) / 100, transform: (i) => Un.transform(i * 100) },
  ll = {
    test: Ad('hsl', 'hue'),
    parse: fv('hue', 'saturation', 'lightness'),
    transform: ({ hue: i, saturation: l, lightness: r, alpha: o = 1 }) =>
      'hsla(' +
      Math.round(i) +
      ', ' +
      Un.transform(ds(l)) +
      ', ' +
      Un.transform(ds(r)) +
      ', ' +
      ds(bs.transform(o)) +
      ')',
  },
  ae = {
    test: (i) => ui.test(i) || Gf.test(i) || ll.test(i),
    parse: (i) => (ui.test(i) ? ui.parse(i) : ll.test(i) ? ll.parse(i) : Gf.parse(i)),
    transform: (i) =>
      typeof i == 'string' ? i : i.hasOwnProperty('red') ? ui.transform(i) : ll.transform(i),
    getAnimatableNone: (i) => {
      const l = ae.parse(i);
      return ((l.alpha = 0), ae.transform(l));
    },
  },
  cS =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function fS(i) {
  var l, r;
  return (
    isNaN(i) &&
    typeof i == 'string' &&
    (((l = i.match(Ed)) == null ? void 0 : l.length) || 0) +
      (((r = i.match(cS)) == null ? void 0 : r.length) || 0) >
      0
  );
}
const dv = 'number',
  hv = 'color',
  dS = 'var',
  hS = 'var(',
  My = '${}',
  mS =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ol(i) {
  const l = i.toString(),
    r = [],
    o = { color: [], number: [], var: [] },
    c = [];
  let h = 0;
  const p = l
    .replace(
      mS,
      (b) => (
        ae.test(b)
          ? (o.color.push(h), c.push(hv), r.push(ae.parse(b)))
          : b.startsWith(hS)
            ? (o.var.push(h), c.push(dS), r.push(b))
            : (o.number.push(h), c.push(dv), r.push(parseFloat(b))),
        ++h,
        My
      )
    )
    .split(My);
  return { values: r, split: p, indexes: o, types: c };
}
function pS(i) {
  return ol(i).values;
}
function mv({ split: i, types: l }) {
  const r = i.length;
  return (o) => {
    let c = '';
    for (let h = 0; h < r; h++)
      if (((c += i[h]), o[h] !== void 0)) {
        const d = l[h];
        d === dv ? (c += ds(o[h])) : d === hv ? (c += ae.transform(o[h])) : (c += o[h]);
      }
    return c;
  };
}
function yS(i) {
  return mv(ol(i));
}
const gS = (i) => (typeof i == 'number' ? 0 : ae.test(i) ? ae.getAnimatableNone(i) : i),
  vS = (i, l) => (typeof i == 'number' ? (l != null && l.trim().endsWith('/') ? i : 0) : gS(i));
function xS(i) {
  const l = ol(i);
  return mv(l)(l.values.map((o, c) => vS(o, l.split[c])));
}
const Sn = { test: fS, parse: pS, createTransformer: yS, getAnimatableNone: xS };
function jf(i, l, r) {
  return (
    r < 0 && (r += 1),
    r > 1 && (r -= 1),
    r < 1 / 6 ? i + (l - i) * 6 * r : r < 1 / 2 ? l : r < 2 / 3 ? i + (l - i) * (2 / 3 - r) * 6 : i
  );
}
function bS({ hue: i, saturation: l, lightness: r, alpha: o }) {
  ((i /= 360), (l /= 100), (r /= 100));
  let c = 0,
    h = 0,
    d = 0;
  if (!l) c = h = d = r;
  else {
    const p = r < 0.5 ? r * (1 + l) : r + l - r * l,
      b = 2 * r - p;
    ((c = jf(b, p, i + 1 / 3)), (h = jf(b, p, i)), (d = jf(b, p, i - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(h * 255),
    blue: Math.round(d * 255),
    alpha: o,
  };
}
function xo(i, l) {
  return (r) => (r > 0 ? l : i);
}
const Bt = (i, l, r) => i + (l - i) * r,
  Mf = (i, l, r) => {
    const o = i * i,
      c = r * (l * l - o) + o;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  SS = [Gf, ui, ll],
  TS = (i) => SS.find((l) => l.test(i));
function Dy(i) {
  const l = TS(i);
  if (!l) return !1;
  let r = l.parse(i);
  return (l === ll && (r = bS(r)), r);
}
const Oy = (i, l) => {
    const r = Dy(i),
      o = Dy(l);
    if (!r || !o) return xo(i, l);
    const c = { ...r };
    return (h) => (
      (c.red = Mf(r.red, o.red, h)),
      (c.green = Mf(r.green, o.green, h)),
      (c.blue = Mf(r.blue, o.blue, h)),
      (c.alpha = Bt(r.alpha, o.alpha, h)),
      ui.transform(c)
    );
  },
  Xf = new Set(['none', 'hidden']);
function wS(i, l) {
  return Xf.has(i) ? (r) => (r <= 0 ? i : l) : (r) => (r >= 1 ? l : i);
}
function NS(i, l) {
  return (r) => Bt(i, l, r);
}
function Cd(i) {
  return typeof i == 'number'
    ? NS
    : typeof i == 'string'
      ? Nd(i)
        ? xo
        : ae.test(i)
          ? Oy
          : CS
      : Array.isArray(i)
        ? pv
        : typeof i == 'object'
          ? ae.test(i)
            ? Oy
            : ES
          : xo;
}
function pv(i, l) {
  const r = [...i],
    o = r.length,
    c = i.map((h, d) => Cd(h)(h, l[d]));
  return (h) => {
    for (let d = 0; d < o; d++) r[d] = c[d](h);
    return r;
  };
}
function ES(i, l) {
  const r = { ...i, ...l },
    o = {};
  for (const c in r) i[c] !== void 0 && l[c] !== void 0 && (o[c] = Cd(i[c])(i[c], l[c]));
  return (c) => {
    for (const h in o) r[h] = o[h](c);
    return r;
  };
}
function AS(i, l) {
  const r = [],
    o = { color: 0, var: 0, number: 0 };
  for (let c = 0; c < l.values.length; c++) {
    const h = l.types[c],
      d = i.indexes[h][o[h]],
      p = i.values[d] ?? 0;
    ((r[c] = p), o[h]++);
  }
  return r;
}
const CS = (i, l) => {
  const r = Sn.createTransformer(l),
    o = ol(i),
    c = ol(l);
  return o.indexes.var.length === c.indexes.var.length &&
    o.indexes.color.length === c.indexes.color.length &&
    o.indexes.number.length >= c.indexes.number.length
    ? (Xf.has(i) && !c.values.length) || (Xf.has(l) && !o.values.length)
      ? wS(i, l)
      : Ns(pv(AS(o, c), c.values), r)
    : xo(i, l);
};
function yv(i, l, r) {
  return typeof i == 'number' && typeof l == 'number' && typeof r == 'number'
    ? Bt(i, l, r)
    : Cd(i)(i, l);
}
const jS = (i) => {
    const l = ({ timestamp: r }) => i(r);
    return {
      start: (r = !0) => Lt.update(l, r),
      stop: () => aa(l),
      now: () => (we.isProcessing ? we.timestamp : Oe.now()),
    };
  },
  gv = (i, l, r = 10) => {
    let o = '';
    const c = Math.max(Math.round(l / r), 2);
    for (let h = 0; h < c; h++) o += Math.round(i(h / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${o.substring(0, o.length - 2)})`;
  },
  bo = 2e4;
function jd(i) {
  let l = 0;
  const r = 50;
  let o = i.next(l);
  for (; !o.done && l < bo;) ((l += r), (o = i.next(l)));
  return l >= bo ? 1 / 0 : l;
}
function MS(i, l = 100, r) {
  const o = r({ ...i, keyframes: [0, l] }),
    c = Math.min(jd(o), bo);
  return { type: 'keyframes', ease: (h) => o.next(c * h).value / l, duration: cn(c) };
}
const Kt = {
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
function kf(i, l) {
  return i * Math.sqrt(1 - l * l);
}
const DS = 12;
function OS(i, l, r) {
  let o = r;
  for (let c = 1; c < DS; c++) o = o - i(o) / l(o);
  return o;
}
const Df = 0.001;
function RS({
  duration: i = Kt.duration,
  bounce: l = Kt.bounce,
  velocity: r = Kt.velocity,
  mass: o = Kt.mass,
}) {
  let c,
    h,
    d = 1 - l;
  ((d = Bn(Kt.minDamping, Kt.maxDamping, d)),
    (i = Bn(Kt.minDuration, Kt.maxDuration, cn(i))),
    d < 1
      ? ((c = (x) => {
          const g = x * d,
            y = g * i,
            S = g - r,
            w = kf(x, d),
            E = Math.exp(-y);
          return Df - (S / w) * E;
        }),
        (h = (x) => {
          const y = x * d * i,
            S = y * r + r,
            w = Math.pow(d, 2) * Math.pow(x, 2) * i,
            E = Math.exp(-y),
            z = kf(Math.pow(x, 2), d);
          return ((-c(x) + Df > 0 ? -1 : 1) * ((S - w) * E)) / z;
        }))
      : ((c = (x) => {
          const g = Math.exp(-x * i),
            y = (x - r) * i + 1;
          return -Df + g * y;
        }),
        (h = (x) => {
          const g = Math.exp(-x * i),
            y = (r - x) * (i * i);
          return g * y;
        })));
  const p = 5 / i,
    b = OS(c, h, p);
  if (((i = Ie(i)), isNaN(b))) return { stiffness: Kt.stiffness, damping: Kt.damping, duration: i };
  {
    const x = Math.pow(b, 2) * o;
    return { stiffness: x, damping: d * 2 * Math.sqrt(o * x), duration: i };
  }
}
const zS = ['duration', 'bounce'],
  _S = ['stiffness', 'damping', 'mass'];
function Ry(i, l) {
  return l.some((r) => i[r] !== void 0);
}
function VS(i) {
  let l = {
    velocity: Kt.velocity,
    stiffness: Kt.stiffness,
    damping: Kt.damping,
    mass: Kt.mass,
    isResolvedFromDuration: !1,
    ...i,
  };
  if (!Ry(i, _S) && Ry(i, zS))
    if (((l.velocity = 0), i.visualDuration)) {
      const r = i.visualDuration,
        o = (2 * Math.PI) / (r * 1.2),
        c = o * o,
        h = 2 * Bn(0.05, 1, 1 - (i.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: Kt.mass, stiffness: c, damping: h };
    } else {
      const r = RS({ ...i, velocity: 0 });
      ((l = { ...l, ...r, mass: Kt.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function So(i = Kt.visualDuration, l = Kt.bounce) {
  const r = typeof i != 'object' ? { visualDuration: i, keyframes: [0, 1], bounce: l } : i;
  let { restSpeed: o, restDelta: c } = r;
  const h = r.keyframes[0],
    d = r.keyframes[r.keyframes.length - 1],
    p = { done: !1, value: h },
    {
      stiffness: b,
      damping: x,
      mass: g,
      duration: y,
      velocity: S,
      isResolvedFromDuration: w,
    } = VS({ ...r, velocity: -cn(r.velocity || 0) }),
    E = S || 0,
    z = x / (2 * Math.sqrt(b * g)),
    R = d - h,
    V = cn(Math.sqrt(b / g)),
    q = Math.abs(R) < 5;
  (o || (o = q ? Kt.restSpeed.granular : Kt.restSpeed.default),
    c || (c = q ? Kt.restDelta.granular : Kt.restDelta.default));
  let Y, G, Z, K, X, U;
  if (z < 1)
    ((Z = kf(V, z)),
      (K = (E + z * V * R) / Z),
      (Y = (P) => {
        const mt = Math.exp(-z * V * P);
        return d - mt * (K * Math.sin(Z * P) + R * Math.cos(Z * P));
      }),
      (X = z * V * K + R * Z),
      (U = z * V * R - K * Z),
      (G = (P) => Math.exp(-z * V * P) * (X * Math.sin(Z * P) + U * Math.cos(Z * P))));
  else if (z === 1) {
    Y = (mt) => d - Math.exp(-V * mt) * (R + (E + V * R) * mt);
    const P = E + V * R;
    G = (mt) => Math.exp(-V * mt) * (V * P * mt - E);
  } else {
    const P = V * Math.sqrt(z * z - 1);
    Y = ($t) => {
      const Ct = Math.exp(-z * V * $t),
        Q = Math.min(P * $t, 300);
      return d - (Ct * ((E + z * V * R) * Math.sinh(Q) + P * R * Math.cosh(Q))) / P;
    };
    const mt = (E + z * V * R) / P,
      bt = z * V * mt - R * P,
      Jt = z * V * R - mt * P;
    G = ($t) => {
      const Ct = Math.exp(-z * V * $t),
        Q = Math.min(P * $t, 300);
      return Ct * (bt * Math.sinh(Q) + Jt * Math.cosh(Q));
    };
  }
  const F = {
    calculatedDuration: (w && y) || null,
    velocity: (P) => Ie(G(P)),
    next: (P) => {
      if (!w && z < 1) {
        const bt = Math.exp(-z * V * P),
          Jt = Math.sin(Z * P),
          $t = Math.cos(Z * P),
          Ct = d - bt * (K * Jt + R * $t),
          Q = Ie(bt * (X * Jt + U * $t));
        return (
          (p.done = Math.abs(Q) <= o && Math.abs(d - Ct) <= c),
          (p.value = p.done ? d : Ct),
          p
        );
      }
      const mt = Y(P);
      if (w) p.done = P >= y;
      else {
        const bt = Ie(G(P));
        p.done = Math.abs(bt) <= o && Math.abs(d - mt) <= c;
      }
      return ((p.value = p.done ? d : mt), p);
    },
    toString: () => {
      const P = Math.min(jd(F), bo),
        mt = gv((bt) => F.next(P * bt).value, P, 30);
      return P + 'ms ' + mt;
    },
    toTransition: () => {},
  };
  return F;
}
So.applyToOptions = (i) => {
  const l = MS(i, 100, So);
  return ((i.ease = l.ease), (i.duration = Ie(l.duration)), (i.type = 'keyframes'), i);
};
const US = 5;
function vv(i, l, r) {
  const o = Math.max(l - US, 0);
  return $g(r - i(o), l - o);
}
function Qf({
  keyframes: i,
  velocity: l = 0,
  power: r = 0.8,
  timeConstant: o = 325,
  bounceDamping: c = 10,
  bounceStiffness: h = 500,
  modifyTarget: d,
  min: p,
  max: b,
  restDelta: x = 0.5,
  restSpeed: g,
}) {
  const y = i[0],
    S = { done: !1, value: y },
    w = (U) => (p !== void 0 && U < p) || (b !== void 0 && U > b),
    E = (U) => (p === void 0 ? b : b === void 0 || Math.abs(p - U) < Math.abs(b - U) ? p : b);
  let z = r * l;
  const R = y + z,
    V = d === void 0 ? R : d(R);
  V !== R && (z = V - y);
  const q = (U) => -z * Math.exp(-U / o),
    Y = (U) => V + q(U),
    G = (U) => {
      const F = q(U),
        P = Y(U);
      ((S.done = Math.abs(F) <= x), (S.value = S.done ? V : P));
    };
  let Z, K;
  const X = (U) => {
    w(S.value) &&
      ((Z = U),
      (K = So({
        keyframes: [S.value, E(S.value)],
        velocity: vv(Y, U, S.value),
        damping: c,
        stiffness: h,
        restDelta: x,
        restSpeed: g,
      })));
  };
  return (
    X(0),
    {
      calculatedDuration: null,
      next: (U) => {
        let F = !1;
        return (
          !K && Z === void 0 && ((F = !0), G(U), X(U)),
          Z !== void 0 && U >= Z ? K.next(U - Z) : (!F && G(U), S)
        );
      },
    }
  );
}
function BS(i, l, r) {
  const o = [],
    c = r || _a.mix || yv,
    h = i.length - 1;
  for (let d = 0; d < h; d++) {
    let p = c(i[d], i[d + 1]);
    if (l) {
      const b = Array.isArray(l) ? l[d] || dn : l;
      p = Ns(b, p);
    }
    o.push(p);
  }
  return o;
}
function xv(i, l, { clamp: r = !0, ease: o, mixer: c } = {}) {
  const h = i.length;
  if ((Ro(h === l.length), h === 1)) return () => l[0];
  if (h === 2 && l[0] === l[1]) return () => l[1];
  const d = i[0] === i[1];
  i[0] > i[h - 1] && ((i = [...i].reverse()), (l = [...l].reverse()));
  const p = BS(l, o, c),
    b = p.length,
    x = (g) => {
      if (d && g < i[0]) return l[0];
      let y = 0;
      if (b > 1) for (; y < i.length - 2 && !(g < i[y + 1]); y++);
      const S = xs(i[y], i[y + 1], g);
      return p[y](S);
    };
  return r ? (g) => x(Bn(i[0], i[h - 1], g)) : x;
}
function LS(i, l) {
  const r = i[i.length - 1];
  for (let o = 1; o <= l; o++) {
    const c = xs(0, l, o);
    i.push(Bt(r, 1, c));
  }
}
function HS(i) {
  const l = [0];
  return (LS(l, i.length - 1), l);
}
function YS(i, l) {
  return i.map((r) => r * l);
}
function qS(i, l) {
  return i.map(() => l || sv).splice(0, i.length - 1);
}
function hs({ duration: i = 300, keyframes: l, times: r, ease: o = 'easeInOut' }) {
  const c = F2(o) ? o.map(Ay) : Ay(o),
    h = { done: !1, value: l[0] },
    d = YS(r && r.length === l.length ? r : HS(l), i),
    p = xv(d, l, { ease: Array.isArray(c) ? c : qS(l, c) });
  return { calculatedDuration: i, next: (b) => ((h.value = p(b)), (h.done = b >= i), h) };
}
const GS = (i) => i !== null;
function zo(i, { repeat: l, repeatType: r = 'loop' }, o, c = 1) {
  const h = i.filter(GS),
    p = c < 0 || (l && r !== 'loop' && l % 2 === 1) ? 0 : h.length - 1;
  return !p || o === void 0 ? h[p] : o;
}
const XS = { decay: Qf, inertia: Qf, tween: hs, keyframes: hs, spring: So };
function bv(i) {
  typeof i.type == 'string' && (i.type = XS[i.type]);
}
class Md {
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
  then(l, r) {
    return this.finished.then(l, r);
  }
}
const kS = (i) => i / 100;
class To extends Md {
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
        var o, c;
        const { motionValue: r } = this.options;
        (r && r.updatedAt !== Oe.now() && this.tick(Oe.now()),
          (this.isStopped = !0),
          this.state !== 'idle' &&
            (this.teardown(), (c = (o = this.options).onStop) == null || c.call(o)));
      }),
      (this.options = l),
      this.initAnimation(),
      this.play(),
      l.autoplay === !1 && this.pause());
  }
  initAnimation() {
    const { options: l } = this;
    bv(l);
    const { type: r = hs, repeat: o = 0, repeatDelay: c = 0, repeatType: h, velocity: d = 0 } = l;
    let { keyframes: p } = l;
    const b = r || hs;
    b !== hs &&
      typeof p[0] != 'number' &&
      ((this.mixKeyframes = Ns(kS, yv(p[0], p[1]))), (p = [0, 100]));
    const x = b({ ...l, keyframes: p });
    (h === 'mirror' &&
      (this.mirroredGenerator = b({ ...l, keyframes: [...p].reverse(), velocity: -d })),
      x.calculatedDuration === null && (x.calculatedDuration = jd(x)));
    const { calculatedDuration: g } = x;
    ((this.calculatedDuration = g),
      (this.resolvedDuration = g + c),
      (this.totalDuration = this.resolvedDuration * (o + 1) - c),
      (this.generator = x));
  }
  updateTime(l) {
    const r = Math.round(l - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? (this.currentTime = this.holdTime) : (this.currentTime = r);
  }
  tick(l, r = !1) {
    const {
      generator: o,
      totalDuration: c,
      mixKeyframes: h,
      mirroredGenerator: d,
      resolvedDuration: p,
      calculatedDuration: b,
    } = this;
    if (this.startTime === null) return o.next(0);
    const {
      delay: x = 0,
      keyframes: g,
      repeat: y,
      repeatType: S,
      repeatDelay: w,
      type: E,
      onUpdate: z,
      finalKeyframe: R,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      r ? (this.currentTime = l) : this.updateTime(l));
    const V = this.currentTime - x * (this.playbackSpeed >= 0 ? 1 : -1),
      q = this.playbackSpeed >= 0 ? V < 0 : V > c;
    ((this.currentTime = Math.max(V, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let Y = this.currentTime,
      G = o;
    if (y) {
      const U = Math.min(this.currentTime, c) / p;
      let F = Math.floor(U),
        P = U % 1;
      (!P && U >= 1 && (P = 1),
        P === 1 && F--,
        (F = Math.min(F, y + 1)),
        !!(F % 2) &&
          (S === 'reverse' ? ((P = 1 - P), w && (P -= w / p)) : S === 'mirror' && (G = d)),
        (Y = Bn(0, 1, P) * p));
    }
    let Z;
    (q ? ((this.delayState.value = g[0]), (Z = this.delayState)) : (Z = G.next(Y)),
      h && !q && (Z.value = h(Z.value)));
    let { done: K } = Z;
    !q &&
      b !== null &&
      (K = this.playbackSpeed >= 0 ? this.currentTime >= c : this.currentTime <= 0);
    const X =
      this.holdTime === null && (this.state === 'finished' || (this.state === 'running' && K));
    return (
      X && E !== Qf && (Z.value = zo(g, this.options, R, this.speed)),
      z && z(Z.value),
      X && this.finish(),
      Z
    );
  }
  then(l, r) {
    return this.finished.then(l, r);
  }
  get duration() {
    return cn(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + cn(l);
  }
  get time() {
    return cn(this.currentTime);
  }
  set time(l) {
    ((l = Ie(l)),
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
    const r = this.generator.next(l).value;
    return vv((o) => this.generator.next(o).value, l, r);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const r = this.playbackSpeed !== l;
    (r && this.driver && this.updateTime(Oe.now()),
      (this.playbackSpeed = l),
      r && this.driver && (this.time = cn(this.currentTime)));
  }
  play() {
    var c, h;
    if (this.isStopped) return;
    const { driver: l = jS, startTime: r } = this.options;
    (this.driver || (this.driver = l((d) => this.tick(d))),
      (h = (c = this.options).onPlay) == null || h.call(c));
    const o = this.driver.now();
    (this.state === 'finished'
      ? (this.updateFinished(), (this.startTime = o))
      : this.holdTime !== null
        ? (this.startTime = o - this.holdTime)
        : this.startTime || (this.startTime = r ?? o),
      this.state === 'finished' && this.speed < 0 && (this.startTime += this.calculatedDuration),
      (this.holdTime = null),
      (this.state = 'running'),
      this.driver.start());
  }
  pause() {
    ((this.state = 'paused'), this.updateTime(Oe.now()), (this.holdTime = this.currentTime));
  }
  complete() {
    (this.state !== 'running' && this.play(), (this.state = 'finished'), (this.holdTime = null));
  }
  finish() {
    var l, r;
    (this.notifyFinished(),
      this.teardown(),
      (this.state = 'finished'),
      (r = (l = this.options).onComplete) == null || r.call(l));
  }
  cancel() {
    var l, r;
    ((this.holdTime = null),
      (this.startTime = 0),
      this.tick(0),
      this.teardown(),
      (r = (l = this.options).onCancel) == null || r.call(l));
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
    var r;
    return (
      this.options.allowFlatten &&
        ((this.options.type = 'keyframes'), (this.options.ease = 'linear'), this.initAnimation()),
      (r = this.driver) == null || r.stop(),
      l.observe(this)
    );
  }
}
function QS(i) {
  for (let l = 1; l < i.length; l++) i[l] ?? (i[l] = i[l - 1]);
}
const oi = (i) => (i * 180) / Math.PI,
  Zf = (i) => {
    const l = oi(Math.atan2(i[1], i[0]));
    return Kf(l);
  },
  ZS = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (i) => (Math.abs(i[0]) + Math.abs(i[3])) / 2,
    rotate: Zf,
    rotateZ: Zf,
    skewX: (i) => oi(Math.atan(i[1])),
    skewY: (i) => oi(Math.atan(i[2])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[2])) / 2,
  },
  Kf = (i) => ((i = i % 360), i < 0 && (i += 360), i),
  zy = Zf,
  _y = (i) => Math.sqrt(i[0] * i[0] + i[1] * i[1]),
  Vy = (i) => Math.sqrt(i[4] * i[4] + i[5] * i[5]),
  KS = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: _y,
    scaleY: Vy,
    scale: (i) => (_y(i) + Vy(i)) / 2,
    rotateX: (i) => Kf(oi(Math.atan2(i[6], i[5]))),
    rotateY: (i) => Kf(oi(Math.atan2(-i[2], i[0]))),
    rotateZ: zy,
    rotate: zy,
    skewX: (i) => oi(Math.atan(i[4])),
    skewY: (i) => oi(Math.atan(i[1])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[4])) / 2,
  };
function Jf(i) {
  return i.includes('scale') ? 1 : 0;
}
function Pf(i, l) {
  if (!i || i === 'none') return Jf(l);
  const r = i.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let o, c;
  if (r) ((o = KS), (c = r));
  else {
    const p = i.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((o = ZS), (c = p));
  }
  if (!c) return Jf(l);
  const h = o[l],
    d = c[1].split(',').map(PS);
  return typeof h == 'function' ? h(d) : d[h];
}
const JS = (i, l) => {
  const { transform: r = 'none' } = getComputedStyle(i);
  return Pf(r, l);
};
function PS(i) {
  return parseFloat(i.trim());
}
const cl = [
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
  fl = new Set([...cl, 'pathRotation']),
  Uy = (i) => i === rl || i === et,
  FS = new Set(['x', 'y', 'z']),
  $S = cl.filter((i) => !FS.has(i));
function IS(i) {
  const l = [];
  return (
    $S.forEach((r) => {
      const o = i.getValue(r);
      o !== void 0 && (l.push([r, o.get()]), o.set(r.startsWith('scale') ? 1 : 0));
    }),
    l
  );
}
const za = {
  width: ({ x: i }, { paddingLeft: l = '0', paddingRight: r = '0', boxSizing: o }) => {
    const c = i.max - i.min;
    return o === 'border-box' ? c : c - parseFloat(l) - parseFloat(r);
  },
  height: ({ y: i }, { paddingTop: l = '0', paddingBottom: r = '0', boxSizing: o }) => {
    const c = i.max - i.min;
    return o === 'border-box' ? c : c - parseFloat(l) - parseFloat(r);
  },
  top: (i, { top: l }) => parseFloat(l),
  left: (i, { left: l }) => parseFloat(l),
  bottom: ({ y: i }, { top: l }) => parseFloat(l) + (i.max - i.min),
  right: ({ x: i }, { left: l }) => parseFloat(l) + (i.max - i.min),
  x: (i, { transform: l }) => Pf(l, 'x'),
  y: (i, { transform: l }) => Pf(l, 'y'),
};
za.translateX = za.x;
za.translateY = za.y;
const ci = new Set();
let Ff = !1,
  $f = !1,
  If = !1;
function Sv() {
  if ($f) {
    const i = Array.from(ci).filter((o) => o.needsMeasurement),
      l = new Set(i.map((o) => o.element)),
      r = new Map();
    (l.forEach((o) => {
      const c = IS(o);
      c.length && (r.set(o, c), o.render());
    }),
      i.forEach((o) => o.measureInitialState()),
      l.forEach((o) => {
        o.render();
        const c = r.get(o);
        c &&
          c.forEach(([h, d]) => {
            var p;
            (p = o.getValue(h)) == null || p.set(d);
          });
      }),
      i.forEach((o) => o.measureEndState()),
      i.forEach((o) => {
        o.suspendedScrollY !== void 0 && window.scrollTo(0, o.suspendedScrollY);
      }));
  }
  (($f = !1), (Ff = !1), ci.forEach((i) => i.complete(If)), ci.clear());
}
function Tv() {
  ci.forEach((i) => {
    (i.readKeyframes(), i.needsMeasurement && ($f = !0));
  });
}
function WS() {
  ((If = !0), Tv(), Sv(), (If = !1));
}
class Dd {
  constructor(l, r, o, c, h, d = !1) {
    ((this.state = 'pending'),
      (this.isAsync = !1),
      (this.needsMeasurement = !1),
      (this.unresolvedKeyframes = [...l]),
      (this.onComplete = r),
      (this.name = o),
      (this.motionValue = c),
      (this.element = h),
      (this.isAsync = d));
  }
  scheduleResolve() {
    ((this.state = 'scheduled'),
      this.isAsync
        ? (ci.add(this), Ff || ((Ff = !0), Lt.read(Tv), Lt.resolveKeyframes(Sv)))
        : (this.readKeyframes(), this.complete()));
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, name: r, element: o, motionValue: c } = this;
    if (l[0] === null) {
      const h = c == null ? void 0 : c.get(),
        d = l[l.length - 1];
      if (h !== void 0) l[0] = h;
      else if (o && r) {
        const p = o.readValue(r, d);
        p != null && (l[0] = p);
      }
      (l[0] === void 0 && (l[0] = d), c && h === void 0 && c.set(l[0]));
    }
    QS(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      ci.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (ci.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const tT = (i) => i.startsWith('--');
function wv(i, l, r) {
  tT(l) ? i.style.setProperty(l, r) : (i.style[l] = r);
}
const eT = {};
function Nv(i, l) {
  const r = Fg(i);
  return () => eT[l] ?? r();
}
const nT = Nv(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  Ev = Nv(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  cs = ([i, l, r, o]) => `cubic-bezier(${i}, ${l}, ${r}, ${o})`,
  By = {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    circIn: cs([0, 0.65, 0.55, 1]),
    circOut: cs([0.55, 0, 1, 0.45]),
    backIn: cs([0.31, 0.01, 0.66, -0.59]),
    backOut: cs([0.33, 1.53, 0.69, 0.99]),
  };
function Av(i, l) {
  if (i)
    return typeof i == 'function'
      ? Ev()
        ? gv(i, l)
        : 'ease-out'
      : uv(i)
        ? cs(i)
        : Array.isArray(i)
          ? i.map((r) => Av(r, l) || By.easeOut)
          : By[i];
}
function aT(
  i,
  l,
  r,
  {
    delay: o = 0,
    duration: c = 300,
    repeat: h = 0,
    repeatType: d = 'loop',
    ease: p = 'easeOut',
    times: b,
  } = {},
  x = void 0
) {
  const g = { [l]: r };
  b && (g.offset = b);
  const y = Av(p, c);
  Array.isArray(y) && (g.easing = y);
  const S = {
    delay: o,
    duration: c,
    easing: Array.isArray(y) ? 'linear' : y,
    fill: 'both',
    iterations: h + 1,
    direction: d === 'reverse' ? 'alternate' : 'normal',
  };
  return (x && (S.pseudoElement = x), i.animate(g, S));
}
function Cv(i) {
  return typeof i == 'function' && 'applyToOptions' in i;
}
function iT({ type: i, ...l }) {
  return Cv(i) && Ev()
    ? i.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class jv extends Md {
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
      element: r,
      name: o,
      keyframes: c,
      pseudoElement: h,
      allowFlatten: d = !1,
      finalKeyframe: p,
      onComplete: b,
    } = l;
    ((this.isPseudoElement = !!h),
      (this.allowFlatten = d),
      (this.options = l),
      Ro(typeof l.type != 'string'));
    const x = iT(l);
    ((this.animation = aT(r, o, c, x, h)),
      x.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !h)) {
          const g = zo(c, this.options, p, this.speed);
          (this.updateMotionValue && this.updateMotionValue(g),
            wv(r, o, g),
            this.animation.cancel());
        }
        (b == null || b(), this.notifyFinished());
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
    var l, r;
    (r = (l = this.animation).finish) == null || r.call(l);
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
    var r, o, c;
    const l = (r = this.options) == null ? void 0 : r.element;
    !this.isPseudoElement &&
      l != null &&
      l.isConnected &&
      ((c = (o = this.animation).commitStyles) == null || c.call(o));
  }
  get duration() {
    var r, o;
    const l =
      ((o = (r = this.animation.effect) == null ? void 0 : r.getComputedTiming) == null
        ? void 0
        : o.call(r).duration) || 0;
    return cn(Number(l));
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + cn(l);
  }
  get time() {
    return cn(Number(this.animation.currentTime) || 0);
  }
  set time(l) {
    const r = this.finishedTime !== null;
    ((this.manualStartTime = null),
      (this.finishedTime = null),
      (this.animation.currentTime = Ie(l)),
      r && this.animation.pause());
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
  attachTimeline({ timeline: l, rangeStart: r, rangeEnd: o, observe: c }) {
    var h;
    return (
      this.allowFlatten &&
        ((h = this.animation.effect) == null || h.updateTiming({ easing: 'linear' })),
      (this.animation.onfinish = null),
      l && nT()
        ? ((this.animation.timeline = l),
          r && (this.animation.rangeStart = r),
          o && (this.animation.rangeEnd = o),
          dn)
        : c(this)
    );
  }
}
const Mv = { anticipate: av, backInOut: nv, circInOut: lv };
function lT(i) {
  return i in Mv;
}
function sT(i) {
  typeof i.ease == 'string' && lT(i.ease) && (i.ease = Mv[i.ease]);
}
const Of = 10;
class uT extends jv {
  constructor(l) {
    (sT(l),
      bv(l),
      super(l),
      l.startTime !== void 0 && l.autoplay !== !1 && (this.startTime = l.startTime),
      (this.options = l));
  }
  updateMotionValue(l) {
    const { motionValue: r, onUpdate: o, onComplete: c, element: h, ...d } = this.options;
    if (!r) return;
    if (l !== void 0) {
      r.set(l);
      return;
    }
    const p = new To({ ...d, autoplay: !1 }),
      b = Math.max(Of, Oe.now() - this.startTime),
      x = Bn(0, Of, b - Of),
      g = p.sample(b).value,
      { name: y } = this.options;
    (h && y && wv(h, y, g), r.setWithVelocity(p.sample(Math.max(0, b - x)).value, g, x), p.stop());
  }
}
const Ly = (i, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof i == 'number' ||
        Array.isArray(i) ||
        (typeof i == 'string' && (Sn.test(i) || i === '0') && !i.startsWith('url('))
      );
function oT(i) {
  const l = i[0];
  if (i.length === 1) return !0;
  for (let r = 0; r < i.length; r++) if (i[r] !== l) return !0;
}
function rT(i, l, r, o) {
  const c = i[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const h = i[i.length - 1],
    d = Ly(c, l),
    p = Ly(h, l);
  return !d || !p ? !1 : oT(i) || ((r === 'spring' || Cv(r)) && o);
}
function Wf(i) {
  ((i.duration = 0), (i.type = 'keyframes'));
}
const Dv = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  cT = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function fT(i) {
  for (let l = 0; l < i.length; l++) if (typeof i[l] == 'string' && cT.test(i[l])) return !0;
  return !1;
}
const dT = new Set([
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
  hT = Fg(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function mT(i) {
  var y;
  const {
      motionValue: l,
      name: r,
      repeatDelay: o,
      repeatType: c,
      damping: h,
      type: d,
      keyframes: p,
    } = i,
    b = (y = l == null ? void 0 : l.owner) == null ? void 0 : y.current;
  if (!(b instanceof HTMLElement) && !(b instanceof SVGElement)) return !1;
  const { onUpdate: x, transformTemplate: g } = l.owner.getProps();
  return (
    hT() &&
    r &&
    (Dv.has(r) || (dT.has(r) && fT(p))) &&
    (r !== 'transform' || !g) &&
    !x &&
    !o &&
    c !== 'mirror' &&
    h !== 0 &&
    d !== 'inertia'
  );
}
const pT = 40;
class yT extends Md {
  constructor({
    autoplay: l = !0,
    delay: r = 0,
    type: o = 'keyframes',
    repeat: c = 0,
    repeatDelay: h = 0,
    repeatType: d = 'loop',
    keyframes: p,
    name: b,
    motionValue: x,
    element: g,
    ...y
  }) {
    var E;
    (super(),
      (this.stop = () => {
        var z, R;
        (this._animation &&
          (this._animation.stop(), (z = this.stopTimeline) == null || z.call(this)),
          (R = this.keyframeResolver) == null || R.cancel());
      }),
      (this.createdAt = Oe.now()));
    const S = {
        autoplay: l,
        delay: r,
        type: o,
        repeat: c,
        repeatDelay: h,
        repeatType: d,
        name: b,
        motionValue: x,
        element: g,
        ...y,
      },
      w = (g == null ? void 0 : g.KeyframeResolver) || Dd;
    ((this.keyframeResolver = new w(
      p,
      (z, R, V) => this.onKeyframesResolved(z, R, S, !V),
      b,
      x,
      g
    )),
      (E = this.keyframeResolver) == null || E.scheduleResolve());
  }
  onKeyframesResolved(l, r, o, c) {
    var V, q;
    this.keyframeResolver = void 0;
    const { name: h, type: d, velocity: p, delay: b, isHandoff: x, onUpdate: g } = o;
    this.resolvedAt = Oe.now();
    let y = !0;
    rT(l, h, d, p) ||
      ((y = !1),
      (_a.instantAnimations || !b) && (g == null || g(zo(l, o, r))),
      (l[0] = l[l.length - 1]),
      Wf(o),
      (o.repeat = 0));
    const w = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > pT
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: r,
        ...o,
        keyframes: l,
      },
      E = y && !x && mT(w),
      z = (q = (V = w.motionValue) == null ? void 0 : V.owner) == null ? void 0 : q.current;
    let R;
    if (E)
      try {
        R = new uT({ ...w, element: z });
      } catch {
        R = new To(w);
      }
    else R = new To(w);
    (R.finished
      .then(() => {
        this.notifyFinished();
      })
      .catch(dn),
      this.pendingTimeline &&
        ((this.stopTimeline = R.attachTimeline(this.pendingTimeline)),
        (this.pendingTimeline = void 0)),
      (this._animation = R));
  }
  get finished() {
    return this._animation ? this.animation.finished : this._finished;
  }
  then(l, r) {
    return this.finished.finally(l).then(() => {});
  }
  get animation() {
    var l;
    return (
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), WS()),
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
function Ov(i, l, r, o = 0, c = 1) {
  const h = Array.from(i)
      .sort((x, g) => x.sortNodePosition(g))
      .indexOf(l),
    d = i.size,
    p = (d - 1) * o;
  return typeof r == 'function' ? r(h, d) : c === 1 ? h * o : p - h * o;
}
const Hy = 30,
  gT = (i) => !isNaN(parseFloat(i)),
  ms = { current: void 0 };
class vT {
  constructor(l, r = {}) {
    ((this.canTrackVelocity = null),
      (this.events = {}),
      (this.updateAndNotify = (o) => {
        var h;
        const c = Oe.now();
        if (
          (this.updatedAt !== c && this.setPrevFrameValue(),
          (this.prev = this.current),
          this.setCurrent(o),
          this.current !== this.prev &&
            ((h = this.events.change) == null || h.notify(this.current), this.dependents))
        )
          for (const d of this.dependents) d.dirty();
      }),
      (this.hasAnimated = !1),
      this.setCurrent(l),
      (this.owner = r.owner));
  }
  setCurrent(l) {
    ((this.current = l),
      (this.updatedAt = Oe.now()),
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = gT(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, r) {
    this.events[l] || (this.events[l] = new Sd());
    const o = this.events[l].add(r);
    return l === 'change'
      ? () => {
          (o(),
            Lt.read(() => {
              this.events.change.getSize() || this.stop();
            }));
        }
      : o;
  }
  clearListeners() {
    for (const l in this.events) this.events[l].clear();
  }
  attach(l, r) {
    ((this.passiveEffect = l), (this.stopPassiveEffect = r));
  }
  set(l) {
    this.passiveEffect ? this.passiveEffect(l, this.updateAndNotify) : this.updateAndNotify(l);
  }
  setWithVelocity(l, r, o) {
    (this.set(r),
      (this.prev = void 0),
      (this.prevFrameValue = l),
      (this.prevUpdatedAt = this.updatedAt - o));
  }
  jump(l, r = !0) {
    (this.updateAndNotify(l),
      (this.prev = l),
      (this.prevUpdatedAt = this.prevFrameValue = void 0),
      r && this.stop(),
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
    return (ms.current && ms.current.push(this), this.current);
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const l = Oe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > Hy)
      return 0;
    const r = Math.min(this.updatedAt - this.prevUpdatedAt, Hy);
    return $g(parseFloat(this.current) - parseFloat(this.prevFrameValue), r);
  }
  start(l) {
    return (
      this.stop(),
      new Promise((r) => {
        ((this.hasAnimated = !0),
          (this.animation = l(r)),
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
    var l, r;
    ((l = this.dependents) == null || l.clear(),
      (r = this.events.destroy) == null || r.notify(),
      this.clearListeners(),
      this.stop(),
      this.stopPassiveEffect && this.stopPassiveEffect());
  }
}
function di(i, l) {
  return new vT(i, l);
}
function Rv(i, l) {
  if (i != null && i.inherit && l) {
    const { inherit: r, ...o } = i;
    return { ...l, ...o };
  }
  return i;
}
function Od(i, l) {
  const r = (i == null ? void 0 : i[l]) ?? (i == null ? void 0 : i.default) ?? i;
  return r !== i ? Rv(r, i) : r;
}
const xT = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  bT = (i) => ({
    type: 'spring',
    stiffness: 550,
    damping: i === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  ST = { type: 'keyframes', duration: 0.8 },
  TT = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  wT = (i, { keyframes: l }) =>
    l.length > 2 ? ST : fl.has(i) ? (i.startsWith('scale') ? bT(l[1]) : xT) : TT,
  NT = new Set([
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
function ET(i) {
  for (const l in i) if (!NT.has(l)) return !0;
  return !1;
}
const Rd =
    (i, l, r, o = {}, c, h) =>
    (d) => {
      const p = Od(o, i) || {},
        b = p.delay || o.delay || 0;
      let { elapsed: x = 0 } = o;
      x = x - Ie(b);
      const g = {
        keyframes: Array.isArray(r) ? r : [null, r],
        ease: 'easeOut',
        velocity: l.getVelocity(),
        ...p,
        delay: -x,
        onUpdate: (S) => {
          (l.set(S), p.onUpdate && p.onUpdate(S));
        },
        onComplete: () => {
          (d(), p.onComplete && p.onComplete());
        },
        name: i,
        motionValue: l,
        element: h ? void 0 : c,
      };
      (ET(p) || Object.assign(g, wT(i, g)),
        g.duration && (g.duration = Ie(g.duration)),
        g.repeatDelay && (g.repeatDelay = Ie(g.repeatDelay)),
        g.from !== void 0 && (g.keyframes[0] = g.from));
      let y = !1;
      if (
        ((g.type === !1 || (g.duration === 0 && !g.repeatDelay)) &&
          (Wf(g), g.delay === 0 && (y = !0)),
        (_a.instantAnimations ||
          _a.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          p.skipAnimations) &&
          ((y = !0), Wf(g), (g.delay = 0)),
        (g.allowFlatten = !p.type && !p.ease),
        y && !h && l.get() !== void 0)
      ) {
        const S = zo(g.keyframes, p);
        if (S !== void 0) {
          Lt.update(() => {
            (g.onUpdate(S), g.onComplete());
          });
          return;
        }
      }
      return p.isSync ? new To(g) : new yT(g);
    },
  AT = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function CT(i) {
  const l = AT.exec(i);
  if (!l) return [,];
  const [, r, o, c] = l;
  return [`--${r ?? o}`, c];
}
function zv(i, l, r = 1) {
  const [o, c] = CT(i);
  if (!o) return;
  const h = window.getComputedStyle(l).getPropertyValue(o);
  if (h) {
    const d = h.trim();
    return Kg(d) ? parseFloat(d) : d;
  }
  return Nd(c) ? zv(c, l, r + 1) : c;
}
function Yy(i) {
  const l = [{}, {}];
  return (
    i == null ||
      i.values.forEach((r, o) => {
        ((l[0][o] = r.get()), (l[1][o] = r.getVelocity()));
      }),
    l
  );
}
function zd(i, l, r, o) {
  if (typeof l == 'function') {
    const [c, h] = Yy(o);
    l = l(r !== void 0 ? r : i.custom, c, h);
  }
  if ((typeof l == 'string' && (l = i.variants && i.variants[l]), typeof l == 'function')) {
    const [c, h] = Yy(o);
    l = l(r !== void 0 ? r : i.custom, c, h);
  }
  return l;
}
function fi(i, l, r) {
  const o = i.getProps();
  return zd(o, l, r !== void 0 ? r : o.custom, i);
}
const _v = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...cl]),
  td = (i) => Array.isArray(i);
function jT(i, l, r) {
  i.hasValue(l) ? i.getValue(l).set(r) : i.addValue(l, di(r));
}
function MT(i) {
  return td(i) ? i[i.length - 1] || 0 : i;
}
function DT(i, l) {
  const r = fi(i, l);
  let { transitionEnd: o = {}, transition: c = {}, ...h } = r || {};
  h = { ...h, ...o };
  for (const d in h) {
    const p = MT(h[d]);
    jT(i, d, p);
  }
}
const de = (i) => !!(i && i.getVelocity);
function OT(i) {
  return !!(de(i) && i.add);
}
function ed(i, l) {
  const r = i.getValue('willChange');
  if (OT(r)) return r.add(l);
  if (!r && _a.WillChange) {
    const o = new _a.WillChange('auto');
    (i.addValue('willChange', o), o.add(l));
  }
}
function _d(i) {
  return i.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const RT = 'framerAppearId',
  Vv = 'data-' + _d(RT);
function Uv(i) {
  return i.props[Vv];
}
function zT({ protectedKeys: i, needsAnimating: l }, r) {
  const o = i.hasOwnProperty(r) && l[r] !== !0;
  return ((l[r] = !1), o);
}
function Bv(i, l, { delay: r = 0, transitionOverride: o, type: c } = {}) {
  let { transition: h, transitionEnd: d, ...p } = l;
  const b = i.getDefaultTransition();
  h = h ? Rv(h, b) : b;
  const x = h == null ? void 0 : h.reduceMotion,
    g = h == null ? void 0 : h.skipAnimations;
  o && (h = o);
  const y = [],
    S = c && i.animationState && i.animationState.getState()[c],
    w = h == null ? void 0 : h.path;
  w && w.animateVisualElement(i, p, h, r, y);
  for (const E in p) {
    const z = i.getValue(E, i.latestValues[E] ?? null),
      R = p[E];
    if (R === void 0 || (S && zT(S, E))) continue;
    const V = { delay: r, ...Od(h || {}, E) };
    g && (V.skipAnimations = !0);
    const q = z.get();
    if (q !== void 0 && !z.isAnimating() && !Array.isArray(R) && R === q && !V.velocity) {
      Lt.update(() => z.set(R));
      continue;
    }
    let Y = !1;
    if (window.MotionHandoffAnimation) {
      const K = Uv(i);
      if (K) {
        const X = window.MotionHandoffAnimation(K, E, Lt);
        X !== null && ((V.startTime = X), (Y = !0));
      }
    }
    ed(i, E);
    const G = x ?? i.shouldReduceMotion;
    z.start(Rd(E, z, R, G && _v.has(E) ? { type: !1 } : V, i, Y));
    const Z = z.animation;
    Z && y.push(Z);
  }
  if (d) {
    const E = () =>
      Lt.update(() => {
        d && DT(i, d);
      });
    y.length ? Promise.all(y).then(E) : E();
  }
  return y;
}
function nd(i, l, r = {}) {
  var b;
  const o = fi(
    i,
    l,
    r.type === 'exit' ? ((b = i.presenceContext) == null ? void 0 : b.custom) : void 0
  );
  let { transition: c = i.getDefaultTransition() || {} } = o || {};
  r.transitionOverride && (c = r.transitionOverride);
  const h = o ? () => Promise.all(Bv(i, o, r)) : () => Promise.resolve(),
    d =
      i.variantChildren && i.variantChildren.size
        ? (x = 0) => {
            const { delayChildren: g = 0, staggerChildren: y, staggerDirection: S } = c;
            return _T(i, l, x, g, y, S, r);
          }
        : () => Promise.resolve(),
    { when: p } = c;
  if (p) {
    const [x, g] = p === 'beforeChildren' ? [h, d] : [d, h];
    return x().then(() => g());
  } else return Promise.all([h(), d(r.delay)]);
}
function _T(i, l, r = 0, o = 0, c = 0, h = 1, d) {
  const p = [];
  for (const b of i.variantChildren)
    (b.notify('AnimationStart', l),
      p.push(
        nd(b, l, {
          ...d,
          delay: r + (typeof o == 'function' ? 0 : o) + Ov(i.variantChildren, b, o, c, h),
        }).then(() => b.notify('AnimationComplete', l))
      ));
  return Promise.all(p);
}
function VT(i, l, r = {}) {
  i.notify('AnimationStart', l);
  let o;
  if (Array.isArray(l)) {
    const c = l.map((h) => nd(i, h, r));
    o = Promise.all(c);
  } else if (typeof l == 'string') o = nd(i, l, r);
  else {
    const c = typeof l == 'function' ? fi(i, l, r.custom) : l;
    o = Promise.all(Bv(i, c, r));
  }
  return o.then(() => {
    i.notify('AnimationComplete', l);
  });
}
const UT = { test: (i) => i === 'auto', parse: (i) => i },
  Lv = (i) => (l) => l.test(i),
  Hv = [rl, et, Un, na, rS, oS, UT],
  qy = (i) => Hv.find(Lv(i));
function BT(i) {
  return typeof i == 'number' ? i === 0 : i !== null ? i === 'none' || i === '0' || Pg(i) : !0;
}
const LT = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function HT(i) {
  const [l, r] = i.slice(0, -1).split('(');
  if (l === 'drop-shadow') return i;
  const [o] = r.match(Ed) || [];
  if (!o) return i;
  const c = r.replace(o, '');
  let h = LT.has(l) ? 1 : 0;
  return (o !== r && (h *= 100), l + '(' + h + c + ')');
}
const YT = /\b([a-z-]*)\(.*?\)/gu,
  ad = {
    ...Sn,
    getAnimatableNone: (i) => {
      const l = i.match(YT);
      return l ? l.map(HT).join(' ') : i;
    },
  },
  id = {
    ...Sn,
    getAnimatableNone: (i) => {
      const l = Sn.parse(i);
      return Sn.createTransformer(i)(
        l.map((o) => (typeof o == 'number' ? 0 : typeof o == 'object' ? { ...o, alpha: 1 } : o))
      );
    },
  },
  Gy = { ...rl, transform: Math.round },
  qT = {
    rotate: na,
    pathRotation: na,
    rotateX: na,
    rotateY: na,
    rotateZ: na,
    scale: ao,
    scaleX: ao,
    scaleY: ao,
    scaleZ: ao,
    skew: na,
    skewX: na,
    skewY: na,
    distance: et,
    translateX: et,
    translateY: et,
    translateZ: et,
    x: et,
    y: et,
    z: et,
    perspective: et,
    transformPerspective: et,
    opacity: bs,
    originX: jy,
    originY: jy,
    originZ: et,
  },
  wo = {
    borderWidth: et,
    borderTopWidth: et,
    borderRightWidth: et,
    borderBottomWidth: et,
    borderLeftWidth: et,
    borderRadius: et,
    borderTopLeftRadius: et,
    borderTopRightRadius: et,
    borderBottomRightRadius: et,
    borderBottomLeftRadius: et,
    width: et,
    maxWidth: et,
    height: et,
    maxHeight: et,
    top: et,
    right: et,
    bottom: et,
    left: et,
    inset: et,
    insetBlock: et,
    insetBlockStart: et,
    insetBlockEnd: et,
    insetInline: et,
    insetInlineStart: et,
    insetInlineEnd: et,
    padding: et,
    paddingTop: et,
    paddingRight: et,
    paddingBottom: et,
    paddingLeft: et,
    paddingBlock: et,
    paddingBlockStart: et,
    paddingBlockEnd: et,
    paddingInline: et,
    paddingInlineStart: et,
    paddingInlineEnd: et,
    margin: et,
    marginTop: et,
    marginRight: et,
    marginBottom: et,
    marginLeft: et,
    marginBlock: et,
    marginBlockStart: et,
    marginBlockEnd: et,
    marginInline: et,
    marginInlineStart: et,
    marginInlineEnd: et,
    fontSize: et,
    backgroundPositionX: et,
    backgroundPositionY: et,
    ...qT,
    zIndex: Gy,
    fillOpacity: bs,
    strokeOpacity: bs,
    numOctaves: Gy,
  },
  GT = {
    ...wo,
    color: ae,
    backgroundColor: ae,
    outlineColor: ae,
    fill: ae,
    stroke: ae,
    borderColor: ae,
    borderTopColor: ae,
    borderRightColor: ae,
    borderBottomColor: ae,
    borderLeftColor: ae,
    filter: ad,
    WebkitFilter: ad,
    mask: id,
    WebkitMask: id,
  },
  Yv = (i) => GT[i],
  XT = new Set([ad, id]);
function qv(i, l) {
  let r = Yv(i);
  return (XT.has(r) || (r = Sn), r.getAnimatableNone ? r.getAnimatableNone(l) : void 0);
}
const kT = new Set(['auto', 'none', '0']);
function QT(i, l, r) {
  let o = 0,
    c;
  for (; o < i.length && !c;) {
    const h = i[o];
    (typeof h == 'string' && !kT.has(h) && ol(h).values.length && (c = i[o]), o++);
  }
  if (c && r) for (const h of l) i[h] = qv(r, c);
}
class ZT extends Dd {
  constructor(l, r, o, c, h) {
    super(l, r, o, c, h, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: r, name: o } = this;
    if (!r || !r.current) return;
    super.readKeyframes();
    for (let g = 0; g < l.length; g++) {
      let y = l[g];
      if (typeof y == 'string' && ((y = y.trim()), Nd(y))) {
        const S = zv(y, r.current);
        (S !== void 0 && (l[g] = S), g === l.length - 1 && (this.finalKeyframe = y));
      }
    }
    if ((this.resolveNoneKeyframes(), !_v.has(o) || l.length !== 2)) return;
    const [c, h] = l,
      d = qy(c),
      p = qy(h),
      b = Cy(c),
      x = Cy(h);
    if (b !== x && za[o]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== p)
      if (Uy(d) && Uy(p))
        for (let g = 0; g < l.length; g++) {
          const y = l[g];
          typeof y == 'string' && (l[g] = parseFloat(y));
        }
      else za[o] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: r } = this,
      o = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || BT(l[c])) && o.push(c);
    o.length && QT(l, o, r);
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: r, name: o } = this;
    if (!l || !l.current) return;
    (o === 'height' && (this.suspendedScrollY = window.pageYOffset),
      (this.measuredOrigin = za[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      (r[0] = this.measuredOrigin));
    const c = r[r.length - 1];
    c !== void 0 && l.getValue(o, c).jump(c, !1);
  }
  measureEndState() {
    var p;
    const { element: l, name: r, unresolvedKeyframes: o } = this;
    if (!l || !l.current) return;
    const c = l.getValue(r);
    c && c.jump(this.measuredOrigin, !1);
    const h = o.length - 1,
      d = o[h];
    ((o[h] = za[r](l.measureViewportBox(), window.getComputedStyle(l.current))),
      d !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = d),
      (p = this.removedTransforms) != null &&
        p.length &&
        this.removedTransforms.forEach(([b, x]) => {
          l.getValue(b).set(x);
        }),
      this.resolveNoneKeyframes());
  }
}
const Vd = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function Gv(i, l, r) {
  if (i == null) return [];
  if (i instanceof EventTarget) return [i];
  if (typeof i == 'string') {
    let o = document;
    const c = (r == null ? void 0 : r[i]) ?? o.querySelectorAll(i);
    return c ? Array.from(c) : [];
  }
  return Array.from(i).filter((o) => o != null);
}
const ld = (i, l) => (l && typeof i == 'number' ? l.transform(i) : i);
function co(i) {
  return Jg(i) && 'offsetHeight' in i && !('ownerSVGElement' in i);
}
const { schedule: Ud } = ov(queueMicrotask, !1),
  bn = { x: !1, y: !1 };
function Xv() {
  return bn.x || bn.y;
}
function KT(i) {
  return i === 'x' || i === 'y'
    ? bn[i]
      ? null
      : ((bn[i] = !0),
        () => {
          bn[i] = !1;
        })
    : bn.x || bn.y
      ? null
      : ((bn.x = bn.y = !0),
        () => {
          bn.x = bn.y = !1;
        });
}
function kv(i, l) {
  const r = Gv(i),
    o = new AbortController(),
    c = { passive: !0, ...l, signal: o.signal };
  return [r, c, () => o.abort()];
}
function JT(i) {
  return !(i.pointerType === 'touch' || Xv());
}
function PT(i, l, r = {}) {
  const [o, c, h] = kv(i, r);
  return (
    o.forEach((d) => {
      let p = !1,
        b = !1,
        x;
      const g = () => {
          d.removeEventListener('pointerleave', E);
        },
        y = (R) => {
          (x && (x(R), (x = void 0)), g());
        },
        S = (R) => {
          ((p = !1),
            window.removeEventListener('pointerup', S),
            window.removeEventListener('pointercancel', S),
            b && ((b = !1), y(R)));
        },
        w = () => {
          ((p = !0),
            window.addEventListener('pointerup', S, c),
            window.addEventListener('pointercancel', S, c));
        },
        E = (R) => {
          if (R.pointerType !== 'touch') {
            if (p) {
              b = !0;
              return;
            }
            y(R);
          }
        },
        z = (R) => {
          if (!JT(R)) return;
          b = !1;
          const V = l(d, R);
          typeof V == 'function' && ((x = V), d.addEventListener('pointerleave', E, c));
        };
      (d.addEventListener('pointerenter', z, c), d.addEventListener('pointerdown', w, c));
    }),
    h
  );
}
const Qv = (i, l) => (l ? (i === l ? !0 : Qv(i, l.parentElement)) : !1),
  Bd = (i) =>
    i.pointerType === 'mouse' ? typeof i.button != 'number' || i.button <= 0 : i.isPrimary !== !1,
  FT = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function $T(i) {
  return FT.has(i.tagName) || i.isContentEditable === !0;
}
const IT = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function WT(i) {
  return IT.has(i.tagName) || i.isContentEditable === !0;
}
const fo = new WeakSet();
function Xy(i) {
  return (l) => {
    l.key === 'Enter' && i(l);
  };
}
function Rf(i, l) {
  i.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const tw = (i, l) => {
  const r = i.currentTarget;
  if (!r) return;
  const o = Xy(() => {
    if (fo.has(r)) return;
    Rf(r, 'down');
    const c = Xy(() => {
        Rf(r, 'up');
      }),
      h = () => Rf(r, 'cancel');
    (r.addEventListener('keyup', c, l), r.addEventListener('blur', h, l));
  });
  (r.addEventListener('keydown', o, l),
    r.addEventListener('blur', () => r.removeEventListener('keydown', o), l));
};
function ky(i) {
  return Bd(i) && !Xv();
}
const Qy = new WeakSet();
function ew(i, l, r = {}) {
  const [o, c, h] = kv(i, r),
    d = (p) => {
      const b = p.currentTarget;
      if (!ky(p) || Qy.has(p)) return;
      (fo.add(b), r.stopPropagation && Qy.add(p));
      const x = l(b, p),
        g = { ...c, capture: !0 },
        y = (E, z) => {
          (window.removeEventListener('pointerup', S, g),
            window.removeEventListener('pointercancel', w, g),
            fo.has(b) && fo.delete(b),
            ky(E) && typeof x == 'function' && x(E, { success: z }));
        },
        S = (E) => {
          y(E, b === window || b === document || r.useGlobalTarget || Qv(b, E.target));
        },
        w = (E) => {
          y(E, !1);
        };
      (window.addEventListener('pointerup', S, g), window.addEventListener('pointercancel', w, g));
    };
  return (
    o.forEach((p) => {
      ((r.useGlobalTarget ? window : p).addEventListener('pointerdown', d, c),
        co(p) &&
          (p.addEventListener('focus', (x) => tw(x, c)),
          !$T(p) && !p.hasAttribute('tabindex') && (p.tabIndex = 0)));
    }),
    h
  );
}
function Ld(i) {
  return Jg(i) && 'ownerSVGElement' in i;
}
const ho = new WeakMap();
let Ra;
const Zv = (i, l, r) => (o, c) =>
    c && c[0] ? c[0][i + 'Size'] : Ld(o) && 'getBBox' in o ? o.getBBox()[l] : o[r],
  nw = Zv('inline', 'width', 'offsetWidth'),
  aw = Zv('block', 'height', 'offsetHeight');
function iw({ target: i, borderBoxSize: l }) {
  var r;
  (r = ho.get(i)) == null ||
    r.forEach((o) => {
      o(i, {
        get width() {
          return nw(i, l);
        },
        get height() {
          return aw(i, l);
        },
      });
    });
}
function lw(i) {
  i.forEach(iw);
}
function sw() {
  typeof ResizeObserver > 'u' || (Ra = new ResizeObserver(lw));
}
function uw(i, l) {
  Ra || sw();
  const r = Gv(i);
  return (
    r.forEach((o) => {
      let c = ho.get(o);
      (c || ((c = new Set()), ho.set(o, c)), c.add(l), Ra == null || Ra.observe(o));
    }),
    () => {
      r.forEach((o) => {
        const c = ho.get(o);
        (c == null || c.delete(l), (c != null && c.size) || Ra == null || Ra.unobserve(o));
      });
    }
  );
}
const mo = new Set();
let sl;
function ow() {
  ((sl = () => {
    const i = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    mo.forEach((l) => l(i));
  }),
    window.addEventListener('resize', sl));
}
function rw(i) {
  return (
    mo.add(i),
    sl || ow(),
    () => {
      (mo.delete(i),
        !mo.size &&
          typeof sl == 'function' &&
          (window.removeEventListener('resize', sl), (sl = void 0)));
    }
  );
}
function Zy(i, l) {
  return typeof i == 'function' ? rw(i) : uw(i, l);
}
function cw(i) {
  return Ld(i) && i.tagName === 'svg';
}
function fw(...i) {
  const l = !Array.isArray(i[0]),
    r = l ? 0 : -1,
    o = i[0 + r],
    c = i[1 + r],
    h = i[2 + r],
    d = i[3 + r],
    p = xv(c, h, d);
  return l ? p(o) : p;
}
const dw = [...Hv, ae, Sn],
  hw = (i) => dw.find(Lv(i)),
  Ky = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  ul = () => ({ x: Ky(), y: Ky() }),
  Jy = () => ({ min: 0, max: 0 }),
  le = () => ({ x: Jy(), y: Jy() }),
  mw = new WeakMap();
function _o(i) {
  return i !== null && typeof i == 'object' && typeof i.start == 'function';
}
function Ss(i) {
  return typeof i == 'string' || Array.isArray(i);
}
const Hd = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  Yd = ['initial', ...Hd];
function Vo(i) {
  return _o(i.animate) || Yd.some((l) => Ss(i[l]));
}
function Kv(i) {
  return !!(Vo(i) || i.variants);
}
function pw(i, l, r) {
  for (const o in l) {
    const c = l[o],
      h = r[o];
    if (de(c)) i.addValue(o, c);
    else if (de(h)) i.addValue(o, di(c, { owner: i }));
    else if (h !== c)
      if (i.hasValue(o)) {
        const d = i.getValue(o);
        d.liveStyle === !0 ? d.jump(c) : d.hasAnimated || d.set(c);
      } else {
        const d = i.getStaticValue(o);
        i.addValue(o, di(d !== void 0 ? d : c, { owner: i }));
      }
  }
  for (const o in r) l[o] === void 0 && i.removeValue(o);
  return l;
}
const sd = { current: null },
  Jv = { current: !1 },
  yw = typeof window < 'u';
function gw() {
  if (((Jv.current = !0), !!yw))
    if (window.matchMedia) {
      const i = window.matchMedia('(prefers-reduced-motion)'),
        l = () => (sd.current = i.matches);
      (i.addEventListener('change', l), l());
    } else sd.current = !1;
}
const Py = [
  'AnimationStart',
  'AnimationComplete',
  'Update',
  'BeforeLayoutMeasure',
  'LayoutMeasure',
  'LayoutAnimationStart',
  'LayoutAnimationComplete',
];
let No = {};
function Pv(i) {
  No = i;
}
function vw() {
  return No;
}
class xw {
  scrapeMotionValuesFromProps(l, r, o) {
    return {};
  }
  constructor(
    {
      parent: l,
      props: r,
      presenceContext: o,
      reducedMotionConfig: c,
      skipAnimations: h,
      blockInitialAnimation: d,
      visualState: p,
    },
    b = {}
  ) {
    ((this.current = null),
      (this.children = new Set()),
      (this.isVariantNode = !1),
      (this.isControllingVariants = !1),
      (this.shouldReduceMotion = null),
      (this.shouldSkipAnimations = !1),
      (this.values = new Map()),
      (this.KeyframeResolver = Dd),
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
        const w = Oe.now();
        this.renderScheduledAt < w &&
          ((this.renderScheduledAt = w), Lt.render(this.render, !1, !0));
      }));
    const { latestValues: x, renderState: g } = p;
    ((this.latestValues = x),
      (this.baseTarget = { ...x }),
      (this.initialValues = r.initial ? { ...x } : {}),
      (this.renderState = g),
      (this.parent = l),
      (this.props = r),
      (this.presenceContext = o),
      (this.depth = l ? l.depth + 1 : 0),
      (this.reducedMotionConfig = c),
      (this.skipAnimationsConfig = h),
      (this.options = b),
      (this.blockInitialAnimation = !!d),
      (this.isControllingVariants = Vo(r)),
      (this.isVariantNode = Kv(r)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: y, ...S } = this.scrapeMotionValuesFromProps(r, {}, this);
    for (const w in S) {
      const E = S[w];
      x[w] !== void 0 && de(E) && E.set(x[w]);
    }
  }
  mount(l) {
    var r, o;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((r = this.values.get(c)) == null || r.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      mw.set(l, this),
      this.projection && !this.projection.instance && this.projection.mount(l),
      this.parent &&
        this.isVariantNode &&
        !this.isControllingVariants &&
        (this.removeFromVariantTree = this.parent.addVariantChild(this)),
      this.values.forEach((c, h) => this.bindToMotionValue(h, c)),
      this.reducedMotionConfig === 'never'
        ? (this.shouldReduceMotion = !1)
        : this.reducedMotionConfig === 'always'
          ? (this.shouldReduceMotion = !0)
          : (Jv.current || gw(), (this.shouldReduceMotion = sd.current)),
      (this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1),
      (o = this.parent) == null || o.addChild(this),
      this.update(this.props, this.presenceContext),
      (this.hasBeenMounted = !0));
  }
  unmount() {
    var l;
    (this.projection && this.projection.unmount(),
      aa(this.notifyUpdate),
      aa(this.render),
      this.valueSubscriptions.forEach((r) => r()),
      this.valueSubscriptions.clear(),
      this.removeFromVariantTree && this.removeFromVariantTree(),
      (l = this.parent) == null || l.removeChild(this));
    for (const r in this.events) this.events[r].clear();
    for (const r in this.features) {
      const o = this.features[r];
      o && (o.unmount(), (o.isMounted = !1));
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
  bindToMotionValue(l, r) {
    if (
      (this.valueSubscriptions.has(l) && this.valueSubscriptions.get(l)(),
      r.accelerate && Dv.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: d, keyframes: p, times: b, ease: x, duration: g } = r.accelerate,
        y = new jv({
          element: this.current,
          name: l,
          keyframes: p,
          times: b,
          ease: x,
          duration: Ie(g),
        }),
        S = d(y);
      this.valueSubscriptions.set(l, () => {
        (S(), y.cancel());
      });
      return;
    }
    const o = fl.has(l);
    o && this.onBindTransform && this.onBindTransform();
    const c = r.on('change', (d) => {
      ((this.latestValues[l] = d),
        this.props.onUpdate && Lt.preRender(this.notifyUpdate),
        o && this.projection && (this.projection.isTransformDirty = !0),
        this.scheduleRender());
    });
    let h;
    (typeof window < 'u' &&
      window.MotionCheckAppearSync &&
      (h = window.MotionCheckAppearSync(this, l, r)),
      this.valueSubscriptions.set(l, () => {
        (c(), h && h());
      }));
  }
  sortNodePosition(l) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== l.type
      ? 0
      : this.sortInstanceNodePosition(this.current, l.current);
  }
  updateFeatures() {
    let l = 'animation';
    for (l in No) {
      const r = No[l];
      if (!r) continue;
      const { isEnabled: o, Feature: c } = r;
      if (
        (!this.features[l] && c && o(this.props) && (this.features[l] = new c(this)),
        this.features[l])
      ) {
        const h = this.features[l];
        h.isMounted ? h.update() : (h.mount(), (h.isMounted = !0));
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : le();
  }
  getStaticValue(l) {
    return this.latestValues[l];
  }
  setStaticValue(l, r) {
    this.latestValues[l] = r;
  }
  update(l, r) {
    ((l.transformTemplate || this.props.transformTemplate) && this.scheduleRender(),
      (this.prevProps = this.props),
      (this.props = l),
      (this.prevPresenceContext = this.presenceContext),
      (this.presenceContext = r));
    for (let o = 0; o < Py.length; o++) {
      const c = Py[o];
      this.propEventSubscriptions[c] &&
        (this.propEventSubscriptions[c](), delete this.propEventSubscriptions[c]);
      const h = 'on' + c,
        d = l[h];
      d && (this.propEventSubscriptions[c] = this.on(c, d));
    }
    ((this.prevMotionValues = pw(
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
    const r = this.getClosestVariantNode();
    if (r)
      return (r.variantChildren && r.variantChildren.add(l), () => r.variantChildren.delete(l));
  }
  addValue(l, r) {
    const o = this.values.get(l);
    r !== o &&
      (o && this.removeValue(l),
      this.bindToMotionValue(l, r),
      this.values.set(l, r),
      (this.latestValues[l] = r.get()));
  }
  removeValue(l) {
    this.values.delete(l);
    const r = this.valueSubscriptions.get(l);
    (r && (r(), this.valueSubscriptions.delete(l)),
      delete this.latestValues[l],
      this.removeValueFromRenderState(l, this.renderState));
  }
  hasValue(l) {
    return this.values.has(l);
  }
  getValue(l, r) {
    if (this.props.values && this.props.values[l]) return this.props.values[l];
    let o = this.values.get(l);
    return (
      o === void 0 &&
        r !== void 0 &&
        ((o = di(r === null ? void 0 : r, { owner: this })), this.addValue(l, o)),
      o
    );
  }
  readValue(l, r) {
    let o =
      this.latestValues[l] !== void 0 || !this.current
        ? this.latestValues[l]
        : (this.getBaseTargetFromProps(this.props, l) ??
          this.readValueFromInstance(this.current, l, this.options));
    return (
      o != null &&
        (typeof o == 'string' && (Kg(o) || Pg(o))
          ? (o = parseFloat(o))
          : !hw(o) && Sn.test(r) && (o = qv(l, r)),
        this.setBaseTarget(l, de(o) ? o.get() : o)),
      de(o) ? o.get() : o
    );
  }
  setBaseTarget(l, r) {
    this.baseTarget[l] = r;
  }
  getBaseTarget(l) {
    var h;
    const { initial: r } = this.props;
    let o;
    if (typeof r == 'string' || typeof r == 'object') {
      const d = zd(this.props, r, (h = this.presenceContext) == null ? void 0 : h.custom);
      d && (o = d[l]);
    }
    if (r && o !== void 0) return o;
    const c = this.getBaseTargetFromProps(this.props, l);
    return c !== void 0 && !de(c)
      ? c
      : this.initialValues[l] !== void 0 && o === void 0
        ? void 0
        : this.baseTarget[l];
  }
  on(l, r) {
    return (this.events[l] || (this.events[l] = new Sd()), this.events[l].add(r));
  }
  notify(l, ...r) {
    this.events[l] && this.events[l].notify(...r);
  }
  scheduleRenderMicrotask() {
    Ud.render(this.render);
  }
}
class Fv extends xw {
  constructor() {
    (super(...arguments), (this.KeyframeResolver = ZT));
  }
  sortInstanceNodePosition(l, r) {
    return l.compareDocumentPosition(r) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(l, r) {
    const o = l.style;
    return o ? o[r] : void 0;
  }
  removeValueFromRenderState(l, { vars: r, style: o }) {
    (delete r[l], delete o[l]);
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: l } = this.props;
    de(l) &&
      (this.childSubscription = l.on('change', (r) => {
        this.current && (this.current.textContent = `${r}`);
      }));
  }
}
class Va {
  constructor(l) {
    ((this.isMounted = !1), (this.node = l));
  }
  update() {}
}
function $v({ top: i, left: l, right: r, bottom: o }) {
  return { x: { min: l, max: r }, y: { min: i, max: o } };
}
function bw({ x: i, y: l }) {
  return { top: l.min, right: i.max, bottom: l.max, left: i.min };
}
function Sw(i, l) {
  if (!l) return i;
  const r = l({ x: i.left, y: i.top }),
    o = l({ x: i.right, y: i.bottom });
  return { top: r.y, left: r.x, bottom: o.y, right: o.x };
}
function zf(i) {
  return i === void 0 || i === 1;
}
function ud({ scale: i, scaleX: l, scaleY: r }) {
  return !zf(i) || !zf(l) || !zf(r);
}
function si(i) {
  return ud(i) || Iv(i) || i.z || i.rotate || i.rotateX || i.rotateY || i.skewX || i.skewY;
}
function Iv(i) {
  return Fy(i.x) || Fy(i.y);
}
function Fy(i) {
  return i && i !== '0%';
}
function Eo(i, l, r) {
  const o = i - r,
    c = l * o;
  return r + c;
}
function $y(i, l, r, o, c) {
  return (c !== void 0 && (i = Eo(i, c, o)), Eo(i, r, o) + l);
}
function od(i, l = 0, r = 1, o, c) {
  ((i.min = $y(i.min, l, r, o, c)), (i.max = $y(i.max, l, r, o, c)));
}
function Wv(i, { x: l, y: r }) {
  (od(i.x, l.translate, l.scale, l.originPoint), od(i.y, r.translate, r.scale, r.originPoint));
}
const Iy = 0.999999999999,
  Wy = 1.0000000000001;
function Tw(i, l, r, o = !1) {
  var p;
  const c = r.length;
  if (!c) return;
  l.x = l.y = 1;
  let h, d;
  for (let b = 0; b < c; b++) {
    ((h = r[b]), (d = h.projectionDelta));
    const { visualElement: x } = h.options;
    (x && x.props.style && x.props.style.display === 'contents') ||
      (o &&
        h.options.layoutScroll &&
        h.scroll &&
        h !== h.root &&
        (Vn(i.x, -h.scroll.offset.x), Vn(i.y, -h.scroll.offset.y)),
      d && ((l.x *= d.x.scale), (l.y *= d.y.scale), Wv(i, d)),
      o &&
        si(h.latestValues) &&
        po(i, h.latestValues, (p = h.layout) == null ? void 0 : p.layoutBox));
  }
  (l.x < Wy && l.x > Iy && (l.x = 1), l.y < Wy && l.y > Iy && (l.y = 1));
}
function Vn(i, l) {
  ((i.min += l), (i.max += l));
}
function tg(i, l, r, o, c = 0.5) {
  const h = Bt(i.min, i.max, c);
  od(i, l, r, h, o);
}
function eg(i, l) {
  return typeof i == 'string' ? (parseFloat(i) / 100) * (l.max - l.min) : i;
}
function po(i, l, r) {
  const o = r ?? i;
  (tg(i.x, eg(l.x, o.x), l.scaleX, l.scale, l.originX),
    tg(i.y, eg(l.y, o.y), l.scaleY, l.scale, l.originY));
}
function t1(i, l) {
  return $v(Sw(i.getBoundingClientRect(), l));
}
function ww(i, l, r) {
  const o = t1(i, r),
    { scroll: c } = l;
  return (c && (Vn(o.x, c.offset.x), Vn(o.y, c.offset.y)), o);
}
const Nw = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  Ew = cl.length;
function Aw(i, l, r) {
  let o = '',
    c = !0;
  for (let d = 0; d < Ew; d++) {
    const p = cl[d],
      b = i[p];
    if (b === void 0) continue;
    let x = !0;
    if (typeof b == 'number') x = b === (p.startsWith('scale') ? 1 : 0);
    else {
      const g = parseFloat(b);
      x = p.startsWith('scale') ? g === 1 : g === 0;
    }
    if (!x || r) {
      const g = ld(b, wo[p]);
      if (!x) {
        c = !1;
        const y = Nw[p] || p;
        o += `${y}(${g}) `;
      }
      r && (l[p] = g);
    }
  }
  const h = i.pathRotation;
  return (
    h && ((c = !1), (o += `rotate(${ld(h, wo.pathRotation)}) `)),
    (o = o.trim()),
    r ? (o = r(l, c ? '' : o)) : c && (o = 'none'),
    o
  );
}
function qd(i, l, r) {
  const { style: o, vars: c, transformOrigin: h } = i;
  let d = !1,
    p = !1;
  for (const b in l) {
    const x = l[b];
    if (fl.has(b)) {
      d = !0;
      continue;
    } else if (cv(b)) {
      c[b] = x;
      continue;
    } else {
      const g = ld(x, wo[b]);
      b.startsWith('origin') ? ((p = !0), (h[b] = g)) : (o[b] = g);
    }
  }
  if (
    (l.transform ||
      (d || r ? (o.transform = Aw(l, i.transform, r)) : o.transform && (o.transform = 'none')),
    p)
  ) {
    const { originX: b = '50%', originY: x = '50%', originZ: g = 0 } = h;
    o.transformOrigin = `${b} ${x} ${g}`;
  }
}
function e1(i, { style: l, vars: r }, o, c) {
  const h = i.style;
  let d;
  for (d in l) h[d] = l[d];
  c == null || c.applyProjectionStyles(h, o);
  for (d in r) h.setProperty(d, r[d]);
}
function ng(i, l) {
  return l.max === l.min ? 0 : (i / (l.max - l.min)) * 100;
}
const rs = {
    correct: (i, l) => {
      if (!l.target) return i;
      if (typeof i == 'string')
        if (et.test(i)) i = parseFloat(i);
        else return i;
      const r = ng(i, l.target.x),
        o = ng(i, l.target.y);
      return `${r}% ${o}%`;
    },
  },
  Cw = {
    correct: (i, { treeScale: l, projectionDelta: r }) => {
      const o = i,
        c = Sn.parse(i);
      if (c.length > 5) return o;
      const h = Sn.createTransformer(i),
        d = typeof c[0] != 'number' ? 1 : 0,
        p = r.x.scale * l.x,
        b = r.y.scale * l.y;
      ((c[0 + d] /= p), (c[1 + d] /= b));
      const x = Bt(p, b, 0.5);
      return (
        typeof c[2 + d] == 'number' && (c[2 + d] /= x),
        typeof c[3 + d] == 'number' && (c[3 + d] /= x),
        h(c)
      );
    },
  },
  rd = {
    borderRadius: { ...rs, applyTo: [...Vd] },
    borderTopLeftRadius: rs,
    borderTopRightRadius: rs,
    borderBottomLeftRadius: rs,
    borderBottomRightRadius: rs,
    boxShadow: Cw,
  };
function n1(i, { layout: l, layoutId: r }) {
  return (
    fl.has(i) || i.startsWith('origin') || ((l || r !== void 0) && (!!rd[i] || i === 'opacity'))
  );
}
function Gd(i, l, r) {
  var d;
  const o = i.style,
    c = l == null ? void 0 : l.style,
    h = {};
  if (!o) return h;
  for (const p in o)
    (de(o[p]) ||
      (c && de(c[p])) ||
      n1(p, i) ||
      ((d = r == null ? void 0 : r.getValue(p)) == null ? void 0 : d.liveStyle) !== void 0) &&
      (h[p] = o[p]);
  return h;
}
function jw(i) {
  return window.getComputedStyle(i);
}
class Mw extends Fv {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = e1));
  }
  mount(l) {
    (Ro(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, r) {
    var o;
    if (fl.has(r)) return (o = this.projection) != null && o.isProjecting ? Jf(r) : JS(l, r);
    {
      const c = jw(l),
        h = (cv(r) ? c.getPropertyValue(r) : c[r]) || 0;
      return typeof h == 'string' ? h.trim() : h;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: r }) {
    return t1(l, r);
  }
  build(l, r, o) {
    qd(l, r, o.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, r, o) {
    return Gd(l, r, o);
  }
}
const Dw = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  Ow = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function Rw(i, l, r = 1, o = 0, c = !0) {
  i.pathLength = 1;
  const h = c ? Dw : Ow;
  ((i[h.offset] = `${-o}`), (i[h.array] = `${l} ${r}`));
}
const zw = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function a1(
  i,
  { attrX: l, attrY: r, attrScale: o, pathLength: c, pathSpacing: h = 1, pathOffset: d = 0, ...p },
  b,
  x,
  g
) {
  if ((qd(i, p, x), b)) {
    i.style.viewBox && (i.attrs.viewBox = i.style.viewBox);
    return;
  }
  ((i.attrs = i.style), (i.style = {}));
  const { attrs: y, style: S } = i;
  (y.transform && ((S.transform = y.transform), delete y.transform),
    (S.transform || y.transformOrigin) &&
      ((S.transformOrigin = y.transformOrigin ?? '50% 50%'), delete y.transformOrigin),
    S.transform &&
      ((S.transformBox = (g == null ? void 0 : g.transformBox) ?? 'fill-box'),
      delete y.transformBox));
  for (const w of zw) y[w] !== void 0 && ((S[w] = y[w]), delete y[w]);
  (l !== void 0 && (y.x = l),
    r !== void 0 && (y.y = r),
    o !== void 0 && (y.scale = o),
    c !== void 0 && Rw(y, c, h, d, !1));
}
const i1 = new Set([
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
  l1 = (i) => typeof i == 'string' && i.toLowerCase() === 'svg';
function _w(i, l, r, o) {
  e1(i, l, void 0, o);
  for (const c in l.attrs) i.setAttribute(i1.has(c) ? c : _d(c), l.attrs[c]);
}
function s1(i, l, r) {
  const o = Gd(i, l, r);
  for (const c in i)
    if (de(i[c]) || de(l[c])) {
      const h = cl.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      o[h] = i[c];
    }
  return o;
}
class Vw extends Fv {
  constructor() {
    (super(...arguments),
      (this.type = 'svg'),
      (this.isSVGTag = !1),
      (this.measureInstanceViewportBox = le));
  }
  getBaseTargetFromProps(l, r) {
    return l[r];
  }
  readValueFromInstance(l, r) {
    if (fl.has(r)) {
      const o = Yv(r);
      return (o && o.default) || 0;
    }
    return ((r = i1.has(r) ? r : _d(r)), l.getAttribute(r));
  }
  scrapeMotionValuesFromProps(l, r, o) {
    return s1(l, r, o);
  }
  build(l, r, o) {
    a1(l, r, this.isSVGTag, o.transformTemplate, o.style);
  }
  renderInstance(l, r, o, c) {
    _w(l, r, o, c);
  }
  mount(l) {
    ((this.isSVGTag = l1(l.tagName)), super.mount(l));
  }
}
const Uw = Yd.length;
function u1(i) {
  if (!i) return;
  if (!i.isControllingVariants) {
    const r = i.parent ? u1(i.parent) || {} : {};
    return (i.props.initial !== void 0 && (r.initial = i.props.initial), r);
  }
  const l = {};
  for (let r = 0; r < Uw; r++) {
    const o = Yd[r],
      c = i.props[o];
    (Ss(c) || c === !1) && (l[o] = c);
  }
  return l;
}
function o1(i, l) {
  if (!Array.isArray(l)) return !1;
  const r = l.length;
  if (r !== i.length) return !1;
  for (let o = 0; o < r; o++) if (l[o] !== i[o]) return !1;
  return !0;
}
const Bw = [...Hd].reverse(),
  Lw = Hd.length;
function Hw(i) {
  return (l) => Promise.all(l.map(({ animation: r, options: o }) => VT(i, r, o)));
}
function Yw(i) {
  let l = Hw(i),
    r = ag(),
    o = !0,
    c = !1;
  const h = (x) => (g, y) => {
    var w;
    const S = fi(
      i,
      y,
      x === 'exit' ? ((w = i.presenceContext) == null ? void 0 : w.custom) : void 0
    );
    if (S) {
      const { transition: E, transitionEnd: z, ...R } = S;
      g = { ...g, ...R, ...z };
    }
    return g;
  };
  function d(x) {
    l = x(i);
  }
  function p(x) {
    const { props: g } = i,
      y = u1(i.parent) || {},
      S = [],
      w = new Set();
    let E = {},
      z = 1 / 0;
    for (let V = 0; V < Lw; V++) {
      const q = Bw[V],
        Y = r[q],
        G = g[q] !== void 0 ? g[q] : y[q],
        Z = Ss(G),
        K = q === x ? Y.isActive : null;
      K === !1 && (z = V);
      let X = G === y[q] && G !== g[q] && Z;
      if (
        (X && (o || c) && i.manuallyAnimateOnMount && (X = !1),
        (Y.protectedKeys = { ...E }),
        (!Y.isActive && K === null) || (!G && !Y.prevProp) || _o(G) || typeof G == 'boolean')
      )
        continue;
      if (q === 'exit' && Y.isActive && K !== !0) {
        Y.prevResolvedValues && (E = { ...E, ...Y.prevResolvedValues });
        continue;
      }
      const U = qw(Y.prevProp, G);
      let F = U || (q === x && Y.isActive && !X && Z) || (V > z && Z),
        P = !1;
      const mt = Array.isArray(G) ? G : [G];
      let bt = mt.reduce(h(q), {});
      K === !1 && (bt = {});
      const { prevResolvedValues: Jt = {} } = Y,
        $t = { ...Jt, ...bt },
        Ct = (I) => {
          ((F = !0), w.has(I) && ((P = !0), w.delete(I)), (Y.needsAnimating[I] = !0));
          const ct = i.getValue(I);
          ct && (ct.liveStyle = !1);
        };
      for (const I in $t) {
        const ct = bt[I],
          ht = Jt[I];
        if (E.hasOwnProperty(I)) continue;
        let It = !1;
        (td(ct) && td(ht) ? (It = !o1(ct, ht) || U) : (It = ct !== ht),
          It
            ? ct != null
              ? Ct(I)
              : w.add(I)
            : ct !== void 0 && w.has(I)
              ? Ct(I)
              : (Y.protectedKeys[I] = !0));
      }
      ((Y.prevProp = G),
        (Y.prevResolvedValues = bt),
        Y.isActive && (E = { ...E, ...bt }),
        (o || c) && i.blockInitialAnimation && (F = !1));
      const Q = X && U;
      F &&
        (!Q || P) &&
        S.push(
          ...mt.map((I) => {
            const ct = { type: q };
            if (typeof I == 'string' && (o || c) && !Q && i.manuallyAnimateOnMount && i.parent) {
              const { parent: ht } = i,
                It = fi(ht, I);
              if (ht.enteringChildren && It) {
                const { delayChildren: Ye } = It.transition || {};
                ct.delay = Ov(ht.enteringChildren, i, Ye);
              }
            }
            return { animation: I, options: ct };
          })
        );
    }
    if (w.size) {
      const V = {};
      if (typeof g.initial != 'boolean') {
        const q = fi(i, Array.isArray(g.initial) ? g.initial[0] : g.initial);
        q && q.transition && (V.transition = q.transition);
      }
      (w.forEach((q) => {
        const Y = i.getBaseTarget(q),
          G = i.getValue(q);
        (G && (G.liveStyle = !0), (V[q] = Y ?? null));
      }),
        S.push({ animation: V }));
    }
    let R = !!S.length;
    return (
      o && (g.initial === !1 || g.initial === g.animate) && !i.manuallyAnimateOnMount && (R = !1),
      (o = !1),
      (c = !1),
      R ? l(S) : Promise.resolve()
    );
  }
  function b(x, g) {
    var S;
    if (r[x].isActive === g) return Promise.resolve();
    ((S = i.variantChildren) == null ||
      S.forEach((w) => {
        var E;
        return (E = w.animationState) == null ? void 0 : E.setActive(x, g);
      }),
      (r[x].isActive = g));
    const y = p(x);
    for (const w in r) r[w].protectedKeys = {};
    return y;
  }
  return {
    animateChanges: p,
    setActive: b,
    setAnimateFunction: d,
    getState: () => r,
    reset: () => {
      ((r = ag()), (c = !0));
    },
  };
}
function qw(i, l) {
  return typeof l == 'string' ? l !== i : Array.isArray(l) ? !o1(l, i) : !1;
}
function li(i = !1) {
  return { isActive: i, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function ag() {
  return {
    animate: li(!0),
    whileInView: li(),
    whileHover: li(),
    whileTap: li(),
    whileDrag: li(),
    whileFocus: li(),
    exit: li(),
  };
}
function cd(i, l) {
  ((i.min = l.min), (i.max = l.max));
}
function xn(i, l) {
  (cd(i.x, l.x), cd(i.y, l.y));
}
function ig(i, l) {
  ((i.translate = l.translate),
    (i.scale = l.scale),
    (i.originPoint = l.originPoint),
    (i.origin = l.origin));
}
const r1 = 1e-4,
  Gw = 1 - r1,
  Xw = 1 + r1,
  c1 = 0.01,
  kw = 0 - c1,
  Qw = 0 + c1;
function Re(i) {
  return i.max - i.min;
}
function Zw(i, l, r) {
  return Math.abs(i - l) <= r;
}
function lg(i, l, r, o = 0.5) {
  ((i.origin = o),
    (i.originPoint = Bt(l.min, l.max, i.origin)),
    (i.scale = Re(r) / Re(l)),
    (i.translate = Bt(r.min, r.max, i.origin) - i.originPoint),
    ((i.scale >= Gw && i.scale <= Xw) || isNaN(i.scale)) && (i.scale = 1),
    ((i.translate >= kw && i.translate <= Qw) || isNaN(i.translate)) && (i.translate = 0));
}
function ps(i, l, r, o) {
  (lg(i.x, l.x, r.x, o ? o.originX : void 0), lg(i.y, l.y, r.y, o ? o.originY : void 0));
}
function sg(i, l, r, o = 0) {
  const c = o ? Bt(r.min, r.max, o) : r.min;
  ((i.min = c + l.min), (i.max = i.min + Re(l)));
}
function Kw(i, l, r, o) {
  (sg(i.x, l.x, r.x, o == null ? void 0 : o.x), sg(i.y, l.y, r.y, o == null ? void 0 : o.y));
}
function ug(i, l, r, o = 0) {
  const c = o ? Bt(r.min, r.max, o) : r.min;
  ((i.min = l.min - c), (i.max = i.min + Re(l)));
}
function Ao(i, l, r, o) {
  (ug(i.x, l.x, r.x, o == null ? void 0 : o.x), ug(i.y, l.y, r.y, o == null ? void 0 : o.y));
}
function og(i, l, r, o, c) {
  return ((i -= l), (i = Eo(i, 1 / r, o)), c !== void 0 && (i = Eo(i, 1 / c, o)), i);
}
function Jw(i, l = 0, r = 1, o = 0.5, c, h = i, d = i) {
  if (
    (Un.test(l) && ((l = parseFloat(l)), (l = Bt(d.min, d.max, l / 100) - d.min)),
    typeof l != 'number')
  )
    return;
  let p = Bt(h.min, h.max, o);
  (i === h && (p -= l), (i.min = og(i.min, l, r, p, c)), (i.max = og(i.max, l, r, p, c)));
}
function rg(i, l, [r, o, c], h, d) {
  Jw(i, l[r], l[o], l[c], l.scale, h, d);
}
const Pw = ['x', 'scaleX', 'originX'],
  Fw = ['y', 'scaleY', 'originY'];
function cg(i, l, r, o) {
  (rg(i.x, l, Pw, r ? r.x : void 0, o ? o.x : void 0),
    rg(i.y, l, Fw, r ? r.y : void 0, o ? o.y : void 0));
}
function fg(i) {
  return i.translate === 0 && i.scale === 1;
}
function f1(i) {
  return fg(i.x) && fg(i.y);
}
function dg(i, l) {
  return i.min === l.min && i.max === l.max;
}
function $w(i, l) {
  return dg(i.x, l.x) && dg(i.y, l.y);
}
function hg(i, l) {
  return Math.round(i.min) === Math.round(l.min) && Math.round(i.max) === Math.round(l.max);
}
function d1(i, l) {
  return hg(i.x, l.x) && hg(i.y, l.y);
}
function mg(i) {
  return Re(i.x) / Re(i.y);
}
function pg(i, l) {
  return i.translate === l.translate && i.scale === l.scale && i.originPoint === l.originPoint;
}
function _n(i) {
  return [i('x'), i('y')];
}
function Iw(i, l, r) {
  let o = '';
  const c = i.x.translate / l.x,
    h = i.y.translate / l.y,
    d = (r == null ? void 0 : r.z) || 0;
  if (
    ((c || h || d) && (o = `translate3d(${c}px, ${h}px, ${d}px) `),
    (l.x !== 1 || l.y !== 1) && (o += `scale(${1 / l.x}, ${1 / l.y}) `),
    r)
  ) {
    const {
      transformPerspective: x,
      rotate: g,
      pathRotation: y,
      rotateX: S,
      rotateY: w,
      skewX: E,
      skewY: z,
    } = r;
    (x && (o = `perspective(${x}px) ${o}`),
      g && (o += `rotate(${g}deg) `),
      y && (o += `rotate(${y}deg) `),
      S && (o += `rotateX(${S}deg) `),
      w && (o += `rotateY(${w}deg) `),
      E && (o += `skewX(${E}deg) `),
      z && (o += `skewY(${z}deg) `));
  }
  const p = i.x.scale * l.x,
    b = i.y.scale * l.y;
  return ((p !== 1 || b !== 1) && (o += `scale(${p}, ${b})`), o || 'none');
}
const Ww = Vd.length,
  yg = (i) => (typeof i == 'string' ? parseFloat(i) : i),
  gg = (i) => typeof i == 'number' || et.test(i);
function t3(i, l, r, o, c, h) {
  c
    ? ((i.opacity = Bt(0, r.opacity ?? 1, e3(o))), (i.opacityExit = Bt(l.opacity ?? 1, 0, n3(o))))
    : h && (i.opacity = Bt(l.opacity ?? 1, r.opacity ?? 1, o));
  for (let d = 0; d < Ww; d++) {
    const p = Vd[d];
    let b = vg(l, p),
      x = vg(r, p);
    if (b === void 0 && x === void 0) continue;
    (b || (b = 0),
      x || (x = 0),
      b === 0 || x === 0 || gg(b) === gg(x)
        ? ((i[p] = Math.max(Bt(yg(b), yg(x), o), 0)), (Un.test(x) || Un.test(b)) && (i[p] += '%'))
        : (i[p] = x));
  }
  (l.rotate || r.rotate) && (i.rotate = Bt(l.rotate || 0, r.rotate || 0, o));
}
function vg(i, l) {
  return i[l] !== void 0 ? i[l] : i.borderRadius;
}
const e3 = h1(0, 0.5, iv),
  n3 = h1(0.5, 0.95, dn);
function h1(i, l, r) {
  return (o) => (o < i ? 0 : o > l ? 1 : r(xs(i, l, o)));
}
function a3(i, l, r) {
  const o = de(i) ? i : di(i);
  return (o.start(Rd('', o, l, r)), o.animation);
}
function Ts(i, l, r, o = { passive: !0 }) {
  return (i.addEventListener(l, r, o), () => i.removeEventListener(l, r, o));
}
const i3 = (i, l) => i.depth - l.depth;
class l3 {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (bd(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (vo(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(i3), (this.isDirty = !1), this.children.forEach(l));
  }
}
function s3(i, l) {
  const r = Oe.now(),
    o = ({ timestamp: c }) => {
      const h = c - r;
      h >= l && (aa(o), i(h - l));
    };
  return (Lt.setup(o, !0), () => aa(o));
}
function yo(i) {
  return de(i) ? i.get() : i;
}
class u3 {
  constructor() {
    this.members = [];
  }
  add(l) {
    bd(this.members, l);
    for (let r = this.members.length - 1; r >= 0; r--) {
      const o = this.members[r];
      if (o === l || o === this.lead || o === this.prevLead) continue;
      const c = o.instance;
      (!c || c.isConnected === !1) && !o.snapshot && (vo(this.members, o), o.unmount());
    }
    l.scheduleRender();
  }
  remove(l) {
    if ((vo(this.members, l), l === this.prevLead && (this.prevLead = void 0), l === this.lead)) {
      const r = this.members[this.members.length - 1];
      r && this.promote(r);
    }
  }
  relegate(l) {
    var r;
    for (let o = this.members.indexOf(l) - 1; o >= 0; o--) {
      const c = this.members[o];
      if (c.isPresent !== !1 && ((r = c.instance) == null ? void 0 : r.isConnected) !== !1)
        return (this.promote(c), !0);
    }
    return !1;
  }
  promote(l, r) {
    var c;
    const o = this.lead;
    if (l !== o && ((this.prevLead = o), (this.lead = l), l.show(), o)) {
      (o.updateSnapshot(), l.scheduleRender());
      const { layoutDependency: h } = o.options,
        { layoutDependency: d } = l.options;
      ((h === void 0 || h !== d) &&
        ((l.resumeFrom = o),
        r && (o.preserveOpacity = !0),
        o.snapshot &&
          ((l.snapshot = o.snapshot),
          (l.snapshot.latestValues = o.animationValues || o.latestValues)),
        (c = l.root) != null && c.isUpdating && (l.isLayoutDirty = !0)),
        l.options.crossfade === !1 && o.hide());
    }
  }
  exitAnimationComplete() {
    this.members.forEach((l) => {
      var r, o, c, h, d;
      ((o = (r = l.options).onExitComplete) == null || o.call(r),
        (d = (c = l.resumingFrom) == null ? void 0 : (h = c.options).onExitComplete) == null ||
          d.call(h));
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
const go = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 },
  _f = ['', 'X', 'Y', 'Z'],
  o3 = 1e3;
let r3 = 0;
function Vf(i, l, r, o) {
  const { latestValues: c } = l;
  c[i] && ((r[i] = c[i]), l.setStaticValue(i, 0), o && (o[i] = 0));
}
function m1(i) {
  if (((i.hasCheckedOptimisedAppear = !0), i.root === i)) return;
  const { visualElement: l } = i.options;
  if (!l) return;
  const r = Uv(l);
  if (window.MotionHasOptimisedAnimation(r, 'transform')) {
    const { layout: c, layoutId: h } = i.options;
    window.MotionCancelOptimisedAnimation(r, 'transform', Lt, !(c || h));
  }
  const { parent: o } = i;
  o && !o.hasCheckedOptimisedAppear && m1(o);
}
function p1({
  attachResizeListener: i,
  defaultParent: l,
  measureScroll: r,
  checkIsScrollRoot: o,
  resetTransform: c,
}) {
  return class {
    constructor(d = {}, p = l == null ? void 0 : l()) {
      ((this.id = r3++),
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
            this.nodes.forEach(d3),
            this.nodes.forEach(v3),
            this.nodes.forEach(x3),
            this.nodes.forEach(h3));
        }),
        (this.resolvedRelativeTargetAt = 0),
        (this.linkedParentVersion = 0),
        (this.hasProjected = !1),
        (this.isVisible = !0),
        (this.animationProgress = 0),
        (this.sharedNodes = new Map()),
        (this.latestValues = d),
        (this.root = p ? p.root || p : this),
        (this.path = p ? [...p.path, p] : []),
        (this.parent = p),
        (this.depth = p ? p.depth + 1 : 0));
      for (let b = 0; b < this.path.length; b++) this.path[b].shouldResetTransform = !0;
      this.root === this && (this.nodes = new l3());
    }
    addEventListener(d, p) {
      return (
        this.eventHandlers.has(d) || this.eventHandlers.set(d, new Sd()),
        this.eventHandlers.get(d).add(p)
      );
    }
    notifyListeners(d, ...p) {
      const b = this.eventHandlers.get(d);
      b && b.notify(...p);
    }
    hasListeners(d) {
      return this.eventHandlers.has(d);
    }
    mount(d) {
      if (this.instance) return;
      ((this.isSVG = Ld(d) && !cw(d)), (this.instance = d));
      const { layoutId: p, layout: b, visualElement: x } = this.options;
      if (
        (x && !x.current && x.mount(d),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        this.root.hasTreeAnimated && (b || p) && (this.isLayoutDirty = !0),
        i)
      ) {
        let g,
          y = 0;
        const S = () => (this.root.updateBlockedByResize = !1);
        (Lt.read(() => {
          y = window.innerWidth;
        }),
          i(d, () => {
            const w = window.innerWidth;
            w !== y &&
              ((y = w),
              (this.root.updateBlockedByResize = !0),
              g && g(),
              (g = s3(S, 250)),
              go.hasAnimatedSinceResize &&
                ((go.hasAnimatedSinceResize = !1), this.nodes.forEach(Sg)));
          }));
      }
      (p && this.root.registerSharedNode(p, this),
        this.options.animate !== !1 &&
          x &&
          (p || b) &&
          this.addEventListener(
            'didUpdate',
            ({ delta: g, hasLayoutChanged: y, hasRelativeLayoutChanged: S, layout: w }) => {
              if (this.isTreeAnimationBlocked()) {
                ((this.target = void 0), (this.relativeTarget = void 0));
                return;
              }
              const E = this.options.transition || x.getDefaultTransition() || N3,
                { onLayoutAnimationStart: z, onLayoutAnimationComplete: R } = x.getProps(),
                V = !this.targetLayout || !d1(this.targetLayout, w),
                q = !y && S;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                q ||
                (y && (V || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const Y = { ...Od(E, 'layout'), onPlay: z, onComplete: R };
                ((x.shouldReduceMotion || this.options.layoutRoot) &&
                  ((Y.delay = 0), (Y.type = !1)),
                  this.startAnimation(Y),
                  this.setAnimationOrigin(g, q, Y.path));
              } else
                (y || Sg(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete());
              this.targetLayout = w;
            }
          ));
    }
    unmount() {
      (this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this));
      const d = this.getStack();
      (d && d.remove(this),
        this.parent && this.parent.children.delete(this),
        (this.instance = void 0),
        this.eventHandlers.clear(),
        aa(this.updateProjection));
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
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(b3), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: d } = this.options;
      return d && d.getProps().transformTemplate;
    }
    willUpdate(d = !0) {
      if (((this.root.hasTreeAnimated = !0), this.root.isUpdateBlocked())) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && m1(this),
        !this.root.isUpdating && this.root.startUpdate(),
        this.isLayoutDirty)
      )
        return;
      this.isLayoutDirty = !0;
      for (let g = 0; g < this.path.length; g++) {
        const y = this.path[g];
        ((y.shouldResetTransform = !0),
          (typeof y.latestValues.x == 'string' || typeof y.latestValues.y == 'string') &&
            (y.isLayoutDirty = !0),
          y.updateScroll('snapshot'),
          y.options.layoutRoot && y.willUpdate(!1));
      }
      const { layoutId: p, layout: b } = this.options;
      if (p === void 0 && !b) return;
      const x = this.getTransformTemplate();
      ((this.prevTransformTemplateValue = x ? x(this.latestValues, '') : void 0),
        this.updateSnapshot(),
        d && this.notifyListeners('willUpdate'));
    }
    update() {
      if (((this.updateScheduled = !1), this.isUpdateBlocked())) {
        const b = this.updateBlockedByResize;
        (this.unblockUpdate(),
          (this.updateBlockedByResize = !1),
          this.clearAllSnapshots(),
          b && this.nodes.forEach(p3),
          this.nodes.forEach(xg));
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(bg);
        return;
      }
      ((this.animationCommitId = this.animationId),
        this.isUpdating
          ? ((this.isUpdating = !1),
            this.nodes.forEach(y3),
            this.nodes.forEach(g3),
            this.nodes.forEach(c3),
            this.nodes.forEach(f3))
          : this.nodes.forEach(bg),
        this.clearAllSnapshots());
      const p = Oe.now();
      ((we.delta = Bn(0, 1e3 / 60, p - we.timestamp)),
        (we.timestamp = p),
        (we.isProcessing = !0),
        Af.update.process(we),
        Af.preRender.process(we),
        Af.render.process(we),
        (we.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), Ud.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(m3), this.sharedNodes.forEach(S3));
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled ||
        ((this.projectionUpdateScheduled = !0), Lt.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Lt.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot ||
        !this.instance ||
        ((this.snapshot = this.measure()),
        this.snapshot &&
          !Re(this.snapshot.measuredBox.x) &&
          !Re(this.snapshot.measuredBox.y) &&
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
        for (let b = 0; b < this.path.length; b++) this.path[b].updateScroll();
      const d = this.layout;
      ((this.layout = this.measure(!1)),
        this.layoutVersion++,
        this.layoutCorrected || (this.layoutCorrected = le()),
        (this.isLayoutDirty = !1),
        (this.projectionDelta = void 0),
        this.notifyListeners('measure', this.layout.layoutBox));
      const { visualElement: p } = this.options;
      p && p.notify('LayoutMeasure', this.layout.layoutBox, d ? d.layoutBox : void 0);
    }
    updateScroll(d = 'measure') {
      let p = !!(this.options.layoutScroll && this.instance);
      if (
        (this.scroll &&
          this.scroll.animationId === this.root.animationId &&
          this.scroll.phase === d &&
          (p = !1),
        p && this.instance)
      ) {
        const b = o(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: d,
          isRoot: b,
          offset: r(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : b,
        };
      }
    }
    resetTransform() {
      if (!c) return;
      const d = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout,
        p = this.projectionDelta && !f1(this.projectionDelta),
        b = this.getTransformTemplate(),
        x = b ? b(this.latestValues, '') : void 0,
        g = x !== this.prevTransformTemplateValue;
      d &&
        this.instance &&
        (p || si(this.latestValues) || g) &&
        (c(this.instance, x), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(d = !0) {
      const p = this.measurePageBox();
      let b = this.removeElementScroll(p);
      return (
        d && (b = this.removeTransform(b)),
        E3(b),
        {
          animationId: this.root.animationId,
          measuredBox: p,
          layoutBox: b,
          latestValues: {},
          source: this.id,
        }
      );
    }
    measurePageBox() {
      var x;
      const { visualElement: d } = this.options;
      if (!d) return le();
      const p = d.measureViewportBox();
      if (!(((x = this.scroll) == null ? void 0 : x.wasRoot) || this.path.some(A3))) {
        const { scroll: g } = this.root;
        g && (Vn(p.x, g.offset.x), Vn(p.y, g.offset.y));
      }
      return p;
    }
    removeElementScroll(d) {
      var b;
      const p = le();
      if ((xn(p, d), (b = this.scroll) != null && b.wasRoot)) return p;
      for (let x = 0; x < this.path.length; x++) {
        const g = this.path[x],
          { scroll: y, options: S } = g;
        g !== this.root &&
          y &&
          S.layoutScroll &&
          (y.wasRoot && xn(p, d), Vn(p.x, y.offset.x), Vn(p.y, y.offset.y));
      }
      return p;
    }
    applyTransform(d, p = !1, b) {
      var g, y;
      const x = b || le();
      xn(x, d);
      for (let S = 0; S < this.path.length; S++) {
        const w = this.path[S];
        (!p &&
          w.options.layoutScroll &&
          w.scroll &&
          w !== w.root &&
          (Vn(x.x, -w.scroll.offset.x), Vn(x.y, -w.scroll.offset.y)),
          si(w.latestValues) &&
            po(x, w.latestValues, (g = w.layout) == null ? void 0 : g.layoutBox));
      }
      return (
        si(this.latestValues) &&
          po(x, this.latestValues, (y = this.layout) == null ? void 0 : y.layoutBox),
        x
      );
    }
    removeTransform(d) {
      var b;
      const p = le();
      xn(p, d);
      for (let x = 0; x < this.path.length; x++) {
        const g = this.path[x];
        if (!si(g.latestValues)) continue;
        let y;
        (g.instance &&
          (ud(g.latestValues) && g.updateSnapshot(), (y = le()), xn(y, g.measurePageBox())),
          cg(p, g.latestValues, (b = g.snapshot) == null ? void 0 : b.layoutBox, y));
      }
      return (si(this.latestValues) && cg(p, this.latestValues), p);
    }
    setTargetDelta(d) {
      ((this.targetDelta = d), this.root.scheduleUpdateProjection(), (this.isProjectionDirty = !0));
    }
    setOptions(d) {
      this.options = {
        ...this.options,
        ...d,
        crossfade: d.crossfade !== void 0 ? d.crossfade : !0,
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
        this.relativeParent.resolvedRelativeTargetAt !== we.timestamp &&
        this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(d = !1) {
      var w;
      const p = this.getLead();
      (this.isProjectionDirty || (this.isProjectionDirty = p.isProjectionDirty),
        this.isTransformDirty || (this.isTransformDirty = p.isTransformDirty),
        this.isSharedProjectionDirty || (this.isSharedProjectionDirty = p.isSharedProjectionDirty));
      const b = !!this.resumingFrom || this !== p;
      if (!(
        d ||
        (b && this.isSharedProjectionDirty) ||
        this.isProjectionDirty ||
        ((w = this.parent) != null && w.isProjectionDirty) ||
        this.attemptToResolveRelativeTarget ||
        this.root.updateBlockedByResize
      ))
        return;
      const { layout: g, layoutId: y } = this.options;
      if (!this.layout || !(g || y)) return;
      this.resolvedRelativeTargetAt = we.timestamp;
      const S = this.getClosestProjectingParent();
      (S &&
        this.linkedParentVersion !== S.layoutVersion &&
        !S.options.layoutRoot &&
        this.removeRelativeTarget(),
        !this.targetDelta &&
          !this.relativeTarget &&
          (this.options.layoutAnchor !== !1 && S && S.layout
            ? this.createRelativeTarget(S, this.layout.layoutBox, S.layout.layoutBox)
            : this.removeRelativeTarget()),
        !(!this.relativeTarget && !this.targetDelta) &&
          (this.target || ((this.target = le()), (this.targetWithTransforms = le())),
          this.relativeTarget &&
          this.relativeTargetOrigin &&
          this.relativeParent &&
          this.relativeParent.target
            ? (this.forceRelativeParentToResolveTarget(),
              Kw(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : xn(this.target, this.layout.layoutBox),
                Wv(this.target, this.targetDelta))
              : xn(this.target, this.layout.layoutBox),
          this.attemptToResolveRelativeTarget &&
            ((this.attemptToResolveRelativeTarget = !1),
            this.options.layoutAnchor !== !1 &&
            S &&
            !!S.resumingFrom == !!this.resumingFrom &&
            !S.options.layoutScroll &&
            S.target &&
            this.animationProgress !== 1
              ? this.createRelativeTarget(S, this.target, S.target)
              : (this.relativeParent = this.relativeTarget = void 0))));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || ud(this.parent.latestValues) || Iv(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!(
        (this.relativeTarget || this.targetDelta || this.options.layoutRoot) &&
        this.layout
      );
    }
    createRelativeTarget(d, p, b) {
      ((this.relativeParent = d),
        (this.linkedParentVersion = d.layoutVersion),
        this.forceRelativeParentToResolveTarget(),
        (this.relativeTarget = le()),
        (this.relativeTargetOrigin = le()),
        Ao(this.relativeTargetOrigin, p, b, this.options.layoutAnchor || void 0),
        xn(this.relativeTarget, this.relativeTargetOrigin));
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var E;
      const d = this.getLead(),
        p = !!this.resumingFrom || this !== d;
      let b = !0;
      if (
        ((this.isProjectionDirty || ((E = this.parent) != null && E.isProjectionDirty)) && (b = !1),
        p && (this.isSharedProjectionDirty || this.isTransformDirty) && (b = !1),
        this.resolvedRelativeTargetAt === we.timestamp && (b = !1),
        b)
      )
        return;
      const { layout: x, layoutId: g } = this.options;
      if (
        ((this.isTreeAnimating = !!(
          (this.parent && this.parent.isTreeAnimating) ||
          this.currentAnimation ||
          this.pendingAnimation
        )),
        this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0),
        !this.layout || !(x || g))
      )
        return;
      xn(this.layoutCorrected, this.layout.layoutBox);
      const y = this.treeScale.x,
        S = this.treeScale.y;
      (Tw(this.layoutCorrected, this.treeScale, this.path, p),
        d.layout &&
          !d.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((d.target = d.layout.layoutBox), (d.targetWithTransforms = le())));
      const { target: w } = d;
      if (!w) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      (!this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (ig(this.prevProjectionDelta.x, this.projectionDelta.x),
          ig(this.prevProjectionDelta.y, this.projectionDelta.y)),
        ps(this.projectionDelta, this.layoutCorrected, w, this.latestValues),
        (this.treeScale.x !== y ||
          this.treeScale.y !== S ||
          !pg(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !pg(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners('projectionUpdate', w)));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(d = !0) {
      var p;
      if (((p = this.options.visualElement) == null || p.scheduleRender(), d)) {
        const b = this.getStack();
        b && b.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      ((this.prevProjectionDelta = ul()),
        (this.projectionDelta = ul()),
        (this.projectionDeltaWithTransform = ul()));
    }
    setAnimationOrigin(d, p = !1, b) {
      const x = this.snapshot,
        g = x ? x.latestValues : {},
        y = { ...this.latestValues },
        S = ul();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !p));
      const w = le(),
        E = x ? x.source : void 0,
        z = this.layout ? this.layout.source : void 0,
        R = E !== z,
        V = this.getStack(),
        q = !V || V.members.length <= 1,
        Y = !!(R && !q && this.options.crossfade === !0 && !this.path.some(w3));
      this.animationProgress = 0;
      let G;
      const Z = b == null ? void 0 : b.interpolateProjection(d);
      ((this.mixTargetDelta = (K) => {
        const X = K / 1e3,
          U = Z == null ? void 0 : Z(X);
        (U
          ? ((S.x.translate = U.x),
            (S.x.scale = Bt(d.x.scale, 1, X)),
            (S.x.origin = d.x.origin),
            (S.x.originPoint = d.x.originPoint),
            (S.y.translate = U.y),
            (S.y.scale = Bt(d.y.scale, 1, X)),
            (S.y.origin = d.y.origin),
            (S.y.originPoint = d.y.originPoint))
          : (Tg(S.x, d.x, X), Tg(S.y, d.y, X)),
          this.setTargetDelta(S),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (Ao(
              w,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            T3(this.relativeTarget, this.relativeTargetOrigin, w, X),
            G && $w(this.relativeTarget, G) && (this.isProjectionDirty = !1),
            G || (G = le()),
            xn(G, this.relativeTarget)),
          R && ((this.animationValues = y), t3(y, g, this.latestValues, X, Y, q)),
          U &&
            U.rotate !== void 0 &&
            (this.animationValues || (this.animationValues = y),
            (this.animationValues.pathRotation = U.rotate)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = X));
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0));
    }
    startAnimation(d) {
      var p, b, x;
      (this.notifyListeners('animationStart'),
        (p = this.currentAnimation) == null || p.stop(),
        (x = (b = this.resumingFrom) == null ? void 0 : b.currentAnimation) == null || x.stop(),
        this.pendingAnimation && (aa(this.pendingAnimation), (this.pendingAnimation = void 0)),
        (this.pendingAnimation = Lt.update(() => {
          ((go.hasAnimatedSinceResize = !0),
            this.motionValue || (this.motionValue = di(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = a3(this.motionValue, [0, 1e3], {
              ...d,
              velocity: 0,
              isSync: !0,
              onUpdate: (g) => {
                (this.mixTargetDelta(g), d.onUpdate && d.onUpdate(g));
              },
              onComplete: () => {
                (d.onComplete && d.onComplete(), this.completeAnimation());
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
      const d = this.getStack();
      (d && d.exitAnimationComplete(),
        (this.resumingFrom = this.currentAnimation = this.animationValues = void 0),
        this.notifyListeners('animationComplete'));
    }
    finishAnimation() {
      (this.currentAnimation &&
        (this.mixTargetDelta && this.mixTargetDelta(o3), this.currentAnimation.stop()),
        this.completeAnimation());
    }
    applyTransformsToTarget() {
      const d = this.getLead();
      let { targetWithTransforms: p, target: b, layout: x, latestValues: g } = d;
      if (!(!p || !b || !x)) {
        if (
          this !== d &&
          this.layout &&
          x &&
          y1(this.options.animationType, this.layout.layoutBox, x.layoutBox)
        ) {
          b = this.target || le();
          const y = Re(this.layout.layoutBox.x);
          ((b.x.min = d.target.x.min), (b.x.max = b.x.min + y));
          const S = Re(this.layout.layoutBox.y);
          ((b.y.min = d.target.y.min), (b.y.max = b.y.min + S));
        }
        (xn(p, b), po(p, g), ps(this.projectionDeltaWithTransform, this.layoutCorrected, p, g));
      }
    }
    registerSharedNode(d, p) {
      (this.sharedNodes.has(d) || this.sharedNodes.set(d, new u3()),
        this.sharedNodes.get(d).add(p));
      const x = p.options.initialPromotionConfig;
      p.promote({
        transition: x ? x.transition : void 0,
        preserveFollowOpacity:
          x && x.shouldPreserveFollowOpacity ? x.shouldPreserveFollowOpacity(p) : void 0,
      });
    }
    isLead() {
      const d = this.getStack();
      return d ? d.lead === this : !0;
    }
    getLead() {
      var p;
      const { layoutId: d } = this.options;
      return d ? ((p = this.getStack()) == null ? void 0 : p.lead) || this : this;
    }
    getPrevLead() {
      var p;
      const { layoutId: d } = this.options;
      return d ? ((p = this.getStack()) == null ? void 0 : p.prevLead) : void 0;
    }
    getStack() {
      const { layoutId: d } = this.options;
      if (d) return this.root.sharedNodes.get(d);
    }
    promote({ needsReset: d, transition: p, preserveFollowOpacity: b } = {}) {
      const x = this.getStack();
      (x && x.promote(this, b),
        d && ((this.projectionDelta = void 0), (this.needsReset = !0)),
        p && this.setOptions({ transition: p }));
    }
    relegate() {
      const d = this.getStack();
      return d ? d.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: d } = this.options;
      if (!d) return;
      let p = !1;
      const { latestValues: b } = d;
      if (
        ((b.z || b.rotate || b.rotateX || b.rotateY || b.rotateZ || b.skewX || b.skewY) && (p = !0),
        !p)
      )
        return;
      const x = {};
      b.z && Vf('z', d, x, this.animationValues);
      for (let g = 0; g < _f.length; g++)
        (Vf(`rotate${_f[g]}`, d, x, this.animationValues),
          Vf(`skew${_f[g]}`, d, x, this.animationValues));
      d.render();
      for (const g in x)
        (d.setStaticValue(g, x[g]), this.animationValues && (this.animationValues[g] = x[g]));
      d.scheduleRender();
    }
    applyProjectionStyles(d, p) {
      if (!this.instance || this.isSVG) return;
      if (!this.isVisible) {
        d.visibility = 'hidden';
        return;
      }
      const b = this.getTransformTemplate();
      if (this.needsReset) {
        ((this.needsReset = !1),
          (d.visibility = ''),
          (d.opacity = ''),
          (d.pointerEvents = yo(p == null ? void 0 : p.pointerEvents) || ''),
          (d.transform = b ? b(this.latestValues, '') : 'none'));
        return;
      }
      const x = this.getLead();
      if (!this.projectionDelta || !this.layout || !x.target) {
        (this.options.layoutId &&
          ((d.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1),
          (d.pointerEvents = yo(p == null ? void 0 : p.pointerEvents) || '')),
          this.hasProjected &&
            !si(this.latestValues) &&
            ((d.transform = b ? b({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      d.visibility = '';
      const g = x.animationValues || x.latestValues;
      this.applyTransformsToTarget();
      let y = Iw(this.projectionDeltaWithTransform, this.treeScale, g);
      (b && (y = b(g, y)), (d.transform = y));
      const { x: S, y: w } = this.projectionDelta;
      ((d.transformOrigin = `${S.origin * 100}% ${w.origin * 100}% 0`),
        x.animationValues
          ? (d.opacity =
              x === this
                ? (g.opacity ?? this.latestValues.opacity ?? 1)
                : this.preserveOpacity
                  ? this.latestValues.opacity
                  : g.opacityExit)
          : (d.opacity =
              x === this
                ? g.opacity !== void 0
                  ? g.opacity
                  : ''
                : g.opacityExit !== void 0
                  ? g.opacityExit
                  : 0));
      for (const E in rd) {
        if (g[E] === void 0) continue;
        const { correct: z, applyTo: R, isCSSVariable: V } = rd[E],
          q = y === 'none' ? g[E] : z(g[E], x);
        if (R) {
          const Y = R.length;
          for (let G = 0; G < Y; G++) d[R[G]] = q;
        } else V ? (this.options.visualElement.renderState.vars[E] = q) : (d[E] = q);
      }
      this.options.layoutId &&
        (d.pointerEvents = x === this ? yo(p == null ? void 0 : p.pointerEvents) || '' : 'none');
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      (this.root.nodes.forEach((d) => {
        var p;
        return (p = d.currentAnimation) == null ? void 0 : p.stop();
      }),
        this.root.nodes.forEach(xg),
        this.root.sharedNodes.clear());
    }
  };
}
function c3(i) {
  i.updateLayout();
}
function f3(i) {
  var r;
  const l = ((r = i.resumeFrom) == null ? void 0 : r.snapshot) || i.snapshot;
  if (i.isLead() && i.layout && l && i.hasListeners('didUpdate')) {
    const { layoutBox: o, measuredBox: c } = i.layout,
      { animationType: h } = i.options,
      d = l.source !== i.layout.source;
    if (h === 'size')
      _n((y) => {
        const S = d ? l.measuredBox[y] : l.layoutBox[y],
          w = Re(S);
        ((S.min = o[y].min), (S.max = S.min + w));
      });
    else if (h === 'x' || h === 'y') {
      const y = h === 'x' ? 'y' : 'x';
      cd(d ? l.measuredBox[y] : l.layoutBox[y], o[y]);
    } else
      y1(h, l.layoutBox, o) &&
        _n((y) => {
          const S = d ? l.measuredBox[y] : l.layoutBox[y],
            w = Re(o[y]);
          ((S.max = S.min + w),
            i.relativeTarget &&
              !i.currentAnimation &&
              ((i.isProjectionDirty = !0),
              (i.relativeTarget[y].max = i.relativeTarget[y].min + w)));
        });
    const p = ul();
    ps(p, o, l.layoutBox);
    const b = ul();
    d ? ps(b, i.applyTransform(c, !0), l.measuredBox) : ps(b, o, l.layoutBox);
    const x = !f1(p);
    let g = !1;
    if (!i.resumeFrom) {
      const y = i.getClosestProjectingParent();
      if (y && !y.resumeFrom) {
        const { snapshot: S, layout: w } = y;
        if (S && w) {
          const E = i.options.layoutAnchor || void 0,
            z = le();
          Ao(z, l.layoutBox, S.layoutBox, E);
          const R = le();
          (Ao(R, o, w.layoutBox, E),
            d1(z, R) || (g = !0),
            y.options.layoutRoot &&
              ((i.relativeTarget = R), (i.relativeTargetOrigin = z), (i.relativeParent = y)));
        }
      }
    }
    i.notifyListeners('didUpdate', {
      layout: o,
      snapshot: l,
      delta: b,
      layoutDelta: p,
      hasLayoutChanged: x,
      hasRelativeLayoutChanged: g,
    });
  } else if (i.isLead()) {
    const { onExitComplete: o } = i.options;
    o && o();
  }
  i.options.transition = void 0;
}
function d3(i) {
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
function h3(i) {
  i.isProjectionDirty = i.isSharedProjectionDirty = i.isTransformDirty = !1;
}
function m3(i) {
  i.clearSnapshot();
}
function xg(i) {
  i.clearMeasurements();
}
function p3(i) {
  ((i.isLayoutDirty = !0), i.updateLayout());
}
function bg(i) {
  i.isLayoutDirty = !1;
}
function y3(i) {
  i.isAnimationBlocked &&
    i.layout &&
    !i.isLayoutDirty &&
    ((i.snapshot = i.layout), (i.isLayoutDirty = !0));
}
function g3(i) {
  const { visualElement: l } = i.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), i.resetTransform());
}
function Sg(i) {
  (i.finishAnimation(),
    (i.targetDelta = i.relativeTarget = i.target = void 0),
    (i.isProjectionDirty = !0));
}
function v3(i) {
  i.resolveTargetDelta();
}
function x3(i) {
  i.calcProjection();
}
function b3(i) {
  i.resetSkewAndRotation();
}
function S3(i) {
  i.removeLeadSnapshot();
}
function Tg(i, l, r) {
  ((i.translate = Bt(l.translate, 0, r)),
    (i.scale = Bt(l.scale, 1, r)),
    (i.origin = l.origin),
    (i.originPoint = l.originPoint));
}
function wg(i, l, r, o) {
  ((i.min = Bt(l.min, r.min, o)), (i.max = Bt(l.max, r.max, o)));
}
function T3(i, l, r, o) {
  (wg(i.x, l.x, r.x, o), wg(i.y, l.y, r.y, o));
}
function w3(i) {
  return i.animationValues && i.animationValues.opacityExit !== void 0;
}
const N3 = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  Ng = (i) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(i),
  Eg = Ng('applewebkit/') && !Ng('chrome/') ? Math.round : dn;
function Ag(i) {
  ((i.min = Eg(i.min)), (i.max = Eg(i.max)));
}
function E3(i) {
  (Ag(i.x), Ag(i.y));
}
function y1(i, l, r) {
  return i === 'position' || (i === 'preserve-aspect' && !Zw(mg(l), mg(r), 0.2));
}
function A3(i) {
  var l;
  return i !== i.root && ((l = i.scroll) == null ? void 0 : l.wasRoot);
}
const C3 = p1({
    attachResizeListener: (i, l) => Ts(i, 'resize', l),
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
  Uf = { current: void 0 },
  g1 = p1({
    measureScroll: (i) => ({ x: i.scrollLeft, y: i.scrollTop }),
    defaultParent: () => {
      if (!Uf.current) {
        const i = new C3({});
        (i.mount(window), i.setOptions({ layoutScroll: !0 }), (Uf.current = i));
      }
      return Uf.current;
    },
    resetTransform: (i, l) => {
      i.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (i) => window.getComputedStyle(i).position === 'fixed',
  }),
  Uo = B.createContext({ transformPagePoint: (i) => i, isStatic: !1, reducedMotion: 'never' });
function Cg(i, l) {
  if (typeof i == 'function') return i(l);
  i != null && (i.current = l);
}
function j3(...i) {
  return (l) => {
    let r = !1;
    const o = i.map((c) => {
      const h = Cg(c, l);
      return (!r && typeof h == 'function' && (r = !0), h);
    });
    if (r)
      return () => {
        for (let c = 0; c < o.length; c++) {
          const h = o[c];
          typeof h == 'function' ? h() : Cg(i[c], null);
        }
      };
  };
}
function M3(...i) {
  return B.useCallback(j3(...i), i);
}
class D3 extends B.Component {
  getSnapshotBeforeUpdate(l) {
    const r = this.props.childRef.current;
    if (co(r) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const o = r.offsetParent,
        c = (co(o) && o.offsetWidth) || 0,
        h = (co(o) && o.offsetHeight) || 0,
        d = getComputedStyle(r),
        p = this.props.sizeRef.current;
      ((p.height = parseFloat(d.height)),
        (p.width = parseFloat(d.width)),
        (p.top = r.offsetTop),
        (p.left = r.offsetLeft),
        (p.right = c - p.width - p.left),
        (p.bottom = h - p.height - p.top),
        (p.direction = d.direction));
    }
    return null;
  }
  componentDidUpdate() {}
  render() {
    return this.props.children;
  }
}
function O3({ children: i, isPresent: l, anchorX: r, anchorY: o, root: c, pop: h }) {
  var S;
  const d = B.useId(),
    p = B.useRef(null),
    b = B.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: x } = B.useContext(Uo),
    g =
      h !== !1
        ? (((S = i.props) == null ? void 0 : S.ref) ?? (i == null ? void 0 : i.ref))
        : void 0,
    y = M3(p, g);
  return (
    B.useInsertionEffect(() => {
      const { width: w, height: E, top: z, left: R, right: V, bottom: q, direction: Y } = b.current;
      if (l || h === !1 || !p.current || !w || !E) return;
      const G = Y === 'rtl',
        Z = r === 'left' ? (G ? `right: ${V}` : `left: ${R}`) : G ? `left: ${R}` : `right: ${V}`,
        K = o === 'bottom' ? `bottom: ${q}` : `top: ${z}`;
      p.current.dataset.motionPopId = d;
      const X = document.createElement('style');
      x && (X.nonce = x);
      const U = c ?? document.head;
      return (
        U.appendChild(X),
        X.sheet &&
          X.sheet.insertRule(`
          [data-motion-pop-id="${d}"] {
            position: absolute !important;
            width: ${w}px !important;
            height: ${E}px !important;
            ${Z}px !important;
            ${K}px !important;
          }
        `),
        () => {
          var F;
          ((F = p.current) == null || F.removeAttribute('data-motion-pop-id'),
            U.contains(X) && U.removeChild(X));
        }
      );
    }, [l]),
    m.jsx(D3, {
      isPresent: l,
      childRef: p,
      sizeRef: b,
      pop: h,
      children: h === !1 ? i : B.cloneElement(i, { ref: y }),
    })
  );
}
const R3 = ({
  children: i,
  initial: l,
  isPresent: r,
  onExitComplete: o,
  custom: c,
  presenceAffectsLayout: h,
  mode: d,
  anchorX: p,
  anchorY: b,
  root: x,
}) => {
  const g = hi(z3),
    y = B.useId(),
    S = B.useRef(r),
    w = B.useRef(o);
  Do(() => {
    ((S.current = r), (w.current = o));
  });
  let E = !0,
    z = B.useMemo(
      () => (
        (E = !1),
        {
          id: y,
          initial: l,
          isPresent: r,
          custom: c,
          onExitComplete: (R) => {
            g.set(R, !0);
            for (const V of g.values()) if (!V) return;
            o && o();
          },
          register: (R) => (
            g.set(R, !1),
            () => {
              var V;
              (g.delete(R), !S.current && !g.size && ((V = w.current) == null || V.call(w)));
            }
          ),
        }
      ),
      [r, g, o]
    );
  return (
    h && E && (z = { ...z }),
    B.useMemo(() => {
      g.forEach((R, V) => g.set(V, !1));
    }, [r]),
    B.useEffect(() => {
      !r && !g.size && o && o();
    }, [r]),
    (i = m.jsx(O3, {
      pop: d === 'popLayout',
      isPresent: r,
      anchorX: p,
      anchorY: b,
      root: x,
      children: i,
    })),
    m.jsx(Oo.Provider, { value: z, children: i })
  );
};
function z3() {
  return new Map();
}
function v1(i = !0) {
  const l = B.useContext(Oo);
  if (l === null) return [!0, null];
  const { isPresent: r, onExitComplete: o, register: c } = l,
    h = B.useId();
  B.useEffect(() => {
    if (i) return c(h);
  }, [i]);
  const d = B.useCallback(() => i && o && o(h), [h, o, i]);
  return !r && o ? [!1, d] : [!0];
}
const io = (i) => i.key || '';
function jg(i) {
  const l = [];
  return (
    B.Children.forEach(i, (r) => {
      B.isValidElement(r) && l.push(r);
    }),
    l
  );
}
const Xd = ({
    children: i,
    custom: l,
    initial: r = !0,
    onExitComplete: o,
    presenceAffectsLayout: c = !0,
    mode: h = 'sync',
    propagate: d = !1,
    anchorX: p = 'left',
    anchorY: b = 'top',
    root: x,
  }) => {
    const [g, y] = v1(d),
      S = B.useMemo(() => jg(i), [i]),
      w = d && !g ? [] : S.map(io),
      E = B.useRef(!0),
      z = B.useRef(S),
      R = hi(() => new Map()),
      V = B.useRef(new Set()),
      [q, Y] = B.useState(S),
      [G, Z] = B.useState(S);
    Do(() => {
      ((E.current = !1), (z.current = S));
      for (let U = 0; U < G.length; U++) {
        const F = io(G[U]);
        w.includes(F) ? (R.delete(F), V.current.delete(F)) : R.get(F) !== !0 && R.set(F, !1);
      }
    }, [G, w.length, w.join('-')]);
    const K = [];
    if (S !== q) {
      let U = [...S];
      for (let F = 0; F < G.length; F++) {
        const P = G[F],
          mt = io(P);
        w.includes(mt) || (U.splice(F, 0, P), K.push(P));
      }
      return (h === 'wait' && K.length && (U = K), Z(jg(U)), Y(S), null);
    }
    const { forceRender: X } = B.useContext(xd);
    return m.jsx(m.Fragment, {
      children: G.map((U) => {
        const F = io(U),
          P = d && !g ? !1 : S === G || w.includes(F),
          mt = () => {
            if (V.current.has(F)) return;
            if (R.has(F)) (V.current.add(F), R.set(F, !0));
            else return;
            let bt = !0;
            (R.forEach((Jt) => {
              Jt || (bt = !1);
            }),
              bt && (X == null || X(), Z(z.current), d && (y == null || y()), o && o()));
          };
        return m.jsx(
          R3,
          {
            isPresent: P,
            initial: !E.current || r ? void 0 : !1,
            custom: l,
            presenceAffectsLayout: c,
            mode: h,
            root: x,
            onExitComplete: P ? void 0 : mt,
            anchorX: p,
            anchorY: b,
            children: U,
          },
          F
        );
      }),
    });
  },
  x1 = B.createContext({ strict: !1 }),
  Mg = {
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
let Dg = !1;
function _3() {
  if (Dg) return;
  const i = {};
  for (const l in Mg) i[l] = { isEnabled: (r) => Mg[l].some((o) => !!r[o]) };
  (Pv(i), (Dg = !0));
}
function b1() {
  return (_3(), vw());
}
function V3(i) {
  const l = b1();
  for (const r in i) l[r] = { ...l[r], ...i[r] };
  Pv(l);
}
const U3 = new Set([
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
function Co(i) {
  return (
    i.startsWith('while') ||
    (i.startsWith('drag') && i !== 'draggable') ||
    i.startsWith('layout') ||
    i.startsWith('onTap') ||
    i.startsWith('onPan') ||
    i.startsWith('onLayout') ||
    U3.has(i)
  );
}
let S1 = (i) => !Co(i);
function B3(i) {
  typeof i == 'function' && (S1 = (l) => (l.startsWith('on') ? !Co(l) : i(l)));
}
try {
  B3(require('@emotion/is-prop-valid').default);
} catch {}
function L3(i, l, r) {
  const o = {};
  for (const c in i)
    (c === 'values' && typeof i.values == 'object') ||
      de(i[c]) ||
      ((S1(c) ||
        (r === !0 && Co(c)) ||
        (!l && !Co(c)) ||
        (i.draggable && c.startsWith('onDrag'))) &&
        (o[c] = i[c]));
  return o;
}
const Bo = B.createContext({});
function H3(i, l) {
  if (Vo(i)) {
    const { initial: r, animate: o } = i;
    return { initial: r === !1 || Ss(r) ? r : void 0, animate: Ss(o) ? o : void 0 };
  }
  return i.inherit !== !1 ? l : {};
}
function Y3(i) {
  const { initial: l, animate: r } = H3(i, B.useContext(Bo));
  return B.useMemo(() => ({ initial: l, animate: r }), [Og(l), Og(r)]);
}
function Og(i) {
  return Array.isArray(i) ? i.join(' ') : i;
}
const kd = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function T1(i, l, r) {
  for (const o in l) !de(l[o]) && !n1(o, r) && (i[o] = l[o]);
}
function q3({ transformTemplate: i }, l) {
  return B.useMemo(() => {
    const r = kd();
    return (qd(r, l, i), Object.assign({}, r.vars, r.style));
  }, [l]);
}
function G3(i, l) {
  const r = i.style || {},
    o = {};
  return (T1(o, r, i), Object.assign(o, q3(i, l)), o);
}
function X3(i, l) {
  const r = {},
    o = G3(i, l);
  return (
    i.drag &&
      i.dragListener !== !1 &&
      ((r.draggable = !1),
      (o.userSelect = o.WebkitUserSelect = o.WebkitTouchCallout = 'none'),
      (o.touchAction = i.drag === !0 ? 'none' : `pan-${i.drag === 'x' ? 'y' : 'x'}`)),
    i.tabIndex === void 0 && (i.onTap || i.onTapStart || i.whileTap) && (r.tabIndex = 0),
    (r.style = o),
    r
  );
}
const w1 = () => ({ ...kd(), attrs: {} });
function k3(i, l, r, o) {
  const c = B.useMemo(() => {
    const h = w1();
    return (a1(h, l, l1(o), i.transformTemplate, i.style), { ...h.attrs, style: { ...h.style } });
  }, [l]);
  if (i.style) {
    const h = {};
    (T1(h, i.style, i), (c.style = { ...h, ...c.style }));
  }
  return c;
}
const Q3 = [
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
function Qd(i) {
  return typeof i != 'string' || i.includes('-') ? !1 : !!(Q3.indexOf(i) > -1 || /[A-Z]/u.test(i));
}
function Z3(i, l, r, { latestValues: o }, c, h = !1, d) {
  const b = ((d ?? Qd(i)) ? k3 : X3)(l, o, c, i),
    x = L3(l, typeof i == 'string', h),
    g = i !== B.Fragment ? { ...x, ...b, ref: r } : {},
    { children: y } = l,
    S = B.useMemo(() => (de(y) ? y.get() : y), [y]);
  return B.createElement(i, { ...g, children: S });
}
function K3({ scrapeMotionValuesFromProps: i, createRenderState: l }, r, o, c) {
  return { latestValues: J3(r, o, c, i), renderState: l() };
}
function J3(i, l, r, o) {
  const c = {},
    h = o(i, {});
  for (const S in h) c[S] = yo(h[S]);
  let { initial: d, animate: p } = i;
  const b = Vo(i),
    x = Kv(i);
  l &&
    x &&
    !b &&
    i.inherit !== !1 &&
    (d === void 0 && (d = l.initial), p === void 0 && (p = l.animate));
  let g = r ? r.initial === !1 : !1;
  g = g || d === !1;
  const y = g ? p : d;
  if (y && typeof y != 'boolean' && !_o(y)) {
    const S = Array.isArray(y) ? y : [y];
    for (let w = 0; w < S.length; w++) {
      const E = zd(i, S[w]);
      if (E) {
        const { transitionEnd: z, transition: R, ...V } = E;
        for (const q in V) {
          let Y = V[q];
          if (Array.isArray(Y)) {
            const G = g ? Y.length - 1 : 0;
            Y = Y[G];
          }
          Y !== null && (c[q] = Y);
        }
        for (const q in z) c[q] = z[q];
      }
    }
  }
  return c;
}
const N1 = (i) => (l, r) => {
    const o = B.useContext(Bo),
      c = B.useContext(Oo),
      h = () => K3(i, l, o, c);
    return r ? h() : hi(h);
  },
  P3 = N1({ scrapeMotionValuesFromProps: Gd, createRenderState: kd }),
  F3 = N1({ scrapeMotionValuesFromProps: s1, createRenderState: w1 }),
  $3 = Symbol.for('motionComponentSymbol');
function I3(i, l, r) {
  const o = B.useRef(r);
  B.useInsertionEffect(() => {
    o.current = r;
  });
  const c = B.useRef(null);
  return B.useCallback(
    (h) => {
      var p;
      (h && ((p = i.onMount) == null || p.call(i, h)), l && (h ? l.mount(h) : l.unmount()));
      const d = o.current;
      if (typeof d == 'function')
        if (h) {
          const b = d(h);
          typeof b == 'function' && (c.current = b);
        } else c.current ? (c.current(), (c.current = null)) : d(h);
      else d && (d.current = h);
    },
    [l]
  );
}
const E1 = B.createContext({});
function il(i) {
  return i && typeof i == 'object' && Object.prototype.hasOwnProperty.call(i, 'current');
}
function W3(i, l, r, o, c, h) {
  var Y, G;
  const { visualElement: d } = B.useContext(Bo),
    p = B.useContext(x1),
    b = B.useContext(Oo),
    x = B.useContext(Uo),
    g = x.reducedMotion,
    y = x.skipAnimations,
    S = B.useRef(null),
    w = B.useRef(!1);
  ((o = o || p.renderer),
    !S.current &&
      o &&
      ((S.current = o(i, {
        visualState: l,
        parent: d,
        props: r,
        presenceContext: b,
        blockInitialAnimation: b ? b.initial === !1 : !1,
        reducedMotionConfig: g,
        skipAnimations: y,
        isSVG: h,
      })),
      w.current && S.current && (S.current.manuallyAnimateOnMount = !0)));
  const E = S.current,
    z = B.useContext(E1);
  E && !E.projection && c && (E.type === 'html' || E.type === 'svg') && t5(S.current, r, c, z);
  const R = B.useRef(!1);
  B.useInsertionEffect(() => {
    E && R.current && E.update(r, b);
  });
  const V = r[Vv],
    q = B.useRef(
      !!V &&
        typeof window < 'u' &&
        !((Y = window.MotionHandoffIsComplete) != null && Y.call(window, V)) &&
        ((G = window.MotionHasOptimisedAnimation) == null ? void 0 : G.call(window, V))
    );
  return (
    Do(() => {
      ((w.current = !0),
        E &&
          ((R.current = !0),
          (window.MotionIsMounted = !0),
          E.updateFeatures(),
          E.scheduleRenderMicrotask(),
          q.current && E.animationState && E.animationState.animateChanges()));
    }),
    B.useEffect(() => {
      E &&
        (!q.current && E.animationState && E.animationState.animateChanges(),
        q.current &&
          (queueMicrotask(() => {
            var Z;
            (Z = window.MotionHandoffMarkAsComplete) == null || Z.call(window, V);
          }),
          (q.current = !1)),
        (E.enteringChildren = void 0));
    }),
    E
  );
}
function t5(i, l, r, o) {
  const {
    layoutId: c,
    layout: h,
    drag: d,
    dragConstraints: p,
    layoutScroll: b,
    layoutRoot: x,
    layoutAnchor: g,
    layoutCrossfade: y,
  } = l;
  ((i.projection = new r(i.latestValues, l['data-framer-portal-id'] ? void 0 : A1(i.parent))),
    i.projection.setOptions({
      layoutId: c,
      layout: h,
      alwaysMeasureLayout: !!d || (p && il(p)),
      visualElement: i,
      animationType: typeof h == 'string' ? h : 'both',
      initialPromotionConfig: o,
      crossfade: y,
      layoutScroll: b,
      layoutRoot: x,
      layoutAnchor: g,
    }));
}
function A1(i) {
  if (i) return i.options.allowProjection !== !1 ? i.projection : A1(i.parent);
}
function Bf(i, { forwardMotionProps: l = !1, type: r } = {}, o, c) {
  o && V3(o);
  const h = r ? r === 'svg' : Qd(i),
    d = h ? F3 : P3;
  function p(x, g) {
    let y;
    const S = { ...B.useContext(Uo), ...x, layoutId: e5(x) },
      { isStatic: w } = S,
      E = Y3(x),
      z = d(x, w);
    if (!w && typeof window < 'u') {
      n5();
      const R = a5(S);
      ((y = R.MeasureLayout), (E.visualElement = W3(i, z, S, c, R.ProjectionNode, h)));
    }
    return m.jsxs(Bo.Provider, {
      value: E,
      children: [
        y && E.visualElement ? m.jsx(y, { visualElement: E.visualElement, ...S }) : null,
        Z3(i, x, I3(z, E.visualElement, g), z, w, l, h),
      ],
    });
  }
  p.displayName = `motion.${typeof i == 'string' ? i : `create(${i.displayName ?? i.name ?? ''})`}`;
  const b = B.forwardRef(p);
  return ((b[$3] = i), b);
}
function e5({ layoutId: i }) {
  const l = B.useContext(xd).id;
  return l && i !== void 0 ? l + '-' + i : i;
}
function n5(i, l) {
  B.useContext(x1).strict;
}
function a5(i) {
  const l = b1(),
    { drag: r, layout: o } = l;
  if (!r && !o) return {};
  const c = { ...r, ...o };
  return {
    MeasureLayout:
      (r != null && r.isEnabled(i)) || (o != null && o.isEnabled(i)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function i5(i, l) {
  if (typeof Proxy > 'u') return Bf;
  const r = new Map(),
    o = (h, d) => Bf(h, d, i, l),
    c = (h, d) => o(h, d);
  return new Proxy(c, {
    get: (h, d) => (d === 'create' ? o : (r.has(d) || r.set(d, Bf(d, void 0, i, l)), r.get(d))),
  });
}
const l5 = (i, l) =>
  (l.isSVG ?? Qd(i)) ? new Vw(l) : new Mw(l, { allowProjection: i !== B.Fragment });
class s5 extends Va {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = Yw(l)));
  }
  updateAnimationControlsSubscription() {
    const { animate: l } = this.node.getProps();
    _o(l) && (this.unmountControls = l.subscribe(this.node));
  }
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    const { animate: l } = this.node.getProps(),
      { animate: r } = this.node.prevProps || {};
    l !== r && this.updateAnimationControlsSubscription();
  }
  unmount() {
    var l;
    (this.node.animationState.reset(), (l = this.unmountControls) == null || l.call(this));
  }
}
let u5 = 0;
class o5 extends Va {
  constructor() {
    (super(...arguments), (this.id = u5++), (this.isExitComplete = !1));
  }
  update() {
    var h;
    if (!this.node.presenceContext) return;
    const { isPresent: l, onExitComplete: r } = this.node.presenceContext,
      { isPresent: o } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || l === o) return;
    if (l && o === !1) {
      if (this.isExitComplete) {
        const { initial: d, custom: p } = this.node.getProps();
        if (typeof d == 'string' || (typeof d == 'object' && d !== null && !Array.isArray(d))) {
          const b = fi(this.node, d, p);
          if (b) {
            const { transition: x, transitionEnd: g, ...y } = b;
            for (const S in y) (h = this.node.getValue(S)) == null || h.jump(y[S]);
          }
        }
        (this.node.animationState.reset(), this.node.animationState.animateChanges());
      } else this.node.animationState.setActive('exit', !1);
      this.isExitComplete = !1;
      return;
    }
    const c = this.node.animationState.setActive('exit', !l);
    r &&
      !l &&
      c.then(() => {
        ((this.isExitComplete = !0), r(this.id));
      });
  }
  mount() {
    const { register: l, onExitComplete: r } = this.node.presenceContext || {};
    (r && r(this.id), l && (this.unmount = l(this.id)));
  }
  unmount() {}
}
const r5 = { animation: { Feature: s5 }, exit: { Feature: o5 } };
function Cs(i) {
  return { point: { x: i.pageX, y: i.pageY } };
}
const c5 = (i) => (l) => Bd(l) && i(l, Cs(l));
function ys(i, l, r, o) {
  return Ts(i, l, c5(r), o);
}
const C1 = ({ current: i }) => (i ? i.ownerDocument.defaultView : null),
  Rg = (i, l) => Math.abs(i - l);
function f5(i, l) {
  const r = Rg(i.x, l.x),
    o = Rg(i.y, l.y);
  return Math.sqrt(r ** 2 + o ** 2);
}
const zg = new Set(['auto', 'scroll']);
class j1 {
  constructor(
    l,
    r,
    {
      transformPagePoint: o,
      contextWindow: c = window,
      dragSnapToOrigin: h = !1,
      distanceThreshold: d = 3,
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
      (this.onElementScroll = (E) => {
        this.handleScroll(E.target);
      }),
      (this.onWindowScroll = () => {
        this.handleScroll(window);
      }),
      (this.updatePoint = () => {
        if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
        this.lastRawMoveEventInfo &&
          (this.lastMoveEventInfo = lo(this.lastRawMoveEventInfo, this.transformPagePoint));
        const E = Lf(this.lastMoveEventInfo, this.history),
          z = this.startEvent !== null,
          R = f5(E.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!z && !R) return;
        const { point: V } = E,
          { timestamp: q } = we;
        this.history.push({ ...V, timestamp: q });
        const { onStart: Y, onMove: G } = this.handlers;
        (z || (Y && Y(this.lastMoveEvent, E), (this.startEvent = this.lastMoveEvent)),
          G && G(this.lastMoveEvent, E));
      }),
      (this.handlePointerMove = (E, z) => {
        ((this.lastMoveEvent = E),
          (this.lastRawMoveEventInfo = z),
          (this.lastMoveEventInfo = lo(z, this.transformPagePoint)),
          Lt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (E, z) => {
        this.end();
        const { onEnd: R, onSessionEnd: V, resumeAnimation: q } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && q && q(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const Y = Lf(
          E.type === 'pointercancel' ? this.lastMoveEventInfo : lo(z, this.transformPagePoint),
          this.history
        );
        (this.startEvent && R && R(E, Y), V && V(E, Y));
      }),
      !Bd(l))
    )
      return;
    ((this.dragSnapToOrigin = h),
      (this.handlers = r),
      (this.transformPagePoint = o),
      (this.distanceThreshold = d),
      (this.contextWindow = c || window));
    const b = Cs(l),
      x = lo(b, this.transformPagePoint),
      { point: g } = x,
      { timestamp: y } = we;
    this.history = [{ ...g, timestamp: y }];
    const { onSessionStart: S } = r;
    S && S(l, Lf(x, this.history));
    const w = { passive: !0, capture: !0 };
    ((this.removeListeners = Ns(
      ys(this.contextWindow, 'pointermove', this.handlePointerMove, w),
      ys(this.contextWindow, 'pointerup', this.handlePointerUp, w),
      ys(this.contextWindow, 'pointercancel', this.handlePointerUp, w)
    )),
      p && this.startScrollTracking(p));
  }
  startScrollTracking(l) {
    let r = l.parentElement;
    for (; r;) {
      const o = getComputedStyle(r);
      ((zg.has(o.overflowX) || zg.has(o.overflowY)) &&
        this.scrollPositions.set(r, { x: r.scrollLeft, y: r.scrollTop }),
        (r = r.parentElement));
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
    const r = this.scrollPositions.get(l);
    if (!r) return;
    const o = l === window,
      c = o ? { x: window.scrollX, y: window.scrollY } : { x: l.scrollLeft, y: l.scrollTop },
      h = { x: c.x - r.x, y: c.y - r.y };
    (h.x === 0 && h.y === 0) ||
      (o
        ? this.lastMoveEventInfo &&
          ((this.lastMoveEventInfo.point.x += h.x), (this.lastMoveEventInfo.point.y += h.y))
        : this.history.length > 0 && ((this.history[0].x -= h.x), (this.history[0].y -= h.y)),
      this.scrollPositions.set(l, c),
      Lt.update(this.updatePoint, !0));
  }
  updateHandlers(l) {
    this.handlers = l;
  }
  end() {
    (this.removeListeners && this.removeListeners(),
      this.removeScrollListeners && this.removeScrollListeners(),
      this.scrollPositions.clear(),
      aa(this.updatePoint));
  }
}
function lo(i, l) {
  return l ? { point: l(i.point) } : i;
}
function _g(i, l) {
  return { x: i.x - l.x, y: i.y - l.y };
}
function Lf({ point: i }, l) {
  return { point: i, delta: _g(i, M1(l)), offset: _g(i, d5(l)), velocity: h5(l, 0.1) };
}
function d5(i) {
  return i[0];
}
function M1(i) {
  return i[i.length - 1];
}
function h5(i, l) {
  if (i.length < 2) return { x: 0, y: 0 };
  let r = i.length - 1,
    o = null;
  const c = M1(i);
  for (; r >= 0 && ((o = i[r]), !(c.timestamp - o.timestamp > Ie(l)));) r--;
  if (!o) return { x: 0, y: 0 };
  o === i[0] && i.length > 2 && c.timestamp - o.timestamp > Ie(l) * 2 && (o = i[1]);
  const h = cn(c.timestamp - o.timestamp);
  if (h === 0) return { x: 0, y: 0 };
  const d = { x: (c.x - o.x) / h, y: (c.y - o.y) / h };
  return (d.x === 1 / 0 && (d.x = 0), d.y === 1 / 0 && (d.y = 0), d);
}
function m5(i, { min: l, max: r }, o) {
  return (
    l !== void 0 && i < l
      ? (i = o ? Bt(l, i, o.min) : Math.max(i, l))
      : r !== void 0 && i > r && (i = o ? Bt(r, i, o.max) : Math.min(i, r)),
    i
  );
}
function Vg(i, l, r) {
  return {
    min: l !== void 0 ? i.min + l : void 0,
    max: r !== void 0 ? i.max + r - (i.max - i.min) : void 0,
  };
}
function p5(i, { top: l, left: r, bottom: o, right: c }) {
  return { x: Vg(i.x, r, c), y: Vg(i.y, l, o) };
}
function Ug(i, l) {
  let r = l.min - i.min,
    o = l.max - i.max;
  return (l.max - l.min < i.max - i.min && ([r, o] = [o, r]), { min: r, max: o });
}
function y5(i, l) {
  return { x: Ug(i.x, l.x), y: Ug(i.y, l.y) };
}
function g5(i, l) {
  let r = 0.5;
  const o = Re(i),
    c = Re(l);
  return (
    c > o ? (r = xs(l.min, l.max - o, i.min)) : o > c && (r = xs(i.min, i.max - c, l.min)),
    Bn(0, 1, r)
  );
}
function v5(i, l) {
  const r = {};
  return (
    l.min !== void 0 && (r.min = l.min - i.min),
    l.max !== void 0 && (r.max = l.max - i.min),
    r
  );
}
const fd = 0.35;
function x5(i = fd) {
  return (
    i === !1 ? (i = 0) : i === !0 && (i = fd),
    { x: Bg(i, 'left', 'right'), y: Bg(i, 'top', 'bottom') }
  );
}
function Bg(i, l, r) {
  return { min: Lg(i, l), max: Lg(i, r) };
}
function Lg(i, l) {
  return typeof i == 'number' ? i : i[l] || 0;
}
const b5 = new WeakMap();
class S5 {
  constructor(l) {
    ((this.openDragLock = null),
      (this.isDragging = !1),
      (this.currentDirection = null),
      (this.originPoint = { x: 0, y: 0 }),
      (this.constraints = !1),
      (this.hasMutatedConstraints = !1),
      (this.elastic = le()),
      (this.latestPointerEvent = null),
      (this.latestPanInfo = null),
      (this.visualElement = l));
  }
  start(l, { snapToCursor: r = !1, distanceThreshold: o } = {}) {
    const { presenceContext: c } = this.visualElement;
    if (c && c.isPresent === !1) return;
    const h = (y) => {
        (r && this.snapToCursor(Cs(y).point), this.stopAnimation());
      },
      d = (y, S) => {
        const { drag: w, dragPropagation: E, onDragStart: z } = this.getProps();
        if (
          w &&
          !E &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = KT(w)),
          !this.openDragLock)
        )
          return;
        ((this.latestPointerEvent = y),
          (this.latestPanInfo = S),
          (this.isDragging = !0),
          (this.currentDirection = null),
          this.resolveConstraints(),
          this.visualElement.projection &&
            ((this.visualElement.projection.isAnimationBlocked = !0),
            (this.visualElement.projection.target = void 0)),
          _n((V) => {
            let q = this.getAxisMotionValue(V).get() || 0;
            if (Un.test(q)) {
              const { projection: Y } = this.visualElement;
              if (Y && Y.layout) {
                const G = Y.layout.layoutBox[V];
                G && (q = Re(G) * (parseFloat(q) / 100));
              }
            }
            this.originPoint[V] = q;
          }),
          z && Lt.update(() => z(y, S), !1, !0),
          ed(this.visualElement, 'transform'));
        const { animationState: R } = this.visualElement;
        R && R.setActive('whileDrag', !0);
      },
      p = (y, S) => {
        ((this.latestPointerEvent = y), (this.latestPanInfo = S));
        const {
          dragPropagation: w,
          dragDirectionLock: E,
          onDirectionLock: z,
          onDrag: R,
        } = this.getProps();
        if (!w && !this.openDragLock) return;
        const { offset: V } = S;
        if (E && this.currentDirection === null) {
          ((this.currentDirection = w5(V)),
            this.currentDirection !== null && z && z(this.currentDirection));
          return;
        }
        (this.updateAxis('x', S.point, V),
          this.updateAxis('y', S.point, V),
          this.visualElement.render(),
          R && Lt.update(() => R(y, S), !1, !0));
      },
      b = (y, S) => {
        ((this.latestPointerEvent = y),
          (this.latestPanInfo = S),
          this.stop(y, S),
          (this.latestPointerEvent = null),
          (this.latestPanInfo = null));
      },
      x = () => {
        const { dragSnapToOrigin: y } = this.getProps();
        (y || this.constraints) && this.startAnimation({ x: 0, y: 0 });
      },
      { dragSnapToOrigin: g } = this.getProps();
    this.panSession = new j1(
      l,
      { onSessionStart: h, onStart: d, onMove: p, onSessionEnd: b, resumeAnimation: x },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: g,
        distanceThreshold: o,
        contextWindow: C1(this.visualElement),
        element: this.visualElement.current,
      }
    );
  }
  stop(l, r) {
    const o = l || this.latestPointerEvent,
      c = r || this.latestPanInfo,
      h = this.isDragging;
    if ((this.cancel(), !h || !c || !o)) return;
    const { velocity: d } = c;
    this.startAnimation(d);
    const { onDragEnd: p } = this.getProps();
    p && Lt.postRender(() => p(o, c));
  }
  cancel() {
    this.isDragging = !1;
    const { projection: l, animationState: r } = this.visualElement;
    (l && (l.isAnimationBlocked = !1), this.endPanSession());
    const { dragPropagation: o } = this.getProps();
    (!o && this.openDragLock && (this.openDragLock(), (this.openDragLock = null)),
      r && r.setActive('whileDrag', !1));
  }
  endPanSession() {
    (this.panSession && this.panSession.end(), (this.panSession = void 0));
  }
  updateAxis(l, r, o) {
    const { drag: c } = this.getProps();
    if (!o || !so(l, c, this.currentDirection)) return;
    const h = this.getAxisMotionValue(l);
    let d = this.originPoint[l] + o[l];
    (this.constraints && this.constraints[l] && (d = m5(d, this.constraints[l], this.elastic[l])),
      h.set(d));
  }
  resolveConstraints() {
    var h;
    const { dragConstraints: l, dragElastic: r } = this.getProps(),
      o =
        this.visualElement.projection && !this.visualElement.projection.layout
          ? this.visualElement.projection.measure(!1)
          : (h = this.visualElement.projection) == null
            ? void 0
            : h.layout,
      c = this.constraints;
    (l && il(l)
      ? this.constraints || (this.constraints = this.resolveRefConstraints())
      : l && o
        ? (this.constraints = p5(o.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = x5(r)),
      c !== this.constraints &&
        !il(l) &&
        o &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        _n((d) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(d) &&
            (this.constraints[d] = v5(o.layoutBox[d], this.constraints[d]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: r } = this.getProps();
    if (!l || !il(l)) return !1;
    const o = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const h = ww(o, c.root, this.visualElement.getTransformPagePoint());
    let d = y5(c.layout.layoutBox, h);
    if (r) {
      const p = r(bw(d));
      ((this.hasMutatedConstraints = !!p), p && (d = $v(p)));
    }
    return d;
  }
  startAnimation(l) {
    const {
        drag: r,
        dragMomentum: o,
        dragElastic: c,
        dragTransition: h,
        dragSnapToOrigin: d,
        onDragTransitionEnd: p,
      } = this.getProps(),
      b = this.constraints || {},
      x = _n((g) => {
        if (!so(g, r, this.currentDirection)) return;
        let y = (b && b[g]) || {};
        (d === !0 || d === g) && (y = { min: 0, max: 0 });
        const S = c ? 200 : 1e6,
          w = c ? 40 : 1e7,
          E = {
            type: 'inertia',
            velocity: o ? l[g] : 0,
            bounceStiffness: S,
            bounceDamping: w,
            timeConstant: 750,
            restDelta: 1,
            restSpeed: 10,
            ...h,
            ...y,
          };
        return this.startAxisValueAnimation(g, E);
      });
    return Promise.all(x).then(p);
  }
  startAxisValueAnimation(l, r) {
    const o = this.getAxisMotionValue(l);
    return (ed(this.visualElement, l), o.start(Rd(l, o, 0, r, this.visualElement, !1)));
  }
  stopAnimation() {
    _n((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const r = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[r];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    _n((r) => {
      const { drag: o } = this.getProps();
      if (!so(r, o, this.currentDirection)) return;
      const { projection: c } = this.visualElement,
        h = this.getAxisMotionValue(r);
      if (c && c.layout) {
        const { min: d, max: p } = c.layout.layoutBox[r],
          b = h.get() || 0;
        h.set(l[r] - Bt(d, p, 0.5) + b);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: l, dragConstraints: r } = this.getProps(),
      { projection: o } = this.visualElement;
    if (!il(r) || !o || !this.constraints) return;
    this.stopAnimation();
    const c = { x: 0, y: 0 };
    _n((d) => {
      const p = this.getAxisMotionValue(d);
      if (p && this.constraints !== !1) {
        const b = p.get();
        c[d] = g5({ min: b, max: b }, this.constraints[d]);
      }
    });
    const { transformTemplate: h } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = h ? h({}, '') : 'none'),
      o.root && o.root.updateScroll(),
      o.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      _n((d) => {
        if (!so(d, l, null)) return;
        const p = this.getAxisMotionValue(d),
          { min: b, max: x } = this.constraints[d];
        p.set(Bt(b, x, c[d]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    b5.set(this.visualElement, this);
    const l = this.visualElement.current,
      r = ys(l, 'pointerdown', (x) => {
        const { drag: g, dragListener: y = !0 } = this.getProps(),
          S = x.target,
          w = S !== l && WT(S);
        g && y && !w && this.start(x);
      });
    let o;
    const c = () => {
        const { dragConstraints: x } = this.getProps();
        il(x) &&
          x.current &&
          ((this.constraints = this.resolveRefConstraints()),
          o || (o = T5(l, x.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: h } = this.visualElement,
      d = h.addEventListener('measure', c);
    (h && !h.layout && (h.root && h.root.updateScroll(), h.updateLayout()), Lt.read(c));
    const p = Ts(window, 'resize', () => this.scalePositionWithinConstraints()),
      b = h.addEventListener('didUpdate', ({ delta: x, hasLayoutChanged: g }) => {
        this.isDragging &&
          g &&
          (_n((y) => {
            const S = this.getAxisMotionValue(y);
            S && ((this.originPoint[y] += x[y].translate), S.set(S.get() + x[y].translate));
          }),
          this.visualElement.render());
      });
    return () => {
      (p(), r(), d(), b && b(), o && o());
    };
  }
  getProps() {
    const l = this.visualElement.getProps(),
      {
        drag: r = !1,
        dragDirectionLock: o = !1,
        dragPropagation: c = !1,
        dragConstraints: h = !1,
        dragElastic: d = fd,
        dragMomentum: p = !0,
      } = l;
    return {
      ...l,
      drag: r,
      dragDirectionLock: o,
      dragPropagation: c,
      dragConstraints: h,
      dragElastic: d,
      dragMomentum: p,
    };
  }
}
function Hg(i) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    i();
  };
}
function T5(i, l, r) {
  const o = Zy(i, Hg(r)),
    c = Zy(l, Hg(r));
  return () => {
    (o(), c());
  };
}
function so(i, l, r) {
  return (l === !0 || l === i) && (r === null || r === i);
}
function w5(i, l = 10) {
  let r = null;
  return (Math.abs(i.y) > l ? (r = 'y') : Math.abs(i.x) > l && (r = 'x'), r);
}
class N5 extends Va {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = dn),
      (this.removeListeners = dn),
      (this.controls = new S5(l)));
  }
  mount() {
    const { dragControls: l } = this.node.getProps();
    (l && (this.removeGroupControls = l.subscribe(this.controls)),
      (this.removeListeners = this.controls.addListeners() || dn));
  }
  update() {
    const { dragControls: l } = this.node.getProps(),
      { dragControls: r } = this.node.prevProps || {};
    l !== r &&
      (this.removeGroupControls(), l && (this.removeGroupControls = l.subscribe(this.controls)));
  }
  unmount() {
    (this.removeGroupControls(),
      this.removeListeners(),
      this.controls.isDragging || this.controls.endPanSession());
  }
}
const Hf = (i) => (l, r) => {
  i && Lt.update(() => i(l, r), !1, !0);
};
class E5 extends Va {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = dn));
  }
  onPointerDown(l) {
    this.session = new j1(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: C1(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: r, onPan: o, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: Hf(l),
      onStart: Hf(r),
      onMove: Hf(o),
      onEnd: (h, d) => {
        (delete this.session, c && Lt.postRender(() => c(h, d)));
      },
    };
  }
  mount() {
    this.removePointerDownListener = ys(this.node.current, 'pointerdown', (l) =>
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
let Yf = !1;
class A5 extends B.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: r, switchLayoutGroup: o, layoutId: c } = this.props,
      { projection: h } = l;
    (h &&
      (r.group && r.group.add(h),
      o && o.register && c && o.register(h),
      Yf && h.root.didUpdate(),
      h.addEventListener('animationComplete', () => {
        this.safeToRemove();
      }),
      h.setOptions({
        ...h.options,
        layoutDependency: this.props.layoutDependency,
        onExitComplete: () => this.safeToRemove(),
      })),
      (go.hasEverUpdated = !0));
  }
  getSnapshotBeforeUpdate(l) {
    const { layoutDependency: r, visualElement: o, drag: c, isPresent: h } = this.props,
      { projection: d } = o;
    return (
      d &&
        ((d.isPresent = h),
        l.layoutDependency !== r && d.setOptions({ ...d.options, layoutDependency: r }),
        (Yf = !0),
        c || l.layoutDependency !== r || r === void 0 || l.isPresent !== h
          ? d.willUpdate()
          : this.safeToRemove(),
        l.isPresent !== h &&
          (h
            ? d.promote()
            : d.relegate() ||
              Lt.postRender(() => {
                const p = d.getStack();
                (!p || !p.members.length) && this.safeToRemove();
              }))),
      null
    );
  }
  componentDidUpdate() {
    const { visualElement: l, layoutAnchor: r } = this.props,
      { projection: o } = l;
    o &&
      ((o.options.layoutAnchor = r),
      o.root.didUpdate(),
      Ud.postRender(() => {
        !o.currentAnimation && o.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: r, switchLayoutGroup: o } = this.props,
      { projection: c } = l;
    ((Yf = !0),
      c &&
        (c.scheduleCheckAfterUnmount(),
        r && r.group && r.group.remove(c),
        o && o.deregister && o.deregister(c)));
  }
  safeToRemove() {
    const { safeToRemove: l } = this.props;
    l && l();
  }
  render() {
    return null;
  }
}
function D1(i) {
  const [l, r] = v1(),
    o = B.useContext(xd);
  return m.jsx(A5, {
    ...i,
    layoutGroup: o,
    switchLayoutGroup: B.useContext(E1),
    isPresent: l,
    safeToRemove: r,
  });
}
const C5 = { pan: { Feature: E5 }, drag: { Feature: N5, ProjectionNode: g1, MeasureLayout: D1 } };
function Yg(i, l, r) {
  const { props: o } = i;
  i.animationState && o.whileHover && i.animationState.setActive('whileHover', r === 'Start');
  const c = 'onHover' + r,
    h = o[c];
  h && Lt.postRender(() => h(l, Cs(l)));
}
class j5 extends Va {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = PT(l, (r, o) => (Yg(this.node, o, 'Start'), (c) => Yg(this.node, c, 'End'))));
  }
  unmount() {}
}
class M5 extends Va {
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
    this.unmount = Ns(
      Ts(this.node.current, 'focus', () => this.onFocus()),
      Ts(this.node.current, 'blur', () => this.onBlur())
    );
  }
  unmount() {}
}
function qg(i, l, r) {
  const { props: o } = i;
  if (i.current instanceof HTMLButtonElement && i.current.disabled) return;
  i.animationState && o.whileTap && i.animationState.setActive('whileTap', r === 'Start');
  const c = 'onTap' + (r === 'End' ? '' : r),
    h = o[c];
  h && Lt.postRender(() => h(l, Cs(l)));
}
class D5 extends Va {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: r, propagate: o } = this.node.props;
    this.unmount = ew(
      l,
      (c, h) => (
        qg(this.node, h, 'Start'),
        (d, { success: p }) => qg(this.node, d, p ? 'End' : 'Cancel')
      ),
      { useGlobalTarget: r, stopPropagation: (o == null ? void 0 : o.tap) === !1 }
    );
  }
  unmount() {}
}
const dd = new WeakMap(),
  qf = new WeakMap(),
  O5 = (i) => {
    const l = dd.get(i.target);
    l && l(i);
  },
  R5 = (i) => {
    i.forEach(O5);
  };
function z5({ root: i, ...l }) {
  const r = i || document;
  qf.has(r) || qf.set(r, {});
  const o = qf.get(r),
    c = JSON.stringify(l);
  return (o[c] || (o[c] = new IntersectionObserver(R5, { root: i, ...l })), o[c]);
}
function _5(i, l, r) {
  const o = z5(l);
  return (
    dd.set(i, r),
    o.observe(i),
    () => {
      (dd.delete(i), o.unobserve(i));
    }
  );
}
const V5 = { some: 0, all: 1 };
class U5 extends Va {
  constructor() {
    (super(...arguments), (this.hasEnteredView = !1), (this.isInView = !1));
  }
  startObserver() {
    var b;
    (b = this.stopObserver) == null || b.call(this);
    const { viewport: l = {} } = this.node.getProps(),
      { root: r, margin: o, amount: c = 'some', once: h } = l,
      d = {
        root: r ? r.current : void 0,
        rootMargin: o,
        threshold: typeof c == 'number' ? c : V5[c],
      },
      p = (x) => {
        const { isIntersecting: g } = x;
        if (this.isInView === g || ((this.isInView = g), h && !g && this.hasEnteredView)) return;
        (g && (this.hasEnteredView = !0),
          this.node.animationState && this.node.animationState.setActive('whileInView', g));
        const { onViewportEnter: y, onViewportLeave: S } = this.node.getProps(),
          w = g ? y : S;
        w && w(x);
      };
    this.stopObserver = _5(this.node.current, d, p);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: r } = this.node;
    ['amount', 'margin', 'root'].some(B5(l, r)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function B5({ viewport: i = {} }, { viewport: l = {} } = {}) {
  return (r) => i[r] !== l[r];
}
const L5 = {
    inView: { Feature: U5 },
    tap: { Feature: D5 },
    focus: { Feature: M5 },
    hover: { Feature: j5 },
  },
  H5 = { layout: { ProjectionNode: g1, MeasureLayout: D1 } },
  Y5 = { ...r5, ...L5, ...C5, ...H5 },
  fe = i5(Y5, l5);
function O1(i) {
  const l = hi(() => di(i)),
    { isStatic: r } = B.useContext(Uo);
  if (r) {
    const [, o] = B.useState(i);
    B.useEffect(() => l.on('change', o), []);
  }
  return l;
}
function R1(i, l) {
  const r = O1(l()),
    o = () => r.set(l());
  return (
    o(),
    Do(() => {
      const c = () => Lt.preRender(o, !1, !0),
        h = i.map((d) => d.on('change', c));
      return () => {
        (h.forEach((d) => d()), aa(o));
      };
    }),
    r
  );
}
function q5(i) {
  ((ms.current = []), i());
  const l = R1(ms.current, i);
  return ((ms.current = void 0), l);
}
function G5(i, l, r, o) {
  if (typeof i == 'function') return q5(i);
  const h = typeof l == 'function' ? l : fw(l, r, o),
    d = Array.isArray(i) ? Gg(i, h) : Gg([i], ([b]) => h(b)),
    p = Array.isArray(i) ? void 0 : i.accelerate;
  return (
    p &&
      !p.isTransformed &&
      typeof l != 'function' &&
      Array.isArray(r) &&
      (o == null ? void 0 : o.clamp) !== !1 &&
      (d.accelerate = { ...p, times: l, keyframes: r, isTransformed: !0 }),
    d
  );
}
function Gg(i, l) {
  const r = hi(() => []);
  return R1(i, () => {
    r.length = 0;
    const o = i.length;
    for (let c = 0; c < o; c++) r[c] = i[c].get();
    return l(r);
  });
}
const z1 = B.createContext(null);
function X5(i, l, r, o) {
  if (!o) return i;
  const c = i.findIndex((g) => g.value === l);
  if (c === -1) return i;
  const h = o > 0 ? 1 : -1,
    d = i[c + h];
  if (!d) return i;
  const p = i[c],
    b = d.layout,
    x = Bt(b.min, b.max, 0.5);
  return (h === 1 && p.layout.max + r > x) || (h === -1 && p.layout.min + r < x)
    ? k2(i, c, c + h)
    : i;
}
function k5({ children: i, as: l = 'ul', axis: r = 'y', onReorder: o, values: c, ...h }, d) {
  const p = hi(() => fe[l]),
    b = [],
    x = B.useRef(!1),
    g = B.useRef(null),
    y = {
      axis: r,
      groupRef: g,
      registerItem: (E, z) => {
        const R = b.findIndex((V) => E === V.value);
        (R !== -1 ? (b[R].layout = z[r]) : b.push({ value: E, layout: z[r] }), b.sort(Z5));
      },
      updateOrder: (E, z, R) => {
        if (x.current) return;
        const V = X5(b, E, z, R);
        if (b !== V) {
          x.current = !0;
          const q = [...c];
          for (let Y = 0; Y < V.length; Y++)
            if (b[Y].value !== V[Y].value) {
              const G = c.indexOf(b[Y].value),
                Z = c.indexOf(V[Y].value);
              G !== -1 && Z !== -1 && ([q[G], q[Z]] = [q[Z], q[G]]);
              break;
            }
          o(q);
        }
      },
    };
  B.useEffect(() => {
    x.current = !1;
  });
  const S = (E) => {
      ((g.current = E), typeof d == 'function' ? d(E) : d && (d.current = E));
    },
    w = { overflowAnchor: 'none', ...h.style };
  return m.jsx(p, {
    ...h,
    style: w,
    ref: S,
    ignoreStrict: !0,
    children: m.jsx(z1.Provider, { value: y, children: i }),
  });
}
const Q5 = B.forwardRef(k5);
function Z5(i, l) {
  return i.layout.min - l.layout.min;
}
const uo = 50,
  Xg = 25,
  K5 = new Set(['auto', 'scroll']),
  gs = new WeakMap(),
  vs = new WeakMap();
let fs = null;
function J5() {
  if (fs) {
    const i = hd(fs, 'y');
    i && (vs.delete(i), gs.delete(i));
    const l = hd(fs, 'x');
    (l && l !== i && (vs.delete(l), gs.delete(l)), (fs = null));
  }
}
function P5(i, l) {
  const r = getComputedStyle(i),
    o = l === 'x' ? r.overflowX : r.overflowY,
    c = i === document.body || i === document.documentElement;
  return K5.has(o) || c;
}
function hd(i, l) {
  let r = i == null ? void 0 : i.parentElement;
  for (; r;) {
    if (P5(r, l)) return r;
    r = r.parentElement;
  }
  return null;
}
function F5(i, l, r) {
  const o = l.getBoundingClientRect(),
    c = r === 'x' ? Math.max(0, o.left) : Math.max(0, o.top),
    h = r === 'x' ? Math.min(window.innerWidth, o.right) : Math.min(window.innerHeight, o.bottom),
    d = i - c,
    p = h - i;
  if (d < uo) {
    const b = 1 - d / uo;
    return { amount: -Xg * b * b, edge: 'start' };
  } else if (p < uo) {
    const b = 1 - p / uo;
    return { amount: Xg * b * b, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function $5(i, l, r, o) {
  if (!i) return;
  fs = i;
  const c = hd(i, r);
  if (!c) return;
  const h = l - (r === 'x' ? window.scrollX : window.scrollY),
    { amount: d, edge: p } = F5(h, c, r);
  if (p === null) {
    (vs.delete(c), gs.delete(c));
    return;
  }
  const b = vs.get(c),
    x = c === document.body || c === document.documentElement;
  if (b !== p) {
    if (!((p === 'start' && o < 0) || (p === 'end' && o > 0))) return;
    vs.set(c, p);
    const y =
      r === 'x'
        ? c.scrollWidth - (x ? window.innerWidth : c.clientWidth)
        : c.scrollHeight - (x ? window.innerHeight : c.clientHeight);
    gs.set(c, y);
  }
  if (d > 0) {
    const g = gs.get(c);
    if ((r === 'x' ? (x ? window.scrollX : c.scrollLeft) : x ? window.scrollY : c.scrollTop) >= g)
      return;
  }
  r === 'x'
    ? x
      ? window.scrollBy({ left: d })
      : (c.scrollLeft += d)
    : x
      ? window.scrollBy({ top: d })
      : (c.scrollTop += d);
}
function kg(i, l = 0) {
  return de(i) ? i : O1(l);
}
function I5(
  {
    children: i,
    style: l = {},
    value: r,
    as: o = 'li',
    onDrag: c,
    onDragEnd: h,
    layout: d = !0,
    ...p
  },
  b
) {
  const x = hi(() => fe[o]),
    g = B.useContext(z1),
    y = { x: kg(l.x), y: kg(l.y) },
    S = G5([y.x, y.y], ([V, q]) => (V || q ? 1 : 'unset')),
    { axis: w, registerItem: E, updateOrder: z, groupRef: R } = g;
  return m.jsx(x, {
    drag: w,
    ...p,
    dragSnapToOrigin: !0,
    style: { ...l, x: y.x, y: y.y, zIndex: S },
    layout: d,
    onDrag: (V, q) => {
      const { velocity: Y, point: G } = q,
        Z = y[w].get();
      (z(r, Z, Y[w]), $5(R.current, G[w], w, Y[w]), c && c(V, q));
    },
    onDragEnd: (V, q) => {
      (J5(), h && h(V, q));
    },
    onLayoutMeasure: (V) => {
      E(r, V);
    },
    ref: b,
    ignoreStrict: !0,
    children: i,
  });
}
const W5 = B.forwardRef(I5);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const t4 = (i) => i.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  _1 = (...i) =>
    i
      .filter((l, r, o) => !!l && l.trim() !== '' && o.indexOf(l) === r)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var e4 = {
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
 */ const n4 = B.forwardRef(
  (
    {
      color: i = 'currentColor',
      size: l = 24,
      strokeWidth: r = 2,
      absoluteStrokeWidth: o,
      className: c = '',
      children: h,
      iconNode: d,
      ...p
    },
    b
  ) =>
    B.createElement(
      'svg',
      {
        ref: b,
        ...e4,
        width: l,
        height: l,
        stroke: i,
        strokeWidth: o ? (Number(r) * 24) / Number(l) : r,
        className: _1('lucide', c),
        ...p,
      },
      [...d.map(([x, g]) => B.createElement(x, g)), ...(Array.isArray(h) ? h : [h])]
    )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const gt = (i, l) => {
  const r = B.forwardRef(({ className: o, ...c }, h) =>
    B.createElement(n4, { ref: h, iconNode: l, className: _1(`lucide-${t4(i)}`, o), ...c })
  );
  return ((r.displayName = `${i}`), r);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const a4 = gt('ArrowLeft', [
  ['path', { d: 'm12 19-7-7 7-7', key: '1l729n' }],
  ['path', { d: 'M19 12H5', key: 'x3x0zl' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const i4 = gt('Bell', [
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
 */ const jo = gt('Cast', [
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
 */ const l4 = gt('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const V1 = gt('CircleCheck', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const s4 = gt('Copy', [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ri = gt('Disc3', [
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
 */ const u4 = gt('Download', [
  ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ['polyline', { points: '7 10 12 15 17 10', key: '2ggqvy' }],
  ['line', { x1: '12', x2: '12', y1: '15', y2: '3', key: '1vk2je' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const o4 = gt('FolderOpen', [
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
 */ const r4 = gt('HardDriveDownload', [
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
 */ const c4 = gt('Heart', [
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
 */ const md = gt('House', [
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
 */ const f4 = gt('KeyRound', [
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
 */ const pd = gt('Library', [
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
 */ const d4 = gt('ListMusic', [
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
 */ const oo = gt('LoaderCircle', [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const h4 = gt('LogOut', [
  ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ['polyline', { points: '16 17 21 12 16 7', key: '1gabdz' }],
  ['line', { x1: '21', x2: '9', y1: '12', y2: '12', key: '1uyos4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const m4 = gt('Maximize2', [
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
 */ const p4 = gt('MicVocal', [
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
 */ const y4 = gt('Music2', [
  ['circle', { cx: '8', cy: '18', r: '4', key: '1fc0mg' }],
  ['path', { d: 'M12 18V2l7 4', key: 'g04rme' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Lo = gt('Pause', [
  ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1', key: 'zuxfzm' }],
  ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1', key: '1okwgv' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const dl = gt('Play', [['polygon', { points: '6 3 20 12 6 21 6 3', key: '1oa8hb' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Zd = gt('QrCode', [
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
 */ const g4 = gt('RefreshCw', [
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
 */ const v4 = gt('Repeat', [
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
 */ const yd = gt('Search', [
  ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ['path', { d: 'm21 21-4.3-4.3', key: '1qie3q' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const x4 = gt('ShieldCheck', [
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
 */ const b4 = gt('Shuffle', [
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
 */ const Ho = gt('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Yo = gt('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const S4 = gt('Smartphone', [
  ['rect', { width: '14', height: '20', x: '5', y: '2', rx: '2', ry: '2', key: '1yt0o3' }],
  ['path', { d: 'M12 18h.01', key: 'mhygvu' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const U1 = gt('Sparkles', [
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
 */ const qo = gt('Store', [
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
 */ const T4 = gt('TriangleAlert', [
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
 */ const B1 = gt('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const w4 = gt('UserCheck', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['polyline', { points: '16 11 18 13 22 9', key: '1pwet4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const gd = gt('Users', [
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
 */ const ws = gt('X', [
  ['path', { d: 'M18 6 6 18', key: '1bl5f8' }],
  ['path', { d: 'm6 6 12 12', key: 'd8bk6v' }],
]);
function N4() {
  const i = window.location.pathname,
    l = i.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const o = i.slice(l).split('/').filter(Boolean);
    if (o.length >= 3) return `/${o.slice(0, 3).join('/')}`;
  }
  return '';
}
const fn = N4();
function Mo(i, l) {
  if (typeof window > 'u') return;
  window.__reveraDebug || (window.__reveraDebug = { events: [], lastError: '' });
  const r = window.__reveraDebug;
  (r.events.push({ ts: new Date().toISOString(), kind: i, detail: l }),
    r.events.length > 80 && r.events.shift(),
    i.includes('error') && (r.lastError = l));
}
typeof window < 'u' &&
  (window.addEventListener('error', (i) => Mo('window_error', i.message || 'Script error')),
  window.addEventListener('unhandledrejection', (i) => {
    var l;
    return Mo(
      'promise_error',
      String(((l = i.reason) == null ? void 0 : l.message) || i.reason || 'Rejection')
    );
  }));
async function Xt(i, l) {
  const r = performance.now(),
    o = await fetch(`${fn}${i}`, l),
    c = Math.round(performance.now() - r);
  if (!o.ok) {
    const d = (await o.json().catch(() => ({}))).detail || `HTTP ${o.status}`;
    throw (
      Mo(
        'api_error',
        `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${o.status} (${c}ms): ${d}`
      ),
      new Error(d)
    );
  }
  return (
    Mo('api_ok', `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${o.status} (${c}ms)`),
    await o.json()
  );
}
async function E4(i) {
  const l = ['#1ed760', '#4f46e5', '#0ea5e9'];
  return !i || i.startsWith('icon.png')
    ? l
    : new Promise((r) => {
        const o = new Image();
        ((o.crossOrigin = 'anonymous'),
          (o.onload = () => {
            try {
              const c = document.createElement('canvas');
              ((c.width = 16), (c.height = 16));
              const h = c.getContext('2d');
              if (!h) return r(l);
              h.drawImage(o, 0, 0, 16, 16);
              const d = h.getImageData(0, 0, 16, 16).data,
                p = (b) => {
                  const x = d[b] ?? 30,
                    g = d[b + 1] ?? 215,
                    y = d[b + 2] ?? 96;
                  return `rgb(${x}, ${g}, ${y})`;
                };
              r([p(40), p(320), p(640)]);
            } catch {
              r(l);
            }
          }),
          (o.onerror = () => r(l)),
          (o.src = i));
      });
}
async function A4(i) {
  var g, y, S;
  if (!((g = navigator.storage) != null && g.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const r =
    (S =
      (y = (
        await Xt('/api/v1/resolve/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: i.title, artist: i.artist, quality: 'flac' }),
        })
      ).source) == null
        ? void 0
        : y.result) == null
      ? void 0
      : S.url;
  if (!r) throw new Error('No download stream URL returned');
  const c = await (await fetch(r)).blob(),
    d = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    p = `${i.artist} - ${i.title}.audio`.replace(/[^\w.-]+/g, '_'),
    x = await (await d.getFileHandle(p, { create: !0 })).createWritable();
  return (await x.write(c), await x.close(), p);
}
async function C4() {
  var o;
  if (!((o = navigator.storage) != null && o.getDirectory)) return [];
  const l = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    r = [];
  for await (const [c, h] of l)
    h.kind === 'file' && r.push({ name: c, getFile: () => h.getFile() });
  return r;
}
function Go({ colors: i, amoled: l }) {
  return l
    ? m.jsx('div', { className: 'pointer-events-none fixed inset-0 z-0 bg-black' })
    : m.jsxs('div', {
        className: 'pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07070b]',
        children: [
          m.jsx(fe.div, {
            className:
              'gpu-layer absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-45 blur-[110px]',
            animate: { x: [0, 60, -30, 0], y: [0, -40, 50, 0], scale: [1, 1.08, 0.96, 1] },
            transition: { duration: 18, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[0]}, transparent 70%)` },
          }),
          m.jsx(fe.div, {
            className:
              'gpu-layer absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-35 blur-[120px]',
            animate: { x: [0, -50, 40, 0], y: [0, 60, -30, 0], scale: [1, 0.94, 1.07, 1] },
            transition: { duration: 22, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[1]}, transparent 70%)` },
          }),
          m.jsx(fe.div, {
            className:
              'gpu-layer absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-30 blur-[120px]',
            animate: { x: [0, 35, -45, 0], y: [0, -35, 25, 0] },
            transition: { duration: 24, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[2]}, transparent 70%)` },
          }),
        ],
      });
}
const Qg = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function j4({
  open: i,
  onClose: l,
  track: r,
  isPlaying: o,
  onTogglePlay: c,
  onPrev: h,
  onNext: d,
  onCast: p,
  queue: b,
  onReorderQueue: x,
  onSelectTrack: g,
  lyricsLines: y,
  currentTime: S,
}) {
  const w = y.length ? Math.min(y.length - 1, Math.floor(S / 4)) : 0;
  return m.jsx(Xd, {
    children:
      i &&
      m.jsxs(
        fe.div,
        {
          initial: { opacity: 0, y: 48 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 48 },
          transition: Qg,
          drag: 'y',
          dragConstraints: { top: 0, bottom: 0 },
          dragElastic: { top: 0, bottom: 0.35 },
          onDragEnd: (E, z) => {
            z.offset.y > 110 && l();
          },
          className:
            'gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto bg-black/80 p-6 backdrop-blur-3xl md:p-10',
          children: [
            m.jsx(Go, { colors: ['#1ed760', '#4f46e5', '#f43f72'], amoled: !1 }),
            m.jsxs('div', {
              className: 'relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between',
              children: [
                m.jsxs('button', {
                  onClick: l,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [m.jsx(l4, { className: 'h-4 w-4' }), ' Classic View'],
                }),
                m.jsxs('button', {
                  onClick: p,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [
                    m.jsx(jo, { className: 'h-4 w-4 text-emerald-400' }),
                    ' Cast / AirPlay',
                  ],
                }),
              ],
            }),
            m.jsxs('div', {
              className:
                'relative z-10 mx-auto mt-8 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-2',
              children: [
                m.jsxs('div', {
                  className: 'flex flex-col items-center text-center',
                  children: [
                    m.jsx(fe.img, {
                      src: (r == null ? void 0 : r.artwork) || `${fn}/icon.png`,
                      alt: (r == null ? void 0 : r.title) || 'Cover',
                      drag: 'x',
                      dragConstraints: { left: 0, right: 0 },
                      dragElastic: 0.22,
                      onDragEnd: (E, z) => {
                        z.offset.x < -70 ? d() : z.offset.x > 70 && h();
                      },
                      animate: { scale: o ? 1 : 0.93 },
                      transition: Qg,
                      className:
                        'gpu-layer aspect-square w-64 cursor-grab rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.7)] active:cursor-grabbing sm:w-80',
                    }),
                    m.jsx('h2', {
                      className: 'mt-6 text-2xl font-bold tracking-tight text-white',
                      children: (r == null ? void 0 : r.title) || 'Not Playing',
                    }),
                    m.jsx('p', {
                      className: 'mt-1 text-sm text-zinc-400',
                      children: (r == null ? void 0 : r.artist) || 'Select a track',
                    }),
                    m.jsxs('div', {
                      className: 'mt-6 flex items-center gap-5',
                      children: [
                        m.jsx(fe.button, {
                          whileTap: { scale: 0.9 },
                          onClick: h,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: m.jsx(Ho, { className: 'h-5 w-5' }),
                        }),
                        m.jsx(fe.button, {
                          whileTap: { scale: 0.92 },
                          onClick: c,
                          className:
                            'rounded-full bg-emerald-400 p-5 text-black shadow-lg shadow-emerald-500/30',
                          children: o
                            ? m.jsx(Lo, { className: 'h-6 w-6' })
                            : m.jsx(dl, { className: 'h-6 w-6' }),
                        }),
                        m.jsx(fe.button, {
                          whileTap: { scale: 0.9 },
                          onClick: d,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: m.jsx(Yo, { className: 'h-5 w-5' }),
                        }),
                      ],
                    }),
                  ],
                }),
                m.jsxs('div', {
                  className: 'flex flex-col gap-5',
                  children: [
                    m.jsxs('div', {
                      className: 'glass-panel max-h-64 overflow-y-auto rounded-3xl p-5',
                      children: [
                        m.jsxs('div', {
                          className:
                            'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400',
                          children: [
                            m.jsx(U1, { className: 'h-3.5 w-3.5' }),
                            ' Swept Synced Lyrics',
                          ],
                        }),
                        y.length
                          ? m.jsx('div', {
                              className: 'space-y-2.5',
                              children: y.map((E, z) =>
                                m.jsx(
                                  fe.p,
                                  {
                                    animate: {
                                      opacity: z === w ? 1 : 0.42,
                                      scale: z === w ? 1.02 : 1,
                                    },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-medium ${z === w ? 'text-white' : 'text-zinc-400'}`,
                                    children: E,
                                  },
                                  `${z}-${E.slice(0, 12)}`
                                )
                              ),
                            })
                          : m.jsx('p', {
                              className: 'text-sm text-zinc-400',
                              children:
                                'Synced lyrics & annotations appear here when resolved by a lyrics extension.',
                            }),
                      ],
                    }),
                    m.jsxs('div', {
                      className: 'glass-panel max-h-56 overflow-y-auto rounded-3xl p-5',
                      children: [
                        m.jsxs('div', {
                          className:
                            'mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400',
                          children: ['Live Draggable Queue (', b.length, ')'],
                        }),
                        m.jsx(Q5, {
                          axis: 'y',
                          values: b,
                          onReorder: x,
                          className: 'space-y-2',
                          children: b.map((E, z) =>
                            m.jsxs(
                              W5,
                              {
                                value: E,
                                onClick: () => g(E),
                                className:
                                  'flex cursor-grab items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm active:cursor-grabbing',
                                children: [
                                  m.jsx('span', {
                                    className: 'truncate font-medium text-zinc-200',
                                    children: E.title,
                                  }),
                                  m.jsx('span', {
                                    className: 'ml-3 shrink-0 text-xs text-zinc-400',
                                    children: E.artist,
                                  }),
                                ],
                              },
                              `${E.title}-${z}`
                            )
                          ),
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
function M4({ tabs: i, activeTab: l, onSelect: r, actionButton: o, className: c = '' }) {
  return m.jsxs('nav', {
    className: `fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 sm:bottom-5 ${c}`,
    'aria-label': 'Primary navigation',
    children: [
      m.jsx('div', {
        className: 'glass-pill flex flex-1 items-center justify-around rounded-full p-1.5',
        children: i.map((h) => {
          const d = h.activeMatch ?? l === h.id;
          return m.jsxs(
            'button',
            {
              type: 'button',
              onClick: () => r(h.id),
              'aria-current': d ? 'page' : void 0,
              className: `faserf-spring relative flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold ${d ? 'text-[#f43f72]' : 'text-white/75 hover:text-white'}`,
              children: [
                d &&
                  m.jsx(fe.span, {
                    layoutId: 'mobile-nav-pill',
                    transition: { type: 'spring', stiffness: 420, damping: 32 },
                    className: 'absolute inset-0 rounded-full bg-white/[0.12]',
                  }),
                m.jsx('span', {
                  className: 'relative z-10 mb-0.5 flex h-5 w-5 items-center justify-center',
                  children: h.icon,
                }),
                m.jsx('span', { className: 'relative z-10', children: h.label }),
              ],
            },
            h.id
          );
        }),
      }),
      o &&
        m.jsx('button', {
          type: 'button',
          onClick: o.onClick,
          'aria-label': o.ariaLabel,
          className: `glass-pill faserf-spring grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full active:scale-95 ${o.active ? 'text-[#f43f72]' : 'text-white/85 hover:text-white'}`,
          children: o.icon,
        }),
    ],
  });
}
function D4(i, l) {
  const r = Array.from(document.querySelectorAll('[data-tv-focusable="true"]')).filter(
    (b) => b !== i && !b.hasAttribute('disabled') && b.offsetParent !== null
  );
  if (!r.length) return null;
  const o = i.getBoundingClientRect(),
    c = o.left + o.width / 2,
    h = o.top + o.height / 2;
  let d = null,
    p = 1 / 0;
  for (const b of r) {
    const x = b.getBoundingClientRect(),
      g = x.left + x.width / 2,
      y = x.top + x.height / 2,
      S = g - c,
      w = y - h;
    if (!(
      (l === 'ArrowRight' && S > 12) ||
      (l === 'ArrowLeft' && S < -12) ||
      (l === 'ArrowDown' && w > 12) ||
      (l === 'ArrowUp' && w < -12)
    ))
      continue;
    const z = Math.abs(l === 'ArrowLeft' || l === 'ArrowRight' ? S : w),
      R = Math.abs(l === 'ArrowLeft' || l === 'ArrowRight' ? w : S),
      V = z + R * 2.2;
    V < p && ((p = V), (d = b));
  }
  return d;
}
function O4({
  items: i,
  activeId: l,
  onSelect: r,
  onBack: o,
  onMediaToggle: c,
  onMediaNext: h,
  onMediaPrev: d,
  title: p = 'TV',
  children: b,
  bottomBar: x,
}) {
  return (
    B.useEffect(() => {
      const g = window.setTimeout(() => {
        const y = document.querySelector('[data-tv-focusable="true"]');
        y && (!document.activeElement || document.activeElement === document.body) && y.focus();
      }, 80);
      return () => window.clearTimeout(g);
    }, [l]),
    B.useEffect(() => {
      const g = (y) => {
        const S = document.activeElement,
          w =
            (S == null ? void 0 : S.tagName) === 'INPUT' ||
            (S == null ? void 0 : S.tagName) === 'TEXTAREA';
        if (y.key === 'MediaPlayPause' && c) {
          (y.preventDefault(), c());
          return;
        }
        if (y.key === 'MediaTrackNext' && h) {
          (y.preventDefault(), h());
          return;
        }
        if (y.key === 'MediaTrackPrevious' && d) {
          (y.preventDefault(), d());
          return;
        }
        if ((y.key === 'Escape' || (y.key === 'Backspace' && !w)) && o) {
          (y.preventDefault(), o());
          return;
        }
        if (
          y.key === 'ArrowUp' ||
          y.key === 'ArrowDown' ||
          y.key === 'ArrowLeft' ||
          y.key === 'ArrowRight'
        ) {
          if (w && (y.key === 'ArrowLeft' || y.key === 'ArrowRight')) return;
          const E = S ? D4(S, y.key) : null;
          if (E)
            (y.preventDefault(),
              E.focus(),
              E.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }));
          else if (!S || S === document.body) {
            const z = document.querySelector('[data-tv-focusable="true"]');
            z == null || z.focus();
          }
        }
      };
      return (
        window.addEventListener('keydown', g),
        () => window.removeEventListener('keydown', g)
      );
    }, [o, c, h, d]),
    m.jsxs('div', {
      className: 'relative z-10 flex min-h-screen bg-transparent text-white',
      children: [
        m.jsxs('aside', {
          className:
            'group sticky top-0 z-20 flex h-screen w-20 shrink-0 flex-col gap-2 border-r border-white/[0.08] bg-black/55 px-3 py-6 backdrop-blur-2xl transition-all duration-300 focus-within:w-56 hover:w-56',
          children: [
            m.jsxs('div', {
              className: 'mb-5 flex items-center gap-3 overflow-hidden px-2',
              children: [
                m.jsx('div', {
                  className:
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1ed760] text-sm font-black text-black',
                  children: p.slice(0, 1).toUpperCase(),
                }),
                m.jsx('span', {
                  className:
                    'truncate text-base font-bold opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100',
                  children: p,
                }),
              ],
            }),
            i.map((g) => {
              const y = g.id === l;
              return m.jsxs(
                'button',
                {
                  'data-tv-focusable': 'true',
                  onClick: () => r(g.id),
                  className: `tv-focus relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all ${y ? 'text-black' : 'text-white/75 hover:bg-white/10 focus:bg-white/15 focus:text-white'}`,
                  children: [
                    y &&
                      m.jsx(fe.span, {
                        layoutId: 'tv-nav-pill',
                        transition: { type: 'spring', stiffness: 380, damping: 32 },
                        className: 'absolute inset-0 -z-10 rounded-2xl bg-white',
                      }),
                    m.jsx('span', { className: 'shrink-0', children: g.icon }),
                    m.jsx('span', {
                      className:
                        'truncate opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100',
                      children: g.label,
                    }),
                  ],
                },
                g.id
              );
            }),
          ],
        }),
        m.jsxs('div', {
          className: 'flex min-w-0 flex-1 flex-col',
          children: [m.jsx('div', { className: 'flex-1 px-8 py-6 pb-28', children: b }), x],
        }),
      ],
    })
  );
}
const R4 = ['All', 'Music', 'Podcasts', 'Audiobooks'],
  Zg = { type: 'spring', stiffness: 360, damping: 28, mass: 0.75 };
function z4({
  loading: i,
  shelves: l,
  recentTracks: r,
  offlineTracks: o,
  onPlayTrack: c,
  onOpenStore: h,
}) {
  const [d, p] = B.useState('All'),
    [b, x] = B.useState(!1),
    g = [];
  (r.length > 0 &&
    g.push({
      id: 'local-recent',
      title: 'Jump Back In',
      layout: 'featured',
      items: r.slice(0, 10),
    }),
    o.length > 0 &&
      g.push({
        id: 'local-offline',
        title: 'Downloaded & Ready Offline',
        layout: 'grid',
        items: o.slice(0, 10),
      }));
  const y = [...l, ...g],
    S = [...r, ...o].slice(0, 6);
  return m.jsxs('div', {
    className: 'space-y-6',
    children: [
      m.jsx('div', {
        className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
        children: R4.map((w) => {
          const E = d === w;
          return m.jsx(
            fe.button,
            {
              whileTap: { scale: 0.94 },
              transition: Zg,
              onClick: () => p(w),
              className: `shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold ${E ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
              children: w,
            },
            w
          );
        }),
      }),
      !i &&
        S.length > 0 &&
        m.jsx('div', {
          className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
          children: S.map((w, E) =>
            m.jsxs(
              fe.button,
              {
                initial: { opacity: 0, y: 8 },
                animate: { opacity: 1, y: 0 },
                transition: { ...Zg, delay: E * 0.03 },
                whileTap: { scale: 0.97 },
                onClick: () => c(w),
                className:
                  'flex items-center gap-2.5 overflow-hidden rounded-xl bg-white/[0.07] pr-2.5 text-left hover:bg-white/[0.12]',
                children: [
                  w.artwork
                    ? m.jsx('img', {
                        src: w.artwork,
                        alt: '',
                        className: 'h-12 w-12 shrink-0 object-cover',
                      })
                    : m.jsx('div', {
                        className: 'grid h-12 w-12 shrink-0 place-items-center bg-white/[0.08]',
                        children: m.jsx(ri, { className: 'h-5 w-5 text-white/50' }),
                      }),
                  m.jsx('span', {
                    className: 'line-clamp-2 text-xs font-semibold leading-tight text-white',
                    children: w.title,
                  }),
                ],
              },
              `sd-${E}`
            )
          ),
        }),
      i
        ? m.jsxs('div', {
            className: 'space-y-6',
            children: [
              m.jsx('div', {
                className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
                children: [0, 1, 2, 3, 4, 5].map((w) =>
                  m.jsx('div', { className: 'revera-skeleton h-12 rounded-xl' }, w)
                ),
              }),
              m.jsxs('div', {
                children: [
                  m.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-36 rounded-md' }),
                  m.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1].map((w) =>
                      m.jsx(
                        'div',
                        {
                          className:
                            'revera-skeleton h-72 w-[74vw] max-w-[300px] shrink-0 rounded-2xl',
                        },
                        w
                      )
                    ),
                  }),
                ],
              }),
              m.jsxs('div', {
                children: [
                  m.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-28 rounded-md' }),
                  m.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1, 2].map((w) =>
                      m.jsxs(
                        'div',
                        {
                          className: 'w-[38vw] max-w-[164px] shrink-0 space-y-2.5',
                          children: [
                            m.jsx('div', {
                              className: 'revera-skeleton aspect-square w-full rounded-xl',
                            }),
                            m.jsx('div', { className: 'revera-skeleton h-3 w-4/5 rounded-full' }),
                            m.jsx('div', { className: 'revera-skeleton h-2.5 w-3/5 rounded-full' }),
                          ],
                        },
                        w
                      )
                    ),
                  }),
                ],
              }),
            ],
          })
        : m.jsxs(m.Fragment, {
            children: [
              l.length === 0 &&
                !b &&
                m.jsxs('div', {
                  className:
                    'glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3',
                  children: [
                    m.jsxs('button', {
                      onClick: h,
                      className: 'flex flex-1 items-center gap-3 text-left',
                      children: [
                        m.jsx('div', {
                          className:
                            'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1ed760]/15 text-[#1ed760]',
                          children: m.jsx(U1, { className: 'h-4 w-4' }),
                        }),
                        m.jsxs('div', {
                          children: [
                            m.jsx('div', {
                              className: 'text-xs font-semibold text-white',
                              children: 'Enhance Home with Extensions',
                            }),
                            m.jsxs('div', {
                              className: 'text-[11px] text-white/55',
                              children: [
                                'Add ',
                                m.jsx('span', {
                                  className: 'text-white/80',
                                  children: 'orpheon-fresh-home',
                                }),
                                ' or Spotify/YTM feeds in Store',
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    m.jsx('button', {
                      onClick: () => x(!0),
                      className:
                        'rounded-full p-1.5 text-white/45 hover:bg-white/10 hover:text-white',
                      children: m.jsx(ws, { className: 'h-3.5 w-3.5' }),
                    }),
                  ],
                }),
              y.length === 0
                ? m.jsx('div', {
                    className: 'space-y-7',
                    children: m.jsxs('div', {
                      children: [
                        m.jsx('h2', {
                          className: 'mb-3 text-lg font-bold tracking-tight',
                          children: 'Quick Picks',
                        }),
                        m.jsx('div', {
                          className: 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4',
                          children: [
                            {
                              title: 'Search Any Song',
                              sub: 'Spotify, YTM & SoundCloud',
                              action: h,
                            },
                            {
                              title: 'Extension Store',
                              sub: 'Install Home & Audio sources',
                              action: h,
                            },
                          ].map((w) =>
                            m.jsxs(
                              'button',
                              {
                                onClick: w.action,
                                className:
                                  'revera-spring group rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.1] active:scale-[0.97]',
                                children: [
                                  m.jsx('div', {
                                    className:
                                      'mb-2.5 grid aspect-square w-full place-items-center rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]',
                                    children: m.jsx(ri, {
                                      className:
                                        'h-9 w-9 text-white/50 transition-transform duration-300 group-hover:scale-110',
                                    }),
                                  }),
                                  m.jsx('div', {
                                    className: 'truncate text-sm font-semibold',
                                    children: w.title,
                                  }),
                                  m.jsx('div', {
                                    className: 'truncate text-xs text-white/55',
                                    children: w.sub,
                                  }),
                                ],
                              },
                              w.title
                            )
                          ),
                        }),
                      ],
                    }),
                  })
                : m.jsx('div', {
                    className: 'space-y-7',
                    children: y.map((w, E) => {
                      const z = E === 0 || w.layout === 'featured';
                      return m.jsxs(
                        'section',
                        {
                          children: [
                            m.jsx('h2', {
                              className: 'mb-3 text-[19px] font-bold tracking-tight',
                              children: w.title,
                            }),
                            m.jsx('div', {
                              className: 'no-scrollbar flex gap-3.5 overflow-x-auto pb-1',
                              children: w.items.map((R, V) =>
                                m.jsxs(
                                  'button',
                                  {
                                    onClick: () => c(R),
                                    className: `revera-spring group shrink-0 text-left active:scale-[0.97] ${z ? 'w-[72vw] max-w-[280px]' : 'w-[39vw] max-w-[164px]'}`,
                                    children: [
                                      m.jsxs('div', {
                                        className: `relative overflow-hidden bg-white/[0.06] ${z ? 'aspect-[4/4.3] rounded-2xl' : 'aspect-square rounded-xl'}`,
                                        children: [
                                          R.artwork
                                            ? m.jsx('img', {
                                                src: R.artwork,
                                                alt: R.title,
                                                loading: 'lazy',
                                                className:
                                                  'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
                                              })
                                            : m.jsx('div', {
                                                className:
                                                  'grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500/20 via-indigo-500/15 to-black',
                                                children: m.jsx(ri, {
                                                  className: 'h-10 w-10 text-white/40',
                                                }),
                                              }),
                                          m.jsx('div', {
                                            className:
                                              'absolute right-2.5 bottom-2.5 grid h-9 w-9 place-items-center rounded-full bg-[#1ed760] text-black opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100',
                                            children: m.jsx(dl, {
                                              className: 'h-4 w-4 fill-current',
                                            }),
                                          }),
                                        ],
                                      }),
                                      m.jsx('div', {
                                        className:
                                          'mt-2 truncate text-[13px] font-semibold text-white',
                                        children: R.title,
                                      }),
                                      m.jsx('div', {
                                        className: 'truncate text-[12px] text-white/55',
                                        children: R.artist || R.subtitle || 'Track',
                                      }),
                                    ],
                                  },
                                  `${w.id}-${V}`
                                )
                              ),
                            }),
                          ],
                        },
                        w.id
                      );
                    }),
                  }),
            ],
          }),
    ],
  });
}
const _4 = ['All', 'Offline', 'Local Files', 'Recent'];
function V4({
  offlineTracks: i,
  localTracks: l,
  recentTracks: r,
  onPlayTrack: o,
  onPickLocalFolder: c,
  onOpenStore: h,
}) {
  const [d, p] = B.useState('All'),
    b = [];
  return (
    (d === 'All' || d === 'Offline') &&
      b.push({ label: `Offline Downloads (${i.length})`, items: i }),
    (d === 'All' || d === 'Local Files') &&
      b.push({ label: `Local Device Audio (${l.length})`, items: l }),
    (d === 'All' || d === 'Recent') && b.push({ label: `Recently Played (${r.length})`, items: r }),
    m.jsxs('div', {
      className: 'space-y-5',
      children: [
        m.jsx('div', {
          className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
          children: _4.map((x) => {
            const g = d === x;
            return m.jsx(
              'button',
              {
                onClick: () => p(x),
                className: `revera-spring shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold active:scale-95 ${g ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
                children: x,
              },
              x
            );
          }),
        }),
        m.jsxs('div', {
          className: 'flex flex-wrap gap-2.5',
          children: [
            m.jsxs('label', {
              className:
                'revera-spring flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [
                m.jsx(o4, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
                'Open Local Folder',
                m.jsx('input', {
                  type: 'file',
                  multiple: !0,
                  accept: 'audio/*',
                  onChange: (x) => c(x.target.files),
                  className: 'hidden',
                }),
              ],
            }),
            m.jsxs('button', {
              onClick: h,
              className:
                'revera-spring flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [m.jsx(qo, { className: 'h-3.5 w-3.5 text-[#1ed760]' }), 'Extension Store'],
            }),
          ],
        }),
        m.jsx('div', {
          className: 'space-y-6',
          children: b.map((x) =>
            m.jsxs(
              'section',
              {
                className: 'space-y-2',
                children: [
                  m.jsx('h3', {
                    className: 'text-xs font-semibold uppercase tracking-wider text-white/45',
                    children: x.label,
                  }),
                  x.items.length === 0
                    ? m.jsx('div', {
                        className: 'rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-white/45',
                        children: 'Nothing here yet.',
                      })
                    : m.jsx('div', {
                        className: 'space-y-1.5',
                        children: x.items.map((g, y) =>
                          m.jsxs(
                            'button',
                            {
                              onClick: () => o(g),
                              className:
                                'revera-spring flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5 text-left hover:bg-white/[0.09] active:scale-[0.99]',
                              children: [
                                m.jsxs('div', {
                                  className: 'flex min-w-0 items-center gap-3',
                                  children: [
                                    g.artwork
                                      ? m.jsx('img', {
                                          src: g.artwork,
                                          alt: '',
                                          className: 'h-11 w-11 shrink-0 rounded-xl object-cover',
                                        })
                                      : m.jsx('div', {
                                          className:
                                            'grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]',
                                          children: m.jsx(r4, {
                                            className: 'h-4 w-4 text-white/55',
                                          }),
                                        }),
                                    m.jsxs('div', {
                                      className: 'min-w-0',
                                      children: [
                                        m.jsx('div', {
                                          className: 'truncate text-sm font-semibold text-white',
                                          children: g.title,
                                        }),
                                        m.jsx('div', {
                                          className: 'truncate text-xs text-white/55',
                                          children: g.artist,
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                                m.jsx(dl, { className: 'h-4 w-4 shrink-0 text-white/60' }),
                              ],
                            },
                            `${x.label}-${y}`
                          )
                        ),
                      }),
                ],
              },
              x.label
            )
          ),
        }),
      ],
    })
  );
}
function U4({
  open: i,
  guestEnabled: l,
  oidc: r,
  onClose: o,
  onAuthenticated: c,
  onShowPassQr: h,
}) {
  const [d, p] = B.useState(null),
    [b, x] = B.useState(''),
    [g, y] = B.useState(''),
    [S, w] = B.useState(''),
    [E, z] = B.useState(null);
  if (
    (B.useEffect(() => {
      !i ||
        !(r != null && r.enabled) ||
        !r.force_sso ||
        sessionStorage.getItem('revera_oidc_auto_tried') ||
        (sessionStorage.setItem('revera_oidc_auto_tried', '1'),
        Xt('/api/v1/auth/oidc/login')
          .then((Y) => {
            Y.url && (window.location.href = Y.url);
          })
          .catch(() => {}));
    }, [i, r]),
    B.useEffect(() => {
      if (!i || !d) return;
      let Y = !1;
      const G = async () => {
          try {
            const K = await Xt(`/api/v1/auth/provider-login/poll?provider=${d}`);
            !Y && K.authenticated && (y(`Signed in as ${K.display_name || d}`), p(null), await c());
          } catch (K) {
            Y || (w(K.message), p(null));
          }
        },
        Z = window.setInterval(G, 2500);
      return () => {
        ((Y = !0), window.clearInterval(Z));
      };
    }, [i, d, c]),
    !i)
  )
    return null;
  const R = async (Y) => {
      (z(Y), w(''), y(''));
      try {
        const G = await Xt('/api/v1/auth/provider-login/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: Y }),
        });
        if (!G.novnc_enabled)
          throw new Error('Interactive browser login (noVNC) is disabled in add-on config.');
        (x(`${fn}/${G.novnc_url}`), p(Y));
      } catch (G) {
        w(G.message);
      } finally {
        z(null);
      }
    },
    V = async () => {
      (z('oidc'), w(''));
      try {
        const Y = await Xt('/api/v1/auth/oidc/login');
        if (!Y.url) throw new Error('OIDC authorization URL unavailable');
        window.location.href = Y.url;
      } catch (Y) {
        (w(Y.message), z(null));
      }
    },
    q = async () => {
      (z('guest'), w(''));
      try {
        (await Xt('/api/v1/auth/guest', { method: 'POST' }), await c());
      } catch (Y) {
        w(Y.message);
      } finally {
        z(null);
      }
    };
  return m.jsx('div', {
    className:
      'fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-2xl md:p-6',
    children: m.jsx('div', {
      className: `glass-panel gpu-layer relative flex flex-col overflow-hidden rounded-3xl ${d ? 'h-[88vh] w-full max-w-4xl' : 'w-full max-w-md p-6'}`,
      children: d
        ? m.jsxs(m.Fragment, {
            children: [
              m.jsxs('div', {
                className: 'flex items-center justify-between border-b border-white/10 px-4 py-3',
                children: [
                  m.jsxs('div', {
                    className: 'flex items-center gap-2.5',
                    children: [
                      m.jsx(oo, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
                      m.jsxs('div', {
                        children: [
                          m.jsxs('div', {
                            className: 'text-sm font-semibold',
                            children: [
                              'Sign in with ',
                              d === 'spotify' ? 'Spotify' : 'YouTube Music',
                            ],
                          }),
                          m.jsx('div', {
                            className: 'text-[11px] text-white/55',
                            children:
                              'Complete sign-in below — Revera detects your session automatically.',
                          }),
                        ],
                      }),
                    ],
                  }),
                  m.jsx('button', {
                    onClick: () => p(null),
                    className:
                      'rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white',
                    children: m.jsx(ws, { className: 'h-4 w-4' }),
                  }),
                ],
              }),
              m.jsx('iframe', {
                src: b,
                title: 'Interactive Provider Login',
                className: 'h-full w-full flex-1 border-0 bg-black',
              }),
            ],
          })
        : m.jsxs(m.Fragment, {
            children: [
              m.jsxs('div', {
                className: 'mb-6 flex items-center justify-between',
                children: [
                  m.jsxs('div', {
                    className: 'flex items-center gap-3',
                    children: [
                      m.jsx('img', {
                        src: `${fn}/icon.png`,
                        alt: 'Revera',
                        className: 'h-11 w-11 rounded-2xl object-cover',
                      }),
                      m.jsxs('div', {
                        children: [
                          m.jsx('h2', {
                            className: 'text-xl font-bold tracking-tight',
                            children: 'Revera Media Hub',
                          }),
                          m.jsx('p', {
                            className: 'text-xs text-white/55',
                            children: 'Sign in with your streaming or SSO account',
                          }),
                        ],
                      }),
                    ],
                  }),
                  o &&
                    m.jsx('button', {
                      onClick: o,
                      className:
                        'rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white',
                      children: m.jsx(ws, { className: 'h-4 w-4' }),
                    }),
                ],
              }),
              S &&
                m.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200',
                  children: S,
                }),
              g &&
                m.jsxs('div', {
                  className:
                    'mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200',
                  children: [m.jsx(V1, { className: 'h-4 w-4' }), ' ', g],
                }),
              m.jsxs('div', {
                className: 'space-y-3',
                children: [
                  (r == null ? void 0 : r.enabled) &&
                    m.jsxs('button', {
                      disabled: E !== null,
                      onClick: V,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-sky-400 px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                      children: [
                        E === 'oidc'
                          ? m.jsx(oo, { className: 'h-4 w-4 animate-spin' })
                          : m.jsx(f4, { className: 'h-4 w-4' }),
                        r.provider_name || 'SSO via OIDC',
                      ],
                    }),
                  m.jsxs('button', {
                    disabled: E !== null,
                    onClick: () => R('spotify'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      E === 'spotify'
                        ? m.jsx(oo, { className: 'h-4 w-4 animate-spin' })
                        : m.jsx(x4, { className: 'h-4 w-4' }),
                      'Continue with Spotify',
                    ],
                  }),
                  m.jsxs('button', {
                    disabled: E !== null,
                    onClick: () => R('youtube_music'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      E === 'youtube_music'
                        ? m.jsx(oo, { className: 'h-4 w-4 animate-spin' })
                        : m.jsx('span', {
                            className: 'inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]',
                          }),
                      'Continue with YouTube Music',
                    ],
                  }),
                  h &&
                    m.jsxs('button', {
                      disabled: E !== null,
                      onClick: h,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10 disabled:opacity-60',
                      children: [
                        m.jsx(Zd, { className: 'h-4 w-4' }),
                        ' Sync from Revera Android App (QR)',
                      ],
                    }),
                  l &&
                    m.jsxs('button', {
                      disabled: E !== null,
                      onClick: q,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white disabled:opacity-60',
                      children: [
                        m.jsx(w4, { className: 'h-3.5 w-3.5' }),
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
function B4({
  extensions: i,
  repos: l,
  onRefresh: r,
  onAddRepo: o,
  onUploadZip: c,
  onToggleExtension: h,
  onApproveUpdate: d,
}) {
  const [p, b] = B.useState('');
  return m.jsxs('div', {
    className: 'space-y-4',
    children: [
      m.jsxs('div', {
        className: 'glass-panel space-y-3 rounded-2xl p-4',
        children: [
          m.jsxs('div', {
            className: 'flex items-center justify-between',
            children: [
              m.jsxs('h3', {
                className: 'flex items-center gap-2 text-sm font-bold',
                children: [
                  m.jsx(qo, { className: 'h-4 w-4 text-[#1ed760]' }),
                  ' Revera Extension Store',
                ],
              }),
              m.jsxs('button', {
                onClick: r,
                className:
                  'flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15',
                children: [m.jsx(g4, { className: 'h-3 w-3' }), ' Sync'],
              }),
            ],
          }),
          m.jsxs('div', {
            className: 'flex flex-wrap gap-2',
            children: [
              m.jsx('input', {
                value: p,
                onChange: (x) => b(x.target.value),
                placeholder: 'Add index.json repo URL...',
                className:
                  'min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40',
              }),
              m.jsx('button', {
                onClick: async () => {
                  p.trim() && (await o(p.trim()), b(''));
                },
                className: 'rounded-full bg-[#1ed760] px-4 py-2 text-xs font-bold text-black',
                children: 'Add Repo',
              }),
              m.jsxs('label', {
                className:
                  'flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/15',
                children: [
                  m.jsx(u4, { className: 'h-3.5 w-3.5' }),
                  ' .zip',
                  m.jsx('input', {
                    type: 'file',
                    accept: '.zip',
                    className: 'hidden',
                    onChange: (x) => {
                      var y;
                      const g = (y = x.target.files) == null ? void 0 : y[0];
                      g && c(g);
                    },
                  }),
                ],
              }),
            ],
          }),
          l.length > 0 &&
            m.jsx('div', {
              className: 'flex flex-wrap gap-1.5',
              children: l.map((x) =>
                m.jsx(
                  'span',
                  {
                    className: 'rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] text-white/60',
                    children: x,
                  },
                  x
                )
              ),
            }),
        ],
      }),
      m.jsx('div', {
        className: 'space-y-2.5',
        children: i.map((x) =>
          m.jsxs(
            'div',
            {
              className: 'glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5',
              children: [
                m.jsxs('div', {
                  className: 'min-w-0',
                  children: [
                    m.jsxs('div', {
                      className: 'flex items-center gap-2 text-sm font-semibold',
                      children: [
                        m.jsx('span', { className: 'truncate', children: x.name }),
                        m.jsxs('span', {
                          className: 'text-[11px] text-white/45',
                          children: ['v', x.version],
                        }),
                        x.private &&
                          m.jsx('span', {
                            className:
                              'rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300',
                            children: 'Private',
                          }),
                      ],
                    }),
                    m.jsxs('div', {
                      className: 'text-xs text-white/50',
                      children: ['by ', x.author],
                    }),
                    x.error_count > 0 &&
                      m.jsxs('div', {
                        className: 'mt-1 flex items-center gap-1 text-[11px] text-amber-300',
                        children: [
                          m.jsx(T4, { className: 'h-3 w-3' }),
                          ' Errors: ',
                          x.error_count,
                          '/3 (',
                          x.last_error,
                          ')',
                        ],
                      }),
                  ],
                }),
                m.jsxs('div', {
                  className: 'flex shrink-0 items-center gap-2',
                  children: [
                    x.pending_update &&
                      m.jsxs('button', {
                        onClick: () => void d(x.id),
                        className:
                          'rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black',
                        children: ['Approve v', x.pending_update.version],
                      }),
                    m.jsx('button', {
                      onClick: () => void h(x.id, !x.enabled),
                      className: `rounded-full px-3.5 py-1.5 text-xs font-bold ${x.enabled ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                      children: x.enabled ? 'Enabled' : 'Disabled',
                    }),
                  ],
                }),
              ],
            },
            x.id
          )
        ),
      }),
    ],
  });
}
function L4({
  open: i,
  user: l,
  capabilities: r,
  sessionUrl: o,
  onClose: c,
  onOpenLogin: h,
  onOpenStore: d,
  onOpenTv: p,
  onOpenPassQr: b,
  onCreateSession: x,
  onLogout: g,
}) {
  return i
    ? m.jsx('div', {
        className:
          'fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-4',
        children: m.jsxs('div', {
          className:
            'glass-panel gpu-layer w-full max-w-md space-y-4 rounded-t-3xl p-5 sm:rounded-3xl',
          children: [
            m.jsxs('div', {
              className: 'flex items-center justify-between',
              children: [
                m.jsxs('div', {
                  className: 'flex items-center gap-3',
                  children: [
                    m.jsx('div', {
                      className:
                        'grid h-11 w-11 place-items-center rounded-full bg-[#f43f72] text-base font-bold text-white',
                      children: ((l == null ? void 0 : l.display_name) || 'R')
                        .slice(0, 1)
                        .toUpperCase(),
                    }),
                    m.jsxs('div', {
                      children: [
                        m.jsx('div', {
                          className: 'text-base font-bold',
                          children: (l == null ? void 0 : l.display_name) || 'Revera Listener',
                        }),
                        m.jsxs('div', {
                          className: 'text-xs text-white/55',
                          children: [
                            (l == null ? void 0 : l.provider) || 'local',
                            ' · ',
                            (l == null ? void 0 : l.role) || 'owner',
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                m.jsx('button', {
                  onClick: c,
                  className: 'rounded-full bg-white/10 p-2 text-white/70 hover:text-white',
                  children: m.jsx(ws, { className: 'h-4 w-4' }),
                }),
              ],
            }),
            m.jsxs('div', {
              className: 'grid grid-cols-2 gap-2.5',
              children: [
                m.jsxs('button', {
                  onClick: () => {
                    (c(), h());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [m.jsx(V1, { className: 'h-4 w-4 text-[#1ed760]' }), ' Switch Account'],
                }),
                m.jsxs('button', {
                  onClick: () => {
                    (c(), d());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    m.jsx(qo, { className: 'h-4 w-4 text-[#1ed760]' }),
                    ' Extension Store',
                  ],
                }),
                m.jsxs('button', {
                  onClick: () => {
                    (c(), x());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [m.jsx(gd, { className: 'h-4 w-4 text-sky-400' }), ' Group Session'],
                }),
                m.jsxs('button', {
                  onClick: () => {
                    (c(), p());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [m.jsx(B1, { className: 'h-4 w-4 text-purple-400' }), ' TV / Cast UI'],
                }),
                m.jsxs('button', {
                  onClick: () => {
                    (c(), b());
                  },
                  className:
                    'col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    m.jsx(Zd, { className: 'h-4 w-4 text-white/75' }),
                    ' Revera PassSender QR Sync',
                  ],
                }),
              ],
            }),
            o &&
              m.jsxs('div', {
                className:
                  'flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs',
                children: [
                  m.jsx('span', { className: 'truncate text-white/80', children: o }),
                  m.jsxs('button', {
                    onClick: () => navigator.clipboard.writeText(o),
                    className:
                      'flex shrink-0 items-center gap-1 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black',
                    children: [m.jsx(s4, { className: 'h-3 w-3' }), ' Copy'],
                  }),
                ],
              }),
            m.jsx('div', {
              className: 'flex flex-wrap gap-1.5',
              children: Object.entries(r).map(([y, S]) =>
                m.jsxs(
                  'span',
                  {
                    className: `rounded-full px-2.5 py-1 text-[10px] font-medium ${S === 'available' ? 'bg-[#1ed760]/15 text-[#1ed760]' : 'bg-white/[0.07] text-white/50'}`,
                    children: [y, ': ', S],
                  },
                  y
                )
              ),
            }),
            m.jsxs('button', {
              onClick: () => void g(),
              className:
                'flex w-full items-center justify-center gap-2 rounded-full border border-white/10 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/10 hover:text-white',
              children: [m.jsx(h4, { className: 'h-3.5 w-3.5' }), ' Sign Out'],
            }),
          ],
        }),
      })
    : null;
}
function H4({
  track: i,
  isPlaying: l,
  colors: r,
  lyrics: o,
  queue: c,
  onBack: h,
  onTogglePlay: d,
  onPrev: p,
  onNext: b,
  onSelectTrack: x,
}) {
  const [g, y] = B.useState('lyrics'),
    [S, w] = B.useState(!1),
    [E, z] = B.useState(!1),
    [R, V] = B.useState(!1),
    [q, Y] = B.useState([]),
    [G, Z] = B.useState(18);
  return (
    B.useEffect(() => {
      if (!l) return;
      const K = window.setInterval(() => Z((X) => (X >= 100 ? 0 : X + 0.5)), 500);
      return () => window.clearInterval(K);
    }, [l]),
    B.useEffect(() => {
      g === 'devices' &&
        Xt('/api/v1/cast/devices')
          .then((K) => Y(K.devices || []))
          .catch(() => Y([]));
    }, [g]),
    m.jsxs('div', {
      className:
        'relative flex min-h-[82vh] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-black/70 p-8',
      children: [
        m.jsx(Go, { colors: r, amoled: !1 }),
        m.jsxs('div', {
          className: 'relative z-10 flex items-center justify-between',
          children: [
            m.jsxs('button', {
              'data-tv-focusable': 'true',
              onClick: h,
              className:
                'tv-focus glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold',
              children: [m.jsx(a4, { className: 'h-4 w-4' }), ' Back'],
            }),
            m.jsx('div', {
              className: 'flex items-center gap-2',
              children: [
                ['lyrics', 'Lyrics', p4],
                ['queue', 'Queue', d4],
                ['devices', 'Connect', jo],
              ].map(([K, X, U]) =>
                m.jsxs(
                  'button',
                  {
                    'data-tv-focusable': 'true',
                    onClick: () => y(K),
                    className: `tv-focus flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${g === K ? 'bg-white text-black' : 'bg-white/10 text-white/80 hover:bg-white/15'}`,
                    children: [m.jsx(U, { className: 'h-3.5 w-3.5' }), ' ', X],
                  },
                  K
                )
              ),
            }),
          ],
        }),
        m.jsxs('div', {
          className:
            'relative z-10 my-6 grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-12',
          children: [
            m.jsxs('div', {
              className: 'flex flex-col items-center text-center lg:col-span-6',
              children: [
                m.jsx(fe.img, {
                  src: (i == null ? void 0 : i.artwork) || `${fn}/icon.png`,
                  alt: (i == null ? void 0 : i.title) || 'Artwork',
                  animate: { scale: l ? 1 : 0.94 },
                  transition: { type: 'spring', stiffness: 280, damping: 28 },
                  className:
                    'aspect-square w-64 rounded-3xl object-cover shadow-[0_28px_80px_rgba(0,0,0,0.75)] xl:w-80',
                }),
                m.jsx('h2', {
                  className: 'mt-6 max-w-md truncate text-3xl font-bold tracking-tight',
                  children: (i == null ? void 0 : i.title) || 'Ready to Play',
                }),
                m.jsx('p', {
                  className: 'mt-1 max-w-md truncate text-base text-white/60',
                  children:
                    (i == null ? void 0 : i.artist) || 'Pick a track from Home, Search, or Library',
                }),
                m.jsx('div', {
                  className: 'mt-5 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/15',
                  children: m.jsx('div', {
                    className: 'h-full rounded-full bg-[#1ed760] transition-all',
                    style: { width: `${G}%` },
                  }),
                }),
                m.jsxs('div', {
                  className: 'mt-6 flex items-center gap-3',
                  children: [
                    m.jsx('button', {
                      'data-tv-focusable': 'true',
                      onClick: () => w((K) => !K),
                      className: `tv-focus rounded-full p-3 ${S ? 'text-[#1ed760]' : 'text-white/60'}`,
                      children: m.jsx(b4, { className: 'h-5 w-5' }),
                    }),
                    m.jsx('button', {
                      'data-tv-focusable': 'true',
                      onClick: p,
                      className: 'tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20',
                      children: m.jsx(Ho, { className: 'h-6 w-6' }),
                    }),
                    m.jsx('button', {
                      'data-tv-focusable': 'true',
                      onClick: d,
                      className: 'tv-focus rounded-full bg-[#1ed760] p-5 text-black shadow-lg',
                      children: l
                        ? m.jsx(Lo, { className: 'h-7 w-7' })
                        : m.jsx(dl, { className: 'h-7 w-7 fill-current' }),
                    }),
                    m.jsx('button', {
                      'data-tv-focusable': 'true',
                      onClick: b,
                      className: 'tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20',
                      children: m.jsx(Yo, { className: 'h-6 w-6' }),
                    }),
                    m.jsx('button', {
                      'data-tv-focusable': 'true',
                      onClick: () => z((K) => !K),
                      className: `tv-focus rounded-full p-3 ${E ? 'text-[#1ed760]' : 'text-white/60'}`,
                      children: m.jsx(v4, { className: 'h-5 w-5' }),
                    }),
                    m.jsx('button', {
                      'data-tv-focusable': 'true',
                      onClick: () => V((K) => !K),
                      className: `tv-focus rounded-full p-3 ${R ? 'text-[#f43f72]' : 'text-white/60'}`,
                      children: m.jsx(c4, { className: `h-5 w-5 ${R ? 'fill-current' : ''}` }),
                    }),
                  ],
                }),
              ],
            }),
            m.jsxs('div', {
              className: 'glass-panel h-[420px] overflow-y-auto rounded-3xl p-6 lg:col-span-6',
              children: [
                g === 'lyrics' &&
                  m.jsx('div', {
                    className: 'space-y-3',
                    children:
                      o.length === 0
                        ? m.jsx('p', {
                            className: 'text-sm text-white/50',
                            children: 'Synced lyrics will appear here once a track plays.',
                          })
                        : o.map((K, X) =>
                            m.jsx(
                              'p',
                              {
                                className: 'text-lg font-semibold leading-relaxed text-white/85',
                                children: K,
                              },
                              X
                            )
                          ),
                  }),
                g === 'queue' &&
                  m.jsx('div', {
                    className: 'space-y-2',
                    children:
                      c.length === 0
                        ? m.jsx('p', {
                            className: 'text-sm text-white/50',
                            children: 'Queue is empty.',
                          })
                        : c.map((K, X) =>
                            m.jsxs(
                              'button',
                              {
                                'data-tv-focusable': 'true',
                                onClick: () => x(K),
                                className:
                                  'tv-focus flex w-full items-center gap-3 rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                children: [
                                  m.jsx('img', {
                                    src: K.artwork || `${fn}/icon.png`,
                                    alt: '',
                                    className: 'h-11 w-11 rounded-xl object-cover',
                                  }),
                                  m.jsxs('div', {
                                    className: 'min-w-0',
                                    children: [
                                      m.jsx('div', {
                                        className: 'truncate text-sm font-semibold',
                                        children: K.title,
                                      }),
                                      m.jsx('div', {
                                        className: 'truncate text-xs text-white/55',
                                        children: K.artist,
                                      }),
                                    ],
                                  }),
                                ],
                              },
                              `${K.title}-${X}`
                            )
                          ),
                  }),
                g === 'devices' &&
                  m.jsx('div', {
                    className: 'space-y-2',
                    children:
                      q.length === 0
                        ? m.jsx('p', {
                            className: 'text-sm text-white/50',
                            children: 'No LAN Chromecast or Connect devices discovered yet.',
                          })
                        : q.map((K) =>
                            m.jsxs(
                              'button',
                              {
                                'data-tv-focusable': 'true',
                                onClick: () =>
                                  void Xt('/api/v1/cast/play', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      device_id: K.id,
                                      title: (i == null ? void 0 : i.title) || 'Revera Media Hub',
                                    }),
                                  }),
                                className:
                                  'tv-focus flex w-full items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3 text-sm font-semibold hover:bg-white/[0.12]',
                                children: [
                                  m.jsx('span', { children: K.name }),
                                  m.jsx(jo, { className: 'h-4 w-4 text-[#1ed760]' }),
                                ],
                              },
                              K.id
                            )
                          ),
                  }),
              ],
            }),
          ],
        }),
      ],
    })
  );
}
function Y4({
  shelves: i,
  recentTracks: l,
  offlineTracks: r,
  track: o,
  isPlaying: c,
  colors: h,
  lyrics: d,
  queue: p,
  onPlayTrack: b,
  onTogglePlay: x,
  onPrev: g,
  onNext: y,
  onExitTv: S,
}) {
  const [w, E] = B.useState('home'),
    [z, R] = B.useState(''),
    [V, q] = B.useState([]),
    Y = [...l, ...r].slice(0, 6),
    G = [
      ...i,
      ...(l.length ? [{ id: 'tv-recent', title: 'Jump Back In', layout: 'grid', items: l }] : []),
      ...(r.length
        ? [{ id: 'tv-offline', title: 'Offline Library', layout: 'grid', items: r }]
        : []),
    ],
    Z = async () => {
      if (z.trim())
        try {
          const U = await Xt(`/api/v1/search?q=${encodeURIComponent(z)}`);
          q((U.results || []).flatMap((F) => (Array.isArray(F.result) ? F.result : [])));
        } catch {
          q([]);
        }
    },
    K = [
      { id: 'home', label: 'Home', icon: m.jsx(md, { className: 'h-5 w-5' }) },
      { id: 'search', label: 'Search', icon: m.jsx(yd, { className: 'h-5 w-5' }) },
      { id: 'library', label: 'Your Library', icon: m.jsx(pd, { className: 'h-5 w-5' }) },
      { id: 'now_playing', label: 'Now Playing', icon: m.jsx(y4, { className: 'h-5 w-5' }) },
      { id: 'exit', label: 'Mobile UI', icon: m.jsx(S4, { className: 'h-5 w-5' }) },
    ],
    X =
      w !== 'now_playing'
        ? m.jsx('div', {
            className: 'fixed right-6 bottom-5 left-28 z-30',
            children: m.jsxs('button', {
              'data-tv-focusable': 'true',
              onClick: () => E('now_playing'),
              className:
                'tv-focus glass-pill flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left',
              children: [
                m.jsxs('div', {
                  className: 'flex min-w-0 items-center gap-3.5',
                  children: [
                    m.jsx('img', {
                      src: (o == null ? void 0 : o.artwork) || `${fn}/icon.png`,
                      alt: '',
                      className: 'h-12 w-12 shrink-0 rounded-xl object-cover',
                    }),
                    m.jsxs('div', {
                      className: 'min-w-0',
                      children: [
                        m.jsx('div', {
                          className: 'truncate text-base font-bold',
                          children: (o == null ? void 0 : o.title) || 'Revera Media Hub TV',
                        }),
                        m.jsx('div', {
                          className: 'truncate text-xs text-white/60',
                          children:
                            (o == null ? void 0 : o.artist) ||
                            'Press OK to open Now Playing · Use D-Pad to browse',
                        }),
                      ],
                    }),
                  ],
                }),
                m.jsxs('div', {
                  className: 'flex items-center gap-2',
                  children: [
                    m.jsx('span', {
                      className: 'rounded-full bg-white/10 p-2.5',
                      onClick: (U) => {
                        (U.stopPropagation(), g());
                      },
                      children: m.jsx(Ho, { className: 'h-4 w-4' }),
                    }),
                    m.jsx('span', {
                      className: 'rounded-full bg-[#1ed760] p-3 text-black',
                      onClick: (U) => {
                        (U.stopPropagation(), x());
                      },
                      children: c
                        ? m.jsx(Lo, { className: 'h-4 w-4' })
                        : m.jsx(dl, { className: 'h-4 w-4 fill-current' }),
                    }),
                    m.jsx('span', {
                      className: 'rounded-full bg-white/10 p-2.5',
                      onClick: (U) => {
                        (U.stopPropagation(), y());
                      },
                      children: m.jsx(Yo, { className: 'h-4 w-4' }),
                    }),
                  ],
                }),
              ],
            }),
          })
        : null;
  return m.jsxs('div', {
    className: 'relative min-h-screen bg-[#07070b]',
    children: [
      m.jsx(Go, { colors: h, amoled: !1 }),
      m.jsx(O4, {
        items: K,
        activeId: w,
        title: 'Revera TV',
        onSelect: (U) => (U === 'exit' ? S() : E(U)),
        onBack: () => (w !== 'home' ? E('home') : void 0),
        onMediaToggle: x,
        onMediaNext: y,
        onMediaPrev: g,
        bottomBar: X,
        children: m.jsx(Xd, {
          mode: 'wait',
          children: m.jsx(
            fe.div,
            {
              initial: { opacity: 0, y: 12 },
              animate: { opacity: 1, y: 0 },
              exit: { opacity: 0, y: -8 },
              transition: { duration: 0.2 },
              children:
                w === 'now_playing'
                  ? m.jsx(H4, {
                      track: o,
                      isPlaying: c,
                      colors: h,
                      lyrics: d,
                      queue: p,
                      onBack: () => E('home'),
                      onTogglePlay: x,
                      onPrev: g,
                      onNext: y,
                      onSelectTrack: b,
                    })
                  : w === 'search'
                    ? m.jsxs('div', {
                        className: 'space-y-6',
                        children: [
                          m.jsx('h1', {
                            className: 'text-3xl font-bold tracking-tight',
                            children: 'Search',
                          }),
                          m.jsxs('div', {
                            className: 'flex gap-3',
                            children: [
                              m.jsx('input', {
                                'data-tv-focusable': 'true',
                                value: z,
                                onChange: (U) => R(U.target.value),
                                onKeyDown: (U) => U.key === 'Enter' && void Z(),
                                placeholder: 'Search tracks, artists, or albums...',
                                className:
                                  'tv-focus flex-1 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-3.5 text-base text-white outline-none placeholder:text-white/40',
                              }),
                              m.jsx('button', {
                                'data-tv-focusable': 'true',
                                onClick: () => void Z(),
                                className:
                                  'tv-focus rounded-2xl bg-[#1ed760] px-7 py-3.5 text-base font-bold text-black',
                                children: 'Search',
                              }),
                            ],
                          }),
                          m.jsx('div', {
                            className: 'grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4',
                            children: V.map((U, F) =>
                              m.jsxs(
                                'button',
                                {
                                  'data-tv-focusable': 'true',
                                  onClick: () => {
                                    (b(U), E('now_playing'));
                                  },
                                  className:
                                    'tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                  children: [
                                    m.jsx('div', {
                                      className:
                                        'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                      children: U.artwork
                                        ? m.jsx('img', {
                                            src: U.artwork,
                                            alt: '',
                                            className: 'h-full w-full object-cover',
                                          })
                                        : m.jsx('div', {
                                            className: 'grid h-full w-full place-items-center',
                                            children: m.jsx(ri, {
                                              className: 'h-10 w-10 text-white/40',
                                            }),
                                          }),
                                    }),
                                    m.jsx('div', {
                                      className: 'truncate text-sm font-bold',
                                      children: U.title,
                                    }),
                                    m.jsx('div', {
                                      className: 'truncate text-xs text-white/55',
                                      children: U.artist,
                                    }),
                                  ],
                                },
                                `${U.title}-${F}`
                              )
                            ),
                          }),
                        ],
                      })
                    : w === 'library'
                      ? m.jsxs('div', {
                          className: 'space-y-6',
                          children: [
                            m.jsx('h1', {
                              className: 'text-3xl font-bold tracking-tight',
                              children: 'Your Library',
                            }),
                            m.jsx('div', {
                              className: 'grid grid-cols-2 gap-4 lg:grid-cols-4',
                              children: [...r, ...l].map((U, F) =>
                                m.jsxs(
                                  'button',
                                  {
                                    'data-tv-focusable': 'true',
                                    onClick: () => {
                                      (b(U), E('now_playing'));
                                    },
                                    className:
                                      'tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                    children: [
                                      m.jsx('div', {
                                        className:
                                          'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                        children: U.artwork
                                          ? m.jsx('img', {
                                              src: U.artwork,
                                              alt: '',
                                              className: 'h-full w-full object-cover',
                                            })
                                          : m.jsx('div', {
                                              className: 'grid h-full w-full place-items-center',
                                              children: m.jsx(ri, {
                                                className: 'h-10 w-10 text-white/40',
                                              }),
                                            }),
                                      }),
                                      m.jsx('div', {
                                        className: 'truncate text-sm font-bold',
                                        children: U.title,
                                      }),
                                      m.jsx('div', {
                                        className: 'truncate text-xs text-white/55',
                                        children: U.artist,
                                      }),
                                    ],
                                  },
                                  `lib-${F}`
                                )
                              ),
                            }),
                          ],
                        })
                      : m.jsxs('div', {
                          className: 'space-y-8',
                          children: [
                            m.jsxs('div', {
                              className: 'flex items-center justify-between',
                              children: [
                                m.jsx('h1', {
                                  className: 'text-3xl font-bold tracking-tight',
                                  children: 'Home',
                                }),
                                m.jsx('span', {
                                  className: 'text-xs text-white/45',
                                  children: 'D-Pad Remote Navigation',
                                }),
                              ],
                            }),
                            Y.length > 0 &&
                              m.jsx('div', {
                                className: 'grid grid-cols-3 gap-3',
                                children: Y.map((U, F) =>
                                  m.jsxs(
                                    'button',
                                    {
                                      'data-tv-focusable': 'true',
                                      onClick: () => {
                                        (b(U), E('now_playing'));
                                      },
                                      className:
                                        'tv-focus flex items-center gap-3 overflow-hidden rounded-2xl bg-white/[0.08] pr-3 text-left hover:bg-white/[0.14]',
                                      children: [
                                        m.jsx('img', {
                                          src: U.artwork || `${fn}/icon.png`,
                                          alt: '',
                                          className: 'h-14 w-14 shrink-0 object-cover',
                                        }),
                                        m.jsxs('div', {
                                          className: 'min-w-0',
                                          children: [
                                            m.jsx('div', {
                                              className: 'truncate text-sm font-bold',
                                              children: U.title,
                                            }),
                                            m.jsx('div', {
                                              className: 'truncate text-xs text-white/55',
                                              children: U.artist,
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                    `tv-sd-${F}`
                                  )
                                ),
                              }),
                            G.length === 0
                              ? m.jsx('div', {
                                  className: 'grid grid-cols-3 gap-4',
                                  children: [
                                    {
                                      title: 'Open Search',
                                      sub: 'Find songs across Spotify, YTM & SoundCloud',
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
                                  ].map((U) =>
                                    m.jsxs(
                                      'button',
                                      {
                                        'data-tv-focusable': 'true',
                                        onClick: () => E(U.go),
                                        className:
                                          'tv-focus rounded-2xl bg-white/[0.06] p-5 text-left hover:bg-white/[0.12]',
                                        children: [
                                          m.jsx('div', {
                                            className:
                                              'mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#1ed760]/15 text-[#1ed760]',
                                            children: m.jsx(ri, { className: 'h-6 w-6' }),
                                          }),
                                          m.jsx('div', {
                                            className: 'text-base font-bold',
                                            children: U.title,
                                          }),
                                          m.jsx('div', {
                                            className: 'mt-1 text-xs text-white/55',
                                            children: U.sub,
                                          }),
                                        ],
                                      },
                                      U.title
                                    )
                                  ),
                                })
                              : G.map((U) =>
                                  m.jsxs(
                                    'section',
                                    {
                                      className: 'space-y-3',
                                      children: [
                                        m.jsx('h2', {
                                          className: 'text-xl font-bold tracking-tight',
                                          children: U.title,
                                        }),
                                        m.jsx('div', {
                                          className: 'no-scrollbar flex gap-4 overflow-x-auto py-2',
                                          children: U.items.map((F, P) =>
                                            m.jsxs(
                                              'button',
                                              {
                                                'data-tv-focusable': 'true',
                                                onClick: () => {
                                                  (b(F), E('now_playing'));
                                                },
                                                className:
                                                  'tv-focus w-44 shrink-0 rounded-2xl bg-white/[0.05] p-3 text-left hover:bg-white/[0.12]',
                                                children: [
                                                  m.jsx('div', {
                                                    className:
                                                      'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                                    children: F.artwork
                                                      ? m.jsx('img', {
                                                          src: F.artwork,
                                                          alt: '',
                                                          className: 'h-full w-full object-cover',
                                                        })
                                                      : m.jsx('div', {
                                                          className:
                                                            'grid h-full w-full place-items-center',
                                                          children: m.jsx(ri, {
                                                            className: 'h-10 w-10 text-white/40',
                                                          }),
                                                        }),
                                                  }),
                                                  m.jsx('div', {
                                                    className: 'truncate text-sm font-bold',
                                                    children: F.title,
                                                  }),
                                                  m.jsx('div', {
                                                    className: 'truncate text-xs text-white/55',
                                                    children: F.artist,
                                                  }),
                                                ],
                                              },
                                              `${U.id}-${P}`
                                            )
                                          ),
                                        }),
                                      ],
                                    },
                                    U.id
                                  )
                                ),
                          ],
                        }),
            },
            w
          ),
        }),
      }),
    ],
  });
}
function q4() {
  const i =
      window.location.pathname.endsWith('/tv') ||
      window.location.pathname.endsWith('/cast-receiver'),
    [l, r] = B.useState(i),
    [o, c] = B.useState('home'),
    [h, d] = B.useState(!0),
    [p, b] = B.useState([]),
    [x, g] = B.useState([]),
    [y, S] = B.useState([]),
    [w, E] = B.useState([]),
    [z, R] = B.useState({}),
    [V, q] = B.useState(''),
    [Y, G] = B.useState([]),
    [Z, K] = B.useState([]),
    [X, U] = B.useState(null),
    [F, P] = B.useState(!1),
    [mt, bt] = B.useState(!1),
    [Jt, $t] = B.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [Ct, Q] = B.useState([]),
    [st, I] = B.useState([]),
    [ct, ht] = B.useState([]),
    [It, Ye] = B.useState(''),
    [Vt, A] = B.useState(null),
    [k, at] = B.useState(!1),
    [it, yt] = B.useState(!1),
    [St, Nt] = B.useState(null),
    [nt, ot] = B.useState(''),
    he = B.useRef(null),
    Ln = (W) => {
      (ot(W), window.setTimeout(() => ot(''), 3200));
    },
    se = B.useCallback(async () => {
      try {
        const W = await Xt('/api/v1/auth/me');
        if ((A(W), !W.authenticated)) {
          (at(!0), d(!1));
          return;
        }
        at(!1);
        const [Mt, pe, Ae, Hn] = await Promise.all([
          Xt('/api/v1/status'),
          Xt('/api/v1/library/home'),
          Xt('/api/v1/extensions'),
          Xt('/api/v1/history/recent').catch(() => ({ items: [] })),
        ]);
        (R(Mt.capabilities || {}),
          b(pe.shelves || []),
          S(Ae.extensions || []),
          E(Ae.repos || []),
          g(Hn.items || []));
        const ia = await C4();
        I(ia.map((Ne) => ({ title: Ne.name, artist: 'Offline OPFS' })));
      } catch {
      } finally {
        d(!1);
      }
    }, []);
  (B.useEffect(() => {
    se();
    const W = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      Mt = new WebSocket(`${W}//${window.location.host}${fn}/ws`);
    return (
      (Mt.onmessage = (pe) => {
        try {
          const Ae = JSON.parse(pe.data);
          (Ae.event === 'extensions_changed' || Ae.event === 'pass_received') && se();
        } catch {}
      }),
      () => Mt.close()
    );
  }, [se]),
    B.useEffect(() => {
      X != null && X.artwork && E4(X.artwork).then($t);
    }, [X]));
  const me = async (W) => {
      var Mt, pe, Ae, Hn, ia;
      (U(W),
        Z.some((Ne) => Ne.title === W.title && Ne.artist === W.artist) || K((Ne) => [...Ne, W]));
      try {
        let Ne = W.objectUrl || '';
        (Ne ||
          (Ne =
            ((pe =
              (Mt = (
                await Xt('/api/v1/resolve/audio', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: W.title, artist: W.artist, uri: W.uri }),
                })
              ).source) == null
                ? void 0
                : Mt.result) == null
              ? void 0
              : pe.url) || ''),
          Ne && he.current && ((he.current.src = Ne), await he.current.play(), P(!0)),
          'mediaSession' in navigator &&
            (navigator.mediaSession.metadata = new MediaMetadata({
              title: W.title,
              artist: W.artist,
              artwork: W.artwork ? [{ src: W.artwork }] : [],
            })));
        const hl =
          ((ia =
            (Hn =
              (Ae = (
                await Xt('/api/v1/resolve/lyrics', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: W.title, artist: W.artist }),
                }).catch(() => ({ lyrics: [] }))
              ).lyrics) == null
                ? void 0
                : Ae.find((mi) => {
                    var js;
                    return Array.isArray((js = mi.result) == null ? void 0 : js.lines);
                  })) == null
              ? void 0
              : Hn.result) == null
            ? void 0
            : ia.lines) || [];
        Q(hl);
      } catch (Ne) {
        Ln(Ne.message);
      }
    },
    Pt = () => {
      he.current && (F ? (he.current.pause(), P(!1)) : (he.current.play(), P(!0)));
    },
    Ot = async () => {
      if (V.trim())
        try {
          const W = await Xt(`/api/v1/search?q=${encodeURIComponent(V)}`);
          G((W.results || []).flatMap((Mt) => (Array.isArray(Mt.result) ? Mt.result : [])));
        } catch (W) {
          Ln(W.message);
        }
    },
    ze = async () => {
      try {
        const W = await Xt('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Live Collaborative Session' }),
        });
        (Ye(W.share_url), Ln('Collaborative session ready'));
      } catch (W) {
        Ln(W.message);
      }
    },
    We = (W) => {
      if (!Z.length) return;
      const pe =
        ((X ? Z.findIndex((Ae) => Ae.title === X.title && Ae.artist === X.artist) : -1) +
          W +
          Z.length) %
        Z.length;
      me(Z[pe]);
    };
  if (l)
    return m.jsx(Y4, {
      shelves: p,
      recentTracks: x,
      offlineTracks: st,
      track: X,
      isPlaying: F,
      colors: Jt,
      lyrics: Ct,
      queue: Z,
      onPlayTrack: me,
      onTogglePlay: Pt,
      onPrev: () => We(-1),
      onNext: () => We(1),
      onExitTv: () => r(!1),
    });
  const Tn =
    o === 'home'
      ? 'Home'
      : o === 'search'
        ? 'Search'
        : o === 'library'
          ? 'Your Library'
          : 'Extension Store';
  return m.jsxs('div', {
    className: 'relative min-h-screen bg-[#07070b] text-white',
    children: [
      m.jsx(Go, { colors: Jt, amoled: !1 }),
      m.jsx('audio', { ref: he, 'x-webkit-airplay': 'allow', onEnded: () => P(!1) }),
      m.jsxs('div', {
        className: 'relative z-10 mx-auto flex max-w-7xl',
        children: [
          m.jsxs('aside', {
            className:
              'hidden w-60 shrink-0 flex-col gap-2 border-r border-white/[0.08] p-4 md:sticky md:top-0 md:flex md:h-screen',
            children: [
              m.jsxs('div', {
                className: 'mb-4 flex items-center gap-3 px-2',
                children: [
                  m.jsx('img', {
                    src: `${fn}/icon.png`,
                    alt: 'Revera',
                    className: 'h-9 w-9 rounded-xl object-cover',
                  }),
                  m.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      m.jsx('div', {
                        className: 'truncate text-sm font-bold',
                        children: 'Revera Hub',
                      }),
                      m.jsx('div', {
                        className: 'truncate text-[11px] text-white/50',
                        children: (Vt == null ? void 0 : Vt.display_name) || 'Home Assistant',
                      }),
                    ],
                  }),
                ],
              }),
              [
                ['home', 'Home', md],
                ['search', 'Search', yd],
                ['library', 'Your Library', pd],
                ['store', 'Extension Store', qo],
              ].map(([W, Mt, pe]) =>
                m.jsxs(
                  'button',
                  {
                    onClick: () => c(W),
                    className: `revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${o === W ? 'bg-white text-black' : 'text-white/75 hover:bg-white/[0.08] hover:text-white'}`,
                    children: [m.jsx(pe, { className: 'h-4 w-4' }), ' ', Mt],
                  },
                  W
                )
              ),
              m.jsxs('div', {
                className: 'mt-auto space-y-1.5 border-t border-white/[0.08] pt-3',
                children: [
                  m.jsxs('button', {
                    onClick: () => void ze(),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [m.jsx(gd, { className: 'h-4 w-4' }), ' Group Session'],
                  }),
                  m.jsxs('button', {
                    onClick: () => r(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [m.jsx(B1, { className: 'h-4 w-4' }), ' TV / Cast UI'],
                  }),
                ],
              }),
            ],
          }),
          m.jsxs('main', {
            className: 'min-h-screen flex-1 px-4 pt-4 pb-40 md:px-8 md:pt-6 md:pb-28',
            children: [
              m.jsxs('header', {
                className: 'mb-4 flex items-center justify-between',
                children: [
                  m.jsx('h1', { className: 'text-[26px] font-bold tracking-tight', children: Tn }),
                  m.jsxs('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      m.jsx('button', {
                        onClick: () => void ze(),
                        title: 'Group Session',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: m.jsx(gd, { className: 'h-5 w-5' }),
                      }),
                      m.jsxs('button', {
                        onClick: () => yt(!0),
                        title: 'Status & Alerts',
                        className:
                          'relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: [
                          m.jsx(i4, { className: 'h-5 w-5' }),
                          m.jsx('span', {
                            className: 'absolute top-2 right-2 h-2 w-2 rounded-full bg-[#1ed760]',
                          }),
                        ],
                      }),
                      m.jsx('button', {
                        onClick: () => yt(!0),
                        title: 'Account & Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full bg-[#f43f72] text-sm font-bold text-black shadow-md transition-transform active:scale-95',
                        children:
                          Vt != null && Vt.avatar_url
                            ? m.jsx('img', {
                                src: Vt.avatar_url,
                                alt: '',
                                className: 'h-9 w-9 rounded-full object-cover',
                              })
                            : ((Vt == null ? void 0 : Vt.display_name) || 'R')
                                .slice(0, 1)
                                .toUpperCase(),
                      }),
                    ],
                  }),
                ],
              }),
              nt &&
                m.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-[#1ed760]/30 bg-[#1ed760]/15 px-4 py-2 text-xs text-[#1ed760]',
                  children: nt,
                }),
              m.jsx(Xd, {
                mode: 'wait',
                children: m.jsxs(
                  fe.div,
                  {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    exit: { opacity: 0, y: -8 },
                    transition: { duration: 0.18 },
                    children: [
                      o === 'home' &&
                        m.jsx(z4, {
                          loading: h,
                          shelves: p,
                          recentTracks: x,
                          offlineTracks: st,
                          onPlayTrack: me,
                          onOpenStore: () => c('store'),
                        }),
                      o === 'search' &&
                        m.jsxs('div', {
                          className: 'space-y-4',
                          children: [
                            m.jsxs('div', {
                              className: 'flex gap-2',
                              children: [
                                m.jsx('input', {
                                  value: V,
                                  onChange: (W) => q(W.target.value),
                                  onKeyDown: (W) => W.key === 'Enter' && void Ot(),
                                  placeholder: 'Songs, artists, podcasts...',
                                  className:
                                    'flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45',
                                }),
                                m.jsx('button', {
                                  onClick: () => void Ot(),
                                  className:
                                    'rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black',
                                  children: 'Search',
                                }),
                              ],
                            }),
                            m.jsx('div', {
                              className: 'space-y-2',
                              children: Y.map((W, Mt) =>
                                m.jsxs(
                                  'div',
                                  {
                                    className:
                                      'flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5',
                                    children: [
                                      m.jsxs('button', {
                                        onClick: () => void me(W),
                                        className: 'min-w-0 flex-1 text-left',
                                        children: [
                                          m.jsx('div', {
                                            className: 'truncate text-sm font-semibold',
                                            children: W.title,
                                          }),
                                          m.jsx('div', {
                                            className: 'truncate text-xs text-white/55',
                                            children: W.artist,
                                          }),
                                        ],
                                      }),
                                      m.jsx('button', {
                                        onClick: () => void A4(W).then(() => void se()),
                                        className:
                                          'rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15',
                                        children: 'Save Offline',
                                      }),
                                    ],
                                  },
                                  `${W.title}-${Mt}`
                                )
                              ),
                            }),
                          ],
                        }),
                      o === 'library' &&
                        m.jsx(V4, {
                          offlineTracks: st,
                          localTracks: ct,
                          recentTracks: x,
                          onPlayTrack: me,
                          onPickLocalFolder: (W) => {
                            W &&
                              ht(
                                Array.from(W)
                                  .filter((Mt) => Mt.type.startsWith('audio/'))
                                  .map((Mt) => ({
                                    title: Mt.name,
                                    artist: 'Local File',
                                    objectUrl: URL.createObjectURL(Mt),
                                  }))
                              );
                          },
                          onOpenStore: () => c('store'),
                        }),
                      o === 'store' &&
                        m.jsx(B4, {
                          extensions: y,
                          repos: w,
                          onRefresh: () => void se(),
                          onAddRepo: async (W) => {
                            (await Xt('/api/v1/extensions/repos', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ url: W }),
                            }),
                              await se());
                          },
                          onUploadZip: async (W) => {
                            const Mt = new FormData();
                            (Mt.append('file', W),
                              await fetch(`${fn}/api/v1/extensions/upload`, {
                                method: 'POST',
                                body: Mt,
                              }),
                              await se());
                          },
                          onToggleExtension: async (W, Mt) => {
                            (await Xt(`/api/v1/extensions/${W}/toggle`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ enabled: Mt }),
                            }),
                              await se());
                          },
                          onApproveUpdate: async (W) => {
                            (await Xt(`/api/v1/extensions/${W}/approve-update`, { method: 'POST' }),
                              await se());
                          },
                        }),
                    ],
                  },
                  o
                ),
              }),
            ],
          }),
        ],
      }),
      X &&
        m.jsx('div', {
          className: 'fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96',
          style: { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' },
          children: m.jsxs('div', {
            className:
              'glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5',
            children: [
              m.jsxs('button', {
                onClick: () => bt(!0),
                className: 'flex min-w-0 flex-1 items-center gap-3 text-left',
                children: [
                  m.jsx('img', {
                    src: X.artwork || `${fn}/icon.png`,
                    alt: '',
                    className: 'h-10 w-10 shrink-0 rounded-xl object-cover',
                  }),
                  m.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      m.jsx('div', {
                        className: 'truncate text-sm font-semibold',
                        children: X.title,
                      }),
                      m.jsx('div', {
                        className: 'truncate text-xs text-white/55',
                        children: X.artist,
                      }),
                    ],
                  }),
                ],
              }),
              m.jsxs('div', {
                className: 'flex items-center gap-1',
                children: [
                  m.jsx('button', {
                    onClick: () => We(-1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: m.jsx(Ho, { className: 'h-4 w-4' }),
                  }),
                  m.jsx('button', {
                    onClick: Pt,
                    className: 'grid h-9 w-9 place-items-center rounded-full bg-white text-black',
                    children: F
                      ? m.jsx(Lo, { className: 'h-4 w-4' })
                      : m.jsx(dl, { className: 'h-4 w-4 fill-current' }),
                  }),
                  m.jsx('button', {
                    onClick: () => We(1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: m.jsx(Yo, { className: 'h-4 w-4' }),
                  }),
                  m.jsx('button', {
                    onClick: () => bt(!0),
                    className: 'hidden p-2 text-white/65 hover:text-white sm:block',
                    children: m.jsx(jo, { className: 'h-4 w-4' }),
                  }),
                  m.jsx('button', {
                    onClick: () => bt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: m.jsx(m4, { className: 'h-3.5 w-3.5' }),
                  }),
                ],
              }),
            ],
          }),
        }),
      m.jsx(M4, {
        className: 'md:hidden',
        tabs: [
          { id: 'home', label: 'Home', icon: m.jsx(md, { className: 'h-5 w-5' }) },
          {
            id: 'library',
            label: 'Your Library',
            icon: m.jsx(pd, { className: 'h-5 w-5' }),
            activeMatch: o === 'library' || o === 'store',
          },
        ],
        activeTab: o,
        onSelect: (W) => c(W),
        actionButton: {
          ariaLabel: 'Search',
          icon: m.jsx(yd, { className: 'h-5 w-5' }),
          active: o === 'search',
          onClick: () => c('search'),
        },
      }),
      m.jsx(U4, {
        open: k,
        guestEnabled: !!(Vt != null && Vt.public_guest_mode_enabled),
        oidc: Vt == null ? void 0 : Vt.oidc,
        onClose: Vt != null && Vt.authenticated ? () => at(!1) : void 0,
        onAuthenticated: se,
        onShowPassQr: async () => {
          const W = await Xt('/api/v1/pass/qr');
          Nt(W);
        },
      }),
      m.jsx(L4, {
        open: it,
        user: Vt,
        capabilities: z,
        sessionUrl: It,
        onClose: () => yt(!1),
        onOpenLogin: () => at(!0),
        onOpenStore: () => c('store'),
        onOpenTv: () => r(!0),
        onOpenPassQr: async () => {
          const W = await Xt('/api/v1/pass/qr');
          Nt(W);
        },
        onCreateSession: ze,
        onLogout: async () => {
          (await Xt('/api/v1/auth/logout', { method: 'POST' }), yt(!1), await se());
        },
      }),
      St &&
        m.jsx('div', {
          className:
            'fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl',
          children: m.jsxs('div', {
            className: 'glass-panel w-full max-w-sm space-y-3 rounded-3xl p-5 text-center',
            children: [
              m.jsxs('div', {
                className: 'flex items-center justify-between',
                children: [
                  m.jsxs('span', {
                    className: 'flex items-center gap-2 text-sm font-bold',
                    children: [
                      m.jsx(Zd, { className: 'h-4 w-4 text-[#1ed760]' }),
                      ' Revera PassSender',
                    ],
                  }),
                  m.jsx('button', {
                    onClick: () => Nt(null),
                    className: 'rounded-full bg-white/10 p-1.5',
                    children: m.jsx(ws, { className: 'h-4 w-4' }),
                  }),
                ],
              }),
              m.jsx('p', {
                className: 'text-xs text-white/60',
                children: 'Scan in the Revera Android app to transfer cookies & extensions.',
              }),
              m.jsx('code', {
                className: 'block break-all rounded-2xl bg-black/60 p-3 text-[10px] text-[#1ed760]',
                children: St.payload || St.qr_url,
              }),
            ],
          }),
        }),
      m.jsx(j4, {
        open: mt,
        onClose: () => bt(!1),
        track: X,
        isPlaying: F,
        onTogglePlay: Pt,
        onPrev: () => We(-1),
        onNext: () => We(1),
        onCast: () => Ln('Use Cast button or TV mode to cast playback'),
        queue: Z,
        onReorderQueue: K,
        onSelectTrack: me,
        lyricsLines: Ct,
        currentTime: 0,
      }),
    ],
  });
}
G2.createRoot(document.getElementById('root')).render(
  m.jsx(B.StrictMode, { children: m.jsx(q4, {}) })
);
