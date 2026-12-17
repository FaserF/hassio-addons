(function () {
  const l = document.createElement('link').relList;
  if (l && l.supports && l.supports('modulepreload')) return;
  for (const c of document.querySelectorAll('link[rel="modulepreload"]')) u(c);
  new MutationObserver((c) => {
    for (const m of c)
      if (m.type === 'childList')
        for (const d of m.addedNodes) d.tagName === 'LINK' && d.rel === 'modulepreload' && u(d);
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
  function u(c) {
    if (c.ep) return;
    c.ep = !0;
    const m = o(c);
    fetch(c.href, m);
  }
})();
var Lf = { exports: {} },
  Ns = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Vy;
function tw() {
  if (Vy) return Ns;
  Vy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.fragment');
  function o(u, c, m) {
    var d = null;
    if ((m !== void 0 && (d = '' + m), c.key !== void 0 && (d = '' + c.key), 'key' in c)) {
      m = {};
      for (var p in c) p !== 'key' && (m[p] = c[p]);
    } else m = c;
    return ((c = m.ref), { $$typeof: i, type: u, key: d, ref: c !== void 0 ? c : null, props: m });
  }
  return ((Ns.Fragment = l), (Ns.jsx = o), (Ns.jsxs = o), Ns);
}
var Uy;
function ew() {
  return (Uy || ((Uy = 1), (Lf.exports = tw())), Lf.exports);
}
var f = ew(),
  Bf = { exports: {} },
  pt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Ly;
function nw() {
  if (Ly) return pt;
  Ly = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.portal'),
    o = Symbol.for('react.fragment'),
    u = Symbol.for('react.strict_mode'),
    c = Symbol.for('react.profiler'),
    m = Symbol.for('react.consumer'),
    d = Symbol.for('react.context'),
    p = Symbol.for('react.forward_ref'),
    x = Symbol.for('react.suspense'),
    b = Symbol.for('react.memo'),
    g = Symbol.for('react.lazy'),
    y = Symbol.for('react.activity'),
    w = Symbol.for('react.view_transition'),
    A = Symbol.iterator;
  function T(E) {
    return E === null || typeof E != 'object'
      ? null
      : ((E = (A && E[A]) || E['@@iterator']), typeof E == 'function' ? E : null);
  }
  var j = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    O = Object.assign,
    U = {};
  function H(E, Z, st) {
    ((this.props = E), (this.context = Z), (this.refs = U), (this.updater = st || j));
  }
  ((H.prototype.isReactComponent = {}),
    (H.prototype.setState = function (E, Z) {
      if (typeof E != 'object' && typeof E != 'function' && E != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, E, Z, 'setState');
    }),
    (H.prototype.forceUpdate = function (E) {
      this.updater.enqueueForceUpdate(this, E, 'forceUpdate');
    }));
  function Y() {}
  Y.prototype = H.prototype;
  function X(E, Z, st) {
    ((this.props = E), (this.context = Z), (this.refs = U), (this.updater = st || j));
  }
  var Q = (X.prototype = new Y());
  ((Q.constructor = X), O(Q, H.prototype), (Q.isPureReactComponent = !0));
  var W = Array.isArray;
  function G() {}
  var k = { H: null, A: null, T: null, S: null },
    $ = Object.prototype.hasOwnProperty;
  function P(E, Z, st) {
    var ot = st.ref;
    return { $$typeof: i, type: E, key: Z, ref: ot !== void 0 ? ot : null, props: st };
  }
  function it(E, Z) {
    return P(E.type, Z, E.props);
  }
  function dt(E) {
    return typeof E == 'object' && E !== null && E.$$typeof === i;
  }
  function yt(E) {
    var Z = { '=': '=0', ':': '=2' };
    return (
      '$' +
      E.replace(/[=:]/g, function (st) {
        return Z[st];
      })
    );
  }
  var St = /\/+/g;
  function gt(E, Z) {
    return typeof E == 'object' && E !== null && E.key != null ? yt('' + E.key) : Z.toString(36);
  }
  function F(E) {
    switch (E.status) {
      case 'fulfilled':
        return E.value;
      case 'rejected':
        throw E.reason;
      default:
        switch (
          (typeof E.status == 'string'
            ? E.then(G, G)
            : ((E.status = 'pending'),
              E.then(
                function (Z) {
                  E.status === 'pending' && ((E.status = 'fulfilled'), (E.value = Z));
                },
                function (Z) {
                  E.status === 'pending' && ((E.status = 'rejected'), (E.reason = Z));
                }
              )),
          E.status)
        ) {
          case 'fulfilled':
            return E.value;
          case 'rejected':
            throw E.reason;
        }
    }
    throw E;
  }
  function q(E, Z, st, ot, bt) {
    var Ct = typeof E;
    (Ct === 'undefined' || Ct === 'boolean') && (E = null);
    var Tt = !1;
    if (E === null) Tt = !0;
    else
      switch (Ct) {
        case 'bigint':
        case 'string':
        case 'number':
          Tt = !0;
          break;
        case 'object':
          switch (E.$$typeof) {
            case i:
            case l:
              Tt = !0;
              break;
            case g:
              return ((Tt = E._init), q(Tt(E._payload), Z, st, ot, bt));
          }
      }
    if (Tt)
      return (
        (bt = bt(E)),
        (Tt = ot === '' ? '.' + gt(E, 0) : ot),
        W(bt)
          ? ((st = ''),
            Tt != null && (st = Tt.replace(St, '$&/') + '/'),
            q(bt, Z, st, '', function (Ze) {
              return Ze;
            }))
          : bt != null &&
            (dt(bt) &&
              (bt = it(
                bt,
                st +
                  (bt.key == null || (E && E.key === bt.key)
                    ? ''
                    : ('' + bt.key).replace(St, '$&/') + '/') +
                  Tt
              )),
            Z.push(bt)),
        1
      );
    Tt = 0;
    var et = ot === '' ? '.' : ot + ':';
    if (W(E))
      for (var mt = 0; mt < E.length; mt++)
        ((ot = E[mt]), (Ct = et + gt(ot, mt)), (Tt += q(ot, Z, st, Ct, bt)));
    else if (((mt = T(E)), typeof mt == 'function'))
      for (E = mt.call(E), mt = 0; !(ot = E.next()).done;)
        ((ot = ot.value), (Ct = et + gt(ot, mt++)), (Tt += q(ot, Z, st, Ct, bt)));
    else if (Ct === 'object') {
      if (typeof E.then == 'function') return q(F(E), Z, st, ot, bt);
      throw (
        (Z = String(E)),
        Error(
          'Objects are not valid as a React child (found: ' +
            (Z === '[object Object]' ? 'object with keys {' + Object.keys(E).join(', ') + '}' : Z) +
            '). If you meant to render a collection of children, use an array instead.'
        )
      );
    }
    return Tt;
  }
  function J(E, Z, st) {
    if (E == null) return E;
    var ot = [],
      bt = 0;
    return (
      q(E, ot, '', '', function (Ct) {
        return Z.call(st, Ct, bt++);
      }),
      ot
    );
  }
  function ct(E) {
    if (E._status === -1) {
      var Z = E._result,
        st = Z();
      (st.then(
        function (ot) {
          (E._status === 0 || E._status === -1) &&
            ((E._status = 1),
            (E._result = ot),
            st.status === void 0 && ((st.status = 'fulfilled'), (st.value = ot)));
        },
        function (ot) {
          (E._status === 0 || E._status === -1) &&
            ((E._status = 2),
            (E._result = ot),
            st.status === void 0 && ((st.status = 'rejected'), (st.reason = ot)));
        }
      ),
        E._status === -1 && ((E._status = 0), (E._result = st)));
    }
    if (E._status === 1) return E._result.default;
    throw E._result;
  }
  var rt =
    typeof reportError == 'function'
      ? reportError
      : function (E) {
          if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
            var Z = new window.ErrorEvent('error', {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof E == 'object' && E !== null && typeof E.message == 'string'
                  ? String(E.message)
                  : String(E),
              error: E,
            });
            if (!window.dispatchEvent(Z)) return;
          } else if (typeof process == 'object' && typeof process.emit == 'function') {
            process.emit('uncaughtException', E);
            return;
          }
          console.error(E);
        };
  function Rt(E) {
    var Z = k.T,
      st = {};
    ((st.types = Z !== null ? Z.types : null), (k.T = st));
    try {
      var ot = E(),
        bt = k.S;
      (bt !== null && bt(st, ot),
        typeof ot == 'object' && ot !== null && typeof ot.then == 'function' && ot.then(G, rt));
    } catch (Ct) {
      rt(Ct);
    } finally {
      (Z !== null && st.types !== null && (Z.types = st.types), (k.T = Z));
    }
  }
  function lt(E) {
    var Z = k.T;
    if (Z !== null) {
      var st = Z.types;
      st === null ? (Z.types = [E]) : st.indexOf(E) === -1 && st.push(E);
    } else Rt(lt.bind(null, E));
  }
  var Pt = {
    map: J,
    forEach: function (E, Z, st) {
      J(
        E,
        function () {
          Z.apply(this, arguments);
        },
        st
      );
    },
    count: function (E) {
      var Z = 0;
      return (
        J(E, function () {
          Z++;
        }),
        Z
      );
    },
    toArray: function (E) {
      return (
        J(E, function (Z) {
          return Z;
        }) || []
      );
    },
    only: function (E) {
      if (!dt(E))
        throw Error('React.Children.only expected to receive a single React element child.');
      return E;
    },
  };
  return (
    (pt.Activity = y),
    (pt.Children = Pt),
    (pt.Component = H),
    (pt.Fragment = o),
    (pt.Profiler = c),
    (pt.PureComponent = X),
    (pt.StrictMode = u),
    (pt.Suspense = x),
    (pt.ViewTransition = w),
    (pt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = k),
    (pt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (E) {
        return k.H.useMemoCache(E);
      },
    }),
    (pt.addTransitionType = lt),
    (pt.cache = function (E) {
      return function () {
        return E.apply(null, arguments);
      };
    }),
    (pt.cacheSignal = function () {
      return null;
    }),
    (pt.cloneElement = function (E, Z, st) {
      if (E == null) throw Error('The argument must be a React element, but you passed ' + E + '.');
      var ot = O({}, E.props),
        bt = E.key;
      if (Z != null)
        for (Ct in (Z.key !== void 0 && (bt = '' + Z.key), Z))
          !$.call(Z, Ct) ||
            Ct === 'key' ||
            Ct === '__self' ||
            Ct === '__source' ||
            (Ct === 'ref' && Z.ref === void 0) ||
            (ot[Ct] = Z[Ct]);
      var Ct = arguments.length - 2;
      if (Ct === 1) ot.children = st;
      else if (1 < Ct) {
        for (var Tt = Array(Ct), et = 0; et < Ct; et++) Tt[et] = arguments[et + 2];
        ot.children = Tt;
      }
      return P(E.type, bt, ot);
    }),
    (pt.createContext = function (E) {
      return (
        (E = {
          $$typeof: d,
          _currentValue: E,
          _currentValue2: E,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (E.Provider = E),
        (E.Consumer = { $$typeof: m, _context: E }),
        E
      );
    }),
    (pt.createElement = function (E, Z, st) {
      var ot,
        bt = {},
        Ct = null;
      if (Z != null)
        for (ot in (Z.key !== void 0 && (Ct = '' + Z.key), Z))
          $.call(Z, ot) && ot !== 'key' && ot !== '__self' && ot !== '__source' && (bt[ot] = Z[ot]);
      var Tt = arguments.length - 2;
      if (Tt === 1) bt.children = st;
      else if (1 < Tt) {
        for (var et = Array(Tt), mt = 0; mt < Tt; mt++) et[mt] = arguments[mt + 2];
        bt.children = et;
      }
      if (E && E.defaultProps)
        for (ot in ((Tt = E.defaultProps), Tt)) bt[ot] === void 0 && (bt[ot] = Tt[ot]);
      return P(E, Ct, bt);
    }),
    (pt.createRef = function () {
      return { current: null };
    }),
    (pt.forwardRef = function (E) {
      return { $$typeof: p, render: E };
    }),
    (pt.isValidElement = dt),
    (pt.lazy = function (E) {
      return { $$typeof: g, _payload: { _status: -1, _result: E }, _init: ct };
    }),
    (pt.memo = function (E, Z) {
      return { $$typeof: b, type: E, compare: Z === void 0 ? null : Z };
    }),
    (pt.startTransition = Rt),
    (pt.unstable_useCacheRefresh = function () {
      return k.H.useCacheRefresh();
    }),
    (pt.use = function (E) {
      return k.H.use(E);
    }),
    (pt.useActionState = function (E, Z, st) {
      return k.H.useActionState(E, Z, st);
    }),
    (pt.useCallback = function (E, Z) {
      return k.H.useCallback(E, Z);
    }),
    (pt.useContext = function (E) {
      return k.H.useContext(E);
    }),
    (pt.useDebugValue = function () {}),
    (pt.useDeferredValue = function (E, Z) {
      return k.H.useDeferredValue(E, Z);
    }),
    (pt.useEffect = function (E, Z) {
      return k.H.useEffect(E, Z);
    }),
    (pt.useEffectEvent = function (E) {
      return k.H.useEffectEvent(E);
    }),
    (pt.useId = function () {
      return k.H.useId();
    }),
    (pt.useImperativeHandle = function (E, Z, st) {
      return k.H.useImperativeHandle(E, Z, st);
    }),
    (pt.useInsertionEffect = function (E, Z) {
      return k.H.useInsertionEffect(E, Z);
    }),
    (pt.useLayoutEffect = function (E, Z) {
      return k.H.useLayoutEffect(E, Z);
    }),
    (pt.useMemo = function (E, Z) {
      return k.H.useMemo(E, Z);
    }),
    (pt.useOptimistic = function (E, Z) {
      return k.H.useOptimistic(E, Z);
    }),
    (pt.useReducer = function (E, Z, st) {
      return k.H.useReducer(E, Z, st);
    }),
    (pt.useRef = function (E) {
      return k.H.useRef(E);
    }),
    (pt.useState = function (E) {
      return k.H.useState(E);
    }),
    (pt.useSyncExternalStore = function (E, Z, st) {
      return k.H.useSyncExternalStore(E, Z, st);
    }),
    (pt.useTransition = function () {
      return k.H.useTransition();
    }),
    (pt.version = '19.3.1'),
    pt
  );
}
var By;
function Bd() {
  return (By || ((By = 1), (Bf.exports = nw())), Bf.exports);
}
var z = Bd(),
  Hf = { exports: {} },
  js = {},
  kf = { exports: {} },
  qf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Hy;
function aw() {
  return (
    Hy ||
      ((Hy = 1),
      (function (i) {
        function l(F, q) {
          var J = F.length;
          F.push(q);
          t: for (; 0 < J;) {
            var ct = (J - 1) >>> 1,
              rt = F[ct];
            if (0 < c(rt, q)) ((F[ct] = q), (F[J] = rt), (J = ct));
            else break t;
          }
        }
        function o(F) {
          return F.length === 0 ? null : F[0];
        }
        function u(F) {
          if (F.length === 0) return null;
          var q = F[0],
            J = F.pop();
          if (J !== q) {
            F[0] = J;
            t: for (var ct = 0, rt = F.length, Rt = rt >>> 1; ct < Rt;) {
              var lt = 2 * (ct + 1) - 1,
                Pt = F[lt],
                E = lt + 1,
                Z = F[E];
              if (0 > c(Pt, J))
                E < rt && 0 > c(Z, Pt)
                  ? ((F[ct] = Z), (F[E] = J), (ct = E))
                  : ((F[ct] = Pt), (F[lt] = J), (ct = lt));
              else if (E < rt && 0 > c(Z, J)) ((F[ct] = Z), (F[E] = J), (ct = E));
              else break t;
            }
          }
          return q;
        }
        function c(F, q) {
          var J = F.sortIndex - q.sortIndex;
          return J !== 0 ? J : F.id - q.id;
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
          var d = Date,
            p = d.now();
          i.unstable_now = function () {
            return d.now() - p;
          };
        }
        var x = [],
          b = [],
          g = 1,
          y = null,
          w = 3,
          A = !1,
          T = !1,
          j = !1,
          O = !1,
          U = typeof setTimeout == 'function' ? setTimeout : null,
          H = typeof clearTimeout == 'function' ? clearTimeout : null,
          Y = typeof setImmediate < 'u' ? setImmediate : null;
        function X(F) {
          for (var q = o(b); q !== null;) {
            if (q.callback === null) u(b);
            else if (q.startTime <= F) (u(b), (q.sortIndex = q.expirationTime), l(x, q));
            else break;
            q = o(b);
          }
        }
        function Q(F) {
          if (((j = !1), X(F), !T))
            if (o(x) !== null) ((T = !0), W || ((W = !0), dt()));
            else {
              var q = o(b);
              q !== null && gt(Q, q.startTime - F);
            }
        }
        var W = !1,
          G = -1,
          k = 5,
          $ = -1;
        function P() {
          return O ? !0 : !(i.unstable_now() - $ < k);
        }
        function it() {
          if (((O = !1), W)) {
            var F = i.unstable_now();
            $ = F;
            var q = !0;
            try {
              t: {
                ((T = !1), j && ((j = !1), H(G), (G = -1)), (A = !0));
                var J = w;
                try {
                  e: {
                    for (X(F), y = o(x); y !== null && !(y.expirationTime > F && P());) {
                      var ct = y.callback;
                      if (typeof ct == 'function') {
                        ((y.callback = null), (w = y.priorityLevel));
                        var rt = ct(y.expirationTime <= F);
                        if (((F = i.unstable_now()), typeof rt == 'function')) {
                          ((y.callback = rt), X(F), (q = !0));
                          break e;
                        }
                        (y === o(x) && u(x), X(F));
                      } else u(x);
                      y = o(x);
                    }
                    if (y !== null) q = !0;
                    else {
                      var Rt = o(b);
                      (Rt !== null && gt(Q, Rt.startTime - F), (q = !1));
                    }
                  }
                  break t;
                } finally {
                  ((y = null), (w = J), (A = !1));
                }
                q = void 0;
              }
            } finally {
              q ? dt() : (W = !1);
            }
          }
        }
        var dt;
        if (typeof Y == 'function')
          dt = function () {
            Y(it);
          };
        else if (typeof MessageChannel < 'u') {
          var yt = new MessageChannel(),
            St = yt.port2;
          ((yt.port1.onmessage = it),
            (dt = function () {
              St.postMessage(null);
            }));
        } else
          dt = function () {
            U(it, 0);
          };
        function gt(F, q) {
          G = U(function () {
            F(i.unstable_now());
          }, q);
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
              : (k = 0 < F ? Math.floor(1e3 / F) : 5);
          }),
          (i.unstable_getCurrentPriorityLevel = function () {
            return w;
          }),
          (i.unstable_next = function (F) {
            switch (w) {
              case 1:
              case 2:
              case 3:
                var q = 3;
                break;
              default:
                q = w;
            }
            var J = w;
            w = q;
            try {
              return F();
            } finally {
              w = J;
            }
          }),
          (i.unstable_requestPaint = function () {
            O = !0;
          }),
          (i.unstable_runWithPriority = function (F, q) {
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
            var J = w;
            w = F;
            try {
              return q();
            } finally {
              w = J;
            }
          }),
          (i.unstable_scheduleCallback = function (F, q, J) {
            var ct = i.unstable_now();
            switch (
              (typeof J == 'object' && J !== null
                ? ((J = J.delay), (J = typeof J == 'number' && 0 < J ? ct + J : ct))
                : (J = ct),
              F)
            ) {
              case 1:
                var rt = -1;
                break;
              case 2:
                rt = 250;
                break;
              case 5:
                rt = 1073741823;
                break;
              case 4:
                rt = 1e4;
                break;
              default:
                rt = 5e3;
            }
            return (
              (rt = J + rt),
              (F = {
                id: g++,
                callback: q,
                priorityLevel: F,
                startTime: J,
                expirationTime: rt,
                sortIndex: -1,
              }),
              J > ct
                ? ((F.sortIndex = J),
                  l(b, F),
                  o(x) === null && F === o(b) && (j ? (H(G), (G = -1)) : (j = !0), gt(Q, J - ct)))
                : ((F.sortIndex = rt), l(x, F), T || A || ((T = !0), W || ((W = !0), dt()))),
              F
            );
          }),
          (i.unstable_shouldYield = P),
          (i.unstable_wrapCallback = function (F) {
            var q = w;
            return function () {
              var J = w;
              w = q;
              try {
                return F.apply(this, arguments);
              } finally {
                w = J;
              }
            };
          }));
      })(qf)),
    qf
  );
}
var ky;
function iw() {
  return (ky || ((ky = 1), (kf.exports = aw())), kf.exports);
}
var Yf = { exports: {} },
  Me = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var qy;
function lw() {
  if (qy) return Me;
  qy = 1;
  var i = Bd();
  function l(g) {
    var y = 'https://react.dev/errors/' + g;
    if (1 < arguments.length) {
      y += '?args[]=' + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++) y += '&args[]=' + encodeURIComponent(arguments[w]);
    }
    return (
      'Minified React error #' +
      g +
      '; visit ' +
      y +
      ' for the full message or use the non-minified dev environment for full errors and additional helpful warnings.'
    );
  }
  function o() {}
  var u = {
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
    d = Symbol.for('react.optimistic_key');
  function p(g, y, w) {
    var A = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: A == null ? null : A === d ? d : '' + A,
      children: g,
      containerInfo: y,
      implementation: w,
    };
  }
  var x = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function b(g, y) {
    if (g === 'font') return '';
    if (typeof y == 'string') return y === 'use-credentials' ? y : '';
  }
  return (
    (Me.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = u),
    (Me.browser = function (g) {
      return { $$typeof: m, _reason: g };
    }),
    (Me.createPortal = function (g, y) {
      var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!y || (y.nodeType !== 1 && y.nodeType !== 9 && y.nodeType !== 11)) throw Error(l(299));
      return p(g, y, null, w);
    }),
    (Me.flushSync = function (g) {
      var y = x.T,
        w = u.p;
      try {
        if (((x.T = null), (u.p = 2), g)) return g();
      } finally {
        ((x.T = y), (u.p = w), u.d.f());
      }
    }),
    (Me.preconnect = function (g, y) {
      typeof g == 'string' &&
        (y
          ? ((y = y.crossOrigin),
            (y = typeof y == 'string' ? (y === 'use-credentials' ? y : '') : void 0))
          : (y = null),
        u.d.C(g, y));
    }),
    (Me.prefetchDNS = function (g) {
      typeof g == 'string' && u.d.D(g);
    }),
    (Me.preinit = function (g, y) {
      if (typeof g == 'string' && y && typeof y.as == 'string') {
        var w = y.as,
          A = b(w, y.crossOrigin),
          T = typeof y.integrity == 'string' ? y.integrity : void 0,
          j = typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0;
        w === 'style'
          ? u.d.S(g, typeof y.precedence == 'string' ? y.precedence : void 0, {
              crossOrigin: A,
              integrity: T,
              fetchPriority: j,
            })
          : w === 'script' &&
            u.d.X(g, {
              crossOrigin: A,
              integrity: T,
              fetchPriority: j,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            });
      }
    }),
    (Me.preinitModule = function (g, y) {
      if (typeof g == 'string')
        if (typeof y == 'object' && y !== null) {
          if (y.as == null || y.as === 'script') {
            var w = b(y.as, y.crossOrigin);
            u.d.M(g, {
              crossOrigin: w,
              integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
              fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
            });
          }
        } else y == null && u.d.M(g);
    }),
    (Me.preload = function (g, y) {
      if (typeof g == 'string' && typeof y == 'object' && y !== null && typeof y.as == 'string') {
        var w = y.as,
          A = b(w, y.crossOrigin);
        u.d.L(g, w, {
          crossOrigin: A,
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
    (Me.preloadModule = function (g, y) {
      if (typeof g == 'string')
        if (y) {
          var w = b(y.as, y.crossOrigin);
          u.d.m(g, {
            as: typeof y.as == 'string' && y.as !== 'script' ? y.as : void 0,
            crossOrigin: w,
            integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
            nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
          });
        } else u.d.m(g);
    }),
    (Me.requestFormReset = function (g) {
      u.d.r(g);
    }),
    (Me.unstable_batchedUpdates = function (g, y) {
      return g(y);
    }),
    (Me.useFormState = function (g, y, w) {
      return x.H.useFormState(g, y, w);
    }),
    (Me.useFormStatus = function () {
      return x.H.useHostTransitionStatus();
    }),
    (Me.version = '19.3.1'),
    Me
  );
}
var Yy;
function sw() {
  if (Yy) return Yf.exports;
  Yy = 1;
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
  return (i(), (Yf.exports = lw()), Yf.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var Gy;
function ow() {
  if (Gy) return js;
  Gy = 1;
  var i = iw(),
    l = Bd(),
    o = sw();
  function u(t) {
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
  function x(t) {
    if (m(t) !== t) throw Error(u(188));
  }
  function b(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = m(t)), e === null)) throw Error(u(188));
      return e !== t ? null : t;
    }
    for (var n = t, a = e; ;) {
      var s = n.return;
      if (s === null) break;
      var r = s.alternate;
      if (r === null) {
        if (((a = s.return), a !== null)) {
          n = a;
          continue;
        }
        break;
      }
      if (s.child === r.child) {
        for (r = s.child; r;) {
          if (r === n) return (x(s), t);
          if (r === a) return (x(s), e);
          r = r.sibling;
        }
        throw Error(u(188));
      }
      if (n.return !== a.return) ((n = s), (a = r));
      else {
        for (var h = !1, v = s.child; v;) {
          if (v === n) {
            ((h = !0), (n = s), (a = r));
            break;
          }
          if (v === a) {
            ((h = !0), (a = s), (n = r));
            break;
          }
          v = v.sibling;
        }
        if (!h) {
          for (v = r.child; v;) {
            if (v === n) {
              ((h = !0), (n = r), (a = s));
              break;
            }
            if (v === a) {
              ((h = !0), (a = r), (n = s));
              break;
            }
            v = v.sibling;
          }
          if (!h) throw Error(u(189));
        }
      }
      if (n.alternate !== a) throw Error(u(190));
    }
    if (n.tag !== 3) throw Error(u(188));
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
  function y(t, e, n, a, s, r) {
    for (; t !== null;) {
      if (
        ((t.tag === 5 || t.tag === 27 || t.tag === 6) && n(t, a, s, r)) ||
        ((t.tag !== 22 || t.memoizedState === null) &&
          (e || (t.tag !== 5 && t.tag !== 27)) &&
          y(t.child, e, n, a, s, r))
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
  function A(t) {
    var e = !1;
    for (
      t = t.return;
      t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27));
    )
      t = t.return;
    return e;
  }
  function T(t) {
    var e = [null, null],
      n = w(t);
    return (n === null || j(e, t, n.child, { foundSelf: !1 }), e);
  }
  function j(t, e, n, a) {
    for (; n !== null;) {
      if (n === e) a.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (a.foundSelf) return ((t[1] = n), !0);
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && j(t, e, n.child, a)) return !0;
      n = n.sibling;
    }
    return !1;
  }
  function O(t) {
    switch (t.tag) {
      case 5:
      case 27:
      case 6:
        return t.stateNode;
      case 3:
        return t.stateNode.containerInfo;
      default:
        throw Error(u(559));
    }
  }
  var U = null,
    H = null;
  function Y(t, e, n) {
    return t === n ? !0 : t === e ? ((U = t), !0) : !1;
  }
  function X(t, e, n) {
    return t === n ? ((H = t), !1) : t === e ? (H !== null && (U = t), !0) : !1;
  }
  function Q(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function W(t, e, n) {
    for (var a = 0, s = t; s; s = n(s)) a++;
    s = 0;
    for (var r = e; r; r = n(r)) s++;
    for (; 0 < a - s;) ((t = n(t)), a--);
    for (; 0 < s - a;) ((e = n(e)), s--);
    for (; a--;) {
      if (t === e || (e !== null && t === e.alternate)) return t;
      ((t = n(t)), (e = n(e)));
    }
    return null;
  }
  var G = Object.assign,
    k = Symbol.for('react.element'),
    $ = Symbol.for('react.transitional.element'),
    P = Symbol.for('react.portal'),
    it = Symbol.for('react.fragment'),
    dt = Symbol.for('react.strict_mode'),
    yt = Symbol.for('react.profiler'),
    St = Symbol.for('react.consumer'),
    gt = Symbol.for('react.context'),
    F = Symbol.for('react.forward_ref'),
    q = Symbol.for('react.suspense'),
    J = Symbol.for('react.suspense_list'),
    ct = Symbol.for('react.memo'),
    rt = Symbol.for('react.lazy'),
    Rt = Symbol.for('react.activity'),
    lt = Symbol.for('react.legacy_hidden'),
    Pt = Symbol.for('react.memo_cache_sentinel'),
    E = Symbol.for('react.view_transition'),
    Z = Symbol.for('react.recoverable'),
    st = Symbol.iterator;
  function ot(t) {
    return t === null || typeof t != 'object'
      ? null
      : ((t = (st && t[st]) || t['@@iterator']), typeof t == 'function' ? t : null);
  }
  var bt = Symbol.for('react.client.reference');
  function Ct(t) {
    if (t == null) return null;
    if (typeof t == 'function') return t.$$typeof === bt ? null : t.displayName || t.name || null;
    if (typeof t == 'string') return t;
    switch (t) {
      case it:
        return 'Fragment';
      case yt:
        return 'Profiler';
      case dt:
        return 'StrictMode';
      case q:
        return 'Suspense';
      case J:
        return 'SuspenseList';
      case Rt:
        return 'Activity';
      case E:
        return 'ViewTransition';
    }
    if (typeof t == 'object')
      switch (t.$$typeof) {
        case P:
          return 'Portal';
        case gt:
          return t.displayName || 'Context';
        case St:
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
        case ct:
          return ((e = t.displayName || null), e !== null ? e : Ct(t.type) || 'Memo');
        case rt:
          ((e = t._payload), (t = t._init));
          try {
            return Ct(t(e));
          } catch {}
      }
    return null;
  }
  var Tt = Array.isArray,
    et = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    mt = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    Ze = { pending: !1, data: null, method: null, action: null },
    Al = [],
    Gn = -1;
  function nn(t) {
    return { current: t };
  }
  function ae(t) {
    0 > Gn || ((t.current = Al[Gn]), (Al[Gn] = null), Gn--);
  }
  function kt(t, e) {
    (Gn++, (Al[Gn] = t.current), (t.current = e));
  }
  var an = nn(null),
    Ya = nn(null),
    En = nn(null),
    Ei = nn(null);
  function qt(t, e) {
    switch ((kt(En, e), kt(Ya, t), kt(an, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? X0(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = X0(e)), (t = Q0(e, t)));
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
    (ae(an), kt(an, t));
  }
  function ca() {
    (ae(an), ae(Ya), ae(En));
  }
  function El(t) {
    var e = t.memoizedState;
    (e !== null && ((pl._currentValue = e.memoizedState), kt(Ei, t)), (e = an.current));
    var n = Q0(e, t.type);
    e !== n && (kt(Ya, t), kt(an, n));
  }
  function Xn(t) {
    (Ya.current === t && (ae(an), ae(Ya)), Ei.current === t && (ae(Ei), (pl._currentValue = Ze)));
  }
  var Cl, Ga;
  function pe(t) {
    if (Cl === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((Cl = (e && e[1]) || ''),
          (Ga =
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
      Cl +
      t +
      Ga
    );
  }
  var Xa = !1;
  function Ci(t, e) {
    if (!t || Xa) return '';
    Xa = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function () {
          try {
            if (e) {
              var B = function () {
                throw Error();
              };
              if (
                (Object.defineProperty(B.prototype, 'props', {
                  set: function () {
                    throw Error();
                  },
                }),
                typeof Reflect == 'object' && Reflect.construct)
              ) {
                try {
                  Reflect.construct(B, []);
                } catch (I) {
                  var C = I;
                }
                Reflect.construct(t, [], B);
              } else {
                try {
                  B.call();
                } catch (I) {
                  C = I;
                }
                B = !1;
                try {
                  var _ = Object.getOwnPropertyDescriptor(t.prototype, 'props');
                  (Object.defineProperty(t.prototype, 'props', {
                    configurable: !0,
                    set: function () {
                      throw Error();
                    },
                  }),
                    (B = !0),
                    new t());
                } finally {
                  B &&
                    (_ !== void 0
                      ? Object.defineProperty(t.prototype, 'props', _)
                      : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (I) {
                C = I;
              }
              (B = t()) && typeof B.catch == 'function' && B.catch(function () {});
            }
          } catch (I) {
            if (I && C && typeof I.stack == 'string') return [I.stack, C.stack];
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
      var r = a.DetermineComponentFrameRoot(),
        h = r[0],
        v = r[1];
      if (h && v) {
        var S = h.split(`
`),
          D = v.split(`
`);
        for (s = a = 0; a < S.length && !S[a].includes('DetermineComponentFrameRoot');) a++;
        for (; s < D.length && !D[s].includes('DetermineComponentFrameRoot');) s++;
        if (a === S.length || s === D.length)
          for (a = S.length - 1, s = D.length - 1; 1 <= a && 0 <= s && S[a] !== D[s];) s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (S[a] !== D[s]) {
            if (a !== 1 || s !== 1)
              do
                if ((a--, s--, 0 > s || S[a] !== D[s])) {
                  var V =
                    `
` + S[a].replace(' at new ', ' at ');
                  return (
                    t.displayName &&
                      V.includes('<anonymous>') &&
                      (V = V.replace('<anonymous>', t.displayName)),
                    V
                  );
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      ((Xa = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? pe(n) : '';
  }
  function Ks(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return pe(t.type);
      case 16:
        return pe('Lazy');
      case 13:
        return t.child !== e && e !== null ? pe('Suspense Fallback') : pe('Suspense');
      case 19:
        return pe('SuspenseList');
      case 0:
      case 15:
        return Ci(t.type, !1);
      case 11:
        return Ci(t.type.render, !1);
      case 1:
        return Ci(t.type, !0);
      case 31:
        return pe('Activity');
      case 30:
        return pe('ViewTransition');
      default:
        return '';
    }
  }
  function oe(t) {
    try {
      var e = '',
        n = null;
      do ((e += Ks(t, n)), (n = t), (t = t.return));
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
  var ye = Object.prototype.hasOwnProperty,
    ze = i.unstable_scheduleCallback,
    gn = i.unstable_cancelCallback,
    Ml = i.unstable_shouldYield,
    Ps = i.unstable_requestPaint,
    ie = i.unstable_now,
    Js = i.unstable_getCurrentPriorityLevel,
    Dl = i.unstable_ImmediatePriority,
    Ol = i.unstable_UserBlockingPriority,
    Qa = i.unstable_NormalPriority,
    Fs = i.unstable_LowPriority,
    $s = i.unstable_IdlePriority,
    K = i.log,
    zt = i.unstable_setDisableYieldValue,
    Yt = null,
    Dt = null;
  function ge(t) {
    if ((typeof K == 'function' && zt(t), Dt && typeof Dt.setStrictMode == 'function'))
      try {
        Dt.setStrictMode(Yt, t);
      } catch {}
  }
  var le = Math.clz32 ? Math.clz32 : ur,
    Wt = Math.log,
    Is = Math.LN2;
  function ur(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((Wt(t) / Is) | 0)) | 0);
  }
  var Qn = 256,
    ln = 262144,
    Za = 4194304;
  function Ka(t) {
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
  function Ws(t, e, n) {
    var a = t.pendingLanes;
    if (a === 0) return 0;
    var s = 0,
      r = t.suspendedLanes,
      h = t.pingedLanes;
    t = t.warmLanes;
    var v = a & 134217727;
    return (
      v !== 0
        ? ((a = v & ~r),
          a !== 0
            ? (s = Ka(a))
            : ((h &= v), h !== 0 ? (s = Ka(h)) : n || ((n = v & ~t), n !== 0 && (s = Ka(n)))))
        : ((v = a & ~r),
          v !== 0
            ? (s = Ka(v))
            : h !== 0
              ? (s = Ka(h))
              : n || ((n = a & ~t), n !== 0 && (s = Ka(n)))),
      s === 0
        ? 0
        : e !== 0 &&
            e !== s &&
            (e & r) === 0 &&
            ((r = s & -s), (n = e & -e), r >= n || (r === 32 && (n & 4194048) !== 0))
          ? e
          : s
    );
  }
  function Rl(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function yh(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n;) {
        var a = 31 - le(n),
          s = 1 << a;
        ((e |= t[a]), (n &= ~s));
      }
    return e;
  }
  function mx(t, e) {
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
  function gh() {
    var t = Za;
    return ((Za <<= 1), (Za & 62914560) === 0 && (Za = 4194304), t);
  }
  function rr(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function zl(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function px(t, e, n, a, s, r) {
    var h = t.pendingLanes;
    ((t.pendingLanes = n),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= n),
      (t.entangledLanes &= n),
      (t.errorRecoveryDisabledLanes &= n),
      (t.shellSuspendCounter = 0));
    var v = t.entanglements,
      S = t.expirationTimes,
      D = t.hiddenUpdates;
    for (n = h & ~n; 0 < n;) {
      var V = 31 - le(n),
        B = 1 << V;
      ((v[V] = 0), (S[V] = -1));
      var C = D[V];
      if (C !== null)
        for (D[V] = null, V = 0; V < C.length; V++) {
          var _ = C[V];
          _ !== null && (_.lane &= -536870913);
        }
      n &= ~B;
    }
    (a !== 0 && vh(t, a, 0),
      r !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= r & ~(h & ~e)));
  }
  function vh(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - le(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (n & 261930)));
  }
  function xh(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var a = 31 - le(n),
        s = 1 << a;
      ((s & e) | (t[a] & e) && (t[a] |= e), (n &= ~s));
    }
  }
  function bh(t, e) {
    var n = e & -e;
    return ((n = (n & 42) !== 0 ? 1 : cr(n)), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n);
  }
  function cr(t) {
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
  function fr(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function wh() {
    var t = mt.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : Cy(t.type));
  }
  function Sh(t, e) {
    var n = mt.p;
    try {
      return ((mt.p = t), e());
    } finally {
      mt.p = n;
    }
  }
  var Zn = Math.random().toString(36).slice(2),
    Te = '__reactFiber$' + Zn,
    ke = '__reactProps$' + Zn,
    Mi = '__reactContainer$' + Zn,
    Th = '__reactEvents$' + Zn,
    yx = '__reactListeners$' + Zn,
    gx = '__reactHandles$' + Zn,
    Nh = '__reactResources$' + Zn,
    _l = '__reactMarker$' + Zn,
    to = '__reactLoad$' + Zn;
  function eo(t) {
    (delete t[Te], delete t[ke], delete t[yx], delete t[gx]);
  }
  function Pa(t) {
    var e;
    if ((e = t[Te])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[Mi] || n[Te])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = uy(t); t !== null;) {
            if ((n = t[Te])) return n;
            t = uy(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function Di(t) {
    if ((t = t[Te] || t[Mi])) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function Vl(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(u(33));
  }
  function Oi(t) {
    var e = t[Nh];
    return (e || (e = t[Nh] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function ve(t) {
    t[_l] = !0;
  }
  function jh(t) {
    t[to] = void 0;
  }
  var Ah = new Set(),
    Eh = {};
  function Ja(t, e) {
    (Ri(t, e), Ri(t + 'Capture', e));
  }
  function Ri(t, e) {
    for (Eh[t] = e, t = 0; t < e.length; t++) Ah.add(e[t]);
  }
  var vx = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    Ch = {},
    Mh = {};
  function xx(t) {
    return ye.call(Mh, t)
      ? !0
      : ye.call(Ch, t)
        ? !1
        : vx.test(t)
          ? (Mh[t] = !0)
          : ((Ch[t] = !0), !1);
  }
  var _t = !1;
  function Dh() {
    var t = _t;
    return ((_t = !1), t);
  }
  function no(t, e, n) {
    if (xx(e))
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
  function ao(t, e, n) {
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
  function Kn(t, e, n, a) {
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
  function Ke(t) {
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
  function Oh(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === 'input' && (e === 'checkbox' || e === 'radio');
  }
  function bx(t, e, n) {
    var a = Object.getOwnPropertyDescriptor(t.constructor.prototype, e);
    if (
      !t.hasOwnProperty(e) &&
      typeof a < 'u' &&
      typeof a.get == 'function' &&
      typeof a.set == 'function'
    ) {
      var s = a.get,
        r = a.set;
      return (
        Object.defineProperty(t, e, {
          configurable: !0,
          get: function () {
            return s.call(this);
          },
          set: function (h) {
            ((n = '' + h), r.call(this, h));
          },
        }),
        Object.defineProperty(t, e, { enumerable: a.enumerable }),
        {
          getValue: function () {
            return n;
          },
          setValue: function (h) {
            n = '' + h;
          },
          stopTracking: function () {
            ((t._valueTracker = null), delete t[e]);
          },
        }
      );
    }
  }
  function dr(t) {
    if (!t._valueTracker) {
      var e = Oh(t) ? 'checked' : 'value';
      t._valueTracker = bx(t, e, '' + t[e]);
    }
  }
  function Rh(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      a = '';
    return (
      t && (a = Oh(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = a),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var wx = /[\n"\\]/g;
  function sn(t) {
    return t.replace(wx, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function hr(t, e, n, a, s, r, h, v) {
    ((t.name = ''),
      h != null && typeof h != 'function' && typeof h != 'symbol' && typeof h != 'boolean'
        ? (t.type = h)
        : t.removeAttribute('type'),
      e != null
        ? h === 'number'
          ? ((e === 0 && t.value === '') || t.value != e) && (t.value = '' + Ke(e))
          : t.value !== '' + Ke(e) && (t.value = '' + Ke(e))
        : (h !== 'submit' && h !== 'reset') || t.removeAttribute('value'),
      e != null
        ? h === 'number' && t.value == e
          ? mr(t, Ke(t.value))
          : mr(t, Ke(e))
        : n != null
          ? mr(t, Ke(n))
          : a != null && t.removeAttribute('value'),
      s == null && r != null && (t.defaultChecked = !!r),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      v != null && typeof v != 'function' && typeof v != 'symbol' && typeof v != 'boolean'
        ? (t.name = '' + Ke(v))
        : t.removeAttribute('name'));
  }
  function zh(t, e, n, a, s, r, h, v) {
    if (
      (r != null &&
        typeof r != 'function' &&
        typeof r != 'symbol' &&
        typeof r != 'boolean' &&
        (t.type = r),
      e != null || n != null)
    ) {
      if (!((r !== 'submit' && r !== 'reset') || e != null)) {
        dr(t);
        return;
      }
      ((n = n != null ? '' + Ke(n) : ''),
        (e = e != null ? '' + Ke(e) : n),
        v || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((a = a ?? s),
      (a = typeof a != 'function' && typeof a != 'symbol' && !!a),
      (t.checked = v ? t.checked : !!a),
      (t.defaultChecked = !!a),
      h != null &&
        typeof h != 'function' &&
        typeof h != 'symbol' &&
        typeof h != 'boolean' &&
        (t.name = h),
      dr(t));
  }
  function mr(t, e) {
    t.defaultValue !== '' + e && (t.defaultValue = '' + e);
  }
  function zi(t, e, n, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && a && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + Ke(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), a && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function _h(t, e, n) {
    if (e != null && ((e = '' + Ke(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + Ke(n) : '';
  }
  function Vh(t, e, n, a) {
    if (e == null) {
      if (a != null) {
        if (n != null) throw Error(u(92));
        if (Tt(a)) {
          if (1 < a.length) throw Error(u(93));
          a = a[0];
        }
        n = a;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = Ke(e)),
      (t.defaultValue = n),
      (a = t.textContent),
      a === n && a !== '' && a !== null && (t.value = a),
      dr(t));
  }
  function _i(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var Sx = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function Uh(t, e, n) {
    var a = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? a
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : a
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || Sx.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function Lh(t, e, n) {
    if (e != null && typeof e != 'object') throw Error(u(62));
    if (((t = t.style), n != null)) {
      for (var a in n)
        !n.hasOwnProperty(a) ||
          (e != null && e.hasOwnProperty(a)) ||
          (a.indexOf('--') === 0
            ? t.setProperty(a, '')
            : a === 'float'
              ? (t.cssFloat = '')
              : (t[a] = ''),
          (_t = !0));
      for (var s in e) ((a = e[s]), e.hasOwnProperty(s) && n[s] !== a && (Uh(t, s, a), (_t = !0)));
    } else for (var r in e) e.hasOwnProperty(r) && Uh(t, r, e[r]);
  }
  function pr(t) {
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
  var Tx = new Map([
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
    Nx =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function io(t) {
    return Nx.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function Cn() {}
  var yr = null;
  function gr(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var Vi = null,
    Ui = null;
  function Bh(t) {
    var e = Di(t);
    if (e && (t = e.stateNode)) {
      var n = t[ke] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case 'input':
          if (
            (hr(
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
              n = n.querySelectorAll('input[name="' + sn('' + e) + '"][type="radio"]'), e = 0;
              e < n.length;
              e++
            ) {
              var a = n[e];
              if (a !== t && a.form === t.form) {
                var s = a[ke] || null;
                if (!s) throw Error(u(90));
                hr(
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
            for (e = 0; e < n.length; e++) ((a = n[e]), a.form === t.form && Rh(a));
          }
          break t;
        case 'textarea':
          _h(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && zi(t, !!n.multiple, e, !1));
      }
    }
  }
  var vr = !1;
  function Hh(t, e, n) {
    if (vr) return t(e, n);
    vr = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((vr = !1),
        (Vi !== null || Ui !== null) &&
          (lu(), Vi && ((e = Vi), (t = Ui), (Ui = Vi = null), Bh(e), t)))
      )
        for (e = 0; e < t.length; e++) Bh(t[e]);
    }
  }
  function Ul(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var a = n[ke] || null;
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
    if (n && typeof n != 'function') throw Error(u(231, e, typeof n));
    return n;
  }
  var Pn = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    xr = !1;
  if (Pn)
    try {
      var Ll = {};
      (Object.defineProperty(Ll, 'passive', {
        get: function () {
          xr = !0;
        },
      }),
        window.addEventListener('test', Ll, Ll),
        window.removeEventListener('test', Ll, Ll));
    } catch {
      xr = !1;
    }
  var fa = null,
    br = null,
    lo = null;
  function kh() {
    if (lo) return lo;
    var t,
      e = br,
      n = e.length,
      a,
      s = 'value' in fa ? fa.value : fa.textContent,
      r = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var h = n - t;
    for (a = 1; a <= h && e[n - a] === s[r - a]; a++);
    return (lo = s.slice(t, 1 < a ? 1 - a : void 0));
  }
  function so(t) {
    var e = t.keyCode;
    return (
      'charCode' in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function oo() {
    return !0;
  }
  function qh() {
    return !1;
  }
  function _e(t) {
    function e(n, a, s, r, h) {
      ((this._reactName = n),
        (this._targetInst = s),
        (this.type = a),
        (this.nativeEvent = r),
        (this.target = h),
        (this.currentTarget = null));
      for (var v in t) t.hasOwnProperty(v) && ((n = t[v]), (this[v] = n ? n(r) : r[v]));
      return (
        (this.isDefaultPrevented = (
          r.defaultPrevented != null ? r.defaultPrevented : r.returnValue === !1
        )
          ? oo
          : qh),
        (this.isPropagationStopped = qh),
        this
      );
    }
    return (
      G(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != 'unknown' && (n.returnValue = !1),
            (this.isDefaultPrevented = oo));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != 'unknown' && (n.cancelBubble = !0),
            (this.isPropagationStopped = oo));
        },
        persist: function () {},
        isPersistent: oo,
      }),
      e
    );
  }
  var da = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    uo = _e(da),
    Bl = G({}, da, { view: 0, detail: 0 }),
    jx = _e(Bl),
    wr,
    Sr,
    Hl,
    ro = G({}, Bl, {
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
      getModifierState: Nr,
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
          : (t !== Hl &&
              (Hl && t.type === 'mousemove'
                ? ((wr = t.screenX - Hl.screenX), (Sr = t.screenY - Hl.screenY))
                : (Sr = wr = 0),
              (Hl = t)),
            wr);
      },
      movementY: function (t) {
        return 'movementY' in t ? t.movementY : Sr;
      },
    }),
    Yh = _e(ro),
    Ax = G({}, ro, { dataTransfer: 0 }),
    Ex = _e(Ax),
    Cx = G({}, Bl, { relatedTarget: 0 }),
    Tr = _e(Cx),
    Mx = G({}, da, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Dx = _e(Mx),
    Ox = G({}, da, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    Rx = _e(Ox),
    zx = G({}, da, { data: 0 }),
    Gh = _e(zx),
    _x = {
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
    Vx = {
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
    Ux = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function Lx(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = Ux[t]) ? !!e[t] : !1;
  }
  function Nr() {
    return Lx;
  }
  var Bx = G({}, Bl, {
      key: function (t) {
        if (t.key) {
          var e = _x[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = so(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? Vx[t.keyCode] || 'Unidentified'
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
      getModifierState: Nr,
      charCode: function (t) {
        return t.type === 'keypress' ? so(t) : 0;
      },
      keyCode: function (t) {
        return t.type === 'keydown' || t.type === 'keyup' ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === 'keypress'
          ? so(t)
          : t.type === 'keydown' || t.type === 'keyup'
            ? t.keyCode
            : 0;
      },
    }),
    Hx = _e(Bx),
    kx = G({}, ro, {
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
    Xh = _e(kx),
    qx = G({}, da, { submitter: 0 }),
    Yx = _e(qx),
    Gx = G({}, Bl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: Nr,
    }),
    Xx = _e(Gx),
    Qx = G({}, da, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Zx = _e(Qx),
    Kx = G({}, ro, {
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
    Px = _e(Kx),
    Jx = G({}, da, { newState: 0, oldState: 0, source: 0 }),
    Fx = _e(Jx),
    $x = [9, 13, 27, 32],
    jr = Pn && 'CompositionEvent' in window,
    kl = null;
  Pn && 'documentMode' in document && (kl = document.documentMode);
  var Ix = Pn && 'TextEvent' in window && !kl,
    Qh = Pn && (!jr || (kl && 8 < kl && 11 >= kl)),
    Zh = ' ',
    Kh = !1;
  function Ph(t, e) {
    switch (t) {
      case 'keyup':
        return $x.indexOf(e.keyCode) !== -1;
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
  function Jh(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var Li = !1;
  function Wx(t, e) {
    switch (t) {
      case 'compositionend':
        return Jh(e);
      case 'keypress':
        return e.which !== 32 ? null : ((Kh = !0), Zh);
      case 'textInput':
        return ((t = e.data), t === Zh && Kh ? null : t);
      default:
        return null;
    }
  }
  function tb(t, e) {
    if (Li)
      return t === 'compositionend' || (!jr && Ph(t, e))
        ? ((t = kh()), (lo = br = fa = null), (Li = !1), t)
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
        return Qh && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var eb = {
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
  function Fh(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!eb[t.type] : e === 'textarea';
  }
  function $h(t, e, n, a) {
    (Vi ? (Ui ? Ui.push(a) : (Ui = [a])) : (Vi = a),
      (e = fu(e, 'onChange')),
      0 < e.length &&
        ((n = new uo('onChange', 'change', null, n, a)), t.push({ event: n, listeners: e })));
  }
  var ql = null,
    Yl = null;
  function nb(t) {
    B0(t, 0);
  }
  function co(t) {
    var e = Vl(t);
    if (Rh(e)) return t;
  }
  function Ih(t, e) {
    if (t === 'change') return e;
  }
  var Wh = !1;
  if (Pn) {
    var Ar;
    if (Pn) {
      var Er = 'oninput' in document;
      if (!Er) {
        var tm = document.createElement('div');
        (tm.setAttribute('oninput', 'return;'), (Er = typeof tm.oninput == 'function'));
      }
      Ar = Er;
    } else Ar = !1;
    Wh = Ar && (!document.documentMode || 9 < document.documentMode);
  }
  function em() {
    ql && (ql.detachEvent('onpropertychange', nm), (Yl = ql = null));
  }
  function nm(t) {
    if (t.propertyName === 'value' && co(Yl)) {
      var e = [];
      ($h(e, Yl, t, gr(t)), Hh(nb, e));
    }
  }
  function ab(t, e, n) {
    t === 'focusin'
      ? (em(), (ql = e), (Yl = n), ql.attachEvent('onpropertychange', nm))
      : t === 'focusout' && em();
  }
  function ib(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return co(Yl);
  }
  function lb(t, e) {
    if (t === 'click') return co(e);
  }
  function sb(t, e) {
    if (t === 'input' || t === 'change') return co(e);
  }
  function ob(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Pe = typeof Object.is == 'function' ? Object.is : ob;
  function Gl(t, e) {
    if (Pe(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      a = Object.keys(e);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var s = n[a];
      if (!ye.call(e, s) || !Pe(t[s], e[s])) return !1;
    }
    return !0;
  }
  function Cr(t) {
    if (((t = t || (typeof document < 'u' ? document : void 0)), typeof t > 'u')) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function am(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function im(t, e) {
    var n = am(t);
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
      n = am(n);
    }
  }
  function lm(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? lm(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function sm(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = Cr(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var n = typeof e.contentWindow.location.href == 'string';
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = Cr(t.document);
    }
    return e;
  }
  function Mr(t) {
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
  var ub = Pn && 'documentMode' in document && 11 >= document.documentMode,
    Bi = null,
    Dr = null,
    Xl = null,
    Or = !1;
  function om(t, e, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    Or ||
      Bi == null ||
      Bi !== Cr(a) ||
      ((a = Bi),
      'selectionStart' in a && Mr(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = ((a.ownerDocument && a.ownerDocument.defaultView) || window).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (Xl && Gl(Xl, a)) ||
        ((Xl = a),
        (a = fu(Dr, 'onSelect')),
        0 < a.length &&
          ((e = new uo('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: a }),
          (e.target = Bi))));
  }
  function Fa(t, e) {
    var n = {};
    return (
      (n[t.toLowerCase()] = e.toLowerCase()),
      (n['Webkit' + t] = 'webkit' + e),
      (n['Moz' + t] = 'moz' + e),
      n
    );
  }
  var Hi = {
      animationend: Fa('Animation', 'AnimationEnd'),
      animationiteration: Fa('Animation', 'AnimationIteration'),
      animationstart: Fa('Animation', 'AnimationStart'),
      transitionrun: Fa('Transition', 'TransitionRun'),
      transitionstart: Fa('Transition', 'TransitionStart'),
      transitioncancel: Fa('Transition', 'TransitionCancel'),
      transitionend: Fa('Transition', 'TransitionEnd'),
    },
    Rr = {},
    um = {};
  Pn &&
    ((um = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete Hi.animationend.animation,
      delete Hi.animationiteration.animation,
      delete Hi.animationstart.animation),
    'TransitionEvent' in window || delete Hi.transitionend.transition);
  function $a(t) {
    if (Rr[t]) return Rr[t];
    if (!Hi[t]) return t;
    var e = Hi[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in um) return (Rr[t] = e[n]);
    return t;
  }
  var rm = $a('animationend'),
    cm = $a('animationiteration'),
    fm = $a('animationstart'),
    rb = $a('transitionrun'),
    cb = $a('transitionstart'),
    fb = $a('transitioncancel'),
    dm = $a('transitionend'),
    hm = new Map(),
    zr =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  zr.push('scrollEnd');
  function vn(t, e) {
    (hm.set(t, e), Ja(e, [t]));
  }
  var db = 0;
  function Jn(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = Sn.identifierPrefix;
    var n = db++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function mm(t) {
    if (t == null || typeof t == 'string') return t;
    var e = null,
      n = ll;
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
  function Fn(t, e) {
    return (
      (t = mm(t)),
      (e = mm(e)),
      e == null ? (t === 'auto' ? null : t) : e === 'auto' ? null : e
    );
  }
  var fo =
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
    on = [],
    ki = 0,
    _r = 0;
  function ho() {
    for (var t = ki, e = (_r = ki = 0); e < t;) {
      var n = on[e];
      on[e++] = null;
      var a = on[e];
      on[e++] = null;
      var s = on[e];
      on[e++] = null;
      var r = on[e];
      if (((on[e++] = null), a !== null && s !== null)) {
        var h = a.pending;
        (h === null ? (s.next = s) : ((s.next = h.next), (h.next = s)), (a.pending = s));
      }
      r !== 0 && pm(n, s, r);
    }
  }
  function mo(t, e, n, a) {
    ((on[ki++] = t),
      (on[ki++] = e),
      (on[ki++] = n),
      (on[ki++] = a),
      (_r |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function Vr(t, e, n, a) {
    return (mo(t, e, n, a), po(t));
  }
  function Ia(t, e) {
    return (mo(t, null, null, e), po(t));
  }
  function pm(t, e, n) {
    t.lanes |= n;
    var a = t.alternate;
    a !== null && (a.lanes |= n);
    for (var s = !1, r = t.return; r !== null;)
      ((r.childLanes |= n),
        (a = r.alternate),
        a !== null && (a.childLanes |= n),
        r.tag === 22 && ((t = r.stateNode), t === null || t._visibility & 1 || (s = !0)),
        (t = r),
        (r = r.return));
    return t.tag === 3
      ? ((r = t.stateNode),
        s &&
          e !== null &&
          ((s = 31 - le(n)),
          (t = r.hiddenUpdates),
          (a = t[s]),
          a === null ? (t[s] = [e]) : a.push(e),
          (e.lane = n | 536870912)),
        r)
      : null;
  }
  function po(t) {
    if (50 < ds) throw ((ds = 0), (iu = null), Error(u(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var qi = {};
  function hb(t, e, n, a) {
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
  function qe(t, e, n, a) {
    return new hb(t, e, n, a);
  }
  function Ur(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function $n(t, e) {
    var n = t.alternate;
    return (
      n === null
        ? ((n = qe(t.tag, e, t.key, t.mode)),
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
  function ym(t, e) {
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
  function yo(t, e, n, a, s, r) {
    var h = 0;
    if (((a = t), typeof a == 'function')) Ur(a) && (h = 1);
    else if (typeof a == 'string')
      h = q2(t, n, an.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (a) {
        case Rt:
          return ((t = qe(31, n, e, s)), (t.elementType = Rt), (t.lanes = r), t);
        case it:
          return Wa(n.children, s, r, e);
        case dt:
          ((h = 8), (s |= 24));
          break;
        case yt:
          return ((t = qe(12, n, e, s | 2)), (t.elementType = yt), (t.lanes = r), t);
        case q:
          return ((t = qe(13, n, e, s)), (t.elementType = q), (t.lanes = r), t);
        case J:
          return ((t = qe(19, n, e, s)), (t.elementType = J), (t.lanes = r), t);
        case lt:
        case E:
          return (
            (t = s | 32),
            (t = qe(30, n, e, t)),
            (t.elementType = E),
            (t.lanes = r),
            (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
            t
          );
        default:
          if (typeof a == 'object' && a !== null)
            switch (a.$$typeof) {
              case gt:
                h = 10;
                break t;
              case St:
                h = 9;
                break t;
              case F:
                h = 11;
                break t;
              case ct:
                h = 14;
                break t;
              case rt:
                ((h = 16), (a = null));
                break t;
            }
          ((h = 29), (n = Error(u(130, t === null ? 'null' : typeof t, ''))), (a = null));
      }
    return ((e = qe(h, n, e, s)), (e.elementType = t), (e.type = a), (e.lanes = r), e);
  }
  function Wa(t, e, n, a) {
    return ((t = qe(7, t, a, e)), (t.lanes = n), t);
  }
  function Lr(t, e, n) {
    return ((t = qe(6, t, null, e)), (t.lanes = n), t);
  }
  function gm(t) {
    var e = qe(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function Br(t, e, n) {
    return (
      (e = qe(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = n),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var vm = new WeakMap();
  function un(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = vm.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: oe(e) }), vm.set(t, e), e);
    }
    return { value: t, source: e, stack: oe(e) };
  }
  var Yi = [],
    Gi = 0,
    go = null,
    Ql = 0,
    rn = [],
    cn = 0,
    ha = null,
    Mn = 1,
    Dn = '';
  function In(t, e) {
    ((Yi[Gi++] = Ql), (Yi[Gi++] = go), (go = t), (Ql = e));
  }
  function xm(t, e, n) {
    ((rn[cn++] = Mn), (rn[cn++] = Dn), (rn[cn++] = ha), (ha = t));
    var a = Mn;
    t = Dn;
    var s = 32 - le(a) - 1;
    ((a &= ~(1 << s)), (n += 1));
    var r = 32 - le(e) + s;
    if (30 < r) {
      var h = s - (s % 5);
      ((r = (a & ((1 << h) - 1)).toString(32)),
        (a >>= h),
        (s -= h),
        (Mn = (1 << (32 - le(e) + s)) | (n << s) | a),
        (Dn = r + t));
    } else ((Mn = (1 << r) | (n << s) | a), (Dn = t));
  }
  function vo(t) {
    t.return !== null && (In(t, 1), xm(t, 1, 0));
  }
  function Hr(t) {
    for (; t === go;) ((go = Yi[--Gi]), (Yi[Gi] = null), (Ql = Yi[--Gi]), (Yi[Gi] = null));
    for (; t === ha;)
      ((ha = rn[--cn]),
        (rn[cn] = null),
        (Dn = rn[--cn]),
        (rn[cn] = null),
        (Mn = rn[--cn]),
        (rn[cn] = null));
  }
  function bm(t, e) {
    ((rn[cn++] = Mn), (rn[cn++] = Dn), (rn[cn++] = ha), (Mn = e.id), (Dn = e.overflow), (ha = t));
  }
  var xe = null,
    Jt = null,
    wt = !1,
    ma = null,
    fn = !1,
    kr = Error(u(519));
  function pa(t) {
    var e = Error(
      u(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (Zl(un(e, t)), kr);
  }
  function wm(t) {
    var e = t.stateNode,
      n = t.type,
      a = t.memoizedProps;
    switch (((e[Te] = t), (e[ke] = a), n)) {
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
        for (n = 0; n < ms.length; n++) jt(ms[n], e);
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
          zh(e, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0));
        break;
      case 'select':
        jt('invalid', e);
        break;
      case 'textarea':
        (jt('invalid', e), Vh(e, a.value, a.defaultValue, a.children));
    }
    ((n = a.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      a.suppressHydrationWarning === !0 ||
      Y0(e.textContent, n)
        ? (a.popover != null && (jt('beforetoggle', e), jt('toggle', e)),
          a.onScroll != null && jt('scroll', e),
          a.onScrollEnd != null && jt('scrollend', e),
          a.onClick != null && (e.onclick = Cn),
          (e = !0))
        : (e = !1),
      e || pa(t, !0));
  }
  function xo(t) {
    for (xe = t.return; xe;)
      switch (xe.tag) {
        case 5:
        case 31:
        case 13:
          fn = !1;
          return;
        case 27:
        case 3:
          fn = !0;
          return;
        default:
          xe = xe.return;
      }
  }
  function Xi(t) {
    if (t !== xe) return !1;
    if (!wt) return (xo(t), (wt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || gf(t.type, t.memoizedProps))),
        (n = !n)),
      n && Jt && pa(t),
      xo(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(u(317));
      Jt = oy(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(u(317));
      Jt = oy(t);
    } else
      e === 27
        ? ((e = Jt), Oa(t.type) ? ((t = Af), (Af = null), (Jt = t)) : (Jt = e))
        : (Jt = xe ? hn(t.stateNode.nextSibling) : null);
    return !0;
  }
  function ti() {
    ((Jt = xe = null), (wt = !1));
  }
  function qr() {
    var t = ma;
    return (t !== null && (Xe === null ? (Xe = t) : Xe.push.apply(Xe, t), (ma = null)), t);
  }
  function Zl(t) {
    ma === null ? (ma = [t]) : ma.push(t);
  }
  var Yr = nn(null),
    ei = null,
    Wn = null;
  function ya(t, e, n) {
    (kt(Yr, e._currentValue), (e._currentValue = n));
  }
  function ta(t) {
    ((t._currentValue = Yr.current), ae(Yr));
  }
  function bo(t, e, n) {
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
  function Gr(t, e, n, a) {
    var s = t.child;
    for (s !== null && (s.return = t); s !== null;) {
      var r = s.dependencies;
      if (r !== null) {
        var h = s.child;
        r = r.firstContext;
        t: for (; r !== null;) {
          var v = r;
          r = s;
          for (var S = 0; S < e.length; S++)
            if (v.context === e[S]) {
              ((r.lanes |= n),
                (v = r.alternate),
                v !== null && (v.lanes |= n),
                bo(r.return, n, t),
                a || (h = null));
              break t;
            }
          r = v.next;
        }
      } else if (s.tag === 18) {
        if (((h = s.return), h === null)) throw Error(u(341));
        ((h.lanes |= n), (r = h.alternate), r !== null && (r.lanes |= n), bo(h, n, t), (h = null));
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null
          ? ((s.lanes |= n),
            (h = s.alternate),
            h !== null && (h.lanes |= n),
            bo(s.return, n, t),
            (h = s.child),
            (h = h !== null ? h.sibling : null))
          : (h = s.child);
      if (h !== null) h.return = s;
      else
        for (h = s; h !== null;) {
          if (h === t) {
            h = null;
            break;
          }
          if (((s = h.sibling), s !== null)) {
            ((s.return = h.return), (h = s));
            break;
          }
          h = h.return;
        }
      s = h;
    }
  }
  function ni(t, e, n, a) {
    t = null;
    for (var s = e, r = !1; s !== null;) {
      if (!r) {
        if ((s.flags & 524288) !== 0) r = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var h = s.alternate;
        if (h === null) throw Error(u(387));
        if (((h = h.memoizedProps), h !== null)) {
          var v = s.type;
          Pe(s.pendingProps.value, h.value) || (t !== null ? t.push(v) : (t = [v]));
        }
      } else if (s === Ei.current) {
        if (((h = s.alternate), h === null)) throw Error(u(387));
        h.memoizedState.memoizedState !== s.memoizedState.memoizedState &&
          (t !== null ? t.push(pl) : (t = [pl]));
      }
      s = s.return;
    }
    return (t !== null && Gr(e, t, n, a), (e.flags |= 262144), t !== null);
  }
  function wo(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Pe(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function ai(t) {
    ((ei = t), (Wn = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function Ne(t) {
    return Sm(ei, t);
  }
  function So(t, e) {
    return (ei === null && ai(t), Sm(t, e));
  }
  function Sm(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), Wn === null)) {
      if (t === null) throw Error(u(308));
      ((Wn = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else Wn = Wn.next = e;
    return n;
  }
  var mb =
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
    pb = i.unstable_scheduleCallback,
    yb = i.unstable_NormalPriority,
    ue = {
      $$typeof: gt,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function Xr() {
    return { controller: new mb(), data: new Map(), refCount: 0 };
  }
  function Kl(t) {
    (t.refCount--,
      t.refCount === 0 &&
        pb(yb, function () {
          t.controller.abort();
        }));
  }
  function Tm(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var a = e[t];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var Pl = null;
  function gb(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var Jl = null,
    Qr = 0,
    ii = 0,
    Qi = null;
  function vb(t, e) {
    if (Jl === null) {
      var n = (Jl = []);
      ((Qr = 0),
        (ii = uf()),
        (Qi = {
          status: 'pending',
          value: void 0,
          then: function (a) {
            n.push(a);
          },
        }));
    }
    return (Qr++, e.then(Nm, Nm), e);
  }
  function Nm() {
    if (--Qr === 0 && ((Pl = null), Jl !== null)) {
      Qi !== null && (Qi.status = 'fulfilled');
      var t = Jl;
      ((Jl = null), (ii = 0), (Qi = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function xb(t, e) {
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
  var jm = et.S;
  et.S = function (t, e) {
    if (
      ((g0 = ie()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && vb(t, e),
      Pl !== null)
    )
      for (var n = rl; n !== null;) (Tm(n, Pl), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var a = rl; a !== null;) (Tm(a, n), (a = a.next));
      if (ii !== 0) {
        ((a = Pl), a === null && (a = Pl = []));
        for (var s = 0; s < n.length; s++) {
          var r = n[s];
          a.indexOf(r) === -1 && a.push(r);
        }
      }
    }
    jm !== null && jm(t, e);
  };
  var li = nn(null);
  function Zr() {
    var t = li.current;
    return t !== null ? t : Kt.pooledCache;
  }
  function To(t, e) {
    e === null ? kt(li, li.current) : kt(li, e.pool);
  }
  function Am() {
    var t = Zr();
    return t === null ? null : { parent: ue._currentValue, pool: t };
  }
  var Zi = Error(u(460)),
    Kr = Error(u(474)),
    No = Error(u(542)),
    jo = { then: function () {} };
  function Em(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function Cm(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(Cn, Cn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), Dm(t), t === void 0 && !('reason' in e) ? Error(u(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(Cn, Cn);
        else {
          if (((t = Kt), t !== null && 100 < t.shellSuspendCounter)) throw Error(u(482));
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
            throw ((t = e.reason), Dm(t), t);
        }
        throw ((oi = e), Zi);
    }
  }
  function si(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((oi = n), Zi) : n;
    }
  }
  var oi = null;
  function Mm() {
    if (oi === null) throw Error(u(459));
    var t = oi;
    return ((oi = null), t);
  }
  function Dm(t) {
    if (t === Zi || t === No) throw Error(u(483));
  }
  var Ki = null,
    Fl = 0;
  function Ao(t) {
    var e = Fl;
    return ((Fl += 1), Ki === null && (Ki = []), Cm(Ki, t, e));
  }
  function ga(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function Eo(t, e) {
    throw e.$$typeof === k
      ? Error(u(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          u(
            31,
            t === '[object Object]' ? 'object with keys {' + Object.keys(e).join(', ') + '}' : t
          )
        ));
  }
  function Om(t) {
    function e(M, N) {
      if (t) {
        var R = M.deletions;
        R === null ? ((M.deletions = [N]), (M.flags |= 16)) : R.push(N);
      }
    }
    function n(M, N) {
      if (!t) return null;
      for (; N !== null;) (e(M, N), (N = N.sibling));
      return null;
    }
    function a(M) {
      for (var N = new Map(); M !== null;)
        (M.key === null ? N.set(M.index, M) : N.set(M.key, M), (M = M.sibling));
      return N;
    }
    function s(M, N) {
      return ((M = $n(M, N)), (M.index = 0), (M.sibling = null), M);
    }
    function r(M, N, R) {
      return (
        (M.index = R),
        t
          ? ((R = M.alternate),
            R !== null
              ? ((R = R.index), R < N ? ((M.flags |= 2), N) : R)
              : ((M.flags |= 134217730), N))
          : ((M.flags |= 1048576), N)
      );
    }
    function h(M) {
      return (t && M.alternate === null && (M.flags |= 134217730), M);
    }
    function v(M, N, R, L) {
      return N === null || N.tag !== 6
        ? ((N = Lr(R, M.mode, L)), (N.return = M), N)
        : ((N = s(N, R)), (N.return = M), N);
    }
    function S(M, N, R, L) {
      var tt = R.type;
      return tt === it
        ? ((M = V(M, N, R.props.children, L, R.key)), ga(M, R), M)
        : N !== null &&
            (N.elementType === tt ||
              (typeof tt == 'object' && tt !== null && tt.$$typeof === rt && si(tt) === N.type))
          ? ((N = s(N, R.props)), ga(N, R), (N.return = M), N)
          : ((N = yo(R.type, R.key, R.props, null, M.mode, L)), ga(N, R), (N.return = M), N);
    }
    function D(M, N, R, L) {
      return N === null ||
        N.tag !== 4 ||
        N.stateNode.containerInfo !== R.containerInfo ||
        N.stateNode.implementation !== R.implementation
        ? ((N = Br(R, M.mode, L)), (N.return = M), N)
        : ((N = s(N, R.children || [])), (N.return = M), N);
    }
    function V(M, N, R, L, tt) {
      return N === null || N.tag !== 7
        ? ((N = Wa(R, M.mode, L, tt)), (N.return = M), N)
        : ((N = s(N, R)), (N.return = M), N);
    }
    function B(M, N, R) {
      if ((typeof N == 'string' && N !== '') || typeof N == 'number' || typeof N == 'bigint')
        return ((N = Lr('' + N, M.mode, R)), (N.return = M), N);
      if (typeof N == 'object' && N !== null) {
        switch (N.$$typeof) {
          case $:
            return ((R = yo(N.type, N.key, N.props, null, M.mode, R)), ga(R, N), (R.return = M), R);
          case P:
            return ((N = Br(N, M.mode, R)), (N.return = M), N);
          case rt:
            return ((N = si(N)), B(M, N, R));
        }
        if (Tt(N) || ot(N)) return ((N = Wa(N, M.mode, R, null)), (N.return = M), N);
        if (typeof N.then == 'function') return B(M, Ao(N), R);
        if (N.$$typeof === gt) return B(M, So(M, N), R);
        Eo(M, N);
      }
      return null;
    }
    function C(M, N, R, L) {
      var tt = N !== null ? N.key : null;
      if ((typeof R == 'string' && R !== '') || typeof R == 'number' || typeof R == 'bigint')
        return tt !== null ? null : v(M, N, '' + R, L);
      if (typeof R == 'object' && R !== null) {
        switch (R.$$typeof) {
          case $:
            return R.key === tt ? S(M, N, R, L) : null;
          case P:
            return R.key === tt ? D(M, N, R, L) : null;
          case rt:
            return ((R = si(R)), C(M, N, R, L));
        }
        if (Tt(R) || ot(R)) return tt !== null ? null : V(M, N, R, L, null);
        if (typeof R.then == 'function') return C(M, N, Ao(R), L);
        if (R.$$typeof === gt) return C(M, N, So(M, R), L);
        Eo(M, R);
      }
      return null;
    }
    function _(M, N, R, L, tt) {
      if ((typeof L == 'string' && L !== '') || typeof L == 'number' || typeof L == 'bigint')
        return ((M = M.get(R) || null), v(N, M, '' + L, tt));
      if (typeof L == 'object' && L !== null) {
        switch (L.$$typeof) {
          case $:
            return ((M = M.get(L.key === null ? R : L.key) || null), S(N, M, L, tt));
          case P:
            return ((M = M.get(L.key === null ? R : L.key) || null), D(N, M, L, tt));
          case rt:
            return ((L = si(L)), _(M, N, R, L, tt));
        }
        if (Tt(L) || ot(L)) return ((M = M.get(R) || null), V(N, M, L, tt, null));
        if (typeof L.then == 'function') return _(M, N, R, Ao(L), tt);
        if (L.$$typeof === gt) return _(M, N, R, So(N, L), tt);
        Eo(N, L);
      }
      return null;
    }
    function I(M, N, R, L) {
      for (
        var tt = null, Et = null, ut = N, ht = (N = 0), fe = null;
        ut !== null && ht < R.length;
        ht++
      ) {
        ut.index > ht ? ((fe = ut), (ut = null)) : (fe = ut.sibling);
        var Ot = C(M, ut, R[ht], L);
        if (Ot === null) {
          ut === null && (ut = fe);
          break;
        }
        (t && ut && Ot.alternate === null && e(M, ut),
          (N = r(Ot, N, ht)),
          Et === null ? (tt = Ot) : (Et.sibling = Ot),
          (Et = Ot),
          (ut = fe));
      }
      if (ht === R.length) return (n(M, ut), wt && In(M, ht), tt);
      if (ut === null) {
        for (; ht < R.length; ht++)
          ((ut = B(M, R[ht], L)),
            ut !== null &&
              ((N = r(ut, N, ht)), Et === null ? (tt = ut) : (Et.sibling = ut), (Et = ut)));
        return (wt && In(M, ht), tt);
      }
      for (ut = a(ut); ht < R.length; ht++)
        ((fe = _(ut, M, ht, R[ht], L)),
          fe !== null &&
            (t && ((Ot = fe.alternate), Ot !== null && ut.delete(Ot.key === null ? ht : Ot.key)),
            (N = r(fe, N, ht)),
            Et === null ? (tt = fe) : (Et.sibling = fe),
            (Et = fe)));
      return (
        t &&
          ut.forEach(function (Ua) {
            return e(M, Ua);
          }),
        wt && In(M, ht),
        tt
      );
    }
    function nt(M, N, R, L) {
      if (R == null) throw Error(u(151));
      for (
        var tt = null, Et = null, ut = N, ht = (N = 0), fe = null, Ot = R.next();
        ut !== null && !Ot.done;
        ht++, Ot = R.next()
      ) {
        ut.index > ht ? ((fe = ut), (ut = null)) : (fe = ut.sibling);
        var Ua = C(M, ut, Ot.value, L);
        if (Ua === null) {
          ut === null && (ut = fe);
          break;
        }
        (t && ut && Ua.alternate === null && e(M, ut),
          (N = r(Ua, N, ht)),
          Et === null ? (tt = Ua) : (Et.sibling = Ua),
          (Et = Ua),
          (ut = fe));
      }
      if (Ot.done) return (n(M, ut), wt && In(M, ht), tt);
      if (ut === null) {
        for (; !Ot.done; ht++, Ot = R.next())
          ((Ot = B(M, Ot.value, L)),
            Ot !== null &&
              ((N = r(Ot, N, ht)), Et === null ? (tt = Ot) : (Et.sibling = Ot), (Et = Ot)));
        return (wt && In(M, ht), tt);
      }
      for (ut = a(ut); !Ot.done; ht++, Ot = R.next())
        ((Ot = _(ut, M, ht, Ot.value, L)),
          Ot !== null &&
            (t && ((fe = Ot.alternate), fe !== null && ut.delete(fe.key === null ? ht : fe.key)),
            (N = r(Ot, N, ht)),
            Et === null ? (tt = Ot) : (Et.sibling = Ot),
            (Et = Ot)));
      return (
        t &&
          ut.forEach(function (W2) {
            return e(M, W2);
          }),
        wt && In(M, ht),
        tt
      );
    }
    function xt(M, N, R, L) {
      if (
        (typeof R == 'object' &&
          R !== null &&
          R.type === it &&
          R.key === null &&
          R.props.ref === void 0 &&
          (R = R.props.children),
        typeof R == 'object' && R !== null)
      ) {
        switch (R.$$typeof) {
          case $:
            t: {
              for (var tt = R.key; N !== null;) {
                if (N.key === tt) {
                  if (((tt = R.type), tt === it)) {
                    if (N.tag === 7) {
                      (n(M, N.sibling),
                        (L = s(N, R.props.children)),
                        ga(L, R),
                        (L.return = M),
                        (M = L));
                      break t;
                    }
                  } else if (
                    N.elementType === tt ||
                    (typeof tt == 'object' &&
                      tt !== null &&
                      tt.$$typeof === rt &&
                      si(tt) === N.type)
                  ) {
                    (n(M, N.sibling), (L = s(N, R.props)), ga(L, R), (L.return = M), (M = L));
                    break t;
                  }
                  n(M, N);
                  break;
                } else e(M, N);
                N = N.sibling;
              }
              R.type === it
                ? ((L = Wa(R.props.children, M.mode, L, R.key)), ga(L, R), (L.return = M), (M = L))
                : ((L = yo(R.type, R.key, R.props, null, M.mode, L)),
                  ga(L, R),
                  (L.return = M),
                  (M = L));
            }
            return h(M);
          case P:
            t: {
              for (tt = R.key; N !== null;) {
                if (N.key === tt)
                  if (
                    N.tag === 4 &&
                    N.stateNode.containerInfo === R.containerInfo &&
                    N.stateNode.implementation === R.implementation
                  ) {
                    (n(M, N.sibling), (L = s(N, R.children || [])), (L.return = M), (M = L));
                    break t;
                  } else {
                    n(M, N);
                    break;
                  }
                else e(M, N);
                N = N.sibling;
              }
              ((L = Br(R, M.mode, L)), (L.return = M), (M = L));
            }
            return h(M);
          case rt:
            return ((R = si(R)), xt(M, N, R, L));
        }
        if (Tt(R)) return I(M, N, R, L);
        if (ot(R)) {
          if (((tt = ot(R)), typeof tt != 'function')) throw Error(u(150));
          return ((R = tt.call(R)), nt(M, N, R, L));
        }
        if (typeof R.then == 'function') return xt(M, N, Ao(R), L);
        if (R.$$typeof === gt) return xt(M, N, So(M, R), L);
        Eo(M, R);
      }
      return (typeof R == 'string' && R !== '') || typeof R == 'number' || typeof R == 'bigint'
        ? ((R = '' + R),
          N !== null && N.tag === 6
            ? (n(M, N.sibling), (L = s(N, R)), (L.return = M), (M = L))
            : (n(M, N), (L = Lr(R, M.mode, L)), (L.return = M), (M = L)),
          h(M))
        : n(M, N);
    }
    return function (M, N, R, L) {
      try {
        Fl = 0;
        var tt = xt(M, N, R, L);
        return ((Ki = null), tt);
      } catch (ut) {
        if (ut === Zi || ut === No) throw ut;
        var Et = qe(29, ut, null, M.mode);
        return ((Et.lanes = L), (Et.return = M), Et);
      } finally {
      }
    };
  }
  var ui = Om(!0),
    Rm = Om(!1),
    va = !1;
  function Pr(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Jr(t, e) {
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
  function xa(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function ba(t, e, n) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (Vt & 2) !== 0)) {
      var s = a.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (a.pending = e),
        (e = po(t)),
        pm(t, null, n),
        e
      );
    }
    return (mo(t, a, e, n), po(t));
  }
  function $l(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), xh(t, n));
    }
  }
  function Fr(t, e) {
    var n = t.updateQueue,
      a = t.alternate;
    if (a !== null && ((a = a.updateQueue), n === a)) {
      var s = null,
        r = null;
      if (((n = n.firstBaseUpdate), n !== null)) {
        do {
          var h = { lane: n.lane, tag: n.tag, payload: n.payload, callback: null, next: null };
          (r === null ? (s = r = h) : (r = r.next = h), (n = n.next));
        } while (n !== null);
        r === null ? (s = r = e) : (r = r.next = e);
      } else s = r = e;
      ((n = {
        baseState: a.baseState,
        firstBaseUpdate: s,
        lastBaseUpdate: r,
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
  var $r = !1;
  function Il() {
    if ($r) {
      var t = Qi;
      if (t !== null) throw t;
    }
  }
  function Wl(t, e, n, a) {
    $r = !1;
    var s = t.updateQueue;
    va = !1;
    var r = s.firstBaseUpdate,
      h = s.lastBaseUpdate,
      v = s.shared.pending;
    if (v !== null) {
      s.shared.pending = null;
      var S = v,
        D = S.next;
      ((S.next = null), h === null ? (r = D) : (h.next = D), (h = S));
      var V = t.alternate;
      V !== null &&
        ((V = V.updateQueue),
        (v = V.lastBaseUpdate),
        v !== h && (v === null ? (V.firstBaseUpdate = D) : (v.next = D), (V.lastBaseUpdate = S)));
    }
    if (r !== null) {
      var B = s.baseState;
      ((h = 0), (V = D = S = null), (v = r));
      do {
        var C = v.lane & -536870913,
          _ = C !== v.lane;
        if (_ ? (At & C) === C : (a & C) === C) {
          (C !== 0 && C === ii && ($r = !0),
            V !== null &&
              (V = V.next =
                { lane: 0, tag: v.tag, payload: v.payload, callback: null, next: null }));
          t: {
            var I = t,
              nt = v;
            C = e;
            var xt = n;
            switch (nt.tag) {
              case 1:
                if (((I = nt.payload), typeof I == 'function')) {
                  B = I.call(xt, B, C);
                  break t;
                }
                B = I;
                break t;
              case 3:
                I.flags = (I.flags & -65537) | 128;
              case 0:
                if (
                  ((I = nt.payload), (C = typeof I == 'function' ? I.call(xt, B, C) : I), C == null)
                )
                  break t;
                B = G({}, B, C);
                break t;
              case 2:
                va = !0;
            }
          }
          ((C = v.callback),
            C !== null &&
              ((t.flags |= 64),
              _ && (t.flags |= 8192),
              (_ = s.callbacks),
              _ === null ? (s.callbacks = [C]) : _.push(C)));
        } else
          ((_ = { lane: C, tag: v.tag, payload: v.payload, callback: v.callback, next: null }),
            V === null ? ((D = V = _), (S = B)) : (V = V.next = _),
            (h |= C));
        if (((v = v.next), v === null)) {
          if (((v = s.shared.pending), v === null)) break;
          ((_ = v),
            (v = _.next),
            (_.next = null),
            (s.lastBaseUpdate = _),
            (s.shared.pending = null));
        }
      } while (!0);
      (V === null && (S = B),
        (s.baseState = S),
        (s.firstBaseUpdate = D),
        (s.lastBaseUpdate = V),
        r === null && (s.shared.lanes = 0),
        (Ea |= h),
        (t.lanes = h),
        (t.memoizedState = B));
    }
  }
  function zm(t, e) {
    if (typeof t != 'function') throw Error(u(191, t));
    t.call(e);
  }
  function _m(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) zm(n[t], e);
  }
  var wa = nn(null),
    Co = nn(0);
  function Vm(t, e) {
    ((t = la), kt(Co, t), kt(wa, e), (la = t | e.baseLanes));
  }
  function Ir() {
    (kt(Co, la), kt(wa, wa.current));
  }
  function Wr() {
    ((la = Co.current), ae(wa), ae(Co));
  }
  var je = nn(null),
    Oe = null;
  function Sa(t) {
    var e = t.alternate;
    (kt(Ae, Ae.current & 1),
      kt(je, t),
      Oe === null && (e === null || wa.current !== null || e.memoizedState !== null) && (Oe = t));
  }
  function tc(t) {
    (kt(Ae, Ae.current), kt(je, t), Oe === null && (Oe = t));
  }
  function Um(t) {
    t.tag === 22 ? (kt(Ae, Ae.current), kt(je, t), Oe === null && (Oe = t)) : Ta();
  }
  function Ta() {
    (kt(Ae, Ae.current), kt(je, je.current));
  }
  function Je(t) {
    (ae(je), Oe === t && (Oe = null), ae(Ae));
  }
  var Ae = nn(0);
  function ts(t, e) {
    (kt(je, je.current), kt(Ae, e));
  }
  function ec(t) {
    (ae(Ae), ae(je), Oe === t && (Oe = null));
  }
  function Mo(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && ((n = n.dehydrated), n === null || Nf(n) || jf(n))) return e;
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
  var ea = 0,
    vt = null,
    Gt = null,
    re = null,
    Do = !1,
    Pi = !1,
    ri = !1,
    Oo = 0,
    es = 0,
    Ji = null,
    bb = 0;
  function te() {
    throw Error(u(321));
  }
  function nc(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!Pe(t[n], e[n])) return !1;
    return !0;
  }
  function ac(t, e, n, a, s, r) {
    return (
      (ea = r),
      (vt = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (et.H = t === null || t.memoizedState === null ? xp : bp),
      (ri = !1),
      (r = n(a, s)),
      (ri = !1),
      Pi && (r = Bm(e, n, a, s)),
      Lm(t),
      r
    );
  }
  function Lm(t) {
    et.H = Bo;
    var e = Gt !== null && Gt.next !== null;
    if (((ea = 0), (re = Gt = vt = null), (Do = !1), (es = 0), (Ji = null), e)) throw Error(u(300));
    t === null || ce || ((t = t.dependencies), t !== null && wo(t) && (ce = !0));
  }
  function Bm(t, e, n, a) {
    vt = t;
    var s = 0;
    do {
      if ((Pi && (Ji = null), (es = 0), (Pi = !1), 25 <= s)) throw Error(u(301));
      if (((s += 1), (re = Gt = null), t.updateQueue != null)) {
        var r = t.updateQueue;
        ((r.lastEffect = null),
          (r.events = null),
          (r.stores = null),
          r.memoCache != null && (r.memoCache.index = 0));
      }
      ((et.H = Cb), (r = e(n, a)));
    } while (Pi);
    return r;
  }
  function wb() {
    var t = et.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == 'function' ? ns(e) : e),
      (t = t.useState()[0]),
      (Gt !== null ? Gt.memoizedState : null) !== t && (vt.flags |= 1024),
      e
    );
  }
  function ic() {
    var t = Oo !== 0;
    return ((Oo = 0), t);
  }
  function lc(t, e, n) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~n));
  }
  function sc(t) {
    if (Do) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      Do = !1;
    }
    ((ea = 0), (re = Gt = vt = null), (Pi = !1), (es = Oo = 0), (Ji = null));
  }
  function Ve() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (re === null ? (vt.memoizedState = re = t) : (re = re.next = t), re);
  }
  function se() {
    if (Gt === null) {
      var t = vt.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Gt.next;
    var e = re === null ? vt.memoizedState : re.next;
    if (e !== null) ((re = e), (Gt = t));
    else {
      if (t === null) throw vt.alternate === null ? Error(u(467)) : Error(u(310));
      ((Gt = t),
        (t = {
          memoizedState: Gt.memoizedState,
          baseState: Gt.baseState,
          baseQueue: Gt.baseQueue,
          queue: Gt.queue,
          next: null,
        }),
        re === null ? (vt.memoizedState = re = t) : (re = re.next = t));
    }
    return re;
  }
  function Ro() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function ns(t) {
    var e = es;
    return (
      (es += 1),
      Ji === null && (Ji = []),
      (t = Cm(Ji, t, e)),
      (e = vt),
      (re === null ? e.memoizedState : re.next) === null &&
        ((e = e.alternate), (et.H = e === null || e.memoizedState === null ? xp : bp)),
      t
    );
  }
  function zo(t) {
    if (t !== null && typeof t == 'object') {
      if (typeof t.then == 'function') return ns(t);
      if (t.$$typeof === Z) return;
      if (t.$$typeof === gt) return Ne(t);
    }
    throw Error(u(438, String(t)));
  }
  function oc(t) {
    var e = null,
      n = vt.updateQueue;
    if ((n !== null && (e = n.memoCache), e == null)) {
      var a = vt.alternate;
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
      n === null && ((n = Ro()), (vt.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), a = 0; a < t; a++) n[a] = Pt;
    return (e.index++, n);
  }
  function na(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function _o(t) {
    var e = se();
    return uc(e, Gt, t);
  }
  function uc(t, e, n) {
    var a = t.queue;
    if (a === null) throw Error(u(311));
    a.lastRenderedReducer = n;
    var s = t.baseQueue,
      r = a.pending;
    if (r !== null) {
      if (s !== null) {
        var h = s.next;
        ((s.next = r.next), (r.next = h));
      }
      ((e.baseQueue = s = r), (a.pending = null));
    }
    if (((r = t.baseState), s === null)) t.memoizedState = r;
    else {
      e = s.next;
      var v = (h = null),
        S = null,
        D = e,
        V = !1;
      do {
        var B = D.lane & -536870913;
        if (B !== D.lane ? (At & B) === B : (ea & B) === B) {
          var C = D.revertLane;
          if (C === 0)
            (S !== null &&
              (S = S.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: D.action,
                  hasEagerState: D.hasEagerState,
                  eagerState: D.eagerState,
                  next: null,
                }),
              B === ii && (V = !0));
          else if ((ea & C) === C) {
            ((D = D.next), C === ii && (V = !0));
            continue;
          } else
            ((B = {
              lane: 0,
              revertLane: D.revertLane,
              gesture: null,
              action: D.action,
              hasEagerState: D.hasEagerState,
              eagerState: D.eagerState,
              next: null,
            }),
              S === null ? ((v = S = B), (h = r)) : (S = S.next = B),
              (vt.lanes |= C),
              (Ea |= C));
          ((B = D.action), ri && n(r, B), (r = D.hasEagerState ? D.eagerState : n(r, B)));
        } else
          ((C = {
            lane: B,
            revertLane: D.revertLane,
            gesture: D.gesture,
            action: D.action,
            hasEagerState: D.hasEagerState,
            eagerState: D.eagerState,
            next: null,
          }),
            S === null ? ((v = S = C), (h = r)) : (S = S.next = C),
            (vt.lanes |= B),
            (Ea |= B));
        D = D.next;
      } while (D !== null && D !== e);
      if (
        (S === null ? (h = r) : (S.next = v),
        !Pe(r, t.memoizedState) && ((ce = !0), V && ((n = Qi), n !== null)))
      )
        throw n;
      ((t.memoizedState = r), (t.baseState = h), (t.baseQueue = S), (a.lastRenderedState = r));
    }
    return (s === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function rc(t) {
    var e = se(),
      n = e.queue;
    if (n === null) throw Error(u(311));
    n.lastRenderedReducer = t;
    var a = n.dispatch,
      s = n.pending,
      r = e.memoizedState;
    if (s !== null) {
      n.pending = null;
      var h = (s = s.next);
      do ((r = t(r, h.action)), (h = h.next));
      while (h !== s);
      (Pe(r, e.memoizedState) || (ce = !0),
        (e.memoizedState = r),
        e.baseQueue === null && (e.baseState = r),
        (n.lastRenderedState = r));
    }
    return [r, a];
  }
  function Hm(t, e, n) {
    var a = vt,
      s = se(),
      r = wt;
    if (r) {
      if (n === void 0) throw Error(u(407));
      n = n();
    } else n = e();
    var h = !Pe((Gt || s).memoizedState, n);
    if (
      (h && ((s.memoizedState = n), (ce = !0)),
      (s = s.queue),
      dc(Ym.bind(null, a, s, t), [t]),
      (t = s.getSnapshot !== e || h || (re !== null && (re.memoizedState.tag & 1) !== 0)),
      Fi(t ? 9 : 8, { destroy: void 0 }, qm.bind(null, a, s, n, e), null),
      t)
    ) {
      if (((a.flags |= 2048), Kt === null)) throw Error(u(349));
      r || (ea & 127) !== 0 || km(a, e, n);
    }
    return n;
  }
  function km(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = vt.updateQueue),
      e === null
        ? ((e = Ro()), (vt.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function qm(t, e, n, a) {
    ((e.value = n), (e.getSnapshot = a), Gm(e) && Xm(t));
  }
  function Ym(t, e, n) {
    return n(function () {
      Gm(e) && Xm(t);
    });
  }
  function Gm(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Pe(t, n);
    } catch {
      return !0;
    }
  }
  function Xm(t) {
    var e = Ia(t, 2);
    e !== null && Qe(e, t, 2);
  }
  function cc(t) {
    var e = Ve();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), ri)) {
        ge(!0);
        try {
          n();
        } finally {
          ge(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: na,
        lastRenderedState: t,
      }),
      e
    );
  }
  function Qm(t, e, n, a) {
    return ((t.baseState = n), uc(t, Gt, typeof a == 'function' ? a : na));
  }
  function Sb(t, e, n, a, s) {
    if (Lo(t)) throw Error(u(485));
    if (((t = e.action), t !== null)) {
      var r = {
        payload: s,
        action: t,
        next: null,
        isTransition: !0,
        status: 'pending',
        value: null,
        reason: null,
        listeners: [],
        then: function (h) {
          r.listeners.push(h);
        },
      };
      (et.T !== null ? n(!0) : (r.isTransition = !1),
        a(r),
        (n = e.pending),
        n === null
          ? ((r.next = e.pending = r), Zm(e, r))
          : ((r.next = n.next), (e.pending = n.next = r)));
    }
  }
  function Zm(t, e) {
    var n = e.action,
      a = e.payload,
      s = t.state;
    if (e.isTransition) {
      var r = et.T,
        h = {};
      ((h.types = r !== null ? r.types : null), (et.T = h));
      try {
        var v = n(s, a),
          S = et.S;
        (S !== null && S(h, v), Km(t, e, v));
      } catch (D) {
        fc(t, e, D);
      } finally {
        (r !== null && h.types !== null && (r.types = h.types), (et.T = r));
      }
    } else
      try {
        ((r = n(s, a)), Km(t, e, r));
      } catch (D) {
        fc(t, e, D);
      }
  }
  function Km(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (a) {
            Pm(t, e, a);
          },
          function (a) {
            return fc(t, e, a);
          }
        )
      : Pm(t, e, n);
  }
  function Pm(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      Jm(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), Zm(t, n))));
  }
  function fc(t, e, n) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = 'rejected'), (e.reason = n), Jm(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function Jm(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Fm(t, e) {
    return e;
  }
  function $m(t, e) {
    if (wt) {
      var n = Kt.formState;
      if (n !== null) {
        t: {
          var a = vt;
          if (wt) {
            if (Jt) {
              e: {
                for (var s = Jt, r = fn; s.nodeType !== 8;) {
                  if (!r) {
                    s = null;
                    break e;
                  }
                  if (((s = hn(s.nextSibling)), s === null)) {
                    s = null;
                    break e;
                  }
                }
                ((r = s.data), (s = r === 'F!' || r === 'F' ? s : null));
              }
              if (s) {
                ((Jt = hn(s.nextSibling)), (a = s.data === 'F!'));
                break t;
              }
            }
            pa(a);
          }
          a = !1;
        }
        a && (e = n[0]);
      }
    }
    return (
      (n = Ve()),
      (n.memoizedState = n.baseState = e),
      (a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Fm,
        lastRenderedState: e,
      }),
      (n.queue = a),
      (n = yp.bind(null, vt, a)),
      (a.dispatch = n),
      (a = cc(!1)),
      (r = gc.bind(null, vt, !1, a.queue)),
      (a = Ve()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = s),
      (n = Sb.bind(null, vt, s, r, n)),
      (s.dispatch = n),
      (a.memoizedState = t),
      [e, n, !1]
    );
  }
  function Im(t) {
    var e = se();
    return Wm(e, Gt, t);
  }
  function Wm(t, e, n) {
    if (
      ((e = uc(t, e, Fm)[0]),
      (t = _o(na)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var a = ns(e);
      } catch (h) {
        throw h === Zi ? No : h;
      }
    else a = e;
    e = se();
    var s = e.queue,
      r = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((vt.flags |= 2048), Fi(9, { destroy: void 0 }, Tb.bind(null, s, n), null)),
      [a, r, t]
    );
  }
  function Tb(t, e) {
    t.action = e;
  }
  function tp(t) {
    var e = se(),
      n = Gt;
    if (n !== null) return Wm(e, n, t);
    (se(), (e = e.memoizedState), (n = se()));
    var a = n.queue.dispatch;
    return ((n.memoizedState = t), [e, a, !1]);
  }
  function Fi(t, e, n, a) {
    return (
      (t = { tag: t, create: n, deps: a, inst: e, next: null }),
      (e = vt.updateQueue),
      e === null && ((e = Ro()), (vt.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((a = n.next), (n.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function ep() {
    return se().memoizedState;
  }
  function Vo(t, e, n, a) {
    var s = Ve();
    ((vt.flags |= t),
      (s.memoizedState = Fi(1 | e, { destroy: void 0 }, n, a === void 0 ? null : a)));
  }
  function Uo(t, e, n, a) {
    var s = se();
    a = a === void 0 ? null : a;
    var r = s.memoizedState.inst;
    Gt !== null && a !== null && nc(a, Gt.memoizedState.deps)
      ? (s.memoizedState = Fi(e, r, n, a))
      : ((vt.flags |= t), (s.memoizedState = Fi(1 | e, r, n, a)));
  }
  function np(t, e) {
    Vo(8390656, 8, t, e);
  }
  function dc(t, e) {
    Uo(2048, 8, t, e);
  }
  function Nb(t) {
    vt.flags |= 4;
    var e = vt.updateQueue;
    if (e === null) ((e = Ro()), (vt.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function ap(t) {
    var e = se().memoizedState;
    return (
      Nb({ ref: e, nextImpl: t }),
      function () {
        if ((Vt & 2) !== 0) throw Error(u(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function ip(t, e) {
    return Uo(4, 2, t, e);
  }
  function lp(t, e) {
    return Uo(4, 4, t, e);
  }
  function sp(t, e) {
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
  function op(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), Uo(4, 4, sp.bind(null, e, t), n));
  }
  function hc() {}
  function up(t, e) {
    var n = se();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    return e !== null && nc(e, a[1]) ? a[0] : ((n.memoizedState = [t, e]), t);
  }
  function rp(t, e) {
    var n = se();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    if (e !== null && nc(e, a[1])) return a[0];
    if (((a = t()), ri)) {
      ge(!0);
      try {
        t();
      } finally {
        ge(!1);
      }
    }
    return ((n.memoizedState = [a, e]), a);
  }
  function mc(t, e, n) {
    return n === void 0 || ((ea & 1073741824) !== 0 && (At & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = x0()), (vt.lanes |= t), (Ea |= t), n);
  }
  function cp(t, e, n, a) {
    return Pe(n, e)
      ? n
      : wa.current !== null
        ? ((t = mc(t, n, a)), Pe(t, e) || (ce = !0), t)
        : (ea & 106) === 0 || ((ea & 1073741824) !== 0 && (At & 261930) === 0)
          ? ((ce = !0), (t.memoizedState = n))
          : ((t = x0()), (vt.lanes |= t), (Ea |= t), e);
  }
  function fp(t, e, n, a, s) {
    var r = mt.p;
    mt.p = r !== 0 && 8 > r ? r : 8;
    var h = et.T,
      v = {};
    ((v.types = h !== null ? h.types : null), (et.T = v), gc(t, !1, e, n));
    try {
      var S = s(),
        D = et.S;
      if (
        (D !== null && D(v, S), S !== null && typeof S == 'object' && typeof S.then == 'function')
      ) {
        var V = xb(S, a);
        as(t, e, V, We(t));
      } else as(t, e, a, We(t));
    } catch (B) {
      as(t, e, { then: function () {}, status: 'rejected', reason: B }, We());
    } finally {
      ((mt.p = r), h !== null && v.types !== null && (h.types = v.types), (et.T = h));
    }
  }
  function jb() {}
  function pc(t, e, n, a) {
    if (t.tag !== 5) throw Error(u(476));
    var s = dp(t).queue;
    fp(
      t,
      s,
      e,
      Ze,
      n === null
        ? jb
        : function () {
            return (hp(t), n(a));
          }
    );
  }
  function dp(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: Ze,
      baseState: Ze,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: na,
        lastRenderedState: Ze,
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
          lastRenderedReducer: na,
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
  function hp(t) {
    var e = dp(t);
    (e.next === null && (e = t.alternate.memoizedState), as(t, e.next.queue, {}, We()));
  }
  function yc() {
    return Ne(pl);
  }
  function mp() {
    return se().memoizedState;
  }
  function pp() {
    return se().memoizedState;
  }
  function Ab(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = We();
          t = xa(n);
          var a = ba(e, t, n);
          (a !== null && (Qe(a, e, n), $l(a, e, n)), (e = { cache: Xr() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function Eb(t, e, n) {
    var a = We();
    ((n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      Lo(t) ? gp(e, n) : ((n = Vr(t, e, n, a)), n !== null && (Qe(n, t, a), vp(n, e, a))));
  }
  function yp(t, e, n) {
    var a = We();
    as(t, e, n, a);
  }
  function as(t, e, n, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (Lo(t)) gp(e, s);
    else {
      var r = t.alternate;
      if (
        t.lanes === 0 &&
        (r === null || r.lanes === 0) &&
        ((r = e.lastRenderedReducer), r !== null)
      )
        try {
          var h = e.lastRenderedState,
            v = r(h, n);
          if (((s.hasEagerState = !0), (s.eagerState = v), Pe(v, h)))
            return (mo(t, e, s, 0), Kt === null && ho(), !1);
        } catch {
        } finally {
        }
      if (((n = Vr(t, e, s, a)), n !== null)) return (Qe(n, t, a), vp(n, e, a), !0);
    }
    return !1;
  }
  function gc(t, e, n, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: uf(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      Lo(t))
    ) {
      if (e) throw Error(u(479));
    } else ((e = Vr(t, n, a, 2)), e !== null && Qe(e, t, 2));
  }
  function Lo(t) {
    var e = t.alternate;
    return t === vt || (e !== null && e === vt);
  }
  function gp(t, e) {
    Pi = Do = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function vp(t, e, n) {
    if ((n & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), xh(t, n));
    }
  }
  var Bo = {
      readContext: Ne,
      use: zo,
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
    xp = {
      readContext: Ne,
      use: zo,
      useCallback: function (t, e) {
        return ((Ve().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: Ne,
      useEffect: np,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), Vo(4194308, 4, sp.bind(null, e, t), n));
      },
      useLayoutEffect: function (t, e) {
        return Vo(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        Vo(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var n = Ve();
        e = e === void 0 ? null : e;
        var a = t();
        if (ri) {
          ge(!0);
          try {
            t();
          } finally {
            ge(!1);
          }
        }
        return ((n.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, n) {
        var a = Ve();
        if (n !== void 0) {
          var s = n(e);
          if (ri) {
            ge(!0);
            try {
              n(e);
            } finally {
              ge(!1);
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
          (t = t.dispatch = Eb.bind(null, vt, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Ve();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = cc(t);
        var e = t.queue,
          n = yp.bind(null, vt, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: hc,
      useDeferredValue: function (t, e) {
        var n = Ve();
        return mc(n, t, e);
      },
      useTransition: function () {
        var t = cc(!1);
        return ((t = fp.bind(null, vt, t.queue, !0, !1)), (Ve().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var a = vt,
          s = Ve();
        if (wt) {
          if (n === void 0) throw Error(u(407));
          n = n();
        } else {
          if (((n = e()), Kt === null)) throw Error(u(349));
          (At & 127) !== 0 || km(a, e, n);
        }
        s.memoizedState = n;
        var r = { value: n, getSnapshot: e };
        return (
          (s.queue = r),
          np(Ym.bind(null, a, r, t), [t]),
          (a.flags |= 2048),
          Fi(9, { destroy: void 0 }, qm.bind(null, a, r, n, e), null),
          n
        );
      },
      useId: function () {
        var t = Ve(),
          e = Kt.identifierPrefix;
        if (wt) {
          var n = Dn,
            a = Mn;
          ((n = (a & ~(1 << (32 - le(a) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = Oo++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = bb++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: yc,
      useFormState: $m,
      useActionState: $m,
      useOptimistic: function (t) {
        var e = Ve();
        e.memoizedState = e.baseState = t;
        var n = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return ((e.queue = n), (e = gc.bind(null, vt, !0, n)), (n.dispatch = e), [t, e]);
      },
      useMemoCache: oc,
      useCacheRefresh: function () {
        return (Ve().memoizedState = Ab.bind(null, vt));
      },
      useEffectEvent: function (t) {
        var e = Ve(),
          n = { impl: t };
        return (
          (e.memoizedState = n),
          function () {
            if ((Vt & 2) !== 0) throw Error(u(440));
            return n.impl.apply(void 0, arguments);
          }
        );
      },
    },
    bp = {
      readContext: Ne,
      use: zo,
      useCallback: up,
      useContext: Ne,
      useEffect: dc,
      useImperativeHandle: op,
      useInsertionEffect: ip,
      useLayoutEffect: lp,
      useMemo: rp,
      useReducer: _o,
      useRef: ep,
      useState: function () {
        return _o(na);
      },
      useDebugValue: hc,
      useDeferredValue: function (t, e) {
        var n = se();
        return cp(n, Gt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = _o(na)[0],
          e = se().memoizedState;
        return [typeof t == 'boolean' ? t : ns(t), e];
      },
      useSyncExternalStore: Hm,
      useId: mp,
      useHostTransitionStatus: yc,
      useFormState: Im,
      useActionState: Im,
      useOptimistic: function (t, e) {
        var n = se();
        return Qm(n, Gt, t, e);
      },
      useMemoCache: oc,
      useCacheRefresh: pp,
      useEffectEvent: ap,
    },
    Cb = {
      readContext: Ne,
      use: zo,
      useCallback: up,
      useContext: Ne,
      useEffect: dc,
      useImperativeHandle: op,
      useInsertionEffect: ip,
      useLayoutEffect: lp,
      useMemo: rp,
      useReducer: rc,
      useRef: ep,
      useState: function () {
        return rc(na);
      },
      useDebugValue: hc,
      useDeferredValue: function (t, e) {
        var n = se();
        return Gt === null ? mc(n, t, e) : cp(n, Gt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = rc(na)[0],
          e = se().memoizedState;
        return [typeof t == 'boolean' ? t : ns(t), e];
      },
      useSyncExternalStore: Hm,
      useId: mp,
      useHostTransitionStatus: yc,
      useFormState: tp,
      useActionState: tp,
      useOptimistic: function (t, e) {
        var n = se();
        return Gt !== null ? Qm(n, Gt, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: oc,
      useCacheRefresh: pp,
      useEffectEvent: ap,
    };
  function vc(t, e, n, a) {
    ((e = t.memoizedState),
      (n = n(a, e)),
      (n = n == null ? e : G({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var xc = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var a = We(),
        s = xa(a);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = ba(t, s, a)),
        e !== null && (Qe(e, t, a), $l(e, t, a)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var a = We(),
        s = xa(a);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = ba(t, s, a)),
        e !== null && (Qe(e, t, a), $l(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = We(),
        a = xa(n);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = ba(t, a, n)),
        e !== null && (Qe(e, t, n), $l(e, t, n)));
    },
  };
  function wp(t, e, n, a, s, r, h) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(a, r, h)
        : e.prototype && e.prototype.isPureReactComponent
          ? !Gl(n, a) || !Gl(s, r)
          : !0
    );
  }
  function Sp(t, e, n, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, a),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, a),
      e.state !== t && xc.enqueueReplaceState(e, e.state, null));
  }
  function ci(t, e) {
    var n = e;
    if ('ref' in e) {
      n = {};
      for (var a in e) a !== 'ref' && (n[a] = e[a]);
    }
    if ((t = t.defaultProps)) {
      n === e && (n = G({}, n));
      for (var s in t) n[s] === void 0 && (n[s] = t[s]);
    }
    return n;
  }
  function Tp(t) {
    fo(t);
  }
  function Np(t) {
    console.error(t);
  }
  function jp(t) {
    fo(t);
  }
  function Ho(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function Ap(t, e, n) {
    try {
      var a = t.onCaughtError;
      a(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function bc(t, e, n) {
    return (
      (n = xa(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        Ho(t, e);
      }),
      n
    );
  }
  function Ep(t) {
    return ((t = xa(t)), (t.tag = 3), t);
  }
  function Cp(t, e, n, a) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var r = a.value;
      ((t.payload = function () {
        return s(r);
      }),
        (t.callback = function () {
          Ap(e, n, a);
        }));
    }
    var h = n.stateNode;
    h !== null &&
      typeof h.componentDidCatch == 'function' &&
      (t.callback = function () {
        (Ap(e, n, a),
          typeof s != 'function' && (Ca === null ? (Ca = new Set([this])) : Ca.add(this)));
        var v = a.stack;
        this.componentDidCatch(a.value, { componentStack: v !== null ? v : '' });
      });
  }
  function Mb(t, e, n, a, s) {
    if (((n.flags |= 32768), a !== null && typeof a == 'object' && typeof a.then == 'function')) {
      if (((e = n.alternate), e !== null && ni(e, n, s, !0), (n = je.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              Oe === null ? su() : n.alternate === null && ee === 0 && (ee = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              a === jo
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([a])) : e.add(a),
                  lf(t, a, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              a === jo
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([a]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([a])) : n.add(a)),
                  lf(t, a, s)),
              !1
            );
        }
        throw Error(u(435, n.tag));
      }
      return (lf(t, a, s), su(), !1);
    }
    if (wt)
      return (
        (e = je.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            a !== kr && ((t = Error(u(422), { cause: a })), Zl(un(t, n))))
          : (a !== kr && ((e = Error(u(423), { cause: a })), Zl(un(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (a = un(a, n)),
            (s = bc(t.stateNode, a, s)),
            Fr(t, s),
            ee !== 4 && (ee = 2)),
        !1
      );
    var r = Error(u(520), { cause: a });
    if (((r = un(r, n)), fs === null ? (fs = [r]) : fs.push(r), ee !== 4 && (ee = 2), e === null))
      return !0;
    ((a = un(a, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = bc(n.stateNode, a, t)),
            Fr(n, t),
            !1
          );
        case 1:
          if (
            ((e = n.type),
            (r = n.stateNode),
            (n.flags & 128) === 0 &&
              (typeof e.getDerivedStateFromError == 'function' ||
                (r !== null &&
                  typeof r.componentDidCatch == 'function' &&
                  (Ca === null || !Ca.has(r)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = Ep(s)),
              Cp(s, t, n, a),
              Fr(n, s),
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
  var wc = Error(u(461)),
    ce = !1;
  function he(t, e, n, a) {
    e.child = t === null ? Rm(e, null, n, a) : ui(e, t.child, n, a);
  }
  function Mp(t, e, n, a, s) {
    n = n.render;
    var r = e.ref;
    if ('ref' in a) {
      var h = {};
      for (var v in a) v !== 'ref' && (h[v] = a[v]);
    } else h = a;
    return (
      ai(e),
      (a = ac(t, e, n, h, r, s)),
      (v = ic()),
      t !== null && !ce
        ? (lc(t, e, s), aa(t, e, s))
        : (wt && v && vo(e), (e.flags |= 1), he(t, e, a, s), e.child)
    );
  }
  function Dp(t, e, n, a, s) {
    if (t === null) {
      var r = n.type;
      return typeof r == 'function' && !Ur(r) && r.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = r), Op(t, e, r, a, s))
        : ((t = yo(n.type, null, a, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((r = t.child), !Mc(t, s))) {
      var h = r.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : Gl), n(h, a) && t.ref === e.ref))
        return aa(t, e, s);
    }
    return ((e.flags |= 1), (t = $n(r, a)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function Op(t, e, n, a, s) {
    if (t !== null) {
      var r = t.memoizedProps;
      if (Gl(r, a) && t.ref === e.ref)
        if (((ce = !1), (e.pendingProps = a = r), Mc(t, s))) (t.flags & 131072) !== 0 && (ce = !0);
        else return ((e.lanes = t.lanes), aa(t, e, s));
    }
    return Sc(t, e, n, a, s);
  }
  function Rp(t, e, n, a) {
    var s = a.children,
      r = t !== null ? t.memoizedState : null;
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
        if (((r = r !== null ? r.baseLanes | n : n), t !== null)) {
          for (a = e.child = t.child, s = 0; a !== null;)
            ((s = s | a.lanes | a.childLanes), (a = a.sibling));
          a = s & ~r;
        } else ((a = 0), (e.child = null));
        return zp(t, e, r, n, a);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && To(e, r !== null ? r.cachePool : null),
          r !== null ? Vm(e, r) : Ir(),
          Um(e));
      else return ((a = e.lanes = 536870912), zp(t, e, r !== null ? r.baseLanes | n : n, n, a));
    } else
      r !== null
        ? (To(e, r.cachePool), Vm(e, r), Ta(), (e.memoizedState = null))
        : (t !== null && To(e, null), Ir(), Ta());
    return (he(t, e, s, n), e.child);
  }
  function is(t, e) {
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
  function zp(t, e, n, a, s) {
    var r = Zr();
    return (
      (r = r === null ? null : { parent: ue._currentValue, pool: r }),
      (e.memoizedState = { baseLanes: n, cachePool: r }),
      t !== null && To(e, null),
      Ir(),
      Um(e),
      t !== null && ni(t, e, a, !0),
      (e.childLanes = s),
      null
    );
  }
  function ko(t, e) {
    return (
      (e = qo({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function _p(t, e, n) {
    return (
      ui(e, t.child, null, n),
      (t = ko(e, e.pendingProps)),
      (t.flags |= 2),
      Je(e),
      (e.memoizedState = null),
      t
    );
  }
  function Db(t, e, n) {
    var a = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (wt) {
        if (a.mode === 'hidden')
          return (
            (t = ko(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            is(null, t)
          );
        if (
          (tc(e),
          (t = Jt)
            ? ((t = sy(t, fn)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ha !== null ? { id: Mn, overflow: Dn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = gm(t)),
                (n.return = e),
                (e.child = n),
                (xe = e),
                (Jt = null)))
            : (t = null),
          t === null)
        )
          throw pa(e);
        return ((e.lanes = 536870912), null);
      }
      return ko(e, a);
    }
    var r = t.memoizedState;
    if (r !== null) {
      var h = r.dehydrated;
      if ((tc(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = _p(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(u(558));
      else if ((ce || ni(t, e, n, !1), (s = (n & t.childLanes) !== 0), ce || s)) {
        if (wa.current === null) {
          if (((a = Kt), a !== null && ((h = bh(a, n)), h !== 0 && h !== r.retryLane)))
            throw ((r.retryLane = h), Ia(t, h), Qe(a, t, h), wc);
          su();
        }
        e = _p(t, e, n);
      } else
        ((t = r.treeContext),
          (Jt = hn(h.nextSibling)),
          (xe = e),
          (wt = !0),
          (ma = null),
          (fn = !1),
          t !== null && bm(e, t),
          (e = ko(e, a)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = $n(t.child, { mode: a.mode, children: a.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function $i(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(u(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function Sc(t, e, n, a, s) {
    return (
      ai(e),
      (n = ac(t, e, n, a, void 0, s)),
      (a = ic()),
      t !== null && !ce
        ? (lc(t, e, s), aa(t, e, s))
        : (wt && a && vo(e), (e.flags |= 1), he(t, e, n, s), e.child)
    );
  }
  function Vp(t, e, n, a, s, r) {
    return (
      ai(e),
      (e.updateQueue = null),
      (n = Bm(e, a, n, s)),
      Lm(t),
      (a = ic()),
      t !== null && !ce
        ? (lc(t, e, r), aa(t, e, r))
        : (wt && a && vo(e), (e.flags |= 1), he(t, e, n, r), e.child)
    );
  }
  function Up(t, e, n, a, s) {
    if ((ai(e), e.stateNode === null)) {
      var r = qi,
        h = n.contextType;
      (typeof h == 'object' && h !== null && (r = Ne(h)),
        (r = new n(a, r)),
        (e.memoizedState = r.state !== null && r.state !== void 0 ? r.state : null),
        (r.updater = xc),
        (e.stateNode = r),
        (r._reactInternals = e),
        (r = e.stateNode),
        (r.props = a),
        (r.state = e.memoizedState),
        (r.refs = {}),
        Pr(e),
        (h = n.contextType),
        (r.context = typeof h == 'object' && h !== null ? Ne(h) : qi),
        (r.state = e.memoizedState),
        (h = n.getDerivedStateFromProps),
        typeof h == 'function' && (vc(e, n, h, a), (r.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof r.getSnapshotBeforeUpdate == 'function' ||
          (typeof r.UNSAFE_componentWillMount != 'function' &&
            typeof r.componentWillMount != 'function') ||
          ((h = r.state),
          typeof r.componentWillMount == 'function' && r.componentWillMount(),
          typeof r.UNSAFE_componentWillMount == 'function' && r.UNSAFE_componentWillMount(),
          h !== r.state && xc.enqueueReplaceState(r, r.state, null),
          Wl(e, a, r, s),
          Il(),
          (r.state = e.memoizedState)),
        typeof r.componentDidMount == 'function' && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      r = e.stateNode;
      var v = e.memoizedProps,
        S = ci(n, v);
      r.props = S;
      var D = r.context,
        V = n.contextType;
      ((h = qi), typeof V == 'object' && V !== null && (h = Ne(V)));
      var B = n.getDerivedStateFromProps;
      ((V = typeof B == 'function' || typeof r.getSnapshotBeforeUpdate == 'function'),
        (v = e.pendingProps !== v),
        V ||
          (typeof r.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof r.componentWillReceiveProps != 'function') ||
          ((v || D !== h) && Sp(e, r, a, h)),
        (va = !1));
      var C = e.memoizedState;
      ((r.state = C),
        Wl(e, a, r, s),
        Il(),
        (D = e.memoizedState),
        v || C !== D || va
          ? (typeof B == 'function' && (vc(e, n, B, a), (D = e.memoizedState)),
            (S = va || wp(e, n, S, a, C, D, h))
              ? (V ||
                  (typeof r.UNSAFE_componentWillMount != 'function' &&
                    typeof r.componentWillMount != 'function') ||
                  (typeof r.componentWillMount == 'function' && r.componentWillMount(),
                  typeof r.UNSAFE_componentWillMount == 'function' &&
                    r.UNSAFE_componentWillMount()),
                typeof r.componentDidMount == 'function' && (e.flags |= 4194308))
              : (typeof r.componentDidMount == 'function' && (e.flags |= 4194308),
                (e.memoizedProps = a),
                (e.memoizedState = D)),
            (r.props = a),
            (r.state = D),
            (r.context = h),
            (a = S))
          : (typeof r.componentDidMount == 'function' && (e.flags |= 4194308), (a = !1)));
    } else {
      ((r = e.stateNode),
        Jr(t, e),
        (h = e.memoizedProps),
        (V = ci(n, h)),
        (r.props = V),
        (B = e.pendingProps),
        (C = r.context),
        (D = n.contextType),
        (S = qi),
        typeof D == 'object' && D !== null && (S = Ne(D)),
        (v = n.getDerivedStateFromProps),
        (D = typeof v == 'function' || typeof r.getSnapshotBeforeUpdate == 'function') ||
          (typeof r.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof r.componentWillReceiveProps != 'function') ||
          ((h !== B || C !== S) && Sp(e, r, a, S)),
        (va = !1),
        (C = e.memoizedState),
        (r.state = C),
        Wl(e, a, r, s),
        Il());
      var _ = e.memoizedState;
      h !== B || C !== _ || va || (t !== null && t.dependencies !== null && wo(t.dependencies))
        ? (typeof v == 'function' && (vc(e, n, v, a), (_ = e.memoizedState)),
          (V =
            va ||
            wp(e, n, V, a, C, _, S) ||
            (t !== null && t.dependencies !== null && wo(t.dependencies)))
            ? (D ||
                (typeof r.UNSAFE_componentWillUpdate != 'function' &&
                  typeof r.componentWillUpdate != 'function') ||
                (typeof r.componentWillUpdate == 'function' && r.componentWillUpdate(a, _, S),
                typeof r.UNSAFE_componentWillUpdate == 'function' &&
                  r.UNSAFE_componentWillUpdate(a, _, S)),
              typeof r.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof r.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof r.componentDidUpdate != 'function' ||
                (h === t.memoizedProps && C === t.memoizedState) ||
                (e.flags |= 4),
              typeof r.getSnapshotBeforeUpdate != 'function' ||
                (h === t.memoizedProps && C === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = _)),
          (r.props = a),
          (r.state = _),
          (r.context = S),
          (a = V))
        : (typeof r.componentDidUpdate != 'function' ||
            (h === t.memoizedProps && C === t.memoizedState) ||
            (e.flags |= 4),
          typeof r.getSnapshotBeforeUpdate != 'function' ||
            (h === t.memoizedProps && C === t.memoizedState) ||
            (e.flags |= 1024),
          (a = !1));
    }
    return (
      (r = a),
      $i(t, e),
      (a = (e.flags & 128) !== 0),
      r || a
        ? ((r = e.stateNode),
          (n = a && typeof n.getDerivedStateFromError != 'function' ? null : r.render()),
          (e.flags |= 1),
          t !== null && a
            ? ((e.child = ui(e, t.child, null, s)), (e.child = ui(e, null, n, s)))
            : he(t, e, n, s),
          (e.memoizedState = r.state),
          (t = e.child))
        : (t = aa(t, e, s)),
      t
    );
  }
  function Lp(t, e, n, a) {
    return (ti(), (e.flags |= 256), he(t, e, n, a), e.child);
  }
  var Tc = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function Nc(t) {
    return { baseLanes: t, cachePool: Am() };
  }
  function jc(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= Ie), t);
  }
  function Bp(t, e, n) {
    var a = e.pendingProps,
      s = !1,
      r = (e.flags & 128) !== 0,
      h;
    if (
      ((h = r) || (h = t !== null && t.memoizedState === null ? !1 : (Ae.current & 2) !== 0),
      h && ((s = !0), (e.flags &= -129)),
      (h = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (wt) {
        if (
          (s ? Sa(e) : Ta(),
          (t = Jt)
            ? ((t = sy(t, fn)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ha !== null ? { id: Mn, overflow: Dn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = gm(t)),
                (n.return = e),
                (e.child = n),
                (xe = e),
                (Jt = null)))
            : (t = null),
          t === null)
        )
          throw pa(e);
        return (jf(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (r = a.children),
        (a = a.fallback),
        s
          ? (Ta(),
            (s = e.mode),
            (r = qo({ mode: 'hidden', children: r }, s)),
            (a = Wa(a, s, n, null)),
            (r.return = e),
            (a.return = e),
            (r.sibling = a),
            (e.child = r),
            (a = e.child),
            (a.memoizedState = Nc(n)),
            (a.childLanes = jc(t, h, n)),
            (e.memoizedState = Tc),
            is(null, a))
          : (Sa(e), Ac(e, r))
      );
    }
    var v = t.memoizedState;
    if (v !== null) {
      var S = v.dehydrated;
      if (S !== null) return Ob(t, e, r, h, a, S, v, n);
    }
    return s
      ? (Ta(),
        (s = a.fallback),
        (r = e.mode),
        (v = t.child),
        (S = v.sibling),
        (a = $n(v, { mode: 'hidden', children: a.children })),
        (a.subtreeFlags = v.subtreeFlags & 1206910976),
        S !== null ? (s = $n(S, s)) : ((s = Wa(s, r, n, null)), (s.flags |= 2)),
        (s.return = e),
        (a.return = e),
        (a.sibling = s),
        (e.child = a),
        is(null, a),
        (a = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = Nc(n))
          : ((r = s.cachePool),
            r !== null
              ? ((v = ue._currentValue), (r = r.parent !== v ? { parent: v, pool: v } : r))
              : (r = Am()),
            (s = { baseLanes: s.baseLanes | n, cachePool: r })),
        (a.memoizedState = s),
        (a.childLanes = jc(t, h, n)),
        (e.memoizedState = Tc),
        is(t.child, a))
      : (Sa(e),
        (n = t.child),
        (t = n.sibling),
        (n = $n(n, { mode: 'visible', children: a.children })),
        (n.return = e),
        (n.sibling = null),
        t !== null &&
          ((h = e.deletions), h === null ? ((e.deletions = [t]), (e.flags |= 16)) : h.push(t)),
        (e.child = n),
        (e.memoizedState = null),
        n);
  }
  function Ac(t, e) {
    return ((e = qo({ mode: 'visible', children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function qo(t, e) {
    return ((t = qe(22, t, null, e)), (t.lanes = 0), t);
  }
  function Yo(t, e, n) {
    return (
      ui(e, t.child, null, n),
      (t = Ac(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function Ob(t, e, n, a, s, r, h, v) {
    if (n)
      return e.flags & 256
        ? (Sa(e), (e.flags &= -257), Yo(t, e, v))
        : e.memoizedState !== null
          ? (Ta(), (e.child = t.child), (e.flags |= 128), null)
          : (Ta(),
            (r = s.fallback),
            (h = e.mode),
            (s = qo({ mode: 'visible', children: s.children }, h)),
            (r = Wa(r, h, v, null)),
            (r.flags |= 2),
            (s.return = e),
            (r.return = e),
            (s.sibling = r),
            (e.child = s),
            ui(e, t.child, null, v),
            (s = e.child),
            (s.memoizedState = Nc(v)),
            (s.childLanes = jc(t, a, v)),
            (e.memoizedState = Tc),
            is(null, s));
    if ((Sa(e), jf(r))) {
      if (((a = r.nextSibling && r.nextSibling.dataset), a)) var S = a.dgst;
      return (
        (a = S),
        a !== '' &&
          ((s = Error(u(419))),
          (s.stack = ''),
          (s.digest = a),
          Zl({ value: s, source: null, stack: null })),
        Yo(t, e, v)
      );
    }
    if ((ce || ni(t, e, v, !1), (a = (v & t.childLanes) !== 0), ce || a)) {
      if (wa.current !== null) return Yo(t, e, v);
      if (((a = Kt), a !== null && ((s = bh(a, v)), s !== 0 && s !== h.retryLane)))
        throw ((h.retryLane = s), Ia(t, s), Qe(a, t, s), wc);
      return (Nf(r) || su(), Yo(t, e, v));
    }
    return Nf(r)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = h.treeContext),
        (Jt = hn(r.nextSibling)),
        (xe = e),
        (wt = !0),
        (ma = null),
        (fn = !1),
        t !== null && bm(e, t),
        (e = Ac(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function Hp(t, e, n) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), bo(t.return, e, n));
  }
  function kp(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && Mo(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function Go(t, e, n, a, s, r) {
    var h = t.memoizedState;
    h === null
      ? (t.memoizedState = {
          isBackwards: e,
          rendering: null,
          renderingStartTime: 0,
          last: a,
          tail: n,
          tailMode: s,
          treeForkCount: r,
        })
      : ((h.isBackwards = e),
        (h.rendering = null),
        (h.renderingStartTime = 0),
        (h.last = a),
        (h.tail = n),
        (h.tailMode = s),
        (h.treeForkCount = r));
  }
  function Ec(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function Cc(t, e, n) {
    var a = e.pendingProps,
      s = a.revealOrder,
      r = a.tail;
    a = a.children;
    var h = Ae.current;
    if (e.flags & 128) return (ts(e, h), null);
    var v = (h & 2) !== 0;
    if (
      (v ? ((h = (h & 1) | 2), (e.flags |= 128)) : (h &= 1),
      ts(e, h),
      s === 'backwards' && t !== null ? (Ec(t), he(t, e, a, n), Ec(t)) : he(t, e, a, n),
      (a = wt ? Ql : 0),
      !v && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && Hp(t, n, e);
        else if (t.tag === 19) Hp(t, n, e);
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
        ((n = kp(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), Ec(e)),
          Go(e, !0, s, null, r, a));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && Mo(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        Go(e, !0, n, null, r, a);
        break;
      case 'together':
        Go(e, !1, null, null, void 0, a);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = kp(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          Go(e, !1, s, n, r, a));
    }
    return e.child;
  }
  function qp(t, e, n) {
    var a = e.pendingProps;
    return (ya(e, e.type, a.value), he(t, e, a.children, n), e.child);
  }
  function aa(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (Ea |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((ni(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(u(153));
    if (e.child !== null) {
      for (t = e.child, n = $n(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = $n(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function Mc(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && wo(t)));
  }
  function Rb(t, e, n) {
    switch (e.tag) {
      case 3:
        (qt(e, e.stateNode.containerInfo), ya(e, ue, t.memoizedState.cache), ti());
        break;
      case 27:
      case 5:
        El(e);
        break;
      case 4:
        qt(e, e.stateNode.containerInfo);
        break;
      case 10:
        ya(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), tc(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (Sa(e), (e.flags |= 128), null);
          a = ni(t, e, n, !1);
          var s = e.child.childLanes;
          return a || (n & s) !== 0
            ? Bp(t, e, n)
            : (Sa(e), (t = aa(t, e, n)), t !== null ? t.sibling : null);
        }
        Sa(e);
        break;
      case 19:
        if (e.flags & 128) return Cc(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (a = (n & e.childLanes) !== 0),
          a || (ni(t, e, n, !1), (a = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (a) return Cc(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          ts(e, Ae.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), Rp(t, e, n, e.pendingProps));
      case 24:
        ya(e, ue, t.memoizedState.cache);
    }
    return aa(t, e, n);
  }
  function Yp(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) ce = !0;
      else {
        if (!Mc(t, n) && (e.flags & 128) === 0) return ((ce = !1), Rb(t, e, n));
        ce = (t.flags & 131072) !== 0;
      }
    else ((ce = !1), wt && (e.flags & 1048576) !== 0 && xm(e, Ql, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = si(e.elementType)), (e.type = t), typeof t == 'function'))
            Ur(t)
              ? ((a = ci(t, a)), (e.tag = 1), (e = Up(null, e, t, a, n)))
              : ((e.tag = 0), (e = Sc(null, e, t, a, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === F) {
                ((e.tag = 11), (e = Mp(null, e, t, a, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 14), (e = Dp(null, e, t, a, n)));
                break t;
              } else if (s === gt) {
                ((e.tag = 10), (e.type = t), (e = qp(null, e, n)));
                break t;
              }
            }
            throw ((e = Ct(t) || t), Error(u(306, e, '')));
          }
        }
        return e;
      case 0:
        return Sc(t, e, e.type, e.pendingProps, n);
      case 1:
        return ((a = e.type), (s = ci(a, e.pendingProps)), Up(t, e, a, s, n));
      case 3:
        t: {
          if ((qt(e, e.stateNode.containerInfo), t === null)) throw Error(u(387));
          a = e.pendingProps;
          var r = e.memoizedState;
          ((s = r.element), Jr(t, e), Wl(e, a, null, n));
          var h = e.memoizedState;
          if (
            ((a = h.cache),
            ya(e, ue, a),
            a !== r.cache && Gr(e, [ue], n, !0),
            Il(),
            (a = h.element),
            r.isDehydrated)
          )
            if (
              ((r = { element: a, isDehydrated: !1, cache: h.cache }),
              (e.updateQueue.baseState = r),
              (e.memoizedState = r),
              e.flags & 256)
            ) {
              e = Lp(t, e, a, n);
              break t;
            } else if (a !== s) {
              ((s = un(Error(u(424)), e)), Zl(s), (e = Lp(t, e, a, n)));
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
                Jt = hn(t.firstChild),
                  xe = e,
                  wt = !0,
                  ma = null,
                  fn = !0,
                  n = Rm(e, null, a, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((ti(), a === s)) {
              e = aa(t, e, n);
              break t;
            }
            he(t, e, a, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          $i(t, e),
          t === null
            ? (n = hy(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : wt || (e.stateNode = Z0(e.type, e.pendingProps, En.current, e))
            : (e.memoizedState = hy(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          El(e),
          t === null &&
            wt &&
            ((a = e.stateNode = ry(e.type, e.pendingProps, En.current)),
            (xe = e),
            (fn = !0),
            (s = Jt),
            Oa(e.type) ? ((Af = s), (Jt = hn(a.firstChild))) : (Jt = s)),
          he(t, e, e.pendingProps.children, n),
          $i(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            wt &&
            ((s = a = Jt) &&
              ((a = A2(a, e.type, e.pendingProps, fn)),
              a !== null
                ? ((e.stateNode = a), (xe = e), (Jt = hn(a.firstChild)), (fn = !1), (s = !0))
                : (s = !1)),
            s || pa(e)),
          El(e),
          (s = e.type),
          (r = e.pendingProps),
          (h = t !== null ? t.memoizedProps : null),
          (a = r.children),
          gf(s, r) ? (a = null) : h !== null && gf(s, h) && (e.flags |= 32),
          e.memoizedState !== null && ((s = ac(t, e, wb, null, null, n)), (pl._currentValue = s)),
          $i(t, e),
          he(t, e, a, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            wt &&
            ((t = n = Jt) &&
              ((n = E2(n, e.pendingProps, fn)),
              n !== null ? ((e.stateNode = n), (xe = e), (Jt = null), (t = !0)) : (t = !1)),
            t || pa(e)),
          null
        );
      case 13:
        return Bp(t, e, n);
      case 4:
        return (
          qt(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = ui(e, null, a, n)) : he(t, e, a, n),
          e.child
        );
      case 11:
        return Mp(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((a = e.pendingProps), $i(t, e), he(t, e, a, n), e.child);
      case 8:
        return (he(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (he(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return qp(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (a = e.pendingProps.children),
          ai(e),
          (s = Ne(s)),
          (a = a(s)),
          (e.flags |= 1),
          he(t, e, a, n),
          e.child
        );
      case 14:
        return Dp(t, e, e.type, e.pendingProps, n);
      case 15:
        return Op(t, e, e.type, e.pendingProps, n);
      case 19:
        return Cc(t, e, n);
      case 31:
        return Db(t, e, n);
      case 22:
        return Rp(t, e, n, e.pendingProps);
      case 24:
        return (
          ai(e),
          (a = Ne(ue)),
          t === null
            ? ((s = Zr()),
              s === null &&
                ((s = Kt),
                (r = Xr()),
                (s.pooledCache = r),
                r.refCount++,
                r !== null && (s.pooledCacheLanes |= n),
                (s = r)),
              (e.memoizedState = { parent: a, cache: s }),
              Pr(e),
              ya(e, ue, s))
            : ((t.lanes & n) !== 0 && (Jr(t, e), Wl(e, null, null, n), Il()),
              (s = t.memoizedState),
              (r = e.memoizedState),
              s.parent !== a
                ? ((s = { parent: a, cache: a }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  ya(e, ue, a))
                : ((a = r.cache), ya(e, ue, a), a !== s.cache && Gr(e, [ue], n, !0))),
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
            : wt && vo(e),
          t !== null && t.memoizedProps.name !== a.name ? (e.flags |= 4194816) : $i(t, e),
          he(t, e, a.children, n),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(u(156, e.tag));
  }
  function ia(t) {
    t.flags |= 4;
  }
  function Dc(t, e, n, a, s) {
    var r;
    if (
      ((r = (t.mode & 32) !== 0) &&
        (r = n === null ? gy(e, a) : gy(e, a) && (a.src !== n.src || a.srcSet !== n.srcSet)),
      r)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (T0()) t.flags |= 8192;
        else throw ((oi = jo), Kr);
    } else t.flags &= -16777217;
  }
  function Gp(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !vy(e)))
      if (T0()) t.flags |= 8192;
      else throw ((oi = jo), Kr);
  }
  function Xo(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? gh() : 536870912), (t.lanes |= e), (nl |= e)));
  }
  function ls(t, e) {
    if (!wt)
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
  function zb(t, e, n) {
    var a = e.pendingProps;
    switch ((Hr(e), e.tag)) {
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
          ta(ue),
          ca(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (Xi(e)
              ? ia(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), qr())),
          Ft(e),
          null
        );
      case 26:
        var s = e.type,
          r = e.memoizedState;
        return (
          t === null
            ? (ia(e), r !== null ? (Ft(e), Gp(e, r)) : (Ft(e), Dc(e, s, null, a, n)))
            : r
              ? r !== t.memoizedState
                ? (ia(e), Ft(e), Gp(e, r))
                : (Ft(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== a && ia(e), Ft(e), Dc(e, s, t, a, n)),
          null
        );
      case 27:
        if ((Xn(e), (n = En.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && ia(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(u(166));
            return (Ft(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = an.current), Xi(e) ? wm(e) : ((t = ry(s, a, n)), (e.stateNode = t), ia(e)));
        }
        return (Ft(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((Xn(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && ia(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(u(166));
            return (Ft(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((r = an.current), Xi(e))) wm(e);
          else {
            var h = ys(En.current);
            switch (r) {
              case 1:
                r = h.createElementNS('http://www.w3.org/2000/svg', s);
                break;
              case 2:
                r = h.createElementNS('http://www.w3.org/1998/Math/MathML', s);
                break;
              default:
                switch (s) {
                  case 'svg':
                    r = h.createElementNS('http://www.w3.org/2000/svg', s);
                    break;
                  case 'math':
                    r = h.createElementNS('http://www.w3.org/1998/Math/MathML', s);
                    break;
                  case 'script':
                    ((r = h.createElement('div')),
                      (r.innerHTML = '<script><\/script>'),
                      (r = r.removeChild(r.firstChild)));
                    break;
                  case 'select':
                    ((r =
                      typeof a.is == 'string'
                        ? h.createElement('select', { is: a.is })
                        : h.createElement('select')),
                      a.multiple ? (r.multiple = !0) : a.size && (r.size = a.size));
                    break;
                  default:
                    r =
                      typeof a.is == 'string'
                        ? h.createElement(s, { is: a.is })
                        : h.createElement(s);
                }
            }
            ((r[Te] = e), (r[ke] = a));
            t: for (h = e.child; h !== null;) {
              if (h.tag === 5 || h.tag === 6) r.appendChild(h.stateNode);
              else if (h.tag !== 4 && h.tag !== 27 && h.child !== null) {
                ((h.child.return = h), (h = h.child));
                continue;
              }
              if (h === e) break t;
              for (; h.sibling === null;) {
                if (h.return === null || h.return === e) break t;
                h = h.return;
              }
              ((h.sibling.return = h.return), (h = h.sibling));
            }
            e.stateNode = r;
            t: switch ((Ce(r, s, a), s)) {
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
            a && ia(e);
          }
        }
        return (
          Ft(e),
          (e.subtreeFlags &= -33554433),
          Dc(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && ia(e);
        else {
          if (typeof a != 'string' && e.stateNode === null) throw Error(u(166));
          if (((t = En.current), Xi(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (a = null), (s = xe), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            ((t[Te] = e),
              (t = !!(
                t.nodeValue === n ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                Y0(t.nodeValue, n)
              )),
              t || pa(e, !0));
          } else ((t = ys(t).createTextNode(a)), (t[Te] = e), (e.stateNode = t));
        }
        return (Ft(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = Xi(e)), n !== null)) {
            if (t === null) {
              if (!a) throw Error(u(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(u(557));
              t[Te] = e;
            } else (ti(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Ft(e), (t = !1));
          } else
            ((n = qr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (t = !0));
          if (!t) return e.flags & 256 ? (Je(e), e) : (Je(e), null);
          if ((e.flags & 128) !== 0) throw Error(u(558));
        }
        return (Ft(e), null);
      case 13:
        if (
          ((a = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((s = Xi(e)), a !== null && a.dehydrated !== null)) {
            if (t === null) {
              if (!s) throw Error(u(318));
              if (((s = e.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(u(317));
              s[Te] = e;
            } else (ti(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Ft(e), (s = !1));
          } else
            ((s = qr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = s),
              (s = !0));
          if (!s) return e.flags & 256 ? (Je(e), e) : (Je(e), null);
        }
        return (
          Je(e),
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
                (r = null),
                a.memoizedState !== null &&
                  a.memoizedState.cachePool !== null &&
                  (r = a.memoizedState.cachePool.pool),
                r !== s && (a.flags |= 2048)),
              n !== t && n && (e.child.flags |= 8192),
              Xo(e, e.updateQueue),
              Ft(e),
              null)
        );
      case 4:
        return (
          ca(),
          t === null && df(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          Ft(e),
          null
        );
      case 10:
        return (ta(e.type), Ft(e), null);
      case 19:
        if ((ec(e), (a = e.memoizedState), a === null)) return (Ft(e), null);
        if (((s = (e.flags & 128) !== 0), (r = a.rendering), r === null))
          if (s) ls(a, !1);
          else {
            if (ee !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((r = Mo(t)), r !== null)) {
                  for (
                    e.flags |= 128,
                      ls(a, !1),
                      t = r.updateQueue,
                      e.updateQueue = t,
                      Xo(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    (ym(n, t), (n = n.sibling));
                  return (ts(e, (Ae.current & 1) | 2), wt && In(e, a.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            a.tail !== null &&
              ie() > nu &&
              ((e.flags |= 128), (s = !0), ls(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = Mo(r)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                Xo(e, t),
                ls(a, !0),
                a.tail === null &&
                  a.tailMode !== 'collapsed' &&
                  a.tailMode !== 'visible' &&
                  !r.alternate &&
                  !wt)
              )
                return (Ft(e), null);
            } else
              2 * ie() - a.renderingStartTime > nu &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), ls(a, !1), (e.lanes = 4194304));
          a.isBackwards
            ? ((r.sibling = e.child), (e.child = r))
            : ((t = a.last), t !== null ? (t.sibling = r) : (e.child = r), (a.last = r));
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
            (a.renderingStartTime = ie()),
            (t.sibling = null),
            (r = Ae.current),
            (r = s ? (r & 1) | 2 : r & 1),
            a.tailMode === 'visible' || a.tailMode === 'collapsed' || !n || wt
              ? ts(e, r)
              : ((n = r), kt(je, e), kt(Ae, n), Oe === null && (Oe = e)),
            wt && In(e, a.treeForkCount),
            t
          );
        }
        return (Ft(e), null);
      case 22:
      case 23:
        return (
          Je(e),
          Wr(),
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
          n !== null && Xo(e, n.retryQueue),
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
          t !== null && ae(li),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          ta(ue),
          Ft(e),
          null
        );
      case 25:
        return null;
      case 30:
        return ((e.flags |= 33554432), Ft(e), null);
    }
    throw Error(u(156, e.tag));
  }
  function _b(t, e) {
    switch ((Hr(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          ta(ue),
          ca(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (Xn(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((Je(e), e.alternate === null)) throw Error(u(340));
          ti();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((Je(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(u(340));
          ti();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (
          ec(e),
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
        return (ca(), null);
      case 10:
        return (ta(e.type), null);
      case 22:
      case 23:
        return (
          Je(e),
          Wr(),
          t !== null && ae(li),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (ta(ue), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Xp(t, e) {
    switch ((Hr(e), e.tag)) {
      case 3:
        (ta(ue), ca());
        break;
      case 26:
      case 27:
      case 5:
        Xn(e);
        break;
      case 4:
        ca();
        break;
      case 31:
        e.memoizedState !== null && Je(e);
        break;
      case 13:
        Je(e);
        break;
      case 19:
        ec(e);
        break;
      case 10:
        ta(e.type);
        break;
      case 22:
      case 23:
        (Je(e), Wr(), t !== null && ae(li));
        break;
      case 24:
        ta(ue);
    }
  }
  function ss(t, e) {
    try {
      var n = e.updateQueue,
        a = n !== null ? n.lastEffect : null;
      if (a !== null) {
        var s = a.next;
        n = s;
        do {
          if ((n.tag & t) === t) {
            a = void 0;
            var r = n.create,
              h = n.inst;
            ((a = r()), (h.destroy = a));
          }
          n = n.next;
        } while (n !== s);
      }
    } catch (v) {
      Bt(e, e.return, v);
    }
  }
  function Na(t, e, n) {
    try {
      var a = e.updateQueue,
        s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var r = s.next;
        a = r;
        do {
          if ((a.tag & t) === t) {
            var h = a.inst,
              v = h.destroy;
            if (v !== void 0) {
              ((h.destroy = void 0), (s = e));
              var S = n,
                D = v;
              try {
                D();
              } catch (V) {
                Bt(s, S, V);
              }
            }
          }
          a = a.next;
        } while (a !== r);
      }
    } catch (V) {
      Bt(e, e.return, V);
    }
  }
  function Qp(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        _m(e, n);
      } catch (a) {
        Bt(t, t.return, a);
      }
    }
  }
  function Zp(t, e, n) {
    ((n.props = ci(t.type, t.memoizedProps)), (n.state = t.memoizedState));
    try {
      n.componentWillUnmount();
    } catch (a) {
      Bt(t, e, a);
    }
  }
  function On(t, e) {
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
              r = Jn(t.memoizedProps, s);
            ((s.ref === null || s.ref.name !== r) && (s.ref = W0(r)), (a = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var h = new tn(t);
              (y(t.child, !1, N2, h, void 0, void 0), (t.stateNode = h));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(a)) : (n.current = a);
      }
    } catch (v) {
      Bt(t, e, v);
    }
  }
  function Ee(t, e) {
    var n = t.ref,
      a = t.refCleanup;
    if (n !== null)
      if (typeof a == 'function')
        try {
          a();
        } catch (s) {
          Bt(t, e, s);
        } finally {
          ((t.refCleanup = null), (t = t.alternate), t != null && (t.refCleanup = null));
        }
      else if (typeof n == 'function')
        try {
          n(null);
        } catch (s) {
          Bt(t, e, s);
        }
      else n.current = null;
  }
  function Qo(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++) ly(t.stateNode, e[n]);
  }
  function Kp(t) {
    for (var e = t.return; e !== null && (Rc(e) && ly(t.stateNode, e.stateNode), !Oc(e));)
      e = e.return;
  }
  function os(t) {
    for (var e = t.return; e !== null && (Rc(e) && j2(t.stateNode, e.stateNode), !Oc(e));)
      e = e.return;
  }
  function Oc(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function Rc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function zc(t) {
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
      Bt(t, t.return, s);
    }
  }
  function _c(t, e, n) {
    try {
      var a = t.stateNode;
      (s2(a, t.type, n, e), (a[ke] = e));
    } catch (s) {
      Bt(t, t.return, s);
    }
  }
  function Pp(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && Oa(t.type)) || t.tag === 4
    );
  }
  function Vc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || Pp(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && Oa(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function Uc(t, e, n, a) {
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
            n != null || e.onclick !== null || (e.onclick = Cn)),
        Qo(t, a),
        (_t = !0));
    else if (
      s !== 4 &&
      (s === 27 && (Qo(t, a), (a = null), Oa(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (Uc(t, e, n, a), t = t.sibling; t !== null;) (Uc(t, e, n, a), (t = t.sibling));
  }
  function Zo(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), Qo(t, a), (_t = !0));
    else if (
      s !== 4 &&
      (s === 27 && (Qo(t, a), (a = null), Oa(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (Zo(t, e, n, a), t = t.sibling; t !== null;) (Zo(t, e, n, a), (t = t.sibling));
  }
  function Jp(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var a = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (Ce(e, a, n), (e[Te] = t), (e[ke] = n));
    } catch (r) {
      Bt(t, t.return, r);
    }
  }
  var Ko = !1,
    Fe = null;
  function Fp(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Ko = !0);
  }
  var Rn = null;
  function $p() {
    var t = Rn;
    return ((Rn = null), t);
  }
  var Ye = 0;
  function Ii(t, e, n, a, s) {
    return ((Ye = 0), Ip(t.child, e, n, a, s));
  }
  function Ip(t, e, n, a, s) {
    for (var r = !1; t !== null;) {
      if (t.tag === 5) {
        var h = t.stateNode;
        if (a !== null) {
          var v = bf(h);
          (a.push(v), v.view && (r = !0));
        } else r || (bf(h).view && (r = !0));
        ((Ko = !0), $0(h, Ye === 0 ? e : e + '_' + Ye, n), Ye++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (Ip(t.child, e, n, a, s) && (r = !0)));
      t = t.sibling;
    }
    return r;
  }
  function zn(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? I0(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || zn(t.child, e)),
        (t = t.sibling));
  }
  function Po(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (Po(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === 'auto') throw Error(u(544));
          var n = e.name;
          ((e = Fn(e.default, e.share)),
            e !== 'none' && (Ii(t, n, e, null, !1) || zn(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function Lc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        a = t.memoizedProps,
        s = Jn(a, n),
        r = Fn(a.default, n.paired ? a.share : a.enter);
      r !== 'none'
        ? Ii(t, s, r, null, !1)
          ? (Po(t), n.paired || e || sl(t, a.onEnter))
          : zn(t.child, !1)
        : Po(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Lc(t, e), (t = t.sibling));
    else Po(t);
  }
  function Bc(t) {
    if (Fe !== null && Fe.size !== 0) {
      var e = Fe;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null;) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var n = t.memoizedProps,
                a = n.name;
              if (a != null && a !== 'auto') {
                var s = e.get(a);
                if (s !== void 0) {
                  var r = Fn(n.default, n.share);
                  if (
                    (r !== 'none' &&
                      (Ii(t, a, r, null, !1)
                        ? ((r = t.stateNode), (s.paired = r), (r.paired = s), sl(t, n.onShare))
                        : zn(t.child, !1)),
                    e.delete(a),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            Bc(t);
          }
          t = t.sibling;
        }
    }
  }
  function Hc(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        n = Jn(e, t.stateNode),
        a = Fe !== null ? Fe.get(n) : void 0,
        s = Fn(e.default, a !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (Ii(t, n, s, null, !1)
          ? a !== void 0
            ? ((s = t.stateNode), (a.paired = s), (s.paired = a), Fe.delete(n), sl(t, e.onShare))
            : sl(t, e.onExit)
          : zn(t.child, !1)),
        Fe !== null && Bc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Hc(t), (t = t.sibling));
    else Fe !== null && Bc(t);
  }
  function Wp(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = Jn(e, t.stateNode);
        ((e = Fn(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && Ii(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && Wp(t);
      t = t.sibling;
    }
  }
  function kc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), zn(t.child, !1));
          }
          kc(t);
        }
        t = t.sibling;
      }
  }
  function Jo(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), zn(t.child, !1), kc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Jo(t), (t = t.sibling));
    else kc(t);
  }
  function t0(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? zn(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && t0(t),
        (t = t.sibling));
  }
  function qc(t, e, n, a, s, r, h) {
    for (var v = !1; e !== null;) {
      if (e.tag === 5) {
        var S = e.stateNode;
        if (r !== null && Ye < r.length) {
          var D = r[Ye],
            V = bf(S);
          (D.view || V.view) && (v = !0);
          var B;
          if ((B = (t.flags & 4) === 0))
            if (V.clip) B = !0;
            else {
              B = D.rect;
              var C = V.rect;
              B = B.y !== C.y || B.x !== C.x || B.height !== C.height || B.width !== C.width;
            }
          (B && (t.flags |= 4),
            V.abs
              ? (V = !D.abs)
              : ((D = D.rect), (V = V.rect), (V = D.height !== V.height || D.width !== V.width)),
            V && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && $0(S, Ye === 0 ? n : n + '_' + Ye, s),
          (v && (t.flags & 4) !== 0) ||
            (Rn === null && (Rn = []), Rn.push(S, Ye === 0 ? a : a + '_' + Ye, e.memoizedProps)),
          Ye++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && h
            ? (t.flags |= e.flags & 32)
            : qc(t, e.child, n, a, s, r, h) && (v = !0));
      e = e.sibling;
    }
    return v;
  }
  function e0(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          a = t.stateNode,
          s = Jn(n, a),
          r = Fn(n.default, n.update),
          h;
        ((h = t.memoizedState), (t.memoizedState = null), (a = t));
        var v = t.child;
        ((Ye = 0), (s = qc(a, v, s, s, r, h, !1)), (t.flags & 4) !== 0 && s && sl(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && e0(t);
      t = t.sibling;
    }
  }
  var be = !1,
    Ut = !1,
    _n = !1,
    Yc = !1,
    n0 = typeof WeakSet == 'function' ? WeakSet : Set,
    we = null,
    Vn = !1,
    us = !1,
    Fo = !1,
    Gc = !1;
  function Vb(t, e, n) {
    if (((t = t.containerInfo), (pf = yl), (t = sm(t)), Mr(t))) {
      if ('selectionStart' in t) var a = { start: t.selectionStart, end: t.selectionEnd };
      else
        t: {
          a = ((a = t.ownerDocument) && a.defaultView) || window;
          var s = a.getSelection && a.getSelection();
          if (s && s.rangeCount !== 0) {
            a = s.anchorNode;
            var r = s.anchorOffset,
              h = s.focusNode;
            s = s.focusOffset;
            try {
              (a.nodeType, h.nodeType);
            } catch {
              a = null;
              break t;
            }
            var v = 0,
              S = -1,
              D = -1,
              V = 0,
              B = 0,
              C = t,
              _ = null;
            e: for (;;) {
              for (
                var I;
                C !== a || (r !== 0 && C.nodeType !== 3) || (S = v + r),
                  C !== h || (s !== 0 && C.nodeType !== 3) || (D = v + s),
                  C.nodeType === 3 && (v += C.nodeValue.length),
                  (I = C.firstChild) !== null;
              )
                ((_ = C), (C = I));
              for (;;) {
                if (C === t) break e;
                if (
                  (_ === a && ++V === r && (S = v),
                  _ === h && ++B === s && (D = v),
                  (I = C.nextSibling) !== null)
                )
                  break;
                ((C = _), (_ = C.parentNode));
              }
              C = I;
            }
            a = S === -1 || D === -1 ? null : { start: S, end: D };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      yf = { focusedElem: t, selectionRange: a },
        yl = !1,
        n = (n & 335544064) === n,
        we = e,
        e = n ? 9270 : 1024;
      we !== null;
    ) {
      if (((t = we), n && ((a = t.deletions), a !== null)))
        for (r = 0; r < a.length; r++) n && Hc(a[r]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && Fp(t), $o(n));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && n && Hc(a), $o(n));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (n && Fp(t), $o(n));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (we = a))
            : (n && Wp(t), $o(n)));
      }
    }
    Fe = null;
  }
  function $o(t) {
    for (; we !== null;) {
      var e = we,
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
            var r = e.stateNode;
            try {
              var h = ci(e.type, s);
              ((n = r.getSnapshotBeforeUpdate(h, a)), (r.__reactInternalSnapshotBeforeUpdate = n));
            } catch (v) {
              Bt(e, e.return, v);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (n = a.nodeType), n === 9)) Tf(a);
            else if (n === 1)
              switch (a.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  Tf(a);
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
            ((n = Jn(a.memoizedProps, a.stateNode)),
            (s = e.memoizedProps),
            (s = Fn(s.default, s.update)),
            s !== 'none' && Ii(a, n, s, (a.memoizedState = []), !0));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(u(163));
      }
      if (((a = e.sibling), a !== null)) {
        ((a.return = e.return), (we = a));
        break;
      }
      we = e.return;
    }
  }
  function a0(t, e, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (Un(t, n), a & 4 && ss(5, n));
        break;
      case 1:
        if ((Un(t, n), a & 4))
          if (((t = n.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (h) {
              Bt(n, n.return, h);
            }
          else {
            var s = ci(n.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(s, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (h) {
              Bt(n, n.return, h);
            }
          }
        (a & 64 && Qp(n), a & 512 && On(n, n.return));
        break;
      case 3:
        if ((Un(t, n), a & 64 && ((t = n.updateQueue), t !== null))) {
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
            _m(t, e);
          } catch (h) {
            Bt(n, n.return, h);
          }
        }
        break;
      case 27:
        e === null && a & 4 && Jp(n);
      case 26:
      case 5:
        (Un(t, n), e === null && a & 4 && zc(n), a & 512 && On(n, n.return));
        break;
      case 12:
        Un(t, n);
        break;
      case 31:
        (Un(t, n), a & 4 && o0(t, n));
        break;
      case 13:
        (Un(t, n),
          a & 4 && u0(t, n),
          a & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = Kb.bind(null, n)), C2(t, n)))));
        break;
      case 22:
        if (((a = n.memoizedState !== null || be), !a)) {
          var r = (e !== null && e.memoizedState !== null) || Ut;
          ((e = be),
            (s = Ut),
            (be = a),
            (Ut = r) && !s
              ? ((a = 2), (n.subtreeFlags & 8772) !== 0 && (a |= 1), wn(t, n, a))
              : Un(t, n),
            (be = e),
            (Ut = s));
        }
        break;
      case 30:
        (Un(t, n), a & 512 && On(n, n.return));
        break;
      case 7:
        a & 512 && On(n, n.return);
      default:
        Un(t, n);
    }
  }
  function Xc(t, e) {
    for (t = t.child; t !== null;) (i0(t, e), (t = t.sibling));
  }
  function i0(t, e) {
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
              r = t.memoizedProps.style,
              h = r != null && r.hasOwnProperty('display') ? r.display : null;
            s.style.display = h == null || typeof h == 'boolean' ? '' : ('' + h).trim();
          }
        } catch (S) {
          Bt(t, t.return, S);
        }
        Qc(t, e);
        break;
      case 6:
        try {
          ((t.stateNode.nodeValue = e ? '' : t.memoizedProps), (_t = !0));
        } catch (S) {
          Bt(t, t.return, S);
        }
        break;
      case 18:
        try {
          var v = t.stateNode;
          e ? F0(v, !0) : F0(t.stateNode, !1);
        } catch (S) {
          Bt(t, t.return, S);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && Xc(t, e);
        break;
      default:
        Xc(t, e);
    }
  }
  function Qc(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var n = t,
            a = e;
          switch (n.tag) {
            case 4:
              i0(n, a);
              break t;
            case 22:
              n.memoizedState === null && Qc(n, a);
              break t;
            default:
              Qc(n, a);
          }
        }
        t = t.sibling;
      }
  }
  function l0(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), l0(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && eo(e)),
      (t.stateNode = null),
      (t.return = null),
      (t.dependencies = null),
      (t.memoizedProps = null),
      (t.memoizedState = null),
      (t.pendingProps = null),
      (t.stateNode = null),
      (t.updateQueue = null));
  }
  var $t = null,
    Ge = !1;
  function xn(t, e, n) {
    for (n = n.child; n !== null;) (s0(t, e, n), (n = n.sibling));
  }
  function s0(t, e, n) {
    if (Dt && typeof Dt.onCommitFiberUnmount == 'function')
      try {
        Dt.onCommitFiberUnmount(Yt, n);
      } catch {}
    switch (n.tag) {
      case 26:
        (Ut || Ee(n, e),
          xn(t, e, n),
          n.memoizedState
            ? n.memoizedState.count--
            : n.stateNode && !Ut && ((n = n.stateNode), n.parentNode.removeChild(n)));
        break;
      case 27:
        (Ut || Ee(n, e), os(n));
        var a = $t,
          s = Ge;
        (Oa(n.type) && (($t = n.stateNode), (Ge = !1)),
          xn(t, e, n),
          cy(n.stateNode, n.type, n.memoizedProps),
          ($t = a),
          (Ge = s));
        break;
      case 5:
        (Ut || Ee(n, e), os(n));
      case 6:
        if (
          (n.tag === 6 && os(n),
          (a = $t),
          (s = Ge),
          ($t = null),
          xn(t, e, n),
          ($t = a),
          (Ge = s),
          $t !== null)
        )
          if (Ge)
            try {
              (($t.nodeType === 9
                ? $t.body
                : $t.nodeName === 'HTML'
                  ? $t.ownerDocument.body
                  : $t
              ).removeChild(n.stateNode),
                (_t = !0));
            } catch (r) {
              Bt(n, e, r);
            }
          else
            try {
              ($t.removeChild(n.stateNode), (_t = !0));
            } catch (r) {
              Bt(n, e, r);
            }
        break;
      case 18:
        $t !== null &&
          (Ge
            ? ((t = $t),
              J0(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              gl(t))
            : J0($t, n.stateNode));
        break;
      case 4:
        ((a = $t),
          (s = Ge),
          ($t = n.stateNode.containerInfo),
          (Ge = !0),
          xn(t, e, n),
          ($t = a),
          (Ge = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (Na(2, n, e), Ut || Na(4, n, e), xn(t, e, n));
        break;
      case 1:
        (Ut ||
          (Ee(n, e), (a = n.stateNode), typeof a.componentWillUnmount == 'function' && Zp(n, e, a)),
          xn(t, e, n));
        break;
      case 21:
        xn(t, e, n);
        break;
      case 22:
        ((Ut = (a = Ut) || n.memoizedState !== null), xn(t, e, n), (Ut = a));
        break;
      case 30:
        (Ee(n, e), xn(t, e, n));
        break;
      case 7:
        (Ut || Ee(n, e), xn(t, e, n));
        break;
      default:
        xn(t, e, n);
    }
  }
  function o0(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        gl(t);
      } catch (n) {
        Bt(e, e.return, n);
      }
    }
  }
  function u0(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        gl(t);
      } catch (n) {
        Bt(e, e.return, n);
      }
  }
  function Ub(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new n0()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new n0()),
          e
        );
      default:
        throw Error(u(435, t.tag));
    }
  }
  function Io(t, e) {
    var n = Ub(t);
    e.forEach(function (a) {
      if (!n.has(a)) {
        n.add(a);
        var s = Pb.bind(null, t, a);
        a.then(s, s);
      }
    });
  }
  function Ue(t, e, n) {
    var a = e.deletions;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var r = a[s],
          h = t,
          v = e,
          S = v;
        t: for (; S !== null;) {
          switch (S.tag) {
            case 27:
              if (Oa(S.type)) {
                (($t = S.stateNode), (Ge = !1));
                break t;
              }
              break;
            case 5:
              (($t = S.stateNode), (Ge = !1));
              break t;
            case 3:
            case 4:
              (($t = S.stateNode.containerInfo), (Ge = !0));
              break t;
          }
          S = S.return;
        }
        if ($t === null) throw Error(u(160));
        (s0(h, v, r),
          ($t = null),
          (Ge = !1),
          (h = r.alternate),
          h !== null && (h.return = null),
          (r.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (r0(e, t, n), (e = e.sibling));
  }
  var bn = null;
  function r0(t, e, n) {
    var a = t.alternate,
      s = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && ((a = t.updateQueue), (a = a !== null ? a.events : null), a !== null))
          for (var r = 0; r < a.length; r++) {
            var h = a[r];
            h.ref.impl = h.nextImpl;
          }
        (Ue(e, t, n), Le(t), s & 4 && (Na(3, t, t.return), ss(3, t), Na(5, t, t.return)));
        break;
      case 1:
        (Ue(e, t, n),
          Le(t),
          s & 512 && (Ut || a === null || Ee(a, a.return)),
          s & 64 &&
            be &&
            ((t = t.updateQueue),
            t !== null &&
              ((e = t.callbacks),
              e !== null &&
                ((n = t.shared.hiddenCallbacks),
                (t.shared.hiddenCallbacks = n === null ? e : n.concat(e))))));
        break;
      case 26:
        if (((r = bn), Ue(e, t, n), Le(t), s & 512 && (Ut || a === null || Ee(a, a.return)), s & 4))
          if (((s = a !== null ? a.memoizedState : null), (n = t.memoizedState), a === null))
            if (n === null)
              if (t.stateNode === null)
                if (be) t.stateNode = Z0(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = r.ownerDocument || r));
                    e: switch (e) {
                      case 'title':
                        ((a = s.getElementsByTagName('title')[0]),
                          (!a ||
                            a[_l] ||
                            a[Te] ||
                            a.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            a.hasAttribute('itemprop')) &&
                            ((a = s.createElement(e)),
                            s.head.insertBefore(a, s.querySelector('head > title'))),
                          Ce(a, e, n),
                          (a[Te] = t),
                          ve(a),
                          (e = a));
                        break t;
                      case 'link':
                        if ((r = yy('link', 'href', s).get(e + (n.href || '')))) {
                          for (h = 0; h < r.length; h++)
                            if (
                              ((a = r[h]),
                              a.getAttribute('href') ===
                                (n.href == null || n.href === '' ? null : n.href) &&
                                a.getAttribute('rel') === (n.rel == null ? null : n.rel) &&
                                a.getAttribute('title') === (n.title == null ? null : n.title) &&
                                a.getAttribute('crossorigin') ===
                                  (n.crossOrigin == null ? null : n.crossOrigin))
                            ) {
                              r.splice(h, 1);
                              break e;
                            }
                        }
                        ((a = s.createElement(e)), Ce(a, e, n), s.head.appendChild(a));
                        break;
                      case 'meta':
                        if ((r = yy('meta', 'content', s).get(e + (n.content || '')))) {
                          for (h = 0; h < r.length; h++)
                            if (
                              ((a = r[h]),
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
                              r.splice(h, 1);
                              break e;
                            }
                        }
                        ((a = s.createElement(e)), Ce(a, e, n), s.head.appendChild(a));
                        break;
                      default:
                        throw Error(u(468, e));
                    }
                    ((a[Te] = t), ve(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else be || Df(r, t.type, t.stateNode);
            else t.stateNode = py(r, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = a.stateNode), e === null || Ut || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? be || Df(r, t.type, t.stateNode) : py(r, n, t.memoizedProps))
              : n === null && t.stateNode !== null && _c(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (Ue(e, t, n),
          Le(t),
          s & 512 && (Ut || a === null || Ee(a, a.return)),
          a !== null && s & 4 && _c(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((r = _n),
          (_n = !1),
          Ue(e, t, n),
          (_n = r),
          Le(t),
          s & 512 && (Ut || a === null || Ee(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (_i(e, ''), (_t = !0));
          } catch (V) {
            Bt(t, t.return, V);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), _c(t, e, a !== null ? a.memoizedProps : e)),
          s & 1024 && (Yc = !0));
        break;
      case 6:
        if ((Ue(e, t, n), Le(t), s & 4)) {
          if (t.stateNode === null) throw Error(u(162));
          ((e = t.memoizedProps), (n = t.stateNode));
          try {
            ((n.nodeValue = e), (_t = !0));
          } catch (V) {
            Bt(t, t.return, V);
          }
        }
        break;
      case 3:
        if (
          ((_t = !1),
          (hu = null),
          (r = bn),
          (bn = gs(e.containerInfo)),
          Ue(e, t, n),
          (bn = r),
          Le(t),
          s & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            gl(e.containerInfo);
          } catch (V) {
            Bt(t, t.return, V);
          }
        (Yc && ((Yc = !1), c0(t)), (_t = !1));
        break;
      case 4:
        ((s = _n),
          (_n = be),
          (a = Dh()),
          (r = bn),
          (bn = gs(t.stateNode.containerInfo)),
          Ue(e, t, n),
          Le(t),
          (bn = r),
          _t && us && (Fo = !0),
          (_t = a),
          (_n = s));
        break;
      case 12:
        (Ue(e, t, n), Le(t));
        break;
      case 31:
        (Ue(e, t, n),
          Le(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Io(t, e))));
        break;
      case 13:
        (Ue(e, t, n),
          Le(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (eu = ie()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Io(t, e))));
        break;
      case 22:
        ((r = t.memoizedState !== null), (h = a !== null && a.memoizedState !== null));
        var v = be,
          S = Ut,
          D = _n;
        ((be = v || r),
          (_n = D || r),
          (Ut = S || h),
          Ue(e, t, n),
          (Ut = S),
          (_n = D),
          (be = v),
          Le(t),
          s & 8192 &&
            ((e = t.stateNode),
            (e._visibility = r ? e._visibility & -2 : e._visibility | 1),
            !r ||
              a === null ||
              h ||
              be ||
              Ut ||
              ((e = h || Ut),
              (n = be),
              (a = Ut),
              (be = r || be),
              (Ut = e),
              ja(t, 2),
              (be = n),
              (Ut = a)),
            (!r && _n) || Xc(t, r)),
          s & 4 &&
            ((e = t.updateQueue),
            e !== null && ((n = e.retryQueue), n !== null && ((e.retryQueue = null), Io(t, n)))));
        break;
      case 19:
        (Ue(e, t, n),
          Le(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Io(t, e))));
        break;
      case 30:
        (s & 512 && (Ut || a === null || Ee(a, a.return)),
          (s = Dh()),
          (r = us),
          (h = (n & 335544064) === n),
          (v = t.memoizedProps),
          (us = h && Fn(v.default, v.update) !== 'none'),
          Ue(e, t, n),
          Le(t),
          h && a !== null && _t && (t.flags |= 4),
          (us = r),
          (_t = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (Ut || a === null || Ee(a, a.return)),
          a && a.stateNode !== null && (a.stateNode._fragmentFiber = t));
      default:
        (Ue(e, t, n), Le(t));
    }
  }
  function Le(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var n, a = t.return; a !== null;) {
          if (Pp(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = t.return; s !== null;) {
          if (Rc(s)) {
            var r = s.stateNode;
            a === null ? (a = [r]) : a.push(r);
          }
          if (Oc(s)) break;
          s = s.return;
        }
        var h = a;
        if (n == null) throw Error(u(160));
        switch (n.tag) {
          case 27:
            var v = n.stateNode,
              S = Vc(t);
            Zo(t, S, v, h);
            break;
          case 5:
            var D = n.stateNode;
            n.flags & 32 && (_i(D, ''), (n.flags &= -33));
            var V = Vc(t);
            Zo(t, V, D, h);
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo,
              C = Vc(t);
            Uc(t, C, B, h);
            break;
          default:
            throw Error(u(161));
        }
      } catch (_) {
        Bt(t, t.return, _);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function c0(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (c0(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (yl = !0), e.reset(), (yl = !1)),
          (t = t.sibling));
      }
  }
  function Wi(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (f0(e, t), (e = e.sibling));
    else e0(e);
  }
  function f0(t, e) {
    var n = t.alternate;
    if (n === null) Lc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((Gc = Vn = !1), $p(), Wi(e, t), !Vn && !Fo)) {
            if (((t = Rn), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                n = t[a];
                var s = t[a + 1];
                (I0(n, t[a + 2]),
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
              (Gc = !0));
          }
          Rn = null;
          break;
        case 5:
          Wi(e, t);
          break;
        case 4:
          ((a = Vn), (Vn = !1), Wi(e, t), Vn && (Fo = !0), (Vn = a));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? Lc(t, !1) : Wi(e, t));
          break;
        case 30:
          ((a = Vn), (s = $p()), (Vn = !1), Wi(e, t), Vn && (t.flags |= 4));
          var r = t.memoizedProps,
            h = t.stateNode;
          ((e = Jn(r, h)), (h = Jn(n.memoizedProps, h)));
          var v = Fn(r.default, r.update);
          (v === 'none'
            ? (e = !1)
            : ((r = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (Ye = 0),
              (e = qc(t, n, e, h, v, r, !0)),
              Ye !== (r === null ? 0 : r.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (sl(t, t.memoizedProps.onUpdate), (Rn = s))
              : s !== null && (s.push.apply(s, Rn), (Rn = s)),
            (Vn = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          Wi(e, t);
      }
  }
  function Un(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (a0(t, e.alternate, e), (e = e.sibling));
  }
  function ja(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        a = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (Na(4, n, n.return), ja(n, a));
          break;
        case 1:
          Ee(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && Zp(n, n.return, s), ja(n, a));
          break;
        case 27:
          (a & 2) !== 0 && cy(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (Ee(n, n.return), (n.tag !== 5 && n.tag !== 27) || os(n), ja(n, a));
          break;
        case 6:
          os(n);
          break;
        case 26:
          (Ee(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || Ut || s.parentNode.removeChild(s),
            ja(n, a));
          break;
        case 22:
          n.memoizedState === null && ja(n, a);
          break;
        case 30:
          (Ee(n, n.return), ja(n, a));
          break;
        case 7:
          Ee(n, n.return);
        default:
          ja(n, a);
      }
      t = t.sibling;
    }
  }
  function wn(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null;) {
      var a = e.alternate,
        s = t,
        r = e,
        h = r.flags,
        v = (n & 1) !== 0;
      switch (r.tag) {
        case 0:
        case 11:
        case 15:
          (wn(s, r, n), ss(4, r));
          break;
        case 1:
          if ((wn(s, r, n), (a = r), (s = a.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (V) {
              Bt(a, a.return, V);
            }
          if (((a = r), (s = a.updateQueue), s !== null)) {
            var S = a.stateNode;
            try {
              var D = s.shared.hiddenCallbacks;
              if (D !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < D.length; s++) zm(D[s], S);
            } catch (V) {
              Bt(a, a.return, V);
            }
          }
          (v && h & 64 && Qp(r), On(r, r.return));
          break;
        case 27:
          (n & 2) !== 0 && Jp(r);
        case 5:
          ((r.tag !== 5 && r.tag !== 27) || Kp(r),
            wn(s, r, n),
            v && a === null && h & 4 && zc(r),
            On(r, r.return));
          break;
        case 6:
          Kp(r);
          break;
        case 26:
          ((S = r.stateNode),
            r.memoizedState !== null || S === null || be || Df(gs(S.ownerDocument), r.type, S),
            wn(s, r, n),
            v && a === null && h & 4 && zc(r),
            On(r, r.return));
          break;
        case 12:
          wn(s, r, n);
          break;
        case 31:
          (wn(s, r, n), v && h & 4 && o0(s, r));
          break;
        case 13:
          (wn(s, r, n), v && h & 4 && u0(s, r));
          break;
        case 22:
          (r.memoizedState === null && wn(s, r, n), On(r, r.return));
          break;
        case 30:
          (wn(s, r, n), On(r, r.return));
          break;
        case 7:
          On(r, r.return);
        default:
          wn(s, r, n);
      }
      e = e.sibling;
    }
  }
  function Zc(t, e) {
    var n = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (n = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== n && (t != null && t.refCount++, n != null && Kl(n)));
  }
  function Kc(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && Kl(t)));
  }
  function dn(t, e, n, a) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (d0(t, e, n, a), (e = e.sibling));
    else s && t0(e);
  }
  function d0(t, e, n, a) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && Jo(e);
    var r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (dn(t, e, n, a), r & 2048 && ss(9, e));
        break;
      case 1:
        dn(t, e, n, a);
        break;
      case 3:
        (dn(t, e, n, a),
          s &&
            Gc &&
            ((t = t.containerInfo),
            (t = t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t),
            t.style.viewTransitionName === 'root' && (t.style.viewTransitionName = ''),
            (t = t.ownerDocument.documentElement),
            t !== null &&
              t.style.viewTransitionName === 'none' &&
              (t.style.viewTransitionName = '')),
          r & 2048 &&
            ((r = null),
            e.alternate !== null && (r = e.alternate.memoizedState.cache),
            (e = e.memoizedState.cache),
            e !== r && (e.refCount++, r != null && Kl(r))));
        break;
      case 12:
        if (r & 2048) {
          (dn(t, e, n, a), (r = e.stateNode));
          try {
            var h = e.memoizedProps,
              v = h.id,
              S = h.onPostCommit;
            typeof S == 'function' &&
              S(v, e.alternate === null ? 'mount' : 'update', r.passiveEffectDuration, -0);
          } catch (D) {
            Bt(e, e.return, D);
          }
        } else dn(t, e, n, a);
        break;
      case 31:
        dn(t, e, n, a);
        break;
      case 13:
        dn(t, e, n, a);
        break;
      case 23:
        break;
      case 22:
        ((h = e.stateNode),
          (v = e.alternate),
          e.memoizedState !== null
            ? (s && v !== null && v.memoizedState === null && Jo(v),
              h._visibility & 2 ? dn(t, e, n, a) : rs(t, e))
            : (s && v !== null && v.memoizedState !== null && Jo(e),
              h._visibility & 2
                ? dn(t, e, n, a)
                : ((h._visibility |= 2), tl(t, e, n, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          r & 2048 && Zc(v, e));
        break;
      case 24:
        (dn(t, e, n, a), r & 2048 && Kc(e.alternate, e));
        break;
      case 30:
        (s && ((r = e.alternate), r !== null && (zn(r.child, !0), zn(e.child, !0))),
          dn(t, e, n, a));
        break;
      default:
        dn(t, e, n, a);
    }
  }
  function tl(t, e, n, a, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var r = t,
        h = e,
        v = n,
        S = a,
        D = h.flags;
      switch (h.tag) {
        case 0:
        case 11:
        case 15:
          (tl(r, h, v, S, s), ss(8, h));
          break;
        case 23:
          break;
        case 22:
          var V = h.stateNode;
          (h.memoizedState !== null
            ? V._visibility & 2
              ? tl(r, h, v, S, s)
              : rs(r, h)
            : ((V._visibility |= 2), tl(r, h, v, S, s)),
            s && D & 2048 && Zc(h.alternate, h));
          break;
        case 24:
          (tl(r, h, v, S, s), s && D & 2048 && Kc(h.alternate, h));
          break;
        default:
          tl(r, h, v, S, s);
      }
      e = e.sibling;
    }
  }
  function rs(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          a = e,
          s = a.flags;
        switch (a.tag) {
          case 22:
            (rs(n, a), s & 2048 && Zc(a.alternate, a));
            break;
          case 24:
            (rs(n, a), s & 2048 && Kc(a.alternate, a));
            break;
          default:
            rs(n, a);
        }
        e = e.sibling;
      }
  }
  var fi = 8192;
  function di(t, e, n) {
    if (t.subtreeFlags & fi) for (t = t.child; t !== null;) (h0(t, e, n), (t = t.sibling));
  }
  function h0(t, e, n) {
    switch (t.tag) {
      case 26:
        (di(t, e, n),
          t.flags & fi &&
            (t.memoizedState !== null
              ? Y2(n, bn, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && by(n, t))));
        break;
      case 5:
        (di(t, e, n), t.flags & fi && ((t = t.stateNode), (e & 335544128) === e && by(n, t)));
        break;
      case 3:
      case 4:
        var a = bn;
        ((bn = gs(t.stateNode.containerInfo)), di(t, e, n), (bn = a));
        break;
      case 22:
        t.memoizedState === null &&
          ((a = t.alternate),
          a !== null && a.memoizedState !== null
            ? ((a = fi), (fi = 16777216), di(t, e, n), (fi = a))
            : di(t, e, n));
        break;
      case 30:
        if ((t.flags & fi) !== 0 && ((a = t.memoizedProps.name), a != null && a !== 'auto')) {
          var s = t.stateNode;
          ((s.paired = null), Fe === null && (Fe = new Map()), Fe.set(a, s));
        }
        di(t, e, n);
        break;
      default:
        di(t, e, n);
    }
  }
  function m0(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function cs(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((we = a), y0(a, t));
        }
      m0(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (p0(t), (t = t.sibling));
  }
  function p0(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (cs(t), t.flags & 2048 && Na(9, t, t.return));
        break;
      case 3:
        cs(t);
        break;
      case 12:
        cs(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), Wo(t))
          : cs(t);
        break;
      default:
        cs(t);
    }
  }
  function Wo(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((we = a), y0(a, t));
        }
      m0(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (Na(8, e, e.return), Wo(e));
          break;
        case 22:
          ((n = e.stateNode), n._visibility & 2 && ((n._visibility &= -3), Wo(e)));
          break;
        default:
          Wo(e);
      }
      t = t.sibling;
    }
  }
  function y0(t, e) {
    for (; we !== null;) {
      var n = we;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          Na(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var a = n.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          Kl(n.memoizedState.cache);
      }
      if (((a = n.child), a !== null)) ((a.return = n), (we = a));
      else
        t: for (n = t; we !== null;) {
          a = we;
          var s = a.sibling,
            r = a.return;
          if ((l0(a), a === n)) {
            we = null;
            break t;
          }
          if (s !== null) {
            ((s.return = r), (we = s));
            break t;
          }
          we = r;
        }
    }
  }
  var Lb = {
      getCacheForType: function (t) {
        var e = Ne(ue),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return Ne(ue).controller.signal;
      },
    },
    Bb = typeof WeakMap == 'function' ? WeakMap : Map,
    Vt = 0,
    Kt = null,
    Nt = null,
    At = 0,
    Lt = 0,
    $e = null,
    Aa = !1,
    el = !1,
    Pc = !1,
    la = 0,
    ee = 0,
    Ea = 0,
    hi = 0,
    tu = 0,
    Ie = 0,
    nl = 0,
    fs = null,
    Xe = null,
    Jc = !1,
    eu = 0,
    g0 = 0,
    nu = 1 / 0,
    au = null,
    Ca = null,
    It = 0,
    Sn = null,
    mi = null,
    Ln = 0,
    Fc = 0,
    $c = null,
    v0 = null,
    al = null,
    il = null,
    ll = null,
    ds = 0,
    iu = null;
  function We() {
    return (Vt & 2) !== 0 && At !== 0 ? At & -At : et.T !== null ? uf() : wh();
  }
  function x0() {
    if (Ie === 0)
      if ((At & 536870912) === 0 || wt) {
        var t = ln;
        ((ln <<= 1), (ln & 3932160) === 0 && (ln = 262144), (Ie = t));
      } else Ie = 536870912;
    return ((t = je.current), t !== null && (t.flags |= 32), Ie);
  }
  function sl(t, e) {
    if (e != null) {
      var n = t.stateNode,
        a = n.ref;
      (a === null && (a = n.ref = W0(Jn(t.memoizedProps, n))),
        il === null && (il = []),
        il.push(e.bind(null, a)));
    }
  }
  function Qe(t, e, n) {
    (((t === Kt && (Lt === 2 || Lt === 9)) || t.cancelPendingCommit !== null) &&
      (ol(t, 0), Ma(t, At, Ie, !1)),
      zl(t, n),
      ((Vt & 2) === 0 || t !== Kt) &&
        (t === Kt && ((Vt & 2) === 0 && (hi |= n), ee === 4 && Ma(t, At, Ie, !1)), Bn(t)));
  }
  function b0(t, e, n) {
    if ((Vt & 6) !== 0) throw Error(u(327));
    var a = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || Rl(t, e),
      s = a ? qb(t, e) : Wc(t, e, !0),
      r = a;
    do {
      if (s === 0) {
        el && !a && Ma(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), r && !Hb(n))) {
          ((s = Wc(t, e, !1)), (r = !1));
          continue;
        }
        if (s === 2) {
          if (((r = e), t.errorRecoveryDisabledLanes & r)) var h = 0;
          else
            ((h = t.pendingLanes & -536870913), (h = h !== 0 ? h : h & 536870912 ? 536870912 : 0));
          if (h !== 0) {
            e = h;
            t: {
              var v = t;
              s = fs;
              var S = v.current.memoizedState.isDehydrated;
              if ((S && (ol(v, h).flags |= 256), (h = Wc(v, h, !1)), h !== 2 && h !== 6)) {
                if (Pc && !S) {
                  ((v.errorRecoveryDisabledLanes |= r), (hi |= r), (s = 4));
                  break t;
                }
                ((r = Xe), (Xe = s), r !== null && (Xe === null ? (Xe = r) : Xe.push.apply(Xe, r)));
              }
              s = h;
            }
            if (((r = !1), s !== 2)) continue;
          }
        }
        if (s === 1) {
          (ol(t, 0), Ma(t, e, 0, !0));
          break;
        }
        t: {
          switch (((a = t), (r = s), r)) {
            case 0:
            case 1:
              throw Error(u(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e) break;
            case 6:
              Ma(a, e, Ie, !Aa);
              break t;
            case 2:
              Xe = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(u(329));
          }
          if ((e & 62914560) === e && ((s = eu + 300 - ie()), 10 < s)) {
            if ((Ma(a, e, Ie, !Aa), Ws(a, 0, !0) !== 0)) break t;
            ((Ln = e),
              (a.timeoutHandle = xf(
                w0.bind(null, a, n, Xe, au, Jc, e, Ie, hi, nl, Aa, r, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          w0(a, n, Xe, au, Jc, e, Ie, hi, nl, Aa, r, null, -0, 0);
        }
      }
      break;
    } while (!0);
    Bn(t);
  }
  function w0(t, e, n, a, s, r, h, v, S, D, V, B, C, _) {
    t.timeoutHandle = -1;
    var I = e.subtreeFlags,
      nt = (r & 335544064) === r;
    if (
      ((B = null),
      (nt || I & 8192 || (I & 16785408) === 16785408) &&
        ((B = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: Cn,
        }),
        (Fe = null),
        h0(e, r, B),
        nt &&
          ((I = B),
          (nt = t.containerInfo),
          (nt = (nt.nodeType === 9 ? nt : nt.ownerDocument).__reactViewTransition),
          nt != null &&
            (I.count++,
            (I.waitingForViewTransition = !0),
            (I = bs.bind(I)),
            nt.finished.then(I, I))),
        (I = (r & 62914560) === r ? eu - ie() : (r & 4194048) === r ? g0 - ie() : 0),
        (I = G2(B, I)),
        I !== null))
    ) {
      ((Ln = r),
        (t.cancelPendingCommit = I(M0.bind(null, t, e, r, n, a, s, h, v, S, D, V, B, null, C, _))),
        Ma(t, r, h, !D));
      return;
    }
    M0(t, e, r, n, a, s, h, v, S, D, V, B);
  }
  function Hb(t) {
    for (var e = t; ;) {
      var n = e.tag;
      if (
        (n === 0 || n === 11 || n === 15) &&
        e.flags & 16384 &&
        ((n = e.updateQueue), n !== null && ((n = n.stores), n !== null))
      )
        for (var a = 0; a < n.length; a++) {
          var s = n[a],
            r = s.getSnapshot;
          s = s.value;
          try {
            if (!Pe(r(), s)) return !1;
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
  function Ma(t, e, n, a) {
    ((e = yh(t, e)),
      (e &= ~tu),
      (e &= ~hi),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      a && (t.warmLanes |= e),
      (a = t.expirationTimes));
    for (var s = e; 0 < s;) {
      var r = 31 - le(s),
        h = 1 << r;
      ((a[r] = -1), (s &= ~h));
    }
    n !== 0 && vh(t, n, e);
  }
  function lu() {
    return (Vt & 6) === 0 ? (hs(0), !1) : !0;
  }
  function Ic() {
    if (Nt !== null) {
      if (Lt === 0) var t = Nt.return;
      else ((t = Nt), (Wn = ei = null), sc(t), (Ki = null), (Fl = 0), (t = Nt));
      for (; t !== null;) (Xp(t.alternate, t), (t = t.return));
      Nt = null;
    }
  }
  function ol(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), r2(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (Ln = 0),
      Ic(),
      (Kt = t),
      (Nt = n = $n(t.current, null)),
      (At = e),
      (Lt = 0),
      ($e = null),
      (Aa = !1),
      (el = Rl(t, e)),
      (Pc = !1),
      (nl = Ie = tu = hi = Ea = ee = 0),
      (Xe = fs = null),
      (Jc = !1),
      (la = yh(t, e)),
      ho(),
      n
    );
  }
  function S0(t, e) {
    ((vt = null),
      (et.H = Bo),
      e === Zi || e === No
        ? ((e = Mm()), (Lt = 3))
        : e === Kr
          ? ((e = Mm()), (Lt = 4))
          : (Lt =
              e === wc
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      ($e = e),
      Nt === null && ((ee = 1), Ho(t, un(e, t.current))));
  }
  function T0() {
    var t = je.current;
    return t === null
      ? !0
      : (At & 4194048) === At
        ? Oe === null
        : (At & 62914560) === At || (At & 536870912) !== 0
          ? t === Oe
          : !1;
  }
  function N0() {
    var t = et.H;
    return ((et.H = Bo), t === null ? Bo : t);
  }
  function j0() {
    var t = et.A;
    return ((et.A = Lb), t);
  }
  function su() {
    ((ee = 4),
      Aa || ((At & 4194048) !== At && je.current !== null) || (el = !0),
      ((Ea & 134217727) === 0 && (hi & 134217727) === 0) || Kt === null || Ma(Kt, At, Ie, !1));
  }
  function Wc(t, e, n) {
    var a = Vt;
    Vt |= 2;
    var s = N0(),
      r = j0();
    ((Kt !== t || At !== e) && ((au = null), ol(t, e)), (e = !1));
    var h = ee;
    t: do
      try {
        if (Lt !== 0 && Nt !== null) {
          var v = Nt,
            S = $e;
          switch (Lt) {
            case 8:
              (Ic(), (h = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              je.current === null && (e = !0);
              var D = Lt;
              if (((Lt = 0), ($e = null), ul(t, v, S, D), n && el)) {
                h = 0;
                break t;
              }
              break;
            default:
              ((D = Lt), (Lt = 0), ($e = null), ul(t, v, S, D));
          }
        }
        (kb(), (h = ee));
        break;
      } catch (V) {
        S0(t, V);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Wn = ei = null),
      (Vt = a),
      (et.H = s),
      (et.A = r),
      Nt === null && ((Kt = null), (At = 0), ho()),
      h
    );
  }
  function kb() {
    for (; Nt !== null;) A0(Nt);
  }
  function qb(t, e) {
    var n = Vt;
    Vt |= 2;
    var a = N0(),
      s = j0();
    Kt !== t || At !== e ? ((au = null), (nu = ie() + 500), ol(t, e)) : (el = Rl(t, e));
    t: do
      try {
        if (Lt !== 0 && Nt !== null) {
          e = Nt;
          var r = $e;
          e: switch (Lt) {
            case 1:
              ((Lt = 0), ($e = null), ul(t, e, r, 1));
              break;
            case 2:
            case 9:
              if (Em(r)) {
                ((Lt = 0), ($e = null), E0(e));
                break;
              }
              ((e = function () {
                ((Lt !== 2 && Lt !== 9) || Kt !== t || (Lt = 7), Bn(t));
              }),
                r.then(e, e));
              break t;
            case 3:
              Lt = 7;
              break t;
            case 4:
              Lt = 5;
              break t;
            case 7:
              Em(r) ? ((Lt = 0), ($e = null), E0(e)) : ((Lt = 0), ($e = null), ul(t, e, r, 7));
              break;
            case 5:
              var h = null;
              switch (Nt.tag) {
                case 26:
                  h = Nt.memoizedState;
                case 5:
                case 27:
                  var v = Nt;
                  if (h ? vy(h) : v.stateNode.complete) {
                    ((Lt = 0), ($e = null));
                    var S = v.sibling;
                    if (S !== null) Nt = S;
                    else {
                      var D = v.return;
                      D !== null ? ((Nt = D), ou(D)) : (Nt = null);
                    }
                    break e;
                  }
              }
              ((Lt = 0), ($e = null), ul(t, e, r, 5));
              break;
            case 6:
              ((Lt = 0), ($e = null), ul(t, e, r, 6));
              break;
            case 8:
              (Ic(), (ee = 6));
              break t;
            default:
              throw Error(u(462));
          }
        }
        Yb();
        break;
      } catch (V) {
        S0(t, V);
      }
    while (!0);
    return (
      (Wn = ei = null),
      (et.H = a),
      (et.A = s),
      (Vt = n),
      Nt !== null ? 0 : ((Kt = null), (At = 0), ho(), ee)
    );
  }
  function Yb() {
    for (; Nt !== null && !Ml();) A0(Nt);
  }
  function A0(t) {
    var e = Yp(t.alternate, t, la);
    ((t.memoizedProps = t.pendingProps), e === null ? ou(t) : (Nt = e));
  }
  function E0(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = Vp(n, e, e.pendingProps, e.type, void 0, At);
        break;
      case 11:
        e = Vp(n, e, e.pendingProps, e.type.render, e.ref, At);
        break;
      case 5:
        sc(e);
        var a = e;
        a === xe &&
          (wt
            ? (xo(a), a.tag === 5 && a.stateNode != null && (Jt = a.stateNode))
            : (xo(a), (wt = !0)));
      default:
        (Xp(n, e), (e = Nt = ym(e, la)), (e = Yp(n, e, la)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? ou(t) : (Nt = e));
  }
  function ul(t, e, n, a) {
    ((Wn = ei = null), sc(e), (Ki = null), (Fl = 0));
    var s = e.return;
    try {
      if (Mb(t, s, e, n, At)) {
        ((ee = 1), Ho(t, un(n, t.current)), (Nt = null));
        return;
      }
    } catch (r) {
      if (s !== null) throw ((Nt = s), r);
      ((ee = 1), Ho(t, un(n, t.current)), (Nt = null));
      return;
    }
    e.flags & 32768
      ? (wt || a === 1
          ? (t = !0)
          : el || (At & 536870912) !== 0
            ? (t = !1)
            : ((Aa = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = je.current), a !== null && a.tag === 13 && (a.flags |= 16384))),
        C0(e, t))
      : ou(e);
  }
  function ou(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        C0(e, Aa);
        return;
      }
      t = e.return;
      var n = zb(e.alternate, e, la);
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
  function C0(t, e) {
    do {
      var n = _b(t.alternate, t);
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
  function M0(t, e, n, a, s, r, h, v, S, D, V, B) {
    t.cancelPendingCommit = null;
    do uu();
    while (It !== 0);
    if ((Vt & 6) !== 0) throw Error(u(327));
    if (e !== null) {
      if (e === t.current) throw Error(u(177));
      (t === Kt && ((Nt = Kt = null), (At = 0)),
        (mi = e),
        (Sn = t),
        (Ln = n),
        ($c = s),
        (v0 = a),
        Gb(t, e, n, h, v, S, B));
    }
  }
  function Gb(t, e, n, a, s, r, h) {
    var v = e.lanes | e.childLanes;
    if (
      ((Fc = v),
      (v |= _r),
      px(t, n, v, a, s, r),
      (il = null),
      (n & 335544064) === n ? ((ll = gb(t)), (a = 10262)) : ((ll = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          Jb(Qa, function () {
            return (af(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (Ko = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = et.T), (et.T = null), (s = mt.p), (mt.p = 2), (r = Vt), (Vt |= 4));
      try {
        Vb(t, e, n);
      } finally {
        ((Vt = r), (mt.p = s), (et.T = a));
      }
    }
    ((It = 1), Ko ? (al = p2(h, t.containerInfo, ll, tf, ef, Qb, nf, af, Xb)) : (tf(), ef(), nf()));
  }
  function Xb(t) {
    if (It !== 0) {
      var e = Sn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function Qb() {
    It === 3 && ((It = 0), f0(mi, Sn), (It = 4));
  }
  function tf() {
    if (It === 1) {
      It = 0;
      var t = Sn,
        e = mi,
        n = Ln,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = et.T), (et.T = null));
        var s = mt.p;
        mt.p = 2;
        var r = Vt;
        Vt |= 4;
        try {
          ((us = Fo = !1), r0(e, t, n), (n = yf));
          var h = sm(t.containerInfo),
            v = n.focusedElem,
            S = n.selectionRange;
          if (h !== v && v && v.ownerDocument && lm(v.ownerDocument.documentElement, v)) {
            if (S !== null && Mr(v)) {
              var D = S.start,
                V = S.end;
              if ((V === void 0 && (V = D), 'selectionStart' in v))
                ((v.selectionStart = D), (v.selectionEnd = Math.min(V, v.value.length)));
              else {
                var B = v.ownerDocument || document,
                  C = (B && B.defaultView) || window;
                if (C.getSelection) {
                  var _ = C.getSelection(),
                    I = v.textContent.length,
                    nt = Math.min(S.start, I),
                    xt = S.end === void 0 ? nt : Math.min(S.end, I);
                  !_.extend && nt > xt && ((h = xt), (xt = nt), (nt = h));
                  var M = im(v, nt),
                    N = im(v, xt);
                  if (
                    M &&
                    N &&
                    (_.rangeCount !== 1 ||
                      _.anchorNode !== M.node ||
                      _.anchorOffset !== M.offset ||
                      _.focusNode !== N.node ||
                      _.focusOffset !== N.offset)
                  ) {
                    var R = B.createRange();
                    (R.setStart(M.node, M.offset),
                      _.removeAllRanges(),
                      nt > xt
                        ? (_.addRange(R), _.extend(N.node, N.offset))
                        : (R.setEnd(N.node, N.offset), _.addRange(R)));
                  }
                }
              }
            }
            for (B = [], _ = v; (_ = _.parentNode);)
              _.nodeType === 1 && B.push({ element: _, left: _.scrollLeft, top: _.scrollTop });
            for (typeof v.focus == 'function' && v.focus(), v = 0; v < B.length; v++) {
              var L = B[v];
              ((L.element.scrollLeft = L.left), (L.element.scrollTop = L.top));
            }
          }
          ((yl = !!pf), (yf = pf = null));
        } finally {
          ((Vt = r), (mt.p = s), (et.T = a));
        }
      }
      ((t.current = e), (It = 2));
    }
  }
  function ef() {
    if (It === 2) {
      It = 0;
      var t = Sn,
        e = mi,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = et.T), (et.T = null));
        var a = mt.p;
        mt.p = 2;
        var s = Vt;
        Vt |= 4;
        try {
          a0(t, e.alternate, e);
        } finally {
          ((Vt = s), (mt.p = a), (et.T = n));
        }
      }
      It = 3;
    }
  }
  function nf() {
    if (It === 4 || It === 3) {
      It = 0;
      var t = al;
      ((al = null), Ps());
      var e = Sn,
        n = mi,
        a = Ln,
        s = v0,
        r = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((n.subtreeFlags & r) !== 0 || (n.flags & r) !== 0
          ? (It = 5)
          : ((It = 0), (mi = Sn = null), D0(e, e.pendingLanes)),
        (r = e.pendingLanes),
        r === 0 && (Ca = null),
        fr(a),
        (n = n.stateNode),
        Dt && typeof Dt.onCommitFiberRoot == 'function')
      )
        try {
          Dt.onCommitFiberRoot(Yt, n, void 0, (n.current.flags & 128) === 128);
        } catch {}
      if (s !== null) {
        ((n = et.T), (r = mt.p), (mt.p = 2), (et.T = null));
        try {
          for (var h = e.onRecoverableError, v = 0; v < s.length; v++) {
            var S = s[v];
            h(S.value, { componentStack: S.stack });
          }
        } finally {
          ((et.T = n), (mt.p = r));
        }
      }
      if (
        ((s = il),
        (h = ll),
        (ll = null),
        s !== null && ((il = null), h === null && (h = []), t !== null))
      )
        for (S = 0; S < s.length; S++) ((n = (0, s[S])(h)), n !== void 0 && t.finished.finally(n));
      ((Ln & 3) !== 0 && uu(),
        Bn(e),
        (r = e.pendingLanes),
        (a & 261930) !== 0 && (r & 42) !== 0
          ? e === iu
            ? ds++
            : ((ds = 0), (iu = e))
          : ((ds = 0), (iu = null)),
        hs(0));
    }
  }
  function D0(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), Kl(e)));
  }
  function uu() {
    return (al !== null && (al.skipTransition(), (al = null)), tf(), ef(), nf(), af());
  }
  function af() {
    if (It !== 5) return !1;
    var t = Sn,
      e = Fc;
    Fc = 0;
    var n = fr(Ln),
      a = et.T,
      s = mt.p;
    try {
      ((mt.p = 32 > n ? 32 : n), (et.T = null), (n = $c), ($c = null));
      var r = Sn,
        h = Ln;
      if (((It = 0), (mi = Sn = null), (Ln = 0), (Vt & 6) !== 0)) throw Error(u(331));
      var v = Vt;
      if (
        ((Vt |= 4),
        p0(r.current),
        d0(r, r.current, h, n),
        (Vt = v),
        hs(0, !1),
        Dt && typeof Dt.onPostCommitFiberRoot == 'function')
      )
        try {
          Dt.onPostCommitFiberRoot(Yt, r);
        } catch {}
      return !0;
    } finally {
      ((mt.p = s), (et.T = a), D0(t, e));
    }
  }
  function O0(t, e, n) {
    ((e = un(n, e)),
      (e = bc(t.stateNode, e, 2)),
      (t = ba(t, e, 2)),
      t !== null && (zl(t, 2), Bn(t)));
  }
  function Bt(t, e, n) {
    if (t.tag === 3) O0(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          O0(e, t, n);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof a.componentDidCatch == 'function' && (Ca === null || !Ca.has(a)))
          ) {
            ((t = un(n, t)),
              (n = Ep(2)),
              (a = ba(e, n, 2)),
              a !== null && (Cp(n, a, e, t), zl(a, 2), Bn(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function lf(t, e, n) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new Bb();
      var s = new Set();
      a.set(e, s);
    } else ((s = a.get(e)), s === void 0 && ((s = new Set()), a.set(e, s)));
    s.has(n) || ((Pc = !0), s.add(n), (t = Zb.bind(null, t, e, n)), e.then(t, t));
  }
  function Zb(t, e, n) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Kt === t &&
        (At & n) === n &&
        ((ee === 4 || (ee === 3 && (At & 62914560) === At && 300 > ie() - eu)) && (Vt & 2) === 0
          ? ol(t, 0)
          : (tu |= n),
        nl === At && (nl = 0)),
      Bn(t));
  }
  function R0(t, e) {
    (e === 0 && (e = gh()), (t = Ia(t, e)), t !== null && (zl(t, e), Bn(t)));
  }
  function Kb(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), R0(t, n));
  }
  function Pb(t, e) {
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
        throw Error(u(314));
    }
    (a !== null && a.delete(e), R0(t, n));
  }
  function Jb(t, e) {
    return ze(t, e);
  }
  var rl = null,
    cl = null,
    sf = !1,
    ru = !1,
    of = !1,
    Da = 0;
  function Bn(t) {
    (t !== cl && t.next === null && (cl === null ? (rl = cl = t) : (cl = cl.next = t)),
      (ru = !0),
      sf || ((sf = !0), $b()));
  }
  function hs(t, e) {
    if (!of && ru) {
      of = !0;
      do
        for (var n = !1, a = rl; a !== null;) {
          if (t !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var r = 0;
            else {
              var h = a.suspendedLanes,
                v = a.pingedLanes;
              ((r = (1 << (31 - le(42 | t) + 1)) - 1),
                (r &= s & ~(h & ~v)),
                (r = r & 201326741 ? (r & 201326741) | 1 : r ? r | 2 : 0));
            }
            r !== 0 && ((n = !0), U0(a, r));
          } else
            ((r = At),
              (r = Ws(
                a,
                a === Kt ? r : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1
              )),
              (r & 3) === 0 || Rl(a, r) || ((n = !0), U0(a, r)));
          a = a.next;
        }
      while (n);
      of = !1;
    }
  }
  function Fb() {
    z0();
  }
  function z0() {
    ru = sf = !1;
    var t = 0;
    Da !== 0 && u2() && (t = Da);
    for (var e = ie(), n = null, a = rl; a !== null;) {
      var s = a.next,
        r = _0(a, e);
      (r === 0
        ? ((a.next = null), n === null ? (rl = s) : (n.next = s), s === null && (cl = n))
        : ((n = a), (t !== 0 || (r & 3) !== 0) && (ru = !0)),
        (a = s));
    }
    ((It !== 0 && It !== 5) || hs(t), Da !== 0 && (Da = 0));
  }
  function _0(t, e) {
    for (
      var n = t.suspendedLanes,
        a = t.pingedLanes,
        s = t.expirationTimes,
        r = t.pendingLanes & -62914561;
      0 < r;
    ) {
      var h = 31 - le(r),
        v = 1 << h,
        S = s[h];
      (S === -1
        ? ((v & n) === 0 || (v & a) !== 0) && (s[h] = mx(v, e))
        : S <= e && (t.expiredLanes |= v),
        (r &= ~v));
    }
    if (
      ((e = Kt),
      (n = At),
      (n = Ws(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (a = t.callbackNode),
      n === 0 || (t === e && (Lt === 2 || Lt === 9)) || t.cancelPendingCommit !== null)
    )
      return (a !== null && a !== null && gn(a), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || Rl(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((a !== null && gn(a), fr(n))) {
        case 2:
        case 8:
          n = Ol;
          break;
        case 32:
          n = Qa;
          break;
        case 268435456:
          n = $s;
          break;
        default:
          n = Qa;
      }
      return (
        (a = V0.bind(null, t)),
        (n = ze(n, a)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      a !== null && a !== null && gn(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function V0(t, e) {
    if (It !== 0 && It !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (uu() && t.callbackNode !== n) return null;
    var a = At;
    return (
      (a = Ws(t, t === Kt ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      a === 0
        ? null
        : (b0(t, a, e),
          _0(t, ie()),
          t.callbackNode != null && t.callbackNode === n ? V0.bind(null, t) : null)
    );
  }
  function U0(t, e) {
    if (uu()) return null;
    b0(t, e, !0);
  }
  function $b() {
    c2(function () {
      (Vt & 6) !== 0 ? ze(Dl, Fb) : z0();
    });
  }
  function uf() {
    if (Da === 0) {
      var t = ii;
      (t === 0 && ((t = Qn), (Qn <<= 1), (Qn & 261888) === 0 && (Qn = 256)), (Da = t));
    }
    return Da;
  }
  function L0(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : io(t);
  }
  function Ib(t, e, n, a, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var r = L0((s[ke] || null).action),
        h = a.submitter;
      h &&
        ((e = (e = h[ke] || null) ? L0(e.formAction) : h.getAttribute('formAction')),
        e !== null && ((r = e), (h = null)));
      var v = new uo('action', 'action', null, a, s);
      t.push({
        event: v,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Da !== 0) {
                  var S = new FormData(s, h);
                  pc(n, { pending: !0, data: S, method: s.method, action: r }, null, S);
                }
              } else
                typeof r == 'function' &&
                  (v.preventDefault(),
                  (S = new FormData(s, h)),
                  pc(n, { pending: !0, data: S, method: s.method, action: r }, r, S));
            },
            currentTarget: s,
          },
        ],
      });
    }
  }
  for (var rf = 0; rf < zr.length; rf++) {
    var cf = zr[rf],
      Wb = cf.toLowerCase(),
      t2 = cf[0].toUpperCase() + cf.slice(1);
    vn(Wb, 'on' + t2);
  }
  (vn(rm, 'onAnimationEnd'),
    vn(cm, 'onAnimationIteration'),
    vn(fm, 'onAnimationStart'),
    vn('dblclick', 'onDoubleClick'),
    vn('focusin', 'onFocus'),
    vn('focusout', 'onBlur'),
    vn(rb, 'onTransitionRun'),
    vn(cb, 'onTransitionStart'),
    vn(fb, 'onTransitionCancel'),
    vn(dm, 'onTransitionEnd'),
    Ri('onMouseEnter', ['mouseout', 'mouseover']),
    Ri('onMouseLeave', ['mouseout', 'mouseover']),
    Ri('onPointerEnter', ['pointerout', 'pointerover']),
    Ri('onPointerLeave', ['pointerout', 'pointerover']),
    Ja('onChange', 'change click focusin focusout input keydown keyup selectionchange'.split(' ')),
    Ja(
      'onSelect',
      'focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange'.split(
        ' '
      )
    ),
    Ja('onBeforeInput', ['compositionend', 'keypress', 'textInput', 'paste']),
    Ja('onCompositionEnd', 'compositionend focusout keydown keypress keyup mousedown'.split(' ')),
    Ja(
      'onCompositionStart',
      'compositionstart focusout keydown keypress keyup mousedown'.split(' ')
    ),
    Ja(
      'onCompositionUpdate',
      'compositionupdate focusout keydown keypress keyup mousedown'.split(' ')
    ));
  var ms =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    e2 = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat(ms)
    );
  function B0(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var a = t[n],
        s = a.event;
      a = a.listeners;
      t: {
        var r = void 0;
        if (e)
          for (var h = a.length - 1; 0 <= h; h--) {
            var v = a[h],
              S = v.instance,
              D = v.currentTarget;
            if (((v = v.listener), S !== r && s.isPropagationStopped())) break t;
            ((r = v), (s.currentTarget = D));
            try {
              r(s);
            } catch (V) {
              fo(V);
            }
            ((s.currentTarget = null), (r = S));
          }
        else
          for (h = 0; h < a.length; h++) {
            if (
              ((v = a[h]),
              (S = v.instance),
              (D = v.currentTarget),
              (v = v.listener),
              S !== r && s.isPropagationStopped())
            )
              break t;
            ((r = v), (s.currentTarget = D));
            try {
              r(s);
            } catch (V) {
              fo(V);
            }
            ((s.currentTarget = null), (r = S));
          }
      }
    }
  }
  function jt(t, e) {
    var n = e[Th];
    n === void 0 && (n = e[Th] = new Set());
    var a = t + '__bubble';
    n.has(a) || (H0(e, t, 2, !1), n.add(a));
  }
  function ff(t, e, n) {
    var a = 0;
    (e && (a |= 4), H0(n, t, a, e));
  }
  var cu = '_reactListening' + Math.random().toString(36).slice(2);
  function df(t) {
    if (!t[cu]) {
      ((t[cu] = !0),
        Ah.forEach(function (n) {
          n !== 'selectionchange' && (e2.has(n) || ff(n, !1, t), ff(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[cu] || ((e[cu] = !0), ff('selectionchange', !1, e));
    }
  }
  function H0(t, e, n, a) {
    switch (Cy(e)) {
      case 2:
        var s = K2;
        break;
      case 8:
        s = P2;
        break;
      default:
        s = Rf;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !xr || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      a
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function hf(t, e, n, a, s) {
    var r = a;
    if ((e & 1) === 0 && (e & 2) === 0 && a !== null)
      t: for (;;) {
        if (a === null) return;
        var h = a.tag;
        if (h === 3 || h === 4) {
          var v = a.stateNode.containerInfo;
          if (v === s) break;
          if (h === 4)
            for (h = a.return; h !== null;) {
              var S = h.tag;
              if ((S === 3 || S === 4) && h.stateNode.containerInfo === s) return;
              h = h.return;
            }
          for (; v !== null;) {
            if (((h = Pa(v)), h === null)) return;
            if (((S = h.tag), S === 5 || S === 6 || S === 26 || S === 27)) {
              a = r = h;
              continue t;
            }
            v = v.parentNode;
          }
        }
        a = a.return;
      }
    Hh(function () {
      var D = r,
        V = gr(n),
        B = [];
      t: {
        var C = hm.get(t);
        if (C !== void 0) {
          var _ = uo,
            I = t;
          switch (t) {
            case 'keypress':
              if (so(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              _ = Hx;
              break;
            case 'focusin':
              ((I = 'focus'), (_ = Tr));
              break;
            case 'focusout':
              ((I = 'blur'), (_ = Tr));
              break;
            case 'beforeblur':
            case 'afterblur':
              _ = Tr;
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
              _ = Yh;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              _ = Ex;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              _ = Xx;
              break;
            case rm:
            case cm:
            case fm:
              _ = Dx;
              break;
            case dm:
              _ = Zx;
              break;
            case 'scroll':
            case 'scrollend':
              _ = jx;
              break;
            case 'wheel':
              _ = Px;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              _ = Rx;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              _ = Xh;
              break;
            case 'submit':
              _ = Yx;
              break;
            case 'toggle':
            case 'beforetoggle':
              _ = Fx;
          }
          var nt = (e & 4) !== 0,
            xt = !nt && (t === 'scroll' || t === 'scrollend'),
            M = nt ? (C !== null ? C + 'Capture' : null) : C;
          nt = [];
          for (var N = D, R; N !== null;) {
            var L = N;
            if (
              ((R = L.stateNode),
              (L = L.tag),
              (L !== 5 && L !== 26 && L !== 27) ||
                R === null ||
                M === null ||
                ((L = Ul(N, M)), L != null && nt.push(ps(N, L, R))),
              xt)
            )
              break;
            N = N.return;
          }
          0 < nt.length && ((C = new _(C, I, null, n, V)), B.push({ event: C, listeners: nt }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((_ = t === 'mouseover' || t === 'pointerover'),
            (C = t === 'mouseout' || t === 'pointerout'),
            _ && n !== yr && (I = n.relatedTarget || n.fromElement) && (Pa(I) || I[Mi]))
          )
            break t;
          (C || _) &&
            ((I =
              V.window === V
                ? V
                : (_ = V.ownerDocument)
                  ? _.defaultView || _.parentWindow
                  : window),
            C
              ? ((_ = n.relatedTarget || n.toElement),
                (C = D),
                (_ = _ ? Pa(_) : null),
                _ !== null &&
                  ((xt = m(_)), (nt = _.tag), _ !== xt || (nt !== 5 && nt !== 27 && nt !== 6)) &&
                  (_ = null))
              : ((C = null), (_ = D)),
            C !== _ &&
              ((nt = Yh),
              (L = 'onMouseLeave'),
              (M = 'onMouseEnter'),
              (N = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                ((nt = Xh), (L = 'onPointerLeave'), (M = 'onPointerEnter'), (N = 'pointer')),
              (xt = C == null ? I : Vl(C)),
              (R = _ == null ? I : Vl(_)),
              (I = new nt(L, N + 'leave', C, n, V)),
              (I.target = xt),
              (I.relatedTarget = R),
              (L = null),
              Pa(V) === D &&
                ((nt = new nt(M, N + 'enter', _, n, V)),
                (nt.target = R),
                (nt.relatedTarget = xt),
                (L = nt)),
              (xt = L),
              (nt = C && _ ? W(C, _, n2) : null),
              C !== null && k0(B, I, C, nt, !1),
              _ !== null && xt !== null && k0(B, xt, _, nt, !0)));
        }
        t: {
          if (
            ((C = D ? Vl(D) : window),
            (_ = C.nodeName && C.nodeName.toLowerCase()),
            _ === 'select' || (_ === 'input' && C.type === 'file'))
          )
            var tt = Ih;
          else if (Fh(C))
            if (Wh) tt = sb;
            else {
              tt = ib;
              var Et = ab;
            }
          else
            ((_ = C.nodeName),
              !_ || _.toLowerCase() !== 'input' || (C.type !== 'checkbox' && C.type !== 'radio')
                ? D && pr(D.elementType) && (tt = Ih)
                : (tt = lb));
          if (tt && (tt = tt(t, D))) {
            $h(B, tt, n, V);
            break t;
          }
          Et && Et(t, C, D);
        }
        switch (((Et = D ? Vl(D) : window), t)) {
          case 'focusin':
            (Fh(Et) || Et.contentEditable === 'true') && ((Bi = Et), (Dr = D), (Xl = null));
            break;
          case 'focusout':
            Xl = Dr = Bi = null;
            break;
          case 'mousedown':
            Or = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((Or = !1), om(B, n, V));
            break;
          case 'selectionchange':
            if (ub) break;
          case 'keydown':
          case 'keyup':
            om(B, n, V);
        }
        var ut;
        if (jr)
          t: {
            switch (t) {
              case 'compositionstart':
                var ht = 'onCompositionStart';
                break t;
              case 'compositionend':
                ht = 'onCompositionEnd';
                break t;
              case 'compositionupdate':
                ht = 'onCompositionUpdate';
                break t;
            }
            ht = void 0;
          }
        else
          Li
            ? Ph(t, n) && (ht = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (ht = 'onCompositionStart');
        (ht &&
          (Qh &&
            n.locale !== 'ko' &&
            (Li || ht !== 'onCompositionStart'
              ? ht === 'onCompositionEnd' && Li && (ut = kh())
              : ((fa = V), (br = 'value' in fa ? fa.value : fa.textContent), (Li = !0))),
          (Et = fu(D, ht)),
          0 < Et.length &&
            ((ht = new Gh(ht, t, null, n, V)),
            B.push({ event: ht, listeners: Et }),
            ut ? (ht.data = ut) : ((ut = Jh(n)), ut !== null && (ht.data = ut)))),
          (ut = Ix ? Wx(t, n) : tb(t, n)) &&
            ((ht = fu(D, 'onBeforeInput')),
            0 < ht.length &&
              ((Et = new Gh('onBeforeInput', 'beforeinput', null, n, V)),
              B.push({ event: Et, listeners: ht }),
              (Et.data = ut))),
          Ib(B, t, D, n, V));
      }
      B0(B, e);
    });
  }
  function ps(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function fu(t, e) {
    for (var n = e + 'Capture', a = []; t !== null;) {
      var s = t,
        r = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          r === null ||
          ((s = Ul(t, n)),
          s != null && a.unshift(ps(t, s, r)),
          (s = Ul(t, e)),
          s != null && a.push(ps(t, s, r))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function n2(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function k0(t, e, n, a, s) {
    for (var r = e._reactName, h = []; n !== null && n !== a;) {
      var v = n,
        S = v.alternate,
        D = v.stateNode;
      if (((v = v.tag), S !== null && S === a)) break;
      ((v !== 5 && v !== 26 && v !== 27) ||
        D === null ||
        ((S = D),
        s
          ? ((D = Ul(n, r)), D != null && h.unshift(ps(n, D, S)))
          : s || ((D = Ul(n, r)), D != null && h.push(ps(n, D, S)))),
        (n = n.return));
    }
    h.length !== 0 && t.push({ event: e, listeners: h });
  }
  var a2 = /\r\n?/g,
    i2 = /\u0000|\uFFFD/g;
  function q0(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        a2,
        `
`
      )
      .replace(i2, '');
  }
  function Y0(t, e) {
    return ((e = q0(e)), q0(t) === e);
  }
  function Ht(t, e, n, a, s, r) {
    switch (n) {
      case 'children':
        if (typeof a == 'string') e === 'body' || (e === 'textarea' && a === '') || _i(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') e !== 'body' && _i(t, '' + a);
        else return;
        break;
      case 'className':
        ao(t, 'class', a);
        break;
      case 'tabIndex':
        ao(t, 'tabindex', a);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        ao(t, n, a);
        break;
      case 'style':
        Lh(t, a, r);
        return;
      case 'data':
        if (e !== 'object') {
          ao(t, 'data', a);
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
        ((a = io(a)), t.setAttribute(n, a));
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
          typeof r == 'function' &&
            (n === 'formAction'
              ? (e !== 'input' && Ht(t, e, 'name', s.name, s, null),
                Ht(t, e, 'formEncType', s.formEncType, s, null),
                Ht(t, e, 'formMethod', s.formMethod, s, null),
                Ht(t, e, 'formTarget', s.formTarget, s, null))
              : (Ht(t, e, 'encType', s.encType, s, null),
                Ht(t, e, 'method', s.method, s, null),
                Ht(t, e, 'target', s.target, s, null)));
        if (a == null || typeof a == 'symbol' || typeof a == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((a = io(a)), t.setAttribute(n, a));
        break;
      case 'onClick':
        a != null && (t.onclick = Cn);
        return;
      case 'onScroll':
        a != null && jt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && jt('scrollend', t);
        return;
      case 'dangerouslySetInnerHTML':
        if (a != null) {
          if (typeof a != 'object' || !('__html' in a)) throw Error(u(61));
          if (((n = a.__html), n != null)) {
            if (s.children != null) throw Error(u(60));
            (r != null ? r.__html : void 0) !== n && (t.innerHTML = n);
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
        ((n = io(a)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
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
        (jt('beforetoggle', t), jt('toggle', t), no(t, 'popover', a));
        break;
      case 'xlinkActuate':
        Kn(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', a);
        break;
      case 'xlinkArcrole':
        Kn(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', a);
        break;
      case 'xlinkRole':
        Kn(t, 'http://www.w3.org/1999/xlink', 'xlink:role', a);
        break;
      case 'xlinkShow':
        Kn(t, 'http://www.w3.org/1999/xlink', 'xlink:show', a);
        break;
      case 'xlinkTitle':
        Kn(t, 'http://www.w3.org/1999/xlink', 'xlink:title', a);
        break;
      case 'xlinkType':
        Kn(t, 'http://www.w3.org/1999/xlink', 'xlink:type', a);
        break;
      case 'xmlBase':
        Kn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', a);
        break;
      case 'xmlLang':
        Kn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', a);
        break;
      case 'xmlSpace':
        Kn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', a);
        break;
      case 'is':
        no(t, 'is', a);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = Tx.get(n) || n), no(t, n, a));
        else return;
    }
    _t = !0;
  }
  function mf(t, e, n, a, s, r) {
    switch (n) {
      case 'style':
        Lh(t, a, r);
        return;
      case 'dangerouslySetInnerHTML':
        if (a != null) {
          if (typeof a != 'object' || !('__html' in a)) throw Error(u(61));
          if (((n = a.__html), n != null)) {
            if (s.children != null) throw Error(u(60));
            (r != null ? r.__html : void 0) !== n && (t.innerHTML = n);
          }
        }
        break;
      case 'children':
        if (typeof a == 'string') _i(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') _i(t, '' + a);
        else return;
        break;
      case 'onScroll':
        a != null && jt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && jt('scrollend', t);
        return;
      case 'onClick':
        a != null && (t.onclick = Cn);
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
        if (!Eh.hasOwnProperty(n))
          t: {
            if (
              n[0] === 'o' &&
              n[1] === 'n' &&
              ((s = n.endsWith('Capture')),
              (r = n.slice(2, s ? n.length - 7 : void 0)),
              (e = t[ke] || null),
              (e = e != null ? e[n] : null),
              typeof e == 'function' && t.removeEventListener(r, e, s),
              typeof a == 'function')
            ) {
              (typeof e != 'function' &&
                e !== null &&
                (n in t ? (t[n] = null) : t.hasAttribute(n) && t.removeAttribute(n)),
                t.addEventListener(r, a, s));
              break t;
            }
            ((_t = !0), n in t ? (t[n] = a) : a === !0 ? t.setAttribute(n, '') : no(t, n, a));
          }
        return;
    }
    _t = !0;
  }
  function Ce(t, e, n) {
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
          r;
        for (r in n)
          if (n.hasOwnProperty(r)) {
            var h = n[r];
            if (h != null)
              switch (r) {
                case 'src':
                  a = !0;
                  break;
                case 'srcSet':
                  s = !0;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  throw Error(u(137, e));
                default:
                  Ht(t, e, r, h, n, null);
              }
          }
        (s && Ht(t, e, 'srcSet', n.srcSet, n, null), a && Ht(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        jt('invalid', t);
        var v = (r = h = s = null),
          S = null,
          D = null;
        for (a in n)
          if (n.hasOwnProperty(a)) {
            var V = n[a];
            if (V != null)
              switch (a) {
                case 'name':
                  s = V;
                  break;
                case 'type':
                  h = V;
                  break;
                case 'checked':
                  S = V;
                  break;
                case 'defaultChecked':
                  D = V;
                  break;
                case 'value':
                  r = V;
                  break;
                case 'defaultValue':
                  v = V;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  if (V != null) throw Error(u(137, e));
                  break;
                default:
                  Ht(t, e, a, V, n, null);
              }
          }
        zh(t, r, v, S, D, h, s, !1);
        return;
      case 'select':
        (jt('invalid', t), (a = h = r = null));
        for (s in n)
          if (n.hasOwnProperty(s) && ((v = n[s]), v != null))
            switch (s) {
              case 'value':
                r = v;
                break;
              case 'defaultValue':
                h = v;
                break;
              case 'multiple':
                a = v;
              default:
                Ht(t, e, s, v, n, null);
            }
        ((e = r),
          (n = h),
          (t.multiple = !!a),
          e != null ? zi(t, !!a, e, !1) : n != null && zi(t, !!a, n, !0));
        return;
      case 'textarea':
        (jt('invalid', t), (r = s = a = null));
        for (h in n)
          if (n.hasOwnProperty(h) && ((v = n[h]), v != null))
            switch (h) {
              case 'value':
                a = v;
                break;
              case 'defaultValue':
                s = v;
                break;
              case 'children':
                r = v;
                break;
              case 'dangerouslySetInnerHTML':
                if (v != null) throw Error(u(91));
                break;
              default:
                Ht(t, e, h, v, n, null);
            }
        Vh(t, a, s, r);
        return;
      case 'option':
        for (S in n)
          if (n.hasOwnProperty(S) && ((a = n[S]), a != null))
            switch (S) {
              case 'selected':
                t.selected = a && typeof a != 'function' && typeof a != 'symbol';
                break;
              default:
                Ht(t, e, S, a, n, null);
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
        for (a = 0; a < ms.length; a++) jt(ms[a], t);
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
        for (D in n)
          if (n.hasOwnProperty(D) && ((a = n[D]), a != null))
            switch (D) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                throw Error(u(137, e));
              default:
                Ht(t, e, D, a, n, null);
            }
        return;
      default:
        if (pr(e)) {
          for (V in n)
            n.hasOwnProperty(V) && ((a = n[V]), a !== void 0 && mf(t, e, V, a, n, void 0));
          return;
        }
    }
    for (v in n) n.hasOwnProperty(v) && ((a = n[v]), a != null && Ht(t, e, v, a, n, null));
  }
  var l2 = {};
  function s2(t, e, n, a) {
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
          r = null,
          h = null,
          v = null,
          S = null,
          D = null,
          V = null;
        for (_ in n) {
          var B = n[_];
          if (n.hasOwnProperty(_) && B != null)
            switch (_) {
              case 'checked':
                break;
              case 'value':
                break;
              case 'defaultValue':
                S = B;
              default:
                a.hasOwnProperty(_) || Ht(t, e, _, null, a, B);
            }
        }
        for (var C in a) {
          var _ = a[C];
          if (((B = n[C]), a.hasOwnProperty(C) && (_ != null || B != null)))
            switch (C) {
              case 'type':
                (_ !== B && (_t = !0), (r = _));
                break;
              case 'name':
                (_ !== B && (_t = !0), (s = _));
                break;
              case 'checked':
                (_ !== B && (_t = !0), (D = _));
                break;
              case 'defaultChecked':
                (_ !== B && (_t = !0), (V = _));
                break;
              case 'value':
                (_ !== B && (_t = !0), (h = _));
                break;
              case 'defaultValue':
                (_ !== B && (_t = !0), (v = _));
                break;
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (_ != null) throw Error(u(137, e));
                break;
              default:
                _ !== B && Ht(t, e, C, _, a, B);
            }
        }
        hr(t, h, v, S, D, V, r, s);
        return;
      case 'select':
        _ = h = v = C = null;
        for (r in n)
          if (((S = n[r]), n.hasOwnProperty(r) && S != null))
            switch (r) {
              case 'value':
                break;
              case 'multiple':
                _ = S;
              default:
                a.hasOwnProperty(r) || Ht(t, e, r, null, a, S);
            }
        for (s in a)
          if (((r = a[s]), (S = n[s]), a.hasOwnProperty(s) && (r != null || S != null)))
            switch (s) {
              case 'value':
                (r !== S && (_t = !0), (C = r));
                break;
              case 'defaultValue':
                (r !== S && (_t = !0), (v = r));
                break;
              case 'multiple':
                (r !== S && (_t = !0), (h = r));
              default:
                r !== S && Ht(t, e, s, r, a, S);
            }
        ((e = v),
          (n = h),
          (a = _),
          C != null
            ? zi(t, !!n, C, !1)
            : !!a != !!n && (e != null ? zi(t, !!n, e, !0) : zi(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        _ = C = null;
        for (v in n)
          if (((s = n[v]), n.hasOwnProperty(v) && s != null && !a.hasOwnProperty(v)))
            switch (v) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                Ht(t, e, v, null, a, s);
            }
        for (h in a)
          if (((s = a[h]), (r = n[h]), a.hasOwnProperty(h) && (s != null || r != null)))
            switch (h) {
              case 'value':
                (s !== r && (_t = !0), (C = s));
                break;
              case 'defaultValue':
                (s !== r && (_t = !0), (_ = s));
                break;
              case 'children':
                break;
              case 'dangerouslySetInnerHTML':
                if (s != null) throw Error(u(91));
                break;
              default:
                s !== r && Ht(t, e, h, s, a, r);
            }
        _h(t, C, _);
        return;
      case 'option':
        for (var I in n)
          if (((C = n[I]), n.hasOwnProperty(I) && C != null && !a.hasOwnProperty(I)))
            switch (I) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                Ht(t, e, I, null, a, C);
            }
        for (S in a)
          if (((C = a[S]), (_ = n[S]), a.hasOwnProperty(S) && C !== _ && (C != null || _ != null)))
            switch (S) {
              case 'selected':
                (C !== _ && (_t = !0),
                  (t.selected = C && typeof C != 'function' && typeof C != 'symbol'));
                break;
              default:
                Ht(t, e, S, C, a, _);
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
        for (var nt in n)
          ((C = n[nt]),
            n.hasOwnProperty(nt) && C != null && !a.hasOwnProperty(nt) && Ht(t, e, nt, null, a, C));
        for (D in a)
          if (((C = a[D]), (_ = n[D]), a.hasOwnProperty(D) && C !== _ && (C != null || _ != null)))
            switch (D) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (C != null) throw Error(u(137, e));
                break;
              default:
                Ht(t, e, D, C, a, _);
            }
        return;
      default:
        if (pr(e)) {
          for (var xt in n)
            ((C = n[xt]),
              n.hasOwnProperty(xt) &&
                C !== void 0 &&
                !a.hasOwnProperty(xt) &&
                mf(t, e, xt, void 0, a, C));
          for (V in a)
            ((C = a[V]),
              (_ = n[V]),
              !a.hasOwnProperty(V) ||
                C === _ ||
                (C === void 0 && _ === void 0) ||
                mf(t, e, V, C, a, _));
          return;
        }
    }
    for (var M in n)
      ((C = n[M]),
        n.hasOwnProperty(M) && C != null && !a.hasOwnProperty(M) && Ht(t, e, M, null, a, C));
    for (B in a)
      ((C = a[B]),
        (_ = n[B]),
        !a.hasOwnProperty(B) || C === _ || (C == null && _ == null) || Ht(t, e, B, C, a, _));
  }
  function G0(t) {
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
  function o2() {
    if (typeof performance.getEntriesByType == 'function') {
      for (
        var t = 0, e = 0, n = performance.getEntriesByType('resource'), a = 0;
        a < n.length;
        a++
      ) {
        var s = n[a],
          r = s.transferSize,
          h = s.initiatorType,
          v = s.duration;
        if (r && v && G0(h)) {
          for (h = 0, v = s.responseEnd, a += 1; a < n.length; a++) {
            var S = n[a],
              D = S.startTime;
            if (D > v) break;
            var V = S.transferSize,
              B = S.initiatorType;
            V && G0(B) && ((S = S.responseEnd), (h += V * (S < v ? 1 : (v - D) / (S - D))));
          }
          if ((--a, (e += (8 * (r + h)) / (s.duration / 1e3)), t++, 10 < t)) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && ((t = navigator.connection.downlink), typeof t == 'number')
      ? t
      : 5;
  }
  var pf = null,
    yf = null;
  function ys(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function X0(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function Q0(t, e) {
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
  function Z0(t, e, n, a) {
    return ((n = ys(n).createElement(t)), (n[Te] = a), (n[ke] = e), Ce(n, t, e), ve(n), n);
  }
  function gf(t, e) {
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
  var vf = null;
  function u2() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === vf ? !1 : ((vf = t), !0)) : ((vf = null), !1);
  }
  var xf = typeof setTimeout == 'function' ? setTimeout : void 0,
    r2 = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    K0 = typeof Promise == 'function' ? Promise : void 0,
    P0 = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : xf,
    c2 =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof K0 < 'u'
          ? function (t) {
              return K0.resolve(null).then(t).catch(f2);
            }
          : xf;
  function f2(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Oa(t) {
    return t === 'head';
  }
  function J0(t, e) {
    var n = e,
      a = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (a === 0) {
            (t.removeChild(s), gl(e));
            return;
          }
          a--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') a++;
        else if (n === 'html') Ef(t.ownerDocument.documentElement);
        else if (n === 'head') {
          ((n = t.ownerDocument.head), Ef(n));
          for (var r = n.firstChild; r;) {
            var h = r.nextSibling,
              v = r.nodeName;
            (r[_l] ||
              v === 'SCRIPT' ||
              v === 'STYLE' ||
              (v === 'LINK' && r.rel.toLowerCase() === 'stylesheet') ||
              n.removeChild(r),
              (r = h));
          }
        } else n === 'body' && Ef(t.ownerDocument.body);
      n = s;
    } while (n);
    gl(e);
  }
  function F0(t, e) {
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
  function $0(t, e, n) {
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
          var r = e[s];
          0 < r.width && 0 < r.height && a++;
        }
      a === 1 &&
        ((t = t.style),
        (t.display = e.length === 1 ? 'inline-block' : 'block'),
        (t.marginTop = '-' + n.paddingTop),
        (t.marginBottom = '-' + n.paddingBottom));
    }
  }
  function I0(t, e) {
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
  function d2(t, e, n) {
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
  function bf(t) {
    var e = t.getBoundingClientRect(),
      n = getComputedStyle(t);
    return d2(e, n, t);
  }
  function h2(t) {
    return t.documentElement.clientHeight;
  }
  function m2(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function p2(t, e, n, a, s, r, h, v, S) {
    var D = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var V = D.startViewTransition({
        update: function () {
          var C = D.defaultView,
            _ = C.navigation && C.navigation.transition,
            I = D.fonts.status;
          a();
          var nt = [];
          if (
            (I === 'loaded' && (h2(D), D.fonts.status === 'loading' && nt.push(D.fonts.ready)),
            (I = nt.length),
            t !== null)
          )
            for (var xt = t.suspenseyImages, M = 0, N = 0; N < xt.length; N++) {
              var R = xt[N];
              if (!R.complete) {
                var L = R.getBoundingClientRect();
                if (0 < L.bottom && 0 < L.right && L.top < C.innerHeight && L.left < C.innerWidth) {
                  if (((M += xy(R)), M > mu)) {
                    nt.length = I;
                    break;
                  }
                  ((R = new Promise(m2.bind(R))), nt.push(R));
                }
              }
            }
          if (0 < nt.length)
            return (
              (C = Promise.race([
                Promise.all(nt),
                new Promise(function (tt) {
                  return setTimeout(tt, 500);
                }),
              ]).then(s, s)),
              (_ ? Promise.allSettled([_.finished, C]) : C).then(r, r)
            );
          if ((s(), _)) return _.finished.then(r, r);
          r();
        },
        types: n,
      });
      D.__reactViewTransition = V;
      var B = [];
      return (
        V.ready.then(
          function () {
            for (
              var C = D.documentElement.getAnimations({ subtree: !0 }), _ = 0;
              _ < C.length;
              _++
            ) {
              var I = C[_],
                nt = I.effect,
                xt = nt.pseudoElement;
              if (xt != null && xt.startsWith('::view-transition')) {
                (B.push(I), (I = nt.getKeyframes()));
                for (var M = (xt = void 0), N = !0, R = 0; R < I.length; R++) {
                  var L = I[R],
                    tt = L.width;
                  if (xt === void 0) xt = tt;
                  else if (xt !== tt) {
                    N = !1;
                    break;
                  }
                  if (((tt = L.height), M === void 0)) M = tt;
                  else if (M !== tt) {
                    N = !1;
                    break;
                  }
                  (delete L.width, delete L.height, L.transform === 'none' && delete L.transform);
                }
                N &&
                  xt !== void 0 &&
                  M !== void 0 &&
                  (nt.setKeyframes(I),
                  (N = getComputedStyle(nt.target, nt.pseudoElement)),
                  N.width !== xt || N.height !== M) &&
                  ((N = I[0]),
                  (N.width = xt),
                  (N.height = M),
                  (N = I[I.length - 1]),
                  (N.width = xt),
                  (N.height = M),
                  nt.setKeyframes(I));
              }
            }
            h();
          },
          function (C) {
            D.__reactViewTransition === V && (D.__reactViewTransition = null);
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
              C !== null && S(C);
            } finally {
              (a(), s(), h());
            }
          }
        ),
        V.finished.finally(function () {
          for (var C = 0; C < B.length; C++) B[C].cancel();
          (D.__reactViewTransition === V && (D.__reactViewTransition = null), v());
        }),
        V
      );
    } catch {
      return (a(), s(), h(), null);
    }
  }
  function pi(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = '::view-transition-' + t + '(' + e + ')'));
  }
  ((pi.prototype.animate = function (t, e) {
    return (
      (e = typeof e == 'number' ? { duration: e } : G({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    (pi.prototype.getAnimations = function () {
      for (
        var t = this._scope,
          e = this._selector,
          n = t.getAnimations({ subtree: !0 }),
          a = [],
          s = 0;
        s < n.length;
        s++
      ) {
        var r = n[s].effect;
        r !== null && r.target === t && r.pseudoElement === e && a.push(n[s]);
      }
      return a;
    }),
    (pi.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function W0(t) {
    return {
      name: t,
      group: new pi('group', t),
      imagePair: new pi('image-pair', t),
      old: new pi('old', t),
      new: new pi('new', t),
    };
  }
  function tn(t) {
    ((this._fragmentFiber = t), (this._observers = this._eventListeners = null));
  }
  tn.prototype.addEventListener = function (t, e, n) {
    var a = null,
      s = null;
    if (!(
      n != null &&
      typeof n != 'boolean' &&
      ((a = n.signal || null), a !== null && a.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var r = this._eventListeners;
      if (ey(r, t, e, n) === -1) {
        var h = this,
          v = e;
        (n != null &&
          typeof n != 'boolean' &&
          n.once === !0 &&
          (v = function (S) {
            (h.removeEventListener(t, e, n),
              typeof e == 'function' ? e.call(this, S) : e.handleEvent(S));
          }),
          a !== null &&
            ((s = h.removeEventListener.bind(h, t, e, n)),
            a.addEventListener('abort', s, { once: !0 }),
            (s = a.removeEventListener.bind(a, 'abort', s))),
          (a = fl(n)),
          r.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: v, cleanup: s }),
          y(this._fragmentFiber.child, !1, y2, t, v, a));
      }
      this._eventListeners = r;
    }
  };
  function y2(t, e, n, a) {
    return (O(t).addEventListener(e, n, a), !1);
  }
  tn.prototype.removeEventListener = function (t, e, n) {
    var a = this._eventListeners;
    if (a !== null && ((e = ey(a, t, e, n)), e !== -1)) {
      var s = a[e];
      n = s.attachedListener;
      var r = s.cleanup;
      ((s = fl(s.optionsOrUseCapture)),
        y(this._fragmentFiber.child, !1, g2, t, n, s),
        a.splice(e, 1),
        r !== null && r());
    }
  };
  function g2(t, e, n, a) {
    return (O(t).removeEventListener(e, n, a), !1);
  }
  function fl(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function ty(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function ey(t, e, n, a) {
    if (t.length === 0) return -1;
    a = ty(a);
    for (var s = 0; s < t.length; s++) {
      var r = t[s];
      if (r.type === e && r.listener === n && ty(r.optionsOrUseCapture) === a) return s;
    }
    return -1;
  }
  ((tn.prototype.dispatchEvent = function (t) {
    var e = w(this._fragmentFiber);
    if (e === null) return !0;
    e = O(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var a = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var r = n[s];
          a.addEventListener(r.type, r.attachedListener, fl(r.optionsOrUseCapture));
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((r = n[s]),
            a.removeEventListener(r.type, r.attachedListener, fl(r.optionsOrUseCapture)));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    (tn.prototype.focus = function (t) {
      y(this._fragmentFiber.child, !0, ny, t, void 0, void 0);
    }));
  function ny(t, e) {
    return t.tag === 6 ? !1 : ((t = O(t)), M2(t, e));
  }
  tn.prototype.focusLast = function (t) {
    var e = [];
    y(this._fragmentFiber.child, !0, wf, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !ny(e[n], t); n--);
  };
  function wf(t, e) {
    return (e.push(t), !1);
  }
  tn.prototype.blur = function () {
    var t = w(this._fragmentFiber);
    t !== null &&
      ((t = O(t)),
      (t = ys(t).activeElement),
      t !== null && y(this._fragmentFiber.child, !1, v2, t, void 0, void 0));
  };
  function v2(t, e) {
    return t.tag === 6 ? !1 : ((t = O(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  tn.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      y(this._fragmentFiber.child, !1, x2, t, void 0, void 0));
  };
  function x2(t, e) {
    return (t.tag === 6 || ((t = O(t)), e.observe(t)), !1);
  }
  tn.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), y(this._fragmentFiber.child, !1, b2, t, void 0, void 0));
      for (var n = (e = 0); n < Tn.length; n++) {
        var a = Tn[n];
        a.fragmentInstance === this && a.observer === t ? t.unobserve(a.instance) : (Tn[e++] = a);
      }
      Tn.length = e;
    }
  };
  function b2(t, e) {
    return (t.tag === 6 || ((t = O(t)), e.unobserve(t)), !1);
  }
  var Tn = [],
    Sf = !1;
  function w2(t, e, n) {
    (Tn.push({ fragmentInstance: t, observer: e, instance: n }),
      Sf ||
        ((Sf = !0),
        D2(function () {
          Sf = !1;
          var a = Tn;
          Tn = [];
          for (var s = 0; s < a.length; s++) {
            var r = a[s];
            r.observer.unobserve(r.instance);
          }
        })));
  }
  tn.prototype.getClientRects = function () {
    var t = [];
    return (y(this._fragmentFiber.child, !1, S2, t, void 0, void 0), t);
  };
  function S2(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      (n.selectNodeContents(t), e.push.apply(e, n.getClientRects()));
    } else ((t = O(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  ((tn.prototype.getRootNode = function (t) {
    var e = w(this._fragmentFiber);
    return e === null ? this : O(e).getRootNode(t);
  }),
    (tn.prototype.compareDocumentPosition = function (t) {
      var e = w(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var n = [];
      y(this._fragmentFiber.child, !1, wf, n, void 0, void 0);
      var a = O(e);
      if (n.length === 0) {
        if (((n = a), A(this._fragmentFiber))) {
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
              ((n = T(e)[1]),
              n === null
                ? (s = Node.DOCUMENT_POSITION_PRECEDING)
                : ((t = O(n).compareDocumentPosition(t)),
                  (s =
                    t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING
                      ? Node.DOCUMENT_POSITION_FOLLOWING
                      : Node.DOCUMENT_POSITION_PRECEDING))),
          (s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC)
        );
      }
      ((e = O(n[0])), (s = O(n[n.length - 1])));
      var r = A(this._fragmentFiber) ? e.parentElement : a;
      if (r == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((a = r.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (r = r.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var h = e.compareDocumentPosition(t),
        v = s.compareDocumentPosition(t),
        S = h & Node.DOCUMENT_POSITION_CONTAINED_BY || v & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (v =
          a && r && h & Node.DOCUMENT_POSITION_FOLLOWING && v & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (a && e === t) || (r && s === t) || S || v
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!a && e === t) || (!r && s === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : h),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        T2(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function T2(t, e, n, a, s) {
    var r = Pa(s);
    if (t & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if ((n = !!r))
        t: {
          for (; r !== null;) {
            if (r.tag === 7 && (r === e || r.alternate === e)) {
              n = !0;
              break t;
            }
            r = r.return;
          }
          n = !1;
        }
      return n;
    }
    if (t & Node.DOCUMENT_POSITION_CONTAINS) {
      if (r === null)
        return ((r = s.ownerDocument), s === r || s === r.documentElement || s === r.body);
      t: {
        for (r = e, e = w(e); r !== null;) {
          if (!((r.tag !== 5 && r.tag !== 3 && r.tag !== 27) || (r !== e && r.alternate !== e))) {
            r = !0;
            break t;
          }
          r = r.return;
        }
        r = !1;
      }
      return r;
    }
    return t & Node.DOCUMENT_POSITION_PRECEDING
      ? ((e = !!r) &&
          !(e = r === n) &&
          ((e = W(n, r, Q)),
          e === null ? (e = !1) : (y(e, !0, Y, r, n), (r = U), (U = null), (e = r !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!r) &&
            !(e = r === a) &&
            ((e = W(a, r, Q)),
            e === null ? (e = !1) : (y(e, !0, X, r, a), (r = U), (H = U = null), (e = r !== null))),
          e)
        : !1;
  }
  function ay(t, e) {
    var n = t.ownerDocument.createRange();
    (n.selectNodeContents(t),
      (t = n.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
      ));
  }
  tn.prototype.scrollIntoView = function (t) {
    if (typeof t == 'object') throw Error(u(566));
    var e = [];
    y(this._fragmentFiber.child, !1, wf, e, void 0, void 0);
    var n = t !== !1;
    if (e.length === 0) {
      var a = T(this._fragmentFiber);
      if (((a = n ? a[1] || a[0] || w(this._fragmentFiber) : a[0] || a[1]), a === null)) return;
      if (a.tag === 6) {
        ((t = O(a)), ay(t, n));
        return;
      }
      if (((a = O(a)), a.nodeType !== 9)) {
        if (a.nodeType === 11) {
          ((n = 'host' in a ? a.host : null), n !== null && n.scrollIntoView(t));
          return;
        }
        a.scrollIntoView(t);
      }
    }
    for (a = n ? e.length - 1 : 0; a !== (n ? -1 : e.length);) {
      var s = e[a];
      (s.tag === 6 ? ((s = O(s)), ay(s, n)) : O(s).scrollIntoView(t), (a += n ? -1 : 1));
    }
  };
  function N2(t, e) {
    return ((t = O(t)), iy(t, e), !1);
  }
  function iy(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function ly(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.addEventListener(s.type, s.attachedListener, fl(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (r) {
          for (var h = 0, v = 0; v < Tn.length; v++) {
            var S = Tn[v];
            (S.fragmentInstance !== e || S.observer !== r || S.instance !== t) && (Tn[h++] = S);
          }
          ((Tn.length = h), r.observe(t));
        }),
      iy(t, e));
  }
  function j2(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.removeEventListener(s.type, s.attachedListener, fl(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (r) {
          typeof r.rootMargin == 'string' ? w2(e, r, t) : r.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function Tf(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var n = e;
      switch (((e = e.nextSibling), n.nodeName)) {
        case 'HTML':
        case 'HEAD':
        case 'BODY':
          (Tf(n), eo(n));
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
  function A2(t, e, n, a) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (a) {
        if (!t[_l])
          switch (e) {
            case 'meta':
              if (!t.hasAttribute('itemprop')) break;
              return t;
            case 'link':
              if (
                ((r = t.getAttribute('rel')),
                r === 'stylesheet' && t.hasAttribute('data-precedence'))
              )
                break;
              if (
                r !== s.rel ||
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
                ((r = t.getAttribute('src')),
                (r !== (s.src == null ? null : s.src) ||
                  t.getAttribute('type') !== (s.type == null ? null : s.type) ||
                  t.getAttribute('crossorigin') !==
                    (s.crossOrigin == null ? null : s.crossOrigin)) &&
                  r &&
                  t.hasAttribute('async') &&
                  !t.hasAttribute('itemprop'))
              )
                break;
              return t;
            default:
              return t;
          }
      } else if (e === 'input' && t.type === 'hidden') {
        var r = s.name == null ? null : '' + s.name;
        if (s.type === 'hidden' && t.getAttribute('name') === r) return t;
      } else return t;
      if (((t = hn(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function E2(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = hn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function sy(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !e) ||
        ((t = hn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function Nf(t) {
    return t.data === '$?' || t.data === '$~';
  }
  function jf(t) {
    return t.data === '$!' || (t.data === '$?' && t.ownerDocument.readyState !== 'loading');
  }
  function C2(t, e) {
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
  function hn(t) {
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
  var Af = null;
  function oy(t) {
    t = t.nextSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === '/$' || n === '/&') {
          if (e === 0) return hn(t.nextSibling);
          e--;
        } else (n !== '$' && n !== '$!' && n !== '$?' && n !== '$~' && n !== '&') || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function uy(t) {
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
  function M2(t, e) {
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
  function D2(t) {
    P0(function () {
      P0(function (e) {
        return t(e);
      });
    });
  }
  function ry(t, e, n) {
    switch (((e = ys(n)), t)) {
      case 'html':
        if (((t = e.documentElement), !t)) throw Error(u(452));
        return t;
      case 'head':
        if (((t = e.head), !t)) throw Error(u(453));
        return t;
      case 'body':
        if (((t = e.body), !t)) throw Error(u(454));
        return t;
      default:
        throw Error(u(451));
    }
  }
  function cy(t, e, n) {
    for (var a in n) {
      var s = n[a];
      n.hasOwnProperty(a) && s != null && Ht(t, e, a, null, l2, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === Cn && (t.onclick = null),
      eo(t));
  }
  function Ef(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    eo(t);
  }
  var mn = new Map(),
    fy = new Set();
  function gs(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var sa = mt.d;
  mt.d = { f: O2, r: R2, D: z2, C: _2, L: V2, m: U2, X: B2, S: L2, M: H2 };
  function O2() {
    var t = sa.f(),
      e = lu();
    return t || e;
  }
  function R2(t) {
    var e = Di(t);
    e !== null && e.tag === 5 && e.type === 'form' ? hp(e) : sa.r(t);
  }
  var dl = typeof document > 'u' ? null : document;
  function dy(t, e, n) {
    var a = dl;
    if (a && typeof e == 'string' && e) {
      var s = sn(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        fy.has(s) ||
          (fy.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          a.querySelector(s) === null &&
            ((e = a.createElement('link')), Ce(e, 'link', t), ve(e), a.head.appendChild(e))));
    }
  }
  function z2(t) {
    (sa.D(t), dy('dns-prefetch', t, null));
  }
  function _2(t, e) {
    (sa.C(t, e), dy('preconnect', t, e));
  }
  function V2(t, e, n) {
    sa.L(t, e, n);
    var a = dl;
    if (a && t && e) {
      var s = 'link[rel="preload"][as="' + sn(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + sn(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + sn(n.imageSizes) + '"]'))
        : (s += '[href="' + sn(t) + '"]');
      var r = s;
      switch (e) {
        case 'style':
          r = hl(t);
          break;
        case 'script':
          r = ml(t);
      }
      if (!(
        mn.has(r) ||
        ((t = G(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        mn.set(r, t),
        a.querySelector(s) !== null ||
          (e === 'style' && a.querySelector(vs(r))) ||
          (e === 'script' && a.querySelector(xs(r))))
      )) {
        var h = a.createElement('link');
        (Ce(h, 'link', t),
          e === 'style' &&
            ((h[to] = !0),
            (h.onload = h.onerror =
              function () {
                jh(h);
              })),
          ve(h),
          a.head.appendChild(h));
      }
    }
  }
  function U2(t, e) {
    sa.m(t, e);
    var n = dl;
    if (n && t) {
      var a = e && typeof e.as == 'string' ? e.as : 'script',
        s = 'link[rel="modulepreload"][as="' + sn(a) + '"][href="' + sn(t) + '"]',
        r = s;
      switch (a) {
        case 'audioworklet':
        case 'paintworklet':
        case 'serviceworker':
        case 'sharedworker':
        case 'worker':
        case 'script':
          r = ml(t);
      }
      if (
        !mn.has(r) &&
        ((t = G({ rel: 'modulepreload', href: t }, e)), mn.set(r, t), n.querySelector(s) === null)
      ) {
        switch (a) {
          case 'audioworklet':
          case 'paintworklet':
          case 'serviceworker':
          case 'sharedworker':
          case 'worker':
          case 'script':
            if (n.querySelector(xs(r))) return;
        }
        ((a = n.createElement('link')), Ce(a, 'link', t), ve(a), n.head.appendChild(a));
      }
    }
  }
  function L2(t, e, n) {
    sa.S(t, e, n);
    var a = dl;
    if (a && t) {
      var s = Oi(a).hoistableStyles,
        r = hl(t);
      e = e || 'default';
      var h = s.get(r);
      if (!h) {
        var v = { loading: 0, preload: null };
        if ((h = a.querySelector(vs(r)))) v.loading = 5;
        else {
          ((t = G({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = mn.get(r)) && Cf(t, n));
          var S = (h = a.createElement('link'));
          (ve(S),
            Ce(S, 'link', t),
            (S._p = new Promise(function (D, V) {
              ((S.onload = D), (S.onerror = V));
            })),
            S.addEventListener('load', function () {
              v.loading |= 1;
            }),
            S.addEventListener('error', function () {
              v.loading |= 2;
            }),
            (v.loading |= 4),
            du(h, e, a));
        }
        ((h = { type: 'stylesheet', instance: h, count: 1, state: v }), s.set(r, h));
      }
    }
  }
  function B2(t, e) {
    sa.X(t, e);
    var n = dl;
    if (n && t) {
      var a = Oi(n).hoistableScripts,
        s = ml(t),
        r = a.get(s);
      r ||
        ((r = n.querySelector(xs(s))),
        r ||
          ((t = G({ src: t, async: !0 }, e)),
          (e = mn.get(s)) && Mf(t, e),
          (r = n.createElement('script')),
          ve(r),
          Ce(r, 'link', t),
          n.head.appendChild(r)),
        (r = { type: 'script', instance: r, count: 1, state: null }),
        a.set(s, r));
    }
  }
  function H2(t, e) {
    sa.M(t, e);
    var n = dl;
    if (n && t) {
      var a = Oi(n).hoistableScripts,
        s = ml(t),
        r = a.get(s);
      r ||
        ((r = n.querySelector(xs(s))),
        r ||
          ((t = G({ src: t, async: !0, type: 'module' }, e)),
          (e = mn.get(s)) && Mf(t, e),
          (r = n.createElement('script')),
          ve(r),
          Ce(r, 'link', t),
          n.head.appendChild(r)),
        (r = { type: 'script', instance: r, count: 1, state: null }),
        a.set(s, r));
    }
  }
  function hy(t, e, n, a) {
    var s = (s = En.current) ? gs(s) : null;
    if (!s) throw Error(u(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = hl(n.href)),
            (e = Oi(s).hoistableStyles),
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
          t = hl(n.href);
          var r = Oi(s).hoistableStyles,
            h = r.get(t);
          if (
            (h ||
              ((s = s.ownerDocument || s),
              (h = {
                type: 'stylesheet',
                instance: null,
                count: 0,
                state: { loading: 0, preload: null },
              }),
              r.set(t, h),
              (r = s.querySelector(vs(t)))
                ? r._p || ((h.instance = r), (h.state.loading = 5))
                : ((r = mn.get(t)),
                  r ||
                    ((r = {
                      rel: 'preload',
                      as: 'style',
                      href: n.href,
                      crossOrigin: n.crossOrigin,
                      integrity: n.integrity,
                      media: n.media,
                      hrefLang: n.hrefLang,
                      referrerPolicy: n.referrerPolicy,
                    }),
                    mn.set(t, r)),
                  k2(s, t, r, h.state))),
            e && a === null)
          )
            throw Error(u(528, ''));
          return h;
        }
        if (e && a !== null) throw Error(u(529, ''));
        return null;
      case 'script':
        return (
          (e = n.async),
          (n = n.src),
          typeof n == 'string' && e && typeof e != 'function' && typeof e != 'symbol'
            ? ((n = ml(n)),
              (e = Oi(s).hoistableScripts),
              (a = e.get(n)),
              a || ((a = { type: 'script', instance: null, count: 0, state: null }), e.set(n, a)),
              a)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(u(444, t));
    }
  }
  function hl(t) {
    return 'href="' + sn(t) + '"';
  }
  function vs(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function my(t) {
    return G({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function k2(t, e, n, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[to] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[to] = !0),
        (e.onload = e.onerror = jh.bind(null, e)),
        Ce(e, 'link', n),
        ve(e),
        t.head.appendChild(e));
    ((a.preload = e),
      e.addEventListener('load', function () {
        return (a.loading |= 1);
      }),
      e.addEventListener('error', function () {
        return (a.loading |= 2);
      }));
  }
  function ml(t) {
    return '[src="' + sn(t) + '"]';
  }
  function xs(t) {
    return 'script[async]' + t;
  }
  function py(t, e, n) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case 'style':
          var a = t.querySelector('style[data-href~="' + sn(n.href) + '"]');
          if (a) return ((e.instance = a), ve(a), a);
          var s = G({}, n, {
            'data-href': n.href,
            'data-precedence': n.precedence,
            href: null,
            precedence: null,
          });
          return (
            (a = (t.ownerDocument || t).createElement('style')),
            ve(a),
            Ce(a, 'style', s),
            du(a, n.precedence, t),
            (e.instance = a)
          );
        case 'stylesheet':
          s = hl(n.href);
          var r = t.querySelector(vs(s));
          if (r) return ((e.state.loading |= 4), (e.instance = r), ve(r), r);
          ((a = my(n)),
            (s = mn.get(s)) && Cf(a, s),
            (r = (t.ownerDocument || t).createElement('link')),
            ve(r));
          var h = r;
          return (
            (h._p = new Promise(function (v, S) {
              ((h.onload = v), (h.onerror = S));
            })),
            Ce(r, 'link', a),
            (e.state.loading |= 4),
            du(r, n.precedence, t),
            (e.instance = r)
          );
        case 'script':
          return (
            (r = ml(n.src)),
            (s = t.querySelector(xs(r)))
              ? ((e.instance = s), ve(s), s)
              : ((a = n),
                (s = mn.get(r)) && ((a = G({}, n)), Mf(a, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                ve(s),
                Ce(s, 'link', a),
                t.head.appendChild(s),
                (e.instance = s))
          );
        case 'void':
          return null;
        default:
          throw Error(u(443, e.type));
      }
    else
      e.type === 'stylesheet' &&
        (e.state.loading & 4) === 0 &&
        ((a = e.instance), (e.state.loading |= 4), du(a, n.precedence, t));
    return e.instance;
  }
  function du(t, e, n) {
    for (
      var a = n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),
        s = a.length ? a[a.length - 1] : null,
        r = s,
        h = 0;
      h < a.length;
      h++
    ) {
      var v = a[h];
      if (v.dataset.precedence === e) r = v;
      else if (r !== s) break;
    }
    r
      ? r.parentNode.insertBefore(t, r.nextSibling)
      : ((e = n.nodeType === 9 ? n.head : n), e.insertBefore(t, e.firstChild));
  }
  function Cf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function Mf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var hu = null;
  function yy(t, e, n) {
    if (hu === null) {
      var a = new Map(),
        s = (hu = new Map());
      s.set(n, a);
    } else ((s = hu), (a = s.get(n)), a || ((a = new Map()), s.set(n, a)));
    if (a.has(t)) return a;
    for (a.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var r = n[s];
      if (
        !(r[_l] || r[Te] || (t === 'link' && r.getAttribute('rel') === 'stylesheet')) &&
        r.namespaceURI !== 'http://www.w3.org/2000/svg'
      ) {
        var h = r.getAttribute(e) || '';
        h = t + h;
        var v = a.get(h);
        v ? v.push(r) : a.set(h, [r]);
      }
    }
    return a;
  }
  function Df(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function q2(t, e, n) {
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
  function gy(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function vy(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function xy(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function by(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += xy(e)), t.suspenseyImages.push(e)),
      (t = X2.bind(t)),
      e.decode().then(t, t));
  }
  function Y2(t, e, n, a) {
    if (
      n.type === 'stylesheet' &&
      (typeof a.media != 'string' || matchMedia(a.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = hl(a.href),
          r = e.querySelector(vs(s));
        if (r) {
          ((e = r._p),
            e !== null &&
              typeof e == 'object' &&
              typeof e.then == 'function' &&
              (t.count++, (t = bs.bind(t)), e.then(t, t)),
            (n.state.loading |= 4),
            (n.instance = r),
            ve(r));
          return;
        }
        ((r = e.ownerDocument || e),
          (a = my(a)),
          (s = mn.get(s)) && Cf(a, s),
          (r = r.createElement('link')),
          ve(r));
        var h = r;
        ((h._p = new Promise(function (v, S) {
          ((h.onload = v), (h.onerror = S));
        })),
          Ce(r, 'link', a),
          (n.instance = r));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(n, e),
        (e = n.state.preload) &&
          (n.state.loading & 3) === 0 &&
          (t.count++,
          (n = bs.bind(t)),
          e.addEventListener('load', n),
          e.addEventListener('error', n)));
    }
  }
  var mu = 0;
  function G2(t, e) {
    return (
      t.stylesheets && t.count === 0 && yu(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var a = setTimeout(function () {
              if ((t.stylesheets && yu(t, t.stylesheets), t.unsuspend)) {
                var r = t.unsuspend;
                ((t.unsuspend = null), r());
              }
            }, 6e4 + e);
            0 < t.imgBytes && mu === 0 && (mu = 62500 * o2());
            var s = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && yu(t, t.stylesheets), t.unsuspend))
                ) {
                  var r = t.unsuspend;
                  ((t.unsuspend = null), r());
                }
              },
              (t.imgBytes > mu ? 50 : 800) + e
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
  function wy(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) yu(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function bs() {
    (this.count--, wy(this));
  }
  function X2() {
    (this.imgCount--, wy(this));
  }
  var pu = null;
  function yu(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (pu = new Map()), e.forEach(Q2, t), (pu = null), bs.call(t)));
  }
  function Q2(t, e) {
    if (!(e.state.loading & 4)) {
      var n = pu.get(t);
      if (n) var a = n.get(null);
      else {
        ((n = new Map()), pu.set(t, n));
        for (
          var s = t.querySelectorAll('link[data-precedence],style[data-precedence]'), r = 0;
          r < s.length;
          r++
        ) {
          var h = s[r];
          (h.nodeName === 'LINK' || h.getAttribute('media') !== 'not all') &&
            (n.set(h.dataset.precedence, h), (a = h));
        }
        a && n.set(null, a);
      }
      ((s = e.instance),
        (h = s.getAttribute('data-precedence')),
        (r = n.get(h) || a),
        r === a && n.set(null, s),
        n.set(h, s),
        this.count++,
        (a = bs.bind(this)),
        s.addEventListener('load', a),
        s.addEventListener('error', a),
        r
          ? r.parentNode.insertBefore(s, r.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(s, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var pl = {
    $$typeof: gt,
    Provider: null,
    Consumer: null,
    _currentValue: Ze,
    _currentValue2: Ze,
    _threadCount: 0,
  };
  function Z2(t, e, n, a, s, r, h, v, S) {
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
      (this.expirationTimes = rr(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = rr(0)),
      (this.hiddenUpdates = rr(null)),
      (this.identifierPrefix = a),
      (this.onUncaughtError = s),
      (this.onCaughtError = r),
      (this.onRecoverableError = h),
      (this.pooledCache = null),
      (this.pooledCacheLanes = 0),
      (this.formState = S),
      (this.transitionTypes = null),
      (this.incompleteTransitions = new Map()));
  }
  function Sy(t, e, n, a, s, r, h, v, S, D, V, B) {
    return (
      (t = new Z2(t, e, n, h, S, D, V, B, v)),
      (e = 1),
      r === !0 && (e |= 24),
      (r = qe(3, null, null, e)),
      (t.current = r),
      (r.stateNode = t),
      (e = Xr()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (r.memoizedState = { element: a, isDehydrated: n, cache: e }),
      Pr(r),
      t
    );
  }
  function Ty(t) {
    return t ? ((t = qi), t) : qi;
  }
  function Ny(t, e, n, a, s, r) {
    ((s = Ty(s)),
      a.context === null ? (a.context = s) : (a.pendingContext = s),
      (a = xa(e)),
      (a.payload = { element: n }),
      (r = r === void 0 ? null : r),
      r !== null && (a.callback = r),
      (n = ba(t, a, e)),
      n !== null && (Qe(n, t, e), $l(n, t, e)));
  }
  function jy(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function Of(t, e) {
    (jy(t, e), (t = t.alternate) && jy(t, e));
  }
  function Ay(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Ia(t, 67108864);
      (e !== null && Qe(e, t, 67108864), Of(t, 67108864));
    }
  }
  function Ey(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = We();
      e = cr(e);
      var n = Ia(t, e);
      (n !== null && Qe(n, t, e), Of(t, e));
    }
  }
  var yl = !0;
  function K2(t, e, n, a) {
    var s = et.T;
    et.T = null;
    var r = mt.p;
    try {
      ((mt.p = 2), Rf(t, e, n, a));
    } finally {
      ((mt.p = r), (et.T = s));
    }
  }
  function P2(t, e, n, a) {
    var s = et.T;
    et.T = null;
    var r = mt.p;
    try {
      ((mt.p = 8), Rf(t, e, n, a));
    } finally {
      ((mt.p = r), (et.T = s));
    }
  }
  function Rf(t, e, n, a) {
    if (yl) {
      var s = zf(a);
      if (s === null) (hf(t, e, a, gu, n), My(t, a));
      else if (F2(s, t, e, n, a)) a.stopPropagation();
      else if ((My(t, a), e & 4 && -1 < J2.indexOf(t))) {
        for (; s !== null;) {
          var r = Di(s);
          if (r !== null)
            switch (r.tag) {
              case 3:
                if (((r = r.stateNode), r.current.memoizedState.isDehydrated)) {
                  var h = Ka(r.pendingLanes);
                  if (h !== 0) {
                    var v = r;
                    for (v.pendingLanes |= 2, v.entangledLanes |= 2; h;) {
                      var S = 1 << (31 - le(h));
                      ((v.entanglements[1] |= S), (h &= ~S));
                    }
                    (Bn(r), (Vt & 6) === 0 && ((nu = ie() + 500), hs(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((v = Ia(r, 2)), v !== null && Qe(v, r, 2), lu(), Of(r, 2));
            }
          if (((r = zf(a)), r === null && hf(t, e, a, gu, n), r === s)) break;
          s = r;
        }
        s !== null && a.stopPropagation();
      } else hf(t, e, a, null, n);
    }
  }
  function zf(t) {
    return ((t = gr(t)), _f(t));
  }
  var gu = null;
  function _f(t) {
    if (((gu = null), (t = Pa(t)), t !== null)) {
      var e = m(t);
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
    return ((gu = t), null);
  }
  function Cy(t) {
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
        switch (Js()) {
          case Dl:
            return 2;
          case Ol:
            return 8;
          case Qa:
          case Fs:
            return 32;
          case $s:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Vf = !1,
    Ra = null,
    za = null,
    _a = null,
    ws = new Map(),
    Ss = new Map(),
    Va = [],
    J2 =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function My(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        Ra = null;
        break;
      case 'dragenter':
      case 'dragleave':
        za = null;
        break;
      case 'mouseover':
      case 'mouseout':
        _a = null;
        break;
      case 'pointerover':
      case 'pointerout':
        ws.delete(e.pointerId);
        break;
      case 'gotpointercapture':
      case 'lostpointercapture':
        Ss.delete(e.pointerId);
    }
  }
  function Ts(t, e, n, a, s, r) {
    return t === null || t.nativeEvent !== r
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: a,
          nativeEvent: r,
          targetContainers: [s],
        }),
        e !== null && ((e = Di(e)), e !== null && Ay(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function F2(t, e, n, a, s) {
    switch (e) {
      case 'focusin':
        return ((Ra = Ts(Ra, t, e, n, a, s)), !0);
      case 'dragenter':
        return ((za = Ts(za, t, e, n, a, s)), !0);
      case 'mouseover':
        return ((_a = Ts(_a, t, e, n, a, s)), !0);
      case 'pointerover':
        var r = s.pointerId;
        return (ws.set(r, Ts(ws.get(r) || null, t, e, n, a, s)), !0);
      case 'gotpointercapture':
        return ((r = s.pointerId), Ss.set(r, Ts(Ss.get(r) || null, t, e, n, a, s)), !0);
    }
    return !1;
  }
  function Dy(t) {
    var e = Pa(t.target);
    if (e !== null) {
      var n = m(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = d(n)), e !== null)) {
            ((t.blockedOn = e),
              Sh(t.priority, function () {
                Ey(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = p(n)), e !== null)) {
            ((t.blockedOn = e),
              Sh(t.priority, function () {
                Ey(n);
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
  function vu(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var n = zf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var a = new n.constructor(n.type, n);
        ((yr = a), n.target.dispatchEvent(a), (yr = null));
      } else return ((e = Di(n)), e !== null && Ay(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function Oy(t, e, n) {
    vu(t) && n.delete(e);
  }
  function $2() {
    ((Vf = !1),
      Ra !== null && vu(Ra) && (Ra = null),
      za !== null && vu(za) && (za = null),
      _a !== null && vu(_a) && (_a = null),
      ws.forEach(Oy),
      Ss.forEach(Oy));
  }
  function xu(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      Vf || ((Vf = !0), i.unstable_scheduleCallback(i.unstable_NormalPriority, $2)));
  }
  var bu = null;
  function Ry(t) {
    bu !== t &&
      ((bu = t),
      i.unstable_scheduleCallback(i.unstable_NormalPriority, function () {
        bu === t && (bu = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            a = t[e + 1],
            s = t[e + 2];
          if (typeof a != 'function') {
            if (_f(a || n) === null) continue;
            break;
          }
          var r = Di(n);
          r !== null &&
            (t.splice(e, 3),
            (e -= 3),
            pc(r, { pending: !0, data: s, method: n.method, action: a }, a, s));
        }
      }));
  }
  function gl(t) {
    function e(S) {
      return xu(S, t);
    }
    (Ra !== null && xu(Ra, t),
      za !== null && xu(za, t),
      _a !== null && xu(_a, t),
      ws.forEach(e),
      Ss.forEach(e));
    for (var n = 0; n < Va.length; n++) {
      var a = Va[n];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < Va.length && ((n = Va[0]), n.blockedOn === null);)
      (Dy(n), n.blockedOn === null && Va.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (a = 0; a < n.length; a += 3) {
        var s = n[a],
          r = n[a + 1],
          h = s[ke] || null;
        if (typeof r == 'function') h || Ry(n);
        else if (h) {
          var v = null;
          if (r && r.hasAttribute('formAction')) {
            if (((s = r), (h = r[ke] || null))) v = h.formAction;
            else if (_f(s) !== null) continue;
          } else v = h.action;
          (typeof v == 'function' ? (n[a + 1] = v) : (n.splice(a, 3), (a -= 3)), Ry(n));
        }
      }
  }
  function zy() {
    function t(r) {
      r.canIntercept &&
        r.info === 'react-transition' &&
        r.intercept({
          handler: function () {
            return new Promise(function (h) {
              return (s = h);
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
        var r = navigation.currentEntry;
        r &&
          r.url != null &&
          navigation.navigate(r.url, {
            state: r.getState(),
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
  function Uf(t) {
    this._internalRoot = t;
  }
  ((wu.prototype.render = Uf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(u(409));
      var n = e.current,
        a = We();
      Ny(n, a, t, e, null, null);
    }),
    (wu.prototype.unmount = Uf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (Ny(t.current, 2, null, t, null, null), lu(), (e[Mi] = null));
        }
      }));
  function wu(t) {
    this._internalRoot = t;
  }
  wu.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = wh();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Va.length && e !== 0 && e < Va[n].priority; n++);
      (Va.splice(n, 0, t), n === 0 && Dy(t));
    }
  };
  var _y = l.version;
  if (_y !== '19.3.1') throw Error(u(527, _y, '19.3.1'));
  mt.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(u(188))
        : ((t = Object.keys(t).join(',')), Error(u(268, t)));
    return ((t = b(e)), (t = t !== null ? g(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var I2 = {
    bundleType: 0,
    version: '19.3.1',
    rendererPackageName: 'react-dom',
    currentDispatcherRef: et,
    reconcilerVersion: '19.3.1',
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < 'u') {
    var Su = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Su.isDisabled && Su.supportsFiber)
      try {
        ((Yt = Su.inject(I2)), (Dt = Su));
      } catch {}
  }
  return (
    (js.createRoot = function (t, e) {
      if (!c(t)) throw Error(u(299));
      var n = !1,
        a = '',
        s = Tp,
        r = Np,
        h = jp;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (r = e.onCaughtError),
          e.onRecoverableError !== void 0 && (h = e.onRecoverableError)),
        (e = Sy(t, 1, !1, null, null, n, a, null, s, r, h, zy)),
        (t[Mi] = e.current),
        df(t),
        new Uf(e)
      );
    }),
    (js.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(u(299));
      var a = !1,
        s = '',
        r = Tp,
        h = Np,
        v = jp,
        S = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (a = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (r = n.onUncaughtError),
          n.onCaughtError !== void 0 && (h = n.onCaughtError),
          n.onRecoverableError !== void 0 && (v = n.onRecoverableError),
          n.formState !== void 0 && (S = n.formState)),
        (e = Sy(t, 1, !0, e, n ?? null, a, s, S, r, h, v, zy)),
        (e.context = Ty(null)),
        (n = e.current),
        (a = We()),
        (a = cr(a)),
        (s = xa(a)),
        (s.callback = null),
        ba(n, s, a),
        (n = a),
        (e.current.lanes = n),
        zl(e, n),
        Bn(e),
        (t[Mi] = e.current),
        df(t),
        new wu(e)
      );
    }),
    (js.version = '19.3.1'),
    js
  );
}
var Xy;
function uw() {
  if (Xy) return Hf.exports;
  Xy = 1;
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
  return (i(), (Hf.exports = ow()), Hf.exports);
}
var rw = uw();
const Hd = z.createContext({});
function Ai(i) {
  const l = z.useRef(null);
  return (l.current === null && (l.current = i()), l.current);
}
const cw = typeof window < 'u',
  Ju = cw ? z.useLayoutEffect : z.useEffect,
  Fu = z.createContext(null);
function kd(i, l) {
  i.indexOf(l) === -1 && i.push(l);
}
function Lu(i, l) {
  const o = i.indexOf(l);
  o > -1 && i.splice(o, 1);
}
function fw([...i], l, o) {
  const u = l < 0 ? i.length + l : l;
  if (u >= 0 && u < i.length) {
    const c = o < 0 ? i.length + o : o,
      [m] = i.splice(l, 1);
    i.splice(c, 0, m);
  }
  return i;
}
const Yn = (i, l, o) => (o > l ? l : o < i ? i : o);
let $u = () => {};
const ka = {},
  yv = (i) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(i),
  gv = (i) => typeof i == 'object' && i !== null,
  vv = (i) => /^0[^.\s]+$/u.test(i);
function xv(i) {
  let l;
  return () => (l === void 0 && (l = i()), l);
}
const yn = (i) => i,
  Ys = (...i) => i.reduce((l, o) => (u) => o(l(u))),
  Us = (i, l, o) => {
    const u = l - i;
    return u ? (o - i) / u : 1;
  };
class qd {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (kd(this.subscriptions, l), () => Lu(this.subscriptions, l));
  }
  notify(l, o, u) {
    const c = this.subscriptions.length;
    if (c)
      if (c === 1) this.subscriptions[0](l, o, u);
      else
        for (let m = 0; m < c; m++) {
          const d = this.subscriptions[m];
          d && d(l, o, u);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const en = (i) => i * 1e3,
  pn = (i) => i / 1e3,
  bv = (i, l) => (l ? i * (1e3 / l) : 0),
  wv = (i, l, o) => (((1 - 3 * o + 3 * l) * i + (3 * o - 6 * l)) * i + 3 * l) * i,
  dw = 1e-7,
  hw = 12;
function mw(i, l, o, u, c) {
  let m,
    d,
    p = 0;
  do ((d = l + (o - l) / 2), (m = wv(d, u, c) - i), m > 0 ? (o = d) : (l = d));
  while (Math.abs(m) > dw && ++p < hw);
  return d;
}
function Gs(i, l, o, u) {
  if (i === l && o === u) return yn;
  const c = (m) => mw(m, 0, 1, i, o);
  return (m) => (m === 0 || m === 1 ? m : wv(c(m), l, u));
}
const Sv = (i) => (l) => (l <= 0.5 ? i(2 * l) / 2 : (2 - i(2 * (1 - l))) / 2),
  Tv = (i) => (l) => 1 - i(1 - l),
  Nv = Gs(0.33, 1.53, 0.69, 0.99),
  Yd = Tv(Nv),
  jv = Sv(Yd),
  Av = (i) => (i >= 1 ? 1 : (i *= 2) < 1 ? 0.5 * Yd(i) : 0.5 * (2 - Math.pow(2, -10 * (i - 1)))),
  Gd = (i) => 1 - Math.sin(Math.acos(i)),
  Ev = Tv(Gd),
  Cv = Sv(Gd),
  pw = Gs(0.42, 0, 1, 1),
  yw = Gs(0, 0, 0.58, 1),
  Mv = Gs(0.42, 0, 0.58, 1),
  gw = (i) => Array.isArray(i) && typeof i[0] != 'number',
  Dv = (i) => Array.isArray(i) && typeof i[0] == 'number',
  vw = {
    linear: yn,
    easeIn: pw,
    easeInOut: Mv,
    easeOut: yw,
    circIn: Gd,
    circInOut: Cv,
    circOut: Ev,
    backIn: Yd,
    backInOut: jv,
    backOut: Nv,
    anticipate: Av,
  },
  xw = (i) => typeof i == 'string',
  Qy = (i) => {
    if (Dv(i)) {
      $u(i.length === 4);
      const [l, o, u, c] = i;
      return Gs(l, o, u, c);
    } else if (xw(i)) return vw[i];
    return i;
  },
  Tu = [
    'setup',
    'read',
    'resolveKeyframes',
    'preUpdate',
    'update',
    'preRender',
    'render',
    'postRender',
  ];
function bw(i) {
  let l = new Set(),
    o = new Set(),
    u = !1,
    c = !1;
  const m = new WeakSet();
  let d = { delta: 0, timestamp: 0, isProcessing: !1 };
  function p(b) {
    (m.has(b) && (x.schedule(b), i()), b(d));
  }
  const x = {
    schedule: (b, g = !1, y = !1) => {
      const A = y && u ? l : o;
      return (g && m.add(b), A.add(b), b);
    },
    cancel: (b) => {
      (o.delete(b), m.delete(b));
    },
    process: (b) => {
      if (((d = b), u)) {
        c = !0;
        return;
      }
      u = !0;
      const g = l;
      ((l = o), (o = g), l.forEach(p), l.clear(), (u = !1), c && ((c = !1), x.process(b)));
    },
  };
  return x;
}
const ww = 40;
function Ov(i, l) {
  let o = !1,
    u = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    m = () => (o = !0),
    d = Tu.reduce((Y, X) => ((Y[X] = bw(m)), Y), {}),
    {
      setup: p,
      read: x,
      resolveKeyframes: b,
      preUpdate: g,
      update: y,
      preRender: w,
      render: A,
      postRender: T,
    } = d,
    j = () => {
      const Y = ka.useManualTiming,
        X = Y ? c.timestamp : performance.now();
      ((o = !1),
        Y || (c.delta = u ? 1e3 / 60 : Math.max(Math.min(X - c.timestamp, ww), 1)),
        (c.timestamp = X),
        (c.isProcessing = !0),
        p.process(c),
        x.process(c),
        b.process(c),
        g.process(c),
        y.process(c),
        w.process(c),
        A.process(c),
        T.process(c),
        (c.isProcessing = !1),
        o && l && ((u = !1), i(j)));
    },
    O = () => {
      ((o = !0), (u = !0), c.isProcessing || i(j));
    };
  return {
    schedule: Tu.reduce((Y, X) => {
      const Q = d[X];
      return ((Y[X] = (W, G = !1, k = !1) => (o || O(), Q.schedule(W, G, k))), Y);
    }, {}),
    cancel: (Y) => {
      for (let X = 0; X < Tu.length; X++) d[Tu[X]].cancel(Y);
    },
    state: c,
    steps: d,
  };
}
const {
  schedule: Zt,
  cancel: ra,
  state: De,
  steps: Gf,
} = Ov(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : yn, !0);
let Mu;
function Sw() {
  Mu = void 0;
}
const Be = {
    now: () => (
      Mu === void 0 &&
        Be.set(De.isProcessing || ka.useManualTiming ? De.timestamp : performance.now()),
      Mu
    ),
    set: (i) => {
      ((Mu = i), queueMicrotask(Sw));
    },
  },
  Rv = (i) => (l) => typeof l == 'string' && l.startsWith(i),
  zv = Rv('--'),
  Tw = Rv('var(--'),
  Xd = (i) => (Tw(i) ? Nw.test(i.split('/*')[0].trim()) : !1),
  Nw = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Zy(i) {
  return typeof i != 'string' ? !1 : i.split('/*')[0].includes('var(--');
}
const Tl = { test: (i) => typeof i == 'number', parse: parseFloat, transform: (i) => i },
  Ls = { ...Tl, transform: (i) => Yn(0, 1, i) },
  Nu = { ...Tl, default: 1 },
  Ms = (i) => Math.round(i * 1e5) / 1e5,
  Qd = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function jw(i) {
  return i == null;
}
const Aw =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  Zd = (i, l) => (o) =>
    !!(
      (typeof o == 'string' && Aw.test(o) && o.startsWith(i)) ||
      (l && !jw(o) && Object.prototype.hasOwnProperty.call(o, l))
    ),
  _v = (i, l, o) => (u) => {
    if (typeof u != 'string') return u;
    const [c, m, d, p] = u.match(Qd);
    return {
      [i]: parseFloat(c),
      [l]: parseFloat(m),
      [o]: parseFloat(d),
      alpha: p !== void 0 ? parseFloat(p) : 1,
    };
  },
  Ew = (i) => Yn(0, 255, i),
  Xf = { ...Tl, transform: (i) => Math.round(Ew(i)) },
  xi = {
    test: Zd('rgb', 'red'),
    parse: _v('red', 'green', 'blue'),
    transform: ({ red: i, green: l, blue: o, alpha: u = 1 }) =>
      'rgba(' +
      Xf.transform(i) +
      ', ' +
      Xf.transform(l) +
      ', ' +
      Xf.transform(o) +
      ', ' +
      Ms(Ls.transform(u)) +
      ')',
  };
function Cw(i) {
  let l = '',
    o = '',
    u = '',
    c = '';
  return (
    i.length > 5
      ? ((l = i.substring(1, 3)),
        (o = i.substring(3, 5)),
        (u = i.substring(5, 7)),
        (c = i.substring(7, 9)))
      : ((l = i.substring(1, 2)),
        (o = i.substring(2, 3)),
        (u = i.substring(3, 4)),
        (c = i.substring(4, 5)),
        (l += l),
        (o += o),
        (u += u),
        (c += c)),
    {
      red: parseInt(l, 16),
      green: parseInt(o, 16),
      blue: parseInt(u, 16),
      alpha: c ? parseInt(c, 16) / 255 : 1,
    }
  );
}
const cd = { test: Zd('#'), parse: Cw, transform: xi.transform },
  Xs = (i) => ({
    test: (l) => typeof l == 'string' && l.endsWith(i) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${i}`,
  }),
  oa = Xs('deg'),
  qn = Xs('%'),
  at = Xs('px'),
  Mw = Xs('vh'),
  Dw = Xs('vw'),
  Ky = { ...qn, parse: (i) => qn.parse(i) / 100, transform: (i) => qn.transform(i * 100) },
  xl = {
    test: Zd('hsl', 'hue'),
    parse: _v('hue', 'saturation', 'lightness'),
    transform: ({ hue: i, saturation: l, lightness: o, alpha: u = 1 }) =>
      'hsla(' +
      Math.round(i) +
      ', ' +
      qn.transform(Ms(l)) +
      ', ' +
      qn.transform(Ms(o)) +
      ', ' +
      Ms(Ls.transform(u)) +
      ')',
  },
  de = {
    test: (i) => xi.test(i) || cd.test(i) || xl.test(i),
    parse: (i) => (xi.test(i) ? xi.parse(i) : xl.test(i) ? xl.parse(i) : cd.parse(i)),
    transform: (i) =>
      typeof i == 'string' ? i : i.hasOwnProperty('red') ? xi.transform(i) : xl.transform(i),
    getAnimatableNone: (i) => {
      const l = de.parse(i);
      return ((l.alpha = 0), de.transform(l));
    },
  },
  Ow =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function Rw(i) {
  var l, o;
  return (
    isNaN(i) &&
    typeof i == 'string' &&
    (((l = i.match(Qd)) == null ? void 0 : l.length) || 0) +
      (((o = i.match(Ow)) == null ? void 0 : o.length) || 0) >
      0
  );
}
const Vv = 'number',
  Uv = 'color',
  zw = 'var',
  _w = 'var(',
  Py = '${}',
  Vw =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Sl(i) {
  const l = i.toString(),
    o = [],
    u = { color: [], number: [], var: [] },
    c = [];
  let m = 0;
  const p = l
    .replace(
      Vw,
      (x) => (
        de.test(x)
          ? (u.color.push(m), c.push(Uv), o.push(de.parse(x)))
          : x.startsWith(_w)
            ? (u.var.push(m), c.push(zw), o.push(x))
            : (u.number.push(m), c.push(Vv), o.push(parseFloat(x))),
        ++m,
        Py
      )
    )
    .split(Py);
  return { values: o, split: p, indexes: u, types: c };
}
function Uw(i) {
  return Sl(i).values;
}
function Lv({ split: i, types: l }) {
  const o = i.length;
  return (u) => {
    let c = '';
    for (let m = 0; m < o; m++)
      if (((c += i[m]), u[m] !== void 0)) {
        const d = l[m];
        d === Vv ? (c += Ms(u[m])) : d === Uv ? (c += de.transform(u[m])) : (c += u[m]);
      }
    return c;
  };
}
function Lw(i) {
  return Lv(Sl(i));
}
const Bw = (i) => (typeof i == 'number' ? 0 : de.test(i) ? de.getAnimatableNone(i) : i),
  Hw = (i, l) => (typeof i == 'number' ? (l != null && l.trim().endsWith('/') ? i : 0) : Bw(i));
function kw(i) {
  const l = Sl(i);
  return Lv(l)(l.values.map((u, c) => Hw(u, l.split[c])));
}
const An = { test: Rw, parse: Uw, createTransformer: Lw, getAnimatableNone: kw };
function Qf(i, l, o) {
  return (
    o < 0 && (o += 1),
    o > 1 && (o -= 1),
    o < 1 / 6 ? i + (l - i) * 6 * o : o < 1 / 2 ? l : o < 2 / 3 ? i + (l - i) * (2 / 3 - o) * 6 : i
  );
}
function qw({ hue: i, saturation: l, lightness: o, alpha: u }) {
  ((i /= 360), (l /= 100), (o /= 100));
  let c = 0,
    m = 0,
    d = 0;
  if (!l) c = m = d = o;
  else {
    const p = o < 0.5 ? o * (1 + l) : o + l - o * l,
      x = 2 * o - p;
    ((c = Qf(x, p, i + 1 / 3)), (m = Qf(x, p, i)), (d = Qf(x, p, i - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(m * 255),
    blue: Math.round(d * 255),
    alpha: u,
  };
}
function Bu(i, l) {
  return (o) => (o > 0 ? l : i);
}
const Qt = (i, l, o) => i + (l - i) * o,
  Zf = (i, l, o) => {
    const u = i * i,
      c = o * (l * l - u) + u;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  Yw = [cd, xi, xl],
  Gw = (i) => Yw.find((l) => l.test(i));
function Jy(i) {
  const l = Gw(i);
  if (!l) return !1;
  let o = l.parse(i);
  return (l === xl && (o = qw(o)), o);
}
const Fy = (i, l) => {
    const o = Jy(i),
      u = Jy(l);
    if (!o || !u) return Bu(i, l);
    const c = { ...o };
    return (m) => (
      (c.red = Zf(o.red, u.red, m)),
      (c.green = Zf(o.green, u.green, m)),
      (c.blue = Zf(o.blue, u.blue, m)),
      (c.alpha = Qt(o.alpha, u.alpha, m)),
      xi.transform(c)
    );
  },
  fd = new Set(['none', 'hidden']);
function Xw(i, l) {
  return fd.has(i) ? (o) => (o <= 0 ? i : l) : (o) => (o >= 1 ? l : i);
}
function Qw(i, l) {
  return (o) => Qt(i, l, o);
}
function Kd(i) {
  return typeof i == 'number'
    ? Qw
    : typeof i == 'string'
      ? Xd(i)
        ? Bu
        : de.test(i)
          ? Fy
          : Pw
      : Array.isArray(i)
        ? Bv
        : typeof i == 'object'
          ? de.test(i)
            ? Fy
            : Zw
          : Bu;
}
function Bv(i, l) {
  const o = [...i],
    u = o.length,
    c = i.map((m, d) => Kd(m)(m, l[d]));
  return (m) => {
    for (let d = 0; d < u; d++) o[d] = c[d](m);
    return o;
  };
}
function Zw(i, l) {
  const o = { ...i, ...l },
    u = {};
  for (const c in o) i[c] !== void 0 && l[c] !== void 0 && (u[c] = Kd(i[c])(i[c], l[c]));
  return (c) => {
    for (const m in u) o[m] = u[m](c);
    return o;
  };
}
function Kw(i, l) {
  const o = [],
    u = { color: 0, var: 0, number: 0 };
  for (let c = 0; c < l.values.length; c++) {
    const m = l.types[c],
      d = i.indexes[m][u[m]],
      p = i.values[d] ?? 0;
    ((o[c] = p), u[m]++);
  }
  return o;
}
const Pw = (i, l) => {
  const o = An.createTransformer(l),
    u = Sl(i),
    c = Sl(l);
  return u.indexes.var.length === c.indexes.var.length &&
    u.indexes.color.length === c.indexes.color.length &&
    u.indexes.number.length >= c.indexes.number.length
    ? (fd.has(i) && !c.values.length) || (fd.has(l) && !u.values.length)
      ? Xw(i, l)
      : Ys(Bv(Kw(u, c), c.values), o)
    : Bu(i, l);
};
function Hv(i, l, o) {
  return typeof i == 'number' && typeof l == 'number' && typeof o == 'number'
    ? Qt(i, l, o)
    : Kd(i)(i, l);
}
const Jw = (i) => {
    const l = ({ timestamp: o }) => i(o);
    return {
      start: (o = !0) => Zt.update(l, o),
      stop: () => ra(l),
      now: () => (De.isProcessing ? De.timestamp : Be.now()),
    };
  },
  kv = (i, l, o = 10) => {
    let u = '';
    const c = Math.max(Math.round(l / o), 2);
    for (let m = 0; m < c; m++) u += Math.round(i(m / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${u.substring(0, u.length - 2)})`;
  },
  Hu = 2e4;
function Pd(i) {
  let l = 0;
  const o = 50;
  let u = i.next(l);
  for (; !u.done && l < Hu;) ((l += o), (u = i.next(l)));
  return l >= Hu ? 1 / 0 : l;
}
function Fw(i, l = 100, o) {
  const u = o({ ...i, keyframes: [0, l] }),
    c = Math.min(Pd(u), Hu);
  return { type: 'keyframes', ease: (m) => u.next(c * m).value / l, duration: pn(c) };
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
function dd(i, l) {
  return i * Math.sqrt(1 - l * l);
}
const $w = 12;
function Iw(i, l, o) {
  let u = o;
  for (let c = 1; c < $w; c++) u = u - i(u) / l(u);
  return u;
}
const Kf = 0.001;
function Ww({
  duration: i = ne.duration,
  bounce: l = ne.bounce,
  velocity: o = ne.velocity,
  mass: u = ne.mass,
}) {
  let c,
    m,
    d = 1 - l;
  ((d = Yn(ne.minDamping, ne.maxDamping, d)),
    (i = Yn(ne.minDuration, ne.maxDuration, pn(i))),
    d < 1
      ? ((c = (b) => {
          const g = b * d,
            y = g * i,
            w = g - o,
            A = dd(b, d),
            T = Math.exp(-y);
          return Kf - (w / A) * T;
        }),
        (m = (b) => {
          const y = b * d * i,
            w = y * o + o,
            A = Math.pow(d, 2) * Math.pow(b, 2) * i,
            T = Math.exp(-y),
            j = dd(Math.pow(b, 2), d);
          return ((-c(b) + Kf > 0 ? -1 : 1) * ((w - A) * T)) / j;
        }))
      : ((c = (b) => {
          const g = Math.exp(-b * i),
            y = (b - o) * i + 1;
          return -Kf + g * y;
        }),
        (m = (b) => {
          const g = Math.exp(-b * i),
            y = (o - b) * (i * i);
          return g * y;
        })));
  const p = 5 / i,
    x = Iw(c, m, p);
  if (((i = en(i)), isNaN(x))) return { stiffness: ne.stiffness, damping: ne.damping, duration: i };
  {
    const b = Math.pow(x, 2) * u;
    return { stiffness: b, damping: d * 2 * Math.sqrt(u * b), duration: i };
  }
}
const tS = ['duration', 'bounce'],
  eS = ['stiffness', 'damping', 'mass'];
function $y(i, l) {
  return l.some((o) => i[o] !== void 0);
}
function nS(i) {
  let l = {
    velocity: ne.velocity,
    stiffness: ne.stiffness,
    damping: ne.damping,
    mass: ne.mass,
    isResolvedFromDuration: !1,
    ...i,
  };
  if (!$y(i, eS) && $y(i, tS))
    if (((l.velocity = 0), i.visualDuration)) {
      const o = i.visualDuration,
        u = (2 * Math.PI) / (o * 1.2),
        c = u * u,
        m = 2 * Yn(0.05, 1, 1 - (i.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: ne.mass, stiffness: c, damping: m };
    } else {
      const o = Ww({ ...i, velocity: 0 });
      ((l = { ...l, ...o, mass: ne.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function ku(i = ne.visualDuration, l = ne.bounce) {
  const o = typeof i != 'object' ? { visualDuration: i, keyframes: [0, 1], bounce: l } : i;
  let { restSpeed: u, restDelta: c } = o;
  const m = o.keyframes[0],
    d = o.keyframes[o.keyframes.length - 1],
    p = { done: !1, value: m },
    {
      stiffness: x,
      damping: b,
      mass: g,
      duration: y,
      velocity: w,
      isResolvedFromDuration: A,
    } = nS({ ...o, velocity: -pn(o.velocity || 0) }),
    T = w || 0,
    j = b / (2 * Math.sqrt(x * g)),
    O = d - m,
    U = pn(Math.sqrt(x / g)),
    H = Math.abs(O) < 5;
  (u || (u = H ? ne.restSpeed.granular : ne.restSpeed.default),
    c || (c = H ? ne.restDelta.granular : ne.restDelta.default));
  let Y, X, Q, W, G, k;
  if (j < 1)
    ((Q = dd(U, j)),
      (W = (T + j * U * O) / Q),
      (Y = (P) => {
        const it = Math.exp(-j * U * P);
        return d - it * (W * Math.sin(Q * P) + O * Math.cos(Q * P));
      }),
      (G = j * U * W + O * Q),
      (k = j * U * O - W * Q),
      (X = (P) => Math.exp(-j * U * P) * (G * Math.sin(Q * P) + k * Math.cos(Q * P))));
  else if (j === 1) {
    Y = (it) => d - Math.exp(-U * it) * (O + (T + U * O) * it);
    const P = T + U * O;
    X = (it) => Math.exp(-U * it) * (U * P * it - T);
  } else {
    const P = U * Math.sqrt(j * j - 1);
    Y = (St) => {
      const gt = Math.exp(-j * U * St),
        F = Math.min(P * St, 300);
      return d - (gt * ((T + j * U * O) * Math.sinh(F) + P * O * Math.cosh(F))) / P;
    };
    const it = (T + j * U * O) / P,
      dt = j * U * it - O * P,
      yt = j * U * O - it * P;
    X = (St) => {
      const gt = Math.exp(-j * U * St),
        F = Math.min(P * St, 300);
      return gt * (dt * Math.sinh(F) + yt * Math.cosh(F));
    };
  }
  const $ = {
    calculatedDuration: (A && y) || null,
    velocity: (P) => en(X(P)),
    next: (P) => {
      if (!A && j < 1) {
        const dt = Math.exp(-j * U * P),
          yt = Math.sin(Q * P),
          St = Math.cos(Q * P),
          gt = d - dt * (W * yt + O * St),
          F = en(dt * (G * yt + k * St));
        return (
          (p.done = Math.abs(F) <= u && Math.abs(d - gt) <= c),
          (p.value = p.done ? d : gt),
          p
        );
      }
      const it = Y(P);
      if (A) p.done = P >= y;
      else {
        const dt = en(X(P));
        p.done = Math.abs(dt) <= u && Math.abs(d - it) <= c;
      }
      return ((p.value = p.done ? d : it), p);
    },
    toString: () => {
      const P = Math.min(Pd($), Hu),
        it = kv((dt) => $.next(P * dt).value, P, 30);
      return P + 'ms ' + it;
    },
    toTransition: () => {},
  };
  return $;
}
ku.applyToOptions = (i) => {
  const l = Fw(i, 100, ku);
  return ((i.ease = l.ease), (i.duration = en(l.duration)), (i.type = 'keyframes'), i);
};
const aS = 5;
function qv(i, l, o) {
  const u = Math.max(l - aS, 0);
  return bv(o - i(u), l - u);
}
function hd({
  keyframes: i,
  velocity: l = 0,
  power: o = 0.8,
  timeConstant: u = 325,
  bounceDamping: c = 10,
  bounceStiffness: m = 500,
  modifyTarget: d,
  min: p,
  max: x,
  restDelta: b = 0.5,
  restSpeed: g,
}) {
  const y = i[0],
    w = { done: !1, value: y },
    A = (k) => (p !== void 0 && k < p) || (x !== void 0 && k > x),
    T = (k) => (p === void 0 ? x : x === void 0 || Math.abs(p - k) < Math.abs(x - k) ? p : x);
  let j = o * l;
  const O = y + j,
    U = d === void 0 ? O : d(O);
  U !== O && (j = U - y);
  const H = (k) => -j * Math.exp(-k / u),
    Y = (k) => U + H(k),
    X = (k) => {
      const $ = H(k),
        P = Y(k);
      ((w.done = Math.abs($) <= b), (w.value = w.done ? U : P));
    };
  let Q, W;
  const G = (k) => {
    A(w.value) &&
      ((Q = k),
      (W = ku({
        keyframes: [w.value, T(w.value)],
        velocity: qv(Y, k, w.value),
        damping: c,
        stiffness: m,
        restDelta: b,
        restSpeed: g,
      })));
  };
  return (
    G(0),
    {
      calculatedDuration: null,
      next: (k) => {
        let $ = !1;
        return (
          !W && Q === void 0 && (($ = !0), X(k), G(k)),
          Q !== void 0 && k >= Q ? W.next(k - Q) : (!$ && X(k), w)
        );
      },
    }
  );
}
function iS(i, l, o) {
  const u = [],
    c = o || ka.mix || Hv,
    m = i.length - 1;
  for (let d = 0; d < m; d++) {
    let p = c(i[d], i[d + 1]);
    if (l) {
      const x = Array.isArray(l) ? l[d] || yn : l;
      p = Ys(x, p);
    }
    u.push(p);
  }
  return u;
}
function Yv(i, l, { clamp: o = !0, ease: u, mixer: c } = {}) {
  const m = i.length;
  if (($u(m === l.length), m === 1)) return () => l[0];
  if (m === 2 && l[0] === l[1]) return () => l[1];
  const d = i[0] === i[1];
  i[0] > i[m - 1] && ((i = [...i].reverse()), (l = [...l].reverse()));
  const p = iS(l, u, c),
    x = p.length,
    b = (g) => {
      if (d && g < i[0]) return l[0];
      let y = 0;
      if (x > 1) for (; y < i.length - 2 && !(g < i[y + 1]); y++);
      const w = Us(i[y], i[y + 1], g);
      return p[y](w);
    };
  return o ? (g) => b(Yn(i[0], i[m - 1], g)) : b;
}
function lS(i, l) {
  const o = i[i.length - 1];
  for (let u = 1; u <= l; u++) {
    const c = Us(0, l, u);
    i.push(Qt(o, 1, c));
  }
}
function sS(i) {
  const l = [0];
  return (lS(l, i.length - 1), l);
}
function oS(i, l) {
  return i.map((o) => o * l);
}
function uS(i, l) {
  return i.map(() => l || Mv).splice(0, i.length - 1);
}
function Ds({ duration: i = 300, keyframes: l, times: o, ease: u = 'easeInOut' }) {
  const c = gw(u) ? u.map(Qy) : Qy(u),
    m = { done: !1, value: l[0] },
    d = oS(o && o.length === l.length ? o : sS(l), i),
    p = Yv(d, l, { ease: Array.isArray(c) ? c : uS(l, c) });
  return { calculatedDuration: i, next: (x) => ((m.value = p(x)), (m.done = x >= i), m) };
}
const rS = (i) => i !== null;
function Iu(i, { repeat: l, repeatType: o = 'loop' }, u, c = 1) {
  const m = i.filter(rS),
    p = c < 0 || (l && o !== 'loop' && l % 2 === 1) ? 0 : m.length - 1;
  return !p || u === void 0 ? m[p] : u;
}
const cS = { decay: hd, inertia: hd, tween: Ds, keyframes: Ds, spring: ku };
function Gv(i) {
  typeof i.type == 'string' && (i.type = cS[i.type]);
}
class Jd {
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
const fS = (i) => i / 100;
class qu extends Jd {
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
        var u, c;
        const { motionValue: o } = this.options;
        (o && o.updatedAt !== Be.now() && this.tick(Be.now()),
          (this.isStopped = !0),
          this.state !== 'idle' &&
            (this.teardown(), (c = (u = this.options).onStop) == null || c.call(u)));
      }),
      (this.options = l),
      this.initAnimation(),
      this.play(),
      l.autoplay === !1 && this.pause());
  }
  initAnimation() {
    const { options: l } = this;
    Gv(l);
    const { type: o = Ds, repeat: u = 0, repeatDelay: c = 0, repeatType: m, velocity: d = 0 } = l;
    let { keyframes: p } = l;
    const x = o || Ds;
    x !== Ds &&
      typeof p[0] != 'number' &&
      ((this.mixKeyframes = Ys(fS, Hv(p[0], p[1]))), (p = [0, 100]));
    const b = x({ ...l, keyframes: p });
    (m === 'mirror' &&
      (this.mirroredGenerator = x({ ...l, keyframes: [...p].reverse(), velocity: -d })),
      b.calculatedDuration === null && (b.calculatedDuration = Pd(b)));
    const { calculatedDuration: g } = b;
    ((this.calculatedDuration = g),
      (this.resolvedDuration = g + c),
      (this.totalDuration = this.resolvedDuration * (u + 1) - c),
      (this.generator = b));
  }
  updateTime(l) {
    const o = Math.round(l - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? (this.currentTime = this.holdTime) : (this.currentTime = o);
  }
  tick(l, o = !1) {
    const {
      generator: u,
      totalDuration: c,
      mixKeyframes: m,
      mirroredGenerator: d,
      resolvedDuration: p,
      calculatedDuration: x,
    } = this;
    if (this.startTime === null) return u.next(0);
    const {
      delay: b = 0,
      keyframes: g,
      repeat: y,
      repeatType: w,
      repeatDelay: A,
      type: T,
      onUpdate: j,
      finalKeyframe: O,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      o ? (this.currentTime = l) : this.updateTime(l));
    const U = this.currentTime - b * (this.playbackSpeed >= 0 ? 1 : -1),
      H = this.playbackSpeed >= 0 ? U < 0 : U > c;
    ((this.currentTime = Math.max(U, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let Y = this.currentTime,
      X = u;
    if (y) {
      const k = Math.min(this.currentTime, c) / p;
      let $ = Math.floor(k),
        P = k % 1;
      (!P && k >= 1 && (P = 1),
        P === 1 && $--,
        ($ = Math.min($, y + 1)),
        !!($ % 2) &&
          (w === 'reverse' ? ((P = 1 - P), A && (P -= A / p)) : w === 'mirror' && (X = d)),
        (Y = Yn(0, 1, P) * p));
    }
    let Q;
    (H ? ((this.delayState.value = g[0]), (Q = this.delayState)) : (Q = X.next(Y)),
      m && !H && (Q.value = m(Q.value)));
    let { done: W } = Q;
    !H &&
      x !== null &&
      (W = this.playbackSpeed >= 0 ? this.currentTime >= c : this.currentTime <= 0);
    const G =
      this.holdTime === null && (this.state === 'finished' || (this.state === 'running' && W));
    return (
      G && T !== hd && (Q.value = Iu(g, this.options, O, this.speed)),
      j && j(Q.value),
      G && this.finish(),
      Q
    );
  }
  then(l, o) {
    return this.finished.then(l, o);
  }
  get duration() {
    return pn(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + pn(l);
  }
  get time() {
    return pn(this.currentTime);
  }
  set time(l) {
    ((l = en(l)),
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
    return qv((u) => this.generator.next(u).value, l, o);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const o = this.playbackSpeed !== l;
    (o && this.driver && this.updateTime(Be.now()),
      (this.playbackSpeed = l),
      o && this.driver && (this.time = pn(this.currentTime)));
  }
  play() {
    var c, m;
    if (this.isStopped) return;
    const { driver: l = Jw, startTime: o } = this.options;
    (this.driver || (this.driver = l((d) => this.tick(d))),
      (m = (c = this.options).onPlay) == null || m.call(c));
    const u = this.driver.now();
    (this.state === 'finished'
      ? (this.updateFinished(), (this.startTime = u))
      : this.holdTime !== null
        ? (this.startTime = u - this.holdTime)
        : this.startTime || (this.startTime = o ?? u),
      this.state === 'finished' && this.speed < 0 && (this.startTime += this.calculatedDuration),
      (this.holdTime = null),
      (this.state = 'running'),
      this.driver.start());
  }
  pause() {
    ((this.state = 'paused'), this.updateTime(Be.now()), (this.holdTime = this.currentTime));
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
function dS(i) {
  for (let l = 1; l < i.length; l++) i[l] ?? (i[l] = i[l - 1]);
}
const bi = (i) => (i * 180) / Math.PI,
  md = (i) => {
    const l = bi(Math.atan2(i[1], i[0]));
    return pd(l);
  },
  hS = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (i) => (Math.abs(i[0]) + Math.abs(i[3])) / 2,
    rotate: md,
    rotateZ: md,
    skewX: (i) => bi(Math.atan(i[1])),
    skewY: (i) => bi(Math.atan(i[2])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[2])) / 2,
  },
  pd = (i) => ((i = i % 360), i < 0 && (i += 360), i),
  Iy = md,
  Wy = (i) => Math.sqrt(i[0] * i[0] + i[1] * i[1]),
  tg = (i) => Math.sqrt(i[4] * i[4] + i[5] * i[5]),
  mS = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: Wy,
    scaleY: tg,
    scale: (i) => (Wy(i) + tg(i)) / 2,
    rotateX: (i) => pd(bi(Math.atan2(i[6], i[5]))),
    rotateY: (i) => pd(bi(Math.atan2(-i[2], i[0]))),
    rotateZ: Iy,
    rotate: Iy,
    skewX: (i) => bi(Math.atan(i[4])),
    skewY: (i) => bi(Math.atan(i[1])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[4])) / 2,
  };
function yd(i) {
  return i.includes('scale') ? 1 : 0;
}
function gd(i, l) {
  if (!i || i === 'none') return yd(l);
  const o = i.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let u, c;
  if (o) ((u = mS), (c = o));
  else {
    const p = i.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((u = hS), (c = p));
  }
  if (!c) return yd(l);
  const m = u[l],
    d = c[1].split(',').map(yS);
  return typeof m == 'function' ? m(d) : d[m];
}
const pS = (i, l) => {
  const { transform: o = 'none' } = getComputedStyle(i);
  return gd(o, l);
};
function yS(i) {
  return parseFloat(i.trim());
}
const Nl = [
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
  jl = new Set([...Nl, 'pathRotation']),
  eg = (i) => i === Tl || i === at,
  gS = new Set(['x', 'y', 'z']),
  vS = Nl.filter((i) => !gS.has(i));
function xS(i) {
  const l = [];
  return (
    vS.forEach((o) => {
      const u = i.getValue(o);
      u !== void 0 && (l.push([o, u.get()]), u.set(o.startsWith('scale') ? 1 : 0));
    }),
    l
  );
}
const Ba = {
  width: ({ x: i }, { paddingLeft: l = '0', paddingRight: o = '0', boxSizing: u }) => {
    const c = i.max - i.min;
    return u === 'border-box' ? c : c - parseFloat(l) - parseFloat(o);
  },
  height: ({ y: i }, { paddingTop: l = '0', paddingBottom: o = '0', boxSizing: u }) => {
    const c = i.max - i.min;
    return u === 'border-box' ? c : c - parseFloat(l) - parseFloat(o);
  },
  top: (i, { top: l }) => parseFloat(l),
  left: (i, { left: l }) => parseFloat(l),
  bottom: ({ y: i }, { top: l }) => parseFloat(l) + (i.max - i.min),
  right: ({ x: i }, { left: l }) => parseFloat(l) + (i.max - i.min),
  x: (i, { transform: l }) => gd(l, 'x'),
  y: (i, { transform: l }) => gd(l, 'y'),
};
Ba.translateX = Ba.x;
Ba.translateY = Ba.y;
const Si = new Set();
let vd = !1,
  xd = !1,
  bd = !1;
function Xv() {
  if (xd) {
    const i = Array.from(Si).filter((u) => u.needsMeasurement),
      l = new Set(i.map((u) => u.element)),
      o = new Map();
    (l.forEach((u) => {
      const c = xS(u);
      c.length && (o.set(u, c), u.render());
    }),
      i.forEach((u) => u.measureInitialState()),
      l.forEach((u) => {
        u.render();
        const c = o.get(u);
        c &&
          c.forEach(([m, d]) => {
            var p;
            (p = u.getValue(m)) == null || p.set(d);
          });
      }),
      i.forEach((u) => u.measureEndState()),
      i.forEach((u) => {
        u.suspendedScrollY !== void 0 && window.scrollTo(0, u.suspendedScrollY);
      }));
  }
  ((xd = !1), (vd = !1), Si.forEach((i) => i.complete(bd)), Si.clear());
}
function Qv() {
  Si.forEach((i) => {
    (i.readKeyframes(), i.needsMeasurement && (xd = !0));
  });
}
function bS() {
  ((bd = !0), Qv(), Xv(), (bd = !1));
}
class Fd {
  constructor(l, o, u, c, m, d = !1) {
    ((this.state = 'pending'),
      (this.isAsync = !1),
      (this.needsMeasurement = !1),
      (this.unresolvedKeyframes = [...l]),
      (this.onComplete = o),
      (this.name = u),
      (this.motionValue = c),
      (this.element = m),
      (this.isAsync = d));
  }
  scheduleResolve() {
    ((this.state = 'scheduled'),
      this.isAsync
        ? (Si.add(this), vd || ((vd = !0), Zt.read(Qv), Zt.resolveKeyframes(Xv)))
        : (this.readKeyframes(), this.complete()));
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, name: o, element: u, motionValue: c } = this;
    if (l[0] === null) {
      const m = c == null ? void 0 : c.get(),
        d = l[l.length - 1];
      if (m !== void 0) l[0] = m;
      else if (u && o) {
        const p = u.readValue(o, d);
        p != null && (l[0] = p);
      }
      (l[0] === void 0 && (l[0] = d), c && m === void 0 && c.set(l[0]));
    }
    dS(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      Si.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (Si.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const wS = (i) => i.startsWith('--');
function Zv(i, l, o) {
  wS(l) ? i.style.setProperty(l, o) : (i.style[l] = o);
}
const SS = {};
function Kv(i, l) {
  const o = xv(i);
  return () => SS[l] ?? o();
}
const TS = Kv(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  Pv = Kv(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  Es = ([i, l, o, u]) => `cubic-bezier(${i}, ${l}, ${o}, ${u})`,
  ng = {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    circIn: Es([0, 0.65, 0.55, 1]),
    circOut: Es([0.55, 0, 1, 0.45]),
    backIn: Es([0.31, 0.01, 0.66, -0.59]),
    backOut: Es([0.33, 1.53, 0.69, 0.99]),
  };
function Jv(i, l) {
  if (i)
    return typeof i == 'function'
      ? Pv()
        ? kv(i, l)
        : 'ease-out'
      : Dv(i)
        ? Es(i)
        : Array.isArray(i)
          ? i.map((o) => Jv(o, l) || ng.easeOut)
          : ng[i];
}
function NS(
  i,
  l,
  o,
  {
    delay: u = 0,
    duration: c = 300,
    repeat: m = 0,
    repeatType: d = 'loop',
    ease: p = 'easeOut',
    times: x,
  } = {},
  b = void 0
) {
  const g = { [l]: o };
  x && (g.offset = x);
  const y = Jv(p, c);
  Array.isArray(y) && (g.easing = y);
  const w = {
    delay: u,
    duration: c,
    easing: Array.isArray(y) ? 'linear' : y,
    fill: 'both',
    iterations: m + 1,
    direction: d === 'reverse' ? 'alternate' : 'normal',
  };
  return (b && (w.pseudoElement = b), i.animate(g, w));
}
function Fv(i) {
  return typeof i == 'function' && 'applyToOptions' in i;
}
function jS({ type: i, ...l }) {
  return Fv(i) && Pv()
    ? i.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class $v extends Jd {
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
      name: u,
      keyframes: c,
      pseudoElement: m,
      allowFlatten: d = !1,
      finalKeyframe: p,
      onComplete: x,
    } = l;
    ((this.isPseudoElement = !!m),
      (this.allowFlatten = d),
      (this.options = l),
      $u(typeof l.type != 'string'));
    const b = jS(l);
    ((this.animation = NS(o, u, c, b, m)),
      b.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !m)) {
          const g = Iu(c, this.options, p, this.speed);
          (this.updateMotionValue && this.updateMotionValue(g),
            Zv(o, u, g),
            this.animation.cancel());
        }
        (x == null || x(), this.notifyFinished());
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
    var o, u, c;
    const l = (o = this.options) == null ? void 0 : o.element;
    !this.isPseudoElement &&
      l != null &&
      l.isConnected &&
      ((c = (u = this.animation).commitStyles) == null || c.call(u));
  }
  get duration() {
    var o, u;
    const l =
      ((u = (o = this.animation.effect) == null ? void 0 : o.getComputedTiming) == null
        ? void 0
        : u.call(o).duration) || 0;
    return pn(Number(l));
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + pn(l);
  }
  get time() {
    return pn(Number(this.animation.currentTime) || 0);
  }
  set time(l) {
    const o = this.finishedTime !== null;
    ((this.manualStartTime = null),
      (this.finishedTime = null),
      (this.animation.currentTime = en(l)),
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
  attachTimeline({ timeline: l, rangeStart: o, rangeEnd: u, observe: c }) {
    var m;
    return (
      this.allowFlatten &&
        ((m = this.animation.effect) == null || m.updateTiming({ easing: 'linear' })),
      (this.animation.onfinish = null),
      l && TS()
        ? ((this.animation.timeline = l),
          o && (this.animation.rangeStart = o),
          u && (this.animation.rangeEnd = u),
          yn)
        : c(this)
    );
  }
}
const Iv = { anticipate: Av, backInOut: jv, circInOut: Cv };
function AS(i) {
  return i in Iv;
}
function ES(i) {
  typeof i.ease == 'string' && AS(i.ease) && (i.ease = Iv[i.ease]);
}
const Pf = 10;
class CS extends $v {
  constructor(l) {
    (ES(l),
      Gv(l),
      super(l),
      l.startTime !== void 0 && l.autoplay !== !1 && (this.startTime = l.startTime),
      (this.options = l));
  }
  updateMotionValue(l) {
    const { motionValue: o, onUpdate: u, onComplete: c, element: m, ...d } = this.options;
    if (!o) return;
    if (l !== void 0) {
      o.set(l);
      return;
    }
    const p = new qu({ ...d, autoplay: !1 }),
      x = Math.max(Pf, Be.now() - this.startTime),
      b = Yn(0, Pf, x - Pf),
      g = p.sample(x).value,
      { name: y } = this.options;
    (m && y && Zv(m, y, g), o.setWithVelocity(p.sample(Math.max(0, x - b)).value, g, b), p.stop());
  }
}
const ag = (i, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof i == 'number' ||
        Array.isArray(i) ||
        (typeof i == 'string' && (An.test(i) || i === '0') && !i.startsWith('url('))
      );
function MS(i) {
  const l = i[0];
  if (i.length === 1) return !0;
  for (let o = 0; o < i.length; o++) if (i[o] !== l) return !0;
}
function DS(i, l, o, u) {
  const c = i[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const m = i[i.length - 1],
    d = ag(c, l),
    p = ag(m, l);
  return !d || !p ? !1 : MS(i) || ((o === 'spring' || Fv(o)) && u);
}
function wd(i) {
  ((i.duration = 0), (i.type = 'keyframes'));
}
const Wv = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  OS = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function RS(i) {
  for (let l = 0; l < i.length; l++) if (typeof i[l] == 'string' && OS.test(i[l])) return !0;
  return !1;
}
const zS = new Set([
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
  _S = xv(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function VS(i) {
  var y;
  const {
      motionValue: l,
      name: o,
      repeatDelay: u,
      repeatType: c,
      damping: m,
      type: d,
      keyframes: p,
    } = i,
    x = (y = l == null ? void 0 : l.owner) == null ? void 0 : y.current;
  if (!(x instanceof HTMLElement) && !(x instanceof SVGElement)) return !1;
  const { onUpdate: b, transformTemplate: g } = l.owner.getProps();
  return (
    _S() &&
    o &&
    (Wv.has(o) || (zS.has(o) && RS(p))) &&
    (o !== 'transform' || !g) &&
    !b &&
    !u &&
    c !== 'mirror' &&
    m !== 0 &&
    d !== 'inertia'
  );
}
const US = 40;
class LS extends Jd {
  constructor({
    autoplay: l = !0,
    delay: o = 0,
    type: u = 'keyframes',
    repeat: c = 0,
    repeatDelay: m = 0,
    repeatType: d = 'loop',
    keyframes: p,
    name: x,
    motionValue: b,
    element: g,
    ...y
  }) {
    var T;
    (super(),
      (this.stop = () => {
        var j, O;
        (this._animation &&
          (this._animation.stop(), (j = this.stopTimeline) == null || j.call(this)),
          (O = this.keyframeResolver) == null || O.cancel());
      }),
      (this.createdAt = Be.now()));
    const w = {
        autoplay: l,
        delay: o,
        type: u,
        repeat: c,
        repeatDelay: m,
        repeatType: d,
        name: x,
        motionValue: b,
        element: g,
        ...y,
      },
      A = (g == null ? void 0 : g.KeyframeResolver) || Fd;
    ((this.keyframeResolver = new A(
      p,
      (j, O, U) => this.onKeyframesResolved(j, O, w, !U),
      x,
      b,
      g
    )),
      (T = this.keyframeResolver) == null || T.scheduleResolve());
  }
  onKeyframesResolved(l, o, u, c) {
    var U, H;
    this.keyframeResolver = void 0;
    const { name: m, type: d, velocity: p, delay: x, isHandoff: b, onUpdate: g } = u;
    this.resolvedAt = Be.now();
    let y = !0;
    DS(l, m, d, p) ||
      ((y = !1),
      (ka.instantAnimations || !x) && (g == null || g(Iu(l, u, o))),
      (l[0] = l[l.length - 1]),
      wd(u),
      (u.repeat = 0));
    const A = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > US
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: o,
        ...u,
        keyframes: l,
      },
      T = y && !b && VS(A),
      j = (H = (U = A.motionValue) == null ? void 0 : U.owner) == null ? void 0 : H.current;
    let O;
    if (T)
      try {
        O = new CS({ ...A, element: j });
      } catch {
        O = new qu(A);
      }
    else O = new qu(A);
    (O.finished
      .then(() => {
        this.notifyFinished();
      })
      .catch(yn),
      this.pendingTimeline &&
        ((this.stopTimeline = O.attachTimeline(this.pendingTimeline)),
        (this.pendingTimeline = void 0)),
      (this._animation = O));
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
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), bS()),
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
function t1(i, l, o, u = 0, c = 1) {
  const m = Array.from(i)
      .sort((b, g) => b.sortNodePosition(g))
      .indexOf(l),
    d = i.size,
    p = (d - 1) * u;
  return typeof o == 'function' ? o(m, d) : c === 1 ? m * u : p - m * u;
}
const ig = 30,
  BS = (i) => !isNaN(parseFloat(i)),
  Os = { current: void 0 };
class HS {
  constructor(l, o = {}) {
    ((this.canTrackVelocity = null),
      (this.events = {}),
      (this.updateAndNotify = (u) => {
        var m;
        const c = Be.now();
        if (
          (this.updatedAt !== c && this.setPrevFrameValue(),
          (this.prev = this.current),
          this.setCurrent(u),
          this.current !== this.prev &&
            ((m = this.events.change) == null || m.notify(this.current), this.dependents))
        )
          for (const d of this.dependents) d.dirty();
      }),
      (this.hasAnimated = !1),
      this.setCurrent(l),
      (this.owner = o.owner));
  }
  setCurrent(l) {
    ((this.current = l),
      (this.updatedAt = Be.now()),
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = BS(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, o) {
    this.events[l] || (this.events[l] = new qd());
    const u = this.events[l].add(o);
    return l === 'change'
      ? () => {
          (u(),
            Zt.read(() => {
              this.events.change.getSize() || this.stop();
            }));
        }
      : u;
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
  setWithVelocity(l, o, u) {
    (this.set(o),
      (this.prev = void 0),
      (this.prevFrameValue = l),
      (this.prevUpdatedAt = this.updatedAt - u));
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
    return (Os.current && Os.current.push(this), this.current);
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const l = Be.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > ig)
      return 0;
    const o = Math.min(this.updatedAt - this.prevUpdatedAt, ig);
    return bv(parseFloat(this.current) - parseFloat(this.prevFrameValue), o);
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
function Ni(i, l) {
  return new HS(i, l);
}
function e1(i, l) {
  if (i != null && i.inherit && l) {
    const { inherit: o, ...u } = i;
    return { ...l, ...u };
  }
  return i;
}
function $d(i, l) {
  const o = (i == null ? void 0 : i[l]) ?? (i == null ? void 0 : i.default) ?? i;
  return o !== i ? e1(o, i) : o;
}
const kS = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  qS = (i) => ({
    type: 'spring',
    stiffness: 550,
    damping: i === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  YS = { type: 'keyframes', duration: 0.8 },
  GS = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  XS = (i, { keyframes: l }) =>
    l.length > 2 ? YS : jl.has(i) ? (i.startsWith('scale') ? qS(l[1]) : kS) : GS,
  QS = new Set([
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
function ZS(i) {
  for (const l in i) if (!QS.has(l)) return !0;
  return !1;
}
const Id =
    (i, l, o, u = {}, c, m) =>
    (d) => {
      const p = $d(u, i) || {},
        x = p.delay || u.delay || 0;
      let { elapsed: b = 0 } = u;
      b = b - en(x);
      const g = {
        keyframes: Array.isArray(o) ? o : [null, o],
        ease: 'easeOut',
        velocity: l.getVelocity(),
        ...p,
        delay: -b,
        onUpdate: (w) => {
          (l.set(w), p.onUpdate && p.onUpdate(w));
        },
        onComplete: () => {
          (d(), p.onComplete && p.onComplete());
        },
        name: i,
        motionValue: l,
        element: m ? void 0 : c,
      };
      (ZS(p) || Object.assign(g, XS(i, g)),
        g.duration && (g.duration = en(g.duration)),
        g.repeatDelay && (g.repeatDelay = en(g.repeatDelay)),
        g.from !== void 0 && (g.keyframes[0] = g.from));
      let y = !1;
      if (
        ((g.type === !1 || (g.duration === 0 && !g.repeatDelay)) &&
          (wd(g), g.delay === 0 && (y = !0)),
        (ka.instantAnimations ||
          ka.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          p.skipAnimations) &&
          ((y = !0), wd(g), (g.delay = 0)),
        (g.allowFlatten = !p.type && !p.ease),
        y && !m && l.get() !== void 0)
      ) {
        const w = Iu(g.keyframes, p);
        if (w !== void 0) {
          Zt.update(() => {
            (g.onUpdate(w), g.onComplete());
          });
          return;
        }
      }
      return p.isSync ? new qu(g) : new LS(g);
    },
  KS = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function PS(i) {
  const l = KS.exec(i);
  if (!l) return [,];
  const [, o, u, c] = l;
  return [`--${o ?? u}`, c];
}
function n1(i, l, o = 1) {
  const [u, c] = PS(i);
  if (!u) return;
  const m = window.getComputedStyle(l).getPropertyValue(u);
  if (m) {
    const d = m.trim();
    return yv(d) ? parseFloat(d) : d;
  }
  return Xd(c) ? n1(c, l, o + 1) : c;
}
function lg(i) {
  const l = [{}, {}];
  return (
    i == null ||
      i.values.forEach((o, u) => {
        ((l[0][u] = o.get()), (l[1][u] = o.getVelocity()));
      }),
    l
  );
}
function Wd(i, l, o, u) {
  if (typeof l == 'function') {
    const [c, m] = lg(u);
    l = l(o !== void 0 ? o : i.custom, c, m);
  }
  if ((typeof l == 'string' && (l = i.variants && i.variants[l]), typeof l == 'function')) {
    const [c, m] = lg(u);
    l = l(o !== void 0 ? o : i.custom, c, m);
  }
  return l;
}
function Ti(i, l, o) {
  const u = i.getProps();
  return Wd(u, l, o !== void 0 ? o : u.custom, i);
}
const a1 = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...Nl]),
  Sd = (i) => Array.isArray(i);
function JS(i, l, o) {
  i.hasValue(l) ? i.getValue(l).set(o) : i.addValue(l, Ni(o));
}
function FS(i) {
  return Sd(i) ? i[i.length - 1] || 0 : i;
}
function $S(i, l) {
  const o = Ti(i, l);
  let { transitionEnd: u = {}, transition: c = {}, ...m } = o || {};
  m = { ...m, ...u };
  for (const d in m) {
    const p = FS(m[d]);
    JS(i, d, p);
  }
}
const Se = (i) => !!(i && i.getVelocity);
function IS(i) {
  return !!(Se(i) && i.add);
}
function Td(i, l) {
  const o = i.getValue('willChange');
  if (IS(o)) return o.add(l);
  if (!o && ka.WillChange) {
    const u = new ka.WillChange('auto');
    (i.addValue('willChange', u), u.add(l));
  }
}
function th(i) {
  return i.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const WS = 'framerAppearId',
  i1 = 'data-' + th(WS);
function l1(i) {
  return i.props[i1];
}
function t5({ protectedKeys: i, needsAnimating: l }, o) {
  const u = i.hasOwnProperty(o) && l[o] !== !0;
  return ((l[o] = !1), u);
}
function s1(i, l, { delay: o = 0, transitionOverride: u, type: c } = {}) {
  let { transition: m, transitionEnd: d, ...p } = l;
  const x = i.getDefaultTransition();
  m = m ? e1(m, x) : x;
  const b = m == null ? void 0 : m.reduceMotion,
    g = m == null ? void 0 : m.skipAnimations;
  u && (m = u);
  const y = [],
    w = c && i.animationState && i.animationState.getState()[c],
    A = m == null ? void 0 : m.path;
  A && A.animateVisualElement(i, p, m, o, y);
  for (const T in p) {
    const j = i.getValue(T, i.latestValues[T] ?? null),
      O = p[T];
    if (O === void 0 || (w && t5(w, T))) continue;
    const U = { delay: o, ...$d(m || {}, T) };
    g && (U.skipAnimations = !0);
    const H = j.get();
    if (H !== void 0 && !j.isAnimating() && !Array.isArray(O) && O === H && !U.velocity) {
      Zt.update(() => j.set(O));
      continue;
    }
    let Y = !1;
    if (window.MotionHandoffAnimation) {
      const W = l1(i);
      if (W) {
        const G = window.MotionHandoffAnimation(W, T, Zt);
        G !== null && ((U.startTime = G), (Y = !0));
      }
    }
    Td(i, T);
    const X = b ?? i.shouldReduceMotion;
    j.start(Id(T, j, O, X && a1.has(T) ? { type: !1 } : U, i, Y));
    const Q = j.animation;
    Q && y.push(Q);
  }
  if (d) {
    const T = () =>
      Zt.update(() => {
        d && $S(i, d);
      });
    y.length ? Promise.all(y).then(T) : T();
  }
  return y;
}
function Nd(i, l, o = {}) {
  var x;
  const u = Ti(
    i,
    l,
    o.type === 'exit' ? ((x = i.presenceContext) == null ? void 0 : x.custom) : void 0
  );
  let { transition: c = i.getDefaultTransition() || {} } = u || {};
  o.transitionOverride && (c = o.transitionOverride);
  const m = u ? () => Promise.all(s1(i, u, o)) : () => Promise.resolve(),
    d =
      i.variantChildren && i.variantChildren.size
        ? (b = 0) => {
            const { delayChildren: g = 0, staggerChildren: y, staggerDirection: w } = c;
            return e5(i, l, b, g, y, w, o);
          }
        : () => Promise.resolve(),
    { when: p } = c;
  if (p) {
    const [b, g] = p === 'beforeChildren' ? [m, d] : [d, m];
    return b().then(() => g());
  } else return Promise.all([m(), d(o.delay)]);
}
function e5(i, l, o = 0, u = 0, c = 0, m = 1, d) {
  const p = [];
  for (const x of i.variantChildren)
    (x.notify('AnimationStart', l),
      p.push(
        Nd(x, l, {
          ...d,
          delay: o + (typeof u == 'function' ? 0 : u) + t1(i.variantChildren, x, u, c, m),
        }).then(() => x.notify('AnimationComplete', l))
      ));
  return Promise.all(p);
}
function n5(i, l, o = {}) {
  i.notify('AnimationStart', l);
  let u;
  if (Array.isArray(l)) {
    const c = l.map((m) => Nd(i, m, o));
    u = Promise.all(c);
  } else if (typeof l == 'string') u = Nd(i, l, o);
  else {
    const c = typeof l == 'function' ? Ti(i, l, o.custom) : l;
    u = Promise.all(s1(i, c, o));
  }
  return u.then(() => {
    i.notify('AnimationComplete', l);
  });
}
const a5 = { test: (i) => i === 'auto', parse: (i) => i },
  o1 = (i) => (l) => l.test(i),
  u1 = [Tl, at, qn, oa, Dw, Mw, a5],
  sg = (i) => u1.find(o1(i));
function i5(i) {
  return typeof i == 'number' ? i === 0 : i !== null ? i === 'none' || i === '0' || vv(i) : !0;
}
const l5 = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function s5(i) {
  const [l, o] = i.slice(0, -1).split('(');
  if (l === 'drop-shadow') return i;
  const [u] = o.match(Qd) || [];
  if (!u) return i;
  const c = o.replace(u, '');
  let m = l5.has(l) ? 1 : 0;
  return (u !== o && (m *= 100), l + '(' + m + c + ')');
}
const o5 = /\b([a-z-]*)\(.*?\)/gu,
  jd = {
    ...An,
    getAnimatableNone: (i) => {
      const l = i.match(o5);
      return l ? l.map(s5).join(' ') : i;
    },
  },
  Ad = {
    ...An,
    getAnimatableNone: (i) => {
      const l = An.parse(i);
      return An.createTransformer(i)(
        l.map((u) => (typeof u == 'number' ? 0 : typeof u == 'object' ? { ...u, alpha: 1 } : u))
      );
    },
  },
  og = { ...Tl, transform: Math.round },
  u5 = {
    rotate: oa,
    pathRotation: oa,
    rotateX: oa,
    rotateY: oa,
    rotateZ: oa,
    scale: Nu,
    scaleX: Nu,
    scaleY: Nu,
    scaleZ: Nu,
    skew: oa,
    skewX: oa,
    skewY: oa,
    distance: at,
    translateX: at,
    translateY: at,
    translateZ: at,
    x: at,
    y: at,
    z: at,
    perspective: at,
    transformPerspective: at,
    opacity: Ls,
    originX: Ky,
    originY: Ky,
    originZ: at,
  },
  Yu = {
    borderWidth: at,
    borderTopWidth: at,
    borderRightWidth: at,
    borderBottomWidth: at,
    borderLeftWidth: at,
    borderRadius: at,
    borderTopLeftRadius: at,
    borderTopRightRadius: at,
    borderBottomRightRadius: at,
    borderBottomLeftRadius: at,
    width: at,
    maxWidth: at,
    height: at,
    maxHeight: at,
    top: at,
    right: at,
    bottom: at,
    left: at,
    inset: at,
    insetBlock: at,
    insetBlockStart: at,
    insetBlockEnd: at,
    insetInline: at,
    insetInlineStart: at,
    insetInlineEnd: at,
    padding: at,
    paddingTop: at,
    paddingRight: at,
    paddingBottom: at,
    paddingLeft: at,
    paddingBlock: at,
    paddingBlockStart: at,
    paddingBlockEnd: at,
    paddingInline: at,
    paddingInlineStart: at,
    paddingInlineEnd: at,
    margin: at,
    marginTop: at,
    marginRight: at,
    marginBottom: at,
    marginLeft: at,
    marginBlock: at,
    marginBlockStart: at,
    marginBlockEnd: at,
    marginInline: at,
    marginInlineStart: at,
    marginInlineEnd: at,
    fontSize: at,
    backgroundPositionX: at,
    backgroundPositionY: at,
    ...u5,
    zIndex: og,
    fillOpacity: Ls,
    strokeOpacity: Ls,
    numOctaves: og,
  },
  r5 = {
    ...Yu,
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
    filter: jd,
    WebkitFilter: jd,
    mask: Ad,
    WebkitMask: Ad,
  },
  r1 = (i) => r5[i],
  c5 = new Set([jd, Ad]);
function c1(i, l) {
  let o = r1(i);
  return (c5.has(o) || (o = An), o.getAnimatableNone ? o.getAnimatableNone(l) : void 0);
}
const f5 = new Set(['auto', 'none', '0']);
function d5(i, l, o) {
  let u = 0,
    c;
  for (; u < i.length && !c;) {
    const m = i[u];
    (typeof m == 'string' && !f5.has(m) && Sl(m).values.length && (c = i[u]), u++);
  }
  if (c && o) for (const m of l) i[m] = c1(o, c);
}
class h5 extends Fd {
  constructor(l, o, u, c, m) {
    super(l, o, u, c, m, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: o, name: u } = this;
    if (!o || !o.current) return;
    super.readKeyframes();
    for (let g = 0; g < l.length; g++) {
      let y = l[g];
      if (typeof y == 'string' && ((y = y.trim()), Xd(y))) {
        const w = n1(y, o.current);
        (w !== void 0 && (l[g] = w), g === l.length - 1 && (this.finalKeyframe = y));
      }
    }
    if ((this.resolveNoneKeyframes(), !a1.has(u) || l.length !== 2)) return;
    const [c, m] = l,
      d = sg(c),
      p = sg(m),
      x = Zy(c),
      b = Zy(m);
    if (x !== b && Ba[u]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== p)
      if (eg(d) && eg(p))
        for (let g = 0; g < l.length; g++) {
          const y = l[g];
          typeof y == 'string' && (l[g] = parseFloat(y));
        }
      else Ba[u] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: o } = this,
      u = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || i5(l[c])) && u.push(c);
    u.length && d5(l, u, o);
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: o, name: u } = this;
    if (!l || !l.current) return;
    (u === 'height' && (this.suspendedScrollY = window.pageYOffset),
      (this.measuredOrigin = Ba[u](l.measureViewportBox(), window.getComputedStyle(l.current))),
      (o[0] = this.measuredOrigin));
    const c = o[o.length - 1];
    c !== void 0 && l.getValue(u, c).jump(c, !1);
  }
  measureEndState() {
    var p;
    const { element: l, name: o, unresolvedKeyframes: u } = this;
    if (!l || !l.current) return;
    const c = l.getValue(o);
    c && c.jump(this.measuredOrigin, !1);
    const m = u.length - 1,
      d = u[m];
    ((u[m] = Ba[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      d !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = d),
      (p = this.removedTransforms) != null &&
        p.length &&
        this.removedTransforms.forEach(([x, b]) => {
          l.getValue(x).set(b);
        }),
      this.resolveNoneKeyframes());
  }
}
const eh = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function f1(i, l, o) {
  if (i == null) return [];
  if (i instanceof EventTarget) return [i];
  if (typeof i == 'string') {
    let u = document;
    const c = (o == null ? void 0 : o[i]) ?? u.querySelectorAll(i);
    return c ? Array.from(c) : [];
  }
  return Array.from(i).filter((u) => u != null);
}
const Ed = (i, l) => (l && typeof i == 'number' ? l.transform(i) : i);
function Du(i) {
  return gv(i) && 'offsetHeight' in i && !('ownerSVGElement' in i);
}
const { schedule: nh } = Ov(queueMicrotask, !1),
  jn = { x: !1, y: !1 };
function d1() {
  return jn.x || jn.y;
}
function m5(i) {
  return i === 'x' || i === 'y'
    ? jn[i]
      ? null
      : ((jn[i] = !0),
        () => {
          jn[i] = !1;
        })
    : jn.x || jn.y
      ? null
      : ((jn.x = jn.y = !0),
        () => {
          jn.x = jn.y = !1;
        });
}
function h1(i, l) {
  const o = f1(i),
    u = new AbortController(),
    c = { passive: !0, ...l, signal: u.signal };
  return [o, c, () => u.abort()];
}
function p5(i) {
  return !(i.pointerType === 'touch' || d1());
}
function y5(i, l, o = {}) {
  const [u, c, m] = h1(i, o);
  return (
    u.forEach((d) => {
      let p = !1,
        x = !1,
        b;
      const g = () => {
          d.removeEventListener('pointerleave', T);
        },
        y = (O) => {
          (b && (b(O), (b = void 0)), g());
        },
        w = (O) => {
          ((p = !1),
            window.removeEventListener('pointerup', w),
            window.removeEventListener('pointercancel', w),
            x && ((x = !1), y(O)));
        },
        A = () => {
          ((p = !0),
            window.addEventListener('pointerup', w, c),
            window.addEventListener('pointercancel', w, c));
        },
        T = (O) => {
          if (O.pointerType !== 'touch') {
            if (p) {
              x = !0;
              return;
            }
            y(O);
          }
        },
        j = (O) => {
          if (!p5(O)) return;
          x = !1;
          const U = l(d, O);
          typeof U == 'function' && ((b = U), d.addEventListener('pointerleave', T, c));
        };
      (d.addEventListener('pointerenter', j, c), d.addEventListener('pointerdown', A, c));
    }),
    m
  );
}
const m1 = (i, l) => (l ? (i === l ? !0 : m1(i, l.parentElement)) : !1),
  ah = (i) =>
    i.pointerType === 'mouse' ? typeof i.button != 'number' || i.button <= 0 : i.isPrimary !== !1,
  g5 = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function v5(i) {
  return g5.has(i.tagName) || i.isContentEditable === !0;
}
const x5 = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function b5(i) {
  return x5.has(i.tagName) || i.isContentEditable === !0;
}
const Ou = new WeakSet();
function ug(i) {
  return (l) => {
    l.key === 'Enter' && i(l);
  };
}
function Jf(i, l) {
  i.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const w5 = (i, l) => {
  const o = i.currentTarget;
  if (!o) return;
  const u = ug(() => {
    if (Ou.has(o)) return;
    Jf(o, 'down');
    const c = ug(() => {
        Jf(o, 'up');
      }),
      m = () => Jf(o, 'cancel');
    (o.addEventListener('keyup', c, l), o.addEventListener('blur', m, l));
  });
  (o.addEventListener('keydown', u, l),
    o.addEventListener('blur', () => o.removeEventListener('keydown', u), l));
};
function rg(i) {
  return ah(i) && !d1();
}
const cg = new WeakSet();
function S5(i, l, o = {}) {
  const [u, c, m] = h1(i, o),
    d = (p) => {
      const x = p.currentTarget;
      if (!rg(p) || cg.has(p)) return;
      (Ou.add(x), o.stopPropagation && cg.add(p));
      const b = l(x, p),
        g = { ...c, capture: !0 },
        y = (T, j) => {
          (window.removeEventListener('pointerup', w, g),
            window.removeEventListener('pointercancel', A, g),
            Ou.has(x) && Ou.delete(x),
            rg(T) && typeof b == 'function' && b(T, { success: j }));
        },
        w = (T) => {
          y(T, x === window || x === document || o.useGlobalTarget || m1(x, T.target));
        },
        A = (T) => {
          y(T, !1);
        };
      (window.addEventListener('pointerup', w, g), window.addEventListener('pointercancel', A, g));
    };
  return (
    u.forEach((p) => {
      ((o.useGlobalTarget ? window : p).addEventListener('pointerdown', d, c),
        Du(p) &&
          (p.addEventListener('focus', (b) => w5(b, c)),
          !v5(p) && !p.hasAttribute('tabindex') && (p.tabIndex = 0)));
    }),
    m
  );
}
function ih(i) {
  return gv(i) && 'ownerSVGElement' in i;
}
const Ru = new WeakMap();
let La;
const p1 = (i, l, o) => (u, c) =>
    c && c[0] ? c[0][i + 'Size'] : ih(u) && 'getBBox' in u ? u.getBBox()[l] : u[o],
  T5 = p1('inline', 'width', 'offsetWidth'),
  N5 = p1('block', 'height', 'offsetHeight');
function j5({ target: i, borderBoxSize: l }) {
  var o;
  (o = Ru.get(i)) == null ||
    o.forEach((u) => {
      u(i, {
        get width() {
          return T5(i, l);
        },
        get height() {
          return N5(i, l);
        },
      });
    });
}
function A5(i) {
  i.forEach(j5);
}
function E5() {
  typeof ResizeObserver > 'u' || (La = new ResizeObserver(A5));
}
function C5(i, l) {
  La || E5();
  const o = f1(i);
  return (
    o.forEach((u) => {
      let c = Ru.get(u);
      (c || ((c = new Set()), Ru.set(u, c)), c.add(l), La == null || La.observe(u));
    }),
    () => {
      o.forEach((u) => {
        const c = Ru.get(u);
        (c == null || c.delete(l), (c != null && c.size) || La == null || La.unobserve(u));
      });
    }
  );
}
const zu = new Set();
let bl;
function M5() {
  ((bl = () => {
    const i = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    zu.forEach((l) => l(i));
  }),
    window.addEventListener('resize', bl));
}
function D5(i) {
  return (
    zu.add(i),
    bl || M5(),
    () => {
      (zu.delete(i),
        !zu.size &&
          typeof bl == 'function' &&
          (window.removeEventListener('resize', bl), (bl = void 0)));
    }
  );
}
function fg(i, l) {
  return typeof i == 'function' ? D5(i) : C5(i, l);
}
function O5(i) {
  return ih(i) && i.tagName === 'svg';
}
function R5(...i) {
  const l = !Array.isArray(i[0]),
    o = l ? 0 : -1,
    u = i[0 + o],
    c = i[1 + o],
    m = i[2 + o],
    d = i[3 + o],
    p = Yv(c, m, d);
  return l ? p(u) : p;
}
const z5 = [...u1, de, An],
  _5 = (i) => z5.find(o1(i)),
  dg = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  wl = () => ({ x: dg(), y: dg() }),
  hg = () => ({ min: 0, max: 0 }),
  me = () => ({ x: hg(), y: hg() }),
  V5 = new WeakMap();
function Wu(i) {
  return i !== null && typeof i == 'object' && typeof i.start == 'function';
}
function Bs(i) {
  return typeof i == 'string' || Array.isArray(i);
}
const lh = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  sh = ['initial', ...lh];
function tr(i) {
  return Wu(i.animate) || sh.some((l) => Bs(i[l]));
}
function y1(i) {
  return !!(tr(i) || i.variants);
}
function U5(i, l, o) {
  for (const u in l) {
    const c = l[u],
      m = o[u];
    if (Se(c)) i.addValue(u, c);
    else if (Se(m)) i.addValue(u, Ni(c, { owner: i }));
    else if (m !== c)
      if (i.hasValue(u)) {
        const d = i.getValue(u);
        d.liveStyle === !0 ? d.jump(c) : d.hasAnimated || d.set(c);
      } else {
        const d = i.getStaticValue(u);
        i.addValue(u, Ni(d !== void 0 ? d : c, { owner: i }));
      }
  }
  for (const u in o) l[u] === void 0 && i.removeValue(u);
  return l;
}
const Cd = { current: null },
  g1 = { current: !1 },
  L5 = typeof window < 'u';
function B5() {
  if (((g1.current = !0), !!L5))
    if (window.matchMedia) {
      const i = window.matchMedia('(prefers-reduced-motion)'),
        l = () => (Cd.current = i.matches);
      (i.addEventListener('change', l), l());
    } else Cd.current = !1;
}
const mg = [
  'AnimationStart',
  'AnimationComplete',
  'Update',
  'BeforeLayoutMeasure',
  'LayoutMeasure',
  'LayoutAnimationStart',
  'LayoutAnimationComplete',
];
let Gu = {};
function v1(i) {
  Gu = i;
}
function H5() {
  return Gu;
}
class k5 {
  scrapeMotionValuesFromProps(l, o, u) {
    return {};
  }
  constructor(
    {
      parent: l,
      props: o,
      presenceContext: u,
      reducedMotionConfig: c,
      skipAnimations: m,
      blockInitialAnimation: d,
      visualState: p,
    },
    x = {}
  ) {
    ((this.current = null),
      (this.children = new Set()),
      (this.isVariantNode = !1),
      (this.isControllingVariants = !1),
      (this.shouldReduceMotion = null),
      (this.shouldSkipAnimations = !1),
      (this.values = new Map()),
      (this.KeyframeResolver = Fd),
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
        const A = Be.now();
        this.renderScheduledAt < A &&
          ((this.renderScheduledAt = A), Zt.render(this.render, !1, !0));
      }));
    const { latestValues: b, renderState: g } = p;
    ((this.latestValues = b),
      (this.baseTarget = { ...b }),
      (this.initialValues = o.initial ? { ...b } : {}),
      (this.renderState = g),
      (this.parent = l),
      (this.props = o),
      (this.presenceContext = u),
      (this.depth = l ? l.depth + 1 : 0),
      (this.reducedMotionConfig = c),
      (this.skipAnimationsConfig = m),
      (this.options = x),
      (this.blockInitialAnimation = !!d),
      (this.isControllingVariants = tr(o)),
      (this.isVariantNode = y1(o)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: y, ...w } = this.scrapeMotionValuesFromProps(o, {}, this);
    for (const A in w) {
      const T = w[A];
      b[A] !== void 0 && Se(T) && T.set(b[A]);
    }
  }
  mount(l) {
    var o, u;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((o = this.values.get(c)) == null || o.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      V5.set(l, this),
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
          : (g1.current || B5(), (this.shouldReduceMotion = Cd.current)),
      (this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1),
      (u = this.parent) == null || u.addChild(this),
      this.update(this.props, this.presenceContext),
      (this.hasBeenMounted = !0));
  }
  unmount() {
    var l;
    (this.projection && this.projection.unmount(),
      ra(this.notifyUpdate),
      ra(this.render),
      this.valueSubscriptions.forEach((o) => o()),
      this.valueSubscriptions.clear(),
      this.removeFromVariantTree && this.removeFromVariantTree(),
      (l = this.parent) == null || l.removeChild(this));
    for (const o in this.events) this.events[o].clear();
    for (const o in this.features) {
      const u = this.features[o];
      u && (u.unmount(), (u.isMounted = !1));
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
      o.accelerate && Wv.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: d, keyframes: p, times: x, ease: b, duration: g } = o.accelerate,
        y = new $v({
          element: this.current,
          name: l,
          keyframes: p,
          times: x,
          ease: b,
          duration: en(g),
        }),
        w = d(y);
      this.valueSubscriptions.set(l, () => {
        (w(), y.cancel());
      });
      return;
    }
    const u = jl.has(l);
    u && this.onBindTransform && this.onBindTransform();
    const c = o.on('change', (d) => {
      ((this.latestValues[l] = d),
        this.props.onUpdate && Zt.preRender(this.notifyUpdate),
        u && this.projection && (this.projection.isTransformDirty = !0),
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
    for (l in Gu) {
      const o = Gu[l];
      if (!o) continue;
      const { isEnabled: u, Feature: c } = o;
      if (
        (!this.features[l] && c && u(this.props) && (this.features[l] = new c(this)),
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
    for (let u = 0; u < mg.length; u++) {
      const c = mg[u];
      this.propEventSubscriptions[c] &&
        (this.propEventSubscriptions[c](), delete this.propEventSubscriptions[c]);
      const m = 'on' + c,
        d = l[m];
      d && (this.propEventSubscriptions[c] = this.on(c, d));
    }
    ((this.prevMotionValues = U5(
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
    const u = this.values.get(l);
    o !== u &&
      (u && this.removeValue(l),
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
    let u = this.values.get(l);
    return (
      u === void 0 &&
        o !== void 0 &&
        ((u = Ni(o === null ? void 0 : o, { owner: this })), this.addValue(l, u)),
      u
    );
  }
  readValue(l, o) {
    let u =
      this.latestValues[l] !== void 0 || !this.current
        ? this.latestValues[l]
        : (this.getBaseTargetFromProps(this.props, l) ??
          this.readValueFromInstance(this.current, l, this.options));
    return (
      u != null &&
        (typeof u == 'string' && (yv(u) || vv(u))
          ? (u = parseFloat(u))
          : !_5(u) && An.test(o) && (u = c1(l, o)),
        this.setBaseTarget(l, Se(u) ? u.get() : u)),
      Se(u) ? u.get() : u
    );
  }
  setBaseTarget(l, o) {
    this.baseTarget[l] = o;
  }
  getBaseTarget(l) {
    var m;
    const { initial: o } = this.props;
    let u;
    if (typeof o == 'string' || typeof o == 'object') {
      const d = Wd(this.props, o, (m = this.presenceContext) == null ? void 0 : m.custom);
      d && (u = d[l]);
    }
    if (o && u !== void 0) return u;
    const c = this.getBaseTargetFromProps(this.props, l);
    return c !== void 0 && !Se(c)
      ? c
      : this.initialValues[l] !== void 0 && u === void 0
        ? void 0
        : this.baseTarget[l];
  }
  on(l, o) {
    return (this.events[l] || (this.events[l] = new qd()), this.events[l].add(o));
  }
  notify(l, ...o) {
    this.events[l] && this.events[l].notify(...o);
  }
  scheduleRenderMicrotask() {
    nh.render(this.render);
  }
}
class x1 extends k5 {
  constructor() {
    (super(...arguments), (this.KeyframeResolver = h5));
  }
  sortInstanceNodePosition(l, o) {
    return l.compareDocumentPosition(o) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(l, o) {
    const u = l.style;
    return u ? u[o] : void 0;
  }
  removeValueFromRenderState(l, { vars: o, style: u }) {
    (delete o[l], delete u[l]);
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: l } = this.props;
    Se(l) &&
      (this.childSubscription = l.on('change', (o) => {
        this.current && (this.current.textContent = `${o}`);
      }));
  }
}
class qa {
  constructor(l) {
    ((this.isMounted = !1), (this.node = l));
  }
  update() {}
}
function b1({ top: i, left: l, right: o, bottom: u }) {
  return { x: { min: l, max: o }, y: { min: i, max: u } };
}
function q5({ x: i, y: l }) {
  return { top: l.min, right: i.max, bottom: l.max, left: i.min };
}
function Y5(i, l) {
  if (!l) return i;
  const o = l({ x: i.left, y: i.top }),
    u = l({ x: i.right, y: i.bottom });
  return { top: o.y, left: o.x, bottom: u.y, right: u.x };
}
function Ff(i) {
  return i === void 0 || i === 1;
}
function Md({ scale: i, scaleX: l, scaleY: o }) {
  return !Ff(i) || !Ff(l) || !Ff(o);
}
function vi(i) {
  return Md(i) || w1(i) || i.z || i.rotate || i.rotateX || i.rotateY || i.skewX || i.skewY;
}
function w1(i) {
  return pg(i.x) || pg(i.y);
}
function pg(i) {
  return i && i !== '0%';
}
function Xu(i, l, o) {
  const u = i - o,
    c = l * u;
  return o + c;
}
function yg(i, l, o, u, c) {
  return (c !== void 0 && (i = Xu(i, c, u)), Xu(i, o, u) + l);
}
function Dd(i, l = 0, o = 1, u, c) {
  ((i.min = yg(i.min, l, o, u, c)), (i.max = yg(i.max, l, o, u, c)));
}
function S1(i, { x: l, y: o }) {
  (Dd(i.x, l.translate, l.scale, l.originPoint), Dd(i.y, o.translate, o.scale, o.originPoint));
}
const gg = 0.999999999999,
  vg = 1.0000000000001;
function G5(i, l, o, u = !1) {
  var p;
  const c = o.length;
  if (!c) return;
  l.x = l.y = 1;
  let m, d;
  for (let x = 0; x < c; x++) {
    ((m = o[x]), (d = m.projectionDelta));
    const { visualElement: b } = m.options;
    (b && b.props.style && b.props.style.display === 'contents') ||
      (u &&
        m.options.layoutScroll &&
        m.scroll &&
        m !== m.root &&
        (kn(i.x, -m.scroll.offset.x), kn(i.y, -m.scroll.offset.y)),
      d && ((l.x *= d.x.scale), (l.y *= d.y.scale), S1(i, d)),
      u &&
        vi(m.latestValues) &&
        _u(i, m.latestValues, (p = m.layout) == null ? void 0 : p.layoutBox));
  }
  (l.x < vg && l.x > gg && (l.x = 1), l.y < vg && l.y > gg && (l.y = 1));
}
function kn(i, l) {
  ((i.min += l), (i.max += l));
}
function xg(i, l, o, u, c = 0.5) {
  const m = Qt(i.min, i.max, c);
  Dd(i, l, o, m, u);
}
function bg(i, l) {
  return typeof i == 'string' ? (parseFloat(i) / 100) * (l.max - l.min) : i;
}
function _u(i, l, o) {
  const u = o ?? i;
  (xg(i.x, bg(l.x, u.x), l.scaleX, l.scale, l.originX),
    xg(i.y, bg(l.y, u.y), l.scaleY, l.scale, l.originY));
}
function T1(i, l) {
  return b1(Y5(i.getBoundingClientRect(), l));
}
function X5(i, l, o) {
  const u = T1(i, o),
    { scroll: c } = l;
  return (c && (kn(u.x, c.offset.x), kn(u.y, c.offset.y)), u);
}
const Q5 = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  Z5 = Nl.length;
function K5(i, l, o) {
  let u = '',
    c = !0;
  for (let d = 0; d < Z5; d++) {
    const p = Nl[d],
      x = i[p];
    if (x === void 0) continue;
    let b = !0;
    if (typeof x == 'number') b = x === (p.startsWith('scale') ? 1 : 0);
    else {
      const g = parseFloat(x);
      b = p.startsWith('scale') ? g === 1 : g === 0;
    }
    if (!b || o) {
      const g = Ed(x, Yu[p]);
      if (!b) {
        c = !1;
        const y = Q5[p] || p;
        u += `${y}(${g}) `;
      }
      o && (l[p] = g);
    }
  }
  const m = i.pathRotation;
  return (
    m && ((c = !1), (u += `rotate(${Ed(m, Yu.pathRotation)}) `)),
    (u = u.trim()),
    o ? (u = o(l, c ? '' : u)) : c && (u = 'none'),
    u
  );
}
function oh(i, l, o) {
  const { style: u, vars: c, transformOrigin: m } = i;
  let d = !1,
    p = !1;
  for (const x in l) {
    const b = l[x];
    if (jl.has(x)) {
      d = !0;
      continue;
    } else if (zv(x)) {
      c[x] = b;
      continue;
    } else {
      const g = Ed(b, Yu[x]);
      x.startsWith('origin') ? ((p = !0), (m[x] = g)) : (u[x] = g);
    }
  }
  if (
    (l.transform ||
      (d || o ? (u.transform = K5(l, i.transform, o)) : u.transform && (u.transform = 'none')),
    p)
  ) {
    const { originX: x = '50%', originY: b = '50%', originZ: g = 0 } = m;
    u.transformOrigin = `${x} ${b} ${g}`;
  }
}
function N1(i, { style: l, vars: o }, u, c) {
  const m = i.style;
  let d;
  for (d in l) m[d] = l[d];
  c == null || c.applyProjectionStyles(m, u);
  for (d in o) m.setProperty(d, o[d]);
}
function wg(i, l) {
  return l.max === l.min ? 0 : (i / (l.max - l.min)) * 100;
}
const As = {
    correct: (i, l) => {
      if (!l.target) return i;
      if (typeof i == 'string')
        if (at.test(i)) i = parseFloat(i);
        else return i;
      const o = wg(i, l.target.x),
        u = wg(i, l.target.y);
      return `${o}% ${u}%`;
    },
  },
  P5 = {
    correct: (i, { treeScale: l, projectionDelta: o }) => {
      const u = i,
        c = An.parse(i);
      if (c.length > 5) return u;
      const m = An.createTransformer(i),
        d = typeof c[0] != 'number' ? 1 : 0,
        p = o.x.scale * l.x,
        x = o.y.scale * l.y;
      ((c[0 + d] /= p), (c[1 + d] /= x));
      const b = Qt(p, x, 0.5);
      return (
        typeof c[2 + d] == 'number' && (c[2 + d] /= b),
        typeof c[3 + d] == 'number' && (c[3 + d] /= b),
        m(c)
      );
    },
  },
  Od = {
    borderRadius: { ...As, applyTo: [...eh] },
    borderTopLeftRadius: As,
    borderTopRightRadius: As,
    borderBottomLeftRadius: As,
    borderBottomRightRadius: As,
    boxShadow: P5,
  };
function j1(i, { layout: l, layoutId: o }) {
  return (
    jl.has(i) || i.startsWith('origin') || ((l || o !== void 0) && (!!Od[i] || i === 'opacity'))
  );
}
function uh(i, l, o) {
  var d;
  const u = i.style,
    c = l == null ? void 0 : l.style,
    m = {};
  if (!u) return m;
  for (const p in u)
    (Se(u[p]) ||
      (c && Se(c[p])) ||
      j1(p, i) ||
      ((d = o == null ? void 0 : o.getValue(p)) == null ? void 0 : d.liveStyle) !== void 0) &&
      (m[p] = u[p]);
  return m;
}
function J5(i) {
  return window.getComputedStyle(i);
}
class F5 extends x1 {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = N1));
  }
  mount(l) {
    ($u(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, o) {
    var u;
    if (jl.has(o)) return (u = this.projection) != null && u.isProjecting ? yd(o) : pS(l, o);
    {
      const c = J5(l),
        m = (zv(o) ? c.getPropertyValue(o) : c[o]) || 0;
      return typeof m == 'string' ? m.trim() : m;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: o }) {
    return T1(l, o);
  }
  build(l, o, u) {
    oh(l, o, u.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, o, u) {
    return uh(l, o, u);
  }
}
const $5 = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  I5 = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function W5(i, l, o = 1, u = 0, c = !0) {
  i.pathLength = 1;
  const m = c ? $5 : I5;
  ((i[m.offset] = `${-u}`), (i[m.array] = `${l} ${o}`));
}
const tT = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function A1(
  i,
  { attrX: l, attrY: o, attrScale: u, pathLength: c, pathSpacing: m = 1, pathOffset: d = 0, ...p },
  x,
  b,
  g
) {
  if ((oh(i, p, b), x)) {
    i.style.viewBox && (i.attrs.viewBox = i.style.viewBox);
    return;
  }
  ((i.attrs = i.style), (i.style = {}));
  const { attrs: y, style: w } = i;
  (y.transform && ((w.transform = y.transform), delete y.transform),
    (w.transform || y.transformOrigin) &&
      ((w.transformOrigin = y.transformOrigin ?? '50% 50%'), delete y.transformOrigin),
    w.transform &&
      ((w.transformBox = (g == null ? void 0 : g.transformBox) ?? 'fill-box'),
      delete y.transformBox));
  for (const A of tT) y[A] !== void 0 && ((w[A] = y[A]), delete y[A]);
  (l !== void 0 && (y.x = l),
    o !== void 0 && (y.y = o),
    u !== void 0 && (y.scale = u),
    c !== void 0 && W5(y, c, m, d, !1));
}
const E1 = new Set([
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
  C1 = (i) => typeof i == 'string' && i.toLowerCase() === 'svg';
function eT(i, l, o, u) {
  N1(i, l, void 0, u);
  for (const c in l.attrs) i.setAttribute(E1.has(c) ? c : th(c), l.attrs[c]);
}
function M1(i, l, o) {
  const u = uh(i, l, o);
  for (const c in i)
    if (Se(i[c]) || Se(l[c])) {
      const m = Nl.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      u[m] = i[c];
    }
  return u;
}
class nT extends x1 {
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
    if (jl.has(o)) {
      const u = r1(o);
      return (u && u.default) || 0;
    }
    return ((o = E1.has(o) ? o : th(o)), l.getAttribute(o));
  }
  scrapeMotionValuesFromProps(l, o, u) {
    return M1(l, o, u);
  }
  build(l, o, u) {
    A1(l, o, this.isSVGTag, u.transformTemplate, u.style);
  }
  renderInstance(l, o, u, c) {
    eT(l, o, u, c);
  }
  mount(l) {
    ((this.isSVGTag = C1(l.tagName)), super.mount(l));
  }
}
const aT = sh.length;
function D1(i) {
  if (!i) return;
  if (!i.isControllingVariants) {
    const o = i.parent ? D1(i.parent) || {} : {};
    return (i.props.initial !== void 0 && (o.initial = i.props.initial), o);
  }
  const l = {};
  for (let o = 0; o < aT; o++) {
    const u = sh[o],
      c = i.props[u];
    (Bs(c) || c === !1) && (l[u] = c);
  }
  return l;
}
function O1(i, l) {
  if (!Array.isArray(l)) return !1;
  const o = l.length;
  if (o !== i.length) return !1;
  for (let u = 0; u < o; u++) if (l[u] !== i[u]) return !1;
  return !0;
}
const iT = [...lh].reverse(),
  lT = lh.length;
function sT(i) {
  return (l) => Promise.all(l.map(({ animation: o, options: u }) => n5(i, o, u)));
}
function oT(i) {
  let l = sT(i),
    o = Sg(),
    u = !0,
    c = !1;
  const m = (b) => (g, y) => {
    var A;
    const w = Ti(
      i,
      y,
      b === 'exit' ? ((A = i.presenceContext) == null ? void 0 : A.custom) : void 0
    );
    if (w) {
      const { transition: T, transitionEnd: j, ...O } = w;
      g = { ...g, ...O, ...j };
    }
    return g;
  };
  function d(b) {
    l = b(i);
  }
  function p(b) {
    const { props: g } = i,
      y = D1(i.parent) || {},
      w = [],
      A = new Set();
    let T = {},
      j = 1 / 0;
    for (let U = 0; U < lT; U++) {
      const H = iT[U],
        Y = o[H],
        X = g[H] !== void 0 ? g[H] : y[H],
        Q = Bs(X),
        W = H === b ? Y.isActive : null;
      W === !1 && (j = U);
      let G = X === y[H] && X !== g[H] && Q;
      if (
        (G && (u || c) && i.manuallyAnimateOnMount && (G = !1),
        (Y.protectedKeys = { ...T }),
        (!Y.isActive && W === null) || (!X && !Y.prevProp) || Wu(X) || typeof X == 'boolean')
      )
        continue;
      if (H === 'exit' && Y.isActive && W !== !0) {
        Y.prevResolvedValues && (T = { ...T, ...Y.prevResolvedValues });
        continue;
      }
      const k = uT(Y.prevProp, X);
      let $ = k || (H === b && Y.isActive && !G && Q) || (U > j && Q),
        P = !1;
      const it = Array.isArray(X) ? X : [X];
      let dt = it.reduce(m(H), {});
      W === !1 && (dt = {});
      const { prevResolvedValues: yt = {} } = Y,
        St = { ...yt, ...dt },
        gt = (J) => {
          (($ = !0), A.has(J) && ((P = !0), A.delete(J)), (Y.needsAnimating[J] = !0));
          const ct = i.getValue(J);
          ct && (ct.liveStyle = !1);
        };
      for (const J in St) {
        const ct = dt[J],
          rt = yt[J];
        if (T.hasOwnProperty(J)) continue;
        let Rt = !1;
        (Sd(ct) && Sd(rt) ? (Rt = !O1(ct, rt) || k) : (Rt = ct !== rt),
          Rt
            ? ct != null
              ? gt(J)
              : A.add(J)
            : ct !== void 0 && A.has(J)
              ? gt(J)
              : (Y.protectedKeys[J] = !0));
      }
      ((Y.prevProp = X),
        (Y.prevResolvedValues = dt),
        Y.isActive && (T = { ...T, ...dt }),
        (u || c) && i.blockInitialAnimation && ($ = !1));
      const F = G && k;
      $ &&
        (!F || P) &&
        w.push(
          ...it.map((J) => {
            const ct = { type: H };
            if (typeof J == 'string' && (u || c) && !F && i.manuallyAnimateOnMount && i.parent) {
              const { parent: rt } = i,
                Rt = Ti(rt, J);
              if (rt.enteringChildren && Rt) {
                const { delayChildren: lt } = Rt.transition || {};
                ct.delay = t1(rt.enteringChildren, i, lt);
              }
            }
            return { animation: J, options: ct };
          })
        );
    }
    if (A.size) {
      const U = {};
      if (typeof g.initial != 'boolean') {
        const H = Ti(i, Array.isArray(g.initial) ? g.initial[0] : g.initial);
        H && H.transition && (U.transition = H.transition);
      }
      (A.forEach((H) => {
        const Y = i.getBaseTarget(H),
          X = i.getValue(H);
        (X && (X.liveStyle = !0), (U[H] = Y ?? null));
      }),
        w.push({ animation: U }));
    }
    let O = !!w.length;
    return (
      u && (g.initial === !1 || g.initial === g.animate) && !i.manuallyAnimateOnMount && (O = !1),
      (u = !1),
      (c = !1),
      O ? l(w) : Promise.resolve()
    );
  }
  function x(b, g) {
    var w;
    if (o[b].isActive === g) return Promise.resolve();
    ((w = i.variantChildren) == null ||
      w.forEach((A) => {
        var T;
        return (T = A.animationState) == null ? void 0 : T.setActive(b, g);
      }),
      (o[b].isActive = g));
    const y = p(b);
    for (const A in o) o[A].protectedKeys = {};
    return y;
  }
  return {
    animateChanges: p,
    setActive: x,
    setAnimateFunction: d,
    getState: () => o,
    reset: () => {
      ((o = Sg()), (c = !0));
    },
  };
}
function uT(i, l) {
  return typeof l == 'string' ? l !== i : Array.isArray(l) ? !O1(l, i) : !1;
}
function yi(i = !1) {
  return { isActive: i, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function Sg() {
  return {
    animate: yi(!0),
    whileInView: yi(),
    whileHover: yi(),
    whileTap: yi(),
    whileDrag: yi(),
    whileFocus: yi(),
    exit: yi(),
  };
}
function Rd(i, l) {
  ((i.min = l.min), (i.max = l.max));
}
function Nn(i, l) {
  (Rd(i.x, l.x), Rd(i.y, l.y));
}
function Tg(i, l) {
  ((i.translate = l.translate),
    (i.scale = l.scale),
    (i.originPoint = l.originPoint),
    (i.origin = l.origin));
}
const R1 = 1e-4,
  rT = 1 - R1,
  cT = 1 + R1,
  z1 = 0.01,
  fT = 0 - z1,
  dT = 0 + z1;
function He(i) {
  return i.max - i.min;
}
function hT(i, l, o) {
  return Math.abs(i - l) <= o;
}
function Ng(i, l, o, u = 0.5) {
  ((i.origin = u),
    (i.originPoint = Qt(l.min, l.max, i.origin)),
    (i.scale = He(o) / He(l)),
    (i.translate = Qt(o.min, o.max, i.origin) - i.originPoint),
    ((i.scale >= rT && i.scale <= cT) || isNaN(i.scale)) && (i.scale = 1),
    ((i.translate >= fT && i.translate <= dT) || isNaN(i.translate)) && (i.translate = 0));
}
function Rs(i, l, o, u) {
  (Ng(i.x, l.x, o.x, u ? u.originX : void 0), Ng(i.y, l.y, o.y, u ? u.originY : void 0));
}
function jg(i, l, o, u = 0) {
  const c = u ? Qt(o.min, o.max, u) : o.min;
  ((i.min = c + l.min), (i.max = i.min + He(l)));
}
function mT(i, l, o, u) {
  (jg(i.x, l.x, o.x, u == null ? void 0 : u.x), jg(i.y, l.y, o.y, u == null ? void 0 : u.y));
}
function Ag(i, l, o, u = 0) {
  const c = u ? Qt(o.min, o.max, u) : o.min;
  ((i.min = l.min - c), (i.max = i.min + He(l)));
}
function Qu(i, l, o, u) {
  (Ag(i.x, l.x, o.x, u == null ? void 0 : u.x), Ag(i.y, l.y, o.y, u == null ? void 0 : u.y));
}
function Eg(i, l, o, u, c) {
  return ((i -= l), (i = Xu(i, 1 / o, u)), c !== void 0 && (i = Xu(i, 1 / c, u)), i);
}
function pT(i, l = 0, o = 1, u = 0.5, c, m = i, d = i) {
  if (
    (qn.test(l) && ((l = parseFloat(l)), (l = Qt(d.min, d.max, l / 100) - d.min)),
    typeof l != 'number')
  )
    return;
  let p = Qt(m.min, m.max, u);
  (i === m && (p -= l), (i.min = Eg(i.min, l, o, p, c)), (i.max = Eg(i.max, l, o, p, c)));
}
function Cg(i, l, [o, u, c], m, d) {
  pT(i, l[o], l[u], l[c], l.scale, m, d);
}
const yT = ['x', 'scaleX', 'originX'],
  gT = ['y', 'scaleY', 'originY'];
function Mg(i, l, o, u) {
  (Cg(i.x, l, yT, o ? o.x : void 0, u ? u.x : void 0),
    Cg(i.y, l, gT, o ? o.y : void 0, u ? u.y : void 0));
}
function Dg(i) {
  return i.translate === 0 && i.scale === 1;
}
function _1(i) {
  return Dg(i.x) && Dg(i.y);
}
function Og(i, l) {
  return i.min === l.min && i.max === l.max;
}
function vT(i, l) {
  return Og(i.x, l.x) && Og(i.y, l.y);
}
function Rg(i, l) {
  return Math.round(i.min) === Math.round(l.min) && Math.round(i.max) === Math.round(l.max);
}
function V1(i, l) {
  return Rg(i.x, l.x) && Rg(i.y, l.y);
}
function zg(i) {
  return He(i.x) / He(i.y);
}
function _g(i, l) {
  return i.translate === l.translate && i.scale === l.scale && i.originPoint === l.originPoint;
}
function Hn(i) {
  return [i('x'), i('y')];
}
function xT(i, l, o) {
  let u = '';
  const c = i.x.translate / l.x,
    m = i.y.translate / l.y,
    d = (o == null ? void 0 : o.z) || 0;
  if (
    ((c || m || d) && (u = `translate3d(${c}px, ${m}px, ${d}px) `),
    (l.x !== 1 || l.y !== 1) && (u += `scale(${1 / l.x}, ${1 / l.y}) `),
    o)
  ) {
    const {
      transformPerspective: b,
      rotate: g,
      pathRotation: y,
      rotateX: w,
      rotateY: A,
      skewX: T,
      skewY: j,
    } = o;
    (b && (u = `perspective(${b}px) ${u}`),
      g && (u += `rotate(${g}deg) `),
      y && (u += `rotate(${y}deg) `),
      w && (u += `rotateX(${w}deg) `),
      A && (u += `rotateY(${A}deg) `),
      T && (u += `skewX(${T}deg) `),
      j && (u += `skewY(${j}deg) `));
  }
  const p = i.x.scale * l.x,
    x = i.y.scale * l.y;
  return ((p !== 1 || x !== 1) && (u += `scale(${p}, ${x})`), u || 'none');
}
const bT = eh.length,
  Vg = (i) => (typeof i == 'string' ? parseFloat(i) : i),
  Ug = (i) => typeof i == 'number' || at.test(i);
function wT(i, l, o, u, c, m) {
  c
    ? ((i.opacity = Qt(0, o.opacity ?? 1, ST(u))), (i.opacityExit = Qt(l.opacity ?? 1, 0, TT(u))))
    : m && (i.opacity = Qt(l.opacity ?? 1, o.opacity ?? 1, u));
  for (let d = 0; d < bT; d++) {
    const p = eh[d];
    let x = Lg(l, p),
      b = Lg(o, p);
    if (x === void 0 && b === void 0) continue;
    (x || (x = 0),
      b || (b = 0),
      x === 0 || b === 0 || Ug(x) === Ug(b)
        ? ((i[p] = Math.max(Qt(Vg(x), Vg(b), u), 0)), (qn.test(b) || qn.test(x)) && (i[p] += '%'))
        : (i[p] = b));
  }
  (l.rotate || o.rotate) && (i.rotate = Qt(l.rotate || 0, o.rotate || 0, u));
}
function Lg(i, l) {
  return i[l] !== void 0 ? i[l] : i.borderRadius;
}
const ST = U1(0, 0.5, Ev),
  TT = U1(0.5, 0.95, yn);
function U1(i, l, o) {
  return (u) => (u < i ? 0 : u > l ? 1 : o(Us(i, l, u)));
}
function NT(i, l, o) {
  const u = Se(i) ? i : Ni(i);
  return (u.start(Id('', u, l, o)), u.animation);
}
function Hs(i, l, o, u = { passive: !0 }) {
  return (i.addEventListener(l, o, u), () => i.removeEventListener(l, o, u));
}
const jT = (i, l) => i.depth - l.depth;
class AT {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (kd(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (Lu(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(jT), (this.isDirty = !1), this.children.forEach(l));
  }
}
function ET(i, l) {
  const o = Be.now(),
    u = ({ timestamp: c }) => {
      const m = c - o;
      m >= l && (ra(u), i(m - l));
    };
  return (Zt.setup(u, !0), () => ra(u));
}
function Vu(i) {
  return Se(i) ? i.get() : i;
}
class CT {
  constructor() {
    this.members = [];
  }
  add(l) {
    kd(this.members, l);
    for (let o = this.members.length - 1; o >= 0; o--) {
      const u = this.members[o];
      if (u === l || u === this.lead || u === this.prevLead) continue;
      const c = u.instance;
      (!c || c.isConnected === !1) && !u.snapshot && (Lu(this.members, u), u.unmount());
    }
    l.scheduleRender();
  }
  remove(l) {
    if ((Lu(this.members, l), l === this.prevLead && (this.prevLead = void 0), l === this.lead)) {
      const o = this.members[this.members.length - 1];
      o && this.promote(o);
    }
  }
  relegate(l) {
    var o;
    for (let u = this.members.indexOf(l) - 1; u >= 0; u--) {
      const c = this.members[u];
      if (c.isPresent !== !1 && ((o = c.instance) == null ? void 0 : o.isConnected) !== !1)
        return (this.promote(c), !0);
    }
    return !1;
  }
  promote(l, o) {
    var c;
    const u = this.lead;
    if (l !== u && ((this.prevLead = u), (this.lead = l), l.show(), u)) {
      (u.updateSnapshot(), l.scheduleRender());
      const { layoutDependency: m } = u.options,
        { layoutDependency: d } = l.options;
      ((m === void 0 || m !== d) &&
        ((l.resumeFrom = u),
        o && (u.preserveOpacity = !0),
        u.snapshot &&
          ((l.snapshot = u.snapshot),
          (l.snapshot.latestValues = u.animationValues || u.latestValues)),
        (c = l.root) != null && c.isUpdating && (l.isLayoutDirty = !0)),
        l.options.crossfade === !1 && u.hide());
    }
  }
  exitAnimationComplete() {
    this.members.forEach((l) => {
      var o, u, c, m, d;
      ((u = (o = l.options).onExitComplete) == null || u.call(o),
        (d = (c = l.resumingFrom) == null ? void 0 : (m = c.options).onExitComplete) == null ||
          d.call(m));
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
const Uu = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 },
  $f = ['', 'X', 'Y', 'Z'],
  MT = 1e3;
let DT = 0;
function If(i, l, o, u) {
  const { latestValues: c } = l;
  c[i] && ((o[i] = c[i]), l.setStaticValue(i, 0), u && (u[i] = 0));
}
function L1(i) {
  if (((i.hasCheckedOptimisedAppear = !0), i.root === i)) return;
  const { visualElement: l } = i.options;
  if (!l) return;
  const o = l1(l);
  if (window.MotionHasOptimisedAnimation(o, 'transform')) {
    const { layout: c, layoutId: m } = i.options;
    window.MotionCancelOptimisedAnimation(o, 'transform', Zt, !(c || m));
  }
  const { parent: u } = i;
  u && !u.hasCheckedOptimisedAppear && L1(u);
}
function B1({
  attachResizeListener: i,
  defaultParent: l,
  measureScroll: o,
  checkIsScrollRoot: u,
  resetTransform: c,
}) {
  return class {
    constructor(d = {}, p = l == null ? void 0 : l()) {
      ((this.id = DT++),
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
            this.nodes.forEach(zT),
            this.nodes.forEach(HT),
            this.nodes.forEach(kT),
            this.nodes.forEach(_T));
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
      for (let x = 0; x < this.path.length; x++) this.path[x].shouldResetTransform = !0;
      this.root === this && (this.nodes = new AT());
    }
    addEventListener(d, p) {
      return (
        this.eventHandlers.has(d) || this.eventHandlers.set(d, new qd()),
        this.eventHandlers.get(d).add(p)
      );
    }
    notifyListeners(d, ...p) {
      const x = this.eventHandlers.get(d);
      x && x.notify(...p);
    }
    hasListeners(d) {
      return this.eventHandlers.has(d);
    }
    mount(d) {
      if (this.instance) return;
      ((this.isSVG = ih(d) && !O5(d)), (this.instance = d));
      const { layoutId: p, layout: x, visualElement: b } = this.options;
      if (
        (b && !b.current && b.mount(d),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        this.root.hasTreeAnimated && (x || p) && (this.isLayoutDirty = !0),
        i)
      ) {
        let g,
          y = 0;
        const w = () => (this.root.updateBlockedByResize = !1);
        (Zt.read(() => {
          y = window.innerWidth;
        }),
          i(d, () => {
            const A = window.innerWidth;
            A !== y &&
              ((y = A),
              (this.root.updateBlockedByResize = !0),
              g && g(),
              (g = ET(w, 250)),
              Uu.hasAnimatedSinceResize &&
                ((Uu.hasAnimatedSinceResize = !1), this.nodes.forEach(kg)));
          }));
      }
      (p && this.root.registerSharedNode(p, this),
        this.options.animate !== !1 &&
          b &&
          (p || x) &&
          this.addEventListener(
            'didUpdate',
            ({ delta: g, hasLayoutChanged: y, hasRelativeLayoutChanged: w, layout: A }) => {
              if (this.isTreeAnimationBlocked()) {
                ((this.target = void 0), (this.relativeTarget = void 0));
                return;
              }
              const T = this.options.transition || b.getDefaultTransition() || QT,
                { onLayoutAnimationStart: j, onLayoutAnimationComplete: O } = b.getProps(),
                U = !this.targetLayout || !V1(this.targetLayout, A),
                H = !y && w;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                H ||
                (y && (U || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const Y = { ...$d(T, 'layout'), onPlay: j, onComplete: O };
                ((b.shouldReduceMotion || this.options.layoutRoot) &&
                  ((Y.delay = 0), (Y.type = !1)),
                  this.startAnimation(Y),
                  this.setAnimationOrigin(g, H, Y.path));
              } else
                (y || kg(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete());
              this.targetLayout = A;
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
        ra(this.updateProjection));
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
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(qT), this.animationId++);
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
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && L1(this),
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
      const { layoutId: p, layout: x } = this.options;
      if (p === void 0 && !x) return;
      const b = this.getTransformTemplate();
      ((this.prevTransformTemplateValue = b ? b(this.latestValues, '') : void 0),
        this.updateSnapshot(),
        d && this.notifyListeners('willUpdate'));
    }
    update() {
      if (((this.updateScheduled = !1), this.isUpdateBlocked())) {
        const x = this.updateBlockedByResize;
        (this.unblockUpdate(),
          (this.updateBlockedByResize = !1),
          this.clearAllSnapshots(),
          x && this.nodes.forEach(UT),
          this.nodes.forEach(Bg));
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Hg);
        return;
      }
      ((this.animationCommitId = this.animationId),
        this.isUpdating
          ? ((this.isUpdating = !1),
            this.nodes.forEach(LT),
            this.nodes.forEach(BT),
            this.nodes.forEach(OT),
            this.nodes.forEach(RT))
          : this.nodes.forEach(Hg),
        this.clearAllSnapshots());
      const p = Be.now();
      ((De.delta = Yn(0, 1e3 / 60, p - De.timestamp)),
        (De.timestamp = p),
        (De.isProcessing = !0),
        Gf.update.process(De),
        Gf.preRender.process(De),
        Gf.render.process(De),
        (De.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), nh.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(VT), this.sharedNodes.forEach(YT));
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled ||
        ((this.projectionUpdateScheduled = !0), Zt.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Zt.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot ||
        !this.instance ||
        ((this.snapshot = this.measure()),
        this.snapshot &&
          !He(this.snapshot.measuredBox.x) &&
          !He(this.snapshot.measuredBox.y) &&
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
        for (let x = 0; x < this.path.length; x++) this.path[x].updateScroll();
      const d = this.layout;
      ((this.layout = this.measure(!1)),
        this.layoutVersion++,
        this.layoutCorrected || (this.layoutCorrected = me()),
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
        const x = u(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: d,
          isRoot: x,
          offset: o(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : x,
        };
      }
    }
    resetTransform() {
      if (!c) return;
      const d = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout,
        p = this.projectionDelta && !_1(this.projectionDelta),
        x = this.getTransformTemplate(),
        b = x ? x(this.latestValues, '') : void 0,
        g = b !== this.prevTransformTemplateValue;
      d &&
        this.instance &&
        (p || vi(this.latestValues) || g) &&
        (c(this.instance, b), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(d = !0) {
      const p = this.measurePageBox();
      let x = this.removeElementScroll(p);
      return (
        d && (x = this.removeTransform(x)),
        ZT(x),
        {
          animationId: this.root.animationId,
          measuredBox: p,
          layoutBox: x,
          latestValues: {},
          source: this.id,
        }
      );
    }
    measurePageBox() {
      var b;
      const { visualElement: d } = this.options;
      if (!d) return me();
      const p = d.measureViewportBox();
      if (!(((b = this.scroll) == null ? void 0 : b.wasRoot) || this.path.some(KT))) {
        const { scroll: g } = this.root;
        g && (kn(p.x, g.offset.x), kn(p.y, g.offset.y));
      }
      return p;
    }
    removeElementScroll(d) {
      var x;
      const p = me();
      if ((Nn(p, d), (x = this.scroll) != null && x.wasRoot)) return p;
      for (let b = 0; b < this.path.length; b++) {
        const g = this.path[b],
          { scroll: y, options: w } = g;
        g !== this.root &&
          y &&
          w.layoutScroll &&
          (y.wasRoot && Nn(p, d), kn(p.x, y.offset.x), kn(p.y, y.offset.y));
      }
      return p;
    }
    applyTransform(d, p = !1, x) {
      var g, y;
      const b = x || me();
      Nn(b, d);
      for (let w = 0; w < this.path.length; w++) {
        const A = this.path[w];
        (!p &&
          A.options.layoutScroll &&
          A.scroll &&
          A !== A.root &&
          (kn(b.x, -A.scroll.offset.x), kn(b.y, -A.scroll.offset.y)),
          vi(A.latestValues) &&
            _u(b, A.latestValues, (g = A.layout) == null ? void 0 : g.layoutBox));
      }
      return (
        vi(this.latestValues) &&
          _u(b, this.latestValues, (y = this.layout) == null ? void 0 : y.layoutBox),
        b
      );
    }
    removeTransform(d) {
      var x;
      const p = me();
      Nn(p, d);
      for (let b = 0; b < this.path.length; b++) {
        const g = this.path[b];
        if (!vi(g.latestValues)) continue;
        let y;
        (g.instance &&
          (Md(g.latestValues) && g.updateSnapshot(), (y = me()), Nn(y, g.measurePageBox())),
          Mg(p, g.latestValues, (x = g.snapshot) == null ? void 0 : x.layoutBox, y));
      }
      return (vi(this.latestValues) && Mg(p, this.latestValues), p);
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
        this.relativeParent.resolvedRelativeTargetAt !== De.timestamp &&
        this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(d = !1) {
      var A;
      const p = this.getLead();
      (this.isProjectionDirty || (this.isProjectionDirty = p.isProjectionDirty),
        this.isTransformDirty || (this.isTransformDirty = p.isTransformDirty),
        this.isSharedProjectionDirty || (this.isSharedProjectionDirty = p.isSharedProjectionDirty));
      const x = !!this.resumingFrom || this !== p;
      if (!(
        d ||
        (x && this.isSharedProjectionDirty) ||
        this.isProjectionDirty ||
        ((A = this.parent) != null && A.isProjectionDirty) ||
        this.attemptToResolveRelativeTarget ||
        this.root.updateBlockedByResize
      ))
        return;
      const { layout: g, layoutId: y } = this.options;
      if (!this.layout || !(g || y)) return;
      this.resolvedRelativeTargetAt = De.timestamp;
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
              mT(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : Nn(this.target, this.layout.layoutBox),
                S1(this.target, this.targetDelta))
              : Nn(this.target, this.layout.layoutBox),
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
      if (!(!this.parent || Md(this.parent.latestValues) || w1(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!(
        (this.relativeTarget || this.targetDelta || this.options.layoutRoot) &&
        this.layout
      );
    }
    createRelativeTarget(d, p, x) {
      ((this.relativeParent = d),
        (this.linkedParentVersion = d.layoutVersion),
        this.forceRelativeParentToResolveTarget(),
        (this.relativeTarget = me()),
        (this.relativeTargetOrigin = me()),
        Qu(this.relativeTargetOrigin, p, x, this.options.layoutAnchor || void 0),
        Nn(this.relativeTarget, this.relativeTargetOrigin));
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var T;
      const d = this.getLead(),
        p = !!this.resumingFrom || this !== d;
      let x = !0;
      if (
        ((this.isProjectionDirty || ((T = this.parent) != null && T.isProjectionDirty)) && (x = !1),
        p && (this.isSharedProjectionDirty || this.isTransformDirty) && (x = !1),
        this.resolvedRelativeTargetAt === De.timestamp && (x = !1),
        x)
      )
        return;
      const { layout: b, layoutId: g } = this.options;
      if (
        ((this.isTreeAnimating = !!(
          (this.parent && this.parent.isTreeAnimating) ||
          this.currentAnimation ||
          this.pendingAnimation
        )),
        this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0),
        !this.layout || !(b || g))
      )
        return;
      Nn(this.layoutCorrected, this.layout.layoutBox);
      const y = this.treeScale.x,
        w = this.treeScale.y;
      (G5(this.layoutCorrected, this.treeScale, this.path, p),
        d.layout &&
          !d.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((d.target = d.layout.layoutBox), (d.targetWithTransforms = me())));
      const { target: A } = d;
      if (!A) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      (!this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (Tg(this.prevProjectionDelta.x, this.projectionDelta.x),
          Tg(this.prevProjectionDelta.y, this.projectionDelta.y)),
        Rs(this.projectionDelta, this.layoutCorrected, A, this.latestValues),
        (this.treeScale.x !== y ||
          this.treeScale.y !== w ||
          !_g(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !_g(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners('projectionUpdate', A)));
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
        const x = this.getStack();
        x && x.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      ((this.prevProjectionDelta = wl()),
        (this.projectionDelta = wl()),
        (this.projectionDeltaWithTransform = wl()));
    }
    setAnimationOrigin(d, p = !1, x) {
      const b = this.snapshot,
        g = b ? b.latestValues : {},
        y = { ...this.latestValues },
        w = wl();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !p));
      const A = me(),
        T = b ? b.source : void 0,
        j = this.layout ? this.layout.source : void 0,
        O = T !== j,
        U = this.getStack(),
        H = !U || U.members.length <= 1,
        Y = !!(O && !H && this.options.crossfade === !0 && !this.path.some(XT));
      this.animationProgress = 0;
      let X;
      const Q = x == null ? void 0 : x.interpolateProjection(d);
      ((this.mixTargetDelta = (W) => {
        const G = W / 1e3,
          k = Q == null ? void 0 : Q(G);
        (k
          ? ((w.x.translate = k.x),
            (w.x.scale = Qt(d.x.scale, 1, G)),
            (w.x.origin = d.x.origin),
            (w.x.originPoint = d.x.originPoint),
            (w.y.translate = k.y),
            (w.y.scale = Qt(d.y.scale, 1, G)),
            (w.y.origin = d.y.origin),
            (w.y.originPoint = d.y.originPoint))
          : (qg(w.x, d.x, G), qg(w.y, d.y, G)),
          this.setTargetDelta(w),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (Qu(
              A,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            GT(this.relativeTarget, this.relativeTargetOrigin, A, G),
            X && vT(this.relativeTarget, X) && (this.isProjectionDirty = !1),
            X || (X = me()),
            Nn(X, this.relativeTarget)),
          O && ((this.animationValues = y), wT(y, g, this.latestValues, G, Y, H)),
          k &&
            k.rotate !== void 0 &&
            (this.animationValues || (this.animationValues = y),
            (this.animationValues.pathRotation = k.rotate)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = G));
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0));
    }
    startAnimation(d) {
      var p, x, b;
      (this.notifyListeners('animationStart'),
        (p = this.currentAnimation) == null || p.stop(),
        (b = (x = this.resumingFrom) == null ? void 0 : x.currentAnimation) == null || b.stop(),
        this.pendingAnimation && (ra(this.pendingAnimation), (this.pendingAnimation = void 0)),
        (this.pendingAnimation = Zt.update(() => {
          ((Uu.hasAnimatedSinceResize = !0),
            this.motionValue || (this.motionValue = Ni(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = NT(this.motionValue, [0, 1e3], {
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
        (this.mixTargetDelta && this.mixTargetDelta(MT), this.currentAnimation.stop()),
        this.completeAnimation());
    }
    applyTransformsToTarget() {
      const d = this.getLead();
      let { targetWithTransforms: p, target: x, layout: b, latestValues: g } = d;
      if (!(!p || !x || !b)) {
        if (
          this !== d &&
          this.layout &&
          b &&
          H1(this.options.animationType, this.layout.layoutBox, b.layoutBox)
        ) {
          x = this.target || me();
          const y = He(this.layout.layoutBox.x);
          ((x.x.min = d.target.x.min), (x.x.max = x.x.min + y));
          const w = He(this.layout.layoutBox.y);
          ((x.y.min = d.target.y.min), (x.y.max = x.y.min + w));
        }
        (Nn(p, x), _u(p, g), Rs(this.projectionDeltaWithTransform, this.layoutCorrected, p, g));
      }
    }
    registerSharedNode(d, p) {
      (this.sharedNodes.has(d) || this.sharedNodes.set(d, new CT()),
        this.sharedNodes.get(d).add(p));
      const b = p.options.initialPromotionConfig;
      p.promote({
        transition: b ? b.transition : void 0,
        preserveFollowOpacity:
          b && b.shouldPreserveFollowOpacity ? b.shouldPreserveFollowOpacity(p) : void 0,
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
    promote({ needsReset: d, transition: p, preserveFollowOpacity: x } = {}) {
      const b = this.getStack();
      (b && b.promote(this, x),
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
      const { latestValues: x } = d;
      if (
        ((x.z || x.rotate || x.rotateX || x.rotateY || x.rotateZ || x.skewX || x.skewY) && (p = !0),
        !p)
      )
        return;
      const b = {};
      x.z && If('z', d, b, this.animationValues);
      for (let g = 0; g < $f.length; g++)
        (If(`rotate${$f[g]}`, d, b, this.animationValues),
          If(`skew${$f[g]}`, d, b, this.animationValues));
      d.render();
      for (const g in b)
        (d.setStaticValue(g, b[g]), this.animationValues && (this.animationValues[g] = b[g]));
      d.scheduleRender();
    }
    applyProjectionStyles(d, p) {
      if (!this.instance || this.isSVG) return;
      if (!this.isVisible) {
        d.visibility = 'hidden';
        return;
      }
      const x = this.getTransformTemplate();
      if (this.needsReset) {
        ((this.needsReset = !1),
          (d.visibility = ''),
          (d.opacity = ''),
          (d.pointerEvents = Vu(p == null ? void 0 : p.pointerEvents) || ''),
          (d.transform = x ? x(this.latestValues, '') : 'none'));
        return;
      }
      const b = this.getLead();
      if (!this.projectionDelta || !this.layout || !b.target) {
        (this.options.layoutId &&
          ((d.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1),
          (d.pointerEvents = Vu(p == null ? void 0 : p.pointerEvents) || '')),
          this.hasProjected &&
            !vi(this.latestValues) &&
            ((d.transform = x ? x({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      d.visibility = '';
      const g = b.animationValues || b.latestValues;
      this.applyTransformsToTarget();
      let y = xT(this.projectionDeltaWithTransform, this.treeScale, g);
      (x && (y = x(g, y)), (d.transform = y));
      const { x: w, y: A } = this.projectionDelta;
      ((d.transformOrigin = `${w.origin * 100}% ${A.origin * 100}% 0`),
        b.animationValues
          ? (d.opacity =
              b === this
                ? (g.opacity ?? this.latestValues.opacity ?? 1)
                : this.preserveOpacity
                  ? this.latestValues.opacity
                  : g.opacityExit)
          : (d.opacity =
              b === this
                ? g.opacity !== void 0
                  ? g.opacity
                  : ''
                : g.opacityExit !== void 0
                  ? g.opacityExit
                  : 0));
      for (const T in Od) {
        if (g[T] === void 0) continue;
        const { correct: j, applyTo: O, isCSSVariable: U } = Od[T],
          H = y === 'none' ? g[T] : j(g[T], b);
        if (O) {
          const Y = O.length;
          for (let X = 0; X < Y; X++) d[O[X]] = H;
        } else U ? (this.options.visualElement.renderState.vars[T] = H) : (d[T] = H);
      }
      this.options.layoutId &&
        (d.pointerEvents = b === this ? Vu(p == null ? void 0 : p.pointerEvents) || '' : 'none');
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      (this.root.nodes.forEach((d) => {
        var p;
        return (p = d.currentAnimation) == null ? void 0 : p.stop();
      }),
        this.root.nodes.forEach(Bg),
        this.root.sharedNodes.clear());
    }
  };
}
function OT(i) {
  i.updateLayout();
}
function RT(i) {
  var o;
  const l = ((o = i.resumeFrom) == null ? void 0 : o.snapshot) || i.snapshot;
  if (i.isLead() && i.layout && l && i.hasListeners('didUpdate')) {
    const { layoutBox: u, measuredBox: c } = i.layout,
      { animationType: m } = i.options,
      d = l.source !== i.layout.source;
    if (m === 'size')
      Hn((y) => {
        const w = d ? l.measuredBox[y] : l.layoutBox[y],
          A = He(w);
        ((w.min = u[y].min), (w.max = w.min + A));
      });
    else if (m === 'x' || m === 'y') {
      const y = m === 'x' ? 'y' : 'x';
      Rd(d ? l.measuredBox[y] : l.layoutBox[y], u[y]);
    } else
      H1(m, l.layoutBox, u) &&
        Hn((y) => {
          const w = d ? l.measuredBox[y] : l.layoutBox[y],
            A = He(u[y]);
          ((w.max = w.min + A),
            i.relativeTarget &&
              !i.currentAnimation &&
              ((i.isProjectionDirty = !0),
              (i.relativeTarget[y].max = i.relativeTarget[y].min + A)));
        });
    const p = wl();
    Rs(p, u, l.layoutBox);
    const x = wl();
    d ? Rs(x, i.applyTransform(c, !0), l.measuredBox) : Rs(x, u, l.layoutBox);
    const b = !_1(p);
    let g = !1;
    if (!i.resumeFrom) {
      const y = i.getClosestProjectingParent();
      if (y && !y.resumeFrom) {
        const { snapshot: w, layout: A } = y;
        if (w && A) {
          const T = i.options.layoutAnchor || void 0,
            j = me();
          Qu(j, l.layoutBox, w.layoutBox, T);
          const O = me();
          (Qu(O, u, A.layoutBox, T),
            V1(j, O) || (g = !0),
            y.options.layoutRoot &&
              ((i.relativeTarget = O), (i.relativeTargetOrigin = j), (i.relativeParent = y)));
        }
      }
    }
    i.notifyListeners('didUpdate', {
      layout: u,
      snapshot: l,
      delta: x,
      layoutDelta: p,
      hasLayoutChanged: b,
      hasRelativeLayoutChanged: g,
    });
  } else if (i.isLead()) {
    const { onExitComplete: u } = i.options;
    u && u();
  }
  i.options.transition = void 0;
}
function zT(i) {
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
function _T(i) {
  i.isProjectionDirty = i.isSharedProjectionDirty = i.isTransformDirty = !1;
}
function VT(i) {
  i.clearSnapshot();
}
function Bg(i) {
  i.clearMeasurements();
}
function UT(i) {
  ((i.isLayoutDirty = !0), i.updateLayout());
}
function Hg(i) {
  i.isLayoutDirty = !1;
}
function LT(i) {
  i.isAnimationBlocked &&
    i.layout &&
    !i.isLayoutDirty &&
    ((i.snapshot = i.layout), (i.isLayoutDirty = !0));
}
function BT(i) {
  const { visualElement: l } = i.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), i.resetTransform());
}
function kg(i) {
  (i.finishAnimation(),
    (i.targetDelta = i.relativeTarget = i.target = void 0),
    (i.isProjectionDirty = !0));
}
function HT(i) {
  i.resolveTargetDelta();
}
function kT(i) {
  i.calcProjection();
}
function qT(i) {
  i.resetSkewAndRotation();
}
function YT(i) {
  i.removeLeadSnapshot();
}
function qg(i, l, o) {
  ((i.translate = Qt(l.translate, 0, o)),
    (i.scale = Qt(l.scale, 1, o)),
    (i.origin = l.origin),
    (i.originPoint = l.originPoint));
}
function Yg(i, l, o, u) {
  ((i.min = Qt(l.min, o.min, u)), (i.max = Qt(l.max, o.max, u)));
}
function GT(i, l, o, u) {
  (Yg(i.x, l.x, o.x, u), Yg(i.y, l.y, o.y, u));
}
function XT(i) {
  return i.animationValues && i.animationValues.opacityExit !== void 0;
}
const QT = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  Gg = (i) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(i),
  Xg = Gg('applewebkit/') && !Gg('chrome/') ? Math.round : yn;
function Qg(i) {
  ((i.min = Xg(i.min)), (i.max = Xg(i.max)));
}
function ZT(i) {
  (Qg(i.x), Qg(i.y));
}
function H1(i, l, o) {
  return i === 'position' || (i === 'preserve-aspect' && !hT(zg(l), zg(o), 0.2));
}
function KT(i) {
  var l;
  return i !== i.root && ((l = i.scroll) == null ? void 0 : l.wasRoot);
}
const PT = B1({
    attachResizeListener: (i, l) => Hs(i, 'resize', l),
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
  Wf = { current: void 0 },
  k1 = B1({
    measureScroll: (i) => ({ x: i.scrollLeft, y: i.scrollTop }),
    defaultParent: () => {
      if (!Wf.current) {
        const i = new PT({});
        (i.mount(window), i.setOptions({ layoutScroll: !0 }), (Wf.current = i));
      }
      return Wf.current;
    },
    resetTransform: (i, l) => {
      i.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (i) => window.getComputedStyle(i).position === 'fixed',
  }),
  er = z.createContext({ transformPagePoint: (i) => i, isStatic: !1, reducedMotion: 'never' });
function Zg(i, l) {
  if (typeof i == 'function') return i(l);
  i != null && (i.current = l);
}
function JT(...i) {
  return (l) => {
    let o = !1;
    const u = i.map((c) => {
      const m = Zg(c, l);
      return (!o && typeof m == 'function' && (o = !0), m);
    });
    if (o)
      return () => {
        for (let c = 0; c < u.length; c++) {
          const m = u[c];
          typeof m == 'function' ? m() : Zg(i[c], null);
        }
      };
  };
}
function FT(...i) {
  return z.useCallback(JT(...i), i);
}
class $T extends z.Component {
  getSnapshotBeforeUpdate(l) {
    const o = this.props.childRef.current;
    if (Du(o) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const u = o.offsetParent,
        c = (Du(u) && u.offsetWidth) || 0,
        m = (Du(u) && u.offsetHeight) || 0,
        d = getComputedStyle(o),
        p = this.props.sizeRef.current;
      ((p.height = parseFloat(d.height)),
        (p.width = parseFloat(d.width)),
        (p.top = o.offsetTop),
        (p.left = o.offsetLeft),
        (p.right = c - p.width - p.left),
        (p.bottom = m - p.height - p.top),
        (p.direction = d.direction));
    }
    return null;
  }
  componentDidUpdate() {}
  render() {
    return this.props.children;
  }
}
function IT({ children: i, isPresent: l, anchorX: o, anchorY: u, root: c, pop: m }) {
  var w;
  const d = z.useId(),
    p = z.useRef(null),
    x = z.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: b } = z.useContext(er),
    g =
      m !== !1
        ? (((w = i.props) == null ? void 0 : w.ref) ?? (i == null ? void 0 : i.ref))
        : void 0,
    y = FT(p, g);
  return (
    z.useInsertionEffect(() => {
      const { width: A, height: T, top: j, left: O, right: U, bottom: H, direction: Y } = x.current;
      if (l || m === !1 || !p.current || !A || !T) return;
      const X = Y === 'rtl',
        Q = o === 'left' ? (X ? `right: ${U}` : `left: ${O}`) : X ? `left: ${O}` : `right: ${U}`,
        W = u === 'bottom' ? `bottom: ${H}` : `top: ${j}`;
      p.current.dataset.motionPopId = d;
      const G = document.createElement('style');
      b && (G.nonce = b);
      const k = c ?? document.head;
      return (
        k.appendChild(G),
        G.sheet &&
          G.sheet.insertRule(`
          [data-motion-pop-id="${d}"] {
            position: absolute !important;
            width: ${A}px !important;
            height: ${T}px !important;
            ${Q}px !important;
            ${W}px !important;
          }
        `),
        () => {
          var $;
          (($ = p.current) == null || $.removeAttribute('data-motion-pop-id'),
            k.contains(G) && k.removeChild(G));
        }
      );
    }, [l]),
    f.jsx($T, {
      isPresent: l,
      childRef: p,
      sizeRef: x,
      pop: m,
      children: m === !1 ? i : z.cloneElement(i, { ref: y }),
    })
  );
}
const WT = ({
  children: i,
  initial: l,
  isPresent: o,
  onExitComplete: u,
  custom: c,
  presenceAffectsLayout: m,
  mode: d,
  anchorX: p,
  anchorY: x,
  root: b,
}) => {
  const g = Ai(t3),
    y = z.useId(),
    w = z.useRef(o),
    A = z.useRef(u);
  Ju(() => {
    ((w.current = o), (A.current = u));
  });
  let T = !0,
    j = z.useMemo(
      () => (
        (T = !1),
        {
          id: y,
          initial: l,
          isPresent: o,
          custom: c,
          onExitComplete: (O) => {
            g.set(O, !0);
            for (const U of g.values()) if (!U) return;
            u && u();
          },
          register: (O) => (
            g.set(O, !1),
            () => {
              var U;
              (g.delete(O), !w.current && !g.size && ((U = A.current) == null || U.call(A)));
            }
          ),
        }
      ),
      [o, g, u]
    );
  return (
    m && T && (j = { ...j }),
    z.useMemo(() => {
      g.forEach((O, U) => g.set(U, !1));
    }, [o]),
    z.useEffect(() => {
      !o && !g.size && u && u();
    }, [o]),
    (i = f.jsx(IT, {
      pop: d === 'popLayout',
      isPresent: o,
      anchorX: p,
      anchorY: x,
      root: b,
      children: i,
    })),
    f.jsx(Fu.Provider, { value: j, children: i })
  );
};
function t3() {
  return new Map();
}
function q1(i = !0) {
  const l = z.useContext(Fu);
  if (l === null) return [!0, null];
  const { isPresent: o, onExitComplete: u, register: c } = l,
    m = z.useId();
  z.useEffect(() => {
    if (i) return c(m);
  }, [i]);
  const d = z.useCallback(() => i && u && u(m), [m, u, i]);
  return !o && u ? [!1, d] : [!0];
}
const ju = (i) => i.key || '';
function Kg(i) {
  const l = [];
  return (
    z.Children.forEach(i, (o) => {
      z.isValidElement(o) && l.push(o);
    }),
    l
  );
}
const Qs = ({
    children: i,
    custom: l,
    initial: o = !0,
    onExitComplete: u,
    presenceAffectsLayout: c = !0,
    mode: m = 'sync',
    propagate: d = !1,
    anchorX: p = 'left',
    anchorY: x = 'top',
    root: b,
  }) => {
    const [g, y] = q1(d),
      w = z.useMemo(() => Kg(i), [i]),
      A = d && !g ? [] : w.map(ju),
      T = z.useRef(!0),
      j = z.useRef(w),
      O = Ai(() => new Map()),
      U = z.useRef(new Set()),
      [H, Y] = z.useState(w),
      [X, Q] = z.useState(w);
    Ju(() => {
      ((T.current = !1), (j.current = w));
      for (let k = 0; k < X.length; k++) {
        const $ = ju(X[k]);
        A.includes($) ? (O.delete($), U.current.delete($)) : O.get($) !== !0 && O.set($, !1);
      }
    }, [X, A.length, A.join('-')]);
    const W = [];
    if (w !== H) {
      let k = [...w];
      for (let $ = 0; $ < X.length; $++) {
        const P = X[$],
          it = ju(P);
        A.includes(it) || (k.splice($, 0, P), W.push(P));
      }
      return (m === 'wait' && W.length && (k = W), Q(Kg(k)), Y(w), null);
    }
    const { forceRender: G } = z.useContext(Hd);
    return f.jsx(f.Fragment, {
      children: X.map((k) => {
        const $ = ju(k),
          P = d && !g ? !1 : w === X || A.includes($),
          it = () => {
            if (U.current.has($)) return;
            if (O.has($)) (U.current.add($), O.set($, !0));
            else return;
            let dt = !0;
            (O.forEach((yt) => {
              yt || (dt = !1);
            }),
              dt && (G == null || G(), Q(j.current), d && (y == null || y()), u && u()));
          };
        return f.jsx(
          WT,
          {
            isPresent: P,
            initial: !T.current || o ? void 0 : !1,
            custom: l,
            presenceAffectsLayout: c,
            mode: m,
            root: b,
            onExitComplete: P ? void 0 : it,
            anchorX: p,
            anchorY: x,
            children: k,
          },
          $
        );
      }),
    });
  },
  Y1 = z.createContext({ strict: !1 }),
  Pg = {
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
let Jg = !1;
function e3() {
  if (Jg) return;
  const i = {};
  for (const l in Pg) i[l] = { isEnabled: (o) => Pg[l].some((u) => !!o[u]) };
  (v1(i), (Jg = !0));
}
function G1() {
  return (e3(), H5());
}
function n3(i) {
  const l = G1();
  for (const o in i) l[o] = { ...l[o], ...i[o] };
  v1(l);
}
const a3 = new Set([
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
function Zu(i) {
  return (
    i.startsWith('while') ||
    (i.startsWith('drag') && i !== 'draggable') ||
    i.startsWith('layout') ||
    i.startsWith('onTap') ||
    i.startsWith('onPan') ||
    i.startsWith('onLayout') ||
    a3.has(i)
  );
}
let X1 = (i) => !Zu(i);
function i3(i) {
  typeof i == 'function' && (X1 = (l) => (l.startsWith('on') ? !Zu(l) : i(l)));
}
try {
  i3(require('@emotion/is-prop-valid').default);
} catch {}
function l3(i, l, o) {
  const u = {};
  for (const c in i)
    (c === 'values' && typeof i.values == 'object') ||
      Se(i[c]) ||
      ((X1(c) ||
        (o === !0 && Zu(c)) ||
        (!l && !Zu(c)) ||
        (i.draggable && c.startsWith('onDrag'))) &&
        (u[c] = i[c]));
  return u;
}
const nr = z.createContext({});
function s3(i, l) {
  if (tr(i)) {
    const { initial: o, animate: u } = i;
    return { initial: o === !1 || Bs(o) ? o : void 0, animate: Bs(u) ? u : void 0 };
  }
  return i.inherit !== !1 ? l : {};
}
function o3(i) {
  const { initial: l, animate: o } = s3(i, z.useContext(nr));
  return z.useMemo(() => ({ initial: l, animate: o }), [Fg(l), Fg(o)]);
}
function Fg(i) {
  return Array.isArray(i) ? i.join(' ') : i;
}
const rh = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function Q1(i, l, o) {
  for (const u in l) !Se(l[u]) && !j1(u, o) && (i[u] = l[u]);
}
function u3({ transformTemplate: i }, l) {
  return z.useMemo(() => {
    const o = rh();
    return (oh(o, l, i), Object.assign({}, o.vars, o.style));
  }, [l]);
}
function r3(i, l) {
  const o = i.style || {},
    u = {};
  return (Q1(u, o, i), Object.assign(u, u3(i, l)), u);
}
function c3(i, l) {
  const o = {},
    u = r3(i, l);
  return (
    i.drag &&
      i.dragListener !== !1 &&
      ((o.draggable = !1),
      (u.userSelect = u.WebkitUserSelect = u.WebkitTouchCallout = 'none'),
      (u.touchAction = i.drag === !0 ? 'none' : `pan-${i.drag === 'x' ? 'y' : 'x'}`)),
    i.tabIndex === void 0 && (i.onTap || i.onTapStart || i.whileTap) && (o.tabIndex = 0),
    (o.style = u),
    o
  );
}
const Z1 = () => ({ ...rh(), attrs: {} });
function f3(i, l, o, u) {
  const c = z.useMemo(() => {
    const m = Z1();
    return (A1(m, l, C1(u), i.transformTemplate, i.style), { ...m.attrs, style: { ...m.style } });
  }, [l]);
  if (i.style) {
    const m = {};
    (Q1(m, i.style, i), (c.style = { ...m, ...c.style }));
  }
  return c;
}
const d3 = [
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
function ch(i) {
  return typeof i != 'string' || i.includes('-') ? !1 : !!(d3.indexOf(i) > -1 || /[A-Z]/u.test(i));
}
function h3(i, l, o, { latestValues: u }, c, m = !1, d) {
  const x = ((d ?? ch(i)) ? f3 : c3)(l, u, c, i),
    b = l3(l, typeof i == 'string', m),
    g = i !== z.Fragment ? { ...b, ...x, ref: o } : {},
    { children: y } = l,
    w = z.useMemo(() => (Se(y) ? y.get() : y), [y]);
  return z.createElement(i, { ...g, children: w });
}
function m3({ scrapeMotionValuesFromProps: i, createRenderState: l }, o, u, c) {
  return { latestValues: p3(o, u, c, i), renderState: l() };
}
function p3(i, l, o, u) {
  const c = {},
    m = u(i, {});
  for (const w in m) c[w] = Vu(m[w]);
  let { initial: d, animate: p } = i;
  const x = tr(i),
    b = y1(i);
  l &&
    b &&
    !x &&
    i.inherit !== !1 &&
    (d === void 0 && (d = l.initial), p === void 0 && (p = l.animate));
  let g = o ? o.initial === !1 : !1;
  g = g || d === !1;
  const y = g ? p : d;
  if (y && typeof y != 'boolean' && !Wu(y)) {
    const w = Array.isArray(y) ? y : [y];
    for (let A = 0; A < w.length; A++) {
      const T = Wd(i, w[A]);
      if (T) {
        const { transitionEnd: j, transition: O, ...U } = T;
        for (const H in U) {
          let Y = U[H];
          if (Array.isArray(Y)) {
            const X = g ? Y.length - 1 : 0;
            Y = Y[X];
          }
          Y !== null && (c[H] = Y);
        }
        for (const H in j) c[H] = j[H];
      }
    }
  }
  return c;
}
const K1 = (i) => (l, o) => {
    const u = z.useContext(nr),
      c = z.useContext(Fu),
      m = () => m3(i, l, u, c);
    return o ? m() : Ai(m);
  },
  y3 = K1({ scrapeMotionValuesFromProps: uh, createRenderState: rh }),
  g3 = K1({ scrapeMotionValuesFromProps: M1, createRenderState: Z1 }),
  v3 = Symbol.for('motionComponentSymbol');
function x3(i, l, o) {
  const u = z.useRef(o);
  z.useInsertionEffect(() => {
    u.current = o;
  });
  const c = z.useRef(null);
  return z.useCallback(
    (m) => {
      var p;
      (m && ((p = i.onMount) == null || p.call(i, m)), l && (m ? l.mount(m) : l.unmount()));
      const d = u.current;
      if (typeof d == 'function')
        if (m) {
          const x = d(m);
          typeof x == 'function' && (c.current = x);
        } else c.current ? (c.current(), (c.current = null)) : d(m);
      else d && (d.current = m);
    },
    [l]
  );
}
const P1 = z.createContext({});
function vl(i) {
  return i && typeof i == 'object' && Object.prototype.hasOwnProperty.call(i, 'current');
}
function b3(i, l, o, u, c, m) {
  var Y, X;
  const { visualElement: d } = z.useContext(nr),
    p = z.useContext(Y1),
    x = z.useContext(Fu),
    b = z.useContext(er),
    g = b.reducedMotion,
    y = b.skipAnimations,
    w = z.useRef(null),
    A = z.useRef(!1);
  ((u = u || p.renderer),
    !w.current &&
      u &&
      ((w.current = u(i, {
        visualState: l,
        parent: d,
        props: o,
        presenceContext: x,
        blockInitialAnimation: x ? x.initial === !1 : !1,
        reducedMotionConfig: g,
        skipAnimations: y,
        isSVG: m,
      })),
      A.current && w.current && (w.current.manuallyAnimateOnMount = !0)));
  const T = w.current,
    j = z.useContext(P1);
  T && !T.projection && c && (T.type === 'html' || T.type === 'svg') && w3(w.current, o, c, j);
  const O = z.useRef(!1);
  z.useInsertionEffect(() => {
    T && O.current && T.update(o, x);
  });
  const U = o[i1],
    H = z.useRef(
      !!U &&
        typeof window < 'u' &&
        !((Y = window.MotionHandoffIsComplete) != null && Y.call(window, U)) &&
        ((X = window.MotionHasOptimisedAnimation) == null ? void 0 : X.call(window, U))
    );
  return (
    Ju(() => {
      ((A.current = !0),
        T &&
          ((O.current = !0),
          (window.MotionIsMounted = !0),
          T.updateFeatures(),
          T.scheduleRenderMicrotask(),
          H.current && T.animationState && T.animationState.animateChanges()));
    }),
    z.useEffect(() => {
      T &&
        (!H.current && T.animationState && T.animationState.animateChanges(),
        H.current &&
          (queueMicrotask(() => {
            var Q;
            (Q = window.MotionHandoffMarkAsComplete) == null || Q.call(window, U);
          }),
          (H.current = !1)),
        (T.enteringChildren = void 0));
    }),
    T
  );
}
function w3(i, l, o, u) {
  const {
    layoutId: c,
    layout: m,
    drag: d,
    dragConstraints: p,
    layoutScroll: x,
    layoutRoot: b,
    layoutAnchor: g,
    layoutCrossfade: y,
  } = l;
  ((i.projection = new o(i.latestValues, l['data-framer-portal-id'] ? void 0 : J1(i.parent))),
    i.projection.setOptions({
      layoutId: c,
      layout: m,
      alwaysMeasureLayout: !!d || (p && vl(p)),
      visualElement: i,
      animationType: typeof m == 'string' ? m : 'both',
      initialPromotionConfig: u,
      crossfade: y,
      layoutScroll: x,
      layoutRoot: b,
      layoutAnchor: g,
    }));
}
function J1(i) {
  if (i) return i.options.allowProjection !== !1 ? i.projection : J1(i.parent);
}
function td(i, { forwardMotionProps: l = !1, type: o } = {}, u, c) {
  u && n3(u);
  const m = o ? o === 'svg' : ch(i),
    d = m ? g3 : y3;
  function p(b, g) {
    let y;
    const w = { ...z.useContext(er), ...b, layoutId: S3(b) },
      { isStatic: A } = w,
      T = o3(b),
      j = d(b, A);
    if (!A && typeof window < 'u') {
      T3();
      const O = N3(w);
      ((y = O.MeasureLayout), (T.visualElement = b3(i, j, w, c, O.ProjectionNode, m)));
    }
    return f.jsxs(nr.Provider, {
      value: T,
      children: [
        y && T.visualElement ? f.jsx(y, { visualElement: T.visualElement, ...w }) : null,
        h3(i, b, x3(j, T.visualElement, g), j, A, l, m),
      ],
    });
  }
  p.displayName = `motion.${typeof i == 'string' ? i : `create(${i.displayName ?? i.name ?? ''})`}`;
  const x = z.forwardRef(p);
  return ((x[v3] = i), x);
}
function S3({ layoutId: i }) {
  const l = z.useContext(Hd).id;
  return l && i !== void 0 ? l + '-' + i : i;
}
function T3(i, l) {
  z.useContext(Y1).strict;
}
function N3(i) {
  const l = G1(),
    { drag: o, layout: u } = l;
  if (!o && !u) return {};
  const c = { ...o, ...u };
  return {
    MeasureLayout:
      (o != null && o.isEnabled(i)) || (u != null && u.isEnabled(i)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function j3(i, l) {
  if (typeof Proxy > 'u') return td;
  const o = new Map(),
    u = (m, d) => td(m, d, i, l),
    c = (m, d) => u(m, d);
  return new Proxy(c, {
    get: (m, d) => (d === 'create' ? u : (o.has(d) || o.set(d, td(d, void 0, i, l)), o.get(d))),
  });
}
const A3 = (i, l) =>
  (l.isSVG ?? ch(i)) ? new nT(l) : new F5(l, { allowProjection: i !== z.Fragment });
class E3 extends qa {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = oT(l)));
  }
  updateAnimationControlsSubscription() {
    const { animate: l } = this.node.getProps();
    Wu(l) && (this.unmountControls = l.subscribe(this.node));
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
let C3 = 0;
class M3 extends qa {
  constructor() {
    (super(...arguments), (this.id = C3++), (this.isExitComplete = !1));
  }
  update() {
    var m;
    if (!this.node.presenceContext) return;
    const { isPresent: l, onExitComplete: o } = this.node.presenceContext,
      { isPresent: u } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || l === u) return;
    if (l && u === !1) {
      if (this.isExitComplete) {
        const { initial: d, custom: p } = this.node.getProps();
        if (typeof d == 'string' || (typeof d == 'object' && d !== null && !Array.isArray(d))) {
          const x = Ti(this.node, d, p);
          if (x) {
            const { transition: b, transitionEnd: g, ...y } = x;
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
const D3 = { animation: { Feature: E3 }, exit: { Feature: M3 } };
function Zs(i) {
  return { point: { x: i.pageX, y: i.pageY } };
}
const O3 = (i) => (l) => ah(l) && i(l, Zs(l));
function zs(i, l, o, u) {
  return Hs(i, l, O3(o), u);
}
const F1 = ({ current: i }) => (i ? i.ownerDocument.defaultView : null),
  $g = (i, l) => Math.abs(i - l);
function R3(i, l) {
  const o = $g(i.x, l.x),
    u = $g(i.y, l.y);
  return Math.sqrt(o ** 2 + u ** 2);
}
const Ig = new Set(['auto', 'scroll']);
class $1 {
  constructor(
    l,
    o,
    {
      transformPagePoint: u,
      contextWindow: c = window,
      dragSnapToOrigin: m = !1,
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
      (this.onElementScroll = (T) => {
        this.handleScroll(T.target);
      }),
      (this.onWindowScroll = () => {
        this.handleScroll(window);
      }),
      (this.updatePoint = () => {
        if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
        this.lastRawMoveEventInfo &&
          (this.lastMoveEventInfo = Au(this.lastRawMoveEventInfo, this.transformPagePoint));
        const T = ed(this.lastMoveEventInfo, this.history),
          j = this.startEvent !== null,
          O = R3(T.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!j && !O) return;
        const { point: U } = T,
          { timestamp: H } = De;
        this.history.push({ ...U, timestamp: H });
        const { onStart: Y, onMove: X } = this.handlers;
        (j || (Y && Y(this.lastMoveEvent, T), (this.startEvent = this.lastMoveEvent)),
          X && X(this.lastMoveEvent, T));
      }),
      (this.handlePointerMove = (T, j) => {
        ((this.lastMoveEvent = T),
          (this.lastRawMoveEventInfo = j),
          (this.lastMoveEventInfo = Au(j, this.transformPagePoint)),
          Zt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (T, j) => {
        this.end();
        const { onEnd: O, onSessionEnd: U, resumeAnimation: H } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && H && H(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const Y = ed(
          T.type === 'pointercancel' ? this.lastMoveEventInfo : Au(j, this.transformPagePoint),
          this.history
        );
        (this.startEvent && O && O(T, Y), U && U(T, Y));
      }),
      !ah(l))
    )
      return;
    ((this.dragSnapToOrigin = m),
      (this.handlers = o),
      (this.transformPagePoint = u),
      (this.distanceThreshold = d),
      (this.contextWindow = c || window));
    const x = Zs(l),
      b = Au(x, this.transformPagePoint),
      { point: g } = b,
      { timestamp: y } = De;
    this.history = [{ ...g, timestamp: y }];
    const { onSessionStart: w } = o;
    w && w(l, ed(b, this.history));
    const A = { passive: !0, capture: !0 };
    ((this.removeListeners = Ys(
      zs(this.contextWindow, 'pointermove', this.handlePointerMove, A),
      zs(this.contextWindow, 'pointerup', this.handlePointerUp, A),
      zs(this.contextWindow, 'pointercancel', this.handlePointerUp, A)
    )),
      p && this.startScrollTracking(p));
  }
  startScrollTracking(l) {
    let o = l.parentElement;
    for (; o;) {
      const u = getComputedStyle(o);
      ((Ig.has(u.overflowX) || Ig.has(u.overflowY)) &&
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
    const u = l === window,
      c = u ? { x: window.scrollX, y: window.scrollY } : { x: l.scrollLeft, y: l.scrollTop },
      m = { x: c.x - o.x, y: c.y - o.y };
    (m.x === 0 && m.y === 0) ||
      (u
        ? this.lastMoveEventInfo &&
          ((this.lastMoveEventInfo.point.x += m.x), (this.lastMoveEventInfo.point.y += m.y))
        : this.history.length > 0 && ((this.history[0].x -= m.x), (this.history[0].y -= m.y)),
      this.scrollPositions.set(l, c),
      Zt.update(this.updatePoint, !0));
  }
  updateHandlers(l) {
    this.handlers = l;
  }
  end() {
    (this.removeListeners && this.removeListeners(),
      this.removeScrollListeners && this.removeScrollListeners(),
      this.scrollPositions.clear(),
      ra(this.updatePoint));
  }
}
function Au(i, l) {
  return l ? { point: l(i.point) } : i;
}
function Wg(i, l) {
  return { x: i.x - l.x, y: i.y - l.y };
}
function ed({ point: i }, l) {
  return { point: i, delta: Wg(i, I1(l)), offset: Wg(i, z3(l)), velocity: _3(l, 0.1) };
}
function z3(i) {
  return i[0];
}
function I1(i) {
  return i[i.length - 1];
}
function _3(i, l) {
  if (i.length < 2) return { x: 0, y: 0 };
  let o = i.length - 1,
    u = null;
  const c = I1(i);
  for (; o >= 0 && ((u = i[o]), !(c.timestamp - u.timestamp > en(l)));) o--;
  if (!u) return { x: 0, y: 0 };
  u === i[0] && i.length > 2 && c.timestamp - u.timestamp > en(l) * 2 && (u = i[1]);
  const m = pn(c.timestamp - u.timestamp);
  if (m === 0) return { x: 0, y: 0 };
  const d = { x: (c.x - u.x) / m, y: (c.y - u.y) / m };
  return (d.x === 1 / 0 && (d.x = 0), d.y === 1 / 0 && (d.y = 0), d);
}
function V3(i, { min: l, max: o }, u) {
  return (
    l !== void 0 && i < l
      ? (i = u ? Qt(l, i, u.min) : Math.max(i, l))
      : o !== void 0 && i > o && (i = u ? Qt(o, i, u.max) : Math.min(i, o)),
    i
  );
}
function tv(i, l, o) {
  return {
    min: l !== void 0 ? i.min + l : void 0,
    max: o !== void 0 ? i.max + o - (i.max - i.min) : void 0,
  };
}
function U3(i, { top: l, left: o, bottom: u, right: c }) {
  return { x: tv(i.x, o, c), y: tv(i.y, l, u) };
}
function ev(i, l) {
  let o = l.min - i.min,
    u = l.max - i.max;
  return (l.max - l.min < i.max - i.min && ([o, u] = [u, o]), { min: o, max: u });
}
function L3(i, l) {
  return { x: ev(i.x, l.x), y: ev(i.y, l.y) };
}
function B3(i, l) {
  let o = 0.5;
  const u = He(i),
    c = He(l);
  return (
    c > u ? (o = Us(l.min, l.max - u, i.min)) : u > c && (o = Us(i.min, i.max - c, l.min)),
    Yn(0, 1, o)
  );
}
function H3(i, l) {
  const o = {};
  return (
    l.min !== void 0 && (o.min = l.min - i.min),
    l.max !== void 0 && (o.max = l.max - i.min),
    o
  );
}
const zd = 0.35;
function k3(i = zd) {
  return (
    i === !1 ? (i = 0) : i === !0 && (i = zd),
    { x: nv(i, 'left', 'right'), y: nv(i, 'top', 'bottom') }
  );
}
function nv(i, l, o) {
  return { min: av(i, l), max: av(i, o) };
}
function av(i, l) {
  return typeof i == 'number' ? i : i[l] || 0;
}
const q3 = new WeakMap();
class Y3 {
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
  start(l, { snapToCursor: o = !1, distanceThreshold: u } = {}) {
    const { presenceContext: c } = this.visualElement;
    if (c && c.isPresent === !1) return;
    const m = (y) => {
        (o && this.snapToCursor(Zs(y).point), this.stopAnimation());
      },
      d = (y, w) => {
        const { drag: A, dragPropagation: T, onDragStart: j } = this.getProps();
        if (
          A &&
          !T &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = m5(A)),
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
          Hn((U) => {
            let H = this.getAxisMotionValue(U).get() || 0;
            if (qn.test(H)) {
              const { projection: Y } = this.visualElement;
              if (Y && Y.layout) {
                const X = Y.layout.layoutBox[U];
                X && (H = He(X) * (parseFloat(H) / 100));
              }
            }
            this.originPoint[U] = H;
          }),
          j && Zt.update(() => j(y, w), !1, !0),
          Td(this.visualElement, 'transform'));
        const { animationState: O } = this.visualElement;
        O && O.setActive('whileDrag', !0);
      },
      p = (y, w) => {
        ((this.latestPointerEvent = y), (this.latestPanInfo = w));
        const {
          dragPropagation: A,
          dragDirectionLock: T,
          onDirectionLock: j,
          onDrag: O,
        } = this.getProps();
        if (!A && !this.openDragLock) return;
        const { offset: U } = w;
        if (T && this.currentDirection === null) {
          ((this.currentDirection = X3(U)),
            this.currentDirection !== null && j && j(this.currentDirection));
          return;
        }
        (this.updateAxis('x', w.point, U),
          this.updateAxis('y', w.point, U),
          this.visualElement.render(),
          O && Zt.update(() => O(y, w), !1, !0));
      },
      x = (y, w) => {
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
      { dragSnapToOrigin: g } = this.getProps();
    this.panSession = new $1(
      l,
      { onSessionStart: m, onStart: d, onMove: p, onSessionEnd: x, resumeAnimation: b },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: g,
        distanceThreshold: u,
        contextWindow: F1(this.visualElement),
        element: this.visualElement.current,
      }
    );
  }
  stop(l, o) {
    const u = l || this.latestPointerEvent,
      c = o || this.latestPanInfo,
      m = this.isDragging;
    if ((this.cancel(), !m || !c || !u)) return;
    const { velocity: d } = c;
    this.startAnimation(d);
    const { onDragEnd: p } = this.getProps();
    p && Zt.postRender(() => p(u, c));
  }
  cancel() {
    this.isDragging = !1;
    const { projection: l, animationState: o } = this.visualElement;
    (l && (l.isAnimationBlocked = !1), this.endPanSession());
    const { dragPropagation: u } = this.getProps();
    (!u && this.openDragLock && (this.openDragLock(), (this.openDragLock = null)),
      o && o.setActive('whileDrag', !1));
  }
  endPanSession() {
    (this.panSession && this.panSession.end(), (this.panSession = void 0));
  }
  updateAxis(l, o, u) {
    const { drag: c } = this.getProps();
    if (!u || !Eu(l, c, this.currentDirection)) return;
    const m = this.getAxisMotionValue(l);
    let d = this.originPoint[l] + u[l];
    (this.constraints && this.constraints[l] && (d = V3(d, this.constraints[l], this.elastic[l])),
      m.set(d));
  }
  resolveConstraints() {
    var m;
    const { dragConstraints: l, dragElastic: o } = this.getProps(),
      u =
        this.visualElement.projection && !this.visualElement.projection.layout
          ? this.visualElement.projection.measure(!1)
          : (m = this.visualElement.projection) == null
            ? void 0
            : m.layout,
      c = this.constraints;
    (l && vl(l)
      ? this.constraints || (this.constraints = this.resolveRefConstraints())
      : l && u
        ? (this.constraints = U3(u.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = k3(o)),
      c !== this.constraints &&
        !vl(l) &&
        u &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        Hn((d) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(d) &&
            (this.constraints[d] = H3(u.layoutBox[d], this.constraints[d]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: o } = this.getProps();
    if (!l || !vl(l)) return !1;
    const u = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const m = X5(u, c.root, this.visualElement.getTransformPagePoint());
    let d = L3(c.layout.layoutBox, m);
    if (o) {
      const p = o(q5(d));
      ((this.hasMutatedConstraints = !!p), p && (d = b1(p)));
    }
    return d;
  }
  startAnimation(l) {
    const {
        drag: o,
        dragMomentum: u,
        dragElastic: c,
        dragTransition: m,
        dragSnapToOrigin: d,
        onDragTransitionEnd: p,
      } = this.getProps(),
      x = this.constraints || {},
      b = Hn((g) => {
        if (!Eu(g, o, this.currentDirection)) return;
        let y = (x && x[g]) || {};
        (d === !0 || d === g) && (y = { min: 0, max: 0 });
        const w = c ? 200 : 1e6,
          A = c ? 40 : 1e7,
          T = {
            type: 'inertia',
            velocity: u ? l[g] : 0,
            bounceStiffness: w,
            bounceDamping: A,
            timeConstant: 750,
            restDelta: 1,
            restSpeed: 10,
            ...m,
            ...y,
          };
        return this.startAxisValueAnimation(g, T);
      });
    return Promise.all(b).then(p);
  }
  startAxisValueAnimation(l, o) {
    const u = this.getAxisMotionValue(l);
    return (Td(this.visualElement, l), u.start(Id(l, u, 0, o, this.visualElement, !1)));
  }
  stopAnimation() {
    Hn((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const o = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[o];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    Hn((o) => {
      const { drag: u } = this.getProps();
      if (!Eu(o, u, this.currentDirection)) return;
      const { projection: c } = this.visualElement,
        m = this.getAxisMotionValue(o);
      if (c && c.layout) {
        const { min: d, max: p } = c.layout.layoutBox[o],
          x = m.get() || 0;
        m.set(l[o] - Qt(d, p, 0.5) + x);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: l, dragConstraints: o } = this.getProps(),
      { projection: u } = this.visualElement;
    if (!vl(o) || !u || !this.constraints) return;
    this.stopAnimation();
    const c = { x: 0, y: 0 };
    Hn((d) => {
      const p = this.getAxisMotionValue(d);
      if (p && this.constraints !== !1) {
        const x = p.get();
        c[d] = B3({ min: x, max: x }, this.constraints[d]);
      }
    });
    const { transformTemplate: m } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = m ? m({}, '') : 'none'),
      u.root && u.root.updateScroll(),
      u.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      Hn((d) => {
        if (!Eu(d, l, null)) return;
        const p = this.getAxisMotionValue(d),
          { min: x, max: b } = this.constraints[d];
        p.set(Qt(x, b, c[d]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    q3.set(this.visualElement, this);
    const l = this.visualElement.current,
      o = zs(l, 'pointerdown', (b) => {
        const { drag: g, dragListener: y = !0 } = this.getProps(),
          w = b.target,
          A = w !== l && b5(w);
        g && y && !A && this.start(b);
      });
    let u;
    const c = () => {
        const { dragConstraints: b } = this.getProps();
        vl(b) &&
          b.current &&
          ((this.constraints = this.resolveRefConstraints()),
          u || (u = G3(l, b.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: m } = this.visualElement,
      d = m.addEventListener('measure', c);
    (m && !m.layout && (m.root && m.root.updateScroll(), m.updateLayout()), Zt.read(c));
    const p = Hs(window, 'resize', () => this.scalePositionWithinConstraints()),
      x = m.addEventListener('didUpdate', ({ delta: b, hasLayoutChanged: g }) => {
        this.isDragging &&
          g &&
          (Hn((y) => {
            const w = this.getAxisMotionValue(y);
            w && ((this.originPoint[y] += b[y].translate), w.set(w.get() + b[y].translate));
          }),
          this.visualElement.render());
      });
    return () => {
      (p(), o(), d(), x && x(), u && u());
    };
  }
  getProps() {
    const l = this.visualElement.getProps(),
      {
        drag: o = !1,
        dragDirectionLock: u = !1,
        dragPropagation: c = !1,
        dragConstraints: m = !1,
        dragElastic: d = zd,
        dragMomentum: p = !0,
      } = l;
    return {
      ...l,
      drag: o,
      dragDirectionLock: u,
      dragPropagation: c,
      dragConstraints: m,
      dragElastic: d,
      dragMomentum: p,
    };
  }
}
function iv(i) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    i();
  };
}
function G3(i, l, o) {
  const u = fg(i, iv(o)),
    c = fg(l, iv(o));
  return () => {
    (u(), c());
  };
}
function Eu(i, l, o) {
  return (l === !0 || l === i) && (o === null || o === i);
}
function X3(i, l = 10) {
  let o = null;
  return (Math.abs(i.y) > l ? (o = 'y') : Math.abs(i.x) > l && (o = 'x'), o);
}
class Q3 extends qa {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = yn),
      (this.removeListeners = yn),
      (this.controls = new Y3(l)));
  }
  mount() {
    const { dragControls: l } = this.node.getProps();
    (l && (this.removeGroupControls = l.subscribe(this.controls)),
      (this.removeListeners = this.controls.addListeners() || yn));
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
const nd = (i) => (l, o) => {
  i && Zt.update(() => i(l, o), !1, !0);
};
class Z3 extends qa {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = yn));
  }
  onPointerDown(l) {
    this.session = new $1(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: F1(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: o, onPan: u, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: nd(l),
      onStart: nd(o),
      onMove: nd(u),
      onEnd: (m, d) => {
        (delete this.session, c && Zt.postRender(() => c(m, d)));
      },
    };
  }
  mount() {
    this.removePointerDownListener = zs(this.node.current, 'pointerdown', (l) =>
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
let ad = !1;
class K3 extends z.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: u, layoutId: c } = this.props,
      { projection: m } = l;
    (m &&
      (o.group && o.group.add(m),
      u && u.register && c && u.register(m),
      ad && m.root.didUpdate(),
      m.addEventListener('animationComplete', () => {
        this.safeToRemove();
      }),
      m.setOptions({
        ...m.options,
        layoutDependency: this.props.layoutDependency,
        onExitComplete: () => this.safeToRemove(),
      })),
      (Uu.hasEverUpdated = !0));
  }
  getSnapshotBeforeUpdate(l) {
    const { layoutDependency: o, visualElement: u, drag: c, isPresent: m } = this.props,
      { projection: d } = u;
    return (
      d &&
        ((d.isPresent = m),
        l.layoutDependency !== o && d.setOptions({ ...d.options, layoutDependency: o }),
        (ad = !0),
        c || l.layoutDependency !== o || o === void 0 || l.isPresent !== m
          ? d.willUpdate()
          : this.safeToRemove(),
        l.isPresent !== m &&
          (m
            ? d.promote()
            : d.relegate() ||
              Zt.postRender(() => {
                const p = d.getStack();
                (!p || !p.members.length) && this.safeToRemove();
              }))),
      null
    );
  }
  componentDidUpdate() {
    const { visualElement: l, layoutAnchor: o } = this.props,
      { projection: u } = l;
    u &&
      ((u.options.layoutAnchor = o),
      u.root.didUpdate(),
      nh.postRender(() => {
        !u.currentAnimation && u.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: u } = this.props,
      { projection: c } = l;
    ((ad = !0),
      c &&
        (c.scheduleCheckAfterUnmount(),
        o && o.group && o.group.remove(c),
        u && u.deregister && u.deregister(c)));
  }
  safeToRemove() {
    const { safeToRemove: l } = this.props;
    l && l();
  }
  render() {
    return null;
  }
}
function W1(i) {
  const [l, o] = q1(),
    u = z.useContext(Hd);
  return f.jsx(K3, {
    ...i,
    layoutGroup: u,
    switchLayoutGroup: z.useContext(P1),
    isPresent: l,
    safeToRemove: o,
  });
}
const P3 = { pan: { Feature: Z3 }, drag: { Feature: Q3, ProjectionNode: k1, MeasureLayout: W1 } };
function lv(i, l, o) {
  const { props: u } = i;
  i.animationState && u.whileHover && i.animationState.setActive('whileHover', o === 'Start');
  const c = 'onHover' + o,
    m = u[c];
  m && Zt.postRender(() => m(l, Zs(l)));
}
class J3 extends qa {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = y5(l, (o, u) => (lv(this.node, u, 'Start'), (c) => lv(this.node, c, 'End'))));
  }
  unmount() {}
}
class F3 extends qa {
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
    this.unmount = Ys(
      Hs(this.node.current, 'focus', () => this.onFocus()),
      Hs(this.node.current, 'blur', () => this.onBlur())
    );
  }
  unmount() {}
}
function sv(i, l, o) {
  const { props: u } = i;
  if (i.current instanceof HTMLButtonElement && i.current.disabled) return;
  i.animationState && u.whileTap && i.animationState.setActive('whileTap', o === 'Start');
  const c = 'onTap' + (o === 'End' ? '' : o),
    m = u[c];
  m && Zt.postRender(() => m(l, Zs(l)));
}
class $3 extends qa {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: o, propagate: u } = this.node.props;
    this.unmount = S5(
      l,
      (c, m) => (
        sv(this.node, m, 'Start'),
        (d, { success: p }) => sv(this.node, d, p ? 'End' : 'Cancel')
      ),
      { useGlobalTarget: o, stopPropagation: (u == null ? void 0 : u.tap) === !1 }
    );
  }
  unmount() {}
}
const _d = new WeakMap(),
  id = new WeakMap(),
  I3 = (i) => {
    const l = _d.get(i.target);
    l && l(i);
  },
  W3 = (i) => {
    i.forEach(I3);
  };
function tN({ root: i, ...l }) {
  const o = i || document;
  id.has(o) || id.set(o, {});
  const u = id.get(o),
    c = JSON.stringify(l);
  return (u[c] || (u[c] = new IntersectionObserver(W3, { root: i, ...l })), u[c]);
}
function eN(i, l, o) {
  const u = tN(l);
  return (
    _d.set(i, o),
    u.observe(i),
    () => {
      (_d.delete(i), u.unobserve(i));
    }
  );
}
const nN = { some: 0, all: 1 };
class aN extends qa {
  constructor() {
    (super(...arguments), (this.hasEnteredView = !1), (this.isInView = !1));
  }
  startObserver() {
    var x;
    (x = this.stopObserver) == null || x.call(this);
    const { viewport: l = {} } = this.node.getProps(),
      { root: o, margin: u, amount: c = 'some', once: m } = l,
      d = {
        root: o ? o.current : void 0,
        rootMargin: u,
        threshold: typeof c == 'number' ? c : nN[c],
      },
      p = (b) => {
        const { isIntersecting: g } = b;
        if (this.isInView === g || ((this.isInView = g), m && !g && this.hasEnteredView)) return;
        (g && (this.hasEnteredView = !0),
          this.node.animationState && this.node.animationState.setActive('whileInView', g));
        const { onViewportEnter: y, onViewportLeave: w } = this.node.getProps(),
          A = g ? y : w;
        A && A(b);
      };
    this.stopObserver = eN(this.node.current, d, p);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: o } = this.node;
    ['amount', 'margin', 'root'].some(iN(l, o)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function iN({ viewport: i = {} }, { viewport: l = {} } = {}) {
  return (o) => i[o] !== l[o];
}
const lN = {
    inView: { Feature: aN },
    tap: { Feature: $3 },
    focus: { Feature: F3 },
    hover: { Feature: J3 },
  },
  sN = { layout: { ProjectionNode: k1, MeasureLayout: W1 } },
  oN = { ...D3, ...lN, ...P3, ...sN },
  Xt = j3(oN, A3);
function tx(i) {
  const l = Ai(() => Ni(i)),
    { isStatic: o } = z.useContext(er);
  if (o) {
    const [, u] = z.useState(i);
    z.useEffect(() => l.on('change', u), []);
  }
  return l;
}
function ex(i, l) {
  const o = tx(l()),
    u = () => o.set(l());
  return (
    u(),
    Ju(() => {
      const c = () => Zt.preRender(u, !1, !0),
        m = i.map((d) => d.on('change', c));
      return () => {
        (m.forEach((d) => d()), ra(u));
      };
    }),
    o
  );
}
function uN(i) {
  ((Os.current = []), i());
  const l = ex(Os.current, i);
  return ((Os.current = void 0), l);
}
function rN(i, l, o, u) {
  if (typeof i == 'function') return uN(i);
  const m = typeof l == 'function' ? l : R5(l, o, u),
    d = Array.isArray(i) ? ov(i, m) : ov([i], ([x]) => m(x)),
    p = Array.isArray(i) ? void 0 : i.accelerate;
  return (
    p &&
      !p.isTransformed &&
      typeof l != 'function' &&
      Array.isArray(o) &&
      (u == null ? void 0 : u.clamp) !== !1 &&
      (d.accelerate = { ...p, times: l, keyframes: o, isTransformed: !0 }),
    d
  );
}
function ov(i, l) {
  const o = Ai(() => []);
  return ex(i, () => {
    o.length = 0;
    const u = i.length;
    for (let c = 0; c < u; c++) o[c] = i[c].get();
    return l(o);
  });
}
const nx = z.createContext(null);
function cN(i, l, o, u) {
  if (!u) return i;
  const c = i.findIndex((g) => g.value === l);
  if (c === -1) return i;
  const m = u > 0 ? 1 : -1,
    d = i[c + m];
  if (!d) return i;
  const p = i[c],
    x = d.layout,
    b = Qt(x.min, x.max, 0.5);
  return (m === 1 && p.layout.max + o > b) || (m === -1 && p.layout.min + o < b)
    ? fw(i, c, c + m)
    : i;
}
function fN({ children: i, as: l = 'ul', axis: o = 'y', onReorder: u, values: c, ...m }, d) {
  const p = Ai(() => Xt[l]),
    x = [],
    b = z.useRef(!1),
    g = z.useRef(null),
    y = {
      axis: o,
      groupRef: g,
      registerItem: (T, j) => {
        const O = x.findIndex((U) => T === U.value);
        (O !== -1 ? (x[O].layout = j[o]) : x.push({ value: T, layout: j[o] }), x.sort(hN));
      },
      updateOrder: (T, j, O) => {
        if (b.current) return;
        const U = cN(x, T, j, O);
        if (x !== U) {
          b.current = !0;
          const H = [...c];
          for (let Y = 0; Y < U.length; Y++)
            if (x[Y].value !== U[Y].value) {
              const X = c.indexOf(x[Y].value),
                Q = c.indexOf(U[Y].value);
              X !== -1 && Q !== -1 && ([H[X], H[Q]] = [H[Q], H[X]]);
              break;
            }
          u(H);
        }
      },
    };
  z.useEffect(() => {
    b.current = !1;
  });
  const w = (T) => {
      ((g.current = T), typeof d == 'function' ? d(T) : d && (d.current = T));
    },
    A = { overflowAnchor: 'none', ...m.style };
  return f.jsx(p, {
    ...m,
    style: A,
    ref: w,
    ignoreStrict: !0,
    children: f.jsx(nx.Provider, { value: y, children: i }),
  });
}
const dN = z.forwardRef(fN);
function hN(i, l) {
  return i.layout.min - l.layout.min;
}
const Cu = 50,
  uv = 25,
  mN = new Set(['auto', 'scroll']),
  _s = new WeakMap(),
  Vs = new WeakMap();
let Cs = null;
function pN() {
  if (Cs) {
    const i = Vd(Cs, 'y');
    i && (Vs.delete(i), _s.delete(i));
    const l = Vd(Cs, 'x');
    (l && l !== i && (Vs.delete(l), _s.delete(l)), (Cs = null));
  }
}
function yN(i, l) {
  const o = getComputedStyle(i),
    u = l === 'x' ? o.overflowX : o.overflowY,
    c = i === document.body || i === document.documentElement;
  return mN.has(u) || c;
}
function Vd(i, l) {
  let o = i == null ? void 0 : i.parentElement;
  for (; o;) {
    if (yN(o, l)) return o;
    o = o.parentElement;
  }
  return null;
}
function gN(i, l, o) {
  const u = l.getBoundingClientRect(),
    c = o === 'x' ? Math.max(0, u.left) : Math.max(0, u.top),
    m = o === 'x' ? Math.min(window.innerWidth, u.right) : Math.min(window.innerHeight, u.bottom),
    d = i - c,
    p = m - i;
  if (d < Cu) {
    const x = 1 - d / Cu;
    return { amount: -uv * x * x, edge: 'start' };
  } else if (p < Cu) {
    const x = 1 - p / Cu;
    return { amount: uv * x * x, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function vN(i, l, o, u) {
  if (!i) return;
  Cs = i;
  const c = Vd(i, o);
  if (!c) return;
  const m = l - (o === 'x' ? window.scrollX : window.scrollY),
    { amount: d, edge: p } = gN(m, c, o);
  if (p === null) {
    (Vs.delete(c), _s.delete(c));
    return;
  }
  const x = Vs.get(c),
    b = c === document.body || c === document.documentElement;
  if (x !== p) {
    if (!((p === 'start' && u < 0) || (p === 'end' && u > 0))) return;
    Vs.set(c, p);
    const y =
      o === 'x'
        ? c.scrollWidth - (b ? window.innerWidth : c.clientWidth)
        : c.scrollHeight - (b ? window.innerHeight : c.clientHeight);
    _s.set(c, y);
  }
  if (d > 0) {
    const g = _s.get(c);
    if ((o === 'x' ? (b ? window.scrollX : c.scrollLeft) : b ? window.scrollY : c.scrollTop) >= g)
      return;
  }
  o === 'x'
    ? b
      ? window.scrollBy({ left: d })
      : (c.scrollLeft += d)
    : b
      ? window.scrollBy({ top: d })
      : (c.scrollTop += d);
}
function rv(i, l = 0) {
  return Se(i) ? i : tx(l);
}
function xN(
  {
    children: i,
    style: l = {},
    value: o,
    as: u = 'li',
    onDrag: c,
    onDragEnd: m,
    layout: d = !0,
    ...p
  },
  x
) {
  const b = Ai(() => Xt[u]),
    g = z.useContext(nx),
    y = { x: rv(l.x), y: rv(l.y) },
    w = rN([y.x, y.y], ([U, H]) => (U || H ? 1 : 'unset')),
    { axis: A, registerItem: T, updateOrder: j, groupRef: O } = g;
  return f.jsx(b, {
    drag: A,
    ...p,
    dragSnapToOrigin: !0,
    style: { ...l, x: y.x, y: y.y, zIndex: w },
    layout: d,
    onDrag: (U, H) => {
      const { velocity: Y, point: X } = H,
        Q = y[A].get();
      (j(o, Q, Y[A]), vN(O.current, X[A], A, Y[A]), c && c(U, H));
    },
    onDragEnd: (U, H) => {
      (pN(), m && m(U, H));
    },
    onLayoutMeasure: (U) => {
      T(o, U);
    },
    ref: x,
    ignoreStrict: !0,
    children: i,
  });
}
const bN = z.forwardRef(xN);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wN = (i) => i.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  ax = (...i) =>
    i
      .filter((l, o, u) => !!l && l.trim() !== '' && u.indexOf(l) === o)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var SN = {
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
 */ const TN = z.forwardRef(
  (
    {
      color: i = 'currentColor',
      size: l = 24,
      strokeWidth: o = 2,
      absoluteStrokeWidth: u,
      className: c = '',
      children: m,
      iconNode: d,
      ...p
    },
    x
  ) =>
    z.createElement(
      'svg',
      {
        ref: x,
        ...SN,
        width: l,
        height: l,
        stroke: i,
        strokeWidth: u ? (Number(o) * 24) / Number(l) : o,
        className: ax('lucide', c),
        ...p,
      },
      [...d.map(([b, g]) => z.createElement(b, g)), ...(Array.isArray(m) ? m : [m])]
    )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ft = (i, l) => {
  const o = z.forwardRef(({ className: u, ...c }, m) =>
    z.createElement(TN, { ref: m, iconNode: l, className: ax(`lucide-${wN(i)}`, u), ...c })
  );
  return ((o.displayName = `${i}`), o);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const NN = ft('Airplay', [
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
 */ const jN = ft('ArrowDown', [
  ['path', { d: 'M12 5v14', key: 's699le' }],
  ['path', { d: 'm19 12-7 7-7-7', key: '1idqje' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const AN = ft('ArrowLeft', [
  ['path', { d: 'm12 19-7-7 7-7', key: '1l729n' }],
  ['path', { d: 'M19 12H5', key: 'x3x0zl' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const EN = ft('ArrowUp', [
  ['path', { d: 'm5 12 7-7 7 7', key: 'hav0vg' }],
  ['path', { d: 'M12 19V5', key: 'x0mq9r' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const CN = ft('Bell', [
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
 */ const Ha = ft('Cast', [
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
 */ const MN = ft('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const DN = ft('ChevronLeft', [['path', { d: 'm15 18-6-6 6-6', key: '1wnfg3' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ON = ft('ChevronRight', [['path', { d: 'm9 18 6-6-6-6', key: 'mthhwq' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ix = ft('CircleCheck', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const RN = ft('Cookie', [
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
 */ const fh = ft('Copy', [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zN = ft('Database', [
  ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3', key: 'msslwz' }],
  ['path', { d: 'M3 5V19A9 3 0 0 0 21 19V5', key: '1wlel7' }],
  ['path', { d: 'M3 12A9 3 0 0 0 21 12', key: 'mv7ke4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wi = ft('Disc3', [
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
 */ const _N = ft('Download', [
  ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ['polyline', { points: '7 10 12 15 17 10', key: '2ggqvy' }],
  ['line', { x1: '12', x2: '12', y1: '15', y2: '3', key: '1vk2je' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const VN = ft('FolderOpen', [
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
 */ const UN = ft('HardDriveDownload', [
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
 */ const lx = ft('Heart', [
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
 */ const Ud = ft('House', [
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
 */ const LN = ft('KeyRound', [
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
 */ const Ld = ft('Library', [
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
 */ const sx = ft('ListMusic', [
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
 */ const ua = ft('LoaderCircle', [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const BN = ft('LogOut', [
  ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ['polyline', { points: '16 17 21 12 16 7', key: '1gabdz' }],
  ['line', { x1: '21', x2: '9', y1: '12', y2: '12', key: '1uyos4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const HN = ft('Maximize2', [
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
 */ const kN = ft('MicVocal', [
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
 */ const qN = ft('Monitor', [
  ['rect', { width: '20', height: '14', x: '2', y: '3', rx: '2', key: '48i651' }],
  ['line', { x1: '8', x2: '16', y1: '21', y2: '21', key: '1svkeh' }],
  ['line', { x1: '12', x2: '12', y1: '17', y2: '21', key: 'vw1qmm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const YN = ft('Music2', [
  ['circle', { cx: '8', cy: '18', r: '4', key: '1fc0mg' }],
  ['path', { d: 'M12 18V2l7 4', key: 'g04rme' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const GN = ft('Palette', [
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
 */ const ar = ft('Pause', [
  ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1', key: 'zuxfzm' }],
  ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1', key: '1okwgv' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ji = ft('Play', [['polygon', { points: '6 3 20 12 6 21 6 3', key: '1oa8hb' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const XN = ft('Plus', [
  ['path', { d: 'M5 12h14', key: '1ays0h' }],
  ['path', { d: 'M12 5v14', key: 's699le' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const dh = ft('QrCode', [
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
 */ const QN = ft('Radio', [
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
 */ const ox = ft('RefreshCw', [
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
 */ const ux = ft('Repeat', [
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
 */ const Ku = ft('Search', [
  ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ['path', { d: 'm21 21-4.3-4.3', key: '1qie3q' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ZN = ft('ShieldCheck', [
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
 */ const rx = ft('Shuffle', [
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
 */ const ir = ft('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const lr = ft('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ks = ft('SlidersVertical', [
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
 */ const KN = ft('Smartphone', [
  ['rect', { width: '14', height: '20', x: '5', y: '2', rx: '2', ry: '2', key: '1yt0o3' }],
  ['path', { d: 'M12 18h.01', key: 'mhygvu' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const hh = ft('Sparkles', [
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
 */ const PN = ft('Speaker', [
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
 */ const sr = ft('Store', [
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
 */ const cx = ft('Trash2', [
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
 */ const JN = ft('TriangleAlert', [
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
 */ const mh = ft('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const FN = ft('UserCheck', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['polyline', { points: '16 11 18 13 22 9', key: '1pwet4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const fx = ft('Users', [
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
 */ const dx = ft('Volume2', [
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
 */ const qs = ft('X', [
  ['path', { d: 'M18 6 6 18', key: '1bl5f8' }],
  ['path', { d: 'm6 6 12 12', key: 'd8bk6v' }],
]);
function $N() {
  const i = window.location.pathname,
    l = i.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const u = i.slice(l).split('/').filter(Boolean);
    if (u.length >= 3) return `/${u.slice(0, 3).join('/')}`;
  }
  return '';
}
const Re = $N();
function Pu(i, l) {
  if (typeof window > 'u') return;
  window.__reveraDebug || (window.__reveraDebug = { events: [], lastError: '' });
  const o = window.__reveraDebug;
  (o.events.push({ ts: new Date().toISOString(), kind: i, detail: l }),
    o.events.length > 80 && o.events.shift(),
    i.includes('error') && (o.lastError = l));
}
typeof window < 'u' &&
  (window.addEventListener('error', (i) => Pu('window_error', i.message || 'Script error')),
  window.addEventListener('unhandledrejection', (i) => {
    var l;
    return Pu(
      'promise_error',
      String(((l = i.reason) == null ? void 0 : l.message) || i.reason || 'Rejection')
    );
  }));
async function Mt(i, l) {
  const o = performance.now(),
    u = await fetch(`${Re}${i}`, l),
    c = Math.round(performance.now() - o);
  if (!u.ok) {
    const d = (await u.json().catch(() => ({}))).detail || `HTTP ${u.status}`;
    throw (
      Pu(
        'api_error',
        `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${u.status} (${c}ms): ${d}`
      ),
      new Error(d)
    );
  }
  return (
    Pu('api_ok', `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${u.status} (${c}ms)`),
    await u.json()
  );
}
async function IN(i) {
  const l = ['#1ed760', '#4f46e5', '#0ea5e9'];
  return !i || i.startsWith('icon.png')
    ? l
    : new Promise((o) => {
        const u = new Image();
        ((u.crossOrigin = 'anonymous'),
          (u.onload = () => {
            try {
              const c = document.createElement('canvas');
              ((c.width = 16), (c.height = 16));
              const m = c.getContext('2d');
              if (!m) return o(l);
              m.drawImage(u, 0, 0, 16, 16);
              const d = m.getImageData(0, 0, 16, 16).data,
                p = (x) => {
                  const b = d[x] ?? 30,
                    g = d[x + 1] ?? 215,
                    y = d[x + 2] ?? 96;
                  return `rgb(${b}, ${g}, ${y})`;
                };
              o([p(40), p(320), p(640)]);
            } catch {
              o(l);
            }
          }),
          (u.onerror = () => o(l)),
          (u.src = i));
      });
}
async function WN(i) {
  var g, y, w;
  if (!((g = navigator.storage) != null && g.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const o =
    (w =
      (y = (
        await Mt('/api/v1/resolve/download', {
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
    d = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    p = `${i.artist} - ${i.title}.audio`.replace(/[^\w.-]+/g, '_'),
    b = await (await d.getFileHandle(p, { create: !0 })).createWritable();
  return (await b.write(c), await b.close(), p);
}
async function t4() {
  var u;
  if (!((u = navigator.storage) != null && u.getDirectory)) return [];
  const l = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    o = [];
  for await (const [c, m] of l)
    m.kind === 'file' && o.push({ name: c, getFile: () => m.getFile() });
  return o;
}
const ld = { type: 'spring', stiffness: 420, damping: 34 };
function e4({ tabs: i, activeTab: l, onSelect: o, actionButton: u, className: c = '' }) {
  return f.jsxs('nav', {
    className: `fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 sm:bottom-5 ${c}`,
    'aria-label': 'Primary navigation',
    children: [
      f.jsx('div', {
        className: 'glass-pill relative flex flex-1 items-center justify-around rounded-full p-1.5',
        children: i.map((m) => {
          const d = m.activeMatch ?? l === m.id;
          return f.jsxs(
            Xt.button,
            {
              type: 'button',
              whileTap: { scale: 0.94 },
              transition: ld,
              onClick: () => o(m.id),
              'aria-current': d ? 'page' : void 0,
              className: `relative z-10 flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold transition-colors ${d ? 'text-[#f43f72]' : 'text-white/75 hover:text-white'}`,
              children: [
                d &&
                  f.jsx(Xt.span, {
                    layoutId: 'faserf-dock-pill',
                    transition: ld,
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
      u &&
        f.jsx(Xt.button, {
          type: 'button',
          whileTap: { scale: 0.92 },
          transition: ld,
          onClick: u.onClick,
          'aria-label': u.ariaLabel,
          className: `glass-pill grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full transition-colors ${u.active ? 'text-[#f43f72]' : 'text-white/85 hover:text-white'}`,
          children: u.icon,
        }),
    ],
  });
}
function hx({
  title: i,
  subtitle: l,
  headerAction: o,
  children: u,
  className: c = '',
  scrollStepPx: m = 320,
}) {
  const d = z.useRef(null),
    [p, x] = z.useState(!1),
    [b, g] = z.useState(!1),
    y = z.useRef({ down: !1, startX: 0, scrollLeft: 0, moved: !1 }),
    w = z.useCallback(() => {
      const T = d.current;
      if (!T) return;
      const j = T.scrollWidth - T.clientWidth;
      (x(T.scrollLeft > 8), g(j - T.scrollLeft > 8));
    }, []);
  z.useEffect(() => {
    w();
    const T = d.current;
    if (!T) return;
    const j = new ResizeObserver(() => w());
    return (j.observe(T), () => j.disconnect());
  }, [w, u]);
  const A = (T) => {
    var j;
    (j = d.current) == null || j.scrollBy({ left: T, behavior: 'smooth' });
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
                        onClick: () => A(-m),
                        className:
                          'grid h-7 w-7 place-items-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-white/[0.16] disabled:opacity-25',
                        children: f.jsx(DN, { className: 'h-4 w-4' }),
                      }),
                      f.jsx('button', {
                        type: 'button',
                        'aria-label': 'Scroll right',
                        disabled: !b,
                        onClick: () => A(m),
                        className:
                          'grid h-7 w-7 place-items-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-white/[0.16] disabled:opacity-25',
                        children: f.jsx(ON, { className: 'h-4 w-4' }),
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
          ref: d,
          onScroll: w,
          onWheel: (T) => {
            const j = d.current;
            if (!j || Math.abs(T.deltaY) <= Math.abs(T.deltaX)) return;
            const O = j.scrollWidth - j.clientWidth;
            if (O <= 2) return;
            const U = j.scrollLeft <= 1 && T.deltaY < 0,
              H = j.scrollLeft >= O - 1 && T.deltaY > 0;
            !U && !H && (j.scrollLeft += T.deltaY);
          },
          onMouseDown: (T) => {
            const j = d.current;
            !j ||
              T.button !== 0 ||
              (y.current = { down: !0, startX: T.pageX, scrollLeft: j.scrollLeft, moved: !1 });
          },
          onMouseMove: (T) => {
            const j = d.current;
            if (!j || !y.current.down) return;
            const O = T.pageX - y.current.startX;
            (Math.abs(O) > 5 && (y.current.moved = !0),
              y.current.moved && (j.scrollLeft = y.current.scrollLeft - O));
          },
          onMouseUp: () => {
            y.current.down = !1;
          },
          onMouseLeave: () => {
            y.current.down = !1;
          },
          onClickCapture: (T) => {
            y.current.moved && (T.stopPropagation(), (y.current.moved = !1));
          },
          className:
            'no-scrollbar faserf-touch-scroll flex gap-3.5 overflow-x-auto pb-1 select-none',
          children: u,
        }),
      }),
    ],
  });
}
const n4 = { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 };
function ph({
  open: i,
  onClose: l,
  title: o,
  subtitle: u,
  maxWidthClass: c = 'max-w-lg',
  children: m,
}) {
  return (
    z.useEffect(() => {
      if (!i) return;
      const d = (p) => {
        p.key === 'Escape' && l();
      };
      return (
        window.addEventListener('keydown', d),
        () => window.removeEventListener('keydown', d)
      );
    }, [i, l]),
    f.jsx(Qs, {
      children:
        i &&
        f.jsx(Xt.div, {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
          transition: { duration: 0.18 },
          onClick: l,
          className:
            'fixed inset-0 z-50 flex items-end justify-center bg-black/78 p-0 backdrop-blur-xl sm:items-center sm:p-4',
          children: f.jsxs(Xt.div, {
            initial: { opacity: 0, y: 36, scale: 0.98 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 28, scale: 0.98 },
            transition: n4,
            onClick: (d) => d.stopPropagation(),
            className: `glass-panel faserf-gpu-layer flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#101219]/92 sm:rounded-3xl ${c}`,
            children: [
              (o || u) &&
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
                        u &&
                          f.jsx('div', {
                            className: 'truncate text-xs text-white/55',
                            children: u,
                          }),
                      ],
                    }),
                    f.jsx('button', {
                      type: 'button',
                      onClick: l,
                      'aria-label': 'Close',
                      className:
                        'rounded-full bg-white/10 p-2 text-white/75 transition hover:bg-white/20 hover:text-white',
                      children: f.jsx(qs, { className: 'h-4 w-4' }),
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
function sd({ title: i, description: l, icon: o, children: u }) {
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
        children: u,
      }),
    ],
  });
}
function gi({ title: i, subtitle: l, right: o }) {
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
function od({ checked: i, onChange: l, ariaLabel: o, disabled: u = !1 }) {
  return f.jsx('button', {
    type: 'button',
    role: 'switch',
    'aria-checked': i,
    'aria-label': o,
    disabled: u,
    onClick: () => l(!i),
    className: `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-45 ${i ? 'bg-[#1ed760]' : 'bg-white/15'}`,
    children: f.jsx('span', {
      className: `inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-200 ${i ? 'translate-x-5.5' : 'translate-x-1'}`,
    }),
  });
}
function ud({ value: i, options: l, onChange: o, ariaLabel: u }) {
  return f.jsx('select', {
    'aria-label': u,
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
function cv({ message: i }) {
  return f.jsx(Qs, {
    children:
      i &&
      f.jsx(Xt.div, {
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
function a4(i, l) {
  const o = Array.from(document.querySelectorAll('[data-tv-focusable="true"]')).filter(
    (x) => x !== i && !x.hasAttribute('disabled') && x.offsetParent !== null
  );
  if (!o.length) return null;
  const u = i.getBoundingClientRect(),
    c = u.left + u.width / 2,
    m = u.top + u.height / 2;
  let d = null,
    p = 1 / 0;
  for (const x of o) {
    const b = x.getBoundingClientRect(),
      g = b.left + b.width / 2,
      y = b.top + b.height / 2,
      w = g - c,
      A = y - m;
    if (!(
      (l === 'ArrowRight' && w > 12) ||
      (l === 'ArrowLeft' && w < -12) ||
      (l === 'ArrowDown' && A > 12) ||
      (l === 'ArrowUp' && A < -12)
    ))
      continue;
    const j = Math.abs(l === 'ArrowLeft' || l === 'ArrowRight' ? w : A),
      O = Math.abs(l === 'ArrowLeft' || l === 'ArrowRight' ? A : w),
      U = j + O * 2.2;
    U < p && ((p = U), (d = x));
  }
  return d;
}
function i4({
  items: i,
  activeId: l,
  onSelect: o,
  onBack: u,
  onMediaToggle: c,
  onMediaNext: m,
  onMediaPrev: d,
  title: p = 'TV',
  children: x,
  bottomBar: b,
}) {
  return (
    z.useEffect(() => {
      const g = window.setTimeout(() => {
        const y = document.querySelector('[data-tv-focusable="true"]');
        y && (!document.activeElement || document.activeElement === document.body) && y.focus();
      }, 80);
      return () => window.clearTimeout(g);
    }, [l]),
    z.useEffect(() => {
      const g = (y) => {
        const w = document.activeElement,
          A =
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
        if (y.key === 'MediaTrackPrevious' && d) {
          (y.preventDefault(), d());
          return;
        }
        if ((y.key === 'Escape' || (y.key === 'Backspace' && !A)) && u) {
          (y.preventDefault(), u());
          return;
        }
        if (
          y.key === 'ArrowUp' ||
          y.key === 'ArrowDown' ||
          y.key === 'ArrowLeft' ||
          y.key === 'ArrowRight'
        ) {
          if (A && (y.key === 'ArrowLeft' || y.key === 'ArrowRight')) return;
          const T = w ? a4(w, y.key) : null;
          if (T)
            (y.preventDefault(),
              T.focus(),
              T.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }));
          else if (!w || w === document.body) {
            const j = document.querySelector('[data-tv-focusable="true"]');
            j == null || j.focus();
          }
        }
      };
      return (
        window.addEventListener('keydown', g),
        () => window.removeEventListener('keydown', g)
      );
    }, [u, c, m, d]),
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
            i.map((g) => {
              const y = g.id === l;
              return f.jsxs(
                'button',
                {
                  'data-tv-focusable': 'true',
                  onClick: () => o(g.id),
                  className: `tv-focus relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all ${y ? 'text-black' : 'text-white/75 hover:bg-white/10 focus:bg-white/15 focus:text-white'}`,
                  children: [
                    y &&
                      f.jsx(Xt.span, {
                        layoutId: 'tv-nav-pill',
                        transition: { type: 'spring', stiffness: 380, damping: 32 },
                        className: 'absolute inset-0 -z-10 rounded-2xl bg-white',
                      }),
                    f.jsx('span', { className: 'shrink-0', children: g.icon }),
                    f.jsx('span', {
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
        f.jsxs('div', {
          className: 'flex min-w-0 flex-1 flex-col',
          children: [f.jsx('div', { className: 'flex-1 px-8 py-6 pb-28', children: x }), b],
        }),
      ],
    })
  );
}
function l4({ open: i, onClose: l, currentTrack: o, audioElement: u, onOpenTv: c, onNotify: m }) {
  var X;
  const [d, p] = z.useState([]),
    [x, b] = z.useState(!1),
    [g, y] = z.useState(null),
    [w, A] = z.useState(''),
    T = async () => {
      b(!0);
      try {
        const Q = await Mt('/api/v1/cast/devices');
        p(Q.devices || []);
      } catch {
        p([]);
      } finally {
        b(!1);
      }
    };
  z.useEffect(() => {
    i && (A(''), T());
  }, [i]);
  const j = u,
    O = typeof (j == null ? void 0 : j.webkitShowPlaybackTargetPicker) == 'function',
    U = typeof ((X = j == null ? void 0 : j.remote) == null ? void 0 : X.prompt) == 'function',
    H = async (Q) => {
      y(Q.id);
      try {
        (Q.kind === 'home_assistant'
          ? await Mt('/api/v1/cast/ha-play', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                entity_id: Q.id,
                track_url: (o == null ? void 0 : o.streamUrl) || '',
                title: (o == null ? void 0 : o.title) || 'Revera Media Hub',
              }),
            })
          : await Mt('/api/v1/cast/play', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                device_id: Q.id,
                title: (o == null ? void 0 : o.title) || 'Revera Media Hub',
              }),
            }),
          m(`Casting to ${Q.name}`),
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
        const Q = await Mt('/api/v1/cast/remote-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ track_url: o.streamUrl }),
        });
        A(Q.stream_url);
      } catch (Q) {
        m(Q.message);
      }
    };
  return f.jsx(ph, {
    open: i,
    onClose: l,
    title: f.jsxs('span', {
      className: 'flex items-center gap-2',
      children: [f.jsx(Ha, { className: 'h-4 w-4 text-[#1ed760]' }), ' Connect, AirPlay & Cast'],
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
                O && j != null && j.webkitShowPlaybackTargetPicker
                  ? j.webkitShowPlaybackTargetPicker()
                  : m('Native AirPlay is available in Safari on iOS/macOS');
              },
              className:
                'flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-left transition hover:bg-white/[0.12]',
              children: [
                f.jsx('div', {
                  className:
                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-sky-400',
                  children: f.jsx(NN, { className: 'h-5 w-5' }),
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
                      children: O ? 'Open Apple AirPlay picker' : 'Safari / iOS / macOS',
                    }),
                  ],
                }),
              ],
            }),
            f.jsxs('button', {
              type: 'button',
              onClick: async () => {
                var Q;
                if (U && (Q = j == null ? void 0 : j.remote) != null && Q.prompt)
                  try {
                    await j.remote.prompt();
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
                  children: f.jsx(Ha, { className: 'h-5 w-5' }),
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
                      children: U ? 'Web Remote Playback' : 'Use LAN devices below',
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
                  onClick: () => void T(),
                  className:
                    'flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80 hover:bg-white/15',
                  children: [
                    f.jsx(ox, { className: `h-3 w-3 ${x ? 'animate-spin' : ''}` }),
                    ' Refresh',
                  ],
                }),
              ],
            }),
            x
              ? f.jsxs('div', {
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.04] py-6 text-xs text-white/55',
                  children: [
                    f.jsx(ua, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
                    ' Scanning Chromecasts & HA media players...',
                  ],
                })
              : d.length === 0
                ? f.jsx('div', {
                    className:
                      'rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4 text-center text-xs text-white/55',
                    children:
                      'No LAN Chromecast or HA media_player targets discovered. Ensure host networking / mDNS is active or use TV Mode.',
                  })
                : f.jsx('div', {
                    className: 'space-y-1.5',
                    children: d.map((Q) =>
                      f.jsxs(
                        'button',
                        {
                          type: 'button',
                          disabled: g === Q.id,
                          onClick: () => void H(Q),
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
                                    Q.kind === 'home_assistant'
                                      ? f.jsx(QN, { className: 'h-4 w-4' })
                                      : f.jsx(PN, { className: 'h-4 w-4' }),
                                }),
                                f.jsxs('div', {
                                  className: 'min-w-0',
                                  children: [
                                    f.jsx('div', {
                                      className: 'truncate text-sm font-semibold text-white',
                                      children: Q.name,
                                    }),
                                    f.jsxs('div', {
                                      className: 'truncate text-[11px] text-white/50',
                                      children: [
                                        Q.kind === 'home_assistant'
                                          ? 'Home Assistant Speaker'
                                          : 'Chromecast',
                                        ' · ',
                                        Q.model || 'Ready',
                                      ],
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            g === Q.id
                              ? f.jsx(ua, {
                                  className: 'h-4 w-4 shrink-0 animate-spin text-[#1ed760]',
                                })
                              : f.jsx('span', {
                                  className:
                                    'shrink-0 rounded-full bg-[#1ed760]/15 px-3 py-1 text-[11px] font-bold text-[#1ed760]',
                                  children: 'Cast',
                                }),
                          ],
                        },
                        Q.id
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
              children: [f.jsx(mh, { className: 'h-3.5 w-3.5' }), ' Open Android TV / Receiver UI'],
            }),
            f.jsxs('button', {
              type: 'button',
              onClick: () => void Y(),
              className:
                'flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/15',
              children: [f.jsx(fh, { className: 'h-3.5 w-3.5' }), ' Signed Cast URL'],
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
const s4 = ['All', 'Music', 'Recent', 'Offline'],
  rd = { type: 'spring', stiffness: 360, damping: 28, mass: 0.75 };
function o4({
  loading: i,
  shelves: l,
  recentTracks: o,
  offlineTracks: u,
  onPlayTrack: c,
  onOpenStore: m,
  onOpenSearch: d,
}) {
  const [p, x] = z.useState('All'),
    [b, g] = z.useState(!1),
    y = [];
  (o.length > 0 &&
    y.push({
      id: 'local-recent',
      title: 'Jump Back In',
      layout: 'featured',
      items: o.slice(0, 16),
    }),
    u.length > 0 &&
      y.push({
        id: 'local-offline',
        title: 'Downloaded & Ready Offline',
        layout: 'grid',
        items: u.slice(0, 16),
      }));
  const A = [...l, ...y].filter((j) =>
      p === 'All'
        ? !0
        : p === 'Recent'
          ? j.id.includes('recent')
          : p === 'Offline'
            ? j.id.includes('offline')
            : !j.id.includes('offline')
    ),
    T = [...o, ...u].slice(0, 6);
  return f.jsxs('div', {
    className: 'space-y-6',
    children: [
      f.jsx('div', {
        className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
        children: s4.map((j) => {
          const O = p === j;
          return f.jsx(
            Xt.button,
            {
              whileTap: { scale: 0.94 },
              transition: rd,
              onClick: () => x(j),
              className: `shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors ${O ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
              children: j,
            },
            j
          );
        }),
      }),
      !i &&
        T.length > 0 &&
        p === 'All' &&
        f.jsx('div', {
          className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
          children: T.map((j, O) =>
            f.jsxs(
              Xt.button,
              {
                initial: { opacity: 0, y: 8 },
                animate: { opacity: 1, y: 0 },
                transition: { ...rd, delay: O * 0.03 },
                whileTap: { scale: 0.97 },
                onClick: () => c(j),
                className:
                  'group flex items-center gap-2.5 overflow-hidden rounded-xl bg-white/[0.07] pr-2.5 text-left transition hover:bg-white/[0.13]',
                children: [
                  j.artwork
                    ? f.jsx('img', {
                        src: j.artwork,
                        alt: '',
                        className:
                          'h-12 w-12 shrink-0 object-cover transition-transform duration-300 group-hover:scale-105',
                      })
                    : f.jsx('div', {
                        className: 'grid h-12 w-12 shrink-0 place-items-center bg-white/[0.08]',
                        children: f.jsx(wi, { className: 'h-5 w-5 text-white/50' }),
                      }),
                  f.jsx('span', {
                    className: 'line-clamp-2 text-xs font-semibold leading-tight text-white',
                    children: j.title,
                  }),
                ],
              },
              `sd-${O}`
            )
          ),
        }),
      i
        ? f.jsxs('div', {
            className: 'space-y-6',
            children: [
              f.jsx('div', {
                className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
                children: [0, 1, 2, 3, 4, 5].map((j) =>
                  f.jsx('div', { className: 'revera-skeleton h-12 rounded-xl' }, j)
                ),
              }),
              f.jsxs('div', {
                children: [
                  f.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-36 rounded-md' }),
                  f.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1].map((j) =>
                      f.jsx(
                        'div',
                        {
                          className:
                            'revera-skeleton h-72 w-[74vw] max-w-[300px] shrink-0 rounded-2xl',
                        },
                        j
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
                          children: f.jsx(hh, { className: 'h-4 w-4' }),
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
                      onClick: () => g(!0),
                      className:
                        'rounded-full p-1.5 text-white/45 hover:bg-white/10 hover:text-white',
                      children: f.jsx(qs, { className: 'h-3.5 w-3.5' }),
                    }),
                  ],
                }),
              A.length === 0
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
                              action: d || m,
                              icon: Ku,
                            },
                            {
                              title: 'Extension Store',
                              sub: 'Manage Home & Audio sources',
                              action: m,
                              icon: wi,
                            },
                          ].map((j) => {
                            const O = j.icon;
                            return f.jsxs(
                              'button',
                              {
                                onClick: j.action,
                                className:
                                  'revera-spring group rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.1] active:scale-[0.97]',
                                children: [
                                  f.jsx('div', {
                                    className:
                                      'mb-2.5 grid aspect-square w-full place-items-center rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]',
                                    children: f.jsx(O, {
                                      className:
                                        'h-9 w-9 text-white/50 transition-transform duration-300 group-hover:scale-110',
                                    }),
                                  }),
                                  f.jsx('div', {
                                    className: 'truncate text-sm font-semibold',
                                    children: j.title,
                                  }),
                                  f.jsx('div', {
                                    className: 'truncate text-xs text-white/55',
                                    children: j.sub,
                                  }),
                                ],
                              },
                              j.title
                            );
                          }),
                        }),
                      ],
                    }),
                  })
                : f.jsx('div', {
                    className: 'space-y-7',
                    children: A.map((j, O) => {
                      const U = O === 0 || j.layout === 'featured';
                      return f.jsx(
                        hx,
                        {
                          title: j.title,
                          children: j.items.map((H, Y) =>
                            f.jsxs(
                              Xt.button,
                              {
                                initial: { opacity: 0, y: 10 },
                                animate: { opacity: 1, y: 0 },
                                transition: { ...rd, delay: Math.min(Y * 0.03, 0.25) },
                                whileTap: { scale: 0.96 },
                                onClick: () => c(H),
                                className: `group shrink-0 text-left ${U ? 'w-[72vw] max-w-[260px]' : 'w-[39vw] max-w-[164px]'}`,
                                children: [
                                  f.jsxs('div', {
                                    className: `relative overflow-hidden bg-white/[0.06] shadow-lg ${U ? 'aspect-[4/4.2] rounded-2xl' : 'aspect-square rounded-xl'}`,
                                    children: [
                                      H.artwork
                                        ? f.jsx('img', {
                                            src: H.artwork,
                                            alt: H.title,
                                            loading: 'lazy',
                                            className:
                                              'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
                                          })
                                        : f.jsx('div', {
                                            className:
                                              'grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500/20 via-indigo-500/15 to-black',
                                            children: f.jsx(wi, {
                                              className: 'h-10 w-10 text-white/40',
                                            }),
                                          }),
                                      f.jsx('div', {
                                        className:
                                          'absolute right-2.5 bottom-2.5 grid h-10 w-10 translate-y-1 place-items-center rounded-full bg-[#1ed760] text-black opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100',
                                        children: f.jsx(ji, { className: 'h-4 w-4 fill-current' }),
                                      }),
                                    ],
                                  }),
                                  f.jsx('div', {
                                    className: 'mt-2 truncate text-[13px] font-semibold text-white',
                                    children: H.title,
                                  }),
                                  f.jsx('div', {
                                    className: 'truncate text-[12px] text-white/55',
                                    children: H.artist || H.subtitle || 'Track',
                                  }),
                                ],
                              },
                              `${j.id}-${Y}`
                            )
                          ),
                        },
                        j.id
                      );
                    }),
                  }),
            ],
          }),
    ],
  });
}
function or({ colors: i, amoled: l }) {
  return l
    ? f.jsx('div', { className: 'pointer-events-none fixed inset-0 z-0 bg-black' })
    : f.jsxs('div', {
        className: 'pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07070b]',
        children: [
          f.jsx(Xt.div, {
            className:
              'gpu-layer absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-45 blur-[110px]',
            animate: { x: [0, 60, -30, 0], y: [0, -40, 50, 0], scale: [1, 1.08, 0.96, 1] },
            transition: { duration: 18, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[0]}, transparent 70%)` },
          }),
          f.jsx(Xt.div, {
            className:
              'gpu-layer absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-35 blur-[120px]',
            animate: { x: [0, -50, 40, 0], y: [0, 60, -30, 0], scale: [1, 0.94, 1.07, 1] },
            transition: { duration: 22, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[1]}, transparent 70%)` },
          }),
          f.jsx(Xt.div, {
            className:
              'gpu-layer absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-30 blur-[120px]',
            animate: { x: [0, 35, -45, 0], y: [0, -35, 25, 0] },
            transition: { duration: 24, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[2]}, transparent 70%)` },
          }),
        ],
      });
}
const fv = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function dv(i) {
  if (!Number.isFinite(i) || i <= 0) return '0:00';
  const l = Math.floor(i / 60),
    o = Math.floor(i % 60);
  return `${l}:${o < 10 ? '0' : ''}${o}`;
}
function u4({
  open: i,
  onClose: l,
  track: o,
  isPlaying: u,
  colors: c,
  amoled: m = !1,
  currentTime: d,
  duration: p,
  volume: x,
  shuffle: b,
  repeat: g,
  liked: y,
  onTogglePlay: w,
  onPrev: A,
  onNext: T,
  onSeek: j,
  onVolumeChange: O,
  onToggleShuffle: U,
  onToggleRepeat: H,
  onToggleLike: Y,
  onCast: X,
  queue: Q,
  onReorderQueue: W,
  onSelectTrack: G,
  onRemoveQueueItem: k,
  lyricsLines: $,
}) {
  const P = z.useRef(null),
    it = $.length ? Math.min($.length - 1, Math.floor(p > 0 ? (d / p) * $.length : d / 4)) : 0;
  z.useEffect(() => {
    i && P.current && P.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [i, it]);
  const dt = p > 0 ? Math.min(100, (d / p) * 100) : 0;
  return f.jsx(Qs, {
    children:
      i &&
      f.jsxs(
        Xt.div,
        {
          initial: { opacity: 0, y: 56 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 56 },
          transition: fv,
          drag: 'y',
          dragConstraints: { top: 0, bottom: 0 },
          dragElastic: { top: 0, bottom: 0.3 },
          onDragEnd: (yt, St) => {
            St.offset.y > 120 && l();
          },
          className: `gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto p-5 backdrop-blur-3xl md:p-10 ${m ? 'bg-black/95' : 'bg-black/82'}`,
          children: [
            f.jsx(or, { colors: c, amoled: m }),
            f.jsxs('div', {
              className: 'relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between',
              children: [
                f.jsxs('button', {
                  onClick: l,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [f.jsx(MN, { className: 'h-4 w-4' }), ' Minimize'],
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
                    f.jsxs('button', {
                      onClick: X,
                      className:
                        'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                      children: [
                        f.jsx(Ha, { className: 'h-4 w-4 text-[#1ed760]' }),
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
                          className: `pointer-events-none absolute -inset-4 rounded-[2rem] opacity-60 blur-2xl transition-opacity duration-700 ${u ? 'faserf-ambient-glow' : 'opacity-25'}`,
                          style: {
                            background: `radial-gradient(circle, ${c[0]}, ${c[1]} 60%, transparent)`,
                          },
                        }),
                        f.jsx(Xt.img, {
                          src: (o == null ? void 0 : o.artwork) || `${Re}/icon.png`,
                          alt: (o == null ? void 0 : o.title) || 'Cover',
                          drag: 'x',
                          dragConstraints: { left: 0, right: 0 },
                          dragElastic: 0.22,
                          onDragEnd: (yt, St) => {
                            St.offset.x < -70 ? T() : St.offset.x > 70 && A();
                          },
                          animate: { scale: u ? 1 : 0.92 },
                          transition: fv,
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
                        f.jsx(Xt.button, {
                          whileTap: { scale: 0.85 },
                          onClick: Y,
                          'aria-label': 'Like track',
                          className: `shrink-0 rounded-full p-2.5 transition ${y ? 'text-[#f43f72]' : 'text-white/50 hover:text-white'}`,
                          children: f.jsx(lx, { className: `h-5 w-5 ${y ? 'fill-current' : ''}` }),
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
                                style: { width: `${dt}%` },
                              }),
                            }),
                            f.jsx('input', {
                              type: 'range',
                              'aria-label': 'Seek',
                              min: 0,
                              max: Math.max(p, 1),
                              step: 0.5,
                              value: Math.min(d, Math.max(p, 1)),
                              onChange: (yt) => j(Number(yt.target.value)),
                              className: 'absolute inset-0 h-5 w-full cursor-pointer opacity-0',
                            }),
                          ],
                        }),
                        f.jsxs('div', {
                          className:
                            'flex justify-between text-[11px] font-medium tabular-nums text-white/50',
                          children: [
                            f.jsx('span', { children: dv(d) }),
                            f.jsx('span', { children: dv(p) }),
                          ],
                        }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'mt-4 flex items-center gap-4 sm:gap-5',
                      children: [
                        f.jsx(Xt.button, {
                          whileTap: { scale: 0.88 },
                          onClick: U,
                          'aria-label': 'Shuffle',
                          className: `rounded-full p-2.5 transition ${b ? 'text-[#1ed760]' : 'text-white/50 hover:text-white'}`,
                          children: f.jsx(rx, { className: 'h-4 w-4' }),
                        }),
                        f.jsx(Xt.button, {
                          whileTap: { scale: 0.9 },
                          onClick: A,
                          'aria-label': 'Previous',
                          className:
                            'glass-panel rounded-full p-3.5 text-zinc-200 hover:bg-white/15',
                          children: f.jsx(ir, { className: 'h-5 w-5' }),
                        }),
                        f.jsx(Xt.button, {
                          whileTap: { scale: 0.92 },
                          onClick: w,
                          'aria-label': u ? 'Pause' : 'Play',
                          className:
                            'rounded-full bg-[#1ed760] p-5 text-black shadow-xl shadow-emerald-500/30 hover:brightness-105',
                          children: u
                            ? f.jsx(ar, { className: 'h-6 w-6' })
                            : f.jsx(ji, { className: 'h-6 w-6 fill-current' }),
                        }),
                        f.jsx(Xt.button, {
                          whileTap: { scale: 0.9 },
                          onClick: T,
                          'aria-label': 'Next',
                          className:
                            'glass-panel rounded-full p-3.5 text-zinc-200 hover:bg-white/15',
                          children: f.jsx(lr, { className: 'h-5 w-5' }),
                        }),
                        f.jsx(Xt.button, {
                          whileTap: { scale: 0.88 },
                          onClick: H,
                          'aria-label': 'Repeat',
                          className: `rounded-full p-2.5 transition ${g ? 'text-[#1ed760]' : 'text-white/50 hover:text-white'}`,
                          children: f.jsx(ux, { className: 'h-4 w-4' }),
                        }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'mt-5 flex w-full max-w-xs items-center gap-3 px-2',
                      children: [
                        f.jsx(dx, { className: 'h-4 w-4 shrink-0 text-white/55' }),
                        f.jsx('input', {
                          type: 'range',
                          'aria-label': 'Volume',
                          min: 0,
                          max: 1,
                          step: 0.02,
                          value: x,
                          onChange: (yt) => O(Number(yt.target.value)),
                          className: 'h-1.5 flex-1 cursor-pointer accent-[#1ed760]',
                        }),
                      ],
                    }),
                  ],
                }),
                f.jsxs('div', {
                  className: 'flex flex-col gap-5',
                  children: [
                    f.jsxs('div', {
                      className:
                        'glass-panel no-scrollbar max-h-64 overflow-y-auto rounded-3xl p-5',
                      children: [
                        f.jsxs('div', {
                          className:
                            'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1ed760]',
                          children: [f.jsx(hh, { className: 'h-3.5 w-3.5' }), ' Synced Lyrics'],
                        }),
                        $.length
                          ? f.jsx('div', {
                              className: 'space-y-3',
                              children: $.map((yt, St) => {
                                const gt = St === it;
                                return f.jsx(
                                  Xt.p,
                                  {
                                    ref: gt ? P : null,
                                    animate: { opacity: gt ? 1 : 0.38, scale: gt ? 1.02 : 1 },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-semibold leading-snug ${gt ? 'text-white' : 'text-zinc-400'}`,
                                    children: yt,
                                  },
                                  `${St}-${yt.slice(0, 12)}`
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
                            f.jsx(sx, { className: 'h-3.5 w-3.5' }),
                            ' Up Next (',
                            Q.length,
                            ')',
                          ],
                        }),
                        Q.length === 0
                          ? f.jsx('p', {
                              className: 'text-sm text-zinc-400',
                              children: 'Queue is empty.',
                            })
                          : f.jsx(dN, {
                              axis: 'y',
                              values: Q,
                              onReorder: W,
                              className: 'space-y-2',
                              children: Q.map((yt, St) => {
                                const gt =
                                  (o == null ? void 0 : o.title) === yt.title &&
                                  (o == null ? void 0 : o.artist) === yt.artist;
                                return f.jsxs(
                                  bN,
                                  {
                                    value: yt,
                                    className: `flex cursor-grab items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm transition active:cursor-grabbing ${gt ? 'border border-[#1ed760]/40 bg-[#1ed760]/12' : 'bg-white/5 hover:bg-white/10'}`,
                                    children: [
                                      f.jsxs('button', {
                                        type: 'button',
                                        onClick: () => G(yt),
                                        className:
                                          'flex min-w-0 flex-1 items-center gap-2.5 text-left',
                                        children: [
                                          f.jsx('img', {
                                            src: yt.artwork || `${Re}/icon.png`,
                                            alt: '',
                                            className: 'h-8 w-8 shrink-0 rounded-lg object-cover',
                                          }),
                                          f.jsxs('div', {
                                            className: 'min-w-0',
                                            children: [
                                              f.jsx('div', {
                                                className: `truncate font-medium ${gt ? 'text-[#1ed760]' : 'text-zinc-200'}`,
                                                children: yt.title,
                                              }),
                                              f.jsx('div', {
                                                className: 'truncate text-xs text-zinc-400',
                                                children: yt.artist,
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                      k &&
                                        f.jsx('button', {
                                          type: 'button',
                                          'aria-label': 'Remove from queue',
                                          onClick: () => k(St),
                                          className:
                                            'shrink-0 rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-red-300',
                                          children: f.jsx(cx, { className: 'h-3.5 w-3.5' }),
                                        }),
                                    ],
                                  },
                                  `${yt.title}-${yt.artist}-${St}`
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
const r4 = ['All', 'Offline', 'Local Files', 'Recent'];
function c4({
  offlineTracks: i,
  localTracks: l,
  recentTracks: o,
  onPlayTrack: u,
  onPickLocalFolder: c,
  onOpenStore: m,
}) {
  const [d, p] = z.useState('All'),
    x = [];
  return (
    (d === 'All' || d === 'Offline') &&
      x.push({ label: `Offline Downloads (${i.length})`, items: i }),
    (d === 'All' || d === 'Local Files') &&
      x.push({ label: `Local Device Audio (${l.length})`, items: l }),
    (d === 'All' || d === 'Recent') && x.push({ label: `Recently Played (${o.length})`, items: o }),
    f.jsxs('div', {
      className: 'space-y-5',
      children: [
        f.jsx('div', {
          className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
          children: r4.map((b) => {
            const g = d === b;
            return f.jsx(
              'button',
              {
                onClick: () => p(b),
                className: `revera-spring shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold active:scale-95 ${g ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
                children: b,
              },
              b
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
                f.jsx(VN, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
                'Open Local Folder',
                f.jsx('input', {
                  type: 'file',
                  multiple: !0,
                  accept: 'audio/*',
                  onChange: (b) => c(b.target.files),
                  className: 'hidden',
                }),
              ],
            }),
            f.jsxs('button', {
              onClick: m,
              className:
                'revera-spring flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(sr, { className: 'h-3.5 w-3.5 text-[#1ed760]' }), 'Extension Store'],
            }),
          ],
        }),
        f.jsx('div', {
          className: 'space-y-6',
          children: x.map((b) =>
            f.jsxs(
              'section',
              {
                className: 'space-y-2',
                children: [
                  f.jsx('h3', {
                    className: 'text-xs font-semibold uppercase tracking-wider text-white/45',
                    children: b.label,
                  }),
                  b.items.length === 0
                    ? f.jsx('div', {
                        className: 'rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-white/45',
                        children: 'Nothing here yet.',
                      })
                    : f.jsx('div', {
                        className: 'space-y-1.5',
                        children: b.items.map((g, y) =>
                          f.jsxs(
                            'button',
                            {
                              onClick: () => u(g),
                              className:
                                'revera-spring flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5 text-left hover:bg-white/[0.09] active:scale-[0.99]',
                              children: [
                                f.jsxs('div', {
                                  className: 'flex min-w-0 items-center gap-3',
                                  children: [
                                    g.artwork
                                      ? f.jsx('img', {
                                          src: g.artwork,
                                          alt: '',
                                          className: 'h-11 w-11 shrink-0 rounded-xl object-cover',
                                        })
                                      : f.jsx('div', {
                                          className:
                                            'grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]',
                                          children: f.jsx(UN, {
                                            className: 'h-4 w-4 text-white/55',
                                          }),
                                        }),
                                    f.jsxs('div', {
                                      className: 'min-w-0',
                                      children: [
                                        f.jsx('div', {
                                          className: 'truncate text-sm font-semibold text-white',
                                          children: g.title,
                                        }),
                                        f.jsx('div', {
                                          className: 'truncate text-xs text-white/55',
                                          children: g.artist,
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                                f.jsx(ji, { className: 'h-4 w-4 shrink-0 text-white/60' }),
                              ],
                            },
                            `${b.label}-${y}`
                          )
                        ),
                      }),
                ],
              },
              b.label
            )
          ),
        }),
      ],
    })
  );
}
function f4({
  open: i,
  guestEnabled: l,
  isAuthenticated: o = !1,
  oidc: u,
  onClose: c,
  onAuthenticated: m,
  onShowPassQr: d,
}) {
  const [p, x] = z.useState(null),
    [b, g] = z.useState('stream'),
    [y, w] = z.useState(''),
    [A, T] = z.useState(''),
    [j, O] = z.useState({ w: 980, h: 720 }),
    [U, H] = z.useState(''),
    [Y, X] = z.useState(''),
    [Q, W] = z.useState(''),
    [G, k] = z.useState(null),
    $ = z.useRef(null),
    P = z.useRef(null);
  if (
    (z.useEffect(() => {
      !i ||
        o ||
        !(u != null && u.enabled) ||
        !u.force_sso ||
        sessionStorage.getItem('revera_oidc_auto_tried') ||
        (sessionStorage.setItem('revera_oidc_auto_tried', '1'),
        Mt('/api/v1/auth/oidc/login')
          .then((q) => {
            q.url && (window.location.href = q.url);
          })
          .catch(() => {}));
    }, [i, o, u]),
    z.useEffect(() => {
      if (!i || !p) return;
      let q = !1;
      const J = async () => {
          try {
            const rt = await Mt(`/api/v1/auth/provider-login/poll?provider=${p}`);
            !q &&
              rt.authenticated &&
              (X(`Signed in as ${rt.display_name || p}`), x(null), await m());
          } catch (rt) {
            q || (W(rt.message), x(null));
          }
        },
        ct = window.setInterval(J, 2500);
      return () => {
        ((q = !0), window.clearInterval(ct));
      };
    }, [i, p, m]),
    z.useEffect(() => {
      var ct;
      if (!i || !p || b !== 'stream') {
        ((ct = $.current) == null || ct.close(), ($.current = null));
        return;
      }
      const q = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
        J = new WebSocket(`${q}//${window.location.host}${Re}/api/v1/auth/provider-login/stream`);
      return (
        ($.current = J),
        (J.onmessage = (rt) => {
          try {
            const Rt = JSON.parse(rt.data);
            Rt.type === 'frame' &&
              Rt.data &&
              (T(`data:image/jpeg;base64,${Rt.data}`),
              Rt.width && Rt.height && O({ w: Rt.width, h: Rt.height }));
          } catch {}
        }),
        () => {
          (J.close(), ($.current = null));
        }
      );
    }, [i, p, b]),
    !i)
  )
    return null;
  const it = (q) => {
      var J;
      ((J = $.current) == null ? void 0 : J.readyState) === WebSocket.OPEN &&
        $.current.send(JSON.stringify(q));
    },
    dt = (q, J) => {
      const ct = P.current;
      if (!ct) return { x: 0, y: 0 };
      const rt = ct.getBoundingClientRect();
      return {
        x: Math.round(((q - rt.left) / Math.max(rt.width, 1)) * j.w),
        y: Math.round(((J - rt.top) / Math.max(rt.height, 1)) * j.h),
      };
    },
    yt = async (q) => {
      (k(q), W(''), X(''));
      try {
        const J = await Mt('/api/v1/auth/provider-login/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: q }),
        });
        (w(J.novnc_enabled ? `${Re}/${J.novnc_url}` : ''), g('stream'), x(q));
      } catch (J) {
        W(J.message);
      } finally {
        k(null);
      }
    },
    St = async () => {
      if (!(!p || !U.trim())) {
        (k('cookie'), W(''));
        try {
          const q = await Mt('/api/v1/auth/provider-login/cookies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: p, cookie_value: U.trim() }),
          });
          q.authenticated
            ? (X(`Signed in as ${q.display_name || p}`), x(null), H(''), await m())
            : W('Cookie accepted, but profile detection failed. Verify cookie value.');
        } catch (q) {
          W(q.message);
        } finally {
          k(null);
        }
      }
    },
    gt = async () => {
      (k('oidc'), W(''));
      try {
        const q = await Mt('/api/v1/auth/oidc/login');
        if (!q.url) throw new Error('OIDC authorization URL unavailable');
        window.location.href = q.url;
      } catch (q) {
        (W(q.message), k(null));
      }
    },
    F = async () => {
      (k('guest'), W(''));
      try {
        (await Mt('/api/v1/auth/guest', { method: 'POST' }), await m());
      } catch (q) {
        W(q.message);
      } finally {
        k(null);
      }
    };
  return f.jsx('div', {
    className:
      'fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-2xl md:p-6',
    children: f.jsx(Xt.div, {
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
                      f.jsx(ua, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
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
                        onClick: () => g('stream'),
                        className: `flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${b === 'stream' ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                        children: [f.jsx(qN, { className: 'h-3 w-3' }), ' Browser Stream'],
                      }),
                      f.jsxs('button', {
                        type: 'button',
                        onClick: () => g('cookie'),
                        className: `flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${b === 'cookie' ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                        children: [f.jsx(RN, { className: 'h-3 w-3' }), ' Quick Cookie'],
                      }),
                      y &&
                        f.jsx('button', {
                          type: 'button',
                          onClick: () => g('novnc'),
                          className: `rounded-full px-3 py-1.5 text-[11px] font-semibold ${b === 'novnc' ? 'bg-white text-black' : 'bg-white/10 text-white/75'}`,
                          children: 'noVNC',
                        }),
                      f.jsx('button', {
                        type: 'button',
                        onClick: () => x(null),
                        className:
                          'ml-1 rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white',
                        children: f.jsx(qs, { className: 'h-4 w-4' }),
                      }),
                    ],
                  }),
                ],
              }),
              Q &&
                f.jsx('div', {
                  className:
                    'mx-4 mt-3 rounded-xl border border-red-500/35 bg-red-500/15 px-3 py-2 text-xs text-red-200',
                  children: Q,
                }),
              b === 'stream'
                ? f.jsx('div', {
                    tabIndex: 0,
                    onKeyDown: (q) => {
                      q.key.length === 1 && !q.ctrlKey && !q.metaKey
                        ? (q.preventDefault(), it({ type: 'text', text: q.key }))
                        : ((q.key === 'Backspace' || q.key === 'Enter' || q.key === 'Tab') &&
                            q.preventDefault(),
                          it({
                            type: 'key',
                            action: 'keyDown',
                            key: q.key,
                            code: q.code,
                            keyCode: q.keyCode,
                          }));
                    },
                    onPaste: (q) => {
                      const J = q.clipboardData.getData('text');
                      J && (q.preventDefault(), it({ type: 'text', text: J }));
                    },
                    className:
                      'relative flex flex-1 items-center justify-center overflow-hidden bg-black outline-none',
                    children: A
                      ? f.jsx('img', {
                          ref: P,
                          src: A,
                          alt: 'Browser Login Stream',
                          draggable: !1,
                          onMouseDown: (q) => {
                            const J = dt(q.clientX, q.clientY);
                            it({
                              type: 'mouse',
                              action: 'mousePressed',
                              ...J,
                              button: 'left',
                              clickCount: 1,
                            });
                          },
                          onMouseUp: (q) => {
                            const J = dt(q.clientX, q.clientY);
                            it({
                              type: 'mouse',
                              action: 'mouseReleased',
                              ...J,
                              button: 'left',
                              clickCount: 1,
                            });
                          },
                          onWheel: (q) => {
                            const J = dt(q.clientX, q.clientY);
                            it({
                              type: 'mouse',
                              action: 'mouseWheel',
                              ...J,
                              deltaX: q.deltaX,
                              deltaY: q.deltaY,
                            });
                          },
                          className:
                            'max-h-full max-w-full cursor-pointer object-contain select-none',
                        })
                      : f.jsxs('div', {
                          className: 'flex flex-col items-center gap-3 text-xs text-white/60',
                          children: [
                            f.jsx(ua, { className: 'h-6 w-6 animate-spin text-[#1ed760]' }),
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
                            value: U,
                            onChange: (q) => H(q.target.value),
                            placeholder: p === 'spotify' ? 'AQB...' : 'Paste SAPISID value...',
                            className:
                              'w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-[#1ed760]',
                          }),
                          f.jsx('button', {
                            type: 'button',
                            disabled: G === 'cookie' || !U.trim(),
                            onClick: () => void St(),
                            className:
                              'w-full rounded-full bg-[#1ed760] py-3 text-sm font-bold text-black disabled:opacity-50',
                            children: G === 'cookie' ? 'Verifying...' : 'Sign In Instantly',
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
                        src: `${Re}/icon.png`,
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
                      children: f.jsx(qs, { className: 'h-4 w-4' }),
                    }),
                ],
              }),
              Q &&
                f.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200',
                  children: Q,
                }),
              Y &&
                f.jsxs('div', {
                  className:
                    'mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200',
                  children: [f.jsx(ix, { className: 'h-4 w-4' }), ' ', Y],
                }),
              f.jsxs('div', {
                className: 'space-y-3',
                children: [
                  (u == null ? void 0 : u.enabled) &&
                    f.jsxs('button', {
                      disabled: G !== null,
                      onClick: gt,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-sky-400 px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                      children: [
                        G === 'oidc'
                          ? f.jsx(ua, { className: 'h-4 w-4 animate-spin' })
                          : f.jsx(LN, { className: 'h-4 w-4' }),
                        u.provider_name || 'SSO via OIDC',
                      ],
                    }),
                  f.jsxs('button', {
                    disabled: G !== null,
                    onClick: () => yt('spotify'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      G === 'spotify'
                        ? f.jsx(ua, { className: 'h-4 w-4 animate-spin' })
                        : f.jsx(ZN, { className: 'h-4 w-4' }),
                      'Continue with Spotify',
                    ],
                  }),
                  f.jsxs('button', {
                    disabled: G !== null,
                    onClick: () => yt('youtube_music'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      G === 'youtube_music'
                        ? f.jsx(ua, { className: 'h-4 w-4 animate-spin' })
                        : f.jsx('span', {
                            className: 'inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]',
                          }),
                      'Continue with YouTube Music',
                    ],
                  }),
                  d &&
                    f.jsxs('button', {
                      disabled: G !== null,
                      onClick: d,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10 disabled:opacity-60',
                      children: [
                        f.jsx(dh, { className: 'h-4 w-4' }),
                        ' Sync from Revera Android App (QR)',
                      ],
                    }),
                  l &&
                    f.jsxs('button', {
                      disabled: G !== null,
                      onClick: F,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white disabled:opacity-60',
                      children: [
                        f.jsx(FN, { className: 'h-3.5 w-3.5' }),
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
function hv({ open: i, onClose: l, prefs: o, onUpdatePrefs: u, onNotify: c }) {
  return f.jsx(ph, {
    open: i,
    onClose: l,
    title: f.jsxs('span', {
      className: 'flex items-center gap-2',
      children: [f.jsx(ks, { className: 'h-4 w-4 text-[#1ed760]' }), ' Media Hub Settings'],
    }),
    subtitle: 'Audio pipeline, visual theme, fallback providers & cache',
    children: f.jsxs('div', {
      className: 'space-y-5',
      children: [
        f.jsxs(sd, {
          title: 'Audio & Playback',
          icon: f.jsx(dx, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
          children: [
            f.jsx(gi, {
              title: 'Preferred Stream Format',
              subtitle: 'Used by server audio pipeline & offline downloads',
              right: f.jsx(ud, {
                ariaLabel: 'Audio format',
                value: o.audio_format,
                options: [
                  { value: 'flac', label: 'FLAC (Lossless)' },
                  { value: 'opus', label: 'Opus (High Efficiency)' },
                  { value: 'aac', label: 'AAC' },
                  { value: 'mp3', label: 'MP3' },
                ],
                onChange: (m) => void u({ audio_format: m }),
              }),
            }),
            f.jsx(gi, {
              title: 'Target Bitrate',
              subtitle: 'Applies to lossy transcoding & casting',
              right: f.jsx(ud, {
                ariaLabel: 'Audio bitrate',
                value: o.audio_bitrate,
                options: [
                  { value: '320k', label: '320 kbps' },
                  { value: '256k', label: '256 kbps' },
                  { value: '192k', label: '192 kbps' },
                  { value: '128k', label: '128 kbps' },
                ],
                onChange: (m) => void u({ audio_bitrate: m }),
              }),
            }),
            f.jsx(gi, {
              title: 'Automix Crossfade',
              subtitle: 'Smooth overlap transition between queued tracks',
              right: f.jsx(ud, {
                ariaLabel: 'Crossfade duration',
                value: String(o.crossfade_s),
                options: [
                  { value: '0', label: 'Off' },
                  { value: '2', label: '2s' },
                  { value: '4', label: '4s' },
                  { value: '8', label: '8s' },
                ],
                onChange: (m) => void u({ crossfade_s: Number(m) }),
              }),
            }),
            f.jsx(gi, {
              title: 'Volume Normalization',
              subtitle: 'Keep perceived loudness consistent across providers',
              right: f.jsx(od, {
                ariaLabel: 'Volume normalization',
                checked: o.normalize_volume,
                onChange: (m) => void u({ normalize_volume: m }),
              }),
            }),
          ],
        }),
        f.jsx(sd, {
          title: 'Appearance & Effects',
          icon: f.jsx(GN, { className: 'h-3.5 w-3.5 text-sky-400' }),
          children: f.jsx(gi, {
            title: 'AMOLED Pure Black',
            subtitle: 'True #000000 background for OLED displays',
            right: f.jsx(od, {
              ariaLabel: 'AMOLED mode',
              checked: o.amoled_mode,
              onChange: (m) => void u({ amoled_mode: m }),
            }),
          }),
        }),
        f.jsxs(sd, {
          title: 'Providers & Cache',
          icon: f.jsx(hh, { className: 'h-3.5 w-3.5 text-amber-400' }),
          children: [
            f.jsx(gi, {
              title: 'Built-in Fallback Providers',
              subtitle:
                'Use YouTube Music & Deezer Charts automatically when extensions return empty',
              right: f.jsx(od, {
                ariaLabel: 'Built-in fallback providers',
                checked: o.builtin_fallback,
                onChange: (m) => void u({ builtin_fallback: m }),
              }),
            }),
            f.jsx(gi, {
              title: 'Stream & Metadata Cache',
              subtitle: 'Clear cached audio URLs & home shelf snapshots',
              right: f.jsxs('button', {
                type: 'button',
                onClick: async () => {
                  try {
                    (await Mt('/api/v1/cache/clear', { method: 'POST' }), c('Cache cleared'));
                  } catch (m) {
                    c(m.message);
                  }
                },
                className:
                  'flex items-center gap-1.5 rounded-full bg-red-500/20 px-3.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/30',
                children: [f.jsx(cx, { className: 'h-3.5 w-3.5' }), ' Clear'],
              }),
            }),
          ],
        }),
        f.jsxs('div', {
          className:
            'flex items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[11px] text-white/50',
          children: [
            f.jsx(zN, { className: 'h-4 w-4 shrink-0 text-[#1ed760]' }),
            f.jsx('span', { children: 'Changes sync immediately to your Media Hub instance.' }),
          ],
        }),
      ],
    }),
  });
}
function d4({
  extensions: i,
  repos: l,
  onRefresh: o,
  onAddRepo: u,
  onUploadZip: c,
  onToggleExtension: m,
  onApproveUpdate: d,
  onMoveExtension: p,
}) {
  const [x, b] = z.useState('');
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
                  f.jsx(sr, { className: 'h-4 w-4 text-[#1ed760]' }),
                  ' Revera Extension Store',
                ],
              }),
              f.jsxs('button', {
                onClick: o,
                className:
                  'flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15',
                children: [f.jsx(ox, { className: 'h-3 w-3' }), ' Sync'],
              }),
            ],
          }),
          f.jsxs('div', {
            className: 'flex flex-wrap gap-2',
            children: [
              f.jsx('input', {
                value: x,
                onChange: (g) => b(g.target.value),
                placeholder: 'Add index.json repo URL...',
                className:
                  'min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40',
              }),
              f.jsx('button', {
                onClick: async () => {
                  x.trim() && (await u(x.trim()), b(''));
                },
                className: 'rounded-full bg-[#1ed760] px-4 py-2 text-xs font-bold text-black',
                children: 'Add Repo',
              }),
              f.jsxs('label', {
                className:
                  'flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/15',
                children: [
                  f.jsx(_N, { className: 'h-3.5 w-3.5' }),
                  ' .zip',
                  f.jsx('input', {
                    type: 'file',
                    accept: '.zip',
                    className: 'hidden',
                    onChange: (g) => {
                      var w;
                      const y = (w = g.target.files) == null ? void 0 : w[0];
                      y && c(y);
                    },
                  }),
                ],
              }),
            ],
          }),
          l.length > 0 &&
            f.jsx('div', {
              className: 'flex flex-wrap gap-1.5',
              children: l.map((g) =>
                f.jsx(
                  'span',
                  {
                    className: 'rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] text-white/60',
                    children: g,
                  },
                  g
                )
              ),
            }),
        ],
      }),
      f.jsx('div', {
        className: 'space-y-2.5',
        children: i.map((g, y) =>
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
                        f.jsx('span', { className: 'truncate', children: g.name }),
                        f.jsxs('span', {
                          className: 'text-[11px] text-white/45',
                          children: ['v', g.version],
                        }),
                        g.private &&
                          f.jsx('span', {
                            className:
                              'rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300',
                            children: 'Private',
                          }),
                      ],
                    }),
                    f.jsxs('div', {
                      className: 'text-xs text-white/50',
                      children: ['by ', g.author],
                    }),
                    g.error_count > 0 &&
                      f.jsxs('div', {
                        className: 'mt-1 flex items-center gap-1 text-[11px] text-amber-300',
                        children: [
                          f.jsx(JN, { className: 'h-3 w-3' }),
                          ' Errors: ',
                          g.error_count,
                          '/3 (',
                          g.last_error,
                          ')',
                        ],
                      }),
                  ],
                }),
                f.jsxs('div', {
                  className: 'flex shrink-0 items-center gap-1.5',
                  children: [
                    p &&
                      f.jsxs(f.Fragment, {
                        children: [
                          f.jsx('button', {
                            type: 'button',
                            'aria-label': 'Move priority up',
                            disabled: y === 0,
                            onClick: () => void p(g.id, -1),
                            className:
                              'rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25',
                            children: f.jsx(EN, { className: 'h-3.5 w-3.5' }),
                          }),
                          f.jsx('button', {
                            type: 'button',
                            'aria-label': 'Move priority down',
                            disabled: y === i.length - 1,
                            onClick: () => void p(g.id, 1),
                            className:
                              'rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25',
                            children: f.jsx(jN, { className: 'h-3.5 w-3.5' }),
                          }),
                        ],
                      }),
                    g.pending_update &&
                      f.jsxs('button', {
                        onClick: () => void d(g.id),
                        className:
                          'rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black',
                        children: ['Approve v', g.pending_update.version],
                      }),
                    f.jsx('button', {
                      onClick: () => void m(g.id, !g.enabled),
                      className: `rounded-full px-3.5 py-1.5 text-xs font-bold ${g.enabled ? 'bg-[#1ed760] text-black' : 'bg-white/10 text-white/75'}`,
                      children: g.enabled ? 'Enabled' : 'Disabled',
                    }),
                  ],
                }),
              ],
            },
            g.id
          )
        ),
      }),
    ],
  });
}
const h4 = {
  spotify_cdp: 'Spotify Bridge',
  ad_mute: 'Ad-Mute',
  connect_control: 'Connect Control',
};
function m4({
  open: i,
  user: l,
  capabilities: o,
  sessionUrl: u,
  onClose: c,
  onOpenLogin: m,
  onOpenStore: d,
  onOpenSettings: p,
  onOpenTv: x,
  onOpenPassQr: b,
  onCreateSession: g,
  onLogout: y,
}) {
  if (!i) return null;
  const w = Object.entries(h4).map(([T, j]) => {
      const O = o[T] === 'available';
      return { key: T, label: j, active: O };
    }),
    A = Array.isArray(o.private_plugins_loaded) ? o.private_plugins_loaded : [];
  return f.jsx('div', {
    onClick: c,
    className:
      'fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-4',
    children: f.jsxs('div', {
      onClick: (T) => T.stopPropagation(),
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
              children: f.jsx(qs, { className: 'h-4 w-4' }),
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
              children: [f.jsx(ix, { className: 'h-4 w-4 text-[#1ed760]' }), ' Switch Account'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), d());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(sr, { className: 'h-4 w-4 text-[#1ed760]' }), ' Extension Store'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), p());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(ks, { className: 'h-4 w-4 text-amber-400' }), ' Settings'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), x());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(mh, { className: 'h-4 w-4 text-purple-400' }), ' TV / Cast UI'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), g());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(fx, { className: 'h-4 w-4 text-sky-400' }), ' Group Session'],
            }),
            f.jsxs('button', {
              onClick: () => {
                (c(), b());
              },
              className:
                'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
              children: [f.jsx(dh, { className: 'h-4 w-4 text-white/75' }), ' PassSender QR'],
            }),
          ],
        }),
        u &&
          f.jsxs('div', {
            className:
              'flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs',
            children: [
              f.jsx('span', { className: 'truncate text-white/80', children: u }),
              f.jsxs('button', {
                onClick: () => navigator.clipboard.writeText(u),
                className:
                  'flex shrink-0 items-center gap-1 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black',
                children: [f.jsx(fh, { className: 'h-3 w-3' }), ' Copy'],
              }),
            ],
          }),
        f.jsxs('div', {
          className: 'flex flex-wrap gap-1.5',
          children: [
            w.map((T) =>
              f.jsxs(
                'span',
                {
                  className: `rounded-full px-2.5 py-1 text-[10px] font-medium ${T.active ? 'bg-[#1ed760]/15 text-[#1ed760]' : 'bg-white/[0.07] text-white/45'}`,
                  children: [T.label, ': ', T.active ? 'Ready' : 'Off'],
                },
                T.key
              )
            ),
            A.length > 0 &&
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
          children: [f.jsx(BN, { className: 'h-3.5 w-3.5' }), ' Sign Out'],
        }),
      ],
    }),
  });
}
function mv(i) {
  if (!Number.isFinite(i) || i <= 0) return '0:00';
  const l = Math.floor(i / 60),
    o = Math.floor(i % 60);
  return `${l}:${o < 10 ? '0' : ''}${o}`;
}
function p4({
  track: i,
  isPlaying: l,
  colors: o,
  currentTime: u,
  duration: c,
  shuffle: m,
  repeat: d,
  liked: p,
  lyrics: x,
  queue: b,
  onBack: g,
  onTogglePlay: y,
  onPrev: w,
  onNext: A,
  onSeek: T,
  onToggleShuffle: j,
  onToggleRepeat: O,
  onToggleLike: U,
  onSelectTrack: H,
}) {
  const [Y, X] = z.useState('lyrics'),
    [Q, W] = z.useState([]),
    G = z.useRef(null),
    k = x.length ? Math.min(x.length - 1, Math.floor(c > 0 ? (u / c) * x.length : u / 4)) : 0;
  (z.useEffect(() => {
    Y === 'lyrics' &&
      G.current &&
      G.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [Y, k]),
    z.useEffect(() => {
      Y === 'devices' &&
        Mt('/api/v1/cast/devices')
          .then((P) => W(P.devices || []))
          .catch(() => W([]));
    }, [Y]));
  const $ = c > 0 ? Math.min(100, (u / c) * 100) : 0;
  return f.jsxs('div', {
    className:
      'relative flex min-h-[82vh] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-black/75 p-8',
    children: [
      f.jsx(or, { colors: o, amoled: !1 }),
      f.jsxs('div', {
        className: 'relative z-10 flex items-center justify-between',
        children: [
          f.jsxs('button', {
            'data-tv-focusable': 'true',
            onClick: g,
            className:
              'tv-focus glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold',
            children: [f.jsx(AN, { className: 'h-4 w-4' }), ' Back'],
          }),
          f.jsx('div', {
            className: 'flex items-center gap-2',
            children: [
              ['lyrics', 'Lyrics', kN],
              ['queue', 'Queue', sx],
              ['devices', 'Connect', Ha],
            ].map(([P, it, dt]) =>
              f.jsxs(
                'button',
                {
                  'data-tv-focusable': 'true',
                  onClick: () => X(P),
                  className: `tv-focus flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${Y === P ? 'bg-white text-black' : 'bg-white/10 text-white/80 hover:bg-white/15'}`,
                  children: [f.jsx(dt, { className: 'h-3.5 w-3.5' }), ' ', it],
                },
                P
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
                  f.jsx(Xt.img, {
                    src: (i == null ? void 0 : i.artwork) || `${Re}/icon.png`,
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
                          style: { width: `${$}%` },
                        }),
                      }),
                      f.jsx('input', {
                        type: 'range',
                        'aria-label': 'Seek',
                        min: 0,
                        max: Math.max(c, 1),
                        step: 1,
                        value: Math.min(u, Math.max(c, 1)),
                        onChange: (P) => T(Number(P.target.value)),
                        className: 'absolute inset-0 h-5 w-full cursor-pointer opacity-0',
                      }),
                    ],
                  }),
                  f.jsxs('div', {
                    className:
                      'flex justify-between text-xs font-medium tabular-nums text-white/50',
                    children: [
                      f.jsx('span', { children: mv(u) }),
                      f.jsx('span', { children: mv(c) }),
                    ],
                  }),
                ],
              }),
              f.jsxs('div', {
                className: 'mt-5 flex items-center gap-3',
                children: [
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: j,
                    className: `tv-focus rounded-full p-3 ${m ? 'text-[#1ed760]' : 'text-white/60'}`,
                    children: f.jsx(rx, { className: 'h-5 w-5' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: w,
                    className: 'tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20',
                    children: f.jsx(ir, { className: 'h-6 w-6' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: y,
                    className: 'tv-focus rounded-full bg-[#1ed760] p-5 text-black shadow-lg',
                    children: l
                      ? f.jsx(ar, { className: 'h-7 w-7' })
                      : f.jsx(ji, { className: 'h-7 w-7 fill-current' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: A,
                    className: 'tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20',
                    children: f.jsx(lr, { className: 'h-6 w-6' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: O,
                    className: `tv-focus rounded-full p-3 ${d ? 'text-[#1ed760]' : 'text-white/60'}`,
                    children: f.jsx(ux, { className: 'h-5 w-5' }),
                  }),
                  f.jsx('button', {
                    'data-tv-focusable': 'true',
                    onClick: U,
                    className: `tv-focus rounded-full p-3 ${p ? 'text-[#f43f72]' : 'text-white/60'}`,
                    children: f.jsx(lx, { className: `h-5 w-5 ${p ? 'fill-current' : ''}` }),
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
                    x.length === 0
                      ? f.jsx('p', {
                          className: 'text-sm text-white/50',
                          children: 'Synced lyrics will appear here once a track plays.',
                        })
                      : x.map((P, it) => {
                          const dt = it === k;
                          return f.jsx(
                            'p',
                            {
                              ref: dt ? G : null,
                              className: `text-lg font-semibold leading-relaxed transition-opacity ${dt ? 'text-white' : 'text-white/40'}`,
                              children: P,
                            },
                            it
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
                      : b.map((P, it) =>
                          f.jsxs(
                            'button',
                            {
                              'data-tv-focusable': 'true',
                              onClick: () => H(P),
                              className:
                                'tv-focus flex w-full items-center gap-3 rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                              children: [
                                f.jsx('img', {
                                  src: P.artwork || `${Re}/icon.png`,
                                  alt: '',
                                  className: 'h-11 w-11 rounded-xl object-cover',
                                }),
                                f.jsxs('div', {
                                  className: 'min-w-0',
                                  children: [
                                    f.jsx('div', {
                                      className: 'truncate text-sm font-semibold',
                                      children: P.title,
                                    }),
                                    f.jsx('div', {
                                      className: 'truncate text-xs text-white/55',
                                      children: P.artist,
                                    }),
                                  ],
                                }),
                              ],
                            },
                            `${P.title}-${it}`
                          )
                        ),
                }),
              Y === 'devices' &&
                f.jsx('div', {
                  className: 'space-y-2',
                  children:
                    Q.length === 0
                      ? f.jsx('p', {
                          className: 'text-sm text-white/50',
                          children: 'No LAN Chromecast or HA speakers discovered yet.',
                        })
                      : Q.map((P) =>
                          f.jsxs(
                            'button',
                            {
                              'data-tv-focusable': 'true',
                              onClick: () => {
                                P.kind === 'home_assistant'
                                  ? Mt('/api/v1/cast/ha-play', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        entity_id: P.id,
                                        track_url: (i == null ? void 0 : i.streamUrl) || '',
                                        title: (i == null ? void 0 : i.title) || 'Revera Media Hub',
                                      }),
                                    })
                                  : Mt('/api/v1/cast/play', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        device_id: P.id,
                                        title: (i == null ? void 0 : i.title) || 'Revera Media Hub',
                                      }),
                                    });
                              },
                              className:
                                'tv-focus flex w-full items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3 text-sm font-semibold hover:bg-white/[0.12]',
                              children: [
                                f.jsx('span', { children: P.name }),
                                f.jsx(Ha, { className: 'h-4 w-4 text-[#1ed760]' }),
                              ],
                            },
                            P.id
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
function y4({
  shelves: i,
  recentTracks: l,
  offlineTracks: o,
  track: u,
  isPlaying: c,
  colors: m,
  currentTime: d,
  duration: p,
  shuffle: x,
  repeat: b,
  liked: g,
  lyrics: y,
  queue: w,
  onPlayTrack: A,
  onTogglePlay: T,
  onPrev: j,
  onNext: O,
  onSeek: U,
  onToggleShuffle: H,
  onToggleRepeat: Y,
  onToggleLike: X,
  onOpenSettings: Q,
  onExitTv: W,
}) {
  var Rt;
  const [G, k] = z.useState('home'),
    [$, P] = z.useState(''),
    [it, dt] = z.useState(!1),
    [yt, St] = z.useState([]),
    gt = [...l, ...o].slice(0, 6),
    F = [
      ...i,
      ...(l.length ? [{ id: 'tv-recent', title: 'Jump Back In', layout: 'grid', items: l }] : []),
      ...(o.length
        ? [{ id: 'tv-offline', title: 'Offline Library', layout: 'grid', items: o }]
        : []),
    ],
    q = u || ((Rt = F[0]) == null ? void 0 : Rt.items[0]) || l[0] || null,
    J = async () => {
      if ($.trim()) {
        dt(!0);
        try {
          const lt = await Mt(`/api/v1/search?q=${encodeURIComponent($)}`);
          St(
            Array.isArray(lt.items) && lt.items.length
              ? lt.items
              : (lt.results || []).flatMap((Pt) => (Array.isArray(Pt.result) ? Pt.result : []))
          );
        } catch {
          St([]);
        } finally {
          dt(!1);
        }
      }
    },
    ct = [
      { id: 'home', label: 'Home', icon: f.jsx(Ud, { className: 'h-5 w-5' }) },
      { id: 'search', label: 'Search', icon: f.jsx(Ku, { className: 'h-5 w-5' }) },
      { id: 'library', label: 'Your Library', icon: f.jsx(Ld, { className: 'h-5 w-5' }) },
      { id: 'now_playing', label: 'Now Playing', icon: f.jsx(YN, { className: 'h-5 w-5' }) },
      { id: 'settings', label: 'Settings', icon: f.jsx(ks, { className: 'h-5 w-5' }) },
      { id: 'exit', label: 'Mobile UI', icon: f.jsx(KN, { className: 'h-5 w-5' }) },
    ],
    rt =
      G !== 'now_playing'
        ? f.jsx('div', {
            className: 'fixed right-6 bottom-5 left-28 z-30',
            children: f.jsxs('button', {
              'data-tv-focusable': 'true',
              onClick: () => k('now_playing'),
              className:
                'tv-focus glass-pill flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left',
              children: [
                f.jsxs('div', {
                  className: 'flex min-w-0 items-center gap-3.5',
                  children: [
                    f.jsx('img', {
                      src: (u == null ? void 0 : u.artwork) || `${Re}/icon.png`,
                      alt: '',
                      className: 'h-12 w-12 shrink-0 rounded-xl object-cover',
                    }),
                    f.jsxs('div', {
                      className: 'min-w-0',
                      children: [
                        f.jsx('div', {
                          className: 'truncate text-base font-bold',
                          children: (u == null ? void 0 : u.title) || 'Revera Media Hub TV',
                        }),
                        f.jsx('div', {
                          className: 'truncate text-xs text-white/60',
                          children:
                            (u == null ? void 0 : u.artist) ||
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
                      onClick: (lt) => {
                        (lt.stopPropagation(), j());
                      },
                      children: f.jsx(ir, { className: 'h-4 w-4' }),
                    }),
                    f.jsx('span', {
                      className: 'rounded-full bg-[#1ed760] p-3 text-black',
                      onClick: (lt) => {
                        (lt.stopPropagation(), T());
                      },
                      children: c
                        ? f.jsx(ar, { className: 'h-4 w-4' })
                        : f.jsx(ji, { className: 'h-4 w-4 fill-current' }),
                    }),
                    f.jsx('span', {
                      className: 'rounded-full bg-white/10 p-2.5',
                      onClick: (lt) => {
                        (lt.stopPropagation(), O());
                      },
                      children: f.jsx(lr, { className: 'h-4 w-4' }),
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
      f.jsx(or, { colors: m, amoled: !1 }),
      f.jsx(i4, {
        items: ct,
        activeId: G,
        title: 'Revera TV',
        onSelect: (lt) => {
          lt === 'exit' ? W() : lt === 'settings' ? Q() : k(lt);
        },
        onBack: () => (G !== 'home' ? k('home') : void 0),
        onMediaToggle: T,
        onMediaNext: O,
        onMediaPrev: j,
        bottomBar: rt,
        children: f.jsx(Qs, {
          mode: 'wait',
          children: f.jsx(
            Xt.div,
            {
              initial: { opacity: 0, y: 12 },
              animate: { opacity: 1, y: 0 },
              exit: { opacity: 0, y: -8 },
              transition: { duration: 0.2 },
              children:
                G === 'now_playing'
                  ? f.jsx(p4, {
                      track: u,
                      isPlaying: c,
                      colors: m,
                      currentTime: d,
                      duration: p,
                      shuffle: x,
                      repeat: b,
                      liked: g,
                      lyrics: y,
                      queue: w,
                      onBack: () => k('home'),
                      onTogglePlay: T,
                      onPrev: j,
                      onNext: O,
                      onSeek: U,
                      onToggleShuffle: H,
                      onToggleRepeat: Y,
                      onToggleLike: X,
                      onSelectTrack: A,
                    })
                  : G === 'search'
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
                                value: $,
                                onChange: (lt) => P(lt.target.value),
                                onKeyDown: (lt) => lt.key === 'Enter' && void J(),
                                placeholder: 'Search tracks, artists, or albums...',
                                className:
                                  'tv-focus flex-1 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-3.5 text-base text-white outline-none placeholder:text-white/40',
                              }),
                              f.jsxs('button', {
                                'data-tv-focusable': 'true',
                                onClick: () => void J(),
                                className:
                                  'tv-focus flex items-center gap-2 rounded-2xl bg-[#1ed760] px-7 py-3.5 text-base font-bold text-black',
                                children: [
                                  it && f.jsx(ua, { className: 'h-4 w-4 animate-spin' }),
                                  ' Search',
                                ],
                              }),
                            ],
                          }),
                          f.jsx('div', {
                            className: 'grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4',
                            children: yt.map((lt, Pt) =>
                              f.jsxs(
                                'button',
                                {
                                  'data-tv-focusable': 'true',
                                  onClick: () => {
                                    (A(lt), k('now_playing'));
                                  },
                                  className:
                                    'tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                  children: [
                                    f.jsx('div', {
                                      className:
                                        'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                      children: lt.artwork
                                        ? f.jsx('img', {
                                            src: lt.artwork,
                                            alt: '',
                                            className: 'h-full w-full object-cover',
                                          })
                                        : f.jsx('div', {
                                            className: 'grid h-full w-full place-items-center',
                                            children: f.jsx(wi, {
                                              className: 'h-10 w-10 text-white/40',
                                            }),
                                          }),
                                    }),
                                    f.jsx('div', {
                                      className: 'truncate text-sm font-bold',
                                      children: lt.title,
                                    }),
                                    f.jsx('div', {
                                      className: 'truncate text-xs text-white/55',
                                      children: lt.artist,
                                    }),
                                  ],
                                },
                                `${lt.title}-${Pt}`
                              )
                            ),
                          }),
                        ],
                      })
                    : G === 'library'
                      ? f.jsxs('div', {
                          className: 'space-y-6',
                          children: [
                            f.jsx('h1', {
                              className: 'text-3xl font-bold tracking-tight',
                              children: 'Your Library',
                            }),
                            f.jsx('div', {
                              className: 'grid grid-cols-2 gap-4 lg:grid-cols-4',
                              children: [...o, ...l].map((lt, Pt) =>
                                f.jsxs(
                                  'button',
                                  {
                                    'data-tv-focusable': 'true',
                                    onClick: () => {
                                      (A(lt), k('now_playing'));
                                    },
                                    className:
                                      'tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]',
                                    children: [
                                      f.jsx('div', {
                                        className:
                                          'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                        children: lt.artwork
                                          ? f.jsx('img', {
                                              src: lt.artwork,
                                              alt: '',
                                              className: 'h-full w-full object-cover',
                                            })
                                          : f.jsx('div', {
                                              className: 'grid h-full w-full place-items-center',
                                              children: f.jsx(wi, {
                                                className: 'h-10 w-10 text-white/40',
                                              }),
                                            }),
                                      }),
                                      f.jsx('div', {
                                        className: 'truncate text-sm font-bold',
                                        children: lt.title,
                                      }),
                                      f.jsx('div', {
                                        className: 'truncate text-xs text-white/55',
                                        children: lt.artist,
                                      }),
                                    ],
                                  },
                                  `lib-${Pt}`
                                )
                              ),
                            }),
                          ],
                        })
                      : f.jsxs('div', {
                          className: 'space-y-8 pb-24',
                          children: [
                            q &&
                              f.jsxs('div', {
                                className:
                                  'glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 md:flex-row md:items-center',
                                children: [
                                  f.jsxs('div', {
                                    className: 'flex items-center gap-5',
                                    children: [
                                      f.jsx('img', {
                                        src: q.artwork || `${Re}/icon.png`,
                                        alt: q.title,
                                        className:
                                          'h-24 w-24 shrink-0 rounded-2xl object-cover shadow-2xl',
                                      }),
                                      f.jsxs('div', {
                                        className: 'min-w-0',
                                        children: [
                                          f.jsx('div', {
                                            className:
                                              'text-xs font-bold uppercase tracking-wider text-[#1ed760]',
                                            children: u ? 'Now Playing' : 'Featured',
                                          }),
                                          f.jsx('div', {
                                            className: 'truncate text-2xl font-bold',
                                            children: q.title,
                                          }),
                                          f.jsx('div', {
                                            className: 'truncate text-sm text-white/60',
                                            children: q.artist,
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                  f.jsxs('button', {
                                    'data-tv-focusable': 'true',
                                    onClick: () => {
                                      (A(q), k('now_playing'));
                                    },
                                    className:
                                      'tv-focus flex shrink-0 items-center gap-2 rounded-full bg-[#1ed760] px-6 py-3 text-sm font-bold text-black',
                                    children: [
                                      f.jsx(ji, { className: 'h-4 w-4 fill-current' }),
                                      ' Play Now',
                                    ],
                                  }),
                                ],
                              }),
                            gt.length > 0 &&
                              f.jsx('div', {
                                className: 'grid grid-cols-3 gap-3',
                                children: gt.map((lt, Pt) =>
                                  f.jsxs(
                                    'button',
                                    {
                                      'data-tv-focusable': 'true',
                                      onClick: () => {
                                        (A(lt), k('now_playing'));
                                      },
                                      className:
                                        'tv-focus flex items-center gap-3 overflow-hidden rounded-2xl bg-white/[0.08] pr-3 text-left hover:bg-white/[0.14]',
                                      children: [
                                        f.jsx('img', {
                                          src: lt.artwork || `${Re}/icon.png`,
                                          alt: '',
                                          className: 'h-14 w-14 shrink-0 object-cover',
                                        }),
                                        f.jsxs('div', {
                                          className: 'min-w-0',
                                          children: [
                                            f.jsx('div', {
                                              className: 'truncate text-sm font-bold',
                                              children: lt.title,
                                            }),
                                            f.jsx('div', {
                                              className: 'truncate text-xs text-white/55',
                                              children: lt.artist,
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                    `tv-sd-${Pt}`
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
                                  ].map((lt) =>
                                    f.jsxs(
                                      'button',
                                      {
                                        'data-tv-focusable': 'true',
                                        onClick: () => k(lt.go),
                                        className:
                                          'tv-focus rounded-2xl bg-white/[0.06] p-5 text-left hover:bg-white/[0.12]',
                                        children: [
                                          f.jsx('div', {
                                            className:
                                              'mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#1ed760]/15 text-[#1ed760]',
                                            children: f.jsx(wi, { className: 'h-6 w-6' }),
                                          }),
                                          f.jsx('div', {
                                            className: 'text-base font-bold',
                                            children: lt.title,
                                          }),
                                          f.jsx('div', {
                                            className: 'mt-1 text-xs text-white/55',
                                            children: lt.sub,
                                          }),
                                        ],
                                      },
                                      lt.title
                                    )
                                  ),
                                })
                              : F.map((lt) =>
                                  f.jsx(
                                    hx,
                                    {
                                      title: lt.title,
                                      children: lt.items.map((Pt, E) =>
                                        f.jsxs(
                                          'button',
                                          {
                                            'data-tv-focusable': 'true',
                                            onClick: () => {
                                              (A(Pt), k('now_playing'));
                                            },
                                            className:
                                              'tv-focus w-44 shrink-0 rounded-2xl bg-white/[0.05] p-3 text-left hover:bg-white/[0.12]',
                                            children: [
                                              f.jsx('div', {
                                                className:
                                                  'mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]',
                                                children: Pt.artwork
                                                  ? f.jsx('img', {
                                                      src: Pt.artwork,
                                                      alt: '',
                                                      className: 'h-full w-full object-cover',
                                                    })
                                                  : f.jsx('div', {
                                                      className:
                                                        'grid h-full w-full place-items-center',
                                                      children: f.jsx(wi, {
                                                        className: 'h-10 w-10 text-white/40',
                                                      }),
                                                    }),
                                              }),
                                              f.jsx('div', {
                                                className: 'truncate text-sm font-bold',
                                                children: Pt.title,
                                              }),
                                              f.jsx('div', {
                                                className: 'truncate text-xs text-white/55',
                                                children: Pt.artist,
                                              }),
                                            ],
                                          },
                                          `${lt.id}-${E}`
                                        )
                                      ),
                                    },
                                    lt.id
                                  )
                                ),
                          ],
                        }),
            },
            G
          ),
        }),
      }),
    ],
  });
}
const pv = {
  audio_format: 'flac',
  audio_bitrate: '320k',
  crossfade_s: 4,
  amoled_mode: !1,
  accent_color: '#1ed760',
  builtin_fallback: !0,
  normalize_volume: !0,
};
function g4() {
  const i =
      window.location.pathname.endsWith('/tv') ||
      window.location.pathname.endsWith('/cast-receiver'),
    [l, o] = z.useState(i),
    [u, c] = z.useState('home'),
    [m, d] = z.useState(!0),
    [p, x] = z.useState([]),
    [b, g] = z.useState([]),
    [y, w] = z.useState([]),
    [A, T] = z.useState([]),
    [j, O] = z.useState({}),
    [U, H] = z.useState(''),
    [Y, X] = z.useState(!1),
    [Q, W] = z.useState([]),
    [G, k] = z.useState([]),
    [$, P] = z.useState(null),
    [it, dt] = z.useState(!1),
    [yt, St] = z.useState(0),
    [gt, F] = z.useState(0),
    [q, J] = z.useState(1),
    [ct, rt] = z.useState(!1),
    [Rt, lt] = z.useState(!1),
    [Pt, E] = z.useState(!1),
    [Z, st] = z.useState(!1),
    [ot, bt] = z.useState(!1),
    [Ct, Tt] = z.useState(!1),
    [et, mt] = z.useState(pv),
    [Ze, Al] = z.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [Gn, nn] = z.useState([]),
    [ae, kt] = z.useState([]),
    [an, Ya] = z.useState([]),
    [En, Ei] = z.useState(''),
    [qt, ca] = z.useState(null),
    [El, Xn] = z.useState(!1),
    [Cl, Ga] = z.useState(!1),
    [pe, Xa] = z.useState(null),
    [Ci, Ks] = z.useState(''),
    oe = z.useRef(null),
    ye = z.useCallback((K) => {
      (Ks(K), window.setTimeout(() => Ks(''), 3200));
    }, []),
    ze = z.useCallback(async () => {
      try {
        const K = await Mt('/api/v1/auth/me');
        if ((ca(K), !K.authenticated)) {
          (Xn(!0), d(!1));
          return;
        }
        Xn(!1);
        const [zt, Yt, Dt, ge, le] = await Promise.all([
          Mt('/api/v1/status'),
          Mt('/api/v1/library/home'),
          Mt('/api/v1/extensions').catch(() => ({ extensions: [], repos: [] })),
          Mt('/api/v1/history/recent').catch(() => ({ items: [] })),
          Mt('/api/v1/settings').catch(() => ({ prefs: pv })),
        ]);
        (O(zt.capabilities || {}),
          x(Yt.shelves || []),
          w(Dt.extensions || []),
          T(Dt.repos || []),
          g(ge.items || []),
          le.prefs && mt(le.prefs));
        const Wt = await t4();
        kt(Wt.map((Is) => ({ title: Is.name, artist: 'Offline OPFS' })));
      } catch {
      } finally {
        d(!1);
      }
    }, []);
  (z.useEffect(() => {
    ze();
    const K = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      zt = new WebSocket(`${K}//${window.location.host}${Re}/ws`);
    return (
      (zt.onmessage = (Yt) => {
        try {
          const Dt = JSON.parse(Yt.data);
          (Dt.event === 'extensions_changed' ||
            Dt.event === 'extensions_updated' ||
            Dt.event === 'pass_received') &&
            ze();
        } catch {}
      }),
      () => zt.close()
    );
  }, [ze]),
    z.useEffect(() => {
      $ != null && $.artwork && IN($.artwork).then(Al);
    }, [$]),
    z.useEffect(() => {
      oe.current && (oe.current.volume = q);
    }, [q]));
  const gn = async (K) => {
      var zt, Yt, Dt, ge, le;
      (P(K),
        St(0),
        F(K.duration_s || 0),
        E(!1),
        G.some((Wt) => Wt.title === K.title && Wt.artist === K.artist) || k((Wt) => [...Wt, K]));
      try {
        let Wt = K.objectUrl || '';
        if (!Wt) {
          const Qn = await Mt('/api/v1/resolve/audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: K.title, artist: K.artist, uri: K.uri }),
          });
          ((Wt =
            ((Yt = (zt = Qn.source) == null ? void 0 : zt.result) == null ? void 0 : Yt.url) || ''),
            Wt &&
              P((ln) => {
                var Za;
                return (
                  ln && {
                    ...ln,
                    streamUrl: Wt,
                    provider:
                      ln.provider || ((Za = Qn.source) == null ? void 0 : Za.extension_name),
                  }
                );
              }));
        }
        (Wt && oe.current
          ? ((oe.current.src = Wt), await oe.current.play(), dt(!0))
          : Wt || ye('No audio-source plugin resolved this track'),
          'mediaSession' in navigator &&
            (navigator.mediaSession.metadata = new MediaMetadata({
              title: K.title,
              artist: K.artist,
              artwork: K.artwork ? [{ src: K.artwork }] : [],
            })));
        const ur =
          ((le =
            (ge =
              (Dt = (
                await Mt('/api/v1/resolve/lyrics', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: K.title, artist: K.artist }),
                }).catch(() => ({ lyrics: [] }))
              ).lyrics) == null
                ? void 0
                : Dt.find((Qn) => {
                    var ln;
                    return Array.isArray((ln = Qn.result) == null ? void 0 : ln.lines);
                  })) == null
              ? void 0
              : ge.result) == null
            ? void 0
            : le.lines) || [];
        nn(ur);
      } catch (Wt) {
        ye(Wt.message);
      }
    },
    Ml = () => {
      oe.current && (it ? (oe.current.pause(), dt(!1)) : (oe.current.play(), dt(!0)));
    },
    Ps = (K) => {
      oe.current && ((oe.current.currentTime = K), St(K));
    },
    ie = (K) => {
      if (!G.length) return;
      if (ct && G.length > 1) {
        const Dt = Math.floor(Math.random() * G.length);
        gn(G[Dt]);
        return;
      }
      const Yt =
        (($ ? G.findIndex((Dt) => Dt.title === $.title && Dt.artist === $.artist) : -1) +
          K +
          G.length) %
        G.length;
      gn(G[Yt]);
    },
    Js = async () => {
      if (U.trim()) {
        X(!0);
        try {
          const K = await Mt(`/api/v1/search?q=${encodeURIComponent(U)}`),
            zt =
              Array.isArray(K.items) && K.items.length
                ? K.items
                : (K.results || []).flatMap((Yt) => (Array.isArray(Yt.result) ? Yt.result : []));
          (W(zt), zt.length === 0 && ye('No results from active search plugins'));
        } catch (K) {
          ye(K.message);
        } finally {
          X(!1);
        }
      }
    },
    Dl = async () => {
      try {
        const K = await Mt('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Live Collaborative Session' }),
        });
        (Ei(K.share_url), ye('Collaborative session ready'));
      } catch (K) {
        ye(K.message);
      }
    },
    Ol = async (K) => {
      const zt = { ...et, ...K };
      mt(zt);
      try {
        (await Mt('/api/v1/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(K),
        }),
          ye('Settings saved'));
      } catch (Yt) {
        ye(Yt.message);
      }
    },
    Qa = async () => {
      const K = !Pt;
      (E(K),
        $ &&
          (await Mt(`/api/v1/user/like?liked=${K}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify($),
          }).catch(() => {})));
    },
    Fs = f.jsx('audio', {
      ref: oe,
      'x-webkit-airplay': 'allow',
      onTimeUpdate: () => {
        var K;
        return St(((K = oe.current) == null ? void 0 : K.currentTime) || 0);
      },
      onLoadedMetadata: () => {
        var K;
        return F(
          ((K = oe.current) == null ? void 0 : K.duration) ||
            ($ == null ? void 0 : $.duration_s) ||
            0
        );
      },
      onEnded: () => {
        Rt && oe.current
          ? ((oe.current.currentTime = 0), oe.current.play())
          : G.length > 1
            ? ie(1)
            : dt(!1);
      },
    });
  if (l)
    return f.jsxs(f.Fragment, {
      children: [
        Fs,
        f.jsx(cv, { message: Ci }),
        f.jsx(y4, {
          shelves: p,
          recentTracks: b,
          offlineTracks: ae,
          track: $,
          isPlaying: it,
          colors: Ze,
          currentTime: yt,
          duration: gt,
          shuffle: ct,
          repeat: Rt,
          liked: Pt,
          lyrics: Gn,
          queue: G,
          onPlayTrack: gn,
          onTogglePlay: Ml,
          onPrev: () => ie(-1),
          onNext: () => ie(1),
          onSeek: Ps,
          onToggleShuffle: () => rt((K) => !K),
          onToggleRepeat: () => lt((K) => !K),
          onToggleLike: () => void Qa(),
          onOpenSettings: () => Tt(!0),
          onExitTv: () => o(!1),
        }),
        f.jsx(hv, { open: Ct, onClose: () => Tt(!1), prefs: et, onUpdatePrefs: Ol, onNotify: ye }),
      ],
    });
  const $s =
    u === 'home'
      ? 'Home'
      : u === 'search'
        ? 'Search'
        : u === 'library'
          ? 'Your Library'
          : 'Extension Store';
  return f.jsxs('div', {
    className: `relative min-h-screen text-white ${et.amoled_mode ? 'bg-black' : 'bg-[#07070b]'}`,
    children: [
      f.jsx(or, { colors: Ze, amoled: et.amoled_mode }),
      Fs,
      f.jsx(cv, { message: Ci }),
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
                    src: `${Re}/icon.png`,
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
                        children: (qt == null ? void 0 : qt.display_name) || 'Home Assistant',
                      }),
                    ],
                  }),
                ],
              }),
              [
                ['home', 'Home', Ud],
                ['search', 'Search', Ku],
                ['library', 'Your Library', Ld],
                ['store', 'Extension Store', sr],
              ].map(([K, zt, Yt]) =>
                f.jsxs(
                  'button',
                  {
                    onClick: () => c(K),
                    className: `revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${u === K ? 'bg-white text-black' : 'text-white/75 hover:bg-white/[0.08] hover:text-white'}`,
                    children: [f.jsx(Yt, { className: 'h-4 w-4' }), ' ', zt],
                  },
                  K
                )
              ),
              f.jsxs('div', {
                className: 'mt-auto space-y-1.5 border-t border-white/[0.08] pt-3',
                children: [
                  f.jsxs('button', {
                    onClick: () => Tt(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(ks, { className: 'h-4 w-4' }), ' Settings'],
                  }),
                  f.jsxs('button', {
                    onClick: () => bt(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(Ha, { className: 'h-4 w-4' }), ' Cast / AirPlay'],
                  }),
                  f.jsxs('button', {
                    onClick: () => void Dl(),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(fx, { className: 'h-4 w-4' }), ' Group Session'],
                  }),
                  f.jsxs('button', {
                    onClick: () => o(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [f.jsx(mh, { className: 'h-4 w-4' }), ' TV / Cast UI'],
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
                  f.jsx('h1', { className: 'text-[26px] font-bold tracking-tight', children: $s }),
                  f.jsxs('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      f.jsx('button', {
                        onClick: () => bt(!0),
                        title: 'Cast / AirPlay',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: f.jsx(Ha, { className: 'h-5 w-5' }),
                      }),
                      f.jsx('button', {
                        onClick: () => Tt(!0),
                        title: 'Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: f.jsx(ks, { className: 'h-5 w-5' }),
                      }),
                      f.jsxs('button', {
                        onClick: () => Ga(!0),
                        title: 'Status & Alerts',
                        className:
                          'relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: [
                          f.jsx(CN, { className: 'h-5 w-5' }),
                          f.jsx('span', {
                            className: 'absolute top-2 right-2 h-2 w-2 rounded-full bg-[#1ed760]',
                          }),
                        ],
                      }),
                      f.jsx('button', {
                        onClick: () => Ga(!0),
                        title: 'Account & Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full bg-[#f43f72] text-sm font-bold text-black shadow-md transition-transform active:scale-95',
                        children:
                          qt != null && qt.avatar_url
                            ? f.jsx('img', {
                                src: qt.avatar_url,
                                alt: '',
                                className: 'h-9 w-9 rounded-full object-cover',
                              })
                            : ((qt == null ? void 0 : qt.display_name) || 'R')
                                .slice(0, 1)
                                .toUpperCase(),
                      }),
                    ],
                  }),
                ],
              }),
              f.jsx(Qs, {
                mode: 'wait',
                children: f.jsxs(
                  Xt.div,
                  {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    exit: { opacity: 0, y: -8 },
                    transition: { duration: 0.18 },
                    children: [
                      u === 'home' &&
                        f.jsx(o4, {
                          loading: m,
                          shelves: p,
                          recentTracks: b,
                          offlineTracks: ae,
                          onPlayTrack: gn,
                          onOpenStore: () => c('store'),
                          onOpenSearch: () => c('search'),
                        }),
                      u === 'search' &&
                        f.jsxs('div', {
                          className: 'space-y-4',
                          children: [
                            f.jsxs('div', {
                              className: 'flex gap-2',
                              children: [
                                f.jsx('input', {
                                  value: U,
                                  onChange: (K) => H(K.target.value),
                                  onKeyDown: (K) => K.key === 'Enter' && void Js(),
                                  placeholder: 'Songs, artists, podcasts...',
                                  className:
                                    'flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[#1ed760]',
                                }),
                                f.jsxs('button', {
                                  onClick: () => void Js(),
                                  disabled: Y,
                                  className:
                                    'flex items-center gap-2 rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black disabled:opacity-60',
                                  children: [
                                    Y && f.jsx(ua, { className: 'h-4 w-4 animate-spin' }),
                                    ' Search',
                                  ],
                                }),
                              ],
                            }),
                            f.jsx('div', {
                              className: 'space-y-2',
                              children: Q.map((K, zt) =>
                                f.jsxs(
                                  'div',
                                  {
                                    className:
                                      'flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5 transition hover:bg-white/[0.09]',
                                    children: [
                                      f.jsxs('button', {
                                        onClick: () => void gn(K),
                                        className:
                                          'flex min-w-0 flex-1 items-center gap-3 text-left',
                                        children: [
                                          f.jsx('img', {
                                            src: K.artwork || `${Re}/icon.png`,
                                            alt: '',
                                            className: 'h-11 w-11 shrink-0 rounded-xl object-cover',
                                          }),
                                          f.jsxs('div', {
                                            className: 'min-w-0',
                                            children: [
                                              f.jsx('div', {
                                                className: 'truncate text-sm font-semibold',
                                                children: K.title,
                                              }),
                                              f.jsxs('div', {
                                                className: 'truncate text-xs text-white/55',
                                                children: [
                                                  K.artist,
                                                  K.provider ? ` · ${K.provider}` : '',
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
                                              (k((Yt) => [...Yt, K]), ye('Added to queue'));
                                            },
                                            title: 'Add to Queue',
                                            className:
                                              'rounded-full bg-white/10 p-2 text-white/80 hover:bg-white/15',
                                            children: f.jsx(XN, { className: 'h-3.5 w-3.5' }),
                                          }),
                                          f.jsx('button', {
                                            onClick: () => void WN(K).then(() => void ze()),
                                            className:
                                              'rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15',
                                            children: 'Save Offline',
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  `${K.title}-${zt}`
                                )
                              ),
                            }),
                          ],
                        }),
                      u === 'library' &&
                        f.jsx(c4, {
                          offlineTracks: ae,
                          localTracks: an,
                          recentTracks: b,
                          onPlayTrack: gn,
                          onPickLocalFolder: (K) => {
                            K &&
                              Ya(
                                Array.from(K)
                                  .filter((zt) => zt.type.startsWith('audio/'))
                                  .map((zt) => ({
                                    title: zt.name,
                                    artist: 'Local File',
                                    objectUrl: URL.createObjectURL(zt),
                                  }))
                              );
                          },
                          onOpenStore: () => c('store'),
                        }),
                      u === 'store' &&
                        f.jsx(d4, {
                          extensions: y,
                          repos: A,
                          onRefresh: () => void ze(),
                          onAddRepo: async (K) => {
                            (await Mt('/api/v1/extensions/repos', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ url: K }),
                            }),
                              await ze());
                          },
                          onUploadZip: async (K) => {
                            const zt = new FormData();
                            (zt.append('file', K),
                              await fetch(`${Re}/api/v1/extensions/upload`, {
                                method: 'POST',
                                body: zt,
                              }),
                              await ze());
                          },
                          onToggleExtension: async (K, zt) => {
                            (await Mt(`/api/v1/extensions/${K}/toggle?enabled=${zt}`, {
                              method: 'POST',
                            }),
                              await ze());
                          },
                          onApproveUpdate: async (K) => {
                            (await Mt(`/api/v1/extensions/${K}/approve-update`, { method: 'POST' }),
                              await ze());
                          },
                          onMoveExtension: async (K, zt) => {
                            const Yt = y.findIndex((Wt) => Wt.id === K),
                              Dt = Yt + zt;
                            if (Yt < 0 || Dt < 0 || Dt >= y.length) return;
                            const ge = [...y],
                              [le] = ge.splice(Yt, 1);
                            (ge.splice(Dt, 0, le),
                              w(ge),
                              await Mt('/api/v1/extensions/priority', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  area: 'audio-source',
                                  ordered_ids: ge.map((Wt) => Wt.id),
                                }),
                              }),
                              ye('Extension priority updated'));
                          },
                        }),
                    ],
                  },
                  u
                ),
              }),
            ],
          }),
        ],
      }),
      $ &&
        f.jsx('div', {
          className: 'fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96',
          style: { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' },
          children: f.jsxs('div', {
            className:
              'glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5',
            children: [
              f.jsxs('button', {
                onClick: () => st(!0),
                className: 'flex min-w-0 flex-1 items-center gap-3 text-left',
                children: [
                  f.jsx('img', {
                    src: $.artwork || `${Re}/icon.png`,
                    alt: '',
                    className: 'h-10 w-10 shrink-0 rounded-xl object-cover',
                  }),
                  f.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      f.jsx('div', {
                        className: 'truncate text-sm font-semibold',
                        children: $.title,
                      }),
                      f.jsx('div', {
                        className: 'truncate text-xs text-white/55',
                        children: $.artist,
                      }),
                    ],
                  }),
                ],
              }),
              f.jsxs('div', {
                className: 'flex items-center gap-1',
                children: [
                  f.jsx('button', {
                    onClick: () => ie(-1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: f.jsx(ir, { className: 'h-4 w-4' }),
                  }),
                  f.jsx('button', {
                    onClick: Ml,
                    className: 'grid h-9 w-9 place-items-center rounded-full bg-white text-black',
                    children: it
                      ? f.jsx(ar, { className: 'h-4 w-4' })
                      : f.jsx(ji, { className: 'h-4 w-4 fill-current' }),
                  }),
                  f.jsx('button', {
                    onClick: () => ie(1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: f.jsx(lr, { className: 'h-4 w-4' }),
                  }),
                  f.jsx('button', {
                    onClick: () => bt(!0),
                    className: 'hidden p-2 text-white/65 hover:text-white sm:block',
                    children: f.jsx(Ha, { className: 'h-4 w-4' }),
                  }),
                  f.jsx('button', {
                    onClick: () => st(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: f.jsx(HN, { className: 'h-3.5 w-3.5' }),
                  }),
                ],
              }),
            ],
          }),
        }),
      f.jsx(e4, {
        className: 'md:hidden',
        tabs: [
          { id: 'home', label: 'Home', icon: f.jsx(Ud, { className: 'h-5 w-5' }) },
          {
            id: 'library',
            label: 'Your Library',
            icon: f.jsx(Ld, { className: 'h-5 w-5' }),
            activeMatch: u === 'library' || u === 'store',
          },
        ],
        activeTab: u,
        onSelect: (K) => c(K),
        actionButton: {
          ariaLabel: 'Search',
          icon: f.jsx(Ku, { className: 'h-5 w-5' }),
          active: u === 'search',
          onClick: () => c('search'),
        },
      }),
      f.jsx(f4, {
        open: El,
        guestEnabled: !!(qt != null && qt.public_guest_mode_enabled),
        isAuthenticated: !!(qt != null && qt.authenticated),
        oidc: qt == null ? void 0 : qt.oidc,
        onClose: qt != null && qt.authenticated ? () => Xn(!1) : void 0,
        onAuthenticated: ze,
        onShowPassQr: async () => {
          const K = await Mt('/api/v1/pass/qr');
          Xa(K);
        },
      }),
      f.jsx(m4, {
        open: Cl,
        user: qt,
        capabilities: j,
        sessionUrl: En,
        onClose: () => Ga(!1),
        onOpenLogin: () => Xn(!0),
        onOpenStore: () => c('store'),
        onOpenSettings: () => Tt(!0),
        onOpenTv: () => o(!0),
        onOpenPassQr: async () => {
          const K = await Mt('/api/v1/pass/qr');
          Xa(K);
        },
        onCreateSession: Dl,
        onLogout: async () => {
          (await Mt('/api/v1/auth/logout', { method: 'POST' }), Ga(!1), await ze());
        },
      }),
      f.jsx(ph, {
        open: !!pe,
        onClose: () => Xa(null),
        title: f.jsxs('span', {
          className: 'flex items-center gap-2',
          children: [f.jsx(dh, { className: 'h-4 w-4 text-[#1ed760]' }), ' Revera PassSender'],
        }),
        subtitle: 'Scan in the Revera Android app to transfer cookies & extensions',
        maxWidthClass: 'max-w-sm',
        children: f.jsxs('div', {
          className: 'space-y-4 text-center',
          children: [
            pe != null && pe.qr_png_base64
              ? f.jsx('div', {
                  className: 'mx-auto inline-block rounded-2xl bg-white p-3 shadow-xl',
                  children: f.jsx('img', {
                    src: `data:image/png;base64,${pe.qr_png_base64}`,
                    alt: 'Revera PassSender QR Code',
                    className: 'h-52 w-52 object-contain',
                  }),
                })
              : f.jsx('div', {
                  className: 'rounded-2xl bg-white/5 py-10 text-xs text-white/55',
                  children: 'QR generation unavailable',
                }),
            (pe == null ? void 0 : pe.invite_uri) &&
              f.jsxs('button', {
                type: 'button',
                onClick: () => {
                  (navigator.clipboard.writeText(pe.invite_uri || ''), ye('PassSender URI copied'));
                },
                className:
                  'flex w-full items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-white/15',
                children: [f.jsx(fh, { className: 'h-3.5 w-3.5' }), ' Copy Pairing URI'],
              }),
          ],
        }),
      }),
      f.jsx(l4, {
        open: ot,
        onClose: () => bt(!1),
        currentTrack: $,
        audioElement: oe.current,
        onOpenTv: () => o(!0),
        onNotify: ye,
      }),
      f.jsx(hv, { open: Ct, onClose: () => Tt(!1), prefs: et, onUpdatePrefs: Ol, onNotify: ye }),
      f.jsx(u4, {
        open: Z,
        onClose: () => st(!1),
        track: $,
        isPlaying: it,
        colors: Ze,
        amoled: et.amoled_mode,
        currentTime: yt,
        duration: gt,
        volume: q,
        shuffle: ct,
        repeat: Rt,
        liked: Pt,
        onTogglePlay: Ml,
        onPrev: () => ie(-1),
        onNext: () => ie(1),
        onSeek: Ps,
        onVolumeChange: J,
        onToggleShuffle: () => rt((K) => !K),
        onToggleRepeat: () => lt((K) => !K),
        onToggleLike: () => void Qa(),
        onCast: () => bt(!0),
        queue: G,
        onReorderQueue: k,
        onSelectTrack: gn,
        onRemoveQueueItem: (K) => k((zt) => zt.filter((Yt, Dt) => Dt !== K)),
        lyricsLines: Gn,
      }),
    ],
  });
}
rw.createRoot(document.getElementById('root')).render(
  f.jsx(z.StrictMode, { children: f.jsx(g4, {}) })
);
