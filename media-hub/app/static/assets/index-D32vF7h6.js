(function () {
  const l = document.createElement('link').relList;
  if (l && l.supports && l.supports('modulepreload')) return;
  for (const c of document.querySelectorAll('link[rel="modulepreload"]')) r(c);
  new MutationObserver((c) => {
    for (const h of c)
      if (h.type === 'childList')
        for (const d of h.addedNodes) d.tagName === 'LINK' && d.rel === 'modulepreload' && r(d);
  }).observe(document, { childList: !0, subtree: !0 });
  function o(c) {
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
  function r(c) {
    if (c.ep) return;
    c.ep = !0;
    const h = o(c);
    fetch(c.href, h);
  }
})();
var mf = { exports: {} },
  ls = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var fy;
function O2() {
  if (fy) return ls;
  fy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.fragment');
  function o(r, c, h) {
    var d = null;
    if ((h !== void 0 && (d = '' + h), c.key !== void 0 && (d = '' + c.key), 'key' in c)) {
      h = {};
      for (var m in c) m !== 'key' && (h[m] = c[m]);
    } else h = c;
    return ((c = h.ref), { $$typeof: i, type: r, key: d, ref: c !== void 0 ? c : null, props: h });
  }
  return ((ls.Fragment = l), (ls.jsx = o), (ls.jsxs = o), ls);
}
var dy;
function R2() {
  return (dy || ((dy = 1), (mf.exports = O2())), mf.exports);
}
var b = R2(),
  pf = { exports: {} },
  rt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var hy;
function z2() {
  if (hy) return rt;
  hy = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.portal'),
    o = Symbol.for('react.fragment'),
    r = Symbol.for('react.strict_mode'),
    c = Symbol.for('react.profiler'),
    h = Symbol.for('react.consumer'),
    d = Symbol.for('react.context'),
    m = Symbol.for('react.forward_ref'),
    x = Symbol.for('react.suspense'),
    g = Symbol.for('react.memo'),
    v = Symbol.for('react.lazy'),
    p = Symbol.for('react.activity'),
    S = Symbol.for('react.view_transition'),
    E = Symbol.iterator;
  function C(A) {
    return A === null || typeof A != 'object'
      ? null
      : ((A = (E && A[E]) || A['@@iterator']), typeof A == 'function' ? A : null);
  }
  var _ = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    z = Object.assign,
    V = {};
  function Y(A, q, et) {
    ((this.props = A), (this.context = q), (this.refs = V), (this.updater = et || _));
  }
  ((Y.prototype.isReactComponent = {}),
    (Y.prototype.setState = function (A, q) {
      if (typeof A != 'object' && typeof A != 'function' && A != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, A, q, 'setState');
    }),
    (Y.prototype.forceUpdate = function (A) {
      this.updater.enqueueForceUpdate(this, A, 'forceUpdate');
    }));
  function H() {}
  H.prototype = Y.prototype;
  function G(A, q, et) {
    ((this.props = A), (this.context = q), (this.refs = V), (this.updater = et || _));
  }
  var k = (G.prototype = new H());
  ((k.constructor = G), z(k, Y.prototype), (k.isPureReactComponent = !0));
  var lt = Array.isArray;
  function X() {}
  var Q = { H: null, A: null, T: null, S: null },
    it = Object.prototype.hasOwnProperty;
  function J(A, q, et) {
    var nt = et.ref;
    return { $$typeof: i, type: A, key: q, ref: nt !== void 0 ? nt : null, props: et };
  }
  function mt(A, q) {
    return J(A.type, q, A.props);
  }
  function xt(A) {
    return typeof A == 'object' && A !== null && A.$$typeof === i;
  }
  function Ft(A) {
    var q = { '=': '=0', ':': '=2' };
    return (
      '$' +
      A.replace(/[=:]/g, function (et) {
        return q[et];
      })
    );
  }
  var $t = /\/+/g;
  function Ct(A, q) {
    return typeof A == 'object' && A !== null && A.key != null ? Ft('' + A.key) : q.toString(36);
  }
  function Z(A) {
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
                function (q) {
                  A.status === 'pending' && ((A.status = 'fulfilled'), (A.value = q));
                },
                function (q) {
                  A.status === 'pending' && ((A.status = 'rejected'), (A.reason = q));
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
  function st(A, q, et, nt, yt) {
    var bt = typeof A;
    (bt === 'undefined' || bt === 'boolean') && (A = null);
    var wt = !1;
    if (A === null) wt = !0;
    else
      switch (bt) {
        case 'bigint':
        case 'string':
        case 'number':
          wt = !0;
          break;
        case 'object':
          switch (A.$$typeof) {
            case i:
            case l:
              wt = !0;
              break;
            case v:
              return ((wt = A._init), st(wt(A._payload), q, et, nt, yt));
          }
      }
    if (wt)
      return (
        (yt = yt(A)),
        (wt = nt === '' ? '.' + Ct(A, 0) : nt),
        lt(yt)
          ? ((et = ''),
            wt != null && (et = wt.replace($t, '$&/') + '/'),
            st(yt, q, et, '', function (de) {
              return de;
            }))
          : yt != null &&
            (xt(yt) &&
              (yt = mt(
                yt,
                et +
                  (yt.key == null || (A && A.key === yt.key)
                    ? ''
                    : ('' + yt.key).replace($t, '$&/') + '/') +
                  wt
              )),
            q.push(yt)),
        1
      );
    wt = 0;
    var tt = nt === '' ? '.' : nt + ':';
    if (lt(A))
      for (var ot = 0; ot < A.length; ot++)
        ((nt = A[ot]), (bt = tt + Ct(nt, ot)), (wt += st(nt, q, et, bt, yt)));
    else if (((ot = C(A)), typeof ot == 'function'))
      for (A = ot.call(A), ot = 0; !(nt = A.next()).done;)
        ((nt = nt.value), (bt = tt + Ct(nt, ot++)), (wt += st(nt, q, et, bt, yt)));
    else if (bt === 'object') {
      if (typeof A.then == 'function') return st(Z(A), q, et, nt, yt);
      throw (
        (q = String(A)),
        Error(
          'Objects are not valid as a React child (found: ' +
            (q === '[object Object]' ? 'object with keys {' + Object.keys(A).join(', ') + '}' : q) +
            '). If you meant to render a collection of children, use an array instead.'
        )
      );
    }
    return wt;
  }
  function F(A, q, et) {
    if (A == null) return A;
    var nt = [],
      yt = 0;
    return (
      st(A, nt, '', '', function (bt) {
        return q.call(et, bt, yt++);
      }),
      nt
    );
  }
  function ct(A) {
    if (A._status === -1) {
      var q = A._result,
        et = q();
      (et.then(
        function (nt) {
          (A._status === 0 || A._status === -1) &&
            ((A._status = 1),
            (A._result = nt),
            et.status === void 0 && ((et.status = 'fulfilled'), (et.value = nt)));
        },
        function (nt) {
          (A._status === 0 || A._status === -1) &&
            ((A._status = 2),
            (A._result = nt),
            et.status === void 0 && ((et.status = 'rejected'), (et.reason = nt)));
        }
      ),
        A._status === -1 && ((A._status = 0), (A._result = et)));
    }
    if (A._status === 1) return A._result.default;
    throw A._result;
  }
  var ht =
    typeof reportError == 'function'
      ? reportError
      : function (A) {
          if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
            var q = new window.ErrorEvent('error', {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof A == 'object' && A !== null && typeof A.message == 'string'
                  ? String(A.message)
                  : String(A),
              error: A,
            });
            if (!window.dispatchEvent(q)) return;
          } else if (typeof process == 'object' && typeof process.emit == 'function') {
            process.emit('uncaughtException', A);
            return;
          }
          console.error(A);
        };
  function It(A) {
    var q = Q.T,
      et = {};
    ((et.types = q !== null ? q.types : null), (Q.T = et));
    try {
      var nt = A(),
        yt = Q.S;
      (yt !== null && yt(et, nt),
        typeof nt == 'object' && nt !== null && typeof nt.then == 'function' && nt.then(X, ht));
    } catch (bt) {
      ht(bt);
    } finally {
      (q !== null && et.types !== null && (q.types = et.types), (Q.T = q));
    }
  }
  function Ye(A) {
    var q = Q.T;
    if (q !== null) {
      var et = q.types;
      et === null ? (q.types = [A]) : et.indexOf(A) === -1 && et.push(A);
    } else It(Ye.bind(null, A));
  }
  var Vt = {
    map: F,
    forEach: function (A, q, et) {
      F(
        A,
        function () {
          q.apply(this, arguments);
        },
        et
      );
    },
    count: function (A) {
      var q = 0;
      return (
        F(A, function () {
          q++;
        }),
        q
      );
    },
    toArray: function (A) {
      return (
        F(A, function (q) {
          return q;
        }) || []
      );
    },
    only: function (A) {
      if (!xt(A))
        throw Error('React.Children.only expected to receive a single React element child.');
      return A;
    },
  };
  return (
    (rt.Activity = p),
    (rt.Children = Vt),
    (rt.Component = Y),
    (rt.Fragment = o),
    (rt.Profiler = c),
    (rt.PureComponent = G),
    (rt.StrictMode = r),
    (rt.Suspense = x),
    (rt.ViewTransition = S),
    (rt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Q),
    (rt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (A) {
        return Q.H.useMemoCache(A);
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
    (rt.cloneElement = function (A, q, et) {
      if (A == null) throw Error('The argument must be a React element, but you passed ' + A + '.');
      var nt = z({}, A.props),
        yt = A.key;
      if (q != null)
        for (bt in (q.key !== void 0 && (yt = '' + q.key), q))
          !it.call(q, bt) ||
            bt === 'key' ||
            bt === '__self' ||
            bt === '__source' ||
            (bt === 'ref' && q.ref === void 0) ||
            (nt[bt] = q[bt]);
      var bt = arguments.length - 2;
      if (bt === 1) nt.children = et;
      else if (1 < bt) {
        for (var wt = Array(bt), tt = 0; tt < bt; tt++) wt[tt] = arguments[tt + 2];
        nt.children = wt;
      }
      return J(A.type, yt, nt);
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
    (rt.createElement = function (A, q, et) {
      var nt,
        yt = {},
        bt = null;
      if (q != null)
        for (nt in (q.key !== void 0 && (bt = '' + q.key), q))
          it.call(q, nt) &&
            nt !== 'key' &&
            nt !== '__self' &&
            nt !== '__source' &&
            (yt[nt] = q[nt]);
      var wt = arguments.length - 2;
      if (wt === 1) yt.children = et;
      else if (1 < wt) {
        for (var tt = Array(wt), ot = 0; ot < wt; ot++) tt[ot] = arguments[ot + 2];
        yt.children = tt;
      }
      if (A && A.defaultProps)
        for (nt in ((wt = A.defaultProps), wt)) yt[nt] === void 0 && (yt[nt] = wt[nt]);
      return J(A, bt, yt);
    }),
    (rt.createRef = function () {
      return { current: null };
    }),
    (rt.forwardRef = function (A) {
      return { $$typeof: m, render: A };
    }),
    (rt.isValidElement = xt),
    (rt.lazy = function (A) {
      return { $$typeof: v, _payload: { _status: -1, _result: A }, _init: ct };
    }),
    (rt.memo = function (A, q) {
      return { $$typeof: g, type: A, compare: q === void 0 ? null : q };
    }),
    (rt.startTransition = It),
    (rt.unstable_useCacheRefresh = function () {
      return Q.H.useCacheRefresh();
    }),
    (rt.use = function (A) {
      return Q.H.use(A);
    }),
    (rt.useActionState = function (A, q, et) {
      return Q.H.useActionState(A, q, et);
    }),
    (rt.useCallback = function (A, q) {
      return Q.H.useCallback(A, q);
    }),
    (rt.useContext = function (A) {
      return Q.H.useContext(A);
    }),
    (rt.useDebugValue = function () {}),
    (rt.useDeferredValue = function (A, q) {
      return Q.H.useDeferredValue(A, q);
    }),
    (rt.useEffect = function (A, q) {
      return Q.H.useEffect(A, q);
    }),
    (rt.useEffectEvent = function (A) {
      return Q.H.useEffectEvent(A);
    }),
    (rt.useId = function () {
      return Q.H.useId();
    }),
    (rt.useImperativeHandle = function (A, q, et) {
      return Q.H.useImperativeHandle(A, q, et);
    }),
    (rt.useInsertionEffect = function (A, q) {
      return Q.H.useInsertionEffect(A, q);
    }),
    (rt.useLayoutEffect = function (A, q) {
      return Q.H.useLayoutEffect(A, q);
    }),
    (rt.useMemo = function (A, q) {
      return Q.H.useMemo(A, q);
    }),
    (rt.useOptimistic = function (A, q) {
      return Q.H.useOptimistic(A, q);
    }),
    (rt.useReducer = function (A, q, et) {
      return Q.H.useReducer(A, q, et);
    }),
    (rt.useRef = function (A) {
      return Q.H.useRef(A);
    }),
    (rt.useState = function (A) {
      return Q.H.useState(A);
    }),
    (rt.useSyncExternalStore = function (A, q, et) {
      return Q.H.useSyncExternalStore(A, q, et);
    }),
    (rt.useTransition = function () {
      return Q.H.useTransition();
    }),
    (rt.version = '19.3.1'),
    rt
  );
}
var my;
function cd() {
  return (my || ((my = 1), (pf.exports = z2())), pf.exports);
}
var B = cd(),
  yf = { exports: {} },
  ss = {},
  gf = { exports: {} },
  vf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var py;
function _2() {
  return (
    py ||
      ((py = 1),
      (function (i) {
        function l(Z, st) {
          var F = Z.length;
          Z.push(st);
          t: for (; 0 < F;) {
            var ct = (F - 1) >>> 1,
              ht = Z[ct];
            if (0 < c(ht, st)) ((Z[ct] = st), (Z[F] = ht), (F = ct));
            else break t;
          }
        }
        function o(Z) {
          return Z.length === 0 ? null : Z[0];
        }
        function r(Z) {
          if (Z.length === 0) return null;
          var st = Z[0],
            F = Z.pop();
          if (F !== st) {
            Z[0] = F;
            t: for (var ct = 0, ht = Z.length, It = ht >>> 1; ct < It;) {
              var Ye = 2 * (ct + 1) - 1,
                Vt = Z[Ye],
                A = Ye + 1,
                q = Z[A];
              if (0 > c(Vt, F))
                A < ht && 0 > c(q, Vt)
                  ? ((Z[ct] = q), (Z[A] = F), (ct = A))
                  : ((Z[ct] = Vt), (Z[Ye] = F), (ct = Ye));
              else if (A < ht && 0 > c(q, F)) ((Z[ct] = q), (Z[A] = F), (ct = A));
              else break t;
            }
          }
          return st;
        }
        function c(Z, st) {
          var F = Z.sortIndex - st.sortIndex;
          return F !== 0 ? F : Z.id - st.id;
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
            m = d.now();
          i.unstable_now = function () {
            return d.now() - m;
          };
        }
        var x = [],
          g = [],
          v = 1,
          p = null,
          S = 3,
          E = !1,
          C = !1,
          _ = !1,
          z = !1,
          V = typeof setTimeout == 'function' ? setTimeout : null,
          Y = typeof clearTimeout == 'function' ? clearTimeout : null,
          H = typeof setImmediate < 'u' ? setImmediate : null;
        function G(Z) {
          for (var st = o(g); st !== null;) {
            if (st.callback === null) r(g);
            else if (st.startTime <= Z) (r(g), (st.sortIndex = st.expirationTime), l(x, st));
            else break;
            st = o(g);
          }
        }
        function k(Z) {
          if (((_ = !1), G(Z), !C))
            if (o(x) !== null) ((C = !0), lt || ((lt = !0), xt()));
            else {
              var st = o(g);
              st !== null && Ct(k, st.startTime - Z);
            }
        }
        var lt = !1,
          X = -1,
          Q = 5,
          it = -1;
        function J() {
          return z ? !0 : !(i.unstable_now() - it < Q);
        }
        function mt() {
          if (((z = !1), lt)) {
            var Z = i.unstable_now();
            it = Z;
            var st = !0;
            try {
              t: {
                ((C = !1), _ && ((_ = !1), Y(X), (X = -1)), (E = !0));
                var F = S;
                try {
                  e: {
                    for (G(Z), p = o(x); p !== null && !(p.expirationTime > Z && J());) {
                      var ct = p.callback;
                      if (typeof ct == 'function') {
                        ((p.callback = null), (S = p.priorityLevel));
                        var ht = ct(p.expirationTime <= Z);
                        if (((Z = i.unstable_now()), typeof ht == 'function')) {
                          ((p.callback = ht), G(Z), (st = !0));
                          break e;
                        }
                        (p === o(x) && r(x), G(Z));
                      } else r(x);
                      p = o(x);
                    }
                    if (p !== null) st = !0;
                    else {
                      var It = o(g);
                      (It !== null && Ct(k, It.startTime - Z), (st = !1));
                    }
                  }
                  break t;
                } finally {
                  ((p = null), (S = F), (E = !1));
                }
                st = void 0;
              }
            } finally {
              st ? xt() : (lt = !1);
            }
          }
        }
        var xt;
        if (typeof H == 'function')
          xt = function () {
            H(mt);
          };
        else if (typeof MessageChannel < 'u') {
          var Ft = new MessageChannel(),
            $t = Ft.port2;
          ((Ft.port1.onmessage = mt),
            (xt = function () {
              $t.postMessage(null);
            }));
        } else
          xt = function () {
            V(mt, 0);
          };
        function Ct(Z, st) {
          X = V(function () {
            Z(i.unstable_now());
          }, st);
        }
        ((i.unstable_IdlePriority = 5),
          (i.unstable_ImmediatePriority = 1),
          (i.unstable_LowPriority = 4),
          (i.unstable_NormalPriority = 3),
          (i.unstable_Profiling = null),
          (i.unstable_UserBlockingPriority = 2),
          (i.unstable_cancelCallback = function (Z) {
            Z.callback = null;
          }),
          (i.unstable_forceFrameRate = function (Z) {
            0 > Z || 125 < Z
              ? console.error(
                  'forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported'
                )
              : (Q = 0 < Z ? Math.floor(1e3 / Z) : 5);
          }),
          (i.unstable_getCurrentPriorityLevel = function () {
            return S;
          }),
          (i.unstable_next = function (Z) {
            switch (S) {
              case 1:
              case 2:
              case 3:
                var st = 3;
                break;
              default:
                st = S;
            }
            var F = S;
            S = st;
            try {
              return Z();
            } finally {
              S = F;
            }
          }),
          (i.unstable_requestPaint = function () {
            z = !0;
          }),
          (i.unstable_runWithPriority = function (Z, st) {
            switch (Z) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                Z = 3;
            }
            var F = S;
            S = Z;
            try {
              return st();
            } finally {
              S = F;
            }
          }),
          (i.unstable_scheduleCallback = function (Z, st, F) {
            var ct = i.unstable_now();
            switch (
              (typeof F == 'object' && F !== null
                ? ((F = F.delay), (F = typeof F == 'number' && 0 < F ? ct + F : ct))
                : (F = ct),
              Z)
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
              (ht = F + ht),
              (Z = {
                id: v++,
                callback: st,
                priorityLevel: Z,
                startTime: F,
                expirationTime: ht,
                sortIndex: -1,
              }),
              F > ct
                ? ((Z.sortIndex = F),
                  l(g, Z),
                  o(x) === null && Z === o(g) && (_ ? (Y(X), (X = -1)) : (_ = !0), Ct(k, F - ct)))
                : ((Z.sortIndex = ht), l(x, Z), C || E || ((C = !0), lt || ((lt = !0), xt()))),
              Z
            );
          }),
          (i.unstable_shouldYield = J),
          (i.unstable_wrapCallback = function (Z) {
            var st = S;
            return function () {
              var F = S;
              S = st;
              try {
                return Z.apply(this, arguments);
              } finally {
                S = F;
              }
            };
          }));
      })(vf)),
    vf
  );
}
var yy;
function V2() {
  return (yy || ((yy = 1), (gf.exports = _2())), gf.exports);
}
var xf = { exports: {} },
  Se = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var gy;
function U2() {
  if (gy) return Se;
  gy = 1;
  var i = cd();
  function l(v) {
    var p = 'https://react.dev/errors/' + v;
    if (1 < arguments.length) {
      p += '?args[]=' + encodeURIComponent(arguments[1]);
      for (var S = 2; S < arguments.length; S++) p += '&args[]=' + encodeURIComponent(arguments[S]);
    }
    return (
      'Minified React error #' +
      v +
      '; visit ' +
      p +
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
    h = Symbol.for('react.recoverable'),
    d = Symbol.for('react.optimistic_key');
  function m(v, p, S) {
    var E = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: E == null ? null : E === d ? d : '' + E,
      children: v,
      containerInfo: p,
      implementation: S,
    };
  }
  var x = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function g(v, p) {
    if (v === 'font') return '';
    if (typeof p == 'string') return p === 'use-credentials' ? p : '';
  }
  return (
    (Se.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r),
    (Se.browser = function (v) {
      return { $$typeof: h, _reason: v };
    }),
    (Se.createPortal = function (v, p) {
      var S = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!p || (p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)) throw Error(l(299));
      return m(v, p, null, S);
    }),
    (Se.flushSync = function (v) {
      var p = x.T,
        S = r.p;
      try {
        if (((x.T = null), (r.p = 2), v)) return v();
      } finally {
        ((x.T = p), (r.p = S), r.d.f());
      }
    }),
    (Se.preconnect = function (v, p) {
      typeof v == 'string' &&
        (p
          ? ((p = p.crossOrigin),
            (p = typeof p == 'string' ? (p === 'use-credentials' ? p : '') : void 0))
          : (p = null),
        r.d.C(v, p));
    }),
    (Se.prefetchDNS = function (v) {
      typeof v == 'string' && r.d.D(v);
    }),
    (Se.preinit = function (v, p) {
      if (typeof v == 'string' && p && typeof p.as == 'string') {
        var S = p.as,
          E = g(S, p.crossOrigin),
          C = typeof p.integrity == 'string' ? p.integrity : void 0,
          _ = typeof p.fetchPriority == 'string' ? p.fetchPriority : void 0;
        S === 'style'
          ? r.d.S(v, typeof p.precedence == 'string' ? p.precedence : void 0, {
              crossOrigin: E,
              integrity: C,
              fetchPriority: _,
            })
          : S === 'script' &&
            r.d.X(v, {
              crossOrigin: E,
              integrity: C,
              fetchPriority: _,
              nonce: typeof p.nonce == 'string' ? p.nonce : void 0,
            });
      }
    }),
    (Se.preinitModule = function (v, p) {
      if (typeof v == 'string')
        if (typeof p == 'object' && p !== null) {
          if (p.as == null || p.as === 'script') {
            var S = g(p.as, p.crossOrigin);
            r.d.M(v, {
              crossOrigin: S,
              integrity: typeof p.integrity == 'string' ? p.integrity : void 0,
              nonce: typeof p.nonce == 'string' ? p.nonce : void 0,
              fetchPriority: typeof p.fetchPriority == 'string' ? p.fetchPriority : void 0,
            });
          }
        } else p == null && r.d.M(v);
    }),
    (Se.preload = function (v, p) {
      if (typeof v == 'string' && typeof p == 'object' && p !== null && typeof p.as == 'string') {
        var S = p.as,
          E = g(S, p.crossOrigin);
        r.d.L(v, S, {
          crossOrigin: E,
          integrity: typeof p.integrity == 'string' ? p.integrity : void 0,
          nonce: typeof p.nonce == 'string' ? p.nonce : void 0,
          type: typeof p.type == 'string' ? p.type : void 0,
          fetchPriority: typeof p.fetchPriority == 'string' ? p.fetchPriority : void 0,
          referrerPolicy: typeof p.referrerPolicy == 'string' ? p.referrerPolicy : void 0,
          imageSrcSet: typeof p.imageSrcSet == 'string' ? p.imageSrcSet : void 0,
          imageSizes: typeof p.imageSizes == 'string' ? p.imageSizes : void 0,
          media: typeof p.media == 'string' ? p.media : void 0,
        });
      }
    }),
    (Se.preloadModule = function (v, p) {
      if (typeof v == 'string')
        if (p) {
          var S = g(p.as, p.crossOrigin);
          r.d.m(v, {
            as: typeof p.as == 'string' && p.as !== 'script' ? p.as : void 0,
            crossOrigin: S,
            integrity: typeof p.integrity == 'string' ? p.integrity : void 0,
            nonce: typeof p.nonce == 'string' ? p.nonce : void 0,
            fetchPriority: typeof p.fetchPriority == 'string' ? p.fetchPriority : void 0,
          });
        } else r.d.m(v);
    }),
    (Se.requestFormReset = function (v) {
      r.d.r(v);
    }),
    (Se.unstable_batchedUpdates = function (v, p) {
      return v(p);
    }),
    (Se.useFormState = function (v, p, S) {
      return x.H.useFormState(v, p, S);
    }),
    (Se.useFormStatus = function () {
      return x.H.useHostTransitionStatus();
    }),
    (Se.version = '19.3.1'),
    Se
  );
}
var vy;
function B2() {
  if (vy) return xf.exports;
  vy = 1;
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
  return (i(), (xf.exports = U2()), xf.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var xy;
function L2() {
  if (xy) return ss;
  xy = 1;
  var i = V2(),
    l = cd(),
    o = B2();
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
  function m(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if ((e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)), e !== null))
        return e.dehydrated;
    }
    return null;
  }
  function x(t) {
    if (h(t) !== t) throw Error(r(188));
  }
  function g(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = h(t)), e === null)) throw Error(r(188));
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
          if (u === n) return (x(s), t);
          if (u === a) return (x(s), e);
          u = u.sibling;
        }
        throw Error(r(188));
      }
      if (n.return !== a.return) ((n = s), (a = u));
      else {
        for (var f = !1, y = s.child; y;) {
          if (y === n) {
            ((f = !0), (n = s), (a = u));
            break;
          }
          if (y === a) {
            ((f = !0), (a = s), (n = u));
            break;
          }
          y = y.sibling;
        }
        if (!f) {
          for (y = u.child; y;) {
            if (y === n) {
              ((f = !0), (n = u), (a = s));
              break;
            }
            if (y === a) {
              ((f = !0), (a = u), (n = s));
              break;
            }
            y = y.sibling;
          }
          if (!f) throw Error(r(189));
        }
      }
      if (n.alternate !== a) throw Error(r(190));
    }
    if (n.tag !== 3) throw Error(r(188));
    return n.stateNode.current === n ? t : e;
  }
  function v(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null;) {
      if (((e = v(t)), e !== null)) return e;
      t = t.sibling;
    }
    return null;
  }
  function p(t, e, n, a, s, u) {
    for (; t !== null;) {
      if (
        ((t.tag === 5 || t.tag === 27 || t.tag === 6) && n(t, a, s, u)) ||
        ((t.tag !== 22 || t.memoizedState === null) &&
          (e || (t.tag !== 5 && t.tag !== 27)) &&
          p(t.child, e, n, a, s, u))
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
  function E(t) {
    var e = !1;
    for (
      t = t.return;
      t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27));
    )
      t = t.return;
    return e;
  }
  function C(t) {
    var e = [null, null],
      n = S(t);
    return (n === null || _(e, t, n.child, { foundSelf: !1 }), e);
  }
  function _(t, e, n, a) {
    for (; n !== null;) {
      if (n === e) a.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (a.foundSelf) return ((t[1] = n), !0);
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && _(t, e, n.child, a)) return !0;
      n = n.sibling;
    }
    return !1;
  }
  function z(t) {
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
    Y = null;
  function H(t, e, n) {
    return t === n ? !0 : t === e ? ((V = t), !0) : !1;
  }
  function G(t, e, n) {
    return t === n ? ((Y = t), !1) : t === e ? (Y !== null && (V = t), !0) : !1;
  }
  function k(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function lt(t, e, n) {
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
    Q = Symbol.for('react.element'),
    it = Symbol.for('react.transitional.element'),
    J = Symbol.for('react.portal'),
    mt = Symbol.for('react.fragment'),
    xt = Symbol.for('react.strict_mode'),
    Ft = Symbol.for('react.profiler'),
    $t = Symbol.for('react.consumer'),
    Ct = Symbol.for('react.context'),
    Z = Symbol.for('react.forward_ref'),
    st = Symbol.for('react.suspense'),
    F = Symbol.for('react.suspense_list'),
    ct = Symbol.for('react.memo'),
    ht = Symbol.for('react.lazy'),
    It = Symbol.for('react.activity'),
    Ye = Symbol.for('react.legacy_hidden'),
    Vt = Symbol.for('react.memo_cache_sentinel'),
    A = Symbol.for('react.view_transition'),
    q = Symbol.for('react.recoverable'),
    et = Symbol.iterator;
  function nt(t) {
    return t === null || typeof t != 'object'
      ? null
      : ((t = (et && t[et]) || t['@@iterator']), typeof t == 'function' ? t : null);
  }
  var yt = Symbol.for('react.client.reference');
  function bt(t) {
    if (t == null) return null;
    if (typeof t == 'function') return t.$$typeof === yt ? null : t.displayName || t.name || null;
    if (typeof t == 'string') return t;
    switch (t) {
      case mt:
        return 'Fragment';
      case Ft:
        return 'Profiler';
      case xt:
        return 'StrictMode';
      case st:
        return 'Suspense';
      case F:
        return 'SuspenseList';
      case It:
        return 'Activity';
      case A:
        return 'ViewTransition';
    }
    if (typeof t == 'object')
      switch (t.$$typeof) {
        case J:
          return 'Portal';
        case Ct:
          return t.displayName || 'Context';
        case $t:
          return (t._context.displayName || 'Context') + '.Consumer';
        case Z:
          var e = t.render;
          return (
            (t = t.displayName),
            t ||
              ((t = e.displayName || e.name || ''),
              (t = t !== '' ? 'ForwardRef(' + t + ')' : 'ForwardRef')),
            t
          );
        case ct:
          return ((e = t.displayName || null), e !== null ? e : bt(t.type) || 'Memo');
        case ht:
          ((e = t._payload), (t = t._init));
          try {
            return bt(t(e));
          } catch {}
      }
    return null;
  }
  var wt = Array.isArray,
    tt = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    ot = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    de = { pending: !1, data: null, method: null, action: null },
    Bn = [],
    se = -1;
  function he(t) {
    return { current: t };
  }
  function kt(t) {
    0 > se || ((t.current = Bn[se]), (Bn[se] = null), se--);
  }
  function Ot(t, e) {
    (se++, (Bn[se] = t.current), (t.current = e));
  }
  var Re = he(null),
    We = he(null),
    Sn = he(null),
    $ = he(null);
  function Mt(t, e) {
    switch ((Ot(Sn, e), Ot(We, t), Ot(Re, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? b0(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = b0(e)), (t = S0(e, t)));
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
    (kt(Re), Ot(Re, t));
  }
  function me() {
    (kt(Re), kt(We), kt(Sn));
  }
  function Ae(t) {
    var e = t.memoizedState;
    (e !== null && ((tl._currentValue = e.memoizedState), Ot($, t)), (e = Re.current));
    var n = S0(e, t.type);
    e !== n && (Ot(We, t), Ot(Re, n));
  }
  function Ln(t) {
    (We.current === t && (kt(Re), kt(We)), $.current === t && (kt($), (tl._currentValue = de)));
  }
  var aa, we;
  function Hn(t) {
    if (aa === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((aa = (e && e[1]) || ''),
          (we =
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
      aa +
      t +
      we
    );
  }
  var fl = !1;
  function hi(t, e) {
    if (!t || fl) return '';
    fl = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function () {
          try {
            if (e) {
              var L = function () {
                throw Error();
              };
              if (
                (Object.defineProperty(L.prototype, 'props', {
                  set: function () {
                    throw Error();
                  },
                }),
                typeof Reflect == 'object' && Reflect.construct)
              ) {
                try {
                  Reflect.construct(L, []);
                } catch (K) {
                  var N = K;
                }
                Reflect.construct(t, [], L);
              } else {
                try {
                  L.call();
                } catch (K) {
                  N = K;
                }
                L = !1;
                try {
                  var O = Object.getOwnPropertyDescriptor(t.prototype, 'props');
                  (Object.defineProperty(t.prototype, 'props', {
                    configurable: !0,
                    set: function () {
                      throw Error();
                    },
                  }),
                    (L = !0),
                    new t());
                } finally {
                  L &&
                    (O !== void 0
                      ? Object.defineProperty(t.prototype, 'props', O)
                      : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (K) {
                N = K;
              }
              (L = t()) && typeof L.catch == 'function' && L.catch(function () {});
            }
          } catch (K) {
            if (K && N && typeof K.stack == 'string') return [K.stack, N.stack];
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
        y = u[1];
      if (f && y) {
        var T = f.split(`
`),
          D = y.split(`
`);
        for (s = a = 0; a < T.length && !T[a].includes('DetermineComponentFrameRoot');) a++;
        for (; s < D.length && !D[s].includes('DetermineComponentFrameRoot');) s++;
        if (a === T.length || s === D.length)
          for (a = T.length - 1, s = D.length - 1; 1 <= a && 0 <= s && T[a] !== D[s];) s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (T[a] !== D[s]) {
            if (a !== 1 || s !== 1)
              do
                if ((a--, s--, 0 > s || T[a] !== D[s])) {
                  var R =
                    `
` + T[a].replace(' at new ', ' at ');
                  return (
                    t.displayName &&
                      R.includes('<anonymous>') &&
                      (R = R.replace('<anonymous>', t.displayName)),
                    R
                  );
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      ((fl = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? Hn(n) : '';
  }
  function Cs(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return Hn(t.type);
      case 16:
        return Hn('Lazy');
      case 13:
        return t.child !== e && e !== null ? Hn('Suspense Fallback') : Hn('Suspense');
      case 19:
        return Hn('SuspenseList');
      case 0:
      case 15:
        return hi(t.type, !1);
      case 11:
        return hi(t.type.render, !1);
      case 1:
        return hi(t.type, !0);
      case 31:
        return Hn('Activity');
      case 30:
        return Hn('ViewTransition');
      default:
        return '';
    }
  }
  function Gd(t) {
    try {
      var e = '',
        n = null;
      do ((e += Cs(t, n)), (n = t), (t = t.return));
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
  var Bo = Object.prototype.hasOwnProperty,
    Lo = i.unstable_scheduleCallback,
    Ho = i.unstable_cancelCallback,
    U1 = i.unstable_shouldYield,
    B1 = i.unstable_requestPaint,
    qe = i.unstable_now,
    L1 = i.unstable_getCurrentPriorityLevel,
    Xd = i.unstable_ImmediatePriority,
    Qd = i.unstable_UserBlockingPriority,
    Ms = i.unstable_NormalPriority,
    H1 = i.unstable_LowPriority,
    Zd = i.unstable_IdlePriority,
    Y1 = i.log,
    q1 = i.unstable_setDisableYieldValue,
    dl = null,
    Ge = null;
  function ia(t) {
    if ((typeof Y1 == 'function' && q1(t), Ge && typeof Ge.setStrictMode == 'function'))
      try {
        Ge.setStrictMode(dl, t);
      } catch {}
  }
  var Xe = Math.clz32 ? Math.clz32 : Q1,
    G1 = Math.log,
    X1 = Math.LN2;
  function Q1(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((G1(t) / X1) | 0)) | 0);
  }
  var Ds = 256,
    js = 262144,
    Os = 4194304;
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
  function Rs(t, e, n) {
    var a = t.pendingLanes;
    if (a === 0) return 0;
    var s = 0,
      u = t.suspendedLanes,
      f = t.pingedLanes;
    t = t.warmLanes;
    var y = a & 134217727;
    return (
      y !== 0
        ? ((a = y & ~u),
          a !== 0
            ? (s = Ua(a))
            : ((f &= y), f !== 0 ? (s = Ua(f)) : n || ((n = y & ~t), n !== 0 && (s = Ua(n)))))
        : ((y = a & ~u),
          y !== 0
            ? (s = Ua(y))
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
  function hl(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function Kd(t, e) {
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
  function Z1(t, e) {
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
  function kd() {
    var t = Os;
    return ((Os <<= 1), (Os & 62914560) === 0 && (Os = 4194304), t);
  }
  function Yo(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function ml(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function K1(t, e, n, a, s, u) {
    var f = t.pendingLanes;
    ((t.pendingLanes = n),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= n),
      (t.entangledLanes &= n),
      (t.errorRecoveryDisabledLanes &= n),
      (t.shellSuspendCounter = 0));
    var y = t.entanglements,
      T = t.expirationTimes,
      D = t.hiddenUpdates;
    for (n = f & ~n; 0 < n;) {
      var R = 31 - Xe(n),
        L = 1 << R;
      ((y[R] = 0), (T[R] = -1));
      var N = D[R];
      if (N !== null)
        for (D[R] = null, R = 0; R < N.length; R++) {
          var O = N[R];
          O !== null && (O.lane &= -536870913);
        }
      n &= ~L;
    }
    (a !== 0 && Jd(t, a, 0),
      u !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(f & ~e)));
  }
  function Jd(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - Xe(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (n & 261930)));
  }
  function Pd(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var a = 31 - Xe(n),
        s = 1 << a;
      ((s & e) | (t[a] & e) && (t[a] |= e), (n &= ~s));
    }
  }
  function Fd(t, e) {
    var n = e & -e;
    return ((n = (n & 42) !== 0 ? 1 : qo(n)), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n);
  }
  function qo(t) {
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
  function Go(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function $d() {
    var t = ot.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : iy(t.type));
  }
  function Id(t, e) {
    var n = ot.p;
    try {
      return ((ot.p = t), e());
    } finally {
      ot.p = n;
    }
  }
  var Yn = Math.random().toString(36).slice(2),
    pe = '__reactFiber$' + Yn,
    ze = '__reactProps$' + Yn,
    mi = '__reactContainer$' + Yn,
    Wd = '__reactEvents$' + Yn,
    k1 = '__reactListeners$' + Yn,
    J1 = '__reactHandles$' + Yn,
    th = '__reactResources$' + Yn,
    pl = '__reactMarker$' + Yn,
    zs = '__reactLoad$' + Yn;
  function _s(t) {
    (delete t[pe], delete t[ze], delete t[k1], delete t[J1]);
  }
  function Ba(t) {
    var e;
    if ((e = t[pe])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[mi] || n[pe])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = L0(t); t !== null;) {
            if ((n = t[pe])) return n;
            t = L0(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function pi(t) {
    if ((t = t[pe] || t[mi])) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function yl(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(r(33));
  }
  function yi(t) {
    var e = t[th];
    return (e || (e = t[th] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function ue(t) {
    t[pl] = !0;
  }
  function eh(t) {
    t[zs] = void 0;
  }
  var nh = new Set(),
    ah = {};
  function La(t, e) {
    (gi(t, e), gi(t + 'Capture', e));
  }
  function gi(t, e) {
    for (ah[t] = e, t = 0; t < e.length; t++) nh.add(e[t]);
  }
  var P1 = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    ih = {},
    lh = {};
  function F1(t) {
    return Bo.call(lh, t)
      ? !0
      : Bo.call(ih, t)
        ? !1
        : P1.test(t)
          ? (lh[t] = !0)
          : ((ih[t] = !0), !1);
  }
  var At = !1;
  function sh() {
    var t = At;
    return ((At = !1), t);
  }
  function Vs(t, e, n) {
    if (F1(e))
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
  function Us(t, e, n) {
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
  function qn(t, e, n, a) {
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
  function Qe(t) {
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
  function uh(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === 'input' && (e === 'checkbox' || e === 'radio');
  }
  function $1(t, e, n) {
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
  function Xo(t) {
    if (!t._valueTracker) {
      var e = uh(t) ? 'checked' : 'value';
      t._valueTracker = $1(t, e, '' + t[e]);
    }
  }
  function oh(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      a = '';
    return (
      t && (a = uh(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = a),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var I1 = /[\n"\\]/g;
  function tn(t) {
    return t.replace(I1, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function Qo(t, e, n, a, s, u, f, y) {
    ((t.name = ''),
      f != null && typeof f != 'function' && typeof f != 'symbol' && typeof f != 'boolean'
        ? (t.type = f)
        : t.removeAttribute('type'),
      e != null
        ? f === 'number'
          ? ((e === 0 && t.value === '') || t.value != e) && (t.value = '' + Qe(e))
          : t.value !== '' + Qe(e) && (t.value = '' + Qe(e))
        : (f !== 'submit' && f !== 'reset') || t.removeAttribute('value'),
      e != null
        ? f === 'number' && t.value == e
          ? Zo(t, Qe(t.value))
          : Zo(t, Qe(e))
        : n != null
          ? Zo(t, Qe(n))
          : a != null && t.removeAttribute('value'),
      s == null && u != null && (t.defaultChecked = !!u),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      y != null && typeof y != 'function' && typeof y != 'symbol' && typeof y != 'boolean'
        ? (t.name = '' + Qe(y))
        : t.removeAttribute('name'));
  }
  function rh(t, e, n, a, s, u, f, y) {
    if (
      (u != null &&
        typeof u != 'function' &&
        typeof u != 'symbol' &&
        typeof u != 'boolean' &&
        (t.type = u),
      e != null || n != null)
    ) {
      if (!((u !== 'submit' && u !== 'reset') || e != null)) {
        Xo(t);
        return;
      }
      ((n = n != null ? '' + Qe(n) : ''),
        (e = e != null ? '' + Qe(e) : n),
        y || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((a = a ?? s),
      (a = typeof a != 'function' && typeof a != 'symbol' && !!a),
      (t.checked = y ? t.checked : !!a),
      (t.defaultChecked = !!a),
      f != null &&
        typeof f != 'function' &&
        typeof f != 'symbol' &&
        typeof f != 'boolean' &&
        (t.name = f),
      Xo(t));
  }
  function Zo(t, e) {
    t.defaultValue !== '' + e && (t.defaultValue = '' + e);
  }
  function vi(t, e, n, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && a && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + Qe(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), a && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function ch(t, e, n) {
    if (e != null && ((e = '' + Qe(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + Qe(n) : '';
  }
  function fh(t, e, n, a) {
    if (e == null) {
      if (a != null) {
        if (n != null) throw Error(r(92));
        if (wt(a)) {
          if (1 < a.length) throw Error(r(93));
          a = a[0];
        }
        n = a;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = Qe(e)),
      (t.defaultValue = n),
      (a = t.textContent),
      a === n && a !== '' && a !== null && (t.value = a),
      Xo(t));
  }
  function xi(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var W1 = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function dh(t, e, n) {
    var a = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? a
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : a
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || W1.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function hh(t, e, n) {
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
          (At = !0));
      for (var s in e) ((a = e[s]), e.hasOwnProperty(s) && n[s] !== a && (dh(t, s, a), (At = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && dh(t, u, e[u]);
  }
  function Ko(t) {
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
  var tx = new Map([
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
    ex =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Bs(t) {
    return ex.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function Tn() {}
  var ko = null;
  function Jo(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var bi = null,
    Si = null;
  function mh(t) {
    var e = pi(t);
    if (e && (t = e.stateNode)) {
      var n = t[ze] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case 'input':
          if (
            (Qo(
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
                var s = a[ze] || null;
                if (!s) throw Error(r(90));
                Qo(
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
            for (e = 0; e < n.length; e++) ((a = n[e]), a.form === t.form && oh(a));
          }
          break t;
        case 'textarea':
          ch(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && vi(t, !!n.multiple, e, !1));
      }
    }
  }
  var Po = !1;
  function ph(t, e, n) {
    if (Po) return t(e, n);
    Po = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((Po = !1),
        (bi !== null || Si !== null) &&
          (Bu(), bi && ((e = bi), (t = Si), (Si = bi = null), mh(e), t)))
      )
        for (e = 0; e < t.length; e++) mh(t[e]);
    }
  }
  function gl(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var a = n[ze] || null;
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
  var Gn = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    Fo = !1;
  if (Gn)
    try {
      var vl = {};
      (Object.defineProperty(vl, 'passive', {
        get: function () {
          Fo = !0;
        },
      }),
        window.addEventListener('test', vl, vl),
        window.removeEventListener('test', vl, vl));
    } catch {
      Fo = !1;
    }
  var la = null,
    $o = null,
    Ls = null;
  function yh() {
    if (Ls) return Ls;
    var t,
      e = $o,
      n = e.length,
      a,
      s = 'value' in la ? la.value : la.textContent,
      u = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var f = n - t;
    for (a = 1; a <= f && e[n - a] === s[u - a]; a++);
    return (Ls = s.slice(t, 1 < a ? 1 - a : void 0));
  }
  function Hs(t) {
    var e = t.keyCode;
    return (
      'charCode' in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function Ys() {
    return !0;
  }
  function gh() {
    return !1;
  }
  function Ne(t) {
    function e(n, a, s, u, f) {
      ((this._reactName = n),
        (this._targetInst = s),
        (this.type = a),
        (this.nativeEvent = u),
        (this.target = f),
        (this.currentTarget = null));
      for (var y in t) t.hasOwnProperty(y) && ((n = t[y]), (this[y] = n ? n(u) : u[y]));
      return (
        (this.isDefaultPrevented = (
          u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1
        )
          ? Ys
          : gh),
        (this.isPropagationStopped = gh),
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
            (this.isDefaultPrevented = Ys));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != 'unknown' && (n.cancelBubble = !0),
            (this.isPropagationStopped = Ys));
        },
        persist: function () {},
        isPersistent: Ys,
      }),
      e
    );
  }
  var sa = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    qs = Ne(sa),
    xl = X({}, sa, { view: 0, detail: 0 }),
    nx = Ne(xl),
    Io,
    Wo,
    bl,
    Gs = X({}, xl, {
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
      getModifierState: er,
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
          : (t !== bl &&
              (bl && t.type === 'mousemove'
                ? ((Io = t.screenX - bl.screenX), (Wo = t.screenY - bl.screenY))
                : (Wo = Io = 0),
              (bl = t)),
            Io);
      },
      movementY: function (t) {
        return 'movementY' in t ? t.movementY : Wo;
      },
    }),
    vh = Ne(Gs),
    ax = X({}, Gs, { dataTransfer: 0 }),
    ix = Ne(ax),
    lx = X({}, xl, { relatedTarget: 0 }),
    tr = Ne(lx),
    sx = X({}, sa, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    ux = Ne(sx),
    ox = X({}, sa, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    rx = Ne(ox),
    cx = X({}, sa, { data: 0 }),
    xh = Ne(cx),
    fx = {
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
    dx = {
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
    hx = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function mx(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = hx[t]) ? !!e[t] : !1;
  }
  function er() {
    return mx;
  }
  var px = X({}, xl, {
      key: function (t) {
        if (t.key) {
          var e = fx[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = Hs(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? dx[t.keyCode] || 'Unidentified'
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
      getModifierState: er,
      charCode: function (t) {
        return t.type === 'keypress' ? Hs(t) : 0;
      },
      keyCode: function (t) {
        return t.type === 'keydown' || t.type === 'keyup' ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === 'keypress'
          ? Hs(t)
          : t.type === 'keydown' || t.type === 'keyup'
            ? t.keyCode
            : 0;
      },
    }),
    yx = Ne(px),
    gx = X({}, Gs, {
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
    bh = Ne(gx),
    vx = X({}, sa, { submitter: 0 }),
    xx = Ne(vx),
    bx = X({}, xl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: er,
    }),
    Sx = Ne(bx),
    Tx = X({}, sa, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    wx = Ne(Tx),
    Ex = X({}, Gs, {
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
    Ax = Ne(Ex),
    Nx = X({}, sa, { newState: 0, oldState: 0, source: 0 }),
    Cx = Ne(Nx),
    Mx = [9, 13, 27, 32],
    nr = Gn && 'CompositionEvent' in window,
    Sl = null;
  Gn && 'documentMode' in document && (Sl = document.documentMode);
  var Dx = Gn && 'TextEvent' in window && !Sl,
    Sh = Gn && (!nr || (Sl && 8 < Sl && 11 >= Sl)),
    Th = ' ',
    wh = !1;
  function Eh(t, e) {
    switch (t) {
      case 'keyup':
        return Mx.indexOf(e.keyCode) !== -1;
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
  function Ah(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var Ti = !1;
  function jx(t, e) {
    switch (t) {
      case 'compositionend':
        return Ah(e);
      case 'keypress':
        return e.which !== 32 ? null : ((wh = !0), Th);
      case 'textInput':
        return ((t = e.data), t === Th && wh ? null : t);
      default:
        return null;
    }
  }
  function Ox(t, e) {
    if (Ti)
      return t === 'compositionend' || (!nr && Eh(t, e))
        ? ((t = yh()), (Ls = $o = la = null), (Ti = !1), t)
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
        return Sh && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var Rx = {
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
  function Nh(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!Rx[t.type] : e === 'textarea';
  }
  function Ch(t, e, n, a) {
    (bi ? (Si ? Si.push(a) : (Si = [a])) : (bi = a),
      (e = Xu(e, 'onChange')),
      0 < e.length &&
        ((n = new qs('onChange', 'change', null, n, a)), t.push({ event: n, listeners: e })));
  }
  var Tl = null,
    wl = null;
  function zx(t) {
    m0(t, 0);
  }
  function Xs(t) {
    var e = yl(t);
    if (oh(e)) return t;
  }
  function Mh(t, e) {
    if (t === 'change') return e;
  }
  var Dh = !1;
  if (Gn) {
    var ar;
    if (Gn) {
      var ir = 'oninput' in document;
      if (!ir) {
        var jh = document.createElement('div');
        (jh.setAttribute('oninput', 'return;'), (ir = typeof jh.oninput == 'function'));
      }
      ar = ir;
    } else ar = !1;
    Dh = ar && (!document.documentMode || 9 < document.documentMode);
  }
  function Oh() {
    Tl && (Tl.detachEvent('onpropertychange', Rh), (wl = Tl = null));
  }
  function Rh(t) {
    if (t.propertyName === 'value' && Xs(wl)) {
      var e = [];
      (Ch(e, wl, t, Jo(t)), ph(zx, e));
    }
  }
  function _x(t, e, n) {
    t === 'focusin'
      ? (Oh(), (Tl = e), (wl = n), Tl.attachEvent('onpropertychange', Rh))
      : t === 'focusout' && Oh();
  }
  function Vx(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return Xs(wl);
  }
  function Ux(t, e) {
    if (t === 'click') return Xs(e);
  }
  function Bx(t, e) {
    if (t === 'input' || t === 'change') return Xs(e);
  }
  function Lx(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Ze = typeof Object.is == 'function' ? Object.is : Lx;
  function El(t, e) {
    if (Ze(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      a = Object.keys(e);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var s = n[a];
      if (!Bo.call(e, s) || !Ze(t[s], e[s])) return !1;
    }
    return !0;
  }
  function lr(t) {
    if (((t = t || (typeof document < 'u' ? document : void 0)), typeof t > 'u')) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function zh(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function _h(t, e) {
    var n = zh(t);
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
      n = zh(n);
    }
  }
  function Vh(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? Vh(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function Uh(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = lr(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var n = typeof e.contentWindow.location.href == 'string';
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = lr(t.document);
    }
    return e;
  }
  function sr(t) {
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
  var Hx = Gn && 'documentMode' in document && 11 >= document.documentMode,
    wi = null,
    ur = null,
    Al = null,
    or = !1;
  function Bh(t, e, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    or ||
      wi == null ||
      wi !== lr(a) ||
      ((a = wi),
      'selectionStart' in a && sr(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = ((a.ownerDocument && a.ownerDocument.defaultView) || window).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (Al && El(Al, a)) ||
        ((Al = a),
        (a = Xu(ur, 'onSelect')),
        0 < a.length &&
          ((e = new qs('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: a }),
          (e.target = wi))));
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
    rr = {},
    Lh = {};
  Gn &&
    ((Lh = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete Ei.animationend.animation,
      delete Ei.animationiteration.animation,
      delete Ei.animationstart.animation),
    'TransitionEvent' in window || delete Ei.transitionend.transition);
  function Ya(t) {
    if (rr[t]) return rr[t];
    if (!Ei[t]) return t;
    var e = Ei[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in Lh) return (rr[t] = e[n]);
    return t;
  }
  var Hh = Ya('animationend'),
    Yh = Ya('animationiteration'),
    qh = Ya('animationstart'),
    Yx = Ya('transitionrun'),
    qx = Ya('transitionstart'),
    Gx = Ya('transitioncancel'),
    Gh = Ya('transitionend'),
    Xh = new Map(),
    cr =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  cr.push('scrollEnd');
  function dn(t, e) {
    (Xh.set(t, e), La(e, [t]));
  }
  var Xx = 0;
  function Xn(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = yn.identifierPrefix;
    var n = Xx++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function Qh(t) {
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
      (t = Qh(t)),
      (e = Qh(e)),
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
    fr = 0;
  function Zs() {
    for (var t = Ai, e = (fr = Ai = 0); e < t;) {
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
      u !== 0 && Zh(n, s, u);
    }
  }
  function Ks(t, e, n, a) {
    ((en[Ai++] = t),
      (en[Ai++] = e),
      (en[Ai++] = n),
      (en[Ai++] = a),
      (fr |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function dr(t, e, n, a) {
    return (Ks(t, e, n, a), ks(t));
  }
  function qa(t, e) {
    return (Ks(t, null, null, e), ks(t));
  }
  function Zh(t, e, n) {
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
  function ks(t) {
    if (50 < kl) throw ((kl = 0), (Uu = null), Error(r(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var Ni = {};
  function Qx(t, e, n, a) {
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
  function _e(t, e, n, a) {
    return new Qx(t, e, n, a);
  }
  function hr(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function Zn(t, e) {
    var n = t.alternate;
    return (
      n === null
        ? ((n = _e(t.tag, e, t.key, t.mode)),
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
  function Kh(t, e) {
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
  function Js(t, e, n, a, s, u) {
    var f = 0;
    if (((a = t), typeof a == 'function')) hr(a) && (f = 1);
    else if (typeof a == 'string')
      f = v2(t, n, Re.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (a) {
        case It:
          return ((t = _e(31, n, e, s)), (t.elementType = It), (t.lanes = u), t);
        case mt:
          return Ga(n.children, s, u, e);
        case xt:
          ((f = 8), (s |= 24));
          break;
        case Ft:
          return ((t = _e(12, n, e, s | 2)), (t.elementType = Ft), (t.lanes = u), t);
        case st:
          return ((t = _e(13, n, e, s)), (t.elementType = st), (t.lanes = u), t);
        case F:
          return ((t = _e(19, n, e, s)), (t.elementType = F), (t.lanes = u), t);
        case Ye:
        case A:
          return (
            (t = s | 32),
            (t = _e(30, n, e, t)),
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
              case Z:
                f = 11;
                break t;
              case ct:
                f = 14;
                break t;
              case ht:
                ((f = 16), (a = null));
                break t;
            }
          ((f = 29), (n = Error(r(130, t === null ? 'null' : typeof t, ''))), (a = null));
      }
    return ((e = _e(f, n, e, s)), (e.elementType = t), (e.type = a), (e.lanes = u), e);
  }
  function Ga(t, e, n, a) {
    return ((t = _e(7, t, a, e)), (t.lanes = n), t);
  }
  function mr(t, e, n) {
    return ((t = _e(6, t, null, e)), (t.lanes = n), t);
  }
  function kh(t) {
    var e = _e(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function pr(t, e, n) {
    return (
      (e = _e(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = n),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var Jh = new WeakMap();
  function nn(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = Jh.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: Gd(e) }), Jh.set(t, e), e);
    }
    return { value: t, source: e, stack: Gd(e) };
  }
  var Ci = [],
    Mi = 0,
    Ps = null,
    Nl = 0,
    an = [],
    ln = 0,
    ua = null,
    wn = 1,
    En = '';
  function Kn(t, e) {
    ((Ci[Mi++] = Nl), (Ci[Mi++] = Ps), (Ps = t), (Nl = e));
  }
  function Ph(t, e, n) {
    ((an[ln++] = wn), (an[ln++] = En), (an[ln++] = ua), (ua = t));
    var a = wn;
    t = En;
    var s = 32 - Xe(a) - 1;
    ((a &= ~(1 << s)), (n += 1));
    var u = 32 - Xe(e) + s;
    if (30 < u) {
      var f = s - (s % 5);
      ((u = (a & ((1 << f) - 1)).toString(32)),
        (a >>= f),
        (s -= f),
        (wn = (1 << (32 - Xe(e) + s)) | (n << s) | a),
        (En = u + t));
    } else ((wn = (1 << u) | (n << s) | a), (En = t));
  }
  function Fs(t) {
    t.return !== null && (Kn(t, 1), Ph(t, 1, 0));
  }
  function yr(t) {
    for (; t === Ps;) ((Ps = Ci[--Mi]), (Ci[Mi] = null), (Nl = Ci[--Mi]), (Ci[Mi] = null));
    for (; t === ua;)
      ((ua = an[--ln]),
        (an[ln] = null),
        (En = an[--ln]),
        (an[ln] = null),
        (wn = an[--ln]),
        (an[ln] = null));
  }
  function Fh(t, e) {
    ((an[ln++] = wn), (an[ln++] = En), (an[ln++] = ua), (wn = e.id), (En = e.overflow), (ua = t));
  }
  var oe = null,
    Yt = null,
    pt = !1,
    oa = null,
    sn = !1,
    gr = Error(r(519));
  function ra(t) {
    var e = Error(
      r(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (Cl(nn(e, t)), gr);
  }
  function $h(t) {
    var e = t.stateNode,
      n = t.type,
      a = t.memoizedProps;
    switch (((e[pe] = t), (e[ze] = a), n)) {
      case 'dialog':
        (vt('cancel', e), vt('close', e));
        break;
      case 'iframe':
      case 'object':
      case 'embed':
        vt('load', e);
        break;
      case 'video':
      case 'audio':
        for (n = 0; n < Pl.length; n++) vt(Pl[n], e);
        break;
      case 'source':
        vt('error', e);
        break;
      case 'img':
      case 'image':
      case 'link':
        (vt('error', e), vt('load', e));
        break;
      case 'details':
        vt('toggle', e);
        break;
      case 'input':
        (vt('invalid', e),
          rh(e, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0));
        break;
      case 'select':
        vt('invalid', e);
        break;
      case 'textarea':
        (vt('invalid', e), fh(e, a.value, a.defaultValue, a.children));
    }
    ((n = a.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      a.suppressHydrationWarning === !0 ||
      v0(e.textContent, n)
        ? (a.popover != null && (vt('beforetoggle', e), vt('toggle', e)),
          a.onScroll != null && vt('scroll', e),
          a.onScrollEnd != null && vt('scrollend', e),
          a.onClick != null && (e.onclick = Tn),
          (e = !0))
        : (e = !1),
      e || ra(t, !0));
  }
  function $s(t) {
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
    if (!pt) return ($s(t), (pt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || kc(t.type, t.memoizedProps))),
        (n = !n)),
      n && Yt && ra(t),
      $s(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Yt = B0(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Yt = B0(t);
    } else
      e === 27
        ? ((e = Yt), Aa(t.type) ? ((t = nf), (nf = null), (Yt = t)) : (Yt = e))
        : (Yt = oe ? on(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Xa() {
    ((Yt = oe = null), (pt = !1));
  }
  function vr() {
    var t = oa;
    return (t !== null && (Be === null ? (Be = t) : Be.push.apply(Be, t), (oa = null)), t);
  }
  function Cl(t) {
    oa === null ? (oa = [t]) : oa.push(t);
  }
  var xr = he(null),
    Qa = null,
    kn = null;
  function ca(t, e, n) {
    (Ot(xr, e._currentValue), (e._currentValue = n));
  }
  function Jn(t) {
    ((t._currentValue = xr.current), kt(xr));
  }
  function Is(t, e, n) {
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
  function br(t, e, n, a) {
    var s = t.child;
    for (s !== null && (s.return = t); s !== null;) {
      var u = s.dependencies;
      if (u !== null) {
        var f = s.child;
        u = u.firstContext;
        t: for (; u !== null;) {
          var y = u;
          u = s;
          for (var T = 0; T < e.length; T++)
            if (y.context === e[T]) {
              ((u.lanes |= n),
                (y = u.alternate),
                y !== null && (y.lanes |= n),
                Is(u.return, n, t),
                a || (f = null));
              break t;
            }
          u = y.next;
        }
      } else if (s.tag === 18) {
        if (((f = s.return), f === null)) throw Error(r(341));
        ((f.lanes |= n), (u = f.alternate), u !== null && (u.lanes |= n), Is(f, n, t), (f = null));
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null
          ? ((s.lanes |= n),
            (f = s.alternate),
            f !== null && (f.lanes |= n),
            Is(s.return, n, t),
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
  function Za(t, e, n, a) {
    t = null;
    for (var s = e, u = !1; s !== null;) {
      if (!u) {
        if ((s.flags & 524288) !== 0) u = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var f = s.alternate;
        if (f === null) throw Error(r(387));
        if (((f = f.memoizedProps), f !== null)) {
          var y = s.type;
          Ze(s.pendingProps.value, f.value) || (t !== null ? t.push(y) : (t = [y]));
        }
      } else if (s === $.current) {
        if (((f = s.alternate), f === null)) throw Error(r(387));
        f.memoizedState.memoizedState !== s.memoizedState.memoizedState &&
          (t !== null ? t.push(tl) : (t = [tl]));
      }
      s = s.return;
    }
    return (t !== null && br(e, t, n, a), (e.flags |= 262144), t !== null);
  }
  function Ws(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Ze(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Ka(t) {
    ((Qa = t), (kn = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function ye(t) {
    return Ih(Qa, t);
  }
  function tu(t, e) {
    return (Qa === null && Ka(t), Ih(t, e));
  }
  function Ih(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), kn === null)) {
      if (t === null) throw Error(r(308));
      ((kn = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else kn = kn.next = e;
    return n;
  }
  var Zx =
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
    Kx = i.unstable_scheduleCallback,
    kx = i.unstable_NormalPriority,
    Wt = {
      $$typeof: Ct,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function Sr() {
    return { controller: new Zx(), data: new Map(), refCount: 0 };
  }
  function Ml(t) {
    (t.refCount--,
      t.refCount === 0 &&
        Kx(kx, function () {
          t.controller.abort();
        }));
  }
  function Wh(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var a = e[t];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var Dl = null;
  function Jx(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var jl = null,
    Tr = 0,
    ka = 0,
    ji = null;
  function Px(t, e) {
    if (jl === null) {
      var n = (jl = []);
      ((Tr = 0),
        (ka = Lc()),
        (ji = {
          status: 'pending',
          value: void 0,
          then: function (a) {
            n.push(a);
          },
        }));
    }
    return (Tr++, e.then(tm, tm), e);
  }
  function tm() {
    if (--Tr === 0 && ((Dl = null), jl !== null)) {
      ji !== null && (ji.status = 'fulfilled');
      var t = jl;
      ((jl = null), (ka = 0), (ji = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function Fx(t, e) {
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
  var em = tt.S;
  tt.S = function (t, e) {
    if (
      ((kp = qe()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && Px(t, e),
      Dl !== null)
    )
      for (var n = Ji; n !== null;) (Wh(n, Dl), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var a = Ji; a !== null;) (Wh(a, n), (a = a.next));
      if (ka !== 0) {
        ((a = Dl), a === null && (a = Dl = []));
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    em !== null && em(t, e);
  };
  var Ja = he(null);
  function wr() {
    var t = Ja.current;
    return t !== null ? t : Ht.pooledCache;
  }
  function eu(t, e) {
    e === null ? Ot(Ja, Ja.current) : Ot(Ja, e.pool);
  }
  function nm() {
    var t = wr();
    return t === null ? null : { parent: Wt._currentValue, pool: t };
  }
  var Oi = Error(r(460)),
    Er = Error(r(474)),
    nu = Error(r(542)),
    au = { then: function () {} };
  function am(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function im(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(Tn, Tn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), sm(t), t === void 0 && !('reason' in e) ? Error(r(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(Tn, Tn);
        else {
          if (((t = Ht), t !== null && 100 < t.shellSuspendCounter)) throw Error(r(482));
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
            throw ((t = e.reason), sm(t), t);
        }
        throw ((Fa = e), Oi);
    }
  }
  function Pa(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((Fa = n), Oi) : n;
    }
  }
  var Fa = null;
  function lm() {
    if (Fa === null) throw Error(r(459));
    var t = Fa;
    return ((Fa = null), t);
  }
  function sm(t) {
    if (t === Oi || t === nu) throw Error(r(483));
  }
  var Ri = null,
    Ol = 0;
  function iu(t) {
    var e = Ol;
    return ((Ol += 1), Ri === null && (Ri = []), im(Ri, t, e));
  }
  function fa(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function lu(t, e) {
    throw e.$$typeof === Q
      ? Error(r(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          r(
            31,
            t === '[object Object]' ? 'object with keys {' + Object.keys(e).join(', ') + '}' : t
          )
        ));
  }
  function um(t) {
    function e(M, w) {
      if (t) {
        var j = M.deletions;
        j === null ? ((M.deletions = [w]), (M.flags |= 16)) : j.push(w);
      }
    }
    function n(M, w) {
      if (!t) return null;
      for (; w !== null;) (e(M, w), (w = w.sibling));
      return null;
    }
    function a(M) {
      for (var w = new Map(); M !== null;)
        (M.key === null ? w.set(M.index, M) : w.set(M.key, M), (M = M.sibling));
      return w;
    }
    function s(M, w) {
      return ((M = Zn(M, w)), (M.index = 0), (M.sibling = null), M);
    }
    function u(M, w, j) {
      return (
        (M.index = j),
        t
          ? ((j = M.alternate),
            j !== null
              ? ((j = j.index), j < w ? ((M.flags |= 2), w) : j)
              : ((M.flags |= 134217730), w))
          : ((M.flags |= 1048576), w)
      );
    }
    function f(M) {
      return (t && M.alternate === null && (M.flags |= 134217730), M);
    }
    function y(M, w, j, U) {
      return w === null || w.tag !== 6
        ? ((w = mr(j, M.mode, U)), (w.return = M), w)
        : ((w = s(w, j)), (w.return = M), w);
    }
    function T(M, w, j, U) {
      var P = j.type;
      return P === mt
        ? ((M = R(M, w, j.props.children, U, j.key)), fa(M, j), M)
        : w !== null &&
            (w.elementType === P ||
              (typeof P == 'object' && P !== null && P.$$typeof === ht && Pa(P) === w.type))
          ? ((w = s(w, j.props)), fa(w, j), (w.return = M), w)
          : ((w = Js(j.type, j.key, j.props, null, M.mode, U)), fa(w, j), (w.return = M), w);
    }
    function D(M, w, j, U) {
      return w === null ||
        w.tag !== 4 ||
        w.stateNode.containerInfo !== j.containerInfo ||
        w.stateNode.implementation !== j.implementation
        ? ((w = pr(j, M.mode, U)), (w.return = M), w)
        : ((w = s(w, j.children || [])), (w.return = M), w);
    }
    function R(M, w, j, U, P) {
      return w === null || w.tag !== 7
        ? ((w = Ga(j, M.mode, U, P)), (w.return = M), w)
        : ((w = s(w, j)), (w.return = M), w);
    }
    function L(M, w, j) {
      if ((typeof w == 'string' && w !== '') || typeof w == 'number' || typeof w == 'bigint')
        return ((w = mr('' + w, M.mode, j)), (w.return = M), w);
      if (typeof w == 'object' && w !== null) {
        switch (w.$$typeof) {
          case it:
            return ((j = Js(w.type, w.key, w.props, null, M.mode, j)), fa(j, w), (j.return = M), j);
          case J:
            return ((w = pr(w, M.mode, j)), (w.return = M), w);
          case ht:
            return ((w = Pa(w)), L(M, w, j));
        }
        if (wt(w) || nt(w)) return ((w = Ga(w, M.mode, j, null)), (w.return = M), w);
        if (typeof w.then == 'function') return L(M, iu(w), j);
        if (w.$$typeof === Ct) return L(M, tu(M, w), j);
        lu(M, w);
      }
      return null;
    }
    function N(M, w, j, U) {
      var P = w !== null ? w.key : null;
      if ((typeof j == 'string' && j !== '') || typeof j == 'number' || typeof j == 'bigint')
        return P !== null ? null : y(M, w, '' + j, U);
      if (typeof j == 'object' && j !== null) {
        switch (j.$$typeof) {
          case it:
            return j.key === P ? T(M, w, j, U) : null;
          case J:
            return j.key === P ? D(M, w, j, U) : null;
          case ht:
            return ((j = Pa(j)), N(M, w, j, U));
        }
        if (wt(j) || nt(j)) return P !== null ? null : R(M, w, j, U, null);
        if (typeof j.then == 'function') return N(M, w, iu(j), U);
        if (j.$$typeof === Ct) return N(M, w, tu(M, j), U);
        lu(M, j);
      }
      return null;
    }
    function O(M, w, j, U, P) {
      if ((typeof U == 'string' && U !== '') || typeof U == 'number' || typeof U == 'bigint')
        return ((M = M.get(j) || null), y(w, M, '' + U, P));
      if (typeof U == 'object' && U !== null) {
        switch (U.$$typeof) {
          case it:
            return ((M = M.get(U.key === null ? j : U.key) || null), T(w, M, U, P));
          case J:
            return ((M = M.get(U.key === null ? j : U.key) || null), D(w, M, U, P));
          case ht:
            return ((U = Pa(U)), O(M, w, j, U, P));
        }
        if (wt(U) || nt(U)) return ((M = M.get(j) || null), R(w, M, U, P, null));
        if (typeof U.then == 'function') return O(M, w, j, iu(U), P);
        if (U.$$typeof === Ct) return O(M, w, j, tu(w, U), P);
        lu(w, U);
      }
      return null;
    }
    function K(M, w, j, U) {
      for (
        var P = null, Tt = null, at = w, ut = (w = 0), ne = null;
        at !== null && ut < j.length;
        ut++
      ) {
        at.index > ut ? ((ne = at), (at = null)) : (ne = at.sibling);
        var Et = N(M, at, j[ut], U);
        if (Et === null) {
          at === null && (at = ne);
          break;
        }
        (t && at && Et.alternate === null && e(M, at),
          (w = u(Et, w, ut)),
          Tt === null ? (P = Et) : (Tt.sibling = Et),
          (Tt = Et),
          (at = ne));
      }
      if (ut === j.length) return (n(M, at), pt && Kn(M, ut), P);
      if (at === null) {
        for (; ut < j.length; ut++)
          ((at = L(M, j[ut], U)),
            at !== null &&
              ((w = u(at, w, ut)), Tt === null ? (P = at) : (Tt.sibling = at), (Tt = at)));
        return (pt && Kn(M, ut), P);
      }
      for (at = a(at); ut < j.length; ut++)
        ((ne = O(at, M, ut, j[ut], U)),
          ne !== null &&
            (t && ((Et = ne.alternate), Et !== null && at.delete(Et.key === null ? ut : Et.key)),
            (w = u(ne, w, ut)),
            Tt === null ? (P = ne) : (Tt.sibling = ne),
            (Tt = ne)));
      return (
        t &&
          at.forEach(function (ja) {
            return e(M, ja);
          }),
        pt && Kn(M, ut),
        P
      );
    }
    function I(M, w, j, U) {
      if (j == null) throw Error(r(151));
      for (
        var P = null, Tt = null, at = w, ut = (w = 0), ne = null, Et = j.next();
        at !== null && !Et.done;
        ut++, Et = j.next()
      ) {
        at.index > ut ? ((ne = at), (at = null)) : (ne = at.sibling);
        var ja = N(M, at, Et.value, U);
        if (ja === null) {
          at === null && (at = ne);
          break;
        }
        (t && at && ja.alternate === null && e(M, at),
          (w = u(ja, w, ut)),
          Tt === null ? (P = ja) : (Tt.sibling = ja),
          (Tt = ja),
          (at = ne));
      }
      if (Et.done) return (n(M, at), pt && Kn(M, ut), P);
      if (at === null) {
        for (; !Et.done; ut++, Et = j.next())
          ((Et = L(M, Et.value, U)),
            Et !== null &&
              ((w = u(Et, w, ut)), Tt === null ? (P = Et) : (Tt.sibling = Et), (Tt = Et)));
        return (pt && Kn(M, ut), P);
      }
      for (at = a(at); !Et.done; ut++, Et = j.next())
        ((Et = O(at, M, ut, Et.value, U)),
          Et !== null &&
            (t && ((ne = Et.alternate), ne !== null && at.delete(ne.key === null ? ut : ne.key)),
            (w = u(Et, w, ut)),
            Tt === null ? (P = Et) : (Tt.sibling = Et),
            (Tt = Et)));
      return (
        t &&
          at.forEach(function (j2) {
            return e(M, j2);
          }),
        pt && Kn(M, ut),
        P
      );
    }
    function dt(M, w, j, U) {
      if (
        (typeof j == 'object' &&
          j !== null &&
          j.type === mt &&
          j.key === null &&
          j.props.ref === void 0 &&
          (j = j.props.children),
        typeof j == 'object' && j !== null)
      ) {
        switch (j.$$typeof) {
          case it:
            t: {
              for (var P = j.key; w !== null;) {
                if (w.key === P) {
                  if (((P = j.type), P === mt)) {
                    if (w.tag === 7) {
                      (n(M, w.sibling),
                        (U = s(w, j.props.children)),
                        fa(U, j),
                        (U.return = M),
                        (M = U));
                      break t;
                    }
                  } else if (
                    w.elementType === P ||
                    (typeof P == 'object' && P !== null && P.$$typeof === ht && Pa(P) === w.type)
                  ) {
                    (n(M, w.sibling), (U = s(w, j.props)), fa(U, j), (U.return = M), (M = U));
                    break t;
                  }
                  n(M, w);
                  break;
                } else e(M, w);
                w = w.sibling;
              }
              j.type === mt
                ? ((U = Ga(j.props.children, M.mode, U, j.key)), fa(U, j), (U.return = M), (M = U))
                : ((U = Js(j.type, j.key, j.props, null, M.mode, U)),
                  fa(U, j),
                  (U.return = M),
                  (M = U));
            }
            return f(M);
          case J:
            t: {
              for (P = j.key; w !== null;) {
                if (w.key === P)
                  if (
                    w.tag === 4 &&
                    w.stateNode.containerInfo === j.containerInfo &&
                    w.stateNode.implementation === j.implementation
                  ) {
                    (n(M, w.sibling), (U = s(w, j.children || [])), (U.return = M), (M = U));
                    break t;
                  } else {
                    n(M, w);
                    break;
                  }
                else e(M, w);
                w = w.sibling;
              }
              ((U = pr(j, M.mode, U)), (U.return = M), (M = U));
            }
            return f(M);
          case ht:
            return ((j = Pa(j)), dt(M, w, j, U));
        }
        if (wt(j)) return K(M, w, j, U);
        if (nt(j)) {
          if (((P = nt(j)), typeof P != 'function')) throw Error(r(150));
          return ((j = P.call(j)), I(M, w, j, U));
        }
        if (typeof j.then == 'function') return dt(M, w, iu(j), U);
        if (j.$$typeof === Ct) return dt(M, w, tu(M, j), U);
        lu(M, j);
      }
      return (typeof j == 'string' && j !== '') || typeof j == 'number' || typeof j == 'bigint'
        ? ((j = '' + j),
          w !== null && w.tag === 6
            ? (n(M, w.sibling), (U = s(w, j)), (U.return = M), (M = U))
            : (n(M, w), (U = mr(j, M.mode, U)), (U.return = M), (M = U)),
          f(M))
        : n(M, w);
    }
    return function (M, w, j, U) {
      try {
        Ol = 0;
        var P = dt(M, w, j, U);
        return ((Ri = null), P);
      } catch (at) {
        if (at === Oi || at === nu) throw at;
        var Tt = _e(29, at, null, M.mode);
        return ((Tt.lanes = U), (Tt.return = M), Tt);
      } finally {
      }
    };
  }
  var $a = um(!0),
    om = um(!1),
    da = !1;
  function Ar(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Nr(t, e) {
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
  function ha(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function ma(t, e, n) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (Nt & 2) !== 0)) {
      var s = a.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (a.pending = e),
        (e = ks(t)),
        Zh(t, null, n),
        e
      );
    }
    return (Ks(t, a, e, n), ks(t));
  }
  function Rl(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), Pd(t, n));
    }
  }
  function Cr(t, e) {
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
  var Mr = !1;
  function zl() {
    if (Mr) {
      var t = ji;
      if (t !== null) throw t;
    }
  }
  function _l(t, e, n, a) {
    Mr = !1;
    var s = t.updateQueue;
    da = !1;
    var u = s.firstBaseUpdate,
      f = s.lastBaseUpdate,
      y = s.shared.pending;
    if (y !== null) {
      s.shared.pending = null;
      var T = y,
        D = T.next;
      ((T.next = null), f === null ? (u = D) : (f.next = D), (f = T));
      var R = t.alternate;
      R !== null &&
        ((R = R.updateQueue),
        (y = R.lastBaseUpdate),
        y !== f && (y === null ? (R.firstBaseUpdate = D) : (y.next = D), (R.lastBaseUpdate = T)));
    }
    if (u !== null) {
      var L = s.baseState;
      ((f = 0), (R = D = T = null), (y = u));
      do {
        var N = y.lane & -536870913,
          O = N !== y.lane;
        if (O ? (St & N) === N : (a & N) === N) {
          (N !== 0 && N === ka && (Mr = !0),
            R !== null &&
              (R = R.next =
                { lane: 0, tag: y.tag, payload: y.payload, callback: null, next: null }));
          t: {
            var K = t,
              I = y;
            N = e;
            var dt = n;
            switch (I.tag) {
              case 1:
                if (((K = I.payload), typeof K == 'function')) {
                  L = K.call(dt, L, N);
                  break t;
                }
                L = K;
                break t;
              case 3:
                K.flags = (K.flags & -65537) | 128;
              case 0:
                if (
                  ((K = I.payload), (N = typeof K == 'function' ? K.call(dt, L, N) : K), N == null)
                )
                  break t;
                L = X({}, L, N);
                break t;
              case 2:
                da = !0;
            }
          }
          ((N = y.callback),
            N !== null &&
              ((t.flags |= 64),
              O && (t.flags |= 8192),
              (O = s.callbacks),
              O === null ? (s.callbacks = [N]) : O.push(N)));
        } else
          ((O = { lane: N, tag: y.tag, payload: y.payload, callback: y.callback, next: null }),
            R === null ? ((D = R = O), (T = L)) : (R = R.next = O),
            (f |= N));
        if (((y = y.next), y === null)) {
          if (((y = s.shared.pending), y === null)) break;
          ((O = y),
            (y = O.next),
            (O.next = null),
            (s.lastBaseUpdate = O),
            (s.shared.pending = null));
        }
      } while (!0);
      (R === null && (T = L),
        (s.baseState = T),
        (s.firstBaseUpdate = D),
        (s.lastBaseUpdate = R),
        u === null && (s.shared.lanes = 0),
        (Sa |= f),
        (t.lanes = f),
        (t.memoizedState = L));
    }
  }
  function rm(t, e) {
    if (typeof t != 'function') throw Error(r(191, t));
    t.call(e);
  }
  function cm(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) rm(n[t], e);
  }
  var pa = he(null),
    su = he(0);
  function fm(t, e) {
    ((t = Wn), Ot(su, t), Ot(pa, e), (Wn = t | e.baseLanes));
  }
  function Dr() {
    (Ot(su, Wn), Ot(pa, pa.current));
  }
  function jr() {
    ((Wn = su.current), kt(pa), kt(su));
  }
  var ge = he(null),
    Ee = null;
  function ya(t) {
    var e = t.alternate;
    (Ot(ve, ve.current & 1),
      Ot(ge, t),
      Ee === null && (e === null || pa.current !== null || e.memoizedState !== null) && (Ee = t));
  }
  function Or(t) {
    (Ot(ve, ve.current), Ot(ge, t), Ee === null && (Ee = t));
  }
  function dm(t) {
    t.tag === 22 ? (Ot(ve, ve.current), Ot(ge, t), Ee === null && (Ee = t)) : ga();
  }
  function ga() {
    (Ot(ve, ve.current), Ot(ge, ge.current));
  }
  function Ke(t) {
    (kt(ge), Ee === t && (Ee = null), kt(ve));
  }
  var ve = he(0);
  function Vl(t, e) {
    (Ot(ge, ge.current), Ot(ve, e));
  }
  function Rr(t) {
    (kt(ve), kt(ge), Ee === t && (Ee = null));
  }
  function uu(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && ((n = n.dehydrated), n === null || tf(n) || ef(n))) return e;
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
  var Pn = 0,
    ft = null,
    Ut = null,
    te = null,
    ou = !1,
    zi = !1,
    Ia = !1,
    ru = 0,
    Ul = 0,
    _i = null,
    $x = 0;
  function Qt() {
    throw Error(r(321));
  }
  function zr(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!Ze(t[n], e[n])) return !1;
    return !0;
  }
  function _r(t, e, n, a, s, u) {
    return (
      (Pn = u),
      (ft = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (tt.H = t === null || t.memoizedState === null ? Pm : Fm),
      (Ia = !1),
      (u = n(a, s)),
      (Ia = !1),
      zi && (u = mm(e, n, a, s)),
      hm(t),
      u
    );
  }
  function hm(t) {
    tt.H = yu;
    var e = Ut !== null && Ut.next !== null;
    if (((Pn = 0), (te = Ut = ft = null), (ou = !1), (Ul = 0), (_i = null), e)) throw Error(r(300));
    t === null || ee || ((t = t.dependencies), t !== null && Ws(t) && (ee = !0));
  }
  function mm(t, e, n, a) {
    ft = t;
    var s = 0;
    do {
      if ((zi && (_i = null), (Ul = 0), (zi = !1), 25 <= s)) throw Error(r(301));
      if (((s += 1), (te = Ut = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((tt.H = lb), (u = e(n, a)));
    } while (zi);
    return u;
  }
  function Ix() {
    var t = tt.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == 'function' ? Bl(e) : e),
      (t = t.useState()[0]),
      (Ut !== null ? Ut.memoizedState : null) !== t && (ft.flags |= 1024),
      e
    );
  }
  function Vr() {
    var t = ru !== 0;
    return ((ru = 0), t);
  }
  function Ur(t, e, n) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~n));
  }
  function Br(t) {
    if (ou) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      ou = !1;
    }
    ((Pn = 0), (te = Ut = ft = null), (zi = !1), (Ul = ru = 0), (_i = null));
  }
  function Ce() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (te === null ? (ft.memoizedState = te = t) : (te = te.next = t), te);
  }
  function Jt() {
    if (Ut === null) {
      var t = ft.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Ut.next;
    var e = te === null ? ft.memoizedState : te.next;
    if (e !== null) ((te = e), (Ut = t));
    else {
      if (t === null) throw ft.alternate === null ? Error(r(467)) : Error(r(310));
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
  function cu() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Bl(t) {
    var e = Ul;
    return (
      (Ul += 1),
      _i === null && (_i = []),
      (t = im(_i, t, e)),
      (e = ft),
      (te === null ? e.memoizedState : te.next) === null &&
        ((e = e.alternate), (tt.H = e === null || e.memoizedState === null ? Pm : Fm)),
      t
    );
  }
  function fu(t) {
    if (t !== null && typeof t == 'object') {
      if (typeof t.then == 'function') return Bl(t);
      if (t.$$typeof === q) return;
      if (t.$$typeof === Ct) return ye(t);
    }
    throw Error(r(438, String(t)));
  }
  function Lr(t) {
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
      n === null && ((n = cu()), (ft.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), a = 0; a < t; a++) n[a] = Vt;
    return (e.index++, n);
  }
  function Fn(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function du(t) {
    var e = Jt();
    return Hr(e, Ut, t);
  }
  function Hr(t, e, n) {
    var a = t.queue;
    if (a === null) throw Error(r(311));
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
      var y = (f = null),
        T = null,
        D = e,
        R = !1;
      do {
        var L = D.lane & -536870913;
        if (L !== D.lane ? (St & L) === L : (Pn & L) === L) {
          var N = D.revertLane;
          if (N === 0)
            (T !== null &&
              (T = T.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: D.action,
                  hasEagerState: D.hasEagerState,
                  eagerState: D.eagerState,
                  next: null,
                }),
              L === ka && (R = !0));
          else if ((Pn & N) === N) {
            ((D = D.next), N === ka && (R = !0));
            continue;
          } else
            ((L = {
              lane: 0,
              revertLane: D.revertLane,
              gesture: null,
              action: D.action,
              hasEagerState: D.hasEagerState,
              eagerState: D.eagerState,
              next: null,
            }),
              T === null ? ((y = T = L), (f = u)) : (T = T.next = L),
              (ft.lanes |= N),
              (Sa |= N));
          ((L = D.action), Ia && n(u, L), (u = D.hasEagerState ? D.eagerState : n(u, L)));
        } else
          ((N = {
            lane: L,
            revertLane: D.revertLane,
            gesture: D.gesture,
            action: D.action,
            hasEagerState: D.hasEagerState,
            eagerState: D.eagerState,
            next: null,
          }),
            T === null ? ((y = T = N), (f = u)) : (T = T.next = N),
            (ft.lanes |= L),
            (Sa |= L));
        D = D.next;
      } while (D !== null && D !== e);
      if (
        (T === null ? (f = u) : (T.next = y),
        !Ze(u, t.memoizedState) && ((ee = !0), R && ((n = ji), n !== null)))
      )
        throw n;
      ((t.memoizedState = u), (t.baseState = f), (t.baseQueue = T), (a.lastRenderedState = u));
    }
    return (s === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function Yr(t) {
    var e = Jt(),
      n = e.queue;
    if (n === null) throw Error(r(311));
    n.lastRenderedReducer = t;
    var a = n.dispatch,
      s = n.pending,
      u = e.memoizedState;
    if (s !== null) {
      n.pending = null;
      var f = (s = s.next);
      do ((u = t(u, f.action)), (f = f.next));
      while (f !== s);
      (Ze(u, e.memoizedState) || (ee = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (n.lastRenderedState = u));
    }
    return [u, a];
  }
  function pm(t, e, n) {
    var a = ft,
      s = Jt(),
      u = pt;
    if (u) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = e();
    var f = !Ze((Ut || s).memoizedState, n);
    if (
      (f && ((s.memoizedState = n), (ee = !0)),
      (s = s.queue),
      Xr(vm.bind(null, a, s, t), [t]),
      (t = s.getSnapshot !== e || f || (te !== null && (te.memoizedState.tag & 1) !== 0)),
      Vi(t ? 9 : 8, { destroy: void 0 }, gm.bind(null, a, s, n, e), null),
      t)
    ) {
      if (((a.flags |= 2048), Ht === null)) throw Error(r(349));
      u || (Pn & 127) !== 0 || ym(a, e, n);
    }
    return n;
  }
  function ym(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = ft.updateQueue),
      e === null
        ? ((e = cu()), (ft.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function gm(t, e, n, a) {
    ((e.value = n), (e.getSnapshot = a), xm(e) && bm(t));
  }
  function vm(t, e, n) {
    return n(function () {
      xm(e) && bm(t);
    });
  }
  function xm(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Ze(t, n);
    } catch {
      return !0;
    }
  }
  function bm(t) {
    var e = qa(t, 2);
    e !== null && Le(e, t, 2);
  }
  function qr(t) {
    var e = Ce();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), Ia)) {
        ia(!0);
        try {
          n();
        } finally {
          ia(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Fn,
        lastRenderedState: t,
      }),
      e
    );
  }
  function Sm(t, e, n, a) {
    return ((t.baseState = n), Hr(t, Ut, typeof a == 'function' ? a : Fn));
  }
  function Wx(t, e, n, a, s) {
    if (pu(t)) throw Error(r(485));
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
      (tt.T !== null ? n(!0) : (u.isTransition = !1),
        a(u),
        (n = e.pending),
        n === null
          ? ((u.next = e.pending = u), Tm(e, u))
          : ((u.next = n.next), (e.pending = n.next = u)));
    }
  }
  function Tm(t, e) {
    var n = e.action,
      a = e.payload,
      s = t.state;
    if (e.isTransition) {
      var u = tt.T,
        f = {};
      ((f.types = u !== null ? u.types : null), (tt.T = f));
      try {
        var y = n(s, a),
          T = tt.S;
        (T !== null && T(f, y), wm(t, e, y));
      } catch (D) {
        Gr(t, e, D);
      } finally {
        (u !== null && f.types !== null && (u.types = f.types), (tt.T = u));
      }
    } else
      try {
        ((u = n(s, a)), wm(t, e, u));
      } catch (D) {
        Gr(t, e, D);
      }
  }
  function wm(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (a) {
            Em(t, e, a);
          },
          function (a) {
            return Gr(t, e, a);
          }
        )
      : Em(t, e, n);
  }
  function Em(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      Am(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), Tm(t, n))));
  }
  function Gr(t, e, n) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = 'rejected'), (e.reason = n), Am(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function Am(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Nm(t, e) {
    return e;
  }
  function Cm(t, e) {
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
            ra(a);
          }
          a = !1;
        }
        a && (e = n[0]);
      }
    }
    return (
      (n = Ce()),
      (n.memoizedState = n.baseState = e),
      (a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Nm,
        lastRenderedState: e,
      }),
      (n.queue = a),
      (n = Km.bind(null, ft, a)),
      (a.dispatch = n),
      (a = qr(!1)),
      (u = Jr.bind(null, ft, !1, a.queue)),
      (a = Ce()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = s),
      (n = Wx.bind(null, ft, s, u, n)),
      (s.dispatch = n),
      (a.memoizedState = t),
      [e, n, !1]
    );
  }
  function Mm(t) {
    var e = Jt();
    return Dm(e, Ut, t);
  }
  function Dm(t, e, n) {
    if (
      ((e = Hr(t, e, Nm)[0]),
      (t = du(Fn)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var a = Bl(e);
      } catch (f) {
        throw f === Oi ? nu : f;
      }
    else a = e;
    e = Jt();
    var s = e.queue,
      u = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((ft.flags |= 2048), Vi(9, { destroy: void 0 }, tb.bind(null, s, n), null)),
      [a, u, t]
    );
  }
  function tb(t, e) {
    t.action = e;
  }
  function jm(t) {
    var e = Jt(),
      n = Ut;
    if (n !== null) return Dm(e, n, t);
    (Jt(), (e = e.memoizedState), (n = Jt()));
    var a = n.queue.dispatch;
    return ((n.memoizedState = t), [e, a, !1]);
  }
  function Vi(t, e, n, a) {
    return (
      (t = { tag: t, create: n, deps: a, inst: e, next: null }),
      (e = ft.updateQueue),
      e === null && ((e = cu()), (ft.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((a = n.next), (n.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function Om() {
    return Jt().memoizedState;
  }
  function hu(t, e, n, a) {
    var s = Ce();
    ((ft.flags |= t),
      (s.memoizedState = Vi(1 | e, { destroy: void 0 }, n, a === void 0 ? null : a)));
  }
  function mu(t, e, n, a) {
    var s = Jt();
    a = a === void 0 ? null : a;
    var u = s.memoizedState.inst;
    Ut !== null && a !== null && zr(a, Ut.memoizedState.deps)
      ? (s.memoizedState = Vi(e, u, n, a))
      : ((ft.flags |= t), (s.memoizedState = Vi(1 | e, u, n, a)));
  }
  function Rm(t, e) {
    hu(8390656, 8, t, e);
  }
  function Xr(t, e) {
    mu(2048, 8, t, e);
  }
  function eb(t) {
    ft.flags |= 4;
    var e = ft.updateQueue;
    if (e === null) ((e = cu()), (ft.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function zm(t) {
    var e = Jt().memoizedState;
    return (
      eb({ ref: e, nextImpl: t }),
      function () {
        if ((Nt & 2) !== 0) throw Error(r(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function _m(t, e) {
    return mu(4, 2, t, e);
  }
  function Vm(t, e) {
    return mu(4, 4, t, e);
  }
  function Um(t, e) {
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
  function Bm(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), mu(4, 4, Um.bind(null, e, t), n));
  }
  function Qr() {}
  function Lm(t, e) {
    var n = Jt();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    return e !== null && zr(e, a[1]) ? a[0] : ((n.memoizedState = [t, e]), t);
  }
  function Hm(t, e) {
    var n = Jt();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    if (e !== null && zr(e, a[1])) return a[0];
    if (((a = t()), Ia)) {
      ia(!0);
      try {
        t();
      } finally {
        ia(!1);
      }
    }
    return ((n.memoizedState = [a, e]), a);
  }
  function Zr(t, e, n) {
    return n === void 0 || ((Pn & 1073741824) !== 0 && (St & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = Pp()), (ft.lanes |= t), (Sa |= t), n);
  }
  function Ym(t, e, n, a) {
    return Ze(n, e)
      ? n
      : pa.current !== null
        ? ((t = Zr(t, n, a)), Ze(t, e) || (ee = !0), t)
        : (Pn & 106) === 0 || ((Pn & 1073741824) !== 0 && (St & 261930) === 0)
          ? ((ee = !0), (t.memoizedState = n))
          : ((t = Pp()), (ft.lanes |= t), (Sa |= t), e);
  }
  function qm(t, e, n, a, s) {
    var u = ot.p;
    ot.p = u !== 0 && 8 > u ? u : 8;
    var f = tt.T,
      y = {};
    ((y.types = f !== null ? f.types : null), (tt.T = y), Jr(t, !1, e, n));
    try {
      var T = s(),
        D = tt.S;
      if (
        (D !== null && D(y, T), T !== null && typeof T == 'object' && typeof T.then == 'function')
      ) {
        var R = Fx(T, a);
        Ll(t, e, R, Fe(t));
      } else Ll(t, e, a, Fe(t));
    } catch (L) {
      Ll(t, e, { then: function () {}, status: 'rejected', reason: L }, Fe());
    } finally {
      ((ot.p = u), f !== null && y.types !== null && (f.types = y.types), (tt.T = f));
    }
  }
  function nb() {}
  function Kr(t, e, n, a) {
    if (t.tag !== 5) throw Error(r(476));
    var s = Gm(t).queue;
    qm(
      t,
      s,
      e,
      de,
      n === null
        ? nb
        : function () {
            return (Xm(t), n(a));
          }
    );
  }
  function Gm(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: de,
      baseState: de,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Fn,
        lastRenderedState: de,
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
          lastRenderedReducer: Fn,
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
  function Xm(t) {
    var e = Gm(t);
    (e.next === null && (e = t.alternate.memoizedState), Ll(t, e.next.queue, {}, Fe()));
  }
  function kr() {
    return ye(tl);
  }
  function Qm() {
    return Jt().memoizedState;
  }
  function Zm() {
    return Jt().memoizedState;
  }
  function ab(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = Fe();
          t = ha(n);
          var a = ma(e, t, n);
          (a !== null && (Le(a, e, n), Rl(a, e, n)), (e = { cache: Sr() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function ib(t, e, n) {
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
      pu(t) ? km(e, n) : ((n = dr(t, e, n, a)), n !== null && (Le(n, t, a), Jm(n, e, a))));
  }
  function Km(t, e, n) {
    var a = Fe();
    Ll(t, e, n, a);
  }
  function Ll(t, e, n, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (pu(t)) km(e, s);
    else {
      var u = t.alternate;
      if (
        t.lanes === 0 &&
        (u === null || u.lanes === 0) &&
        ((u = e.lastRenderedReducer), u !== null)
      )
        try {
          var f = e.lastRenderedState,
            y = u(f, n);
          if (((s.hasEagerState = !0), (s.eagerState = y), Ze(y, f)))
            return (Ks(t, e, s, 0), Ht === null && Zs(), !1);
        } catch {
        } finally {
        }
      if (((n = dr(t, e, s, a)), n !== null)) return (Le(n, t, a), Jm(n, e, a), !0);
    }
    return !1;
  }
  function Jr(t, e, n, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: Lc(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      pu(t))
    ) {
      if (e) throw Error(r(479));
    } else ((e = dr(t, n, a, 2)), e !== null && Le(e, t, 2));
  }
  function pu(t) {
    var e = t.alternate;
    return t === ft || (e !== null && e === ft);
  }
  function km(t, e) {
    zi = ou = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function Jm(t, e, n) {
    if ((n & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), Pd(t, n));
    }
  }
  var yu = {
      readContext: ye,
      use: fu,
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
    Pm = {
      readContext: ye,
      use: fu,
      useCallback: function (t, e) {
        return ((Ce().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: ye,
      useEffect: Rm,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), hu(4194308, 4, Um.bind(null, e, t), n));
      },
      useLayoutEffect: function (t, e) {
        return hu(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        hu(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var n = Ce();
        e = e === void 0 ? null : e;
        var a = t();
        if (Ia) {
          ia(!0);
          try {
            t();
          } finally {
            ia(!1);
          }
        }
        return ((n.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, n) {
        var a = Ce();
        if (n !== void 0) {
          var s = n(e);
          if (Ia) {
            ia(!0);
            try {
              n(e);
            } finally {
              ia(!1);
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
          (t = t.dispatch = ib.bind(null, ft, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Ce();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = qr(t);
        var e = t.queue,
          n = Km.bind(null, ft, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: Qr,
      useDeferredValue: function (t, e) {
        var n = Ce();
        return Zr(n, t, e);
      },
      useTransition: function () {
        var t = qr(!1);
        return ((t = qm.bind(null, ft, t.queue, !0, !1)), (Ce().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var a = ft,
          s = Ce();
        if (pt) {
          if (n === void 0) throw Error(r(407));
          n = n();
        } else {
          if (((n = e()), Ht === null)) throw Error(r(349));
          (St & 127) !== 0 || ym(a, e, n);
        }
        s.memoizedState = n;
        var u = { value: n, getSnapshot: e };
        return (
          (s.queue = u),
          Rm(vm.bind(null, a, u, t), [t]),
          (a.flags |= 2048),
          Vi(9, { destroy: void 0 }, gm.bind(null, a, u, n, e), null),
          n
        );
      },
      useId: function () {
        var t = Ce(),
          e = Ht.identifierPrefix;
        if (pt) {
          var n = En,
            a = wn;
          ((n = (a & ~(1 << (32 - Xe(a) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = ru++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = $x++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: kr,
      useFormState: Cm,
      useActionState: Cm,
      useOptimistic: function (t) {
        var e = Ce();
        e.memoizedState = e.baseState = t;
        var n = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return ((e.queue = n), (e = Jr.bind(null, ft, !0, n)), (n.dispatch = e), [t, e]);
      },
      useMemoCache: Lr,
      useCacheRefresh: function () {
        return (Ce().memoizedState = ab.bind(null, ft));
      },
      useEffectEvent: function (t) {
        var e = Ce(),
          n = { impl: t };
        return (
          (e.memoizedState = n),
          function () {
            if ((Nt & 2) !== 0) throw Error(r(440));
            return n.impl.apply(void 0, arguments);
          }
        );
      },
    },
    Fm = {
      readContext: ye,
      use: fu,
      useCallback: Lm,
      useContext: ye,
      useEffect: Xr,
      useImperativeHandle: Bm,
      useInsertionEffect: _m,
      useLayoutEffect: Vm,
      useMemo: Hm,
      useReducer: du,
      useRef: Om,
      useState: function () {
        return du(Fn);
      },
      useDebugValue: Qr,
      useDeferredValue: function (t, e) {
        var n = Jt();
        return Ym(n, Ut.memoizedState, t, e);
      },
      useTransition: function () {
        var t = du(Fn)[0],
          e = Jt().memoizedState;
        return [typeof t == 'boolean' ? t : Bl(t), e];
      },
      useSyncExternalStore: pm,
      useId: Qm,
      useHostTransitionStatus: kr,
      useFormState: Mm,
      useActionState: Mm,
      useOptimistic: function (t, e) {
        var n = Jt();
        return Sm(n, Ut, t, e);
      },
      useMemoCache: Lr,
      useCacheRefresh: Zm,
      useEffectEvent: zm,
    },
    lb = {
      readContext: ye,
      use: fu,
      useCallback: Lm,
      useContext: ye,
      useEffect: Xr,
      useImperativeHandle: Bm,
      useInsertionEffect: _m,
      useLayoutEffect: Vm,
      useMemo: Hm,
      useReducer: Yr,
      useRef: Om,
      useState: function () {
        return Yr(Fn);
      },
      useDebugValue: Qr,
      useDeferredValue: function (t, e) {
        var n = Jt();
        return Ut === null ? Zr(n, t, e) : Ym(n, Ut.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Yr(Fn)[0],
          e = Jt().memoizedState;
        return [typeof t == 'boolean' ? t : Bl(t), e];
      },
      useSyncExternalStore: pm,
      useId: Qm,
      useHostTransitionStatus: kr,
      useFormState: jm,
      useActionState: jm,
      useOptimistic: function (t, e) {
        var n = Jt();
        return Ut !== null ? Sm(n, Ut, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: Lr,
      useCacheRefresh: Zm,
      useEffectEvent: zm,
    };
  function Pr(t, e, n, a) {
    ((e = t.memoizedState),
      (n = n(a, e)),
      (n = n == null ? e : X({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var Fr = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var a = Fe(),
        s = ha(a);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = ma(t, s, a)),
        e !== null && (Le(e, t, a), Rl(e, t, a)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var a = Fe(),
        s = ha(a);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = ma(t, s, a)),
        e !== null && (Le(e, t, a), Rl(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = Fe(),
        a = ha(n);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = ma(t, a, n)),
        e !== null && (Le(e, t, n), Rl(e, t, n)));
    },
  };
  function $m(t, e, n, a, s, u, f) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(a, u, f)
        : e.prototype && e.prototype.isPureReactComponent
          ? !El(n, a) || !El(s, u)
          : !0
    );
  }
  function Im(t, e, n, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, a),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, a),
      e.state !== t && Fr.enqueueReplaceState(e, e.state, null));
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
  function Wm(t) {
    Qs(t);
  }
  function tp(t) {
    console.error(t);
  }
  function ep(t) {
    Qs(t);
  }
  function gu(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function np(t, e, n) {
    try {
      var a = t.onCaughtError;
      a(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function $r(t, e, n) {
    return (
      (n = ha(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        gu(t, e);
      }),
      n
    );
  }
  function ap(t) {
    return ((t = ha(t)), (t.tag = 3), t);
  }
  function ip(t, e, n, a) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var u = a.value;
      ((t.payload = function () {
        return s(u);
      }),
        (t.callback = function () {
          np(e, n, a);
        }));
    }
    var f = n.stateNode;
    f !== null &&
      typeof f.componentDidCatch == 'function' &&
      (t.callback = function () {
        (np(e, n, a),
          typeof s != 'function' && (Ta === null ? (Ta = new Set([this])) : Ta.add(this)));
        var y = a.stack;
        this.componentDidCatch(a.value, { componentStack: y !== null ? y : '' });
      });
  }
  function sb(t, e, n, a, s) {
    if (((n.flags |= 32768), a !== null && typeof a == 'object' && typeof a.then == 'function')) {
      if (((e = n.alternate), e !== null && Za(e, n, s, !0), (n = ge.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              Ee === null ? Lu() : n.alternate === null && Zt === 0 && (Zt = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              a === au
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([a])) : e.add(a),
                  Vc(t, a, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              a === au
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([a]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([a])) : n.add(a)),
                  Vc(t, a, s)),
              !1
            );
        }
        throw Error(r(435, n.tag));
      }
      return (Vc(t, a, s), Lu(), !1);
    }
    if (pt)
      return (
        (e = ge.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            a !== gr && ((t = Error(r(422), { cause: a })), Cl(nn(t, n))))
          : (a !== gr && ((e = Error(r(423), { cause: a })), Cl(nn(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (a = nn(a, n)),
            (s = $r(t.stateNode, a, s)),
            Cr(t, s),
            Zt !== 4 && (Zt = 2)),
        !1
      );
    var u = Error(r(520), { cause: a });
    if (((u = nn(u, n)), Kl === null ? (Kl = [u]) : Kl.push(u), Zt !== 4 && (Zt = 2), e === null))
      return !0;
    ((a = nn(a, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = $r(n.stateNode, a, t)),
            Cr(n, t),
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
                  (Ta === null || !Ta.has(u)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = ap(s)),
              ip(s, t, n, a),
              Cr(n, s),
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
  var Ir = Error(r(461)),
    ee = !1;
  function ie(t, e, n, a) {
    e.child = t === null ? om(e, null, n, a) : $a(e, t.child, n, a);
  }
  function lp(t, e, n, a, s) {
    n = n.render;
    var u = e.ref;
    if ('ref' in a) {
      var f = {};
      for (var y in a) y !== 'ref' && (f[y] = a[y]);
    } else f = a;
    return (
      Ka(e),
      (a = _r(t, e, n, f, u, s)),
      (y = Vr()),
      t !== null && !ee
        ? (Ur(t, e, s), $n(t, e, s))
        : (pt && y && Fs(e), (e.flags |= 1), ie(t, e, a, s), e.child)
    );
  }
  function sp(t, e, n, a, s) {
    if (t === null) {
      var u = n.type;
      return typeof u == 'function' && !hr(u) && u.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = u), up(t, e, u, a, s))
        : ((t = Js(n.type, null, a, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((u = t.child), !sc(t, s))) {
      var f = u.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : El), n(f, a) && t.ref === e.ref))
        return $n(t, e, s);
    }
    return ((e.flags |= 1), (t = Zn(u, a)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function up(t, e, n, a, s) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (El(u, a) && t.ref === e.ref)
        if (((ee = !1), (e.pendingProps = a = u), sc(t, s))) (t.flags & 131072) !== 0 && (ee = !0);
        else return ((e.lanes = t.lanes), $n(t, e, s));
    }
    return Wr(t, e, n, a, s);
  }
  function op(t, e, n, a) {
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
        return rp(t, e, u, n, a);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && eu(e, u !== null ? u.cachePool : null),
          u !== null ? fm(e, u) : Dr(),
          dm(e));
      else return ((a = e.lanes = 536870912), rp(t, e, u !== null ? u.baseLanes | n : n, n, a));
    } else
      u !== null
        ? (eu(e, u.cachePool), fm(e, u), ga(), (e.memoizedState = null))
        : (t !== null && eu(e, null), Dr(), ga());
    return (ie(t, e, s, n), e.child);
  }
  function Hl(t, e) {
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
  function rp(t, e, n, a, s) {
    var u = wr();
    return (
      (u = u === null ? null : { parent: Wt._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: n, cachePool: u }),
      t !== null && eu(e, null),
      Dr(),
      dm(e),
      t !== null && Za(t, e, a, !0),
      (e.childLanes = s),
      null
    );
  }
  function vu(t, e) {
    return (
      (e = xu({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function cp(t, e, n) {
    return (
      $a(e, t.child, null, n),
      (t = vu(e, e.pendingProps)),
      (t.flags |= 2),
      Ke(e),
      (e.memoizedState = null),
      t
    );
  }
  function ub(t, e, n) {
    var a = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (pt) {
        if (a.mode === 'hidden')
          return (
            (t = vu(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            Hl(null, t)
          );
        if (
          (Or(e),
          (t = Yt)
            ? ((t = U0(t, sn)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ua !== null ? { id: wn, overflow: En } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = kh(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Yt = null)))
            : (t = null),
          t === null)
        )
          throw ra(e);
        return ((e.lanes = 536870912), null);
      }
      return vu(e, a);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var f = u.dehydrated;
      if ((Or(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = cp(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(r(558));
      else if ((ee || Za(t, e, n, !1), (s = (n & t.childLanes) !== 0), ee || s)) {
        if (pa.current === null) {
          if (((a = Ht), a !== null && ((f = Fd(a, n)), f !== 0 && f !== u.retryLane)))
            throw ((u.retryLane = f), qa(t, f), Le(a, t, f), Ir);
          Lu();
        }
        e = cp(t, e, n);
      } else
        ((t = u.treeContext),
          (Yt = on(f.nextSibling)),
          (oe = e),
          (pt = !0),
          (oa = null),
          (sn = !1),
          t !== null && Fh(e, t),
          (e = vu(e, a)),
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
  function Ui(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(r(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function Wr(t, e, n, a, s) {
    return (
      Ka(e),
      (n = _r(t, e, n, a, void 0, s)),
      (a = Vr()),
      t !== null && !ee
        ? (Ur(t, e, s), $n(t, e, s))
        : (pt && a && Fs(e), (e.flags |= 1), ie(t, e, n, s), e.child)
    );
  }
  function fp(t, e, n, a, s, u) {
    return (
      Ka(e),
      (e.updateQueue = null),
      (n = mm(e, a, n, s)),
      hm(t),
      (a = Vr()),
      t !== null && !ee
        ? (Ur(t, e, u), $n(t, e, u))
        : (pt && a && Fs(e), (e.flags |= 1), ie(t, e, n, u), e.child)
    );
  }
  function dp(t, e, n, a, s) {
    if ((Ka(e), e.stateNode === null)) {
      var u = Ni,
        f = n.contextType;
      (typeof f == 'object' && f !== null && (u = ye(f)),
        (u = new n(a, u)),
        (e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = Fr),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = a),
        (u.state = e.memoizedState),
        (u.refs = {}),
        Ar(e),
        (f = n.contextType),
        (u.context = typeof f == 'object' && f !== null ? ye(f) : Ni),
        (u.state = e.memoizedState),
        (f = n.getDerivedStateFromProps),
        typeof f == 'function' && (Pr(e, n, f, a), (u.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof u.getSnapshotBeforeUpdate == 'function' ||
          (typeof u.UNSAFE_componentWillMount != 'function' &&
            typeof u.componentWillMount != 'function') ||
          ((f = u.state),
          typeof u.componentWillMount == 'function' && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == 'function' && u.UNSAFE_componentWillMount(),
          f !== u.state && Fr.enqueueReplaceState(u, u.state, null),
          _l(e, a, u, s),
          zl(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      u = e.stateNode;
      var y = e.memoizedProps,
        T = Wa(n, y);
      u.props = T;
      var D = u.context,
        R = n.contextType;
      ((f = Ni), typeof R == 'object' && R !== null && (f = ye(R)));
      var L = n.getDerivedStateFromProps;
      ((R = typeof L == 'function' || typeof u.getSnapshotBeforeUpdate == 'function'),
        (y = e.pendingProps !== y),
        R ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((y || D !== f) && Im(e, u, a, f)),
        (da = !1));
      var N = e.memoizedState;
      ((u.state = N),
        _l(e, a, u, s),
        zl(),
        (D = e.memoizedState),
        y || N !== D || da
          ? (typeof L == 'function' && (Pr(e, n, L, a), (D = e.memoizedState)),
            (T = da || $m(e, n, T, a, N, D, f))
              ? (R ||
                  (typeof u.UNSAFE_componentWillMount != 'function' &&
                    typeof u.componentWillMount != 'function') ||
                  (typeof u.componentWillMount == 'function' && u.componentWillMount(),
                  typeof u.UNSAFE_componentWillMount == 'function' &&
                    u.UNSAFE_componentWillMount()),
                typeof u.componentDidMount == 'function' && (e.flags |= 4194308))
              : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
                (e.memoizedProps = a),
                (e.memoizedState = D)),
            (u.props = a),
            (u.state = D),
            (u.context = f),
            (a = T))
          : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308), (a = !1)));
    } else {
      ((u = e.stateNode),
        Nr(t, e),
        (f = e.memoizedProps),
        (R = Wa(n, f)),
        (u.props = R),
        (L = e.pendingProps),
        (N = u.context),
        (D = n.contextType),
        (T = Ni),
        typeof D == 'object' && D !== null && (T = ye(D)),
        (y = n.getDerivedStateFromProps),
        (D = typeof y == 'function' || typeof u.getSnapshotBeforeUpdate == 'function') ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((f !== L || N !== T) && Im(e, u, a, T)),
        (da = !1),
        (N = e.memoizedState),
        (u.state = N),
        _l(e, a, u, s),
        zl());
      var O = e.memoizedState;
      f !== L || N !== O || da || (t !== null && t.dependencies !== null && Ws(t.dependencies))
        ? (typeof y == 'function' && (Pr(e, n, y, a), (O = e.memoizedState)),
          (R =
            da ||
            $m(e, n, R, a, N, O, T) ||
            (t !== null && t.dependencies !== null && Ws(t.dependencies)))
            ? (D ||
                (typeof u.UNSAFE_componentWillUpdate != 'function' &&
                  typeof u.componentWillUpdate != 'function') ||
                (typeof u.componentWillUpdate == 'function' && u.componentWillUpdate(a, O, T),
                typeof u.UNSAFE_componentWillUpdate == 'function' &&
                  u.UNSAFE_componentWillUpdate(a, O, T)),
              typeof u.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof u.componentDidUpdate != 'function' ||
                (f === t.memoizedProps && N === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != 'function' ||
                (f === t.memoizedProps && N === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = O)),
          (u.props = a),
          (u.state = O),
          (u.context = T),
          (a = R))
        : (typeof u.componentDidUpdate != 'function' ||
            (f === t.memoizedProps && N === t.memoizedState) ||
            (e.flags |= 4),
          typeof u.getSnapshotBeforeUpdate != 'function' ||
            (f === t.memoizedProps && N === t.memoizedState) ||
            (e.flags |= 1024),
          (a = !1));
    }
    return (
      (u = a),
      Ui(t, e),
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
        : (t = $n(t, e, s)),
      t
    );
  }
  function hp(t, e, n, a) {
    return (Xa(), (e.flags |= 256), ie(t, e, n, a), e.child);
  }
  var tc = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function ec(t) {
    return { baseLanes: t, cachePool: nm() };
  }
  function nc(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= Pe), t);
  }
  function mp(t, e, n) {
    var a = e.pendingProps,
      s = !1,
      u = (e.flags & 128) !== 0,
      f;
    if (
      ((f = u) || (f = t !== null && t.memoizedState === null ? !1 : (ve.current & 2) !== 0),
      f && ((s = !0), (e.flags &= -129)),
      (f = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (pt) {
        if (
          (s ? ya(e) : ga(),
          (t = Yt)
            ? ((t = U0(t, sn)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ua !== null ? { id: wn, overflow: En } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = kh(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Yt = null)))
            : (t = null),
          t === null)
        )
          throw ra(e);
        return (ef(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = a.children),
        (a = a.fallback),
        s
          ? (ga(),
            (s = e.mode),
            (u = xu({ mode: 'hidden', children: u }, s)),
            (a = Ga(a, s, n, null)),
            (u.return = e),
            (a.return = e),
            (u.sibling = a),
            (e.child = u),
            (a = e.child),
            (a.memoizedState = ec(n)),
            (a.childLanes = nc(t, f, n)),
            (e.memoizedState = tc),
            Hl(null, a))
          : (ya(e), ac(e, u))
      );
    }
    var y = t.memoizedState;
    if (y !== null) {
      var T = y.dehydrated;
      if (T !== null) return ob(t, e, u, f, a, T, y, n);
    }
    return s
      ? (ga(),
        (s = a.fallback),
        (u = e.mode),
        (y = t.child),
        (T = y.sibling),
        (a = Zn(y, { mode: 'hidden', children: a.children })),
        (a.subtreeFlags = y.subtreeFlags & 1206910976),
        T !== null ? (s = Zn(T, s)) : ((s = Ga(s, u, n, null)), (s.flags |= 2)),
        (s.return = e),
        (a.return = e),
        (a.sibling = s),
        (e.child = a),
        Hl(null, a),
        (a = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = ec(n))
          : ((u = s.cachePool),
            u !== null
              ? ((y = Wt._currentValue), (u = u.parent !== y ? { parent: y, pool: y } : u))
              : (u = nm()),
            (s = { baseLanes: s.baseLanes | n, cachePool: u })),
        (a.memoizedState = s),
        (a.childLanes = nc(t, f, n)),
        (e.memoizedState = tc),
        Hl(t.child, a))
      : (ya(e),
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
  function ac(t, e) {
    return ((e = xu({ mode: 'visible', children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function xu(t, e) {
    return ((t = _e(22, t, null, e)), (t.lanes = 0), t);
  }
  function bu(t, e, n) {
    return (
      $a(e, t.child, null, n),
      (t = ac(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function ob(t, e, n, a, s, u, f, y) {
    if (n)
      return e.flags & 256
        ? (ya(e), (e.flags &= -257), bu(t, e, y))
        : e.memoizedState !== null
          ? (ga(), (e.child = t.child), (e.flags |= 128), null)
          : (ga(),
            (u = s.fallback),
            (f = e.mode),
            (s = xu({ mode: 'visible', children: s.children }, f)),
            (u = Ga(u, f, y, null)),
            (u.flags |= 2),
            (s.return = e),
            (u.return = e),
            (s.sibling = u),
            (e.child = s),
            $a(e, t.child, null, y),
            (s = e.child),
            (s.memoizedState = ec(y)),
            (s.childLanes = nc(t, a, y)),
            (e.memoizedState = tc),
            Hl(null, s));
    if ((ya(e), ef(u))) {
      if (((a = u.nextSibling && u.nextSibling.dataset), a)) var T = a.dgst;
      return (
        (a = T),
        a !== '' &&
          ((s = Error(r(419))),
          (s.stack = ''),
          (s.digest = a),
          Cl({ value: s, source: null, stack: null })),
        bu(t, e, y)
      );
    }
    if ((ee || Za(t, e, y, !1), (a = (y & t.childLanes) !== 0), ee || a)) {
      if (pa.current !== null) return bu(t, e, y);
      if (((a = Ht), a !== null && ((s = Fd(a, y)), s !== 0 && s !== f.retryLane)))
        throw ((f.retryLane = s), qa(t, s), Le(a, t, s), Ir);
      return (tf(u) || Lu(), bu(t, e, y));
    }
    return tf(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = f.treeContext),
        (Yt = on(u.nextSibling)),
        (oe = e),
        (pt = !0),
        (oa = null),
        (sn = !1),
        t !== null && Fh(e, t),
        (e = ac(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function pp(t, e, n) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), Is(t.return, e, n));
  }
  function yp(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && uu(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function Su(t, e, n, a, s, u) {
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
  function ic(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function lc(t, e, n) {
    var a = e.pendingProps,
      s = a.revealOrder,
      u = a.tail;
    a = a.children;
    var f = ve.current;
    if (e.flags & 128) return (Vl(e, f), null);
    var y = (f & 2) !== 0;
    if (
      (y ? ((f = (f & 1) | 2), (e.flags |= 128)) : (f &= 1),
      Vl(e, f),
      s === 'backwards' && t !== null ? (ic(t), ie(t, e, a, n), ic(t)) : ie(t, e, a, n),
      (a = pt ? Nl : 0),
      !y && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && pp(t, n, e);
        else if (t.tag === 19) pp(t, n, e);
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
        ((n = yp(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), ic(e)),
          Su(e, !0, s, null, u, a));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && uu(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        Su(e, !0, n, null, u, a);
        break;
      case 'together':
        Su(e, !1, null, null, void 0, a);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = yp(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          Su(e, !1, s, n, u, a));
    }
    return e.child;
  }
  function gp(t, e, n) {
    var a = e.pendingProps;
    return (ca(e, e.type, a.value), ie(t, e, a.children, n), e.child);
  }
  function $n(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (Sa |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((Za(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(r(153));
    if (e.child !== null) {
      for (t = e.child, n = Zn(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = Zn(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function sc(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && Ws(t)));
  }
  function rb(t, e, n) {
    switch (e.tag) {
      case 3:
        (Mt(e, e.stateNode.containerInfo), ca(e, Wt, t.memoizedState.cache), Xa());
        break;
      case 27:
      case 5:
        Ae(e);
        break;
      case 4:
        Mt(e, e.stateNode.containerInfo);
        break;
      case 10:
        ca(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), Or(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (ya(e), (e.flags |= 128), null);
          a = Za(t, e, n, !1);
          var s = e.child.childLanes;
          return a || (n & s) !== 0
            ? mp(t, e, n)
            : (ya(e), (t = $n(t, e, n)), t !== null ? t.sibling : null);
        }
        ya(e);
        break;
      case 19:
        if (e.flags & 128) return lc(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (a = (n & e.childLanes) !== 0),
          a || (Za(t, e, n, !1), (a = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (a) return lc(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          Vl(e, ve.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), op(t, e, n, e.pendingProps));
      case 24:
        ca(e, Wt, t.memoizedState.cache);
    }
    return $n(t, e, n);
  }
  function vp(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) ee = !0;
      else {
        if (!sc(t, n) && (e.flags & 128) === 0) return ((ee = !1), rb(t, e, n));
        ee = (t.flags & 131072) !== 0;
      }
    else ((ee = !1), pt && (e.flags & 1048576) !== 0 && Ph(e, Nl, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = Pa(e.elementType)), (e.type = t), typeof t == 'function'))
            hr(t)
              ? ((a = Wa(t, a)), (e.tag = 1), (e = dp(null, e, t, a, n)))
              : ((e.tag = 0), (e = Wr(null, e, t, a, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === Z) {
                ((e.tag = 11), (e = lp(null, e, t, a, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 14), (e = sp(null, e, t, a, n)));
                break t;
              } else if (s === Ct) {
                ((e.tag = 10), (e.type = t), (e = gp(null, e, n)));
                break t;
              }
            }
            throw ((e = bt(t) || t), Error(r(306, e, '')));
          }
        }
        return e;
      case 0:
        return Wr(t, e, e.type, e.pendingProps, n);
      case 1:
        return ((a = e.type), (s = Wa(a, e.pendingProps)), dp(t, e, a, s, n));
      case 3:
        t: {
          if ((Mt(e, e.stateNode.containerInfo), t === null)) throw Error(r(387));
          a = e.pendingProps;
          var u = e.memoizedState;
          ((s = u.element), Nr(t, e), _l(e, a, null, n));
          var f = e.memoizedState;
          if (
            ((a = f.cache),
            ca(e, Wt, a),
            a !== u.cache && br(e, [Wt], n, !0),
            zl(),
            (a = f.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: a, isDehydrated: !1, cache: f.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = hp(t, e, a, n);
              break t;
            } else if (a !== s) {
              ((s = nn(Error(r(424)), e)), Cl(s), (e = hp(t, e, a, n)));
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
                  oa = null,
                  sn = !0,
                  n = om(e, null, a, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((Xa(), a === s)) {
              e = $n(t, e, n);
              break t;
            }
            ie(t, e, a, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          Ui(t, e),
          t === null
            ? (n = X0(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : pt || (e.stateNode = T0(e.type, e.pendingProps, Sn.current, e))
            : (e.memoizedState = X0(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          Ae(e),
          t === null &&
            pt &&
            ((a = e.stateNode = H0(e.type, e.pendingProps, Sn.current)),
            (oe = e),
            (sn = !0),
            (s = Yt),
            Aa(e.type) ? ((nf = s), (Yt = on(a.firstChild))) : (Yt = s)),
          ie(t, e, e.pendingProps.children, n),
          Ui(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            pt &&
            ((s = a = Yt) &&
              ((a = a2(a, e.type, e.pendingProps, sn)),
              a !== null
                ? ((e.stateNode = a), (oe = e), (Yt = on(a.firstChild)), (sn = !1), (s = !0))
                : (s = !1)),
            s || ra(e)),
          Ae(e),
          (s = e.type),
          (u = e.pendingProps),
          (f = t !== null ? t.memoizedProps : null),
          (a = u.children),
          kc(s, u) ? (a = null) : f !== null && kc(s, f) && (e.flags |= 32),
          e.memoizedState !== null && ((s = _r(t, e, Ix, null, null, n)), (tl._currentValue = s)),
          Ui(t, e),
          ie(t, e, a, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            pt &&
            ((t = n = Yt) &&
              ((n = i2(n, e.pendingProps, sn)),
              n !== null ? ((e.stateNode = n), (oe = e), (Yt = null), (t = !0)) : (t = !1)),
            t || ra(e)),
          null
        );
      case 13:
        return mp(t, e, n);
      case 4:
        return (
          Mt(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = $a(e, null, a, n)) : ie(t, e, a, n),
          e.child
        );
      case 11:
        return lp(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((a = e.pendingProps), Ui(t, e), ie(t, e, a, n), e.child);
      case 8:
        return (ie(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (ie(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return gp(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (a = e.pendingProps.children),
          Ka(e),
          (s = ye(s)),
          (a = a(s)),
          (e.flags |= 1),
          ie(t, e, a, n),
          e.child
        );
      case 14:
        return sp(t, e, e.type, e.pendingProps, n);
      case 15:
        return up(t, e, e.type, e.pendingProps, n);
      case 19:
        return lc(t, e, n);
      case 31:
        return ub(t, e, n);
      case 22:
        return op(t, e, n, e.pendingProps);
      case 24:
        return (
          Ka(e),
          (a = ye(Wt)),
          t === null
            ? ((s = wr()),
              s === null &&
                ((s = Ht),
                (u = Sr()),
                (s.pooledCache = u),
                u.refCount++,
                u !== null && (s.pooledCacheLanes |= n),
                (s = u)),
              (e.memoizedState = { parent: a, cache: s }),
              Ar(e),
              ca(e, Wt, s))
            : ((t.lanes & n) !== 0 && (Nr(t, e), _l(e, null, null, n), zl()),
              (s = t.memoizedState),
              (u = e.memoizedState),
              s.parent !== a
                ? ((s = { parent: a, cache: a }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  ca(e, Wt, a))
                : ((a = u.cache), ca(e, Wt, a), a !== s.cache && br(e, [Wt], n, !0))),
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
            : pt && Fs(e),
          t !== null && t.memoizedProps.name !== a.name ? (e.flags |= 4194816) : Ui(t, e),
          ie(t, e, a.children, n),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(r(156, e.tag));
  }
  function In(t) {
    t.flags |= 4;
  }
  function uc(t, e, n, a, s) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u = n === null ? k0(e, a) : k0(e, a) && (a.src !== n.src || a.srcSet !== n.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (Wp()) t.flags |= 8192;
        else throw ((Fa = au), Er);
    } else t.flags &= -16777217;
  }
  function xp(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !J0(e)))
      if (Wp()) t.flags |= 8192;
      else throw ((Fa = au), Er);
  }
  function Tu(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? kd() : 536870912), (t.lanes |= e), (qi |= e)));
  }
  function Yl(t, e) {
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
  function cb(t, e, n) {
    var a = e.pendingProps;
    switch ((yr(e), e.tag)) {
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
          Jn(Wt),
          me(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (Di(e)
              ? In(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), vr())),
          qt(e),
          null
        );
      case 26:
        var s = e.type,
          u = e.memoizedState;
        return (
          t === null
            ? (In(e), u !== null ? (qt(e), xp(e, u)) : (qt(e), uc(e, s, null, a, n)))
            : u
              ? u !== t.memoizedState
                ? (In(e), qt(e), xp(e, u))
                : (qt(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== a && In(e), qt(e), uc(e, s, t, a, n)),
          null
        );
      case 27:
        if ((Ln(e), (n = Sn.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && In(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (qt(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = Re.current), Di(e) ? $h(e) : ((t = H0(s, a, n)), (e.stateNode = t), In(e)));
        }
        return (qt(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((Ln(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && In(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (qt(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = Re.current), Di(e))) $h(e);
          else {
            var f = $l(Sn.current);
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
            ((u[pe] = e), (u[ze] = a));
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
            t: switch ((be(u, s, a), s)) {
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
            a && In(e);
          }
        }
        return (
          qt(e),
          (e.subtreeFlags &= -33554433),
          uc(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && In(e);
        else {
          if (typeof a != 'string' && e.stateNode === null) throw Error(r(166));
          if (((t = Sn.current), Di(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (a = null), (s = oe), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            ((t[pe] = e),
              (t = !!(
                t.nodeValue === n ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                v0(t.nodeValue, n)
              )),
              t || ra(e, !0));
          } else ((t = $l(t).createTextNode(a)), (t[pe] = e), (e.stateNode = t));
        }
        return (qt(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = Di(e)), n !== null)) {
            if (t === null) {
              if (!a) throw Error(r(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(r(557));
              t[pe] = e;
            } else (Xa(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (qt(e), (t = !1));
          } else
            ((n = vr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (t = !0));
          if (!t) return e.flags & 256 ? (Ke(e), e) : (Ke(e), null);
          if ((e.flags & 128) !== 0) throw Error(r(558));
        }
        return (qt(e), null);
      case 13:
        if (
          ((a = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((s = Di(e)), a !== null && a.dehydrated !== null)) {
            if (t === null) {
              if (!s) throw Error(r(318));
              if (((s = e.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(r(317));
              s[pe] = e;
            } else (Xa(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (qt(e), (s = !1));
          } else
            ((s = vr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = s),
              (s = !0));
          if (!s) return e.flags & 256 ? (Ke(e), e) : (Ke(e), null);
        }
        return (
          Ke(e),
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
              Tu(e, e.updateQueue),
              qt(e),
              null)
        );
      case 4:
        return (
          me(),
          t === null && Gc(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          qt(e),
          null
        );
      case 10:
        return (Jn(e.type), qt(e), null);
      case 19:
        if ((Rr(e), (a = e.memoizedState), a === null)) return (qt(e), null);
        if (((s = (e.flags & 128) !== 0), (u = a.rendering), u === null))
          if (s) Yl(a, !1);
          else {
            if (Zt !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = uu(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      Yl(a, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      Tu(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    (Kh(n, t), (n = n.sibling));
                  return (Vl(e, (ve.current & 1) | 2), pt && Kn(e, a.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            a.tail !== null &&
              qe() > _u &&
              ((e.flags |= 128), (s = !0), Yl(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = uu(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                Tu(e, t),
                Yl(a, !0),
                a.tail === null &&
                  a.tailMode !== 'collapsed' &&
                  a.tailMode !== 'visible' &&
                  !u.alternate &&
                  !pt)
              )
                return (qt(e), null);
            } else
              2 * qe() - a.renderingStartTime > _u &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), Yl(a, !1), (e.lanes = 4194304));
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
            (u = ve.current),
            (u = s ? (u & 1) | 2 : u & 1),
            a.tailMode === 'visible' || a.tailMode === 'collapsed' || !n || pt
              ? Vl(e, u)
              : ((n = u), Ot(ge, e), Ot(ve, n), Ee === null && (Ee = e)),
            pt && Kn(e, a.treeForkCount),
            t
          );
        }
        return (qt(e), null);
      case 22:
      case 23:
        return (
          Ke(e),
          jr(),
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
          n !== null && Tu(e, n.retryQueue),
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
          t !== null && kt(Ja),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          Jn(Wt),
          qt(e),
          null
        );
      case 25:
        return null;
      case 30:
        return ((e.flags |= 33554432), qt(e), null);
    }
    throw Error(r(156, e.tag));
  }
  function fb(t, e) {
    switch ((yr(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          Jn(Wt),
          me(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (Ln(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((Ke(e), e.alternate === null)) throw Error(r(340));
          Xa();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((Ke(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(r(340));
          Xa();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (
          Rr(e),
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
        return (me(), null);
      case 10:
        return (Jn(e.type), null);
      case 22:
      case 23:
        return (
          Ke(e),
          jr(),
          t !== null && kt(Ja),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (Jn(Wt), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function bp(t, e) {
    switch ((yr(e), e.tag)) {
      case 3:
        (Jn(Wt), me());
        break;
      case 26:
      case 27:
      case 5:
        Ln(e);
        break;
      case 4:
        me();
        break;
      case 31:
        e.memoizedState !== null && Ke(e);
        break;
      case 13:
        Ke(e);
        break;
      case 19:
        Rr(e);
        break;
      case 10:
        Jn(e.type);
        break;
      case 22:
      case 23:
        (Ke(e), jr(), t !== null && kt(Ja));
        break;
      case 24:
        Jn(Wt);
    }
  }
  function ql(t, e) {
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
    } catch (y) {
      zt(e, e.return, y);
    }
  }
  function va(t, e, n) {
    try {
      var a = e.updateQueue,
        s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var u = s.next;
        a = u;
        do {
          if ((a.tag & t) === t) {
            var f = a.inst,
              y = f.destroy;
            if (y !== void 0) {
              ((f.destroy = void 0), (s = e));
              var T = n,
                D = y;
              try {
                D();
              } catch (R) {
                zt(s, T, R);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (R) {
      zt(e, e.return, R);
    }
  }
  function Sp(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        cm(e, n);
      } catch (a) {
        zt(t, t.return, a);
      }
    }
  }
  function Tp(t, e, n) {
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
              u = Xn(t.memoizedProps, s);
            ((s.ref === null || s.ref.name !== u) && (s.ref = D0(u)), (a = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var f = new $e(t);
              (p(t.child, !1, e2, f, void 0, void 0), (t.stateNode = f));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(a)) : (n.current = a);
      }
    } catch (y) {
      zt(t, e, y);
    }
  }
  function xe(t, e) {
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
  function wu(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++) V0(t.stateNode, e[n]);
  }
  function wp(t) {
    for (var e = t.return; e !== null && (rc(e) && V0(t.stateNode, e.stateNode), !oc(e));)
      e = e.return;
  }
  function Gl(t) {
    for (var e = t.return; e !== null && (rc(e) && n2(t.stateNode, e.stateNode), !oc(e));)
      e = e.return;
  }
  function oc(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function rc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function cc(t) {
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
  function fc(t, e, n) {
    try {
      var a = t.stateNode;
      (Bb(a, t.type, n, e), (a[ze] = e));
    } catch (s) {
      zt(t, t.return, s);
    }
  }
  function Ep(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && Aa(t.type)) || t.tag === 4
    );
  }
  function dc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || Ep(t.return)) return null;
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
  function hc(t, e, n, a) {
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
            n != null || e.onclick !== null || (e.onclick = Tn)),
        wu(t, a),
        (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (wu(t, a), (a = null), Aa(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (hc(t, e, n, a), t = t.sibling; t !== null;) (hc(t, e, n, a), (t = t.sibling));
  }
  function Eu(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), wu(t, a), (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (wu(t, a), (a = null), Aa(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (Eu(t, e, n, a), t = t.sibling; t !== null;) (Eu(t, e, n, a), (t = t.sibling));
  }
  function Ap(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var a = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (be(e, a, n), (e[pe] = t), (e[ze] = n));
    } catch (u) {
      zt(t, t.return, u);
    }
  }
  var Au = !1,
    ke = null;
  function Np(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Au = !0);
  }
  var Nn = null;
  function Cp() {
    var t = Nn;
    return ((Nn = null), t);
  }
  var Ve = 0;
  function Bi(t, e, n, a, s) {
    return ((Ve = 0), Mp(t.child, e, n, a, s));
  }
  function Mp(t, e, n, a, s) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var f = t.stateNode;
        if (a !== null) {
          var y = Fc(f);
          (a.push(y), y.view && (u = !0));
        } else u || (Fc(f).view && (u = !0));
        ((Au = !0), C0(f, Ve === 0 ? e : e + '_' + Ve, n), Ve++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (Mp(t.child, e, n, a, s) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function Cn(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? M0(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || Cn(t.child, e)),
        (t = t.sibling));
  }
  function Nu(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (Nu(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === 'auto') throw Error(r(544));
          var n = e.name;
          ((e = Qn(e.default, e.share)),
            e !== 'none' && (Bi(t, n, e, null, !1) || Cn(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function mc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        a = t.memoizedProps,
        s = Xn(a, n),
        u = Qn(a.default, n.paired ? a.share : a.enter);
      u !== 'none'
        ? Bi(t, s, u, null, !1)
          ? (Nu(t), n.paired || e || Zi(t, a.onEnter))
          : Cn(t.child, !1)
        : Nu(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (mc(t, e), (t = t.sibling));
    else Nu(t);
  }
  function pc(t) {
    if (ke !== null && ke.size !== 0) {
      var e = ke;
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
                      (Bi(t, a, u, null, !1)
                        ? ((u = t.stateNode), (s.paired = u), (u.paired = s), Zi(t, n.onShare))
                        : Cn(t.child, !1)),
                    e.delete(a),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            pc(t);
          }
          t = t.sibling;
        }
    }
  }
  function yc(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        n = Xn(e, t.stateNode),
        a = ke !== null ? ke.get(n) : void 0,
        s = Qn(e.default, a !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (Bi(t, n, s, null, !1)
          ? a !== void 0
            ? ((s = t.stateNode), (a.paired = s), (s.paired = a), ke.delete(n), Zi(t, e.onShare))
            : Zi(t, e.onExit)
          : Cn(t.child, !1)),
        ke !== null && pc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (yc(t), (t = t.sibling));
    else ke !== null && pc(t);
  }
  function Dp(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = Xn(e, t.stateNode);
        ((e = Qn(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && Bi(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && Dp(t);
      t = t.sibling;
    }
  }
  function gc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), Cn(t.child, !1));
          }
          gc(t);
        }
        t = t.sibling;
      }
  }
  function Cu(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), Cn(t.child, !1), gc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Cu(t), (t = t.sibling));
    else gc(t);
  }
  function jp(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? Cn(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && jp(t),
        (t = t.sibling));
  }
  function vc(t, e, n, a, s, u, f) {
    for (var y = !1; e !== null;) {
      if (e.tag === 5) {
        var T = e.stateNode;
        if (u !== null && Ve < u.length) {
          var D = u[Ve],
            R = Fc(T);
          (D.view || R.view) && (y = !0);
          var L;
          if ((L = (t.flags & 4) === 0))
            if (R.clip) L = !0;
            else {
              L = D.rect;
              var N = R.rect;
              L = L.y !== N.y || L.x !== N.x || L.height !== N.height || L.width !== N.width;
            }
          (L && (t.flags |= 4),
            R.abs
              ? (R = !D.abs)
              : ((D = D.rect), (R = R.rect), (R = D.height !== R.height || D.width !== R.width)),
            R && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && C0(T, Ve === 0 ? n : n + '_' + Ve, s),
          (y && (t.flags & 4) !== 0) ||
            (Nn === null && (Nn = []), Nn.push(T, Ve === 0 ? a : a + '_' + Ve, e.memoizedProps)),
          Ve++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && f
            ? (t.flags |= e.flags & 32)
            : vc(t, e.child, n, a, s, u, f) && (y = !0));
      e = e.sibling;
    }
    return y;
  }
  function Op(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          a = t.stateNode,
          s = Xn(n, a),
          u = Qn(n.default, n.update),
          f;
        ((f = t.memoizedState), (t.memoizedState = null), (a = t));
        var y = t.child;
        ((Ve = 0), (s = vc(a, y, s, s, u, f, !1)), (t.flags & 4) !== 0 && s && Zi(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && Op(t);
      t = t.sibling;
    }
  }
  var re = !1,
    Dt = !1,
    Mn = !1,
    xc = !1,
    Rp = typeof WeakSet == 'function' ? WeakSet : Set,
    ce = null,
    Dn = !1,
    Xl = !1,
    Mu = !1,
    bc = !1;
  function db(t, e, n) {
    if (((t = t.containerInfo), (Zc = el), (t = Uh(t)), sr(t))) {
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
            var y = 0,
              T = -1,
              D = -1,
              R = 0,
              L = 0,
              N = t,
              O = null;
            e: for (;;) {
              for (
                var K;
                N !== a || (u !== 0 && N.nodeType !== 3) || (T = y + u),
                  N !== f || (s !== 0 && N.nodeType !== 3) || (D = y + s),
                  N.nodeType === 3 && (y += N.nodeValue.length),
                  (K = N.firstChild) !== null;
              )
                ((O = N), (N = K));
              for (;;) {
                if (N === t) break e;
                if (
                  (O === a && ++R === u && (T = y),
                  O === f && ++L === s && (D = y),
                  (K = N.nextSibling) !== null)
                )
                  break;
                ((N = O), (O = N.parentNode));
              }
              N = K;
            }
            a = T === -1 || D === -1 ? null : { start: T, end: D };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      Kc = { focusedElem: t, selectionRange: a },
        el = !1,
        n = (n & 335544064) === n,
        ce = e,
        e = n ? 9270 : 1024;
      ce !== null;
    ) {
      if (((t = ce), n && ((a = t.deletions), a !== null)))
        for (u = 0; u < a.length; u++) n && yc(a[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && Np(t), Du(n));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && n && yc(a), Du(n));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (n && Np(t), Du(n));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (ce = a))
            : (n && Dp(t), Du(n)));
      }
    }
    ke = null;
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
            } catch (y) {
              zt(e, e.return, y);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (n = a.nodeType), n === 9)) Wc(a);
            else if (n === 1)
              switch (a.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  Wc(a);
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
            ((n = Xn(a.memoizedProps, a.stateNode)),
            (s = e.memoizedProps),
            (s = Qn(s.default, s.update)),
            s !== 'none' && Bi(a, n, s, (a.memoizedState = []), !0));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(r(163));
      }
      if (((a = e.sibling), a !== null)) {
        ((a.return = e.return), (ce = a));
        break;
      }
      ce = e.return;
    }
  }
  function zp(t, e, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (jn(t, n), a & 4 && ql(5, n));
        break;
      case 1:
        if ((jn(t, n), a & 4))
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
        (a & 64 && Sp(n), a & 512 && An(n, n.return));
        break;
      case 3:
        if ((jn(t, n), a & 64 && ((t = n.updateQueue), t !== null))) {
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
            cm(t, e);
          } catch (f) {
            zt(n, n.return, f);
          }
        }
        break;
      case 27:
        e === null && a & 4 && Ap(n);
      case 26:
      case 5:
        (jn(t, n), e === null && a & 4 && cc(n), a & 512 && An(n, n.return));
        break;
      case 12:
        jn(t, n);
        break;
      case 31:
        (jn(t, n), a & 4 && Bp(t, n));
        break;
      case 13:
        (jn(t, n),
          a & 4 && Lp(t, n),
          a & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = Eb.bind(null, n)), l2(t, n)))));
        break;
      case 22:
        if (((a = n.memoizedState !== null || re), !a)) {
          var u = (e !== null && e.memoizedState !== null) || Dt;
          ((e = re),
            (s = Dt),
            (re = a),
            (Dt = u) && !s
              ? ((a = 2), (n.subtreeFlags & 8772) !== 0 && (a |= 1), pn(t, n, a))
              : jn(t, n),
            (re = e),
            (Dt = s));
        }
        break;
      case 30:
        (jn(t, n), a & 512 && An(n, n.return));
        break;
      case 7:
        a & 512 && An(n, n.return);
      default:
        jn(t, n);
    }
  }
  function Sc(t, e) {
    for (t = t.child; t !== null;) (_p(t, e), (t = t.sibling));
  }
  function _p(t, e) {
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
        Tc(t, e);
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
          var y = t.stateNode;
          e ? N0(y, !0) : N0(t.stateNode, !1);
        } catch (T) {
          zt(t, t.return, T);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && Sc(t, e);
        break;
      default:
        Sc(t, e);
    }
  }
  function Tc(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var n = t,
            a = e;
          switch (n.tag) {
            case 4:
              _p(n, a);
              break t;
            case 22:
              n.memoizedState === null && Tc(n, a);
              break t;
            default:
              Tc(n, a);
          }
        }
        t = t.sibling;
      }
  }
  function Vp(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), Vp(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && _s(e)),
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
    Ue = !1;
  function hn(t, e, n) {
    for (n = n.child; n !== null;) (Up(t, e, n), (n = n.sibling));
  }
  function Up(t, e, n) {
    if (Ge && typeof Ge.onCommitFiberUnmount == 'function')
      try {
        Ge.onCommitFiberUnmount(dl, n);
      } catch {}
    switch (n.tag) {
      case 26:
        (Dt || xe(n, e),
          hn(t, e, n),
          n.memoizedState
            ? n.memoizedState.count--
            : n.stateNode && !Dt && ((n = n.stateNode), n.parentNode.removeChild(n)));
        break;
      case 27:
        (Dt || xe(n, e), Gl(n));
        var a = Gt,
          s = Ue;
        (Aa(n.type) && ((Gt = n.stateNode), (Ue = !1)),
          hn(t, e, n),
          Y0(n.stateNode, n.type, n.memoizedProps),
          (Gt = a),
          (Ue = s));
        break;
      case 5:
        (Dt || xe(n, e), Gl(n));
      case 6:
        if (
          (n.tag === 6 && Gl(n),
          (a = Gt),
          (s = Ue),
          (Gt = null),
          hn(t, e, n),
          (Gt = a),
          (Ue = s),
          Gt !== null)
        )
          if (Ue)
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
          (Ue
            ? ((t = Gt),
              A0(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              nl(t))
            : A0(Gt, n.stateNode));
        break;
      case 4:
        ((a = Gt),
          (s = Ue),
          (Gt = n.stateNode.containerInfo),
          (Ue = !0),
          hn(t, e, n),
          (Gt = a),
          (Ue = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (va(2, n, e), Dt || va(4, n, e), hn(t, e, n));
        break;
      case 1:
        (Dt ||
          (xe(n, e), (a = n.stateNode), typeof a.componentWillUnmount == 'function' && Tp(n, e, a)),
          hn(t, e, n));
        break;
      case 21:
        hn(t, e, n);
        break;
      case 22:
        ((Dt = (a = Dt) || n.memoizedState !== null), hn(t, e, n), (Dt = a));
        break;
      case 30:
        (xe(n, e), hn(t, e, n));
        break;
      case 7:
        (Dt || xe(n, e), hn(t, e, n));
        break;
      default:
        hn(t, e, n);
    }
  }
  function Bp(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        nl(t);
      } catch (n) {
        zt(e, e.return, n);
      }
    }
  }
  function Lp(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        nl(t);
      } catch (n) {
        zt(e, e.return, n);
      }
  }
  function hb(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new Rp()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new Rp()),
          e
        );
      default:
        throw Error(r(435, t.tag));
    }
  }
  function ju(t, e) {
    var n = hb(t);
    e.forEach(function (a) {
      if (!n.has(a)) {
        n.add(a);
        var s = Ab.bind(null, t, a);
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
          y = e,
          T = y;
        t: for (; T !== null;) {
          switch (T.tag) {
            case 27:
              if (Aa(T.type)) {
                ((Gt = T.stateNode), (Ue = !1));
                break t;
              }
              break;
            case 5:
              ((Gt = T.stateNode), (Ue = !1));
              break t;
            case 3:
            case 4:
              ((Gt = T.stateNode.containerInfo), (Ue = !0));
              break t;
          }
          T = T.return;
        }
        if (Gt === null) throw Error(r(160));
        (Up(f, y, u),
          (Gt = null),
          (Ue = !1),
          (f = u.alternate),
          f !== null && (f.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (Hp(e, t, n), (e = e.sibling));
  }
  var mn = null;
  function Hp(t, e, n) {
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
        (Me(e, t, n), De(t), s & 4 && (va(3, t, t.return), ql(3, t), va(5, t, t.return)));
        break;
      case 1:
        (Me(e, t, n),
          De(t),
          s & 512 && (Dt || a === null || xe(a, a.return)),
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
        if (((u = mn), Me(e, t, n), De(t), s & 512 && (Dt || a === null || xe(a, a.return)), s & 4))
          if (((s = a !== null ? a.memoizedState : null), (n = t.memoizedState), a === null))
            if (n === null)
              if (t.stateNode === null)
                if (re) t.stateNode = T0(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = u.ownerDocument || u));
                    e: switch (e) {
                      case 'title':
                        ((a = s.getElementsByTagName('title')[0]),
                          (!a ||
                            a[pl] ||
                            a[pe] ||
                            a.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            a.hasAttribute('itemprop')) &&
                            ((a = s.createElement(e)),
                            s.head.insertBefore(a, s.querySelector('head > title'))),
                          be(a, e, n),
                          (a[pe] = t),
                          ue(a),
                          (e = a));
                        break t;
                      case 'link':
                        if ((u = K0('link', 'href', s).get(e + (n.href || '')))) {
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
                        ((a = s.createElement(e)), be(a, e, n), s.head.appendChild(a));
                        break;
                      case 'meta':
                        if ((u = K0('meta', 'content', s).get(e + (n.content || '')))) {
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
                        ((a = s.createElement(e)), be(a, e, n), s.head.appendChild(a));
                        break;
                      default:
                        throw Error(r(468, e));
                    }
                    ((a[pe] = t), ue(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else re || uf(u, t.type, t.stateNode);
            else t.stateNode = Z0(u, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = a.stateNode), e === null || Dt || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? re || uf(u, t.type, t.stateNode) : Z0(u, n, t.memoizedProps))
              : n === null && t.stateNode !== null && fc(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (Me(e, t, n),
          De(t),
          s & 512 && (Dt || a === null || xe(a, a.return)),
          a !== null && s & 4 && fc(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((u = Mn),
          (Mn = !1),
          Me(e, t, n),
          (Mn = u),
          De(t),
          s & 512 && (Dt || a === null || xe(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (xi(e, ''), (At = !0));
          } catch (R) {
            zt(t, t.return, R);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), fc(t, e, a !== null ? a.memoizedProps : e)),
          s & 1024 && (xc = !0));
        break;
      case 6:
        if ((Me(e, t, n), De(t), s & 4)) {
          if (t.stateNode === null) throw Error(r(162));
          ((e = t.memoizedProps), (n = t.stateNode));
          try {
            ((n.nodeValue = e), (At = !0));
          } catch (R) {
            zt(t, t.return, R);
          }
        }
        break;
      case 3:
        if (
          ((At = !1),
          (Zu = null),
          (u = mn),
          (mn = Il(e.containerInfo)),
          Me(e, t, n),
          (mn = u),
          De(t),
          s & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            nl(e.containerInfo);
          } catch (R) {
            zt(t, t.return, R);
          }
        (xc && ((xc = !1), Yp(t)), (At = !1));
        break;
      case 4:
        ((s = Mn),
          (Mn = re),
          (a = sh()),
          (u = mn),
          (mn = Il(t.stateNode.containerInfo)),
          Me(e, t, n),
          De(t),
          (mn = u),
          At && Xl && (Mu = !0),
          (At = a),
          (Mn = s));
        break;
      case 12:
        (Me(e, t, n), De(t));
        break;
      case 31:
        (Me(e, t, n),
          De(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), ju(t, e))));
        break;
      case 13:
        (Me(e, t, n),
          De(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (zu = qe()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), ju(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null), (f = a !== null && a.memoizedState !== null));
        var y = re,
          T = Dt,
          D = Mn;
        ((re = y || u),
          (Mn = D || u),
          (Dt = T || f),
          Me(e, t, n),
          (Dt = T),
          (Mn = D),
          (re = y),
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
              xa(t, 2),
              (re = n),
              (Dt = a)),
            (!u && Mn) || Sc(t, u)),
          s & 4 &&
            ((e = t.updateQueue),
            e !== null && ((n = e.retryQueue), n !== null && ((e.retryQueue = null), ju(t, n)))));
        break;
      case 19:
        (Me(e, t, n),
          De(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), ju(t, e))));
        break;
      case 30:
        (s & 512 && (Dt || a === null || xe(a, a.return)),
          (s = sh()),
          (u = Xl),
          (f = (n & 335544064) === n),
          (y = t.memoizedProps),
          (Xl = f && Qn(y.default, y.update) !== 'none'),
          Me(e, t, n),
          De(t),
          f && a !== null && At && (t.flags |= 4),
          (Xl = u),
          (At = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (Dt || a === null || xe(a, a.return)),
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
          if (Ep(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = t.return; s !== null;) {
          if (rc(s)) {
            var u = s.stateNode;
            a === null ? (a = [u]) : a.push(u);
          }
          if (oc(s)) break;
          s = s.return;
        }
        var f = a;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var y = n.stateNode,
              T = dc(t);
            Eu(t, T, y, f);
            break;
          case 5:
            var D = n.stateNode;
            n.flags & 32 && (xi(D, ''), (n.flags &= -33));
            var R = dc(t);
            Eu(t, R, D, f);
            break;
          case 3:
          case 4:
            var L = n.stateNode.containerInfo,
              N = dc(t);
            hc(t, N, L, f);
            break;
          default:
            throw Error(r(161));
        }
      } catch (O) {
        zt(t, t.return, O);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function Yp(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (Yp(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (el = !0), e.reset(), (el = !1)),
          (t = t.sibling));
      }
  }
  function Li(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (qp(e, t), (e = e.sibling));
    else Op(e);
  }
  function qp(t, e) {
    var n = t.alternate;
    if (n === null) mc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((bc = Dn = !1), Cp(), Li(e, t), !Dn && !Mu)) {
            if (((t = Nn), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                n = t[a];
                var s = t[a + 1];
                (M0(n, t[a + 2]),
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
              (bc = !0));
          }
          Nn = null;
          break;
        case 5:
          Li(e, t);
          break;
        case 4:
          ((a = Dn), (Dn = !1), Li(e, t), Dn && (Mu = !0), (Dn = a));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? mc(t, !1) : Li(e, t));
          break;
        case 30:
          ((a = Dn), (s = Cp()), (Dn = !1), Li(e, t), Dn && (t.flags |= 4));
          var u = t.memoizedProps,
            f = t.stateNode;
          ((e = Xn(u, f)), (f = Xn(n.memoizedProps, f)));
          var y = Qn(u.default, u.update);
          (y === 'none'
            ? (e = !1)
            : ((u = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (Ve = 0),
              (e = vc(t, n, e, f, y, u, !0)),
              Ve !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (Zi(t, t.memoizedProps.onUpdate), (Nn = s))
              : s !== null && (s.push.apply(s, Nn), (Nn = s)),
            (Dn = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          Li(e, t);
      }
  }
  function jn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (zp(t, e.alternate, e), (e = e.sibling));
  }
  function xa(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        a = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (va(4, n, n.return), xa(n, a));
          break;
        case 1:
          xe(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && Tp(n, n.return, s), xa(n, a));
          break;
        case 27:
          (a & 2) !== 0 && Y0(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (xe(n, n.return), (n.tag !== 5 && n.tag !== 27) || Gl(n), xa(n, a));
          break;
        case 6:
          Gl(n);
          break;
        case 26:
          (xe(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || Dt || s.parentNode.removeChild(s),
            xa(n, a));
          break;
        case 22:
          n.memoizedState === null && xa(n, a);
          break;
        case 30:
          (xe(n, n.return), xa(n, a));
          break;
        case 7:
          xe(n, n.return);
        default:
          xa(n, a);
      }
      t = t.sibling;
    }
  }
  function pn(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null;) {
      var a = e.alternate,
        s = t,
        u = e,
        f = u.flags,
        y = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          (pn(s, u, n), ql(4, u));
          break;
        case 1:
          if ((pn(s, u, n), (a = u), (s = a.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (R) {
              zt(a, a.return, R);
            }
          if (((a = u), (s = a.updateQueue), s !== null)) {
            var T = a.stateNode;
            try {
              var D = s.shared.hiddenCallbacks;
              if (D !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < D.length; s++) rm(D[s], T);
            } catch (R) {
              zt(a, a.return, R);
            }
          }
          (y && f & 64 && Sp(u), An(u, u.return));
          break;
        case 27:
          (n & 2) !== 0 && Ap(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || wp(u),
            pn(s, u, n),
            y && a === null && f & 4 && cc(u),
            An(u, u.return));
          break;
        case 6:
          wp(u);
          break;
        case 26:
          ((T = u.stateNode),
            u.memoizedState !== null || T === null || re || uf(Il(T.ownerDocument), u.type, T),
            pn(s, u, n),
            y && a === null && f & 4 && cc(u),
            An(u, u.return));
          break;
        case 12:
          pn(s, u, n);
          break;
        case 31:
          (pn(s, u, n), y && f & 4 && Bp(s, u));
          break;
        case 13:
          (pn(s, u, n), y && f & 4 && Lp(s, u));
          break;
        case 22:
          (u.memoizedState === null && pn(s, u, n), An(u, u.return));
          break;
        case 30:
          (pn(s, u, n), An(u, u.return));
          break;
        case 7:
          An(u, u.return);
        default:
          pn(s, u, n);
      }
      e = e.sibling;
    }
  }
  function wc(t, e) {
    var n = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (n = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== n && (t != null && t.refCount++, n != null && Ml(n)));
  }
  function Ec(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && Ml(t)));
  }
  function un(t, e, n, a) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (Gp(t, e, n, a), (e = e.sibling));
    else s && jp(e);
  }
  function Gp(t, e, n, a) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && Cu(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (un(t, e, n, a), u & 2048 && ql(9, e));
        break;
      case 1:
        un(t, e, n, a);
        break;
      case 3:
        (un(t, e, n, a),
          s &&
            bc &&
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
            e !== u && (e.refCount++, u != null && Ml(u))));
        break;
      case 12:
        if (u & 2048) {
          (un(t, e, n, a), (u = e.stateNode));
          try {
            var f = e.memoizedProps,
              y = f.id,
              T = f.onPostCommit;
            typeof T == 'function' &&
              T(y, e.alternate === null ? 'mount' : 'update', u.passiveEffectDuration, -0);
          } catch (D) {
            zt(e, e.return, D);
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
          (y = e.alternate),
          e.memoizedState !== null
            ? (s && y !== null && y.memoizedState === null && Cu(y),
              f._visibility & 2 ? un(t, e, n, a) : Ql(t, e))
            : (s && y !== null && y.memoizedState !== null && Cu(e),
              f._visibility & 2
                ? un(t, e, n, a)
                : ((f._visibility |= 2), Hi(t, e, n, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && wc(y, e));
        break;
      case 24:
        (un(t, e, n, a), u & 2048 && Ec(e.alternate, e));
        break;
      case 30:
        (s && ((u = e.alternate), u !== null && (Cn(u.child, !0), Cn(e.child, !0))),
          un(t, e, n, a));
        break;
      default:
        un(t, e, n, a);
    }
  }
  function Hi(t, e, n, a, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var u = t,
        f = e,
        y = n,
        T = a,
        D = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          (Hi(u, f, y, T, s), ql(8, f));
          break;
        case 23:
          break;
        case 22:
          var R = f.stateNode;
          (f.memoizedState !== null
            ? R._visibility & 2
              ? Hi(u, f, y, T, s)
              : Ql(u, f)
            : ((R._visibility |= 2), Hi(u, f, y, T, s)),
            s && D & 2048 && wc(f.alternate, f));
          break;
        case 24:
          (Hi(u, f, y, T, s), s && D & 2048 && Ec(f.alternate, f));
          break;
        default:
          Hi(u, f, y, T, s);
      }
      e = e.sibling;
    }
  }
  function Ql(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          a = e,
          s = a.flags;
        switch (a.tag) {
          case 22:
            (Ql(n, a), s & 2048 && wc(a.alternate, a));
            break;
          case 24:
            (Ql(n, a), s & 2048 && Ec(a.alternate, a));
            break;
          default:
            Ql(n, a);
        }
        e = e.sibling;
      }
  }
  var ti = 8192;
  function ei(t, e, n) {
    if (t.subtreeFlags & ti) for (t = t.child; t !== null;) (Xp(t, e, n), (t = t.sibling));
  }
  function Xp(t, e, n) {
    switch (t.tag) {
      case 26:
        (ei(t, e, n),
          t.flags & ti &&
            (t.memoizedState !== null
              ? x2(n, mn, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && F0(n, t))));
        break;
      case 5:
        (ei(t, e, n), t.flags & ti && ((t = t.stateNode), (e & 335544128) === e && F0(n, t)));
        break;
      case 3:
      case 4:
        var a = mn;
        ((mn = Il(t.stateNode.containerInfo)), ei(t, e, n), (mn = a));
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
          ((s.paired = null), ke === null && (ke = new Map()), ke.set(a, s));
        }
        ei(t, e, n);
        break;
      default:
        ei(t, e, n);
    }
  }
  function Qp(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function Zl(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((ce = a), Kp(a, t));
        }
      Qp(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (Zp(t), (t = t.sibling));
  }
  function Zp(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Zl(t), t.flags & 2048 && va(9, t, t.return));
        break;
      case 3:
        Zl(t);
        break;
      case 12:
        Zl(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), Ou(t))
          : Zl(t);
        break;
      default:
        Zl(t);
    }
  }
  function Ou(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((ce = a), Kp(a, t));
        }
      Qp(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (va(8, e, e.return), Ou(e));
          break;
        case 22:
          ((n = e.stateNode), n._visibility & 2 && ((n._visibility &= -3), Ou(e)));
          break;
        default:
          Ou(e);
      }
      t = t.sibling;
    }
  }
  function Kp(t, e) {
    for (; ce !== null;) {
      var n = ce;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          va(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var a = n.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          Ml(n.memoizedState.cache);
      }
      if (((a = n.child), a !== null)) ((a.return = n), (ce = a));
      else
        t: for (n = t; ce !== null;) {
          a = ce;
          var s = a.sibling,
            u = a.return;
          if ((Vp(a), a === n)) {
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
  var mb = {
      getCacheForType: function (t) {
        var e = ye(Wt),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return ye(Wt).controller.signal;
      },
    },
    pb = typeof WeakMap == 'function' ? WeakMap : Map,
    Nt = 0,
    Ht = null,
    gt = null,
    St = 0,
    Rt = 0,
    Je = null,
    ba = !1,
    Yi = !1,
    Ac = !1,
    Wn = 0,
    Zt = 0,
    Sa = 0,
    ni = 0,
    Ru = 0,
    Pe = 0,
    qi = 0,
    Kl = null,
    Be = null,
    Nc = !1,
    zu = 0,
    kp = 0,
    _u = 1 / 0,
    Vu = null,
    Ta = null,
    Xt = 0,
    yn = null,
    ai = null,
    On = 0,
    Cc = 0,
    Mc = null,
    Jp = null,
    Gi = null,
    Xi = null,
    Qi = null,
    kl = 0,
    Uu = null;
  function Fe() {
    return (Nt & 2) !== 0 && St !== 0 ? St & -St : tt.T !== null ? Lc() : $d();
  }
  function Pp() {
    if (Pe === 0)
      if ((St & 536870912) === 0 || pt) {
        var t = js;
        ((js <<= 1), (js & 3932160) === 0 && (js = 262144), (Pe = t));
      } else Pe = 536870912;
    return ((t = ge.current), t !== null && (t.flags |= 32), Pe);
  }
  function Zi(t, e) {
    if (e != null) {
      var n = t.stateNode,
        a = n.ref;
      (a === null && (a = n.ref = D0(Xn(t.memoizedProps, n))),
        Xi === null && (Xi = []),
        Xi.push(e.bind(null, a)));
    }
  }
  function Le(t, e, n) {
    (((t === Ht && (Rt === 2 || Rt === 9)) || t.cancelPendingCommit !== null) &&
      (Ki(t, 0), wa(t, St, Pe, !1)),
      ml(t, n),
      ((Nt & 2) === 0 || t !== Ht) &&
        (t === Ht && ((Nt & 2) === 0 && (ni |= n), Zt === 4 && wa(t, St, Pe, !1)), Rn(t)));
  }
  function Fp(t, e, n) {
    if ((Nt & 6) !== 0) throw Error(r(327));
    var a = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || hl(t, e),
      s = a ? vb(t, e) : jc(t, e, !0),
      u = a;
    do {
      if (s === 0) {
        Yi && !a && wa(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), u && !yb(n))) {
          ((s = jc(t, e, !1)), (u = !1));
          continue;
        }
        if (s === 2) {
          if (((u = e), t.errorRecoveryDisabledLanes & u)) var f = 0;
          else
            ((f = t.pendingLanes & -536870913), (f = f !== 0 ? f : f & 536870912 ? 536870912 : 0));
          if (f !== 0) {
            e = f;
            t: {
              var y = t;
              s = Kl;
              var T = y.current.memoizedState.isDehydrated;
              if ((T && (Ki(y, f).flags |= 256), (f = jc(y, f, !1)), f !== 2 && f !== 6)) {
                if (Ac && !T) {
                  ((y.errorRecoveryDisabledLanes |= u), (ni |= u), (s = 4));
                  break t;
                }
                ((u = Be), (Be = s), u !== null && (Be === null ? (Be = u) : Be.push.apply(Be, u)));
              }
              s = f;
            }
            if (((u = !1), s !== 2)) continue;
          }
        }
        if (s === 1) {
          (Ki(t, 0), wa(t, e, 0, !0));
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
              wa(a, e, Pe, !ba);
              break t;
            case 2:
              Be = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((e & 62914560) === e && ((s = zu + 300 - qe()), 10 < s)) {
            if ((wa(a, e, Pe, !ba), Rs(a, 0, !0) !== 0)) break t;
            ((On = e),
              (a.timeoutHandle = Pc(
                $p.bind(null, a, n, Be, Vu, Nc, e, Pe, ni, qi, ba, u, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          $p(a, n, Be, Vu, Nc, e, Pe, ni, qi, ba, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    Rn(t);
  }
  function $p(t, e, n, a, s, u, f, y, T, D, R, L, N, O) {
    t.timeoutHandle = -1;
    var K = e.subtreeFlags,
      I = (u & 335544064) === u;
    if (
      ((L = null),
      (I || K & 8192 || (K & 16785408) === 16785408) &&
        ((L = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: Tn,
        }),
        (ke = null),
        Xp(e, u, L),
        I &&
          ((K = L),
          (I = t.containerInfo),
          (I = (I.nodeType === 9 ? I : I.ownerDocument).__reactViewTransition),
          I != null &&
            (K.count++,
            (K.waitingForViewTransition = !0),
            (K = es.bind(K)),
            I.finished.then(K, K))),
        (K = (u & 62914560) === u ? zu - qe() : (u & 4194048) === u ? kp - qe() : 0),
        (K = b2(L, K)),
        K !== null))
    ) {
      ((On = u),
        (t.cancelPendingCommit = K(l0.bind(null, t, e, u, n, a, s, f, y, T, D, R, L, null, N, O))),
        wa(t, u, f, !D));
      return;
    }
    l0(t, e, u, n, a, s, f, y, T, D, R, L);
  }
  function yb(t) {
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
            if (!Ze(u(), s)) return !1;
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
  function wa(t, e, n, a) {
    ((e = Kd(t, e)),
      (e &= ~Ru),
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
    n !== 0 && Jd(t, n, e);
  }
  function Bu() {
    return (Nt & 6) === 0 ? (Jl(0), !1) : !0;
  }
  function Dc() {
    if (gt !== null) {
      if (Rt === 0) var t = gt.return;
      else ((t = gt), (kn = Qa = null), Br(t), (Ri = null), (Ol = 0), (t = gt));
      for (; t !== null;) (bp(t.alternate, t), (t = t.return));
      gt = null;
    }
  }
  function Ki(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), Yb(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (On = 0),
      Dc(),
      (Ht = t),
      (gt = n = Zn(t.current, null)),
      (St = e),
      (Rt = 0),
      (Je = null),
      (ba = !1),
      (Yi = hl(t, e)),
      (Ac = !1),
      (qi = Pe = Ru = ni = Sa = Zt = 0),
      (Be = Kl = null),
      (Nc = !1),
      (Wn = Kd(t, e)),
      Zs(),
      n
    );
  }
  function Ip(t, e) {
    ((ft = null),
      (tt.H = yu),
      e === Oi || e === nu
        ? ((e = lm()), (Rt = 3))
        : e === Er
          ? ((e = lm()), (Rt = 4))
          : (Rt =
              e === Ir
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      (Je = e),
      gt === null && ((Zt = 1), gu(t, nn(e, t.current))));
  }
  function Wp() {
    var t = ge.current;
    return t === null
      ? !0
      : (St & 4194048) === St
        ? Ee === null
        : (St & 62914560) === St || (St & 536870912) !== 0
          ? t === Ee
          : !1;
  }
  function t0() {
    var t = tt.H;
    return ((tt.H = yu), t === null ? yu : t);
  }
  function e0() {
    var t = tt.A;
    return ((tt.A = mb), t);
  }
  function Lu() {
    ((Zt = 4),
      ba || ((St & 4194048) !== St && ge.current !== null) || (Yi = !0),
      ((Sa & 134217727) === 0 && (ni & 134217727) === 0) || Ht === null || wa(Ht, St, Pe, !1));
  }
  function jc(t, e, n) {
    var a = Nt;
    Nt |= 2;
    var s = t0(),
      u = e0();
    ((Ht !== t || St !== e) && ((Vu = null), Ki(t, e)), (e = !1));
    var f = Zt;
    t: do
      try {
        if (Rt !== 0 && gt !== null) {
          var y = gt,
            T = Je;
          switch (Rt) {
            case 8:
              (Dc(), (f = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              ge.current === null && (e = !0);
              var D = Rt;
              if (((Rt = 0), (Je = null), ki(t, y, T, D), n && Yi)) {
                f = 0;
                break t;
              }
              break;
            default:
              ((D = Rt), (Rt = 0), (Je = null), ki(t, y, T, D));
          }
        }
        (gb(), (f = Zt));
        break;
      } catch (R) {
        Ip(t, R);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (kn = Qa = null),
      (Nt = a),
      (tt.H = s),
      (tt.A = u),
      gt === null && ((Ht = null), (St = 0), Zs()),
      f
    );
  }
  function gb() {
    for (; gt !== null;) n0(gt);
  }
  function vb(t, e) {
    var n = Nt;
    Nt |= 2;
    var a = t0(),
      s = e0();
    Ht !== t || St !== e ? ((Vu = null), (_u = qe() + 500), Ki(t, e)) : (Yi = hl(t, e));
    t: do
      try {
        if (Rt !== 0 && gt !== null) {
          e = gt;
          var u = Je;
          e: switch (Rt) {
            case 1:
              ((Rt = 0), (Je = null), ki(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (am(u)) {
                ((Rt = 0), (Je = null), a0(e));
                break;
              }
              ((e = function () {
                ((Rt !== 2 && Rt !== 9) || Ht !== t || (Rt = 7), Rn(t));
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
              am(u) ? ((Rt = 0), (Je = null), a0(e)) : ((Rt = 0), (Je = null), ki(t, e, u, 7));
              break;
            case 5:
              var f = null;
              switch (gt.tag) {
                case 26:
                  f = gt.memoizedState;
                case 5:
                case 27:
                  var y = gt;
                  if (f ? J0(f) : y.stateNode.complete) {
                    ((Rt = 0), (Je = null));
                    var T = y.sibling;
                    if (T !== null) gt = T;
                    else {
                      var D = y.return;
                      D !== null ? ((gt = D), Hu(D)) : (gt = null);
                    }
                    break e;
                  }
              }
              ((Rt = 0), (Je = null), ki(t, e, u, 5));
              break;
            case 6:
              ((Rt = 0), (Je = null), ki(t, e, u, 6));
              break;
            case 8:
              (Dc(), (Zt = 6));
              break t;
            default:
              throw Error(r(462));
          }
        }
        xb();
        break;
      } catch (R) {
        Ip(t, R);
      }
    while (!0);
    return (
      (kn = Qa = null),
      (tt.H = a),
      (tt.A = s),
      (Nt = n),
      gt !== null ? 0 : ((Ht = null), (St = 0), Zs(), Zt)
    );
  }
  function xb() {
    for (; gt !== null && !U1();) n0(gt);
  }
  function n0(t) {
    var e = vp(t.alternate, t, Wn);
    ((t.memoizedProps = t.pendingProps), e === null ? Hu(t) : (gt = e));
  }
  function a0(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = fp(n, e, e.pendingProps, e.type, void 0, St);
        break;
      case 11:
        e = fp(n, e, e.pendingProps, e.type.render, e.ref, St);
        break;
      case 5:
        Br(e);
        var a = e;
        a === oe &&
          (pt
            ? ($s(a), a.tag === 5 && a.stateNode != null && (Yt = a.stateNode))
            : ($s(a), (pt = !0)));
      default:
        (bp(n, e), (e = gt = Kh(e, Wn)), (e = vp(n, e, Wn)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? Hu(t) : (gt = e));
  }
  function ki(t, e, n, a) {
    ((kn = Qa = null), Br(e), (Ri = null), (Ol = 0));
    var s = e.return;
    try {
      if (sb(t, s, e, n, St)) {
        ((Zt = 1), gu(t, nn(n, t.current)), (gt = null));
        return;
      }
    } catch (u) {
      if (s !== null) throw ((gt = s), u);
      ((Zt = 1), gu(t, nn(n, t.current)), (gt = null));
      return;
    }
    e.flags & 32768
      ? (pt || a === 1
          ? (t = !0)
          : Yi || (St & 536870912) !== 0
            ? (t = !1)
            : ((ba = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = ge.current), a !== null && a.tag === 13 && (a.flags |= 16384))),
        i0(e, t))
      : Hu(e);
  }
  function Hu(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        i0(e, ba);
        return;
      }
      t = e.return;
      var n = cb(e.alternate, e, Wn);
      if (n !== null) {
        gt = n;
        return;
      }
      if (((e = e.sibling), e !== null)) {
        gt = e;
        return;
      }
      gt = e = t;
    } while (e !== null);
    Zt === 0 && (Zt = 5);
  }
  function i0(t, e) {
    do {
      var n = fb(t.alternate, t);
      if (n !== null) {
        ((n.flags &= 32767), (gt = n));
        return;
      }
      if (
        ((n = t.return),
        n !== null && ((n.flags |= 32768), (n.subtreeFlags = 0), (n.deletions = null)),
        !e && ((t = t.sibling), t !== null))
      ) {
        gt = t;
        return;
      }
      gt = t = n;
    } while (t !== null);
    ((Zt = 6), (gt = null));
  }
  function l0(t, e, n, a, s, u, f, y, T, D, R, L) {
    t.cancelPendingCommit = null;
    do Yu();
    while (Xt !== 0);
    if ((Nt & 6) !== 0) throw Error(r(327));
    if (e !== null) {
      if (e === t.current) throw Error(r(177));
      (t === Ht && ((gt = Ht = null), (St = 0)),
        (ai = e),
        (yn = t),
        (On = n),
        (Mc = s),
        (Jp = a),
        bb(t, e, n, f, y, T, L));
    }
  }
  function bb(t, e, n, a, s, u, f) {
    var y = e.lanes | e.childLanes;
    if (
      ((Cc = y),
      (y |= fr),
      K1(t, n, y, a, s, u),
      (Xi = null),
      (n & 335544064) === n ? ((Qi = Jx(t)), (a = 10262)) : ((Qi = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          Nb(Ms, function () {
            return (_c(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (Au = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = tt.T), (tt.T = null), (s = ot.p), (ot.p = 2), (u = Nt), (Nt |= 4));
      try {
        db(t, e, n);
      } finally {
        ((Nt = u), (ot.p = s), (tt.T = a));
      }
    }
    ((Xt = 1), Au ? (Gi = Kb(f, t.containerInfo, Qi, Oc, Rc, Tb, zc, _c, Sb)) : (Oc(), Rc(), zc()));
  }
  function Sb(t) {
    if (Xt !== 0) {
      var e = yn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function Tb() {
    Xt === 3 && ((Xt = 0), qp(ai, yn), (Xt = 4));
  }
  function Oc() {
    if (Xt === 1) {
      Xt = 0;
      var t = yn,
        e = ai,
        n = On,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = tt.T), (tt.T = null));
        var s = ot.p;
        ot.p = 2;
        var u = Nt;
        Nt |= 4;
        try {
          ((Xl = Mu = !1), Hp(e, t, n), (n = Kc));
          var f = Uh(t.containerInfo),
            y = n.focusedElem,
            T = n.selectionRange;
          if (f !== y && y && y.ownerDocument && Vh(y.ownerDocument.documentElement, y)) {
            if (T !== null && sr(y)) {
              var D = T.start,
                R = T.end;
              if ((R === void 0 && (R = D), 'selectionStart' in y))
                ((y.selectionStart = D), (y.selectionEnd = Math.min(R, y.value.length)));
              else {
                var L = y.ownerDocument || document,
                  N = (L && L.defaultView) || window;
                if (N.getSelection) {
                  var O = N.getSelection(),
                    K = y.textContent.length,
                    I = Math.min(T.start, K),
                    dt = T.end === void 0 ? I : Math.min(T.end, K);
                  !O.extend && I > dt && ((f = dt), (dt = I), (I = f));
                  var M = _h(y, I),
                    w = _h(y, dt);
                  if (
                    M &&
                    w &&
                    (O.rangeCount !== 1 ||
                      O.anchorNode !== M.node ||
                      O.anchorOffset !== M.offset ||
                      O.focusNode !== w.node ||
                      O.focusOffset !== w.offset)
                  ) {
                    var j = L.createRange();
                    (j.setStart(M.node, M.offset),
                      O.removeAllRanges(),
                      I > dt
                        ? (O.addRange(j), O.extend(w.node, w.offset))
                        : (j.setEnd(w.node, w.offset), O.addRange(j)));
                  }
                }
              }
            }
            for (L = [], O = y; (O = O.parentNode);)
              O.nodeType === 1 && L.push({ element: O, left: O.scrollLeft, top: O.scrollTop });
            for (typeof y.focus == 'function' && y.focus(), y = 0; y < L.length; y++) {
              var U = L[y];
              ((U.element.scrollLeft = U.left), (U.element.scrollTop = U.top));
            }
          }
          ((el = !!Zc), (Kc = Zc = null));
        } finally {
          ((Nt = u), (ot.p = s), (tt.T = a));
        }
      }
      ((t.current = e), (Xt = 2));
    }
  }
  function Rc() {
    if (Xt === 2) {
      Xt = 0;
      var t = yn,
        e = ai,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = tt.T), (tt.T = null));
        var a = ot.p;
        ot.p = 2;
        var s = Nt;
        Nt |= 4;
        try {
          zp(t, e.alternate, e);
        } finally {
          ((Nt = s), (ot.p = a), (tt.T = n));
        }
      }
      Xt = 3;
    }
  }
  function zc() {
    if (Xt === 4 || Xt === 3) {
      Xt = 0;
      var t = Gi;
      ((Gi = null), B1());
      var e = yn,
        n = ai,
        a = On,
        s = Jp,
        u = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0
          ? (Xt = 5)
          : ((Xt = 0), (ai = yn = null), s0(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (Ta = null),
        Go(a),
        (n = n.stateNode),
        Ge && typeof Ge.onCommitFiberRoot == 'function')
      )
        try {
          Ge.onCommitFiberRoot(dl, n, void 0, (n.current.flags & 128) === 128);
        } catch {}
      if (s !== null) {
        ((n = tt.T), (u = ot.p), (ot.p = 2), (tt.T = null));
        try {
          for (var f = e.onRecoverableError, y = 0; y < s.length; y++) {
            var T = s[y];
            f(T.value, { componentStack: T.stack });
          }
        } finally {
          ((tt.T = n), (ot.p = u));
        }
      }
      if (
        ((s = Xi),
        (f = Qi),
        (Qi = null),
        s !== null && ((Xi = null), f === null && (f = []), t !== null))
      )
        for (T = 0; T < s.length; T++) ((n = (0, s[T])(f)), n !== void 0 && t.finished.finally(n));
      ((On & 3) !== 0 && Yu(),
        Rn(e),
        (u = e.pendingLanes),
        (a & 261930) !== 0 && (u & 42) !== 0
          ? e === Uu
            ? kl++
            : ((kl = 0), (Uu = e))
          : ((kl = 0), (Uu = null)),
        Jl(0));
    }
  }
  function s0(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), Ml(e)));
  }
  function Yu() {
    return (Gi !== null && (Gi.skipTransition(), (Gi = null)), Oc(), Rc(), zc(), _c());
  }
  function _c() {
    if (Xt !== 5) return !1;
    var t = yn,
      e = Cc;
    Cc = 0;
    var n = Go(On),
      a = tt.T,
      s = ot.p;
    try {
      ((ot.p = 32 > n ? 32 : n), (tt.T = null), (n = Mc), (Mc = null));
      var u = yn,
        f = On;
      if (((Xt = 0), (ai = yn = null), (On = 0), (Nt & 6) !== 0)) throw Error(r(331));
      var y = Nt;
      if (
        ((Nt |= 4),
        Zp(u.current),
        Gp(u, u.current, f, n),
        (Nt = y),
        Jl(0, !1),
        Ge && typeof Ge.onPostCommitFiberRoot == 'function')
      )
        try {
          Ge.onPostCommitFiberRoot(dl, u);
        } catch {}
      return !0;
    } finally {
      ((ot.p = s), (tt.T = a), s0(t, e));
    }
  }
  function u0(t, e, n) {
    ((e = nn(n, e)),
      (e = $r(t.stateNode, e, 2)),
      (t = ma(t, e, 2)),
      t !== null && (ml(t, 2), Rn(t)));
  }
  function zt(t, e, n) {
    if (t.tag === 3) u0(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          u0(e, t, n);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof a.componentDidCatch == 'function' && (Ta === null || !Ta.has(a)))
          ) {
            ((t = nn(n, t)),
              (n = ap(2)),
              (a = ma(e, n, 2)),
              a !== null && (ip(n, a, e, t), ml(a, 2), Rn(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function Vc(t, e, n) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new pb();
      var s = new Set();
      a.set(e, s);
    } else ((s = a.get(e)), s === void 0 && ((s = new Set()), a.set(e, s)));
    s.has(n) || ((Ac = !0), s.add(n), (t = wb.bind(null, t, e, n)), e.then(t, t));
  }
  function wb(t, e, n) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Ht === t &&
        (St & n) === n &&
        ((Zt === 4 || (Zt === 3 && (St & 62914560) === St && 300 > qe() - zu)) && (Nt & 2) === 0
          ? Ki(t, 0)
          : (Ru |= n),
        qi === St && (qi = 0)),
      Rn(t));
  }
  function o0(t, e) {
    (e === 0 && (e = kd()), (t = qa(t, e)), t !== null && (ml(t, e), Rn(t)));
  }
  function Eb(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), o0(t, n));
  }
  function Ab(t, e) {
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
    (a !== null && a.delete(e), o0(t, n));
  }
  function Nb(t, e) {
    return Lo(t, e);
  }
  var Ji = null,
    Pi = null,
    Uc = !1,
    qu = !1,
    Bc = !1,
    Ea = 0;
  function Rn(t) {
    (t !== Pi && t.next === null && (Pi === null ? (Ji = Pi = t) : (Pi = Pi.next = t)),
      (qu = !0),
      Uc || ((Uc = !0), Mb()));
  }
  function Jl(t, e) {
    if (!Bc && qu) {
      Bc = !0;
      do
        for (var n = !1, a = Ji; a !== null;) {
          if (t !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var f = a.suspendedLanes,
                y = a.pingedLanes;
              ((u = (1 << (31 - Xe(42 | t) + 1)) - 1),
                (u &= s & ~(f & ~y)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((n = !0), d0(a, u));
          } else
            ((u = St),
              (u = Rs(
                a,
                a === Ht ? u : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1
              )),
              (u & 3) === 0 || hl(a, u) || ((n = !0), d0(a, u)));
          a = a.next;
        }
      while (n);
      Bc = !1;
    }
  }
  function Cb() {
    r0();
  }
  function r0() {
    qu = Uc = !1;
    var t = 0;
    Ea !== 0 && Hb() && (t = Ea);
    for (var e = qe(), n = null, a = Ji; a !== null;) {
      var s = a.next,
        u = c0(a, e);
      (u === 0
        ? ((a.next = null), n === null ? (Ji = s) : (n.next = s), s === null && (Pi = n))
        : ((n = a), (t !== 0 || (u & 3) !== 0) && (qu = !0)),
        (a = s));
    }
    ((Xt !== 0 && Xt !== 5) || Jl(t), Ea !== 0 && (Ea = 0));
  }
  function c0(t, e) {
    for (
      var n = t.suspendedLanes,
        a = t.pingedLanes,
        s = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var f = 31 - Xe(u),
        y = 1 << f,
        T = s[f];
      (T === -1
        ? ((y & n) === 0 || (y & a) !== 0) && (s[f] = Z1(y, e))
        : T <= e && (t.expiredLanes |= y),
        (u &= ~y));
    }
    if (
      ((e = Ht),
      (n = St),
      (n = Rs(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (a = t.callbackNode),
      n === 0 || (t === e && (Rt === 2 || Rt === 9)) || t.cancelPendingCommit !== null)
    )
      return (a !== null && a !== null && Ho(a), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || hl(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((a !== null && Ho(a), Go(n))) {
        case 2:
        case 8:
          n = Qd;
          break;
        case 32:
          n = Ms;
          break;
        case 268435456:
          n = Zd;
          break;
        default:
          n = Ms;
      }
      return (
        (a = f0.bind(null, t)),
        (n = Lo(n, a)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      a !== null && a !== null && Ho(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function f0(t, e) {
    if (Xt !== 0 && Xt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (Yu() && t.callbackNode !== n) return null;
    var a = St;
    return (
      (a = Rs(t, t === Ht ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      a === 0
        ? null
        : (Fp(t, a, e),
          c0(t, qe()),
          t.callbackNode != null && t.callbackNode === n ? f0.bind(null, t) : null)
    );
  }
  function d0(t, e) {
    if (Yu()) return null;
    Fp(t, e, !0);
  }
  function Mb() {
    qb(function () {
      (Nt & 6) !== 0 ? Lo(Xd, Cb) : r0();
    });
  }
  function Lc() {
    if (Ea === 0) {
      var t = ka;
      (t === 0 && ((t = Ds), (Ds <<= 1), (Ds & 261888) === 0 && (Ds = 256)), (Ea = t));
    }
    return Ea;
  }
  function h0(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : Bs(t);
  }
  function Db(t, e, n, a, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var u = h0((s[ze] || null).action),
        f = a.submitter;
      f &&
        ((e = (e = f[ze] || null) ? h0(e.formAction) : f.getAttribute('formAction')),
        e !== null && ((u = e), (f = null)));
      var y = new qs('action', 'action', null, a, s);
      t.push({
        event: y,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Ea !== 0) {
                  var T = new FormData(s, f);
                  Kr(n, { pending: !0, data: T, method: s.method, action: u }, null, T);
                }
              } else
                typeof u == 'function' &&
                  (y.preventDefault(),
                  (T = new FormData(s, f)),
                  Kr(n, { pending: !0, data: T, method: s.method, action: u }, u, T));
            },
            currentTarget: s,
          },
        ],
      });
    }
  }
  for (var Hc = 0; Hc < cr.length; Hc++) {
    var Yc = cr[Hc],
      jb = Yc.toLowerCase(),
      Ob = Yc[0].toUpperCase() + Yc.slice(1);
    dn(jb, 'on' + Ob);
  }
  (dn(Hh, 'onAnimationEnd'),
    dn(Yh, 'onAnimationIteration'),
    dn(qh, 'onAnimationStart'),
    dn('dblclick', 'onDoubleClick'),
    dn('focusin', 'onFocus'),
    dn('focusout', 'onBlur'),
    dn(Yx, 'onTransitionRun'),
    dn(qx, 'onTransitionStart'),
    dn(Gx, 'onTransitionCancel'),
    dn(Gh, 'onTransitionEnd'),
    gi('onMouseEnter', ['mouseout', 'mouseover']),
    gi('onMouseLeave', ['mouseout', 'mouseover']),
    gi('onPointerEnter', ['pointerout', 'pointerover']),
    gi('onPointerLeave', ['pointerout', 'pointerover']),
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
  var Pl =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    Rb = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat(Pl)
    );
  function m0(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var a = t[n],
        s = a.event;
      a = a.listeners;
      t: {
        var u = void 0;
        if (e)
          for (var f = a.length - 1; 0 <= f; f--) {
            var y = a[f],
              T = y.instance,
              D = y.currentTarget;
            if (((y = y.listener), T !== u && s.isPropagationStopped())) break t;
            ((u = y), (s.currentTarget = D));
            try {
              u(s);
            } catch (R) {
              Qs(R);
            }
            ((s.currentTarget = null), (u = T));
          }
        else
          for (f = 0; f < a.length; f++) {
            if (
              ((y = a[f]),
              (T = y.instance),
              (D = y.currentTarget),
              (y = y.listener),
              T !== u && s.isPropagationStopped())
            )
              break t;
            ((u = y), (s.currentTarget = D));
            try {
              u(s);
            } catch (R) {
              Qs(R);
            }
            ((s.currentTarget = null), (u = T));
          }
      }
    }
  }
  function vt(t, e) {
    var n = e[Wd];
    n === void 0 && (n = e[Wd] = new Set());
    var a = t + '__bubble';
    n.has(a) || (p0(e, t, 2, !1), n.add(a));
  }
  function qc(t, e, n) {
    var a = 0;
    (e && (a |= 4), p0(n, t, a, e));
  }
  var Gu = '_reactListening' + Math.random().toString(36).slice(2);
  function Gc(t) {
    if (!t[Gu]) {
      ((t[Gu] = !0),
        nh.forEach(function (n) {
          n !== 'selectionchange' && (Rb.has(n) || qc(n, !1, t), qc(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[Gu] || ((e[Gu] = !0), qc('selectionchange', !1, e));
    }
  }
  function p0(t, e, n, a) {
    switch (iy(e)) {
      case 2:
        var s = E2;
        break;
      case 8:
        s = A2;
        break;
      default:
        s = rf;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !Fo || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      a
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function Xc(t, e, n, a, s) {
    var u = a;
    if ((e & 1) === 0 && (e & 2) === 0 && a !== null)
      t: for (;;) {
        if (a === null) return;
        var f = a.tag;
        if (f === 3 || f === 4) {
          var y = a.stateNode.containerInfo;
          if (y === s) break;
          if (f === 4)
            for (f = a.return; f !== null;) {
              var T = f.tag;
              if ((T === 3 || T === 4) && f.stateNode.containerInfo === s) return;
              f = f.return;
            }
          for (; y !== null;) {
            if (((f = Ba(y)), f === null)) return;
            if (((T = f.tag), T === 5 || T === 6 || T === 26 || T === 27)) {
              a = u = f;
              continue t;
            }
            y = y.parentNode;
          }
        }
        a = a.return;
      }
    ph(function () {
      var D = u,
        R = Jo(n),
        L = [];
      t: {
        var N = Xh.get(t);
        if (N !== void 0) {
          var O = qs,
            K = t;
          switch (t) {
            case 'keypress':
              if (Hs(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              O = yx;
              break;
            case 'focusin':
              ((K = 'focus'), (O = tr));
              break;
            case 'focusout':
              ((K = 'blur'), (O = tr));
              break;
            case 'beforeblur':
            case 'afterblur':
              O = tr;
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
              O = vh;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              O = ix;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              O = Sx;
              break;
            case Hh:
            case Yh:
            case qh:
              O = ux;
              break;
            case Gh:
              O = wx;
              break;
            case 'scroll':
            case 'scrollend':
              O = nx;
              break;
            case 'wheel':
              O = Ax;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              O = rx;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              O = bh;
              break;
            case 'submit':
              O = xx;
              break;
            case 'toggle':
            case 'beforetoggle':
              O = Cx;
          }
          var I = (e & 4) !== 0,
            dt = !I && (t === 'scroll' || t === 'scrollend'),
            M = I ? (N !== null ? N + 'Capture' : null) : N;
          I = [];
          for (var w = D, j; w !== null;) {
            var U = w;
            if (
              ((j = U.stateNode),
              (U = U.tag),
              (U !== 5 && U !== 26 && U !== 27) ||
                j === null ||
                M === null ||
                ((U = gl(w, M)), U != null && I.push(Fl(w, U, j))),
              dt)
            )
              break;
            w = w.return;
          }
          0 < I.length && ((N = new O(N, K, null, n, R)), L.push({ event: N, listeners: I }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((O = t === 'mouseover' || t === 'pointerover'),
            (N = t === 'mouseout' || t === 'pointerout'),
            O && n !== ko && (K = n.relatedTarget || n.fromElement) && (Ba(K) || K[mi]))
          )
            break t;
          (N || O) &&
            ((K =
              R.window === R
                ? R
                : (O = R.ownerDocument)
                  ? O.defaultView || O.parentWindow
                  : window),
            N
              ? ((O = n.relatedTarget || n.toElement),
                (N = D),
                (O = O ? Ba(O) : null),
                O !== null &&
                  ((dt = h(O)), (I = O.tag), O !== dt || (I !== 5 && I !== 27 && I !== 6)) &&
                  (O = null))
              : ((N = null), (O = D)),
            N !== O &&
              ((I = vh),
              (U = 'onMouseLeave'),
              (M = 'onMouseEnter'),
              (w = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                ((I = bh), (U = 'onPointerLeave'), (M = 'onPointerEnter'), (w = 'pointer')),
              (dt = N == null ? K : yl(N)),
              (j = O == null ? K : yl(O)),
              (K = new I(U, w + 'leave', N, n, R)),
              (K.target = dt),
              (K.relatedTarget = j),
              (U = null),
              Ba(R) === D &&
                ((I = new I(M, w + 'enter', O, n, R)),
                (I.target = j),
                (I.relatedTarget = dt),
                (U = I)),
              (dt = U),
              (I = N && O ? lt(N, O, zb) : null),
              N !== null && y0(L, K, N, I, !1),
              O !== null && dt !== null && y0(L, dt, O, I, !0)));
        }
        t: {
          if (
            ((N = D ? yl(D) : window),
            (O = N.nodeName && N.nodeName.toLowerCase()),
            O === 'select' || (O === 'input' && N.type === 'file'))
          )
            var P = Mh;
          else if (Nh(N))
            if (Dh) P = Bx;
            else {
              P = Vx;
              var Tt = _x;
            }
          else
            ((O = N.nodeName),
              !O || O.toLowerCase() !== 'input' || (N.type !== 'checkbox' && N.type !== 'radio')
                ? D && Ko(D.elementType) && (P = Mh)
                : (P = Ux));
          if (P && (P = P(t, D))) {
            Ch(L, P, n, R);
            break t;
          }
          Tt && Tt(t, N, D);
        }
        switch (((Tt = D ? yl(D) : window), t)) {
          case 'focusin':
            (Nh(Tt) || Tt.contentEditable === 'true') && ((wi = Tt), (ur = D), (Al = null));
            break;
          case 'focusout':
            Al = ur = wi = null;
            break;
          case 'mousedown':
            or = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((or = !1), Bh(L, n, R));
            break;
          case 'selectionchange':
            if (Hx) break;
          case 'keydown':
          case 'keyup':
            Bh(L, n, R);
        }
        var at;
        if (nr)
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
          Ti
            ? Eh(t, n) && (ut = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (ut = 'onCompositionStart');
        (ut &&
          (Sh &&
            n.locale !== 'ko' &&
            (Ti || ut !== 'onCompositionStart'
              ? ut === 'onCompositionEnd' && Ti && (at = yh())
              : ((la = R), ($o = 'value' in la ? la.value : la.textContent), (Ti = !0))),
          (Tt = Xu(D, ut)),
          0 < Tt.length &&
            ((ut = new xh(ut, t, null, n, R)),
            L.push({ event: ut, listeners: Tt }),
            at ? (ut.data = at) : ((at = Ah(n)), at !== null && (ut.data = at)))),
          (at = Dx ? jx(t, n) : Ox(t, n)) &&
            ((ut = Xu(D, 'onBeforeInput')),
            0 < ut.length &&
              ((Tt = new xh('onBeforeInput', 'beforeinput', null, n, R)),
              L.push({ event: Tt, listeners: ut }),
              (Tt.data = at))),
          Db(L, t, D, n, R));
      }
      m0(L, e);
    });
  }
  function Fl(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function Xu(t, e) {
    for (var n = e + 'Capture', a = []; t !== null;) {
      var s = t,
        u = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          u === null ||
          ((s = gl(t, n)),
          s != null && a.unshift(Fl(t, s, u)),
          (s = gl(t, e)),
          s != null && a.push(Fl(t, s, u))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function zb(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function y0(t, e, n, a, s) {
    for (var u = e._reactName, f = []; n !== null && n !== a;) {
      var y = n,
        T = y.alternate,
        D = y.stateNode;
      if (((y = y.tag), T !== null && T === a)) break;
      ((y !== 5 && y !== 26 && y !== 27) ||
        D === null ||
        ((T = D),
        s
          ? ((D = gl(n, u)), D != null && f.unshift(Fl(n, D, T)))
          : s || ((D = gl(n, u)), D != null && f.push(Fl(n, D, T)))),
        (n = n.return));
    }
    f.length !== 0 && t.push({ event: e, listeners: f });
  }
  var _b = /\r\n?/g,
    Vb = /\u0000|\uFFFD/g;
  function g0(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        _b,
        `
`
      )
      .replace(Vb, '');
  }
  function v0(t, e) {
    return ((e = g0(e)), g0(t) === e);
  }
  function _t(t, e, n, a, s, u) {
    switch (n) {
      case 'children':
        if (typeof a == 'string') e === 'body' || (e === 'textarea' && a === '') || xi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') e !== 'body' && xi(t, '' + a);
        else return;
        break;
      case 'className':
        Us(t, 'class', a);
        break;
      case 'tabIndex':
        Us(t, 'tabindex', a);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        Us(t, n, a);
        break;
      case 'style':
        hh(t, a, u);
        return;
      case 'data':
        if (e !== 'object') {
          Us(t, 'data', a);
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
        ((a = Bs(a)), t.setAttribute(n, a));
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
        ((a = Bs(a)), t.setAttribute(n, a));
        break;
      case 'onClick':
        a != null && (t.onclick = Tn);
        return;
      case 'onScroll':
        a != null && vt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && vt('scrollend', t);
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
        ((n = Bs(a)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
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
        (vt('beforetoggle', t), vt('toggle', t), Vs(t, 'popover', a));
        break;
      case 'xlinkActuate':
        qn(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', a);
        break;
      case 'xlinkArcrole':
        qn(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', a);
        break;
      case 'xlinkRole':
        qn(t, 'http://www.w3.org/1999/xlink', 'xlink:role', a);
        break;
      case 'xlinkShow':
        qn(t, 'http://www.w3.org/1999/xlink', 'xlink:show', a);
        break;
      case 'xlinkTitle':
        qn(t, 'http://www.w3.org/1999/xlink', 'xlink:title', a);
        break;
      case 'xlinkType':
        qn(t, 'http://www.w3.org/1999/xlink', 'xlink:type', a);
        break;
      case 'xmlBase':
        qn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', a);
        break;
      case 'xmlLang':
        qn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', a);
        break;
      case 'xmlSpace':
        qn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', a);
        break;
      case 'is':
        Vs(t, 'is', a);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = tx.get(n) || n), Vs(t, n, a));
        else return;
    }
    At = !0;
  }
  function Qc(t, e, n, a, s, u) {
    switch (n) {
      case 'style':
        hh(t, a, u);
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
        if (typeof a == 'string') xi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') xi(t, '' + a);
        else return;
        break;
      case 'onScroll':
        a != null && vt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && vt('scrollend', t);
        return;
      case 'onClick':
        a != null && (t.onclick = Tn);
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
        if (!ah.hasOwnProperty(n))
          t: {
            if (
              n[0] === 'o' &&
              n[1] === 'n' &&
              ((s = n.endsWith('Capture')),
              (u = n.slice(2, s ? n.length - 7 : void 0)),
              (e = t[ze] || null),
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
            ((At = !0), n in t ? (t[n] = a) : a === !0 ? t.setAttribute(n, '') : Vs(t, n, a));
          }
        return;
    }
    At = !0;
  }
  function be(t, e, n) {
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
        (vt('error', t), vt('load', t));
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
                  throw Error(r(137, e));
                default:
                  _t(t, e, u, f, n, null);
              }
          }
        (s && _t(t, e, 'srcSet', n.srcSet, n, null), a && _t(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        vt('invalid', t);
        var y = (u = f = s = null),
          T = null,
          D = null;
        for (a in n)
          if (n.hasOwnProperty(a)) {
            var R = n[a];
            if (R != null)
              switch (a) {
                case 'name':
                  s = R;
                  break;
                case 'type':
                  f = R;
                  break;
                case 'checked':
                  T = R;
                  break;
                case 'defaultChecked':
                  D = R;
                  break;
                case 'value':
                  u = R;
                  break;
                case 'defaultValue':
                  y = R;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  if (R != null) throw Error(r(137, e));
                  break;
                default:
                  _t(t, e, a, R, n, null);
              }
          }
        rh(t, u, y, T, D, f, s, !1);
        return;
      case 'select':
        (vt('invalid', t), (a = f = u = null));
        for (s in n)
          if (n.hasOwnProperty(s) && ((y = n[s]), y != null))
            switch (s) {
              case 'value':
                u = y;
                break;
              case 'defaultValue':
                f = y;
                break;
              case 'multiple':
                a = y;
              default:
                _t(t, e, s, y, n, null);
            }
        ((e = u),
          (n = f),
          (t.multiple = !!a),
          e != null ? vi(t, !!a, e, !1) : n != null && vi(t, !!a, n, !0));
        return;
      case 'textarea':
        (vt('invalid', t), (u = s = a = null));
        for (f in n)
          if (n.hasOwnProperty(f) && ((y = n[f]), y != null))
            switch (f) {
              case 'value':
                a = y;
                break;
              case 'defaultValue':
                s = y;
                break;
              case 'children':
                u = y;
                break;
              case 'dangerouslySetInnerHTML':
                if (y != null) throw Error(r(91));
                break;
              default:
                _t(t, e, f, y, n, null);
            }
        fh(t, a, s, u);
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
        (vt('beforetoggle', t), vt('toggle', t), vt('cancel', t), vt('close', t));
        break;
      case 'iframe':
      case 'object':
        vt('load', t);
        break;
      case 'video':
      case 'audio':
        for (a = 0; a < Pl.length; a++) vt(Pl[a], t);
        break;
      case 'image':
        (vt('error', t), vt('load', t));
        break;
      case 'details':
        vt('toggle', t);
        break;
      case 'embed':
      case 'source':
      case 'link':
        (vt('error', t), vt('load', t));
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
                throw Error(r(137, e));
              default:
                _t(t, e, D, a, n, null);
            }
        return;
      default:
        if (Ko(e)) {
          for (R in n)
            n.hasOwnProperty(R) && ((a = n[R]), a !== void 0 && Qc(t, e, R, a, n, void 0));
          return;
        }
    }
    for (y in n) n.hasOwnProperty(y) && ((a = n[y]), a != null && _t(t, e, y, a, n, null));
  }
  var Ub = {};
  function Bb(t, e, n, a) {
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
          y = null,
          T = null,
          D = null,
          R = null;
        for (O in n) {
          var L = n[O];
          if (n.hasOwnProperty(O) && L != null)
            switch (O) {
              case 'checked':
                break;
              case 'value':
                break;
              case 'defaultValue':
                T = L;
              default:
                a.hasOwnProperty(O) || _t(t, e, O, null, a, L);
            }
        }
        for (var N in a) {
          var O = a[N];
          if (((L = n[N]), a.hasOwnProperty(N) && (O != null || L != null)))
            switch (N) {
              case 'type':
                (O !== L && (At = !0), (u = O));
                break;
              case 'name':
                (O !== L && (At = !0), (s = O));
                break;
              case 'checked':
                (O !== L && (At = !0), (D = O));
                break;
              case 'defaultChecked':
                (O !== L && (At = !0), (R = O));
                break;
              case 'value':
                (O !== L && (At = !0), (f = O));
                break;
              case 'defaultValue':
                (O !== L && (At = !0), (y = O));
                break;
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (O != null) throw Error(r(137, e));
                break;
              default:
                O !== L && _t(t, e, N, O, a, L);
            }
        }
        Qo(t, f, y, T, D, R, u, s);
        return;
      case 'select':
        O = f = y = N = null;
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
                (u !== T && (At = !0), (N = u));
                break;
              case 'defaultValue':
                (u !== T && (At = !0), (y = u));
                break;
              case 'multiple':
                (u !== T && (At = !0), (f = u));
              default:
                u !== T && _t(t, e, s, u, a, T);
            }
        ((e = y),
          (n = f),
          (a = O),
          N != null
            ? vi(t, !!n, N, !1)
            : !!a != !!n && (e != null ? vi(t, !!n, e, !0) : vi(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        O = N = null;
        for (y in n)
          if (((s = n[y]), n.hasOwnProperty(y) && s != null && !a.hasOwnProperty(y)))
            switch (y) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                _t(t, e, y, null, a, s);
            }
        for (f in a)
          if (((s = a[f]), (u = n[f]), a.hasOwnProperty(f) && (s != null || u != null)))
            switch (f) {
              case 'value':
                (s !== u && (At = !0), (N = s));
                break;
              case 'defaultValue':
                (s !== u && (At = !0), (O = s));
                break;
              case 'children':
                break;
              case 'dangerouslySetInnerHTML':
                if (s != null) throw Error(r(91));
                break;
              default:
                s !== u && _t(t, e, f, s, a, u);
            }
        ch(t, N, O);
        return;
      case 'option':
        for (var K in n)
          if (((N = n[K]), n.hasOwnProperty(K) && N != null && !a.hasOwnProperty(K)))
            switch (K) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                _t(t, e, K, null, a, N);
            }
        for (T in a)
          if (((N = a[T]), (O = n[T]), a.hasOwnProperty(T) && N !== O && (N != null || O != null)))
            switch (T) {
              case 'selected':
                (N !== O && (At = !0),
                  (t.selected = N && typeof N != 'function' && typeof N != 'symbol'));
                break;
              default:
                _t(t, e, T, N, a, O);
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
        for (var I in n)
          ((N = n[I]),
            n.hasOwnProperty(I) && N != null && !a.hasOwnProperty(I) && _t(t, e, I, null, a, N));
        for (D in a)
          if (((N = a[D]), (O = n[D]), a.hasOwnProperty(D) && N !== O && (N != null || O != null)))
            switch (D) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (N != null) throw Error(r(137, e));
                break;
              default:
                _t(t, e, D, N, a, O);
            }
        return;
      default:
        if (Ko(e)) {
          for (var dt in n)
            ((N = n[dt]),
              n.hasOwnProperty(dt) &&
                N !== void 0 &&
                !a.hasOwnProperty(dt) &&
                Qc(t, e, dt, void 0, a, N));
          for (R in a)
            ((N = a[R]),
              (O = n[R]),
              !a.hasOwnProperty(R) ||
                N === O ||
                (N === void 0 && O === void 0) ||
                Qc(t, e, R, N, a, O));
          return;
        }
    }
    for (var M in n)
      ((N = n[M]),
        n.hasOwnProperty(M) && N != null && !a.hasOwnProperty(M) && _t(t, e, M, null, a, N));
    for (L in a)
      ((N = a[L]),
        (O = n[L]),
        !a.hasOwnProperty(L) || N === O || (N == null && O == null) || _t(t, e, L, N, a, O));
  }
  function x0(t) {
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
  function Lb() {
    if (typeof performance.getEntriesByType == 'function') {
      for (
        var t = 0, e = 0, n = performance.getEntriesByType('resource'), a = 0;
        a < n.length;
        a++
      ) {
        var s = n[a],
          u = s.transferSize,
          f = s.initiatorType,
          y = s.duration;
        if (u && y && x0(f)) {
          for (f = 0, y = s.responseEnd, a += 1; a < n.length; a++) {
            var T = n[a],
              D = T.startTime;
            if (D > y) break;
            var R = T.transferSize,
              L = T.initiatorType;
            R && x0(L) && ((T = T.responseEnd), (f += R * (T < y ? 1 : (y - D) / (T - D))));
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
  var Zc = null,
    Kc = null;
  function $l(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function b0(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function S0(t, e) {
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
  function T0(t, e, n, a) {
    return ((n = $l(n).createElement(t)), (n[pe] = a), (n[ze] = e), be(n, t, e), ue(n), n);
  }
  function kc(t, e) {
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
  var Jc = null;
  function Hb() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === Jc ? !1 : ((Jc = t), !0)) : ((Jc = null), !1);
  }
  var Pc = typeof setTimeout == 'function' ? setTimeout : void 0,
    Yb = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    w0 = typeof Promise == 'function' ? Promise : void 0,
    E0 = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : Pc,
    qb =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof w0 < 'u'
          ? function (t) {
              return w0.resolve(null).then(t).catch(Gb);
            }
          : Pc;
  function Gb(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Aa(t) {
    return t === 'head';
  }
  function A0(t, e) {
    var n = e,
      a = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (a === 0) {
            (t.removeChild(s), nl(e));
            return;
          }
          a--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') a++;
        else if (n === 'html') af(t.ownerDocument.documentElement);
        else if (n === 'head') {
          ((n = t.ownerDocument.head), af(n));
          for (var u = n.firstChild; u;) {
            var f = u.nextSibling,
              y = u.nodeName;
            (u[pl] ||
              y === 'SCRIPT' ||
              y === 'STYLE' ||
              (y === 'LINK' && u.rel.toLowerCase() === 'stylesheet') ||
              n.removeChild(u),
              (u = f));
          }
        } else n === 'body' && af(t.ownerDocument.body);
      n = s;
    } while (n);
    nl(e);
  }
  function N0(t, e) {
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
  function C0(t, e, n) {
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
  function M0(t, e) {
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
  function Xb(t, e, n) {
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
  function Fc(t) {
    var e = t.getBoundingClientRect(),
      n = getComputedStyle(t);
    return Xb(e, n, t);
  }
  function Qb(t) {
    return t.documentElement.clientHeight;
  }
  function Zb(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function Kb(t, e, n, a, s, u, f, y, T) {
    var D = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var R = D.startViewTransition({
        update: function () {
          var N = D.defaultView,
            O = N.navigation && N.navigation.transition,
            K = D.fonts.status;
          a();
          var I = [];
          if (
            (K === 'loaded' && (Qb(D), D.fonts.status === 'loading' && I.push(D.fonts.ready)),
            (K = I.length),
            t !== null)
          )
            for (var dt = t.suspenseyImages, M = 0, w = 0; w < dt.length; w++) {
              var j = dt[w];
              if (!j.complete) {
                var U = j.getBoundingClientRect();
                if (0 < U.bottom && 0 < U.right && U.top < N.innerHeight && U.left < N.innerWidth) {
                  if (((M += P0(j)), M > Ku)) {
                    I.length = K;
                    break;
                  }
                  ((j = new Promise(Zb.bind(j))), I.push(j));
                }
              }
            }
          if (0 < I.length)
            return (
              (N = Promise.race([
                Promise.all(I),
                new Promise(function (P) {
                  return setTimeout(P, 500);
                }),
              ]).then(s, s)),
              (O ? Promise.allSettled([O.finished, N]) : N).then(u, u)
            );
          if ((s(), O)) return O.finished.then(u, u);
          u();
        },
        types: n,
      });
      D.__reactViewTransition = R;
      var L = [];
      return (
        R.ready.then(
          function () {
            for (
              var N = D.documentElement.getAnimations({ subtree: !0 }), O = 0;
              O < N.length;
              O++
            ) {
              var K = N[O],
                I = K.effect,
                dt = I.pseudoElement;
              if (dt != null && dt.startsWith('::view-transition')) {
                (L.push(K), (K = I.getKeyframes()));
                for (var M = (dt = void 0), w = !0, j = 0; j < K.length; j++) {
                  var U = K[j],
                    P = U.width;
                  if (dt === void 0) dt = P;
                  else if (dt !== P) {
                    w = !1;
                    break;
                  }
                  if (((P = U.height), M === void 0)) M = P;
                  else if (M !== P) {
                    w = !1;
                    break;
                  }
                  (delete U.width, delete U.height, U.transform === 'none' && delete U.transform);
                }
                w &&
                  dt !== void 0 &&
                  M !== void 0 &&
                  (I.setKeyframes(K),
                  (w = getComputedStyle(I.target, I.pseudoElement)),
                  w.width !== dt || w.height !== M) &&
                  ((w = K[0]),
                  (w.width = dt),
                  (w.height = M),
                  (w = K[K.length - 1]),
                  (w.width = dt),
                  (w.height = M),
                  I.setKeyframes(K));
              }
            }
            f();
          },
          function (N) {
            D.__reactViewTransition === R && (D.__reactViewTransition = null);
            try {
              if (typeof N == 'object' && N !== null)
                switch (N.name) {
                  case 'InvalidStateError':
                    (N.message ===
                      'View transition was skipped because document visibility state is hidden.' ||
                      N.message ===
                        'Skipping view transition because document visibility state has become hidden.' ||
                      N.message === 'Skipping view transition because viewport size changed.' ||
                      N.message === 'Transition was aborted because of invalid state') &&
                      (N = null);
                }
              N !== null && T(N);
            } finally {
              (a(), s(), f());
            }
          }
        ),
        R.finished.finally(function () {
          for (var N = 0; N < L.length; N++) L[N].cancel();
          (D.__reactViewTransition === R && (D.__reactViewTransition = null), y());
        }),
        R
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
  function D0(t) {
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
      if (O0(u, t, e, n) === -1) {
        var f = this,
          y = e;
        (n != null &&
          typeof n != 'boolean' &&
          n.once === !0 &&
          (y = function (T) {
            (f.removeEventListener(t, e, n),
              typeof e == 'function' ? e.call(this, T) : e.handleEvent(T));
          }),
          a !== null &&
            ((s = f.removeEventListener.bind(f, t, e, n)),
            a.addEventListener('abort', s, { once: !0 }),
            (s = a.removeEventListener.bind(a, 'abort', s))),
          (a = Fi(n)),
          u.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: y, cleanup: s }),
          p(this._fragmentFiber.child, !1, kb, t, y, a));
      }
      this._eventListeners = u;
    }
  };
  function kb(t, e, n, a) {
    return (z(t).addEventListener(e, n, a), !1);
  }
  $e.prototype.removeEventListener = function (t, e, n) {
    var a = this._eventListeners;
    if (a !== null && ((e = O0(a, t, e, n)), e !== -1)) {
      var s = a[e];
      n = s.attachedListener;
      var u = s.cleanup;
      ((s = Fi(s.optionsOrUseCapture)),
        p(this._fragmentFiber.child, !1, Jb, t, n, s),
        a.splice(e, 1),
        u !== null && u());
    }
  };
  function Jb(t, e, n, a) {
    return (z(t).removeEventListener(e, n, a), !1);
  }
  function Fi(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function j0(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function O0(t, e, n, a) {
    if (t.length === 0) return -1;
    a = j0(a);
    for (var s = 0; s < t.length; s++) {
      var u = t[s];
      if (u.type === e && u.listener === n && j0(u.optionsOrUseCapture) === a) return s;
    }
    return -1;
  }
  (($e.prototype.dispatchEvent = function (t) {
    var e = S(this._fragmentFiber);
    if (e === null) return !0;
    e = z(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var a = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.addEventListener(u.type, u.attachedListener, Fi(u.optionsOrUseCapture));
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((u = n[s]),
            a.removeEventListener(u.type, u.attachedListener, Fi(u.optionsOrUseCapture)));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    ($e.prototype.focus = function (t) {
      p(this._fragmentFiber.child, !0, R0, t, void 0, void 0);
    }));
  function R0(t, e) {
    return t.tag === 6 ? !1 : ((t = z(t)), s2(t, e));
  }
  $e.prototype.focusLast = function (t) {
    var e = [];
    p(this._fragmentFiber.child, !0, $c, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !R0(e[n], t); n--);
  };
  function $c(t, e) {
    return (e.push(t), !1);
  }
  $e.prototype.blur = function () {
    var t = S(this._fragmentFiber);
    t !== null &&
      ((t = z(t)),
      (t = $l(t).activeElement),
      t !== null && p(this._fragmentFiber.child, !1, Pb, t, void 0, void 0));
  };
  function Pb(t, e) {
    return t.tag === 6 ? !1 : ((t = z(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  $e.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      p(this._fragmentFiber.child, !1, Fb, t, void 0, void 0));
  };
  function Fb(t, e) {
    return (t.tag === 6 || ((t = z(t)), e.observe(t)), !1);
  }
  $e.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), p(this._fragmentFiber.child, !1, $b, t, void 0, void 0));
      for (var n = (e = 0); n < gn.length; n++) {
        var a = gn[n];
        a.fragmentInstance === this && a.observer === t ? t.unobserve(a.instance) : (gn[e++] = a);
      }
      gn.length = e;
    }
  };
  function $b(t, e) {
    return (t.tag === 6 || ((t = z(t)), e.unobserve(t)), !1);
  }
  var gn = [],
    Ic = !1;
  function Ib(t, e, n) {
    (gn.push({ fragmentInstance: t, observer: e, instance: n }),
      Ic ||
        ((Ic = !0),
        u2(function () {
          Ic = !1;
          var a = gn;
          gn = [];
          for (var s = 0; s < a.length; s++) {
            var u = a[s];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  $e.prototype.getClientRects = function () {
    var t = [];
    return (p(this._fragmentFiber.child, !1, Wb, t, void 0, void 0), t);
  };
  function Wb(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      (n.selectNodeContents(t), e.push.apply(e, n.getClientRects()));
    } else ((t = z(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  (($e.prototype.getRootNode = function (t) {
    var e = S(this._fragmentFiber);
    return e === null ? this : z(e).getRootNode(t);
  }),
    ($e.prototype.compareDocumentPosition = function (t) {
      var e = S(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var n = [];
      p(this._fragmentFiber.child, !1, $c, n, void 0, void 0);
      var a = z(e);
      if (n.length === 0) {
        if (((n = a), E(this._fragmentFiber))) {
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
              ((n = C(e)[1]),
              n === null
                ? (s = Node.DOCUMENT_POSITION_PRECEDING)
                : ((t = z(n).compareDocumentPosition(t)),
                  (s =
                    t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING
                      ? Node.DOCUMENT_POSITION_FOLLOWING
                      : Node.DOCUMENT_POSITION_PRECEDING))),
          (s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC)
        );
      }
      ((e = z(n[0])), (s = z(n[n.length - 1])));
      var u = E(this._fragmentFiber) ? e.parentElement : a;
      if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((a = u.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (u = u.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var f = e.compareDocumentPosition(t),
        y = s.compareDocumentPosition(t),
        T = f & Node.DOCUMENT_POSITION_CONTAINED_BY || y & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (y =
          a && u && f & Node.DOCUMENT_POSITION_FOLLOWING && y & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (a && e === t) || (u && s === t) || T || y
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!a && e === t) || (!u && s === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : f),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        t2(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function t2(t, e, n, a, s) {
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
          ((e = lt(n, u, k)),
          e === null ? (e = !1) : (p(e, !0, H, u, n), (u = V), (V = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === a) &&
            ((e = lt(a, u, k)),
            e === null ? (e = !1) : (p(e, !0, G, u, a), (u = V), (Y = V = null), (e = u !== null))),
          e)
        : !1;
  }
  function z0(t, e) {
    var n = t.ownerDocument.createRange();
    (n.selectNodeContents(t),
      (t = n.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
      ));
  }
  $e.prototype.scrollIntoView = function (t) {
    if (typeof t == 'object') throw Error(r(566));
    var e = [];
    p(this._fragmentFiber.child, !1, $c, e, void 0, void 0);
    var n = t !== !1;
    if (e.length === 0) {
      var a = C(this._fragmentFiber);
      if (((a = n ? a[1] || a[0] || S(this._fragmentFiber) : a[0] || a[1]), a === null)) return;
      if (a.tag === 6) {
        ((t = z(a)), z0(t, n));
        return;
      }
      if (((a = z(a)), a.nodeType !== 9)) {
        if (a.nodeType === 11) {
          ((n = 'host' in a ? a.host : null), n !== null && n.scrollIntoView(t));
          return;
        }
        a.scrollIntoView(t);
      }
    }
    for (a = n ? e.length - 1 : 0; a !== (n ? -1 : e.length);) {
      var s = e[a];
      (s.tag === 6 ? ((s = z(s)), z0(s, n)) : z(s).scrollIntoView(t), (a += n ? -1 : 1));
    }
  };
  function e2(t, e) {
    return ((t = z(t)), _0(t, e), !1);
  }
  function _0(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function V0(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.addEventListener(s.type, s.attachedListener, Fi(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          for (var f = 0, y = 0; y < gn.length; y++) {
            var T = gn[y];
            (T.fragmentInstance !== e || T.observer !== u || T.instance !== t) && (gn[f++] = T);
          }
          ((gn.length = f), u.observe(t));
        }),
      _0(t, e));
  }
  function n2(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.removeEventListener(s.type, s.attachedListener, Fi(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          typeof u.rootMargin == 'string' ? Ib(e, u, t) : u.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function Wc(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var n = e;
      switch (((e = e.nextSibling), n.nodeName)) {
        case 'HTML':
        case 'HEAD':
        case 'BODY':
          (Wc(n), _s(n));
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
  function a2(t, e, n, a) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (a) {
        if (!t[pl])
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
  function i2(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = on(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function U0(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !e) ||
        ((t = on(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function tf(t) {
    return t.data === '$?' || t.data === '$~';
  }
  function ef(t) {
    return t.data === '$!' || (t.data === '$?' && t.ownerDocument.readyState !== 'loading');
  }
  function l2(t, e) {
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
  var nf = null;
  function B0(t) {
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
  function L0(t) {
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
  function s2(t, e) {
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
  function u2(t) {
    E0(function () {
      E0(function (e) {
        return t(e);
      });
    });
  }
  function H0(t, e, n) {
    switch (((e = $l(n)), t)) {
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
  function Y0(t, e, n) {
    for (var a in n) {
      var s = n[a];
      n.hasOwnProperty(a) && s != null && _t(t, e, a, null, Ub, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === Tn && (t.onclick = null),
      _s(t));
  }
  function af(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    _s(t);
  }
  var rn = new Map(),
    q0 = new Set();
  function Il(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var ta = ot.d;
  ot.d = { f: o2, r: r2, D: c2, C: f2, L: d2, m: h2, X: p2, S: m2, M: y2 };
  function o2() {
    var t = ta.f(),
      e = Bu();
    return t || e;
  }
  function r2(t) {
    var e = pi(t);
    e !== null && e.tag === 5 && e.type === 'form' ? Xm(e) : ta.r(t);
  }
  var $i = typeof document > 'u' ? null : document;
  function G0(t, e, n) {
    var a = $i;
    if (a && typeof e == 'string' && e) {
      var s = tn(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        q0.has(s) ||
          (q0.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          a.querySelector(s) === null &&
            ((e = a.createElement('link')), be(e, 'link', t), ue(e), a.head.appendChild(e))));
    }
  }
  function c2(t) {
    (ta.D(t), G0('dns-prefetch', t, null));
  }
  function f2(t, e) {
    (ta.C(t, e), G0('preconnect', t, e));
  }
  function d2(t, e, n) {
    ta.L(t, e, n);
    var a = $i;
    if (a && t && e) {
      var s = 'link[rel="preload"][as="' + tn(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + tn(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + tn(n.imageSizes) + '"]'))
        : (s += '[href="' + tn(t) + '"]');
      var u = s;
      switch (e) {
        case 'style':
          u = Ii(t);
          break;
        case 'script':
          u = Wi(t);
      }
      if (!(
        rn.has(u) ||
        ((t = X(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        rn.set(u, t),
        a.querySelector(s) !== null ||
          (e === 'style' && a.querySelector(Wl(u))) ||
          (e === 'script' && a.querySelector(ts(u))))
      )) {
        var f = a.createElement('link');
        (be(f, 'link', t),
          e === 'style' &&
            ((f[zs] = !0),
            (f.onload = f.onerror =
              function () {
                eh(f);
              })),
          ue(f),
          a.head.appendChild(f));
      }
    }
  }
  function h2(t, e) {
    ta.m(t, e);
    var n = $i;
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
          u = Wi(t);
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
            if (n.querySelector(ts(u))) return;
        }
        ((a = n.createElement('link')), be(a, 'link', t), ue(a), n.head.appendChild(a));
      }
    }
  }
  function m2(t, e, n) {
    ta.S(t, e, n);
    var a = $i;
    if (a && t) {
      var s = yi(a).hoistableStyles,
        u = Ii(t);
      e = e || 'default';
      var f = s.get(u);
      if (!f) {
        var y = { loading: 0, preload: null };
        if ((f = a.querySelector(Wl(u)))) y.loading = 5;
        else {
          ((t = X({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = rn.get(u)) && lf(t, n));
          var T = (f = a.createElement('link'));
          (ue(T),
            be(T, 'link', t),
            (T._p = new Promise(function (D, R) {
              ((T.onload = D), (T.onerror = R));
            })),
            T.addEventListener('load', function () {
              y.loading |= 1;
            }),
            T.addEventListener('error', function () {
              y.loading |= 2;
            }),
            (y.loading |= 4),
            Qu(f, e, a));
        }
        ((f = { type: 'stylesheet', instance: f, count: 1, state: y }), s.set(u, f));
      }
    }
  }
  function p2(t, e) {
    ta.X(t, e);
    var n = $i;
    if (n && t) {
      var a = yi(n).hoistableScripts,
        s = Wi(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(ts(s))),
        u ||
          ((t = X({ src: t, async: !0 }, e)),
          (e = rn.get(s)) && sf(t, e),
          (u = n.createElement('script')),
          ue(u),
          be(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function y2(t, e) {
    ta.M(t, e);
    var n = $i;
    if (n && t) {
      var a = yi(n).hoistableScripts,
        s = Wi(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(ts(s))),
        u ||
          ((t = X({ src: t, async: !0, type: 'module' }, e)),
          (e = rn.get(s)) && sf(t, e),
          (u = n.createElement('script')),
          ue(u),
          be(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function X0(t, e, n, a) {
    var s = (s = Sn.current) ? Il(s) : null;
    if (!s) throw Error(r(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = Ii(n.href)),
            (e = yi(s).hoistableStyles),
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
          t = Ii(n.href);
          var u = yi(s).hoistableStyles,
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
              (u = s.querySelector(Wl(t)))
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
                  g2(s, t, u, f.state))),
            e && a === null)
          )
            throw Error(r(528, ''));
          return f;
        }
        if (e && a !== null) throw Error(r(529, ''));
        return null;
      case 'script':
        return (
          (e = n.async),
          (n = n.src),
          typeof n == 'string' && e && typeof e != 'function' && typeof e != 'symbol'
            ? ((n = Wi(n)),
              (e = yi(s).hoistableScripts),
              (a = e.get(n)),
              a || ((a = { type: 'script', instance: null, count: 0, state: null }), e.set(n, a)),
              a)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(r(444, t));
    }
  }
  function Ii(t) {
    return 'href="' + tn(t) + '"';
  }
  function Wl(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function Q0(t) {
    return X({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function g2(t, e, n, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[zs] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[zs] = !0),
        (e.onload = e.onerror = eh.bind(null, e)),
        be(e, 'link', n),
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
  function Wi(t) {
    return '[src="' + tn(t) + '"]';
  }
  function ts(t) {
    return 'script[async]' + t;
  }
  function Z0(t, e, n) {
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
            be(a, 'style', s),
            Qu(a, n.precedence, t),
            (e.instance = a)
          );
        case 'stylesheet':
          s = Ii(n.href);
          var u = t.querySelector(Wl(s));
          if (u) return ((e.state.loading |= 4), (e.instance = u), ue(u), u);
          ((a = Q0(n)),
            (s = rn.get(s)) && lf(a, s),
            (u = (t.ownerDocument || t).createElement('link')),
            ue(u));
          var f = u;
          return (
            (f._p = new Promise(function (y, T) {
              ((f.onload = y), (f.onerror = T));
            })),
            be(u, 'link', a),
            (e.state.loading |= 4),
            Qu(u, n.precedence, t),
            (e.instance = u)
          );
        case 'script':
          return (
            (u = Wi(n.src)),
            (s = t.querySelector(ts(u)))
              ? ((e.instance = s), ue(s), s)
              : ((a = n),
                (s = rn.get(u)) && ((a = X({}, n)), sf(a, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                ue(s),
                be(s, 'link', a),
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
      var y = a[f];
      if (y.dataset.precedence === e) u = y;
      else if (u !== s) break;
    }
    u
      ? u.parentNode.insertBefore(t, u.nextSibling)
      : ((e = n.nodeType === 9 ? n.head : n), e.insertBefore(t, e.firstChild));
  }
  function lf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function sf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var Zu = null;
  function K0(t, e, n) {
    if (Zu === null) {
      var a = new Map(),
        s = (Zu = new Map());
      s.set(n, a);
    } else ((s = Zu), (a = s.get(n)), a || ((a = new Map()), s.set(n, a)));
    if (a.has(t)) return a;
    for (a.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var u = n[s];
      if (
        !(u[pl] || u[pe] || (t === 'link' && u.getAttribute('rel') === 'stylesheet')) &&
        u.namespaceURI !== 'http://www.w3.org/2000/svg'
      ) {
        var f = u.getAttribute(e) || '';
        f = t + f;
        var y = a.get(f);
        y ? y.push(u) : a.set(f, [u]);
      }
    }
    return a;
  }
  function uf(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function v2(t, e, n) {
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
  function k0(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function J0(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function P0(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function F0(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += P0(e)), t.suspenseyImages.push(e)),
      (t = S2.bind(t)),
      e.decode().then(t, t));
  }
  function x2(t, e, n, a) {
    if (
      n.type === 'stylesheet' &&
      (typeof a.media != 'string' || matchMedia(a.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = Ii(a.href),
          u = e.querySelector(Wl(s));
        if (u) {
          ((e = u._p),
            e !== null &&
              typeof e == 'object' &&
              typeof e.then == 'function' &&
              (t.count++, (t = es.bind(t)), e.then(t, t)),
            (n.state.loading |= 4),
            (n.instance = u),
            ue(u));
          return;
        }
        ((u = e.ownerDocument || e),
          (a = Q0(a)),
          (s = rn.get(s)) && lf(a, s),
          (u = u.createElement('link')),
          ue(u));
        var f = u;
        ((f._p = new Promise(function (y, T) {
          ((f.onload = y), (f.onerror = T));
        })),
          be(u, 'link', a),
          (n.instance = u));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(n, e),
        (e = n.state.preload) &&
          (n.state.loading & 3) === 0 &&
          (t.count++,
          (n = es.bind(t)),
          e.addEventListener('load', n),
          e.addEventListener('error', n)));
    }
  }
  var Ku = 0;
  function b2(t, e) {
    return (
      t.stylesheets && t.count === 0 && Ju(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var a = setTimeout(function () {
              if ((t.stylesheets && Ju(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && Ku === 0 && (Ku = 62500 * Lb());
            var s = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && Ju(t, t.stylesheets), t.unsuspend))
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
  function $0(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) Ju(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function es() {
    (this.count--, $0(this));
  }
  function S2() {
    (this.imgCount--, $0(this));
  }
  var ku = null;
  function Ju(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (ku = new Map()), e.forEach(T2, t), (ku = null), es.call(t)));
  }
  function T2(t, e) {
    if (!(e.state.loading & 4)) {
      var n = ku.get(t);
      if (n) var a = n.get(null);
      else {
        ((n = new Map()), ku.set(t, n));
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
        (a = es.bind(this)),
        s.addEventListener('load', a),
        s.addEventListener('error', a),
        u
          ? u.parentNode.insertBefore(s, u.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(s, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var tl = {
    $$typeof: Ct,
    Provider: null,
    Consumer: null,
    _currentValue: de,
    _currentValue2: de,
    _threadCount: 0,
  };
  function w2(t, e, n, a, s, u, f, y, T) {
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
      (this.expirationTimes = Yo(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Yo(0)),
      (this.hiddenUpdates = Yo(null)),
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
  function I0(t, e, n, a, s, u, f, y, T, D, R, L) {
    return (
      (t = new w2(t, e, n, f, T, D, R, L, y)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = _e(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = Sr()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: a, isDehydrated: n, cache: e }),
      Ar(u),
      t
    );
  }
  function W0(t) {
    return t ? ((t = Ni), t) : Ni;
  }
  function ty(t, e, n, a, s, u) {
    ((s = W0(s)),
      a.context === null ? (a.context = s) : (a.pendingContext = s),
      (a = ha(e)),
      (a.payload = { element: n }),
      (u = u === void 0 ? null : u),
      u !== null && (a.callback = u),
      (n = ma(t, a, e)),
      n !== null && (Le(n, t, e), Rl(n, t, e)));
  }
  function ey(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function of(t, e) {
    (ey(t, e), (t = t.alternate) && ey(t, e));
  }
  function ny(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = qa(t, 67108864);
      (e !== null && Le(e, t, 67108864), of(t, 67108864));
    }
  }
  function ay(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Fe();
      e = qo(e);
      var n = qa(t, e);
      (n !== null && Le(n, t, e), of(t, e));
    }
  }
  var el = !0;
  function E2(t, e, n, a) {
    var s = tt.T;
    tt.T = null;
    var u = ot.p;
    try {
      ((ot.p = 2), rf(t, e, n, a));
    } finally {
      ((ot.p = u), (tt.T = s));
    }
  }
  function A2(t, e, n, a) {
    var s = tt.T;
    tt.T = null;
    var u = ot.p;
    try {
      ((ot.p = 8), rf(t, e, n, a));
    } finally {
      ((ot.p = u), (tt.T = s));
    }
  }
  function rf(t, e, n, a) {
    if (el) {
      var s = cf(a);
      if (s === null) (Xc(t, e, a, Pu, n), ly(t, a));
      else if (C2(s, t, e, n, a)) a.stopPropagation();
      else if ((ly(t, a), e & 4 && -1 < N2.indexOf(t))) {
        for (; s !== null;) {
          var u = pi(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var f = Ua(u.pendingLanes);
                  if (f !== 0) {
                    var y = u;
                    for (y.pendingLanes |= 2, y.entangledLanes |= 2; f;) {
                      var T = 1 << (31 - Xe(f));
                      ((y.entanglements[1] |= T), (f &= ~T));
                    }
                    (Rn(u), (Nt & 6) === 0 && ((_u = qe() + 500), Jl(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((y = qa(u, 2)), y !== null && Le(y, u, 2), Bu(), of(u, 2));
            }
          if (((u = cf(a)), u === null && Xc(t, e, a, Pu, n), u === s)) break;
          s = u;
        }
        s !== null && a.stopPropagation();
      } else Xc(t, e, a, null, n);
    }
  }
  function cf(t) {
    return ((t = Jo(t)), ff(t));
  }
  var Pu = null;
  function ff(t) {
    if (((Pu = null), (t = Ba(t)), t !== null)) {
      var e = h(t);
      if (e === null) t = null;
      else {
        var n = e.tag;
        if (n === 13) {
          if (((t = d(e)), t !== null)) return t;
          t = null;
        } else if (n === 31) {
          if (((t = m(e)), t !== null)) return t;
          t = null;
        } else if (n === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated)
            return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return ((Pu = t), null);
  }
  function iy(t) {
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
        switch (L1()) {
          case Xd:
            return 2;
          case Qd:
            return 8;
          case Ms:
          case H1:
            return 32;
          case Zd:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var df = !1,
    Na = null,
    Ca = null,
    Ma = null,
    ns = new Map(),
    as = new Map(),
    Da = [],
    N2 =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function ly(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        Na = null;
        break;
      case 'dragenter':
      case 'dragleave':
        Ca = null;
        break;
      case 'mouseover':
      case 'mouseout':
        Ma = null;
        break;
      case 'pointerover':
      case 'pointerout':
        ns.delete(e.pointerId);
        break;
      case 'gotpointercapture':
      case 'lostpointercapture':
        as.delete(e.pointerId);
    }
  }
  function is(t, e, n, a, s, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: a,
          nativeEvent: u,
          targetContainers: [s],
        }),
        e !== null && ((e = pi(e)), e !== null && ny(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function C2(t, e, n, a, s) {
    switch (e) {
      case 'focusin':
        return ((Na = is(Na, t, e, n, a, s)), !0);
      case 'dragenter':
        return ((Ca = is(Ca, t, e, n, a, s)), !0);
      case 'mouseover':
        return ((Ma = is(Ma, t, e, n, a, s)), !0);
      case 'pointerover':
        var u = s.pointerId;
        return (ns.set(u, is(ns.get(u) || null, t, e, n, a, s)), !0);
      case 'gotpointercapture':
        return ((u = s.pointerId), as.set(u, is(as.get(u) || null, t, e, n, a, s)), !0);
    }
    return !1;
  }
  function sy(t) {
    var e = Ba(t.target);
    if (e !== null) {
      var n = h(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = d(n)), e !== null)) {
            ((t.blockedOn = e),
              Id(t.priority, function () {
                ay(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = m(n)), e !== null)) {
            ((t.blockedOn = e),
              Id(t.priority, function () {
                ay(n);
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
  function Fu(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var n = cf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var a = new n.constructor(n.type, n);
        ((ko = a), n.target.dispatchEvent(a), (ko = null));
      } else return ((e = pi(n)), e !== null && ny(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function uy(t, e, n) {
    Fu(t) && n.delete(e);
  }
  function M2() {
    ((df = !1),
      Na !== null && Fu(Na) && (Na = null),
      Ca !== null && Fu(Ca) && (Ca = null),
      Ma !== null && Fu(Ma) && (Ma = null),
      ns.forEach(uy),
      as.forEach(uy));
  }
  function $u(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      df || ((df = !0), i.unstable_scheduleCallback(i.unstable_NormalPriority, M2)));
  }
  var Iu = null;
  function oy(t) {
    Iu !== t &&
      ((Iu = t),
      i.unstable_scheduleCallback(i.unstable_NormalPriority, function () {
        Iu === t && (Iu = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            a = t[e + 1],
            s = t[e + 2];
          if (typeof a != 'function') {
            if (ff(a || n) === null) continue;
            break;
          }
          var u = pi(n);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            Kr(u, { pending: !0, data: s, method: n.method, action: a }, a, s));
        }
      }));
  }
  function nl(t) {
    function e(T) {
      return $u(T, t);
    }
    (Na !== null && $u(Na, t),
      Ca !== null && $u(Ca, t),
      Ma !== null && $u(Ma, t),
      ns.forEach(e),
      as.forEach(e));
    for (var n = 0; n < Da.length; n++) {
      var a = Da[n];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < Da.length && ((n = Da[0]), n.blockedOn === null);)
      (sy(n), n.blockedOn === null && Da.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (a = 0; a < n.length; a += 3) {
        var s = n[a],
          u = n[a + 1],
          f = s[ze] || null;
        if (typeof u == 'function') f || oy(n);
        else if (f) {
          var y = null;
          if (u && u.hasAttribute('formAction')) {
            if (((s = u), (f = u[ze] || null))) y = f.formAction;
            else if (ff(s) !== null) continue;
          } else y = f.action;
          (typeof y == 'function' ? (n[a + 1] = y) : (n.splice(a, 3), (a -= 3)), oy(n));
        }
      }
  }
  function ry() {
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
  function hf(t) {
    this._internalRoot = t;
  }
  ((Wu.prototype.render = hf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(r(409));
      var n = e.current,
        a = Fe();
      ty(n, a, t, e, null, null);
    }),
    (Wu.prototype.unmount = hf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (ty(t.current, 2, null, t, null, null), Bu(), (e[mi] = null));
        }
      }));
  function Wu(t) {
    this._internalRoot = t;
  }
  Wu.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = $d();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Da.length && e !== 0 && e < Da[n].priority; n++);
      (Da.splice(n, 0, t), n === 0 && sy(t));
    }
  };
  var cy = l.version;
  if (cy !== '19.3.1') throw Error(r(527, cy, '19.3.1'));
  ot.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(r(188))
        : ((t = Object.keys(t).join(',')), Error(r(268, t)));
    return ((t = g(e)), (t = t !== null ? v(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var D2 = {
    bundleType: 0,
    version: '19.3.1',
    rendererPackageName: 'react-dom',
    currentDispatcherRef: tt,
    reconcilerVersion: '19.3.1',
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < 'u') {
    var to = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!to.isDisabled && to.supportsFiber)
      try {
        ((dl = to.inject(D2)), (Ge = to));
      } catch {}
  }
  return (
    (ss.createRoot = function (t, e) {
      if (!c(t)) throw Error(r(299));
      var n = !1,
        a = '',
        s = Wm,
        u = tp,
        f = ep;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (f = e.onRecoverableError)),
        (e = I0(t, 1, !1, null, null, n, a, null, s, u, f, ry)),
        (t[mi] = e.current),
        Gc(t),
        new hf(e)
      );
    }),
    (ss.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(r(299));
      var a = !1,
        s = '',
        u = Wm,
        f = tp,
        y = ep,
        T = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (a = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (u = n.onUncaughtError),
          n.onCaughtError !== void 0 && (f = n.onCaughtError),
          n.onRecoverableError !== void 0 && (y = n.onRecoverableError),
          n.formState !== void 0 && (T = n.formState)),
        (e = I0(t, 1, !0, e, n ?? null, a, s, T, u, f, y, ry)),
        (e.context = W0(null)),
        (n = e.current),
        (a = Fe()),
        (a = qo(a)),
        (s = ha(a)),
        (s.callback = null),
        ma(n, s, a),
        (n = a),
        (e.current.lanes = n),
        ml(e, n),
        Rn(e),
        (t[mi] = e.current),
        Gc(t),
        new Wu(e)
      );
    }),
    (ss.version = '19.3.1'),
    ss
  );
}
var by;
function H2() {
  if (by) return yf.exports;
  by = 1;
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
  return (i(), (yf.exports = L2()), yf.exports);
}
var Y2 = H2();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const q2 = (i) => i.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  Zg = (...i) =>
    i
      .filter((l, o, r) => !!l && l.trim() !== '' && r.indexOf(l) === o)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var G2 = {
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
 */ const X2 = B.forwardRef(
  (
    {
      color: i = 'currentColor',
      size: l = 24,
      strokeWidth: o = 2,
      absoluteStrokeWidth: r,
      className: c = '',
      children: h,
      iconNode: d,
      ...m
    },
    x
  ) =>
    B.createElement(
      'svg',
      {
        ref: x,
        ...G2,
        width: l,
        height: l,
        stroke: i,
        strokeWidth: r ? (Number(o) * 24) / Number(l) : o,
        className: Zg('lucide', c),
        ...m,
      },
      [...d.map(([g, v]) => B.createElement(g, v)), ...(Array.isArray(h) ? h : [h])]
    )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const jt = (i, l) => {
  const o = B.forwardRef(({ className: r, ...c }, h) =>
    B.createElement(X2, { ref: h, iconNode: l, className: Zg(`lucide-${q2(i)}`, r), ...c })
  );
  return ((o.displayName = `${i}`), o);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Q2 = jt('Bell', [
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
 */ const Kg = jt('Cast', [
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
 */ const Z2 = jt('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const kg = jt('CircleCheck', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const K2 = jt('Copy', [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const bf = jt('Disc3', [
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
 */ const k2 = jt('Download', [
  ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ['polyline', { points: '7 10 12 15 17 10', key: '2ggqvy' }],
  ['line', { x1: '12', x2: '12', y1: '15', y2: '3', key: '1vk2je' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const J2 = jt('FolderOpen', [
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
 */ const P2 = jt('HardDriveDownload', [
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
 */ const Sy = jt('House', [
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
 */ const F2 = jt('KeyRound', [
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
 */ const Ty = jt('Library', [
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
 */ const eo = jt('LoaderCircle', [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const $2 = jt('LogOut', [
  ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ['polyline', { points: '16 17 21 12 16 7', key: '1gabdz' }],
  ['line', { x1: '21', x2: '9', y1: '12', y2: '12', key: '1uyos4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const I2 = jt('Maximize2', [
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
 */ const fd = jt('Pause', [
  ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1', key: 'zuxfzm' }],
  ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1', key: '1okwgv' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Ts = jt('Play', [['polygon', { points: '6 3 20 12 6 21 6 3', key: '1oa8hb' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const dd = jt('QrCode', [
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
 */ const W2 = jt('RefreshCw', [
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
 */ const wy = jt('Search', [
  ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ['path', { d: 'm21 21-4.3-4.3', key: '1qie3q' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const tS = jt('ShieldCheck', [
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
 */ const hd = jt('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const md = jt('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Jg = jt('Sparkles', [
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
 */ const Mo = jt('Store', [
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
 */ const eS = jt('TriangleAlert', [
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
 */ const pd = jt('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const nS = jt('UserCheck', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['polyline', { points: '16 11 18 13 22 9', key: '1pwet4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Bf = jt('Users', [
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
 */ const gs = jt('X', [
    ['path', { d: 'M18 6 6 18', key: '1bl5f8' }],
    ['path', { d: 'm6 6 12 12', key: 'd8bk6v' }],
  ]),
  yd = B.createContext({});
function di(i) {
  const l = B.useRef(null);
  return (l.current === null && (l.current = i()), l.current);
}
const aS = typeof window < 'u',
  Do = aS ? B.useLayoutEffect : B.useEffect,
  jo = B.createContext(null);
function gd(i, l) {
  i.indexOf(l) === -1 && i.push(l);
}
function go(i, l) {
  const o = i.indexOf(l);
  o > -1 && i.splice(o, 1);
}
function iS([...i], l, o) {
  const r = l < 0 ? i.length + l : l;
  if (r >= 0 && r < i.length) {
    const c = o < 0 ? i.length + o : o,
      [h] = i.splice(l, 1);
    i.splice(c, 0, h);
  }
  return i;
}
const Un = (i, l, o) => (o > l ? l : o < i ? i : o);
let Oo = () => {};
const _a = {},
  Pg = (i) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(i),
  Fg = (i) => typeof i == 'object' && i !== null,
  $g = (i) => /^0[^.\s]+$/u.test(i);
function Ig(i) {
  let l;
  return () => (l === void 0 && (l = i()), l);
}
const fn = (i) => i,
  ws = (...i) => i.reduce((l, o) => (r) => o(l(r))),
  vs = (i, l, o) => {
    const r = l - i;
    return r ? (o - i) / r : 1;
  };
class vd {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (gd(this.subscriptions, l), () => go(this.subscriptions, l));
  }
  notify(l, o, r) {
    const c = this.subscriptions.length;
    if (c)
      if (c === 1) this.subscriptions[0](l, o, r);
      else
        for (let h = 0; h < c; h++) {
          const d = this.subscriptions[h];
          d && d(l, o, r);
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
  Wg = (i, l) => (l ? i * (1e3 / l) : 0),
  tv = (i, l, o) => (((1 - 3 * o + 3 * l) * i + (3 * o - 6 * l)) * i + 3 * l) * i,
  lS = 1e-7,
  sS = 12;
function uS(i, l, o, r, c) {
  let h,
    d,
    m = 0;
  do ((d = l + (o - l) / 2), (h = tv(d, r, c) - i), h > 0 ? (o = d) : (l = d));
  while (Math.abs(h) > lS && ++m < sS);
  return d;
}
function Es(i, l, o, r) {
  if (i === l && o === r) return fn;
  const c = (h) => uS(h, 0, 1, i, o);
  return (h) => (h === 0 || h === 1 ? h : tv(c(h), l, r));
}
const ev = (i) => (l) => (l <= 0.5 ? i(2 * l) / 2 : (2 - i(2 * (1 - l))) / 2),
  nv = (i) => (l) => 1 - i(1 - l),
  av = Es(0.33, 1.53, 0.69, 0.99),
  xd = nv(av),
  iv = ev(xd),
  lv = (i) => (i >= 1 ? 1 : (i *= 2) < 1 ? 0.5 * xd(i) : 0.5 * (2 - Math.pow(2, -10 * (i - 1)))),
  bd = (i) => 1 - Math.sin(Math.acos(i)),
  sv = nv(bd),
  uv = ev(bd),
  oS = Es(0.42, 0, 1, 1),
  rS = Es(0, 0, 0.58, 1),
  ov = Es(0.42, 0, 0.58, 1),
  cS = (i) => Array.isArray(i) && typeof i[0] != 'number',
  rv = (i) => Array.isArray(i) && typeof i[0] == 'number',
  fS = {
    linear: fn,
    easeIn: oS,
    easeInOut: ov,
    easeOut: rS,
    circIn: bd,
    circInOut: uv,
    circOut: sv,
    backIn: xd,
    backInOut: iv,
    backOut: av,
    anticipate: lv,
  },
  dS = (i) => typeof i == 'string',
  Ey = (i) => {
    if (rv(i)) {
      Oo(i.length === 4);
      const [l, o, r, c] = i;
      return Es(l, o, r, c);
    } else if (dS(i)) return fS[i];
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
function hS(i) {
  let l = new Set(),
    o = new Set(),
    r = !1,
    c = !1;
  const h = new WeakSet();
  let d = { delta: 0, timestamp: 0, isProcessing: !1 };
  function m(g) {
    (h.has(g) && (x.schedule(g), i()), g(d));
  }
  const x = {
    schedule: (g, v = !1, p = !1) => {
      const E = p && r ? l : o;
      return (v && h.add(g), E.add(g), g);
    },
    cancel: (g) => {
      (o.delete(g), h.delete(g));
    },
    process: (g) => {
      if (((d = g), r)) {
        c = !0;
        return;
      }
      r = !0;
      const v = l;
      ((l = o), (o = v), l.forEach(m), l.clear(), (r = !1), c && ((c = !1), x.process(g)));
    },
  };
  return x;
}
const mS = 40;
function cv(i, l) {
  let o = !1,
    r = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    h = () => (o = !0),
    d = no.reduce((H, G) => ((H[G] = hS(h)), H), {}),
    {
      setup: m,
      read: x,
      resolveKeyframes: g,
      preUpdate: v,
      update: p,
      preRender: S,
      render: E,
      postRender: C,
    } = d,
    _ = () => {
      const H = _a.useManualTiming,
        G = H ? c.timestamp : performance.now();
      ((o = !1),
        H || (c.delta = r ? 1e3 / 60 : Math.max(Math.min(G - c.timestamp, mS), 1)),
        (c.timestamp = G),
        (c.isProcessing = !0),
        m.process(c),
        x.process(c),
        g.process(c),
        v.process(c),
        p.process(c),
        S.process(c),
        E.process(c),
        C.process(c),
        (c.isProcessing = !1),
        o && l && ((r = !1), i(_)));
    },
    z = () => {
      ((o = !0), (r = !0), c.isProcessing || i(_));
    };
  return {
    schedule: no.reduce((H, G) => {
      const k = d[G];
      return ((H[G] = (lt, X = !1, Q = !1) => (o || z(), k.schedule(lt, X, Q))), H);
    }, {}),
    cancel: (H) => {
      for (let G = 0; G < no.length; G++) d[no[G]].cancel(H);
    },
    state: c,
    steps: d,
  };
}
const {
  schedule: Lt,
  cancel: na,
  state: Te,
  steps: Sf,
} = cv(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : fn, !0);
let oo;
function pS() {
  oo = void 0;
}
const je = {
    now: () => (
      oo === void 0 &&
        je.set(Te.isProcessing || _a.useManualTiming ? Te.timestamp : performance.now()),
      oo
    ),
    set: (i) => {
      ((oo = i), queueMicrotask(pS));
    },
  },
  fv = (i) => (l) => typeof l == 'string' && l.startsWith(i),
  dv = fv('--'),
  yS = fv('var(--'),
  Sd = (i) => (yS(i) ? gS.test(i.split('/*')[0].trim()) : !1),
  gS = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Ay(i) {
  return typeof i != 'string' ? !1 : i.split('/*')[0].includes('var(--');
}
const ol = { test: (i) => typeof i == 'number', parse: parseFloat, transform: (i) => i },
  xs = { ...ol, transform: (i) => Un(0, 1, i) },
  ao = { ...ol, default: 1 },
  cs = (i) => Math.round(i * 1e5) / 1e5,
  Td = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function vS(i) {
  return i == null;
}
const xS =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  wd = (i, l) => (o) =>
    !!(
      (typeof o == 'string' && xS.test(o) && o.startsWith(i)) ||
      (l && !vS(o) && Object.prototype.hasOwnProperty.call(o, l))
    ),
  hv = (i, l, o) => (r) => {
    if (typeof r != 'string') return r;
    const [c, h, d, m] = r.match(Td);
    return {
      [i]: parseFloat(c),
      [l]: parseFloat(h),
      [o]: parseFloat(d),
      alpha: m !== void 0 ? parseFloat(m) : 1,
    };
  },
  bS = (i) => Un(0, 255, i),
  Tf = { ...ol, transform: (i) => Math.round(bS(i)) },
  ui = {
    test: wd('rgb', 'red'),
    parse: hv('red', 'green', 'blue'),
    transform: ({ red: i, green: l, blue: o, alpha: r = 1 }) =>
      'rgba(' +
      Tf.transform(i) +
      ', ' +
      Tf.transform(l) +
      ', ' +
      Tf.transform(o) +
      ', ' +
      cs(xs.transform(r)) +
      ')',
  };
function SS(i) {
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
const Lf = { test: wd('#'), parse: SS, transform: ui.transform },
  As = (i) => ({
    test: (l) => typeof l == 'string' && l.endsWith(i) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${i}`,
  }),
  ea = As('deg'),
  Vn = As('%'),
  W = As('px'),
  TS = As('vh'),
  wS = As('vw'),
  Ny = { ...Vn, parse: (i) => Vn.parse(i) / 100, transform: (i) => Vn.transform(i * 100) },
  il = {
    test: wd('hsl', 'hue'),
    parse: hv('hue', 'saturation', 'lightness'),
    transform: ({ hue: i, saturation: l, lightness: o, alpha: r = 1 }) =>
      'hsla(' +
      Math.round(i) +
      ', ' +
      Vn.transform(cs(l)) +
      ', ' +
      Vn.transform(cs(o)) +
      ', ' +
      cs(xs.transform(r)) +
      ')',
  },
  ae = {
    test: (i) => ui.test(i) || Lf.test(i) || il.test(i),
    parse: (i) => (ui.test(i) ? ui.parse(i) : il.test(i) ? il.parse(i) : Lf.parse(i)),
    transform: (i) =>
      typeof i == 'string' ? i : i.hasOwnProperty('red') ? ui.transform(i) : il.transform(i),
    getAnimatableNone: (i) => {
      const l = ae.parse(i);
      return ((l.alpha = 0), ae.transform(l));
    },
  },
  ES =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function AS(i) {
  var l, o;
  return (
    isNaN(i) &&
    typeof i == 'string' &&
    (((l = i.match(Td)) == null ? void 0 : l.length) || 0) +
      (((o = i.match(ES)) == null ? void 0 : o.length) || 0) >
      0
  );
}
const mv = 'number',
  pv = 'color',
  NS = 'var',
  CS = 'var(',
  Cy = '${}',
  MS =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ul(i) {
  const l = i.toString(),
    o = [],
    r = { color: [], number: [], var: [] },
    c = [];
  let h = 0;
  const m = l
    .replace(
      MS,
      (x) => (
        ae.test(x)
          ? (r.color.push(h), c.push(pv), o.push(ae.parse(x)))
          : x.startsWith(CS)
            ? (r.var.push(h), c.push(NS), o.push(x))
            : (r.number.push(h), c.push(mv), o.push(parseFloat(x))),
        ++h,
        Cy
      )
    )
    .split(Cy);
  return { values: o, split: m, indexes: r, types: c };
}
function DS(i) {
  return ul(i).values;
}
function yv({ split: i, types: l }) {
  const o = i.length;
  return (r) => {
    let c = '';
    for (let h = 0; h < o; h++)
      if (((c += i[h]), r[h] !== void 0)) {
        const d = l[h];
        d === mv ? (c += cs(r[h])) : d === pv ? (c += ae.transform(r[h])) : (c += r[h]);
      }
    return c;
  };
}
function jS(i) {
  return yv(ul(i));
}
const OS = (i) => (typeof i == 'number' ? 0 : ae.test(i) ? ae.getAnimatableNone(i) : i),
  RS = (i, l) => (typeof i == 'number' ? (l != null && l.trim().endsWith('/') ? i : 0) : OS(i));
function zS(i) {
  const l = ul(i);
  return yv(l)(l.values.map((r, c) => RS(r, l.split[c])));
}
const bn = { test: AS, parse: DS, createTransformer: jS, getAnimatableNone: zS };
function wf(i, l, o) {
  return (
    o < 0 && (o += 1),
    o > 1 && (o -= 1),
    o < 1 / 6 ? i + (l - i) * 6 * o : o < 1 / 2 ? l : o < 2 / 3 ? i + (l - i) * (2 / 3 - o) * 6 : i
  );
}
function _S({ hue: i, saturation: l, lightness: o, alpha: r }) {
  ((i /= 360), (l /= 100), (o /= 100));
  let c = 0,
    h = 0,
    d = 0;
  if (!l) c = h = d = o;
  else {
    const m = o < 0.5 ? o * (1 + l) : o + l - o * l,
      x = 2 * o - m;
    ((c = wf(x, m, i + 1 / 3)), (h = wf(x, m, i)), (d = wf(x, m, i - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(h * 255),
    blue: Math.round(d * 255),
    alpha: r,
  };
}
function vo(i, l) {
  return (o) => (o > 0 ? l : i);
}
const Bt = (i, l, o) => i + (l - i) * o,
  Ef = (i, l, o) => {
    const r = i * i,
      c = o * (l * l - r) + r;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  VS = [Lf, ui, il],
  US = (i) => VS.find((l) => l.test(i));
function My(i) {
  const l = US(i);
  if (!l) return !1;
  let o = l.parse(i);
  return (l === il && (o = _S(o)), o);
}
const Dy = (i, l) => {
    const o = My(i),
      r = My(l);
    if (!o || !r) return vo(i, l);
    const c = { ...o };
    return (h) => (
      (c.red = Ef(o.red, r.red, h)),
      (c.green = Ef(o.green, r.green, h)),
      (c.blue = Ef(o.blue, r.blue, h)),
      (c.alpha = Bt(o.alpha, r.alpha, h)),
      ui.transform(c)
    );
  },
  Hf = new Set(['none', 'hidden']);
function BS(i, l) {
  return Hf.has(i) ? (o) => (o <= 0 ? i : l) : (o) => (o >= 1 ? l : i);
}
function LS(i, l) {
  return (o) => Bt(i, l, o);
}
function Ed(i) {
  return typeof i == 'number'
    ? LS
    : typeof i == 'string'
      ? Sd(i)
        ? vo
        : ae.test(i)
          ? Dy
          : qS
      : Array.isArray(i)
        ? gv
        : typeof i == 'object'
          ? ae.test(i)
            ? Dy
            : HS
          : vo;
}
function gv(i, l) {
  const o = [...i],
    r = o.length,
    c = i.map((h, d) => Ed(h)(h, l[d]));
  return (h) => {
    for (let d = 0; d < r; d++) o[d] = c[d](h);
    return o;
  };
}
function HS(i, l) {
  const o = { ...i, ...l },
    r = {};
  for (const c in o) i[c] !== void 0 && l[c] !== void 0 && (r[c] = Ed(i[c])(i[c], l[c]));
  return (c) => {
    for (const h in r) o[h] = r[h](c);
    return o;
  };
}
function YS(i, l) {
  const o = [],
    r = { color: 0, var: 0, number: 0 };
  for (let c = 0; c < l.values.length; c++) {
    const h = l.types[c],
      d = i.indexes[h][r[h]],
      m = i.values[d] ?? 0;
    ((o[c] = m), r[h]++);
  }
  return o;
}
const qS = (i, l) => {
  const o = bn.createTransformer(l),
    r = ul(i),
    c = ul(l);
  return r.indexes.var.length === c.indexes.var.length &&
    r.indexes.color.length === c.indexes.color.length &&
    r.indexes.number.length >= c.indexes.number.length
    ? (Hf.has(i) && !c.values.length) || (Hf.has(l) && !r.values.length)
      ? BS(i, l)
      : ws(gv(YS(r, c), c.values), o)
    : vo(i, l);
};
function vv(i, l, o) {
  return typeof i == 'number' && typeof l == 'number' && typeof o == 'number'
    ? Bt(i, l, o)
    : Ed(i)(i, l);
}
const GS = (i) => {
    const l = ({ timestamp: o }) => i(o);
    return {
      start: (o = !0) => Lt.update(l, o),
      stop: () => na(l),
      now: () => (Te.isProcessing ? Te.timestamp : je.now()),
    };
  },
  xv = (i, l, o = 10) => {
    let r = '';
    const c = Math.max(Math.round(l / o), 2);
    for (let h = 0; h < c; h++) r += Math.round(i(h / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${r.substring(0, r.length - 2)})`;
  },
  xo = 2e4;
function Ad(i) {
  let l = 0;
  const o = 50;
  let r = i.next(l);
  for (; !r.done && l < xo;) ((l += o), (r = i.next(l)));
  return l >= xo ? 1 / 0 : l;
}
function XS(i, l = 100, o) {
  const r = o({ ...i, keyframes: [0, l] }),
    c = Math.min(Ad(r), xo);
  return { type: 'keyframes', ease: (h) => r.next(c * h).value / l, duration: cn(c) };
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
function Yf(i, l) {
  return i * Math.sqrt(1 - l * l);
}
const QS = 12;
function ZS(i, l, o) {
  let r = o;
  for (let c = 1; c < QS; c++) r = r - i(r) / l(r);
  return r;
}
const Af = 0.001;
function KS({
  duration: i = Kt.duration,
  bounce: l = Kt.bounce,
  velocity: o = Kt.velocity,
  mass: r = Kt.mass,
}) {
  let c,
    h,
    d = 1 - l;
  ((d = Un(Kt.minDamping, Kt.maxDamping, d)),
    (i = Un(Kt.minDuration, Kt.maxDuration, cn(i))),
    d < 1
      ? ((c = (g) => {
          const v = g * d,
            p = v * i,
            S = v - o,
            E = Yf(g, d),
            C = Math.exp(-p);
          return Af - (S / E) * C;
        }),
        (h = (g) => {
          const p = g * d * i,
            S = p * o + o,
            E = Math.pow(d, 2) * Math.pow(g, 2) * i,
            C = Math.exp(-p),
            _ = Yf(Math.pow(g, 2), d);
          return ((-c(g) + Af > 0 ? -1 : 1) * ((S - E) * C)) / _;
        }))
      : ((c = (g) => {
          const v = Math.exp(-g * i),
            p = (g - o) * i + 1;
          return -Af + v * p;
        }),
        (h = (g) => {
          const v = Math.exp(-g * i),
            p = (o - g) * (i * i);
          return v * p;
        })));
  const m = 5 / i,
    x = ZS(c, h, m);
  if (((i = Ie(i)), isNaN(x))) return { stiffness: Kt.stiffness, damping: Kt.damping, duration: i };
  {
    const g = Math.pow(x, 2) * r;
    return { stiffness: g, damping: d * 2 * Math.sqrt(r * g), duration: i };
  }
}
const kS = ['duration', 'bounce'],
  JS = ['stiffness', 'damping', 'mass'];
function jy(i, l) {
  return l.some((o) => i[o] !== void 0);
}
function PS(i) {
  let l = {
    velocity: Kt.velocity,
    stiffness: Kt.stiffness,
    damping: Kt.damping,
    mass: Kt.mass,
    isResolvedFromDuration: !1,
    ...i,
  };
  if (!jy(i, JS) && jy(i, kS))
    if (((l.velocity = 0), i.visualDuration)) {
      const o = i.visualDuration,
        r = (2 * Math.PI) / (o * 1.2),
        c = r * r,
        h = 2 * Un(0.05, 1, 1 - (i.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: Kt.mass, stiffness: c, damping: h };
    } else {
      const o = KS({ ...i, velocity: 0 });
      ((l = { ...l, ...o, mass: Kt.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function bo(i = Kt.visualDuration, l = Kt.bounce) {
  const o = typeof i != 'object' ? { visualDuration: i, keyframes: [0, 1], bounce: l } : i;
  let { restSpeed: r, restDelta: c } = o;
  const h = o.keyframes[0],
    d = o.keyframes[o.keyframes.length - 1],
    m = { done: !1, value: h },
    {
      stiffness: x,
      damping: g,
      mass: v,
      duration: p,
      velocity: S,
      isResolvedFromDuration: E,
    } = PS({ ...o, velocity: -cn(o.velocity || 0) }),
    C = S || 0,
    _ = g / (2 * Math.sqrt(x * v)),
    z = d - h,
    V = cn(Math.sqrt(x / v)),
    Y = Math.abs(z) < 5;
  (r || (r = Y ? Kt.restSpeed.granular : Kt.restSpeed.default),
    c || (c = Y ? Kt.restDelta.granular : Kt.restDelta.default));
  let H, G, k, lt, X, Q;
  if (_ < 1)
    ((k = Yf(V, _)),
      (lt = (C + _ * V * z) / k),
      (H = (J) => {
        const mt = Math.exp(-_ * V * J);
        return d - mt * (lt * Math.sin(k * J) + z * Math.cos(k * J));
      }),
      (X = _ * V * lt + z * k),
      (Q = _ * V * z - lt * k),
      (G = (J) => Math.exp(-_ * V * J) * (X * Math.sin(k * J) + Q * Math.cos(k * J))));
  else if (_ === 1) {
    H = (mt) => d - Math.exp(-V * mt) * (z + (C + V * z) * mt);
    const J = C + V * z;
    G = (mt) => Math.exp(-V * mt) * (V * J * mt - C);
  } else {
    const J = V * Math.sqrt(_ * _ - 1);
    H = ($t) => {
      const Ct = Math.exp(-_ * V * $t),
        Z = Math.min(J * $t, 300);
      return d - (Ct * ((C + _ * V * z) * Math.sinh(Z) + J * z * Math.cosh(Z))) / J;
    };
    const mt = (C + _ * V * z) / J,
      xt = _ * V * mt - z * J,
      Ft = _ * V * z - mt * J;
    G = ($t) => {
      const Ct = Math.exp(-_ * V * $t),
        Z = Math.min(J * $t, 300);
      return Ct * (xt * Math.sinh(Z) + Ft * Math.cosh(Z));
    };
  }
  const it = {
    calculatedDuration: (E && p) || null,
    velocity: (J) => Ie(G(J)),
    next: (J) => {
      if (!E && _ < 1) {
        const xt = Math.exp(-_ * V * J),
          Ft = Math.sin(k * J),
          $t = Math.cos(k * J),
          Ct = d - xt * (lt * Ft + z * $t),
          Z = Ie(xt * (X * Ft + Q * $t));
        return (
          (m.done = Math.abs(Z) <= r && Math.abs(d - Ct) <= c),
          (m.value = m.done ? d : Ct),
          m
        );
      }
      const mt = H(J);
      if (E) m.done = J >= p;
      else {
        const xt = Ie(G(J));
        m.done = Math.abs(xt) <= r && Math.abs(d - mt) <= c;
      }
      return ((m.value = m.done ? d : mt), m);
    },
    toString: () => {
      const J = Math.min(Ad(it), xo),
        mt = xv((xt) => it.next(J * xt).value, J, 30);
      return J + 'ms ' + mt;
    },
    toTransition: () => {},
  };
  return it;
}
bo.applyToOptions = (i) => {
  const l = XS(i, 100, bo);
  return ((i.ease = l.ease), (i.duration = Ie(l.duration)), (i.type = 'keyframes'), i);
};
const FS = 5;
function bv(i, l, o) {
  const r = Math.max(l - FS, 0);
  return Wg(o - i(r), l - r);
}
function qf({
  keyframes: i,
  velocity: l = 0,
  power: o = 0.8,
  timeConstant: r = 325,
  bounceDamping: c = 10,
  bounceStiffness: h = 500,
  modifyTarget: d,
  min: m,
  max: x,
  restDelta: g = 0.5,
  restSpeed: v,
}) {
  const p = i[0],
    S = { done: !1, value: p },
    E = (Q) => (m !== void 0 && Q < m) || (x !== void 0 && Q > x),
    C = (Q) => (m === void 0 ? x : x === void 0 || Math.abs(m - Q) < Math.abs(x - Q) ? m : x);
  let _ = o * l;
  const z = p + _,
    V = d === void 0 ? z : d(z);
  V !== z && (_ = V - p);
  const Y = (Q) => -_ * Math.exp(-Q / r),
    H = (Q) => V + Y(Q),
    G = (Q) => {
      const it = Y(Q),
        J = H(Q);
      ((S.done = Math.abs(it) <= g), (S.value = S.done ? V : J));
    };
  let k, lt;
  const X = (Q) => {
    E(S.value) &&
      ((k = Q),
      (lt = bo({
        keyframes: [S.value, C(S.value)],
        velocity: bv(H, Q, S.value),
        damping: c,
        stiffness: h,
        restDelta: g,
        restSpeed: v,
      })));
  };
  return (
    X(0),
    {
      calculatedDuration: null,
      next: (Q) => {
        let it = !1;
        return (
          !lt && k === void 0 && ((it = !0), G(Q), X(Q)),
          k !== void 0 && Q >= k ? lt.next(Q - k) : (!it && G(Q), S)
        );
      },
    }
  );
}
function $S(i, l, o) {
  const r = [],
    c = o || _a.mix || vv,
    h = i.length - 1;
  for (let d = 0; d < h; d++) {
    let m = c(i[d], i[d + 1]);
    if (l) {
      const x = Array.isArray(l) ? l[d] || fn : l;
      m = ws(x, m);
    }
    r.push(m);
  }
  return r;
}
function Sv(i, l, { clamp: o = !0, ease: r, mixer: c } = {}) {
  const h = i.length;
  if ((Oo(h === l.length), h === 1)) return () => l[0];
  if (h === 2 && l[0] === l[1]) return () => l[1];
  const d = i[0] === i[1];
  i[0] > i[h - 1] && ((i = [...i].reverse()), (l = [...l].reverse()));
  const m = $S(l, r, c),
    x = m.length,
    g = (v) => {
      if (d && v < i[0]) return l[0];
      let p = 0;
      if (x > 1) for (; p < i.length - 2 && !(v < i[p + 1]); p++);
      const S = vs(i[p], i[p + 1], v);
      return m[p](S);
    };
  return o ? (v) => g(Un(i[0], i[h - 1], v)) : g;
}
function IS(i, l) {
  const o = i[i.length - 1];
  for (let r = 1; r <= l; r++) {
    const c = vs(0, l, r);
    i.push(Bt(o, 1, c));
  }
}
function WS(i) {
  const l = [0];
  return (IS(l, i.length - 1), l);
}
function tT(i, l) {
  return i.map((o) => o * l);
}
function eT(i, l) {
  return i.map(() => l || ov).splice(0, i.length - 1);
}
function fs({ duration: i = 300, keyframes: l, times: o, ease: r = 'easeInOut' }) {
  const c = cS(r) ? r.map(Ey) : Ey(r),
    h = { done: !1, value: l[0] },
    d = tT(o && o.length === l.length ? o : WS(l), i),
    m = Sv(d, l, { ease: Array.isArray(c) ? c : eT(l, c) });
  return { calculatedDuration: i, next: (x) => ((h.value = m(x)), (h.done = x >= i), h) };
}
const nT = (i) => i !== null;
function Ro(i, { repeat: l, repeatType: o = 'loop' }, r, c = 1) {
  const h = i.filter(nT),
    m = c < 0 || (l && o !== 'loop' && l % 2 === 1) ? 0 : h.length - 1;
  return !m || r === void 0 ? h[m] : r;
}
const aT = { decay: qf, inertia: qf, tween: fs, keyframes: fs, spring: bo };
function Tv(i) {
  typeof i.type == 'string' && (i.type = aT[i.type]);
}
class Nd {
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
const iT = (i) => i / 100;
class So extends Nd {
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
        (o && o.updatedAt !== je.now() && this.tick(je.now()),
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
    Tv(l);
    const { type: o = fs, repeat: r = 0, repeatDelay: c = 0, repeatType: h, velocity: d = 0 } = l;
    let { keyframes: m } = l;
    const x = o || fs;
    x !== fs &&
      typeof m[0] != 'number' &&
      ((this.mixKeyframes = ws(iT, vv(m[0], m[1]))), (m = [0, 100]));
    const g = x({ ...l, keyframes: m });
    (h === 'mirror' &&
      (this.mirroredGenerator = x({ ...l, keyframes: [...m].reverse(), velocity: -d })),
      g.calculatedDuration === null && (g.calculatedDuration = Ad(g)));
    const { calculatedDuration: v } = g;
    ((this.calculatedDuration = v),
      (this.resolvedDuration = v + c),
      (this.totalDuration = this.resolvedDuration * (r + 1) - c),
      (this.generator = g));
  }
  updateTime(l) {
    const o = Math.round(l - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? (this.currentTime = this.holdTime) : (this.currentTime = o);
  }
  tick(l, o = !1) {
    const {
      generator: r,
      totalDuration: c,
      mixKeyframes: h,
      mirroredGenerator: d,
      resolvedDuration: m,
      calculatedDuration: x,
    } = this;
    if (this.startTime === null) return r.next(0);
    const {
      delay: g = 0,
      keyframes: v,
      repeat: p,
      repeatType: S,
      repeatDelay: E,
      type: C,
      onUpdate: _,
      finalKeyframe: z,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      o ? (this.currentTime = l) : this.updateTime(l));
    const V = this.currentTime - g * (this.playbackSpeed >= 0 ? 1 : -1),
      Y = this.playbackSpeed >= 0 ? V < 0 : V > c;
    ((this.currentTime = Math.max(V, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let H = this.currentTime,
      G = r;
    if (p) {
      const Q = Math.min(this.currentTime, c) / m;
      let it = Math.floor(Q),
        J = Q % 1;
      (!J && Q >= 1 && (J = 1),
        J === 1 && it--,
        (it = Math.min(it, p + 1)),
        !!(it % 2) &&
          (S === 'reverse' ? ((J = 1 - J), E && (J -= E / m)) : S === 'mirror' && (G = d)),
        (H = Un(0, 1, J) * m));
    }
    let k;
    (Y ? ((this.delayState.value = v[0]), (k = this.delayState)) : (k = G.next(H)),
      h && !Y && (k.value = h(k.value)));
    let { done: lt } = k;
    !Y &&
      x !== null &&
      (lt = this.playbackSpeed >= 0 ? this.currentTime >= c : this.currentTime <= 0);
    const X =
      this.holdTime === null && (this.state === 'finished' || (this.state === 'running' && lt));
    return (
      X && C !== qf && (k.value = Ro(v, this.options, z, this.speed)),
      _ && _(k.value),
      X && this.finish(),
      k
    );
  }
  then(l, o) {
    return this.finished.then(l, o);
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
    const o = this.generator.next(l).value;
    return bv((r) => this.generator.next(r).value, l, o);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const o = this.playbackSpeed !== l;
    (o && this.driver && this.updateTime(je.now()),
      (this.playbackSpeed = l),
      o && this.driver && (this.time = cn(this.currentTime)));
  }
  play() {
    var c, h;
    if (this.isStopped) return;
    const { driver: l = GS, startTime: o } = this.options;
    (this.driver || (this.driver = l((d) => this.tick(d))),
      (h = (c = this.options).onPlay) == null || h.call(c));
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
    ((this.state = 'paused'), this.updateTime(je.now()), (this.holdTime = this.currentTime));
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
function lT(i) {
  for (let l = 1; l < i.length; l++) i[l] ?? (i[l] = i[l - 1]);
}
const oi = (i) => (i * 180) / Math.PI,
  Gf = (i) => {
    const l = oi(Math.atan2(i[1], i[0]));
    return Xf(l);
  },
  sT = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (i) => (Math.abs(i[0]) + Math.abs(i[3])) / 2,
    rotate: Gf,
    rotateZ: Gf,
    skewX: (i) => oi(Math.atan(i[1])),
    skewY: (i) => oi(Math.atan(i[2])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[2])) / 2,
  },
  Xf = (i) => ((i = i % 360), i < 0 && (i += 360), i),
  Oy = Gf,
  Ry = (i) => Math.sqrt(i[0] * i[0] + i[1] * i[1]),
  zy = (i) => Math.sqrt(i[4] * i[4] + i[5] * i[5]),
  uT = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: Ry,
    scaleY: zy,
    scale: (i) => (Ry(i) + zy(i)) / 2,
    rotateX: (i) => Xf(oi(Math.atan2(i[6], i[5]))),
    rotateY: (i) => Xf(oi(Math.atan2(-i[2], i[0]))),
    rotateZ: Oy,
    rotate: Oy,
    skewX: (i) => oi(Math.atan(i[4])),
    skewY: (i) => oi(Math.atan(i[1])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[4])) / 2,
  };
function Qf(i) {
  return i.includes('scale') ? 1 : 0;
}
function Zf(i, l) {
  if (!i || i === 'none') return Qf(l);
  const o = i.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let r, c;
  if (o) ((r = uT), (c = o));
  else {
    const m = i.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((r = sT), (c = m));
  }
  if (!c) return Qf(l);
  const h = r[l],
    d = c[1].split(',').map(rT);
  return typeof h == 'function' ? h(d) : d[h];
}
const oT = (i, l) => {
  const { transform: o = 'none' } = getComputedStyle(i);
  return Zf(o, l);
};
function rT(i) {
  return parseFloat(i.trim());
}
const rl = [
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
  cl = new Set([...rl, 'pathRotation']),
  _y = (i) => i === ol || i === W,
  cT = new Set(['x', 'y', 'z']),
  fT = rl.filter((i) => !cT.has(i));
function dT(i) {
  const l = [];
  return (
    fT.forEach((o) => {
      const r = i.getValue(o);
      r !== void 0 && (l.push([o, r.get()]), r.set(o.startsWith('scale') ? 1 : 0));
    }),
    l
  );
}
const Ra = {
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
  x: (i, { transform: l }) => Zf(l, 'x'),
  y: (i, { transform: l }) => Zf(l, 'y'),
};
Ra.translateX = Ra.x;
Ra.translateY = Ra.y;
const ri = new Set();
let Kf = !1,
  kf = !1,
  Jf = !1;
function wv() {
  if (kf) {
    const i = Array.from(ri).filter((r) => r.needsMeasurement),
      l = new Set(i.map((r) => r.element)),
      o = new Map();
    (l.forEach((r) => {
      const c = dT(r);
      c.length && (o.set(r, c), r.render());
    }),
      i.forEach((r) => r.measureInitialState()),
      l.forEach((r) => {
        r.render();
        const c = o.get(r);
        c &&
          c.forEach(([h, d]) => {
            var m;
            (m = r.getValue(h)) == null || m.set(d);
          });
      }),
      i.forEach((r) => r.measureEndState()),
      i.forEach((r) => {
        r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
      }));
  }
  ((kf = !1), (Kf = !1), ri.forEach((i) => i.complete(Jf)), ri.clear());
}
function Ev() {
  ri.forEach((i) => {
    (i.readKeyframes(), i.needsMeasurement && (kf = !0));
  });
}
function hT() {
  ((Jf = !0), Ev(), wv(), (Jf = !1));
}
class Cd {
  constructor(l, o, r, c, h, d = !1) {
    ((this.state = 'pending'),
      (this.isAsync = !1),
      (this.needsMeasurement = !1),
      (this.unresolvedKeyframes = [...l]),
      (this.onComplete = o),
      (this.name = r),
      (this.motionValue = c),
      (this.element = h),
      (this.isAsync = d));
  }
  scheduleResolve() {
    ((this.state = 'scheduled'),
      this.isAsync
        ? (ri.add(this), Kf || ((Kf = !0), Lt.read(Ev), Lt.resolveKeyframes(wv)))
        : (this.readKeyframes(), this.complete()));
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, name: o, element: r, motionValue: c } = this;
    if (l[0] === null) {
      const h = c == null ? void 0 : c.get(),
        d = l[l.length - 1];
      if (h !== void 0) l[0] = h;
      else if (r && o) {
        const m = r.readValue(o, d);
        m != null && (l[0] = m);
      }
      (l[0] === void 0 && (l[0] = d), c && h === void 0 && c.set(l[0]));
    }
    lT(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      ri.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (ri.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const mT = (i) => i.startsWith('--');
function Av(i, l, o) {
  mT(l) ? i.style.setProperty(l, o) : (i.style[l] = o);
}
const pT = {};
function Nv(i, l) {
  const o = Ig(i);
  return () => pT[l] ?? o();
}
const yT = Nv(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  Cv = Nv(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  os = ([i, l, o, r]) => `cubic-bezier(${i}, ${l}, ${o}, ${r})`,
  Vy = {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    circIn: os([0, 0.65, 0.55, 1]),
    circOut: os([0.55, 0, 1, 0.45]),
    backIn: os([0.31, 0.01, 0.66, -0.59]),
    backOut: os([0.33, 1.53, 0.69, 0.99]),
  };
function Mv(i, l) {
  if (i)
    return typeof i == 'function'
      ? Cv()
        ? xv(i, l)
        : 'ease-out'
      : rv(i)
        ? os(i)
        : Array.isArray(i)
          ? i.map((o) => Mv(o, l) || Vy.easeOut)
          : Vy[i];
}
function gT(
  i,
  l,
  o,
  {
    delay: r = 0,
    duration: c = 300,
    repeat: h = 0,
    repeatType: d = 'loop',
    ease: m = 'easeOut',
    times: x,
  } = {},
  g = void 0
) {
  const v = { [l]: o };
  x && (v.offset = x);
  const p = Mv(m, c);
  Array.isArray(p) && (v.easing = p);
  const S = {
    delay: r,
    duration: c,
    easing: Array.isArray(p) ? 'linear' : p,
    fill: 'both',
    iterations: h + 1,
    direction: d === 'reverse' ? 'alternate' : 'normal',
  };
  return (g && (S.pseudoElement = g), i.animate(v, S));
}
function Dv(i) {
  return typeof i == 'function' && 'applyToOptions' in i;
}
function vT({ type: i, ...l }) {
  return Dv(i) && Cv()
    ? i.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class jv extends Nd {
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
      pseudoElement: h,
      allowFlatten: d = !1,
      finalKeyframe: m,
      onComplete: x,
    } = l;
    ((this.isPseudoElement = !!h),
      (this.allowFlatten = d),
      (this.options = l),
      Oo(typeof l.type != 'string'));
    const g = vT(l);
    ((this.animation = gT(o, r, c, g, h)),
      g.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !h)) {
          const v = Ro(c, this.options, m, this.speed);
          (this.updateMotionValue && this.updateMotionValue(v),
            Av(o, r, v),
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
    const o = this.finishedTime !== null;
    ((this.manualStartTime = null),
      (this.finishedTime = null),
      (this.animation.currentTime = Ie(l)),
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
    var h;
    return (
      this.allowFlatten &&
        ((h = this.animation.effect) == null || h.updateTiming({ easing: 'linear' })),
      (this.animation.onfinish = null),
      l && yT()
        ? ((this.animation.timeline = l),
          o && (this.animation.rangeStart = o),
          r && (this.animation.rangeEnd = r),
          fn)
        : c(this)
    );
  }
}
const Ov = { anticipate: lv, backInOut: iv, circInOut: uv };
function xT(i) {
  return i in Ov;
}
function bT(i) {
  typeof i.ease == 'string' && xT(i.ease) && (i.ease = Ov[i.ease]);
}
const Nf = 10;
class ST extends jv {
  constructor(l) {
    (bT(l),
      Tv(l),
      super(l),
      l.startTime !== void 0 && l.autoplay !== !1 && (this.startTime = l.startTime),
      (this.options = l));
  }
  updateMotionValue(l) {
    const { motionValue: o, onUpdate: r, onComplete: c, element: h, ...d } = this.options;
    if (!o) return;
    if (l !== void 0) {
      o.set(l);
      return;
    }
    const m = new So({ ...d, autoplay: !1 }),
      x = Math.max(Nf, je.now() - this.startTime),
      g = Un(0, Nf, x - Nf),
      v = m.sample(x).value,
      { name: p } = this.options;
    (h && p && Av(h, p, v), o.setWithVelocity(m.sample(Math.max(0, x - g)).value, v, g), m.stop());
  }
}
const Uy = (i, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof i == 'number' ||
        Array.isArray(i) ||
        (typeof i == 'string' && (bn.test(i) || i === '0') && !i.startsWith('url('))
      );
function TT(i) {
  const l = i[0];
  if (i.length === 1) return !0;
  for (let o = 0; o < i.length; o++) if (i[o] !== l) return !0;
}
function wT(i, l, o, r) {
  const c = i[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const h = i[i.length - 1],
    d = Uy(c, l),
    m = Uy(h, l);
  return !d || !m ? !1 : TT(i) || ((o === 'spring' || Dv(o)) && r);
}
function Pf(i) {
  ((i.duration = 0), (i.type = 'keyframes'));
}
const Rv = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  ET = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function AT(i) {
  for (let l = 0; l < i.length; l++) if (typeof i[l] == 'string' && ET.test(i[l])) return !0;
  return !1;
}
const NT = new Set([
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
  CT = Ig(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function MT(i) {
  var p;
  const {
      motionValue: l,
      name: o,
      repeatDelay: r,
      repeatType: c,
      damping: h,
      type: d,
      keyframes: m,
    } = i,
    x = (p = l == null ? void 0 : l.owner) == null ? void 0 : p.current;
  if (!(x instanceof HTMLElement) && !(x instanceof SVGElement)) return !1;
  const { onUpdate: g, transformTemplate: v } = l.owner.getProps();
  return (
    CT() &&
    o &&
    (Rv.has(o) || (NT.has(o) && AT(m))) &&
    (o !== 'transform' || !v) &&
    !g &&
    !r &&
    c !== 'mirror' &&
    h !== 0 &&
    d !== 'inertia'
  );
}
const DT = 40;
class jT extends Nd {
  constructor({
    autoplay: l = !0,
    delay: o = 0,
    type: r = 'keyframes',
    repeat: c = 0,
    repeatDelay: h = 0,
    repeatType: d = 'loop',
    keyframes: m,
    name: x,
    motionValue: g,
    element: v,
    ...p
  }) {
    var C;
    (super(),
      (this.stop = () => {
        var _, z;
        (this._animation &&
          (this._animation.stop(), (_ = this.stopTimeline) == null || _.call(this)),
          (z = this.keyframeResolver) == null || z.cancel());
      }),
      (this.createdAt = je.now()));
    const S = {
        autoplay: l,
        delay: o,
        type: r,
        repeat: c,
        repeatDelay: h,
        repeatType: d,
        name: x,
        motionValue: g,
        element: v,
        ...p,
      },
      E = (v == null ? void 0 : v.KeyframeResolver) || Cd;
    ((this.keyframeResolver = new E(
      m,
      (_, z, V) => this.onKeyframesResolved(_, z, S, !V),
      x,
      g,
      v
    )),
      (C = this.keyframeResolver) == null || C.scheduleResolve());
  }
  onKeyframesResolved(l, o, r, c) {
    var V, Y;
    this.keyframeResolver = void 0;
    const { name: h, type: d, velocity: m, delay: x, isHandoff: g, onUpdate: v } = r;
    this.resolvedAt = je.now();
    let p = !0;
    wT(l, h, d, m) ||
      ((p = !1),
      (_a.instantAnimations || !x) && (v == null || v(Ro(l, r, o))),
      (l[0] = l[l.length - 1]),
      Pf(r),
      (r.repeat = 0));
    const E = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > DT
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: o,
        ...r,
        keyframes: l,
      },
      C = p && !g && MT(E),
      _ = (Y = (V = E.motionValue) == null ? void 0 : V.owner) == null ? void 0 : Y.current;
    let z;
    if (C)
      try {
        z = new ST({ ...E, element: _ });
      } catch {
        z = new So(E);
      }
    else z = new So(E);
    (z.finished
      .then(() => {
        this.notifyFinished();
      })
      .catch(fn),
      this.pendingTimeline &&
        ((this.stopTimeline = z.attachTimeline(this.pendingTimeline)),
        (this.pendingTimeline = void 0)),
      (this._animation = z));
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
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), hT()),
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
function zv(i, l, o, r = 0, c = 1) {
  const h = Array.from(i)
      .sort((g, v) => g.sortNodePosition(v))
      .indexOf(l),
    d = i.size,
    m = (d - 1) * r;
  return typeof o == 'function' ? o(h, d) : c === 1 ? h * r : m - h * r;
}
const By = 30,
  OT = (i) => !isNaN(parseFloat(i)),
  ds = { current: void 0 };
class RT {
  constructor(l, o = {}) {
    ((this.canTrackVelocity = null),
      (this.events = {}),
      (this.updateAndNotify = (r) => {
        var h;
        const c = je.now();
        if (
          (this.updatedAt !== c && this.setPrevFrameValue(),
          (this.prev = this.current),
          this.setCurrent(r),
          this.current !== this.prev &&
            ((h = this.events.change) == null || h.notify(this.current), this.dependents))
        )
          for (const d of this.dependents) d.dirty();
      }),
      (this.hasAnimated = !1),
      this.setCurrent(l),
      (this.owner = o.owner));
  }
  setCurrent(l) {
    ((this.current = l),
      (this.updatedAt = je.now()),
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = OT(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, o) {
    this.events[l] || (this.events[l] = new vd());
    const r = this.events[l].add(o);
    return l === 'change'
      ? () => {
          (r(),
            Lt.read(() => {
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
    return (ds.current && ds.current.push(this), this.current);
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const l = je.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > By)
      return 0;
    const o = Math.min(this.updatedAt - this.prevUpdatedAt, By);
    return Wg(parseFloat(this.current) - parseFloat(this.prevFrameValue), o);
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
function fi(i, l) {
  return new RT(i, l);
}
function _v(i, l) {
  if (i != null && i.inherit && l) {
    const { inherit: o, ...r } = i;
    return { ...l, ...r };
  }
  return i;
}
function Md(i, l) {
  const o = (i == null ? void 0 : i[l]) ?? (i == null ? void 0 : i.default) ?? i;
  return o !== i ? _v(o, i) : o;
}
const zT = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  _T = (i) => ({
    type: 'spring',
    stiffness: 550,
    damping: i === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  VT = { type: 'keyframes', duration: 0.8 },
  UT = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  BT = (i, { keyframes: l }) =>
    l.length > 2 ? VT : cl.has(i) ? (i.startsWith('scale') ? _T(l[1]) : zT) : UT,
  LT = new Set([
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
function HT(i) {
  for (const l in i) if (!LT.has(l)) return !0;
  return !1;
}
const Dd =
    (i, l, o, r = {}, c, h) =>
    (d) => {
      const m = Md(r, i) || {},
        x = m.delay || r.delay || 0;
      let { elapsed: g = 0 } = r;
      g = g - Ie(x);
      const v = {
        keyframes: Array.isArray(o) ? o : [null, o],
        ease: 'easeOut',
        velocity: l.getVelocity(),
        ...m,
        delay: -g,
        onUpdate: (S) => {
          (l.set(S), m.onUpdate && m.onUpdate(S));
        },
        onComplete: () => {
          (d(), m.onComplete && m.onComplete());
        },
        name: i,
        motionValue: l,
        element: h ? void 0 : c,
      };
      (HT(m) || Object.assign(v, BT(i, v)),
        v.duration && (v.duration = Ie(v.duration)),
        v.repeatDelay && (v.repeatDelay = Ie(v.repeatDelay)),
        v.from !== void 0 && (v.keyframes[0] = v.from));
      let p = !1;
      if (
        ((v.type === !1 || (v.duration === 0 && !v.repeatDelay)) &&
          (Pf(v), v.delay === 0 && (p = !0)),
        (_a.instantAnimations ||
          _a.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          m.skipAnimations) &&
          ((p = !0), Pf(v), (v.delay = 0)),
        (v.allowFlatten = !m.type && !m.ease),
        p && !h && l.get() !== void 0)
      ) {
        const S = Ro(v.keyframes, m);
        if (S !== void 0) {
          Lt.update(() => {
            (v.onUpdate(S), v.onComplete());
          });
          return;
        }
      }
      return m.isSync ? new So(v) : new jT(v);
    },
  YT = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function qT(i) {
  const l = YT.exec(i);
  if (!l) return [,];
  const [, o, r, c] = l;
  return [`--${o ?? r}`, c];
}
function Vv(i, l, o = 1) {
  const [r, c] = qT(i);
  if (!r) return;
  const h = window.getComputedStyle(l).getPropertyValue(r);
  if (h) {
    const d = h.trim();
    return Pg(d) ? parseFloat(d) : d;
  }
  return Sd(c) ? Vv(c, l, o + 1) : c;
}
function Ly(i) {
  const l = [{}, {}];
  return (
    i == null ||
      i.values.forEach((o, r) => {
        ((l[0][r] = o.get()), (l[1][r] = o.getVelocity()));
      }),
    l
  );
}
function jd(i, l, o, r) {
  if (typeof l == 'function') {
    const [c, h] = Ly(r);
    l = l(o !== void 0 ? o : i.custom, c, h);
  }
  if ((typeof l == 'string' && (l = i.variants && i.variants[l]), typeof l == 'function')) {
    const [c, h] = Ly(r);
    l = l(o !== void 0 ? o : i.custom, c, h);
  }
  return l;
}
function ci(i, l, o) {
  const r = i.getProps();
  return jd(r, l, o !== void 0 ? o : r.custom, i);
}
const Uv = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...rl]),
  Ff = (i) => Array.isArray(i);
function GT(i, l, o) {
  i.hasValue(l) ? i.getValue(l).set(o) : i.addValue(l, fi(o));
}
function XT(i) {
  return Ff(i) ? i[i.length - 1] || 0 : i;
}
function QT(i, l) {
  const o = ci(i, l);
  let { transitionEnd: r = {}, transition: c = {}, ...h } = o || {};
  h = { ...h, ...r };
  for (const d in h) {
    const m = XT(h[d]);
    GT(i, d, m);
  }
}
const fe = (i) => !!(i && i.getVelocity);
function ZT(i) {
  return !!(fe(i) && i.add);
}
function $f(i, l) {
  const o = i.getValue('willChange');
  if (ZT(o)) return o.add(l);
  if (!o && _a.WillChange) {
    const r = new _a.WillChange('auto');
    (i.addValue('willChange', r), r.add(l));
  }
}
function Od(i) {
  return i.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const KT = 'framerAppearId',
  Bv = 'data-' + Od(KT);
function Lv(i) {
  return i.props[Bv];
}
function kT({ protectedKeys: i, needsAnimating: l }, o) {
  const r = i.hasOwnProperty(o) && l[o] !== !0;
  return ((l[o] = !1), r);
}
function Hv(i, l, { delay: o = 0, transitionOverride: r, type: c } = {}) {
  let { transition: h, transitionEnd: d, ...m } = l;
  const x = i.getDefaultTransition();
  h = h ? _v(h, x) : x;
  const g = h == null ? void 0 : h.reduceMotion,
    v = h == null ? void 0 : h.skipAnimations;
  r && (h = r);
  const p = [],
    S = c && i.animationState && i.animationState.getState()[c],
    E = h == null ? void 0 : h.path;
  E && E.animateVisualElement(i, m, h, o, p);
  for (const C in m) {
    const _ = i.getValue(C, i.latestValues[C] ?? null),
      z = m[C];
    if (z === void 0 || (S && kT(S, C))) continue;
    const V = { delay: o, ...Md(h || {}, C) };
    v && (V.skipAnimations = !0);
    const Y = _.get();
    if (Y !== void 0 && !_.isAnimating() && !Array.isArray(z) && z === Y && !V.velocity) {
      Lt.update(() => _.set(z));
      continue;
    }
    let H = !1;
    if (window.MotionHandoffAnimation) {
      const lt = Lv(i);
      if (lt) {
        const X = window.MotionHandoffAnimation(lt, C, Lt);
        X !== null && ((V.startTime = X), (H = !0));
      }
    }
    $f(i, C);
    const G = g ?? i.shouldReduceMotion;
    _.start(Dd(C, _, z, G && Uv.has(C) ? { type: !1 } : V, i, H));
    const k = _.animation;
    k && p.push(k);
  }
  if (d) {
    const C = () =>
      Lt.update(() => {
        d && QT(i, d);
      });
    p.length ? Promise.all(p).then(C) : C();
  }
  return p;
}
function If(i, l, o = {}) {
  var x;
  const r = ci(
    i,
    l,
    o.type === 'exit' ? ((x = i.presenceContext) == null ? void 0 : x.custom) : void 0
  );
  let { transition: c = i.getDefaultTransition() || {} } = r || {};
  o.transitionOverride && (c = o.transitionOverride);
  const h = r ? () => Promise.all(Hv(i, r, o)) : () => Promise.resolve(),
    d =
      i.variantChildren && i.variantChildren.size
        ? (g = 0) => {
            const { delayChildren: v = 0, staggerChildren: p, staggerDirection: S } = c;
            return JT(i, l, g, v, p, S, o);
          }
        : () => Promise.resolve(),
    { when: m } = c;
  if (m) {
    const [g, v] = m === 'beforeChildren' ? [h, d] : [d, h];
    return g().then(() => v());
  } else return Promise.all([h(), d(o.delay)]);
}
function JT(i, l, o = 0, r = 0, c = 0, h = 1, d) {
  const m = [];
  for (const x of i.variantChildren)
    (x.notify('AnimationStart', l),
      m.push(
        If(x, l, {
          ...d,
          delay: o + (typeof r == 'function' ? 0 : r) + zv(i.variantChildren, x, r, c, h),
        }).then(() => x.notify('AnimationComplete', l))
      ));
  return Promise.all(m);
}
function PT(i, l, o = {}) {
  i.notify('AnimationStart', l);
  let r;
  if (Array.isArray(l)) {
    const c = l.map((h) => If(i, h, o));
    r = Promise.all(c);
  } else if (typeof l == 'string') r = If(i, l, o);
  else {
    const c = typeof l == 'function' ? ci(i, l, o.custom) : l;
    r = Promise.all(Hv(i, c, o));
  }
  return r.then(() => {
    i.notify('AnimationComplete', l);
  });
}
const FT = { test: (i) => i === 'auto', parse: (i) => i },
  Yv = (i) => (l) => l.test(i),
  qv = [ol, W, Vn, ea, wS, TS, FT],
  Hy = (i) => qv.find(Yv(i));
function $T(i) {
  return typeof i == 'number' ? i === 0 : i !== null ? i === 'none' || i === '0' || $g(i) : !0;
}
const IT = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function WT(i) {
  const [l, o] = i.slice(0, -1).split('(');
  if (l === 'drop-shadow') return i;
  const [r] = o.match(Td) || [];
  if (!r) return i;
  const c = o.replace(r, '');
  let h = IT.has(l) ? 1 : 0;
  return (r !== o && (h *= 100), l + '(' + h + c + ')');
}
const t3 = /\b([a-z-]*)\(.*?\)/gu,
  Wf = {
    ...bn,
    getAnimatableNone: (i) => {
      const l = i.match(t3);
      return l ? l.map(WT).join(' ') : i;
    },
  },
  td = {
    ...bn,
    getAnimatableNone: (i) => {
      const l = bn.parse(i);
      return bn.createTransformer(i)(
        l.map((r) => (typeof r == 'number' ? 0 : typeof r == 'object' ? { ...r, alpha: 1 } : r))
      );
    },
  },
  Yy = { ...ol, transform: Math.round },
  e3 = {
    rotate: ea,
    pathRotation: ea,
    rotateX: ea,
    rotateY: ea,
    rotateZ: ea,
    scale: ao,
    scaleX: ao,
    scaleY: ao,
    scaleZ: ao,
    skew: ea,
    skewX: ea,
    skewY: ea,
    distance: W,
    translateX: W,
    translateY: W,
    translateZ: W,
    x: W,
    y: W,
    z: W,
    perspective: W,
    transformPerspective: W,
    opacity: xs,
    originX: Ny,
    originY: Ny,
    originZ: W,
  },
  To = {
    borderWidth: W,
    borderTopWidth: W,
    borderRightWidth: W,
    borderBottomWidth: W,
    borderLeftWidth: W,
    borderRadius: W,
    borderTopLeftRadius: W,
    borderTopRightRadius: W,
    borderBottomRightRadius: W,
    borderBottomLeftRadius: W,
    width: W,
    maxWidth: W,
    height: W,
    maxHeight: W,
    top: W,
    right: W,
    bottom: W,
    left: W,
    inset: W,
    insetBlock: W,
    insetBlockStart: W,
    insetBlockEnd: W,
    insetInline: W,
    insetInlineStart: W,
    insetInlineEnd: W,
    padding: W,
    paddingTop: W,
    paddingRight: W,
    paddingBottom: W,
    paddingLeft: W,
    paddingBlock: W,
    paddingBlockStart: W,
    paddingBlockEnd: W,
    paddingInline: W,
    paddingInlineStart: W,
    paddingInlineEnd: W,
    margin: W,
    marginTop: W,
    marginRight: W,
    marginBottom: W,
    marginLeft: W,
    marginBlock: W,
    marginBlockStart: W,
    marginBlockEnd: W,
    marginInline: W,
    marginInlineStart: W,
    marginInlineEnd: W,
    fontSize: W,
    backgroundPositionX: W,
    backgroundPositionY: W,
    ...e3,
    zIndex: Yy,
    fillOpacity: xs,
    strokeOpacity: xs,
    numOctaves: Yy,
  },
  n3 = {
    ...To,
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
    filter: Wf,
    WebkitFilter: Wf,
    mask: td,
    WebkitMask: td,
  },
  Gv = (i) => n3[i],
  a3 = new Set([Wf, td]);
function Xv(i, l) {
  let o = Gv(i);
  return (a3.has(o) || (o = bn), o.getAnimatableNone ? o.getAnimatableNone(l) : void 0);
}
const i3 = new Set(['auto', 'none', '0']);
function l3(i, l, o) {
  let r = 0,
    c;
  for (; r < i.length && !c;) {
    const h = i[r];
    (typeof h == 'string' && !i3.has(h) && ul(h).values.length && (c = i[r]), r++);
  }
  if (c && o) for (const h of l) i[h] = Xv(o, c);
}
class s3 extends Cd {
  constructor(l, o, r, c, h) {
    super(l, o, r, c, h, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: o, name: r } = this;
    if (!o || !o.current) return;
    super.readKeyframes();
    for (let v = 0; v < l.length; v++) {
      let p = l[v];
      if (typeof p == 'string' && ((p = p.trim()), Sd(p))) {
        const S = Vv(p, o.current);
        (S !== void 0 && (l[v] = S), v === l.length - 1 && (this.finalKeyframe = p));
      }
    }
    if ((this.resolveNoneKeyframes(), !Uv.has(r) || l.length !== 2)) return;
    const [c, h] = l,
      d = Hy(c),
      m = Hy(h),
      x = Ay(c),
      g = Ay(h);
    if (x !== g && Ra[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== m)
      if (_y(d) && _y(m))
        for (let v = 0; v < l.length; v++) {
          const p = l[v];
          typeof p == 'string' && (l[v] = parseFloat(p));
        }
      else Ra[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: o } = this,
      r = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || $T(l[c])) && r.push(c);
    r.length && l3(l, r, o);
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: o, name: r } = this;
    if (!l || !l.current) return;
    (r === 'height' && (this.suspendedScrollY = window.pageYOffset),
      (this.measuredOrigin = Ra[r](l.measureViewportBox(), window.getComputedStyle(l.current))),
      (o[0] = this.measuredOrigin));
    const c = o[o.length - 1];
    c !== void 0 && l.getValue(r, c).jump(c, !1);
  }
  measureEndState() {
    var m;
    const { element: l, name: o, unresolvedKeyframes: r } = this;
    if (!l || !l.current) return;
    const c = l.getValue(o);
    c && c.jump(this.measuredOrigin, !1);
    const h = r.length - 1,
      d = r[h];
    ((r[h] = Ra[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      d !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = d),
      (m = this.removedTransforms) != null &&
        m.length &&
        this.removedTransforms.forEach(([x, g]) => {
          l.getValue(x).set(g);
        }),
      this.resolveNoneKeyframes());
  }
}
const Rd = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function Qv(i, l, o) {
  if (i == null) return [];
  if (i instanceof EventTarget) return [i];
  if (typeof i == 'string') {
    let r = document;
    const c = (o == null ? void 0 : o[i]) ?? r.querySelectorAll(i);
    return c ? Array.from(c) : [];
  }
  return Array.from(i).filter((r) => r != null);
}
const ed = (i, l) => (l && typeof i == 'number' ? l.transform(i) : i);
function ro(i) {
  return Fg(i) && 'offsetHeight' in i && !('ownerSVGElement' in i);
}
const { schedule: zd } = cv(queueMicrotask, !1),
  xn = { x: !1, y: !1 };
function Zv() {
  return xn.x || xn.y;
}
function u3(i) {
  return i === 'x' || i === 'y'
    ? xn[i]
      ? null
      : ((xn[i] = !0),
        () => {
          xn[i] = !1;
        })
    : xn.x || xn.y
      ? null
      : ((xn.x = xn.y = !0),
        () => {
          xn.x = xn.y = !1;
        });
}
function Kv(i, l) {
  const o = Qv(i),
    r = new AbortController(),
    c = { passive: !0, ...l, signal: r.signal };
  return [o, c, () => r.abort()];
}
function o3(i) {
  return !(i.pointerType === 'touch' || Zv());
}
function r3(i, l, o = {}) {
  const [r, c, h] = Kv(i, o);
  return (
    r.forEach((d) => {
      let m = !1,
        x = !1,
        g;
      const v = () => {
          d.removeEventListener('pointerleave', C);
        },
        p = (z) => {
          (g && (g(z), (g = void 0)), v());
        },
        S = (z) => {
          ((m = !1),
            window.removeEventListener('pointerup', S),
            window.removeEventListener('pointercancel', S),
            x && ((x = !1), p(z)));
        },
        E = () => {
          ((m = !0),
            window.addEventListener('pointerup', S, c),
            window.addEventListener('pointercancel', S, c));
        },
        C = (z) => {
          if (z.pointerType !== 'touch') {
            if (m) {
              x = !0;
              return;
            }
            p(z);
          }
        },
        _ = (z) => {
          if (!o3(z)) return;
          x = !1;
          const V = l(d, z);
          typeof V == 'function' && ((g = V), d.addEventListener('pointerleave', C, c));
        };
      (d.addEventListener('pointerenter', _, c), d.addEventListener('pointerdown', E, c));
    }),
    h
  );
}
const kv = (i, l) => (l ? (i === l ? !0 : kv(i, l.parentElement)) : !1),
  _d = (i) =>
    i.pointerType === 'mouse' ? typeof i.button != 'number' || i.button <= 0 : i.isPrimary !== !1,
  c3 = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function f3(i) {
  return c3.has(i.tagName) || i.isContentEditable === !0;
}
const d3 = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function h3(i) {
  return d3.has(i.tagName) || i.isContentEditable === !0;
}
const co = new WeakSet();
function qy(i) {
  return (l) => {
    l.key === 'Enter' && i(l);
  };
}
function Cf(i, l) {
  i.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const m3 = (i, l) => {
  const o = i.currentTarget;
  if (!o) return;
  const r = qy(() => {
    if (co.has(o)) return;
    Cf(o, 'down');
    const c = qy(() => {
        Cf(o, 'up');
      }),
      h = () => Cf(o, 'cancel');
    (o.addEventListener('keyup', c, l), o.addEventListener('blur', h, l));
  });
  (o.addEventListener('keydown', r, l),
    o.addEventListener('blur', () => o.removeEventListener('keydown', r), l));
};
function Gy(i) {
  return _d(i) && !Zv();
}
const Xy = new WeakSet();
function p3(i, l, o = {}) {
  const [r, c, h] = Kv(i, o),
    d = (m) => {
      const x = m.currentTarget;
      if (!Gy(m) || Xy.has(m)) return;
      (co.add(x), o.stopPropagation && Xy.add(m));
      const g = l(x, m),
        v = { ...c, capture: !0 },
        p = (C, _) => {
          (window.removeEventListener('pointerup', S, v),
            window.removeEventListener('pointercancel', E, v),
            co.has(x) && co.delete(x),
            Gy(C) && typeof g == 'function' && g(C, { success: _ }));
        },
        S = (C) => {
          p(C, x === window || x === document || o.useGlobalTarget || kv(x, C.target));
        },
        E = (C) => {
          p(C, !1);
        };
      (window.addEventListener('pointerup', S, v), window.addEventListener('pointercancel', E, v));
    };
  return (
    r.forEach((m) => {
      ((o.useGlobalTarget ? window : m).addEventListener('pointerdown', d, c),
        ro(m) &&
          (m.addEventListener('focus', (g) => m3(g, c)),
          !f3(m) && !m.hasAttribute('tabindex') && (m.tabIndex = 0)));
    }),
    h
  );
}
function Vd(i) {
  return Fg(i) && 'ownerSVGElement' in i;
}
const fo = new WeakMap();
let Oa;
const Jv = (i, l, o) => (r, c) =>
    c && c[0] ? c[0][i + 'Size'] : Vd(r) && 'getBBox' in r ? r.getBBox()[l] : r[o],
  y3 = Jv('inline', 'width', 'offsetWidth'),
  g3 = Jv('block', 'height', 'offsetHeight');
function v3({ target: i, borderBoxSize: l }) {
  var o;
  (o = fo.get(i)) == null ||
    o.forEach((r) => {
      r(i, {
        get width() {
          return y3(i, l);
        },
        get height() {
          return g3(i, l);
        },
      });
    });
}
function x3(i) {
  i.forEach(v3);
}
function b3() {
  typeof ResizeObserver > 'u' || (Oa = new ResizeObserver(x3));
}
function S3(i, l) {
  Oa || b3();
  const o = Qv(i);
  return (
    o.forEach((r) => {
      let c = fo.get(r);
      (c || ((c = new Set()), fo.set(r, c)), c.add(l), Oa == null || Oa.observe(r));
    }),
    () => {
      o.forEach((r) => {
        const c = fo.get(r);
        (c == null || c.delete(l), (c != null && c.size) || Oa == null || Oa.unobserve(r));
      });
    }
  );
}
const ho = new Set();
let ll;
function T3() {
  ((ll = () => {
    const i = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    ho.forEach((l) => l(i));
  }),
    window.addEventListener('resize', ll));
}
function w3(i) {
  return (
    ho.add(i),
    ll || T3(),
    () => {
      (ho.delete(i),
        !ho.size &&
          typeof ll == 'function' &&
          (window.removeEventListener('resize', ll), (ll = void 0)));
    }
  );
}
function Qy(i, l) {
  return typeof i == 'function' ? w3(i) : S3(i, l);
}
function E3(i) {
  return Vd(i) && i.tagName === 'svg';
}
function A3(...i) {
  const l = !Array.isArray(i[0]),
    o = l ? 0 : -1,
    r = i[0 + o],
    c = i[1 + o],
    h = i[2 + o],
    d = i[3 + o],
    m = Sv(c, h, d);
  return l ? m(r) : m;
}
const N3 = [...qv, ae, bn],
  C3 = (i) => N3.find(Yv(i)),
  Zy = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  sl = () => ({ x: Zy(), y: Zy() }),
  Ky = () => ({ min: 0, max: 0 }),
  le = () => ({ x: Ky(), y: Ky() }),
  M3 = new WeakMap();
function zo(i) {
  return i !== null && typeof i == 'object' && typeof i.start == 'function';
}
function bs(i) {
  return typeof i == 'string' || Array.isArray(i);
}
const Ud = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  Bd = ['initial', ...Ud];
function _o(i) {
  return zo(i.animate) || Bd.some((l) => bs(i[l]));
}
function Pv(i) {
  return !!(_o(i) || i.variants);
}
function D3(i, l, o) {
  for (const r in l) {
    const c = l[r],
      h = o[r];
    if (fe(c)) i.addValue(r, c);
    else if (fe(h)) i.addValue(r, fi(c, { owner: i }));
    else if (h !== c)
      if (i.hasValue(r)) {
        const d = i.getValue(r);
        d.liveStyle === !0 ? d.jump(c) : d.hasAnimated || d.set(c);
      } else {
        const d = i.getStaticValue(r);
        i.addValue(r, fi(d !== void 0 ? d : c, { owner: i }));
      }
  }
  for (const r in o) l[r] === void 0 && i.removeValue(r);
  return l;
}
const nd = { current: null },
  Fv = { current: !1 },
  j3 = typeof window < 'u';
function O3() {
  if (((Fv.current = !0), !!j3))
    if (window.matchMedia) {
      const i = window.matchMedia('(prefers-reduced-motion)'),
        l = () => (nd.current = i.matches);
      (i.addEventListener('change', l), l());
    } else nd.current = !1;
}
const ky = [
  'AnimationStart',
  'AnimationComplete',
  'Update',
  'BeforeLayoutMeasure',
  'LayoutMeasure',
  'LayoutAnimationStart',
  'LayoutAnimationComplete',
];
let wo = {};
function $v(i) {
  wo = i;
}
function R3() {
  return wo;
}
class z3 {
  scrapeMotionValuesFromProps(l, o, r) {
    return {};
  }
  constructor(
    {
      parent: l,
      props: o,
      presenceContext: r,
      reducedMotionConfig: c,
      skipAnimations: h,
      blockInitialAnimation: d,
      visualState: m,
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
      (this.KeyframeResolver = Cd),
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
        const E = je.now();
        this.renderScheduledAt < E &&
          ((this.renderScheduledAt = E), Lt.render(this.render, !1, !0));
      }));
    const { latestValues: g, renderState: v } = m;
    ((this.latestValues = g),
      (this.baseTarget = { ...g }),
      (this.initialValues = o.initial ? { ...g } : {}),
      (this.renderState = v),
      (this.parent = l),
      (this.props = o),
      (this.presenceContext = r),
      (this.depth = l ? l.depth + 1 : 0),
      (this.reducedMotionConfig = c),
      (this.skipAnimationsConfig = h),
      (this.options = x),
      (this.blockInitialAnimation = !!d),
      (this.isControllingVariants = _o(o)),
      (this.isVariantNode = Pv(o)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: p, ...S } = this.scrapeMotionValuesFromProps(o, {}, this);
    for (const E in S) {
      const C = S[E];
      g[E] !== void 0 && fe(C) && C.set(g[E]);
    }
  }
  mount(l) {
    var o, r;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((o = this.values.get(c)) == null || o.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      M3.set(l, this),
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
          : (Fv.current || O3(), (this.shouldReduceMotion = nd.current)),
      (this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1),
      (r = this.parent) == null || r.addChild(this),
      this.update(this.props, this.presenceContext),
      (this.hasBeenMounted = !0));
  }
  unmount() {
    var l;
    (this.projection && this.projection.unmount(),
      na(this.notifyUpdate),
      na(this.render),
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
      o.accelerate && Rv.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: d, keyframes: m, times: x, ease: g, duration: v } = o.accelerate,
        p = new jv({
          element: this.current,
          name: l,
          keyframes: m,
          times: x,
          ease: g,
          duration: Ie(v),
        }),
        S = d(p);
      this.valueSubscriptions.set(l, () => {
        (S(), p.cancel());
      });
      return;
    }
    const r = cl.has(l);
    r && this.onBindTransform && this.onBindTransform();
    const c = o.on('change', (d) => {
      ((this.latestValues[l] = d),
        this.props.onUpdate && Lt.preRender(this.notifyUpdate),
        r && this.projection && (this.projection.isTransformDirty = !0),
        this.scheduleRender());
    });
    let h;
    (typeof window < 'u' &&
      window.MotionCheckAppearSync &&
      (h = window.MotionCheckAppearSync(this, l, o)),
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
    for (l in wo) {
      const o = wo[l];
      if (!o) continue;
      const { isEnabled: r, Feature: c } = o;
      if (
        (!this.features[l] && c && r(this.props) && (this.features[l] = new c(this)),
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
  setStaticValue(l, o) {
    this.latestValues[l] = o;
  }
  update(l, o) {
    ((l.transformTemplate || this.props.transformTemplate) && this.scheduleRender(),
      (this.prevProps = this.props),
      (this.props = l),
      (this.prevPresenceContext = this.presenceContext),
      (this.presenceContext = o));
    for (let r = 0; r < ky.length; r++) {
      const c = ky[r];
      this.propEventSubscriptions[c] &&
        (this.propEventSubscriptions[c](), delete this.propEventSubscriptions[c]);
      const h = 'on' + c,
        d = l[h];
      d && (this.propEventSubscriptions[c] = this.on(c, d));
    }
    ((this.prevMotionValues = D3(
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
        ((r = fi(o === null ? void 0 : o, { owner: this })), this.addValue(l, r)),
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
        (typeof r == 'string' && (Pg(r) || $g(r))
          ? (r = parseFloat(r))
          : !C3(r) && bn.test(o) && (r = Xv(l, o)),
        this.setBaseTarget(l, fe(r) ? r.get() : r)),
      fe(r) ? r.get() : r
    );
  }
  setBaseTarget(l, o) {
    this.baseTarget[l] = o;
  }
  getBaseTarget(l) {
    var h;
    const { initial: o } = this.props;
    let r;
    if (typeof o == 'string' || typeof o == 'object') {
      const d = jd(this.props, o, (h = this.presenceContext) == null ? void 0 : h.custom);
      d && (r = d[l]);
    }
    if (o && r !== void 0) return r;
    const c = this.getBaseTargetFromProps(this.props, l);
    return c !== void 0 && !fe(c)
      ? c
      : this.initialValues[l] !== void 0 && r === void 0
        ? void 0
        : this.baseTarget[l];
  }
  on(l, o) {
    return (this.events[l] || (this.events[l] = new vd()), this.events[l].add(o));
  }
  notify(l, ...o) {
    this.events[l] && this.events[l].notify(...o);
  }
  scheduleRenderMicrotask() {
    zd.render(this.render);
  }
}
class Iv extends z3 {
  constructor() {
    (super(...arguments), (this.KeyframeResolver = s3));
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
    fe(l) &&
      (this.childSubscription = l.on('change', (o) => {
        this.current && (this.current.textContent = `${o}`);
      }));
  }
}
class Va {
  constructor(l) {
    ((this.isMounted = !1), (this.node = l));
  }
  update() {}
}
function Wv({ top: i, left: l, right: o, bottom: r }) {
  return { x: { min: l, max: o }, y: { min: i, max: r } };
}
function _3({ x: i, y: l }) {
  return { top: l.min, right: i.max, bottom: l.max, left: i.min };
}
function V3(i, l) {
  if (!l) return i;
  const o = l({ x: i.left, y: i.top }),
    r = l({ x: i.right, y: i.bottom });
  return { top: o.y, left: o.x, bottom: r.y, right: r.x };
}
function Mf(i) {
  return i === void 0 || i === 1;
}
function ad({ scale: i, scaleX: l, scaleY: o }) {
  return !Mf(i) || !Mf(l) || !Mf(o);
}
function si(i) {
  return ad(i) || t1(i) || i.z || i.rotate || i.rotateX || i.rotateY || i.skewX || i.skewY;
}
function t1(i) {
  return Jy(i.x) || Jy(i.y);
}
function Jy(i) {
  return i && i !== '0%';
}
function Eo(i, l, o) {
  const r = i - o,
    c = l * r;
  return o + c;
}
function Py(i, l, o, r, c) {
  return (c !== void 0 && (i = Eo(i, c, r)), Eo(i, o, r) + l);
}
function id(i, l = 0, o = 1, r, c) {
  ((i.min = Py(i.min, l, o, r, c)), (i.max = Py(i.max, l, o, r, c)));
}
function e1(i, { x: l, y: o }) {
  (id(i.x, l.translate, l.scale, l.originPoint), id(i.y, o.translate, o.scale, o.originPoint));
}
const Fy = 0.999999999999,
  $y = 1.0000000000001;
function U3(i, l, o, r = !1) {
  var m;
  const c = o.length;
  if (!c) return;
  l.x = l.y = 1;
  let h, d;
  for (let x = 0; x < c; x++) {
    ((h = o[x]), (d = h.projectionDelta));
    const { visualElement: g } = h.options;
    (g && g.props.style && g.props.style.display === 'contents') ||
      (r &&
        h.options.layoutScroll &&
        h.scroll &&
        h !== h.root &&
        (_n(i.x, -h.scroll.offset.x), _n(i.y, -h.scroll.offset.y)),
      d && ((l.x *= d.x.scale), (l.y *= d.y.scale), e1(i, d)),
      r &&
        si(h.latestValues) &&
        mo(i, h.latestValues, (m = h.layout) == null ? void 0 : m.layoutBox));
  }
  (l.x < $y && l.x > Fy && (l.x = 1), l.y < $y && l.y > Fy && (l.y = 1));
}
function _n(i, l) {
  ((i.min += l), (i.max += l));
}
function Iy(i, l, o, r, c = 0.5) {
  const h = Bt(i.min, i.max, c);
  id(i, l, o, h, r);
}
function Wy(i, l) {
  return typeof i == 'string' ? (parseFloat(i) / 100) * (l.max - l.min) : i;
}
function mo(i, l, o) {
  const r = o ?? i;
  (Iy(i.x, Wy(l.x, r.x), l.scaleX, l.scale, l.originX),
    Iy(i.y, Wy(l.y, r.y), l.scaleY, l.scale, l.originY));
}
function n1(i, l) {
  return Wv(V3(i.getBoundingClientRect(), l));
}
function B3(i, l, o) {
  const r = n1(i, o),
    { scroll: c } = l;
  return (c && (_n(r.x, c.offset.x), _n(r.y, c.offset.y)), r);
}
const L3 = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  H3 = rl.length;
function Y3(i, l, o) {
  let r = '',
    c = !0;
  for (let d = 0; d < H3; d++) {
    const m = rl[d],
      x = i[m];
    if (x === void 0) continue;
    let g = !0;
    if (typeof x == 'number') g = x === (m.startsWith('scale') ? 1 : 0);
    else {
      const v = parseFloat(x);
      g = m.startsWith('scale') ? v === 1 : v === 0;
    }
    if (!g || o) {
      const v = ed(x, To[m]);
      if (!g) {
        c = !1;
        const p = L3[m] || m;
        r += `${p}(${v}) `;
      }
      o && (l[m] = v);
    }
  }
  const h = i.pathRotation;
  return (
    h && ((c = !1), (r += `rotate(${ed(h, To.pathRotation)}) `)),
    (r = r.trim()),
    o ? (r = o(l, c ? '' : r)) : c && (r = 'none'),
    r
  );
}
function Ld(i, l, o) {
  const { style: r, vars: c, transformOrigin: h } = i;
  let d = !1,
    m = !1;
  for (const x in l) {
    const g = l[x];
    if (cl.has(x)) {
      d = !0;
      continue;
    } else if (dv(x)) {
      c[x] = g;
      continue;
    } else {
      const v = ed(g, To[x]);
      x.startsWith('origin') ? ((m = !0), (h[x] = v)) : (r[x] = v);
    }
  }
  if (
    (l.transform ||
      (d || o ? (r.transform = Y3(l, i.transform, o)) : r.transform && (r.transform = 'none')),
    m)
  ) {
    const { originX: x = '50%', originY: g = '50%', originZ: v = 0 } = h;
    r.transformOrigin = `${x} ${g} ${v}`;
  }
}
function a1(i, { style: l, vars: o }, r, c) {
  const h = i.style;
  let d;
  for (d in l) h[d] = l[d];
  c == null || c.applyProjectionStyles(h, r);
  for (d in o) h.setProperty(d, o[d]);
}
function tg(i, l) {
  return l.max === l.min ? 0 : (i / (l.max - l.min)) * 100;
}
const us = {
    correct: (i, l) => {
      if (!l.target) return i;
      if (typeof i == 'string')
        if (W.test(i)) i = parseFloat(i);
        else return i;
      const o = tg(i, l.target.x),
        r = tg(i, l.target.y);
      return `${o}% ${r}%`;
    },
  },
  q3 = {
    correct: (i, { treeScale: l, projectionDelta: o }) => {
      const r = i,
        c = bn.parse(i);
      if (c.length > 5) return r;
      const h = bn.createTransformer(i),
        d = typeof c[0] != 'number' ? 1 : 0,
        m = o.x.scale * l.x,
        x = o.y.scale * l.y;
      ((c[0 + d] /= m), (c[1 + d] /= x));
      const g = Bt(m, x, 0.5);
      return (
        typeof c[2 + d] == 'number' && (c[2 + d] /= g),
        typeof c[3 + d] == 'number' && (c[3 + d] /= g),
        h(c)
      );
    },
  },
  ld = {
    borderRadius: { ...us, applyTo: [...Rd] },
    borderTopLeftRadius: us,
    borderTopRightRadius: us,
    borderBottomLeftRadius: us,
    borderBottomRightRadius: us,
    boxShadow: q3,
  };
function i1(i, { layout: l, layoutId: o }) {
  return (
    cl.has(i) || i.startsWith('origin') || ((l || o !== void 0) && (!!ld[i] || i === 'opacity'))
  );
}
function Hd(i, l, o) {
  var d;
  const r = i.style,
    c = l == null ? void 0 : l.style,
    h = {};
  if (!r) return h;
  for (const m in r)
    (fe(r[m]) ||
      (c && fe(c[m])) ||
      i1(m, i) ||
      ((d = o == null ? void 0 : o.getValue(m)) == null ? void 0 : d.liveStyle) !== void 0) &&
      (h[m] = r[m]);
  return h;
}
function G3(i) {
  return window.getComputedStyle(i);
}
class X3 extends Iv {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = a1));
  }
  mount(l) {
    (Oo(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, o) {
    var r;
    if (cl.has(o)) return (r = this.projection) != null && r.isProjecting ? Qf(o) : oT(l, o);
    {
      const c = G3(l),
        h = (dv(o) ? c.getPropertyValue(o) : c[o]) || 0;
      return typeof h == 'string' ? h.trim() : h;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: o }) {
    return n1(l, o);
  }
  build(l, o, r) {
    Ld(l, o, r.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return Hd(l, o, r);
  }
}
const Q3 = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  Z3 = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function K3(i, l, o = 1, r = 0, c = !0) {
  i.pathLength = 1;
  const h = c ? Q3 : Z3;
  ((i[h.offset] = `${-r}`), (i[h.array] = `${l} ${o}`));
}
const k3 = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function l1(
  i,
  { attrX: l, attrY: o, attrScale: r, pathLength: c, pathSpacing: h = 1, pathOffset: d = 0, ...m },
  x,
  g,
  v
) {
  if ((Ld(i, m, g), x)) {
    i.style.viewBox && (i.attrs.viewBox = i.style.viewBox);
    return;
  }
  ((i.attrs = i.style), (i.style = {}));
  const { attrs: p, style: S } = i;
  (p.transform && ((S.transform = p.transform), delete p.transform),
    (S.transform || p.transformOrigin) &&
      ((S.transformOrigin = p.transformOrigin ?? '50% 50%'), delete p.transformOrigin),
    S.transform &&
      ((S.transformBox = (v == null ? void 0 : v.transformBox) ?? 'fill-box'),
      delete p.transformBox));
  for (const E of k3) p[E] !== void 0 && ((S[E] = p[E]), delete p[E]);
  (l !== void 0 && (p.x = l),
    o !== void 0 && (p.y = o),
    r !== void 0 && (p.scale = r),
    c !== void 0 && K3(p, c, h, d, !1));
}
const s1 = new Set([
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
  u1 = (i) => typeof i == 'string' && i.toLowerCase() === 'svg';
function J3(i, l, o, r) {
  a1(i, l, void 0, r);
  for (const c in l.attrs) i.setAttribute(s1.has(c) ? c : Od(c), l.attrs[c]);
}
function o1(i, l, o) {
  const r = Hd(i, l, o);
  for (const c in i)
    if (fe(i[c]) || fe(l[c])) {
      const h = rl.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      r[h] = i[c];
    }
  return r;
}
class P3 extends Iv {
  constructor() {
    (super(...arguments),
      (this.type = 'svg'),
      (this.isSVGTag = !1),
      (this.measureInstanceViewportBox = le));
  }
  getBaseTargetFromProps(l, o) {
    return l[o];
  }
  readValueFromInstance(l, o) {
    if (cl.has(o)) {
      const r = Gv(o);
      return (r && r.default) || 0;
    }
    return ((o = s1.has(o) ? o : Od(o)), l.getAttribute(o));
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return o1(l, o, r);
  }
  build(l, o, r) {
    l1(l, o, this.isSVGTag, r.transformTemplate, r.style);
  }
  renderInstance(l, o, r, c) {
    J3(l, o, r, c);
  }
  mount(l) {
    ((this.isSVGTag = u1(l.tagName)), super.mount(l));
  }
}
const F3 = Bd.length;
function r1(i) {
  if (!i) return;
  if (!i.isControllingVariants) {
    const o = i.parent ? r1(i.parent) || {} : {};
    return (i.props.initial !== void 0 && (o.initial = i.props.initial), o);
  }
  const l = {};
  for (let o = 0; o < F3; o++) {
    const r = Bd[o],
      c = i.props[r];
    (bs(c) || c === !1) && (l[r] = c);
  }
  return l;
}
function c1(i, l) {
  if (!Array.isArray(l)) return !1;
  const o = l.length;
  if (o !== i.length) return !1;
  for (let r = 0; r < o; r++) if (l[r] !== i[r]) return !1;
  return !0;
}
const $3 = [...Ud].reverse(),
  I3 = Ud.length;
function W3(i) {
  return (l) => Promise.all(l.map(({ animation: o, options: r }) => PT(i, o, r)));
}
function tw(i) {
  let l = W3(i),
    o = eg(),
    r = !0,
    c = !1;
  const h = (g) => (v, p) => {
    var E;
    const S = ci(
      i,
      p,
      g === 'exit' ? ((E = i.presenceContext) == null ? void 0 : E.custom) : void 0
    );
    if (S) {
      const { transition: C, transitionEnd: _, ...z } = S;
      v = { ...v, ...z, ..._ };
    }
    return v;
  };
  function d(g) {
    l = g(i);
  }
  function m(g) {
    const { props: v } = i,
      p = r1(i.parent) || {},
      S = [],
      E = new Set();
    let C = {},
      _ = 1 / 0;
    for (let V = 0; V < I3; V++) {
      const Y = $3[V],
        H = o[Y],
        G = v[Y] !== void 0 ? v[Y] : p[Y],
        k = bs(G),
        lt = Y === g ? H.isActive : null;
      lt === !1 && (_ = V);
      let X = G === p[Y] && G !== v[Y] && k;
      if (
        (X && (r || c) && i.manuallyAnimateOnMount && (X = !1),
        (H.protectedKeys = { ...C }),
        (!H.isActive && lt === null) || (!G && !H.prevProp) || zo(G) || typeof G == 'boolean')
      )
        continue;
      if (Y === 'exit' && H.isActive && lt !== !0) {
        H.prevResolvedValues && (C = { ...C, ...H.prevResolvedValues });
        continue;
      }
      const Q = ew(H.prevProp, G);
      let it = Q || (Y === g && H.isActive && !X && k) || (V > _ && k),
        J = !1;
      const mt = Array.isArray(G) ? G : [G];
      let xt = mt.reduce(h(Y), {});
      lt === !1 && (xt = {});
      const { prevResolvedValues: Ft = {} } = H,
        $t = { ...Ft, ...xt },
        Ct = (F) => {
          ((it = !0), E.has(F) && ((J = !0), E.delete(F)), (H.needsAnimating[F] = !0));
          const ct = i.getValue(F);
          ct && (ct.liveStyle = !1);
        };
      for (const F in $t) {
        const ct = xt[F],
          ht = Ft[F];
        if (C.hasOwnProperty(F)) continue;
        let It = !1;
        (Ff(ct) && Ff(ht) ? (It = !c1(ct, ht) || Q) : (It = ct !== ht),
          It
            ? ct != null
              ? Ct(F)
              : E.add(F)
            : ct !== void 0 && E.has(F)
              ? Ct(F)
              : (H.protectedKeys[F] = !0));
      }
      ((H.prevProp = G),
        (H.prevResolvedValues = xt),
        H.isActive && (C = { ...C, ...xt }),
        (r || c) && i.blockInitialAnimation && (it = !1));
      const Z = X && Q;
      it &&
        (!Z || J) &&
        S.push(
          ...mt.map((F) => {
            const ct = { type: Y };
            if (typeof F == 'string' && (r || c) && !Z && i.manuallyAnimateOnMount && i.parent) {
              const { parent: ht } = i,
                It = ci(ht, F);
              if (ht.enteringChildren && It) {
                const { delayChildren: Ye } = It.transition || {};
                ct.delay = zv(ht.enteringChildren, i, Ye);
              }
            }
            return { animation: F, options: ct };
          })
        );
    }
    if (E.size) {
      const V = {};
      if (typeof v.initial != 'boolean') {
        const Y = ci(i, Array.isArray(v.initial) ? v.initial[0] : v.initial);
        Y && Y.transition && (V.transition = Y.transition);
      }
      (E.forEach((Y) => {
        const H = i.getBaseTarget(Y),
          G = i.getValue(Y);
        (G && (G.liveStyle = !0), (V[Y] = H ?? null));
      }),
        S.push({ animation: V }));
    }
    let z = !!S.length;
    return (
      r && (v.initial === !1 || v.initial === v.animate) && !i.manuallyAnimateOnMount && (z = !1),
      (r = !1),
      (c = !1),
      z ? l(S) : Promise.resolve()
    );
  }
  function x(g, v) {
    var S;
    if (o[g].isActive === v) return Promise.resolve();
    ((S = i.variantChildren) == null ||
      S.forEach((E) => {
        var C;
        return (C = E.animationState) == null ? void 0 : C.setActive(g, v);
      }),
      (o[g].isActive = v));
    const p = m(g);
    for (const E in o) o[E].protectedKeys = {};
    return p;
  }
  return {
    animateChanges: m,
    setActive: x,
    setAnimateFunction: d,
    getState: () => o,
    reset: () => {
      ((o = eg()), (c = !0));
    },
  };
}
function ew(i, l) {
  return typeof l == 'string' ? l !== i : Array.isArray(l) ? !c1(l, i) : !1;
}
function li(i = !1) {
  return { isActive: i, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function eg() {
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
function sd(i, l) {
  ((i.min = l.min), (i.max = l.max));
}
function vn(i, l) {
  (sd(i.x, l.x), sd(i.y, l.y));
}
function ng(i, l) {
  ((i.translate = l.translate),
    (i.scale = l.scale),
    (i.originPoint = l.originPoint),
    (i.origin = l.origin));
}
const f1 = 1e-4,
  nw = 1 - f1,
  aw = 1 + f1,
  d1 = 0.01,
  iw = 0 - d1,
  lw = 0 + d1;
function Oe(i) {
  return i.max - i.min;
}
function sw(i, l, o) {
  return Math.abs(i - l) <= o;
}
function ag(i, l, o, r = 0.5) {
  ((i.origin = r),
    (i.originPoint = Bt(l.min, l.max, i.origin)),
    (i.scale = Oe(o) / Oe(l)),
    (i.translate = Bt(o.min, o.max, i.origin) - i.originPoint),
    ((i.scale >= nw && i.scale <= aw) || isNaN(i.scale)) && (i.scale = 1),
    ((i.translate >= iw && i.translate <= lw) || isNaN(i.translate)) && (i.translate = 0));
}
function hs(i, l, o, r) {
  (ag(i.x, l.x, o.x, r ? r.originX : void 0), ag(i.y, l.y, o.y, r ? r.originY : void 0));
}
function ig(i, l, o, r = 0) {
  const c = r ? Bt(o.min, o.max, r) : o.min;
  ((i.min = c + l.min), (i.max = i.min + Oe(l)));
}
function uw(i, l, o, r) {
  (ig(i.x, l.x, o.x, r == null ? void 0 : r.x), ig(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function lg(i, l, o, r = 0) {
  const c = r ? Bt(o.min, o.max, r) : o.min;
  ((i.min = l.min - c), (i.max = i.min + Oe(l)));
}
function Ao(i, l, o, r) {
  (lg(i.x, l.x, o.x, r == null ? void 0 : r.x), lg(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function sg(i, l, o, r, c) {
  return ((i -= l), (i = Eo(i, 1 / o, r)), c !== void 0 && (i = Eo(i, 1 / c, r)), i);
}
function ow(i, l = 0, o = 1, r = 0.5, c, h = i, d = i) {
  if (
    (Vn.test(l) && ((l = parseFloat(l)), (l = Bt(d.min, d.max, l / 100) - d.min)),
    typeof l != 'number')
  )
    return;
  let m = Bt(h.min, h.max, r);
  (i === h && (m -= l), (i.min = sg(i.min, l, o, m, c)), (i.max = sg(i.max, l, o, m, c)));
}
function ug(i, l, [o, r, c], h, d) {
  ow(i, l[o], l[r], l[c], l.scale, h, d);
}
const rw = ['x', 'scaleX', 'originX'],
  cw = ['y', 'scaleY', 'originY'];
function og(i, l, o, r) {
  (ug(i.x, l, rw, o ? o.x : void 0, r ? r.x : void 0),
    ug(i.y, l, cw, o ? o.y : void 0, r ? r.y : void 0));
}
function rg(i) {
  return i.translate === 0 && i.scale === 1;
}
function h1(i) {
  return rg(i.x) && rg(i.y);
}
function cg(i, l) {
  return i.min === l.min && i.max === l.max;
}
function fw(i, l) {
  return cg(i.x, l.x) && cg(i.y, l.y);
}
function fg(i, l) {
  return Math.round(i.min) === Math.round(l.min) && Math.round(i.max) === Math.round(l.max);
}
function m1(i, l) {
  return fg(i.x, l.x) && fg(i.y, l.y);
}
function dg(i) {
  return Oe(i.x) / Oe(i.y);
}
function hg(i, l) {
  return i.translate === l.translate && i.scale === l.scale && i.originPoint === l.originPoint;
}
function zn(i) {
  return [i('x'), i('y')];
}
function dw(i, l, o) {
  let r = '';
  const c = i.x.translate / l.x,
    h = i.y.translate / l.y,
    d = (o == null ? void 0 : o.z) || 0;
  if (
    ((c || h || d) && (r = `translate3d(${c}px, ${h}px, ${d}px) `),
    (l.x !== 1 || l.y !== 1) && (r += `scale(${1 / l.x}, ${1 / l.y}) `),
    o)
  ) {
    const {
      transformPerspective: g,
      rotate: v,
      pathRotation: p,
      rotateX: S,
      rotateY: E,
      skewX: C,
      skewY: _,
    } = o;
    (g && (r = `perspective(${g}px) ${r}`),
      v && (r += `rotate(${v}deg) `),
      p && (r += `rotate(${p}deg) `),
      S && (r += `rotateX(${S}deg) `),
      E && (r += `rotateY(${E}deg) `),
      C && (r += `skewX(${C}deg) `),
      _ && (r += `skewY(${_}deg) `));
  }
  const m = i.x.scale * l.x,
    x = i.y.scale * l.y;
  return ((m !== 1 || x !== 1) && (r += `scale(${m}, ${x})`), r || 'none');
}
const hw = Rd.length,
  mg = (i) => (typeof i == 'string' ? parseFloat(i) : i),
  pg = (i) => typeof i == 'number' || W.test(i);
function mw(i, l, o, r, c, h) {
  c
    ? ((i.opacity = Bt(0, o.opacity ?? 1, pw(r))), (i.opacityExit = Bt(l.opacity ?? 1, 0, yw(r))))
    : h && (i.opacity = Bt(l.opacity ?? 1, o.opacity ?? 1, r));
  for (let d = 0; d < hw; d++) {
    const m = Rd[d];
    let x = yg(l, m),
      g = yg(o, m);
    if (x === void 0 && g === void 0) continue;
    (x || (x = 0),
      g || (g = 0),
      x === 0 || g === 0 || pg(x) === pg(g)
        ? ((i[m] = Math.max(Bt(mg(x), mg(g), r), 0)), (Vn.test(g) || Vn.test(x)) && (i[m] += '%'))
        : (i[m] = g));
  }
  (l.rotate || o.rotate) && (i.rotate = Bt(l.rotate || 0, o.rotate || 0, r));
}
function yg(i, l) {
  return i[l] !== void 0 ? i[l] : i.borderRadius;
}
const pw = p1(0, 0.5, sv),
  yw = p1(0.5, 0.95, fn);
function p1(i, l, o) {
  return (r) => (r < i ? 0 : r > l ? 1 : o(vs(i, l, r)));
}
function gw(i, l, o) {
  const r = fe(i) ? i : fi(i);
  return (r.start(Dd('', r, l, o)), r.animation);
}
function Ss(i, l, o, r = { passive: !0 }) {
  return (i.addEventListener(l, o, r), () => i.removeEventListener(l, o, r));
}
const vw = (i, l) => i.depth - l.depth;
class xw {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (gd(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (go(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(vw), (this.isDirty = !1), this.children.forEach(l));
  }
}
function bw(i, l) {
  const o = je.now(),
    r = ({ timestamp: c }) => {
      const h = c - o;
      h >= l && (na(r), i(h - l));
    };
  return (Lt.setup(r, !0), () => na(r));
}
function po(i) {
  return fe(i) ? i.get() : i;
}
class Sw {
  constructor() {
    this.members = [];
  }
  add(l) {
    gd(this.members, l);
    for (let o = this.members.length - 1; o >= 0; o--) {
      const r = this.members[o];
      if (r === l || r === this.lead || r === this.prevLead) continue;
      const c = r.instance;
      (!c || c.isConnected === !1) && !r.snapshot && (go(this.members, r), r.unmount());
    }
    l.scheduleRender();
  }
  remove(l) {
    if ((go(this.members, l), l === this.prevLead && (this.prevLead = void 0), l === this.lead)) {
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
      const { layoutDependency: h } = r.options,
        { layoutDependency: d } = l.options;
      ((h === void 0 || h !== d) &&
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
      var o, r, c, h, d;
      ((r = (o = l.options).onExitComplete) == null || r.call(o),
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
const yo = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 },
  Df = ['', 'X', 'Y', 'Z'],
  Tw = 1e3;
let ww = 0;
function jf(i, l, o, r) {
  const { latestValues: c } = l;
  c[i] && ((o[i] = c[i]), l.setStaticValue(i, 0), r && (r[i] = 0));
}
function y1(i) {
  if (((i.hasCheckedOptimisedAppear = !0), i.root === i)) return;
  const { visualElement: l } = i.options;
  if (!l) return;
  const o = Lv(l);
  if (window.MotionHasOptimisedAnimation(o, 'transform')) {
    const { layout: c, layoutId: h } = i.options;
    window.MotionCancelOptimisedAnimation(o, 'transform', Lt, !(c || h));
  }
  const { parent: r } = i;
  r && !r.hasCheckedOptimisedAppear && y1(r);
}
function g1({
  attachResizeListener: i,
  defaultParent: l,
  measureScroll: o,
  checkIsScrollRoot: r,
  resetTransform: c,
}) {
  return class {
    constructor(d = {}, m = l == null ? void 0 : l()) {
      ((this.id = ww++),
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
            this.nodes.forEach(Nw),
            this.nodes.forEach(Rw),
            this.nodes.forEach(zw),
            this.nodes.forEach(Cw));
        }),
        (this.resolvedRelativeTargetAt = 0),
        (this.linkedParentVersion = 0),
        (this.hasProjected = !1),
        (this.isVisible = !0),
        (this.animationProgress = 0),
        (this.sharedNodes = new Map()),
        (this.latestValues = d),
        (this.root = m ? m.root || m : this),
        (this.path = m ? [...m.path, m] : []),
        (this.parent = m),
        (this.depth = m ? m.depth + 1 : 0));
      for (let x = 0; x < this.path.length; x++) this.path[x].shouldResetTransform = !0;
      this.root === this && (this.nodes = new xw());
    }
    addEventListener(d, m) {
      return (
        this.eventHandlers.has(d) || this.eventHandlers.set(d, new vd()),
        this.eventHandlers.get(d).add(m)
      );
    }
    notifyListeners(d, ...m) {
      const x = this.eventHandlers.get(d);
      x && x.notify(...m);
    }
    hasListeners(d) {
      return this.eventHandlers.has(d);
    }
    mount(d) {
      if (this.instance) return;
      ((this.isSVG = Vd(d) && !E3(d)), (this.instance = d));
      const { layoutId: m, layout: x, visualElement: g } = this.options;
      if (
        (g && !g.current && g.mount(d),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        this.root.hasTreeAnimated && (x || m) && (this.isLayoutDirty = !0),
        i)
      ) {
        let v,
          p = 0;
        const S = () => (this.root.updateBlockedByResize = !1);
        (Lt.read(() => {
          p = window.innerWidth;
        }),
          i(d, () => {
            const E = window.innerWidth;
            E !== p &&
              ((p = E),
              (this.root.updateBlockedByResize = !0),
              v && v(),
              (v = bw(S, 250)),
              yo.hasAnimatedSinceResize &&
                ((yo.hasAnimatedSinceResize = !1), this.nodes.forEach(xg)));
          }));
      }
      (m && this.root.registerSharedNode(m, this),
        this.options.animate !== !1 &&
          g &&
          (m || x) &&
          this.addEventListener(
            'didUpdate',
            ({ delta: v, hasLayoutChanged: p, hasRelativeLayoutChanged: S, layout: E }) => {
              if (this.isTreeAnimationBlocked()) {
                ((this.target = void 0), (this.relativeTarget = void 0));
                return;
              }
              const C = this.options.transition || g.getDefaultTransition() || Lw,
                { onLayoutAnimationStart: _, onLayoutAnimationComplete: z } = g.getProps(),
                V = !this.targetLayout || !m1(this.targetLayout, E),
                Y = !p && S;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                Y ||
                (p && (V || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const H = { ...Md(C, 'layout'), onPlay: _, onComplete: z };
                ((g.shouldReduceMotion || this.options.layoutRoot) &&
                  ((H.delay = 0), (H.type = !1)),
                  this.startAnimation(H),
                  this.setAnimationOrigin(v, Y, H.path));
              } else
                (p || xg(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete());
              this.targetLayout = E;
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
        na(this.updateProjection));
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
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(_w), this.animationId++);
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
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && y1(this),
        !this.root.isUpdating && this.root.startUpdate(),
        this.isLayoutDirty)
      )
        return;
      this.isLayoutDirty = !0;
      for (let v = 0; v < this.path.length; v++) {
        const p = this.path[v];
        ((p.shouldResetTransform = !0),
          (typeof p.latestValues.x == 'string' || typeof p.latestValues.y == 'string') &&
            (p.isLayoutDirty = !0),
          p.updateScroll('snapshot'),
          p.options.layoutRoot && p.willUpdate(!1));
      }
      const { layoutId: m, layout: x } = this.options;
      if (m === void 0 && !x) return;
      const g = this.getTransformTemplate();
      ((this.prevTransformTemplateValue = g ? g(this.latestValues, '') : void 0),
        this.updateSnapshot(),
        d && this.notifyListeners('willUpdate'));
    }
    update() {
      if (((this.updateScheduled = !1), this.isUpdateBlocked())) {
        const x = this.updateBlockedByResize;
        (this.unblockUpdate(),
          (this.updateBlockedByResize = !1),
          this.clearAllSnapshots(),
          x && this.nodes.forEach(Dw),
          this.nodes.forEach(gg));
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(vg);
        return;
      }
      ((this.animationCommitId = this.animationId),
        this.isUpdating
          ? ((this.isUpdating = !1),
            this.nodes.forEach(jw),
            this.nodes.forEach(Ow),
            this.nodes.forEach(Ew),
            this.nodes.forEach(Aw))
          : this.nodes.forEach(vg),
        this.clearAllSnapshots());
      const m = je.now();
      ((Te.delta = Un(0, 1e3 / 60, m - Te.timestamp)),
        (Te.timestamp = m),
        (Te.isProcessing = !0),
        Sf.update.process(Te),
        Sf.preRender.process(Te),
        Sf.render.process(Te),
        (Te.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), zd.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(Mw), this.sharedNodes.forEach(Vw));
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
          !Oe(this.snapshot.measuredBox.x) &&
          !Oe(this.snapshot.measuredBox.y) &&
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
        this.layoutCorrected || (this.layoutCorrected = le()),
        (this.isLayoutDirty = !1),
        (this.projectionDelta = void 0),
        this.notifyListeners('measure', this.layout.layoutBox));
      const { visualElement: m } = this.options;
      m && m.notify('LayoutMeasure', this.layout.layoutBox, d ? d.layoutBox : void 0);
    }
    updateScroll(d = 'measure') {
      let m = !!(this.options.layoutScroll && this.instance);
      if (
        (this.scroll &&
          this.scroll.animationId === this.root.animationId &&
          this.scroll.phase === d &&
          (m = !1),
        m && this.instance)
      ) {
        const x = r(this.instance);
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
        m = this.projectionDelta && !h1(this.projectionDelta),
        x = this.getTransformTemplate(),
        g = x ? x(this.latestValues, '') : void 0,
        v = g !== this.prevTransformTemplateValue;
      d &&
        this.instance &&
        (m || si(this.latestValues) || v) &&
        (c(this.instance, g), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(d = !0) {
      const m = this.measurePageBox();
      let x = this.removeElementScroll(m);
      return (
        d && (x = this.removeTransform(x)),
        Hw(x),
        {
          animationId: this.root.animationId,
          measuredBox: m,
          layoutBox: x,
          latestValues: {},
          source: this.id,
        }
      );
    }
    measurePageBox() {
      var g;
      const { visualElement: d } = this.options;
      if (!d) return le();
      const m = d.measureViewportBox();
      if (!(((g = this.scroll) == null ? void 0 : g.wasRoot) || this.path.some(Yw))) {
        const { scroll: v } = this.root;
        v && (_n(m.x, v.offset.x), _n(m.y, v.offset.y));
      }
      return m;
    }
    removeElementScroll(d) {
      var x;
      const m = le();
      if ((vn(m, d), (x = this.scroll) != null && x.wasRoot)) return m;
      for (let g = 0; g < this.path.length; g++) {
        const v = this.path[g],
          { scroll: p, options: S } = v;
        v !== this.root &&
          p &&
          S.layoutScroll &&
          (p.wasRoot && vn(m, d), _n(m.x, p.offset.x), _n(m.y, p.offset.y));
      }
      return m;
    }
    applyTransform(d, m = !1, x) {
      var v, p;
      const g = x || le();
      vn(g, d);
      for (let S = 0; S < this.path.length; S++) {
        const E = this.path[S];
        (!m &&
          E.options.layoutScroll &&
          E.scroll &&
          E !== E.root &&
          (_n(g.x, -E.scroll.offset.x), _n(g.y, -E.scroll.offset.y)),
          si(E.latestValues) &&
            mo(g, E.latestValues, (v = E.layout) == null ? void 0 : v.layoutBox));
      }
      return (
        si(this.latestValues) &&
          mo(g, this.latestValues, (p = this.layout) == null ? void 0 : p.layoutBox),
        g
      );
    }
    removeTransform(d) {
      var x;
      const m = le();
      vn(m, d);
      for (let g = 0; g < this.path.length; g++) {
        const v = this.path[g];
        if (!si(v.latestValues)) continue;
        let p;
        (v.instance &&
          (ad(v.latestValues) && v.updateSnapshot(), (p = le()), vn(p, v.measurePageBox())),
          og(m, v.latestValues, (x = v.snapshot) == null ? void 0 : x.layoutBox, p));
      }
      return (si(this.latestValues) && og(m, this.latestValues), m);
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
        this.relativeParent.resolvedRelativeTargetAt !== Te.timestamp &&
        this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(d = !1) {
      var E;
      const m = this.getLead();
      (this.isProjectionDirty || (this.isProjectionDirty = m.isProjectionDirty),
        this.isTransformDirty || (this.isTransformDirty = m.isTransformDirty),
        this.isSharedProjectionDirty || (this.isSharedProjectionDirty = m.isSharedProjectionDirty));
      const x = !!this.resumingFrom || this !== m;
      if (!(
        d ||
        (x && this.isSharedProjectionDirty) ||
        this.isProjectionDirty ||
        ((E = this.parent) != null && E.isProjectionDirty) ||
        this.attemptToResolveRelativeTarget ||
        this.root.updateBlockedByResize
      ))
        return;
      const { layout: v, layoutId: p } = this.options;
      if (!this.layout || !(v || p)) return;
      this.resolvedRelativeTargetAt = Te.timestamp;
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
              uw(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : vn(this.target, this.layout.layoutBox),
                e1(this.target, this.targetDelta))
              : vn(this.target, this.layout.layoutBox),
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
      if (!(!this.parent || ad(this.parent.latestValues) || t1(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!(
        (this.relativeTarget || this.targetDelta || this.options.layoutRoot) &&
        this.layout
      );
    }
    createRelativeTarget(d, m, x) {
      ((this.relativeParent = d),
        (this.linkedParentVersion = d.layoutVersion),
        this.forceRelativeParentToResolveTarget(),
        (this.relativeTarget = le()),
        (this.relativeTargetOrigin = le()),
        Ao(this.relativeTargetOrigin, m, x, this.options.layoutAnchor || void 0),
        vn(this.relativeTarget, this.relativeTargetOrigin));
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var C;
      const d = this.getLead(),
        m = !!this.resumingFrom || this !== d;
      let x = !0;
      if (
        ((this.isProjectionDirty || ((C = this.parent) != null && C.isProjectionDirty)) && (x = !1),
        m && (this.isSharedProjectionDirty || this.isTransformDirty) && (x = !1),
        this.resolvedRelativeTargetAt === Te.timestamp && (x = !1),
        x)
      )
        return;
      const { layout: g, layoutId: v } = this.options;
      if (
        ((this.isTreeAnimating = !!(
          (this.parent && this.parent.isTreeAnimating) ||
          this.currentAnimation ||
          this.pendingAnimation
        )),
        this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0),
        !this.layout || !(g || v))
      )
        return;
      vn(this.layoutCorrected, this.layout.layoutBox);
      const p = this.treeScale.x,
        S = this.treeScale.y;
      (U3(this.layoutCorrected, this.treeScale, this.path, m),
        d.layout &&
          !d.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((d.target = d.layout.layoutBox), (d.targetWithTransforms = le())));
      const { target: E } = d;
      if (!E) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      (!this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (ng(this.prevProjectionDelta.x, this.projectionDelta.x),
          ng(this.prevProjectionDelta.y, this.projectionDelta.y)),
        hs(this.projectionDelta, this.layoutCorrected, E, this.latestValues),
        (this.treeScale.x !== p ||
          this.treeScale.y !== S ||
          !hg(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !hg(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners('projectionUpdate', E)));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(d = !0) {
      var m;
      if (((m = this.options.visualElement) == null || m.scheduleRender(), d)) {
        const x = this.getStack();
        x && x.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      ((this.prevProjectionDelta = sl()),
        (this.projectionDelta = sl()),
        (this.projectionDeltaWithTransform = sl()));
    }
    setAnimationOrigin(d, m = !1, x) {
      const g = this.snapshot,
        v = g ? g.latestValues : {},
        p = { ...this.latestValues },
        S = sl();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !m));
      const E = le(),
        C = g ? g.source : void 0,
        _ = this.layout ? this.layout.source : void 0,
        z = C !== _,
        V = this.getStack(),
        Y = !V || V.members.length <= 1,
        H = !!(z && !Y && this.options.crossfade === !0 && !this.path.some(Bw));
      this.animationProgress = 0;
      let G;
      const k = x == null ? void 0 : x.interpolateProjection(d);
      ((this.mixTargetDelta = (lt) => {
        const X = lt / 1e3,
          Q = k == null ? void 0 : k(X);
        (Q
          ? ((S.x.translate = Q.x),
            (S.x.scale = Bt(d.x.scale, 1, X)),
            (S.x.origin = d.x.origin),
            (S.x.originPoint = d.x.originPoint),
            (S.y.translate = Q.y),
            (S.y.scale = Bt(d.y.scale, 1, X)),
            (S.y.origin = d.y.origin),
            (S.y.originPoint = d.y.originPoint))
          : (bg(S.x, d.x, X), bg(S.y, d.y, X)),
          this.setTargetDelta(S),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (Ao(
              E,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            Uw(this.relativeTarget, this.relativeTargetOrigin, E, X),
            G && fw(this.relativeTarget, G) && (this.isProjectionDirty = !1),
            G || (G = le()),
            vn(G, this.relativeTarget)),
          z && ((this.animationValues = p), mw(p, v, this.latestValues, X, H, Y)),
          Q &&
            Q.rotate !== void 0 &&
            (this.animationValues || (this.animationValues = p),
            (this.animationValues.pathRotation = Q.rotate)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = X));
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0));
    }
    startAnimation(d) {
      var m, x, g;
      (this.notifyListeners('animationStart'),
        (m = this.currentAnimation) == null || m.stop(),
        (g = (x = this.resumingFrom) == null ? void 0 : x.currentAnimation) == null || g.stop(),
        this.pendingAnimation && (na(this.pendingAnimation), (this.pendingAnimation = void 0)),
        (this.pendingAnimation = Lt.update(() => {
          ((yo.hasAnimatedSinceResize = !0),
            this.motionValue || (this.motionValue = fi(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = gw(this.motionValue, [0, 1e3], {
              ...d,
              velocity: 0,
              isSync: !0,
              onUpdate: (v) => {
                (this.mixTargetDelta(v), d.onUpdate && d.onUpdate(v));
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
        (this.mixTargetDelta && this.mixTargetDelta(Tw), this.currentAnimation.stop()),
        this.completeAnimation());
    }
    applyTransformsToTarget() {
      const d = this.getLead();
      let { targetWithTransforms: m, target: x, layout: g, latestValues: v } = d;
      if (!(!m || !x || !g)) {
        if (
          this !== d &&
          this.layout &&
          g &&
          v1(this.options.animationType, this.layout.layoutBox, g.layoutBox)
        ) {
          x = this.target || le();
          const p = Oe(this.layout.layoutBox.x);
          ((x.x.min = d.target.x.min), (x.x.max = x.x.min + p));
          const S = Oe(this.layout.layoutBox.y);
          ((x.y.min = d.target.y.min), (x.y.max = x.y.min + S));
        }
        (vn(m, x), mo(m, v), hs(this.projectionDeltaWithTransform, this.layoutCorrected, m, v));
      }
    }
    registerSharedNode(d, m) {
      (this.sharedNodes.has(d) || this.sharedNodes.set(d, new Sw()),
        this.sharedNodes.get(d).add(m));
      const g = m.options.initialPromotionConfig;
      m.promote({
        transition: g ? g.transition : void 0,
        preserveFollowOpacity:
          g && g.shouldPreserveFollowOpacity ? g.shouldPreserveFollowOpacity(m) : void 0,
      });
    }
    isLead() {
      const d = this.getStack();
      return d ? d.lead === this : !0;
    }
    getLead() {
      var m;
      const { layoutId: d } = this.options;
      return d ? ((m = this.getStack()) == null ? void 0 : m.lead) || this : this;
    }
    getPrevLead() {
      var m;
      const { layoutId: d } = this.options;
      return d ? ((m = this.getStack()) == null ? void 0 : m.prevLead) : void 0;
    }
    getStack() {
      const { layoutId: d } = this.options;
      if (d) return this.root.sharedNodes.get(d);
    }
    promote({ needsReset: d, transition: m, preserveFollowOpacity: x } = {}) {
      const g = this.getStack();
      (g && g.promote(this, x),
        d && ((this.projectionDelta = void 0), (this.needsReset = !0)),
        m && this.setOptions({ transition: m }));
    }
    relegate() {
      const d = this.getStack();
      return d ? d.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: d } = this.options;
      if (!d) return;
      let m = !1;
      const { latestValues: x } = d;
      if (
        ((x.z || x.rotate || x.rotateX || x.rotateY || x.rotateZ || x.skewX || x.skewY) && (m = !0),
        !m)
      )
        return;
      const g = {};
      x.z && jf('z', d, g, this.animationValues);
      for (let v = 0; v < Df.length; v++)
        (jf(`rotate${Df[v]}`, d, g, this.animationValues),
          jf(`skew${Df[v]}`, d, g, this.animationValues));
      d.render();
      for (const v in g)
        (d.setStaticValue(v, g[v]), this.animationValues && (this.animationValues[v] = g[v]));
      d.scheduleRender();
    }
    applyProjectionStyles(d, m) {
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
          (d.pointerEvents = po(m == null ? void 0 : m.pointerEvents) || ''),
          (d.transform = x ? x(this.latestValues, '') : 'none'));
        return;
      }
      const g = this.getLead();
      if (!this.projectionDelta || !this.layout || !g.target) {
        (this.options.layoutId &&
          ((d.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1),
          (d.pointerEvents = po(m == null ? void 0 : m.pointerEvents) || '')),
          this.hasProjected &&
            !si(this.latestValues) &&
            ((d.transform = x ? x({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      d.visibility = '';
      const v = g.animationValues || g.latestValues;
      this.applyTransformsToTarget();
      let p = dw(this.projectionDeltaWithTransform, this.treeScale, v);
      (x && (p = x(v, p)), (d.transform = p));
      const { x: S, y: E } = this.projectionDelta;
      ((d.transformOrigin = `${S.origin * 100}% ${E.origin * 100}% 0`),
        g.animationValues
          ? (d.opacity =
              g === this
                ? (v.opacity ?? this.latestValues.opacity ?? 1)
                : this.preserveOpacity
                  ? this.latestValues.opacity
                  : v.opacityExit)
          : (d.opacity =
              g === this
                ? v.opacity !== void 0
                  ? v.opacity
                  : ''
                : v.opacityExit !== void 0
                  ? v.opacityExit
                  : 0));
      for (const C in ld) {
        if (v[C] === void 0) continue;
        const { correct: _, applyTo: z, isCSSVariable: V } = ld[C],
          Y = p === 'none' ? v[C] : _(v[C], g);
        if (z) {
          const H = z.length;
          for (let G = 0; G < H; G++) d[z[G]] = Y;
        } else V ? (this.options.visualElement.renderState.vars[C] = Y) : (d[C] = Y);
      }
      this.options.layoutId &&
        (d.pointerEvents = g === this ? po(m == null ? void 0 : m.pointerEvents) || '' : 'none');
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      (this.root.nodes.forEach((d) => {
        var m;
        return (m = d.currentAnimation) == null ? void 0 : m.stop();
      }),
        this.root.nodes.forEach(gg),
        this.root.sharedNodes.clear());
    }
  };
}
function Ew(i) {
  i.updateLayout();
}
function Aw(i) {
  var o;
  const l = ((o = i.resumeFrom) == null ? void 0 : o.snapshot) || i.snapshot;
  if (i.isLead() && i.layout && l && i.hasListeners('didUpdate')) {
    const { layoutBox: r, measuredBox: c } = i.layout,
      { animationType: h } = i.options,
      d = l.source !== i.layout.source;
    if (h === 'size')
      zn((p) => {
        const S = d ? l.measuredBox[p] : l.layoutBox[p],
          E = Oe(S);
        ((S.min = r[p].min), (S.max = S.min + E));
      });
    else if (h === 'x' || h === 'y') {
      const p = h === 'x' ? 'y' : 'x';
      sd(d ? l.measuredBox[p] : l.layoutBox[p], r[p]);
    } else
      v1(h, l.layoutBox, r) &&
        zn((p) => {
          const S = d ? l.measuredBox[p] : l.layoutBox[p],
            E = Oe(r[p]);
          ((S.max = S.min + E),
            i.relativeTarget &&
              !i.currentAnimation &&
              ((i.isProjectionDirty = !0),
              (i.relativeTarget[p].max = i.relativeTarget[p].min + E)));
        });
    const m = sl();
    hs(m, r, l.layoutBox);
    const x = sl();
    d ? hs(x, i.applyTransform(c, !0), l.measuredBox) : hs(x, r, l.layoutBox);
    const g = !h1(m);
    let v = !1;
    if (!i.resumeFrom) {
      const p = i.getClosestProjectingParent();
      if (p && !p.resumeFrom) {
        const { snapshot: S, layout: E } = p;
        if (S && E) {
          const C = i.options.layoutAnchor || void 0,
            _ = le();
          Ao(_, l.layoutBox, S.layoutBox, C);
          const z = le();
          (Ao(z, r, E.layoutBox, C),
            m1(_, z) || (v = !0),
            p.options.layoutRoot &&
              ((i.relativeTarget = z), (i.relativeTargetOrigin = _), (i.relativeParent = p)));
        }
      }
    }
    i.notifyListeners('didUpdate', {
      layout: r,
      snapshot: l,
      delta: x,
      layoutDelta: m,
      hasLayoutChanged: g,
      hasRelativeLayoutChanged: v,
    });
  } else if (i.isLead()) {
    const { onExitComplete: r } = i.options;
    r && r();
  }
  i.options.transition = void 0;
}
function Nw(i) {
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
function Cw(i) {
  i.isProjectionDirty = i.isSharedProjectionDirty = i.isTransformDirty = !1;
}
function Mw(i) {
  i.clearSnapshot();
}
function gg(i) {
  i.clearMeasurements();
}
function Dw(i) {
  ((i.isLayoutDirty = !0), i.updateLayout());
}
function vg(i) {
  i.isLayoutDirty = !1;
}
function jw(i) {
  i.isAnimationBlocked &&
    i.layout &&
    !i.isLayoutDirty &&
    ((i.snapshot = i.layout), (i.isLayoutDirty = !0));
}
function Ow(i) {
  const { visualElement: l } = i.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), i.resetTransform());
}
function xg(i) {
  (i.finishAnimation(),
    (i.targetDelta = i.relativeTarget = i.target = void 0),
    (i.isProjectionDirty = !0));
}
function Rw(i) {
  i.resolveTargetDelta();
}
function zw(i) {
  i.calcProjection();
}
function _w(i) {
  i.resetSkewAndRotation();
}
function Vw(i) {
  i.removeLeadSnapshot();
}
function bg(i, l, o) {
  ((i.translate = Bt(l.translate, 0, o)),
    (i.scale = Bt(l.scale, 1, o)),
    (i.origin = l.origin),
    (i.originPoint = l.originPoint));
}
function Sg(i, l, o, r) {
  ((i.min = Bt(l.min, o.min, r)), (i.max = Bt(l.max, o.max, r)));
}
function Uw(i, l, o, r) {
  (Sg(i.x, l.x, o.x, r), Sg(i.y, l.y, o.y, r));
}
function Bw(i) {
  return i.animationValues && i.animationValues.opacityExit !== void 0;
}
const Lw = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  Tg = (i) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(i),
  wg = Tg('applewebkit/') && !Tg('chrome/') ? Math.round : fn;
function Eg(i) {
  ((i.min = wg(i.min)), (i.max = wg(i.max)));
}
function Hw(i) {
  (Eg(i.x), Eg(i.y));
}
function v1(i, l, o) {
  return i === 'position' || (i === 'preserve-aspect' && !sw(dg(l), dg(o), 0.2));
}
function Yw(i) {
  var l;
  return i !== i.root && ((l = i.scroll) == null ? void 0 : l.wasRoot);
}
const qw = g1({
    attachResizeListener: (i, l) => Ss(i, 'resize', l),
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
  Of = { current: void 0 },
  x1 = g1({
    measureScroll: (i) => ({ x: i.scrollLeft, y: i.scrollTop }),
    defaultParent: () => {
      if (!Of.current) {
        const i = new qw({});
        (i.mount(window), i.setOptions({ layoutScroll: !0 }), (Of.current = i));
      }
      return Of.current;
    },
    resetTransform: (i, l) => {
      i.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (i) => window.getComputedStyle(i).position === 'fixed',
  }),
  Vo = B.createContext({ transformPagePoint: (i) => i, isStatic: !1, reducedMotion: 'never' });
function Ag(i, l) {
  if (typeof i == 'function') return i(l);
  i != null && (i.current = l);
}
function Gw(...i) {
  return (l) => {
    let o = !1;
    const r = i.map((c) => {
      const h = Ag(c, l);
      return (!o && typeof h == 'function' && (o = !0), h);
    });
    if (o)
      return () => {
        for (let c = 0; c < r.length; c++) {
          const h = r[c];
          typeof h == 'function' ? h() : Ag(i[c], null);
        }
      };
  };
}
function Xw(...i) {
  return B.useCallback(Gw(...i), i);
}
class Qw extends B.Component {
  getSnapshotBeforeUpdate(l) {
    const o = this.props.childRef.current;
    if (ro(o) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const r = o.offsetParent,
        c = (ro(r) && r.offsetWidth) || 0,
        h = (ro(r) && r.offsetHeight) || 0,
        d = getComputedStyle(o),
        m = this.props.sizeRef.current;
      ((m.height = parseFloat(d.height)),
        (m.width = parseFloat(d.width)),
        (m.top = o.offsetTop),
        (m.left = o.offsetLeft),
        (m.right = c - m.width - m.left),
        (m.bottom = h - m.height - m.top),
        (m.direction = d.direction));
    }
    return null;
  }
  componentDidUpdate() {}
  render() {
    return this.props.children;
  }
}
function Zw({ children: i, isPresent: l, anchorX: o, anchorY: r, root: c, pop: h }) {
  var S;
  const d = B.useId(),
    m = B.useRef(null),
    x = B.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: g } = B.useContext(Vo),
    v =
      h !== !1
        ? (((S = i.props) == null ? void 0 : S.ref) ?? (i == null ? void 0 : i.ref))
        : void 0,
    p = Xw(m, v);
  return (
    B.useInsertionEffect(() => {
      const { width: E, height: C, top: _, left: z, right: V, bottom: Y, direction: H } = x.current;
      if (l || h === !1 || !m.current || !E || !C) return;
      const G = H === 'rtl',
        k = o === 'left' ? (G ? `right: ${V}` : `left: ${z}`) : G ? `left: ${z}` : `right: ${V}`,
        lt = r === 'bottom' ? `bottom: ${Y}` : `top: ${_}`;
      m.current.dataset.motionPopId = d;
      const X = document.createElement('style');
      g && (X.nonce = g);
      const Q = c ?? document.head;
      return (
        Q.appendChild(X),
        X.sheet &&
          X.sheet.insertRule(`
          [data-motion-pop-id="${d}"] {
            position: absolute !important;
            width: ${E}px !important;
            height: ${C}px !important;
            ${k}px !important;
            ${lt}px !important;
          }
        `),
        () => {
          var it;
          ((it = m.current) == null || it.removeAttribute('data-motion-pop-id'),
            Q.contains(X) && Q.removeChild(X));
        }
      );
    }, [l]),
    b.jsx(Qw, {
      isPresent: l,
      childRef: m,
      sizeRef: x,
      pop: h,
      children: h === !1 ? i : B.cloneElement(i, { ref: p }),
    })
  );
}
const Kw = ({
  children: i,
  initial: l,
  isPresent: o,
  onExitComplete: r,
  custom: c,
  presenceAffectsLayout: h,
  mode: d,
  anchorX: m,
  anchorY: x,
  root: g,
}) => {
  const v = di(kw),
    p = B.useId(),
    S = B.useRef(o),
    E = B.useRef(r);
  Do(() => {
    ((S.current = o), (E.current = r));
  });
  let C = !0,
    _ = B.useMemo(
      () => (
        (C = !1),
        {
          id: p,
          initial: l,
          isPresent: o,
          custom: c,
          onExitComplete: (z) => {
            v.set(z, !0);
            for (const V of v.values()) if (!V) return;
            r && r();
          },
          register: (z) => (
            v.set(z, !1),
            () => {
              var V;
              (v.delete(z), !S.current && !v.size && ((V = E.current) == null || V.call(E)));
            }
          ),
        }
      ),
      [o, v, r]
    );
  return (
    h && C && (_ = { ..._ }),
    B.useMemo(() => {
      v.forEach((z, V) => v.set(V, !1));
    }, [o]),
    B.useEffect(() => {
      !o && !v.size && r && r();
    }, [o]),
    (i = b.jsx(Zw, {
      pop: d === 'popLayout',
      isPresent: o,
      anchorX: m,
      anchorY: x,
      root: g,
      children: i,
    })),
    b.jsx(jo.Provider, { value: _, children: i })
  );
};
function kw() {
  return new Map();
}
function b1(i = !0) {
  const l = B.useContext(jo);
  if (l === null) return [!0, null];
  const { isPresent: o, onExitComplete: r, register: c } = l,
    h = B.useId();
  B.useEffect(() => {
    if (i) return c(h);
  }, [i]);
  const d = B.useCallback(() => i && r && r(h), [h, r, i]);
  return !o && r ? [!1, d] : [!0];
}
const io = (i) => i.key || '';
function Ng(i) {
  const l = [];
  return (
    B.Children.forEach(i, (o) => {
      B.isValidElement(o) && l.push(o);
    }),
    l
  );
}
const Jw = ({
    children: i,
    custom: l,
    initial: o = !0,
    onExitComplete: r,
    presenceAffectsLayout: c = !0,
    mode: h = 'sync',
    propagate: d = !1,
    anchorX: m = 'left',
    anchorY: x = 'top',
    root: g,
  }) => {
    const [v, p] = b1(d),
      S = B.useMemo(() => Ng(i), [i]),
      E = d && !v ? [] : S.map(io),
      C = B.useRef(!0),
      _ = B.useRef(S),
      z = di(() => new Map()),
      V = B.useRef(new Set()),
      [Y, H] = B.useState(S),
      [G, k] = B.useState(S);
    Do(() => {
      ((C.current = !1), (_.current = S));
      for (let Q = 0; Q < G.length; Q++) {
        const it = io(G[Q]);
        E.includes(it) ? (z.delete(it), V.current.delete(it)) : z.get(it) !== !0 && z.set(it, !1);
      }
    }, [G, E.length, E.join('-')]);
    const lt = [];
    if (S !== Y) {
      let Q = [...S];
      for (let it = 0; it < G.length; it++) {
        const J = G[it],
          mt = io(J);
        E.includes(mt) || (Q.splice(it, 0, J), lt.push(J));
      }
      return (h === 'wait' && lt.length && (Q = lt), k(Ng(Q)), H(S), null);
    }
    const { forceRender: X } = B.useContext(yd);
    return b.jsx(b.Fragment, {
      children: G.map((Q) => {
        const it = io(Q),
          J = d && !v ? !1 : S === G || E.includes(it),
          mt = () => {
            if (V.current.has(it)) return;
            if (z.has(it)) (V.current.add(it), z.set(it, !0));
            else return;
            let xt = !0;
            (z.forEach((Ft) => {
              Ft || (xt = !1);
            }),
              xt && (X == null || X(), k(_.current), d && (p == null || p()), r && r()));
          };
        return b.jsx(
          Kw,
          {
            isPresent: J,
            initial: !C.current || o ? void 0 : !1,
            custom: l,
            presenceAffectsLayout: c,
            mode: h,
            root: g,
            onExitComplete: J ? void 0 : mt,
            anchorX: m,
            anchorY: x,
            children: Q,
          },
          it
        );
      }),
    });
  },
  S1 = B.createContext({ strict: !1 }),
  Cg = {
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
let Mg = !1;
function Pw() {
  if (Mg) return;
  const i = {};
  for (const l in Cg) i[l] = { isEnabled: (o) => Cg[l].some((r) => !!o[r]) };
  ($v(i), (Mg = !0));
}
function T1() {
  return (Pw(), R3());
}
function Fw(i) {
  const l = T1();
  for (const o in i) l[o] = { ...l[o], ...i[o] };
  $v(l);
}
const $w = new Set([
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
function No(i) {
  return (
    i.startsWith('while') ||
    (i.startsWith('drag') && i !== 'draggable') ||
    i.startsWith('layout') ||
    i.startsWith('onTap') ||
    i.startsWith('onPan') ||
    i.startsWith('onLayout') ||
    $w.has(i)
  );
}
let w1 = (i) => !No(i);
function Iw(i) {
  typeof i == 'function' && (w1 = (l) => (l.startsWith('on') ? !No(l) : i(l)));
}
try {
  Iw(require('@emotion/is-prop-valid').default);
} catch {}
function Ww(i, l, o) {
  const r = {};
  for (const c in i)
    (c === 'values' && typeof i.values == 'object') ||
      fe(i[c]) ||
      ((w1(c) ||
        (o === !0 && No(c)) ||
        (!l && !No(c)) ||
        (i.draggable && c.startsWith('onDrag'))) &&
        (r[c] = i[c]));
  return r;
}
const Uo = B.createContext({});
function tE(i, l) {
  if (_o(i)) {
    const { initial: o, animate: r } = i;
    return { initial: o === !1 || bs(o) ? o : void 0, animate: bs(r) ? r : void 0 };
  }
  return i.inherit !== !1 ? l : {};
}
function eE(i) {
  const { initial: l, animate: o } = tE(i, B.useContext(Uo));
  return B.useMemo(() => ({ initial: l, animate: o }), [Dg(l), Dg(o)]);
}
function Dg(i) {
  return Array.isArray(i) ? i.join(' ') : i;
}
const Yd = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function E1(i, l, o) {
  for (const r in l) !fe(l[r]) && !i1(r, o) && (i[r] = l[r]);
}
function nE({ transformTemplate: i }, l) {
  return B.useMemo(() => {
    const o = Yd();
    return (Ld(o, l, i), Object.assign({}, o.vars, o.style));
  }, [l]);
}
function aE(i, l) {
  const o = i.style || {},
    r = {};
  return (E1(r, o, i), Object.assign(r, nE(i, l)), r);
}
function iE(i, l) {
  const o = {},
    r = aE(i, l);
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
const A1 = () => ({ ...Yd(), attrs: {} });
function lE(i, l, o, r) {
  const c = B.useMemo(() => {
    const h = A1();
    return (l1(h, l, u1(r), i.transformTemplate, i.style), { ...h.attrs, style: { ...h.style } });
  }, [l]);
  if (i.style) {
    const h = {};
    (E1(h, i.style, i), (c.style = { ...h, ...c.style }));
  }
  return c;
}
const sE = [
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
function qd(i) {
  return typeof i != 'string' || i.includes('-') ? !1 : !!(sE.indexOf(i) > -1 || /[A-Z]/u.test(i));
}
function uE(i, l, o, { latestValues: r }, c, h = !1, d) {
  const x = ((d ?? qd(i)) ? lE : iE)(l, r, c, i),
    g = Ww(l, typeof i == 'string', h),
    v = i !== B.Fragment ? { ...g, ...x, ref: o } : {},
    { children: p } = l,
    S = B.useMemo(() => (fe(p) ? p.get() : p), [p]);
  return B.createElement(i, { ...v, children: S });
}
function oE({ scrapeMotionValuesFromProps: i, createRenderState: l }, o, r, c) {
  return { latestValues: rE(o, r, c, i), renderState: l() };
}
function rE(i, l, o, r) {
  const c = {},
    h = r(i, {});
  for (const S in h) c[S] = po(h[S]);
  let { initial: d, animate: m } = i;
  const x = _o(i),
    g = Pv(i);
  l &&
    g &&
    !x &&
    i.inherit !== !1 &&
    (d === void 0 && (d = l.initial), m === void 0 && (m = l.animate));
  let v = o ? o.initial === !1 : !1;
  v = v || d === !1;
  const p = v ? m : d;
  if (p && typeof p != 'boolean' && !zo(p)) {
    const S = Array.isArray(p) ? p : [p];
    for (let E = 0; E < S.length; E++) {
      const C = jd(i, S[E]);
      if (C) {
        const { transitionEnd: _, transition: z, ...V } = C;
        for (const Y in V) {
          let H = V[Y];
          if (Array.isArray(H)) {
            const G = v ? H.length - 1 : 0;
            H = H[G];
          }
          H !== null && (c[Y] = H);
        }
        for (const Y in _) c[Y] = _[Y];
      }
    }
  }
  return c;
}
const N1 = (i) => (l, o) => {
    const r = B.useContext(Uo),
      c = B.useContext(jo),
      h = () => oE(i, l, r, c);
    return o ? h() : di(h);
  },
  cE = N1({ scrapeMotionValuesFromProps: Hd, createRenderState: Yd }),
  fE = N1({ scrapeMotionValuesFromProps: o1, createRenderState: A1 }),
  dE = Symbol.for('motionComponentSymbol');
function hE(i, l, o) {
  const r = B.useRef(o);
  B.useInsertionEffect(() => {
    r.current = o;
  });
  const c = B.useRef(null);
  return B.useCallback(
    (h) => {
      var m;
      (h && ((m = i.onMount) == null || m.call(i, h)), l && (h ? l.mount(h) : l.unmount()));
      const d = r.current;
      if (typeof d == 'function')
        if (h) {
          const x = d(h);
          typeof x == 'function' && (c.current = x);
        } else c.current ? (c.current(), (c.current = null)) : d(h);
      else d && (d.current = h);
    },
    [l]
  );
}
const C1 = B.createContext({});
function al(i) {
  return i && typeof i == 'object' && Object.prototype.hasOwnProperty.call(i, 'current');
}
function mE(i, l, o, r, c, h) {
  var H, G;
  const { visualElement: d } = B.useContext(Uo),
    m = B.useContext(S1),
    x = B.useContext(jo),
    g = B.useContext(Vo),
    v = g.reducedMotion,
    p = g.skipAnimations,
    S = B.useRef(null),
    E = B.useRef(!1);
  ((r = r || m.renderer),
    !S.current &&
      r &&
      ((S.current = r(i, {
        visualState: l,
        parent: d,
        props: o,
        presenceContext: x,
        blockInitialAnimation: x ? x.initial === !1 : !1,
        reducedMotionConfig: v,
        skipAnimations: p,
        isSVG: h,
      })),
      E.current && S.current && (S.current.manuallyAnimateOnMount = !0)));
  const C = S.current,
    _ = B.useContext(C1);
  C && !C.projection && c && (C.type === 'html' || C.type === 'svg') && pE(S.current, o, c, _);
  const z = B.useRef(!1);
  B.useInsertionEffect(() => {
    C && z.current && C.update(o, x);
  });
  const V = o[Bv],
    Y = B.useRef(
      !!V &&
        typeof window < 'u' &&
        !((H = window.MotionHandoffIsComplete) != null && H.call(window, V)) &&
        ((G = window.MotionHasOptimisedAnimation) == null ? void 0 : G.call(window, V))
    );
  return (
    Do(() => {
      ((E.current = !0),
        C &&
          ((z.current = !0),
          (window.MotionIsMounted = !0),
          C.updateFeatures(),
          C.scheduleRenderMicrotask(),
          Y.current && C.animationState && C.animationState.animateChanges()));
    }),
    B.useEffect(() => {
      C &&
        (!Y.current && C.animationState && C.animationState.animateChanges(),
        Y.current &&
          (queueMicrotask(() => {
            var k;
            (k = window.MotionHandoffMarkAsComplete) == null || k.call(window, V);
          }),
          (Y.current = !1)),
        (C.enteringChildren = void 0));
    }),
    C
  );
}
function pE(i, l, o, r) {
  const {
    layoutId: c,
    layout: h,
    drag: d,
    dragConstraints: m,
    layoutScroll: x,
    layoutRoot: g,
    layoutAnchor: v,
    layoutCrossfade: p,
  } = l;
  ((i.projection = new o(i.latestValues, l['data-framer-portal-id'] ? void 0 : M1(i.parent))),
    i.projection.setOptions({
      layoutId: c,
      layout: h,
      alwaysMeasureLayout: !!d || (m && al(m)),
      visualElement: i,
      animationType: typeof h == 'string' ? h : 'both',
      initialPromotionConfig: r,
      crossfade: p,
      layoutScroll: x,
      layoutRoot: g,
      layoutAnchor: v,
    }));
}
function M1(i) {
  if (i) return i.options.allowProjection !== !1 ? i.projection : M1(i.parent);
}
function Rf(i, { forwardMotionProps: l = !1, type: o } = {}, r, c) {
  r && Fw(r);
  const h = o ? o === 'svg' : qd(i),
    d = h ? fE : cE;
  function m(g, v) {
    let p;
    const S = { ...B.useContext(Vo), ...g, layoutId: yE(g) },
      { isStatic: E } = S,
      C = eE(g),
      _ = d(g, E);
    if (!E && typeof window < 'u') {
      gE();
      const z = vE(S);
      ((p = z.MeasureLayout), (C.visualElement = mE(i, _, S, c, z.ProjectionNode, h)));
    }
    return b.jsxs(Uo.Provider, {
      value: C,
      children: [
        p && C.visualElement ? b.jsx(p, { visualElement: C.visualElement, ...S }) : null,
        uE(i, g, hE(_, C.visualElement, v), _, E, l, h),
      ],
    });
  }
  m.displayName = `motion.${typeof i == 'string' ? i : `create(${i.displayName ?? i.name ?? ''})`}`;
  const x = B.forwardRef(m);
  return ((x[dE] = i), x);
}
function yE({ layoutId: i }) {
  const l = B.useContext(yd).id;
  return l && i !== void 0 ? l + '-' + i : i;
}
function gE(i, l) {
  B.useContext(S1).strict;
}
function vE(i) {
  const l = T1(),
    { drag: o, layout: r } = l;
  if (!o && !r) return {};
  const c = { ...o, ...r };
  return {
    MeasureLayout:
      (o != null && o.isEnabled(i)) || (r != null && r.isEnabled(i)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function xE(i, l) {
  if (typeof Proxy > 'u') return Rf;
  const o = new Map(),
    r = (h, d) => Rf(h, d, i, l),
    c = (h, d) => r(h, d);
  return new Proxy(c, {
    get: (h, d) => (d === 'create' ? r : (o.has(d) || o.set(d, Rf(d, void 0, i, l)), o.get(d))),
  });
}
const bE = (i, l) =>
  (l.isSVG ?? qd(i)) ? new P3(l) : new X3(l, { allowProjection: i !== B.Fragment });
class SE extends Va {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = tw(l)));
  }
  updateAnimationControlsSubscription() {
    const { animate: l } = this.node.getProps();
    zo(l) && (this.unmountControls = l.subscribe(this.node));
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
let TE = 0;
class wE extends Va {
  constructor() {
    (super(...arguments), (this.id = TE++), (this.isExitComplete = !1));
  }
  update() {
    var h;
    if (!this.node.presenceContext) return;
    const { isPresent: l, onExitComplete: o } = this.node.presenceContext,
      { isPresent: r } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || l === r) return;
    if (l && r === !1) {
      if (this.isExitComplete) {
        const { initial: d, custom: m } = this.node.getProps();
        if (typeof d == 'string' || (typeof d == 'object' && d !== null && !Array.isArray(d))) {
          const x = ci(this.node, d, m);
          if (x) {
            const { transition: g, transitionEnd: v, ...p } = x;
            for (const S in p) (h = this.node.getValue(S)) == null || h.jump(p[S]);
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
const EE = { animation: { Feature: SE }, exit: { Feature: wE } };
function Ns(i) {
  return { point: { x: i.pageX, y: i.pageY } };
}
const AE = (i) => (l) => _d(l) && i(l, Ns(l));
function ms(i, l, o, r) {
  return Ss(i, l, AE(o), r);
}
const D1 = ({ current: i }) => (i ? i.ownerDocument.defaultView : null),
  jg = (i, l) => Math.abs(i - l);
function NE(i, l) {
  const o = jg(i.x, l.x),
    r = jg(i.y, l.y);
  return Math.sqrt(o ** 2 + r ** 2);
}
const Og = new Set(['auto', 'scroll']);
class j1 {
  constructor(
    l,
    o,
    {
      transformPagePoint: r,
      contextWindow: c = window,
      dragSnapToOrigin: h = !1,
      distanceThreshold: d = 3,
      element: m,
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
      (this.onElementScroll = (C) => {
        this.handleScroll(C.target);
      }),
      (this.onWindowScroll = () => {
        this.handleScroll(window);
      }),
      (this.updatePoint = () => {
        if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
        this.lastRawMoveEventInfo &&
          (this.lastMoveEventInfo = lo(this.lastRawMoveEventInfo, this.transformPagePoint));
        const C = zf(this.lastMoveEventInfo, this.history),
          _ = this.startEvent !== null,
          z = NE(C.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!_ && !z) return;
        const { point: V } = C,
          { timestamp: Y } = Te;
        this.history.push({ ...V, timestamp: Y });
        const { onStart: H, onMove: G } = this.handlers;
        (_ || (H && H(this.lastMoveEvent, C), (this.startEvent = this.lastMoveEvent)),
          G && G(this.lastMoveEvent, C));
      }),
      (this.handlePointerMove = (C, _) => {
        ((this.lastMoveEvent = C),
          (this.lastRawMoveEventInfo = _),
          (this.lastMoveEventInfo = lo(_, this.transformPagePoint)),
          Lt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (C, _) => {
        this.end();
        const { onEnd: z, onSessionEnd: V, resumeAnimation: Y } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && Y && Y(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const H = zf(
          C.type === 'pointercancel' ? this.lastMoveEventInfo : lo(_, this.transformPagePoint),
          this.history
        );
        (this.startEvent && z && z(C, H), V && V(C, H));
      }),
      !_d(l))
    )
      return;
    ((this.dragSnapToOrigin = h),
      (this.handlers = o),
      (this.transformPagePoint = r),
      (this.distanceThreshold = d),
      (this.contextWindow = c || window));
    const x = Ns(l),
      g = lo(x, this.transformPagePoint),
      { point: v } = g,
      { timestamp: p } = Te;
    this.history = [{ ...v, timestamp: p }];
    const { onSessionStart: S } = o;
    S && S(l, zf(g, this.history));
    const E = { passive: !0, capture: !0 };
    ((this.removeListeners = ws(
      ms(this.contextWindow, 'pointermove', this.handlePointerMove, E),
      ms(this.contextWindow, 'pointerup', this.handlePointerUp, E),
      ms(this.contextWindow, 'pointercancel', this.handlePointerUp, E)
    )),
      m && this.startScrollTracking(m));
  }
  startScrollTracking(l) {
    let o = l.parentElement;
    for (; o;) {
      const r = getComputedStyle(o);
      ((Og.has(r.overflowX) || Og.has(r.overflowY)) &&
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
      h = { x: c.x - o.x, y: c.y - o.y };
    (h.x === 0 && h.y === 0) ||
      (r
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
      na(this.updatePoint));
  }
}
function lo(i, l) {
  return l ? { point: l(i.point) } : i;
}
function Rg(i, l) {
  return { x: i.x - l.x, y: i.y - l.y };
}
function zf({ point: i }, l) {
  return { point: i, delta: Rg(i, O1(l)), offset: Rg(i, CE(l)), velocity: ME(l, 0.1) };
}
function CE(i) {
  return i[0];
}
function O1(i) {
  return i[i.length - 1];
}
function ME(i, l) {
  if (i.length < 2) return { x: 0, y: 0 };
  let o = i.length - 1,
    r = null;
  const c = O1(i);
  for (; o >= 0 && ((r = i[o]), !(c.timestamp - r.timestamp > Ie(l)));) o--;
  if (!r) return { x: 0, y: 0 };
  r === i[0] && i.length > 2 && c.timestamp - r.timestamp > Ie(l) * 2 && (r = i[1]);
  const h = cn(c.timestamp - r.timestamp);
  if (h === 0) return { x: 0, y: 0 };
  const d = { x: (c.x - r.x) / h, y: (c.y - r.y) / h };
  return (d.x === 1 / 0 && (d.x = 0), d.y === 1 / 0 && (d.y = 0), d);
}
function DE(i, { min: l, max: o }, r) {
  return (
    l !== void 0 && i < l
      ? (i = r ? Bt(l, i, r.min) : Math.max(i, l))
      : o !== void 0 && i > o && (i = r ? Bt(o, i, r.max) : Math.min(i, o)),
    i
  );
}
function zg(i, l, o) {
  return {
    min: l !== void 0 ? i.min + l : void 0,
    max: o !== void 0 ? i.max + o - (i.max - i.min) : void 0,
  };
}
function jE(i, { top: l, left: o, bottom: r, right: c }) {
  return { x: zg(i.x, o, c), y: zg(i.y, l, r) };
}
function _g(i, l) {
  let o = l.min - i.min,
    r = l.max - i.max;
  return (l.max - l.min < i.max - i.min && ([o, r] = [r, o]), { min: o, max: r });
}
function OE(i, l) {
  return { x: _g(i.x, l.x), y: _g(i.y, l.y) };
}
function RE(i, l) {
  let o = 0.5;
  const r = Oe(i),
    c = Oe(l);
  return (
    c > r ? (o = vs(l.min, l.max - r, i.min)) : r > c && (o = vs(i.min, i.max - c, l.min)),
    Un(0, 1, o)
  );
}
function zE(i, l) {
  const o = {};
  return (
    l.min !== void 0 && (o.min = l.min - i.min),
    l.max !== void 0 && (o.max = l.max - i.min),
    o
  );
}
const ud = 0.35;
function _E(i = ud) {
  return (
    i === !1 ? (i = 0) : i === !0 && (i = ud),
    { x: Vg(i, 'left', 'right'), y: Vg(i, 'top', 'bottom') }
  );
}
function Vg(i, l, o) {
  return { min: Ug(i, l), max: Ug(i, o) };
}
function Ug(i, l) {
  return typeof i == 'number' ? i : i[l] || 0;
}
const VE = new WeakMap();
class UE {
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
  start(l, { snapToCursor: o = !1, distanceThreshold: r } = {}) {
    const { presenceContext: c } = this.visualElement;
    if (c && c.isPresent === !1) return;
    const h = (p) => {
        (o && this.snapToCursor(Ns(p).point), this.stopAnimation());
      },
      d = (p, S) => {
        const { drag: E, dragPropagation: C, onDragStart: _ } = this.getProps();
        if (
          E &&
          !C &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = u3(E)),
          !this.openDragLock)
        )
          return;
        ((this.latestPointerEvent = p),
          (this.latestPanInfo = S),
          (this.isDragging = !0),
          (this.currentDirection = null),
          this.resolveConstraints(),
          this.visualElement.projection &&
            ((this.visualElement.projection.isAnimationBlocked = !0),
            (this.visualElement.projection.target = void 0)),
          zn((V) => {
            let Y = this.getAxisMotionValue(V).get() || 0;
            if (Vn.test(Y)) {
              const { projection: H } = this.visualElement;
              if (H && H.layout) {
                const G = H.layout.layoutBox[V];
                G && (Y = Oe(G) * (parseFloat(Y) / 100));
              }
            }
            this.originPoint[V] = Y;
          }),
          _ && Lt.update(() => _(p, S), !1, !0),
          $f(this.visualElement, 'transform'));
        const { animationState: z } = this.visualElement;
        z && z.setActive('whileDrag', !0);
      },
      m = (p, S) => {
        ((this.latestPointerEvent = p), (this.latestPanInfo = S));
        const {
          dragPropagation: E,
          dragDirectionLock: C,
          onDirectionLock: _,
          onDrag: z,
        } = this.getProps();
        if (!E && !this.openDragLock) return;
        const { offset: V } = S;
        if (C && this.currentDirection === null) {
          ((this.currentDirection = LE(V)),
            this.currentDirection !== null && _ && _(this.currentDirection));
          return;
        }
        (this.updateAxis('x', S.point, V),
          this.updateAxis('y', S.point, V),
          this.visualElement.render(),
          z && Lt.update(() => z(p, S), !1, !0));
      },
      x = (p, S) => {
        ((this.latestPointerEvent = p),
          (this.latestPanInfo = S),
          this.stop(p, S),
          (this.latestPointerEvent = null),
          (this.latestPanInfo = null));
      },
      g = () => {
        const { dragSnapToOrigin: p } = this.getProps();
        (p || this.constraints) && this.startAnimation({ x: 0, y: 0 });
      },
      { dragSnapToOrigin: v } = this.getProps();
    this.panSession = new j1(
      l,
      { onSessionStart: h, onStart: d, onMove: m, onSessionEnd: x, resumeAnimation: g },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: v,
        distanceThreshold: r,
        contextWindow: D1(this.visualElement),
        element: this.visualElement.current,
      }
    );
  }
  stop(l, o) {
    const r = l || this.latestPointerEvent,
      c = o || this.latestPanInfo,
      h = this.isDragging;
    if ((this.cancel(), !h || !c || !r)) return;
    const { velocity: d } = c;
    this.startAnimation(d);
    const { onDragEnd: m } = this.getProps();
    m && Lt.postRender(() => m(r, c));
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
    if (!r || !so(l, c, this.currentDirection)) return;
    const h = this.getAxisMotionValue(l);
    let d = this.originPoint[l] + r[l];
    (this.constraints && this.constraints[l] && (d = DE(d, this.constraints[l], this.elastic[l])),
      h.set(d));
  }
  resolveConstraints() {
    var h;
    const { dragConstraints: l, dragElastic: o } = this.getProps(),
      r =
        this.visualElement.projection && !this.visualElement.projection.layout
          ? this.visualElement.projection.measure(!1)
          : (h = this.visualElement.projection) == null
            ? void 0
            : h.layout,
      c = this.constraints;
    (l && al(l)
      ? this.constraints || (this.constraints = this.resolveRefConstraints())
      : l && r
        ? (this.constraints = jE(r.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = _E(o)),
      c !== this.constraints &&
        !al(l) &&
        r &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        zn((d) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(d) &&
            (this.constraints[d] = zE(r.layoutBox[d], this.constraints[d]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: o } = this.getProps();
    if (!l || !al(l)) return !1;
    const r = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const h = B3(r, c.root, this.visualElement.getTransformPagePoint());
    let d = OE(c.layout.layoutBox, h);
    if (o) {
      const m = o(_3(d));
      ((this.hasMutatedConstraints = !!m), m && (d = Wv(m)));
    }
    return d;
  }
  startAnimation(l) {
    const {
        drag: o,
        dragMomentum: r,
        dragElastic: c,
        dragTransition: h,
        dragSnapToOrigin: d,
        onDragTransitionEnd: m,
      } = this.getProps(),
      x = this.constraints || {},
      g = zn((v) => {
        if (!so(v, o, this.currentDirection)) return;
        let p = (x && x[v]) || {};
        (d === !0 || d === v) && (p = { min: 0, max: 0 });
        const S = c ? 200 : 1e6,
          E = c ? 40 : 1e7,
          C = {
            type: 'inertia',
            velocity: r ? l[v] : 0,
            bounceStiffness: S,
            bounceDamping: E,
            timeConstant: 750,
            restDelta: 1,
            restSpeed: 10,
            ...h,
            ...p,
          };
        return this.startAxisValueAnimation(v, C);
      });
    return Promise.all(g).then(m);
  }
  startAxisValueAnimation(l, o) {
    const r = this.getAxisMotionValue(l);
    return ($f(this.visualElement, l), r.start(Dd(l, r, 0, o, this.visualElement, !1)));
  }
  stopAnimation() {
    zn((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const o = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[o];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    zn((o) => {
      const { drag: r } = this.getProps();
      if (!so(o, r, this.currentDirection)) return;
      const { projection: c } = this.visualElement,
        h = this.getAxisMotionValue(o);
      if (c && c.layout) {
        const { min: d, max: m } = c.layout.layoutBox[o],
          x = h.get() || 0;
        h.set(l[o] - Bt(d, m, 0.5) + x);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: l, dragConstraints: o } = this.getProps(),
      { projection: r } = this.visualElement;
    if (!al(o) || !r || !this.constraints) return;
    this.stopAnimation();
    const c = { x: 0, y: 0 };
    zn((d) => {
      const m = this.getAxisMotionValue(d);
      if (m && this.constraints !== !1) {
        const x = m.get();
        c[d] = RE({ min: x, max: x }, this.constraints[d]);
      }
    });
    const { transformTemplate: h } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = h ? h({}, '') : 'none'),
      r.root && r.root.updateScroll(),
      r.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      zn((d) => {
        if (!so(d, l, null)) return;
        const m = this.getAxisMotionValue(d),
          { min: x, max: g } = this.constraints[d];
        m.set(Bt(x, g, c[d]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    VE.set(this.visualElement, this);
    const l = this.visualElement.current,
      o = ms(l, 'pointerdown', (g) => {
        const { drag: v, dragListener: p = !0 } = this.getProps(),
          S = g.target,
          E = S !== l && h3(S);
        v && p && !E && this.start(g);
      });
    let r;
    const c = () => {
        const { dragConstraints: g } = this.getProps();
        al(g) &&
          g.current &&
          ((this.constraints = this.resolveRefConstraints()),
          r || (r = BE(l, g.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: h } = this.visualElement,
      d = h.addEventListener('measure', c);
    (h && !h.layout && (h.root && h.root.updateScroll(), h.updateLayout()), Lt.read(c));
    const m = Ss(window, 'resize', () => this.scalePositionWithinConstraints()),
      x = h.addEventListener('didUpdate', ({ delta: g, hasLayoutChanged: v }) => {
        this.isDragging &&
          v &&
          (zn((p) => {
            const S = this.getAxisMotionValue(p);
            S && ((this.originPoint[p] += g[p].translate), S.set(S.get() + g[p].translate));
          }),
          this.visualElement.render());
      });
    return () => {
      (m(), o(), d(), x && x(), r && r());
    };
  }
  getProps() {
    const l = this.visualElement.getProps(),
      {
        drag: o = !1,
        dragDirectionLock: r = !1,
        dragPropagation: c = !1,
        dragConstraints: h = !1,
        dragElastic: d = ud,
        dragMomentum: m = !0,
      } = l;
    return {
      ...l,
      drag: o,
      dragDirectionLock: r,
      dragPropagation: c,
      dragConstraints: h,
      dragElastic: d,
      dragMomentum: m,
    };
  }
}
function Bg(i) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    i();
  };
}
function BE(i, l, o) {
  const r = Qy(i, Bg(o)),
    c = Qy(l, Bg(o));
  return () => {
    (r(), c());
  };
}
function so(i, l, o) {
  return (l === !0 || l === i) && (o === null || o === i);
}
function LE(i, l = 10) {
  let o = null;
  return (Math.abs(i.y) > l ? (o = 'y') : Math.abs(i.x) > l && (o = 'x'), o);
}
class HE extends Va {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = fn),
      (this.removeListeners = fn),
      (this.controls = new UE(l)));
  }
  mount() {
    const { dragControls: l } = this.node.getProps();
    (l && (this.removeGroupControls = l.subscribe(this.controls)),
      (this.removeListeners = this.controls.addListeners() || fn));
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
const _f = (i) => (l, o) => {
  i && Lt.update(() => i(l, o), !1, !0);
};
class YE extends Va {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = fn));
  }
  onPointerDown(l) {
    this.session = new j1(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: D1(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: o, onPan: r, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: _f(l),
      onStart: _f(o),
      onMove: _f(r),
      onEnd: (h, d) => {
        (delete this.session, c && Lt.postRender(() => c(h, d)));
      },
    };
  }
  mount() {
    this.removePointerDownListener = ms(this.node.current, 'pointerdown', (l) =>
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
let Vf = !1;
class qE extends B.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r, layoutId: c } = this.props,
      { projection: h } = l;
    (h &&
      (o.group && o.group.add(h),
      r && r.register && c && r.register(h),
      Vf && h.root.didUpdate(),
      h.addEventListener('animationComplete', () => {
        this.safeToRemove();
      }),
      h.setOptions({
        ...h.options,
        layoutDependency: this.props.layoutDependency,
        onExitComplete: () => this.safeToRemove(),
      })),
      (yo.hasEverUpdated = !0));
  }
  getSnapshotBeforeUpdate(l) {
    const { layoutDependency: o, visualElement: r, drag: c, isPresent: h } = this.props,
      { projection: d } = r;
    return (
      d &&
        ((d.isPresent = h),
        l.layoutDependency !== o && d.setOptions({ ...d.options, layoutDependency: o }),
        (Vf = !0),
        c || l.layoutDependency !== o || o === void 0 || l.isPresent !== h
          ? d.willUpdate()
          : this.safeToRemove(),
        l.isPresent !== h &&
          (h
            ? d.promote()
            : d.relegate() ||
              Lt.postRender(() => {
                const m = d.getStack();
                (!m || !m.members.length) && this.safeToRemove();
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
      zd.postRender(() => {
        !r.currentAnimation && r.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r } = this.props,
      { projection: c } = l;
    ((Vf = !0),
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
function R1(i) {
  const [l, o] = b1(),
    r = B.useContext(yd);
  return b.jsx(qE, {
    ...i,
    layoutGroup: r,
    switchLayoutGroup: B.useContext(C1),
    isPresent: l,
    safeToRemove: o,
  });
}
const GE = { pan: { Feature: YE }, drag: { Feature: HE, ProjectionNode: x1, MeasureLayout: R1 } };
function Lg(i, l, o) {
  const { props: r } = i;
  i.animationState && r.whileHover && i.animationState.setActive('whileHover', o === 'Start');
  const c = 'onHover' + o,
    h = r[c];
  h && Lt.postRender(() => h(l, Ns(l)));
}
class XE extends Va {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = r3(l, (o, r) => (Lg(this.node, r, 'Start'), (c) => Lg(this.node, c, 'End'))));
  }
  unmount() {}
}
class QE extends Va {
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
    this.unmount = ws(
      Ss(this.node.current, 'focus', () => this.onFocus()),
      Ss(this.node.current, 'blur', () => this.onBlur())
    );
  }
  unmount() {}
}
function Hg(i, l, o) {
  const { props: r } = i;
  if (i.current instanceof HTMLButtonElement && i.current.disabled) return;
  i.animationState && r.whileTap && i.animationState.setActive('whileTap', o === 'Start');
  const c = 'onTap' + (o === 'End' ? '' : o),
    h = r[c];
  h && Lt.postRender(() => h(l, Ns(l)));
}
class ZE extends Va {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: o, propagate: r } = this.node.props;
    this.unmount = p3(
      l,
      (c, h) => (
        Hg(this.node, h, 'Start'),
        (d, { success: m }) => Hg(this.node, d, m ? 'End' : 'Cancel')
      ),
      { useGlobalTarget: o, stopPropagation: (r == null ? void 0 : r.tap) === !1 }
    );
  }
  unmount() {}
}
const od = new WeakMap(),
  Uf = new WeakMap(),
  KE = (i) => {
    const l = od.get(i.target);
    l && l(i);
  },
  kE = (i) => {
    i.forEach(KE);
  };
function JE({ root: i, ...l }) {
  const o = i || document;
  Uf.has(o) || Uf.set(o, {});
  const r = Uf.get(o),
    c = JSON.stringify(l);
  return (r[c] || (r[c] = new IntersectionObserver(kE, { root: i, ...l })), r[c]);
}
function PE(i, l, o) {
  const r = JE(l);
  return (
    od.set(i, o),
    r.observe(i),
    () => {
      (od.delete(i), r.unobserve(i));
    }
  );
}
const FE = { some: 0, all: 1 };
class $E extends Va {
  constructor() {
    (super(...arguments), (this.hasEnteredView = !1), (this.isInView = !1));
  }
  startObserver() {
    var x;
    (x = this.stopObserver) == null || x.call(this);
    const { viewport: l = {} } = this.node.getProps(),
      { root: o, margin: r, amount: c = 'some', once: h } = l,
      d = {
        root: o ? o.current : void 0,
        rootMargin: r,
        threshold: typeof c == 'number' ? c : FE[c],
      },
      m = (g) => {
        const { isIntersecting: v } = g;
        if (this.isInView === v || ((this.isInView = v), h && !v && this.hasEnteredView)) return;
        (v && (this.hasEnteredView = !0),
          this.node.animationState && this.node.animationState.setActive('whileInView', v));
        const { onViewportEnter: p, onViewportLeave: S } = this.node.getProps(),
          E = v ? p : S;
        E && E(g);
      };
    this.stopObserver = PE(this.node.current, d, m);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: o } = this.node;
    ['amount', 'margin', 'root'].some(IE(l, o)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function IE({ viewport: i = {} }, { viewport: l = {} } = {}) {
  return (o) => i[o] !== l[o];
}
const WE = {
    inView: { Feature: $E },
    tap: { Feature: ZE },
    focus: { Feature: QE },
    hover: { Feature: XE },
  },
  tA = { layout: { ProjectionNode: x1, MeasureLayout: R1 } },
  eA = { ...EE, ...WE, ...GE, ...tA },
  He = xE(eA, bE);
function z1(i) {
  const l = di(() => fi(i)),
    { isStatic: o } = B.useContext(Vo);
  if (o) {
    const [, r] = B.useState(i);
    B.useEffect(() => l.on('change', r), []);
  }
  return l;
}
function _1(i, l) {
  const o = z1(l()),
    r = () => o.set(l());
  return (
    r(),
    Do(() => {
      const c = () => Lt.preRender(r, !1, !0),
        h = i.map((d) => d.on('change', c));
      return () => {
        (h.forEach((d) => d()), na(r));
      };
    }),
    o
  );
}
function nA(i) {
  ((ds.current = []), i());
  const l = _1(ds.current, i);
  return ((ds.current = void 0), l);
}
function aA(i, l, o, r) {
  if (typeof i == 'function') return nA(i);
  const h = typeof l == 'function' ? l : A3(l, o, r),
    d = Array.isArray(i) ? Yg(i, h) : Yg([i], ([x]) => h(x)),
    m = Array.isArray(i) ? void 0 : i.accelerate;
  return (
    m &&
      !m.isTransformed &&
      typeof l != 'function' &&
      Array.isArray(o) &&
      (r == null ? void 0 : r.clamp) !== !1 &&
      (d.accelerate = { ...m, times: l, keyframes: o, isTransformed: !0 }),
    d
  );
}
function Yg(i, l) {
  const o = di(() => []);
  return _1(i, () => {
    o.length = 0;
    const r = i.length;
    for (let c = 0; c < r; c++) o[c] = i[c].get();
    return l(o);
  });
}
const V1 = B.createContext(null);
function iA(i, l, o, r) {
  if (!r) return i;
  const c = i.findIndex((v) => v.value === l);
  if (c === -1) return i;
  const h = r > 0 ? 1 : -1,
    d = i[c + h];
  if (!d) return i;
  const m = i[c],
    x = d.layout,
    g = Bt(x.min, x.max, 0.5);
  return (h === 1 && m.layout.max + o > g) || (h === -1 && m.layout.min + o < g)
    ? iS(i, c, c + h)
    : i;
}
function lA({ children: i, as: l = 'ul', axis: o = 'y', onReorder: r, values: c, ...h }, d) {
  const m = di(() => He[l]),
    x = [],
    g = B.useRef(!1),
    v = B.useRef(null),
    p = {
      axis: o,
      groupRef: v,
      registerItem: (C, _) => {
        const z = x.findIndex((V) => C === V.value);
        (z !== -1 ? (x[z].layout = _[o]) : x.push({ value: C, layout: _[o] }), x.sort(uA));
      },
      updateOrder: (C, _, z) => {
        if (g.current) return;
        const V = iA(x, C, _, z);
        if (x !== V) {
          g.current = !0;
          const Y = [...c];
          for (let H = 0; H < V.length; H++)
            if (x[H].value !== V[H].value) {
              const G = c.indexOf(x[H].value),
                k = c.indexOf(V[H].value);
              G !== -1 && k !== -1 && ([Y[G], Y[k]] = [Y[k], Y[G]]);
              break;
            }
          r(Y);
        }
      },
    };
  B.useEffect(() => {
    g.current = !1;
  });
  const S = (C) => {
      ((v.current = C), typeof d == 'function' ? d(C) : d && (d.current = C));
    },
    E = { overflowAnchor: 'none', ...h.style };
  return b.jsx(m, {
    ...h,
    style: E,
    ref: S,
    ignoreStrict: !0,
    children: b.jsx(V1.Provider, { value: p, children: i }),
  });
}
const sA = B.forwardRef(lA);
function uA(i, l) {
  return i.layout.min - l.layout.min;
}
const uo = 50,
  qg = 25,
  oA = new Set(['auto', 'scroll']),
  ps = new WeakMap(),
  ys = new WeakMap();
let rs = null;
function rA() {
  if (rs) {
    const i = rd(rs, 'y');
    i && (ys.delete(i), ps.delete(i));
    const l = rd(rs, 'x');
    (l && l !== i && (ys.delete(l), ps.delete(l)), (rs = null));
  }
}
function cA(i, l) {
  const o = getComputedStyle(i),
    r = l === 'x' ? o.overflowX : o.overflowY,
    c = i === document.body || i === document.documentElement;
  return oA.has(r) || c;
}
function rd(i, l) {
  let o = i == null ? void 0 : i.parentElement;
  for (; o;) {
    if (cA(o, l)) return o;
    o = o.parentElement;
  }
  return null;
}
function fA(i, l, o) {
  const r = l.getBoundingClientRect(),
    c = o === 'x' ? Math.max(0, r.left) : Math.max(0, r.top),
    h = o === 'x' ? Math.min(window.innerWidth, r.right) : Math.min(window.innerHeight, r.bottom),
    d = i - c,
    m = h - i;
  if (d < uo) {
    const x = 1 - d / uo;
    return { amount: -qg * x * x, edge: 'start' };
  } else if (m < uo) {
    const x = 1 - m / uo;
    return { amount: qg * x * x, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function dA(i, l, o, r) {
  if (!i) return;
  rs = i;
  const c = rd(i, o);
  if (!c) return;
  const h = l - (o === 'x' ? window.scrollX : window.scrollY),
    { amount: d, edge: m } = fA(h, c, o);
  if (m === null) {
    (ys.delete(c), ps.delete(c));
    return;
  }
  const x = ys.get(c),
    g = c === document.body || c === document.documentElement;
  if (x !== m) {
    if (!((m === 'start' && r < 0) || (m === 'end' && r > 0))) return;
    ys.set(c, m);
    const p =
      o === 'x'
        ? c.scrollWidth - (g ? window.innerWidth : c.clientWidth)
        : c.scrollHeight - (g ? window.innerHeight : c.clientHeight);
    ps.set(c, p);
  }
  if (d > 0) {
    const v = ps.get(c);
    if ((o === 'x' ? (g ? window.scrollX : c.scrollLeft) : g ? window.scrollY : c.scrollTop) >= v)
      return;
  }
  o === 'x'
    ? g
      ? window.scrollBy({ left: d })
      : (c.scrollLeft += d)
    : g
      ? window.scrollBy({ top: d })
      : (c.scrollTop += d);
}
function Gg(i, l = 0) {
  return fe(i) ? i : z1(l);
}
function hA(
  {
    children: i,
    style: l = {},
    value: o,
    as: r = 'li',
    onDrag: c,
    onDragEnd: h,
    layout: d = !0,
    ...m
  },
  x
) {
  const g = di(() => He[r]),
    v = B.useContext(V1),
    p = { x: Gg(l.x), y: Gg(l.y) },
    S = aA([p.x, p.y], ([V, Y]) => (V || Y ? 1 : 'unset')),
    { axis: E, registerItem: C, updateOrder: _, groupRef: z } = v;
  return b.jsx(g, {
    drag: E,
    ...m,
    dragSnapToOrigin: !0,
    style: { ...l, x: p.x, y: p.y, zIndex: S },
    layout: d,
    onDrag: (V, Y) => {
      const { velocity: H, point: G } = Y,
        k = p[E].get();
      (_(o, k, H[E]), dA(z.current, G[E], E, H[E]), c && c(V, Y));
    },
    onDragEnd: (V, Y) => {
      (rA(), h && h(V, Y));
    },
    onLayoutMeasure: (V) => {
      C(o, V);
    },
    ref: x,
    ignoreStrict: !0,
    children: i,
  });
}
const mA = B.forwardRef(hA);
function pA() {
  const i = window.location.pathname,
    l = i.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const r = i.slice(l).split('/').filter(Boolean);
    if (r.length >= 3) return `/${r.slice(0, 3).join('/')}`;
  }
  return '';
}
const za = pA();
function Co(i, l) {
  if (typeof window > 'u') return;
  window.__reveraDebug || (window.__reveraDebug = { events: [], lastError: '' });
  const o = window.__reveraDebug;
  (o.events.push({ ts: new Date().toISOString(), kind: i, detail: l }),
    o.events.length > 80 && o.events.shift(),
    i.includes('error') && (o.lastError = l));
}
typeof window < 'u' &&
  (window.addEventListener('error', (i) => Co('window_error', i.message || 'Script error')),
  window.addEventListener('unhandledrejection', (i) => {
    var l;
    return Co(
      'promise_error',
      String(((l = i.reason) == null ? void 0 : l.message) || i.reason || 'Rejection')
    );
  }));
async function Pt(i, l) {
  const o = performance.now(),
    r = await fetch(`${za}${i}`, l),
    c = Math.round(performance.now() - o);
  if (!r.ok) {
    const d = (await r.json().catch(() => ({}))).detail || `HTTP ${r.status}`;
    throw (
      Co(
        'api_error',
        `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${r.status} (${c}ms): ${d}`
      ),
      new Error(d)
    );
  }
  return (
    Co('api_ok', `${(l == null ? void 0 : l.method) || 'GET'} ${i} -> ${r.status} (${c}ms)`),
    await r.json()
  );
}
async function yA(i) {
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
              const h = c.getContext('2d');
              if (!h) return o(l);
              h.drawImage(r, 0, 0, 16, 16);
              const d = h.getImageData(0, 0, 16, 16).data,
                m = (x) => {
                  const g = d[x] ?? 30,
                    v = d[x + 1] ?? 215,
                    p = d[x + 2] ?? 96;
                  return `rgb(${g}, ${v}, ${p})`;
                };
              o([m(40), m(320), m(640)]);
            } catch {
              o(l);
            }
          }),
          (r.onerror = () => o(l)),
          (r.src = i));
      });
}
async function gA(i) {
  var v, p, S;
  if (!((v = navigator.storage) != null && v.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const o =
    (S =
      (p = (
        await Pt('/api/v1/resolve/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: i.title, artist: i.artist, quality: 'flac' }),
        })
      ).source) == null
        ? void 0
        : p.result) == null
      ? void 0
      : S.url;
  if (!o) throw new Error('No download stream URL returned');
  const c = await (await fetch(o)).blob(),
    d = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    m = `${i.artist} - ${i.title}.audio`.replace(/[^\w.-]+/g, '_'),
    g = await (await d.getFileHandle(m, { create: !0 })).createWritable();
  return (await g.write(c), await g.close(), m);
}
async function vA() {
  var r;
  if (!((r = navigator.storage) != null && r.getDirectory)) return [];
  const l = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    o = [];
  for await (const [c, h] of l)
    h.kind === 'file' && o.push({ name: c, getFile: () => h.getFile() });
  return o;
}
function xA({ colors: i, amoled: l }) {
  return l
    ? b.jsx('div', { className: 'fixed inset-0 -z-10 bg-black' })
    : b.jsxs('div', {
        className: 'fixed inset-0 -z-10 overflow-hidden bg-[#07070b]',
        children: [
          b.jsx(He.div, {
            className:
              'gpu-layer absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-25 blur-[110px]',
            animate: { x: [0, 60, -30, 0], y: [0, -40, 50, 0], scale: [1, 1.08, 0.96, 1] },
            transition: { duration: 18, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[0]}, transparent 70%)` },
          }),
          b.jsx(He.div, {
            className:
              'gpu-layer absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-20 blur-[120px]',
            animate: { x: [0, -50, 40, 0], y: [0, 60, -30, 0], scale: [1, 0.94, 1.07, 1] },
            transition: { duration: 22, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[1]}, transparent 70%)` },
          }),
          b.jsx(He.div, {
            className:
              'gpu-layer absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-20 blur-[120px]',
            animate: { x: [0, 35, -45, 0], y: [0, -35, 25, 0] },
            transition: { duration: 24, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[2]}, transparent 70%)` },
          }),
        ],
      });
}
const Xg = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function bA({
  open: i,
  onClose: l,
  track: o,
  isPlaying: r,
  onTogglePlay: c,
  onPrev: h,
  onNext: d,
  onCast: m,
  queue: x,
  onReorderQueue: g,
  onSelectTrack: v,
  lyricsLines: p,
  currentTime: S,
}) {
  const E = p.length ? Math.min(p.length - 1, Math.floor(S / 4)) : 0;
  return b.jsx(Jw, {
    children:
      i &&
      b.jsxs(
        He.div,
        {
          initial: { opacity: 0, y: 48 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 48 },
          transition: Xg,
          className:
            'gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto bg-black/80 p-6 backdrop-blur-3xl md:p-10',
          children: [
            b.jsx(xA, { colors: ['#1ed760', '#4f46e5', '#f43f72'], amoled: !1 }),
            b.jsxs('div', {
              className: 'relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between',
              children: [
                b.jsxs('button', {
                  onClick: l,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [b.jsx(Z2, { className: 'h-4 w-4' }), ' Classic View'],
                }),
                b.jsxs('button', {
                  onClick: m,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [
                    b.jsx(Kg, { className: 'h-4 w-4 text-emerald-400' }),
                    ' Cast / AirPlay',
                  ],
                }),
              ],
            }),
            b.jsxs('div', {
              className:
                'relative z-10 mx-auto mt-8 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-2',
              children: [
                b.jsxs('div', {
                  className: 'flex flex-col items-center text-center',
                  children: [
                    b.jsx(He.img, {
                      src: (o == null ? void 0 : o.artwork) || `${za}/icon.png`,
                      alt: (o == null ? void 0 : o.title) || 'Cover',
                      drag: 'x',
                      dragConstraints: { left: 0, right: 0 },
                      dragElastic: 0.22,
                      onDragEnd: (C, _) => {
                        _.offset.x < -70 ? d() : _.offset.x > 70 && h();
                      },
                      animate: { scale: r ? 1 : 0.93 },
                      transition: Xg,
                      className:
                        'gpu-layer aspect-square w-64 cursor-grab rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.7)] active:cursor-grabbing sm:w-80',
                    }),
                    b.jsx('h2', {
                      className: 'mt-6 text-2xl font-bold tracking-tight text-white',
                      children: (o == null ? void 0 : o.title) || 'Not Playing',
                    }),
                    b.jsx('p', {
                      className: 'mt-1 text-sm text-zinc-400',
                      children: (o == null ? void 0 : o.artist) || 'Select a track',
                    }),
                    b.jsxs('div', {
                      className: 'mt-6 flex items-center gap-5',
                      children: [
                        b.jsx(He.button, {
                          whileTap: { scale: 0.9 },
                          onClick: h,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: b.jsx(hd, { className: 'h-5 w-5' }),
                        }),
                        b.jsx(He.button, {
                          whileTap: { scale: 0.92 },
                          onClick: c,
                          className:
                            'rounded-full bg-emerald-400 p-5 text-black shadow-lg shadow-emerald-500/30',
                          children: r
                            ? b.jsx(fd, { className: 'h-6 w-6' })
                            : b.jsx(Ts, { className: 'h-6 w-6' }),
                        }),
                        b.jsx(He.button, {
                          whileTap: { scale: 0.9 },
                          onClick: d,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: b.jsx(md, { className: 'h-5 w-5' }),
                        }),
                      ],
                    }),
                  ],
                }),
                b.jsxs('div', {
                  className: 'flex flex-col gap-5',
                  children: [
                    b.jsxs('div', {
                      className: 'glass-panel max-h-64 overflow-y-auto rounded-3xl p-5',
                      children: [
                        b.jsxs('div', {
                          className:
                            'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400',
                          children: [
                            b.jsx(Jg, { className: 'h-3.5 w-3.5' }),
                            ' Swept Synced Lyrics',
                          ],
                        }),
                        p.length
                          ? b.jsx('div', {
                              className: 'space-y-2.5',
                              children: p.map((C, _) =>
                                b.jsx(
                                  He.p,
                                  {
                                    animate: {
                                      opacity: _ === E ? 1 : 0.42,
                                      scale: _ === E ? 1.02 : 1,
                                    },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-medium ${_ === E ? 'text-white' : 'text-zinc-400'}`,
                                    children: C,
                                  },
                                  `${_}-${C.slice(0, 12)}`
                                )
                              ),
                            })
                          : b.jsx('p', {
                              className: 'text-sm text-zinc-400',
                              children:
                                'Synced lyrics & annotations appear here when resolved by a lyrics extension.',
                            }),
                      ],
                    }),
                    b.jsxs('div', {
                      className: 'glass-panel max-h-56 overflow-y-auto rounded-3xl p-5',
                      children: [
                        b.jsxs('div', {
                          className:
                            'mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400',
                          children: ['Live Draggable Queue (', x.length, ')'],
                        }),
                        b.jsx(sA, {
                          axis: 'y',
                          values: x,
                          onReorder: g,
                          className: 'space-y-2',
                          children: x.map((C, _) =>
                            b.jsxs(
                              mA,
                              {
                                value: C,
                                onClick: () => v(C),
                                className:
                                  'flex cursor-grab items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm active:cursor-grabbing',
                                children: [
                                  b.jsx('span', {
                                    className: 'truncate font-medium text-zinc-200',
                                    children: C.title,
                                  }),
                                  b.jsx('span', {
                                    className: 'ml-3 shrink-0 text-xs text-zinc-400',
                                    children: C.artist,
                                  }),
                                ],
                              },
                              `${C.title}-${_}`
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
function SA({ tabs: i, activeTab: l, onSelect: o, actionButton: r, className: c = '' }) {
  return b.jsxs('nav', {
    className: `fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 sm:bottom-5 ${c}`,
    'aria-label': 'Primary navigation',
    children: [
      b.jsx('div', {
        className: 'glass-pill flex flex-1 items-center justify-around rounded-full p-1.5',
        children: i.map((h) => {
          const d = h.activeMatch ?? l === h.id;
          return b.jsxs(
            'button',
            {
              type: 'button',
              onClick: () => o(h.id),
              'aria-current': d ? 'page' : void 0,
              className: `faserf-spring flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold ${d ? 'bg-white/[0.12] text-[#f43f72]' : 'text-white/75 hover:text-white'}`,
              children: [
                b.jsx('span', {
                  className: 'mb-0.5 flex h-5 w-5 items-center justify-center',
                  children: h.icon,
                }),
                h.label,
              ],
            },
            h.id
          );
        }),
      }),
      r &&
        b.jsx('button', {
          type: 'button',
          onClick: r.onClick,
          'aria-label': r.ariaLabel,
          className: `glass-pill faserf-spring grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full active:scale-95 ${r.active ? 'text-[#f43f72]' : 'text-white/85 hover:text-white'}`,
          children: r.icon,
        }),
    ],
  });
}
const TA = ['All', 'Music', 'Podcasts', 'Audiobooks'],
  Qg = { type: 'spring', stiffness: 360, damping: 28, mass: 0.75 };
function wA({
  loading: i,
  shelves: l,
  recentTracks: o,
  offlineTracks: r,
  onPlayTrack: c,
  onOpenStore: h,
}) {
  const [d, m] = B.useState('All'),
    [x, g] = B.useState(!1),
    v = [];
  (o.length > 0 &&
    v.push({
      id: 'local-recent',
      title: 'Jump Back In',
      layout: 'featured',
      items: o.slice(0, 10),
    }),
    r.length > 0 &&
      v.push({
        id: 'local-offline',
        title: 'Downloaded & Ready Offline',
        layout: 'grid',
        items: r.slice(0, 10),
      }));
  const p = [...l, ...v],
    S = [...o, ...r].slice(0, 6);
  return b.jsxs('div', {
    className: 'space-y-6',
    children: [
      b.jsx('div', {
        className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
        children: TA.map((E) => {
          const C = d === E;
          return b.jsx(
            He.button,
            {
              whileTap: { scale: 0.94 },
              transition: Qg,
              onClick: () => m(E),
              className: `shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold ${C ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
              children: E,
            },
            E
          );
        }),
      }),
      !i &&
        S.length > 0 &&
        b.jsx('div', {
          className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
          children: S.map((E, C) =>
            b.jsxs(
              He.button,
              {
                initial: { opacity: 0, y: 8 },
                animate: { opacity: 1, y: 0 },
                transition: { ...Qg, delay: C * 0.03 },
                whileTap: { scale: 0.97 },
                onClick: () => c(E),
                className:
                  'flex items-center gap-2.5 overflow-hidden rounded-xl bg-white/[0.07] pr-2.5 text-left hover:bg-white/[0.12]',
                children: [
                  E.artwork
                    ? b.jsx('img', {
                        src: E.artwork,
                        alt: '',
                        className: 'h-12 w-12 shrink-0 object-cover',
                      })
                    : b.jsx('div', {
                        className: 'grid h-12 w-12 shrink-0 place-items-center bg-white/[0.08]',
                        children: b.jsx(bf, { className: 'h-5 w-5 text-white/50' }),
                      }),
                  b.jsx('span', {
                    className: 'line-clamp-2 text-xs font-semibold leading-tight text-white',
                    children: E.title,
                  }),
                ],
              },
              `sd-${C}`
            )
          ),
        }),
      i
        ? b.jsxs('div', {
            className: 'space-y-6',
            children: [
              b.jsx('div', {
                className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
                children: [0, 1, 2, 3, 4, 5].map((E) =>
                  b.jsx('div', { className: 'revera-skeleton h-12 rounded-xl' }, E)
                ),
              }),
              b.jsxs('div', {
                children: [
                  b.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-36 rounded-md' }),
                  b.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1].map((E) =>
                      b.jsx(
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
              b.jsxs('div', {
                children: [
                  b.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-28 rounded-md' }),
                  b.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1, 2].map((E) =>
                      b.jsxs(
                        'div',
                        {
                          className: 'w-[38vw] max-w-[164px] shrink-0 space-y-2.5',
                          children: [
                            b.jsx('div', {
                              className: 'revera-skeleton aspect-square w-full rounded-xl',
                            }),
                            b.jsx('div', { className: 'revera-skeleton h-3 w-4/5 rounded-full' }),
                            b.jsx('div', { className: 'revera-skeleton h-2.5 w-3/5 rounded-full' }),
                          ],
                        },
                        E
                      )
                    ),
                  }),
                ],
              }),
            ],
          })
        : b.jsxs(b.Fragment, {
            children: [
              l.length === 0 &&
                !x &&
                b.jsxs('div', {
                  className:
                    'glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3',
                  children: [
                    b.jsxs('button', {
                      onClick: h,
                      className: 'flex flex-1 items-center gap-3 text-left',
                      children: [
                        b.jsx('div', {
                          className:
                            'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1ed760]/15 text-[#1ed760]',
                          children: b.jsx(Jg, { className: 'h-4 w-4' }),
                        }),
                        b.jsxs('div', {
                          children: [
                            b.jsx('div', {
                              className: 'text-xs font-semibold text-white',
                              children: 'Enhance Home with Extensions',
                            }),
                            b.jsxs('div', {
                              className: 'text-[11px] text-white/55',
                              children: [
                                'Add ',
                                b.jsx('span', {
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
                    b.jsx('button', {
                      onClick: () => g(!0),
                      className:
                        'rounded-full p-1.5 text-white/45 hover:bg-white/10 hover:text-white',
                      children: b.jsx(gs, { className: 'h-3.5 w-3.5' }),
                    }),
                  ],
                }),
              p.length === 0
                ? b.jsx('div', {
                    className: 'space-y-7',
                    children: b.jsxs('div', {
                      children: [
                        b.jsx('h2', {
                          className: 'mb-3 text-lg font-bold tracking-tight',
                          children: 'Quick Picks',
                        }),
                        b.jsx('div', {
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
                          ].map((E) =>
                            b.jsxs(
                              'button',
                              {
                                onClick: E.action,
                                className:
                                  'revera-spring group rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.1] active:scale-[0.97]',
                                children: [
                                  b.jsx('div', {
                                    className:
                                      'mb-2.5 grid aspect-square w-full place-items-center rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]',
                                    children: b.jsx(bf, {
                                      className:
                                        'h-9 w-9 text-white/50 transition-transform duration-300 group-hover:scale-110',
                                    }),
                                  }),
                                  b.jsx('div', {
                                    className: 'truncate text-sm font-semibold',
                                    children: E.title,
                                  }),
                                  b.jsx('div', {
                                    className: 'truncate text-xs text-white/55',
                                    children: E.sub,
                                  }),
                                ],
                              },
                              E.title
                            )
                          ),
                        }),
                      ],
                    }),
                  })
                : b.jsx('div', {
                    className: 'space-y-7',
                    children: p.map((E, C) => {
                      const _ = C === 0 || E.layout === 'featured';
                      return b.jsxs(
                        'section',
                        {
                          children: [
                            b.jsx('h2', {
                              className: 'mb-3 text-[19px] font-bold tracking-tight',
                              children: E.title,
                            }),
                            b.jsx('div', {
                              className: 'no-scrollbar flex gap-3.5 overflow-x-auto pb-1',
                              children: E.items.map((z, V) =>
                                b.jsxs(
                                  'button',
                                  {
                                    onClick: () => c(z),
                                    className: `revera-spring group shrink-0 text-left active:scale-[0.97] ${_ ? 'w-[72vw] max-w-[280px]' : 'w-[39vw] max-w-[164px]'}`,
                                    children: [
                                      b.jsxs('div', {
                                        className: `relative overflow-hidden bg-white/[0.06] ${_ ? 'aspect-[4/4.3] rounded-2xl' : 'aspect-square rounded-xl'}`,
                                        children: [
                                          z.artwork
                                            ? b.jsx('img', {
                                                src: z.artwork,
                                                alt: z.title,
                                                loading: 'lazy',
                                                className:
                                                  'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
                                              })
                                            : b.jsx('div', {
                                                className:
                                                  'grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500/20 via-indigo-500/15 to-black',
                                                children: b.jsx(bf, {
                                                  className: 'h-10 w-10 text-white/40',
                                                }),
                                              }),
                                          b.jsx('div', {
                                            className:
                                              'absolute right-2.5 bottom-2.5 grid h-9 w-9 place-items-center rounded-full bg-[#1ed760] text-black opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100',
                                            children: b.jsx(Ts, {
                                              className: 'h-4 w-4 fill-current',
                                            }),
                                          }),
                                        ],
                                      }),
                                      b.jsx('div', {
                                        className:
                                          'mt-2 truncate text-[13px] font-semibold text-white',
                                        children: z.title,
                                      }),
                                      b.jsx('div', {
                                        className: 'truncate text-[12px] text-white/55',
                                        children: z.artist || z.subtitle || 'Track',
                                      }),
                                    ],
                                  },
                                  `${E.id}-${V}`
                                )
                              ),
                            }),
                          ],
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
const EA = ['All', 'Offline', 'Local Files', 'Recent'];
function AA({
  offlineTracks: i,
  localTracks: l,
  recentTracks: o,
  onPlayTrack: r,
  onPickLocalFolder: c,
  onOpenStore: h,
}) {
  const [d, m] = B.useState('All'),
    x = [];
  return (
    (d === 'All' || d === 'Offline') &&
      x.push({ label: `Offline Downloads (${i.length})`, items: i }),
    (d === 'All' || d === 'Local Files') &&
      x.push({ label: `Local Device Audio (${l.length})`, items: l }),
    (d === 'All' || d === 'Recent') && x.push({ label: `Recently Played (${o.length})`, items: o }),
    b.jsxs('div', {
      className: 'space-y-5',
      children: [
        b.jsx('div', {
          className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
          children: EA.map((g) => {
            const v = d === g;
            return b.jsx(
              'button',
              {
                onClick: () => m(g),
                className: `revera-spring shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold active:scale-95 ${v ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
                children: g,
              },
              g
            );
          }),
        }),
        b.jsxs('div', {
          className: 'flex flex-wrap gap-2.5',
          children: [
            b.jsxs('label', {
              className:
                'revera-spring flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [
                b.jsx(J2, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
                'Open Local Folder',
                b.jsx('input', {
                  type: 'file',
                  multiple: !0,
                  accept: 'audio/*',
                  onChange: (g) => c(g.target.files),
                  className: 'hidden',
                }),
              ],
            }),
            b.jsxs('button', {
              onClick: h,
              className:
                'revera-spring flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]',
              children: [b.jsx(Mo, { className: 'h-3.5 w-3.5 text-[#1ed760]' }), 'Extension Store'],
            }),
          ],
        }),
        b.jsx('div', {
          className: 'space-y-6',
          children: x.map((g) =>
            b.jsxs(
              'section',
              {
                className: 'space-y-2',
                children: [
                  b.jsx('h3', {
                    className: 'text-xs font-semibold uppercase tracking-wider text-white/45',
                    children: g.label,
                  }),
                  g.items.length === 0
                    ? b.jsx('div', {
                        className: 'rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-white/45',
                        children: 'Nothing here yet.',
                      })
                    : b.jsx('div', {
                        className: 'space-y-1.5',
                        children: g.items.map((v, p) =>
                          b.jsxs(
                            'button',
                            {
                              onClick: () => r(v),
                              className:
                                'revera-spring flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5 text-left hover:bg-white/[0.09] active:scale-[0.99]',
                              children: [
                                b.jsxs('div', {
                                  className: 'flex min-w-0 items-center gap-3',
                                  children: [
                                    v.artwork
                                      ? b.jsx('img', {
                                          src: v.artwork,
                                          alt: '',
                                          className: 'h-11 w-11 shrink-0 rounded-xl object-cover',
                                        })
                                      : b.jsx('div', {
                                          className:
                                            'grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]',
                                          children: b.jsx(P2, {
                                            className: 'h-4 w-4 text-white/55',
                                          }),
                                        }),
                                    b.jsxs('div', {
                                      className: 'min-w-0',
                                      children: [
                                        b.jsx('div', {
                                          className: 'truncate text-sm font-semibold text-white',
                                          children: v.title,
                                        }),
                                        b.jsx('div', {
                                          className: 'truncate text-xs text-white/55',
                                          children: v.artist,
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                                b.jsx(Ts, { className: 'h-4 w-4 shrink-0 text-white/60' }),
                              ],
                            },
                            `${g.label}-${p}`
                          )
                        ),
                      }),
                ],
              },
              g.label
            )
          ),
        }),
      ],
    })
  );
}
function NA({
  open: i,
  guestEnabled: l,
  oidc: o,
  onClose: r,
  onAuthenticated: c,
  onShowPassQr: h,
}) {
  const [d, m] = B.useState(null),
    [x, g] = B.useState(''),
    [v, p] = B.useState(''),
    [S, E] = B.useState(''),
    [C, _] = B.useState(null);
  if (
    (B.useEffect(() => {
      !i ||
        !(o != null && o.enabled) ||
        !o.force_sso ||
        sessionStorage.getItem('revera_oidc_auto_tried') ||
        (sessionStorage.setItem('revera_oidc_auto_tried', '1'),
        Pt('/api/v1/auth/oidc/login')
          .then((H) => {
            H.url && (window.location.href = H.url);
          })
          .catch(() => {}));
    }, [i, o]),
    B.useEffect(() => {
      if (!i || !d) return;
      let H = !1;
      const G = async () => {
          try {
            const lt = await Pt(`/api/v1/auth/provider-login/poll?provider=${d}`);
            !H &&
              lt.authenticated &&
              (p(`Signed in as ${lt.display_name || d}`), m(null), await c());
          } catch (lt) {
            H || (E(lt.message), m(null));
          }
        },
        k = window.setInterval(G, 2500);
      return () => {
        ((H = !0), window.clearInterval(k));
      };
    }, [i, d, c]),
    !i)
  )
    return null;
  const z = async (H) => {
      (_(H), E(''), p(''));
      try {
        const G = await Pt('/api/v1/auth/provider-login/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: H }),
        });
        if (!G.novnc_enabled)
          throw new Error('Interactive browser login (noVNC) is disabled in add-on config.');
        (g(`${za}/${G.novnc_url}`), m(H));
      } catch (G) {
        E(G.message);
      } finally {
        _(null);
      }
    },
    V = async () => {
      (_('oidc'), E(''));
      try {
        const H = await Pt('/api/v1/auth/oidc/login');
        if (!H.url) throw new Error('OIDC authorization URL unavailable');
        window.location.href = H.url;
      } catch (H) {
        (E(H.message), _(null));
      }
    },
    Y = async () => {
      (_('guest'), E(''));
      try {
        (await Pt('/api/v1/auth/guest', { method: 'POST' }), await c());
      } catch (H) {
        E(H.message);
      } finally {
        _(null);
      }
    };
  return b.jsx('div', {
    className:
      'fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-2xl md:p-6',
    children: b.jsx('div', {
      className: `glass-panel gpu-layer relative flex flex-col overflow-hidden rounded-3xl ${d ? 'h-[88vh] w-full max-w-4xl' : 'w-full max-w-md p-6'}`,
      children: d
        ? b.jsxs(b.Fragment, {
            children: [
              b.jsxs('div', {
                className: 'flex items-center justify-between border-b border-white/10 px-4 py-3',
                children: [
                  b.jsxs('div', {
                    className: 'flex items-center gap-2.5',
                    children: [
                      b.jsx(eo, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
                      b.jsxs('div', {
                        children: [
                          b.jsxs('div', {
                            className: 'text-sm font-semibold',
                            children: [
                              'Sign in with ',
                              d === 'spotify' ? 'Spotify' : 'YouTube Music',
                            ],
                          }),
                          b.jsx('div', {
                            className: 'text-[11px] text-white/55',
                            children:
                              'Complete sign-in below — Revera detects your session automatically.',
                          }),
                        ],
                      }),
                    ],
                  }),
                  b.jsx('button', {
                    onClick: () => m(null),
                    className:
                      'rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white',
                    children: b.jsx(gs, { className: 'h-4 w-4' }),
                  }),
                ],
              }),
              b.jsx('iframe', {
                src: x,
                title: 'Interactive Provider Login',
                className: 'h-full w-full flex-1 border-0 bg-black',
              }),
            ],
          })
        : b.jsxs(b.Fragment, {
            children: [
              b.jsxs('div', {
                className: 'mb-6 flex items-center justify-between',
                children: [
                  b.jsxs('div', {
                    className: 'flex items-center gap-3',
                    children: [
                      b.jsx('img', {
                        src: `${za}/icon.png`,
                        alt: 'Revera',
                        className: 'h-11 w-11 rounded-2xl object-cover',
                      }),
                      b.jsxs('div', {
                        children: [
                          b.jsx('h2', {
                            className: 'text-xl font-bold tracking-tight',
                            children: 'Revera Media Hub',
                          }),
                          b.jsx('p', {
                            className: 'text-xs text-white/55',
                            children: 'Sign in with your streaming or SSO account',
                          }),
                        ],
                      }),
                    ],
                  }),
                  r &&
                    b.jsx('button', {
                      onClick: r,
                      className:
                        'rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white',
                      children: b.jsx(gs, { className: 'h-4 w-4' }),
                    }),
                ],
              }),
              S &&
                b.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200',
                  children: S,
                }),
              v &&
                b.jsxs('div', {
                  className:
                    'mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200',
                  children: [b.jsx(kg, { className: 'h-4 w-4' }), ' ', v],
                }),
              b.jsxs('div', {
                className: 'space-y-3',
                children: [
                  (o == null ? void 0 : o.enabled) &&
                    b.jsxs('button', {
                      disabled: C !== null,
                      onClick: V,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-sky-400 px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                      children: [
                        C === 'oidc'
                          ? b.jsx(eo, { className: 'h-4 w-4 animate-spin' })
                          : b.jsx(F2, { className: 'h-4 w-4' }),
                        o.provider_name || 'SSO via OIDC',
                      ],
                    }),
                  b.jsxs('button', {
                    disabled: C !== null,
                    onClick: () => z('spotify'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      C === 'spotify'
                        ? b.jsx(eo, { className: 'h-4 w-4 animate-spin' })
                        : b.jsx(tS, { className: 'h-4 w-4' }),
                      'Continue with Spotify',
                    ],
                  }),
                  b.jsxs('button', {
                    disabled: C !== null,
                    onClick: () => z('youtube_music'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      C === 'youtube_music'
                        ? b.jsx(eo, { className: 'h-4 w-4 animate-spin' })
                        : b.jsx('span', {
                            className: 'inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]',
                          }),
                      'Continue with YouTube Music',
                    ],
                  }),
                  h &&
                    b.jsxs('button', {
                      disabled: C !== null,
                      onClick: h,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10 disabled:opacity-60',
                      children: [
                        b.jsx(dd, { className: 'h-4 w-4' }),
                        ' Sync from Revera Android App (QR)',
                      ],
                    }),
                  l &&
                    b.jsxs('button', {
                      disabled: C !== null,
                      onClick: Y,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white disabled:opacity-60',
                      children: [
                        b.jsx(nS, { className: 'h-3.5 w-3.5' }),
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
function CA({
  extensions: i,
  repos: l,
  onRefresh: o,
  onAddRepo: r,
  onUploadZip: c,
  onToggleExtension: h,
  onApproveUpdate: d,
}) {
  const [m, x] = B.useState('');
  return b.jsxs('div', {
    className: 'space-y-4',
    children: [
      b.jsxs('div', {
        className: 'glass-panel space-y-3 rounded-2xl p-4',
        children: [
          b.jsxs('div', {
            className: 'flex items-center justify-between',
            children: [
              b.jsxs('h3', {
                className: 'flex items-center gap-2 text-sm font-bold',
                children: [
                  b.jsx(Mo, { className: 'h-4 w-4 text-[#1ed760]' }),
                  ' Revera Extension Store',
                ],
              }),
              b.jsxs('button', {
                onClick: o,
                className:
                  'flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15',
                children: [b.jsx(W2, { className: 'h-3 w-3' }), ' Sync'],
              }),
            ],
          }),
          b.jsxs('div', {
            className: 'flex flex-wrap gap-2',
            children: [
              b.jsx('input', {
                value: m,
                onChange: (g) => x(g.target.value),
                placeholder: 'Add index.json repo URL...',
                className:
                  'min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40',
              }),
              b.jsx('button', {
                onClick: async () => {
                  m.trim() && (await r(m.trim()), x(''));
                },
                className: 'rounded-full bg-[#1ed760] px-4 py-2 text-xs font-bold text-black',
                children: 'Add Repo',
              }),
              b.jsxs('label', {
                className:
                  'flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/15',
                children: [
                  b.jsx(k2, { className: 'h-3.5 w-3.5' }),
                  ' .zip',
                  b.jsx('input', {
                    type: 'file',
                    accept: '.zip',
                    className: 'hidden',
                    onChange: (g) => {
                      var p;
                      const v = (p = g.target.files) == null ? void 0 : p[0];
                      v && c(v);
                    },
                  }),
                ],
              }),
            ],
          }),
          l.length > 0 &&
            b.jsx('div', {
              className: 'flex flex-wrap gap-1.5',
              children: l.map((g) =>
                b.jsx(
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
      b.jsx('div', {
        className: 'space-y-2.5',
        children: i.map((g) =>
          b.jsxs(
            'div',
            {
              className: 'glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5',
              children: [
                b.jsxs('div', {
                  className: 'min-w-0',
                  children: [
                    b.jsxs('div', {
                      className: 'flex items-center gap-2 text-sm font-semibold',
                      children: [
                        b.jsx('span', { className: 'truncate', children: g.name }),
                        b.jsxs('span', {
                          className: 'text-[11px] text-white/45',
                          children: ['v', g.version],
                        }),
                        g.private &&
                          b.jsx('span', {
                            className:
                              'rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300',
                            children: 'Private',
                          }),
                      ],
                    }),
                    b.jsxs('div', {
                      className: 'text-xs text-white/50',
                      children: ['by ', g.author],
                    }),
                    g.error_count > 0 &&
                      b.jsxs('div', {
                        className: 'mt-1 flex items-center gap-1 text-[11px] text-amber-300',
                        children: [
                          b.jsx(eS, { className: 'h-3 w-3' }),
                          ' Errors: ',
                          g.error_count,
                          '/3 (',
                          g.last_error,
                          ')',
                        ],
                      }),
                  ],
                }),
                b.jsxs('div', {
                  className: 'flex shrink-0 items-center gap-2',
                  children: [
                    g.pending_update &&
                      b.jsxs('button', {
                        onClick: () => void d(g.id),
                        className:
                          'rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black',
                        children: ['Approve v', g.pending_update.version],
                      }),
                    b.jsx('button', {
                      onClick: () => void h(g.id, !g.enabled),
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
function MA({
  open: i,
  user: l,
  capabilities: o,
  sessionUrl: r,
  onClose: c,
  onOpenLogin: h,
  onOpenStore: d,
  onOpenTv: m,
  onOpenPassQr: x,
  onCreateSession: g,
  onLogout: v,
}) {
  return i
    ? b.jsx('div', {
        className:
          'fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-4',
        children: b.jsxs('div', {
          className:
            'glass-panel gpu-layer w-full max-w-md space-y-4 rounded-t-3xl p-5 sm:rounded-3xl',
          children: [
            b.jsxs('div', {
              className: 'flex items-center justify-between',
              children: [
                b.jsxs('div', {
                  className: 'flex items-center gap-3',
                  children: [
                    b.jsx('div', {
                      className:
                        'grid h-11 w-11 place-items-center rounded-full bg-[#f43f72] text-base font-bold text-white',
                      children: ((l == null ? void 0 : l.display_name) || 'R')
                        .slice(0, 1)
                        .toUpperCase(),
                    }),
                    b.jsxs('div', {
                      children: [
                        b.jsx('div', {
                          className: 'text-base font-bold',
                          children: (l == null ? void 0 : l.display_name) || 'Revera Listener',
                        }),
                        b.jsxs('div', {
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
                b.jsx('button', {
                  onClick: c,
                  className: 'rounded-full bg-white/10 p-2 text-white/70 hover:text-white',
                  children: b.jsx(gs, { className: 'h-4 w-4' }),
                }),
              ],
            }),
            b.jsxs('div', {
              className: 'grid grid-cols-2 gap-2.5',
              children: [
                b.jsxs('button', {
                  onClick: () => {
                    (c(), h());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [b.jsx(kg, { className: 'h-4 w-4 text-[#1ed760]' }), ' Switch Account'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), d());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    b.jsx(Mo, { className: 'h-4 w-4 text-[#1ed760]' }),
                    ' Extension Store',
                  ],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), g());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [b.jsx(Bf, { className: 'h-4 w-4 text-sky-400' }), ' Group Session'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), m());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [b.jsx(pd, { className: 'h-4 w-4 text-purple-400' }), ' TV / Cast UI'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), x());
                  },
                  className:
                    'col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    b.jsx(dd, { className: 'h-4 w-4 text-white/75' }),
                    ' Revera PassSender QR Sync',
                  ],
                }),
              ],
            }),
            r &&
              b.jsxs('div', {
                className:
                  'flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs',
                children: [
                  b.jsx('span', { className: 'truncate text-white/80', children: r }),
                  b.jsxs('button', {
                    onClick: () => navigator.clipboard.writeText(r),
                    className:
                      'flex shrink-0 items-center gap-1 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black',
                    children: [b.jsx(K2, { className: 'h-3 w-3' }), ' Copy'],
                  }),
                ],
              }),
            b.jsx('div', {
              className: 'flex flex-wrap gap-1.5',
              children: Object.entries(o).map(([p, S]) =>
                b.jsxs(
                  'span',
                  {
                    className: `rounded-full px-2.5 py-1 text-[10px] font-medium ${S === 'available' ? 'bg-[#1ed760]/15 text-[#1ed760]' : 'bg-white/[0.07] text-white/50'}`,
                    children: [p, ': ', S],
                  },
                  p
                )
              ),
            }),
            b.jsxs('button', {
              onClick: () => void v(),
              className:
                'flex w-full items-center justify-center gap-2 rounded-full border border-white/10 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/10 hover:text-white',
              children: [b.jsx($2, { className: 'h-3.5 w-3.5' }), ' Sign Out'],
            }),
          ],
        }),
      })
    : null;
}
function DA({
  shelves: i,
  track: l,
  isPlaying: o,
  onPlayTrack: r,
  onTogglePlay: c,
  onPrev: h,
  onNext: d,
  onExitTv: m,
}) {
  return (
    B.useEffect(() => {
      const x = (g) => {
        g.key === 'MediaPlayPause'
          ? (g.preventDefault(), c())
          : g.key === 'MediaTrackNext'
            ? (g.preventDefault(), d())
            : g.key === 'MediaTrackPrevious' && (g.preventDefault(), h());
      };
      return (
        window.addEventListener('keydown', x),
        () => window.removeEventListener('keydown', x)
      );
    }, [c, d, h]),
    b.jsxs('div', {
      className: 'min-h-screen p-8 md:p-12',
      children: [
        b.jsxs('div', {
          className: 'mx-auto flex max-w-6xl items-center justify-between',
          children: [
            b.jsxs('div', {
              className: 'flex items-center gap-3',
              children: [
                b.jsx(pd, { className: 'h-8 w-8 text-emerald-400' }),
                b.jsxs('div', {
                  children: [
                    b.jsx('h1', {
                      className: 'text-2xl font-bold tracking-tight',
                      children: 'Revera TV',
                    }),
                    b.jsx('p', {
                      className: 'text-sm text-zinc-400',
                      children: '10-Foot D-Pad Remote Mode · Standalone Playback',
                    }),
                  ],
                }),
              ],
            }),
            b.jsx('button', {
              onClick: m,
              className:
                'tv-focus glass-panel rounded-2xl px-5 py-3 text-sm font-semibold text-zinc-200',
              children: 'Desktop / Mobile UI',
            }),
          ],
        }),
        b.jsxs('div', {
          className: 'mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-3',
          children: [
            b.jsxs('div', {
              className: 'glass-panel flex flex-col items-center rounded-3xl p-8 text-center',
              children: [
                b.jsx(He.img, {
                  src: (l == null ? void 0 : l.artwork) || 'icon.png',
                  alt: (l == null ? void 0 : l.title) || 'Cover',
                  animate: { scale: o ? 1 : 0.94 },
                  className: 'gpu-layer aspect-square w-52 rounded-2xl object-cover shadow-2xl',
                }),
                b.jsx('h2', {
                  className: 'mt-5 text-xl font-bold',
                  children: (l == null ? void 0 : l.title) || 'Ready to Play',
                }),
                b.jsx('p', {
                  className: 'text-sm text-zinc-400',
                  children: (l == null ? void 0 : l.artist) || 'Use D-Pad to pick a track',
                }),
                b.jsxs('div', {
                  className: 'mt-6 flex items-center gap-4',
                  children: [
                    b.jsx('button', {
                      onClick: h,
                      className: 'tv-focus glass-panel rounded-full p-4',
                      children: b.jsx(hd, { className: 'h-6 w-6' }),
                    }),
                    b.jsx('button', {
                      onClick: c,
                      className: 'tv-focus rounded-full bg-emerald-400 p-5 text-black',
                      children: o
                        ? b.jsx(fd, { className: 'h-7 w-7' })
                        : b.jsx(Ts, { className: 'h-7 w-7' }),
                    }),
                    b.jsx('button', {
                      onClick: d,
                      className: 'tv-focus glass-panel rounded-full p-4',
                      children: b.jsx(md, { className: 'h-6 w-6' }),
                    }),
                  ],
                }),
              ],
            }),
            b.jsxs('div', {
              className: 'glass-panel rounded-3xl p-8 lg:col-span-2',
              children: [
                b.jsx('h3', { className: 'text-lg font-bold', children: 'Home Shelves' }),
                b.jsx('div', {
                  className: 'mt-4 space-y-6',
                  children: i.length
                    ? i.map((x) =>
                        b.jsxs(
                          'div',
                          {
                            children: [
                              b.jsx('h4', {
                                className: 'mb-3 text-sm font-semibold text-zinc-300',
                                children: x.title,
                              }),
                              b.jsx('div', {
                                className: 'grid grid-cols-2 gap-4 sm:grid-cols-3',
                                children: x.items
                                  .slice(0, 6)
                                  .map((g, v) =>
                                    b.jsxs(
                                      'button',
                                      {
                                        onClick: () => r(g),
                                        className:
                                          'tv-focus rounded-2xl bg-white/5 p-3 text-left transition hover:bg-white/10',
                                        children: [
                                          b.jsx('img', {
                                            src: g.artwork || 'icon.png',
                                            alt: g.title,
                                            className:
                                              'aspect-square w-full rounded-xl object-cover',
                                          }),
                                          b.jsx('div', {
                                            className: 'mt-2 truncate text-sm font-semibold',
                                            children: g.title,
                                          }),
                                          b.jsx('div', {
                                            className: 'truncate text-xs text-zinc-400',
                                            children: g.artist,
                                          }),
                                        ],
                                      },
                                      `${x.id}-${v}`
                                    )
                                  ),
                              }),
                            ],
                          },
                          x.id
                        )
                      )
                    : b.jsx('p', {
                        className: 'text-sm text-zinc-400',
                        children:
                          'No Home shelves loaded yet. Install orpheon-fresh-home in Store or connect a session.',
                      }),
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );
}
function jA() {
  const i =
      window.location.pathname.endsWith('/tv') ||
      window.location.pathname.endsWith('/cast-receiver'),
    [l, o] = B.useState(i),
    [r, c] = B.useState('home'),
    [h, d] = B.useState(!0),
    [m, x] = B.useState([]),
    [g, v] = B.useState([]),
    [p, S] = B.useState([]),
    [E, C] = B.useState([]),
    [_, z] = B.useState({}),
    [V, Y] = B.useState(''),
    [H, G] = B.useState([]),
    [k, lt] = B.useState([]),
    [X, Q] = B.useState(null),
    [it, J] = B.useState(!1),
    [mt, xt] = B.useState(!1),
    [Ft, $t] = B.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [Ct, Z] = B.useState([]),
    [st, F] = B.useState([]),
    [ct, ht] = B.useState([]),
    [It, Ye] = B.useState(''),
    [Vt, A] = B.useState(null),
    [q, et] = B.useState(!1),
    [nt, yt] = B.useState(!1),
    [bt, wt] = B.useState(null),
    [tt, ot] = B.useState(''),
    de = B.useRef(null),
    Bn = ($) => {
      (ot($), window.setTimeout(() => ot(''), 3200));
    },
    se = B.useCallback(async () => {
      try {
        const $ = await Pt('/api/v1/auth/me');
        if ((A($), !$.authenticated)) {
          (et(!0), d(!1));
          return;
        }
        et(!1);
        const [Mt, me, Ae, Ln] = await Promise.all([
          Pt('/api/v1/status'),
          Pt('/api/v1/library/home'),
          Pt('/api/v1/extensions'),
          Pt('/api/v1/history/recent').catch(() => ({ items: [] })),
        ]);
        (z(Mt.capabilities || {}),
          x(me.shelves || []),
          S(Ae.extensions || []),
          C(Ae.repos || []),
          v(Ln.items || []));
        const aa = await vA();
        F(aa.map((we) => ({ title: we.name, artist: 'Offline OPFS' })));
      } catch {
      } finally {
        d(!1);
      }
    }, []);
  (B.useEffect(() => {
    se();
    const $ = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      Mt = new WebSocket(`${$}//${window.location.host}${za}/ws`);
    return (
      (Mt.onmessage = (me) => {
        try {
          const Ae = JSON.parse(me.data);
          (Ae.event === 'extensions_changed' || Ae.event === 'pass_received') && se();
        } catch {}
      }),
      () => Mt.close()
    );
  }, [se]),
    B.useEffect(() => {
      X != null && X.artwork && yA(X.artwork).then($t);
    }, [X]));
  const he = async ($) => {
      var Mt, me, Ae, Ln, aa;
      (Q($),
        k.some((we) => we.title === $.title && we.artist === $.artist) || lt((we) => [...we, $]));
      try {
        let we = $.objectUrl || '';
        (we ||
          (we =
            ((me =
              (Mt = (
                await Pt('/api/v1/resolve/audio', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: $.title, artist: $.artist, uri: $.uri }),
                })
              ).source) == null
                ? void 0
                : Mt.result) == null
              ? void 0
              : me.url) || ''),
          we && de.current && ((de.current.src = we), await de.current.play(), J(!0)),
          'mediaSession' in navigator &&
            (navigator.mediaSession.metadata = new MediaMetadata({
              title: $.title,
              artist: $.artist,
              artwork: $.artwork ? [{ src: $.artwork }] : [],
            })));
        const fl =
          ((aa =
            (Ln =
              (Ae = (
                await Pt('/api/v1/resolve/lyrics', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: $.title, artist: $.artist }),
                }).catch(() => ({ lyrics: [] }))
              ).lyrics) == null
                ? void 0
                : Ae.find((hi) => {
                    var Cs;
                    return Array.isArray((Cs = hi.result) == null ? void 0 : Cs.lines);
                  })) == null
              ? void 0
              : Ln.result) == null
            ? void 0
            : aa.lines) || [];
        Z(fl);
      } catch (we) {
        Bn(we.message);
      }
    },
    kt = () => {
      de.current && (it ? (de.current.pause(), J(!1)) : (de.current.play(), J(!0)));
    },
    Ot = async () => {
      if (V.trim())
        try {
          const $ = await Pt(`/api/v1/search?q=${encodeURIComponent(V)}`);
          G(($.results || []).flatMap((Mt) => (Array.isArray(Mt.result) ? Mt.result : [])));
        } catch ($) {
          Bn($.message);
        }
    },
    Re = async () => {
      try {
        const $ = await Pt('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Live Collaborative Session' }),
        });
        (Ye($.share_url), Bn('Collaborative session ready'));
      } catch ($) {
        Bn($.message);
      }
    },
    We = ($) => {
      if (!k.length) return;
      const me =
        ((X ? k.findIndex((Ae) => Ae.title === X.title && Ae.artist === X.artist) : -1) +
          $ +
          k.length) %
        k.length;
      he(k[me]);
    };
  if (l)
    return b.jsx(DA, {
      shelves: m,
      track: X,
      isPlaying: it,
      onPlayTrack: he,
      onTogglePlay: kt,
      onPrev: () => We(-1),
      onNext: () => We(1),
      onExitTv: () => o(!1),
    });
  const Sn =
    r === 'home'
      ? 'Home'
      : r === 'search'
        ? 'Search'
        : r === 'library'
          ? 'Your Library'
          : 'Extension Store';
  return b.jsxs('div', {
    className: 'relative min-h-screen bg-black text-white',
    children: [
      b.jsx('div', {
        className:
          'pointer-events-none fixed inset-x-0 top-0 h-72 opacity-45 transition-all duration-700',
        style: { background: `radial-gradient(ellipse at top, ${Ft[0]}33, transparent 70%)` },
      }),
      b.jsx('audio', { ref: de, 'x-webkit-airplay': 'allow', onEnded: () => J(!1) }),
      b.jsxs('div', {
        className: 'relative mx-auto flex max-w-7xl',
        children: [
          b.jsxs('aside', {
            className:
              'hidden w-60 shrink-0 flex-col gap-2 border-r border-white/[0.08] p-4 md:sticky md:top-0 md:flex md:h-screen',
            children: [
              b.jsxs('div', {
                className: 'mb-4 flex items-center gap-3 px-2',
                children: [
                  b.jsx('img', {
                    src: `${za}/icon.png`,
                    alt: 'Revera',
                    className: 'h-9 w-9 rounded-xl object-cover',
                  }),
                  b.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      b.jsx('div', {
                        className: 'truncate text-sm font-bold',
                        children: 'Revera Hub',
                      }),
                      b.jsx('div', {
                        className: 'truncate text-[11px] text-white/50',
                        children: (Vt == null ? void 0 : Vt.display_name) || 'Home Assistant',
                      }),
                    ],
                  }),
                ],
              }),
              [
                ['home', 'Home', Sy],
                ['search', 'Search', wy],
                ['library', 'Your Library', Ty],
                ['store', 'Extension Store', Mo],
              ].map(([$, Mt, me]) =>
                b.jsxs(
                  'button',
                  {
                    onClick: () => c($),
                    className: `revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${r === $ ? 'bg-white text-black' : 'text-white/75 hover:bg-white/[0.08] hover:text-white'}`,
                    children: [b.jsx(me, { className: 'h-4 w-4' }), ' ', Mt],
                  },
                  $
                )
              ),
              b.jsxs('div', {
                className: 'mt-auto space-y-1.5 border-t border-white/[0.08] pt-3',
                children: [
                  b.jsxs('button', {
                    onClick: () => void Re(),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [b.jsx(Bf, { className: 'h-4 w-4' }), ' Group Session'],
                  }),
                  b.jsxs('button', {
                    onClick: () => o(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [b.jsx(pd, { className: 'h-4 w-4' }), ' TV / Cast UI'],
                  }),
                ],
              }),
            ],
          }),
          b.jsxs('main', {
            className: 'min-h-screen flex-1 px-4 pt-4 pb-40 md:px-8 md:pt-6 md:pb-28',
            children: [
              b.jsxs('header', {
                className: 'mb-4 flex items-center justify-between',
                children: [
                  b.jsx('h1', { className: 'text-[26px] font-bold tracking-tight', children: Sn }),
                  b.jsxs('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      b.jsx('button', {
                        onClick: () => void Re(),
                        title: 'Group Session',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: b.jsx(Bf, { className: 'h-5 w-5' }),
                      }),
                      b.jsxs('button', {
                        onClick: () => yt(!0),
                        title: 'Status & Alerts',
                        className:
                          'relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: [
                          b.jsx(Q2, { className: 'h-5 w-5' }),
                          b.jsx('span', {
                            className: 'absolute top-2 right-2 h-2 w-2 rounded-full bg-[#1ed760]',
                          }),
                        ],
                      }),
                      b.jsx('button', {
                        onClick: () => yt(!0),
                        title: 'Account & Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full bg-[#f43f72] text-sm font-bold text-black shadow-md transition-transform active:scale-95',
                        children:
                          Vt != null && Vt.avatar_url
                            ? b.jsx('img', {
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
              tt &&
                b.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-[#1ed760]/30 bg-[#1ed760]/15 px-4 py-2 text-xs text-[#1ed760]',
                  children: tt,
                }),
              r === 'home' &&
                b.jsx(wA, {
                  loading: h,
                  shelves: m,
                  recentTracks: g,
                  offlineTracks: st,
                  onPlayTrack: he,
                  onOpenStore: () => c('store'),
                }),
              r === 'search' &&
                b.jsxs('div', {
                  className: 'space-y-4',
                  children: [
                    b.jsxs('div', {
                      className: 'flex gap-2',
                      children: [
                        b.jsx('input', {
                          value: V,
                          onChange: ($) => Y($.target.value),
                          onKeyDown: ($) => $.key === 'Enter' && void Ot(),
                          placeholder: 'Songs, artists, podcasts...',
                          className:
                            'flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45',
                        }),
                        b.jsx('button', {
                          onClick: () => void Ot(),
                          className:
                            'rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black',
                          children: 'Search',
                        }),
                      ],
                    }),
                    b.jsx('div', {
                      className: 'space-y-2',
                      children: H.map(($, Mt) =>
                        b.jsxs(
                          'div',
                          {
                            className:
                              'flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5',
                            children: [
                              b.jsxs('button', {
                                onClick: () => void he($),
                                className: 'min-w-0 flex-1 text-left',
                                children: [
                                  b.jsx('div', {
                                    className: 'truncate text-sm font-semibold',
                                    children: $.title,
                                  }),
                                  b.jsx('div', {
                                    className: 'truncate text-xs text-white/55',
                                    children: $.artist,
                                  }),
                                ],
                              }),
                              b.jsx('button', {
                                onClick: () => void gA($).then(() => void se()),
                                className:
                                  'rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15',
                                children: 'Save Offline',
                              }),
                            ],
                          },
                          `${$.title}-${Mt}`
                        )
                      ),
                    }),
                  ],
                }),
              r === 'library' &&
                b.jsx(AA, {
                  offlineTracks: st,
                  localTracks: ct,
                  recentTracks: g,
                  onPlayTrack: he,
                  onPickLocalFolder: ($) => {
                    $ &&
                      ht(
                        Array.from($)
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
              r === 'store' &&
                b.jsx(CA, {
                  extensions: p,
                  repos: E,
                  onRefresh: () => void se(),
                  onAddRepo: async ($) => {
                    (await Pt('/api/v1/extensions/repos', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ url: $ }),
                    }),
                      await se());
                  },
                  onUploadZip: async ($) => {
                    const Mt = new FormData();
                    (Mt.append('file', $),
                      await fetch(`${za}/api/v1/extensions/upload`, { method: 'POST', body: Mt }),
                      await se());
                  },
                  onToggleExtension: async ($, Mt) => {
                    (await Pt(`/api/v1/extensions/${$}/toggle`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ enabled: Mt }),
                    }),
                      await se());
                  },
                  onApproveUpdate: async ($) => {
                    (await Pt(`/api/v1/extensions/${$}/approve-update`, { method: 'POST' }),
                      await se());
                  },
                }),
            ],
          }),
        ],
      }),
      X &&
        b.jsx('div', {
          className: 'fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96',
          style: { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' },
          children: b.jsxs('div', {
            className:
              'glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5',
            children: [
              b.jsxs('button', {
                onClick: () => xt(!0),
                className: 'flex min-w-0 flex-1 items-center gap-3 text-left',
                children: [
                  b.jsx('img', {
                    src: X.artwork || `${za}/icon.png`,
                    alt: '',
                    className: 'h-10 w-10 shrink-0 rounded-xl object-cover',
                  }),
                  b.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      b.jsx('div', {
                        className: 'truncate text-sm font-semibold',
                        children: X.title,
                      }),
                      b.jsx('div', {
                        className: 'truncate text-xs text-white/55',
                        children: X.artist,
                      }),
                    ],
                  }),
                ],
              }),
              b.jsxs('div', {
                className: 'flex items-center gap-1',
                children: [
                  b.jsx('button', {
                    onClick: () => We(-1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(hd, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: kt,
                    className: 'grid h-9 w-9 place-items-center rounded-full bg-white text-black',
                    children: it
                      ? b.jsx(fd, { className: 'h-4 w-4' })
                      : b.jsx(Ts, { className: 'h-4 w-4 fill-current' }),
                  }),
                  b.jsx('button', {
                    onClick: () => We(1),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(md, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: () => xt(!0),
                    className: 'hidden p-2 text-white/65 hover:text-white sm:block',
                    children: b.jsx(Kg, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: () => xt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(I2, { className: 'h-3.5 w-3.5' }),
                  }),
                ],
              }),
            ],
          }),
        }),
      b.jsx(SA, {
        className: 'md:hidden',
        tabs: [
          { id: 'home', label: 'Home', icon: b.jsx(Sy, { className: 'h-5 w-5' }) },
          {
            id: 'library',
            label: 'Your Library',
            icon: b.jsx(Ty, { className: 'h-5 w-5' }),
            activeMatch: r === 'library' || r === 'store',
          },
        ],
        activeTab: r,
        onSelect: ($) => c($),
        actionButton: {
          ariaLabel: 'Search',
          icon: b.jsx(wy, { className: 'h-5 w-5' }),
          active: r === 'search',
          onClick: () => c('search'),
        },
      }),
      b.jsx(NA, {
        open: q,
        guestEnabled: !!(Vt != null && Vt.public_guest_mode_enabled),
        oidc: Vt == null ? void 0 : Vt.oidc,
        onClose: Vt != null && Vt.authenticated ? () => et(!1) : void 0,
        onAuthenticated: se,
        onShowPassQr: async () => {
          const $ = await Pt('/api/v1/pass/qr');
          wt($);
        },
      }),
      b.jsx(MA, {
        open: nt,
        user: Vt,
        capabilities: _,
        sessionUrl: It,
        onClose: () => yt(!1),
        onOpenLogin: () => et(!0),
        onOpenStore: () => c('store'),
        onOpenTv: () => o(!0),
        onOpenPassQr: async () => {
          const $ = await Pt('/api/v1/pass/qr');
          wt($);
        },
        onCreateSession: Re,
        onLogout: async () => {
          (await Pt('/api/v1/auth/logout', { method: 'POST' }), yt(!1), await se());
        },
      }),
      bt &&
        b.jsx('div', {
          className:
            'fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl',
          children: b.jsxs('div', {
            className: 'glass-panel w-full max-w-sm space-y-3 rounded-3xl p-5 text-center',
            children: [
              b.jsxs('div', {
                className: 'flex items-center justify-between',
                children: [
                  b.jsxs('span', {
                    className: 'flex items-center gap-2 text-sm font-bold',
                    children: [
                      b.jsx(dd, { className: 'h-4 w-4 text-[#1ed760]' }),
                      ' Revera PassSender',
                    ],
                  }),
                  b.jsx('button', {
                    onClick: () => wt(null),
                    className: 'rounded-full bg-white/10 p-1.5',
                    children: b.jsx(gs, { className: 'h-4 w-4' }),
                  }),
                ],
              }),
              b.jsx('p', {
                className: 'text-xs text-white/60',
                children: 'Scan in the Revera Android app to transfer cookies & extensions.',
              }),
              b.jsx('code', {
                className: 'block break-all rounded-2xl bg-black/60 p-3 text-[10px] text-[#1ed760]',
                children: bt.payload || bt.qr_url,
              }),
            ],
          }),
        }),
      b.jsx(bA, {
        open: mt,
        onClose: () => xt(!1),
        track: X,
        isPlaying: it,
        onTogglePlay: kt,
        onPrev: () => We(-1),
        onNext: () => We(1),
        onCast: () => Bn('Use Cast button or TV mode to cast playback'),
        queue: k,
        onReorderQueue: lt,
        onSelectTrack: he,
        lyricsLines: Ct,
        currentTime: 0,
      }),
    ],
  });
}
Y2.createRoot(document.getElementById('root')).render(
  b.jsx(B.StrictMode, { children: b.jsx(jA, {}) })
);
