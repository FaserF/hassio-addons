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
var cf = { exports: {} },
  ns = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var o0;
function DS() {
  if (o0) return ns;
  o0 = 1;
  var a = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.fragment');
  function o(r, c, h) {
    var d = null;
    if ((h !== void 0 && (d = '' + h), c.key !== void 0 && (d = '' + c.key), 'key' in c)) {
      h = {};
      for (var m in c) m !== 'key' && (h[m] = c[m]);
    } else h = c;
    return ((c = h.ref), { $$typeof: a, type: r, key: d, ref: c !== void 0 ? c : null, props: h });
  }
  return ((ns.Fragment = l), (ns.jsx = o), (ns.jsxs = o), ns);
}
var r0;
function jS() {
  return (r0 || ((r0 = 1), (cf.exports = DS())), cf.exports);
}
var b = jS(),
  ff = { exports: {} },
  rt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var c0;
function OS() {
  if (c0) return rt;
  c0 = 1;
  var a = Symbol.for('react.transitional.element'),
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
  function D(A) {
    return A === null || typeof A != 'object'
      ? null
      : ((A = (E && A[E]) || A['@@iterator']), typeof A == 'function' ? A : null);
  }
  var V = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    z = Object.assign,
    _ = {};
  function H(A, q, et) {
    ((this.props = A), (this.context = q), (this.refs = _), (this.updater = et || V));
  }
  ((H.prototype.isReactComponent = {}),
    (H.prototype.setState = function (A, q) {
      if (typeof A != 'object' && typeof A != 'function' && A != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, A, q, 'setState');
    }),
    (H.prototype.forceUpdate = function (A) {
      this.updater.enqueueForceUpdate(this, A, 'forceUpdate');
    }));
  function Y() {}
  Y.prototype = H.prototype;
  function G(A, q, et) {
    ((this.props = A), (this.context = q), (this.refs = _), (this.updater = et || V));
  }
  var P = (G.prototype = new Y());
  ((P.constructor = G), z(P, H.prototype), (P.isPureReactComponent = !0));
  var ot = Array.isArray;
  function Q() {}
  var X = { H: null, A: null, T: null, S: null },
    at = Object.prototype.hasOwnProperty;
  function k(A, q, et) {
    var nt = et.ref;
    return { $$typeof: a, type: A, key: q, ref: nt !== void 0 ? nt : null, props: et };
  }
  function mt(A, q) {
    return k(A.type, q, A.props);
  }
  function yt(A) {
    return typeof A == 'object' && A !== null && A.$$typeof === a;
  }
  function ie(A) {
    var q = { '=': '=0', ':': '=2' };
    return (
      '$' +
      A.replace(/[=:]/g, function (et) {
        return q[et];
      })
    );
  }
  var Pt = /\/+/g;
  function Ct(A, q) {
    return typeof A == 'object' && A !== null && A.key != null ? ie('' + A.key) : q.toString(36);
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
            ? A.then(Q, Q)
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
  function lt(A, q, et, nt, gt) {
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
            case a:
            case l:
              wt = !0;
              break;
            case v:
              return ((wt = A._init), lt(wt(A._payload), q, et, nt, gt));
          }
      }
    if (wt)
      return (
        (gt = gt(A)),
        (wt = nt === '' ? '.' + Ct(A, 0) : nt),
        ot(gt)
          ? ((et = ''),
            wt != null && (et = wt.replace(Pt, '$&/') + '/'),
            lt(gt, q, et, '', function (de) {
              return de;
            }))
          : gt != null &&
            (yt(gt) &&
              (gt = mt(
                gt,
                et +
                  (gt.key == null || (A && A.key === gt.key)
                    ? ''
                    : ('' + gt.key).replace(Pt, '$&/') + '/') +
                  wt
              )),
            q.push(gt)),
        1
      );
    wt = 0;
    var tt = nt === '' ? '.' : nt + ':';
    if (ot(A))
      for (var ut = 0; ut < A.length; ut++)
        ((nt = A[ut]), (bt = tt + Ct(nt, ut)), (wt += lt(nt, q, et, bt, gt)));
    else if (((ut = D(A)), typeof ut == 'function'))
      for (A = ut.call(A), ut = 0; !(nt = A.next()).done;)
        ((nt = nt.value), (bt = tt + Ct(nt, ut++)), (wt += lt(nt, q, et, bt, gt)));
    else if (bt === 'object') {
      if (typeof A.then == 'function') return lt(Z(A), q, et, nt, gt);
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
      gt = 0;
    return (
      lt(A, nt, '', '', function (bt) {
        return q.call(et, bt, gt++);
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
  function Ft(A) {
    var q = X.T,
      et = {};
    ((et.types = q !== null ? q.types : null), (X.T = et));
    try {
      var nt = A(),
        gt = X.S;
      (gt !== null && gt(et, nt),
        typeof nt == 'object' && nt !== null && typeof nt.then == 'function' && nt.then(Q, ht));
    } catch (bt) {
      ht(bt);
    } finally {
      (q !== null && et.types !== null && (q.types = et.types), (X.T = q));
    }
  }
  function Le(A) {
    var q = X.T;
    if (q !== null) {
      var et = q.types;
      et === null ? (q.types = [A]) : et.indexOf(A) === -1 && et.push(A);
    } else Ft(Le.bind(null, A));
  }
  var qt = {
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
      if (!yt(A))
        throw Error('React.Children.only expected to receive a single React element child.');
      return A;
    },
  };
  return (
    (rt.Activity = p),
    (rt.Children = qt),
    (rt.Component = H),
    (rt.Fragment = o),
    (rt.Profiler = c),
    (rt.PureComponent = G),
    (rt.StrictMode = r),
    (rt.Suspense = x),
    (rt.ViewTransition = S),
    (rt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = X),
    (rt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (A) {
        return X.H.useMemoCache(A);
      },
    }),
    (rt.addTransitionType = Le),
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
        gt = A.key;
      if (q != null)
        for (bt in (q.key !== void 0 && (gt = '' + q.key), q))
          !at.call(q, bt) ||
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
      return k(A.type, gt, nt);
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
        gt = {},
        bt = null;
      if (q != null)
        for (nt in (q.key !== void 0 && (bt = '' + q.key), q))
          at.call(q, nt) &&
            nt !== 'key' &&
            nt !== '__self' &&
            nt !== '__source' &&
            (gt[nt] = q[nt]);
      var wt = arguments.length - 2;
      if (wt === 1) gt.children = et;
      else if (1 < wt) {
        for (var tt = Array(wt), ut = 0; ut < wt; ut++) tt[ut] = arguments[ut + 2];
        gt.children = tt;
      }
      if (A && A.defaultProps)
        for (nt in ((wt = A.defaultProps), wt)) gt[nt] === void 0 && (gt[nt] = wt[nt]);
      return k(A, bt, gt);
    }),
    (rt.createRef = function () {
      return { current: null };
    }),
    (rt.forwardRef = function (A) {
      return { $$typeof: m, render: A };
    }),
    (rt.isValidElement = yt),
    (rt.lazy = function (A) {
      return { $$typeof: v, _payload: { _status: -1, _result: A }, _init: ct };
    }),
    (rt.memo = function (A, q) {
      return { $$typeof: g, type: A, compare: q === void 0 ? null : q };
    }),
    (rt.startTransition = Ft),
    (rt.unstable_useCacheRefresh = function () {
      return X.H.useCacheRefresh();
    }),
    (rt.use = function (A) {
      return X.H.use(A);
    }),
    (rt.useActionState = function (A, q, et) {
      return X.H.useActionState(A, q, et);
    }),
    (rt.useCallback = function (A, q) {
      return X.H.useCallback(A, q);
    }),
    (rt.useContext = function (A) {
      return X.H.useContext(A);
    }),
    (rt.useDebugValue = function () {}),
    (rt.useDeferredValue = function (A, q) {
      return X.H.useDeferredValue(A, q);
    }),
    (rt.useEffect = function (A, q) {
      return X.H.useEffect(A, q);
    }),
    (rt.useEffectEvent = function (A) {
      return X.H.useEffectEvent(A);
    }),
    (rt.useId = function () {
      return X.H.useId();
    }),
    (rt.useImperativeHandle = function (A, q, et) {
      return X.H.useImperativeHandle(A, q, et);
    }),
    (rt.useInsertionEffect = function (A, q) {
      return X.H.useInsertionEffect(A, q);
    }),
    (rt.useLayoutEffect = function (A, q) {
      return X.H.useLayoutEffect(A, q);
    }),
    (rt.useMemo = function (A, q) {
      return X.H.useMemo(A, q);
    }),
    (rt.useOptimistic = function (A, q) {
      return X.H.useOptimistic(A, q);
    }),
    (rt.useReducer = function (A, q, et) {
      return X.H.useReducer(A, q, et);
    }),
    (rt.useRef = function (A) {
      return X.H.useRef(A);
    }),
    (rt.useState = function (A) {
      return X.H.useState(A);
    }),
    (rt.useSyncExternalStore = function (A, q, et) {
      return X.H.useSyncExternalStore(A, q, et);
    }),
    (rt.useTransition = function () {
      return X.H.useTransition();
    }),
    (rt.version = '19.3.1'),
    rt
  );
}
var f0;
function sd() {
  return (f0 || ((f0 = 1), (ff.exports = OS())), ff.exports);
}
var L = sd(),
  df = { exports: {} },
  is = {},
  hf = { exports: {} },
  mf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var d0;
function RS() {
  return (
    d0 ||
      ((d0 = 1),
      (function (a) {
        function l(Z, lt) {
          var F = Z.length;
          Z.push(lt);
          t: for (; 0 < F;) {
            var ct = (F - 1) >>> 1,
              ht = Z[ct];
            if (0 < c(ht, lt)) ((Z[ct] = lt), (Z[F] = ht), (F = ct));
            else break t;
          }
        }
        function o(Z) {
          return Z.length === 0 ? null : Z[0];
        }
        function r(Z) {
          if (Z.length === 0) return null;
          var lt = Z[0],
            F = Z.pop();
          if (F !== lt) {
            Z[0] = F;
            t: for (var ct = 0, ht = Z.length, Ft = ht >>> 1; ct < Ft;) {
              var Le = 2 * (ct + 1) - 1,
                qt = Z[Le],
                A = Le + 1,
                q = Z[A];
              if (0 > c(qt, F))
                A < ht && 0 > c(q, qt)
                  ? ((Z[ct] = q), (Z[A] = F), (ct = A))
                  : ((Z[ct] = qt), (Z[Le] = F), (ct = Le));
              else if (A < ht && 0 > c(q, F)) ((Z[ct] = q), (Z[A] = F), (ct = A));
              else break t;
            }
          }
          return lt;
        }
        function c(Z, lt) {
          var F = Z.sortIndex - lt.sortIndex;
          return F !== 0 ? F : Z.id - lt.id;
        }
        if (
          ((a.unstable_now = void 0),
          typeof performance == 'object' && typeof performance.now == 'function')
        ) {
          var h = performance;
          a.unstable_now = function () {
            return h.now();
          };
        } else {
          var d = Date,
            m = d.now();
          a.unstable_now = function () {
            return d.now() - m;
          };
        }
        var x = [],
          g = [],
          v = 1,
          p = null,
          S = 3,
          E = !1,
          D = !1,
          V = !1,
          z = !1,
          _ = typeof setTimeout == 'function' ? setTimeout : null,
          H = typeof clearTimeout == 'function' ? clearTimeout : null,
          Y = typeof setImmediate < 'u' ? setImmediate : null;
        function G(Z) {
          for (var lt = o(g); lt !== null;) {
            if (lt.callback === null) r(g);
            else if (lt.startTime <= Z) (r(g), (lt.sortIndex = lt.expirationTime), l(x, lt));
            else break;
            lt = o(g);
          }
        }
        function P(Z) {
          if (((V = !1), G(Z), !D))
            if (o(x) !== null) ((D = !0), ot || ((ot = !0), yt()));
            else {
              var lt = o(g);
              lt !== null && Ct(P, lt.startTime - Z);
            }
        }
        var ot = !1,
          Q = -1,
          X = 5,
          at = -1;
        function k() {
          return z ? !0 : !(a.unstable_now() - at < X);
        }
        function mt() {
          if (((z = !1), ot)) {
            var Z = a.unstable_now();
            at = Z;
            var lt = !0;
            try {
              t: {
                ((D = !1), V && ((V = !1), H(Q), (Q = -1)), (E = !0));
                var F = S;
                try {
                  e: {
                    for (G(Z), p = o(x); p !== null && !(p.expirationTime > Z && k());) {
                      var ct = p.callback;
                      if (typeof ct == 'function') {
                        ((p.callback = null), (S = p.priorityLevel));
                        var ht = ct(p.expirationTime <= Z);
                        if (((Z = a.unstable_now()), typeof ht == 'function')) {
                          ((p.callback = ht), G(Z), (lt = !0));
                          break e;
                        }
                        (p === o(x) && r(x), G(Z));
                      } else r(x);
                      p = o(x);
                    }
                    if (p !== null) lt = !0;
                    else {
                      var Ft = o(g);
                      (Ft !== null && Ct(P, Ft.startTime - Z), (lt = !1));
                    }
                  }
                  break t;
                } finally {
                  ((p = null), (S = F), (E = !1));
                }
                lt = void 0;
              }
            } finally {
              lt ? yt() : (ot = !1);
            }
          }
        }
        var yt;
        if (typeof Y == 'function')
          yt = function () {
            Y(mt);
          };
        else if (typeof MessageChannel < 'u') {
          var ie = new MessageChannel(),
            Pt = ie.port2;
          ((ie.port1.onmessage = mt),
            (yt = function () {
              Pt.postMessage(null);
            }));
        } else
          yt = function () {
            _(mt, 0);
          };
        function Ct(Z, lt) {
          Q = _(function () {
            Z(a.unstable_now());
          }, lt);
        }
        ((a.unstable_IdlePriority = 5),
          (a.unstable_ImmediatePriority = 1),
          (a.unstable_LowPriority = 4),
          (a.unstable_NormalPriority = 3),
          (a.unstable_Profiling = null),
          (a.unstable_UserBlockingPriority = 2),
          (a.unstable_cancelCallback = function (Z) {
            Z.callback = null;
          }),
          (a.unstable_forceFrameRate = function (Z) {
            0 > Z || 125 < Z
              ? console.error(
                  'forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported'
                )
              : (X = 0 < Z ? Math.floor(1e3 / Z) : 5);
          }),
          (a.unstable_getCurrentPriorityLevel = function () {
            return S;
          }),
          (a.unstable_next = function (Z) {
            switch (S) {
              case 1:
              case 2:
              case 3:
                var lt = 3;
                break;
              default:
                lt = S;
            }
            var F = S;
            S = lt;
            try {
              return Z();
            } finally {
              S = F;
            }
          }),
          (a.unstable_requestPaint = function () {
            z = !0;
          }),
          (a.unstable_runWithPriority = function (Z, lt) {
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
              return lt();
            } finally {
              S = F;
            }
          }),
          (a.unstable_scheduleCallback = function (Z, lt, F) {
            var ct = a.unstable_now();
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
                callback: lt,
                priorityLevel: Z,
                startTime: F,
                expirationTime: ht,
                sortIndex: -1,
              }),
              F > ct
                ? ((Z.sortIndex = F),
                  l(g, Z),
                  o(x) === null && Z === o(g) && (V ? (H(Q), (Q = -1)) : (V = !0), Ct(P, F - ct)))
                : ((Z.sortIndex = ht), l(x, Z), D || E || ((D = !0), ot || ((ot = !0), yt()))),
              Z
            );
          }),
          (a.unstable_shouldYield = k),
          (a.unstable_wrapCallback = function (Z) {
            var lt = S;
            return function () {
              var F = S;
              S = lt;
              try {
                return Z.apply(this, arguments);
              } finally {
                S = F;
              }
            };
          }));
      })(mf)),
    mf
  );
}
var h0;
function zS() {
  return (h0 || ((h0 = 1), (hf.exports = RS())), hf.exports);
}
var pf = { exports: {} },
  be = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var m0;
function _S() {
  if (m0) return be;
  m0 = 1;
  var a = sd();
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
  var x = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function g(v, p) {
    if (v === 'font') return '';
    if (typeof p == 'string') return p === 'use-credentials' ? p : '';
  }
  return (
    (be.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r),
    (be.browser = function (v) {
      return { $$typeof: h, _reason: v };
    }),
    (be.createPortal = function (v, p) {
      var S = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!p || (p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)) throw Error(l(299));
      return m(v, p, null, S);
    }),
    (be.flushSync = function (v) {
      var p = x.T,
        S = r.p;
      try {
        if (((x.T = null), (r.p = 2), v)) return v();
      } finally {
        ((x.T = p), (r.p = S), r.d.f());
      }
    }),
    (be.preconnect = function (v, p) {
      typeof v == 'string' &&
        (p
          ? ((p = p.crossOrigin),
            (p = typeof p == 'string' ? (p === 'use-credentials' ? p : '') : void 0))
          : (p = null),
        r.d.C(v, p));
    }),
    (be.prefetchDNS = function (v) {
      typeof v == 'string' && r.d.D(v);
    }),
    (be.preinit = function (v, p) {
      if (typeof v == 'string' && p && typeof p.as == 'string') {
        var S = p.as,
          E = g(S, p.crossOrigin),
          D = typeof p.integrity == 'string' ? p.integrity : void 0,
          V = typeof p.fetchPriority == 'string' ? p.fetchPriority : void 0;
        S === 'style'
          ? r.d.S(v, typeof p.precedence == 'string' ? p.precedence : void 0, {
              crossOrigin: E,
              integrity: D,
              fetchPriority: V,
            })
          : S === 'script' &&
            r.d.X(v, {
              crossOrigin: E,
              integrity: D,
              fetchPriority: V,
              nonce: typeof p.nonce == 'string' ? p.nonce : void 0,
            });
      }
    }),
    (be.preinitModule = function (v, p) {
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
    (be.preload = function (v, p) {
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
    (be.preloadModule = function (v, p) {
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
    (be.requestFormReset = function (v) {
      r.d.r(v);
    }),
    (be.unstable_batchedUpdates = function (v, p) {
      return v(p);
    }),
    (be.useFormState = function (v, p, S) {
      return x.H.useFormState(v, p, S);
    }),
    (be.useFormStatus = function () {
      return x.H.useHostTransitionStatus();
    }),
    (be.version = '19.3.1'),
    be
  );
}
var p0;
function VS() {
  if (p0) return pf.exports;
  p0 = 1;
  function a() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > 'u' ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != 'function'
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (l) {
        console.error(l);
      }
  }
  return (a(), (pf.exports = _S()), pf.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var y0;
function US() {
  if (y0) return is;
  y0 = 1;
  var a = zS(),
    l = sd(),
    o = VS();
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
    for (var n = t, i = e; ;) {
      var s = n.return;
      if (s === null) break;
      var u = s.alternate;
      if (u === null) {
        if (((i = s.return), i !== null)) {
          n = i;
          continue;
        }
        break;
      }
      if (s.child === u.child) {
        for (u = s.child; u;) {
          if (u === n) return (x(s), t);
          if (u === i) return (x(s), e);
          u = u.sibling;
        }
        throw Error(r(188));
      }
      if (n.return !== i.return) ((n = s), (i = u));
      else {
        for (var f = !1, y = s.child; y;) {
          if (y === n) {
            ((f = !0), (n = s), (i = u));
            break;
          }
          if (y === i) {
            ((f = !0), (i = s), (n = u));
            break;
          }
          y = y.sibling;
        }
        if (!f) {
          for (y = u.child; y;) {
            if (y === n) {
              ((f = !0), (n = u), (i = s));
              break;
            }
            if (y === i) {
              ((f = !0), (i = u), (n = s));
              break;
            }
            y = y.sibling;
          }
          if (!f) throw Error(r(189));
        }
      }
      if (n.alternate !== i) throw Error(r(190));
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
  function p(t, e, n, i, s, u) {
    for (; t !== null;) {
      if (
        ((t.tag === 5 || t.tag === 27 || t.tag === 6) && n(t, i, s, u)) ||
        ((t.tag !== 22 || t.memoizedState === null) &&
          (e || (t.tag !== 5 && t.tag !== 27)) &&
          p(t.child, e, n, i, s, u))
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
  function D(t) {
    var e = [null, null],
      n = S(t);
    return (n === null || V(e, t, n.child, { foundSelf: !1 }), e);
  }
  function V(t, e, n, i) {
    for (; n !== null;) {
      if (n === e) i.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (i.foundSelf) return ((t[1] = n), !0);
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && V(t, e, n.child, i)) return !0;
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
  var _ = null,
    H = null;
  function Y(t, e, n) {
    return t === n ? !0 : t === e ? ((_ = t), !0) : !1;
  }
  function G(t, e, n) {
    return t === n ? ((H = t), !1) : t === e ? (H !== null && (_ = t), !0) : !1;
  }
  function P(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function ot(t, e, n) {
    for (var i = 0, s = t; s; s = n(s)) i++;
    s = 0;
    for (var u = e; u; u = n(u)) s++;
    for (; 0 < i - s;) ((t = n(t)), i--);
    for (; 0 < s - i;) ((e = n(e)), s--);
    for (; i--;) {
      if (t === e || (e !== null && t === e.alternate)) return t;
      ((t = n(t)), (e = n(e)));
    }
    return null;
  }
  var Q = Object.assign,
    X = Symbol.for('react.element'),
    at = Symbol.for('react.transitional.element'),
    k = Symbol.for('react.portal'),
    mt = Symbol.for('react.fragment'),
    yt = Symbol.for('react.strict_mode'),
    ie = Symbol.for('react.profiler'),
    Pt = Symbol.for('react.consumer'),
    Ct = Symbol.for('react.context'),
    Z = Symbol.for('react.forward_ref'),
    lt = Symbol.for('react.suspense'),
    F = Symbol.for('react.suspense_list'),
    ct = Symbol.for('react.memo'),
    ht = Symbol.for('react.lazy'),
    Ft = Symbol.for('react.activity'),
    Le = Symbol.for('react.legacy_hidden'),
    qt = Symbol.for('react.memo_cache_sentinel'),
    A = Symbol.for('react.view_transition'),
    q = Symbol.for('react.recoverable'),
    et = Symbol.iterator;
  function nt(t) {
    return t === null || typeof t != 'object'
      ? null
      : ((t = (et && t[et]) || t['@@iterator']), typeof t == 'function' ? t : null);
  }
  var gt = Symbol.for('react.client.reference');
  function bt(t) {
    if (t == null) return null;
    if (typeof t == 'function') return t.$$typeof === gt ? null : t.displayName || t.name || null;
    if (typeof t == 'string') return t;
    switch (t) {
      case mt:
        return 'Fragment';
      case ie:
        return 'Profiler';
      case yt:
        return 'StrictMode';
      case lt:
        return 'Suspense';
      case F:
        return 'SuspenseList';
      case Ft:
        return 'Activity';
      case A:
        return 'ViewTransition';
    }
    if (typeof t == 'object')
      switch (t.$$typeof) {
        case k:
          return 'Portal';
        case Ct:
          return t.displayName || 'Context';
        case Pt:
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
    ut = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    de = { pending: !1, data: null, method: null, action: null },
    Vn = [],
    se = -1;
  function Te(t) {
    return { current: t };
  }
  function kt(t) {
    0 > se || ((t.current = Vn[se]), (Vn[se] = null), se--);
  }
  function Dt(t, e) {
    (se++, (Vn[se] = t.current), (t.current = e));
  }
  var Oe = Te(null),
    Ri = Te(null),
    $ = Te(null),
    jt = Te(null);
  function He(t, e) {
    switch ((Dt($, e), Dt(Ri, t), Dt(Oe, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? gy(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = gy(e)), (t = vy(e, t)));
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
    (kt(Oe), Dt(Oe, t));
  }
  function Ee() {
    (kt(Oe), kt(Ri), kt($));
  }
  function he(t) {
    var e = t.memoizedState;
    (e !== null && ((Wa._currentValue = e.memoizedState), Dt(jt, t)), (e = Oe.current));
    var n = vy(e, t.type);
    e !== n && (Dt(Ri, t), Dt(Oe, n));
  }
  function In(t) {
    (Ri.current === t && (kt(Oe), kt(Ri)), jt.current === t && (kt(jt), (Wa._currentValue = de)));
  }
  var fa, Ld;
  function ti(t) {
    if (fa === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((fa = (e && e[1]) || ''),
          (Ld =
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
      fa +
      t +
      Ld
    );
  }
  var Oo = !1;
  function Ro(t, e) {
    if (!t || Oo) return '';
    Oo = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var i = {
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
                } catch (K) {
                  var N = K;
                }
                Reflect.construct(t, [], B);
              } else {
                try {
                  B.call();
                } catch (K) {
                  N = K;
                }
                B = !1;
                try {
                  var O = Object.getOwnPropertyDescriptor(t.prototype, 'props');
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
              (B = t()) && typeof B.catch == 'function' && B.catch(function () {});
            }
          } catch (K) {
            if (K && N && typeof K.stack == 'string') return [K.stack, N.stack];
          }
          return [null, null];
        },
      };
      i.DetermineComponentFrameRoot.displayName = 'DetermineComponentFrameRoot';
      var s = Object.getOwnPropertyDescriptor(i.DetermineComponentFrameRoot, 'name');
      s &&
        s.configurable &&
        Object.defineProperty(i.DetermineComponentFrameRoot, 'name', {
          value: 'DetermineComponentFrameRoot',
        });
      var u = i.DetermineComponentFrameRoot(),
        f = u[0],
        y = u[1];
      if (f && y) {
        var T = f.split(`
`),
          M = y.split(`
`);
        for (s = i = 0; i < T.length && !T[i].includes('DetermineComponentFrameRoot');) i++;
        for (; s < M.length && !M[s].includes('DetermineComponentFrameRoot');) s++;
        if (i === T.length || s === M.length)
          for (i = T.length - 1, s = M.length - 1; 1 <= i && 0 <= s && T[i] !== M[s];) s--;
        for (; 1 <= i && 0 <= s; i--, s--)
          if (T[i] !== M[s]) {
            if (i !== 1 || s !== 1)
              do
                if ((i--, s--, 0 > s || T[i] !== M[s])) {
                  var R =
                    `
` + T[i].replace(' at new ', ' at ');
                  return (
                    t.displayName &&
                      R.includes('<anonymous>') &&
                      (R = R.replace('<anonymous>', t.displayName)),
                    R
                  );
                }
              while (1 <= i && 0 <= s);
            break;
          }
      }
    } finally {
      ((Oo = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? ti(n) : '';
  }
  function z1(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return ti(t.type);
      case 16:
        return ti('Lazy');
      case 13:
        return t.child !== e && e !== null ? ti('Suspense Fallback') : ti('Suspense');
      case 19:
        return ti('SuspenseList');
      case 0:
      case 15:
        return Ro(t.type, !1);
      case 11:
        return Ro(t.type.render, !1);
      case 1:
        return Ro(t.type, !0);
      case 31:
        return ti('Activity');
      case 30:
        return ti('ViewTransition');
      default:
        return '';
    }
  }
  function Hd(t) {
    try {
      var e = '',
        n = null;
      do ((e += z1(t, n)), (n = t), (t = t.return));
      while (t);
      return e;
    } catch (i) {
      return (
        `
Error generating stack: ` +
        i.message +
        `
` +
        i.stack
      );
    }
  }
  var zo = Object.prototype.hasOwnProperty,
    _o = a.unstable_scheduleCallback,
    Vo = a.unstable_cancelCallback,
    _1 = a.unstable_shouldYield,
    V1 = a.unstable_requestPaint,
    Ye = a.unstable_now,
    U1 = a.unstable_getCurrentPriorityLevel,
    Yd = a.unstable_ImmediatePriority,
    qd = a.unstable_UserBlockingPriority,
    Es = a.unstable_NormalPriority,
    B1 = a.unstable_LowPriority,
    Gd = a.unstable_IdlePriority,
    L1 = a.log,
    H1 = a.unstable_setDisableYieldValue,
    rl = null,
    qe = null;
  function ei(t) {
    if ((typeof L1 == 'function' && H1(t), qe && typeof qe.setStrictMode == 'function'))
      try {
        qe.setStrictMode(rl, t);
      } catch {}
  }
  var Ge = Math.clz32 ? Math.clz32 : G1,
    Y1 = Math.log,
    q1 = Math.LN2;
  function G1(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((Y1(t) / q1) | 0)) | 0);
  }
  var As = 256,
    Ns = 262144,
    Cs = 4194304;
  function zi(t) {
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
  function Ms(t, e, n) {
    var i = t.pendingLanes;
    if (i === 0) return 0;
    var s = 0,
      u = t.suspendedLanes,
      f = t.pingedLanes;
    t = t.warmLanes;
    var y = i & 134217727;
    return (
      y !== 0
        ? ((i = y & ~u),
          i !== 0
            ? (s = zi(i))
            : ((f &= y), f !== 0 ? (s = zi(f)) : n || ((n = y & ~t), n !== 0 && (s = zi(n)))))
        : ((y = i & ~u),
          y !== 0
            ? (s = zi(y))
            : f !== 0
              ? (s = zi(f))
              : n || ((n = i & ~t), n !== 0 && (s = zi(n)))),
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
  function cl(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function Xd(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n;) {
        var i = 31 - Ge(n),
          s = 1 << i;
        ((e |= t[i]), (n &= ~s));
      }
    return e;
  }
  function X1(t, e) {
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
  function Qd() {
    var t = Cs;
    return ((Cs <<= 1), (Cs & 62914560) === 0 && (Cs = 4194304), t);
  }
  function Uo(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function fl(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function Q1(t, e, n, i, s, u) {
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
      M = t.hiddenUpdates;
    for (n = f & ~n; 0 < n;) {
      var R = 31 - Ge(n),
        B = 1 << R;
      ((y[R] = 0), (T[R] = -1));
      var N = M[R];
      if (N !== null)
        for (M[R] = null, R = 0; R < N.length; R++) {
          var O = N[R];
          O !== null && (O.lane &= -536870913);
        }
      n &= ~B;
    }
    (i !== 0 && Zd(t, i, 0),
      u !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(f & ~e)));
  }
  function Zd(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var i = 31 - Ge(e);
    ((t.entangledLanes |= e),
      (t.entanglements[i] = t.entanglements[i] | 1073741824 | (n & 261930)));
  }
  function Kd(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var i = 31 - Ge(n),
        s = 1 << i;
      ((s & e) | (t[i] & e) && (t[i] |= e), (n &= ~s));
    }
  }
  function kd(t, e) {
    var n = e & -e;
    return ((n = (n & 42) !== 0 ? 1 : Bo(n)), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n);
  }
  function Bo(t) {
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
  function Lo(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function Jd() {
    var t = ut.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : e0(t.type));
  }
  function Pd(t, e) {
    var n = ut.p;
    try {
      return ((ut.p = t), e());
    } finally {
      ut.p = n;
    }
  }
  var Un = Math.random().toString(36).slice(2),
    me = '__reactFiber$' + Un,
    Re = '__reactProps$' + Un,
    da = '__reactContainer$' + Un,
    Fd = '__reactEvents$' + Un,
    Z1 = '__reactListeners$' + Un,
    K1 = '__reactHandles$' + Un,
    $d = '__reactResources$' + Un,
    dl = '__reactMarker$' + Un,
    Ds = '__reactLoad$' + Un;
  function js(t) {
    (delete t[me], delete t[Re], delete t[Z1], delete t[K1]);
  }
  function _i(t) {
    var e;
    if ((e = t[me])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[da] || n[me])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = Vy(t); t !== null;) {
            if ((n = t[me])) return n;
            t = Vy(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function ha(t) {
    if ((t = t[me] || t[da])) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function hl(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(r(33));
  }
  function ma(t) {
    var e = t[$d];
    return (e || (e = t[$d] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function ue(t) {
    t[dl] = !0;
  }
  function Wd(t) {
    t[Ds] = void 0;
  }
  var Id = new Set(),
    th = {};
  function Vi(t, e) {
    (pa(t, e), pa(t + 'Capture', e));
  }
  function pa(t, e) {
    for (th[t] = e, t = 0; t < e.length; t++) Id.add(e[t]);
  }
  var k1 = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    eh = {},
    nh = {};
  function J1(t) {
    return zo.call(nh, t)
      ? !0
      : zo.call(eh, t)
        ? !1
        : k1.test(t)
          ? (nh[t] = !0)
          : ((eh[t] = !0), !1);
  }
  var At = !1;
  function ih() {
    var t = At;
    return ((At = !1), t);
  }
  function Os(t, e, n) {
    if (J1(e))
      if (n === null) t.removeAttribute(e);
      else {
        switch (typeof n) {
          case 'undefined':
          case 'function':
          case 'symbol':
            t.removeAttribute(e);
            return;
          case 'boolean':
            var i = e.toLowerCase().slice(0, 5);
            if (i !== 'data-' && i !== 'aria-') {
              t.removeAttribute(e);
              return;
            }
        }
        t.setAttribute(e, n);
      }
  }
  function Rs(t, e, n) {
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
  function Bn(t, e, n, i) {
    if (i === null) t.removeAttribute(n);
    else {
      switch (typeof i) {
        case 'undefined':
        case 'function':
        case 'symbol':
        case 'boolean':
          t.removeAttribute(n);
          return;
      }
      t.setAttributeNS(e, n, i);
    }
  }
  function Xe(t) {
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
  function ah(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === 'input' && (e === 'checkbox' || e === 'radio');
  }
  function P1(t, e, n) {
    var i = Object.getOwnPropertyDescriptor(t.constructor.prototype, e);
    if (
      !t.hasOwnProperty(e) &&
      typeof i < 'u' &&
      typeof i.get == 'function' &&
      typeof i.set == 'function'
    ) {
      var s = i.get,
        u = i.set;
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
        Object.defineProperty(t, e, { enumerable: i.enumerable }),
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
  function Ho(t) {
    if (!t._valueTracker) {
      var e = ah(t) ? 'checked' : 'value';
      t._valueTracker = P1(t, e, '' + t[e]);
    }
  }
  function lh(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      i = '';
    return (
      t && (i = ah(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = i),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var F1 = /[\n"\\]/g;
  function We(t) {
    return t.replace(F1, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function Yo(t, e, n, i, s, u, f, y) {
    ((t.name = ''),
      f != null && typeof f != 'function' && typeof f != 'symbol' && typeof f != 'boolean'
        ? (t.type = f)
        : t.removeAttribute('type'),
      e != null
        ? f === 'number'
          ? ((e === 0 && t.value === '') || t.value != e) && (t.value = '' + Xe(e))
          : t.value !== '' + Xe(e) && (t.value = '' + Xe(e))
        : (f !== 'submit' && f !== 'reset') || t.removeAttribute('value'),
      e != null
        ? f === 'number' && t.value == e
          ? qo(t, Xe(t.value))
          : qo(t, Xe(e))
        : n != null
          ? qo(t, Xe(n))
          : i != null && t.removeAttribute('value'),
      s == null && u != null && (t.defaultChecked = !!u),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      y != null && typeof y != 'function' && typeof y != 'symbol' && typeof y != 'boolean'
        ? (t.name = '' + Xe(y))
        : t.removeAttribute('name'));
  }
  function sh(t, e, n, i, s, u, f, y) {
    if (
      (u != null &&
        typeof u != 'function' &&
        typeof u != 'symbol' &&
        typeof u != 'boolean' &&
        (t.type = u),
      e != null || n != null)
    ) {
      if (!((u !== 'submit' && u !== 'reset') || e != null)) {
        Ho(t);
        return;
      }
      ((n = n != null ? '' + Xe(n) : ''),
        (e = e != null ? '' + Xe(e) : n),
        y || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((i = i ?? s),
      (i = typeof i != 'function' && typeof i != 'symbol' && !!i),
      (t.checked = y ? t.checked : !!i),
      (t.defaultChecked = !!i),
      f != null &&
        typeof f != 'function' &&
        typeof f != 'symbol' &&
        typeof f != 'boolean' &&
        (t.name = f),
      Ho(t));
  }
  function qo(t, e) {
    t.defaultValue !== '' + e && (t.defaultValue = '' + e);
  }
  function ya(t, e, n, i) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && i && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + Xe(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), i && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function uh(t, e, n) {
    if (e != null && ((e = '' + Xe(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + Xe(n) : '';
  }
  function oh(t, e, n, i) {
    if (e == null) {
      if (i != null) {
        if (n != null) throw Error(r(92));
        if (wt(i)) {
          if (1 < i.length) throw Error(r(93));
          i = i[0];
        }
        n = i;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = Xe(e)),
      (t.defaultValue = n),
      (i = t.textContent),
      i === n && i !== '' && i !== null && (t.value = i),
      Ho(t));
  }
  function ga(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var $1 = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function rh(t, e, n) {
    var i = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? i
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : i
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || $1.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function ch(t, e, n) {
    if (e != null && typeof e != 'object') throw Error(r(62));
    if (((t = t.style), n != null)) {
      for (var i in n)
        !n.hasOwnProperty(i) ||
          (e != null && e.hasOwnProperty(i)) ||
          (i.indexOf('--') === 0
            ? t.setProperty(i, '')
            : i === 'float'
              ? (t.cssFloat = '')
              : (t[i] = ''),
          (At = !0));
      for (var s in e) ((i = e[s]), e.hasOwnProperty(s) && n[s] !== i && (rh(t, s, i), (At = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && rh(t, u, e[u]);
  }
  function Go(t) {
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
  var W1 = new Map([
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
    I1 =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function zs(t) {
    return I1.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function bn() {}
  var Xo = null;
  function Qo(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var va = null,
    xa = null;
  function fh(t) {
    var e = ha(t);
    if (e && (t = e.stateNode)) {
      var n = t[Re] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case 'input':
          if (
            (Yo(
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
              n = n.querySelectorAll('input[name="' + We('' + e) + '"][type="radio"]'), e = 0;
              e < n.length;
              e++
            ) {
              var i = n[e];
              if (i !== t && i.form === t.form) {
                var s = i[Re] || null;
                if (!s) throw Error(r(90));
                Yo(
                  i,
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
            for (e = 0; e < n.length; e++) ((i = n[e]), i.form === t.form && lh(i));
          }
          break t;
        case 'textarea':
          uh(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && ya(t, !!n.multiple, e, !1));
      }
    }
  }
  var Zo = !1;
  function dh(t, e, n) {
    if (Zo) return t(e, n);
    Zo = !0;
    try {
      var i = t(e);
      return i;
    } finally {
      if (
        ((Zo = !1),
        (va !== null || xa !== null) &&
          (zu(), va && ((e = va), (t = xa), (xa = va = null), fh(e), t)))
      )
        for (e = 0; e < t.length; e++) fh(t[e]);
    }
  }
  function ml(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var i = n[Re] || null;
    if (i === null) return null;
    n = i[e];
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
        ((i = !i.disabled) ||
          ((t = t.type),
          (i = !(t === 'button' || t === 'input' || t === 'select' || t === 'textarea'))),
          (t = !i));
        break t;
      default:
        t = !1;
    }
    if (t) return null;
    if (n && typeof n != 'function') throw Error(r(231, e, typeof n));
    return n;
  }
  var Ln = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    Ko = !1;
  if (Ln)
    try {
      var pl = {};
      (Object.defineProperty(pl, 'passive', {
        get: function () {
          Ko = !0;
        },
      }),
        window.addEventListener('test', pl, pl),
        window.removeEventListener('test', pl, pl));
    } catch {
      Ko = !1;
    }
  var ni = null,
    ko = null,
    _s = null;
  function hh() {
    if (_s) return _s;
    var t,
      e = ko,
      n = e.length,
      i,
      s = 'value' in ni ? ni.value : ni.textContent,
      u = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var f = n - t;
    for (i = 1; i <= f && e[n - i] === s[u - i]; i++);
    return (_s = s.slice(t, 1 < i ? 1 - i : void 0));
  }
  function Vs(t) {
    var e = t.keyCode;
    return (
      'charCode' in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function Us() {
    return !0;
  }
  function mh() {
    return !1;
  }
  function Ae(t) {
    function e(n, i, s, u, f) {
      ((this._reactName = n),
        (this._targetInst = s),
        (this.type = i),
        (this.nativeEvent = u),
        (this.target = f),
        (this.currentTarget = null));
      for (var y in t) t.hasOwnProperty(y) && ((n = t[y]), (this[y] = n ? n(u) : u[y]));
      return (
        (this.isDefaultPrevented = (
          u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1
        )
          ? Us
          : mh),
        (this.isPropagationStopped = mh),
        this
      );
    }
    return (
      Q(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != 'unknown' && (n.returnValue = !1),
            (this.isDefaultPrevented = Us));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != 'unknown' && (n.cancelBubble = !0),
            (this.isPropagationStopped = Us));
        },
        persist: function () {},
        isPersistent: Us,
      }),
      e
    );
  }
  var ii = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Bs = Ae(ii),
    yl = Q({}, ii, { view: 0, detail: 0 }),
    tx = Ae(yl),
    Jo,
    Po,
    gl,
    Ls = Q({}, yl, {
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
      getModifierState: $o,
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
          : (t !== gl &&
              (gl && t.type === 'mousemove'
                ? ((Jo = t.screenX - gl.screenX), (Po = t.screenY - gl.screenY))
                : (Po = Jo = 0),
              (gl = t)),
            Jo);
      },
      movementY: function (t) {
        return 'movementY' in t ? t.movementY : Po;
      },
    }),
    ph = Ae(Ls),
    ex = Q({}, Ls, { dataTransfer: 0 }),
    nx = Ae(ex),
    ix = Q({}, yl, { relatedTarget: 0 }),
    Fo = Ae(ix),
    ax = Q({}, ii, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    lx = Ae(ax),
    sx = Q({}, ii, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    ux = Ae(sx),
    ox = Q({}, ii, { data: 0 }),
    yh = Ae(ox),
    rx = {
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
    cx = {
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
    fx = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function dx(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = fx[t]) ? !!e[t] : !1;
  }
  function $o() {
    return dx;
  }
  var hx = Q({}, yl, {
      key: function (t) {
        if (t.key) {
          var e = rx[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = Vs(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? cx[t.keyCode] || 'Unidentified'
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
      getModifierState: $o,
      charCode: function (t) {
        return t.type === 'keypress' ? Vs(t) : 0;
      },
      keyCode: function (t) {
        return t.type === 'keydown' || t.type === 'keyup' ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === 'keypress'
          ? Vs(t)
          : t.type === 'keydown' || t.type === 'keyup'
            ? t.keyCode
            : 0;
      },
    }),
    mx = Ae(hx),
    px = Q({}, Ls, {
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
    gh = Ae(px),
    yx = Q({}, ii, { submitter: 0 }),
    gx = Ae(yx),
    vx = Q({}, yl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: $o,
    }),
    xx = Ae(vx),
    bx = Q({}, ii, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Sx = Ae(bx),
    Tx = Q({}, Ls, {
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
    wx = Ae(Tx),
    Ex = Q({}, ii, { newState: 0, oldState: 0, source: 0 }),
    Ax = Ae(Ex),
    Nx = [9, 13, 27, 32],
    Wo = Ln && 'CompositionEvent' in window,
    vl = null;
  Ln && 'documentMode' in document && (vl = document.documentMode);
  var Cx = Ln && 'TextEvent' in window && !vl,
    vh = Ln && (!Wo || (vl && 8 < vl && 11 >= vl)),
    xh = ' ',
    bh = !1;
  function Sh(t, e) {
    switch (t) {
      case 'keyup':
        return Nx.indexOf(e.keyCode) !== -1;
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
  function Th(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var ba = !1;
  function Mx(t, e) {
    switch (t) {
      case 'compositionend':
        return Th(e);
      case 'keypress':
        return e.which !== 32 ? null : ((bh = !0), xh);
      case 'textInput':
        return ((t = e.data), t === xh && bh ? null : t);
      default:
        return null;
    }
  }
  function Dx(t, e) {
    if (ba)
      return t === 'compositionend' || (!Wo && Sh(t, e))
        ? ((t = hh()), (_s = ko = ni = null), (ba = !1), t)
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
        return vh && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var jx = {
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
  function wh(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!jx[t.type] : e === 'textarea';
  }
  function Eh(t, e, n, i) {
    (va ? (xa ? xa.push(i) : (xa = [i])) : (va = i),
      (e = Hu(e, 'onChange')),
      0 < e.length &&
        ((n = new Bs('onChange', 'change', null, n, i)), t.push({ event: n, listeners: e })));
  }
  var xl = null,
    bl = null;
  function Ox(t) {
    fy(t, 0);
  }
  function Hs(t) {
    var e = hl(t);
    if (lh(e)) return t;
  }
  function Ah(t, e) {
    if (t === 'change') return e;
  }
  var Nh = !1;
  if (Ln) {
    var Io;
    if (Ln) {
      var tr = 'oninput' in document;
      if (!tr) {
        var Ch = document.createElement('div');
        (Ch.setAttribute('oninput', 'return;'), (tr = typeof Ch.oninput == 'function'));
      }
      Io = tr;
    } else Io = !1;
    Nh = Io && (!document.documentMode || 9 < document.documentMode);
  }
  function Mh() {
    xl && (xl.detachEvent('onpropertychange', Dh), (bl = xl = null));
  }
  function Dh(t) {
    if (t.propertyName === 'value' && Hs(bl)) {
      var e = [];
      (Eh(e, bl, t, Qo(t)), dh(Ox, e));
    }
  }
  function Rx(t, e, n) {
    t === 'focusin'
      ? (Mh(), (xl = e), (bl = n), xl.attachEvent('onpropertychange', Dh))
      : t === 'focusout' && Mh();
  }
  function zx(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return Hs(bl);
  }
  function _x(t, e) {
    if (t === 'click') return Hs(e);
  }
  function Vx(t, e) {
    if (t === 'input' || t === 'change') return Hs(e);
  }
  function Ux(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Qe = typeof Object.is == 'function' ? Object.is : Ux;
  function Sl(t, e) {
    if (Qe(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      i = Object.keys(e);
    if (n.length !== i.length) return !1;
    for (i = 0; i < n.length; i++) {
      var s = n[i];
      if (!zo.call(e, s) || !Qe(t[s], e[s])) return !1;
    }
    return !0;
  }
  function er(t) {
    if (((t = t || (typeof document < 'u' ? document : void 0)), typeof t > 'u')) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function jh(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function Oh(t, e) {
    var n = jh(t);
    t = 0;
    for (var i; n;) {
      if (n.nodeType === 3) {
        if (((i = t + n.textContent.length), t <= e && i >= e)) return { node: n, offset: e - t };
        t = i;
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
      n = jh(n);
    }
  }
  function Rh(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? Rh(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function zh(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = er(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var n = typeof e.contentWindow.location.href == 'string';
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = er(t.document);
    }
    return e;
  }
  function nr(t) {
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
  var Bx = Ln && 'documentMode' in document && 11 >= document.documentMode,
    Sa = null,
    ir = null,
    Tl = null,
    ar = !1;
  function _h(t, e, n) {
    var i = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    ar ||
      Sa == null ||
      Sa !== er(i) ||
      ((i = Sa),
      'selectionStart' in i && nr(i)
        ? (i = { start: i.selectionStart, end: i.selectionEnd })
        : ((i = ((i.ownerDocument && i.ownerDocument.defaultView) || window).getSelection()),
          (i = {
            anchorNode: i.anchorNode,
            anchorOffset: i.anchorOffset,
            focusNode: i.focusNode,
            focusOffset: i.focusOffset,
          })),
      (Tl && Sl(Tl, i)) ||
        ((Tl = i),
        (i = Hu(ir, 'onSelect')),
        0 < i.length &&
          ((e = new Bs('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: i }),
          (e.target = Sa))));
  }
  function Ui(t, e) {
    var n = {};
    return (
      (n[t.toLowerCase()] = e.toLowerCase()),
      (n['Webkit' + t] = 'webkit' + e),
      (n['Moz' + t] = 'moz' + e),
      n
    );
  }
  var Ta = {
      animationend: Ui('Animation', 'AnimationEnd'),
      animationiteration: Ui('Animation', 'AnimationIteration'),
      animationstart: Ui('Animation', 'AnimationStart'),
      transitionrun: Ui('Transition', 'TransitionRun'),
      transitionstart: Ui('Transition', 'TransitionStart'),
      transitioncancel: Ui('Transition', 'TransitionCancel'),
      transitionend: Ui('Transition', 'TransitionEnd'),
    },
    lr = {},
    Vh = {};
  Ln &&
    ((Vh = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete Ta.animationend.animation,
      delete Ta.animationiteration.animation,
      delete Ta.animationstart.animation),
    'TransitionEvent' in window || delete Ta.transitionend.transition);
  function Bi(t) {
    if (lr[t]) return lr[t];
    if (!Ta[t]) return t;
    var e = Ta[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in Vh) return (lr[t] = e[n]);
    return t;
  }
  var Uh = Bi('animationend'),
    Bh = Bi('animationiteration'),
    Lh = Bi('animationstart'),
    Lx = Bi('transitionrun'),
    Hx = Bi('transitionstart'),
    Yx = Bi('transitioncancel'),
    Hh = Bi('transitionend'),
    Yh = new Map(),
    sr =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  sr.push('scrollEnd');
  function cn(t, e) {
    (Yh.set(t, e), Vi(e, [t]));
  }
  var qx = 0;
  function Hn(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = mn.identifierPrefix;
    var n = qx++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function qh(t) {
    if (t == null || typeof t == 'string') return t;
    var e = null,
      n = Ga;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var s = t[n[i]];
        if (s != null) {
          if (s === 'none') return 'none';
          e = e == null ? s : e + (' ' + s);
        }
      }
    return e ?? t.default;
  }
  function Yn(t, e) {
    return (
      (t = qh(t)),
      (e = qh(e)),
      e == null ? (t === 'auto' ? null : t) : e === 'auto' ? null : e
    );
  }
  var Ys =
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
    Ie = [],
    wa = 0,
    ur = 0;
  function qs() {
    for (var t = wa, e = (ur = wa = 0); e < t;) {
      var n = Ie[e];
      Ie[e++] = null;
      var i = Ie[e];
      Ie[e++] = null;
      var s = Ie[e];
      Ie[e++] = null;
      var u = Ie[e];
      if (((Ie[e++] = null), i !== null && s !== null)) {
        var f = i.pending;
        (f === null ? (s.next = s) : ((s.next = f.next), (f.next = s)), (i.pending = s));
      }
      u !== 0 && Gh(n, s, u);
    }
  }
  function Gs(t, e, n, i) {
    ((Ie[wa++] = t),
      (Ie[wa++] = e),
      (Ie[wa++] = n),
      (Ie[wa++] = i),
      (ur |= i),
      (t.lanes |= i),
      (t = t.alternate),
      t !== null && (t.lanes |= i));
  }
  function or(t, e, n, i) {
    return (Gs(t, e, n, i), Xs(t));
  }
  function Li(t, e) {
    return (Gs(t, null, null, e), Xs(t));
  }
  function Gh(t, e, n) {
    t.lanes |= n;
    var i = t.alternate;
    i !== null && (i.lanes |= n);
    for (var s = !1, u = t.return; u !== null;)
      ((u.childLanes |= n),
        (i = u.alternate),
        i !== null && (i.childLanes |= n),
        u.tag === 22 && ((t = u.stateNode), t === null || t._visibility & 1 || (s = !0)),
        (t = u),
        (u = u.return));
    return t.tag === 3
      ? ((u = t.stateNode),
        s &&
          e !== null &&
          ((s = 31 - Ge(n)),
          (t = u.hiddenUpdates),
          (i = t[s]),
          i === null ? (t[s] = [e]) : i.push(e),
          (e.lane = n | 536870912)),
        u)
      : null;
  }
  function Xs(t) {
    if (50 < Ql) throw ((Ql = 0), (Ru = null), Error(r(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var Ea = {};
  function Gx(t, e, n, i) {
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
      (this.mode = i),
      (this.subtreeFlags = this.flags = 0),
      (this.deletions = null),
      (this.childLanes = this.lanes = 0),
      (this.alternate = null));
  }
  function ze(t, e, n, i) {
    return new Gx(t, e, n, i);
  }
  function rr(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function qn(t, e) {
    var n = t.alternate;
    return (
      n === null
        ? ((n = ze(t.tag, e, t.key, t.mode)),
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
  function Xh(t, e) {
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
  function Qs(t, e, n, i, s, u) {
    var f = 0;
    if (((i = t), typeof i == 'function')) rr(i) && (f = 1);
    else if (typeof i == 'string')
      f = yS(t, n, Oe.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (i) {
        case Ft:
          return ((t = ze(31, n, e, s)), (t.elementType = Ft), (t.lanes = u), t);
        case mt:
          return Hi(n.children, s, u, e);
        case yt:
          ((f = 8), (s |= 24));
          break;
        case ie:
          return ((t = ze(12, n, e, s | 2)), (t.elementType = ie), (t.lanes = u), t);
        case lt:
          return ((t = ze(13, n, e, s)), (t.elementType = lt), (t.lanes = u), t);
        case F:
          return ((t = ze(19, n, e, s)), (t.elementType = F), (t.lanes = u), t);
        case Le:
        case A:
          return (
            (t = s | 32),
            (t = ze(30, n, e, t)),
            (t.elementType = A),
            (t.lanes = u),
            (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
            t
          );
        default:
          if (typeof i == 'object' && i !== null)
            switch (i.$$typeof) {
              case Ct:
                f = 10;
                break t;
              case Pt:
                f = 9;
                break t;
              case Z:
                f = 11;
                break t;
              case ct:
                f = 14;
                break t;
              case ht:
                ((f = 16), (i = null));
                break t;
            }
          ((f = 29), (n = Error(r(130, t === null ? 'null' : typeof t, ''))), (i = null));
      }
    return ((e = ze(f, n, e, s)), (e.elementType = t), (e.type = i), (e.lanes = u), e);
  }
  function Hi(t, e, n, i) {
    return ((t = ze(7, t, i, e)), (t.lanes = n), t);
  }
  function cr(t, e, n) {
    return ((t = ze(6, t, null, e)), (t.lanes = n), t);
  }
  function Qh(t) {
    var e = ze(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function fr(t, e, n) {
    return (
      (e = ze(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = n),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var Zh = new WeakMap();
  function tn(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = Zh.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: Hd(e) }), Zh.set(t, e), e);
    }
    return { value: t, source: e, stack: Hd(e) };
  }
  var Aa = [],
    Na = 0,
    Zs = null,
    wl = 0,
    en = [],
    nn = 0,
    ai = null,
    Sn = 1,
    Tn = '';
  function Gn(t, e) {
    ((Aa[Na++] = wl), (Aa[Na++] = Zs), (Zs = t), (wl = e));
  }
  function Kh(t, e, n) {
    ((en[nn++] = Sn), (en[nn++] = Tn), (en[nn++] = ai), (ai = t));
    var i = Sn;
    t = Tn;
    var s = 32 - Ge(i) - 1;
    ((i &= ~(1 << s)), (n += 1));
    var u = 32 - Ge(e) + s;
    if (30 < u) {
      var f = s - (s % 5);
      ((u = (i & ((1 << f) - 1)).toString(32)),
        (i >>= f),
        (s -= f),
        (Sn = (1 << (32 - Ge(e) + s)) | (n << s) | i),
        (Tn = u + t));
    } else ((Sn = (1 << u) | (n << s) | i), (Tn = t));
  }
  function Ks(t) {
    t.return !== null && (Gn(t, 1), Kh(t, 1, 0));
  }
  function dr(t) {
    for (; t === Zs;) ((Zs = Aa[--Na]), (Aa[Na] = null), (wl = Aa[--Na]), (Aa[Na] = null));
    for (; t === ai;)
      ((ai = en[--nn]),
        (en[nn] = null),
        (Tn = en[--nn]),
        (en[nn] = null),
        (Sn = en[--nn]),
        (en[nn] = null));
  }
  function kh(t, e) {
    ((en[nn++] = Sn), (en[nn++] = Tn), (en[nn++] = ai), (Sn = e.id), (Tn = e.overflow), (ai = t));
  }
  var oe = null,
    Ht = null,
    pt = !1,
    li = null,
    an = !1,
    hr = Error(r(519));
  function si(t) {
    var e = Error(
      r(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (El(tn(e, t)), hr);
  }
  function Jh(t) {
    var e = t.stateNode,
      n = t.type,
      i = t.memoizedProps;
    switch (((e[me] = t), (e[Re] = i), n)) {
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
        for (n = 0; n < Kl.length; n++) xt(Kl[n], e);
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
          sh(e, i.value, i.defaultValue, i.checked, i.defaultChecked, i.type, i.name, !0));
        break;
      case 'select':
        xt('invalid', e);
        break;
      case 'textarea':
        (xt('invalid', e), oh(e, i.value, i.defaultValue, i.children));
    }
    ((n = i.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      i.suppressHydrationWarning === !0 ||
      py(e.textContent, n)
        ? (i.popover != null && (xt('beforetoggle', e), xt('toggle', e)),
          i.onScroll != null && xt('scroll', e),
          i.onScrollEnd != null && xt('scrollend', e),
          i.onClick != null && (e.onclick = bn),
          (e = !0))
        : (e = !1),
      e || si(t, !0));
  }
  function ks(t) {
    for (oe = t.return; oe;)
      switch (oe.tag) {
        case 5:
        case 31:
        case 13:
          an = !1;
          return;
        case 27:
        case 3:
          an = !0;
          return;
        default:
          oe = oe.return;
      }
  }
  function Ca(t) {
    if (t !== oe) return !1;
    if (!pt) return (ks(t), (pt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || Xc(t.type, t.memoizedProps))),
        (n = !n)),
      n && Ht && si(t),
      ks(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Ht = _y(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Ht = _y(t);
    } else
      e === 27
        ? ((e = Ht), Ti(t.type) ? ((t = Wc), (Wc = null), (Ht = t)) : (Ht = e))
        : (Ht = oe ? sn(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Yi() {
    ((Ht = oe = null), (pt = !1));
  }
  function mr() {
    var t = li;
    return (t !== null && (Ue === null ? (Ue = t) : Ue.push.apply(Ue, t), (li = null)), t);
  }
  function El(t) {
    li === null ? (li = [t]) : li.push(t);
  }
  var pr = Te(null),
    qi = null,
    Xn = null;
  function ui(t, e, n) {
    (Dt(pr, e._currentValue), (e._currentValue = n));
  }
  function Qn(t) {
    ((t._currentValue = pr.current), kt(pr));
  }
  function Js(t, e, n) {
    for (; t !== null;) {
      var i = t.alternate;
      if (
        ((t.childLanes & e) !== e
          ? ((t.childLanes |= e), i !== null && (i.childLanes |= e))
          : i !== null && (i.childLanes & e) !== e && (i.childLanes |= e),
        t === n)
      )
        break;
      t = t.return;
    }
  }
  function yr(t, e, n, i) {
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
                Js(u.return, n, t),
                i || (f = null));
              break t;
            }
          u = y.next;
        }
      } else if (s.tag === 18) {
        if (((f = s.return), f === null)) throw Error(r(341));
        ((f.lanes |= n), (u = f.alternate), u !== null && (u.lanes |= n), Js(f, n, t), (f = null));
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null
          ? ((s.lanes |= n),
            (f = s.alternate),
            f !== null && (f.lanes |= n),
            Js(s.return, n, t),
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
  function Gi(t, e, n, i) {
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
          Qe(s.pendingProps.value, f.value) || (t !== null ? t.push(y) : (t = [y]));
        }
      } else if (s === jt.current) {
        if (((f = s.alternate), f === null)) throw Error(r(387));
        f.memoizedState.memoizedState !== s.memoizedState.memoizedState &&
          (t !== null ? t.push(Wa) : (t = [Wa]));
      }
      s = s.return;
    }
    return (t !== null && yr(e, t, n, i), (e.flags |= 262144), t !== null);
  }
  function Ps(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Qe(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Xi(t) {
    ((qi = t), (Xn = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function pe(t) {
    return Ph(qi, t);
  }
  function Fs(t, e) {
    return (qi === null && Xi(t), Ph(t, e));
  }
  function Ph(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), Xn === null)) {
      if (t === null) throw Error(r(308));
      ((Xn = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else Xn = Xn.next = e;
    return n;
  }
  var Xx =
      typeof AbortController < 'u'
        ? AbortController
        : function () {
            var t = [],
              e = (this.signal = {
                aborted: !1,
                addEventListener: function (n, i) {
                  t.push(i);
                },
              });
            this.abort = function () {
              ((e.aborted = !0),
                t.forEach(function (n) {
                  return n();
                }));
            };
          },
    Qx = a.unstable_scheduleCallback,
    Zx = a.unstable_NormalPriority,
    $t = {
      $$typeof: Ct,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function gr() {
    return { controller: new Xx(), data: new Map(), refCount: 0 };
  }
  function Al(t) {
    (t.refCount--,
      t.refCount === 0 &&
        Qx(Zx, function () {
          t.controller.abort();
        }));
  }
  function Fh(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var i = e[t];
        n.indexOf(i) === -1 && n.push(i);
      }
    }
  }
  var Nl = null;
  function Kx(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var Cl = null,
    vr = 0,
    Qi = 0,
    Ma = null;
  function kx(t, e) {
    if (Cl === null) {
      var n = (Cl = []);
      ((vr = 0),
        (Qi = _c()),
        (Ma = {
          status: 'pending',
          value: void 0,
          then: function (i) {
            n.push(i);
          },
        }));
    }
    return (vr++, e.then($h, $h), e);
  }
  function $h() {
    if (--vr === 0 && ((Nl = null), Cl !== null)) {
      Ma !== null && (Ma.status = 'fulfilled');
      var t = Cl;
      ((Cl = null), (Qi = 0), (Ma = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function Jx(t, e) {
    var n = [],
      i = {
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
          ((i.status = 'fulfilled'), (i.value = e));
          for (var s = 0; s < n.length; s++) (0, n[s])(e);
        },
        function (s) {
          for (i.status = 'rejected', i.reason = s, s = 0; s < n.length; s++) (0, n[s])(void 0);
        }
      ),
      i
    );
  }
  var Wh = tt.S;
  tt.S = function (t, e) {
    if (
      ((Qp = Ye()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && kx(t, e),
      Nl !== null)
    )
      for (var n = Ka; n !== null;) (Fh(n, Nl), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var i = Ka; i !== null;) (Fh(i, n), (i = i.next));
      if (Qi !== 0) {
        ((i = Nl), i === null && (i = Nl = []));
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          i.indexOf(u) === -1 && i.push(u);
        }
      }
    }
    Wh !== null && Wh(t, e);
  };
  var Zi = Te(null);
  function xr() {
    var t = Zi.current;
    return t !== null ? t : Lt.pooledCache;
  }
  function $s(t, e) {
    e === null ? Dt(Zi, Zi.current) : Dt(Zi, e.pool);
  }
  function Ih() {
    var t = xr();
    return t === null ? null : { parent: $t._currentValue, pool: t };
  }
  var Da = Error(r(460)),
    br = Error(r(474)),
    Ws = Error(r(542)),
    Is = { then: function () {} };
  function tm(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function em(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(bn, bn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), im(t), t === void 0 && !('reason' in e) ? Error(r(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(bn, bn);
        else {
          if (((t = Lt), t !== null && 100 < t.shellSuspendCounter)) throw Error(r(482));
          ((t = e),
            (t.status = 'pending'),
            t.then(
              function (i) {
                if (e.status === 'pending') {
                  var s = e;
                  ((s.status = 'fulfilled'), (s.value = i));
                }
              },
              function (i) {
                if (e.status === 'pending') {
                  var s = e;
                  ((s.status = 'rejected'), (s.reason = i));
                }
              }
            ));
        }
        switch (e.status) {
          case 'fulfilled':
            return e.value;
          case 'rejected':
            throw ((t = e.reason), im(t), t);
        }
        throw ((ki = e), Da);
    }
  }
  function Ki(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((ki = n), Da) : n;
    }
  }
  var ki = null;
  function nm() {
    if (ki === null) throw Error(r(459));
    var t = ki;
    return ((ki = null), t);
  }
  function im(t) {
    if (t === Da || t === Ws) throw Error(r(483));
  }
  var ja = null,
    Ml = 0;
  function tu(t) {
    var e = Ml;
    return ((Ml += 1), ja === null && (ja = []), em(ja, t, e));
  }
  function oi(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function eu(t, e) {
    throw e.$$typeof === X
      ? Error(r(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          r(
            31,
            t === '[object Object]' ? 'object with keys {' + Object.keys(e).join(', ') + '}' : t
          )
        ));
  }
  function am(t) {
    function e(C, w) {
      if (t) {
        var j = C.deletions;
        j === null ? ((C.deletions = [w]), (C.flags |= 16)) : j.push(w);
      }
    }
    function n(C, w) {
      if (!t) return null;
      for (; w !== null;) (e(C, w), (w = w.sibling));
      return null;
    }
    function i(C) {
      for (var w = new Map(); C !== null;)
        (C.key === null ? w.set(C.index, C) : w.set(C.key, C), (C = C.sibling));
      return w;
    }
    function s(C, w) {
      return ((C = qn(C, w)), (C.index = 0), (C.sibling = null), C);
    }
    function u(C, w, j) {
      return (
        (C.index = j),
        t
          ? ((j = C.alternate),
            j !== null
              ? ((j = j.index), j < w ? ((C.flags |= 2), w) : j)
              : ((C.flags |= 134217730), w))
          : ((C.flags |= 1048576), w)
      );
    }
    function f(C) {
      return (t && C.alternate === null && (C.flags |= 134217730), C);
    }
    function y(C, w, j, U) {
      return w === null || w.tag !== 6
        ? ((w = cr(j, C.mode, U)), (w.return = C), w)
        : ((w = s(w, j)), (w.return = C), w);
    }
    function T(C, w, j, U) {
      var J = j.type;
      return J === mt
        ? ((C = R(C, w, j.props.children, U, j.key)), oi(C, j), C)
        : w !== null &&
            (w.elementType === J ||
              (typeof J == 'object' && J !== null && J.$$typeof === ht && Ki(J) === w.type))
          ? ((w = s(w, j.props)), oi(w, j), (w.return = C), w)
          : ((w = Qs(j.type, j.key, j.props, null, C.mode, U)), oi(w, j), (w.return = C), w);
    }
    function M(C, w, j, U) {
      return w === null ||
        w.tag !== 4 ||
        w.stateNode.containerInfo !== j.containerInfo ||
        w.stateNode.implementation !== j.implementation
        ? ((w = fr(j, C.mode, U)), (w.return = C), w)
        : ((w = s(w, j.children || [])), (w.return = C), w);
    }
    function R(C, w, j, U, J) {
      return w === null || w.tag !== 7
        ? ((w = Hi(j, C.mode, U, J)), (w.return = C), w)
        : ((w = s(w, j)), (w.return = C), w);
    }
    function B(C, w, j) {
      if ((typeof w == 'string' && w !== '') || typeof w == 'number' || typeof w == 'bigint')
        return ((w = cr('' + w, C.mode, j)), (w.return = C), w);
      if (typeof w == 'object' && w !== null) {
        switch (w.$$typeof) {
          case at:
            return ((j = Qs(w.type, w.key, w.props, null, C.mode, j)), oi(j, w), (j.return = C), j);
          case k:
            return ((w = fr(w, C.mode, j)), (w.return = C), w);
          case ht:
            return ((w = Ki(w)), B(C, w, j));
        }
        if (wt(w) || nt(w)) return ((w = Hi(w, C.mode, j, null)), (w.return = C), w);
        if (typeof w.then == 'function') return B(C, tu(w), j);
        if (w.$$typeof === Ct) return B(C, Fs(C, w), j);
        eu(C, w);
      }
      return null;
    }
    function N(C, w, j, U) {
      var J = w !== null ? w.key : null;
      if ((typeof j == 'string' && j !== '') || typeof j == 'number' || typeof j == 'bigint')
        return J !== null ? null : y(C, w, '' + j, U);
      if (typeof j == 'object' && j !== null) {
        switch (j.$$typeof) {
          case at:
            return j.key === J ? T(C, w, j, U) : null;
          case k:
            return j.key === J ? M(C, w, j, U) : null;
          case ht:
            return ((j = Ki(j)), N(C, w, j, U));
        }
        if (wt(j) || nt(j)) return J !== null ? null : R(C, w, j, U, null);
        if (typeof j.then == 'function') return N(C, w, tu(j), U);
        if (j.$$typeof === Ct) return N(C, w, Fs(C, j), U);
        eu(C, j);
      }
      return null;
    }
    function O(C, w, j, U, J) {
      if ((typeof U == 'string' && U !== '') || typeof U == 'number' || typeof U == 'bigint')
        return ((C = C.get(j) || null), y(w, C, '' + U, J));
      if (typeof U == 'object' && U !== null) {
        switch (U.$$typeof) {
          case at:
            return ((C = C.get(U.key === null ? j : U.key) || null), T(w, C, U, J));
          case k:
            return ((C = C.get(U.key === null ? j : U.key) || null), M(w, C, U, J));
          case ht:
            return ((U = Ki(U)), O(C, w, j, U, J));
        }
        if (wt(U) || nt(U)) return ((C = C.get(j) || null), R(w, C, U, J, null));
        if (typeof U.then == 'function') return O(C, w, j, tu(U), J);
        if (U.$$typeof === Ct) return O(C, w, j, Fs(w, U), J);
        eu(w, U);
      }
      return null;
    }
    function K(C, w, j, U) {
      for (
        var J = null, Tt = null, it = w, st = (w = 0), te = null;
        it !== null && st < j.length;
        st++
      ) {
        it.index > st ? ((te = it), (it = null)) : (te = it.sibling);
        var Et = N(C, it, j[st], U);
        if (Et === null) {
          it === null && (it = te);
          break;
        }
        (t && it && Et.alternate === null && e(C, it),
          (w = u(Et, w, st)),
          Tt === null ? (J = Et) : (Tt.sibling = Et),
          (Tt = Et),
          (it = te));
      }
      if (st === j.length) return (n(C, it), pt && Gn(C, st), J);
      if (it === null) {
        for (; st < j.length; st++)
          ((it = B(C, j[st], U)),
            it !== null &&
              ((w = u(it, w, st)), Tt === null ? (J = it) : (Tt.sibling = it), (Tt = it)));
        return (pt && Gn(C, st), J);
      }
      for (it = i(it); st < j.length; st++)
        ((te = O(it, C, st, j[st], U)),
          te !== null &&
            (t && ((Et = te.alternate), Et !== null && it.delete(Et.key === null ? st : Et.key)),
            (w = u(te, w, st)),
            Tt === null ? (J = te) : (Tt.sibling = te),
            (Tt = te)));
      return (
        t &&
          it.forEach(function (Ci) {
            return e(C, Ci);
          }),
        pt && Gn(C, st),
        J
      );
    }
    function W(C, w, j, U) {
      if (j == null) throw Error(r(151));
      for (
        var J = null, Tt = null, it = w, st = (w = 0), te = null, Et = j.next();
        it !== null && !Et.done;
        st++, Et = j.next()
      ) {
        it.index > st ? ((te = it), (it = null)) : (te = it.sibling);
        var Ci = N(C, it, Et.value, U);
        if (Ci === null) {
          it === null && (it = te);
          break;
        }
        (t && it && Ci.alternate === null && e(C, it),
          (w = u(Ci, w, st)),
          Tt === null ? (J = Ci) : (Tt.sibling = Ci),
          (Tt = Ci),
          (it = te));
      }
      if (Et.done) return (n(C, it), pt && Gn(C, st), J);
      if (it === null) {
        for (; !Et.done; st++, Et = j.next())
          ((Et = B(C, Et.value, U)),
            Et !== null &&
              ((w = u(Et, w, st)), Tt === null ? (J = Et) : (Tt.sibling = Et), (Tt = Et)));
        return (pt && Gn(C, st), J);
      }
      for (it = i(it); !Et.done; st++, Et = j.next())
        ((Et = O(it, C, st, Et.value, U)),
          Et !== null &&
            (t && ((te = Et.alternate), te !== null && it.delete(te.key === null ? st : te.key)),
            (w = u(Et, w, st)),
            Tt === null ? (J = Et) : (Tt.sibling = Et),
            (Tt = Et)));
      return (
        t &&
          it.forEach(function (MS) {
            return e(C, MS);
          }),
        pt && Gn(C, st),
        J
      );
    }
    function dt(C, w, j, U) {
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
          case at:
            t: {
              for (var J = j.key; w !== null;) {
                if (w.key === J) {
                  if (((J = j.type), J === mt)) {
                    if (w.tag === 7) {
                      (n(C, w.sibling),
                        (U = s(w, j.props.children)),
                        oi(U, j),
                        (U.return = C),
                        (C = U));
                      break t;
                    }
                  } else if (
                    w.elementType === J ||
                    (typeof J == 'object' && J !== null && J.$$typeof === ht && Ki(J) === w.type)
                  ) {
                    (n(C, w.sibling), (U = s(w, j.props)), oi(U, j), (U.return = C), (C = U));
                    break t;
                  }
                  n(C, w);
                  break;
                } else e(C, w);
                w = w.sibling;
              }
              j.type === mt
                ? ((U = Hi(j.props.children, C.mode, U, j.key)), oi(U, j), (U.return = C), (C = U))
                : ((U = Qs(j.type, j.key, j.props, null, C.mode, U)),
                  oi(U, j),
                  (U.return = C),
                  (C = U));
            }
            return f(C);
          case k:
            t: {
              for (J = j.key; w !== null;) {
                if (w.key === J)
                  if (
                    w.tag === 4 &&
                    w.stateNode.containerInfo === j.containerInfo &&
                    w.stateNode.implementation === j.implementation
                  ) {
                    (n(C, w.sibling), (U = s(w, j.children || [])), (U.return = C), (C = U));
                    break t;
                  } else {
                    n(C, w);
                    break;
                  }
                else e(C, w);
                w = w.sibling;
              }
              ((U = fr(j, C.mode, U)), (U.return = C), (C = U));
            }
            return f(C);
          case ht:
            return ((j = Ki(j)), dt(C, w, j, U));
        }
        if (wt(j)) return K(C, w, j, U);
        if (nt(j)) {
          if (((J = nt(j)), typeof J != 'function')) throw Error(r(150));
          return ((j = J.call(j)), W(C, w, j, U));
        }
        if (typeof j.then == 'function') return dt(C, w, tu(j), U);
        if (j.$$typeof === Ct) return dt(C, w, Fs(C, j), U);
        eu(C, j);
      }
      return (typeof j == 'string' && j !== '') || typeof j == 'number' || typeof j == 'bigint'
        ? ((j = '' + j),
          w !== null && w.tag === 6
            ? (n(C, w.sibling), (U = s(w, j)), (U.return = C), (C = U))
            : (n(C, w), (U = cr(j, C.mode, U)), (U.return = C), (C = U)),
          f(C))
        : n(C, w);
    }
    return function (C, w, j, U) {
      try {
        Ml = 0;
        var J = dt(C, w, j, U);
        return ((ja = null), J);
      } catch (it) {
        if (it === Da || it === Ws) throw it;
        var Tt = ze(29, it, null, C.mode);
        return ((Tt.lanes = U), (Tt.return = C), Tt);
      } finally {
      }
    };
  }
  var Ji = am(!0),
    lm = am(!1),
    ri = !1;
  function Sr(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Tr(t, e) {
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
  function ci(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function fi(t, e, n) {
    var i = t.updateQueue;
    if (i === null) return null;
    if (((i = i.shared), (Nt & 2) !== 0)) {
      var s = i.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (i.pending = e),
        (e = Xs(t)),
        Gh(t, null, n),
        e
      );
    }
    return (Gs(t, i, e, n), Xs(t));
  }
  function Dl(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var i = e.lanes;
      ((i &= t.pendingLanes), (n |= i), (e.lanes = n), Kd(t, n));
    }
  }
  function wr(t, e) {
    var n = t.updateQueue,
      i = t.alternate;
    if (i !== null && ((i = i.updateQueue), n === i)) {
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
        baseState: i.baseState,
        firstBaseUpdate: s,
        lastBaseUpdate: u,
        shared: i.shared,
        callbacks: i.callbacks,
      }),
        (t.updateQueue = n));
      return;
    }
    ((t = n.lastBaseUpdate),
      t === null ? (n.firstBaseUpdate = e) : (t.next = e),
      (n.lastBaseUpdate = e));
  }
  var Er = !1;
  function jl() {
    if (Er) {
      var t = Ma;
      if (t !== null) throw t;
    }
  }
  function Ol(t, e, n, i) {
    Er = !1;
    var s = t.updateQueue;
    ri = !1;
    var u = s.firstBaseUpdate,
      f = s.lastBaseUpdate,
      y = s.shared.pending;
    if (y !== null) {
      s.shared.pending = null;
      var T = y,
        M = T.next;
      ((T.next = null), f === null ? (u = M) : (f.next = M), (f = T));
      var R = t.alternate;
      R !== null &&
        ((R = R.updateQueue),
        (y = R.lastBaseUpdate),
        y !== f && (y === null ? (R.firstBaseUpdate = M) : (y.next = M), (R.lastBaseUpdate = T)));
    }
    if (u !== null) {
      var B = s.baseState;
      ((f = 0), (R = M = T = null), (y = u));
      do {
        var N = y.lane & -536870913,
          O = N !== y.lane;
        if (O ? (St & N) === N : (i & N) === N) {
          (N !== 0 && N === Qi && (Er = !0),
            R !== null &&
              (R = R.next =
                { lane: 0, tag: y.tag, payload: y.payload, callback: null, next: null }));
          t: {
            var K = t,
              W = y;
            N = e;
            var dt = n;
            switch (W.tag) {
              case 1:
                if (((K = W.payload), typeof K == 'function')) {
                  B = K.call(dt, B, N);
                  break t;
                }
                B = K;
                break t;
              case 3:
                K.flags = (K.flags & -65537) | 128;
              case 0:
                if (
                  ((K = W.payload), (N = typeof K == 'function' ? K.call(dt, B, N) : K), N == null)
                )
                  break t;
                B = Q({}, B, N);
                break t;
              case 2:
                ri = !0;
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
            R === null ? ((M = R = O), (T = B)) : (R = R.next = O),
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
      (R === null && (T = B),
        (s.baseState = T),
        (s.firstBaseUpdate = M),
        (s.lastBaseUpdate = R),
        u === null && (s.shared.lanes = 0),
        (vi |= f),
        (t.lanes = f),
        (t.memoizedState = B));
    }
  }
  function sm(t, e) {
    if (typeof t != 'function') throw Error(r(191, t));
    t.call(e);
  }
  function um(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) sm(n[t], e);
  }
  var di = Te(null),
    nu = Te(0);
  function om(t, e) {
    ((t = Pn), Dt(nu, t), Dt(di, e), (Pn = t | e.baseLanes));
  }
  function Ar() {
    (Dt(nu, Pn), Dt(di, di.current));
  }
  function Nr() {
    ((Pn = nu.current), kt(di), kt(nu));
  }
  var ye = Te(null),
    we = null;
  function hi(t) {
    var e = t.alternate;
    (Dt(ge, ge.current & 1),
      Dt(ye, t),
      we === null && (e === null || di.current !== null || e.memoizedState !== null) && (we = t));
  }
  function Cr(t) {
    (Dt(ge, ge.current), Dt(ye, t), we === null && (we = t));
  }
  function rm(t) {
    t.tag === 22 ? (Dt(ge, ge.current), Dt(ye, t), we === null && (we = t)) : mi();
  }
  function mi() {
    (Dt(ge, ge.current), Dt(ye, ye.current));
  }
  function Ze(t) {
    (kt(ye), we === t && (we = null), kt(ge));
  }
  var ge = Te(0);
  function Rl(t, e) {
    (Dt(ye, ye.current), Dt(ge, e));
  }
  function Mr(t) {
    (kt(ge), kt(ye), we === t && (we = null));
  }
  function iu(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && ((n = n.dehydrated), n === null || Fc(n) || $c(n))) return e;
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
  var Zn = 0,
    ft = null,
    Vt = null,
    Wt = null,
    au = !1,
    Oa = !1,
    Pi = !1,
    lu = 0,
    zl = 0,
    Ra = null,
    Px = 0;
  function Qt() {
    throw Error(r(321));
  }
  function Dr(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!Qe(t[n], e[n])) return !1;
    return !0;
  }
  function jr(t, e, n, i, s, u) {
    return (
      (Zn = u),
      (ft = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (tt.H = t === null || t.memoizedState === null ? Km : km),
      (Pi = !1),
      (u = n(i, s)),
      (Pi = !1),
      Oa && (u = fm(e, n, i, s)),
      cm(t),
      u
    );
  }
  function cm(t) {
    tt.H = du;
    var e = Vt !== null && Vt.next !== null;
    if (((Zn = 0), (Wt = Vt = ft = null), (au = !1), (zl = 0), (Ra = null), e)) throw Error(r(300));
    t === null || It || ((t = t.dependencies), t !== null && Ps(t) && (It = !0));
  }
  function fm(t, e, n, i) {
    ft = t;
    var s = 0;
    do {
      if ((Oa && (Ra = null), (zl = 0), (Oa = !1), 25 <= s)) throw Error(r(301));
      if (((s += 1), (Wt = Vt = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((tt.H = ib), (u = e(n, i)));
    } while (Oa);
    return u;
  }
  function Fx() {
    var t = tt.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == 'function' ? _l(e) : e),
      (t = t.useState()[0]),
      (Vt !== null ? Vt.memoizedState : null) !== t && (ft.flags |= 1024),
      e
    );
  }
  function Or() {
    var t = lu !== 0;
    return ((lu = 0), t);
  }
  function Rr(t, e, n) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~n));
  }
  function zr(t) {
    if (au) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      au = !1;
    }
    ((Zn = 0), (Wt = Vt = ft = null), (Oa = !1), (zl = lu = 0), (Ra = null));
  }
  function Ne() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (Wt === null ? (ft.memoizedState = Wt = t) : (Wt = Wt.next = t), Wt);
  }
  function Jt() {
    if (Vt === null) {
      var t = ft.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Vt.next;
    var e = Wt === null ? ft.memoizedState : Wt.next;
    if (e !== null) ((Wt = e), (Vt = t));
    else {
      if (t === null) throw ft.alternate === null ? Error(r(467)) : Error(r(310));
      ((Vt = t),
        (t = {
          memoizedState: Vt.memoizedState,
          baseState: Vt.baseState,
          baseQueue: Vt.baseQueue,
          queue: Vt.queue,
          next: null,
        }),
        Wt === null ? (ft.memoizedState = Wt = t) : (Wt = Wt.next = t));
    }
    return Wt;
  }
  function su() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function _l(t) {
    var e = zl;
    return (
      (zl += 1),
      Ra === null && (Ra = []),
      (t = em(Ra, t, e)),
      (e = ft),
      (Wt === null ? e.memoizedState : Wt.next) === null &&
        ((e = e.alternate), (tt.H = e === null || e.memoizedState === null ? Km : km)),
      t
    );
  }
  function uu(t) {
    if (t !== null && typeof t == 'object') {
      if (typeof t.then == 'function') return _l(t);
      if (t.$$typeof === q) return;
      if (t.$$typeof === Ct) return pe(t);
    }
    throw Error(r(438, String(t)));
  }
  function _r(t) {
    var e = null,
      n = ft.updateQueue;
    if ((n !== null && (e = n.memoCache), e == null)) {
      var i = ft.alternate;
      i !== null &&
        ((i = i.updateQueue),
        i !== null &&
          ((i = i.memoCache),
          i != null &&
            (e = {
              data: i.data.map(function (s) {
                return s.slice();
              }),
              index: 0,
            })));
    }
    if (
      (e == null && (e = { data: [], index: 0 }),
      n === null && ((n = su()), (ft.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), i = 0; i < t; i++) n[i] = qt;
    return (e.index++, n);
  }
  function Kn(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function ou(t) {
    var e = Jt();
    return Vr(e, Vt, t);
  }
  function Vr(t, e, n) {
    var i = t.queue;
    if (i === null) throw Error(r(311));
    i.lastRenderedReducer = n;
    var s = t.baseQueue,
      u = i.pending;
    if (u !== null) {
      if (s !== null) {
        var f = s.next;
        ((s.next = u.next), (u.next = f));
      }
      ((e.baseQueue = s = u), (i.pending = null));
    }
    if (((u = t.baseState), s === null)) t.memoizedState = u;
    else {
      e = s.next;
      var y = (f = null),
        T = null,
        M = e,
        R = !1;
      do {
        var B = M.lane & -536870913;
        if (B !== M.lane ? (St & B) === B : (Zn & B) === B) {
          var N = M.revertLane;
          if (N === 0)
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
              B === Qi && (R = !0));
          else if ((Zn & N) === N) {
            ((M = M.next), N === Qi && (R = !0));
            continue;
          } else
            ((B = {
              lane: 0,
              revertLane: M.revertLane,
              gesture: null,
              action: M.action,
              hasEagerState: M.hasEagerState,
              eagerState: M.eagerState,
              next: null,
            }),
              T === null ? ((y = T = B), (f = u)) : (T = T.next = B),
              (ft.lanes |= N),
              (vi |= N));
          ((B = M.action), Pi && n(u, B), (u = M.hasEagerState ? M.eagerState : n(u, B)));
        } else
          ((N = {
            lane: B,
            revertLane: M.revertLane,
            gesture: M.gesture,
            action: M.action,
            hasEagerState: M.hasEagerState,
            eagerState: M.eagerState,
            next: null,
          }),
            T === null ? ((y = T = N), (f = u)) : (T = T.next = N),
            (ft.lanes |= B),
            (vi |= B));
        M = M.next;
      } while (M !== null && M !== e);
      if (
        (T === null ? (f = u) : (T.next = y),
        !Qe(u, t.memoizedState) && ((It = !0), R && ((n = Ma), n !== null)))
      )
        throw n;
      ((t.memoizedState = u), (t.baseState = f), (t.baseQueue = T), (i.lastRenderedState = u));
    }
    return (s === null && (i.lanes = 0), [t.memoizedState, i.dispatch]);
  }
  function Ur(t) {
    var e = Jt(),
      n = e.queue;
    if (n === null) throw Error(r(311));
    n.lastRenderedReducer = t;
    var i = n.dispatch,
      s = n.pending,
      u = e.memoizedState;
    if (s !== null) {
      n.pending = null;
      var f = (s = s.next);
      do ((u = t(u, f.action)), (f = f.next));
      while (f !== s);
      (Qe(u, e.memoizedState) || (It = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (n.lastRenderedState = u));
    }
    return [u, i];
  }
  function dm(t, e, n) {
    var i = ft,
      s = Jt(),
      u = pt;
    if (u) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = e();
    var f = !Qe((Vt || s).memoizedState, n);
    if (
      (f && ((s.memoizedState = n), (It = !0)),
      (s = s.queue),
      Hr(pm.bind(null, i, s, t), [t]),
      (t = s.getSnapshot !== e || f || (Wt !== null && (Wt.memoizedState.tag & 1) !== 0)),
      za(t ? 9 : 8, { destroy: void 0 }, mm.bind(null, i, s, n, e), null),
      t)
    ) {
      if (((i.flags |= 2048), Lt === null)) throw Error(r(349));
      u || (Zn & 127) !== 0 || hm(i, e, n);
    }
    return n;
  }
  function hm(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = ft.updateQueue),
      e === null
        ? ((e = su()), (ft.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function mm(t, e, n, i) {
    ((e.value = n), (e.getSnapshot = i), ym(e) && gm(t));
  }
  function pm(t, e, n) {
    return n(function () {
      ym(e) && gm(t);
    });
  }
  function ym(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Qe(t, n);
    } catch {
      return !0;
    }
  }
  function gm(t) {
    var e = Li(t, 2);
    e !== null && Be(e, t, 2);
  }
  function Br(t) {
    var e = Ne();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), Pi)) {
        ei(!0);
        try {
          n();
        } finally {
          ei(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Kn,
        lastRenderedState: t,
      }),
      e
    );
  }
  function vm(t, e, n, i) {
    return ((t.baseState = n), Vr(t, Vt, typeof i == 'function' ? i : Kn));
  }
  function $x(t, e, n, i, s) {
    if (fu(t)) throw Error(r(485));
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
        i(u),
        (n = e.pending),
        n === null
          ? ((u.next = e.pending = u), xm(e, u))
          : ((u.next = n.next), (e.pending = n.next = u)));
    }
  }
  function xm(t, e) {
    var n = e.action,
      i = e.payload,
      s = t.state;
    if (e.isTransition) {
      var u = tt.T,
        f = {};
      ((f.types = u !== null ? u.types : null), (tt.T = f));
      try {
        var y = n(s, i),
          T = tt.S;
        (T !== null && T(f, y), bm(t, e, y));
      } catch (M) {
        Lr(t, e, M);
      } finally {
        (u !== null && f.types !== null && (u.types = f.types), (tt.T = u));
      }
    } else
      try {
        ((u = n(s, i)), bm(t, e, u));
      } catch (M) {
        Lr(t, e, M);
      }
  }
  function bm(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (i) {
            Sm(t, e, i);
          },
          function (i) {
            return Lr(t, e, i);
          }
        )
      : Sm(t, e, n);
  }
  function Sm(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      Tm(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), xm(t, n))));
  }
  function Lr(t, e, n) {
    var i = t.pending;
    if (((t.pending = null), i !== null)) {
      i = i.next;
      do ((e.status = 'rejected'), (e.reason = n), Tm(e), (e = e.next));
      while (e !== i);
    }
    t.action = null;
  }
  function Tm(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function wm(t, e) {
    return e;
  }
  function Em(t, e) {
    if (pt) {
      var n = Lt.formState;
      if (n !== null) {
        t: {
          var i = ft;
          if (pt) {
            if (Ht) {
              e: {
                for (var s = Ht, u = an; s.nodeType !== 8;) {
                  if (!u) {
                    s = null;
                    break e;
                  }
                  if (((s = sn(s.nextSibling)), s === null)) {
                    s = null;
                    break e;
                  }
                }
                ((u = s.data), (s = u === 'F!' || u === 'F' ? s : null));
              }
              if (s) {
                ((Ht = sn(s.nextSibling)), (i = s.data === 'F!'));
                break t;
              }
            }
            si(i);
          }
          i = !1;
        }
        i && (e = n[0]);
      }
    }
    return (
      (n = Ne()),
      (n.memoizedState = n.baseState = e),
      (i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: wm,
        lastRenderedState: e,
      }),
      (n.queue = i),
      (n = Xm.bind(null, ft, i)),
      (i.dispatch = n),
      (i = Br(!1)),
      (u = Qr.bind(null, ft, !1, i.queue)),
      (i = Ne()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (i.queue = s),
      (n = $x.bind(null, ft, s, u, n)),
      (s.dispatch = n),
      (i.memoizedState = t),
      [e, n, !1]
    );
  }
  function Am(t) {
    var e = Jt();
    return Nm(e, Vt, t);
  }
  function Nm(t, e, n) {
    if (
      ((e = Vr(t, e, wm)[0]),
      (t = ou(Kn)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var i = _l(e);
      } catch (f) {
        throw f === Da ? Ws : f;
      }
    else i = e;
    e = Jt();
    var s = e.queue,
      u = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((ft.flags |= 2048), za(9, { destroy: void 0 }, Wx.bind(null, s, n), null)),
      [i, u, t]
    );
  }
  function Wx(t, e) {
    t.action = e;
  }
  function Cm(t) {
    var e = Jt(),
      n = Vt;
    if (n !== null) return Nm(e, n, t);
    (Jt(), (e = e.memoizedState), (n = Jt()));
    var i = n.queue.dispatch;
    return ((n.memoizedState = t), [e, i, !1]);
  }
  function za(t, e, n, i) {
    return (
      (t = { tag: t, create: n, deps: i, inst: e, next: null }),
      (e = ft.updateQueue),
      e === null && ((e = su()), (ft.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((i = n.next), (n.next = t), (t.next = i), (e.lastEffect = t)),
      t
    );
  }
  function Mm() {
    return Jt().memoizedState;
  }
  function ru(t, e, n, i) {
    var s = Ne();
    ((ft.flags |= t),
      (s.memoizedState = za(1 | e, { destroy: void 0 }, n, i === void 0 ? null : i)));
  }
  function cu(t, e, n, i) {
    var s = Jt();
    i = i === void 0 ? null : i;
    var u = s.memoizedState.inst;
    Vt !== null && i !== null && Dr(i, Vt.memoizedState.deps)
      ? (s.memoizedState = za(e, u, n, i))
      : ((ft.flags |= t), (s.memoizedState = za(1 | e, u, n, i)));
  }
  function Dm(t, e) {
    ru(8390656, 8, t, e);
  }
  function Hr(t, e) {
    cu(2048, 8, t, e);
  }
  function Ix(t) {
    ft.flags |= 4;
    var e = ft.updateQueue;
    if (e === null) ((e = su()), (ft.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function jm(t) {
    var e = Jt().memoizedState;
    return (
      Ix({ ref: e, nextImpl: t }),
      function () {
        if ((Nt & 2) !== 0) throw Error(r(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function Om(t, e) {
    return cu(4, 2, t, e);
  }
  function Rm(t, e) {
    return cu(4, 4, t, e);
  }
  function zm(t, e) {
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
  function _m(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), cu(4, 4, zm.bind(null, e, t), n));
  }
  function Yr() {}
  function Vm(t, e) {
    var n = Jt();
    e = e === void 0 ? null : e;
    var i = n.memoizedState;
    return e !== null && Dr(e, i[1]) ? i[0] : ((n.memoizedState = [t, e]), t);
  }
  function Um(t, e) {
    var n = Jt();
    e = e === void 0 ? null : e;
    var i = n.memoizedState;
    if (e !== null && Dr(e, i[1])) return i[0];
    if (((i = t()), Pi)) {
      ei(!0);
      try {
        t();
      } finally {
        ei(!1);
      }
    }
    return ((n.memoizedState = [i, e]), i);
  }
  function qr(t, e, n) {
    return n === void 0 || ((Zn & 1073741824) !== 0 && (St & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = Kp()), (ft.lanes |= t), (vi |= t), n);
  }
  function Bm(t, e, n, i) {
    return Qe(n, e)
      ? n
      : di.current !== null
        ? ((t = qr(t, n, i)), Qe(t, e) || (It = !0), t)
        : (Zn & 106) === 0 || ((Zn & 1073741824) !== 0 && (St & 261930) === 0)
          ? ((It = !0), (t.memoizedState = n))
          : ((t = Kp()), (ft.lanes |= t), (vi |= t), e);
  }
  function Lm(t, e, n, i, s) {
    var u = ut.p;
    ut.p = u !== 0 && 8 > u ? u : 8;
    var f = tt.T,
      y = {};
    ((y.types = f !== null ? f.types : null), (tt.T = y), Qr(t, !1, e, n));
    try {
      var T = s(),
        M = tt.S;
      if (
        (M !== null && M(y, T), T !== null && typeof T == 'object' && typeof T.then == 'function')
      ) {
        var R = Jx(T, i);
        Vl(t, e, R, Pe(t));
      } else Vl(t, e, i, Pe(t));
    } catch (B) {
      Vl(t, e, { then: function () {}, status: 'rejected', reason: B }, Pe());
    } finally {
      ((ut.p = u), f !== null && y.types !== null && (f.types = y.types), (tt.T = f));
    }
  }
  function tb() {}
  function Gr(t, e, n, i) {
    if (t.tag !== 5) throw Error(r(476));
    var s = Hm(t).queue;
    Lm(
      t,
      s,
      e,
      de,
      n === null
        ? tb
        : function () {
            return (Ym(t), n(i));
          }
    );
  }
  function Hm(t) {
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
        lastRenderedReducer: Kn,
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
          lastRenderedReducer: Kn,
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
  function Ym(t) {
    var e = Hm(t);
    (e.next === null && (e = t.alternate.memoizedState), Vl(t, e.next.queue, {}, Pe()));
  }
  function Xr() {
    return pe(Wa);
  }
  function qm() {
    return Jt().memoizedState;
  }
  function Gm() {
    return Jt().memoizedState;
  }
  function eb(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = Pe();
          t = ci(n);
          var i = fi(e, t, n);
          (i !== null && (Be(i, e, n), Dl(i, e, n)), (e = { cache: gr() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function nb(t, e, n) {
    var i = Pe();
    ((n = {
      lane: i,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      fu(t) ? Qm(e, n) : ((n = or(t, e, n, i)), n !== null && (Be(n, t, i), Zm(n, e, i))));
  }
  function Xm(t, e, n) {
    var i = Pe();
    Vl(t, e, n, i);
  }
  function Vl(t, e, n, i) {
    var s = {
      lane: i,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (fu(t)) Qm(e, s);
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
          if (((s.hasEagerState = !0), (s.eagerState = y), Qe(y, f)))
            return (Gs(t, e, s, 0), Lt === null && qs(), !1);
        } catch {
        } finally {
        }
      if (((n = or(t, e, s, i)), n !== null)) return (Be(n, t, i), Zm(n, e, i), !0);
    }
    return !1;
  }
  function Qr(t, e, n, i) {
    if (
      ((i = {
        lane: 2,
        revertLane: _c(),
        gesture: null,
        action: i,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      fu(t))
    ) {
      if (e) throw Error(r(479));
    } else ((e = or(t, n, i, 2)), e !== null && Be(e, t, 2));
  }
  function fu(t) {
    var e = t.alternate;
    return t === ft || (e !== null && e === ft);
  }
  function Qm(t, e) {
    Oa = au = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function Zm(t, e, n) {
    if ((n & 4194048) !== 0) {
      var i = e.lanes;
      ((i &= t.pendingLanes), (n |= i), (e.lanes = n), Kd(t, n));
    }
  }
  var du = {
      readContext: pe,
      use: uu,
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
    Km = {
      readContext: pe,
      use: uu,
      useCallback: function (t, e) {
        return ((Ne().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: pe,
      useEffect: Dm,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), ru(4194308, 4, zm.bind(null, e, t), n));
      },
      useLayoutEffect: function (t, e) {
        return ru(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        ru(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var n = Ne();
        e = e === void 0 ? null : e;
        var i = t();
        if (Pi) {
          ei(!0);
          try {
            t();
          } finally {
            ei(!1);
          }
        }
        return ((n.memoizedState = [i, e]), i);
      },
      useReducer: function (t, e, n) {
        var i = Ne();
        if (n !== void 0) {
          var s = n(e);
          if (Pi) {
            ei(!0);
            try {
              n(e);
            } finally {
              ei(!1);
            }
          }
        } else s = e;
        return (
          (i.memoizedState = i.baseState = s),
          (t = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: t,
            lastRenderedState: s,
          }),
          (i.queue = t),
          (t = t.dispatch = nb.bind(null, ft, t)),
          [i.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Ne();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = Br(t);
        var e = t.queue,
          n = Xm.bind(null, ft, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: Yr,
      useDeferredValue: function (t, e) {
        var n = Ne();
        return qr(n, t, e);
      },
      useTransition: function () {
        var t = Br(!1);
        return ((t = Lm.bind(null, ft, t.queue, !0, !1)), (Ne().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var i = ft,
          s = Ne();
        if (pt) {
          if (n === void 0) throw Error(r(407));
          n = n();
        } else {
          if (((n = e()), Lt === null)) throw Error(r(349));
          (St & 127) !== 0 || hm(i, e, n);
        }
        s.memoizedState = n;
        var u = { value: n, getSnapshot: e };
        return (
          (s.queue = u),
          Dm(pm.bind(null, i, u, t), [t]),
          (i.flags |= 2048),
          za(9, { destroy: void 0 }, mm.bind(null, i, u, n, e), null),
          n
        );
      },
      useId: function () {
        var t = Ne(),
          e = Lt.identifierPrefix;
        if (pt) {
          var n = Tn,
            i = Sn;
          ((n = (i & ~(1 << (32 - Ge(i) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = lu++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = Px++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: Xr,
      useFormState: Em,
      useActionState: Em,
      useOptimistic: function (t) {
        var e = Ne();
        e.memoizedState = e.baseState = t;
        var n = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return ((e.queue = n), (e = Qr.bind(null, ft, !0, n)), (n.dispatch = e), [t, e]);
      },
      useMemoCache: _r,
      useCacheRefresh: function () {
        return (Ne().memoizedState = eb.bind(null, ft));
      },
      useEffectEvent: function (t) {
        var e = Ne(),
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
    km = {
      readContext: pe,
      use: uu,
      useCallback: Vm,
      useContext: pe,
      useEffect: Hr,
      useImperativeHandle: _m,
      useInsertionEffect: Om,
      useLayoutEffect: Rm,
      useMemo: Um,
      useReducer: ou,
      useRef: Mm,
      useState: function () {
        return ou(Kn);
      },
      useDebugValue: Yr,
      useDeferredValue: function (t, e) {
        var n = Jt();
        return Bm(n, Vt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = ou(Kn)[0],
          e = Jt().memoizedState;
        return [typeof t == 'boolean' ? t : _l(t), e];
      },
      useSyncExternalStore: dm,
      useId: qm,
      useHostTransitionStatus: Xr,
      useFormState: Am,
      useActionState: Am,
      useOptimistic: function (t, e) {
        var n = Jt();
        return vm(n, Vt, t, e);
      },
      useMemoCache: _r,
      useCacheRefresh: Gm,
      useEffectEvent: jm,
    },
    ib = {
      readContext: pe,
      use: uu,
      useCallback: Vm,
      useContext: pe,
      useEffect: Hr,
      useImperativeHandle: _m,
      useInsertionEffect: Om,
      useLayoutEffect: Rm,
      useMemo: Um,
      useReducer: Ur,
      useRef: Mm,
      useState: function () {
        return Ur(Kn);
      },
      useDebugValue: Yr,
      useDeferredValue: function (t, e) {
        var n = Jt();
        return Vt === null ? qr(n, t, e) : Bm(n, Vt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Ur(Kn)[0],
          e = Jt().memoizedState;
        return [typeof t == 'boolean' ? t : _l(t), e];
      },
      useSyncExternalStore: dm,
      useId: qm,
      useHostTransitionStatus: Xr,
      useFormState: Cm,
      useActionState: Cm,
      useOptimistic: function (t, e) {
        var n = Jt();
        return Vt !== null ? vm(n, Vt, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: _r,
      useCacheRefresh: Gm,
      useEffectEvent: jm,
    };
  function Zr(t, e, n, i) {
    ((e = t.memoizedState),
      (n = n(i, e)),
      (n = n == null ? e : Q({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var Kr = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var i = Pe(),
        s = ci(i);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = fi(t, s, i)),
        e !== null && (Be(e, t, i), Dl(e, t, i)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var i = Pe(),
        s = ci(i);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = fi(t, s, i)),
        e !== null && (Be(e, t, i), Dl(e, t, i)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = Pe(),
        i = ci(n);
      ((i.tag = 2),
        e != null && (i.callback = e),
        (e = fi(t, i, n)),
        e !== null && (Be(e, t, n), Dl(e, t, n)));
    },
  };
  function Jm(t, e, n, i, s, u, f) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(i, u, f)
        : e.prototype && e.prototype.isPureReactComponent
          ? !Sl(n, i) || !Sl(s, u)
          : !0
    );
  }
  function Pm(t, e, n, i) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, i),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, i),
      e.state !== t && Kr.enqueueReplaceState(e, e.state, null));
  }
  function Fi(t, e) {
    var n = e;
    if ('ref' in e) {
      n = {};
      for (var i in e) i !== 'ref' && (n[i] = e[i]);
    }
    if ((t = t.defaultProps)) {
      n === e && (n = Q({}, n));
      for (var s in t) n[s] === void 0 && (n[s] = t[s]);
    }
    return n;
  }
  function Fm(t) {
    Ys(t);
  }
  function $m(t) {
    console.error(t);
  }
  function Wm(t) {
    Ys(t);
  }
  function hu(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (i) {
      setTimeout(function () {
        throw i;
      });
    }
  }
  function Im(t, e, n) {
    try {
      var i = t.onCaughtError;
      i(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function kr(t, e, n) {
    return (
      (n = ci(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        hu(t, e);
      }),
      n
    );
  }
  function tp(t) {
    return ((t = ci(t)), (t.tag = 3), t);
  }
  function ep(t, e, n, i) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var u = i.value;
      ((t.payload = function () {
        return s(u);
      }),
        (t.callback = function () {
          Im(e, n, i);
        }));
    }
    var f = n.stateNode;
    f !== null &&
      typeof f.componentDidCatch == 'function' &&
      (t.callback = function () {
        (Im(e, n, i),
          typeof s != 'function' && (xi === null ? (xi = new Set([this])) : xi.add(this)));
        var y = i.stack;
        this.componentDidCatch(i.value, { componentStack: y !== null ? y : '' });
      });
  }
  function ab(t, e, n, i, s) {
    if (((n.flags |= 32768), i !== null && typeof i == 'object' && typeof i.then == 'function')) {
      if (((e = n.alternate), e !== null && Gi(e, n, s, !0), (n = ye.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              we === null ? _u() : n.alternate === null && Zt === 0 && (Zt = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              i === Is
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([i])) : e.add(i),
                  Oc(t, i, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              i === Is
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([i]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([i])) : n.add(i)),
                  Oc(t, i, s)),
              !1
            );
        }
        throw Error(r(435, n.tag));
      }
      return (Oc(t, i, s), _u(), !1);
    }
    if (pt)
      return (
        (e = ye.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            i !== hr && ((t = Error(r(422), { cause: i })), El(tn(t, n))))
          : (i !== hr && ((e = Error(r(423), { cause: i })), El(tn(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (i = tn(i, n)),
            (s = kr(t.stateNode, i, s)),
            wr(t, s),
            Zt !== 4 && (Zt = 2)),
        !1
      );
    var u = Error(r(520), { cause: i });
    if (((u = tn(u, n)), Xl === null ? (Xl = [u]) : Xl.push(u), Zt !== 4 && (Zt = 2), e === null))
      return !0;
    ((i = tn(i, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = kr(n.stateNode, i, t)),
            wr(n, t),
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
                  (xi === null || !xi.has(u)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = tp(s)),
              ep(s, t, n, i),
              wr(n, s),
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
  var Jr = Error(r(461)),
    It = !1;
  function ae(t, e, n, i) {
    e.child = t === null ? lm(e, null, n, i) : Ji(e, t.child, n, i);
  }
  function np(t, e, n, i, s) {
    n = n.render;
    var u = e.ref;
    if ('ref' in i) {
      var f = {};
      for (var y in i) y !== 'ref' && (f[y] = i[y]);
    } else f = i;
    return (
      Xi(e),
      (i = jr(t, e, n, f, u, s)),
      (y = Or()),
      t !== null && !It
        ? (Rr(t, e, s), kn(t, e, s))
        : (pt && y && Ks(e), (e.flags |= 1), ae(t, e, i, s), e.child)
    );
  }
  function ip(t, e, n, i, s) {
    if (t === null) {
      var u = n.type;
      return typeof u == 'function' && !rr(u) && u.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = u), ap(t, e, u, i, s))
        : ((t = Qs(n.type, null, i, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((u = t.child), !nc(t, s))) {
      var f = u.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : Sl), n(f, i) && t.ref === e.ref))
        return kn(t, e, s);
    }
    return ((e.flags |= 1), (t = qn(u, i)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function ap(t, e, n, i, s) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (Sl(u, i) && t.ref === e.ref)
        if (((It = !1), (e.pendingProps = i = u), nc(t, s))) (t.flags & 131072) !== 0 && (It = !0);
        else return ((e.lanes = t.lanes), kn(t, e, s));
    }
    return Pr(t, e, n, i, s);
  }
  function lp(t, e, n, i) {
    var s = i.children,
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
      i.mode === 'hidden')
    ) {
      if ((e.flags & 128) !== 0) {
        if (((u = u !== null ? u.baseLanes | n : n), t !== null)) {
          for (i = e.child = t.child, s = 0; i !== null;)
            ((s = s | i.lanes | i.childLanes), (i = i.sibling));
          i = s & ~u;
        } else ((i = 0), (e.child = null));
        return sp(t, e, u, n, i);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && $s(e, u !== null ? u.cachePool : null),
          u !== null ? om(e, u) : Ar(),
          rm(e));
      else return ((i = e.lanes = 536870912), sp(t, e, u !== null ? u.baseLanes | n : n, n, i));
    } else
      u !== null
        ? ($s(e, u.cachePool), om(e, u), mi(), (e.memoizedState = null))
        : (t !== null && $s(e, null), Ar(), mi());
    return (ae(t, e, s, n), e.child);
  }
  function Ul(t, e) {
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
  function sp(t, e, n, i, s) {
    var u = xr();
    return (
      (u = u === null ? null : { parent: $t._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: n, cachePool: u }),
      t !== null && $s(e, null),
      Ar(),
      rm(e),
      t !== null && Gi(t, e, i, !0),
      (e.childLanes = s),
      null
    );
  }
  function mu(t, e) {
    return (
      (e = pu({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function up(t, e, n) {
    return (
      Ji(e, t.child, null, n),
      (t = mu(e, e.pendingProps)),
      (t.flags |= 2),
      Ze(e),
      (e.memoizedState = null),
      t
    );
  }
  function lb(t, e, n) {
    var i = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (pt) {
        if (i.mode === 'hidden')
          return (
            (t = mu(e, i)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            Ul(null, t)
          );
        if (
          (Cr(e),
          (t = Ht)
            ? ((t = zy(t, an)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ai !== null ? { id: Sn, overflow: Tn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Qh(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Ht = null)))
            : (t = null),
          t === null)
        )
          throw si(e);
        return ((e.lanes = 536870912), null);
      }
      return mu(e, i);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var f = u.dehydrated;
      if ((Cr(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = up(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(r(558));
      else if ((It || Gi(t, e, n, !1), (s = (n & t.childLanes) !== 0), It || s)) {
        if (di.current === null) {
          if (((i = Lt), i !== null && ((f = kd(i, n)), f !== 0 && f !== u.retryLane)))
            throw ((u.retryLane = f), Li(t, f), Be(i, t, f), Jr);
          _u();
        }
        e = up(t, e, n);
      } else
        ((t = u.treeContext),
          (Ht = sn(f.nextSibling)),
          (oe = e),
          (pt = !0),
          (li = null),
          (an = !1),
          t !== null && kh(e, t),
          (e = mu(e, i)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = qn(t.child, { mode: i.mode, children: i.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function _a(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(r(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function Pr(t, e, n, i, s) {
    return (
      Xi(e),
      (n = jr(t, e, n, i, void 0, s)),
      (i = Or()),
      t !== null && !It
        ? (Rr(t, e, s), kn(t, e, s))
        : (pt && i && Ks(e), (e.flags |= 1), ae(t, e, n, s), e.child)
    );
  }
  function op(t, e, n, i, s, u) {
    return (
      Xi(e),
      (e.updateQueue = null),
      (n = fm(e, i, n, s)),
      cm(t),
      (i = Or()),
      t !== null && !It
        ? (Rr(t, e, u), kn(t, e, u))
        : (pt && i && Ks(e), (e.flags |= 1), ae(t, e, n, u), e.child)
    );
  }
  function rp(t, e, n, i, s) {
    if ((Xi(e), e.stateNode === null)) {
      var u = Ea,
        f = n.contextType;
      (typeof f == 'object' && f !== null && (u = pe(f)),
        (u = new n(i, u)),
        (e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = Kr),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = i),
        (u.state = e.memoizedState),
        (u.refs = {}),
        Sr(e),
        (f = n.contextType),
        (u.context = typeof f == 'object' && f !== null ? pe(f) : Ea),
        (u.state = e.memoizedState),
        (f = n.getDerivedStateFromProps),
        typeof f == 'function' && (Zr(e, n, f, i), (u.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof u.getSnapshotBeforeUpdate == 'function' ||
          (typeof u.UNSAFE_componentWillMount != 'function' &&
            typeof u.componentWillMount != 'function') ||
          ((f = u.state),
          typeof u.componentWillMount == 'function' && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == 'function' && u.UNSAFE_componentWillMount(),
          f !== u.state && Kr.enqueueReplaceState(u, u.state, null),
          Ol(e, i, u, s),
          jl(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
        (i = !0));
    } else if (t === null) {
      u = e.stateNode;
      var y = e.memoizedProps,
        T = Fi(n, y);
      u.props = T;
      var M = u.context,
        R = n.contextType;
      ((f = Ea), typeof R == 'object' && R !== null && (f = pe(R)));
      var B = n.getDerivedStateFromProps;
      ((R = typeof B == 'function' || typeof u.getSnapshotBeforeUpdate == 'function'),
        (y = e.pendingProps !== y),
        R ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((y || M !== f) && Pm(e, u, i, f)),
        (ri = !1));
      var N = e.memoizedState;
      ((u.state = N),
        Ol(e, i, u, s),
        jl(),
        (M = e.memoizedState),
        y || N !== M || ri
          ? (typeof B == 'function' && (Zr(e, n, B, i), (M = e.memoizedState)),
            (T = ri || Jm(e, n, T, i, N, M, f))
              ? (R ||
                  (typeof u.UNSAFE_componentWillMount != 'function' &&
                    typeof u.componentWillMount != 'function') ||
                  (typeof u.componentWillMount == 'function' && u.componentWillMount(),
                  typeof u.UNSAFE_componentWillMount == 'function' &&
                    u.UNSAFE_componentWillMount()),
                typeof u.componentDidMount == 'function' && (e.flags |= 4194308))
              : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
                (e.memoizedProps = i),
                (e.memoizedState = M)),
            (u.props = i),
            (u.state = M),
            (u.context = f),
            (i = T))
          : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308), (i = !1)));
    } else {
      ((u = e.stateNode),
        Tr(t, e),
        (f = e.memoizedProps),
        (R = Fi(n, f)),
        (u.props = R),
        (B = e.pendingProps),
        (N = u.context),
        (M = n.contextType),
        (T = Ea),
        typeof M == 'object' && M !== null && (T = pe(M)),
        (y = n.getDerivedStateFromProps),
        (M = typeof y == 'function' || typeof u.getSnapshotBeforeUpdate == 'function') ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((f !== B || N !== T) && Pm(e, u, i, T)),
        (ri = !1),
        (N = e.memoizedState),
        (u.state = N),
        Ol(e, i, u, s),
        jl());
      var O = e.memoizedState;
      f !== B || N !== O || ri || (t !== null && t.dependencies !== null && Ps(t.dependencies))
        ? (typeof y == 'function' && (Zr(e, n, y, i), (O = e.memoizedState)),
          (R =
            ri ||
            Jm(e, n, R, i, N, O, T) ||
            (t !== null && t.dependencies !== null && Ps(t.dependencies)))
            ? (M ||
                (typeof u.UNSAFE_componentWillUpdate != 'function' &&
                  typeof u.componentWillUpdate != 'function') ||
                (typeof u.componentWillUpdate == 'function' && u.componentWillUpdate(i, O, T),
                typeof u.UNSAFE_componentWillUpdate == 'function' &&
                  u.UNSAFE_componentWillUpdate(i, O, T)),
              typeof u.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof u.componentDidUpdate != 'function' ||
                (f === t.memoizedProps && N === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != 'function' ||
                (f === t.memoizedProps && N === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = i),
              (e.memoizedState = O)),
          (u.props = i),
          (u.state = O),
          (u.context = T),
          (i = R))
        : (typeof u.componentDidUpdate != 'function' ||
            (f === t.memoizedProps && N === t.memoizedState) ||
            (e.flags |= 4),
          typeof u.getSnapshotBeforeUpdate != 'function' ||
            (f === t.memoizedProps && N === t.memoizedState) ||
            (e.flags |= 1024),
          (i = !1));
    }
    return (
      (u = i),
      _a(t, e),
      (i = (e.flags & 128) !== 0),
      u || i
        ? ((u = e.stateNode),
          (n = i && typeof n.getDerivedStateFromError != 'function' ? null : u.render()),
          (e.flags |= 1),
          t !== null && i
            ? ((e.child = Ji(e, t.child, null, s)), (e.child = Ji(e, null, n, s)))
            : ae(t, e, n, s),
          (e.memoizedState = u.state),
          (t = e.child))
        : (t = kn(t, e, s)),
      t
    );
  }
  function cp(t, e, n, i) {
    return (Yi(), (e.flags |= 256), ae(t, e, n, i), e.child);
  }
  var Fr = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function $r(t) {
    return { baseLanes: t, cachePool: Ih() };
  }
  function Wr(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= Je), t);
  }
  function fp(t, e, n) {
    var i = e.pendingProps,
      s = !1,
      u = (e.flags & 128) !== 0,
      f;
    if (
      ((f = u) || (f = t !== null && t.memoizedState === null ? !1 : (ge.current & 2) !== 0),
      f && ((s = !0), (e.flags &= -129)),
      (f = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (pt) {
        if (
          (s ? hi(e) : mi(),
          (t = Ht)
            ? ((t = zy(t, an)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ai !== null ? { id: Sn, overflow: Tn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Qh(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Ht = null)))
            : (t = null),
          t === null)
        )
          throw si(e);
        return ($c(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = i.children),
        (i = i.fallback),
        s
          ? (mi(),
            (s = e.mode),
            (u = pu({ mode: 'hidden', children: u }, s)),
            (i = Hi(i, s, n, null)),
            (u.return = e),
            (i.return = e),
            (u.sibling = i),
            (e.child = u),
            (i = e.child),
            (i.memoizedState = $r(n)),
            (i.childLanes = Wr(t, f, n)),
            (e.memoizedState = Fr),
            Ul(null, i))
          : (hi(e), Ir(e, u))
      );
    }
    var y = t.memoizedState;
    if (y !== null) {
      var T = y.dehydrated;
      if (T !== null) return sb(t, e, u, f, i, T, y, n);
    }
    return s
      ? (mi(),
        (s = i.fallback),
        (u = e.mode),
        (y = t.child),
        (T = y.sibling),
        (i = qn(y, { mode: 'hidden', children: i.children })),
        (i.subtreeFlags = y.subtreeFlags & 1206910976),
        T !== null ? (s = qn(T, s)) : ((s = Hi(s, u, n, null)), (s.flags |= 2)),
        (s.return = e),
        (i.return = e),
        (i.sibling = s),
        (e.child = i),
        Ul(null, i),
        (i = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = $r(n))
          : ((u = s.cachePool),
            u !== null
              ? ((y = $t._currentValue), (u = u.parent !== y ? { parent: y, pool: y } : u))
              : (u = Ih()),
            (s = { baseLanes: s.baseLanes | n, cachePool: u })),
        (i.memoizedState = s),
        (i.childLanes = Wr(t, f, n)),
        (e.memoizedState = Fr),
        Ul(t.child, i))
      : (hi(e),
        (n = t.child),
        (t = n.sibling),
        (n = qn(n, { mode: 'visible', children: i.children })),
        (n.return = e),
        (n.sibling = null),
        t !== null &&
          ((f = e.deletions), f === null ? ((e.deletions = [t]), (e.flags |= 16)) : f.push(t)),
        (e.child = n),
        (e.memoizedState = null),
        n);
  }
  function Ir(t, e) {
    return ((e = pu({ mode: 'visible', children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function pu(t, e) {
    return ((t = ze(22, t, null, e)), (t.lanes = 0), t);
  }
  function yu(t, e, n) {
    return (
      Ji(e, t.child, null, n),
      (t = Ir(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function sb(t, e, n, i, s, u, f, y) {
    if (n)
      return e.flags & 256
        ? (hi(e), (e.flags &= -257), yu(t, e, y))
        : e.memoizedState !== null
          ? (mi(), (e.child = t.child), (e.flags |= 128), null)
          : (mi(),
            (u = s.fallback),
            (f = e.mode),
            (s = pu({ mode: 'visible', children: s.children }, f)),
            (u = Hi(u, f, y, null)),
            (u.flags |= 2),
            (s.return = e),
            (u.return = e),
            (s.sibling = u),
            (e.child = s),
            Ji(e, t.child, null, y),
            (s = e.child),
            (s.memoizedState = $r(y)),
            (s.childLanes = Wr(t, i, y)),
            (e.memoizedState = Fr),
            Ul(null, s));
    if ((hi(e), $c(u))) {
      if (((i = u.nextSibling && u.nextSibling.dataset), i)) var T = i.dgst;
      return (
        (i = T),
        i !== '' &&
          ((s = Error(r(419))),
          (s.stack = ''),
          (s.digest = i),
          El({ value: s, source: null, stack: null })),
        yu(t, e, y)
      );
    }
    if ((It || Gi(t, e, y, !1), (i = (y & t.childLanes) !== 0), It || i)) {
      if (di.current !== null) return yu(t, e, y);
      if (((i = Lt), i !== null && ((s = kd(i, y)), s !== 0 && s !== f.retryLane)))
        throw ((f.retryLane = s), Li(t, s), Be(i, t, s), Jr);
      return (Fc(u) || _u(), yu(t, e, y));
    }
    return Fc(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = f.treeContext),
        (Ht = sn(u.nextSibling)),
        (oe = e),
        (pt = !0),
        (li = null),
        (an = !1),
        t !== null && kh(e, t),
        (e = Ir(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function dp(t, e, n) {
    t.lanes |= e;
    var i = t.alternate;
    (i !== null && (i.lanes |= e), Js(t.return, e, n));
  }
  function hp(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && iu(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function gu(t, e, n, i, s, u) {
    var f = t.memoizedState;
    f === null
      ? (t.memoizedState = {
          isBackwards: e,
          rendering: null,
          renderingStartTime: 0,
          last: i,
          tail: n,
          tailMode: s,
          treeForkCount: u,
        })
      : ((f.isBackwards = e),
        (f.rendering = null),
        (f.renderingStartTime = 0),
        (f.last = i),
        (f.tail = n),
        (f.tailMode = s),
        (f.treeForkCount = u));
  }
  function tc(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function ec(t, e, n) {
    var i = e.pendingProps,
      s = i.revealOrder,
      u = i.tail;
    i = i.children;
    var f = ge.current;
    if (e.flags & 128) return (Rl(e, f), null);
    var y = (f & 2) !== 0;
    if (
      (y ? ((f = (f & 1) | 2), (e.flags |= 128)) : (f &= 1),
      Rl(e, f),
      s === 'backwards' && t !== null ? (tc(t), ae(t, e, i, n), tc(t)) : ae(t, e, i, n),
      (i = pt ? wl : 0),
      !y && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && dp(t, n, e);
        else if (t.tag === 19) dp(t, n, e);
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
        ((n = hp(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), tc(e)),
          gu(e, !0, s, null, u, i));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && iu(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        gu(e, !0, n, null, u, i);
        break;
      case 'together':
        gu(e, !1, null, null, void 0, i);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = hp(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          gu(e, !1, s, n, u, i));
    }
    return e.child;
  }
  function mp(t, e, n) {
    var i = e.pendingProps;
    return (ui(e, e.type, i.value), ae(t, e, i.children, n), e.child);
  }
  function kn(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (vi |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((Gi(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(r(153));
    if (e.child !== null) {
      for (t = e.child, n = qn(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = qn(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function nc(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && Ps(t)));
  }
  function ub(t, e, n) {
    switch (e.tag) {
      case 3:
        (He(e, e.stateNode.containerInfo), ui(e, $t, t.memoizedState.cache), Yi());
        break;
      case 27:
      case 5:
        he(e);
        break;
      case 4:
        He(e, e.stateNode.containerInfo);
        break;
      case 10:
        ui(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), Cr(e), null);
        break;
      case 13:
        var i = e.memoizedState;
        if (i !== null) {
          if (i.dehydrated !== null) return (hi(e), (e.flags |= 128), null);
          i = Gi(t, e, n, !1);
          var s = e.child.childLanes;
          return i || (n & s) !== 0
            ? fp(t, e, n)
            : (hi(e), (t = kn(t, e, n)), t !== null ? t.sibling : null);
        }
        hi(e);
        break;
      case 19:
        if (e.flags & 128) return ec(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (i = (n & e.childLanes) !== 0),
          i || (Gi(t, e, n, !1), (i = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (i) return ec(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          Rl(e, ge.current),
          i)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), lp(t, e, n, e.pendingProps));
      case 24:
        ui(e, $t, t.memoizedState.cache);
    }
    return kn(t, e, n);
  }
  function pp(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) It = !0;
      else {
        if (!nc(t, n) && (e.flags & 128) === 0) return ((It = !1), ub(t, e, n));
        It = (t.flags & 131072) !== 0;
      }
    else ((It = !1), pt && (e.flags & 1048576) !== 0 && Kh(e, wl, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var i = e.pendingProps;
          if (((t = Ki(e.elementType)), (e.type = t), typeof t == 'function'))
            rr(t)
              ? ((i = Fi(t, i)), (e.tag = 1), (e = rp(null, e, t, i, n)))
              : ((e.tag = 0), (e = Pr(null, e, t, i, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === Z) {
                ((e.tag = 11), (e = np(null, e, t, i, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 14), (e = ip(null, e, t, i, n)));
                break t;
              } else if (s === Ct) {
                ((e.tag = 10), (e.type = t), (e = mp(null, e, n)));
                break t;
              }
            }
            throw ((e = bt(t) || t), Error(r(306, e, '')));
          }
        }
        return e;
      case 0:
        return Pr(t, e, e.type, e.pendingProps, n);
      case 1:
        return ((i = e.type), (s = Fi(i, e.pendingProps)), rp(t, e, i, s, n));
      case 3:
        t: {
          if ((He(e, e.stateNode.containerInfo), t === null)) throw Error(r(387));
          i = e.pendingProps;
          var u = e.memoizedState;
          ((s = u.element), Tr(t, e), Ol(e, i, null, n));
          var f = e.memoizedState;
          if (
            ((i = f.cache),
            ui(e, $t, i),
            i !== u.cache && yr(e, [$t], n, !0),
            jl(),
            (i = f.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: i, isDehydrated: !1, cache: f.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = cp(t, e, i, n);
              break t;
            } else if (i !== s) {
              ((s = tn(Error(r(424)), e)), El(s), (e = cp(t, e, i, n)));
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
                Ht = sn(t.firstChild),
                  oe = e,
                  pt = !0,
                  li = null,
                  an = !0,
                  n = lm(e, null, i, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((Yi(), i === s)) {
              e = kn(t, e, n);
              break t;
            }
            ae(t, e, i, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          _a(t, e),
          t === null
            ? (n = Yy(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : pt || (e.stateNode = xy(e.type, e.pendingProps, $.current, e))
            : (e.memoizedState = Yy(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          he(e),
          t === null &&
            pt &&
            ((i = e.stateNode = Uy(e.type, e.pendingProps, $.current)),
            (oe = e),
            (an = !0),
            (s = Ht),
            Ti(e.type) ? ((Wc = s), (Ht = sn(i.firstChild))) : (Ht = s)),
          ae(t, e, e.pendingProps.children, n),
          _a(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            pt &&
            ((s = i = Ht) &&
              ((i = eS(i, e.type, e.pendingProps, an)),
              i !== null
                ? ((e.stateNode = i), (oe = e), (Ht = sn(i.firstChild)), (an = !1), (s = !0))
                : (s = !1)),
            s || si(e)),
          he(e),
          (s = e.type),
          (u = e.pendingProps),
          (f = t !== null ? t.memoizedProps : null),
          (i = u.children),
          Xc(s, u) ? (i = null) : f !== null && Xc(s, f) && (e.flags |= 32),
          e.memoizedState !== null && ((s = jr(t, e, Fx, null, null, n)), (Wa._currentValue = s)),
          _a(t, e),
          ae(t, e, i, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            pt &&
            ((t = n = Ht) &&
              ((n = nS(n, e.pendingProps, an)),
              n !== null ? ((e.stateNode = n), (oe = e), (Ht = null), (t = !0)) : (t = !1)),
            t || si(e)),
          null
        );
      case 13:
        return fp(t, e, n);
      case 4:
        return (
          He(e, e.stateNode.containerInfo),
          (i = e.pendingProps),
          t === null ? (e.child = Ji(e, null, i, n)) : ae(t, e, i, n),
          e.child
        );
      case 11:
        return np(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((i = e.pendingProps), _a(t, e), ae(t, e, i, n), e.child);
      case 8:
        return (ae(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (ae(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return mp(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (i = e.pendingProps.children),
          Xi(e),
          (s = pe(s)),
          (i = i(s)),
          (e.flags |= 1),
          ae(t, e, i, n),
          e.child
        );
      case 14:
        return ip(t, e, e.type, e.pendingProps, n);
      case 15:
        return ap(t, e, e.type, e.pendingProps, n);
      case 19:
        return ec(t, e, n);
      case 31:
        return lb(t, e, n);
      case 22:
        return lp(t, e, n, e.pendingProps);
      case 24:
        return (
          Xi(e),
          (i = pe($t)),
          t === null
            ? ((s = xr()),
              s === null &&
                ((s = Lt),
                (u = gr()),
                (s.pooledCache = u),
                u.refCount++,
                u !== null && (s.pooledCacheLanes |= n),
                (s = u)),
              (e.memoizedState = { parent: i, cache: s }),
              Sr(e),
              ui(e, $t, s))
            : ((t.lanes & n) !== 0 && (Tr(t, e), Ol(e, null, null, n), jl()),
              (s = t.memoizedState),
              (u = e.memoizedState),
              s.parent !== i
                ? ((s = { parent: i, cache: i }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  ui(e, $t, i))
                : ((i = u.cache), ui(e, $t, i), i !== s.cache && yr(e, [$t], n, !0))),
          ae(t, e, e.pendingProps.children, n),
          e.child
        );
      case 30:
        return (
          e.stateNode === null &&
            (e.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
          (i = e.pendingProps),
          i.name != null && i.name !== 'auto'
            ? (e.flags |= t === null ? 18882560 : 18874368)
            : pt && Ks(e),
          t !== null && t.memoizedProps.name !== i.name ? (e.flags |= 4194816) : _a(t, e),
          ae(t, e, i.children, n),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(r(156, e.tag));
  }
  function Jn(t) {
    t.flags |= 4;
  }
  function ic(t, e, n, i, s) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u = n === null ? Qy(e, i) : Qy(e, i) && (i.src !== n.src || i.srcSet !== n.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (Fp()) t.flags |= 8192;
        else throw ((ki = Is), br);
    } else t.flags &= -16777217;
  }
  function yp(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !Zy(e)))
      if (Fp()) t.flags |= 8192;
      else throw ((ki = Is), br);
  }
  function vu(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? Qd() : 536870912), (t.lanes |= e), (Ha |= e)));
  }
  function Bl(t, e) {
    if (!pt)
      switch (t.tailMode) {
        case 'visible':
          break;
        case 'collapsed':
          for (var n = t.tail, i = null; n !== null;)
            (n.alternate !== null && (i = n), (n = n.sibling));
          i === null
            ? e || t.tail === null
              ? (t.tail = null)
              : (t.tail.sibling = null)
            : (i.sibling = null);
          break;
        default:
          for (e = t.tail, n = null; e !== null;)
            (e.alternate !== null && (n = e), (e = e.sibling));
          n === null ? (t.tail = null) : (n.sibling = null);
      }
  }
  function Yt(t) {
    var e = t.alternate !== null && t.alternate.child === t.child,
      n = 0,
      i = 0;
    if (e)
      for (var s = t.child; s !== null;)
        ((n |= s.lanes | s.childLanes),
          (i |= s.subtreeFlags & 1206910976),
          (i |= s.flags & 1206910976),
          (s.return = t),
          (s = s.sibling));
    else
      for (s = t.child; s !== null;)
        ((n |= s.lanes | s.childLanes),
          (i |= s.subtreeFlags),
          (i |= s.flags),
          (s.return = t),
          (s = s.sibling));
    return ((t.subtreeFlags |= i), (t.childLanes = n), e);
  }
  function ob(t, e, n) {
    var i = e.pendingProps;
    switch ((dr(e), e.tag)) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (Yt(e), null);
      case 1:
        return (Yt(e), null);
      case 3:
        return (
          (n = e.stateNode),
          (i = null),
          t !== null && (i = t.memoizedState.cache),
          e.memoizedState.cache !== i && (e.flags |= 2048),
          Qn($t),
          Ee(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (Ca(e)
              ? Jn(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), mr())),
          Yt(e),
          null
        );
      case 26:
        var s = e.type,
          u = e.memoizedState;
        return (
          t === null
            ? (Jn(e), u !== null ? (Yt(e), yp(e, u)) : (Yt(e), ic(e, s, null, i, n)))
            : u
              ? u !== t.memoizedState
                ? (Jn(e), Yt(e), yp(e, u))
                : (Yt(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== i && Jn(e), Yt(e), ic(e, s, t, i, n)),
          null
        );
      case 27:
        if ((In(e), (n = $.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== i && Jn(e);
        else {
          if (!i) {
            if (e.stateNode === null) throw Error(r(166));
            return (Yt(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = Oe.current), Ca(e) ? Jh(e) : ((t = Uy(s, i, n)), (e.stateNode = t), Jn(e)));
        }
        return (Yt(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((In(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== i && Jn(e);
        else {
          if (!i) {
            if (e.stateNode === null) throw Error(r(166));
            return (Yt(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = Oe.current), Ca(e))) Jh(e);
          else {
            var f = Jl($.current);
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
                      typeof i.is == 'string'
                        ? f.createElement('select', { is: i.is })
                        : f.createElement('select')),
                      i.multiple ? (u.multiple = !0) : i.size && (u.size = i.size));
                    break;
                  default:
                    u =
                      typeof i.is == 'string'
                        ? f.createElement(s, { is: i.is })
                        : f.createElement(s);
                }
            }
            ((u[me] = e), (u[Re] = i));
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
            t: switch ((xe(u, s, i), s)) {
              case 'button':
              case 'input':
              case 'select':
              case 'textarea':
                i = !!i.autoFocus;
                break t;
              case 'img':
                i = !0;
                break t;
              default:
                i = !1;
            }
            i && Jn(e);
          }
        }
        return (
          Yt(e),
          (e.subtreeFlags &= -33554433),
          ic(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== i && Jn(e);
        else {
          if (typeof i != 'string' && e.stateNode === null) throw Error(r(166));
          if (((t = $.current), Ca(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (i = null), (s = oe), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  i = s.memoizedProps;
              }
            ((t[me] = e),
              (t = !!(
                t.nodeValue === n ||
                (i !== null && i.suppressHydrationWarning === !0) ||
                py(t.nodeValue, n)
              )),
              t || si(e, !0));
          } else ((t = Jl(t).createTextNode(i)), (t[me] = e), (e.stateNode = t));
        }
        return (Yt(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((i = Ca(e)), n !== null)) {
            if (t === null) {
              if (!i) throw Error(r(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(r(557));
              t[me] = e;
            } else (Yi(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Yt(e), (t = !1));
          } else
            ((n = mr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (t = !0));
          if (!t) return e.flags & 256 ? (Ze(e), e) : (Ze(e), null);
          if ((e.flags & 128) !== 0) throw Error(r(558));
        }
        return (Yt(e), null);
      case 13:
        if (
          ((i = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((s = Ca(e)), i !== null && i.dehydrated !== null)) {
            if (t === null) {
              if (!s) throw Error(r(318));
              if (((s = e.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(r(317));
              s[me] = e;
            } else (Yi(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Yt(e), (s = !1));
          } else
            ((s = mr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = s),
              (s = !0));
          if (!s) return e.flags & 256 ? (Ze(e), e) : (Ze(e), null);
        }
        return (
          Ze(e),
          (e.flags & 128) !== 0
            ? ((e.lanes = n), e)
            : ((n = i !== null),
              (t = t !== null && t.memoizedState !== null),
              n &&
                ((i = e.child),
                (s = null),
                i.alternate !== null &&
                  i.alternate.memoizedState !== null &&
                  i.alternate.memoizedState.cachePool !== null &&
                  (s = i.alternate.memoizedState.cachePool.pool),
                (u = null),
                i.memoizedState !== null &&
                  i.memoizedState.cachePool !== null &&
                  (u = i.memoizedState.cachePool.pool),
                u !== s && (i.flags |= 2048)),
              n !== t && n && (e.child.flags |= 8192),
              vu(e, e.updateQueue),
              Yt(e),
              null)
        );
      case 4:
        return (
          Ee(),
          t === null && Lc(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          Yt(e),
          null
        );
      case 10:
        return (Qn(e.type), Yt(e), null);
      case 19:
        if ((Mr(e), (i = e.memoizedState), i === null)) return (Yt(e), null);
        if (((s = (e.flags & 128) !== 0), (u = i.rendering), u === null))
          if (s) Bl(i, !1);
          else {
            if (Zt !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = iu(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      Bl(i, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      vu(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    (Xh(n, t), (n = n.sibling));
                  return (Rl(e, (ge.current & 1) | 2), pt && Gn(e, i.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            i.tail !== null &&
              Ye() > ju &&
              ((e.flags |= 128), (s = !0), Bl(i, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = iu(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                vu(e, t),
                Bl(i, !0),
                i.tail === null &&
                  i.tailMode !== 'collapsed' &&
                  i.tailMode !== 'visible' &&
                  !u.alternate &&
                  !pt)
              )
                return (Yt(e), null);
            } else
              2 * Ye() - i.renderingStartTime > ju &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), Bl(i, !1), (e.lanes = 4194304));
          i.isBackwards
            ? ((u.sibling = e.child), (e.child = u))
            : ((t = i.last), t !== null ? (t.sibling = u) : (e.child = u), (i.last = u));
        }
        if (i.tail !== null) {
          t = i.tail;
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
            (i.rendering = t),
            (i.tail = t.sibling),
            (i.renderingStartTime = Ye()),
            (t.sibling = null),
            (u = ge.current),
            (u = s ? (u & 1) | 2 : u & 1),
            i.tailMode === 'visible' || i.tailMode === 'collapsed' || !n || pt
              ? Rl(e, u)
              : ((n = u), Dt(ye, e), Dt(ge, n), we === null && (we = e)),
            pt && Gn(e, i.treeForkCount),
            t
          );
        }
        return (Yt(e), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Nr(),
          (i = e.memoizedState !== null),
          t !== null
            ? (t.memoizedState !== null) !== i && (e.flags |= 8192)
            : i && (e.flags |= 8192),
          i
            ? (n & 536870912) !== 0 &&
              (e.flags & 128) === 0 &&
              (Yt(e), e.subtreeFlags & 6 && (e.flags |= 8192))
            : Yt(e),
          (n = e.updateQueue),
          n !== null && vu(e, n.retryQueue),
          (n = null),
          t !== null &&
            t.memoizedState !== null &&
            t.memoizedState.cachePool !== null &&
            (n = t.memoizedState.cachePool.pool),
          (i = null),
          e.memoizedState !== null &&
            e.memoizedState.cachePool !== null &&
            (i = e.memoizedState.cachePool.pool),
          i !== n && (e.flags |= 2048),
          t !== null && kt(Zi),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          Qn($t),
          Yt(e),
          null
        );
      case 25:
        return null;
      case 30:
        return ((e.flags |= 33554432), Yt(e), null);
    }
    throw Error(r(156, e.tag));
  }
  function rb(t, e) {
    switch ((dr(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          Qn($t),
          Ee(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (In(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((Ze(e), e.alternate === null)) throw Error(r(340));
          Yi();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((Ze(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(r(340));
          Yi();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (
          Mr(e),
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
        return (Ee(), null);
      case 10:
        return (Qn(e.type), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Nr(),
          t !== null && kt(Zi),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (Qn($t), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function gp(t, e) {
    switch ((dr(e), e.tag)) {
      case 3:
        (Qn($t), Ee());
        break;
      case 26:
      case 27:
      case 5:
        In(e);
        break;
      case 4:
        Ee();
        break;
      case 31:
        e.memoizedState !== null && Ze(e);
        break;
      case 13:
        Ze(e);
        break;
      case 19:
        Mr(e);
        break;
      case 10:
        Qn(e.type);
        break;
      case 22:
      case 23:
        (Ze(e), Nr(), t !== null && kt(Zi));
        break;
      case 24:
        Qn($t);
    }
  }
  function Ll(t, e) {
    try {
      var n = e.updateQueue,
        i = n !== null ? n.lastEffect : null;
      if (i !== null) {
        var s = i.next;
        n = s;
        do {
          if ((n.tag & t) === t) {
            i = void 0;
            var u = n.create,
              f = n.inst;
            ((i = u()), (f.destroy = i));
          }
          n = n.next;
        } while (n !== s);
      }
    } catch (y) {
      Rt(e, e.return, y);
    }
  }
  function pi(t, e, n) {
    try {
      var i = e.updateQueue,
        s = i !== null ? i.lastEffect : null;
      if (s !== null) {
        var u = s.next;
        i = u;
        do {
          if ((i.tag & t) === t) {
            var f = i.inst,
              y = f.destroy;
            if (y !== void 0) {
              ((f.destroy = void 0), (s = e));
              var T = n,
                M = y;
              try {
                M();
              } catch (R) {
                Rt(s, T, R);
              }
            }
          }
          i = i.next;
        } while (i !== u);
      }
    } catch (R) {
      Rt(e, e.return, R);
    }
  }
  function vp(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        um(e, n);
      } catch (i) {
        Rt(t, t.return, i);
      }
    }
  }
  function xp(t, e, n) {
    ((n.props = Fi(t.type, t.memoizedProps)), (n.state = t.memoizedState));
    try {
      n.componentWillUnmount();
    } catch (i) {
      Rt(t, e, i);
    }
  }
  function wn(t, e) {
    try {
      var n = t.ref;
      if (n !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var i = t.stateNode;
            break;
          case 30:
            var s = t.stateNode,
              u = Hn(t.memoizedProps, s);
            ((s.ref === null || s.ref.name !== u) && (s.ref = Ny(u)), (i = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var f = new Fe(t);
              (p(t.child, !1, Ib, f, void 0, void 0), (t.stateNode = f));
            }
            i = t.stateNode;
            break;
          default:
            i = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(i)) : (n.current = i);
      }
    } catch (y) {
      Rt(t, e, y);
    }
  }
  function ve(t, e) {
    var n = t.ref,
      i = t.refCleanup;
    if (n !== null)
      if (typeof i == 'function')
        try {
          i();
        } catch (s) {
          Rt(t, e, s);
        } finally {
          ((t.refCleanup = null), (t = t.alternate), t != null && (t.refCleanup = null));
        }
      else if (typeof n == 'function')
        try {
          n(null);
        } catch (s) {
          Rt(t, e, s);
        }
      else n.current = null;
  }
  function xu(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++) Ry(t.stateNode, e[n]);
  }
  function bp(t) {
    for (var e = t.return; e !== null && (lc(e) && Ry(t.stateNode, e.stateNode), !ac(e));)
      e = e.return;
  }
  function Hl(t) {
    for (var e = t.return; e !== null && (lc(e) && tS(t.stateNode, e.stateNode), !ac(e));)
      e = e.return;
  }
  function ac(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function lc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function sc(t) {
    var e = t.type,
      n = t.memoizedProps,
      i = t.stateNode;
    try {
      t: switch (e) {
        case 'button':
        case 'input':
        case 'select':
        case 'textarea':
          n.autoFocus && i.focus();
          break t;
        case 'img':
          n.src ? (i.src = n.src) : n.srcSet && (i.srcset = n.srcSet);
      }
    } catch (s) {
      Rt(t, t.return, s);
    }
  }
  function uc(t, e, n) {
    try {
      var i = t.stateNode;
      (Vb(i, t.type, n, e), (i[Re] = e));
    } catch (s) {
      Rt(t, t.return, s);
    }
  }
  function Sp(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && Ti(t.type)) || t.tag === 4
    );
  }
  function oc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || Sp(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && Ti(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function rc(t, e, n, i) {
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
            n != null || e.onclick !== null || (e.onclick = bn)),
        xu(t, i),
        (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (xu(t, i), (i = null), Ti(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (rc(t, e, n, i), t = t.sibling; t !== null;) (rc(t, e, n, i), (t = t.sibling));
  }
  function bu(t, e, n, i) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), xu(t, i), (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (xu(t, i), (i = null), Ti(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (bu(t, e, n, i), t = t.sibling; t !== null;) (bu(t, e, n, i), (t = t.sibling));
  }
  function Tp(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var i = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (xe(e, i, n), (e[me] = t), (e[Re] = n));
    } catch (u) {
      Rt(t, t.return, u);
    }
  }
  var Su = !1,
    Ke = null;
  function wp(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Su = !0);
  }
  var En = null;
  function Ep() {
    var t = En;
    return ((En = null), t);
  }
  var _e = 0;
  function Va(t, e, n, i, s) {
    return ((_e = 0), Ap(t.child, e, n, i, s));
  }
  function Ap(t, e, n, i, s) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var f = t.stateNode;
        if (i !== null) {
          var y = Kc(f);
          (i.push(y), y.view && (u = !0));
        } else u || (Kc(f).view && (u = !0));
        ((Su = !0), Ey(f, _e === 0 ? e : e + '_' + _e, n), _e++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (Ap(t.child, e, n, i, s) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function An(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? Ay(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || An(t.child, e)),
        (t = t.sibling));
  }
  function Tu(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (Tu(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === 'auto') throw Error(r(544));
          var n = e.name;
          ((e = Yn(e.default, e.share)),
            e !== 'none' && (Va(t, n, e, null, !1) || An(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function cc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        i = t.memoizedProps,
        s = Hn(i, n),
        u = Yn(i.default, n.paired ? i.share : i.enter);
      u !== 'none'
        ? Va(t, s, u, null, !1)
          ? (Tu(t), n.paired || e || Xa(t, i.onEnter))
          : An(t.child, !1)
        : Tu(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (cc(t, e), (t = t.sibling));
    else Tu(t);
  }
  function fc(t) {
    if (Ke !== null && Ke.size !== 0) {
      var e = Ke;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null;) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var n = t.memoizedProps,
                i = n.name;
              if (i != null && i !== 'auto') {
                var s = e.get(i);
                if (s !== void 0) {
                  var u = Yn(n.default, n.share);
                  if (
                    (u !== 'none' &&
                      (Va(t, i, u, null, !1)
                        ? ((u = t.stateNode), (s.paired = u), (u.paired = s), Xa(t, n.onShare))
                        : An(t.child, !1)),
                    e.delete(i),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            fc(t);
          }
          t = t.sibling;
        }
    }
  }
  function dc(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        n = Hn(e, t.stateNode),
        i = Ke !== null ? Ke.get(n) : void 0,
        s = Yn(e.default, i !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (Va(t, n, s, null, !1)
          ? i !== void 0
            ? ((s = t.stateNode), (i.paired = s), (s.paired = i), Ke.delete(n), Xa(t, e.onShare))
            : Xa(t, e.onExit)
          : An(t.child, !1)),
        Ke !== null && fc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (dc(t), (t = t.sibling));
    else Ke !== null && fc(t);
  }
  function Np(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = Hn(e, t.stateNode);
        ((e = Yn(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && Va(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && Np(t);
      t = t.sibling;
    }
  }
  function hc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), An(t.child, !1));
          }
          hc(t);
        }
        t = t.sibling;
      }
  }
  function wu(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), An(t.child, !1), hc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (wu(t), (t = t.sibling));
    else hc(t);
  }
  function Cp(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? An(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && Cp(t),
        (t = t.sibling));
  }
  function mc(t, e, n, i, s, u, f) {
    for (var y = !1; e !== null;) {
      if (e.tag === 5) {
        var T = e.stateNode;
        if (u !== null && _e < u.length) {
          var M = u[_e],
            R = Kc(T);
          (M.view || R.view) && (y = !0);
          var B;
          if ((B = (t.flags & 4) === 0))
            if (R.clip) B = !0;
            else {
              B = M.rect;
              var N = R.rect;
              B = B.y !== N.y || B.x !== N.x || B.height !== N.height || B.width !== N.width;
            }
          (B && (t.flags |= 4),
            R.abs
              ? (R = !M.abs)
              : ((M = M.rect), (R = R.rect), (R = M.height !== R.height || M.width !== R.width)),
            R && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && Ey(T, _e === 0 ? n : n + '_' + _e, s),
          (y && (t.flags & 4) !== 0) ||
            (En === null && (En = []), En.push(T, _e === 0 ? i : i + '_' + _e, e.memoizedProps)),
          _e++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && f
            ? (t.flags |= e.flags & 32)
            : mc(t, e.child, n, i, s, u, f) && (y = !0));
      e = e.sibling;
    }
    return y;
  }
  function Mp(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          i = t.stateNode,
          s = Hn(n, i),
          u = Yn(n.default, n.update),
          f;
        ((f = t.memoizedState), (t.memoizedState = null), (i = t));
        var y = t.child;
        ((_e = 0), (s = mc(i, y, s, s, u, f, !1)), (t.flags & 4) !== 0 && s && Xa(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && Mp(t);
      t = t.sibling;
    }
  }
  var re = !1,
    Mt = !1,
    Nn = !1,
    pc = !1,
    Dp = typeof WeakSet == 'function' ? WeakSet : Set,
    ce = null,
    Cn = !1,
    Yl = !1,
    Eu = !1,
    yc = !1;
  function cb(t, e, n) {
    if (((t = t.containerInfo), (qc = Ia), (t = zh(t)), nr(t))) {
      if ('selectionStart' in t) var i = { start: t.selectionStart, end: t.selectionEnd };
      else
        t: {
          i = ((i = t.ownerDocument) && i.defaultView) || window;
          var s = i.getSelection && i.getSelection();
          if (s && s.rangeCount !== 0) {
            i = s.anchorNode;
            var u = s.anchorOffset,
              f = s.focusNode;
            s = s.focusOffset;
            try {
              (i.nodeType, f.nodeType);
            } catch {
              i = null;
              break t;
            }
            var y = 0,
              T = -1,
              M = -1,
              R = 0,
              B = 0,
              N = t,
              O = null;
            e: for (;;) {
              for (
                var K;
                N !== i || (u !== 0 && N.nodeType !== 3) || (T = y + u),
                  N !== f || (s !== 0 && N.nodeType !== 3) || (M = y + s),
                  N.nodeType === 3 && (y += N.nodeValue.length),
                  (K = N.firstChild) !== null;
              )
                ((O = N), (N = K));
              for (;;) {
                if (N === t) break e;
                if (
                  (O === i && ++R === u && (T = y),
                  O === f && ++B === s && (M = y),
                  (K = N.nextSibling) !== null)
                )
                  break;
                ((N = O), (O = N.parentNode));
              }
              N = K;
            }
            i = T === -1 || M === -1 ? null : { start: T, end: M };
          } else i = null;
        }
      i = i || { start: 0, end: 0 };
    } else i = null;
    for (
      Gc = { focusedElem: t, selectionRange: i },
        Ia = !1,
        n = (n & 335544064) === n,
        ce = e,
        e = n ? 9270 : 1024;
      ce !== null;
    ) {
      if (((t = ce), n && ((i = t.deletions), i !== null)))
        for (u = 0; u < i.length; u++) n && dc(i[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && wp(t), Au(n));
      else {
        if (t.tag === 22) {
          if (((i = t.alternate), t.memoizedState !== null)) {
            (i !== null && i.memoizedState === null && n && dc(i), Au(n));
            continue;
          } else if (i !== null && i.memoizedState !== null) {
            (n && wp(t), Au(n));
            continue;
          }
        }
        ((i = t.child),
          (t.subtreeFlags & e) !== 0 && i !== null
            ? ((i.return = t), (ce = i))
            : (n && Np(t), Au(n)));
      }
    }
    Ke = null;
  }
  function Au(t) {
    for (; ce !== null;) {
      var e = ce,
        n = t,
        i = e.alternate,
        s = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((s & 1024) !== 0 && i !== null) {
            ((n = void 0), (s = i.memoizedProps), (i = i.memoizedState));
            var u = e.stateNode;
            try {
              var f = Fi(e.type, s);
              ((n = u.getSnapshotBeforeUpdate(f, i)), (u.__reactInternalSnapshotBeforeUpdate = n));
            } catch (y) {
              Rt(e, e.return, y);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((i = e.stateNode.containerInfo), (n = i.nodeType), n === 9)) Pc(i);
            else if (n === 1)
              switch (i.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  Pc(i);
                  break;
                default:
                  i.textContent = '';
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
            i !== null &&
            ((n = Hn(i.memoizedProps, i.stateNode)),
            (s = e.memoizedProps),
            (s = Yn(s.default, s.update)),
            s !== 'none' && Va(i, n, s, (i.memoizedState = []), !0));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(r(163));
      }
      if (((i = e.sibling), i !== null)) {
        ((i.return = e.return), (ce = i));
        break;
      }
      ce = e.return;
    }
  }
  function jp(t, e, n) {
    var i = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (Mn(t, n), i & 4 && Ll(5, n));
        break;
      case 1:
        if ((Mn(t, n), i & 4))
          if (((t = n.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (f) {
              Rt(n, n.return, f);
            }
          else {
            var s = Fi(n.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(s, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (f) {
              Rt(n, n.return, f);
            }
          }
        (i & 64 && vp(n), i & 512 && wn(n, n.return));
        break;
      case 3:
        if ((Mn(t, n), i & 64 && ((t = n.updateQueue), t !== null))) {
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
            um(t, e);
          } catch (f) {
            Rt(n, n.return, f);
          }
        }
        break;
      case 27:
        e === null && i & 4 && Tp(n);
      case 26:
      case 5:
        (Mn(t, n), e === null && i & 4 && sc(n), i & 512 && wn(n, n.return));
        break;
      case 12:
        Mn(t, n);
        break;
      case 31:
        (Mn(t, n), i & 4 && _p(t, n));
        break;
      case 13:
        (Mn(t, n),
          i & 4 && Vp(t, n),
          i & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = Tb.bind(null, n)), iS(t, n)))));
        break;
      case 22:
        if (((i = n.memoizedState !== null || re), !i)) {
          var u = (e !== null && e.memoizedState !== null) || Mt;
          ((e = re),
            (s = Mt),
            (re = i),
            (Mt = u) && !s
              ? ((i = 2), (n.subtreeFlags & 8772) !== 0 && (i |= 1), hn(t, n, i))
              : Mn(t, n),
            (re = e),
            (Mt = s));
        }
        break;
      case 30:
        (Mn(t, n), i & 512 && wn(n, n.return));
        break;
      case 7:
        i & 512 && wn(n, n.return);
      default:
        Mn(t, n);
    }
  }
  function gc(t, e) {
    for (t = t.child; t !== null;) (Op(t, e), (t = t.sibling));
  }
  function Op(t, e) {
    switch (t.tag) {
      case 5:
      case 26:
        try {
          var n = t.stateNode;
          if (e) {
            var i = n.style;
            typeof i.setProperty == 'function'
              ? i.setProperty('display', 'none', 'important')
              : (i.display = 'none');
          } else {
            var s = t.stateNode,
              u = t.memoizedProps.style,
              f = u != null && u.hasOwnProperty('display') ? u.display : null;
            s.style.display = f == null || typeof f == 'boolean' ? '' : ('' + f).trim();
          }
        } catch (T) {
          Rt(t, t.return, T);
        }
        vc(t, e);
        break;
      case 6:
        try {
          ((t.stateNode.nodeValue = e ? '' : t.memoizedProps), (At = !0));
        } catch (T) {
          Rt(t, t.return, T);
        }
        break;
      case 18:
        try {
          var y = t.stateNode;
          e ? wy(y, !0) : wy(t.stateNode, !1);
        } catch (T) {
          Rt(t, t.return, T);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && gc(t, e);
        break;
      default:
        gc(t, e);
    }
  }
  function vc(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var n = t,
            i = e;
          switch (n.tag) {
            case 4:
              Op(n, i);
              break t;
            case 22:
              n.memoizedState === null && vc(n, i);
              break t;
            default:
              vc(n, i);
          }
        }
        t = t.sibling;
      }
  }
  function Rp(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), Rp(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && js(e)),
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
    Ve = !1;
  function fn(t, e, n) {
    for (n = n.child; n !== null;) (zp(t, e, n), (n = n.sibling));
  }
  function zp(t, e, n) {
    if (qe && typeof qe.onCommitFiberUnmount == 'function')
      try {
        qe.onCommitFiberUnmount(rl, n);
      } catch {}
    switch (n.tag) {
      case 26:
        (Mt || ve(n, e),
          fn(t, e, n),
          n.memoizedState
            ? n.memoizedState.count--
            : n.stateNode && !Mt && ((n = n.stateNode), n.parentNode.removeChild(n)));
        break;
      case 27:
        (Mt || ve(n, e), Hl(n));
        var i = Gt,
          s = Ve;
        (Ti(n.type) && ((Gt = n.stateNode), (Ve = !1)),
          fn(t, e, n),
          By(n.stateNode, n.type, n.memoizedProps),
          (Gt = i),
          (Ve = s));
        break;
      case 5:
        (Mt || ve(n, e), Hl(n));
      case 6:
        if (
          (n.tag === 6 && Hl(n),
          (i = Gt),
          (s = Ve),
          (Gt = null),
          fn(t, e, n),
          (Gt = i),
          (Ve = s),
          Gt !== null)
        )
          if (Ve)
            try {
              ((Gt.nodeType === 9
                ? Gt.body
                : Gt.nodeName === 'HTML'
                  ? Gt.ownerDocument.body
                  : Gt
              ).removeChild(n.stateNode),
                (At = !0));
            } catch (u) {
              Rt(n, e, u);
            }
          else
            try {
              (Gt.removeChild(n.stateNode), (At = !0));
            } catch (u) {
              Rt(n, e, u);
            }
        break;
      case 18:
        Gt !== null &&
          (Ve
            ? ((t = Gt),
              Ty(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              tl(t))
            : Ty(Gt, n.stateNode));
        break;
      case 4:
        ((i = Gt),
          (s = Ve),
          (Gt = n.stateNode.containerInfo),
          (Ve = !0),
          fn(t, e, n),
          (Gt = i),
          (Ve = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (pi(2, n, e), Mt || pi(4, n, e), fn(t, e, n));
        break;
      case 1:
        (Mt ||
          (ve(n, e), (i = n.stateNode), typeof i.componentWillUnmount == 'function' && xp(n, e, i)),
          fn(t, e, n));
        break;
      case 21:
        fn(t, e, n);
        break;
      case 22:
        ((Mt = (i = Mt) || n.memoizedState !== null), fn(t, e, n), (Mt = i));
        break;
      case 30:
        (ve(n, e), fn(t, e, n));
        break;
      case 7:
        (Mt || ve(n, e), fn(t, e, n));
        break;
      default:
        fn(t, e, n);
    }
  }
  function _p(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        tl(t);
      } catch (n) {
        Rt(e, e.return, n);
      }
    }
  }
  function Vp(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        tl(t);
      } catch (n) {
        Rt(e, e.return, n);
      }
  }
  function fb(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new Dp()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new Dp()),
          e
        );
      default:
        throw Error(r(435, t.tag));
    }
  }
  function Nu(t, e) {
    var n = fb(t);
    e.forEach(function (i) {
      if (!n.has(i)) {
        n.add(i);
        var s = wb.bind(null, t, i);
        i.then(s, s);
      }
    });
  }
  function Ce(t, e, n) {
    var i = e.deletions;
    if (i !== null)
      for (var s = 0; s < i.length; s++) {
        var u = i[s],
          f = t,
          y = e,
          T = y;
        t: for (; T !== null;) {
          switch (T.tag) {
            case 27:
              if (Ti(T.type)) {
                ((Gt = T.stateNode), (Ve = !1));
                break t;
              }
              break;
            case 5:
              ((Gt = T.stateNode), (Ve = !1));
              break t;
            case 3:
            case 4:
              ((Gt = T.stateNode.containerInfo), (Ve = !0));
              break t;
          }
          T = T.return;
        }
        if (Gt === null) throw Error(r(160));
        (zp(f, y, u),
          (Gt = null),
          (Ve = !1),
          (f = u.alternate),
          f !== null && (f.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (Up(e, t, n), (e = e.sibling));
  }
  var dn = null;
  function Up(t, e, n) {
    var i = t.alternate,
      s = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && ((i = t.updateQueue), (i = i !== null ? i.events : null), i !== null))
          for (var u = 0; u < i.length; u++) {
            var f = i[u];
            f.ref.impl = f.nextImpl;
          }
        (Ce(e, t, n), Me(t), s & 4 && (pi(3, t, t.return), Ll(3, t), pi(5, t, t.return)));
        break;
      case 1:
        (Ce(e, t, n),
          Me(t),
          s & 512 && (Mt || i === null || ve(i, i.return)),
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
        if (((u = dn), Ce(e, t, n), Me(t), s & 512 && (Mt || i === null || ve(i, i.return)), s & 4))
          if (((s = i !== null ? i.memoizedState : null), (n = t.memoizedState), i === null))
            if (n === null)
              if (t.stateNode === null)
                if (re) t.stateNode = xy(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = u.ownerDocument || u));
                    e: switch (e) {
                      case 'title':
                        ((i = s.getElementsByTagName('title')[0]),
                          (!i ||
                            i[dl] ||
                            i[me] ||
                            i.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            i.hasAttribute('itemprop')) &&
                            ((i = s.createElement(e)),
                            s.head.insertBefore(i, s.querySelector('head > title'))),
                          xe(i, e, n),
                          (i[me] = t),
                          ue(i),
                          (e = i));
                        break t;
                      case 'link':
                        if ((u = Xy('link', 'href', s).get(e + (n.href || '')))) {
                          for (f = 0; f < u.length; f++)
                            if (
                              ((i = u[f]),
                              i.getAttribute('href') ===
                                (n.href == null || n.href === '' ? null : n.href) &&
                                i.getAttribute('rel') === (n.rel == null ? null : n.rel) &&
                                i.getAttribute('title') === (n.title == null ? null : n.title) &&
                                i.getAttribute('crossorigin') ===
                                  (n.crossOrigin == null ? null : n.crossOrigin))
                            ) {
                              u.splice(f, 1);
                              break e;
                            }
                        }
                        ((i = s.createElement(e)), xe(i, e, n), s.head.appendChild(i));
                        break;
                      case 'meta':
                        if ((u = Xy('meta', 'content', s).get(e + (n.content || '')))) {
                          for (f = 0; f < u.length; f++)
                            if (
                              ((i = u[f]),
                              i.getAttribute('content') ===
                                (n.content == null ? null : '' + n.content) &&
                                i.getAttribute('name') === (n.name == null ? null : n.name) &&
                                i.getAttribute('property') ===
                                  (n.property == null ? null : n.property) &&
                                i.getAttribute('http-equiv') ===
                                  (n.httpEquiv == null ? null : n.httpEquiv) &&
                                i.getAttribute('charset') ===
                                  (n.charSet == null ? null : n.charSet))
                            ) {
                              u.splice(f, 1);
                              break e;
                            }
                        }
                        ((i = s.createElement(e)), xe(i, e, n), s.head.appendChild(i));
                        break;
                      default:
                        throw Error(r(468, e));
                    }
                    ((i[me] = t), ue(i), (e = i));
                  }
                  t.stateNode = e;
                }
              else re || nf(u, t.type, t.stateNode);
            else t.stateNode = Gy(u, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = i.stateNode), e === null || Mt || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? re || nf(u, t.type, t.stateNode) : Gy(u, n, t.memoizedProps))
              : n === null && t.stateNode !== null && uc(t, t.memoizedProps, i.memoizedProps);
        break;
      case 27:
        (Ce(e, t, n),
          Me(t),
          s & 512 && (Mt || i === null || ve(i, i.return)),
          i !== null && s & 4 && uc(t, t.memoizedProps, i.memoizedProps));
        break;
      case 5:
        if (
          ((u = Nn),
          (Nn = !1),
          Ce(e, t, n),
          (Nn = u),
          Me(t),
          s & 512 && (Mt || i === null || ve(i, i.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (ga(e, ''), (At = !0));
          } catch (R) {
            Rt(t, t.return, R);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), uc(t, e, i !== null ? i.memoizedProps : e)),
          s & 1024 && (pc = !0));
        break;
      case 6:
        if ((Ce(e, t, n), Me(t), s & 4)) {
          if (t.stateNode === null) throw Error(r(162));
          ((e = t.memoizedProps), (n = t.stateNode));
          try {
            ((n.nodeValue = e), (At = !0));
          } catch (R) {
            Rt(t, t.return, R);
          }
        }
        break;
      case 3:
        if (
          ((At = !1),
          (qu = null),
          (u = dn),
          (dn = Pl(e.containerInfo)),
          Ce(e, t, n),
          (dn = u),
          Me(t),
          s & 4 && i !== null && i.memoizedState.isDehydrated)
        )
          try {
            tl(e.containerInfo);
          } catch (R) {
            Rt(t, t.return, R);
          }
        (pc && ((pc = !1), Bp(t)), (At = !1));
        break;
      case 4:
        ((s = Nn),
          (Nn = re),
          (i = ih()),
          (u = dn),
          (dn = Pl(t.stateNode.containerInfo)),
          Ce(e, t, n),
          Me(t),
          (dn = u),
          At && Yl && (Eu = !0),
          (At = i),
          (Nn = s));
        break;
      case 12:
        (Ce(e, t, n), Me(t));
        break;
      case 31:
        (Ce(e, t, n),
          Me(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Nu(t, e))));
        break;
      case 13:
        (Ce(e, t, n),
          Me(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (i !== null && i.memoizedState !== null) &&
            (Du = Ye()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Nu(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null), (f = i !== null && i.memoizedState !== null));
        var y = re,
          T = Mt,
          M = Nn;
        ((re = y || u),
          (Nn = M || u),
          (Mt = T || f),
          Ce(e, t, n),
          (Mt = T),
          (Nn = M),
          (re = y),
          Me(t),
          s & 8192 &&
            ((e = t.stateNode),
            (e._visibility = u ? e._visibility & -2 : e._visibility | 1),
            !u ||
              i === null ||
              f ||
              re ||
              Mt ||
              ((e = f || Mt),
              (n = re),
              (i = Mt),
              (re = u || re),
              (Mt = e),
              yi(t, 2),
              (re = n),
              (Mt = i)),
            (!u && Nn) || gc(t, u)),
          s & 4 &&
            ((e = t.updateQueue),
            e !== null && ((n = e.retryQueue), n !== null && ((e.retryQueue = null), Nu(t, n)))));
        break;
      case 19:
        (Ce(e, t, n),
          Me(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Nu(t, e))));
        break;
      case 30:
        (s & 512 && (Mt || i === null || ve(i, i.return)),
          (s = ih()),
          (u = Yl),
          (f = (n & 335544064) === n),
          (y = t.memoizedProps),
          (Yl = f && Yn(y.default, y.update) !== 'none'),
          Ce(e, t, n),
          Me(t),
          f && i !== null && At && (t.flags |= 4),
          (Yl = u),
          (At = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (Mt || i === null || ve(i, i.return)),
          i && i.stateNode !== null && (i.stateNode._fragmentFiber = t));
      default:
        (Ce(e, t, n), Me(t));
    }
  }
  function Me(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var n, i = t.return; i !== null;) {
          if (Sp(i)) {
            n = i;
            break;
          }
          i = i.return;
        }
        i = null;
        for (var s = t.return; s !== null;) {
          if (lc(s)) {
            var u = s.stateNode;
            i === null ? (i = [u]) : i.push(u);
          }
          if (ac(s)) break;
          s = s.return;
        }
        var f = i;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var y = n.stateNode,
              T = oc(t);
            bu(t, T, y, f);
            break;
          case 5:
            var M = n.stateNode;
            n.flags & 32 && (ga(M, ''), (n.flags &= -33));
            var R = oc(t);
            bu(t, R, M, f);
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo,
              N = oc(t);
            rc(t, N, B, f);
            break;
          default:
            throw Error(r(161));
        }
      } catch (O) {
        Rt(t, t.return, O);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function Bp(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (Bp(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (Ia = !0), e.reset(), (Ia = !1)),
          (t = t.sibling));
      }
  }
  function Ua(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (Lp(e, t), (e = e.sibling));
    else Mp(e);
  }
  function Lp(t, e) {
    var n = t.alternate;
    if (n === null) cc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((yc = Cn = !1), Ep(), Ua(e, t), !Cn && !Eu)) {
            if (((t = En), t !== null))
              for (var i = 0; i < t.length; i += 3) {
                n = t[i];
                var s = t[i + 1];
                (Ay(n, t[i + 2]),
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
              (yc = !0));
          }
          En = null;
          break;
        case 5:
          Ua(e, t);
          break;
        case 4:
          ((i = Cn), (Cn = !1), Ua(e, t), Cn && (Eu = !0), (Cn = i));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? cc(t, !1) : Ua(e, t));
          break;
        case 30:
          ((i = Cn), (s = Ep()), (Cn = !1), Ua(e, t), Cn && (t.flags |= 4));
          var u = t.memoizedProps,
            f = t.stateNode;
          ((e = Hn(u, f)), (f = Hn(n.memoizedProps, f)));
          var y = Yn(u.default, u.update);
          (y === 'none'
            ? (e = !1)
            : ((u = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (_e = 0),
              (e = mc(t, n, e, f, y, u, !0)),
              _e !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (Xa(t, t.memoizedProps.onUpdate), (En = s))
              : s !== null && (s.push.apply(s, En), (En = s)),
            (Cn = (t.flags & 32) !== 0 ? !0 : i));
          break;
        default:
          Ua(e, t);
      }
  }
  function Mn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (jp(t, e.alternate, e), (e = e.sibling));
  }
  function yi(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        i = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (pi(4, n, n.return), yi(n, i));
          break;
        case 1:
          ve(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && xp(n, n.return, s), yi(n, i));
          break;
        case 27:
          (i & 2) !== 0 && By(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (ve(n, n.return), (n.tag !== 5 && n.tag !== 27) || Hl(n), yi(n, i));
          break;
        case 6:
          Hl(n);
          break;
        case 26:
          (ve(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || Mt || s.parentNode.removeChild(s),
            yi(n, i));
          break;
        case 22:
          n.memoizedState === null && yi(n, i);
          break;
        case 30:
          (ve(n, n.return), yi(n, i));
          break;
        case 7:
          ve(n, n.return);
        default:
          yi(n, i);
      }
      t = t.sibling;
    }
  }
  function hn(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null;) {
      var i = e.alternate,
        s = t,
        u = e,
        f = u.flags,
        y = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          (hn(s, u, n), Ll(4, u));
          break;
        case 1:
          if ((hn(s, u, n), (i = u), (s = i.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (R) {
              Rt(i, i.return, R);
            }
          if (((i = u), (s = i.updateQueue), s !== null)) {
            var T = i.stateNode;
            try {
              var M = s.shared.hiddenCallbacks;
              if (M !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < M.length; s++) sm(M[s], T);
            } catch (R) {
              Rt(i, i.return, R);
            }
          }
          (y && f & 64 && vp(u), wn(u, u.return));
          break;
        case 27:
          (n & 2) !== 0 && Tp(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || bp(u),
            hn(s, u, n),
            y && i === null && f & 4 && sc(u),
            wn(u, u.return));
          break;
        case 6:
          bp(u);
          break;
        case 26:
          ((T = u.stateNode),
            u.memoizedState !== null || T === null || re || nf(Pl(T.ownerDocument), u.type, T),
            hn(s, u, n),
            y && i === null && f & 4 && sc(u),
            wn(u, u.return));
          break;
        case 12:
          hn(s, u, n);
          break;
        case 31:
          (hn(s, u, n), y && f & 4 && _p(s, u));
          break;
        case 13:
          (hn(s, u, n), y && f & 4 && Vp(s, u));
          break;
        case 22:
          (u.memoizedState === null && hn(s, u, n), wn(u, u.return));
          break;
        case 30:
          (hn(s, u, n), wn(u, u.return));
          break;
        case 7:
          wn(u, u.return);
        default:
          hn(s, u, n);
      }
      e = e.sibling;
    }
  }
  function xc(t, e) {
    var n = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (n = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== n && (t != null && t.refCount++, n != null && Al(n)));
  }
  function bc(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && Al(t)));
  }
  function ln(t, e, n, i) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (Hp(t, e, n, i), (e = e.sibling));
    else s && Cp(e);
  }
  function Hp(t, e, n, i) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && wu(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (ln(t, e, n, i), u & 2048 && Ll(9, e));
        break;
      case 1:
        ln(t, e, n, i);
        break;
      case 3:
        (ln(t, e, n, i),
          s &&
            yc &&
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
            e !== u && (e.refCount++, u != null && Al(u))));
        break;
      case 12:
        if (u & 2048) {
          (ln(t, e, n, i), (u = e.stateNode));
          try {
            var f = e.memoizedProps,
              y = f.id,
              T = f.onPostCommit;
            typeof T == 'function' &&
              T(y, e.alternate === null ? 'mount' : 'update', u.passiveEffectDuration, -0);
          } catch (M) {
            Rt(e, e.return, M);
          }
        } else ln(t, e, n, i);
        break;
      case 31:
        ln(t, e, n, i);
        break;
      case 13:
        ln(t, e, n, i);
        break;
      case 23:
        break;
      case 22:
        ((f = e.stateNode),
          (y = e.alternate),
          e.memoizedState !== null
            ? (s && y !== null && y.memoizedState === null && wu(y),
              f._visibility & 2 ? ln(t, e, n, i) : ql(t, e))
            : (s && y !== null && y.memoizedState !== null && wu(e),
              f._visibility & 2
                ? ln(t, e, n, i)
                : ((f._visibility |= 2), Ba(t, e, n, i, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && xc(y, e));
        break;
      case 24:
        (ln(t, e, n, i), u & 2048 && bc(e.alternate, e));
        break;
      case 30:
        (s && ((u = e.alternate), u !== null && (An(u.child, !0), An(e.child, !0))),
          ln(t, e, n, i));
        break;
      default:
        ln(t, e, n, i);
    }
  }
  function Ba(t, e, n, i, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var u = t,
        f = e,
        y = n,
        T = i,
        M = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          (Ba(u, f, y, T, s), Ll(8, f));
          break;
        case 23:
          break;
        case 22:
          var R = f.stateNode;
          (f.memoizedState !== null
            ? R._visibility & 2
              ? Ba(u, f, y, T, s)
              : ql(u, f)
            : ((R._visibility |= 2), Ba(u, f, y, T, s)),
            s && M & 2048 && xc(f.alternate, f));
          break;
        case 24:
          (Ba(u, f, y, T, s), s && M & 2048 && bc(f.alternate, f));
          break;
        default:
          Ba(u, f, y, T, s);
      }
      e = e.sibling;
    }
  }
  function ql(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          i = e,
          s = i.flags;
        switch (i.tag) {
          case 22:
            (ql(n, i), s & 2048 && xc(i.alternate, i));
            break;
          case 24:
            (ql(n, i), s & 2048 && bc(i.alternate, i));
            break;
          default:
            ql(n, i);
        }
        e = e.sibling;
      }
  }
  var $i = 8192;
  function Wi(t, e, n) {
    if (t.subtreeFlags & $i) for (t = t.child; t !== null;) (Yp(t, e, n), (t = t.sibling));
  }
  function Yp(t, e, n) {
    switch (t.tag) {
      case 26:
        (Wi(t, e, n),
          t.flags & $i &&
            (t.memoizedState !== null
              ? gS(n, dn, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && ky(n, t))));
        break;
      case 5:
        (Wi(t, e, n), t.flags & $i && ((t = t.stateNode), (e & 335544128) === e && ky(n, t)));
        break;
      case 3:
      case 4:
        var i = dn;
        ((dn = Pl(t.stateNode.containerInfo)), Wi(t, e, n), (dn = i));
        break;
      case 22:
        t.memoizedState === null &&
          ((i = t.alternate),
          i !== null && i.memoizedState !== null
            ? ((i = $i), ($i = 16777216), Wi(t, e, n), ($i = i))
            : Wi(t, e, n));
        break;
      case 30:
        if ((t.flags & $i) !== 0 && ((i = t.memoizedProps.name), i != null && i !== 'auto')) {
          var s = t.stateNode;
          ((s.paired = null), Ke === null && (Ke = new Map()), Ke.set(i, s));
        }
        Wi(t, e, n);
        break;
      default:
        Wi(t, e, n);
    }
  }
  function qp(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function Gl(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var i = e[n];
          ((ce = i), Xp(i, t));
        }
      qp(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (Gp(t), (t = t.sibling));
  }
  function Gp(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Gl(t), t.flags & 2048 && pi(9, t, t.return));
        break;
      case 3:
        Gl(t);
        break;
      case 12:
        Gl(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), Cu(t))
          : Gl(t);
        break;
      default:
        Gl(t);
    }
  }
  function Cu(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var i = e[n];
          ((ce = i), Xp(i, t));
        }
      qp(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (pi(8, e, e.return), Cu(e));
          break;
        case 22:
          ((n = e.stateNode), n._visibility & 2 && ((n._visibility &= -3), Cu(e)));
          break;
        default:
          Cu(e);
      }
      t = t.sibling;
    }
  }
  function Xp(t, e) {
    for (; ce !== null;) {
      var n = ce;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          pi(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var i = n.memoizedState.cachePool.pool;
            i != null && i.refCount++;
          }
          break;
        case 24:
          Al(n.memoizedState.cache);
      }
      if (((i = n.child), i !== null)) ((i.return = n), (ce = i));
      else
        t: for (n = t; ce !== null;) {
          i = ce;
          var s = i.sibling,
            u = i.return;
          if ((Rp(i), i === n)) {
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
  var db = {
      getCacheForType: function (t) {
        var e = pe($t),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return pe($t).controller.signal;
      },
    },
    hb = typeof WeakMap == 'function' ? WeakMap : Map,
    Nt = 0,
    Lt = null,
    vt = null,
    St = 0,
    Ot = 0,
    ke = null,
    gi = !1,
    La = !1,
    Sc = !1,
    Pn = 0,
    Zt = 0,
    vi = 0,
    Ii = 0,
    Mu = 0,
    Je = 0,
    Ha = 0,
    Xl = null,
    Ue = null,
    Tc = !1,
    Du = 0,
    Qp = 0,
    ju = 1 / 0,
    Ou = null,
    xi = null,
    Xt = 0,
    mn = null,
    ta = null,
    Dn = 0,
    wc = 0,
    Ec = null,
    Zp = null,
    Ya = null,
    qa = null,
    Ga = null,
    Ql = 0,
    Ru = null;
  function Pe() {
    return (Nt & 2) !== 0 && St !== 0 ? St & -St : tt.T !== null ? _c() : Jd();
  }
  function Kp() {
    if (Je === 0)
      if ((St & 536870912) === 0 || pt) {
        var t = Ns;
        ((Ns <<= 1), (Ns & 3932160) === 0 && (Ns = 262144), (Je = t));
      } else Je = 536870912;
    return ((t = ye.current), t !== null && (t.flags |= 32), Je);
  }
  function Xa(t, e) {
    if (e != null) {
      var n = t.stateNode,
        i = n.ref;
      (i === null && (i = n.ref = Ny(Hn(t.memoizedProps, n))),
        qa === null && (qa = []),
        qa.push(e.bind(null, i)));
    }
  }
  function Be(t, e, n) {
    (((t === Lt && (Ot === 2 || Ot === 9)) || t.cancelPendingCommit !== null) &&
      (Qa(t, 0), bi(t, St, Je, !1)),
      fl(t, n),
      ((Nt & 2) === 0 || t !== Lt) &&
        (t === Lt && ((Nt & 2) === 0 && (Ii |= n), Zt === 4 && bi(t, St, Je, !1)), jn(t)));
  }
  function kp(t, e, n) {
    if ((Nt & 6) !== 0) throw Error(r(327));
    var i = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || cl(t, e),
      s = i ? yb(t, e) : Nc(t, e, !0),
      u = i;
    do {
      if (s === 0) {
        La && !i && bi(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), u && !mb(n))) {
          ((s = Nc(t, e, !1)), (u = !1));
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
              s = Xl;
              var T = y.current.memoizedState.isDehydrated;
              if ((T && (Qa(y, f).flags |= 256), (f = Nc(y, f, !1)), f !== 2 && f !== 6)) {
                if (Sc && !T) {
                  ((y.errorRecoveryDisabledLanes |= u), (Ii |= u), (s = 4));
                  break t;
                }
                ((u = Ue), (Ue = s), u !== null && (Ue === null ? (Ue = u) : Ue.push.apply(Ue, u)));
              }
              s = f;
            }
            if (((u = !1), s !== 2)) continue;
          }
        }
        if (s === 1) {
          (Qa(t, 0), bi(t, e, 0, !0));
          break;
        }
        t: {
          switch (((i = t), (u = s), u)) {
            case 0:
            case 1:
              throw Error(r(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e) break;
            case 6:
              bi(i, e, Je, !gi);
              break t;
            case 2:
              Ue = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((e & 62914560) === e && ((s = Du + 300 - Ye()), 10 < s)) {
            if ((bi(i, e, Je, !gi), Ms(i, 0, !0) !== 0)) break t;
            ((Dn = e),
              (i.timeoutHandle = Zc(
                Jp.bind(null, i, n, Ue, Ou, Tc, e, Je, Ii, Ha, gi, u, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          Jp(i, n, Ue, Ou, Tc, e, Je, Ii, Ha, gi, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    jn(t);
  }
  function Jp(t, e, n, i, s, u, f, y, T, M, R, B, N, O) {
    t.timeoutHandle = -1;
    var K = e.subtreeFlags,
      W = (u & 335544064) === u;
    if (
      ((B = null),
      (W || K & 8192 || (K & 16785408) === 16785408) &&
        ((B = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: bn,
        }),
        (Ke = null),
        Yp(e, u, B),
        W &&
          ((K = B),
          (W = t.containerInfo),
          (W = (W.nodeType === 9 ? W : W.ownerDocument).__reactViewTransition),
          W != null &&
            (K.count++,
            (K.waitingForViewTransition = !0),
            (K = Wl.bind(K)),
            W.finished.then(K, K))),
        (K = (u & 62914560) === u ? Du - Ye() : (u & 4194048) === u ? Qp - Ye() : 0),
        (K = vS(B, K)),
        K !== null))
    ) {
      ((Dn = u),
        (t.cancelPendingCommit = K(ny.bind(null, t, e, u, n, i, s, f, y, T, M, R, B, null, N, O))),
        bi(t, u, f, !M));
      return;
    }
    ny(t, e, u, n, i, s, f, y, T, M, R, B);
  }
  function mb(t) {
    for (var e = t; ;) {
      var n = e.tag;
      if (
        (n === 0 || n === 11 || n === 15) &&
        e.flags & 16384 &&
        ((n = e.updateQueue), n !== null && ((n = n.stores), n !== null))
      )
        for (var i = 0; i < n.length; i++) {
          var s = n[i],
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
  function bi(t, e, n, i) {
    ((e = Xd(t, e)),
      (e &= ~Mu),
      (e &= ~Ii),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      i && (t.warmLanes |= e),
      (i = t.expirationTimes));
    for (var s = e; 0 < s;) {
      var u = 31 - Ge(s),
        f = 1 << u;
      ((i[u] = -1), (s &= ~f));
    }
    n !== 0 && Zd(t, n, e);
  }
  function zu() {
    return (Nt & 6) === 0 ? (Zl(0), !1) : !0;
  }
  function Ac() {
    if (vt !== null) {
      if (Ot === 0) var t = vt.return;
      else ((t = vt), (Xn = qi = null), zr(t), (ja = null), (Ml = 0), (t = vt));
      for (; t !== null;) (gp(t.alternate, t), (t = t.return));
      vt = null;
    }
  }
  function Qa(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), Lb(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (Dn = 0),
      Ac(),
      (Lt = t),
      (vt = n = qn(t.current, null)),
      (St = e),
      (Ot = 0),
      (ke = null),
      (gi = !1),
      (La = cl(t, e)),
      (Sc = !1),
      (Ha = Je = Mu = Ii = vi = Zt = 0),
      (Ue = Xl = null),
      (Tc = !1),
      (Pn = Xd(t, e)),
      qs(),
      n
    );
  }
  function Pp(t, e) {
    ((ft = null),
      (tt.H = du),
      e === Da || e === Ws
        ? ((e = nm()), (Ot = 3))
        : e === br
          ? ((e = nm()), (Ot = 4))
          : (Ot =
              e === Jr
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      (ke = e),
      vt === null && ((Zt = 1), hu(t, tn(e, t.current))));
  }
  function Fp() {
    var t = ye.current;
    return t === null
      ? !0
      : (St & 4194048) === St
        ? we === null
        : (St & 62914560) === St || (St & 536870912) !== 0
          ? t === we
          : !1;
  }
  function $p() {
    var t = tt.H;
    return ((tt.H = du), t === null ? du : t);
  }
  function Wp() {
    var t = tt.A;
    return ((tt.A = db), t);
  }
  function _u() {
    ((Zt = 4),
      gi || ((St & 4194048) !== St && ye.current !== null) || (La = !0),
      ((vi & 134217727) === 0 && (Ii & 134217727) === 0) || Lt === null || bi(Lt, St, Je, !1));
  }
  function Nc(t, e, n) {
    var i = Nt;
    Nt |= 2;
    var s = $p(),
      u = Wp();
    ((Lt !== t || St !== e) && ((Ou = null), Qa(t, e)), (e = !1));
    var f = Zt;
    t: do
      try {
        if (Ot !== 0 && vt !== null) {
          var y = vt,
            T = ke;
          switch (Ot) {
            case 8:
              (Ac(), (f = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              ye.current === null && (e = !0);
              var M = Ot;
              if (((Ot = 0), (ke = null), Za(t, y, T, M), n && La)) {
                f = 0;
                break t;
              }
              break;
            default:
              ((M = Ot), (Ot = 0), (ke = null), Za(t, y, T, M));
          }
        }
        (pb(), (f = Zt));
        break;
      } catch (R) {
        Pp(t, R);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Xn = qi = null),
      (Nt = i),
      (tt.H = s),
      (tt.A = u),
      vt === null && ((Lt = null), (St = 0), qs()),
      f
    );
  }
  function pb() {
    for (; vt !== null;) Ip(vt);
  }
  function yb(t, e) {
    var n = Nt;
    Nt |= 2;
    var i = $p(),
      s = Wp();
    Lt !== t || St !== e ? ((Ou = null), (ju = Ye() + 500), Qa(t, e)) : (La = cl(t, e));
    t: do
      try {
        if (Ot !== 0 && vt !== null) {
          e = vt;
          var u = ke;
          e: switch (Ot) {
            case 1:
              ((Ot = 0), (ke = null), Za(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (tm(u)) {
                ((Ot = 0), (ke = null), ty(e));
                break;
              }
              ((e = function () {
                ((Ot !== 2 && Ot !== 9) || Lt !== t || (Ot = 7), jn(t));
              }),
                u.then(e, e));
              break t;
            case 3:
              Ot = 7;
              break t;
            case 4:
              Ot = 5;
              break t;
            case 7:
              tm(u) ? ((Ot = 0), (ke = null), ty(e)) : ((Ot = 0), (ke = null), Za(t, e, u, 7));
              break;
            case 5:
              var f = null;
              switch (vt.tag) {
                case 26:
                  f = vt.memoizedState;
                case 5:
                case 27:
                  var y = vt;
                  if (f ? Zy(f) : y.stateNode.complete) {
                    ((Ot = 0), (ke = null));
                    var T = y.sibling;
                    if (T !== null) vt = T;
                    else {
                      var M = y.return;
                      M !== null ? ((vt = M), Vu(M)) : (vt = null);
                    }
                    break e;
                  }
              }
              ((Ot = 0), (ke = null), Za(t, e, u, 5));
              break;
            case 6:
              ((Ot = 0), (ke = null), Za(t, e, u, 6));
              break;
            case 8:
              (Ac(), (Zt = 6));
              break t;
            default:
              throw Error(r(462));
          }
        }
        gb();
        break;
      } catch (R) {
        Pp(t, R);
      }
    while (!0);
    return (
      (Xn = qi = null),
      (tt.H = i),
      (tt.A = s),
      (Nt = n),
      vt !== null ? 0 : ((Lt = null), (St = 0), qs(), Zt)
    );
  }
  function gb() {
    for (; vt !== null && !_1();) Ip(vt);
  }
  function Ip(t) {
    var e = pp(t.alternate, t, Pn);
    ((t.memoizedProps = t.pendingProps), e === null ? Vu(t) : (vt = e));
  }
  function ty(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = op(n, e, e.pendingProps, e.type, void 0, St);
        break;
      case 11:
        e = op(n, e, e.pendingProps, e.type.render, e.ref, St);
        break;
      case 5:
        zr(e);
        var i = e;
        i === oe &&
          (pt
            ? (ks(i), i.tag === 5 && i.stateNode != null && (Ht = i.stateNode))
            : (ks(i), (pt = !0)));
      default:
        (gp(n, e), (e = vt = Xh(e, Pn)), (e = pp(n, e, Pn)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? Vu(t) : (vt = e));
  }
  function Za(t, e, n, i) {
    ((Xn = qi = null), zr(e), (ja = null), (Ml = 0));
    var s = e.return;
    try {
      if (ab(t, s, e, n, St)) {
        ((Zt = 1), hu(t, tn(n, t.current)), (vt = null));
        return;
      }
    } catch (u) {
      if (s !== null) throw ((vt = s), u);
      ((Zt = 1), hu(t, tn(n, t.current)), (vt = null));
      return;
    }
    e.flags & 32768
      ? (pt || i === 1
          ? (t = !0)
          : La || (St & 536870912) !== 0
            ? (t = !1)
            : ((gi = t = !0),
              (i === 2 || i === 9 || i === 3 || i === 6) &&
                ((i = ye.current), i !== null && i.tag === 13 && (i.flags |= 16384))),
        ey(e, t))
      : Vu(e);
  }
  function Vu(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        ey(e, gi);
        return;
      }
      t = e.return;
      var n = ob(e.alternate, e, Pn);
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
  function ey(t, e) {
    do {
      var n = rb(t.alternate, t);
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
  function ny(t, e, n, i, s, u, f, y, T, M, R, B) {
    t.cancelPendingCommit = null;
    do Uu();
    while (Xt !== 0);
    if ((Nt & 6) !== 0) throw Error(r(327));
    if (e !== null) {
      if (e === t.current) throw Error(r(177));
      (t === Lt && ((vt = Lt = null), (St = 0)),
        (ta = e),
        (mn = t),
        (Dn = n),
        (Ec = s),
        (Zp = i),
        vb(t, e, n, f, y, T, B));
    }
  }
  function vb(t, e, n, i, s, u, f) {
    var y = e.lanes | e.childLanes;
    if (
      ((wc = y),
      (y |= ur),
      Q1(t, n, y, i, s, u),
      (qa = null),
      (n & 335544064) === n ? ((Ga = Kx(t)), (i = 10262)) : ((Ga = null), (i = 10256)),
      (e.subtreeFlags & i) !== 0 || (e.flags & i) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          Eb(Es, function () {
            return (jc(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (Su = !1),
      (i = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || i)
    ) {
      ((i = tt.T), (tt.T = null), (s = ut.p), (ut.p = 2), (u = Nt), (Nt |= 4));
      try {
        cb(t, e, n);
      } finally {
        ((Nt = u), (ut.p = s), (tt.T = i));
      }
    }
    ((Xt = 1), Su ? (Ya = Qb(f, t.containerInfo, Ga, Cc, Mc, bb, Dc, jc, xb)) : (Cc(), Mc(), Dc()));
  }
  function xb(t) {
    if (Xt !== 0) {
      var e = mn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function bb() {
    Xt === 3 && ((Xt = 0), Lp(ta, mn), (Xt = 4));
  }
  function Cc() {
    if (Xt === 1) {
      Xt = 0;
      var t = mn,
        e = ta,
        n = Dn,
        i = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || i) {
        ((i = tt.T), (tt.T = null));
        var s = ut.p;
        ut.p = 2;
        var u = Nt;
        Nt |= 4;
        try {
          ((Yl = Eu = !1), Up(e, t, n), (n = Gc));
          var f = zh(t.containerInfo),
            y = n.focusedElem,
            T = n.selectionRange;
          if (f !== y && y && y.ownerDocument && Rh(y.ownerDocument.documentElement, y)) {
            if (T !== null && nr(y)) {
              var M = T.start,
                R = T.end;
              if ((R === void 0 && (R = M), 'selectionStart' in y))
                ((y.selectionStart = M), (y.selectionEnd = Math.min(R, y.value.length)));
              else {
                var B = y.ownerDocument || document,
                  N = (B && B.defaultView) || window;
                if (N.getSelection) {
                  var O = N.getSelection(),
                    K = y.textContent.length,
                    W = Math.min(T.start, K),
                    dt = T.end === void 0 ? W : Math.min(T.end, K);
                  !O.extend && W > dt && ((f = dt), (dt = W), (W = f));
                  var C = Oh(y, W),
                    w = Oh(y, dt);
                  if (
                    C &&
                    w &&
                    (O.rangeCount !== 1 ||
                      O.anchorNode !== C.node ||
                      O.anchorOffset !== C.offset ||
                      O.focusNode !== w.node ||
                      O.focusOffset !== w.offset)
                  ) {
                    var j = B.createRange();
                    (j.setStart(C.node, C.offset),
                      O.removeAllRanges(),
                      W > dt
                        ? (O.addRange(j), O.extend(w.node, w.offset))
                        : (j.setEnd(w.node, w.offset), O.addRange(j)));
                  }
                }
              }
            }
            for (B = [], O = y; (O = O.parentNode);)
              O.nodeType === 1 && B.push({ element: O, left: O.scrollLeft, top: O.scrollTop });
            for (typeof y.focus == 'function' && y.focus(), y = 0; y < B.length; y++) {
              var U = B[y];
              ((U.element.scrollLeft = U.left), (U.element.scrollTop = U.top));
            }
          }
          ((Ia = !!qc), (Gc = qc = null));
        } finally {
          ((Nt = u), (ut.p = s), (tt.T = i));
        }
      }
      ((t.current = e), (Xt = 2));
    }
  }
  function Mc() {
    if (Xt === 2) {
      Xt = 0;
      var t = mn,
        e = ta,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = tt.T), (tt.T = null));
        var i = ut.p;
        ut.p = 2;
        var s = Nt;
        Nt |= 4;
        try {
          jp(t, e.alternate, e);
        } finally {
          ((Nt = s), (ut.p = i), (tt.T = n));
        }
      }
      Xt = 3;
    }
  }
  function Dc() {
    if (Xt === 4 || Xt === 3) {
      Xt = 0;
      var t = Ya;
      ((Ya = null), V1());
      var e = mn,
        n = ta,
        i = Dn,
        s = Zp,
        u = (i & 335544064) === i ? 10262 : 10256;
      if (
        ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0
          ? (Xt = 5)
          : ((Xt = 0), (ta = mn = null), iy(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (xi = null),
        Lo(i),
        (n = n.stateNode),
        qe && typeof qe.onCommitFiberRoot == 'function')
      )
        try {
          qe.onCommitFiberRoot(rl, n, void 0, (n.current.flags & 128) === 128);
        } catch {}
      if (s !== null) {
        ((n = tt.T), (u = ut.p), (ut.p = 2), (tt.T = null));
        try {
          for (var f = e.onRecoverableError, y = 0; y < s.length; y++) {
            var T = s[y];
            f(T.value, { componentStack: T.stack });
          }
        } finally {
          ((tt.T = n), (ut.p = u));
        }
      }
      if (
        ((s = qa),
        (f = Ga),
        (Ga = null),
        s !== null && ((qa = null), f === null && (f = []), t !== null))
      )
        for (T = 0; T < s.length; T++) ((n = (0, s[T])(f)), n !== void 0 && t.finished.finally(n));
      ((Dn & 3) !== 0 && Uu(),
        jn(e),
        (u = e.pendingLanes),
        (i & 261930) !== 0 && (u & 42) !== 0
          ? e === Ru
            ? Ql++
            : ((Ql = 0), (Ru = e))
          : ((Ql = 0), (Ru = null)),
        Zl(0));
    }
  }
  function iy(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), Al(e)));
  }
  function Uu() {
    return (Ya !== null && (Ya.skipTransition(), (Ya = null)), Cc(), Mc(), Dc(), jc());
  }
  function jc() {
    if (Xt !== 5) return !1;
    var t = mn,
      e = wc;
    wc = 0;
    var n = Lo(Dn),
      i = tt.T,
      s = ut.p;
    try {
      ((ut.p = 32 > n ? 32 : n), (tt.T = null), (n = Ec), (Ec = null));
      var u = mn,
        f = Dn;
      if (((Xt = 0), (ta = mn = null), (Dn = 0), (Nt & 6) !== 0)) throw Error(r(331));
      var y = Nt;
      if (
        ((Nt |= 4),
        Gp(u.current),
        Hp(u, u.current, f, n),
        (Nt = y),
        Zl(0, !1),
        qe && typeof qe.onPostCommitFiberRoot == 'function')
      )
        try {
          qe.onPostCommitFiberRoot(rl, u);
        } catch {}
      return !0;
    } finally {
      ((ut.p = s), (tt.T = i), iy(t, e));
    }
  }
  function ay(t, e, n) {
    ((e = tn(n, e)),
      (e = kr(t.stateNode, e, 2)),
      (t = fi(t, e, 2)),
      t !== null && (fl(t, 2), jn(t)));
  }
  function Rt(t, e, n) {
    if (t.tag === 3) ay(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          ay(e, t, n);
          break;
        } else if (e.tag === 1) {
          var i = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof i.componentDidCatch == 'function' && (xi === null || !xi.has(i)))
          ) {
            ((t = tn(n, t)),
              (n = tp(2)),
              (i = fi(e, n, 2)),
              i !== null && (ep(n, i, e, t), fl(i, 2), jn(i)));
            break;
          }
        }
        e = e.return;
      }
  }
  function Oc(t, e, n) {
    var i = t.pingCache;
    if (i === null) {
      i = t.pingCache = new hb();
      var s = new Set();
      i.set(e, s);
    } else ((s = i.get(e)), s === void 0 && ((s = new Set()), i.set(e, s)));
    s.has(n) || ((Sc = !0), s.add(n), (t = Sb.bind(null, t, e, n)), e.then(t, t));
  }
  function Sb(t, e, n) {
    var i = t.pingCache;
    (i !== null && i.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Lt === t &&
        (St & n) === n &&
        ((Zt === 4 || (Zt === 3 && (St & 62914560) === St && 300 > Ye() - Du)) && (Nt & 2) === 0
          ? Qa(t, 0)
          : (Mu |= n),
        Ha === St && (Ha = 0)),
      jn(t));
  }
  function ly(t, e) {
    (e === 0 && (e = Qd()), (t = Li(t, e)), t !== null && (fl(t, e), jn(t)));
  }
  function Tb(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), ly(t, n));
  }
  function wb(t, e) {
    var n = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var i = t.stateNode,
          s = t.memoizedState;
        s !== null && (n = s.retryLane);
        break;
      case 19:
        i = t.stateNode;
        break;
      case 22:
        i = t.stateNode._retryCache;
        break;
      default:
        throw Error(r(314));
    }
    (i !== null && i.delete(e), ly(t, n));
  }
  function Eb(t, e) {
    return _o(t, e);
  }
  var Ka = null,
    ka = null,
    Rc = !1,
    Bu = !1,
    zc = !1,
    Si = 0;
  function jn(t) {
    (t !== ka && t.next === null && (ka === null ? (Ka = ka = t) : (ka = ka.next = t)),
      (Bu = !0),
      Rc || ((Rc = !0), Nb()));
  }
  function Zl(t, e) {
    if (!zc && Bu) {
      zc = !0;
      do
        for (var n = !1, i = Ka; i !== null;) {
          if (t !== 0) {
            var s = i.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var f = i.suspendedLanes,
                y = i.pingedLanes;
              ((u = (1 << (31 - Ge(42 | t) + 1)) - 1),
                (u &= s & ~(f & ~y)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((n = !0), ry(i, u));
          } else
            ((u = St),
              (u = Ms(
                i,
                i === Lt ? u : 0,
                i.cancelPendingCommit !== null || i.timeoutHandle !== -1
              )),
              (u & 3) === 0 || cl(i, u) || ((n = !0), ry(i, u)));
          i = i.next;
        }
      while (n);
      zc = !1;
    }
  }
  function Ab() {
    sy();
  }
  function sy() {
    Bu = Rc = !1;
    var t = 0;
    Si !== 0 && Bb() && (t = Si);
    for (var e = Ye(), n = null, i = Ka; i !== null;) {
      var s = i.next,
        u = uy(i, e);
      (u === 0
        ? ((i.next = null), n === null ? (Ka = s) : (n.next = s), s === null && (ka = n))
        : ((n = i), (t !== 0 || (u & 3) !== 0) && (Bu = !0)),
        (i = s));
    }
    ((Xt !== 0 && Xt !== 5) || Zl(t), Si !== 0 && (Si = 0));
  }
  function uy(t, e) {
    for (
      var n = t.suspendedLanes,
        i = t.pingedLanes,
        s = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var f = 31 - Ge(u),
        y = 1 << f,
        T = s[f];
      (T === -1
        ? ((y & n) === 0 || (y & i) !== 0) && (s[f] = X1(y, e))
        : T <= e && (t.expiredLanes |= y),
        (u &= ~y));
    }
    if (
      ((e = Lt),
      (n = St),
      (n = Ms(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (i = t.callbackNode),
      n === 0 || (t === e && (Ot === 2 || Ot === 9)) || t.cancelPendingCommit !== null)
    )
      return (i !== null && i !== null && Vo(i), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || cl(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((i !== null && Vo(i), Lo(n))) {
        case 2:
        case 8:
          n = qd;
          break;
        case 32:
          n = Es;
          break;
        case 268435456:
          n = Gd;
          break;
        default:
          n = Es;
      }
      return (
        (i = oy.bind(null, t)),
        (n = _o(n, i)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      i !== null && i !== null && Vo(i),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function oy(t, e) {
    if (Xt !== 0 && Xt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (Uu() && t.callbackNode !== n) return null;
    var i = St;
    return (
      (i = Ms(t, t === Lt ? i : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      i === 0
        ? null
        : (kp(t, i, e),
          uy(t, Ye()),
          t.callbackNode != null && t.callbackNode === n ? oy.bind(null, t) : null)
    );
  }
  function ry(t, e) {
    if (Uu()) return null;
    kp(t, e, !0);
  }
  function Nb() {
    Hb(function () {
      (Nt & 6) !== 0 ? _o(Yd, Ab) : sy();
    });
  }
  function _c() {
    if (Si === 0) {
      var t = Qi;
      (t === 0 && ((t = As), (As <<= 1), (As & 261888) === 0 && (As = 256)), (Si = t));
    }
    return Si;
  }
  function cy(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : zs(t);
  }
  function Cb(t, e, n, i, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var u = cy((s[Re] || null).action),
        f = i.submitter;
      f &&
        ((e = (e = f[Re] || null) ? cy(e.formAction) : f.getAttribute('formAction')),
        e !== null && ((u = e), (f = null)));
      var y = new Bs('action', 'action', null, i, s);
      t.push({
        event: y,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (i.defaultPrevented) {
                if (Si !== 0) {
                  var T = new FormData(s, f);
                  Gr(n, { pending: !0, data: T, method: s.method, action: u }, null, T);
                }
              } else
                typeof u == 'function' &&
                  (y.preventDefault(),
                  (T = new FormData(s, f)),
                  Gr(n, { pending: !0, data: T, method: s.method, action: u }, u, T));
            },
            currentTarget: s,
          },
        ],
      });
    }
  }
  for (var Vc = 0; Vc < sr.length; Vc++) {
    var Uc = sr[Vc],
      Mb = Uc.toLowerCase(),
      Db = Uc[0].toUpperCase() + Uc.slice(1);
    cn(Mb, 'on' + Db);
  }
  (cn(Uh, 'onAnimationEnd'),
    cn(Bh, 'onAnimationIteration'),
    cn(Lh, 'onAnimationStart'),
    cn('dblclick', 'onDoubleClick'),
    cn('focusin', 'onFocus'),
    cn('focusout', 'onBlur'),
    cn(Lx, 'onTransitionRun'),
    cn(Hx, 'onTransitionStart'),
    cn(Yx, 'onTransitionCancel'),
    cn(Hh, 'onTransitionEnd'),
    pa('onMouseEnter', ['mouseout', 'mouseover']),
    pa('onMouseLeave', ['mouseout', 'mouseover']),
    pa('onPointerEnter', ['pointerout', 'pointerover']),
    pa('onPointerLeave', ['pointerout', 'pointerover']),
    Vi('onChange', 'change click focusin focusout input keydown keyup selectionchange'.split(' ')),
    Vi(
      'onSelect',
      'focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange'.split(
        ' '
      )
    ),
    Vi('onBeforeInput', ['compositionend', 'keypress', 'textInput', 'paste']),
    Vi('onCompositionEnd', 'compositionend focusout keydown keypress keyup mousedown'.split(' ')),
    Vi(
      'onCompositionStart',
      'compositionstart focusout keydown keypress keyup mousedown'.split(' ')
    ),
    Vi(
      'onCompositionUpdate',
      'compositionupdate focusout keydown keypress keyup mousedown'.split(' ')
    ));
  var Kl =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    jb = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat(Kl)
    );
  function fy(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var i = t[n],
        s = i.event;
      i = i.listeners;
      t: {
        var u = void 0;
        if (e)
          for (var f = i.length - 1; 0 <= f; f--) {
            var y = i[f],
              T = y.instance,
              M = y.currentTarget;
            if (((y = y.listener), T !== u && s.isPropagationStopped())) break t;
            ((u = y), (s.currentTarget = M));
            try {
              u(s);
            } catch (R) {
              Ys(R);
            }
            ((s.currentTarget = null), (u = T));
          }
        else
          for (f = 0; f < i.length; f++) {
            if (
              ((y = i[f]),
              (T = y.instance),
              (M = y.currentTarget),
              (y = y.listener),
              T !== u && s.isPropagationStopped())
            )
              break t;
            ((u = y), (s.currentTarget = M));
            try {
              u(s);
            } catch (R) {
              Ys(R);
            }
            ((s.currentTarget = null), (u = T));
          }
      }
    }
  }
  function xt(t, e) {
    var n = e[Fd];
    n === void 0 && (n = e[Fd] = new Set());
    var i = t + '__bubble';
    n.has(i) || (dy(e, t, 2, !1), n.add(i));
  }
  function Bc(t, e, n) {
    var i = 0;
    (e && (i |= 4), dy(n, t, i, e));
  }
  var Lu = '_reactListening' + Math.random().toString(36).slice(2);
  function Lc(t) {
    if (!t[Lu]) {
      ((t[Lu] = !0),
        Id.forEach(function (n) {
          n !== 'selectionchange' && (jb.has(n) || Bc(n, !1, t), Bc(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[Lu] || ((e[Lu] = !0), Bc('selectionchange', !1, e));
    }
  }
  function dy(t, e, n, i) {
    switch (e0(e)) {
      case 2:
        var s = TS;
        break;
      case 8:
        s = wS;
        break;
      default:
        s = lf;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !Ko || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      i
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function Hc(t, e, n, i, s) {
    var u = i;
    if ((e & 1) === 0 && (e & 2) === 0 && i !== null)
      t: for (;;) {
        if (i === null) return;
        var f = i.tag;
        if (f === 3 || f === 4) {
          var y = i.stateNode.containerInfo;
          if (y === s) break;
          if (f === 4)
            for (f = i.return; f !== null;) {
              var T = f.tag;
              if ((T === 3 || T === 4) && f.stateNode.containerInfo === s) return;
              f = f.return;
            }
          for (; y !== null;) {
            if (((f = _i(y)), f === null)) return;
            if (((T = f.tag), T === 5 || T === 6 || T === 26 || T === 27)) {
              i = u = f;
              continue t;
            }
            y = y.parentNode;
          }
        }
        i = i.return;
      }
    dh(function () {
      var M = u,
        R = Qo(n),
        B = [];
      t: {
        var N = Yh.get(t);
        if (N !== void 0) {
          var O = Bs,
            K = t;
          switch (t) {
            case 'keypress':
              if (Vs(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              O = mx;
              break;
            case 'focusin':
              ((K = 'focus'), (O = Fo));
              break;
            case 'focusout':
              ((K = 'blur'), (O = Fo));
              break;
            case 'beforeblur':
            case 'afterblur':
              O = Fo;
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
              O = ph;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              O = nx;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              O = xx;
              break;
            case Uh:
            case Bh:
            case Lh:
              O = lx;
              break;
            case Hh:
              O = Sx;
              break;
            case 'scroll':
            case 'scrollend':
              O = tx;
              break;
            case 'wheel':
              O = wx;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              O = ux;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              O = gh;
              break;
            case 'submit':
              O = gx;
              break;
            case 'toggle':
            case 'beforetoggle':
              O = Ax;
          }
          var W = (e & 4) !== 0,
            dt = !W && (t === 'scroll' || t === 'scrollend'),
            C = W ? (N !== null ? N + 'Capture' : null) : N;
          W = [];
          for (var w = M, j; w !== null;) {
            var U = w;
            if (
              ((j = U.stateNode),
              (U = U.tag),
              (U !== 5 && U !== 26 && U !== 27) ||
                j === null ||
                C === null ||
                ((U = ml(w, C)), U != null && W.push(kl(w, U, j))),
              dt)
            )
              break;
            w = w.return;
          }
          0 < W.length && ((N = new O(N, K, null, n, R)), B.push({ event: N, listeners: W }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((O = t === 'mouseover' || t === 'pointerover'),
            (N = t === 'mouseout' || t === 'pointerout'),
            O && n !== Xo && (K = n.relatedTarget || n.fromElement) && (_i(K) || K[da]))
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
                (N = M),
                (O = O ? _i(O) : null),
                O !== null &&
                  ((dt = h(O)), (W = O.tag), O !== dt || (W !== 5 && W !== 27 && W !== 6)) &&
                  (O = null))
              : ((N = null), (O = M)),
            N !== O &&
              ((W = ph),
              (U = 'onMouseLeave'),
              (C = 'onMouseEnter'),
              (w = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                ((W = gh), (U = 'onPointerLeave'), (C = 'onPointerEnter'), (w = 'pointer')),
              (dt = N == null ? K : hl(N)),
              (j = O == null ? K : hl(O)),
              (K = new W(U, w + 'leave', N, n, R)),
              (K.target = dt),
              (K.relatedTarget = j),
              (U = null),
              _i(R) === M &&
                ((W = new W(C, w + 'enter', O, n, R)),
                (W.target = j),
                (W.relatedTarget = dt),
                (U = W)),
              (dt = U),
              (W = N && O ? ot(N, O, Ob) : null),
              N !== null && hy(B, K, N, W, !1),
              O !== null && dt !== null && hy(B, dt, O, W, !0)));
        }
        t: {
          if (
            ((N = M ? hl(M) : window),
            (O = N.nodeName && N.nodeName.toLowerCase()),
            O === 'select' || (O === 'input' && N.type === 'file'))
          )
            var J = Ah;
          else if (wh(N))
            if (Nh) J = Vx;
            else {
              J = zx;
              var Tt = Rx;
            }
          else
            ((O = N.nodeName),
              !O || O.toLowerCase() !== 'input' || (N.type !== 'checkbox' && N.type !== 'radio')
                ? M && Go(M.elementType) && (J = Ah)
                : (J = _x));
          if (J && (J = J(t, M))) {
            Eh(B, J, n, R);
            break t;
          }
          Tt && Tt(t, N, M);
        }
        switch (((Tt = M ? hl(M) : window), t)) {
          case 'focusin':
            (wh(Tt) || Tt.contentEditable === 'true') && ((Sa = Tt), (ir = M), (Tl = null));
            break;
          case 'focusout':
            Tl = ir = Sa = null;
            break;
          case 'mousedown':
            ar = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((ar = !1), _h(B, n, R));
            break;
          case 'selectionchange':
            if (Bx) break;
          case 'keydown':
          case 'keyup':
            _h(B, n, R);
        }
        var it;
        if (Wo)
          t: {
            switch (t) {
              case 'compositionstart':
                var st = 'onCompositionStart';
                break t;
              case 'compositionend':
                st = 'onCompositionEnd';
                break t;
              case 'compositionupdate':
                st = 'onCompositionUpdate';
                break t;
            }
            st = void 0;
          }
        else
          ba
            ? Sh(t, n) && (st = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (st = 'onCompositionStart');
        (st &&
          (vh &&
            n.locale !== 'ko' &&
            (ba || st !== 'onCompositionStart'
              ? st === 'onCompositionEnd' && ba && (it = hh())
              : ((ni = R), (ko = 'value' in ni ? ni.value : ni.textContent), (ba = !0))),
          (Tt = Hu(M, st)),
          0 < Tt.length &&
            ((st = new yh(st, t, null, n, R)),
            B.push({ event: st, listeners: Tt }),
            it ? (st.data = it) : ((it = Th(n)), it !== null && (st.data = it)))),
          (it = Cx ? Mx(t, n) : Dx(t, n)) &&
            ((st = Hu(M, 'onBeforeInput')),
            0 < st.length &&
              ((Tt = new yh('onBeforeInput', 'beforeinput', null, n, R)),
              B.push({ event: Tt, listeners: st }),
              (Tt.data = it))),
          Cb(B, t, M, n, R));
      }
      fy(B, e);
    });
  }
  function kl(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function Hu(t, e) {
    for (var n = e + 'Capture', i = []; t !== null;) {
      var s = t,
        u = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          u === null ||
          ((s = ml(t, n)),
          s != null && i.unshift(kl(t, s, u)),
          (s = ml(t, e)),
          s != null && i.push(kl(t, s, u))),
        t.tag === 3)
      )
        return i;
      t = t.return;
    }
    return [];
  }
  function Ob(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function hy(t, e, n, i, s) {
    for (var u = e._reactName, f = []; n !== null && n !== i;) {
      var y = n,
        T = y.alternate,
        M = y.stateNode;
      if (((y = y.tag), T !== null && T === i)) break;
      ((y !== 5 && y !== 26 && y !== 27) ||
        M === null ||
        ((T = M),
        s
          ? ((M = ml(n, u)), M != null && f.unshift(kl(n, M, T)))
          : s || ((M = ml(n, u)), M != null && f.push(kl(n, M, T)))),
        (n = n.return));
    }
    f.length !== 0 && t.push({ event: e, listeners: f });
  }
  var Rb = /\r\n?/g,
    zb = /\u0000|\uFFFD/g;
  function my(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        Rb,
        `
`
      )
      .replace(zb, '');
  }
  function py(t, e) {
    return ((e = my(e)), my(t) === e);
  }
  function zt(t, e, n, i, s, u) {
    switch (n) {
      case 'children':
        if (typeof i == 'string') e === 'body' || (e === 'textarea' && i === '') || ga(t, i);
        else if (typeof i == 'number' || typeof i == 'bigint') e !== 'body' && ga(t, '' + i);
        else return;
        break;
      case 'className':
        Rs(t, 'class', i);
        break;
      case 'tabIndex':
        Rs(t, 'tabindex', i);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        Rs(t, n, i);
        break;
      case 'style':
        ch(t, i, u);
        return;
      case 'data':
        if (e !== 'object') {
          Rs(t, 'data', i);
          break;
        }
      case 'src':
      case 'href':
        if (i === '' && (e !== 'a' || n !== 'href')) {
          t.removeAttribute(n);
          break;
        }
        if (i == null || typeof i == 'function' || typeof i == 'symbol' || typeof i == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((i = zs(i)), t.setAttribute(n, i));
        break;
      case 'action':
      case 'formAction':
        if (typeof i == 'function') {
          t.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == 'function' &&
            (n === 'formAction'
              ? (e !== 'input' && zt(t, e, 'name', s.name, s, null),
                zt(t, e, 'formEncType', s.formEncType, s, null),
                zt(t, e, 'formMethod', s.formMethod, s, null),
                zt(t, e, 'formTarget', s.formTarget, s, null))
              : (zt(t, e, 'encType', s.encType, s, null),
                zt(t, e, 'method', s.method, s, null),
                zt(t, e, 'target', s.target, s, null)));
        if (i == null || typeof i == 'symbol' || typeof i == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((i = zs(i)), t.setAttribute(n, i));
        break;
      case 'onClick':
        i != null && (t.onclick = bn);
        return;
      case 'onScroll':
        i != null && xt('scroll', t);
        return;
      case 'onScrollEnd':
        i != null && xt('scrollend', t);
        return;
      case 'dangerouslySetInnerHTML':
        if (i != null) {
          if (typeof i != 'object' || !('__html' in i)) throw Error(r(61));
          if (((n = i.__html), n != null)) {
            if (s.children != null) throw Error(r(60));
            (u != null ? u.__html : void 0) !== n && (t.innerHTML = n);
          }
        }
        break;
      case 'multiple':
        t.multiple = i && typeof i != 'function' && typeof i != 'symbol';
        break;
      case 'muted':
        t.muted = i && typeof i != 'function' && typeof i != 'symbol';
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
        if (i == null || typeof i == 'function' || typeof i == 'boolean' || typeof i == 'symbol') {
          t.removeAttribute('xlink:href');
          break;
        }
        ((n = zs(i)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
        break;
      case 'contentEditable':
      case 'spellCheck':
      case 'draggable':
      case 'value':
      case 'autoReverse':
      case 'externalResourcesRequired':
      case 'focusable':
      case 'preserveAlpha':
        i != null && typeof i != 'function' && typeof i != 'symbol'
          ? t.setAttribute(n, i)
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
        i && typeof i != 'function' && typeof i != 'symbol'
          ? t.setAttribute(n, '')
          : t.removeAttribute(n);
        break;
      case 'capture':
      case 'download':
        i === !0
          ? t.setAttribute(n, '')
          : i !== !1 && i != null && typeof i != 'function' && typeof i != 'symbol'
            ? t.setAttribute(n, i)
            : t.removeAttribute(n);
        break;
      case 'cols':
      case 'rows':
      case 'size':
      case 'span':
        i != null && typeof i != 'function' && typeof i != 'symbol' && !isNaN(i) && 1 <= i
          ? t.setAttribute(n, i)
          : t.removeAttribute(n);
        break;
      case 'rowSpan':
      case 'start':
        i == null || typeof i == 'function' || typeof i == 'symbol' || isNaN(i)
          ? t.removeAttribute(n)
          : t.setAttribute(n, i);
        break;
      case 'popover':
        (xt('beforetoggle', t), xt('toggle', t), Os(t, 'popover', i));
        break;
      case 'xlinkActuate':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', i);
        break;
      case 'xlinkArcrole':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', i);
        break;
      case 'xlinkRole':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:role', i);
        break;
      case 'xlinkShow':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:show', i);
        break;
      case 'xlinkTitle':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:title', i);
        break;
      case 'xlinkType':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:type', i);
        break;
      case 'xmlBase':
        Bn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', i);
        break;
      case 'xmlLang':
        Bn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', i);
        break;
      case 'xmlSpace':
        Bn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', i);
        break;
      case 'is':
        Os(t, 'is', i);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = W1.get(n) || n), Os(t, n, i));
        else return;
    }
    At = !0;
  }
  function Yc(t, e, n, i, s, u) {
    switch (n) {
      case 'style':
        ch(t, i, u);
        return;
      case 'dangerouslySetInnerHTML':
        if (i != null) {
          if (typeof i != 'object' || !('__html' in i)) throw Error(r(61));
          if (((n = i.__html), n != null)) {
            if (s.children != null) throw Error(r(60));
            (u != null ? u.__html : void 0) !== n && (t.innerHTML = n);
          }
        }
        break;
      case 'children':
        if (typeof i == 'string') ga(t, i);
        else if (typeof i == 'number' || typeof i == 'bigint') ga(t, '' + i);
        else return;
        break;
      case 'onScroll':
        i != null && xt('scroll', t);
        return;
      case 'onScrollEnd':
        i != null && xt('scrollend', t);
        return;
      case 'onClick':
        i != null && (t.onclick = bn);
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
        if (!th.hasOwnProperty(n))
          t: {
            if (
              n[0] === 'o' &&
              n[1] === 'n' &&
              ((s = n.endsWith('Capture')),
              (u = n.slice(2, s ? n.length - 7 : void 0)),
              (e = t[Re] || null),
              (e = e != null ? e[n] : null),
              typeof e == 'function' && t.removeEventListener(u, e, s),
              typeof i == 'function')
            ) {
              (typeof e != 'function' &&
                e !== null &&
                (n in t ? (t[n] = null) : t.hasAttribute(n) && t.removeAttribute(n)),
                t.addEventListener(u, i, s));
              break t;
            }
            ((At = !0), n in t ? (t[n] = i) : i === !0 ? t.setAttribute(n, '') : Os(t, n, i));
          }
        return;
    }
    At = !0;
  }
  function xe(t, e, n) {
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
        var i = !1,
          s = !1,
          u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var f = n[u];
            if (f != null)
              switch (u) {
                case 'src':
                  i = !0;
                  break;
                case 'srcSet':
                  s = !0;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  throw Error(r(137, e));
                default:
                  zt(t, e, u, f, n, null);
              }
          }
        (s && zt(t, e, 'srcSet', n.srcSet, n, null), i && zt(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        xt('invalid', t);
        var y = (u = f = s = null),
          T = null,
          M = null;
        for (i in n)
          if (n.hasOwnProperty(i)) {
            var R = n[i];
            if (R != null)
              switch (i) {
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
                  M = R;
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
                  zt(t, e, i, R, n, null);
              }
          }
        sh(t, u, y, T, M, f, s, !1);
        return;
      case 'select':
        (xt('invalid', t), (i = f = u = null));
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
                i = y;
              default:
                zt(t, e, s, y, n, null);
            }
        ((e = u),
          (n = f),
          (t.multiple = !!i),
          e != null ? ya(t, !!i, e, !1) : n != null && ya(t, !!i, n, !0));
        return;
      case 'textarea':
        (xt('invalid', t), (u = s = i = null));
        for (f in n)
          if (n.hasOwnProperty(f) && ((y = n[f]), y != null))
            switch (f) {
              case 'value':
                i = y;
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
                zt(t, e, f, y, n, null);
            }
        oh(t, i, s, u);
        return;
      case 'option':
        for (T in n)
          if (n.hasOwnProperty(T) && ((i = n[T]), i != null))
            switch (T) {
              case 'selected':
                t.selected = i && typeof i != 'function' && typeof i != 'symbol';
                break;
              default:
                zt(t, e, T, i, n, null);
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
        for (i = 0; i < Kl.length; i++) xt(Kl[i], t);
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
          if (n.hasOwnProperty(M) && ((i = n[M]), i != null))
            switch (M) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                throw Error(r(137, e));
              default:
                zt(t, e, M, i, n, null);
            }
        return;
      default:
        if (Go(e)) {
          for (R in n)
            n.hasOwnProperty(R) && ((i = n[R]), i !== void 0 && Yc(t, e, R, i, n, void 0));
          return;
        }
    }
    for (y in n) n.hasOwnProperty(y) && ((i = n[y]), i != null && zt(t, e, y, i, n, null));
  }
  var _b = {};
  function Vb(t, e, n, i) {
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
          M = null,
          R = null;
        for (O in n) {
          var B = n[O];
          if (n.hasOwnProperty(O) && B != null)
            switch (O) {
              case 'checked':
                break;
              case 'value':
                break;
              case 'defaultValue':
                T = B;
              default:
                i.hasOwnProperty(O) || zt(t, e, O, null, i, B);
            }
        }
        for (var N in i) {
          var O = i[N];
          if (((B = n[N]), i.hasOwnProperty(N) && (O != null || B != null)))
            switch (N) {
              case 'type':
                (O !== B && (At = !0), (u = O));
                break;
              case 'name':
                (O !== B && (At = !0), (s = O));
                break;
              case 'checked':
                (O !== B && (At = !0), (M = O));
                break;
              case 'defaultChecked':
                (O !== B && (At = !0), (R = O));
                break;
              case 'value':
                (O !== B && (At = !0), (f = O));
                break;
              case 'defaultValue':
                (O !== B && (At = !0), (y = O));
                break;
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (O != null) throw Error(r(137, e));
                break;
              default:
                O !== B && zt(t, e, N, O, i, B);
            }
        }
        Yo(t, f, y, T, M, R, u, s);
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
                i.hasOwnProperty(u) || zt(t, e, u, null, i, T);
            }
        for (s in i)
          if (((u = i[s]), (T = n[s]), i.hasOwnProperty(s) && (u != null || T != null)))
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
                u !== T && zt(t, e, s, u, i, T);
            }
        ((e = y),
          (n = f),
          (i = O),
          N != null
            ? ya(t, !!n, N, !1)
            : !!i != !!n && (e != null ? ya(t, !!n, e, !0) : ya(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        O = N = null;
        for (y in n)
          if (((s = n[y]), n.hasOwnProperty(y) && s != null && !i.hasOwnProperty(y)))
            switch (y) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                zt(t, e, y, null, i, s);
            }
        for (f in i)
          if (((s = i[f]), (u = n[f]), i.hasOwnProperty(f) && (s != null || u != null)))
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
                s !== u && zt(t, e, f, s, i, u);
            }
        uh(t, N, O);
        return;
      case 'option':
        for (var K in n)
          if (((N = n[K]), n.hasOwnProperty(K) && N != null && !i.hasOwnProperty(K)))
            switch (K) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                zt(t, e, K, null, i, N);
            }
        for (T in i)
          if (((N = i[T]), (O = n[T]), i.hasOwnProperty(T) && N !== O && (N != null || O != null)))
            switch (T) {
              case 'selected':
                (N !== O && (At = !0),
                  (t.selected = N && typeof N != 'function' && typeof N != 'symbol'));
                break;
              default:
                zt(t, e, T, N, i, O);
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
        for (var W in n)
          ((N = n[W]),
            n.hasOwnProperty(W) && N != null && !i.hasOwnProperty(W) && zt(t, e, W, null, i, N));
        for (M in i)
          if (((N = i[M]), (O = n[M]), i.hasOwnProperty(M) && N !== O && (N != null || O != null)))
            switch (M) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (N != null) throw Error(r(137, e));
                break;
              default:
                zt(t, e, M, N, i, O);
            }
        return;
      default:
        if (Go(e)) {
          for (var dt in n)
            ((N = n[dt]),
              n.hasOwnProperty(dt) &&
                N !== void 0 &&
                !i.hasOwnProperty(dt) &&
                Yc(t, e, dt, void 0, i, N));
          for (R in i)
            ((N = i[R]),
              (O = n[R]),
              !i.hasOwnProperty(R) ||
                N === O ||
                (N === void 0 && O === void 0) ||
                Yc(t, e, R, N, i, O));
          return;
        }
    }
    for (var C in n)
      ((N = n[C]),
        n.hasOwnProperty(C) && N != null && !i.hasOwnProperty(C) && zt(t, e, C, null, i, N));
    for (B in i)
      ((N = i[B]),
        (O = n[B]),
        !i.hasOwnProperty(B) || N === O || (N == null && O == null) || zt(t, e, B, N, i, O));
  }
  function yy(t) {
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
  function Ub() {
    if (typeof performance.getEntriesByType == 'function') {
      for (
        var t = 0, e = 0, n = performance.getEntriesByType('resource'), i = 0;
        i < n.length;
        i++
      ) {
        var s = n[i],
          u = s.transferSize,
          f = s.initiatorType,
          y = s.duration;
        if (u && y && yy(f)) {
          for (f = 0, y = s.responseEnd, i += 1; i < n.length; i++) {
            var T = n[i],
              M = T.startTime;
            if (M > y) break;
            var R = T.transferSize,
              B = T.initiatorType;
            R && yy(B) && ((T = T.responseEnd), (f += R * (T < y ? 1 : (y - M) / (T - M))));
          }
          if ((--i, (e += (8 * (u + f)) / (s.duration / 1e3)), t++, 10 < t)) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && ((t = navigator.connection.downlink), typeof t == 'number')
      ? t
      : 5;
  }
  var qc = null,
    Gc = null;
  function Jl(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function gy(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function vy(t, e) {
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
  function xy(t, e, n, i) {
    return ((n = Jl(n).createElement(t)), (n[me] = i), (n[Re] = e), xe(n, t, e), ue(n), n);
  }
  function Xc(t, e) {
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
  var Qc = null;
  function Bb() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === Qc ? !1 : ((Qc = t), !0)) : ((Qc = null), !1);
  }
  var Zc = typeof setTimeout == 'function' ? setTimeout : void 0,
    Lb = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    by = typeof Promise == 'function' ? Promise : void 0,
    Sy = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : Zc,
    Hb =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof by < 'u'
          ? function (t) {
              return by.resolve(null).then(t).catch(Yb);
            }
          : Zc;
  function Yb(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Ti(t) {
    return t === 'head';
  }
  function Ty(t, e) {
    var n = e,
      i = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (i === 0) {
            (t.removeChild(s), tl(e));
            return;
          }
          i--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') i++;
        else if (n === 'html') Ic(t.ownerDocument.documentElement);
        else if (n === 'head') {
          ((n = t.ownerDocument.head), Ic(n));
          for (var u = n.firstChild; u;) {
            var f = u.nextSibling,
              y = u.nodeName;
            (u[dl] ||
              y === 'SCRIPT' ||
              y === 'STYLE' ||
              (y === 'LINK' && u.rel.toLowerCase() === 'stylesheet') ||
              n.removeChild(u),
              (u = f));
          }
        } else n === 'body' && Ic(t.ownerDocument.body);
      n = s;
    } while (n);
    tl(e);
  }
  function wy(t, e) {
    var n = t;
    t = 0;
    do {
      var i = n.nextSibling;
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
        i && i.nodeType === 8)
      )
        if (((n = i.data), n === '/$')) {
          if (t === 0) break;
          t--;
        } else (n !== '$' && n !== '$?' && n !== '$~' && n !== '$!') || t++;
      n = i;
    } while (n);
  }
  function Ey(t, e, n) {
    if (
      ((e = CSS.escape(e) !== e ? 'r-' + btoa(e).replace(/=/g, '') : e),
      (t.style.viewTransitionName = e),
      n != null && (t.style.viewTransitionClass = n),
      (n = getComputedStyle(t)),
      n.display === 'inline')
    ) {
      if (((e = t.getClientRects()), e.length === 1)) var i = 1;
      else
        for (var s = (i = 0); s < e.length; s++) {
          var u = e[s];
          0 < u.width && 0 < u.height && i++;
        }
      i === 1 &&
        ((t = t.style),
        (t.display = e.length === 1 ? 'inline-block' : 'block'),
        (t.marginTop = '-' + n.paddingTop),
        (t.marginBottom = '-' + n.paddingBottom));
    }
  }
  function Ay(t, e) {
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
  function qb(t, e, n) {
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
  function Kc(t) {
    var e = t.getBoundingClientRect(),
      n = getComputedStyle(t);
    return qb(e, n, t);
  }
  function Gb(t) {
    return t.documentElement.clientHeight;
  }
  function Xb(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function Qb(t, e, n, i, s, u, f, y, T) {
    var M = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var R = M.startViewTransition({
        update: function () {
          var N = M.defaultView,
            O = N.navigation && N.navigation.transition,
            K = M.fonts.status;
          i();
          var W = [];
          if (
            (K === 'loaded' && (Gb(M), M.fonts.status === 'loading' && W.push(M.fonts.ready)),
            (K = W.length),
            t !== null)
          )
            for (var dt = t.suspenseyImages, C = 0, w = 0; w < dt.length; w++) {
              var j = dt[w];
              if (!j.complete) {
                var U = j.getBoundingClientRect();
                if (0 < U.bottom && 0 < U.right && U.top < N.innerHeight && U.left < N.innerWidth) {
                  if (((C += Ky(j)), C > Gu)) {
                    W.length = K;
                    break;
                  }
                  ((j = new Promise(Xb.bind(j))), W.push(j));
                }
              }
            }
          if (0 < W.length)
            return (
              (N = Promise.race([
                Promise.all(W),
                new Promise(function (J) {
                  return setTimeout(J, 500);
                }),
              ]).then(s, s)),
              (O ? Promise.allSettled([O.finished, N]) : N).then(u, u)
            );
          if ((s(), O)) return O.finished.then(u, u);
          u();
        },
        types: n,
      });
      M.__reactViewTransition = R;
      var B = [];
      return (
        R.ready.then(
          function () {
            for (
              var N = M.documentElement.getAnimations({ subtree: !0 }), O = 0;
              O < N.length;
              O++
            ) {
              var K = N[O],
                W = K.effect,
                dt = W.pseudoElement;
              if (dt != null && dt.startsWith('::view-transition')) {
                (B.push(K), (K = W.getKeyframes()));
                for (var C = (dt = void 0), w = !0, j = 0; j < K.length; j++) {
                  var U = K[j],
                    J = U.width;
                  if (dt === void 0) dt = J;
                  else if (dt !== J) {
                    w = !1;
                    break;
                  }
                  if (((J = U.height), C === void 0)) C = J;
                  else if (C !== J) {
                    w = !1;
                    break;
                  }
                  (delete U.width, delete U.height, U.transform === 'none' && delete U.transform);
                }
                w &&
                  dt !== void 0 &&
                  C !== void 0 &&
                  (W.setKeyframes(K),
                  (w = getComputedStyle(W.target, W.pseudoElement)),
                  w.width !== dt || w.height !== C) &&
                  ((w = K[0]),
                  (w.width = dt),
                  (w.height = C),
                  (w = K[K.length - 1]),
                  (w.width = dt),
                  (w.height = C),
                  W.setKeyframes(K));
              }
            }
            f();
          },
          function (N) {
            M.__reactViewTransition === R && (M.__reactViewTransition = null);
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
              (i(), s(), f());
            }
          }
        ),
        R.finished.finally(function () {
          for (var N = 0; N < B.length; N++) B[N].cancel();
          (M.__reactViewTransition === R && (M.__reactViewTransition = null), y());
        }),
        R
      );
    } catch {
      return (i(), s(), f(), null);
    }
  }
  function ea(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = '::view-transition-' + t + '(' + e + ')'));
  }
  ((ea.prototype.animate = function (t, e) {
    return (
      (e = typeof e == 'number' ? { duration: e } : Q({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    (ea.prototype.getAnimations = function () {
      for (
        var t = this._scope,
          e = this._selector,
          n = t.getAnimations({ subtree: !0 }),
          i = [],
          s = 0;
        s < n.length;
        s++
      ) {
        var u = n[s].effect;
        u !== null && u.target === t && u.pseudoElement === e && i.push(n[s]);
      }
      return i;
    }),
    (ea.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function Ny(t) {
    return {
      name: t,
      group: new ea('group', t),
      imagePair: new ea('image-pair', t),
      old: new ea('old', t),
      new: new ea('new', t),
    };
  }
  function Fe(t) {
    ((this._fragmentFiber = t), (this._observers = this._eventListeners = null));
  }
  Fe.prototype.addEventListener = function (t, e, n) {
    var i = null,
      s = null;
    if (!(
      n != null &&
      typeof n != 'boolean' &&
      ((i = n.signal || null), i !== null && i.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (My(u, t, e, n) === -1) {
        var f = this,
          y = e;
        (n != null &&
          typeof n != 'boolean' &&
          n.once === !0 &&
          (y = function (T) {
            (f.removeEventListener(t, e, n),
              typeof e == 'function' ? e.call(this, T) : e.handleEvent(T));
          }),
          i !== null &&
            ((s = f.removeEventListener.bind(f, t, e, n)),
            i.addEventListener('abort', s, { once: !0 }),
            (s = i.removeEventListener.bind(i, 'abort', s))),
          (i = Ja(n)),
          u.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: y, cleanup: s }),
          p(this._fragmentFiber.child, !1, Zb, t, y, i));
      }
      this._eventListeners = u;
    }
  };
  function Zb(t, e, n, i) {
    return (z(t).addEventListener(e, n, i), !1);
  }
  Fe.prototype.removeEventListener = function (t, e, n) {
    var i = this._eventListeners;
    if (i !== null && ((e = My(i, t, e, n)), e !== -1)) {
      var s = i[e];
      n = s.attachedListener;
      var u = s.cleanup;
      ((s = Ja(s.optionsOrUseCapture)),
        p(this._fragmentFiber.child, !1, Kb, t, n, s),
        i.splice(e, 1),
        u !== null && u());
    }
  };
  function Kb(t, e, n, i) {
    return (z(t).removeEventListener(e, n, i), !1);
  }
  function Ja(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function Cy(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function My(t, e, n, i) {
    if (t.length === 0) return -1;
    i = Cy(i);
    for (var s = 0; s < t.length; s++) {
      var u = t[s];
      if (u.type === e && u.listener === n && Cy(u.optionsOrUseCapture) === i) return s;
    }
    return -1;
  }
  ((Fe.prototype.dispatchEvent = function (t) {
    var e = S(this._fragmentFiber);
    if (e === null) return !0;
    e = z(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var i = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          i.addEventListener(u.type, u.attachedListener, Ja(u.optionsOrUseCapture));
        }
      if ((e.appendChild(i), (t = i.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((u = n[s]),
            i.removeEventListener(u.type, u.attachedListener, Ja(u.optionsOrUseCapture)));
      return (e.removeChild(i), t);
    }
    return e.dispatchEvent(t);
  }),
    (Fe.prototype.focus = function (t) {
      p(this._fragmentFiber.child, !0, Dy, t, void 0, void 0);
    }));
  function Dy(t, e) {
    return t.tag === 6 ? !1 : ((t = z(t)), aS(t, e));
  }
  Fe.prototype.focusLast = function (t) {
    var e = [];
    p(this._fragmentFiber.child, !0, kc, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !Dy(e[n], t); n--);
  };
  function kc(t, e) {
    return (e.push(t), !1);
  }
  Fe.prototype.blur = function () {
    var t = S(this._fragmentFiber);
    t !== null &&
      ((t = z(t)),
      (t = Jl(t).activeElement),
      t !== null && p(this._fragmentFiber.child, !1, kb, t, void 0, void 0));
  };
  function kb(t, e) {
    return t.tag === 6 ? !1 : ((t = z(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  Fe.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      p(this._fragmentFiber.child, !1, Jb, t, void 0, void 0));
  };
  function Jb(t, e) {
    return (t.tag === 6 || ((t = z(t)), e.observe(t)), !1);
  }
  Fe.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), p(this._fragmentFiber.child, !1, Pb, t, void 0, void 0));
      for (var n = (e = 0); n < pn.length; n++) {
        var i = pn[n];
        i.fragmentInstance === this && i.observer === t ? t.unobserve(i.instance) : (pn[e++] = i);
      }
      pn.length = e;
    }
  };
  function Pb(t, e) {
    return (t.tag === 6 || ((t = z(t)), e.unobserve(t)), !1);
  }
  var pn = [],
    Jc = !1;
  function Fb(t, e, n) {
    (pn.push({ fragmentInstance: t, observer: e, instance: n }),
      Jc ||
        ((Jc = !0),
        lS(function () {
          Jc = !1;
          var i = pn;
          pn = [];
          for (var s = 0; s < i.length; s++) {
            var u = i[s];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  Fe.prototype.getClientRects = function () {
    var t = [];
    return (p(this._fragmentFiber.child, !1, $b, t, void 0, void 0), t);
  };
  function $b(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      (n.selectNodeContents(t), e.push.apply(e, n.getClientRects()));
    } else ((t = z(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  ((Fe.prototype.getRootNode = function (t) {
    var e = S(this._fragmentFiber);
    return e === null ? this : z(e).getRootNode(t);
  }),
    (Fe.prototype.compareDocumentPosition = function (t) {
      var e = S(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var n = [];
      p(this._fragmentFiber.child, !1, kc, n, void 0, void 0);
      var i = z(e);
      if (n.length === 0) {
        if (((n = i), E(this._fragmentFiber))) {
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
        var s = (i = n.compareDocumentPosition(t));
        return (
          n === t
            ? (s = Node.DOCUMENT_POSITION_CONTAINS)
            : i & Node.DOCUMENT_POSITION_CONTAINED_BY &&
              ((n = D(e)[1]),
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
      var u = E(this._fragmentFiber) ? e.parentElement : i;
      if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((i = u.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (u = u.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var f = e.compareDocumentPosition(t),
        y = s.compareDocumentPosition(t),
        T = f & Node.DOCUMENT_POSITION_CONTAINED_BY || y & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (y =
          i && u && f & Node.DOCUMENT_POSITION_FOLLOWING && y & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (i && e === t) || (u && s === t) || T || y
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!i && e === t) || (!u && s === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : f),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        Wb(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function Wb(t, e, n, i, s) {
    var u = _i(s);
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
          ((e = ot(n, u, P)),
          e === null ? (e = !1) : (p(e, !0, Y, u, n), (u = _), (_ = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === i) &&
            ((e = ot(i, u, P)),
            e === null ? (e = !1) : (p(e, !0, G, u, i), (u = _), (H = _ = null), (e = u !== null))),
          e)
        : !1;
  }
  function jy(t, e) {
    var n = t.ownerDocument.createRange();
    (n.selectNodeContents(t),
      (t = n.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
      ));
  }
  Fe.prototype.scrollIntoView = function (t) {
    if (typeof t == 'object') throw Error(r(566));
    var e = [];
    p(this._fragmentFiber.child, !1, kc, e, void 0, void 0);
    var n = t !== !1;
    if (e.length === 0) {
      var i = D(this._fragmentFiber);
      if (((i = n ? i[1] || i[0] || S(this._fragmentFiber) : i[0] || i[1]), i === null)) return;
      if (i.tag === 6) {
        ((t = z(i)), jy(t, n));
        return;
      }
      if (((i = z(i)), i.nodeType !== 9)) {
        if (i.nodeType === 11) {
          ((n = 'host' in i ? i.host : null), n !== null && n.scrollIntoView(t));
          return;
        }
        i.scrollIntoView(t);
      }
    }
    for (i = n ? e.length - 1 : 0; i !== (n ? -1 : e.length);) {
      var s = e[i];
      (s.tag === 6 ? ((s = z(s)), jy(s, n)) : z(s).scrollIntoView(t), (i += n ? -1 : 1));
    }
  };
  function Ib(t, e) {
    return ((t = z(t)), Oy(t, e), !1);
  }
  function Oy(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function Ry(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var s = n[i];
        t.addEventListener(s.type, s.attachedListener, Ja(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          for (var f = 0, y = 0; y < pn.length; y++) {
            var T = pn[y];
            (T.fragmentInstance !== e || T.observer !== u || T.instance !== t) && (pn[f++] = T);
          }
          ((pn.length = f), u.observe(t));
        }),
      Oy(t, e));
  }
  function tS(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var s = n[i];
        t.removeEventListener(s.type, s.attachedListener, Ja(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          typeof u.rootMargin == 'string' ? Fb(e, u, t) : u.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function Pc(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var n = e;
      switch (((e = e.nextSibling), n.nodeName)) {
        case 'HTML':
        case 'HEAD':
        case 'BODY':
          (Pc(n), js(n));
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
  function eS(t, e, n, i) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!i && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (i) {
        if (!t[dl])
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
      if (((t = sn(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function nS(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = sn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function zy(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !e) ||
        ((t = sn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function Fc(t) {
    return t.data === '$?' || t.data === '$~';
  }
  function $c(t) {
    return t.data === '$!' || (t.data === '$?' && t.ownerDocument.readyState !== 'loading');
  }
  function iS(t, e) {
    var n = t.ownerDocument;
    if (t.data === '$~') t._reactRetry = e;
    else if (t.data !== '$?' || n.readyState !== 'loading') e();
    else {
      var i = function () {
        (e(), n.removeEventListener('DOMContentLoaded', i));
      };
      (n.addEventListener('DOMContentLoaded', i), (t._reactRetry = i));
    }
  }
  function sn(t) {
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
  var Wc = null;
  function _y(t) {
    t = t.nextSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === '/$' || n === '/&') {
          if (e === 0) return sn(t.nextSibling);
          e--;
        } else (n !== '$' && n !== '$!' && n !== '$?' && n !== '$~' && n !== '&') || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function Vy(t) {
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
  function aS(t, e) {
    function n() {
      i = !0;
    }
    if (t.ownerDocument.activeElement === t) return !0;
    var i = !1;
    try {
      (t.ownerDocument.addEventListener('focus', n, !0),
        (t.focus || HTMLElement.prototype.focus).call(t, e));
    } finally {
      t.ownerDocument.removeEventListener('focus', n, !0);
    }
    return i;
  }
  function lS(t) {
    Sy(function () {
      Sy(function (e) {
        return t(e);
      });
    });
  }
  function Uy(t, e, n) {
    switch (((e = Jl(n)), t)) {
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
  function By(t, e, n) {
    for (var i in n) {
      var s = n[i];
      n.hasOwnProperty(i) && s != null && zt(t, e, i, null, _b, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === bn && (t.onclick = null),
      js(t));
  }
  function Ic(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    js(t);
  }
  var un = new Map(),
    Ly = new Set();
  function Pl(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var Fn = ut.d;
  ut.d = { f: sS, r: uS, D: oS, C: rS, L: cS, m: fS, X: hS, S: dS, M: mS };
  function sS() {
    var t = Fn.f(),
      e = zu();
    return t || e;
  }
  function uS(t) {
    var e = ha(t);
    e !== null && e.tag === 5 && e.type === 'form' ? Ym(e) : Fn.r(t);
  }
  var Pa = typeof document > 'u' ? null : document;
  function Hy(t, e, n) {
    var i = Pa;
    if (i && typeof e == 'string' && e) {
      var s = We(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        Ly.has(s) ||
          (Ly.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          i.querySelector(s) === null &&
            ((e = i.createElement('link')), xe(e, 'link', t), ue(e), i.head.appendChild(e))));
    }
  }
  function oS(t) {
    (Fn.D(t), Hy('dns-prefetch', t, null));
  }
  function rS(t, e) {
    (Fn.C(t, e), Hy('preconnect', t, e));
  }
  function cS(t, e, n) {
    Fn.L(t, e, n);
    var i = Pa;
    if (i && t && e) {
      var s = 'link[rel="preload"][as="' + We(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + We(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + We(n.imageSizes) + '"]'))
        : (s += '[href="' + We(t) + '"]');
      var u = s;
      switch (e) {
        case 'style':
          u = Fa(t);
          break;
        case 'script':
          u = $a(t);
      }
      if (!(
        un.has(u) ||
        ((t = Q(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        un.set(u, t),
        i.querySelector(s) !== null ||
          (e === 'style' && i.querySelector(Fl(u))) ||
          (e === 'script' && i.querySelector($l(u))))
      )) {
        var f = i.createElement('link');
        (xe(f, 'link', t),
          e === 'style' &&
            ((f[Ds] = !0),
            (f.onload = f.onerror =
              function () {
                Wd(f);
              })),
          ue(f),
          i.head.appendChild(f));
      }
    }
  }
  function fS(t, e) {
    Fn.m(t, e);
    var n = Pa;
    if (n && t) {
      var i = e && typeof e.as == 'string' ? e.as : 'script',
        s = 'link[rel="modulepreload"][as="' + We(i) + '"][href="' + We(t) + '"]',
        u = s;
      switch (i) {
        case 'audioworklet':
        case 'paintworklet':
        case 'serviceworker':
        case 'sharedworker':
        case 'worker':
        case 'script':
          u = $a(t);
      }
      if (
        !un.has(u) &&
        ((t = Q({ rel: 'modulepreload', href: t }, e)), un.set(u, t), n.querySelector(s) === null)
      ) {
        switch (i) {
          case 'audioworklet':
          case 'paintworklet':
          case 'serviceworker':
          case 'sharedworker':
          case 'worker':
          case 'script':
            if (n.querySelector($l(u))) return;
        }
        ((i = n.createElement('link')), xe(i, 'link', t), ue(i), n.head.appendChild(i));
      }
    }
  }
  function dS(t, e, n) {
    Fn.S(t, e, n);
    var i = Pa;
    if (i && t) {
      var s = ma(i).hoistableStyles,
        u = Fa(t);
      e = e || 'default';
      var f = s.get(u);
      if (!f) {
        var y = { loading: 0, preload: null };
        if ((f = i.querySelector(Fl(u)))) y.loading = 5;
        else {
          ((t = Q({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = un.get(u)) && tf(t, n));
          var T = (f = i.createElement('link'));
          (ue(T),
            xe(T, 'link', t),
            (T._p = new Promise(function (M, R) {
              ((T.onload = M), (T.onerror = R));
            })),
            T.addEventListener('load', function () {
              y.loading |= 1;
            }),
            T.addEventListener('error', function () {
              y.loading |= 2;
            }),
            (y.loading |= 4),
            Yu(f, e, i));
        }
        ((f = { type: 'stylesheet', instance: f, count: 1, state: y }), s.set(u, f));
      }
    }
  }
  function hS(t, e) {
    Fn.X(t, e);
    var n = Pa;
    if (n && t) {
      var i = ma(n).hoistableScripts,
        s = $a(t),
        u = i.get(s);
      u ||
        ((u = n.querySelector($l(s))),
        u ||
          ((t = Q({ src: t, async: !0 }, e)),
          (e = un.get(s)) && ef(t, e),
          (u = n.createElement('script')),
          ue(u),
          xe(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        i.set(s, u));
    }
  }
  function mS(t, e) {
    Fn.M(t, e);
    var n = Pa;
    if (n && t) {
      var i = ma(n).hoistableScripts,
        s = $a(t),
        u = i.get(s);
      u ||
        ((u = n.querySelector($l(s))),
        u ||
          ((t = Q({ src: t, async: !0, type: 'module' }, e)),
          (e = un.get(s)) && ef(t, e),
          (u = n.createElement('script')),
          ue(u),
          xe(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        i.set(s, u));
    }
  }
  function Yy(t, e, n, i) {
    var s = (s = $.current) ? Pl(s) : null;
    if (!s) throw Error(r(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = Fa(n.href)),
            (e = ma(s).hoistableStyles),
            (i = e.get(n)),
            i || ((i = { type: 'style', instance: null, count: 0, state: null }), e.set(n, i)),
            i)
          : { type: 'void', instance: null, count: 0, state: null };
      case 'link':
        if (
          n.rel === 'stylesheet' &&
          typeof n.href == 'string' &&
          typeof n.precedence == 'string'
        ) {
          t = Fa(n.href);
          var u = ma(s).hoistableStyles,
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
              (u = s.querySelector(Fl(t)))
                ? u._p || ((f.instance = u), (f.state.loading = 5))
                : ((u = un.get(t)),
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
                    un.set(t, u)),
                  pS(s, t, u, f.state))),
            e && i === null)
          )
            throw Error(r(528, ''));
          return f;
        }
        if (e && i !== null) throw Error(r(529, ''));
        return null;
      case 'script':
        return (
          (e = n.async),
          (n = n.src),
          typeof n == 'string' && e && typeof e != 'function' && typeof e != 'symbol'
            ? ((n = $a(n)),
              (e = ma(s).hoistableScripts),
              (i = e.get(n)),
              i || ((i = { type: 'script', instance: null, count: 0, state: null }), e.set(n, i)),
              i)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(r(444, t));
    }
  }
  function Fa(t) {
    return 'href="' + We(t) + '"';
  }
  function Fl(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function qy(t) {
    return Q({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function pS(t, e, n, i) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[Ds] !== !0) {
        i.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[Ds] = !0),
        (e.onload = e.onerror = Wd.bind(null, e)),
        xe(e, 'link', n),
        ue(e),
        t.head.appendChild(e));
    ((i.preload = e),
      e.addEventListener('load', function () {
        return (i.loading |= 1);
      }),
      e.addEventListener('error', function () {
        return (i.loading |= 2);
      }));
  }
  function $a(t) {
    return '[src="' + We(t) + '"]';
  }
  function $l(t) {
    return 'script[async]' + t;
  }
  function Gy(t, e, n) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case 'style':
          var i = t.querySelector('style[data-href~="' + We(n.href) + '"]');
          if (i) return ((e.instance = i), ue(i), i);
          var s = Q({}, n, {
            'data-href': n.href,
            'data-precedence': n.precedence,
            href: null,
            precedence: null,
          });
          return (
            (i = (t.ownerDocument || t).createElement('style')),
            ue(i),
            xe(i, 'style', s),
            Yu(i, n.precedence, t),
            (e.instance = i)
          );
        case 'stylesheet':
          s = Fa(n.href);
          var u = t.querySelector(Fl(s));
          if (u) return ((e.state.loading |= 4), (e.instance = u), ue(u), u);
          ((i = qy(n)),
            (s = un.get(s)) && tf(i, s),
            (u = (t.ownerDocument || t).createElement('link')),
            ue(u));
          var f = u;
          return (
            (f._p = new Promise(function (y, T) {
              ((f.onload = y), (f.onerror = T));
            })),
            xe(u, 'link', i),
            (e.state.loading |= 4),
            Yu(u, n.precedence, t),
            (e.instance = u)
          );
        case 'script':
          return (
            (u = $a(n.src)),
            (s = t.querySelector($l(u)))
              ? ((e.instance = s), ue(s), s)
              : ((i = n),
                (s = un.get(u)) && ((i = Q({}, n)), ef(i, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                ue(s),
                xe(s, 'link', i),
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
        ((i = e.instance), (e.state.loading |= 4), Yu(i, n.precedence, t));
    return e.instance;
  }
  function Yu(t, e, n) {
    for (
      var i = n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),
        s = i.length ? i[i.length - 1] : null,
        u = s,
        f = 0;
      f < i.length;
      f++
    ) {
      var y = i[f];
      if (y.dataset.precedence === e) u = y;
      else if (u !== s) break;
    }
    u
      ? u.parentNode.insertBefore(t, u.nextSibling)
      : ((e = n.nodeType === 9 ? n.head : n), e.insertBefore(t, e.firstChild));
  }
  function tf(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function ef(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var qu = null;
  function Xy(t, e, n) {
    if (qu === null) {
      var i = new Map(),
        s = (qu = new Map());
      s.set(n, i);
    } else ((s = qu), (i = s.get(n)), i || ((i = new Map()), s.set(n, i)));
    if (i.has(t)) return i;
    for (i.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var u = n[s];
      if (
        !(u[dl] || u[me] || (t === 'link' && u.getAttribute('rel') === 'stylesheet')) &&
        u.namespaceURI !== 'http://www.w3.org/2000/svg'
      ) {
        var f = u.getAttribute(e) || '';
        f = t + f;
        var y = i.get(f);
        y ? y.push(u) : i.set(f, [u]);
      }
    }
    return i;
  }
  function nf(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function yS(t, e, n) {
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
  function Qy(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function Zy(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function Ky(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function ky(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += Ky(e)), t.suspenseyImages.push(e)),
      (t = xS.bind(t)),
      e.decode().then(t, t));
  }
  function gS(t, e, n, i) {
    if (
      n.type === 'stylesheet' &&
      (typeof i.media != 'string' || matchMedia(i.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = Fa(i.href),
          u = e.querySelector(Fl(s));
        if (u) {
          ((e = u._p),
            e !== null &&
              typeof e == 'object' &&
              typeof e.then == 'function' &&
              (t.count++, (t = Wl.bind(t)), e.then(t, t)),
            (n.state.loading |= 4),
            (n.instance = u),
            ue(u));
          return;
        }
        ((u = e.ownerDocument || e),
          (i = qy(i)),
          (s = un.get(s)) && tf(i, s),
          (u = u.createElement('link')),
          ue(u));
        var f = u;
        ((f._p = new Promise(function (y, T) {
          ((f.onload = y), (f.onerror = T));
        })),
          xe(u, 'link', i),
          (n.instance = u));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(n, e),
        (e = n.state.preload) &&
          (n.state.loading & 3) === 0 &&
          (t.count++,
          (n = Wl.bind(t)),
          e.addEventListener('load', n),
          e.addEventListener('error', n)));
    }
  }
  var Gu = 0;
  function vS(t, e) {
    return (
      t.stylesheets && t.count === 0 && Qu(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var i = setTimeout(function () {
              if ((t.stylesheets && Qu(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && Gu === 0 && (Gu = 62500 * Ub());
            var s = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && Qu(t, t.stylesheets), t.unsuspend))
                ) {
                  var u = t.unsuspend;
                  ((t.unsuspend = null), u());
                }
              },
              (t.imgBytes > Gu ? 50 : 800) + e
            );
            return (
              (t.unsuspend = n),
              function () {
                ((t.unsuspend = null), clearTimeout(i), clearTimeout(s));
              }
            );
          }
        : null
    );
  }
  function Jy(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) Qu(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function Wl() {
    (this.count--, Jy(this));
  }
  function xS() {
    (this.imgCount--, Jy(this));
  }
  var Xu = null;
  function Qu(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (Xu = new Map()), e.forEach(bS, t), (Xu = null), Wl.call(t)));
  }
  function bS(t, e) {
    if (!(e.state.loading & 4)) {
      var n = Xu.get(t);
      if (n) var i = n.get(null);
      else {
        ((n = new Map()), Xu.set(t, n));
        for (
          var s = t.querySelectorAll('link[data-precedence],style[data-precedence]'), u = 0;
          u < s.length;
          u++
        ) {
          var f = s[u];
          (f.nodeName === 'LINK' || f.getAttribute('media') !== 'not all') &&
            (n.set(f.dataset.precedence, f), (i = f));
        }
        i && n.set(null, i);
      }
      ((s = e.instance),
        (f = s.getAttribute('data-precedence')),
        (u = n.get(f) || i),
        u === i && n.set(null, s),
        n.set(f, s),
        this.count++,
        (i = Wl.bind(this)),
        s.addEventListener('load', i),
        s.addEventListener('error', i),
        u
          ? u.parentNode.insertBefore(s, u.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(s, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var Wa = {
    $$typeof: Ct,
    Provider: null,
    Consumer: null,
    _currentValue: de,
    _currentValue2: de,
    _threadCount: 0,
  };
  function SS(t, e, n, i, s, u, f, y, T) {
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
      (this.expirationTimes = Uo(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Uo(0)),
      (this.hiddenUpdates = Uo(null)),
      (this.identifierPrefix = i),
      (this.onUncaughtError = s),
      (this.onCaughtError = u),
      (this.onRecoverableError = f),
      (this.pooledCache = null),
      (this.pooledCacheLanes = 0),
      (this.formState = T),
      (this.transitionTypes = null),
      (this.incompleteTransitions = new Map()));
  }
  function Py(t, e, n, i, s, u, f, y, T, M, R, B) {
    return (
      (t = new SS(t, e, n, f, T, M, R, B, y)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = ze(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = gr()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: i, isDehydrated: n, cache: e }),
      Sr(u),
      t
    );
  }
  function Fy(t) {
    return t ? ((t = Ea), t) : Ea;
  }
  function $y(t, e, n, i, s, u) {
    ((s = Fy(s)),
      i.context === null ? (i.context = s) : (i.pendingContext = s),
      (i = ci(e)),
      (i.payload = { element: n }),
      (u = u === void 0 ? null : u),
      u !== null && (i.callback = u),
      (n = fi(t, i, e)),
      n !== null && (Be(n, t, e), Dl(n, t, e)));
  }
  function Wy(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function af(t, e) {
    (Wy(t, e), (t = t.alternate) && Wy(t, e));
  }
  function Iy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Li(t, 67108864);
      (e !== null && Be(e, t, 67108864), af(t, 67108864));
    }
  }
  function t0(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Pe();
      e = Bo(e);
      var n = Li(t, e);
      (n !== null && Be(n, t, e), af(t, e));
    }
  }
  var Ia = !0;
  function TS(t, e, n, i) {
    var s = tt.T;
    tt.T = null;
    var u = ut.p;
    try {
      ((ut.p = 2), lf(t, e, n, i));
    } finally {
      ((ut.p = u), (tt.T = s));
    }
  }
  function wS(t, e, n, i) {
    var s = tt.T;
    tt.T = null;
    var u = ut.p;
    try {
      ((ut.p = 8), lf(t, e, n, i));
    } finally {
      ((ut.p = u), (tt.T = s));
    }
  }
  function lf(t, e, n, i) {
    if (Ia) {
      var s = sf(i);
      if (s === null) (Hc(t, e, i, Zu, n), n0(t, i));
      else if (AS(s, t, e, n, i)) i.stopPropagation();
      else if ((n0(t, i), e & 4 && -1 < ES.indexOf(t))) {
        for (; s !== null;) {
          var u = ha(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var f = zi(u.pendingLanes);
                  if (f !== 0) {
                    var y = u;
                    for (y.pendingLanes |= 2, y.entangledLanes |= 2; f;) {
                      var T = 1 << (31 - Ge(f));
                      ((y.entanglements[1] |= T), (f &= ~T));
                    }
                    (jn(u), (Nt & 6) === 0 && ((ju = Ye() + 500), Zl(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((y = Li(u, 2)), y !== null && Be(y, u, 2), zu(), af(u, 2));
            }
          if (((u = sf(i)), u === null && Hc(t, e, i, Zu, n), u === s)) break;
          s = u;
        }
        s !== null && i.stopPropagation();
      } else Hc(t, e, i, null, n);
    }
  }
  function sf(t) {
    return ((t = Qo(t)), uf(t));
  }
  var Zu = null;
  function uf(t) {
    if (((Zu = null), (t = _i(t)), t !== null)) {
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
    return ((Zu = t), null);
  }
  function e0(t) {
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
        switch (U1()) {
          case Yd:
            return 2;
          case qd:
            return 8;
          case Es:
          case B1:
            return 32;
          case Gd:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var of = !1,
    wi = null,
    Ei = null,
    Ai = null,
    Il = new Map(),
    ts = new Map(),
    Ni = [],
    ES =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function n0(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        wi = null;
        break;
      case 'dragenter':
      case 'dragleave':
        Ei = null;
        break;
      case 'mouseover':
      case 'mouseout':
        Ai = null;
        break;
      case 'pointerover':
      case 'pointerout':
        Il.delete(e.pointerId);
        break;
      case 'gotpointercapture':
      case 'lostpointercapture':
        ts.delete(e.pointerId);
    }
  }
  function es(t, e, n, i, s, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: i,
          nativeEvent: u,
          targetContainers: [s],
        }),
        e !== null && ((e = ha(e)), e !== null && Iy(e)),
        t)
      : ((t.eventSystemFlags |= i),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function AS(t, e, n, i, s) {
    switch (e) {
      case 'focusin':
        return ((wi = es(wi, t, e, n, i, s)), !0);
      case 'dragenter':
        return ((Ei = es(Ei, t, e, n, i, s)), !0);
      case 'mouseover':
        return ((Ai = es(Ai, t, e, n, i, s)), !0);
      case 'pointerover':
        var u = s.pointerId;
        return (Il.set(u, es(Il.get(u) || null, t, e, n, i, s)), !0);
      case 'gotpointercapture':
        return ((u = s.pointerId), ts.set(u, es(ts.get(u) || null, t, e, n, i, s)), !0);
    }
    return !1;
  }
  function i0(t) {
    var e = _i(t.target);
    if (e !== null) {
      var n = h(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = d(n)), e !== null)) {
            ((t.blockedOn = e),
              Pd(t.priority, function () {
                t0(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = m(n)), e !== null)) {
            ((t.blockedOn = e),
              Pd(t.priority, function () {
                t0(n);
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
  function Ku(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var n = sf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var i = new n.constructor(n.type, n);
        ((Xo = i), n.target.dispatchEvent(i), (Xo = null));
      } else return ((e = ha(n)), e !== null && Iy(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function a0(t, e, n) {
    Ku(t) && n.delete(e);
  }
  function NS() {
    ((of = !1),
      wi !== null && Ku(wi) && (wi = null),
      Ei !== null && Ku(Ei) && (Ei = null),
      Ai !== null && Ku(Ai) && (Ai = null),
      Il.forEach(a0),
      ts.forEach(a0));
  }
  function ku(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      of || ((of = !0), a.unstable_scheduleCallback(a.unstable_NormalPriority, NS)));
  }
  var Ju = null;
  function l0(t) {
    Ju !== t &&
      ((Ju = t),
      a.unstable_scheduleCallback(a.unstable_NormalPriority, function () {
        Ju === t && (Ju = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            i = t[e + 1],
            s = t[e + 2];
          if (typeof i != 'function') {
            if (uf(i || n) === null) continue;
            break;
          }
          var u = ha(n);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            Gr(u, { pending: !0, data: s, method: n.method, action: i }, i, s));
        }
      }));
  }
  function tl(t) {
    function e(T) {
      return ku(T, t);
    }
    (wi !== null && ku(wi, t),
      Ei !== null && ku(Ei, t),
      Ai !== null && ku(Ai, t),
      Il.forEach(e),
      ts.forEach(e));
    for (var n = 0; n < Ni.length; n++) {
      var i = Ni[n];
      i.blockedOn === t && (i.blockedOn = null);
    }
    for (; 0 < Ni.length && ((n = Ni[0]), n.blockedOn === null);)
      (i0(n), n.blockedOn === null && Ni.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (i = 0; i < n.length; i += 3) {
        var s = n[i],
          u = n[i + 1],
          f = s[Re] || null;
        if (typeof u == 'function') f || l0(n);
        else if (f) {
          var y = null;
          if (u && u.hasAttribute('formAction')) {
            if (((s = u), (f = u[Re] || null))) y = f.formAction;
            else if (uf(s) !== null) continue;
          } else y = f.action;
          (typeof y == 'function' ? (n[i + 1] = y) : (n.splice(i, 3), (i -= 3)), l0(n));
        }
      }
  }
  function s0() {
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
      (s !== null && (s(), (s = null)), i || setTimeout(n, 20));
    }
    function n() {
      if (!i && !navigation.transition) {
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
      var i = !1,
        s = null;
      return (
        navigation.addEventListener('navigate', t),
        navigation.addEventListener('navigatesuccess', e),
        navigation.addEventListener('navigateerror', e),
        setTimeout(n, 100),
        function () {
          ((i = !0),
            navigation.removeEventListener('navigate', t),
            navigation.removeEventListener('navigatesuccess', e),
            navigation.removeEventListener('navigateerror', e),
            s !== null && (s(), (s = null)));
        }
      );
    }
  }
  function rf(t) {
    this._internalRoot = t;
  }
  ((Pu.prototype.render = rf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(r(409));
      var n = e.current,
        i = Pe();
      $y(n, i, t, e, null, null);
    }),
    (Pu.prototype.unmount = rf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          ($y(t.current, 2, null, t, null, null), zu(), (e[da] = null));
        }
      }));
  function Pu(t) {
    this._internalRoot = t;
  }
  Pu.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = Jd();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Ni.length && e !== 0 && e < Ni[n].priority; n++);
      (Ni.splice(n, 0, t), n === 0 && i0(t));
    }
  };
  var u0 = l.version;
  if (u0 !== '19.3.1') throw Error(r(527, u0, '19.3.1'));
  ut.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(r(188))
        : ((t = Object.keys(t).join(',')), Error(r(268, t)));
    return ((t = g(e)), (t = t !== null ? v(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var CS = {
    bundleType: 0,
    version: '19.3.1',
    rendererPackageName: 'react-dom',
    currentDispatcherRef: tt,
    reconcilerVersion: '19.3.1',
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < 'u') {
    var Fu = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Fu.isDisabled && Fu.supportsFiber)
      try {
        ((rl = Fu.inject(CS)), (qe = Fu));
      } catch {}
  }
  return (
    (is.createRoot = function (t, e) {
      if (!c(t)) throw Error(r(299));
      var n = !1,
        i = '',
        s = Fm,
        u = $m,
        f = Wm;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (i = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (f = e.onRecoverableError)),
        (e = Py(t, 1, !1, null, null, n, i, null, s, u, f, s0)),
        (t[da] = e.current),
        Lc(t),
        new rf(e)
      );
    }),
    (is.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(r(299));
      var i = !1,
        s = '',
        u = Fm,
        f = $m,
        y = Wm,
        T = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (i = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (u = n.onUncaughtError),
          n.onCaughtError !== void 0 && (f = n.onCaughtError),
          n.onRecoverableError !== void 0 && (y = n.onRecoverableError),
          n.formState !== void 0 && (T = n.formState)),
        (e = Py(t, 1, !0, e, n ?? null, i, s, T, u, f, y, s0)),
        (e.context = Fy(null)),
        (n = e.current),
        (i = Pe()),
        (i = Bo(i)),
        (s = ci(i)),
        (s.callback = null),
        fi(n, s, i),
        (n = i),
        (e.current.lanes = n),
        fl(e, n),
        jn(e),
        (t[da] = e.current),
        Lc(t),
        new Pu(e)
      );
    }),
    (is.version = '19.3.1'),
    is
  );
}
var g0;
function BS() {
  if (g0) return df.exports;
  g0 = 1;
  function a() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > 'u' ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != 'function'
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (l) {
        console.error(l);
      }
  }
  return (a(), (df.exports = US()), df.exports);
}
var LS = BS();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const HS = (a) => a.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  Gg = (...a) =>
    a
      .filter((l, o, r) => !!l && l.trim() !== '' && r.indexOf(l) === o)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var YS = {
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
 */ const qS = L.forwardRef(
  (
    {
      color: a = 'currentColor',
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
    L.createElement(
      'svg',
      {
        ref: x,
        ...YS,
        width: l,
        height: l,
        stroke: a,
        strokeWidth: r ? (Number(o) * 24) / Number(l) : o,
        className: Gg('lucide', c),
        ...m,
      },
      [...d.map(([g, v]) => L.createElement(g, v)), ...(Array.isArray(h) ? h : [h])]
    )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const _t = (a, l) => {
  const o = L.forwardRef(({ className: r, ...c }, h) =>
    L.createElement(qS, { ref: h, iconNode: l, className: Gg(`lucide-${HS(a)}`, r), ...c })
  );
  return ((o.displayName = `${a}`), o);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const GS = _t('Bell', [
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
 */ const Xg = _t('Cast', [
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
 */ const XS = _t('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Qg = _t('CircleCheck', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const QS = _t('Copy', [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const yf = _t('Disc3', [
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
 */ const ZS = _t('Download', [
  ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ['polyline', { points: '7 10 12 15 17 10', key: '2ggqvy' }],
  ['line', { x1: '12', x2: '12', y1: '15', y2: '3', key: '1vk2je' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const KS = _t('FolderOpen', [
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
 */ const kS = _t('HardDriveDownload', [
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
 */ const v0 = _t('House', [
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
 */ const x0 = _t('Library', [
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
 */ const JS = _t('LoaderCircle', [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const PS = _t('LogOut', [
  ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ['polyline', { points: '16 17 21 12 16 7', key: '1gabdz' }],
  ['line', { x1: '21', x2: '9', y1: '12', y2: '12', key: '1uyos4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const FS = _t('Maximize2', [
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
 */ const ud = _t('Pause', [
  ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1', key: 'zuxfzm' }],
  ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1', key: '1okwgv' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const xs = _t('Play', [['polygon', { points: '6 3 20 12 6 21 6 3', key: '1oa8hb' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const od = _t('QrCode', [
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
 */ const $S = _t('RefreshCw', [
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
 */ const b0 = _t('Search', [
  ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ['path', { d: 'm21 21-4.3-4.3', key: '1qie3q' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const WS = _t('ShieldCheck', [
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
 */ const rd = _t('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const cd = _t('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Zg = _t('Sparkles', [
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
 */ const To = _t('Store', [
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
 */ const IS = _t('TriangleAlert', [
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
 */ const fd = _t('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const t2 = _t('UserCheck', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['polyline', { points: '16 11 18 13 22 9', key: '1pwet4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zf = _t('Users', [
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
 */ const ms = _t('X', [
    ['path', { d: 'M18 6 6 18', key: '1bl5f8' }],
    ['path', { d: 'm6 6 12 12', key: 'd8bk6v' }],
  ]),
  dd = L.createContext({});
function ca(a) {
  const l = L.useRef(null);
  return (l.current === null && (l.current = a()), l.current);
}
const e2 = typeof window < 'u',
  wo = e2 ? L.useLayoutEffect : L.useEffect,
  Eo = L.createContext(null);
function hd(a, l) {
  a.indexOf(l) === -1 && a.push(l);
}
function fo(a, l) {
  const o = a.indexOf(l);
  o > -1 && a.splice(o, 1);
}
function n2([...a], l, o) {
  const r = l < 0 ? a.length + l : l;
  if (r >= 0 && r < a.length) {
    const c = o < 0 ? a.length + o : o,
      [h] = a.splice(l, 1);
    a.splice(c, 0, h);
  }
  return a;
}
const _n = (a, l, o) => (o > l ? l : o < a ? a : o);
let Ao = () => {};
const ji = {},
  Kg = (a) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(a),
  kg = (a) => typeof a == 'object' && a !== null,
  Jg = (a) => /^0[^.\s]+$/u.test(a);
function Pg(a) {
  let l;
  return () => (l === void 0 && (l = a()), l);
}
const rn = (a) => a,
  bs = (...a) => a.reduce((l, o) => (r) => o(l(r))),
  ps = (a, l, o) => {
    const r = l - a;
    return r ? (o - a) / r : 1;
  };
class md {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (hd(this.subscriptions, l), () => fo(this.subscriptions, l));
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
const $e = (a) => a * 1e3,
  on = (a) => a / 1e3,
  Fg = (a, l) => (l ? a * (1e3 / l) : 0),
  $g = (a, l, o) => (((1 - 3 * o + 3 * l) * a + (3 * o - 6 * l)) * a + 3 * l) * a,
  i2 = 1e-7,
  a2 = 12;
function l2(a, l, o, r, c) {
  let h,
    d,
    m = 0;
  do ((d = l + (o - l) / 2), (h = $g(d, r, c) - a), h > 0 ? (o = d) : (l = d));
  while (Math.abs(h) > i2 && ++m < a2);
  return d;
}
function Ss(a, l, o, r) {
  if (a === l && o === r) return rn;
  const c = (h) => l2(h, 0, 1, a, o);
  return (h) => (h === 0 || h === 1 ? h : $g(c(h), l, r));
}
const Wg = (a) => (l) => (l <= 0.5 ? a(2 * l) / 2 : (2 - a(2 * (1 - l))) / 2),
  Ig = (a) => (l) => 1 - a(1 - l),
  tv = Ss(0.33, 1.53, 0.69, 0.99),
  pd = Ig(tv),
  ev = Wg(pd),
  nv = (a) => (a >= 1 ? 1 : (a *= 2) < 1 ? 0.5 * pd(a) : 0.5 * (2 - Math.pow(2, -10 * (a - 1)))),
  yd = (a) => 1 - Math.sin(Math.acos(a)),
  iv = Ig(yd),
  av = Wg(yd),
  s2 = Ss(0.42, 0, 1, 1),
  u2 = Ss(0, 0, 0.58, 1),
  lv = Ss(0.42, 0, 0.58, 1),
  o2 = (a) => Array.isArray(a) && typeof a[0] != 'number',
  sv = (a) => Array.isArray(a) && typeof a[0] == 'number',
  r2 = {
    linear: rn,
    easeIn: s2,
    easeInOut: lv,
    easeOut: u2,
    circIn: yd,
    circInOut: av,
    circOut: iv,
    backIn: pd,
    backInOut: ev,
    backOut: tv,
    anticipate: nv,
  },
  c2 = (a) => typeof a == 'string',
  S0 = (a) => {
    if (sv(a)) {
      Ao(a.length === 4);
      const [l, o, r, c] = a;
      return Ss(l, o, r, c);
    } else if (c2(a)) return r2[a];
    return a;
  },
  $u = [
    'setup',
    'read',
    'resolveKeyframes',
    'preUpdate',
    'update',
    'preRender',
    'render',
    'postRender',
  ];
function f2(a) {
  let l = new Set(),
    o = new Set(),
    r = !1,
    c = !1;
  const h = new WeakSet();
  let d = { delta: 0, timestamp: 0, isProcessing: !1 };
  function m(g) {
    (h.has(g) && (x.schedule(g), a()), g(d));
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
const d2 = 40;
function uv(a, l) {
  let o = !1,
    r = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    h = () => (o = !0),
    d = $u.reduce((Y, G) => ((Y[G] = f2(h)), Y), {}),
    {
      setup: m,
      read: x,
      resolveKeyframes: g,
      preUpdate: v,
      update: p,
      preRender: S,
      render: E,
      postRender: D,
    } = d,
    V = () => {
      const Y = ji.useManualTiming,
        G = Y ? c.timestamp : performance.now();
      ((o = !1),
        Y || (c.delta = r ? 1e3 / 60 : Math.max(Math.min(G - c.timestamp, d2), 1)),
        (c.timestamp = G),
        (c.isProcessing = !0),
        m.process(c),
        x.process(c),
        g.process(c),
        v.process(c),
        p.process(c),
        S.process(c),
        E.process(c),
        D.process(c),
        (c.isProcessing = !1),
        o && l && ((r = !1), a(V)));
    },
    z = () => {
      ((o = !0), (r = !0), c.isProcessing || a(V));
    };
  return {
    schedule: $u.reduce((Y, G) => {
      const P = d[G];
      return ((Y[G] = (ot, Q = !1, X = !1) => (o || z(), P.schedule(ot, Q, X))), Y);
    }, {}),
    cancel: (Y) => {
      for (let G = 0; G < $u.length; G++) d[$u[G]].cancel(Y);
    },
    state: c,
    steps: d,
  };
}
const {
  schedule: Bt,
  cancel: Wn,
  state: Se,
  steps: gf,
} = uv(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : rn, !0);
let io;
function h2() {
  io = void 0;
}
const De = {
    now: () => (
      io === void 0 &&
        De.set(Se.isProcessing || ji.useManualTiming ? Se.timestamp : performance.now()),
      io
    ),
    set: (a) => {
      ((io = a), queueMicrotask(h2));
    },
  },
  ov = (a) => (l) => typeof l == 'string' && l.startsWith(a),
  rv = ov('--'),
  m2 = ov('var(--'),
  gd = (a) => (m2(a) ? p2.test(a.split('/*')[0].trim()) : !1),
  p2 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function T0(a) {
  return typeof a != 'string' ? !1 : a.split('/*')[0].includes('var(--');
}
const sl = { test: (a) => typeof a == 'number', parse: parseFloat, transform: (a) => a },
  ys = { ...sl, transform: (a) => _n(0, 1, a) },
  Wu = { ...sl, default: 1 },
  us = (a) => Math.round(a * 1e5) / 1e5,
  vd = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function y2(a) {
  return a == null;
}
const g2 =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  xd = (a, l) => (o) =>
    !!(
      (typeof o == 'string' && g2.test(o) && o.startsWith(a)) ||
      (l && !y2(o) && Object.prototype.hasOwnProperty.call(o, l))
    ),
  cv = (a, l, o) => (r) => {
    if (typeof r != 'string') return r;
    const [c, h, d, m] = r.match(vd);
    return {
      [a]: parseFloat(c),
      [l]: parseFloat(h),
      [o]: parseFloat(d),
      alpha: m !== void 0 ? parseFloat(m) : 1,
    };
  },
  v2 = (a) => _n(0, 255, a),
  vf = { ...sl, transform: (a) => Math.round(v2(a)) },
  aa = {
    test: xd('rgb', 'red'),
    parse: cv('red', 'green', 'blue'),
    transform: ({ red: a, green: l, blue: o, alpha: r = 1 }) =>
      'rgba(' +
      vf.transform(a) +
      ', ' +
      vf.transform(l) +
      ', ' +
      vf.transform(o) +
      ', ' +
      us(ys.transform(r)) +
      ')',
  };
function x2(a) {
  let l = '',
    o = '',
    r = '',
    c = '';
  return (
    a.length > 5
      ? ((l = a.substring(1, 3)),
        (o = a.substring(3, 5)),
        (r = a.substring(5, 7)),
        (c = a.substring(7, 9)))
      : ((l = a.substring(1, 2)),
        (o = a.substring(2, 3)),
        (r = a.substring(3, 4)),
        (c = a.substring(4, 5)),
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
const _f = { test: xd('#'), parse: x2, transform: aa.transform },
  Ts = (a) => ({
    test: (l) => typeof l == 'string' && l.endsWith(a) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${a}`,
  }),
  $n = Ts('deg'),
  zn = Ts('%'),
  I = Ts('px'),
  b2 = Ts('vh'),
  S2 = Ts('vw'),
  w0 = { ...zn, parse: (a) => zn.parse(a) / 100, transform: (a) => zn.transform(a * 100) },
  nl = {
    test: xd('hsl', 'hue'),
    parse: cv('hue', 'saturation', 'lightness'),
    transform: ({ hue: a, saturation: l, lightness: o, alpha: r = 1 }) =>
      'hsla(' +
      Math.round(a) +
      ', ' +
      zn.transform(us(l)) +
      ', ' +
      zn.transform(us(o)) +
      ', ' +
      us(ys.transform(r)) +
      ')',
  },
  ne = {
    test: (a) => aa.test(a) || _f.test(a) || nl.test(a),
    parse: (a) => (aa.test(a) ? aa.parse(a) : nl.test(a) ? nl.parse(a) : _f.parse(a)),
    transform: (a) =>
      typeof a == 'string' ? a : a.hasOwnProperty('red') ? aa.transform(a) : nl.transform(a),
    getAnimatableNone: (a) => {
      const l = ne.parse(a);
      return ((l.alpha = 0), ne.transform(l));
    },
  },
  T2 =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function w2(a) {
  var l, o;
  return (
    isNaN(a) &&
    typeof a == 'string' &&
    (((l = a.match(vd)) == null ? void 0 : l.length) || 0) +
      (((o = a.match(T2)) == null ? void 0 : o.length) || 0) >
      0
  );
}
const fv = 'number',
  dv = 'color',
  E2 = 'var',
  A2 = 'var(',
  E0 = '${}',
  N2 =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ll(a) {
  const l = a.toString(),
    o = [],
    r = { color: [], number: [], var: [] },
    c = [];
  let h = 0;
  const m = l
    .replace(
      N2,
      (x) => (
        ne.test(x)
          ? (r.color.push(h), c.push(dv), o.push(ne.parse(x)))
          : x.startsWith(A2)
            ? (r.var.push(h), c.push(E2), o.push(x))
            : (r.number.push(h), c.push(fv), o.push(parseFloat(x))),
        ++h,
        E0
      )
    )
    .split(E0);
  return { values: o, split: m, indexes: r, types: c };
}
function C2(a) {
  return ll(a).values;
}
function hv({ split: a, types: l }) {
  const o = a.length;
  return (r) => {
    let c = '';
    for (let h = 0; h < o; h++)
      if (((c += a[h]), r[h] !== void 0)) {
        const d = l[h];
        d === fv ? (c += us(r[h])) : d === dv ? (c += ne.transform(r[h])) : (c += r[h]);
      }
    return c;
  };
}
function M2(a) {
  return hv(ll(a));
}
const D2 = (a) => (typeof a == 'number' ? 0 : ne.test(a) ? ne.getAnimatableNone(a) : a),
  j2 = (a, l) => (typeof a == 'number' ? (l != null && l.trim().endsWith('/') ? a : 0) : D2(a));
function O2(a) {
  const l = ll(a);
  return hv(l)(l.values.map((r, c) => j2(r, l.split[c])));
}
const xn = { test: w2, parse: C2, createTransformer: M2, getAnimatableNone: O2 };
function xf(a, l, o) {
  return (
    o < 0 && (o += 1),
    o > 1 && (o -= 1),
    o < 1 / 6 ? a + (l - a) * 6 * o : o < 1 / 2 ? l : o < 2 / 3 ? a + (l - a) * (2 / 3 - o) * 6 : a
  );
}
function R2({ hue: a, saturation: l, lightness: o, alpha: r }) {
  ((a /= 360), (l /= 100), (o /= 100));
  let c = 0,
    h = 0,
    d = 0;
  if (!l) c = h = d = o;
  else {
    const m = o < 0.5 ? o * (1 + l) : o + l - o * l,
      x = 2 * o - m;
    ((c = xf(x, m, a + 1 / 3)), (h = xf(x, m, a)), (d = xf(x, m, a - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(h * 255),
    blue: Math.round(d * 255),
    alpha: r,
  };
}
function ho(a, l) {
  return (o) => (o > 0 ? l : a);
}
const Ut = (a, l, o) => a + (l - a) * o,
  bf = (a, l, o) => {
    const r = a * a,
      c = o * (l * l - r) + r;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  z2 = [_f, aa, nl],
  _2 = (a) => z2.find((l) => l.test(a));
function A0(a) {
  const l = _2(a);
  if (!l) return !1;
  let o = l.parse(a);
  return (l === nl && (o = R2(o)), o);
}
const N0 = (a, l) => {
    const o = A0(a),
      r = A0(l);
    if (!o || !r) return ho(a, l);
    const c = { ...o };
    return (h) => (
      (c.red = bf(o.red, r.red, h)),
      (c.green = bf(o.green, r.green, h)),
      (c.blue = bf(o.blue, r.blue, h)),
      (c.alpha = Ut(o.alpha, r.alpha, h)),
      aa.transform(c)
    );
  },
  Vf = new Set(['none', 'hidden']);
function V2(a, l) {
  return Vf.has(a) ? (o) => (o <= 0 ? a : l) : (o) => (o >= 1 ? l : a);
}
function U2(a, l) {
  return (o) => Ut(a, l, o);
}
function bd(a) {
  return typeof a == 'number'
    ? U2
    : typeof a == 'string'
      ? gd(a)
        ? ho
        : ne.test(a)
          ? N0
          : H2
      : Array.isArray(a)
        ? mv
        : typeof a == 'object'
          ? ne.test(a)
            ? N0
            : B2
          : ho;
}
function mv(a, l) {
  const o = [...a],
    r = o.length,
    c = a.map((h, d) => bd(h)(h, l[d]));
  return (h) => {
    for (let d = 0; d < r; d++) o[d] = c[d](h);
    return o;
  };
}
function B2(a, l) {
  const o = { ...a, ...l },
    r = {};
  for (const c in o) a[c] !== void 0 && l[c] !== void 0 && (r[c] = bd(a[c])(a[c], l[c]));
  return (c) => {
    for (const h in r) o[h] = r[h](c);
    return o;
  };
}
function L2(a, l) {
  const o = [],
    r = { color: 0, var: 0, number: 0 };
  for (let c = 0; c < l.values.length; c++) {
    const h = l.types[c],
      d = a.indexes[h][r[h]],
      m = a.values[d] ?? 0;
    ((o[c] = m), r[h]++);
  }
  return o;
}
const H2 = (a, l) => {
  const o = xn.createTransformer(l),
    r = ll(a),
    c = ll(l);
  return r.indexes.var.length === c.indexes.var.length &&
    r.indexes.color.length === c.indexes.color.length &&
    r.indexes.number.length >= c.indexes.number.length
    ? (Vf.has(a) && !c.values.length) || (Vf.has(l) && !r.values.length)
      ? V2(a, l)
      : bs(mv(L2(r, c), c.values), o)
    : ho(a, l);
};
function pv(a, l, o) {
  return typeof a == 'number' && typeof l == 'number' && typeof o == 'number'
    ? Ut(a, l, o)
    : bd(a)(a, l);
}
const Y2 = (a) => {
    const l = ({ timestamp: o }) => a(o);
    return {
      start: (o = !0) => Bt.update(l, o),
      stop: () => Wn(l),
      now: () => (Se.isProcessing ? Se.timestamp : De.now()),
    };
  },
  yv = (a, l, o = 10) => {
    let r = '';
    const c = Math.max(Math.round(l / o), 2);
    for (let h = 0; h < c; h++) r += Math.round(a(h / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${r.substring(0, r.length - 2)})`;
  },
  mo = 2e4;
function Sd(a) {
  let l = 0;
  const o = 50;
  let r = a.next(l);
  for (; !r.done && l < mo;) ((l += o), (r = a.next(l)));
  return l >= mo ? 1 / 0 : l;
}
function q2(a, l = 100, o) {
  const r = o({ ...a, keyframes: [0, l] }),
    c = Math.min(Sd(r), mo);
  return { type: 'keyframes', ease: (h) => r.next(c * h).value / l, duration: on(c) };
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
function Uf(a, l) {
  return a * Math.sqrt(1 - l * l);
}
const G2 = 12;
function X2(a, l, o) {
  let r = o;
  for (let c = 1; c < G2; c++) r = r - a(r) / l(r);
  return r;
}
const Sf = 0.001;
function Q2({
  duration: a = Kt.duration,
  bounce: l = Kt.bounce,
  velocity: o = Kt.velocity,
  mass: r = Kt.mass,
}) {
  let c,
    h,
    d = 1 - l;
  ((d = _n(Kt.minDamping, Kt.maxDamping, d)),
    (a = _n(Kt.minDuration, Kt.maxDuration, on(a))),
    d < 1
      ? ((c = (g) => {
          const v = g * d,
            p = v * a,
            S = v - o,
            E = Uf(g, d),
            D = Math.exp(-p);
          return Sf - (S / E) * D;
        }),
        (h = (g) => {
          const p = g * d * a,
            S = p * o + o,
            E = Math.pow(d, 2) * Math.pow(g, 2) * a,
            D = Math.exp(-p),
            V = Uf(Math.pow(g, 2), d);
          return ((-c(g) + Sf > 0 ? -1 : 1) * ((S - E) * D)) / V;
        }))
      : ((c = (g) => {
          const v = Math.exp(-g * a),
            p = (g - o) * a + 1;
          return -Sf + v * p;
        }),
        (h = (g) => {
          const v = Math.exp(-g * a),
            p = (o - g) * (a * a);
          return v * p;
        })));
  const m = 5 / a,
    x = X2(c, h, m);
  if (((a = $e(a)), isNaN(x))) return { stiffness: Kt.stiffness, damping: Kt.damping, duration: a };
  {
    const g = Math.pow(x, 2) * r;
    return { stiffness: g, damping: d * 2 * Math.sqrt(r * g), duration: a };
  }
}
const Z2 = ['duration', 'bounce'],
  K2 = ['stiffness', 'damping', 'mass'];
function C0(a, l) {
  return l.some((o) => a[o] !== void 0);
}
function k2(a) {
  let l = {
    velocity: Kt.velocity,
    stiffness: Kt.stiffness,
    damping: Kt.damping,
    mass: Kt.mass,
    isResolvedFromDuration: !1,
    ...a,
  };
  if (!C0(a, K2) && C0(a, Z2))
    if (((l.velocity = 0), a.visualDuration)) {
      const o = a.visualDuration,
        r = (2 * Math.PI) / (o * 1.2),
        c = r * r,
        h = 2 * _n(0.05, 1, 1 - (a.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: Kt.mass, stiffness: c, damping: h };
    } else {
      const o = Q2({ ...a, velocity: 0 });
      ((l = { ...l, ...o, mass: Kt.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function po(a = Kt.visualDuration, l = Kt.bounce) {
  const o = typeof a != 'object' ? { visualDuration: a, keyframes: [0, 1], bounce: l } : a;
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
    } = k2({ ...o, velocity: -on(o.velocity || 0) }),
    D = S || 0,
    V = g / (2 * Math.sqrt(x * v)),
    z = d - h,
    _ = on(Math.sqrt(x / v)),
    H = Math.abs(z) < 5;
  (r || (r = H ? Kt.restSpeed.granular : Kt.restSpeed.default),
    c || (c = H ? Kt.restDelta.granular : Kt.restDelta.default));
  let Y, G, P, ot, Q, X;
  if (V < 1)
    ((P = Uf(_, V)),
      (ot = (D + V * _ * z) / P),
      (Y = (k) => {
        const mt = Math.exp(-V * _ * k);
        return d - mt * (ot * Math.sin(P * k) + z * Math.cos(P * k));
      }),
      (Q = V * _ * ot + z * P),
      (X = V * _ * z - ot * P),
      (G = (k) => Math.exp(-V * _ * k) * (Q * Math.sin(P * k) + X * Math.cos(P * k))));
  else if (V === 1) {
    Y = (mt) => d - Math.exp(-_ * mt) * (z + (D + _ * z) * mt);
    const k = D + _ * z;
    G = (mt) => Math.exp(-_ * mt) * (_ * k * mt - D);
  } else {
    const k = _ * Math.sqrt(V * V - 1);
    Y = (Pt) => {
      const Ct = Math.exp(-V * _ * Pt),
        Z = Math.min(k * Pt, 300);
      return d - (Ct * ((D + V * _ * z) * Math.sinh(Z) + k * z * Math.cosh(Z))) / k;
    };
    const mt = (D + V * _ * z) / k,
      yt = V * _ * mt - z * k,
      ie = V * _ * z - mt * k;
    G = (Pt) => {
      const Ct = Math.exp(-V * _ * Pt),
        Z = Math.min(k * Pt, 300);
      return Ct * (yt * Math.sinh(Z) + ie * Math.cosh(Z));
    };
  }
  const at = {
    calculatedDuration: (E && p) || null,
    velocity: (k) => $e(G(k)),
    next: (k) => {
      if (!E && V < 1) {
        const yt = Math.exp(-V * _ * k),
          ie = Math.sin(P * k),
          Pt = Math.cos(P * k),
          Ct = d - yt * (ot * ie + z * Pt),
          Z = $e(yt * (Q * ie + X * Pt));
        return (
          (m.done = Math.abs(Z) <= r && Math.abs(d - Ct) <= c),
          (m.value = m.done ? d : Ct),
          m
        );
      }
      const mt = Y(k);
      if (E) m.done = k >= p;
      else {
        const yt = $e(G(k));
        m.done = Math.abs(yt) <= r && Math.abs(d - mt) <= c;
      }
      return ((m.value = m.done ? d : mt), m);
    },
    toString: () => {
      const k = Math.min(Sd(at), mo),
        mt = yv((yt) => at.next(k * yt).value, k, 30);
      return k + 'ms ' + mt;
    },
    toTransition: () => {},
  };
  return at;
}
po.applyToOptions = (a) => {
  const l = q2(a, 100, po);
  return ((a.ease = l.ease), (a.duration = $e(l.duration)), (a.type = 'keyframes'), a);
};
const J2 = 5;
function gv(a, l, o) {
  const r = Math.max(l - J2, 0);
  return Fg(o - a(r), l - r);
}
function Bf({
  keyframes: a,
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
  const p = a[0],
    S = { done: !1, value: p },
    E = (X) => (m !== void 0 && X < m) || (x !== void 0 && X > x),
    D = (X) => (m === void 0 ? x : x === void 0 || Math.abs(m - X) < Math.abs(x - X) ? m : x);
  let V = o * l;
  const z = p + V,
    _ = d === void 0 ? z : d(z);
  _ !== z && (V = _ - p);
  const H = (X) => -V * Math.exp(-X / r),
    Y = (X) => _ + H(X),
    G = (X) => {
      const at = H(X),
        k = Y(X);
      ((S.done = Math.abs(at) <= g), (S.value = S.done ? _ : k));
    };
  let P, ot;
  const Q = (X) => {
    E(S.value) &&
      ((P = X),
      (ot = po({
        keyframes: [S.value, D(S.value)],
        velocity: gv(Y, X, S.value),
        damping: c,
        stiffness: h,
        restDelta: g,
        restSpeed: v,
      })));
  };
  return (
    Q(0),
    {
      calculatedDuration: null,
      next: (X) => {
        let at = !1;
        return (
          !ot && P === void 0 && ((at = !0), G(X), Q(X)),
          P !== void 0 && X >= P ? ot.next(X - P) : (!at && G(X), S)
        );
      },
    }
  );
}
function P2(a, l, o) {
  const r = [],
    c = o || ji.mix || pv,
    h = a.length - 1;
  for (let d = 0; d < h; d++) {
    let m = c(a[d], a[d + 1]);
    if (l) {
      const x = Array.isArray(l) ? l[d] || rn : l;
      m = bs(x, m);
    }
    r.push(m);
  }
  return r;
}
function vv(a, l, { clamp: o = !0, ease: r, mixer: c } = {}) {
  const h = a.length;
  if ((Ao(h === l.length), h === 1)) return () => l[0];
  if (h === 2 && l[0] === l[1]) return () => l[1];
  const d = a[0] === a[1];
  a[0] > a[h - 1] && ((a = [...a].reverse()), (l = [...l].reverse()));
  const m = P2(l, r, c),
    x = m.length,
    g = (v) => {
      if (d && v < a[0]) return l[0];
      let p = 0;
      if (x > 1) for (; p < a.length - 2 && !(v < a[p + 1]); p++);
      const S = ps(a[p], a[p + 1], v);
      return m[p](S);
    };
  return o ? (v) => g(_n(a[0], a[h - 1], v)) : g;
}
function F2(a, l) {
  const o = a[a.length - 1];
  for (let r = 1; r <= l; r++) {
    const c = ps(0, l, r);
    a.push(Ut(o, 1, c));
  }
}
function $2(a) {
  const l = [0];
  return (F2(l, a.length - 1), l);
}
function W2(a, l) {
  return a.map((o) => o * l);
}
function I2(a, l) {
  return a.map(() => l || lv).splice(0, a.length - 1);
}
function os({ duration: a = 300, keyframes: l, times: o, ease: r = 'easeInOut' }) {
  const c = o2(r) ? r.map(S0) : S0(r),
    h = { done: !1, value: l[0] },
    d = W2(o && o.length === l.length ? o : $2(l), a),
    m = vv(d, l, { ease: Array.isArray(c) ? c : I2(l, c) });
  return { calculatedDuration: a, next: (x) => ((h.value = m(x)), (h.done = x >= a), h) };
}
const tT = (a) => a !== null;
function No(a, { repeat: l, repeatType: o = 'loop' }, r, c = 1) {
  const h = a.filter(tT),
    m = c < 0 || (l && o !== 'loop' && l % 2 === 1) ? 0 : h.length - 1;
  return !m || r === void 0 ? h[m] : r;
}
const eT = { decay: Bf, inertia: Bf, tween: os, keyframes: os, spring: po };
function xv(a) {
  typeof a.type == 'string' && (a.type = eT[a.type]);
}
class Td {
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
const nT = (a) => a / 100;
class yo extends Td {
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
        (o && o.updatedAt !== De.now() && this.tick(De.now()),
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
    xv(l);
    const { type: o = os, repeat: r = 0, repeatDelay: c = 0, repeatType: h, velocity: d = 0 } = l;
    let { keyframes: m } = l;
    const x = o || os;
    x !== os &&
      typeof m[0] != 'number' &&
      ((this.mixKeyframes = bs(nT, pv(m[0], m[1]))), (m = [0, 100]));
    const g = x({ ...l, keyframes: m });
    (h === 'mirror' &&
      (this.mirroredGenerator = x({ ...l, keyframes: [...m].reverse(), velocity: -d })),
      g.calculatedDuration === null && (g.calculatedDuration = Sd(g)));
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
      type: D,
      onUpdate: V,
      finalKeyframe: z,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      o ? (this.currentTime = l) : this.updateTime(l));
    const _ = this.currentTime - g * (this.playbackSpeed >= 0 ? 1 : -1),
      H = this.playbackSpeed >= 0 ? _ < 0 : _ > c;
    ((this.currentTime = Math.max(_, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let Y = this.currentTime,
      G = r;
    if (p) {
      const X = Math.min(this.currentTime, c) / m;
      let at = Math.floor(X),
        k = X % 1;
      (!k && X >= 1 && (k = 1),
        k === 1 && at--,
        (at = Math.min(at, p + 1)),
        !!(at % 2) &&
          (S === 'reverse' ? ((k = 1 - k), E && (k -= E / m)) : S === 'mirror' && (G = d)),
        (Y = _n(0, 1, k) * m));
    }
    let P;
    (H ? ((this.delayState.value = v[0]), (P = this.delayState)) : (P = G.next(Y)),
      h && !H && (P.value = h(P.value)));
    let { done: ot } = P;
    !H &&
      x !== null &&
      (ot = this.playbackSpeed >= 0 ? this.currentTime >= c : this.currentTime <= 0);
    const Q =
      this.holdTime === null && (this.state === 'finished' || (this.state === 'running' && ot));
    return (
      Q && D !== Bf && (P.value = No(v, this.options, z, this.speed)),
      V && V(P.value),
      Q && this.finish(),
      P
    );
  }
  then(l, o) {
    return this.finished.then(l, o);
  }
  get duration() {
    return on(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + on(l);
  }
  get time() {
    return on(this.currentTime);
  }
  set time(l) {
    ((l = $e(l)),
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
    return gv((r) => this.generator.next(r).value, l, o);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const o = this.playbackSpeed !== l;
    (o && this.driver && this.updateTime(De.now()),
      (this.playbackSpeed = l),
      o && this.driver && (this.time = on(this.currentTime)));
  }
  play() {
    var c, h;
    if (this.isStopped) return;
    const { driver: l = Y2, startTime: o } = this.options;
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
    ((this.state = 'paused'), this.updateTime(De.now()), (this.holdTime = this.currentTime));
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
function iT(a) {
  for (let l = 1; l < a.length; l++) a[l] ?? (a[l] = a[l - 1]);
}
const la = (a) => (a * 180) / Math.PI,
  Lf = (a) => {
    const l = la(Math.atan2(a[1], a[0]));
    return Hf(l);
  },
  aT = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (a) => (Math.abs(a[0]) + Math.abs(a[3])) / 2,
    rotate: Lf,
    rotateZ: Lf,
    skewX: (a) => la(Math.atan(a[1])),
    skewY: (a) => la(Math.atan(a[2])),
    skew: (a) => (Math.abs(a[1]) + Math.abs(a[2])) / 2,
  },
  Hf = (a) => ((a = a % 360), a < 0 && (a += 360), a),
  M0 = Lf,
  D0 = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1]),
  j0 = (a) => Math.sqrt(a[4] * a[4] + a[5] * a[5]),
  lT = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: D0,
    scaleY: j0,
    scale: (a) => (D0(a) + j0(a)) / 2,
    rotateX: (a) => Hf(la(Math.atan2(a[6], a[5]))),
    rotateY: (a) => Hf(la(Math.atan2(-a[2], a[0]))),
    rotateZ: M0,
    rotate: M0,
    skewX: (a) => la(Math.atan(a[4])),
    skewY: (a) => la(Math.atan(a[1])),
    skew: (a) => (Math.abs(a[1]) + Math.abs(a[4])) / 2,
  };
function Yf(a) {
  return a.includes('scale') ? 1 : 0;
}
function qf(a, l) {
  if (!a || a === 'none') return Yf(l);
  const o = a.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let r, c;
  if (o) ((r = lT), (c = o));
  else {
    const m = a.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((r = aT), (c = m));
  }
  if (!c) return Yf(l);
  const h = r[l],
    d = c[1].split(',').map(uT);
  return typeof h == 'function' ? h(d) : d[h];
}
const sT = (a, l) => {
  const { transform: o = 'none' } = getComputedStyle(a);
  return qf(o, l);
};
function uT(a) {
  return parseFloat(a.trim());
}
const ul = [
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
  ol = new Set([...ul, 'pathRotation']),
  O0 = (a) => a === sl || a === I,
  oT = new Set(['x', 'y', 'z']),
  rT = ul.filter((a) => !oT.has(a));
function cT(a) {
  const l = [];
  return (
    rT.forEach((o) => {
      const r = a.getValue(o);
      r !== void 0 && (l.push([o, r.get()]), r.set(o.startsWith('scale') ? 1 : 0));
    }),
    l
  );
}
const Di = {
  width: ({ x: a }, { paddingLeft: l = '0', paddingRight: o = '0', boxSizing: r }) => {
    const c = a.max - a.min;
    return r === 'border-box' ? c : c - parseFloat(l) - parseFloat(o);
  },
  height: ({ y: a }, { paddingTop: l = '0', paddingBottom: o = '0', boxSizing: r }) => {
    const c = a.max - a.min;
    return r === 'border-box' ? c : c - parseFloat(l) - parseFloat(o);
  },
  top: (a, { top: l }) => parseFloat(l),
  left: (a, { left: l }) => parseFloat(l),
  bottom: ({ y: a }, { top: l }) => parseFloat(l) + (a.max - a.min),
  right: ({ x: a }, { left: l }) => parseFloat(l) + (a.max - a.min),
  x: (a, { transform: l }) => qf(l, 'x'),
  y: (a, { transform: l }) => qf(l, 'y'),
};
Di.translateX = Di.x;
Di.translateY = Di.y;
const ua = new Set();
let Gf = !1,
  Xf = !1,
  Qf = !1;
function bv() {
  if (Xf) {
    const a = Array.from(ua).filter((r) => r.needsMeasurement),
      l = new Set(a.map((r) => r.element)),
      o = new Map();
    (l.forEach((r) => {
      const c = cT(r);
      c.length && (o.set(r, c), r.render());
    }),
      a.forEach((r) => r.measureInitialState()),
      l.forEach((r) => {
        r.render();
        const c = o.get(r);
        c &&
          c.forEach(([h, d]) => {
            var m;
            (m = r.getValue(h)) == null || m.set(d);
          });
      }),
      a.forEach((r) => r.measureEndState()),
      a.forEach((r) => {
        r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
      }));
  }
  ((Xf = !1), (Gf = !1), ua.forEach((a) => a.complete(Qf)), ua.clear());
}
function Sv() {
  ua.forEach((a) => {
    (a.readKeyframes(), a.needsMeasurement && (Xf = !0));
  });
}
function fT() {
  ((Qf = !0), Sv(), bv(), (Qf = !1));
}
class wd {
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
        ? (ua.add(this), Gf || ((Gf = !0), Bt.read(Sv), Bt.resolveKeyframes(bv)))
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
    iT(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      ua.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (ua.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const dT = (a) => a.startsWith('--');
function Tv(a, l, o) {
  dT(l) ? a.style.setProperty(l, o) : (a.style[l] = o);
}
const hT = {};
function wv(a, l) {
  const o = Pg(a);
  return () => hT[l] ?? o();
}
const mT = wv(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  Ev = wv(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  ls = ([a, l, o, r]) => `cubic-bezier(${a}, ${l}, ${o}, ${r})`,
  R0 = {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    circIn: ls([0, 0.65, 0.55, 1]),
    circOut: ls([0.55, 0, 1, 0.45]),
    backIn: ls([0.31, 0.01, 0.66, -0.59]),
    backOut: ls([0.33, 1.53, 0.69, 0.99]),
  };
function Av(a, l) {
  if (a)
    return typeof a == 'function'
      ? Ev()
        ? yv(a, l)
        : 'ease-out'
      : sv(a)
        ? ls(a)
        : Array.isArray(a)
          ? a.map((o) => Av(o, l) || R0.easeOut)
          : R0[a];
}
function pT(
  a,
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
  const p = Av(m, c);
  Array.isArray(p) && (v.easing = p);
  const S = {
    delay: r,
    duration: c,
    easing: Array.isArray(p) ? 'linear' : p,
    fill: 'both',
    iterations: h + 1,
    direction: d === 'reverse' ? 'alternate' : 'normal',
  };
  return (g && (S.pseudoElement = g), a.animate(v, S));
}
function Nv(a) {
  return typeof a == 'function' && 'applyToOptions' in a;
}
function yT({ type: a, ...l }) {
  return Nv(a) && Ev()
    ? a.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class Cv extends Td {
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
      Ao(typeof l.type != 'string'));
    const g = yT(l);
    ((this.animation = pT(o, r, c, g, h)),
      g.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !h)) {
          const v = No(c, this.options, m, this.speed);
          (this.updateMotionValue && this.updateMotionValue(v),
            Tv(o, r, v),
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
    return on(Number(l));
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + on(l);
  }
  get time() {
    return on(Number(this.animation.currentTime) || 0);
  }
  set time(l) {
    const o = this.finishedTime !== null;
    ((this.manualStartTime = null),
      (this.finishedTime = null),
      (this.animation.currentTime = $e(l)),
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
      l && mT()
        ? ((this.animation.timeline = l),
          o && (this.animation.rangeStart = o),
          r && (this.animation.rangeEnd = r),
          rn)
        : c(this)
    );
  }
}
const Mv = { anticipate: nv, backInOut: ev, circInOut: av };
function gT(a) {
  return a in Mv;
}
function vT(a) {
  typeof a.ease == 'string' && gT(a.ease) && (a.ease = Mv[a.ease]);
}
const Tf = 10;
class xT extends Cv {
  constructor(l) {
    (vT(l),
      xv(l),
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
    const m = new yo({ ...d, autoplay: !1 }),
      x = Math.max(Tf, De.now() - this.startTime),
      g = _n(0, Tf, x - Tf),
      v = m.sample(x).value,
      { name: p } = this.options;
    (h && p && Tv(h, p, v), o.setWithVelocity(m.sample(Math.max(0, x - g)).value, v, g), m.stop());
  }
}
const z0 = (a, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof a == 'number' ||
        Array.isArray(a) ||
        (typeof a == 'string' && (xn.test(a) || a === '0') && !a.startsWith('url('))
      );
function bT(a) {
  const l = a[0];
  if (a.length === 1) return !0;
  for (let o = 0; o < a.length; o++) if (a[o] !== l) return !0;
}
function ST(a, l, o, r) {
  const c = a[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const h = a[a.length - 1],
    d = z0(c, l),
    m = z0(h, l);
  return !d || !m ? !1 : bT(a) || ((o === 'spring' || Nv(o)) && r);
}
function Zf(a) {
  ((a.duration = 0), (a.type = 'keyframes'));
}
const Dv = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  TT = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function wT(a) {
  for (let l = 0; l < a.length; l++) if (typeof a[l] == 'string' && TT.test(a[l])) return !0;
  return !1;
}
const ET = new Set([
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
  AT = Pg(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function NT(a) {
  var p;
  const {
      motionValue: l,
      name: o,
      repeatDelay: r,
      repeatType: c,
      damping: h,
      type: d,
      keyframes: m,
    } = a,
    x = (p = l == null ? void 0 : l.owner) == null ? void 0 : p.current;
  if (!(x instanceof HTMLElement) && !(x instanceof SVGElement)) return !1;
  const { onUpdate: g, transformTemplate: v } = l.owner.getProps();
  return (
    AT() &&
    o &&
    (Dv.has(o) || (ET.has(o) && wT(m))) &&
    (o !== 'transform' || !v) &&
    !g &&
    !r &&
    c !== 'mirror' &&
    h !== 0 &&
    d !== 'inertia'
  );
}
const CT = 40;
class MT extends Td {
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
    var D;
    (super(),
      (this.stop = () => {
        var V, z;
        (this._animation &&
          (this._animation.stop(), (V = this.stopTimeline) == null || V.call(this)),
          (z = this.keyframeResolver) == null || z.cancel());
      }),
      (this.createdAt = De.now()));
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
      E = (v == null ? void 0 : v.KeyframeResolver) || wd;
    ((this.keyframeResolver = new E(
      m,
      (V, z, _) => this.onKeyframesResolved(V, z, S, !_),
      x,
      g,
      v
    )),
      (D = this.keyframeResolver) == null || D.scheduleResolve());
  }
  onKeyframesResolved(l, o, r, c) {
    var _, H;
    this.keyframeResolver = void 0;
    const { name: h, type: d, velocity: m, delay: x, isHandoff: g, onUpdate: v } = r;
    this.resolvedAt = De.now();
    let p = !0;
    ST(l, h, d, m) ||
      ((p = !1),
      (ji.instantAnimations || !x) && (v == null || v(No(l, r, o))),
      (l[0] = l[l.length - 1]),
      Zf(r),
      (r.repeat = 0));
    const E = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > CT
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: o,
        ...r,
        keyframes: l,
      },
      D = p && !g && NT(E),
      V = (H = (_ = E.motionValue) == null ? void 0 : _.owner) == null ? void 0 : H.current;
    let z;
    if (D)
      try {
        z = new xT({ ...E, element: V });
      } catch {
        z = new yo(E);
      }
    else z = new yo(E);
    (z.finished
      .then(() => {
        this.notifyFinished();
      })
      .catch(rn),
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
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), fT()),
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
function jv(a, l, o, r = 0, c = 1) {
  const h = Array.from(a)
      .sort((g, v) => g.sortNodePosition(v))
      .indexOf(l),
    d = a.size,
    m = (d - 1) * r;
  return typeof o == 'function' ? o(h, d) : c === 1 ? h * r : m - h * r;
}
const _0 = 30,
  DT = (a) => !isNaN(parseFloat(a)),
  rs = { current: void 0 };
class jT {
  constructor(l, o = {}) {
    ((this.canTrackVelocity = null),
      (this.events = {}),
      (this.updateAndNotify = (r) => {
        var h;
        const c = De.now();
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
      (this.updatedAt = De.now()),
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = DT(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, o) {
    this.events[l] || (this.events[l] = new md());
    const r = this.events[l].add(o);
    return l === 'change'
      ? () => {
          (r(),
            Bt.read(() => {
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
    return (rs.current && rs.current.push(this), this.current);
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const l = De.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > _0)
      return 0;
    const o = Math.min(this.updatedAt - this.prevUpdatedAt, _0);
    return Fg(parseFloat(this.current) - parseFloat(this.prevFrameValue), o);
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
function ra(a, l) {
  return new jT(a, l);
}
function Ov(a, l) {
  if (a != null && a.inherit && l) {
    const { inherit: o, ...r } = a;
    return { ...l, ...r };
  }
  return a;
}
function Ed(a, l) {
  const o = (a == null ? void 0 : a[l]) ?? (a == null ? void 0 : a.default) ?? a;
  return o !== a ? Ov(o, a) : o;
}
const OT = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  RT = (a) => ({
    type: 'spring',
    stiffness: 550,
    damping: a === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  zT = { type: 'keyframes', duration: 0.8 },
  _T = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  VT = (a, { keyframes: l }) =>
    l.length > 2 ? zT : ol.has(a) ? (a.startsWith('scale') ? RT(l[1]) : OT) : _T,
  UT = new Set([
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
function BT(a) {
  for (const l in a) if (!UT.has(l)) return !0;
  return !1;
}
const Ad =
    (a, l, o, r = {}, c, h) =>
    (d) => {
      const m = Ed(r, a) || {},
        x = m.delay || r.delay || 0;
      let { elapsed: g = 0 } = r;
      g = g - $e(x);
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
        name: a,
        motionValue: l,
        element: h ? void 0 : c,
      };
      (BT(m) || Object.assign(v, VT(a, v)),
        v.duration && (v.duration = $e(v.duration)),
        v.repeatDelay && (v.repeatDelay = $e(v.repeatDelay)),
        v.from !== void 0 && (v.keyframes[0] = v.from));
      let p = !1;
      if (
        ((v.type === !1 || (v.duration === 0 && !v.repeatDelay)) &&
          (Zf(v), v.delay === 0 && (p = !0)),
        (ji.instantAnimations ||
          ji.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          m.skipAnimations) &&
          ((p = !0), Zf(v), (v.delay = 0)),
        (v.allowFlatten = !m.type && !m.ease),
        p && !h && l.get() !== void 0)
      ) {
        const S = No(v.keyframes, m);
        if (S !== void 0) {
          Bt.update(() => {
            (v.onUpdate(S), v.onComplete());
          });
          return;
        }
      }
      return m.isSync ? new yo(v) : new MT(v);
    },
  LT = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function HT(a) {
  const l = LT.exec(a);
  if (!l) return [,];
  const [, o, r, c] = l;
  return [`--${o ?? r}`, c];
}
function Rv(a, l, o = 1) {
  const [r, c] = HT(a);
  if (!r) return;
  const h = window.getComputedStyle(l).getPropertyValue(r);
  if (h) {
    const d = h.trim();
    return Kg(d) ? parseFloat(d) : d;
  }
  return gd(c) ? Rv(c, l, o + 1) : c;
}
function V0(a) {
  const l = [{}, {}];
  return (
    a == null ||
      a.values.forEach((o, r) => {
        ((l[0][r] = o.get()), (l[1][r] = o.getVelocity()));
      }),
    l
  );
}
function Nd(a, l, o, r) {
  if (typeof l == 'function') {
    const [c, h] = V0(r);
    l = l(o !== void 0 ? o : a.custom, c, h);
  }
  if ((typeof l == 'string' && (l = a.variants && a.variants[l]), typeof l == 'function')) {
    const [c, h] = V0(r);
    l = l(o !== void 0 ? o : a.custom, c, h);
  }
  return l;
}
function oa(a, l, o) {
  const r = a.getProps();
  return Nd(r, l, o !== void 0 ? o : r.custom, a);
}
const zv = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...ul]),
  Kf = (a) => Array.isArray(a);
function YT(a, l, o) {
  a.hasValue(l) ? a.getValue(l).set(o) : a.addValue(l, ra(o));
}
function qT(a) {
  return Kf(a) ? a[a.length - 1] || 0 : a;
}
function GT(a, l) {
  const o = oa(a, l);
  let { transitionEnd: r = {}, transition: c = {}, ...h } = o || {};
  h = { ...h, ...r };
  for (const d in h) {
    const m = qT(h[d]);
    YT(a, d, m);
  }
}
const fe = (a) => !!(a && a.getVelocity);
function XT(a) {
  return !!(fe(a) && a.add);
}
function kf(a, l) {
  const o = a.getValue('willChange');
  if (XT(o)) return o.add(l);
  if (!o && ji.WillChange) {
    const r = new ji.WillChange('auto');
    (a.addValue('willChange', r), r.add(l));
  }
}
function Cd(a) {
  return a.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const QT = 'framerAppearId',
  _v = 'data-' + Cd(QT);
function Vv(a) {
  return a.props[_v];
}
function ZT({ protectedKeys: a, needsAnimating: l }, o) {
  const r = a.hasOwnProperty(o) && l[o] !== !0;
  return ((l[o] = !1), r);
}
function Uv(a, l, { delay: o = 0, transitionOverride: r, type: c } = {}) {
  let { transition: h, transitionEnd: d, ...m } = l;
  const x = a.getDefaultTransition();
  h = h ? Ov(h, x) : x;
  const g = h == null ? void 0 : h.reduceMotion,
    v = h == null ? void 0 : h.skipAnimations;
  r && (h = r);
  const p = [],
    S = c && a.animationState && a.animationState.getState()[c],
    E = h == null ? void 0 : h.path;
  E && E.animateVisualElement(a, m, h, o, p);
  for (const D in m) {
    const V = a.getValue(D, a.latestValues[D] ?? null),
      z = m[D];
    if (z === void 0 || (S && ZT(S, D))) continue;
    const _ = { delay: o, ...Ed(h || {}, D) };
    v && (_.skipAnimations = !0);
    const H = V.get();
    if (H !== void 0 && !V.isAnimating() && !Array.isArray(z) && z === H && !_.velocity) {
      Bt.update(() => V.set(z));
      continue;
    }
    let Y = !1;
    if (window.MotionHandoffAnimation) {
      const ot = Vv(a);
      if (ot) {
        const Q = window.MotionHandoffAnimation(ot, D, Bt);
        Q !== null && ((_.startTime = Q), (Y = !0));
      }
    }
    kf(a, D);
    const G = g ?? a.shouldReduceMotion;
    V.start(Ad(D, V, z, G && zv.has(D) ? { type: !1 } : _, a, Y));
    const P = V.animation;
    P && p.push(P);
  }
  if (d) {
    const D = () =>
      Bt.update(() => {
        d && GT(a, d);
      });
    p.length ? Promise.all(p).then(D) : D();
  }
  return p;
}
function Jf(a, l, o = {}) {
  var x;
  const r = oa(
    a,
    l,
    o.type === 'exit' ? ((x = a.presenceContext) == null ? void 0 : x.custom) : void 0
  );
  let { transition: c = a.getDefaultTransition() || {} } = r || {};
  o.transitionOverride && (c = o.transitionOverride);
  const h = r ? () => Promise.all(Uv(a, r, o)) : () => Promise.resolve(),
    d =
      a.variantChildren && a.variantChildren.size
        ? (g = 0) => {
            const { delayChildren: v = 0, staggerChildren: p, staggerDirection: S } = c;
            return KT(a, l, g, v, p, S, o);
          }
        : () => Promise.resolve(),
    { when: m } = c;
  if (m) {
    const [g, v] = m === 'beforeChildren' ? [h, d] : [d, h];
    return g().then(() => v());
  } else return Promise.all([h(), d(o.delay)]);
}
function KT(a, l, o = 0, r = 0, c = 0, h = 1, d) {
  const m = [];
  for (const x of a.variantChildren)
    (x.notify('AnimationStart', l),
      m.push(
        Jf(x, l, {
          ...d,
          delay: o + (typeof r == 'function' ? 0 : r) + jv(a.variantChildren, x, r, c, h),
        }).then(() => x.notify('AnimationComplete', l))
      ));
  return Promise.all(m);
}
function kT(a, l, o = {}) {
  a.notify('AnimationStart', l);
  let r;
  if (Array.isArray(l)) {
    const c = l.map((h) => Jf(a, h, o));
    r = Promise.all(c);
  } else if (typeof l == 'string') r = Jf(a, l, o);
  else {
    const c = typeof l == 'function' ? oa(a, l, o.custom) : l;
    r = Promise.all(Uv(a, c, o));
  }
  return r.then(() => {
    a.notify('AnimationComplete', l);
  });
}
const JT = { test: (a) => a === 'auto', parse: (a) => a },
  Bv = (a) => (l) => l.test(a),
  Lv = [sl, I, zn, $n, S2, b2, JT],
  U0 = (a) => Lv.find(Bv(a));
function PT(a) {
  return typeof a == 'number' ? a === 0 : a !== null ? a === 'none' || a === '0' || Jg(a) : !0;
}
const FT = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function $T(a) {
  const [l, o] = a.slice(0, -1).split('(');
  if (l === 'drop-shadow') return a;
  const [r] = o.match(vd) || [];
  if (!r) return a;
  const c = o.replace(r, '');
  let h = FT.has(l) ? 1 : 0;
  return (r !== o && (h *= 100), l + '(' + h + c + ')');
}
const WT = /\b([a-z-]*)\(.*?\)/gu,
  Pf = {
    ...xn,
    getAnimatableNone: (a) => {
      const l = a.match(WT);
      return l ? l.map($T).join(' ') : a;
    },
  },
  Ff = {
    ...xn,
    getAnimatableNone: (a) => {
      const l = xn.parse(a);
      return xn.createTransformer(a)(
        l.map((r) => (typeof r == 'number' ? 0 : typeof r == 'object' ? { ...r, alpha: 1 } : r))
      );
    },
  },
  B0 = { ...sl, transform: Math.round },
  IT = {
    rotate: $n,
    pathRotation: $n,
    rotateX: $n,
    rotateY: $n,
    rotateZ: $n,
    scale: Wu,
    scaleX: Wu,
    scaleY: Wu,
    scaleZ: Wu,
    skew: $n,
    skewX: $n,
    skewY: $n,
    distance: I,
    translateX: I,
    translateY: I,
    translateZ: I,
    x: I,
    y: I,
    z: I,
    perspective: I,
    transformPerspective: I,
    opacity: ys,
    originX: w0,
    originY: w0,
    originZ: I,
  },
  go = {
    borderWidth: I,
    borderTopWidth: I,
    borderRightWidth: I,
    borderBottomWidth: I,
    borderLeftWidth: I,
    borderRadius: I,
    borderTopLeftRadius: I,
    borderTopRightRadius: I,
    borderBottomRightRadius: I,
    borderBottomLeftRadius: I,
    width: I,
    maxWidth: I,
    height: I,
    maxHeight: I,
    top: I,
    right: I,
    bottom: I,
    left: I,
    inset: I,
    insetBlock: I,
    insetBlockStart: I,
    insetBlockEnd: I,
    insetInline: I,
    insetInlineStart: I,
    insetInlineEnd: I,
    padding: I,
    paddingTop: I,
    paddingRight: I,
    paddingBottom: I,
    paddingLeft: I,
    paddingBlock: I,
    paddingBlockStart: I,
    paddingBlockEnd: I,
    paddingInline: I,
    paddingInlineStart: I,
    paddingInlineEnd: I,
    margin: I,
    marginTop: I,
    marginRight: I,
    marginBottom: I,
    marginLeft: I,
    marginBlock: I,
    marginBlockStart: I,
    marginBlockEnd: I,
    marginInline: I,
    marginInlineStart: I,
    marginInlineEnd: I,
    fontSize: I,
    backgroundPositionX: I,
    backgroundPositionY: I,
    ...IT,
    zIndex: B0,
    fillOpacity: ys,
    strokeOpacity: ys,
    numOctaves: B0,
  },
  t3 = {
    ...go,
    color: ne,
    backgroundColor: ne,
    outlineColor: ne,
    fill: ne,
    stroke: ne,
    borderColor: ne,
    borderTopColor: ne,
    borderRightColor: ne,
    borderBottomColor: ne,
    borderLeftColor: ne,
    filter: Pf,
    WebkitFilter: Pf,
    mask: Ff,
    WebkitMask: Ff,
  },
  Hv = (a) => t3[a],
  e3 = new Set([Pf, Ff]);
function Yv(a, l) {
  let o = Hv(a);
  return (e3.has(o) || (o = xn), o.getAnimatableNone ? o.getAnimatableNone(l) : void 0);
}
const n3 = new Set(['auto', 'none', '0']);
function i3(a, l, o) {
  let r = 0,
    c;
  for (; r < a.length && !c;) {
    const h = a[r];
    (typeof h == 'string' && !n3.has(h) && ll(h).values.length && (c = a[r]), r++);
  }
  if (c && o) for (const h of l) a[h] = Yv(o, c);
}
class a3 extends wd {
  constructor(l, o, r, c, h) {
    super(l, o, r, c, h, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: o, name: r } = this;
    if (!o || !o.current) return;
    super.readKeyframes();
    for (let v = 0; v < l.length; v++) {
      let p = l[v];
      if (typeof p == 'string' && ((p = p.trim()), gd(p))) {
        const S = Rv(p, o.current);
        (S !== void 0 && (l[v] = S), v === l.length - 1 && (this.finalKeyframe = p));
      }
    }
    if ((this.resolveNoneKeyframes(), !zv.has(r) || l.length !== 2)) return;
    const [c, h] = l,
      d = U0(c),
      m = U0(h),
      x = T0(c),
      g = T0(h);
    if (x !== g && Di[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== m)
      if (O0(d) && O0(m))
        for (let v = 0; v < l.length; v++) {
          const p = l[v];
          typeof p == 'string' && (l[v] = parseFloat(p));
        }
      else Di[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: o } = this,
      r = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || PT(l[c])) && r.push(c);
    r.length && i3(l, r, o);
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: o, name: r } = this;
    if (!l || !l.current) return;
    (r === 'height' && (this.suspendedScrollY = window.pageYOffset),
      (this.measuredOrigin = Di[r](l.measureViewportBox(), window.getComputedStyle(l.current))),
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
    ((r[h] = Di[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      d !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = d),
      (m = this.removedTransforms) != null &&
        m.length &&
        this.removedTransforms.forEach(([x, g]) => {
          l.getValue(x).set(g);
        }),
      this.resolveNoneKeyframes());
  }
}
const Md = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function qv(a, l, o) {
  if (a == null) return [];
  if (a instanceof EventTarget) return [a];
  if (typeof a == 'string') {
    let r = document;
    const c = (o == null ? void 0 : o[a]) ?? r.querySelectorAll(a);
    return c ? Array.from(c) : [];
  }
  return Array.from(a).filter((r) => r != null);
}
const $f = (a, l) => (l && typeof a == 'number' ? l.transform(a) : a);
function ao(a) {
  return kg(a) && 'offsetHeight' in a && !('ownerSVGElement' in a);
}
const { schedule: Dd } = uv(queueMicrotask, !1),
  gn = { x: !1, y: !1 };
function Gv() {
  return gn.x || gn.y;
}
function l3(a) {
  return a === 'x' || a === 'y'
    ? gn[a]
      ? null
      : ((gn[a] = !0),
        () => {
          gn[a] = !1;
        })
    : gn.x || gn.y
      ? null
      : ((gn.x = gn.y = !0),
        () => {
          gn.x = gn.y = !1;
        });
}
function Xv(a, l) {
  const o = qv(a),
    r = new AbortController(),
    c = { passive: !0, ...l, signal: r.signal };
  return [o, c, () => r.abort()];
}
function s3(a) {
  return !(a.pointerType === 'touch' || Gv());
}
function u3(a, l, o = {}) {
  const [r, c, h] = Xv(a, o);
  return (
    r.forEach((d) => {
      let m = !1,
        x = !1,
        g;
      const v = () => {
          d.removeEventListener('pointerleave', D);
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
        D = (z) => {
          if (z.pointerType !== 'touch') {
            if (m) {
              x = !0;
              return;
            }
            p(z);
          }
        },
        V = (z) => {
          if (!s3(z)) return;
          x = !1;
          const _ = l(d, z);
          typeof _ == 'function' && ((g = _), d.addEventListener('pointerleave', D, c));
        };
      (d.addEventListener('pointerenter', V, c), d.addEventListener('pointerdown', E, c));
    }),
    h
  );
}
const Qv = (a, l) => (l ? (a === l ? !0 : Qv(a, l.parentElement)) : !1),
  jd = (a) =>
    a.pointerType === 'mouse' ? typeof a.button != 'number' || a.button <= 0 : a.isPrimary !== !1,
  o3 = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function r3(a) {
  return o3.has(a.tagName) || a.isContentEditable === !0;
}
const c3 = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function f3(a) {
  return c3.has(a.tagName) || a.isContentEditable === !0;
}
const lo = new WeakSet();
function L0(a) {
  return (l) => {
    l.key === 'Enter' && a(l);
  };
}
function wf(a, l) {
  a.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const d3 = (a, l) => {
  const o = a.currentTarget;
  if (!o) return;
  const r = L0(() => {
    if (lo.has(o)) return;
    wf(o, 'down');
    const c = L0(() => {
        wf(o, 'up');
      }),
      h = () => wf(o, 'cancel');
    (o.addEventListener('keyup', c, l), o.addEventListener('blur', h, l));
  });
  (o.addEventListener('keydown', r, l),
    o.addEventListener('blur', () => o.removeEventListener('keydown', r), l));
};
function H0(a) {
  return jd(a) && !Gv();
}
const Y0 = new WeakSet();
function h3(a, l, o = {}) {
  const [r, c, h] = Xv(a, o),
    d = (m) => {
      const x = m.currentTarget;
      if (!H0(m) || Y0.has(m)) return;
      (lo.add(x), o.stopPropagation && Y0.add(m));
      const g = l(x, m),
        v = { ...c, capture: !0 },
        p = (D, V) => {
          (window.removeEventListener('pointerup', S, v),
            window.removeEventListener('pointercancel', E, v),
            lo.has(x) && lo.delete(x),
            H0(D) && typeof g == 'function' && g(D, { success: V }));
        },
        S = (D) => {
          p(D, x === window || x === document || o.useGlobalTarget || Qv(x, D.target));
        },
        E = (D) => {
          p(D, !1);
        };
      (window.addEventListener('pointerup', S, v), window.addEventListener('pointercancel', E, v));
    };
  return (
    r.forEach((m) => {
      ((o.useGlobalTarget ? window : m).addEventListener('pointerdown', d, c),
        ao(m) &&
          (m.addEventListener('focus', (g) => d3(g, c)),
          !r3(m) && !m.hasAttribute('tabindex') && (m.tabIndex = 0)));
    }),
    h
  );
}
function Od(a) {
  return kg(a) && 'ownerSVGElement' in a;
}
const so = new WeakMap();
let Mi;
const Zv = (a, l, o) => (r, c) =>
    c && c[0] ? c[0][a + 'Size'] : Od(r) && 'getBBox' in r ? r.getBBox()[l] : r[o],
  m3 = Zv('inline', 'width', 'offsetWidth'),
  p3 = Zv('block', 'height', 'offsetHeight');
function y3({ target: a, borderBoxSize: l }) {
  var o;
  (o = so.get(a)) == null ||
    o.forEach((r) => {
      r(a, {
        get width() {
          return m3(a, l);
        },
        get height() {
          return p3(a, l);
        },
      });
    });
}
function g3(a) {
  a.forEach(y3);
}
function v3() {
  typeof ResizeObserver > 'u' || (Mi = new ResizeObserver(g3));
}
function x3(a, l) {
  Mi || v3();
  const o = qv(a);
  return (
    o.forEach((r) => {
      let c = so.get(r);
      (c || ((c = new Set()), so.set(r, c)), c.add(l), Mi == null || Mi.observe(r));
    }),
    () => {
      o.forEach((r) => {
        const c = so.get(r);
        (c == null || c.delete(l), (c != null && c.size) || Mi == null || Mi.unobserve(r));
      });
    }
  );
}
const uo = new Set();
let il;
function b3() {
  ((il = () => {
    const a = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    uo.forEach((l) => l(a));
  }),
    window.addEventListener('resize', il));
}
function S3(a) {
  return (
    uo.add(a),
    il || b3(),
    () => {
      (uo.delete(a),
        !uo.size &&
          typeof il == 'function' &&
          (window.removeEventListener('resize', il), (il = void 0)));
    }
  );
}
function q0(a, l) {
  return typeof a == 'function' ? S3(a) : x3(a, l);
}
function T3(a) {
  return Od(a) && a.tagName === 'svg';
}
function w3(...a) {
  const l = !Array.isArray(a[0]),
    o = l ? 0 : -1,
    r = a[0 + o],
    c = a[1 + o],
    h = a[2 + o],
    d = a[3 + o],
    m = vv(c, h, d);
  return l ? m(r) : m;
}
const E3 = [...Lv, ne, xn],
  A3 = (a) => E3.find(Bv(a)),
  G0 = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  al = () => ({ x: G0(), y: G0() }),
  X0 = () => ({ min: 0, max: 0 }),
  le = () => ({ x: X0(), y: X0() }),
  N3 = new WeakMap();
function Co(a) {
  return a !== null && typeof a == 'object' && typeof a.start == 'function';
}
function gs(a) {
  return typeof a == 'string' || Array.isArray(a);
}
const Rd = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  zd = ['initial', ...Rd];
function Mo(a) {
  return Co(a.animate) || zd.some((l) => gs(a[l]));
}
function Kv(a) {
  return !!(Mo(a) || a.variants);
}
function C3(a, l, o) {
  for (const r in l) {
    const c = l[r],
      h = o[r];
    if (fe(c)) a.addValue(r, c);
    else if (fe(h)) a.addValue(r, ra(c, { owner: a }));
    else if (h !== c)
      if (a.hasValue(r)) {
        const d = a.getValue(r);
        d.liveStyle === !0 ? d.jump(c) : d.hasAnimated || d.set(c);
      } else {
        const d = a.getStaticValue(r);
        a.addValue(r, ra(d !== void 0 ? d : c, { owner: a }));
      }
  }
  for (const r in o) l[r] === void 0 && a.removeValue(r);
  return l;
}
const Wf = { current: null },
  kv = { current: !1 },
  M3 = typeof window < 'u';
function D3() {
  if (((kv.current = !0), !!M3))
    if (window.matchMedia) {
      const a = window.matchMedia('(prefers-reduced-motion)'),
        l = () => (Wf.current = a.matches);
      (a.addEventListener('change', l), l());
    } else Wf.current = !1;
}
const Q0 = [
  'AnimationStart',
  'AnimationComplete',
  'Update',
  'BeforeLayoutMeasure',
  'LayoutMeasure',
  'LayoutAnimationStart',
  'LayoutAnimationComplete',
];
let vo = {};
function Jv(a) {
  vo = a;
}
function j3() {
  return vo;
}
class O3 {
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
      (this.KeyframeResolver = wd),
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
        const E = De.now();
        this.renderScheduledAt < E &&
          ((this.renderScheduledAt = E), Bt.render(this.render, !1, !0));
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
      (this.isControllingVariants = Mo(o)),
      (this.isVariantNode = Kv(o)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: p, ...S } = this.scrapeMotionValuesFromProps(o, {}, this);
    for (const E in S) {
      const D = S[E];
      g[E] !== void 0 && fe(D) && D.set(g[E]);
    }
  }
  mount(l) {
    var o, r;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((o = this.values.get(c)) == null || o.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      N3.set(l, this),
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
          : (kv.current || D3(), (this.shouldReduceMotion = Wf.current)),
      (this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1),
      (r = this.parent) == null || r.addChild(this),
      this.update(this.props, this.presenceContext),
      (this.hasBeenMounted = !0));
  }
  unmount() {
    var l;
    (this.projection && this.projection.unmount(),
      Wn(this.notifyUpdate),
      Wn(this.render),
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
      o.accelerate && Dv.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: d, keyframes: m, times: x, ease: g, duration: v } = o.accelerate,
        p = new Cv({
          element: this.current,
          name: l,
          keyframes: m,
          times: x,
          ease: g,
          duration: $e(v),
        }),
        S = d(p);
      this.valueSubscriptions.set(l, () => {
        (S(), p.cancel());
      });
      return;
    }
    const r = ol.has(l);
    r && this.onBindTransform && this.onBindTransform();
    const c = o.on('change', (d) => {
      ((this.latestValues[l] = d),
        this.props.onUpdate && Bt.preRender(this.notifyUpdate),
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
    for (l in vo) {
      const o = vo[l];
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
    for (let r = 0; r < Q0.length; r++) {
      const c = Q0[r];
      this.propEventSubscriptions[c] &&
        (this.propEventSubscriptions[c](), delete this.propEventSubscriptions[c]);
      const h = 'on' + c,
        d = l[h];
      d && (this.propEventSubscriptions[c] = this.on(c, d));
    }
    ((this.prevMotionValues = C3(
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
        ((r = ra(o === null ? void 0 : o, { owner: this })), this.addValue(l, r)),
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
        (typeof r == 'string' && (Kg(r) || Jg(r))
          ? (r = parseFloat(r))
          : !A3(r) && xn.test(o) && (r = Yv(l, o)),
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
      const d = Nd(this.props, o, (h = this.presenceContext) == null ? void 0 : h.custom);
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
    return (this.events[l] || (this.events[l] = new md()), this.events[l].add(o));
  }
  notify(l, ...o) {
    this.events[l] && this.events[l].notify(...o);
  }
  scheduleRenderMicrotask() {
    Dd.render(this.render);
  }
}
class Pv extends O3 {
  constructor() {
    (super(...arguments), (this.KeyframeResolver = a3));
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
class Oi {
  constructor(l) {
    ((this.isMounted = !1), (this.node = l));
  }
  update() {}
}
function Fv({ top: a, left: l, right: o, bottom: r }) {
  return { x: { min: l, max: o }, y: { min: a, max: r } };
}
function R3({ x: a, y: l }) {
  return { top: l.min, right: a.max, bottom: l.max, left: a.min };
}
function z3(a, l) {
  if (!l) return a;
  const o = l({ x: a.left, y: a.top }),
    r = l({ x: a.right, y: a.bottom });
  return { top: o.y, left: o.x, bottom: r.y, right: r.x };
}
function Ef(a) {
  return a === void 0 || a === 1;
}
function If({ scale: a, scaleX: l, scaleY: o }) {
  return !Ef(a) || !Ef(l) || !Ef(o);
}
function ia(a) {
  return If(a) || $v(a) || a.z || a.rotate || a.rotateX || a.rotateY || a.skewX || a.skewY;
}
function $v(a) {
  return Z0(a.x) || Z0(a.y);
}
function Z0(a) {
  return a && a !== '0%';
}
function xo(a, l, o) {
  const r = a - o,
    c = l * r;
  return o + c;
}
function K0(a, l, o, r, c) {
  return (c !== void 0 && (a = xo(a, c, r)), xo(a, o, r) + l);
}
function td(a, l = 0, o = 1, r, c) {
  ((a.min = K0(a.min, l, o, r, c)), (a.max = K0(a.max, l, o, r, c)));
}
function Wv(a, { x: l, y: o }) {
  (td(a.x, l.translate, l.scale, l.originPoint), td(a.y, o.translate, o.scale, o.originPoint));
}
const k0 = 0.999999999999,
  J0 = 1.0000000000001;
function _3(a, l, o, r = !1) {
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
        (Rn(a.x, -h.scroll.offset.x), Rn(a.y, -h.scroll.offset.y)),
      d && ((l.x *= d.x.scale), (l.y *= d.y.scale), Wv(a, d)),
      r &&
        ia(h.latestValues) &&
        oo(a, h.latestValues, (m = h.layout) == null ? void 0 : m.layoutBox));
  }
  (l.x < J0 && l.x > k0 && (l.x = 1), l.y < J0 && l.y > k0 && (l.y = 1));
}
function Rn(a, l) {
  ((a.min += l), (a.max += l));
}
function P0(a, l, o, r, c = 0.5) {
  const h = Ut(a.min, a.max, c);
  td(a, l, o, h, r);
}
function F0(a, l) {
  return typeof a == 'string' ? (parseFloat(a) / 100) * (l.max - l.min) : a;
}
function oo(a, l, o) {
  const r = o ?? a;
  (P0(a.x, F0(l.x, r.x), l.scaleX, l.scale, l.originX),
    P0(a.y, F0(l.y, r.y), l.scaleY, l.scale, l.originY));
}
function Iv(a, l) {
  return Fv(z3(a.getBoundingClientRect(), l));
}
function V3(a, l, o) {
  const r = Iv(a, o),
    { scroll: c } = l;
  return (c && (Rn(r.x, c.offset.x), Rn(r.y, c.offset.y)), r);
}
const U3 = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  B3 = ul.length;
function L3(a, l, o) {
  let r = '',
    c = !0;
  for (let d = 0; d < B3; d++) {
    const m = ul[d],
      x = a[m];
    if (x === void 0) continue;
    let g = !0;
    if (typeof x == 'number') g = x === (m.startsWith('scale') ? 1 : 0);
    else {
      const v = parseFloat(x);
      g = m.startsWith('scale') ? v === 1 : v === 0;
    }
    if (!g || o) {
      const v = $f(x, go[m]);
      if (!g) {
        c = !1;
        const p = U3[m] || m;
        r += `${p}(${v}) `;
      }
      o && (l[m] = v);
    }
  }
  const h = a.pathRotation;
  return (
    h && ((c = !1), (r += `rotate(${$f(h, go.pathRotation)}) `)),
    (r = r.trim()),
    o ? (r = o(l, c ? '' : r)) : c && (r = 'none'),
    r
  );
}
function _d(a, l, o) {
  const { style: r, vars: c, transformOrigin: h } = a;
  let d = !1,
    m = !1;
  for (const x in l) {
    const g = l[x];
    if (ol.has(x)) {
      d = !0;
      continue;
    } else if (rv(x)) {
      c[x] = g;
      continue;
    } else {
      const v = $f(g, go[x]);
      x.startsWith('origin') ? ((m = !0), (h[x] = v)) : (r[x] = v);
    }
  }
  if (
    (l.transform ||
      (d || o ? (r.transform = L3(l, a.transform, o)) : r.transform && (r.transform = 'none')),
    m)
  ) {
    const { originX: x = '50%', originY: g = '50%', originZ: v = 0 } = h;
    r.transformOrigin = `${x} ${g} ${v}`;
  }
}
function t1(a, { style: l, vars: o }, r, c) {
  const h = a.style;
  let d;
  for (d in l) h[d] = l[d];
  c == null || c.applyProjectionStyles(h, r);
  for (d in o) h.setProperty(d, o[d]);
}
function $0(a, l) {
  return l.max === l.min ? 0 : (a / (l.max - l.min)) * 100;
}
const as = {
    correct: (a, l) => {
      if (!l.target) return a;
      if (typeof a == 'string')
        if (I.test(a)) a = parseFloat(a);
        else return a;
      const o = $0(a, l.target.x),
        r = $0(a, l.target.y);
      return `${o}% ${r}%`;
    },
  },
  H3 = {
    correct: (a, { treeScale: l, projectionDelta: o }) => {
      const r = a,
        c = xn.parse(a);
      if (c.length > 5) return r;
      const h = xn.createTransformer(a),
        d = typeof c[0] != 'number' ? 1 : 0,
        m = o.x.scale * l.x,
        x = o.y.scale * l.y;
      ((c[0 + d] /= m), (c[1 + d] /= x));
      const g = Ut(m, x, 0.5);
      return (
        typeof c[2 + d] == 'number' && (c[2 + d] /= g),
        typeof c[3 + d] == 'number' && (c[3 + d] /= g),
        h(c)
      );
    },
  },
  ed = {
    borderRadius: { ...as, applyTo: [...Md] },
    borderTopLeftRadius: as,
    borderTopRightRadius: as,
    borderBottomLeftRadius: as,
    borderBottomRightRadius: as,
    boxShadow: H3,
  };
function e1(a, { layout: l, layoutId: o }) {
  return (
    ol.has(a) || a.startsWith('origin') || ((l || o !== void 0) && (!!ed[a] || a === 'opacity'))
  );
}
function Vd(a, l, o) {
  var d;
  const r = a.style,
    c = l == null ? void 0 : l.style,
    h = {};
  if (!r) return h;
  for (const m in r)
    (fe(r[m]) ||
      (c && fe(c[m])) ||
      e1(m, a) ||
      ((d = o == null ? void 0 : o.getValue(m)) == null ? void 0 : d.liveStyle) !== void 0) &&
      (h[m] = r[m]);
  return h;
}
function Y3(a) {
  return window.getComputedStyle(a);
}
class q3 extends Pv {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = t1));
  }
  mount(l) {
    (Ao(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, o) {
    var r;
    if (ol.has(o)) return (r = this.projection) != null && r.isProjecting ? Yf(o) : sT(l, o);
    {
      const c = Y3(l),
        h = (rv(o) ? c.getPropertyValue(o) : c[o]) || 0;
      return typeof h == 'string' ? h.trim() : h;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: o }) {
    return Iv(l, o);
  }
  build(l, o, r) {
    _d(l, o, r.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return Vd(l, o, r);
  }
}
const G3 = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  X3 = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function Q3(a, l, o = 1, r = 0, c = !0) {
  a.pathLength = 1;
  const h = c ? G3 : X3;
  ((a[h.offset] = `${-r}`), (a[h.array] = `${l} ${o}`));
}
const Z3 = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function n1(
  a,
  { attrX: l, attrY: o, attrScale: r, pathLength: c, pathSpacing: h = 1, pathOffset: d = 0, ...m },
  x,
  g,
  v
) {
  if ((_d(a, m, g), x)) {
    a.style.viewBox && (a.attrs.viewBox = a.style.viewBox);
    return;
  }
  ((a.attrs = a.style), (a.style = {}));
  const { attrs: p, style: S } = a;
  (p.transform && ((S.transform = p.transform), delete p.transform),
    (S.transform || p.transformOrigin) &&
      ((S.transformOrigin = p.transformOrigin ?? '50% 50%'), delete p.transformOrigin),
    S.transform &&
      ((S.transformBox = (v == null ? void 0 : v.transformBox) ?? 'fill-box'),
      delete p.transformBox));
  for (const E of Z3) p[E] !== void 0 && ((S[E] = p[E]), delete p[E]);
  (l !== void 0 && (p.x = l),
    o !== void 0 && (p.y = o),
    r !== void 0 && (p.scale = r),
    c !== void 0 && Q3(p, c, h, d, !1));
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
  a1 = (a) => typeof a == 'string' && a.toLowerCase() === 'svg';
function K3(a, l, o, r) {
  t1(a, l, void 0, r);
  for (const c in l.attrs) a.setAttribute(i1.has(c) ? c : Cd(c), l.attrs[c]);
}
function l1(a, l, o) {
  const r = Vd(a, l, o);
  for (const c in a)
    if (fe(a[c]) || fe(l[c])) {
      const h = ul.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      r[h] = a[c];
    }
  return r;
}
class k3 extends Pv {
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
    if (ol.has(o)) {
      const r = Hv(o);
      return (r && r.default) || 0;
    }
    return ((o = i1.has(o) ? o : Cd(o)), l.getAttribute(o));
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return l1(l, o, r);
  }
  build(l, o, r) {
    n1(l, o, this.isSVGTag, r.transformTemplate, r.style);
  }
  renderInstance(l, o, r, c) {
    K3(l, o, r, c);
  }
  mount(l) {
    ((this.isSVGTag = a1(l.tagName)), super.mount(l));
  }
}
const J3 = zd.length;
function s1(a) {
  if (!a) return;
  if (!a.isControllingVariants) {
    const o = a.parent ? s1(a.parent) || {} : {};
    return (a.props.initial !== void 0 && (o.initial = a.props.initial), o);
  }
  const l = {};
  for (let o = 0; o < J3; o++) {
    const r = zd[o],
      c = a.props[r];
    (gs(c) || c === !1) && (l[r] = c);
  }
  return l;
}
function u1(a, l) {
  if (!Array.isArray(l)) return !1;
  const o = l.length;
  if (o !== a.length) return !1;
  for (let r = 0; r < o; r++) if (l[r] !== a[r]) return !1;
  return !0;
}
const P3 = [...Rd].reverse(),
  F3 = Rd.length;
function $3(a) {
  return (l) => Promise.all(l.map(({ animation: o, options: r }) => kT(a, o, r)));
}
function W3(a) {
  let l = $3(a),
    o = W0(),
    r = !0,
    c = !1;
  const h = (g) => (v, p) => {
    var E;
    const S = oa(
      a,
      p,
      g === 'exit' ? ((E = a.presenceContext) == null ? void 0 : E.custom) : void 0
    );
    if (S) {
      const { transition: D, transitionEnd: V, ...z } = S;
      v = { ...v, ...z, ...V };
    }
    return v;
  };
  function d(g) {
    l = g(a);
  }
  function m(g) {
    const { props: v } = a,
      p = s1(a.parent) || {},
      S = [],
      E = new Set();
    let D = {},
      V = 1 / 0;
    for (let _ = 0; _ < F3; _++) {
      const H = P3[_],
        Y = o[H],
        G = v[H] !== void 0 ? v[H] : p[H],
        P = gs(G),
        ot = H === g ? Y.isActive : null;
      ot === !1 && (V = _);
      let Q = G === p[H] && G !== v[H] && P;
      if (
        (Q && (r || c) && a.manuallyAnimateOnMount && (Q = !1),
        (Y.protectedKeys = { ...D }),
        (!Y.isActive && ot === null) || (!G && !Y.prevProp) || Co(G) || typeof G == 'boolean')
      )
        continue;
      if (H === 'exit' && Y.isActive && ot !== !0) {
        Y.prevResolvedValues && (D = { ...D, ...Y.prevResolvedValues });
        continue;
      }
      const X = I3(Y.prevProp, G);
      let at = X || (H === g && Y.isActive && !Q && P) || (_ > V && P),
        k = !1;
      const mt = Array.isArray(G) ? G : [G];
      let yt = mt.reduce(h(H), {});
      ot === !1 && (yt = {});
      const { prevResolvedValues: ie = {} } = Y,
        Pt = { ...ie, ...yt },
        Ct = (F) => {
          ((at = !0), E.has(F) && ((k = !0), E.delete(F)), (Y.needsAnimating[F] = !0));
          const ct = a.getValue(F);
          ct && (ct.liveStyle = !1);
        };
      for (const F in Pt) {
        const ct = yt[F],
          ht = ie[F];
        if (D.hasOwnProperty(F)) continue;
        let Ft = !1;
        (Kf(ct) && Kf(ht) ? (Ft = !u1(ct, ht) || X) : (Ft = ct !== ht),
          Ft
            ? ct != null
              ? Ct(F)
              : E.add(F)
            : ct !== void 0 && E.has(F)
              ? Ct(F)
              : (Y.protectedKeys[F] = !0));
      }
      ((Y.prevProp = G),
        (Y.prevResolvedValues = yt),
        Y.isActive && (D = { ...D, ...yt }),
        (r || c) && a.blockInitialAnimation && (at = !1));
      const Z = Q && X;
      at &&
        (!Z || k) &&
        S.push(
          ...mt.map((F) => {
            const ct = { type: H };
            if (typeof F == 'string' && (r || c) && !Z && a.manuallyAnimateOnMount && a.parent) {
              const { parent: ht } = a,
                Ft = oa(ht, F);
              if (ht.enteringChildren && Ft) {
                const { delayChildren: Le } = Ft.transition || {};
                ct.delay = jv(ht.enteringChildren, a, Le);
              }
            }
            return { animation: F, options: ct };
          })
        );
    }
    if (E.size) {
      const _ = {};
      if (typeof v.initial != 'boolean') {
        const H = oa(a, Array.isArray(v.initial) ? v.initial[0] : v.initial);
        H && H.transition && (_.transition = H.transition);
      }
      (E.forEach((H) => {
        const Y = a.getBaseTarget(H),
          G = a.getValue(H);
        (G && (G.liveStyle = !0), (_[H] = Y ?? null));
      }),
        S.push({ animation: _ }));
    }
    let z = !!S.length;
    return (
      r && (v.initial === !1 || v.initial === v.animate) && !a.manuallyAnimateOnMount && (z = !1),
      (r = !1),
      (c = !1),
      z ? l(S) : Promise.resolve()
    );
  }
  function x(g, v) {
    var S;
    if (o[g].isActive === v) return Promise.resolve();
    ((S = a.variantChildren) == null ||
      S.forEach((E) => {
        var D;
        return (D = E.animationState) == null ? void 0 : D.setActive(g, v);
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
      ((o = W0()), (c = !0));
    },
  };
}
function I3(a, l) {
  return typeof l == 'string' ? l !== a : Array.isArray(l) ? !u1(l, a) : !1;
}
function na(a = !1) {
  return { isActive: a, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function W0() {
  return {
    animate: na(!0),
    whileInView: na(),
    whileHover: na(),
    whileTap: na(),
    whileDrag: na(),
    whileFocus: na(),
    exit: na(),
  };
}
function nd(a, l) {
  ((a.min = l.min), (a.max = l.max));
}
function yn(a, l) {
  (nd(a.x, l.x), nd(a.y, l.y));
}
function I0(a, l) {
  ((a.translate = l.translate),
    (a.scale = l.scale),
    (a.originPoint = l.originPoint),
    (a.origin = l.origin));
}
const o1 = 1e-4,
  tw = 1 - o1,
  ew = 1 + o1,
  r1 = 0.01,
  nw = 0 - r1,
  iw = 0 + r1;
function je(a) {
  return a.max - a.min;
}
function aw(a, l, o) {
  return Math.abs(a - l) <= o;
}
function tg(a, l, o, r = 0.5) {
  ((a.origin = r),
    (a.originPoint = Ut(l.min, l.max, a.origin)),
    (a.scale = je(o) / je(l)),
    (a.translate = Ut(o.min, o.max, a.origin) - a.originPoint),
    ((a.scale >= tw && a.scale <= ew) || isNaN(a.scale)) && (a.scale = 1),
    ((a.translate >= nw && a.translate <= iw) || isNaN(a.translate)) && (a.translate = 0));
}
function cs(a, l, o, r) {
  (tg(a.x, l.x, o.x, r ? r.originX : void 0), tg(a.y, l.y, o.y, r ? r.originY : void 0));
}
function eg(a, l, o, r = 0) {
  const c = r ? Ut(o.min, o.max, r) : o.min;
  ((a.min = c + l.min), (a.max = a.min + je(l)));
}
function lw(a, l, o, r) {
  (eg(a.x, l.x, o.x, r == null ? void 0 : r.x), eg(a.y, l.y, o.y, r == null ? void 0 : r.y));
}
function ng(a, l, o, r = 0) {
  const c = r ? Ut(o.min, o.max, r) : o.min;
  ((a.min = l.min - c), (a.max = a.min + je(l)));
}
function bo(a, l, o, r) {
  (ng(a.x, l.x, o.x, r == null ? void 0 : r.x), ng(a.y, l.y, o.y, r == null ? void 0 : r.y));
}
function ig(a, l, o, r, c) {
  return ((a -= l), (a = xo(a, 1 / o, r)), c !== void 0 && (a = xo(a, 1 / c, r)), a);
}
function sw(a, l = 0, o = 1, r = 0.5, c, h = a, d = a) {
  if (
    (zn.test(l) && ((l = parseFloat(l)), (l = Ut(d.min, d.max, l / 100) - d.min)),
    typeof l != 'number')
  )
    return;
  let m = Ut(h.min, h.max, r);
  (a === h && (m -= l), (a.min = ig(a.min, l, o, m, c)), (a.max = ig(a.max, l, o, m, c)));
}
function ag(a, l, [o, r, c], h, d) {
  sw(a, l[o], l[r], l[c], l.scale, h, d);
}
const uw = ['x', 'scaleX', 'originX'],
  ow = ['y', 'scaleY', 'originY'];
function lg(a, l, o, r) {
  (ag(a.x, l, uw, o ? o.x : void 0, r ? r.x : void 0),
    ag(a.y, l, ow, o ? o.y : void 0, r ? r.y : void 0));
}
function sg(a) {
  return a.translate === 0 && a.scale === 1;
}
function c1(a) {
  return sg(a.x) && sg(a.y);
}
function ug(a, l) {
  return a.min === l.min && a.max === l.max;
}
function rw(a, l) {
  return ug(a.x, l.x) && ug(a.y, l.y);
}
function og(a, l) {
  return Math.round(a.min) === Math.round(l.min) && Math.round(a.max) === Math.round(l.max);
}
function f1(a, l) {
  return og(a.x, l.x) && og(a.y, l.y);
}
function rg(a) {
  return je(a.x) / je(a.y);
}
function cg(a, l) {
  return a.translate === l.translate && a.scale === l.scale && a.originPoint === l.originPoint;
}
function On(a) {
  return [a('x'), a('y')];
}
function cw(a, l, o) {
  let r = '';
  const c = a.x.translate / l.x,
    h = a.y.translate / l.y,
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
      skewX: D,
      skewY: V,
    } = o;
    (g && (r = `perspective(${g}px) ${r}`),
      v && (r += `rotate(${v}deg) `),
      p && (r += `rotate(${p}deg) `),
      S && (r += `rotateX(${S}deg) `),
      E && (r += `rotateY(${E}deg) `),
      D && (r += `skewX(${D}deg) `),
      V && (r += `skewY(${V}deg) `));
  }
  const m = a.x.scale * l.x,
    x = a.y.scale * l.y;
  return ((m !== 1 || x !== 1) && (r += `scale(${m}, ${x})`), r || 'none');
}
const fw = Md.length,
  fg = (a) => (typeof a == 'string' ? parseFloat(a) : a),
  dg = (a) => typeof a == 'number' || I.test(a);
function dw(a, l, o, r, c, h) {
  c
    ? ((a.opacity = Ut(0, o.opacity ?? 1, hw(r))), (a.opacityExit = Ut(l.opacity ?? 1, 0, mw(r))))
    : h && (a.opacity = Ut(l.opacity ?? 1, o.opacity ?? 1, r));
  for (let d = 0; d < fw; d++) {
    const m = Md[d];
    let x = hg(l, m),
      g = hg(o, m);
    if (x === void 0 && g === void 0) continue;
    (x || (x = 0),
      g || (g = 0),
      x === 0 || g === 0 || dg(x) === dg(g)
        ? ((a[m] = Math.max(Ut(fg(x), fg(g), r), 0)), (zn.test(g) || zn.test(x)) && (a[m] += '%'))
        : (a[m] = g));
  }
  (l.rotate || o.rotate) && (a.rotate = Ut(l.rotate || 0, o.rotate || 0, r));
}
function hg(a, l) {
  return a[l] !== void 0 ? a[l] : a.borderRadius;
}
const hw = d1(0, 0.5, iv),
  mw = d1(0.5, 0.95, rn);
function d1(a, l, o) {
  return (r) => (r < a ? 0 : r > l ? 1 : o(ps(a, l, r)));
}
function pw(a, l, o) {
  const r = fe(a) ? a : ra(a);
  return (r.start(Ad('', r, l, o)), r.animation);
}
function vs(a, l, o, r = { passive: !0 }) {
  return (a.addEventListener(l, o, r), () => a.removeEventListener(l, o, r));
}
const yw = (a, l) => a.depth - l.depth;
class gw {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (hd(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (fo(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(yw), (this.isDirty = !1), this.children.forEach(l));
  }
}
function vw(a, l) {
  const o = De.now(),
    r = ({ timestamp: c }) => {
      const h = c - o;
      h >= l && (Wn(r), a(h - l));
    };
  return (Bt.setup(r, !0), () => Wn(r));
}
function ro(a) {
  return fe(a) ? a.get() : a;
}
class xw {
  constructor() {
    this.members = [];
  }
  add(l) {
    hd(this.members, l);
    for (let o = this.members.length - 1; o >= 0; o--) {
      const r = this.members[o];
      if (r === l || r === this.lead || r === this.prevLead) continue;
      const c = r.instance;
      (!c || c.isConnected === !1) && !r.snapshot && (fo(this.members, r), r.unmount());
    }
    l.scheduleRender();
  }
  remove(l) {
    if ((fo(this.members, l), l === this.prevLead && (this.prevLead = void 0), l === this.lead)) {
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
const co = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 },
  Af = ['', 'X', 'Y', 'Z'],
  bw = 1e3;
let Sw = 0;
function Nf(a, l, o, r) {
  const { latestValues: c } = l;
  c[a] && ((o[a] = c[a]), l.setStaticValue(a, 0), r && (r[a] = 0));
}
function h1(a) {
  if (((a.hasCheckedOptimisedAppear = !0), a.root === a)) return;
  const { visualElement: l } = a.options;
  if (!l) return;
  const o = Vv(l);
  if (window.MotionHasOptimisedAnimation(o, 'transform')) {
    const { layout: c, layoutId: h } = a.options;
    window.MotionCancelOptimisedAnimation(o, 'transform', Bt, !(c || h));
  }
  const { parent: r } = a;
  r && !r.hasCheckedOptimisedAppear && h1(r);
}
function m1({
  attachResizeListener: a,
  defaultParent: l,
  measureScroll: o,
  checkIsScrollRoot: r,
  resetTransform: c,
}) {
  return class {
    constructor(d = {}, m = l == null ? void 0 : l()) {
      ((this.id = Sw++),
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
            this.nodes.forEach(Ew),
            this.nodes.forEach(jw),
            this.nodes.forEach(Ow),
            this.nodes.forEach(Aw));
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
      this.root === this && (this.nodes = new gw());
    }
    addEventListener(d, m) {
      return (
        this.eventHandlers.has(d) || this.eventHandlers.set(d, new md()),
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
      ((this.isSVG = Od(d) && !T3(d)), (this.instance = d));
      const { layoutId: m, layout: x, visualElement: g } = this.options;
      if (
        (g && !g.current && g.mount(d),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        this.root.hasTreeAnimated && (x || m) && (this.isLayoutDirty = !0),
        a)
      ) {
        let v,
          p = 0;
        const S = () => (this.root.updateBlockedByResize = !1);
        (Bt.read(() => {
          p = window.innerWidth;
        }),
          a(d, () => {
            const E = window.innerWidth;
            E !== p &&
              ((p = E),
              (this.root.updateBlockedByResize = !0),
              v && v(),
              (v = vw(S, 250)),
              co.hasAnimatedSinceResize &&
                ((co.hasAnimatedSinceResize = !1), this.nodes.forEach(yg)));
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
              const D = this.options.transition || g.getDefaultTransition() || Uw,
                { onLayoutAnimationStart: V, onLayoutAnimationComplete: z } = g.getProps(),
                _ = !this.targetLayout || !f1(this.targetLayout, E),
                H = !p && S;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                H ||
                (p && (_ || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const Y = { ...Ed(D, 'layout'), onPlay: V, onComplete: z };
                ((g.shouldReduceMotion || this.options.layoutRoot) &&
                  ((Y.delay = 0), (Y.type = !1)),
                  this.startAnimation(Y),
                  this.setAnimationOrigin(v, H, Y.path));
              } else
                (p || yg(this),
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
        Wn(this.updateProjection));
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
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(Rw), this.animationId++);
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
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && h1(this),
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
          x && this.nodes.forEach(Cw),
          this.nodes.forEach(mg));
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(pg);
        return;
      }
      ((this.animationCommitId = this.animationId),
        this.isUpdating
          ? ((this.isUpdating = !1),
            this.nodes.forEach(Mw),
            this.nodes.forEach(Dw),
            this.nodes.forEach(Tw),
            this.nodes.forEach(ww))
          : this.nodes.forEach(pg),
        this.clearAllSnapshots());
      const m = De.now();
      ((Se.delta = _n(0, 1e3 / 60, m - Se.timestamp)),
        (Se.timestamp = m),
        (Se.isProcessing = !0),
        gf.update.process(Se),
        gf.preRender.process(Se),
        gf.render.process(Se),
        (Se.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), Dd.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(Nw), this.sharedNodes.forEach(zw));
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled ||
        ((this.projectionUpdateScheduled = !0), Bt.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Bt.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot ||
        !this.instance ||
        ((this.snapshot = this.measure()),
        this.snapshot &&
          !je(this.snapshot.measuredBox.x) &&
          !je(this.snapshot.measuredBox.y) &&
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
        m = this.projectionDelta && !c1(this.projectionDelta),
        x = this.getTransformTemplate(),
        g = x ? x(this.latestValues, '') : void 0,
        v = g !== this.prevTransformTemplateValue;
      d &&
        this.instance &&
        (m || ia(this.latestValues) || v) &&
        (c(this.instance, g), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(d = !0) {
      const m = this.measurePageBox();
      let x = this.removeElementScroll(m);
      return (
        d && (x = this.removeTransform(x)),
        Bw(x),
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
      if (!(((g = this.scroll) == null ? void 0 : g.wasRoot) || this.path.some(Lw))) {
        const { scroll: v } = this.root;
        v && (Rn(m.x, v.offset.x), Rn(m.y, v.offset.y));
      }
      return m;
    }
    removeElementScroll(d) {
      var x;
      const m = le();
      if ((yn(m, d), (x = this.scroll) != null && x.wasRoot)) return m;
      for (let g = 0; g < this.path.length; g++) {
        const v = this.path[g],
          { scroll: p, options: S } = v;
        v !== this.root &&
          p &&
          S.layoutScroll &&
          (p.wasRoot && yn(m, d), Rn(m.x, p.offset.x), Rn(m.y, p.offset.y));
      }
      return m;
    }
    applyTransform(d, m = !1, x) {
      var v, p;
      const g = x || le();
      yn(g, d);
      for (let S = 0; S < this.path.length; S++) {
        const E = this.path[S];
        (!m &&
          E.options.layoutScroll &&
          E.scroll &&
          E !== E.root &&
          (Rn(g.x, -E.scroll.offset.x), Rn(g.y, -E.scroll.offset.y)),
          ia(E.latestValues) &&
            oo(g, E.latestValues, (v = E.layout) == null ? void 0 : v.layoutBox));
      }
      return (
        ia(this.latestValues) &&
          oo(g, this.latestValues, (p = this.layout) == null ? void 0 : p.layoutBox),
        g
      );
    }
    removeTransform(d) {
      var x;
      const m = le();
      yn(m, d);
      for (let g = 0; g < this.path.length; g++) {
        const v = this.path[g];
        if (!ia(v.latestValues)) continue;
        let p;
        (v.instance &&
          (If(v.latestValues) && v.updateSnapshot(), (p = le()), yn(p, v.measurePageBox())),
          lg(m, v.latestValues, (x = v.snapshot) == null ? void 0 : x.layoutBox, p));
      }
      return (ia(this.latestValues) && lg(m, this.latestValues), m);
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
        this.relativeParent.resolvedRelativeTargetAt !== Se.timestamp &&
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
      this.resolvedRelativeTargetAt = Se.timestamp;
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
              lw(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : yn(this.target, this.layout.layoutBox),
                Wv(this.target, this.targetDelta))
              : yn(this.target, this.layout.layoutBox),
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
      if (!(!this.parent || If(this.parent.latestValues) || $v(this.parent.latestValues)))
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
        bo(this.relativeTargetOrigin, m, x, this.options.layoutAnchor || void 0),
        yn(this.relativeTarget, this.relativeTargetOrigin));
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var D;
      const d = this.getLead(),
        m = !!this.resumingFrom || this !== d;
      let x = !0;
      if (
        ((this.isProjectionDirty || ((D = this.parent) != null && D.isProjectionDirty)) && (x = !1),
        m && (this.isSharedProjectionDirty || this.isTransformDirty) && (x = !1),
        this.resolvedRelativeTargetAt === Se.timestamp && (x = !1),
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
      yn(this.layoutCorrected, this.layout.layoutBox);
      const p = this.treeScale.x,
        S = this.treeScale.y;
      (_3(this.layoutCorrected, this.treeScale, this.path, m),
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
        : (I0(this.prevProjectionDelta.x, this.projectionDelta.x),
          I0(this.prevProjectionDelta.y, this.projectionDelta.y)),
        cs(this.projectionDelta, this.layoutCorrected, E, this.latestValues),
        (this.treeScale.x !== p ||
          this.treeScale.y !== S ||
          !cg(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !cg(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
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
      ((this.prevProjectionDelta = al()),
        (this.projectionDelta = al()),
        (this.projectionDeltaWithTransform = al()));
    }
    setAnimationOrigin(d, m = !1, x) {
      const g = this.snapshot,
        v = g ? g.latestValues : {},
        p = { ...this.latestValues },
        S = al();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !m));
      const E = le(),
        D = g ? g.source : void 0,
        V = this.layout ? this.layout.source : void 0,
        z = D !== V,
        _ = this.getStack(),
        H = !_ || _.members.length <= 1,
        Y = !!(z && !H && this.options.crossfade === !0 && !this.path.some(Vw));
      this.animationProgress = 0;
      let G;
      const P = x == null ? void 0 : x.interpolateProjection(d);
      ((this.mixTargetDelta = (ot) => {
        const Q = ot / 1e3,
          X = P == null ? void 0 : P(Q);
        (X
          ? ((S.x.translate = X.x),
            (S.x.scale = Ut(d.x.scale, 1, Q)),
            (S.x.origin = d.x.origin),
            (S.x.originPoint = d.x.originPoint),
            (S.y.translate = X.y),
            (S.y.scale = Ut(d.y.scale, 1, Q)),
            (S.y.origin = d.y.origin),
            (S.y.originPoint = d.y.originPoint))
          : (gg(S.x, d.x, Q), gg(S.y, d.y, Q)),
          this.setTargetDelta(S),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (bo(
              E,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            _w(this.relativeTarget, this.relativeTargetOrigin, E, Q),
            G && rw(this.relativeTarget, G) && (this.isProjectionDirty = !1),
            G || (G = le()),
            yn(G, this.relativeTarget)),
          z && ((this.animationValues = p), dw(p, v, this.latestValues, Q, Y, H)),
          X &&
            X.rotate !== void 0 &&
            (this.animationValues || (this.animationValues = p),
            (this.animationValues.pathRotation = X.rotate)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = Q));
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0));
    }
    startAnimation(d) {
      var m, x, g;
      (this.notifyListeners('animationStart'),
        (m = this.currentAnimation) == null || m.stop(),
        (g = (x = this.resumingFrom) == null ? void 0 : x.currentAnimation) == null || g.stop(),
        this.pendingAnimation && (Wn(this.pendingAnimation), (this.pendingAnimation = void 0)),
        (this.pendingAnimation = Bt.update(() => {
          ((co.hasAnimatedSinceResize = !0),
            this.motionValue || (this.motionValue = ra(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = pw(this.motionValue, [0, 1e3], {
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
        (this.mixTargetDelta && this.mixTargetDelta(bw), this.currentAnimation.stop()),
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
          p1(this.options.animationType, this.layout.layoutBox, g.layoutBox)
        ) {
          x = this.target || le();
          const p = je(this.layout.layoutBox.x);
          ((x.x.min = d.target.x.min), (x.x.max = x.x.min + p));
          const S = je(this.layout.layoutBox.y);
          ((x.y.min = d.target.y.min), (x.y.max = x.y.min + S));
        }
        (yn(m, x), oo(m, v), cs(this.projectionDeltaWithTransform, this.layoutCorrected, m, v));
      }
    }
    registerSharedNode(d, m) {
      (this.sharedNodes.has(d) || this.sharedNodes.set(d, new xw()),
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
      x.z && Nf('z', d, g, this.animationValues);
      for (let v = 0; v < Af.length; v++)
        (Nf(`rotate${Af[v]}`, d, g, this.animationValues),
          Nf(`skew${Af[v]}`, d, g, this.animationValues));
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
          (d.pointerEvents = ro(m == null ? void 0 : m.pointerEvents) || ''),
          (d.transform = x ? x(this.latestValues, '') : 'none'));
        return;
      }
      const g = this.getLead();
      if (!this.projectionDelta || !this.layout || !g.target) {
        (this.options.layoutId &&
          ((d.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1),
          (d.pointerEvents = ro(m == null ? void 0 : m.pointerEvents) || '')),
          this.hasProjected &&
            !ia(this.latestValues) &&
            ((d.transform = x ? x({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      d.visibility = '';
      const v = g.animationValues || g.latestValues;
      this.applyTransformsToTarget();
      let p = cw(this.projectionDeltaWithTransform, this.treeScale, v);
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
      for (const D in ed) {
        if (v[D] === void 0) continue;
        const { correct: V, applyTo: z, isCSSVariable: _ } = ed[D],
          H = p === 'none' ? v[D] : V(v[D], g);
        if (z) {
          const Y = z.length;
          for (let G = 0; G < Y; G++) d[z[G]] = H;
        } else _ ? (this.options.visualElement.renderState.vars[D] = H) : (d[D] = H);
      }
      this.options.layoutId &&
        (d.pointerEvents = g === this ? ro(m == null ? void 0 : m.pointerEvents) || '' : 'none');
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      (this.root.nodes.forEach((d) => {
        var m;
        return (m = d.currentAnimation) == null ? void 0 : m.stop();
      }),
        this.root.nodes.forEach(mg),
        this.root.sharedNodes.clear());
    }
  };
}
function Tw(a) {
  a.updateLayout();
}
function ww(a) {
  var o;
  const l = ((o = a.resumeFrom) == null ? void 0 : o.snapshot) || a.snapshot;
  if (a.isLead() && a.layout && l && a.hasListeners('didUpdate')) {
    const { layoutBox: r, measuredBox: c } = a.layout,
      { animationType: h } = a.options,
      d = l.source !== a.layout.source;
    if (h === 'size')
      On((p) => {
        const S = d ? l.measuredBox[p] : l.layoutBox[p],
          E = je(S);
        ((S.min = r[p].min), (S.max = S.min + E));
      });
    else if (h === 'x' || h === 'y') {
      const p = h === 'x' ? 'y' : 'x';
      nd(d ? l.measuredBox[p] : l.layoutBox[p], r[p]);
    } else
      p1(h, l.layoutBox, r) &&
        On((p) => {
          const S = d ? l.measuredBox[p] : l.layoutBox[p],
            E = je(r[p]);
          ((S.max = S.min + E),
            a.relativeTarget &&
              !a.currentAnimation &&
              ((a.isProjectionDirty = !0),
              (a.relativeTarget[p].max = a.relativeTarget[p].min + E)));
        });
    const m = al();
    cs(m, r, l.layoutBox);
    const x = al();
    d ? cs(x, a.applyTransform(c, !0), l.measuredBox) : cs(x, r, l.layoutBox);
    const g = !c1(m);
    let v = !1;
    if (!a.resumeFrom) {
      const p = a.getClosestProjectingParent();
      if (p && !p.resumeFrom) {
        const { snapshot: S, layout: E } = p;
        if (S && E) {
          const D = a.options.layoutAnchor || void 0,
            V = le();
          bo(V, l.layoutBox, S.layoutBox, D);
          const z = le();
          (bo(z, r, E.layoutBox, D),
            f1(V, z) || (v = !0),
            p.options.layoutRoot &&
              ((a.relativeTarget = z), (a.relativeTargetOrigin = V), (a.relativeParent = p)));
        }
      }
    }
    a.notifyListeners('didUpdate', {
      layout: r,
      snapshot: l,
      delta: x,
      layoutDelta: m,
      hasLayoutChanged: g,
      hasRelativeLayoutChanged: v,
    });
  } else if (a.isLead()) {
    const { onExitComplete: r } = a.options;
    r && r();
  }
  a.options.transition = void 0;
}
function Ew(a) {
  a.parent &&
    (a.isProjecting() || (a.isProjectionDirty = a.parent.isProjectionDirty),
    a.isSharedProjectionDirty ||
      (a.isSharedProjectionDirty = !!(
        a.isProjectionDirty ||
        a.parent.isProjectionDirty ||
        a.parent.isSharedProjectionDirty
      )),
    a.isTransformDirty || (a.isTransformDirty = a.parent.isTransformDirty));
}
function Aw(a) {
  a.isProjectionDirty = a.isSharedProjectionDirty = a.isTransformDirty = !1;
}
function Nw(a) {
  a.clearSnapshot();
}
function mg(a) {
  a.clearMeasurements();
}
function Cw(a) {
  ((a.isLayoutDirty = !0), a.updateLayout());
}
function pg(a) {
  a.isLayoutDirty = !1;
}
function Mw(a) {
  a.isAnimationBlocked &&
    a.layout &&
    !a.isLayoutDirty &&
    ((a.snapshot = a.layout), (a.isLayoutDirty = !0));
}
function Dw(a) {
  const { visualElement: l } = a.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), a.resetTransform());
}
function yg(a) {
  (a.finishAnimation(),
    (a.targetDelta = a.relativeTarget = a.target = void 0),
    (a.isProjectionDirty = !0));
}
function jw(a) {
  a.resolveTargetDelta();
}
function Ow(a) {
  a.calcProjection();
}
function Rw(a) {
  a.resetSkewAndRotation();
}
function zw(a) {
  a.removeLeadSnapshot();
}
function gg(a, l, o) {
  ((a.translate = Ut(l.translate, 0, o)),
    (a.scale = Ut(l.scale, 1, o)),
    (a.origin = l.origin),
    (a.originPoint = l.originPoint));
}
function vg(a, l, o, r) {
  ((a.min = Ut(l.min, o.min, r)), (a.max = Ut(l.max, o.max, r)));
}
function _w(a, l, o, r) {
  (vg(a.x, l.x, o.x, r), vg(a.y, l.y, o.y, r));
}
function Vw(a) {
  return a.animationValues && a.animationValues.opacityExit !== void 0;
}
const Uw = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  xg = (a) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(a),
  bg = xg('applewebkit/') && !xg('chrome/') ? Math.round : rn;
function Sg(a) {
  ((a.min = bg(a.min)), (a.max = bg(a.max)));
}
function Bw(a) {
  (Sg(a.x), Sg(a.y));
}
function p1(a, l, o) {
  return a === 'position' || (a === 'preserve-aspect' && !aw(rg(l), rg(o), 0.2));
}
function Lw(a) {
  var l;
  return a !== a.root && ((l = a.scroll) == null ? void 0 : l.wasRoot);
}
const Hw = m1({
    attachResizeListener: (a, l) => vs(a, 'resize', l),
    measureScroll: () => {
      var a, l;
      return {
        x:
          document.documentElement.scrollLeft ||
          ((a = document.body) == null ? void 0 : a.scrollLeft) ||
          0,
        y:
          document.documentElement.scrollTop ||
          ((l = document.body) == null ? void 0 : l.scrollTop) ||
          0,
      };
    },
    checkIsScrollRoot: () => !0,
  }),
  Cf = { current: void 0 },
  y1 = m1({
    measureScroll: (a) => ({ x: a.scrollLeft, y: a.scrollTop }),
    defaultParent: () => {
      if (!Cf.current) {
        const a = new Hw({});
        (a.mount(window), a.setOptions({ layoutScroll: !0 }), (Cf.current = a));
      }
      return Cf.current;
    },
    resetTransform: (a, l) => {
      a.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (a) => window.getComputedStyle(a).position === 'fixed',
  }),
  Do = L.createContext({ transformPagePoint: (a) => a, isStatic: !1, reducedMotion: 'never' });
function Tg(a, l) {
  if (typeof a == 'function') return a(l);
  a != null && (a.current = l);
}
function Yw(...a) {
  return (l) => {
    let o = !1;
    const r = a.map((c) => {
      const h = Tg(c, l);
      return (!o && typeof h == 'function' && (o = !0), h);
    });
    if (o)
      return () => {
        for (let c = 0; c < r.length; c++) {
          const h = r[c];
          typeof h == 'function' ? h() : Tg(a[c], null);
        }
      };
  };
}
function qw(...a) {
  return L.useCallback(Yw(...a), a);
}
class Gw extends L.Component {
  getSnapshotBeforeUpdate(l) {
    const o = this.props.childRef.current;
    if (ao(o) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const r = o.offsetParent,
        c = (ao(r) && r.offsetWidth) || 0,
        h = (ao(r) && r.offsetHeight) || 0,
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
function Xw({ children: a, isPresent: l, anchorX: o, anchorY: r, root: c, pop: h }) {
  var S;
  const d = L.useId(),
    m = L.useRef(null),
    x = L.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: g } = L.useContext(Do),
    v =
      h !== !1
        ? (((S = a.props) == null ? void 0 : S.ref) ?? (a == null ? void 0 : a.ref))
        : void 0,
    p = qw(m, v);
  return (
    L.useInsertionEffect(() => {
      const { width: E, height: D, top: V, left: z, right: _, bottom: H, direction: Y } = x.current;
      if (l || h === !1 || !m.current || !E || !D) return;
      const G = Y === 'rtl',
        P = o === 'left' ? (G ? `right: ${_}` : `left: ${z}`) : G ? `left: ${z}` : `right: ${_}`,
        ot = r === 'bottom' ? `bottom: ${H}` : `top: ${V}`;
      m.current.dataset.motionPopId = d;
      const Q = document.createElement('style');
      g && (Q.nonce = g);
      const X = c ?? document.head;
      return (
        X.appendChild(Q),
        Q.sheet &&
          Q.sheet.insertRule(`
          [data-motion-pop-id="${d}"] {
            position: absolute !important;
            width: ${E}px !important;
            height: ${D}px !important;
            ${P}px !important;
            ${ot}px !important;
          }
        `),
        () => {
          var at;
          ((at = m.current) == null || at.removeAttribute('data-motion-pop-id'),
            X.contains(Q) && X.removeChild(Q));
        }
      );
    }, [l]),
    b.jsx(Gw, {
      isPresent: l,
      childRef: m,
      sizeRef: x,
      pop: h,
      children: h === !1 ? a : L.cloneElement(a, { ref: p }),
    })
  );
}
const Qw = ({
  children: a,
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
  const v = ca(Zw),
    p = L.useId(),
    S = L.useRef(o),
    E = L.useRef(r);
  wo(() => {
    ((S.current = o), (E.current = r));
  });
  let D = !0,
    V = L.useMemo(
      () => (
        (D = !1),
        {
          id: p,
          initial: l,
          isPresent: o,
          custom: c,
          onExitComplete: (z) => {
            v.set(z, !0);
            for (const _ of v.values()) if (!_) return;
            r && r();
          },
          register: (z) => (
            v.set(z, !1),
            () => {
              var _;
              (v.delete(z), !S.current && !v.size && ((_ = E.current) == null || _.call(E)));
            }
          ),
        }
      ),
      [o, v, r]
    );
  return (
    h && D && (V = { ...V }),
    L.useMemo(() => {
      v.forEach((z, _) => v.set(_, !1));
    }, [o]),
    L.useEffect(() => {
      !o && !v.size && r && r();
    }, [o]),
    (a = b.jsx(Xw, {
      pop: d === 'popLayout',
      isPresent: o,
      anchorX: m,
      anchorY: x,
      root: g,
      children: a,
    })),
    b.jsx(Eo.Provider, { value: V, children: a })
  );
};
function Zw() {
  return new Map();
}
function g1(a = !0) {
  const l = L.useContext(Eo);
  if (l === null) return [!0, null];
  const { isPresent: o, onExitComplete: r, register: c } = l,
    h = L.useId();
  L.useEffect(() => {
    if (a) return c(h);
  }, [a]);
  const d = L.useCallback(() => a && r && r(h), [h, r, a]);
  return !o && r ? [!1, d] : [!0];
}
const Iu = (a) => a.key || '';
function wg(a) {
  const l = [];
  return (
    L.Children.forEach(a, (o) => {
      L.isValidElement(o) && l.push(o);
    }),
    l
  );
}
const Kw = ({
    children: a,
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
    const [v, p] = g1(d),
      S = L.useMemo(() => wg(a), [a]),
      E = d && !v ? [] : S.map(Iu),
      D = L.useRef(!0),
      V = L.useRef(S),
      z = ca(() => new Map()),
      _ = L.useRef(new Set()),
      [H, Y] = L.useState(S),
      [G, P] = L.useState(S);
    wo(() => {
      ((D.current = !1), (V.current = S));
      for (let X = 0; X < G.length; X++) {
        const at = Iu(G[X]);
        E.includes(at) ? (z.delete(at), _.current.delete(at)) : z.get(at) !== !0 && z.set(at, !1);
      }
    }, [G, E.length, E.join('-')]);
    const ot = [];
    if (S !== H) {
      let X = [...S];
      for (let at = 0; at < G.length; at++) {
        const k = G[at],
          mt = Iu(k);
        E.includes(mt) || (X.splice(at, 0, k), ot.push(k));
      }
      return (h === 'wait' && ot.length && (X = ot), P(wg(X)), Y(S), null);
    }
    const { forceRender: Q } = L.useContext(dd);
    return b.jsx(b.Fragment, {
      children: G.map((X) => {
        const at = Iu(X),
          k = d && !v ? !1 : S === G || E.includes(at),
          mt = () => {
            if (_.current.has(at)) return;
            if (z.has(at)) (_.current.add(at), z.set(at, !0));
            else return;
            let yt = !0;
            (z.forEach((ie) => {
              ie || (yt = !1);
            }),
              yt && (Q == null || Q(), P(V.current), d && (p == null || p()), r && r()));
          };
        return b.jsx(
          Qw,
          {
            isPresent: k,
            initial: !D.current || o ? void 0 : !1,
            custom: l,
            presenceAffectsLayout: c,
            mode: h,
            root: g,
            onExitComplete: k ? void 0 : mt,
            anchorX: m,
            anchorY: x,
            children: X,
          },
          at
        );
      }),
    });
  },
  v1 = L.createContext({ strict: !1 }),
  Eg = {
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
let Ag = !1;
function kw() {
  if (Ag) return;
  const a = {};
  for (const l in Eg) a[l] = { isEnabled: (o) => Eg[l].some((r) => !!o[r]) };
  (Jv(a), (Ag = !0));
}
function x1() {
  return (kw(), j3());
}
function Jw(a) {
  const l = x1();
  for (const o in a) l[o] = { ...l[o], ...a[o] };
  Jv(l);
}
const Pw = new Set([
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
function So(a) {
  return (
    a.startsWith('while') ||
    (a.startsWith('drag') && a !== 'draggable') ||
    a.startsWith('layout') ||
    a.startsWith('onTap') ||
    a.startsWith('onPan') ||
    a.startsWith('onLayout') ||
    Pw.has(a)
  );
}
let b1 = (a) => !So(a);
function Fw(a) {
  typeof a == 'function' && (b1 = (l) => (l.startsWith('on') ? !So(l) : a(l)));
}
try {
  Fw(require('@emotion/is-prop-valid').default);
} catch {}
function $w(a, l, o) {
  const r = {};
  for (const c in a)
    (c === 'values' && typeof a.values == 'object') ||
      fe(a[c]) ||
      ((b1(c) ||
        (o === !0 && So(c)) ||
        (!l && !So(c)) ||
        (a.draggable && c.startsWith('onDrag'))) &&
        (r[c] = a[c]));
  return r;
}
const jo = L.createContext({});
function Ww(a, l) {
  if (Mo(a)) {
    const { initial: o, animate: r } = a;
    return { initial: o === !1 || gs(o) ? o : void 0, animate: gs(r) ? r : void 0 };
  }
  return a.inherit !== !1 ? l : {};
}
function Iw(a) {
  const { initial: l, animate: o } = Ww(a, L.useContext(jo));
  return L.useMemo(() => ({ initial: l, animate: o }), [Ng(l), Ng(o)]);
}
function Ng(a) {
  return Array.isArray(a) ? a.join(' ') : a;
}
const Ud = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function S1(a, l, o) {
  for (const r in l) !fe(l[r]) && !e1(r, o) && (a[r] = l[r]);
}
function tE({ transformTemplate: a }, l) {
  return L.useMemo(() => {
    const o = Ud();
    return (_d(o, l, a), Object.assign({}, o.vars, o.style));
  }, [l]);
}
function eE(a, l) {
  const o = a.style || {},
    r = {};
  return (S1(r, o, a), Object.assign(r, tE(a, l)), r);
}
function nE(a, l) {
  const o = {},
    r = eE(a, l);
  return (
    a.drag &&
      a.dragListener !== !1 &&
      ((o.draggable = !1),
      (r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = 'none'),
      (r.touchAction = a.drag === !0 ? 'none' : `pan-${a.drag === 'x' ? 'y' : 'x'}`)),
    a.tabIndex === void 0 && (a.onTap || a.onTapStart || a.whileTap) && (o.tabIndex = 0),
    (o.style = r),
    o
  );
}
const T1 = () => ({ ...Ud(), attrs: {} });
function iE(a, l, o, r) {
  const c = L.useMemo(() => {
    const h = T1();
    return (n1(h, l, a1(r), a.transformTemplate, a.style), { ...h.attrs, style: { ...h.style } });
  }, [l]);
  if (a.style) {
    const h = {};
    (S1(h, a.style, a), (c.style = { ...h, ...c.style }));
  }
  return c;
}
const aE = [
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
function Bd(a) {
  return typeof a != 'string' || a.includes('-') ? !1 : !!(aE.indexOf(a) > -1 || /[A-Z]/u.test(a));
}
function lE(a, l, o, { latestValues: r }, c, h = !1, d) {
  const x = ((d ?? Bd(a)) ? iE : nE)(l, r, c, a),
    g = $w(l, typeof a == 'string', h),
    v = a !== L.Fragment ? { ...g, ...x, ref: o } : {},
    { children: p } = l,
    S = L.useMemo(() => (fe(p) ? p.get() : p), [p]);
  return L.createElement(a, { ...v, children: S });
}
function sE({ scrapeMotionValuesFromProps: a, createRenderState: l }, o, r, c) {
  return { latestValues: uE(o, r, c, a), renderState: l() };
}
function uE(a, l, o, r) {
  const c = {},
    h = r(a, {});
  for (const S in h) c[S] = ro(h[S]);
  let { initial: d, animate: m } = a;
  const x = Mo(a),
    g = Kv(a);
  l &&
    g &&
    !x &&
    a.inherit !== !1 &&
    (d === void 0 && (d = l.initial), m === void 0 && (m = l.animate));
  let v = o ? o.initial === !1 : !1;
  v = v || d === !1;
  const p = v ? m : d;
  if (p && typeof p != 'boolean' && !Co(p)) {
    const S = Array.isArray(p) ? p : [p];
    for (let E = 0; E < S.length; E++) {
      const D = Nd(a, S[E]);
      if (D) {
        const { transitionEnd: V, transition: z, ..._ } = D;
        for (const H in _) {
          let Y = _[H];
          if (Array.isArray(Y)) {
            const G = v ? Y.length - 1 : 0;
            Y = Y[G];
          }
          Y !== null && (c[H] = Y);
        }
        for (const H in V) c[H] = V[H];
      }
    }
  }
  return c;
}
const w1 = (a) => (l, o) => {
    const r = L.useContext(jo),
      c = L.useContext(Eo),
      h = () => sE(a, l, r, c);
    return o ? h() : ca(h);
  },
  oE = w1({ scrapeMotionValuesFromProps: Vd, createRenderState: Ud }),
  rE = w1({ scrapeMotionValuesFromProps: l1, createRenderState: T1 }),
  cE = Symbol.for('motionComponentSymbol');
function fE(a, l, o) {
  const r = L.useRef(o);
  L.useInsertionEffect(() => {
    r.current = o;
  });
  const c = L.useRef(null);
  return L.useCallback(
    (h) => {
      var m;
      (h && ((m = a.onMount) == null || m.call(a, h)), l && (h ? l.mount(h) : l.unmount()));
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
const E1 = L.createContext({});
function el(a) {
  return a && typeof a == 'object' && Object.prototype.hasOwnProperty.call(a, 'current');
}
function dE(a, l, o, r, c, h) {
  var Y, G;
  const { visualElement: d } = L.useContext(jo),
    m = L.useContext(v1),
    x = L.useContext(Eo),
    g = L.useContext(Do),
    v = g.reducedMotion,
    p = g.skipAnimations,
    S = L.useRef(null),
    E = L.useRef(!1);
  ((r = r || m.renderer),
    !S.current &&
      r &&
      ((S.current = r(a, {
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
  const D = S.current,
    V = L.useContext(E1);
  D && !D.projection && c && (D.type === 'html' || D.type === 'svg') && hE(S.current, o, c, V);
  const z = L.useRef(!1);
  L.useInsertionEffect(() => {
    D && z.current && D.update(o, x);
  });
  const _ = o[_v],
    H = L.useRef(
      !!_ &&
        typeof window < 'u' &&
        !((Y = window.MotionHandoffIsComplete) != null && Y.call(window, _)) &&
        ((G = window.MotionHasOptimisedAnimation) == null ? void 0 : G.call(window, _))
    );
  return (
    wo(() => {
      ((E.current = !0),
        D &&
          ((z.current = !0),
          (window.MotionIsMounted = !0),
          D.updateFeatures(),
          D.scheduleRenderMicrotask(),
          H.current && D.animationState && D.animationState.animateChanges()));
    }),
    L.useEffect(() => {
      D &&
        (!H.current && D.animationState && D.animationState.animateChanges(),
        H.current &&
          (queueMicrotask(() => {
            var P;
            (P = window.MotionHandoffMarkAsComplete) == null || P.call(window, _);
          }),
          (H.current = !1)),
        (D.enteringChildren = void 0));
    }),
    D
  );
}
function hE(a, l, o, r) {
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
  ((a.projection = new o(a.latestValues, l['data-framer-portal-id'] ? void 0 : A1(a.parent))),
    a.projection.setOptions({
      layoutId: c,
      layout: h,
      alwaysMeasureLayout: !!d || (m && el(m)),
      visualElement: a,
      animationType: typeof h == 'string' ? h : 'both',
      initialPromotionConfig: r,
      crossfade: p,
      layoutScroll: x,
      layoutRoot: g,
      layoutAnchor: v,
    }));
}
function A1(a) {
  if (a) return a.options.allowProjection !== !1 ? a.projection : A1(a.parent);
}
function Mf(a, { forwardMotionProps: l = !1, type: o } = {}, r, c) {
  r && Jw(r);
  const h = o ? o === 'svg' : Bd(a),
    d = h ? rE : oE;
  function m(g, v) {
    let p;
    const S = { ...L.useContext(Do), ...g, layoutId: mE(g) },
      { isStatic: E } = S,
      D = Iw(g),
      V = d(g, E);
    if (!E && typeof window < 'u') {
      pE();
      const z = yE(S);
      ((p = z.MeasureLayout), (D.visualElement = dE(a, V, S, c, z.ProjectionNode, h)));
    }
    return b.jsxs(jo.Provider, {
      value: D,
      children: [
        p && D.visualElement ? b.jsx(p, { visualElement: D.visualElement, ...S }) : null,
        lE(a, g, fE(V, D.visualElement, v), V, E, l, h),
      ],
    });
  }
  m.displayName = `motion.${typeof a == 'string' ? a : `create(${a.displayName ?? a.name ?? ''})`}`;
  const x = L.forwardRef(m);
  return ((x[cE] = a), x);
}
function mE({ layoutId: a }) {
  const l = L.useContext(dd).id;
  return l && a !== void 0 ? l + '-' + a : a;
}
function pE(a, l) {
  L.useContext(v1).strict;
}
function yE(a) {
  const l = x1(),
    { drag: o, layout: r } = l;
  if (!o && !r) return {};
  const c = { ...o, ...r };
  return {
    MeasureLayout:
      (o != null && o.isEnabled(a)) || (r != null && r.isEnabled(a)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function gE(a, l) {
  if (typeof Proxy > 'u') return Mf;
  const o = new Map(),
    r = (h, d) => Mf(h, d, a, l),
    c = (h, d) => r(h, d);
  return new Proxy(c, {
    get: (h, d) => (d === 'create' ? r : (o.has(d) || o.set(d, Mf(d, void 0, a, l)), o.get(d))),
  });
}
const vE = (a, l) =>
  (l.isSVG ?? Bd(a)) ? new k3(l) : new q3(l, { allowProjection: a !== L.Fragment });
class xE extends Oi {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = W3(l)));
  }
  updateAnimationControlsSubscription() {
    const { animate: l } = this.node.getProps();
    Co(l) && (this.unmountControls = l.subscribe(this.node));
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
let bE = 0;
class SE extends Oi {
  constructor() {
    (super(...arguments), (this.id = bE++), (this.isExitComplete = !1));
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
          const x = oa(this.node, d, m);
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
const TE = { animation: { Feature: xE }, exit: { Feature: SE } };
function ws(a) {
  return { point: { x: a.pageX, y: a.pageY } };
}
const wE = (a) => (l) => jd(l) && a(l, ws(l));
function fs(a, l, o, r) {
  return vs(a, l, wE(o), r);
}
const N1 = ({ current: a }) => (a ? a.ownerDocument.defaultView : null),
  Cg = (a, l) => Math.abs(a - l);
function EE(a, l) {
  const o = Cg(a.x, l.x),
    r = Cg(a.y, l.y);
  return Math.sqrt(o ** 2 + r ** 2);
}
const Mg = new Set(['auto', 'scroll']);
class C1 {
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
      (this.onElementScroll = (D) => {
        this.handleScroll(D.target);
      }),
      (this.onWindowScroll = () => {
        this.handleScroll(window);
      }),
      (this.updatePoint = () => {
        if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
        this.lastRawMoveEventInfo &&
          (this.lastMoveEventInfo = to(this.lastRawMoveEventInfo, this.transformPagePoint));
        const D = Df(this.lastMoveEventInfo, this.history),
          V = this.startEvent !== null,
          z = EE(D.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!V && !z) return;
        const { point: _ } = D,
          { timestamp: H } = Se;
        this.history.push({ ..._, timestamp: H });
        const { onStart: Y, onMove: G } = this.handlers;
        (V || (Y && Y(this.lastMoveEvent, D), (this.startEvent = this.lastMoveEvent)),
          G && G(this.lastMoveEvent, D));
      }),
      (this.handlePointerMove = (D, V) => {
        ((this.lastMoveEvent = D),
          (this.lastRawMoveEventInfo = V),
          (this.lastMoveEventInfo = to(V, this.transformPagePoint)),
          Bt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (D, V) => {
        this.end();
        const { onEnd: z, onSessionEnd: _, resumeAnimation: H } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && H && H(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const Y = Df(
          D.type === 'pointercancel' ? this.lastMoveEventInfo : to(V, this.transformPagePoint),
          this.history
        );
        (this.startEvent && z && z(D, Y), _ && _(D, Y));
      }),
      !jd(l))
    )
      return;
    ((this.dragSnapToOrigin = h),
      (this.handlers = o),
      (this.transformPagePoint = r),
      (this.distanceThreshold = d),
      (this.contextWindow = c || window));
    const x = ws(l),
      g = to(x, this.transformPagePoint),
      { point: v } = g,
      { timestamp: p } = Se;
    this.history = [{ ...v, timestamp: p }];
    const { onSessionStart: S } = o;
    S && S(l, Df(g, this.history));
    const E = { passive: !0, capture: !0 };
    ((this.removeListeners = bs(
      fs(this.contextWindow, 'pointermove', this.handlePointerMove, E),
      fs(this.contextWindow, 'pointerup', this.handlePointerUp, E),
      fs(this.contextWindow, 'pointercancel', this.handlePointerUp, E)
    )),
      m && this.startScrollTracking(m));
  }
  startScrollTracking(l) {
    let o = l.parentElement;
    for (; o;) {
      const r = getComputedStyle(o);
      ((Mg.has(r.overflowX) || Mg.has(r.overflowY)) &&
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
      Bt.update(this.updatePoint, !0));
  }
  updateHandlers(l) {
    this.handlers = l;
  }
  end() {
    (this.removeListeners && this.removeListeners(),
      this.removeScrollListeners && this.removeScrollListeners(),
      this.scrollPositions.clear(),
      Wn(this.updatePoint));
  }
}
function to(a, l) {
  return l ? { point: l(a.point) } : a;
}
function Dg(a, l) {
  return { x: a.x - l.x, y: a.y - l.y };
}
function Df({ point: a }, l) {
  return { point: a, delta: Dg(a, M1(l)), offset: Dg(a, AE(l)), velocity: NE(l, 0.1) };
}
function AE(a) {
  return a[0];
}
function M1(a) {
  return a[a.length - 1];
}
function NE(a, l) {
  if (a.length < 2) return { x: 0, y: 0 };
  let o = a.length - 1,
    r = null;
  const c = M1(a);
  for (; o >= 0 && ((r = a[o]), !(c.timestamp - r.timestamp > $e(l)));) o--;
  if (!r) return { x: 0, y: 0 };
  r === a[0] && a.length > 2 && c.timestamp - r.timestamp > $e(l) * 2 && (r = a[1]);
  const h = on(c.timestamp - r.timestamp);
  if (h === 0) return { x: 0, y: 0 };
  const d = { x: (c.x - r.x) / h, y: (c.y - r.y) / h };
  return (d.x === 1 / 0 && (d.x = 0), d.y === 1 / 0 && (d.y = 0), d);
}
function CE(a, { min: l, max: o }, r) {
  return (
    l !== void 0 && a < l
      ? (a = r ? Ut(l, a, r.min) : Math.max(a, l))
      : o !== void 0 && a > o && (a = r ? Ut(o, a, r.max) : Math.min(a, o)),
    a
  );
}
function jg(a, l, o) {
  return {
    min: l !== void 0 ? a.min + l : void 0,
    max: o !== void 0 ? a.max + o - (a.max - a.min) : void 0,
  };
}
function ME(a, { top: l, left: o, bottom: r, right: c }) {
  return { x: jg(a.x, o, c), y: jg(a.y, l, r) };
}
function Og(a, l) {
  let o = l.min - a.min,
    r = l.max - a.max;
  return (l.max - l.min < a.max - a.min && ([o, r] = [r, o]), { min: o, max: r });
}
function DE(a, l) {
  return { x: Og(a.x, l.x), y: Og(a.y, l.y) };
}
function jE(a, l) {
  let o = 0.5;
  const r = je(a),
    c = je(l);
  return (
    c > r ? (o = ps(l.min, l.max - r, a.min)) : r > c && (o = ps(a.min, a.max - c, l.min)),
    _n(0, 1, o)
  );
}
function OE(a, l) {
  const o = {};
  return (
    l.min !== void 0 && (o.min = l.min - a.min),
    l.max !== void 0 && (o.max = l.max - a.min),
    o
  );
}
const id = 0.35;
function RE(a = id) {
  return (
    a === !1 ? (a = 0) : a === !0 && (a = id),
    { x: Rg(a, 'left', 'right'), y: Rg(a, 'top', 'bottom') }
  );
}
function Rg(a, l, o) {
  return { min: zg(a, l), max: zg(a, o) };
}
function zg(a, l) {
  return typeof a == 'number' ? a : a[l] || 0;
}
const zE = new WeakMap();
class _E {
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
        (o && this.snapToCursor(ws(p).point), this.stopAnimation());
      },
      d = (p, S) => {
        const { drag: E, dragPropagation: D, onDragStart: V } = this.getProps();
        if (
          E &&
          !D &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = l3(E)),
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
          On((_) => {
            let H = this.getAxisMotionValue(_).get() || 0;
            if (zn.test(H)) {
              const { projection: Y } = this.visualElement;
              if (Y && Y.layout) {
                const G = Y.layout.layoutBox[_];
                G && (H = je(G) * (parseFloat(H) / 100));
              }
            }
            this.originPoint[_] = H;
          }),
          V && Bt.update(() => V(p, S), !1, !0),
          kf(this.visualElement, 'transform'));
        const { animationState: z } = this.visualElement;
        z && z.setActive('whileDrag', !0);
      },
      m = (p, S) => {
        ((this.latestPointerEvent = p), (this.latestPanInfo = S));
        const {
          dragPropagation: E,
          dragDirectionLock: D,
          onDirectionLock: V,
          onDrag: z,
        } = this.getProps();
        if (!E && !this.openDragLock) return;
        const { offset: _ } = S;
        if (D && this.currentDirection === null) {
          ((this.currentDirection = UE(_)),
            this.currentDirection !== null && V && V(this.currentDirection));
          return;
        }
        (this.updateAxis('x', S.point, _),
          this.updateAxis('y', S.point, _),
          this.visualElement.render(),
          z && Bt.update(() => z(p, S), !1, !0));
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
    this.panSession = new C1(
      l,
      { onSessionStart: h, onStart: d, onMove: m, onSessionEnd: x, resumeAnimation: g },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: v,
        distanceThreshold: r,
        contextWindow: N1(this.visualElement),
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
    m && Bt.postRender(() => m(r, c));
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
    if (!r || !eo(l, c, this.currentDirection)) return;
    const h = this.getAxisMotionValue(l);
    let d = this.originPoint[l] + r[l];
    (this.constraints && this.constraints[l] && (d = CE(d, this.constraints[l], this.elastic[l])),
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
    (l && el(l)
      ? this.constraints || (this.constraints = this.resolveRefConstraints())
      : l && r
        ? (this.constraints = ME(r.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = RE(o)),
      c !== this.constraints &&
        !el(l) &&
        r &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        On((d) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(d) &&
            (this.constraints[d] = OE(r.layoutBox[d], this.constraints[d]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: o } = this.getProps();
    if (!l || !el(l)) return !1;
    const r = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const h = V3(r, c.root, this.visualElement.getTransformPagePoint());
    let d = DE(c.layout.layoutBox, h);
    if (o) {
      const m = o(R3(d));
      ((this.hasMutatedConstraints = !!m), m && (d = Fv(m)));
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
      g = On((v) => {
        if (!eo(v, o, this.currentDirection)) return;
        let p = (x && x[v]) || {};
        (d === !0 || d === v) && (p = { min: 0, max: 0 });
        const S = c ? 200 : 1e6,
          E = c ? 40 : 1e7,
          D = {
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
        return this.startAxisValueAnimation(v, D);
      });
    return Promise.all(g).then(m);
  }
  startAxisValueAnimation(l, o) {
    const r = this.getAxisMotionValue(l);
    return (kf(this.visualElement, l), r.start(Ad(l, r, 0, o, this.visualElement, !1)));
  }
  stopAnimation() {
    On((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const o = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[o];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    On((o) => {
      const { drag: r } = this.getProps();
      if (!eo(o, r, this.currentDirection)) return;
      const { projection: c } = this.visualElement,
        h = this.getAxisMotionValue(o);
      if (c && c.layout) {
        const { min: d, max: m } = c.layout.layoutBox[o],
          x = h.get() || 0;
        h.set(l[o] - Ut(d, m, 0.5) + x);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: l, dragConstraints: o } = this.getProps(),
      { projection: r } = this.visualElement;
    if (!el(o) || !r || !this.constraints) return;
    this.stopAnimation();
    const c = { x: 0, y: 0 };
    On((d) => {
      const m = this.getAxisMotionValue(d);
      if (m && this.constraints !== !1) {
        const x = m.get();
        c[d] = jE({ min: x, max: x }, this.constraints[d]);
      }
    });
    const { transformTemplate: h } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = h ? h({}, '') : 'none'),
      r.root && r.root.updateScroll(),
      r.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      On((d) => {
        if (!eo(d, l, null)) return;
        const m = this.getAxisMotionValue(d),
          { min: x, max: g } = this.constraints[d];
        m.set(Ut(x, g, c[d]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    zE.set(this.visualElement, this);
    const l = this.visualElement.current,
      o = fs(l, 'pointerdown', (g) => {
        const { drag: v, dragListener: p = !0 } = this.getProps(),
          S = g.target,
          E = S !== l && f3(S);
        v && p && !E && this.start(g);
      });
    let r;
    const c = () => {
        const { dragConstraints: g } = this.getProps();
        el(g) &&
          g.current &&
          ((this.constraints = this.resolveRefConstraints()),
          r || (r = VE(l, g.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: h } = this.visualElement,
      d = h.addEventListener('measure', c);
    (h && !h.layout && (h.root && h.root.updateScroll(), h.updateLayout()), Bt.read(c));
    const m = vs(window, 'resize', () => this.scalePositionWithinConstraints()),
      x = h.addEventListener('didUpdate', ({ delta: g, hasLayoutChanged: v }) => {
        this.isDragging &&
          v &&
          (On((p) => {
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
        dragElastic: d = id,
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
function _g(a) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    a();
  };
}
function VE(a, l, o) {
  const r = q0(a, _g(o)),
    c = q0(l, _g(o));
  return () => {
    (r(), c());
  };
}
function eo(a, l, o) {
  return (l === !0 || l === a) && (o === null || o === a);
}
function UE(a, l = 10) {
  let o = null;
  return (Math.abs(a.y) > l ? (o = 'y') : Math.abs(a.x) > l && (o = 'x'), o);
}
class BE extends Oi {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = rn),
      (this.removeListeners = rn),
      (this.controls = new _E(l)));
  }
  mount() {
    const { dragControls: l } = this.node.getProps();
    (l && (this.removeGroupControls = l.subscribe(this.controls)),
      (this.removeListeners = this.controls.addListeners() || rn));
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
const jf = (a) => (l, o) => {
  a && Bt.update(() => a(l, o), !1, !0);
};
class LE extends Oi {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = rn));
  }
  onPointerDown(l) {
    this.session = new C1(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: N1(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: o, onPan: r, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: jf(l),
      onStart: jf(o),
      onMove: jf(r),
      onEnd: (h, d) => {
        (delete this.session, c && Bt.postRender(() => c(h, d)));
      },
    };
  }
  mount() {
    this.removePointerDownListener = fs(this.node.current, 'pointerdown', (l) =>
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
let Of = !1;
class HE extends L.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r, layoutId: c } = this.props,
      { projection: h } = l;
    (h &&
      (o.group && o.group.add(h),
      r && r.register && c && r.register(h),
      Of && h.root.didUpdate(),
      h.addEventListener('animationComplete', () => {
        this.safeToRemove();
      }),
      h.setOptions({
        ...h.options,
        layoutDependency: this.props.layoutDependency,
        onExitComplete: () => this.safeToRemove(),
      })),
      (co.hasEverUpdated = !0));
  }
  getSnapshotBeforeUpdate(l) {
    const { layoutDependency: o, visualElement: r, drag: c, isPresent: h } = this.props,
      { projection: d } = r;
    return (
      d &&
        ((d.isPresent = h),
        l.layoutDependency !== o && d.setOptions({ ...d.options, layoutDependency: o }),
        (Of = !0),
        c || l.layoutDependency !== o || o === void 0 || l.isPresent !== h
          ? d.willUpdate()
          : this.safeToRemove(),
        l.isPresent !== h &&
          (h
            ? d.promote()
            : d.relegate() ||
              Bt.postRender(() => {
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
      Dd.postRender(() => {
        !r.currentAnimation && r.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r } = this.props,
      { projection: c } = l;
    ((Of = !0),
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
function D1(a) {
  const [l, o] = g1(),
    r = L.useContext(dd);
  return b.jsx(HE, {
    ...a,
    layoutGroup: r,
    switchLayoutGroup: L.useContext(E1),
    isPresent: l,
    safeToRemove: o,
  });
}
const YE = { pan: { Feature: LE }, drag: { Feature: BE, ProjectionNode: y1, MeasureLayout: D1 } };
function Vg(a, l, o) {
  const { props: r } = a;
  a.animationState && r.whileHover && a.animationState.setActive('whileHover', o === 'Start');
  const c = 'onHover' + o,
    h = r[c];
  h && Bt.postRender(() => h(l, ws(l)));
}
class qE extends Oi {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = u3(l, (o, r) => (Vg(this.node, r, 'Start'), (c) => Vg(this.node, c, 'End'))));
  }
  unmount() {}
}
class GE extends Oi {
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
    this.unmount = bs(
      vs(this.node.current, 'focus', () => this.onFocus()),
      vs(this.node.current, 'blur', () => this.onBlur())
    );
  }
  unmount() {}
}
function Ug(a, l, o) {
  const { props: r } = a;
  if (a.current instanceof HTMLButtonElement && a.current.disabled) return;
  a.animationState && r.whileTap && a.animationState.setActive('whileTap', o === 'Start');
  const c = 'onTap' + (o === 'End' ? '' : o),
    h = r[c];
  h && Bt.postRender(() => h(l, ws(l)));
}
class XE extends Oi {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: o, propagate: r } = this.node.props;
    this.unmount = h3(
      l,
      (c, h) => (
        Ug(this.node, h, 'Start'),
        (d, { success: m }) => Ug(this.node, d, m ? 'End' : 'Cancel')
      ),
      { useGlobalTarget: o, stopPropagation: (r == null ? void 0 : r.tap) === !1 }
    );
  }
  unmount() {}
}
const ad = new WeakMap(),
  Rf = new WeakMap(),
  QE = (a) => {
    const l = ad.get(a.target);
    l && l(a);
  },
  ZE = (a) => {
    a.forEach(QE);
  };
function KE({ root: a, ...l }) {
  const o = a || document;
  Rf.has(o) || Rf.set(o, {});
  const r = Rf.get(o),
    c = JSON.stringify(l);
  return (r[c] || (r[c] = new IntersectionObserver(ZE, { root: a, ...l })), r[c]);
}
function kE(a, l, o) {
  const r = KE(l);
  return (
    ad.set(a, o),
    r.observe(a),
    () => {
      (ad.delete(a), r.unobserve(a));
    }
  );
}
const JE = { some: 0, all: 1 };
class PE extends Oi {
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
        threshold: typeof c == 'number' ? c : JE[c],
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
    this.stopObserver = kE(this.node.current, d, m);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: o } = this.node;
    ['amount', 'margin', 'root'].some(FE(l, o)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function FE({ viewport: a = {} }, { viewport: l = {} } = {}) {
  return (o) => a[o] !== l[o];
}
const $E = {
    inView: { Feature: PE },
    tap: { Feature: XE },
    focus: { Feature: GE },
    hover: { Feature: qE },
  },
  WE = { layout: { ProjectionNode: y1, MeasureLayout: D1 } },
  IE = { ...TE, ...$E, ...YE, ...WE },
  vn = gE(IE, vE);
function j1(a) {
  const l = ca(() => ra(a)),
    { isStatic: o } = L.useContext(Do);
  if (o) {
    const [, r] = L.useState(a);
    L.useEffect(() => l.on('change', r), []);
  }
  return l;
}
function O1(a, l) {
  const o = j1(l()),
    r = () => o.set(l());
  return (
    r(),
    wo(() => {
      const c = () => Bt.preRender(r, !1, !0),
        h = a.map((d) => d.on('change', c));
      return () => {
        (h.forEach((d) => d()), Wn(r));
      };
    }),
    o
  );
}
function tA(a) {
  ((rs.current = []), a());
  const l = O1(rs.current, a);
  return ((rs.current = void 0), l);
}
function eA(a, l, o, r) {
  if (typeof a == 'function') return tA(a);
  const h = typeof l == 'function' ? l : w3(l, o, r),
    d = Array.isArray(a) ? Bg(a, h) : Bg([a], ([x]) => h(x)),
    m = Array.isArray(a) ? void 0 : a.accelerate;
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
function Bg(a, l) {
  const o = ca(() => []);
  return O1(a, () => {
    o.length = 0;
    const r = a.length;
    for (let c = 0; c < r; c++) o[c] = a[c].get();
    return l(o);
  });
}
const R1 = L.createContext(null);
function nA(a, l, o, r) {
  if (!r) return a;
  const c = a.findIndex((v) => v.value === l);
  if (c === -1) return a;
  const h = r > 0 ? 1 : -1,
    d = a[c + h];
  if (!d) return a;
  const m = a[c],
    x = d.layout,
    g = Ut(x.min, x.max, 0.5);
  return (h === 1 && m.layout.max + o > g) || (h === -1 && m.layout.min + o < g)
    ? n2(a, c, c + h)
    : a;
}
function iA({ children: a, as: l = 'ul', axis: o = 'y', onReorder: r, values: c, ...h }, d) {
  const m = ca(() => vn[l]),
    x = [],
    g = L.useRef(!1),
    v = L.useRef(null),
    p = {
      axis: o,
      groupRef: v,
      registerItem: (D, V) => {
        const z = x.findIndex((_) => D === _.value);
        (z !== -1 ? (x[z].layout = V[o]) : x.push({ value: D, layout: V[o] }), x.sort(lA));
      },
      updateOrder: (D, V, z) => {
        if (g.current) return;
        const _ = nA(x, D, V, z);
        if (x !== _) {
          g.current = !0;
          const H = [...c];
          for (let Y = 0; Y < _.length; Y++)
            if (x[Y].value !== _[Y].value) {
              const G = c.indexOf(x[Y].value),
                P = c.indexOf(_[Y].value);
              G !== -1 && P !== -1 && ([H[G], H[P]] = [H[P], H[G]]);
              break;
            }
          r(H);
        }
      },
    };
  L.useEffect(() => {
    g.current = !1;
  });
  const S = (D) => {
      ((v.current = D), typeof d == 'function' ? d(D) : d && (d.current = D));
    },
    E = { overflowAnchor: 'none', ...h.style };
  return b.jsx(m, {
    ...h,
    style: E,
    ref: S,
    ignoreStrict: !0,
    children: b.jsx(R1.Provider, { value: p, children: a }),
  });
}
const aA = L.forwardRef(iA);
function lA(a, l) {
  return a.layout.min - l.layout.min;
}
const no = 50,
  Lg = 25,
  sA = new Set(['auto', 'scroll']),
  ds = new WeakMap(),
  hs = new WeakMap();
let ss = null;
function uA() {
  if (ss) {
    const a = ld(ss, 'y');
    a && (hs.delete(a), ds.delete(a));
    const l = ld(ss, 'x');
    (l && l !== a && (hs.delete(l), ds.delete(l)), (ss = null));
  }
}
function oA(a, l) {
  const o = getComputedStyle(a),
    r = l === 'x' ? o.overflowX : o.overflowY,
    c = a === document.body || a === document.documentElement;
  return sA.has(r) || c;
}
function ld(a, l) {
  let o = a == null ? void 0 : a.parentElement;
  for (; o;) {
    if (oA(o, l)) return o;
    o = o.parentElement;
  }
  return null;
}
function rA(a, l, o) {
  const r = l.getBoundingClientRect(),
    c = o === 'x' ? Math.max(0, r.left) : Math.max(0, r.top),
    h = o === 'x' ? Math.min(window.innerWidth, r.right) : Math.min(window.innerHeight, r.bottom),
    d = a - c,
    m = h - a;
  if (d < no) {
    const x = 1 - d / no;
    return { amount: -Lg * x * x, edge: 'start' };
  } else if (m < no) {
    const x = 1 - m / no;
    return { amount: Lg * x * x, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function cA(a, l, o, r) {
  if (!a) return;
  ss = a;
  const c = ld(a, o);
  if (!c) return;
  const h = l - (o === 'x' ? window.scrollX : window.scrollY),
    { amount: d, edge: m } = rA(h, c, o);
  if (m === null) {
    (hs.delete(c), ds.delete(c));
    return;
  }
  const x = hs.get(c),
    g = c === document.body || c === document.documentElement;
  if (x !== m) {
    if (!((m === 'start' && r < 0) || (m === 'end' && r > 0))) return;
    hs.set(c, m);
    const p =
      o === 'x'
        ? c.scrollWidth - (g ? window.innerWidth : c.clientWidth)
        : c.scrollHeight - (g ? window.innerHeight : c.clientHeight);
    ds.set(c, p);
  }
  if (d > 0) {
    const v = ds.get(c);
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
function Hg(a, l = 0) {
  return fe(a) ? a : j1(l);
}
function fA(
  {
    children: a,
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
  const g = ca(() => vn[r]),
    v = L.useContext(R1),
    p = { x: Hg(l.x), y: Hg(l.y) },
    S = eA([p.x, p.y], ([_, H]) => (_ || H ? 1 : 'unset')),
    { axis: E, registerItem: D, updateOrder: V, groupRef: z } = v;
  return b.jsx(g, {
    drag: E,
    ...m,
    dragSnapToOrigin: !0,
    style: { ...l, x: p.x, y: p.y, zIndex: S },
    layout: d,
    onDrag: (_, H) => {
      const { velocity: Y, point: G } = H,
        P = p[E].get();
      (V(o, P, Y[E]), cA(z.current, G[E], E, Y[E]), c && c(_, H));
    },
    onDragEnd: (_, H) => {
      (uA(), h && h(_, H));
    },
    onLayoutMeasure: (_) => {
      D(o, _);
    },
    ref: x,
    ignoreStrict: !0,
    children: a,
  });
}
const dA = L.forwardRef(fA),
  Yg = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function hA({
  open: a,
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
  return b.jsx(Kw, {
    children:
      a &&
      b.jsxs(
        vn.div,
        {
          initial: { opacity: 0, y: 48 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 48 },
          transition: Yg,
          className:
            'gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto bg-black/75 p-6 backdrop-blur-3xl md:p-10',
          children: [
            b.jsxs('div', {
              className: 'mx-auto flex w-full max-w-5xl items-center justify-between',
              children: [
                b.jsxs('button', {
                  onClick: l,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [b.jsx(XS, { className: 'h-4 w-4' }), ' Classic View'],
                }),
                b.jsxs('button', {
                  onClick: m,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [
                    b.jsx(Xg, { className: 'h-4 w-4 text-emerald-400' }),
                    ' Cast / AirPlay',
                  ],
                }),
              ],
            }),
            b.jsxs('div', {
              className:
                'mx-auto mt-8 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-2',
              children: [
                b.jsxs('div', {
                  className: 'flex flex-col items-center text-center',
                  children: [
                    b.jsx(vn.img, {
                      src: (o == null ? void 0 : o.artwork) || 'icon.png',
                      alt: (o == null ? void 0 : o.title) || 'Cover',
                      animate: { scale: r ? 1 : 0.93 },
                      transition: Yg,
                      className:
                        'gpu-layer aspect-square w-64 rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.7)] sm:w-80',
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
                        b.jsx(vn.button, {
                          whileTap: { scale: 0.9 },
                          onClick: h,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: b.jsx(rd, { className: 'h-5 w-5' }),
                        }),
                        b.jsx(vn.button, {
                          whileTap: { scale: 0.92 },
                          onClick: c,
                          className:
                            'rounded-full bg-emerald-400 p-5 text-black shadow-lg shadow-emerald-500/30',
                          children: r
                            ? b.jsx(ud, { className: 'h-6 w-6' })
                            : b.jsx(xs, { className: 'h-6 w-6' }),
                        }),
                        b.jsx(vn.button, {
                          whileTap: { scale: 0.9 },
                          onClick: d,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: b.jsx(cd, { className: 'h-5 w-5' }),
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
                            b.jsx(Zg, { className: 'h-3.5 w-3.5' }),
                            ' Swept Synced Lyrics',
                          ],
                        }),
                        p.length
                          ? b.jsx('div', {
                              className: 'space-y-2.5',
                              children: p.map((D, V) =>
                                b.jsx(
                                  vn.p,
                                  {
                                    animate: {
                                      opacity: V === E ? 1 : 0.42,
                                      scale: V === E ? 1.02 : 1,
                                    },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-medium ${V === E ? 'text-white' : 'text-zinc-400'}`,
                                    children: D,
                                  },
                                  `${V}-${D.slice(0, 12)}`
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
                        b.jsx(aA, {
                          axis: 'y',
                          values: x,
                          onReorder: g,
                          className: 'space-y-2',
                          children: x.map((D, V) =>
                            b.jsxs(
                              dA,
                              {
                                value: D,
                                onClick: () => v(D),
                                className:
                                  'flex cursor-grab items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm active:cursor-grabbing',
                                children: [
                                  b.jsx('span', {
                                    className: 'truncate font-medium text-zinc-200',
                                    children: D.title,
                                  }),
                                  b.jsx('span', {
                                    className: 'ml-3 shrink-0 text-xs text-zinc-400',
                                    children: D.artist,
                                  }),
                                ],
                              },
                              `${D.title}-${V}`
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
const mA = ['All', 'Music', 'Podcasts', 'Audiobooks'],
  qg = { type: 'spring', stiffness: 360, damping: 28, mass: 0.75 };
function pA({
  loading: a,
  shelves: l,
  recentTracks: o,
  offlineTracks: r,
  onPlayTrack: c,
  onOpenStore: h,
}) {
  const [d, m] = L.useState('All'),
    [x, g] = L.useState(!1),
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
        children: mA.map((E) => {
          const D = d === E;
          return b.jsx(
            vn.button,
            {
              whileTap: { scale: 0.94 },
              transition: qg,
              onClick: () => m(E),
              className: `shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold ${D ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
              children: E,
            },
            E
          );
        }),
      }),
      !a &&
        S.length > 0 &&
        b.jsx('div', {
          className: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3',
          children: S.map((E, D) =>
            b.jsxs(
              vn.button,
              {
                initial: { opacity: 0, y: 8 },
                animate: { opacity: 1, y: 0 },
                transition: { ...qg, delay: D * 0.03 },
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
                        children: b.jsx(yf, { className: 'h-5 w-5 text-white/50' }),
                      }),
                  b.jsx('span', {
                    className: 'line-clamp-2 text-xs font-semibold leading-tight text-white',
                    children: E.title,
                  }),
                ],
              },
              `sd-${D}`
            )
          ),
        }),
      a
        ? b.jsxs('div', {
            className: 'space-y-7',
            children: [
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
                          children: b.jsx(Zg, { className: 'h-4 w-4' }),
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
                      children: b.jsx(ms, { className: 'h-3.5 w-3.5' }),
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
                                    children: b.jsx(yf, {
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
                    children: p.map((E, D) => {
                      const V = D === 0 || E.layout === 'featured';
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
                              children: E.items.map((z, _) =>
                                b.jsxs(
                                  'button',
                                  {
                                    onClick: () => c(z),
                                    className: `revera-spring group shrink-0 text-left active:scale-[0.97] ${V ? 'w-[72vw] max-w-[280px]' : 'w-[39vw] max-w-[164px]'}`,
                                    children: [
                                      b.jsxs('div', {
                                        className: `relative overflow-hidden bg-white/[0.06] ${V ? 'aspect-[4/4.3] rounded-2xl' : 'aspect-square rounded-xl'}`,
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
                                                children: b.jsx(yf, {
                                                  className: 'h-10 w-10 text-white/40',
                                                }),
                                              }),
                                          b.jsx('div', {
                                            className:
                                              'absolute right-2.5 bottom-2.5 grid h-9 w-9 place-items-center rounded-full bg-[#1ed760] text-black opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100',
                                            children: b.jsx(xs, {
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
                                  `${E.id}-${_}`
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
const yA = ['All', 'Offline', 'Local Files', 'Recent'];
function gA({
  offlineTracks: a,
  localTracks: l,
  recentTracks: o,
  onPlayTrack: r,
  onPickLocalFolder: c,
  onOpenStore: h,
}) {
  const [d, m] = L.useState('All'),
    x = [];
  return (
    (d === 'All' || d === 'Offline') &&
      x.push({ label: `Offline Downloads (${a.length})`, items: a }),
    (d === 'All' || d === 'Local Files') &&
      x.push({ label: `Local Device Audio (${l.length})`, items: l }),
    (d === 'All' || d === 'Recent') && x.push({ label: `Recently Played (${o.length})`, items: o }),
    b.jsxs('div', {
      className: 'space-y-5',
      children: [
        b.jsx('div', {
          className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
          children: yA.map((g) => {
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
                b.jsx(KS, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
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
              children: [b.jsx(To, { className: 'h-3.5 w-3.5 text-[#1ed760]' }), 'Extension Store'],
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
                                          children: b.jsx(kS, {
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
                                b.jsx(xs, { className: 'h-4 w-4 shrink-0 text-white/60' }),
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
function vA() {
  const a = window.location.pathname,
    l = a.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const r = a.slice(l).split('/').filter(Boolean);
    if (r.length >= 3) return `/${r.slice(0, 3).join('/')}`;
  }
  return '';
}
const sa = vA();
async function ee(a, l) {
  const o = await fetch(`${sa}${a}`, l);
  if (!o.ok) {
    const r = await o.json().catch(() => ({}));
    throw new Error(r.detail || `HTTP ${o.status}`);
  }
  return await o.json();
}
async function xA(a) {
  const l = ['#1ed760', '#4f46e5', '#0ea5e9'];
  return !a || a.startsWith('icon.png')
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
          (r.src = a));
      });
}
async function bA(a) {
  var v, p, S;
  if (!((v = navigator.storage) != null && v.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const o =
    (S =
      (p = (
        await ee('/api/v1/resolve/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: a.title, artist: a.artist, quality: 'flac' }),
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
    m = `${a.artist} - ${a.title}.audio`.replace(/[^\w.-]+/g, '_'),
    g = await (await d.getFileHandle(m, { create: !0 })).createWritable();
  return (await g.write(c), await g.close(), m);
}
async function SA() {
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
function TA({ open: a, guestEnabled: l, onClose: o, onAuthenticated: r, onShowPassQr: c }) {
  const [h, d] = L.useState(null),
    [m, x] = L.useState(''),
    [g, v] = L.useState(''),
    [p, S] = L.useState(''),
    [E, D] = L.useState(!1);
  if (
    (L.useEffect(() => {
      if (!a || !h) return;
      let _ = !1;
      const H = async () => {
          try {
            const G = await ee(`/api/v1/auth/provider-login/poll?provider=${h}`);
            !_ && G.authenticated && (v(`Signed in as ${G.display_name || h}`), d(null), await r());
          } catch (G) {
            _ || (S(G.message), d(null));
          }
        },
        Y = window.setInterval(H, 2200);
      return () => {
        ((_ = !0), window.clearInterval(Y));
      };
    }, [a, h, r]),
    !a)
  )
    return null;
  const V = async (_) => {
      (D(!0), S(''), v(''));
      try {
        if ((await ee(`/api/v1/auth/provider-login/poll?provider=${_}`)).authenticated) {
          await r();
          return;
        }
        const Y = await ee('/api/v1/auth/provider-login/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: _ }),
        });
        if (!Y.novnc_enabled)
          throw new Error('Interactive browser login (noVNC) is disabled in add-on config.');
        (x(`${sa}/${Y.novnc_url}`), d(_));
      } catch (H) {
        S(H.message);
      } finally {
        D(!1);
      }
    },
    z = async () => {
      (D(!0), S(''));
      try {
        (await ee('/api/v1/auth/guest', { method: 'POST' }), await r());
      } catch (_) {
        S(_.message);
      } finally {
        D(!1);
      }
    };
  return b.jsx('div', {
    className:
      'fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-2xl md:p-6',
    children: b.jsx('div', {
      className: `glass-panel gpu-layer relative flex flex-col overflow-hidden rounded-3xl ${h ? 'h-[88vh] w-full max-w-4xl' : 'w-full max-w-md p-6'}`,
      children: h
        ? b.jsxs(b.Fragment, {
            children: [
              b.jsxs('div', {
                className: 'flex items-center justify-between border-b border-white/10 px-4 py-3',
                children: [
                  b.jsxs('div', {
                    className: 'flex items-center gap-2.5',
                    children: [
                      b.jsx(JS, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
                      b.jsxs('div', {
                        children: [
                          b.jsxs('div', {
                            className: 'text-sm font-semibold',
                            children: [
                              'Sign in with ',
                              h === 'spotify' ? 'Spotify' : 'YouTube Music',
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
                    onClick: () => d(null),
                    className:
                      'rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white',
                    children: b.jsx(ms, { className: 'h-4 w-4' }),
                  }),
                ],
              }),
              b.jsx('iframe', {
                src: m,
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
                        src: `${sa}/icon.png`,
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
                            children: 'Sign in with your streaming account',
                          }),
                        ],
                      }),
                    ],
                  }),
                  o &&
                    b.jsx('button', {
                      onClick: o,
                      className:
                        'rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white',
                      children: b.jsx(ms, { className: 'h-4 w-4' }),
                    }),
                ],
              }),
              p &&
                b.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200',
                  children: p,
                }),
              g &&
                b.jsxs('div', {
                  className:
                    'mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200',
                  children: [b.jsx(Qg, { className: 'h-4 w-4' }), ' ', g],
                }),
              b.jsxs('div', {
                className: 'space-y-3',
                children: [
                  b.jsxs('button', {
                    disabled: E,
                    onClick: () => V('spotify'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                    children: [b.jsx(WS, { className: 'h-4 w-4' }), 'Continue with Spotify'],
                  }),
                  b.jsxs('button', {
                    disabled: E,
                    onClick: () => V('youtube_music'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60',
                    children: [
                      b.jsx('span', {
                        className: 'inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]',
                      }),
                      'Continue with YouTube Music',
                    ],
                  }),
                  c &&
                    b.jsxs('button', {
                      disabled: E,
                      onClick: c,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10',
                      children: [
                        b.jsx(od, { className: 'h-4 w-4' }),
                        ' Sync from Revera Android App (QR)',
                      ],
                    }),
                  l &&
                    b.jsxs('button', {
                      disabled: E,
                      onClick: z,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white',
                      children: [
                        b.jsx(t2, { className: 'h-3.5 w-3.5' }),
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
function wA({
  extensions: a,
  repos: l,
  onRefresh: o,
  onAddRepo: r,
  onUploadZip: c,
  onToggleExtension: h,
  onApproveUpdate: d,
}) {
  const [m, x] = L.useState('');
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
                  b.jsx(To, { className: 'h-4 w-4 text-[#1ed760]' }),
                  ' Revera Extension Store',
                ],
              }),
              b.jsxs('button', {
                onClick: o,
                className:
                  'flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15',
                children: [b.jsx($S, { className: 'h-3 w-3' }), ' Sync'],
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
                  b.jsx(ZS, { className: 'h-3.5 w-3.5' }),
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
        children: a.map((g) =>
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
                          b.jsx(IS, { className: 'h-3 w-3' }),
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
function EA({
  open: a,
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
  return a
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
                  children: b.jsx(ms, { className: 'h-4 w-4' }),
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
                  children: [b.jsx(Qg, { className: 'h-4 w-4 text-[#1ed760]' }), ' Switch Account'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), d());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    b.jsx(To, { className: 'h-4 w-4 text-[#1ed760]' }),
                    ' Extension Store',
                  ],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), g());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [b.jsx(zf, { className: 'h-4 w-4 text-sky-400' }), ' Group Session'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), m());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [b.jsx(fd, { className: 'h-4 w-4 text-purple-400' }), ' TV / Cast UI'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), x());
                  },
                  className:
                    'col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    b.jsx(od, { className: 'h-4 w-4 text-white/75' }),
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
                    children: [b.jsx(QS, { className: 'h-3 w-3' }), ' Copy'],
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
              children: [b.jsx(PS, { className: 'h-3.5 w-3.5' }), ' Sign Out'],
            }),
          ],
        }),
      })
    : null;
}
function AA({
  shelves: a,
  track: l,
  isPlaying: o,
  onPlayTrack: r,
  onTogglePlay: c,
  onPrev: h,
  onNext: d,
  onExitTv: m,
}) {
  return (
    L.useEffect(() => {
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
                b.jsx(fd, { className: 'h-8 w-8 text-emerald-400' }),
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
                b.jsx(vn.img, {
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
                      children: b.jsx(rd, { className: 'h-6 w-6' }),
                    }),
                    b.jsx('button', {
                      onClick: c,
                      className: 'tv-focus rounded-full bg-emerald-400 p-5 text-black',
                      children: o
                        ? b.jsx(ud, { className: 'h-7 w-7' })
                        : b.jsx(xs, { className: 'h-7 w-7' }),
                    }),
                    b.jsx('button', {
                      onClick: d,
                      className: 'tv-focus glass-panel rounded-full p-4',
                      children: b.jsx(cd, { className: 'h-6 w-6' }),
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
                  children: a.length
                    ? a.map((x) =>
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
function NA() {
  const a =
      window.location.pathname.endsWith('/tv') ||
      window.location.pathname.endsWith('/cast-receiver'),
    [l, o] = L.useState(a),
    [r, c] = L.useState('home'),
    [h, d] = L.useState(!0),
    [m, x] = L.useState([]),
    [g, v] = L.useState([]),
    [p, S] = L.useState([]),
    [E, D] = L.useState([]),
    [V, z] = L.useState({}),
    [_, H] = L.useState(''),
    [Y, G] = L.useState([]),
    [P, ot] = L.useState([]),
    [Q, X] = L.useState(null),
    [at, k] = L.useState(!1),
    [mt, yt] = L.useState(!1),
    [ie, Pt] = L.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [Ct, Z] = L.useState([]),
    [lt, F] = L.useState([]),
    [ct, ht] = L.useState([]),
    [Ft, Le] = L.useState(''),
    [qt, A] = L.useState(null),
    [q, et] = L.useState(!1),
    [nt, gt] = L.useState(!1),
    [bt, wt] = L.useState(null),
    [tt, ut] = L.useState(''),
    de = L.useRef(null),
    Vn = ($) => {
      (ut($), window.setTimeout(() => ut(''), 3200));
    },
    se = L.useCallback(async () => {
      try {
        const $ = await ee('/api/v1/auth/me');
        if ((A($), !$.authenticated)) {
          (et(!0), d(!1));
          return;
        }
        et(!1);
        const [jt, He, Ee, he] = await Promise.all([
          ee('/api/v1/status'),
          ee('/api/v1/home'),
          ee('/api/v1/extensions'),
          ee('/api/v1/history/recent').catch(() => ({ items: [] })),
        ]);
        (z(jt.capabilities || {}),
          x(He.shelves || []),
          S(Ee.extensions || []),
          D(Ee.repos || []),
          v(he.items || []));
        const In = await SA();
        F(In.map((fa) => ({ title: fa.name, artist: 'Offline OPFS' })));
      } catch {
      } finally {
        d(!1);
      }
    }, []);
  (L.useEffect(() => {
    se();
    const $ = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      jt = new WebSocket(`${$}//${window.location.host}${sa}/ws`);
    return (
      (jt.onmessage = (He) => {
        try {
          const Ee = JSON.parse(He.data);
          (Ee.event === 'extensions_changed' || Ee.event === 'pass_received') && se();
        } catch {}
      }),
      () => jt.close()
    );
  }, [se]),
    L.useEffect(() => {
      Q != null && Q.artwork && xA(Q.artwork).then(Pt);
    }, [Q]));
  const Te = async ($) => {
      var jt, He, Ee;
      (X($),
        P.some((he) => he.title === $.title && he.artist === $.artist) || ot((he) => [...he, $]));
      try {
        let he = $.objectUrl || '';
        (he ||
          (he =
            ((He =
              (jt = (
                await ee('/api/v1/resolve/stream', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title: $.title, artist: $.artist, uri: $.uri }),
                })
              ).source) == null
                ? void 0
                : jt.result) == null
              ? void 0
              : He.url) || ''),
          he && de.current && ((de.current.src = he), await de.current.play(), k(!0)),
          'mediaSession' in navigator &&
            (navigator.mediaSession.metadata = new MediaMetadata({
              title: $.title,
              artist: $.artist,
              artwork: $.artwork ? [{ src: $.artwork }] : [],
            })));
        const In = await ee('/api/v1/lyrics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: $.title, artist: $.artist }),
        }).catch(() => ({ lines: { lines: [] } }));
        Z(((Ee = In.lines) == null ? void 0 : Ee.lines) || []);
      } catch (he) {
        Vn(he.message);
      }
    },
    kt = () => {
      de.current && (at ? (de.current.pause(), k(!1)) : (de.current.play(), k(!0)));
    },
    Dt = async () => {
      if (_.trim())
        try {
          const $ = await ee(`/api/v1/search?q=${encodeURIComponent(_)}`);
          G(($.results || []).flatMap((jt) => (Array.isArray(jt.result) ? jt.result : [])));
        } catch ($) {
          Vn($.message);
        }
    },
    Oe = async () => {
      try {
        const $ = await ee('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Live Collaborative Session' }),
        });
        (Le($.share_url), Vn('Collaborative session ready'));
      } catch ($) {
        Vn($.message);
      }
    };
  if (l)
    return b.jsx(AA, {
      shelves: m,
      track: Q,
      isPlaying: at,
      onPlayTrack: Te,
      onTogglePlay: kt,
      onPrev: () => {},
      onNext: () => {},
      onExitTv: () => o(!1),
    });
  const Ri =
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
        className: 'pointer-events-none fixed inset-x-0 top-0 h-72 opacity-40',
        style: {
          background: 'radial-gradient(ellipse at top, rgba(30, 215, 96, 0.16), transparent 70%)',
        },
      }),
      b.jsx('audio', { ref: de, 'x-webkit-airplay': 'allow', onEnded: () => k(!1) }),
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
                    src: `${sa}/icon.png`,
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
                        children: (qt == null ? void 0 : qt.display_name) || 'Home Assistant',
                      }),
                    ],
                  }),
                ],
              }),
              [
                ['home', 'Home', v0],
                ['search', 'Search', b0],
                ['library', 'Your Library', x0],
                ['store', 'Extension Store', To],
              ].map(([$, jt, He]) =>
                b.jsxs(
                  'button',
                  {
                    onClick: () => c($),
                    className: `revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${r === $ ? 'bg-white text-black' : 'text-white/75 hover:bg-white/[0.08] hover:text-white'}`,
                    children: [b.jsx(He, { className: 'h-4 w-4' }), ' ', jt],
                  },
                  $
                )
              ),
              b.jsxs('div', {
                className: 'mt-auto space-y-1.5 border-t border-white/[0.08] pt-3',
                children: [
                  b.jsxs('button', {
                    onClick: () => void Oe(),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [b.jsx(zf, { className: 'h-4 w-4' }), ' Group Session'],
                  }),
                  b.jsxs('button', {
                    onClick: () => o(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [b.jsx(fd, { className: 'h-4 w-4' }), ' TV / Cast UI'],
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
                  b.jsx('h1', { className: 'text-[26px] font-bold tracking-tight', children: Ri }),
                  b.jsxs('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      b.jsx('button', {
                        onClick: () => void Oe(),
                        title: 'Group Session',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: b.jsx(zf, { className: 'h-5 w-5' }),
                      }),
                      b.jsxs('button', {
                        onClick: () => gt(!0),
                        title: 'Status & Alerts',
                        className:
                          'relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: [
                          b.jsx(GS, { className: 'h-5 w-5' }),
                          b.jsx('span', {
                            className: 'absolute top-2 right-2 h-2 w-2 rounded-full bg-[#1ed760]',
                          }),
                        ],
                      }),
                      b.jsx('button', {
                        onClick: () => gt(!0),
                        title: 'Account & Settings',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full bg-[#f43f72] text-sm font-bold text-black shadow-md transition-transform active:scale-95',
                        children:
                          qt != null && qt.avatar_url
                            ? b.jsx('img', {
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
              tt &&
                b.jsx('div', {
                  className:
                    'mb-4 rounded-2xl border border-[#1ed760]/30 bg-[#1ed760]/15 px-4 py-2 text-xs text-[#1ed760]',
                  children: tt,
                }),
              r === 'home' &&
                b.jsx(pA, {
                  loading: h,
                  shelves: m,
                  recentTracks: g,
                  offlineTracks: lt,
                  onPlayTrack: Te,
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
                          value: _,
                          onChange: ($) => H($.target.value),
                          onKeyDown: ($) => $.key === 'Enter' && void Dt(),
                          placeholder: 'Songs, artists, podcasts...',
                          className:
                            'flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45',
                        }),
                        b.jsx('button', {
                          onClick: () => void Dt(),
                          className:
                            'rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black',
                          children: 'Search',
                        }),
                      ],
                    }),
                    b.jsx('div', {
                      className: 'space-y-2',
                      children: Y.map(($, jt) =>
                        b.jsxs(
                          'div',
                          {
                            className:
                              'flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5',
                            children: [
                              b.jsxs('button', {
                                onClick: () => void Te($),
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
                                onClick: () => void bA($).then(() => void se()),
                                className:
                                  'rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15',
                                children: 'Save Offline',
                              }),
                            ],
                          },
                          `${$.title}-${jt}`
                        )
                      ),
                    }),
                  ],
                }),
              r === 'library' &&
                b.jsx(gA, {
                  offlineTracks: lt,
                  localTracks: ct,
                  recentTracks: g,
                  onPlayTrack: Te,
                  onPickLocalFolder: ($) => {
                    $ &&
                      ht(
                        Array.from($)
                          .filter((jt) => jt.type.startsWith('audio/'))
                          .map((jt) => ({
                            title: jt.name,
                            artist: 'Local File',
                            objectUrl: URL.createObjectURL(jt),
                          }))
                      );
                  },
                  onOpenStore: () => c('store'),
                }),
              r === 'store' &&
                b.jsx(wA, {
                  extensions: p,
                  repos: E,
                  onRefresh: () => void se(),
                  onAddRepo: async ($) => {
                    (await ee('/api/v1/extensions/repos', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ url: $ }),
                    }),
                      await se());
                  },
                  onUploadZip: async ($) => {
                    const jt = new FormData();
                    (jt.append('file', $),
                      await fetch(`${sa}/api/v1/extensions/upload`, { method: 'POST', body: jt }),
                      await se());
                  },
                  onToggleExtension: async ($, jt) => {
                    (await ee(`/api/v1/extensions/${$}/toggle`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ enabled: jt }),
                    }),
                      await se());
                  },
                  onApproveUpdate: async ($) => {
                    (await ee(`/api/v1/extensions/${$}/approve-update`, { method: 'POST' }),
                      await se());
                  },
                }),
            ],
          }),
        ],
      }),
      Q &&
        b.jsx('div', {
          className: 'fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96',
          style: { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' },
          children: b.jsxs('div', {
            className:
              'glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5',
            children: [
              b.jsxs('button', {
                onClick: () => yt(!0),
                className: 'flex min-w-0 flex-1 items-center gap-3 text-left',
                children: [
                  b.jsx('img', {
                    src: Q.artwork || `${sa}/icon.png`,
                    alt: '',
                    className: 'h-10 w-10 shrink-0 rounded-xl object-cover',
                  }),
                  b.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      b.jsx('div', {
                        className: 'truncate text-sm font-semibold',
                        children: Q.title,
                      }),
                      b.jsx('div', {
                        className: 'truncate text-xs text-white/55',
                        children: Q.artist,
                      }),
                    ],
                  }),
                ],
              }),
              b.jsxs('div', {
                className: 'flex items-center gap-1',
                children: [
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(rd, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: kt,
                    className: 'grid h-9 w-9 place-items-center rounded-full bg-white text-black',
                    children: at
                      ? b.jsx(ud, { className: 'h-4 w-4' })
                      : b.jsx(xs, { className: 'h-4 w-4 fill-current' }),
                  }),
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(cd, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'hidden p-2 text-white/65 hover:text-white sm:block',
                    children: b.jsx(Xg, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(FS, { className: 'h-3.5 w-3.5' }),
                  }),
                ],
              }),
            ],
          }),
        }),
      b.jsxs('nav', {
        className: 'fixed inset-x-4 z-40 flex items-center justify-between gap-3 md:hidden',
        style: { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' },
        children: [
          b.jsxs('div', {
            className: 'glass-pill flex flex-1 items-center rounded-full p-1',
            children: [
              b.jsxs('button', {
                onClick: () => c('home'),
                className: `revera-spring flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold ${r === 'home' ? 'bg-white/[0.12] text-[#f43f72]' : 'text-white/75'}`,
                children: [b.jsx(v0, { className: 'mb-0.5 h-5 w-5' }), 'Home'],
              }),
              b.jsxs('button', {
                onClick: () => c('library'),
                className: `revera-spring flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold ${r === 'library' || r === 'store' ? 'bg-white/[0.12] text-[#f43f72]' : 'text-white/75'}`,
                children: [b.jsx(x0, { className: 'mb-0.5 h-5 w-5' }), 'Your Library'],
              }),
            ],
          }),
          b.jsx('button', {
            onClick: () => c('search'),
            'aria-label': 'Search',
            className: `glass-pill revera-spring grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full active:scale-95 ${r === 'search' ? 'text-[#f43f72]' : 'text-white/85'}`,
            children: b.jsx(b0, { className: 'h-5 w-5' }),
          }),
        ],
      }),
      b.jsx(TA, {
        open: q,
        guestEnabled: !!(qt != null && qt.public_guest_mode_enabled),
        onClose: qt != null && qt.authenticated ? () => et(!1) : void 0,
        onAuthenticated: se,
        onShowPassQr: async () => {
          const $ = await ee('/api/v1/pass/qr');
          wt($);
        },
      }),
      b.jsx(EA, {
        open: nt,
        user: qt,
        capabilities: V,
        sessionUrl: Ft,
        onClose: () => gt(!1),
        onOpenLogin: () => et(!0),
        onOpenStore: () => c('store'),
        onOpenTv: () => o(!0),
        onOpenPassQr: async () => {
          const $ = await ee('/api/v1/pass/qr');
          wt($);
        },
        onCreateSession: Oe,
        onLogout: async () => {
          (await ee('/api/v1/auth/logout', { method: 'POST' }), gt(!1), await se());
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
                      b.jsx(od, { className: 'h-4 w-4 text-[#1ed760]' }),
                      ' Revera PassSender',
                    ],
                  }),
                  b.jsx('button', {
                    onClick: () => wt(null),
                    className: 'rounded-full bg-white/10 p-1.5',
                    children: b.jsx(ms, { className: 'h-4 w-4' }),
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
      b.jsx(hA, {
        open: mt,
        onClose: () => yt(!1),
        track: Q,
        isPlaying: at,
        onTogglePlay: kt,
        onPrev: () => {},
        onNext: () => {},
        onCast: () => Vn('Use Cast button or TV mode to cast playback'),
        queue: P,
        onReorderQueue: ot,
        onSelectTrack: Te,
        lyricsLines: Ct,
        currentTime: 0,
      }),
    ],
  });
}
LS.createRoot(document.getElementById('root')).render(
  b.jsx(L.StrictMode, { children: b.jsx(NA, {}) })
);
