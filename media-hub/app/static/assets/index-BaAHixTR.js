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
 */ var u0;
function MS() {
  if (u0) return ns;
  u0 = 1;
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
  return ((ns.Fragment = l), (ns.jsx = o), (ns.jsxs = o), ns);
}
var o0;
function DS() {
  return (o0 || ((o0 = 1), (cf.exports = MS())), cf.exports);
}
var b = DS(),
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
 */ var r0;
function jS() {
  if (r0) return rt;
  r0 = 1;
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
    M = Symbol.iterator;
  function D(w) {
    return w === null || typeof w != 'object'
      ? null
      : ((w = (M && w[M]) || w['@@iterator']), typeof w == 'function' ? w : null);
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
  function H(w, q, et) {
    ((this.props = w), (this.context = q), (this.refs = V), (this.updater = et || _));
  }
  ((H.prototype.isReactComponent = {}),
    (H.prototype.setState = function (w, q) {
      if (typeof w != 'object' && typeof w != 'function' && w != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, w, q, 'setState');
    }),
    (H.prototype.forceUpdate = function (w) {
      this.updater.enqueueForceUpdate(this, w, 'forceUpdate');
    }));
  function Y() {}
  Y.prototype = H.prototype;
  function G(w, q, et) {
    ((this.props = w), (this.context = q), (this.refs = V), (this.updater = et || _));
  }
  var P = (G.prototype = new Y());
  ((P.constructor = G), z(P, H.prototype), (P.isPureReactComponent = !0));
  var ot = Array.isArray;
  function Q() {}
  var X = { H: null, A: null, T: null, S: null },
    it = Object.prototype.hasOwnProperty;
  function k(w, q, et) {
    var nt = et.ref;
    return { $$typeof: i, type: w, key: q, ref: nt !== void 0 ? nt : null, props: et };
  }
  function mt(w, q) {
    return k(w.type, q, w.props);
  }
  function yt(w) {
    return typeof w == 'object' && w !== null && w.$$typeof === i;
  }
  function ae(w) {
    var q = { '=': '=0', ':': '=2' };
    return (
      '$' +
      w.replace(/[=:]/g, function (et) {
        return q[et];
      })
    );
  }
  var Pt = /\/+/g;
  function Ct(w, q) {
    return typeof w == 'object' && w !== null && w.key != null ? ae('' + w.key) : q.toString(36);
  }
  function Z(w) {
    switch (w.status) {
      case 'fulfilled':
        return w.value;
      case 'rejected':
        throw w.reason;
      default:
        switch (
          (typeof w.status == 'string'
            ? w.then(Q, Q)
            : ((w.status = 'pending'),
              w.then(
                function (q) {
                  w.status === 'pending' && ((w.status = 'fulfilled'), (w.value = q));
                },
                function (q) {
                  w.status === 'pending' && ((w.status = 'rejected'), (w.reason = q));
                }
              )),
          w.status)
        ) {
          case 'fulfilled':
            return w.value;
          case 'rejected':
            throw w.reason;
        }
    }
    throw w;
  }
  function lt(w, q, et, nt, gt) {
    var bt = typeof w;
    (bt === 'undefined' || bt === 'boolean') && (w = null);
    var Et = !1;
    if (w === null) Et = !0;
    else
      switch (bt) {
        case 'bigint':
        case 'string':
        case 'number':
          Et = !0;
          break;
        case 'object':
          switch (w.$$typeof) {
            case i:
            case l:
              Et = !0;
              break;
            case v:
              return ((Et = w._init), lt(Et(w._payload), q, et, nt, gt));
          }
      }
    if (Et)
      return (
        (gt = gt(w)),
        (Et = nt === '' ? '.' + Ct(w, 0) : nt),
        ot(gt)
          ? ((et = ''),
            Et != null && (et = Et.replace(Pt, '$&/') + '/'),
            lt(gt, q, et, '', function (de) {
              return de;
            }))
          : gt != null &&
            (yt(gt) &&
              (gt = mt(
                gt,
                et +
                  (gt.key == null || (w && w.key === gt.key)
                    ? ''
                    : ('' + gt.key).replace(Pt, '$&/') + '/') +
                  Et
              )),
            q.push(gt)),
        1
      );
    Et = 0;
    var tt = nt === '' ? '.' : nt + ':';
    if (ot(w))
      for (var ut = 0; ut < w.length; ut++)
        ((nt = w[ut]), (bt = tt + Ct(nt, ut)), (Et += lt(nt, q, et, bt, gt)));
    else if (((ut = D(w)), typeof ut == 'function'))
      for (w = ut.call(w), ut = 0; !(nt = w.next()).done;)
        ((nt = nt.value), (bt = tt + Ct(nt, ut++)), (Et += lt(nt, q, et, bt, gt)));
    else if (bt === 'object') {
      if (typeof w.then == 'function') return lt(Z(w), q, et, nt, gt);
      throw (
        (q = String(w)),
        Error(
          'Objects are not valid as a React child (found: ' +
            (q === '[object Object]' ? 'object with keys {' + Object.keys(w).join(', ') + '}' : q) +
            '). If you meant to render a collection of children, use an array instead.'
        )
      );
    }
    return Et;
  }
  function F(w, q, et) {
    if (w == null) return w;
    var nt = [],
      gt = 0;
    return (
      lt(w, nt, '', '', function (bt) {
        return q.call(et, bt, gt++);
      }),
      nt
    );
  }
  function ct(w) {
    if (w._status === -1) {
      var q = w._result,
        et = q();
      (et.then(
        function (nt) {
          (w._status === 0 || w._status === -1) &&
            ((w._status = 1),
            (w._result = nt),
            et.status === void 0 && ((et.status = 'fulfilled'), (et.value = nt)));
        },
        function (nt) {
          (w._status === 0 || w._status === -1) &&
            ((w._status = 2),
            (w._result = nt),
            et.status === void 0 && ((et.status = 'rejected'), (et.reason = nt)));
        }
      ),
        w._status === -1 && ((w._status = 0), (w._result = et)));
    }
    if (w._status === 1) return w._result.default;
    throw w._result;
  }
  var ht =
    typeof reportError == 'function'
      ? reportError
      : function (w) {
          if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
            var q = new window.ErrorEvent('error', {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof w == 'object' && w !== null && typeof w.message == 'string'
                  ? String(w.message)
                  : String(w),
              error: w,
            });
            if (!window.dispatchEvent(q)) return;
          } else if (typeof process == 'object' && typeof process.emit == 'function') {
            process.emit('uncaughtException', w);
            return;
          }
          console.error(w);
        };
  function Ft(w) {
    var q = X.T,
      et = {};
    ((et.types = q !== null ? q.types : null), (X.T = et));
    try {
      var nt = w(),
        gt = X.S;
      (gt !== null && gt(et, nt),
        typeof nt == 'object' && nt !== null && typeof nt.then == 'function' && nt.then(Q, ht));
    } catch (bt) {
      ht(bt);
    } finally {
      (q !== null && et.types !== null && (q.types = et.types), (X.T = q));
    }
  }
  function Le(w) {
    var q = X.T;
    if (q !== null) {
      var et = q.types;
      et === null ? (q.types = [w]) : et.indexOf(w) === -1 && et.push(w);
    } else Ft(Le.bind(null, w));
  }
  var qt = {
    map: F,
    forEach: function (w, q, et) {
      F(
        w,
        function () {
          q.apply(this, arguments);
        },
        et
      );
    },
    count: function (w) {
      var q = 0;
      return (
        F(w, function () {
          q++;
        }),
        q
      );
    },
    toArray: function (w) {
      return (
        F(w, function (q) {
          return q;
        }) || []
      );
    },
    only: function (w) {
      if (!yt(w))
        throw Error('React.Children.only expected to receive a single React element child.');
      return w;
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
      c: function (w) {
        return X.H.useMemoCache(w);
      },
    }),
    (rt.addTransitionType = Le),
    (rt.cache = function (w) {
      return function () {
        return w.apply(null, arguments);
      };
    }),
    (rt.cacheSignal = function () {
      return null;
    }),
    (rt.cloneElement = function (w, q, et) {
      if (w == null) throw Error('The argument must be a React element, but you passed ' + w + '.');
      var nt = z({}, w.props),
        gt = w.key;
      if (q != null)
        for (bt in (q.key !== void 0 && (gt = '' + q.key), q))
          !it.call(q, bt) ||
            bt === 'key' ||
            bt === '__self' ||
            bt === '__source' ||
            (bt === 'ref' && q.ref === void 0) ||
            (nt[bt] = q[bt]);
      var bt = arguments.length - 2;
      if (bt === 1) nt.children = et;
      else if (1 < bt) {
        for (var Et = Array(bt), tt = 0; tt < bt; tt++) Et[tt] = arguments[tt + 2];
        nt.children = Et;
      }
      return k(w.type, gt, nt);
    }),
    (rt.createContext = function (w) {
      return (
        (w = {
          $$typeof: d,
          _currentValue: w,
          _currentValue2: w,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (w.Provider = w),
        (w.Consumer = { $$typeof: h, _context: w }),
        w
      );
    }),
    (rt.createElement = function (w, q, et) {
      var nt,
        gt = {},
        bt = null;
      if (q != null)
        for (nt in (q.key !== void 0 && (bt = '' + q.key), q))
          it.call(q, nt) &&
            nt !== 'key' &&
            nt !== '__self' &&
            nt !== '__source' &&
            (gt[nt] = q[nt]);
      var Et = arguments.length - 2;
      if (Et === 1) gt.children = et;
      else if (1 < Et) {
        for (var tt = Array(Et), ut = 0; ut < Et; ut++) tt[ut] = arguments[ut + 2];
        gt.children = tt;
      }
      if (w && w.defaultProps)
        for (nt in ((Et = w.defaultProps), Et)) gt[nt] === void 0 && (gt[nt] = Et[nt]);
      return k(w, bt, gt);
    }),
    (rt.createRef = function () {
      return { current: null };
    }),
    (rt.forwardRef = function (w) {
      return { $$typeof: m, render: w };
    }),
    (rt.isValidElement = yt),
    (rt.lazy = function (w) {
      return { $$typeof: v, _payload: { _status: -1, _result: w }, _init: ct };
    }),
    (rt.memo = function (w, q) {
      return { $$typeof: g, type: w, compare: q === void 0 ? null : q };
    }),
    (rt.startTransition = Ft),
    (rt.unstable_useCacheRefresh = function () {
      return X.H.useCacheRefresh();
    }),
    (rt.use = function (w) {
      return X.H.use(w);
    }),
    (rt.useActionState = function (w, q, et) {
      return X.H.useActionState(w, q, et);
    }),
    (rt.useCallback = function (w, q) {
      return X.H.useCallback(w, q);
    }),
    (rt.useContext = function (w) {
      return X.H.useContext(w);
    }),
    (rt.useDebugValue = function () {}),
    (rt.useDeferredValue = function (w, q) {
      return X.H.useDeferredValue(w, q);
    }),
    (rt.useEffect = function (w, q) {
      return X.H.useEffect(w, q);
    }),
    (rt.useEffectEvent = function (w) {
      return X.H.useEffectEvent(w);
    }),
    (rt.useId = function () {
      return X.H.useId();
    }),
    (rt.useImperativeHandle = function (w, q, et) {
      return X.H.useImperativeHandle(w, q, et);
    }),
    (rt.useInsertionEffect = function (w, q) {
      return X.H.useInsertionEffect(w, q);
    }),
    (rt.useLayoutEffect = function (w, q) {
      return X.H.useLayoutEffect(w, q);
    }),
    (rt.useMemo = function (w, q) {
      return X.H.useMemo(w, q);
    }),
    (rt.useOptimistic = function (w, q) {
      return X.H.useOptimistic(w, q);
    }),
    (rt.useReducer = function (w, q, et) {
      return X.H.useReducer(w, q, et);
    }),
    (rt.useRef = function (w) {
      return X.H.useRef(w);
    }),
    (rt.useState = function (w) {
      return X.H.useState(w);
    }),
    (rt.useSyncExternalStore = function (w, q, et) {
      return X.H.useSyncExternalStore(w, q, et);
    }),
    (rt.useTransition = function () {
      return X.H.useTransition();
    }),
    (rt.version = '19.3.1'),
    rt
  );
}
var c0;
function ld() {
  return (c0 || ((c0 = 1), (ff.exports = jS())), ff.exports);
}
var L = ld(),
  df = { exports: {} },
  as = {},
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
 */ var f0;
function OS() {
  return (
    f0 ||
      ((f0 = 1),
      (function (i) {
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
                w = Le + 1,
                q = Z[w];
              if (0 > c(qt, F))
                w < ht && 0 > c(q, qt)
                  ? ((Z[ct] = q), (Z[w] = F), (ct = w))
                  : ((Z[ct] = qt), (Z[Le] = F), (ct = Le));
              else if (w < ht && 0 > c(q, F)) ((Z[ct] = q), (Z[w] = F), (ct = w));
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
          M = !1,
          D = !1,
          _ = !1,
          z = !1,
          V = typeof setTimeout == 'function' ? setTimeout : null,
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
          if (((_ = !1), G(Z), !D))
            if (o(x) !== null) ((D = !0), ot || ((ot = !0), yt()));
            else {
              var lt = o(g);
              lt !== null && Ct(P, lt.startTime - Z);
            }
        }
        var ot = !1,
          Q = -1,
          X = 5,
          it = -1;
        function k() {
          return z ? !0 : !(i.unstable_now() - it < X);
        }
        function mt() {
          if (((z = !1), ot)) {
            var Z = i.unstable_now();
            it = Z;
            var lt = !0;
            try {
              t: {
                ((D = !1), _ && ((_ = !1), H(Q), (Q = -1)), (M = !0));
                var F = S;
                try {
                  e: {
                    for (G(Z), p = o(x); p !== null && !(p.expirationTime > Z && k());) {
                      var ct = p.callback;
                      if (typeof ct == 'function') {
                        ((p.callback = null), (S = p.priorityLevel));
                        var ht = ct(p.expirationTime <= Z);
                        if (((Z = i.unstable_now()), typeof ht == 'function')) {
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
                  ((p = null), (S = F), (M = !1));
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
          var ae = new MessageChannel(),
            Pt = ae.port2;
          ((ae.port1.onmessage = mt),
            (yt = function () {
              Pt.postMessage(null);
            }));
        } else
          yt = function () {
            V(mt, 0);
          };
        function Ct(Z, lt) {
          Q = V(function () {
            Z(i.unstable_now());
          }, lt);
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
              : (X = 0 < Z ? Math.floor(1e3 / Z) : 5);
          }),
          (i.unstable_getCurrentPriorityLevel = function () {
            return S;
          }),
          (i.unstable_next = function (Z) {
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
          (i.unstable_requestPaint = function () {
            z = !0;
          }),
          (i.unstable_runWithPriority = function (Z, lt) {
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
          (i.unstable_scheduleCallback = function (Z, lt, F) {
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
                callback: lt,
                priorityLevel: Z,
                startTime: F,
                expirationTime: ht,
                sortIndex: -1,
              }),
              F > ct
                ? ((Z.sortIndex = F),
                  l(g, Z),
                  o(x) === null && Z === o(g) && (_ ? (H(Q), (Q = -1)) : (_ = !0), Ct(P, F - ct)))
                : ((Z.sortIndex = ht), l(x, Z), D || M || ((D = !0), ot || ((ot = !0), yt()))),
              Z
            );
          }),
          (i.unstable_shouldYield = k),
          (i.unstable_wrapCallback = function (Z) {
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
var d0;
function RS() {
  return (d0 || ((d0 = 1), (hf.exports = OS())), hf.exports);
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
 */ var h0;
function zS() {
  if (h0) return be;
  h0 = 1;
  var i = ld();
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
    var M = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: M == null ? null : M === d ? d : '' + M,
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
          M = g(S, p.crossOrigin),
          D = typeof p.integrity == 'string' ? p.integrity : void 0,
          _ = typeof p.fetchPriority == 'string' ? p.fetchPriority : void 0;
        S === 'style'
          ? r.d.S(v, typeof p.precedence == 'string' ? p.precedence : void 0, {
              crossOrigin: M,
              integrity: D,
              fetchPriority: _,
            })
          : S === 'script' &&
            r.d.X(v, {
              crossOrigin: M,
              integrity: D,
              fetchPriority: _,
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
          M = g(S, p.crossOrigin);
        r.d.L(v, S, {
          crossOrigin: M,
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
var m0;
function _S() {
  if (m0) return pf.exports;
  m0 = 1;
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
  return (i(), (pf.exports = zS()), pf.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var p0;
function VS() {
  if (p0) return as;
  p0 = 1;
  var i = RS(),
    l = ld(),
    o = _S();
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
  function M(t) {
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
    H = null;
  function Y(t, e, n) {
    return t === n ? !0 : t === e ? ((V = t), !0) : !1;
  }
  function G(t, e, n) {
    return t === n ? ((H = t), !1) : t === e ? (H !== null && (V = t), !0) : !1;
  }
  function P(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function ot(t, e, n) {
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
  var Q = Object.assign,
    X = Symbol.for('react.element'),
    it = Symbol.for('react.transitional.element'),
    k = Symbol.for('react.portal'),
    mt = Symbol.for('react.fragment'),
    yt = Symbol.for('react.strict_mode'),
    ae = Symbol.for('react.profiler'),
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
    w = Symbol.for('react.view_transition'),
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
      case ae:
        return 'Profiler';
      case yt:
        return 'StrictMode';
      case lt:
        return 'Suspense';
      case F:
        return 'SuspenseList';
      case Ft:
        return 'Activity';
      case w:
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
  var Et = Array.isArray,
    tt = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    ut = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    de = { pending: !1, data: null, method: null, action: null },
    _n = [],
    se = -1;
  function Te(t) {
    return { current: t };
  }
  function kt(t) {
    0 > se || ((t.current = _n[se]), (_n[se] = null), se--);
  }
  function Dt(t, e) {
    (se++, (_n[se] = t.current), (t.current = e));
  }
  var Oe = Te(null),
    Ra = Te(null),
    $ = Te(null),
    jt = Te(null);
  function He(t, e) {
    switch ((Dt($, e), Dt(Ra, t), Dt(Oe, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? yy(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = yy(e)), (t = gy(e, t)));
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
  function we() {
    (kt(Oe), kt(Ra), kt($));
  }
  function he(t) {
    var e = t.memoizedState;
    (e !== null && ((Wi._currentValue = e.memoizedState), Dt(jt, t)), (e = Oe.current));
    var n = gy(e, t.type);
    e !== n && (Dt(Ra, t), Dt(Oe, n));
  }
  function In(t) {
    (Ra.current === t && (kt(Oe), kt(Ra)), jt.current === t && (kt(jt), (Wi._currentValue = de)));
  }
  var fi, Bd;
  function ta(t) {
    if (fi === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((fi = (e && e[1]) || ''),
          (Bd =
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
      fi +
      t +
      Bd
    );
  }
  var Oo = !1;
  function Ro(t, e) {
    if (!t || Oo) return '';
    Oo = !0;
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
                } catch (K) {
                  var A = K;
                }
                Reflect.construct(t, [], B);
              } else {
                try {
                  B.call();
                } catch (K) {
                  A = K;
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
                A = K;
              }
              (B = t()) && typeof B.catch == 'function' && B.catch(function () {});
            }
          } catch (K) {
            if (K && A && typeof K.stack == 'string') return [K.stack, A.stack];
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
          C = y.split(`
`);
        for (s = a = 0; a < T.length && !T[a].includes('DetermineComponentFrameRoot');) a++;
        for (; s < C.length && !C[s].includes('DetermineComponentFrameRoot');) s++;
        if (a === T.length || s === C.length)
          for (a = T.length - 1, s = C.length - 1; 1 <= a && 0 <= s && T[a] !== C[s];) s--;
        for (; 1 <= a && 0 <= s; a--, s--)
          if (T[a] !== C[s]) {
            if (a !== 1 || s !== 1)
              do
                if ((a--, s--, 0 > s || T[a] !== C[s])) {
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
      ((Oo = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? ta(n) : '';
  }
  function R1(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return ta(t.type);
      case 16:
        return ta('Lazy');
      case 13:
        return t.child !== e && e !== null ? ta('Suspense Fallback') : ta('Suspense');
      case 19:
        return ta('SuspenseList');
      case 0:
      case 15:
        return Ro(t.type, !1);
      case 11:
        return Ro(t.type.render, !1);
      case 1:
        return Ro(t.type, !0);
      case 31:
        return ta('Activity');
      case 30:
        return ta('ViewTransition');
      default:
        return '';
    }
  }
  function Ld(t) {
    try {
      var e = '',
        n = null;
      do ((e += R1(t, n)), (n = t), (t = t.return));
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
  var zo = Object.prototype.hasOwnProperty,
    _o = i.unstable_scheduleCallback,
    Vo = i.unstable_cancelCallback,
    z1 = i.unstable_shouldYield,
    _1 = i.unstable_requestPaint,
    Ye = i.unstable_now,
    V1 = i.unstable_getCurrentPriorityLevel,
    Hd = i.unstable_ImmediatePriority,
    Yd = i.unstable_UserBlockingPriority,
    ws = i.unstable_NormalPriority,
    U1 = i.unstable_LowPriority,
    qd = i.unstable_IdlePriority,
    B1 = i.log,
    L1 = i.unstable_setDisableYieldValue,
    rl = null,
    qe = null;
  function ea(t) {
    if ((typeof B1 == 'function' && L1(t), qe && typeof qe.setStrictMode == 'function'))
      try {
        qe.setStrictMode(rl, t);
      } catch {}
  }
  var Ge = Math.clz32 ? Math.clz32 : q1,
    H1 = Math.log,
    Y1 = Math.LN2;
  function q1(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((H1(t) / Y1) | 0)) | 0);
  }
  var As = 256,
    Ns = 262144,
    Cs = 4194304;
  function za(t) {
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
            ? (s = za(a))
            : ((f &= y), f !== 0 ? (s = za(f)) : n || ((n = y & ~t), n !== 0 && (s = za(n)))))
        : ((y = a & ~u),
          y !== 0
            ? (s = za(y))
            : f !== 0
              ? (s = za(f))
              : n || ((n = a & ~t), n !== 0 && (s = za(n)))),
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
  function Gd(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n;) {
        var a = 31 - Ge(n),
          s = 1 << a;
        ((e |= t[a]), (n &= ~s));
      }
    return e;
  }
  function G1(t, e) {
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
  function Xd() {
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
  function X1(t, e, n, a, s, u) {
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
      C = t.hiddenUpdates;
    for (n = f & ~n; 0 < n;) {
      var R = 31 - Ge(n),
        B = 1 << R;
      ((y[R] = 0), (T[R] = -1));
      var A = C[R];
      if (A !== null)
        for (C[R] = null, R = 0; R < A.length; R++) {
          var O = A[R];
          O !== null && (O.lane &= -536870913);
        }
      n &= ~B;
    }
    (a !== 0 && Qd(t, a, 0),
      u !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(f & ~e)));
  }
  function Qd(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - Ge(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (n & 261930)));
  }
  function Zd(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var a = 31 - Ge(n),
        s = 1 << a;
      ((s & e) | (t[a] & e) && (t[a] |= e), (n &= ~s));
    }
  }
  function Kd(t, e) {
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
  function kd() {
    var t = ut.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : t0(t.type));
  }
  function Jd(t, e) {
    var n = ut.p;
    try {
      return ((ut.p = t), e());
    } finally {
      ut.p = n;
    }
  }
  var Vn = Math.random().toString(36).slice(2),
    me = '__reactFiber$' + Vn,
    Re = '__reactProps$' + Vn,
    di = '__reactContainer$' + Vn,
    Pd = '__reactEvents$' + Vn,
    Q1 = '__reactListeners$' + Vn,
    Z1 = '__reactHandles$' + Vn,
    Fd = '__reactResources$' + Vn,
    dl = '__reactMarker$' + Vn,
    Ds = '__reactLoad$' + Vn;
  function js(t) {
    (delete t[me], delete t[Re], delete t[Q1], delete t[Z1]);
  }
  function _a(t) {
    var e;
    if ((e = t[me])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[di] || n[me])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = _y(t); t !== null;) {
            if ((n = t[me])) return n;
            t = _y(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function hi(t) {
    if ((t = t[me] || t[di])) {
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
  function mi(t) {
    var e = t[Fd];
    return (e || (e = t[Fd] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function ue(t) {
    t[dl] = !0;
  }
  function $d(t) {
    t[Ds] = void 0;
  }
  var Wd = new Set(),
    Id = {};
  function Va(t, e) {
    (pi(t, e), pi(t + 'Capture', e));
  }
  function pi(t, e) {
    for (Id[t] = e, t = 0; t < e.length; t++) Wd.add(e[t]);
  }
  var K1 = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    th = {},
    eh = {};
  function k1(t) {
    return zo.call(eh, t)
      ? !0
      : zo.call(th, t)
        ? !1
        : K1.test(t)
          ? (eh[t] = !0)
          : ((th[t] = !0), !1);
  }
  var At = !1;
  function nh() {
    var t = At;
    return ((At = !1), t);
  }
  function Os(t, e, n) {
    if (k1(e))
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
  function Un(t, e, n, a) {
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
  function J1(t, e, n) {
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
  function Ho(t) {
    if (!t._valueTracker) {
      var e = ah(t) ? 'checked' : 'value';
      t._valueTracker = J1(t, e, '' + t[e]);
    }
  }
  function ih(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      a = '';
    return (
      t && (a = ah(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = a),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var P1 = /[\n"\\]/g;
  function We(t) {
    return t.replace(P1, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function Yo(t, e, n, a, s, u, f, y) {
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
          : a != null && t.removeAttribute('value'),
      s == null && u != null && (t.defaultChecked = !!u),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      y != null && typeof y != 'function' && typeof y != 'symbol' && typeof y != 'boolean'
        ? (t.name = '' + Xe(y))
        : t.removeAttribute('name'));
  }
  function lh(t, e, n, a, s, u, f, y) {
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
    ((a = a ?? s),
      (a = typeof a != 'function' && typeof a != 'symbol' && !!a),
      (t.checked = y ? t.checked : !!a),
      (t.defaultChecked = !!a),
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
  function yi(t, e, n, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && a && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + Xe(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), a && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function sh(t, e, n) {
    if (e != null && ((e = '' + Xe(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + Xe(n) : '';
  }
  function uh(t, e, n, a) {
    if (e == null) {
      if (a != null) {
        if (n != null) throw Error(r(92));
        if (Et(a)) {
          if (1 < a.length) throw Error(r(93));
          a = a[0];
        }
        n = a;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = Xe(e)),
      (t.defaultValue = n),
      (a = t.textContent),
      a === n && a !== '' && a !== null && (t.value = a),
      Ho(t));
  }
  function gi(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var F1 = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function oh(t, e, n) {
    var a = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? a
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : a
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || F1.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function rh(t, e, n) {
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
      for (var s in e) ((a = e[s]), e.hasOwnProperty(s) && n[s] !== a && (oh(t, s, a), (At = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && oh(t, u, e[u]);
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
  var $1 = new Map([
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
    W1 =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function zs(t) {
    return W1.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function xn() {}
  var Xo = null;
  function Qo(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var vi = null,
    xi = null;
  function ch(t) {
    var e = hi(t);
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
              var a = n[e];
              if (a !== t && a.form === t.form) {
                var s = a[Re] || null;
                if (!s) throw Error(r(90));
                Yo(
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
            for (e = 0; e < n.length; e++) ((a = n[e]), a.form === t.form && ih(a));
          }
          break t;
        case 'textarea':
          sh(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && yi(t, !!n.multiple, e, !1));
      }
    }
  }
  var Zo = !1;
  function fh(t, e, n) {
    if (Zo) return t(e, n);
    Zo = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((Zo = !1),
        (vi !== null || xi !== null) &&
          (zu(), vi && ((e = vi), (t = xi), (xi = vi = null), ch(e), t)))
      )
        for (e = 0; e < t.length; e++) ch(t[e]);
    }
  }
  function ml(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var a = n[Re] || null;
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
  var Bn = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    Ko = !1;
  if (Bn)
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
  var na = null,
    ko = null,
    _s = null;
  function dh() {
    if (_s) return _s;
    var t,
      e = ko,
      n = e.length,
      a,
      s = 'value' in na ? na.value : na.textContent,
      u = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var f = n - t;
    for (a = 1; a <= f && e[n - a] === s[u - a]; a++);
    return (_s = s.slice(t, 1 < a ? 1 - a : void 0));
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
  function hh() {
    return !1;
  }
  function Ae(t) {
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
          ? Us
          : hh),
        (this.isPropagationStopped = hh),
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
  var aa = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Bs = Ae(aa),
    yl = Q({}, aa, { view: 0, detail: 0 }),
    I1 = Ae(yl),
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
    mh = Ae(Ls),
    tx = Q({}, Ls, { dataTransfer: 0 }),
    ex = Ae(tx),
    nx = Q({}, yl, { relatedTarget: 0 }),
    Fo = Ae(nx),
    ax = Q({}, aa, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    ix = Ae(ax),
    lx = Q({}, aa, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    sx = Ae(lx),
    ux = Q({}, aa, { data: 0 }),
    ph = Ae(ux),
    ox = {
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
    rx = {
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
    cx = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function fx(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = cx[t]) ? !!e[t] : !1;
  }
  function $o() {
    return fx;
  }
  var dx = Q({}, yl, {
      key: function (t) {
        if (t.key) {
          var e = ox[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = Vs(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? rx[t.keyCode] || 'Unidentified'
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
    hx = Ae(dx),
    mx = Q({}, Ls, {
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
    yh = Ae(mx),
    px = Q({}, aa, { submitter: 0 }),
    yx = Ae(px),
    gx = Q({}, yl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: $o,
    }),
    vx = Ae(gx),
    xx = Q({}, aa, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    bx = Ae(xx),
    Sx = Q({}, Ls, {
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
    Tx = Ae(Sx),
    Ex = Q({}, aa, { newState: 0, oldState: 0, source: 0 }),
    wx = Ae(Ex),
    Ax = [9, 13, 27, 32],
    Wo = Bn && 'CompositionEvent' in window,
    vl = null;
  Bn && 'documentMode' in document && (vl = document.documentMode);
  var Nx = Bn && 'TextEvent' in window && !vl,
    gh = Bn && (!Wo || (vl && 8 < vl && 11 >= vl)),
    vh = ' ',
    xh = !1;
  function bh(t, e) {
    switch (t) {
      case 'keyup':
        return Ax.indexOf(e.keyCode) !== -1;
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
  function Sh(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var bi = !1;
  function Cx(t, e) {
    switch (t) {
      case 'compositionend':
        return Sh(e);
      case 'keypress':
        return e.which !== 32 ? null : ((xh = !0), vh);
      case 'textInput':
        return ((t = e.data), t === vh && xh ? null : t);
      default:
        return null;
    }
  }
  function Mx(t, e) {
    if (bi)
      return t === 'compositionend' || (!Wo && bh(t, e))
        ? ((t = dh()), (_s = ko = na = null), (bi = !1), t)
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
        return gh && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var Dx = {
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
  function Th(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!Dx[t.type] : e === 'textarea';
  }
  function Eh(t, e, n, a) {
    (vi ? (xi ? xi.push(a) : (xi = [a])) : (vi = a),
      (e = Hu(e, 'onChange')),
      0 < e.length &&
        ((n = new Bs('onChange', 'change', null, n, a)), t.push({ event: n, listeners: e })));
  }
  var xl = null,
    bl = null;
  function jx(t) {
    cy(t, 0);
  }
  function Hs(t) {
    var e = hl(t);
    if (ih(e)) return t;
  }
  function wh(t, e) {
    if (t === 'change') return e;
  }
  var Ah = !1;
  if (Bn) {
    var Io;
    if (Bn) {
      var tr = 'oninput' in document;
      if (!tr) {
        var Nh = document.createElement('div');
        (Nh.setAttribute('oninput', 'return;'), (tr = typeof Nh.oninput == 'function'));
      }
      Io = tr;
    } else Io = !1;
    Ah = Io && (!document.documentMode || 9 < document.documentMode);
  }
  function Ch() {
    xl && (xl.detachEvent('onpropertychange', Mh), (bl = xl = null));
  }
  function Mh(t) {
    if (t.propertyName === 'value' && Hs(bl)) {
      var e = [];
      (Eh(e, bl, t, Qo(t)), fh(jx, e));
    }
  }
  function Ox(t, e, n) {
    t === 'focusin'
      ? (Ch(), (xl = e), (bl = n), xl.attachEvent('onpropertychange', Mh))
      : t === 'focusout' && Ch();
  }
  function Rx(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return Hs(bl);
  }
  function zx(t, e) {
    if (t === 'click') return Hs(e);
  }
  function _x(t, e) {
    if (t === 'input' || t === 'change') return Hs(e);
  }
  function Vx(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Qe = typeof Object.is == 'function' ? Object.is : Vx;
  function Sl(t, e) {
    if (Qe(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      a = Object.keys(e);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var s = n[a];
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
  function Dh(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function jh(t, e) {
    var n = Dh(t);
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
      n = Dh(n);
    }
  }
  function Oh(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? Oh(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function Rh(t) {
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
  var Ux = Bn && 'documentMode' in document && 11 >= document.documentMode,
    Si = null,
    ar = null,
    Tl = null,
    ir = !1;
  function zh(t, e, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    ir ||
      Si == null ||
      Si !== er(a) ||
      ((a = Si),
      'selectionStart' in a && nr(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = ((a.ownerDocument && a.ownerDocument.defaultView) || window).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (Tl && Sl(Tl, a)) ||
        ((Tl = a),
        (a = Hu(ar, 'onSelect')),
        0 < a.length &&
          ((e = new Bs('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: a }),
          (e.target = Si))));
  }
  function Ua(t, e) {
    var n = {};
    return (
      (n[t.toLowerCase()] = e.toLowerCase()),
      (n['Webkit' + t] = 'webkit' + e),
      (n['Moz' + t] = 'moz' + e),
      n
    );
  }
  var Ti = {
      animationend: Ua('Animation', 'AnimationEnd'),
      animationiteration: Ua('Animation', 'AnimationIteration'),
      animationstart: Ua('Animation', 'AnimationStart'),
      transitionrun: Ua('Transition', 'TransitionRun'),
      transitionstart: Ua('Transition', 'TransitionStart'),
      transitioncancel: Ua('Transition', 'TransitionCancel'),
      transitionend: Ua('Transition', 'TransitionEnd'),
    },
    lr = {},
    _h = {};
  Bn &&
    ((_h = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete Ti.animationend.animation,
      delete Ti.animationiteration.animation,
      delete Ti.animationstart.animation),
    'TransitionEvent' in window || delete Ti.transitionend.transition);
  function Ba(t) {
    if (lr[t]) return lr[t];
    if (!Ti[t]) return t;
    var e = Ti[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in _h) return (lr[t] = e[n]);
    return t;
  }
  var Vh = Ba('animationend'),
    Uh = Ba('animationiteration'),
    Bh = Ba('animationstart'),
    Bx = Ba('transitionrun'),
    Lx = Ba('transitionstart'),
    Hx = Ba('transitioncancel'),
    Lh = Ba('transitionend'),
    Hh = new Map(),
    sr =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  sr.push('scrollEnd');
  function cn(t, e) {
    (Hh.set(t, e), Va(e, [t]));
  }
  var Yx = 0;
  function Ln(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = mn.identifierPrefix;
    var n = Yx++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function Yh(t) {
    if (t == null || typeof t == 'string') return t;
    var e = null,
      n = Gi;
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
  function Hn(t, e) {
    return (
      (t = Yh(t)),
      (e = Yh(e)),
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
    Ei = 0,
    ur = 0;
  function qs() {
    for (var t = Ei, e = (ur = Ei = 0); e < t;) {
      var n = Ie[e];
      Ie[e++] = null;
      var a = Ie[e];
      Ie[e++] = null;
      var s = Ie[e];
      Ie[e++] = null;
      var u = Ie[e];
      if (((Ie[e++] = null), a !== null && s !== null)) {
        var f = a.pending;
        (f === null ? (s.next = s) : ((s.next = f.next), (f.next = s)), (a.pending = s));
      }
      u !== 0 && qh(n, s, u);
    }
  }
  function Gs(t, e, n, a) {
    ((Ie[Ei++] = t),
      (Ie[Ei++] = e),
      (Ie[Ei++] = n),
      (Ie[Ei++] = a),
      (ur |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function or(t, e, n, a) {
    return (Gs(t, e, n, a), Xs(t));
  }
  function La(t, e) {
    return (Gs(t, null, null, e), Xs(t));
  }
  function qh(t, e, n) {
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
          ((s = 31 - Ge(n)),
          (t = u.hiddenUpdates),
          (a = t[s]),
          a === null ? (t[s] = [e]) : a.push(e),
          (e.lane = n | 536870912)),
        u)
      : null;
  }
  function Xs(t) {
    if (50 < Ql) throw ((Ql = 0), (Ru = null), Error(r(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var wi = {};
  function qx(t, e, n, a) {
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
  function ze(t, e, n, a) {
    return new qx(t, e, n, a);
  }
  function rr(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function Yn(t, e) {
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
  function Gh(t, e) {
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
  function Qs(t, e, n, a, s, u) {
    var f = 0;
    if (((a = t), typeof a == 'function')) rr(a) && (f = 1);
    else if (typeof a == 'string')
      f = pS(t, n, Oe.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (a) {
        case Ft:
          return ((t = ze(31, n, e, s)), (t.elementType = Ft), (t.lanes = u), t);
        case mt:
          return Ha(n.children, s, u, e);
        case yt:
          ((f = 8), (s |= 24));
          break;
        case ae:
          return ((t = ze(12, n, e, s | 2)), (t.elementType = ae), (t.lanes = u), t);
        case lt:
          return ((t = ze(13, n, e, s)), (t.elementType = lt), (t.lanes = u), t);
        case F:
          return ((t = ze(19, n, e, s)), (t.elementType = F), (t.lanes = u), t);
        case Le:
        case w:
          return (
            (t = s | 32),
            (t = ze(30, n, e, t)),
            (t.elementType = w),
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
                ((f = 16), (a = null));
                break t;
            }
          ((f = 29), (n = Error(r(130, t === null ? 'null' : typeof t, ''))), (a = null));
      }
    return ((e = ze(f, n, e, s)), (e.elementType = t), (e.type = a), (e.lanes = u), e);
  }
  function Ha(t, e, n, a) {
    return ((t = ze(7, t, a, e)), (t.lanes = n), t);
  }
  function cr(t, e, n) {
    return ((t = ze(6, t, null, e)), (t.lanes = n), t);
  }
  function Xh(t) {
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
  var Qh = new WeakMap();
  function tn(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = Qh.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: Ld(e) }), Qh.set(t, e), e);
    }
    return { value: t, source: e, stack: Ld(e) };
  }
  var Ai = [],
    Ni = 0,
    Zs = null,
    El = 0,
    en = [],
    nn = 0,
    ia = null,
    bn = 1,
    Sn = '';
  function qn(t, e) {
    ((Ai[Ni++] = El), (Ai[Ni++] = Zs), (Zs = t), (El = e));
  }
  function Zh(t, e, n) {
    ((en[nn++] = bn), (en[nn++] = Sn), (en[nn++] = ia), (ia = t));
    var a = bn;
    t = Sn;
    var s = 32 - Ge(a) - 1;
    ((a &= ~(1 << s)), (n += 1));
    var u = 32 - Ge(e) + s;
    if (30 < u) {
      var f = s - (s % 5);
      ((u = (a & ((1 << f) - 1)).toString(32)),
        (a >>= f),
        (s -= f),
        (bn = (1 << (32 - Ge(e) + s)) | (n << s) | a),
        (Sn = u + t));
    } else ((bn = (1 << u) | (n << s) | a), (Sn = t));
  }
  function Ks(t) {
    t.return !== null && (qn(t, 1), Zh(t, 1, 0));
  }
  function dr(t) {
    for (; t === Zs;) ((Zs = Ai[--Ni]), (Ai[Ni] = null), (El = Ai[--Ni]), (Ai[Ni] = null));
    for (; t === ia;)
      ((ia = en[--nn]),
        (en[nn] = null),
        (Sn = en[--nn]),
        (en[nn] = null),
        (bn = en[--nn]),
        (en[nn] = null));
  }
  function Kh(t, e) {
    ((en[nn++] = bn), (en[nn++] = Sn), (en[nn++] = ia), (bn = e.id), (Sn = e.overflow), (ia = t));
  }
  var oe = null,
    Ht = null,
    pt = !1,
    la = null,
    an = !1,
    hr = Error(r(519));
  function sa(t) {
    var e = Error(
      r(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (wl(tn(e, t)), hr);
  }
  function kh(t) {
    var e = t.stateNode,
      n = t.type,
      a = t.memoizedProps;
    switch (((e[me] = t), (e[Re] = a), n)) {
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
          lh(e, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0));
        break;
      case 'select':
        xt('invalid', e);
        break;
      case 'textarea':
        (xt('invalid', e), uh(e, a.value, a.defaultValue, a.children));
    }
    ((n = a.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      a.suppressHydrationWarning === !0 ||
      my(e.textContent, n)
        ? (a.popover != null && (xt('beforetoggle', e), xt('toggle', e)),
          a.onScroll != null && xt('scroll', e),
          a.onScrollEnd != null && xt('scrollend', e),
          a.onClick != null && (e.onclick = xn),
          (e = !0))
        : (e = !1),
      e || sa(t, !0));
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
  function Ci(t) {
    if (t !== oe) return !1;
    if (!pt) return (ks(t), (pt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || Xc(t.type, t.memoizedProps))),
        (n = !n)),
      n && Ht && sa(t),
      ks(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Ht = zy(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Ht = zy(t);
    } else
      e === 27
        ? ((e = Ht), Ta(t.type) ? ((t = Wc), (Wc = null), (Ht = t)) : (Ht = e))
        : (Ht = oe ? sn(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Ya() {
    ((Ht = oe = null), (pt = !1));
  }
  function mr() {
    var t = la;
    return (t !== null && (Ue === null ? (Ue = t) : Ue.push.apply(Ue, t), (la = null)), t);
  }
  function wl(t) {
    la === null ? (la = [t]) : la.push(t);
  }
  var pr = Te(null),
    qa = null,
    Gn = null;
  function ua(t, e, n) {
    (Dt(pr, e._currentValue), (e._currentValue = n));
  }
  function Xn(t) {
    ((t._currentValue = pr.current), kt(pr));
  }
  function Js(t, e, n) {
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
  function yr(t, e, n, a) {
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
                a || (f = null));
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
  function Ga(t, e, n, a) {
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
          (t !== null ? t.push(Wi) : (t = [Wi]));
      }
      s = s.return;
    }
    return (t !== null && yr(e, t, n, a), (e.flags |= 262144), t !== null);
  }
  function Ps(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Qe(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Xa(t) {
    ((qa = t), (Gn = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function pe(t) {
    return Jh(qa, t);
  }
  function Fs(t, e) {
    return (qa === null && Xa(t), Jh(t, e));
  }
  function Jh(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), Gn === null)) {
      if (t === null) throw Error(r(308));
      ((Gn = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else Gn = Gn.next = e;
    return n;
  }
  var Gx =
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
    Xx = i.unstable_scheduleCallback,
    Qx = i.unstable_NormalPriority,
    $t = {
      $$typeof: Ct,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function gr() {
    return { controller: new Gx(), data: new Map(), refCount: 0 };
  }
  function Al(t) {
    (t.refCount--,
      t.refCount === 0 &&
        Xx(Qx, function () {
          t.controller.abort();
        }));
  }
  function Ph(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var a = e[t];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var Nl = null;
  function Zx(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var Cl = null,
    vr = 0,
    Qa = 0,
    Mi = null;
  function Kx(t, e) {
    if (Cl === null) {
      var n = (Cl = []);
      ((vr = 0),
        (Qa = _c()),
        (Mi = {
          status: 'pending',
          value: void 0,
          then: function (a) {
            n.push(a);
          },
        }));
    }
    return (vr++, e.then(Fh, Fh), e);
  }
  function Fh() {
    if (--vr === 0 && ((Nl = null), Cl !== null)) {
      Mi !== null && (Mi.status = 'fulfilled');
      var t = Cl;
      ((Cl = null), (Qa = 0), (Mi = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function kx(t, e) {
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
  var $h = tt.S;
  tt.S = function (t, e) {
    if (
      ((Xp = Ye()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && Kx(t, e),
      Nl !== null)
    )
      for (var n = Ki; n !== null;) (Ph(n, Nl), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var a = Ki; a !== null;) (Ph(a, n), (a = a.next));
      if (Qa !== 0) {
        ((a = Nl), a === null && (a = Nl = []));
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    $h !== null && $h(t, e);
  };
  var Za = Te(null);
  function xr() {
    var t = Za.current;
    return t !== null ? t : Lt.pooledCache;
  }
  function $s(t, e) {
    e === null ? Dt(Za, Za.current) : Dt(Za, e.pool);
  }
  function Wh() {
    var t = xr();
    return t === null ? null : { parent: $t._currentValue, pool: t };
  }
  var Di = Error(r(460)),
    br = Error(r(474)),
    Ws = Error(r(542)),
    Is = { then: function () {} };
  function Ih(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function tm(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(xn, xn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), nm(t), t === void 0 && !('reason' in e) ? Error(r(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(xn, xn);
        else {
          if (((t = Lt), t !== null && 100 < t.shellSuspendCounter)) throw Error(r(482));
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
            throw ((t = e.reason), nm(t), t);
        }
        throw ((ka = e), Di);
    }
  }
  function Ka(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((ka = n), Di) : n;
    }
  }
  var ka = null;
  function em() {
    if (ka === null) throw Error(r(459));
    var t = ka;
    return ((ka = null), t);
  }
  function nm(t) {
    if (t === Di || t === Ws) throw Error(r(483));
  }
  var ji = null,
    Ml = 0;
  function tu(t) {
    var e = Ml;
    return ((Ml += 1), ji === null && (ji = []), tm(ji, t, e));
  }
  function oa(t, e) {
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
    function e(N, E) {
      if (t) {
        var j = N.deletions;
        j === null ? ((N.deletions = [E]), (N.flags |= 16)) : j.push(E);
      }
    }
    function n(N, E) {
      if (!t) return null;
      for (; E !== null;) (e(N, E), (E = E.sibling));
      return null;
    }
    function a(N) {
      for (var E = new Map(); N !== null;)
        (N.key === null ? E.set(N.index, N) : E.set(N.key, N), (N = N.sibling));
      return E;
    }
    function s(N, E) {
      return ((N = Yn(N, E)), (N.index = 0), (N.sibling = null), N);
    }
    function u(N, E, j) {
      return (
        (N.index = j),
        t
          ? ((j = N.alternate),
            j !== null
              ? ((j = j.index), j < E ? ((N.flags |= 2), E) : j)
              : ((N.flags |= 134217730), E))
          : ((N.flags |= 1048576), E)
      );
    }
    function f(N) {
      return (t && N.alternate === null && (N.flags |= 134217730), N);
    }
    function y(N, E, j, U) {
      return E === null || E.tag !== 6
        ? ((E = cr(j, N.mode, U)), (E.return = N), E)
        : ((E = s(E, j)), (E.return = N), E);
    }
    function T(N, E, j, U) {
      var J = j.type;
      return J === mt
        ? ((N = R(N, E, j.props.children, U, j.key)), oa(N, j), N)
        : E !== null &&
            (E.elementType === J ||
              (typeof J == 'object' && J !== null && J.$$typeof === ht && Ka(J) === E.type))
          ? ((E = s(E, j.props)), oa(E, j), (E.return = N), E)
          : ((E = Qs(j.type, j.key, j.props, null, N.mode, U)), oa(E, j), (E.return = N), E);
    }
    function C(N, E, j, U) {
      return E === null ||
        E.tag !== 4 ||
        E.stateNode.containerInfo !== j.containerInfo ||
        E.stateNode.implementation !== j.implementation
        ? ((E = fr(j, N.mode, U)), (E.return = N), E)
        : ((E = s(E, j.children || [])), (E.return = N), E);
    }
    function R(N, E, j, U, J) {
      return E === null || E.tag !== 7
        ? ((E = Ha(j, N.mode, U, J)), (E.return = N), E)
        : ((E = s(E, j)), (E.return = N), E);
    }
    function B(N, E, j) {
      if ((typeof E == 'string' && E !== '') || typeof E == 'number' || typeof E == 'bigint')
        return ((E = cr('' + E, N.mode, j)), (E.return = N), E);
      if (typeof E == 'object' && E !== null) {
        switch (E.$$typeof) {
          case it:
            return ((j = Qs(E.type, E.key, E.props, null, N.mode, j)), oa(j, E), (j.return = N), j);
          case k:
            return ((E = fr(E, N.mode, j)), (E.return = N), E);
          case ht:
            return ((E = Ka(E)), B(N, E, j));
        }
        if (Et(E) || nt(E)) return ((E = Ha(E, N.mode, j, null)), (E.return = N), E);
        if (typeof E.then == 'function') return B(N, tu(E), j);
        if (E.$$typeof === Ct) return B(N, Fs(N, E), j);
        eu(N, E);
      }
      return null;
    }
    function A(N, E, j, U) {
      var J = E !== null ? E.key : null;
      if ((typeof j == 'string' && j !== '') || typeof j == 'number' || typeof j == 'bigint')
        return J !== null ? null : y(N, E, '' + j, U);
      if (typeof j == 'object' && j !== null) {
        switch (j.$$typeof) {
          case it:
            return j.key === J ? T(N, E, j, U) : null;
          case k:
            return j.key === J ? C(N, E, j, U) : null;
          case ht:
            return ((j = Ka(j)), A(N, E, j, U));
        }
        if (Et(j) || nt(j)) return J !== null ? null : R(N, E, j, U, null);
        if (typeof j.then == 'function') return A(N, E, tu(j), U);
        if (j.$$typeof === Ct) return A(N, E, Fs(N, j), U);
        eu(N, j);
      }
      return null;
    }
    function O(N, E, j, U, J) {
      if ((typeof U == 'string' && U !== '') || typeof U == 'number' || typeof U == 'bigint')
        return ((N = N.get(j) || null), y(E, N, '' + U, J));
      if (typeof U == 'object' && U !== null) {
        switch (U.$$typeof) {
          case it:
            return ((N = N.get(U.key === null ? j : U.key) || null), T(E, N, U, J));
          case k:
            return ((N = N.get(U.key === null ? j : U.key) || null), C(E, N, U, J));
          case ht:
            return ((U = Ka(U)), O(N, E, j, U, J));
        }
        if (Et(U) || nt(U)) return ((N = N.get(j) || null), R(E, N, U, J, null));
        if (typeof U.then == 'function') return O(N, E, j, tu(U), J);
        if (U.$$typeof === Ct) return O(N, E, j, Fs(E, U), J);
        eu(E, U);
      }
      return null;
    }
    function K(N, E, j, U) {
      for (
        var J = null, Tt = null, at = E, st = (E = 0), te = null;
        at !== null && st < j.length;
        st++
      ) {
        at.index > st ? ((te = at), (at = null)) : (te = at.sibling);
        var wt = A(N, at, j[st], U);
        if (wt === null) {
          at === null && (at = te);
          break;
        }
        (t && at && wt.alternate === null && e(N, at),
          (E = u(wt, E, st)),
          Tt === null ? (J = wt) : (Tt.sibling = wt),
          (Tt = wt),
          (at = te));
      }
      if (st === j.length) return (n(N, at), pt && qn(N, st), J);
      if (at === null) {
        for (; st < j.length; st++)
          ((at = B(N, j[st], U)),
            at !== null &&
              ((E = u(at, E, st)), Tt === null ? (J = at) : (Tt.sibling = at), (Tt = at)));
        return (pt && qn(N, st), J);
      }
      for (at = a(at); st < j.length; st++)
        ((te = O(at, N, st, j[st], U)),
          te !== null &&
            (t && ((wt = te.alternate), wt !== null && at.delete(wt.key === null ? st : wt.key)),
            (E = u(te, E, st)),
            Tt === null ? (J = te) : (Tt.sibling = te),
            (Tt = te)));
      return (
        t &&
          at.forEach(function (Ca) {
            return e(N, Ca);
          }),
        pt && qn(N, st),
        J
      );
    }
    function W(N, E, j, U) {
      if (j == null) throw Error(r(151));
      for (
        var J = null, Tt = null, at = E, st = (E = 0), te = null, wt = j.next();
        at !== null && !wt.done;
        st++, wt = j.next()
      ) {
        at.index > st ? ((te = at), (at = null)) : (te = at.sibling);
        var Ca = A(N, at, wt.value, U);
        if (Ca === null) {
          at === null && (at = te);
          break;
        }
        (t && at && Ca.alternate === null && e(N, at),
          (E = u(Ca, E, st)),
          Tt === null ? (J = Ca) : (Tt.sibling = Ca),
          (Tt = Ca),
          (at = te));
      }
      if (wt.done) return (n(N, at), pt && qn(N, st), J);
      if (at === null) {
        for (; !wt.done; st++, wt = j.next())
          ((wt = B(N, wt.value, U)),
            wt !== null &&
              ((E = u(wt, E, st)), Tt === null ? (J = wt) : (Tt.sibling = wt), (Tt = wt)));
        return (pt && qn(N, st), J);
      }
      for (at = a(at); !wt.done; st++, wt = j.next())
        ((wt = O(at, N, st, wt.value, U)),
          wt !== null &&
            (t && ((te = wt.alternate), te !== null && at.delete(te.key === null ? st : te.key)),
            (E = u(wt, E, st)),
            Tt === null ? (J = wt) : (Tt.sibling = wt),
            (Tt = wt)));
      return (
        t &&
          at.forEach(function (CS) {
            return e(N, CS);
          }),
        pt && qn(N, st),
        J
      );
    }
    function dt(N, E, j, U) {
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
              for (var J = j.key; E !== null;) {
                if (E.key === J) {
                  if (((J = j.type), J === mt)) {
                    if (E.tag === 7) {
                      (n(N, E.sibling),
                        (U = s(E, j.props.children)),
                        oa(U, j),
                        (U.return = N),
                        (N = U));
                      break t;
                    }
                  } else if (
                    E.elementType === J ||
                    (typeof J == 'object' && J !== null && J.$$typeof === ht && Ka(J) === E.type)
                  ) {
                    (n(N, E.sibling), (U = s(E, j.props)), oa(U, j), (U.return = N), (N = U));
                    break t;
                  }
                  n(N, E);
                  break;
                } else e(N, E);
                E = E.sibling;
              }
              j.type === mt
                ? ((U = Ha(j.props.children, N.mode, U, j.key)), oa(U, j), (U.return = N), (N = U))
                : ((U = Qs(j.type, j.key, j.props, null, N.mode, U)),
                  oa(U, j),
                  (U.return = N),
                  (N = U));
            }
            return f(N);
          case k:
            t: {
              for (J = j.key; E !== null;) {
                if (E.key === J)
                  if (
                    E.tag === 4 &&
                    E.stateNode.containerInfo === j.containerInfo &&
                    E.stateNode.implementation === j.implementation
                  ) {
                    (n(N, E.sibling), (U = s(E, j.children || [])), (U.return = N), (N = U));
                    break t;
                  } else {
                    n(N, E);
                    break;
                  }
                else e(N, E);
                E = E.sibling;
              }
              ((U = fr(j, N.mode, U)), (U.return = N), (N = U));
            }
            return f(N);
          case ht:
            return ((j = Ka(j)), dt(N, E, j, U));
        }
        if (Et(j)) return K(N, E, j, U);
        if (nt(j)) {
          if (((J = nt(j)), typeof J != 'function')) throw Error(r(150));
          return ((j = J.call(j)), W(N, E, j, U));
        }
        if (typeof j.then == 'function') return dt(N, E, tu(j), U);
        if (j.$$typeof === Ct) return dt(N, E, Fs(N, j), U);
        eu(N, j);
      }
      return (typeof j == 'string' && j !== '') || typeof j == 'number' || typeof j == 'bigint'
        ? ((j = '' + j),
          E !== null && E.tag === 6
            ? (n(N, E.sibling), (U = s(E, j)), (U.return = N), (N = U))
            : (n(N, E), (U = cr(j, N.mode, U)), (U.return = N), (N = U)),
          f(N))
        : n(N, E);
    }
    return function (N, E, j, U) {
      try {
        Ml = 0;
        var J = dt(N, E, j, U);
        return ((ji = null), J);
      } catch (at) {
        if (at === Di || at === Ws) throw at;
        var Tt = ze(29, at, null, N.mode);
        return ((Tt.lanes = U), (Tt.return = N), Tt);
      } finally {
      }
    };
  }
  var Ja = am(!0),
    im = am(!1),
    ra = !1;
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
  function ca(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function fa(t, e, n) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (Nt & 2) !== 0)) {
      var s = a.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (a.pending = e),
        (e = Xs(t)),
        qh(t, null, n),
        e
      );
    }
    return (Gs(t, a, e, n), Xs(t));
  }
  function Dl(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), Zd(t, n));
    }
  }
  function Er(t, e) {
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
  var wr = !1;
  function jl() {
    if (wr) {
      var t = Mi;
      if (t !== null) throw t;
    }
  }
  function Ol(t, e, n, a) {
    wr = !1;
    var s = t.updateQueue;
    ra = !1;
    var u = s.firstBaseUpdate,
      f = s.lastBaseUpdate,
      y = s.shared.pending;
    if (y !== null) {
      s.shared.pending = null;
      var T = y,
        C = T.next;
      ((T.next = null), f === null ? (u = C) : (f.next = C), (f = T));
      var R = t.alternate;
      R !== null &&
        ((R = R.updateQueue),
        (y = R.lastBaseUpdate),
        y !== f && (y === null ? (R.firstBaseUpdate = C) : (y.next = C), (R.lastBaseUpdate = T)));
    }
    if (u !== null) {
      var B = s.baseState;
      ((f = 0), (R = C = T = null), (y = u));
      do {
        var A = y.lane & -536870913,
          O = A !== y.lane;
        if (O ? (St & A) === A : (a & A) === A) {
          (A !== 0 && A === Qa && (wr = !0),
            R !== null &&
              (R = R.next =
                { lane: 0, tag: y.tag, payload: y.payload, callback: null, next: null }));
          t: {
            var K = t,
              W = y;
            A = e;
            var dt = n;
            switch (W.tag) {
              case 1:
                if (((K = W.payload), typeof K == 'function')) {
                  B = K.call(dt, B, A);
                  break t;
                }
                B = K;
                break t;
              case 3:
                K.flags = (K.flags & -65537) | 128;
              case 0:
                if (
                  ((K = W.payload), (A = typeof K == 'function' ? K.call(dt, B, A) : K), A == null)
                )
                  break t;
                B = Q({}, B, A);
                break t;
              case 2:
                ra = !0;
            }
          }
          ((A = y.callback),
            A !== null &&
              ((t.flags |= 64),
              O && (t.flags |= 8192),
              (O = s.callbacks),
              O === null ? (s.callbacks = [A]) : O.push(A)));
        } else
          ((O = { lane: A, tag: y.tag, payload: y.payload, callback: y.callback, next: null }),
            R === null ? ((C = R = O), (T = B)) : (R = R.next = O),
            (f |= A));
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
        (s.firstBaseUpdate = C),
        (s.lastBaseUpdate = R),
        u === null && (s.shared.lanes = 0),
        (va |= f),
        (t.lanes = f),
        (t.memoizedState = B));
    }
  }
  function lm(t, e) {
    if (typeof t != 'function') throw Error(r(191, t));
    t.call(e);
  }
  function sm(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) lm(n[t], e);
  }
  var da = Te(null),
    nu = Te(0);
  function um(t, e) {
    ((t = Jn), Dt(nu, t), Dt(da, e), (Jn = t | e.baseLanes));
  }
  function Ar() {
    (Dt(nu, Jn), Dt(da, da.current));
  }
  function Nr() {
    ((Jn = nu.current), kt(da), kt(nu));
  }
  var ye = Te(null),
    Ee = null;
  function ha(t) {
    var e = t.alternate;
    (Dt(ge, ge.current & 1),
      Dt(ye, t),
      Ee === null && (e === null || da.current !== null || e.memoizedState !== null) && (Ee = t));
  }
  function Cr(t) {
    (Dt(ge, ge.current), Dt(ye, t), Ee === null && (Ee = t));
  }
  function om(t) {
    t.tag === 22 ? (Dt(ge, ge.current), Dt(ye, t), Ee === null && (Ee = t)) : ma();
  }
  function ma() {
    (Dt(ge, ge.current), Dt(ye, ye.current));
  }
  function Ze(t) {
    (kt(ye), Ee === t && (Ee = null), kt(ge));
  }
  var ge = Te(0);
  function Rl(t, e) {
    (Dt(ye, ye.current), Dt(ge, e));
  }
  function Mr(t) {
    (kt(ge), kt(ye), Ee === t && (Ee = null));
  }
  function au(t) {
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
  var Qn = 0,
    ft = null,
    Vt = null,
    Wt = null,
    iu = !1,
    Oi = !1,
    Pa = !1,
    lu = 0,
    zl = 0,
    Ri = null,
    Jx = 0;
  function Qt() {
    throw Error(r(321));
  }
  function Dr(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!Qe(t[n], e[n])) return !1;
    return !0;
  }
  function jr(t, e, n, a, s, u) {
    return (
      (Qn = u),
      (ft = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (tt.H = t === null || t.memoizedState === null ? Zm : Km),
      (Pa = !1),
      (u = n(a, s)),
      (Pa = !1),
      Oi && (u = cm(e, n, a, s)),
      rm(t),
      u
    );
  }
  function rm(t) {
    tt.H = du;
    var e = Vt !== null && Vt.next !== null;
    if (((Qn = 0), (Wt = Vt = ft = null), (iu = !1), (zl = 0), (Ri = null), e)) throw Error(r(300));
    t === null || It || ((t = t.dependencies), t !== null && Ps(t) && (It = !0));
  }
  function cm(t, e, n, a) {
    ft = t;
    var s = 0;
    do {
      if ((Oi && (Ri = null), (zl = 0), (Oi = !1), 25 <= s)) throw Error(r(301));
      if (((s += 1), (Wt = Vt = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((tt.H = nb), (u = e(n, a)));
    } while (Oi);
    return u;
  }
  function Px() {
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
    if (iu) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      iu = !1;
    }
    ((Qn = 0), (Wt = Vt = ft = null), (Oi = !1), (zl = lu = 0), (Ri = null));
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
      Ri === null && (Ri = []),
      (t = tm(Ri, t, e)),
      (e = ft),
      (Wt === null ? e.memoizedState : Wt.next) === null &&
        ((e = e.alternate), (tt.H = e === null || e.memoizedState === null ? Zm : Km)),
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
      n === null && ((n = su()), (ft.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), a = 0; a < t; a++) n[a] = qt;
    return (e.index++, n);
  }
  function Zn(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function ou(t) {
    var e = Jt();
    return Vr(e, Vt, t);
  }
  function Vr(t, e, n) {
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
        C = e,
        R = !1;
      do {
        var B = C.lane & -536870913;
        if (B !== C.lane ? (St & B) === B : (Qn & B) === B) {
          var A = C.revertLane;
          if (A === 0)
            (T !== null &&
              (T = T.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: C.action,
                  hasEagerState: C.hasEagerState,
                  eagerState: C.eagerState,
                  next: null,
                }),
              B === Qa && (R = !0));
          else if ((Qn & A) === A) {
            ((C = C.next), A === Qa && (R = !0));
            continue;
          } else
            ((B = {
              lane: 0,
              revertLane: C.revertLane,
              gesture: null,
              action: C.action,
              hasEagerState: C.hasEagerState,
              eagerState: C.eagerState,
              next: null,
            }),
              T === null ? ((y = T = B), (f = u)) : (T = T.next = B),
              (ft.lanes |= A),
              (va |= A));
          ((B = C.action), Pa && n(u, B), (u = C.hasEagerState ? C.eagerState : n(u, B)));
        } else
          ((A = {
            lane: B,
            revertLane: C.revertLane,
            gesture: C.gesture,
            action: C.action,
            hasEagerState: C.hasEagerState,
            eagerState: C.eagerState,
            next: null,
          }),
            T === null ? ((y = T = A), (f = u)) : (T = T.next = A),
            (ft.lanes |= B),
            (va |= B));
        C = C.next;
      } while (C !== null && C !== e);
      if (
        (T === null ? (f = u) : (T.next = y),
        !Qe(u, t.memoizedState) && ((It = !0), R && ((n = Mi), n !== null)))
      )
        throw n;
      ((t.memoizedState = u), (t.baseState = f), (t.baseQueue = T), (a.lastRenderedState = u));
    }
    return (s === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function Ur(t) {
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
      (Qe(u, e.memoizedState) || (It = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (n.lastRenderedState = u));
    }
    return [u, a];
  }
  function fm(t, e, n) {
    var a = ft,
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
      Hr(mm.bind(null, a, s, t), [t]),
      (t = s.getSnapshot !== e || f || (Wt !== null && (Wt.memoizedState.tag & 1) !== 0)),
      zi(t ? 9 : 8, { destroy: void 0 }, hm.bind(null, a, s, n, e), null),
      t)
    ) {
      if (((a.flags |= 2048), Lt === null)) throw Error(r(349));
      u || (Qn & 127) !== 0 || dm(a, e, n);
    }
    return n;
  }
  function dm(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = ft.updateQueue),
      e === null
        ? ((e = su()), (ft.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function hm(t, e, n, a) {
    ((e.value = n), (e.getSnapshot = a), pm(e) && ym(t));
  }
  function mm(t, e, n) {
    return n(function () {
      pm(e) && ym(t);
    });
  }
  function pm(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Qe(t, n);
    } catch {
      return !0;
    }
  }
  function ym(t) {
    var e = La(t, 2);
    e !== null && Be(e, t, 2);
  }
  function Br(t) {
    var e = Ne();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), Pa)) {
        ea(!0);
        try {
          n();
        } finally {
          ea(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Zn,
        lastRenderedState: t,
      }),
      e
    );
  }
  function gm(t, e, n, a) {
    return ((t.baseState = n), Vr(t, Vt, typeof a == 'function' ? a : Zn));
  }
  function Fx(t, e, n, a, s) {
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
        a(u),
        (n = e.pending),
        n === null
          ? ((u.next = e.pending = u), vm(e, u))
          : ((u.next = n.next), (e.pending = n.next = u)));
    }
  }
  function vm(t, e) {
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
        (T !== null && T(f, y), xm(t, e, y));
      } catch (C) {
        Lr(t, e, C);
      } finally {
        (u !== null && f.types !== null && (u.types = f.types), (tt.T = u));
      }
    } else
      try {
        ((u = n(s, a)), xm(t, e, u));
      } catch (C) {
        Lr(t, e, C);
      }
  }
  function xm(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (a) {
            bm(t, e, a);
          },
          function (a) {
            return Lr(t, e, a);
          }
        )
      : bm(t, e, n);
  }
  function bm(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      Sm(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), vm(t, n))));
  }
  function Lr(t, e, n) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = 'rejected'), (e.reason = n), Sm(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function Sm(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Tm(t, e) {
    return e;
  }
  function Em(t, e) {
    if (pt) {
      var n = Lt.formState;
      if (n !== null) {
        t: {
          var a = ft;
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
                ((Ht = sn(s.nextSibling)), (a = s.data === 'F!'));
                break t;
              }
            }
            sa(a);
          }
          a = !1;
        }
        a && (e = n[0]);
      }
    }
    return (
      (n = Ne()),
      (n.memoizedState = n.baseState = e),
      (a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Tm,
        lastRenderedState: e,
      }),
      (n.queue = a),
      (n = Gm.bind(null, ft, a)),
      (a.dispatch = n),
      (a = Br(!1)),
      (u = Qr.bind(null, ft, !1, a.queue)),
      (a = Ne()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = s),
      (n = Fx.bind(null, ft, s, u, n)),
      (s.dispatch = n),
      (a.memoizedState = t),
      [e, n, !1]
    );
  }
  function wm(t) {
    var e = Jt();
    return Am(e, Vt, t);
  }
  function Am(t, e, n) {
    if (
      ((e = Vr(t, e, Tm)[0]),
      (t = ou(Zn)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var a = _l(e);
      } catch (f) {
        throw f === Di ? Ws : f;
      }
    else a = e;
    e = Jt();
    var s = e.queue,
      u = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((ft.flags |= 2048), zi(9, { destroy: void 0 }, $x.bind(null, s, n), null)),
      [a, u, t]
    );
  }
  function $x(t, e) {
    t.action = e;
  }
  function Nm(t) {
    var e = Jt(),
      n = Vt;
    if (n !== null) return Am(e, n, t);
    (Jt(), (e = e.memoizedState), (n = Jt()));
    var a = n.queue.dispatch;
    return ((n.memoizedState = t), [e, a, !1]);
  }
  function zi(t, e, n, a) {
    return (
      (t = { tag: t, create: n, deps: a, inst: e, next: null }),
      (e = ft.updateQueue),
      e === null && ((e = su()), (ft.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((a = n.next), (n.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function Cm() {
    return Jt().memoizedState;
  }
  function ru(t, e, n, a) {
    var s = Ne();
    ((ft.flags |= t),
      (s.memoizedState = zi(1 | e, { destroy: void 0 }, n, a === void 0 ? null : a)));
  }
  function cu(t, e, n, a) {
    var s = Jt();
    a = a === void 0 ? null : a;
    var u = s.memoizedState.inst;
    Vt !== null && a !== null && Dr(a, Vt.memoizedState.deps)
      ? (s.memoizedState = zi(e, u, n, a))
      : ((ft.flags |= t), (s.memoizedState = zi(1 | e, u, n, a)));
  }
  function Mm(t, e) {
    ru(8390656, 8, t, e);
  }
  function Hr(t, e) {
    cu(2048, 8, t, e);
  }
  function Wx(t) {
    ft.flags |= 4;
    var e = ft.updateQueue;
    if (e === null) ((e = su()), (ft.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function Dm(t) {
    var e = Jt().memoizedState;
    return (
      Wx({ ref: e, nextImpl: t }),
      function () {
        if ((Nt & 2) !== 0) throw Error(r(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function jm(t, e) {
    return cu(4, 2, t, e);
  }
  function Om(t, e) {
    return cu(4, 4, t, e);
  }
  function Rm(t, e) {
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
  function zm(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), cu(4, 4, Rm.bind(null, e, t), n));
  }
  function Yr() {}
  function _m(t, e) {
    var n = Jt();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    return e !== null && Dr(e, a[1]) ? a[0] : ((n.memoizedState = [t, e]), t);
  }
  function Vm(t, e) {
    var n = Jt();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    if (e !== null && Dr(e, a[1])) return a[0];
    if (((a = t()), Pa)) {
      ea(!0);
      try {
        t();
      } finally {
        ea(!1);
      }
    }
    return ((n.memoizedState = [a, e]), a);
  }
  function qr(t, e, n) {
    return n === void 0 || ((Qn & 1073741824) !== 0 && (St & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = Zp()), (ft.lanes |= t), (va |= t), n);
  }
  function Um(t, e, n, a) {
    return Qe(n, e)
      ? n
      : da.current !== null
        ? ((t = qr(t, n, a)), Qe(t, e) || (It = !0), t)
        : (Qn & 106) === 0 || ((Qn & 1073741824) !== 0 && (St & 261930) === 0)
          ? ((It = !0), (t.memoizedState = n))
          : ((t = Zp()), (ft.lanes |= t), (va |= t), e);
  }
  function Bm(t, e, n, a, s) {
    var u = ut.p;
    ut.p = u !== 0 && 8 > u ? u : 8;
    var f = tt.T,
      y = {};
    ((y.types = f !== null ? f.types : null), (tt.T = y), Qr(t, !1, e, n));
    try {
      var T = s(),
        C = tt.S;
      if (
        (C !== null && C(y, T), T !== null && typeof T == 'object' && typeof T.then == 'function')
      ) {
        var R = kx(T, a);
        Vl(t, e, R, Pe(t));
      } else Vl(t, e, a, Pe(t));
    } catch (B) {
      Vl(t, e, { then: function () {}, status: 'rejected', reason: B }, Pe());
    } finally {
      ((ut.p = u), f !== null && y.types !== null && (f.types = y.types), (tt.T = f));
    }
  }
  function Ix() {}
  function Gr(t, e, n, a) {
    if (t.tag !== 5) throw Error(r(476));
    var s = Lm(t).queue;
    Bm(
      t,
      s,
      e,
      de,
      n === null
        ? Ix
        : function () {
            return (Hm(t), n(a));
          }
    );
  }
  function Lm(t) {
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
        lastRenderedReducer: Zn,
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
          lastRenderedReducer: Zn,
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
  function Hm(t) {
    var e = Lm(t);
    (e.next === null && (e = t.alternate.memoizedState), Vl(t, e.next.queue, {}, Pe()));
  }
  function Xr() {
    return pe(Wi);
  }
  function Ym() {
    return Jt().memoizedState;
  }
  function qm() {
    return Jt().memoizedState;
  }
  function tb(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = Pe();
          t = ca(n);
          var a = fa(e, t, n);
          (a !== null && (Be(a, e, n), Dl(a, e, n)), (e = { cache: gr() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function eb(t, e, n) {
    var a = Pe();
    ((n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      fu(t) ? Xm(e, n) : ((n = or(t, e, n, a)), n !== null && (Be(n, t, a), Qm(n, e, a))));
  }
  function Gm(t, e, n) {
    var a = Pe();
    Vl(t, e, n, a);
  }
  function Vl(t, e, n, a) {
    var s = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (fu(t)) Xm(e, s);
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
      if (((n = or(t, e, s, a)), n !== null)) return (Be(n, t, a), Qm(n, e, a), !0);
    }
    return !1;
  }
  function Qr(t, e, n, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: _c(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      fu(t))
    ) {
      if (e) throw Error(r(479));
    } else ((e = or(t, n, a, 2)), e !== null && Be(e, t, 2));
  }
  function fu(t) {
    var e = t.alternate;
    return t === ft || (e !== null && e === ft);
  }
  function Xm(t, e) {
    Oi = iu = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function Qm(t, e, n) {
    if ((n & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), Zd(t, n));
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
    Zm = {
      readContext: pe,
      use: uu,
      useCallback: function (t, e) {
        return ((Ne().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: pe,
      useEffect: Mm,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), ru(4194308, 4, Rm.bind(null, e, t), n));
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
        var a = t();
        if (Pa) {
          ea(!0);
          try {
            t();
          } finally {
            ea(!1);
          }
        }
        return ((n.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, n) {
        var a = Ne();
        if (n !== void 0) {
          var s = n(e);
          if (Pa) {
            ea(!0);
            try {
              n(e);
            } finally {
              ea(!1);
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
          (t = t.dispatch = eb.bind(null, ft, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Ne();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = Br(t);
        var e = t.queue,
          n = Gm.bind(null, ft, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: Yr,
      useDeferredValue: function (t, e) {
        var n = Ne();
        return qr(n, t, e);
      },
      useTransition: function () {
        var t = Br(!1);
        return ((t = Bm.bind(null, ft, t.queue, !0, !1)), (Ne().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var a = ft,
          s = Ne();
        if (pt) {
          if (n === void 0) throw Error(r(407));
          n = n();
        } else {
          if (((n = e()), Lt === null)) throw Error(r(349));
          (St & 127) !== 0 || dm(a, e, n);
        }
        s.memoizedState = n;
        var u = { value: n, getSnapshot: e };
        return (
          (s.queue = u),
          Mm(mm.bind(null, a, u, t), [t]),
          (a.flags |= 2048),
          zi(9, { destroy: void 0 }, hm.bind(null, a, u, n, e), null),
          n
        );
      },
      useId: function () {
        var t = Ne(),
          e = Lt.identifierPrefix;
        if (pt) {
          var n = Sn,
            a = bn;
          ((n = (a & ~(1 << (32 - Ge(a) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = lu++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = Jx++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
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
        return (Ne().memoizedState = tb.bind(null, ft));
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
    Km = {
      readContext: pe,
      use: uu,
      useCallback: _m,
      useContext: pe,
      useEffect: Hr,
      useImperativeHandle: zm,
      useInsertionEffect: jm,
      useLayoutEffect: Om,
      useMemo: Vm,
      useReducer: ou,
      useRef: Cm,
      useState: function () {
        return ou(Zn);
      },
      useDebugValue: Yr,
      useDeferredValue: function (t, e) {
        var n = Jt();
        return Um(n, Vt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = ou(Zn)[0],
          e = Jt().memoizedState;
        return [typeof t == 'boolean' ? t : _l(t), e];
      },
      useSyncExternalStore: fm,
      useId: Ym,
      useHostTransitionStatus: Xr,
      useFormState: wm,
      useActionState: wm,
      useOptimistic: function (t, e) {
        var n = Jt();
        return gm(n, Vt, t, e);
      },
      useMemoCache: _r,
      useCacheRefresh: qm,
      useEffectEvent: Dm,
    },
    nb = {
      readContext: pe,
      use: uu,
      useCallback: _m,
      useContext: pe,
      useEffect: Hr,
      useImperativeHandle: zm,
      useInsertionEffect: jm,
      useLayoutEffect: Om,
      useMemo: Vm,
      useReducer: Ur,
      useRef: Cm,
      useState: function () {
        return Ur(Zn);
      },
      useDebugValue: Yr,
      useDeferredValue: function (t, e) {
        var n = Jt();
        return Vt === null ? qr(n, t, e) : Um(n, Vt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Ur(Zn)[0],
          e = Jt().memoizedState;
        return [typeof t == 'boolean' ? t : _l(t), e];
      },
      useSyncExternalStore: fm,
      useId: Ym,
      useHostTransitionStatus: Xr,
      useFormState: Nm,
      useActionState: Nm,
      useOptimistic: function (t, e) {
        var n = Jt();
        return Vt !== null ? gm(n, Vt, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: _r,
      useCacheRefresh: qm,
      useEffectEvent: Dm,
    };
  function Zr(t, e, n, a) {
    ((e = t.memoizedState),
      (n = n(a, e)),
      (n = n == null ? e : Q({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var Kr = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var a = Pe(),
        s = ca(a);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = fa(t, s, a)),
        e !== null && (Be(e, t, a), Dl(e, t, a)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var a = Pe(),
        s = ca(a);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = fa(t, s, a)),
        e !== null && (Be(e, t, a), Dl(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = Pe(),
        a = ca(n);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = fa(t, a, n)),
        e !== null && (Be(e, t, n), Dl(e, t, n)));
    },
  };
  function km(t, e, n, a, s, u, f) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(a, u, f)
        : e.prototype && e.prototype.isPureReactComponent
          ? !Sl(n, a) || !Sl(s, u)
          : !0
    );
  }
  function Jm(t, e, n, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, a),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, a),
      e.state !== t && Kr.enqueueReplaceState(e, e.state, null));
  }
  function Fa(t, e) {
    var n = e;
    if ('ref' in e) {
      n = {};
      for (var a in e) a !== 'ref' && (n[a] = e[a]);
    }
    if ((t = t.defaultProps)) {
      n === e && (n = Q({}, n));
      for (var s in t) n[s] === void 0 && (n[s] = t[s]);
    }
    return n;
  }
  function Pm(t) {
    Ys(t);
  }
  function Fm(t) {
    console.error(t);
  }
  function $m(t) {
    Ys(t);
  }
  function hu(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function Wm(t, e, n) {
    try {
      var a = t.onCaughtError;
      a(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function kr(t, e, n) {
    return (
      (n = ca(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        hu(t, e);
      }),
      n
    );
  }
  function Im(t) {
    return ((t = ca(t)), (t.tag = 3), t);
  }
  function tp(t, e, n, a) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var u = a.value;
      ((t.payload = function () {
        return s(u);
      }),
        (t.callback = function () {
          Wm(e, n, a);
        }));
    }
    var f = n.stateNode;
    f !== null &&
      typeof f.componentDidCatch == 'function' &&
      (t.callback = function () {
        (Wm(e, n, a),
          typeof s != 'function' && (xa === null ? (xa = new Set([this])) : xa.add(this)));
        var y = a.stack;
        this.componentDidCatch(a.value, { componentStack: y !== null ? y : '' });
      });
  }
  function ab(t, e, n, a, s) {
    if (((n.flags |= 32768), a !== null && typeof a == 'object' && typeof a.then == 'function')) {
      if (((e = n.alternate), e !== null && Ga(e, n, s, !0), (n = ye.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              Ee === null ? _u() : n.alternate === null && Zt === 0 && (Zt = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              a === Is
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([a])) : e.add(a),
                  Oc(t, a, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              a === Is
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([a]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([a])) : n.add(a)),
                  Oc(t, a, s)),
              !1
            );
        }
        throw Error(r(435, n.tag));
      }
      return (Oc(t, a, s), _u(), !1);
    }
    if (pt)
      return (
        (e = ye.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            a !== hr && ((t = Error(r(422), { cause: a })), wl(tn(t, n))))
          : (a !== hr && ((e = Error(r(423), { cause: a })), wl(tn(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (a = tn(a, n)),
            (s = kr(t.stateNode, a, s)),
            Er(t, s),
            Zt !== 4 && (Zt = 2)),
        !1
      );
    var u = Error(r(520), { cause: a });
    if (((u = tn(u, n)), Xl === null ? (Xl = [u]) : Xl.push(u), Zt !== 4 && (Zt = 2), e === null))
      return !0;
    ((a = tn(a, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = kr(n.stateNode, a, t)),
            Er(n, t),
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
                  (xa === null || !xa.has(u)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = Im(s)),
              tp(s, t, n, a),
              Er(n, s),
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
  function ie(t, e, n, a) {
    e.child = t === null ? im(e, null, n, a) : Ja(e, t.child, n, a);
  }
  function ep(t, e, n, a, s) {
    n = n.render;
    var u = e.ref;
    if ('ref' in a) {
      var f = {};
      for (var y in a) y !== 'ref' && (f[y] = a[y]);
    } else f = a;
    return (
      Xa(e),
      (a = jr(t, e, n, f, u, s)),
      (y = Or()),
      t !== null && !It
        ? (Rr(t, e, s), Kn(t, e, s))
        : (pt && y && Ks(e), (e.flags |= 1), ie(t, e, a, s), e.child)
    );
  }
  function np(t, e, n, a, s) {
    if (t === null) {
      var u = n.type;
      return typeof u == 'function' && !rr(u) && u.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = u), ap(t, e, u, a, s))
        : ((t = Qs(n.type, null, a, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((u = t.child), !nc(t, s))) {
      var f = u.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : Sl), n(f, a) && t.ref === e.ref))
        return Kn(t, e, s);
    }
    return ((e.flags |= 1), (t = Yn(u, a)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function ap(t, e, n, a, s) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (Sl(u, a) && t.ref === e.ref)
        if (((It = !1), (e.pendingProps = a = u), nc(t, s))) (t.flags & 131072) !== 0 && (It = !0);
        else return ((e.lanes = t.lanes), Kn(t, e, s));
    }
    return Pr(t, e, n, a, s);
  }
  function ip(t, e, n, a) {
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
        return lp(t, e, u, n, a);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && $s(e, u !== null ? u.cachePool : null),
          u !== null ? um(e, u) : Ar(),
          om(e));
      else return ((a = e.lanes = 536870912), lp(t, e, u !== null ? u.baseLanes | n : n, n, a));
    } else
      u !== null
        ? ($s(e, u.cachePool), um(e, u), ma(), (e.memoizedState = null))
        : (t !== null && $s(e, null), Ar(), ma());
    return (ie(t, e, s, n), e.child);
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
  function lp(t, e, n, a, s) {
    var u = xr();
    return (
      (u = u === null ? null : { parent: $t._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: n, cachePool: u }),
      t !== null && $s(e, null),
      Ar(),
      om(e),
      t !== null && Ga(t, e, a, !0),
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
  function sp(t, e, n) {
    return (
      Ja(e, t.child, null, n),
      (t = mu(e, e.pendingProps)),
      (t.flags |= 2),
      Ze(e),
      (e.memoizedState = null),
      t
    );
  }
  function ib(t, e, n) {
    var a = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (pt) {
        if (a.mode === 'hidden')
          return (
            (t = mu(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            Ul(null, t)
          );
        if (
          (Cr(e),
          (t = Ht)
            ? ((t = Ry(t, an)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ia !== null ? { id: bn, overflow: Sn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Xh(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Ht = null)))
            : (t = null),
          t === null)
        )
          throw sa(e);
        return ((e.lanes = 536870912), null);
      }
      return mu(e, a);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var f = u.dehydrated;
      if ((Cr(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = sp(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(r(558));
      else if ((It || Ga(t, e, n, !1), (s = (n & t.childLanes) !== 0), It || s)) {
        if (da.current === null) {
          if (((a = Lt), a !== null && ((f = Kd(a, n)), f !== 0 && f !== u.retryLane)))
            throw ((u.retryLane = f), La(t, f), Be(a, t, f), Jr);
          _u();
        }
        e = sp(t, e, n);
      } else
        ((t = u.treeContext),
          (Ht = sn(f.nextSibling)),
          (oe = e),
          (pt = !0),
          (la = null),
          (an = !1),
          t !== null && Kh(e, t),
          (e = mu(e, a)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = Yn(t.child, { mode: a.mode, children: a.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function _i(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(r(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function Pr(t, e, n, a, s) {
    return (
      Xa(e),
      (n = jr(t, e, n, a, void 0, s)),
      (a = Or()),
      t !== null && !It
        ? (Rr(t, e, s), Kn(t, e, s))
        : (pt && a && Ks(e), (e.flags |= 1), ie(t, e, n, s), e.child)
    );
  }
  function up(t, e, n, a, s, u) {
    return (
      Xa(e),
      (e.updateQueue = null),
      (n = cm(e, a, n, s)),
      rm(t),
      (a = Or()),
      t !== null && !It
        ? (Rr(t, e, u), Kn(t, e, u))
        : (pt && a && Ks(e), (e.flags |= 1), ie(t, e, n, u), e.child)
    );
  }
  function op(t, e, n, a, s) {
    if ((Xa(e), e.stateNode === null)) {
      var u = wi,
        f = n.contextType;
      (typeof f == 'object' && f !== null && (u = pe(f)),
        (u = new n(a, u)),
        (e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = Kr),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = a),
        (u.state = e.memoizedState),
        (u.refs = {}),
        Sr(e),
        (f = n.contextType),
        (u.context = typeof f == 'object' && f !== null ? pe(f) : wi),
        (u.state = e.memoizedState),
        (f = n.getDerivedStateFromProps),
        typeof f == 'function' && (Zr(e, n, f, a), (u.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof u.getSnapshotBeforeUpdate == 'function' ||
          (typeof u.UNSAFE_componentWillMount != 'function' &&
            typeof u.componentWillMount != 'function') ||
          ((f = u.state),
          typeof u.componentWillMount == 'function' && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == 'function' && u.UNSAFE_componentWillMount(),
          f !== u.state && Kr.enqueueReplaceState(u, u.state, null),
          Ol(e, a, u, s),
          jl(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      u = e.stateNode;
      var y = e.memoizedProps,
        T = Fa(n, y);
      u.props = T;
      var C = u.context,
        R = n.contextType;
      ((f = wi), typeof R == 'object' && R !== null && (f = pe(R)));
      var B = n.getDerivedStateFromProps;
      ((R = typeof B == 'function' || typeof u.getSnapshotBeforeUpdate == 'function'),
        (y = e.pendingProps !== y),
        R ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((y || C !== f) && Jm(e, u, a, f)),
        (ra = !1));
      var A = e.memoizedState;
      ((u.state = A),
        Ol(e, a, u, s),
        jl(),
        (C = e.memoizedState),
        y || A !== C || ra
          ? (typeof B == 'function' && (Zr(e, n, B, a), (C = e.memoizedState)),
            (T = ra || km(e, n, T, a, A, C, f))
              ? (R ||
                  (typeof u.UNSAFE_componentWillMount != 'function' &&
                    typeof u.componentWillMount != 'function') ||
                  (typeof u.componentWillMount == 'function' && u.componentWillMount(),
                  typeof u.UNSAFE_componentWillMount == 'function' &&
                    u.UNSAFE_componentWillMount()),
                typeof u.componentDidMount == 'function' && (e.flags |= 4194308))
              : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
                (e.memoizedProps = a),
                (e.memoizedState = C)),
            (u.props = a),
            (u.state = C),
            (u.context = f),
            (a = T))
          : (typeof u.componentDidMount == 'function' && (e.flags |= 4194308), (a = !1)));
    } else {
      ((u = e.stateNode),
        Tr(t, e),
        (f = e.memoizedProps),
        (R = Fa(n, f)),
        (u.props = R),
        (B = e.pendingProps),
        (A = u.context),
        (C = n.contextType),
        (T = wi),
        typeof C == 'object' && C !== null && (T = pe(C)),
        (y = n.getDerivedStateFromProps),
        (C = typeof y == 'function' || typeof u.getSnapshotBeforeUpdate == 'function') ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((f !== B || A !== T) && Jm(e, u, a, T)),
        (ra = !1),
        (A = e.memoizedState),
        (u.state = A),
        Ol(e, a, u, s),
        jl());
      var O = e.memoizedState;
      f !== B || A !== O || ra || (t !== null && t.dependencies !== null && Ps(t.dependencies))
        ? (typeof y == 'function' && (Zr(e, n, y, a), (O = e.memoizedState)),
          (R =
            ra ||
            km(e, n, R, a, A, O, T) ||
            (t !== null && t.dependencies !== null && Ps(t.dependencies)))
            ? (C ||
                (typeof u.UNSAFE_componentWillUpdate != 'function' &&
                  typeof u.componentWillUpdate != 'function') ||
                (typeof u.componentWillUpdate == 'function' && u.componentWillUpdate(a, O, T),
                typeof u.UNSAFE_componentWillUpdate == 'function' &&
                  u.UNSAFE_componentWillUpdate(a, O, T)),
              typeof u.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof u.componentDidUpdate != 'function' ||
                (f === t.memoizedProps && A === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != 'function' ||
                (f === t.memoizedProps && A === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = O)),
          (u.props = a),
          (u.state = O),
          (u.context = T),
          (a = R))
        : (typeof u.componentDidUpdate != 'function' ||
            (f === t.memoizedProps && A === t.memoizedState) ||
            (e.flags |= 4),
          typeof u.getSnapshotBeforeUpdate != 'function' ||
            (f === t.memoizedProps && A === t.memoizedState) ||
            (e.flags |= 1024),
          (a = !1));
    }
    return (
      (u = a),
      _i(t, e),
      (a = (e.flags & 128) !== 0),
      u || a
        ? ((u = e.stateNode),
          (n = a && typeof n.getDerivedStateFromError != 'function' ? null : u.render()),
          (e.flags |= 1),
          t !== null && a
            ? ((e.child = Ja(e, t.child, null, s)), (e.child = Ja(e, null, n, s)))
            : ie(t, e, n, s),
          (e.memoizedState = u.state),
          (t = e.child))
        : (t = Kn(t, e, s)),
      t
    );
  }
  function rp(t, e, n, a) {
    return (Ya(), (e.flags |= 256), ie(t, e, n, a), e.child);
  }
  var Fr = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function $r(t) {
    return { baseLanes: t, cachePool: Wh() };
  }
  function Wr(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= Je), t);
  }
  function cp(t, e, n) {
    var a = e.pendingProps,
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
          (s ? ha(e) : ma(),
          (t = Ht)
            ? ((t = Ry(t, an)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ia !== null ? { id: bn, overflow: Sn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Xh(t)),
                (n.return = e),
                (e.child = n),
                (oe = e),
                (Ht = null)))
            : (t = null),
          t === null)
        )
          throw sa(e);
        return ($c(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = a.children),
        (a = a.fallback),
        s
          ? (ma(),
            (s = e.mode),
            (u = pu({ mode: 'hidden', children: u }, s)),
            (a = Ha(a, s, n, null)),
            (u.return = e),
            (a.return = e),
            (u.sibling = a),
            (e.child = u),
            (a = e.child),
            (a.memoizedState = $r(n)),
            (a.childLanes = Wr(t, f, n)),
            (e.memoizedState = Fr),
            Ul(null, a))
          : (ha(e), Ir(e, u))
      );
    }
    var y = t.memoizedState;
    if (y !== null) {
      var T = y.dehydrated;
      if (T !== null) return lb(t, e, u, f, a, T, y, n);
    }
    return s
      ? (ma(),
        (s = a.fallback),
        (u = e.mode),
        (y = t.child),
        (T = y.sibling),
        (a = Yn(y, { mode: 'hidden', children: a.children })),
        (a.subtreeFlags = y.subtreeFlags & 1206910976),
        T !== null ? (s = Yn(T, s)) : ((s = Ha(s, u, n, null)), (s.flags |= 2)),
        (s.return = e),
        (a.return = e),
        (a.sibling = s),
        (e.child = a),
        Ul(null, a),
        (a = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = $r(n))
          : ((u = s.cachePool),
            u !== null
              ? ((y = $t._currentValue), (u = u.parent !== y ? { parent: y, pool: y } : u))
              : (u = Wh()),
            (s = { baseLanes: s.baseLanes | n, cachePool: u })),
        (a.memoizedState = s),
        (a.childLanes = Wr(t, f, n)),
        (e.memoizedState = Fr),
        Ul(t.child, a))
      : (ha(e),
        (n = t.child),
        (t = n.sibling),
        (n = Yn(n, { mode: 'visible', children: a.children })),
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
      Ja(e, t.child, null, n),
      (t = Ir(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function lb(t, e, n, a, s, u, f, y) {
    if (n)
      return e.flags & 256
        ? (ha(e), (e.flags &= -257), yu(t, e, y))
        : e.memoizedState !== null
          ? (ma(), (e.child = t.child), (e.flags |= 128), null)
          : (ma(),
            (u = s.fallback),
            (f = e.mode),
            (s = pu({ mode: 'visible', children: s.children }, f)),
            (u = Ha(u, f, y, null)),
            (u.flags |= 2),
            (s.return = e),
            (u.return = e),
            (s.sibling = u),
            (e.child = s),
            Ja(e, t.child, null, y),
            (s = e.child),
            (s.memoizedState = $r(y)),
            (s.childLanes = Wr(t, a, y)),
            (e.memoizedState = Fr),
            Ul(null, s));
    if ((ha(e), $c(u))) {
      if (((a = u.nextSibling && u.nextSibling.dataset), a)) var T = a.dgst;
      return (
        (a = T),
        a !== '' &&
          ((s = Error(r(419))),
          (s.stack = ''),
          (s.digest = a),
          wl({ value: s, source: null, stack: null })),
        yu(t, e, y)
      );
    }
    if ((It || Ga(t, e, y, !1), (a = (y & t.childLanes) !== 0), It || a)) {
      if (da.current !== null) return yu(t, e, y);
      if (((a = Lt), a !== null && ((s = Kd(a, y)), s !== 0 && s !== f.retryLane)))
        throw ((f.retryLane = s), La(t, s), Be(a, t, s), Jr);
      return (Fc(u) || _u(), yu(t, e, y));
    }
    return Fc(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = f.treeContext),
        (Ht = sn(u.nextSibling)),
        (oe = e),
        (pt = !0),
        (la = null),
        (an = !1),
        t !== null && Kh(e, t),
        (e = Ir(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function fp(t, e, n) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), Js(t.return, e, n));
  }
  function dp(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && au(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function gu(t, e, n, a, s, u) {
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
  function tc(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function ec(t, e, n) {
    var a = e.pendingProps,
      s = a.revealOrder,
      u = a.tail;
    a = a.children;
    var f = ge.current;
    if (e.flags & 128) return (Rl(e, f), null);
    var y = (f & 2) !== 0;
    if (
      (y ? ((f = (f & 1) | 2), (e.flags |= 128)) : (f &= 1),
      Rl(e, f),
      s === 'backwards' && t !== null ? (tc(t), ie(t, e, a, n), tc(t)) : ie(t, e, a, n),
      (a = pt ? El : 0),
      !y && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && fp(t, n, e);
        else if (t.tag === 19) fp(t, n, e);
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
        ((n = dp(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), tc(e)),
          gu(e, !0, s, null, u, a));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && au(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        gu(e, !0, n, null, u, a);
        break;
      case 'together':
        gu(e, !1, null, null, void 0, a);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = dp(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          gu(e, !1, s, n, u, a));
    }
    return e.child;
  }
  function hp(t, e, n) {
    var a = e.pendingProps;
    return (ua(e, e.type, a.value), ie(t, e, a.children, n), e.child);
  }
  function Kn(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (va |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((Ga(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(r(153));
    if (e.child !== null) {
      for (t = e.child, n = Yn(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = Yn(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function nc(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && Ps(t)));
  }
  function sb(t, e, n) {
    switch (e.tag) {
      case 3:
        (He(e, e.stateNode.containerInfo), ua(e, $t, t.memoizedState.cache), Ya());
        break;
      case 27:
      case 5:
        he(e);
        break;
      case 4:
        He(e, e.stateNode.containerInfo);
        break;
      case 10:
        ua(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), Cr(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (ha(e), (e.flags |= 128), null);
          a = Ga(t, e, n, !1);
          var s = e.child.childLanes;
          return a || (n & s) !== 0
            ? cp(t, e, n)
            : (ha(e), (t = Kn(t, e, n)), t !== null ? t.sibling : null);
        }
        ha(e);
        break;
      case 19:
        if (e.flags & 128) return ec(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (a = (n & e.childLanes) !== 0),
          a || (Ga(t, e, n, !1), (a = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (a) return ec(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          Rl(e, ge.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), ip(t, e, n, e.pendingProps));
      case 24:
        ua(e, $t, t.memoizedState.cache);
    }
    return Kn(t, e, n);
  }
  function mp(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) It = !0;
      else {
        if (!nc(t, n) && (e.flags & 128) === 0) return ((It = !1), sb(t, e, n));
        It = (t.flags & 131072) !== 0;
      }
    else ((It = !1), pt && (e.flags & 1048576) !== 0 && Zh(e, El, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = Ka(e.elementType)), (e.type = t), typeof t == 'function'))
            rr(t)
              ? ((a = Fa(t, a)), (e.tag = 1), (e = op(null, e, t, a, n)))
              : ((e.tag = 0), (e = Pr(null, e, t, a, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === Z) {
                ((e.tag = 11), (e = ep(null, e, t, a, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 14), (e = np(null, e, t, a, n)));
                break t;
              } else if (s === Ct) {
                ((e.tag = 10), (e.type = t), (e = hp(null, e, n)));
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
        return ((a = e.type), (s = Fa(a, e.pendingProps)), op(t, e, a, s, n));
      case 3:
        t: {
          if ((He(e, e.stateNode.containerInfo), t === null)) throw Error(r(387));
          a = e.pendingProps;
          var u = e.memoizedState;
          ((s = u.element), Tr(t, e), Ol(e, a, null, n));
          var f = e.memoizedState;
          if (
            ((a = f.cache),
            ua(e, $t, a),
            a !== u.cache && yr(e, [$t], n, !0),
            jl(),
            (a = f.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: a, isDehydrated: !1, cache: f.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = rp(t, e, a, n);
              break t;
            } else if (a !== s) {
              ((s = tn(Error(r(424)), e)), wl(s), (e = rp(t, e, a, n)));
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
                  la = null,
                  an = !0,
                  n = im(e, null, a, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((Ya(), a === s)) {
              e = Kn(t, e, n);
              break t;
            }
            ie(t, e, a, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          _i(t, e),
          t === null
            ? (n = Hy(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : pt || (e.stateNode = vy(e.type, e.pendingProps, $.current, e))
            : (e.memoizedState = Hy(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          he(e),
          t === null &&
            pt &&
            ((a = e.stateNode = Vy(e.type, e.pendingProps, $.current)),
            (oe = e),
            (an = !0),
            (s = Ht),
            Ta(e.type) ? ((Wc = s), (Ht = sn(a.firstChild))) : (Ht = s)),
          ie(t, e, e.pendingProps.children, n),
          _i(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            pt &&
            ((s = a = Ht) &&
              ((a = tS(a, e.type, e.pendingProps, an)),
              a !== null
                ? ((e.stateNode = a), (oe = e), (Ht = sn(a.firstChild)), (an = !1), (s = !0))
                : (s = !1)),
            s || sa(e)),
          he(e),
          (s = e.type),
          (u = e.pendingProps),
          (f = t !== null ? t.memoizedProps : null),
          (a = u.children),
          Xc(s, u) ? (a = null) : f !== null && Xc(s, f) && (e.flags |= 32),
          e.memoizedState !== null && ((s = jr(t, e, Px, null, null, n)), (Wi._currentValue = s)),
          _i(t, e),
          ie(t, e, a, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            pt &&
            ((t = n = Ht) &&
              ((n = eS(n, e.pendingProps, an)),
              n !== null ? ((e.stateNode = n), (oe = e), (Ht = null), (t = !0)) : (t = !1)),
            t || sa(e)),
          null
        );
      case 13:
        return cp(t, e, n);
      case 4:
        return (
          He(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = Ja(e, null, a, n)) : ie(t, e, a, n),
          e.child
        );
      case 11:
        return ep(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((a = e.pendingProps), _i(t, e), ie(t, e, a, n), e.child);
      case 8:
        return (ie(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (ie(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return hp(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (a = e.pendingProps.children),
          Xa(e),
          (s = pe(s)),
          (a = a(s)),
          (e.flags |= 1),
          ie(t, e, a, n),
          e.child
        );
      case 14:
        return np(t, e, e.type, e.pendingProps, n);
      case 15:
        return ap(t, e, e.type, e.pendingProps, n);
      case 19:
        return ec(t, e, n);
      case 31:
        return ib(t, e, n);
      case 22:
        return ip(t, e, n, e.pendingProps);
      case 24:
        return (
          Xa(e),
          (a = pe($t)),
          t === null
            ? ((s = xr()),
              s === null &&
                ((s = Lt),
                (u = gr()),
                (s.pooledCache = u),
                u.refCount++,
                u !== null && (s.pooledCacheLanes |= n),
                (s = u)),
              (e.memoizedState = { parent: a, cache: s }),
              Sr(e),
              ua(e, $t, s))
            : ((t.lanes & n) !== 0 && (Tr(t, e), Ol(e, null, null, n), jl()),
              (s = t.memoizedState),
              (u = e.memoizedState),
              s.parent !== a
                ? ((s = { parent: a, cache: a }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  ua(e, $t, a))
                : ((a = u.cache), ua(e, $t, a), a !== s.cache && yr(e, [$t], n, !0))),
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
            : pt && Ks(e),
          t !== null && t.memoizedProps.name !== a.name ? (e.flags |= 4194816) : _i(t, e),
          ie(t, e, a.children, n),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(r(156, e.tag));
  }
  function kn(t) {
    t.flags |= 4;
  }
  function ac(t, e, n, a, s) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u = n === null ? Xy(e, a) : Xy(e, a) && (a.src !== n.src || a.srcSet !== n.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (Pp()) t.flags |= 8192;
        else throw ((ka = Is), br);
    } else t.flags &= -16777217;
  }
  function pp(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !Qy(e)))
      if (Pp()) t.flags |= 8192;
      else throw ((ka = Is), br);
  }
  function vu(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? Xd() : 536870912), (t.lanes |= e), (Hi |= e)));
  }
  function Bl(t, e) {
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
  function Yt(t) {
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
  function ub(t, e, n) {
    var a = e.pendingProps;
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
          (a = null),
          t !== null && (a = t.memoizedState.cache),
          e.memoizedState.cache !== a && (e.flags |= 2048),
          Xn($t),
          we(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (Ci(e)
              ? kn(e)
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
            ? (kn(e), u !== null ? (Yt(e), pp(e, u)) : (Yt(e), ac(e, s, null, a, n)))
            : u
              ? u !== t.memoizedState
                ? (kn(e), Yt(e), pp(e, u))
                : (Yt(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== a && kn(e), Yt(e), ac(e, s, t, a, n)),
          null
        );
      case 27:
        if ((In(e), (n = $.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && kn(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (Yt(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = Oe.current), Ci(e) ? kh(e) : ((t = Vy(s, a, n)), (e.stateNode = t), kn(e)));
        }
        return (Yt(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((In(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && kn(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (Yt(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = Oe.current), Ci(e))) kh(e);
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
            ((u[me] = e), (u[Re] = a));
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
            t: switch ((xe(u, s, a), s)) {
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
            a && kn(e);
          }
        }
        return (
          Yt(e),
          (e.subtreeFlags &= -33554433),
          ac(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && kn(e);
        else {
          if (typeof a != 'string' && e.stateNode === null) throw Error(r(166));
          if (((t = $.current), Ci(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (a = null), (s = oe), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            ((t[me] = e),
              (t = !!(
                t.nodeValue === n ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                my(t.nodeValue, n)
              )),
              t || sa(e, !0));
          } else ((t = Jl(t).createTextNode(a)), (t[me] = e), (e.stateNode = t));
        }
        return (Yt(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = Ci(e)), n !== null)) {
            if (t === null) {
              if (!a) throw Error(r(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(r(557));
              t[me] = e;
            } else (Ya(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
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
          ((a = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((s = Ci(e)), a !== null && a.dehydrated !== null)) {
            if (t === null) {
              if (!s) throw Error(r(318));
              if (((s = e.memoizedState), (s = s !== null ? s.dehydrated : null), !s))
                throw Error(r(317));
              s[me] = e;
            } else (Ya(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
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
              vu(e, e.updateQueue),
              Yt(e),
              null)
        );
      case 4:
        return (
          we(),
          t === null && Lc(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          Yt(e),
          null
        );
      case 10:
        return (Xn(e.type), Yt(e), null);
      case 19:
        if ((Mr(e), (a = e.memoizedState), a === null)) return (Yt(e), null);
        if (((s = (e.flags & 128) !== 0), (u = a.rendering), u === null))
          if (s) Bl(a, !1);
          else {
            if (Zt !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = au(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      Bl(a, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      vu(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    (Gh(n, t), (n = n.sibling));
                  return (Rl(e, (ge.current & 1) | 2), pt && qn(e, a.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            a.tail !== null &&
              Ye() > ju &&
              ((e.flags |= 128), (s = !0), Bl(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = au(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                vu(e, t),
                Bl(a, !0),
                a.tail === null &&
                  a.tailMode !== 'collapsed' &&
                  a.tailMode !== 'visible' &&
                  !u.alternate &&
                  !pt)
              )
                return (Yt(e), null);
            } else
              2 * Ye() - a.renderingStartTime > ju &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), Bl(a, !1), (e.lanes = 4194304));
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
            (a.renderingStartTime = Ye()),
            (t.sibling = null),
            (u = ge.current),
            (u = s ? (u & 1) | 2 : u & 1),
            a.tailMode === 'visible' || a.tailMode === 'collapsed' || !n || pt
              ? Rl(e, u)
              : ((n = u), Dt(ye, e), Dt(ge, n), Ee === null && (Ee = e)),
            pt && qn(e, a.treeForkCount),
            t
          );
        }
        return (Yt(e), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Nr(),
          (a = e.memoizedState !== null),
          t !== null
            ? (t.memoizedState !== null) !== a && (e.flags |= 8192)
            : a && (e.flags |= 8192),
          a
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
          (a = null),
          e.memoizedState !== null &&
            e.memoizedState.cachePool !== null &&
            (a = e.memoizedState.cachePool.pool),
          a !== n && (e.flags |= 2048),
          t !== null && kt(Za),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          Xn($t),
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
  function ob(t, e) {
    switch ((dr(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          Xn($t),
          we(),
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
          Ya();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((Ze(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(r(340));
          Ya();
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
        return (we(), null);
      case 10:
        return (Xn(e.type), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Nr(),
          t !== null && kt(Za),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (Xn($t), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function yp(t, e) {
    switch ((dr(e), e.tag)) {
      case 3:
        (Xn($t), we());
        break;
      case 26:
      case 27:
      case 5:
        In(e);
        break;
      case 4:
        we();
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
        Xn(e.type);
        break;
      case 22:
      case 23:
        (Ze(e), Nr(), t !== null && kt(Za));
        break;
      case 24:
        Xn($t);
    }
  }
  function Ll(t, e) {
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
      Rt(e, e.return, y);
    }
  }
  function pa(t, e, n) {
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
                C = y;
              try {
                C();
              } catch (R) {
                Rt(s, T, R);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (R) {
      Rt(e, e.return, R);
    }
  }
  function gp(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        sm(e, n);
      } catch (a) {
        Rt(t, t.return, a);
      }
    }
  }
  function vp(t, e, n) {
    ((n.props = Fa(t.type, t.memoizedProps)), (n.state = t.memoizedState));
    try {
      n.componentWillUnmount();
    } catch (a) {
      Rt(t, e, a);
    }
  }
  function Tn(t, e) {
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
              u = Ln(t.memoizedProps, s);
            ((s.ref === null || s.ref.name !== u) && (s.ref = Ay(u)), (a = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var f = new Fe(t);
              (p(t.child, !1, Wb, f, void 0, void 0), (t.stateNode = f));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(a)) : (n.current = a);
      }
    } catch (y) {
      Rt(t, e, y);
    }
  }
  function ve(t, e) {
    var n = t.ref,
      a = t.refCleanup;
    if (n !== null)
      if (typeof a == 'function')
        try {
          a();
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
      for (var n = 0; n < e.length; n++) Oy(t.stateNode, e[n]);
  }
  function xp(t) {
    for (var e = t.return; e !== null && (lc(e) && Oy(t.stateNode, e.stateNode), !ic(e));)
      e = e.return;
  }
  function Hl(t) {
    for (var e = t.return; e !== null && (lc(e) && Ib(t.stateNode, e.stateNode), !ic(e));)
      e = e.return;
  }
  function ic(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function lc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function sc(t) {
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
      Rt(t, t.return, s);
    }
  }
  function uc(t, e, n) {
    try {
      var a = t.stateNode;
      (_b(a, t.type, n, e), (a[Re] = e));
    } catch (s) {
      Rt(t, t.return, s);
    }
  }
  function bp(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && Ta(t.type)) || t.tag === 4
    );
  }
  function oc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || bp(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && Ta(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function rc(t, e, n, a) {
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
            n != null || e.onclick !== null || (e.onclick = xn)),
        xu(t, a),
        (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (xu(t, a), (a = null), Ta(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (rc(t, e, n, a), t = t.sibling; t !== null;) (rc(t, e, n, a), (t = t.sibling));
  }
  function bu(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), xu(t, a), (At = !0));
    else if (
      s !== 4 &&
      (s === 27 && (xu(t, a), (a = null), Ta(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (bu(t, e, n, a), t = t.sibling; t !== null;) (bu(t, e, n, a), (t = t.sibling));
  }
  function Sp(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var a = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (xe(e, a, n), (e[me] = t), (e[Re] = n));
    } catch (u) {
      Rt(t, t.return, u);
    }
  }
  var Su = !1,
    Ke = null;
  function Tp(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Su = !0);
  }
  var En = null;
  function Ep() {
    var t = En;
    return ((En = null), t);
  }
  var _e = 0;
  function Vi(t, e, n, a, s) {
    return ((_e = 0), wp(t.child, e, n, a, s));
  }
  function wp(t, e, n, a, s) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var f = t.stateNode;
        if (a !== null) {
          var y = Kc(f);
          (a.push(y), y.view && (u = !0));
        } else u || (Kc(f).view && (u = !0));
        ((Su = !0), Ey(f, _e === 0 ? e : e + '_' + _e, n), _e++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (wp(t.child, e, n, a, s) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function wn(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? wy(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || wn(t.child, e)),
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
          ((e = Hn(e.default, e.share)),
            e !== 'none' && (Vi(t, n, e, null, !1) || wn(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function cc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        a = t.memoizedProps,
        s = Ln(a, n),
        u = Hn(a.default, n.paired ? a.share : a.enter);
      u !== 'none'
        ? Vi(t, s, u, null, !1)
          ? (Tu(t), n.paired || e || Xi(t, a.onEnter))
          : wn(t.child, !1)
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
                a = n.name;
              if (a != null && a !== 'auto') {
                var s = e.get(a);
                if (s !== void 0) {
                  var u = Hn(n.default, n.share);
                  if (
                    (u !== 'none' &&
                      (Vi(t, a, u, null, !1)
                        ? ((u = t.stateNode), (s.paired = u), (u.paired = s), Xi(t, n.onShare))
                        : wn(t.child, !1)),
                    e.delete(a),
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
        n = Ln(e, t.stateNode),
        a = Ke !== null ? Ke.get(n) : void 0,
        s = Hn(e.default, a !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (Vi(t, n, s, null, !1)
          ? a !== void 0
            ? ((s = t.stateNode), (a.paired = s), (s.paired = a), Ke.delete(n), Xi(t, e.onShare))
            : Xi(t, e.onExit)
          : wn(t.child, !1)),
        Ke !== null && fc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (dc(t), (t = t.sibling));
    else Ke !== null && fc(t);
  }
  function Ap(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = Ln(e, t.stateNode);
        ((e = Hn(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && Vi(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && Ap(t);
      t = t.sibling;
    }
  }
  function hc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), wn(t.child, !1));
          }
          hc(t);
        }
        t = t.sibling;
      }
  }
  function Eu(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), wn(t.child, !1), hc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Eu(t), (t = t.sibling));
    else hc(t);
  }
  function Np(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? wn(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && Np(t),
        (t = t.sibling));
  }
  function mc(t, e, n, a, s, u, f) {
    for (var y = !1; e !== null;) {
      if (e.tag === 5) {
        var T = e.stateNode;
        if (u !== null && _e < u.length) {
          var C = u[_e],
            R = Kc(T);
          (C.view || R.view) && (y = !0);
          var B;
          if ((B = (t.flags & 4) === 0))
            if (R.clip) B = !0;
            else {
              B = C.rect;
              var A = R.rect;
              B = B.y !== A.y || B.x !== A.x || B.height !== A.height || B.width !== A.width;
            }
          (B && (t.flags |= 4),
            R.abs
              ? (R = !C.abs)
              : ((C = C.rect), (R = R.rect), (R = C.height !== R.height || C.width !== R.width)),
            R && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && Ey(T, _e === 0 ? n : n + '_' + _e, s),
          (y && (t.flags & 4) !== 0) ||
            (En === null && (En = []), En.push(T, _e === 0 ? a : a + '_' + _e, e.memoizedProps)),
          _e++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && f
            ? (t.flags |= e.flags & 32)
            : mc(t, e.child, n, a, s, u, f) && (y = !0));
      e = e.sibling;
    }
    return y;
  }
  function Cp(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          a = t.stateNode,
          s = Ln(n, a),
          u = Hn(n.default, n.update),
          f;
        ((f = t.memoizedState), (t.memoizedState = null), (a = t));
        var y = t.child;
        ((_e = 0), (s = mc(a, y, s, s, u, f, !1)), (t.flags & 4) !== 0 && s && Xi(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && Cp(t);
      t = t.sibling;
    }
  }
  var re = !1,
    Mt = !1,
    An = !1,
    pc = !1,
    Mp = typeof WeakSet == 'function' ? WeakSet : Set,
    ce = null,
    Nn = !1,
    Yl = !1,
    wu = !1,
    yc = !1;
  function rb(t, e, n) {
    if (((t = t.containerInfo), (qc = Ii), (t = Rh(t)), nr(t))) {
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
              C = -1,
              R = 0,
              B = 0,
              A = t,
              O = null;
            e: for (;;) {
              for (
                var K;
                A !== a || (u !== 0 && A.nodeType !== 3) || (T = y + u),
                  A !== f || (s !== 0 && A.nodeType !== 3) || (C = y + s),
                  A.nodeType === 3 && (y += A.nodeValue.length),
                  (K = A.firstChild) !== null;
              )
                ((O = A), (A = K));
              for (;;) {
                if (A === t) break e;
                if (
                  (O === a && ++R === u && (T = y),
                  O === f && ++B === s && (C = y),
                  (K = A.nextSibling) !== null)
                )
                  break;
                ((A = O), (O = A.parentNode));
              }
              A = K;
            }
            a = T === -1 || C === -1 ? null : { start: T, end: C };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      Gc = { focusedElem: t, selectionRange: a },
        Ii = !1,
        n = (n & 335544064) === n,
        ce = e,
        e = n ? 9270 : 1024;
      ce !== null;
    ) {
      if (((t = ce), n && ((a = t.deletions), a !== null)))
        for (u = 0; u < a.length; u++) n && dc(a[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && Tp(t), Au(n));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && n && dc(a), Au(n));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (n && Tp(t), Au(n));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (ce = a))
            : (n && Ap(t), Au(n)));
      }
    }
    Ke = null;
  }
  function Au(t) {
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
              var f = Fa(e.type, s);
              ((n = u.getSnapshotBeforeUpdate(f, a)), (u.__reactInternalSnapshotBeforeUpdate = n));
            } catch (y) {
              Rt(e, e.return, y);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (n = a.nodeType), n === 9)) Pc(a);
            else if (n === 1)
              switch (a.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  Pc(a);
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
            ((n = Ln(a.memoizedProps, a.stateNode)),
            (s = e.memoizedProps),
            (s = Hn(s.default, s.update)),
            s !== 'none' && Vi(a, n, s, (a.memoizedState = []), !0));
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
  function Dp(t, e, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (Cn(t, n), a & 4 && Ll(5, n));
        break;
      case 1:
        if ((Cn(t, n), a & 4))
          if (((t = n.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (f) {
              Rt(n, n.return, f);
            }
          else {
            var s = Fa(n.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(s, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (f) {
              Rt(n, n.return, f);
            }
          }
        (a & 64 && gp(n), a & 512 && Tn(n, n.return));
        break;
      case 3:
        if ((Cn(t, n), a & 64 && ((t = n.updateQueue), t !== null))) {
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
            sm(t, e);
          } catch (f) {
            Rt(n, n.return, f);
          }
        }
        break;
      case 27:
        e === null && a & 4 && Sp(n);
      case 26:
      case 5:
        (Cn(t, n), e === null && a & 4 && sc(n), a & 512 && Tn(n, n.return));
        break;
      case 12:
        Cn(t, n);
        break;
      case 31:
        (Cn(t, n), a & 4 && zp(t, n));
        break;
      case 13:
        (Cn(t, n),
          a & 4 && _p(t, n),
          a & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = Sb.bind(null, n)), nS(t, n)))));
        break;
      case 22:
        if (((a = n.memoizedState !== null || re), !a)) {
          var u = (e !== null && e.memoizedState !== null) || Mt;
          ((e = re),
            (s = Mt),
            (re = a),
            (Mt = u) && !s
              ? ((a = 2), (n.subtreeFlags & 8772) !== 0 && (a |= 1), hn(t, n, a))
              : Cn(t, n),
            (re = e),
            (Mt = s));
        }
        break;
      case 30:
        (Cn(t, n), a & 512 && Tn(n, n.return));
        break;
      case 7:
        a & 512 && Tn(n, n.return);
      default:
        Cn(t, n);
    }
  }
  function gc(t, e) {
    for (t = t.child; t !== null;) (jp(t, e), (t = t.sibling));
  }
  function jp(t, e) {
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
          e ? Ty(y, !0) : Ty(t.stateNode, !1);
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
            a = e;
          switch (n.tag) {
            case 4:
              jp(n, a);
              break t;
            case 22:
              n.memoizedState === null && vc(n, a);
              break t;
            default:
              vc(n, a);
          }
        }
        t = t.sibling;
      }
  }
  function Op(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), Op(e)),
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
    for (n = n.child; n !== null;) (Rp(t, e, n), (n = n.sibling));
  }
  function Rp(t, e, n) {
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
        var a = Gt,
          s = Ve;
        (Ta(n.type) && ((Gt = n.stateNode), (Ve = !1)),
          fn(t, e, n),
          Uy(n.stateNode, n.type, n.memoizedProps),
          (Gt = a),
          (Ve = s));
        break;
      case 5:
        (Mt || ve(n, e), Hl(n));
      case 6:
        if (
          (n.tag === 6 && Hl(n),
          (a = Gt),
          (s = Ve),
          (Gt = null),
          fn(t, e, n),
          (Gt = a),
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
              Sy(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              tl(t))
            : Sy(Gt, n.stateNode));
        break;
      case 4:
        ((a = Gt),
          (s = Ve),
          (Gt = n.stateNode.containerInfo),
          (Ve = !0),
          fn(t, e, n),
          (Gt = a),
          (Ve = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (pa(2, n, e), Mt || pa(4, n, e), fn(t, e, n));
        break;
      case 1:
        (Mt ||
          (ve(n, e), (a = n.stateNode), typeof a.componentWillUnmount == 'function' && vp(n, e, a)),
          fn(t, e, n));
        break;
      case 21:
        fn(t, e, n);
        break;
      case 22:
        ((Mt = (a = Mt) || n.memoizedState !== null), fn(t, e, n), (Mt = a));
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
  function zp(t, e) {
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
  function _p(t, e) {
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
  function cb(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new Mp()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new Mp()),
          e
        );
      default:
        throw Error(r(435, t.tag));
    }
  }
  function Nu(t, e) {
    var n = cb(t);
    e.forEach(function (a) {
      if (!n.has(a)) {
        n.add(a);
        var s = Tb.bind(null, t, a);
        a.then(s, s);
      }
    });
  }
  function Ce(t, e, n) {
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
              if (Ta(T.type)) {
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
        (Rp(f, y, u),
          (Gt = null),
          (Ve = !1),
          (f = u.alternate),
          f !== null && (f.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (Vp(e, t, n), (e = e.sibling));
  }
  var dn = null;
  function Vp(t, e, n) {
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
        (Ce(e, t, n), Me(t), s & 4 && (pa(3, t, t.return), Ll(3, t), pa(5, t, t.return)));
        break;
      case 1:
        (Ce(e, t, n),
          Me(t),
          s & 512 && (Mt || a === null || ve(a, a.return)),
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
        if (((u = dn), Ce(e, t, n), Me(t), s & 512 && (Mt || a === null || ve(a, a.return)), s & 4))
          if (((s = a !== null ? a.memoizedState : null), (n = t.memoizedState), a === null))
            if (n === null)
              if (t.stateNode === null)
                if (re) t.stateNode = vy(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = u.ownerDocument || u));
                    e: switch (e) {
                      case 'title':
                        ((a = s.getElementsByTagName('title')[0]),
                          (!a ||
                            a[dl] ||
                            a[me] ||
                            a.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            a.hasAttribute('itemprop')) &&
                            ((a = s.createElement(e)),
                            s.head.insertBefore(a, s.querySelector('head > title'))),
                          xe(a, e, n),
                          (a[me] = t),
                          ue(a),
                          (e = a));
                        break t;
                      case 'link':
                        if ((u = Gy('link', 'href', s).get(e + (n.href || '')))) {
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
                        ((a = s.createElement(e)), xe(a, e, n), s.head.appendChild(a));
                        break;
                      case 'meta':
                        if ((u = Gy('meta', 'content', s).get(e + (n.content || '')))) {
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
                        ((a = s.createElement(e)), xe(a, e, n), s.head.appendChild(a));
                        break;
                      default:
                        throw Error(r(468, e));
                    }
                    ((a[me] = t), ue(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else re || nf(u, t.type, t.stateNode);
            else t.stateNode = qy(u, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = a.stateNode), e === null || Mt || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? re || nf(u, t.type, t.stateNode) : qy(u, n, t.memoizedProps))
              : n === null && t.stateNode !== null && uc(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (Ce(e, t, n),
          Me(t),
          s & 512 && (Mt || a === null || ve(a, a.return)),
          a !== null && s & 4 && uc(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((u = An),
          (An = !1),
          Ce(e, t, n),
          (An = u),
          Me(t),
          s & 512 && (Mt || a === null || ve(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (gi(e, ''), (At = !0));
          } catch (R) {
            Rt(t, t.return, R);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), uc(t, e, a !== null ? a.memoizedProps : e)),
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
          s & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            tl(e.containerInfo);
          } catch (R) {
            Rt(t, t.return, R);
          }
        (pc && ((pc = !1), Up(t)), (At = !1));
        break;
      case 4:
        ((s = An),
          (An = re),
          (a = nh()),
          (u = dn),
          (dn = Pl(t.stateNode.containerInfo)),
          Ce(e, t, n),
          Me(t),
          (dn = u),
          At && Yl && (wu = !0),
          (At = a),
          (An = s));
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
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (Du = Ye()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Nu(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null), (f = a !== null && a.memoizedState !== null));
        var y = re,
          T = Mt,
          C = An;
        ((re = y || u),
          (An = C || u),
          (Mt = T || f),
          Ce(e, t, n),
          (Mt = T),
          (An = C),
          (re = y),
          Me(t),
          s & 8192 &&
            ((e = t.stateNode),
            (e._visibility = u ? e._visibility & -2 : e._visibility | 1),
            !u ||
              a === null ||
              f ||
              re ||
              Mt ||
              ((e = f || Mt),
              (n = re),
              (a = Mt),
              (re = u || re),
              (Mt = e),
              ya(t, 2),
              (re = n),
              (Mt = a)),
            (!u && An) || gc(t, u)),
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
        (s & 512 && (Mt || a === null || ve(a, a.return)),
          (s = nh()),
          (u = Yl),
          (f = (n & 335544064) === n),
          (y = t.memoizedProps),
          (Yl = f && Hn(y.default, y.update) !== 'none'),
          Ce(e, t, n),
          Me(t),
          f && a !== null && At && (t.flags |= 4),
          (Yl = u),
          (At = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (Mt || a === null || ve(a, a.return)),
          a && a.stateNode !== null && (a.stateNode._fragmentFiber = t));
      default:
        (Ce(e, t, n), Me(t));
    }
  }
  function Me(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var n, a = t.return; a !== null;) {
          if (bp(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = t.return; s !== null;) {
          if (lc(s)) {
            var u = s.stateNode;
            a === null ? (a = [u]) : a.push(u);
          }
          if (ic(s)) break;
          s = s.return;
        }
        var f = a;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var y = n.stateNode,
              T = oc(t);
            bu(t, T, y, f);
            break;
          case 5:
            var C = n.stateNode;
            n.flags & 32 && (gi(C, ''), (n.flags &= -33));
            var R = oc(t);
            bu(t, R, C, f);
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo,
              A = oc(t);
            rc(t, A, B, f);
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
  function Up(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (Up(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (Ii = !0), e.reset(), (Ii = !1)),
          (t = t.sibling));
      }
  }
  function Ui(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (Bp(e, t), (e = e.sibling));
    else Cp(e);
  }
  function Bp(t, e) {
    var n = t.alternate;
    if (n === null) cc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((yc = Nn = !1), Ep(), Ui(e, t), !Nn && !wu)) {
            if (((t = En), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                n = t[a];
                var s = t[a + 1];
                (wy(n, t[a + 2]),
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
          Ui(e, t);
          break;
        case 4:
          ((a = Nn), (Nn = !1), Ui(e, t), Nn && (wu = !0), (Nn = a));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? cc(t, !1) : Ui(e, t));
          break;
        case 30:
          ((a = Nn), (s = Ep()), (Nn = !1), Ui(e, t), Nn && (t.flags |= 4));
          var u = t.memoizedProps,
            f = t.stateNode;
          ((e = Ln(u, f)), (f = Ln(n.memoizedProps, f)));
          var y = Hn(u.default, u.update);
          (y === 'none'
            ? (e = !1)
            : ((u = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (_e = 0),
              (e = mc(t, n, e, f, y, u, !0)),
              _e !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (Xi(t, t.memoizedProps.onUpdate), (En = s))
              : s !== null && (s.push.apply(s, En), (En = s)),
            (Nn = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          Ui(e, t);
      }
  }
  function Cn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (Dp(t, e.alternate, e), (e = e.sibling));
  }
  function ya(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        a = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (pa(4, n, n.return), ya(n, a));
          break;
        case 1:
          ve(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && vp(n, n.return, s), ya(n, a));
          break;
        case 27:
          (a & 2) !== 0 && Uy(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (ve(n, n.return), (n.tag !== 5 && n.tag !== 27) || Hl(n), ya(n, a));
          break;
        case 6:
          Hl(n);
          break;
        case 26:
          (ve(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || Mt || s.parentNode.removeChild(s),
            ya(n, a));
          break;
        case 22:
          n.memoizedState === null && ya(n, a);
          break;
        case 30:
          (ve(n, n.return), ya(n, a));
          break;
        case 7:
          ve(n, n.return);
        default:
          ya(n, a);
      }
      t = t.sibling;
    }
  }
  function hn(t, e, n) {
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
          (hn(s, u, n), Ll(4, u));
          break;
        case 1:
          if ((hn(s, u, n), (a = u), (s = a.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (R) {
              Rt(a, a.return, R);
            }
          if (((a = u), (s = a.updateQueue), s !== null)) {
            var T = a.stateNode;
            try {
              var C = s.shared.hiddenCallbacks;
              if (C !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < C.length; s++) lm(C[s], T);
            } catch (R) {
              Rt(a, a.return, R);
            }
          }
          (y && f & 64 && gp(u), Tn(u, u.return));
          break;
        case 27:
          (n & 2) !== 0 && Sp(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || xp(u),
            hn(s, u, n),
            y && a === null && f & 4 && sc(u),
            Tn(u, u.return));
          break;
        case 6:
          xp(u);
          break;
        case 26:
          ((T = u.stateNode),
            u.memoizedState !== null || T === null || re || nf(Pl(T.ownerDocument), u.type, T),
            hn(s, u, n),
            y && a === null && f & 4 && sc(u),
            Tn(u, u.return));
          break;
        case 12:
          hn(s, u, n);
          break;
        case 31:
          (hn(s, u, n), y && f & 4 && zp(s, u));
          break;
        case 13:
          (hn(s, u, n), y && f & 4 && _p(s, u));
          break;
        case 22:
          (u.memoizedState === null && hn(s, u, n), Tn(u, u.return));
          break;
        case 30:
          (hn(s, u, n), Tn(u, u.return));
          break;
        case 7:
          Tn(u, u.return);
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
  function ln(t, e, n, a) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (Lp(t, e, n, a), (e = e.sibling));
    else s && Np(e);
  }
  function Lp(t, e, n, a) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && Eu(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (ln(t, e, n, a), u & 2048 && Ll(9, e));
        break;
      case 1:
        ln(t, e, n, a);
        break;
      case 3:
        (ln(t, e, n, a),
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
          (ln(t, e, n, a), (u = e.stateNode));
          try {
            var f = e.memoizedProps,
              y = f.id,
              T = f.onPostCommit;
            typeof T == 'function' &&
              T(y, e.alternate === null ? 'mount' : 'update', u.passiveEffectDuration, -0);
          } catch (C) {
            Rt(e, e.return, C);
          }
        } else ln(t, e, n, a);
        break;
      case 31:
        ln(t, e, n, a);
        break;
      case 13:
        ln(t, e, n, a);
        break;
      case 23:
        break;
      case 22:
        ((f = e.stateNode),
          (y = e.alternate),
          e.memoizedState !== null
            ? (s && y !== null && y.memoizedState === null && Eu(y),
              f._visibility & 2 ? ln(t, e, n, a) : ql(t, e))
            : (s && y !== null && y.memoizedState !== null && Eu(e),
              f._visibility & 2
                ? ln(t, e, n, a)
                : ((f._visibility |= 2), Bi(t, e, n, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && xc(y, e));
        break;
      case 24:
        (ln(t, e, n, a), u & 2048 && bc(e.alternate, e));
        break;
      case 30:
        (s && ((u = e.alternate), u !== null && (wn(u.child, !0), wn(e.child, !0))),
          ln(t, e, n, a));
        break;
      default:
        ln(t, e, n, a);
    }
  }
  function Bi(t, e, n, a, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var u = t,
        f = e,
        y = n,
        T = a,
        C = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          (Bi(u, f, y, T, s), Ll(8, f));
          break;
        case 23:
          break;
        case 22:
          var R = f.stateNode;
          (f.memoizedState !== null
            ? R._visibility & 2
              ? Bi(u, f, y, T, s)
              : ql(u, f)
            : ((R._visibility |= 2), Bi(u, f, y, T, s)),
            s && C & 2048 && xc(f.alternate, f));
          break;
        case 24:
          (Bi(u, f, y, T, s), s && C & 2048 && bc(f.alternate, f));
          break;
        default:
          Bi(u, f, y, T, s);
      }
      e = e.sibling;
    }
  }
  function ql(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          a = e,
          s = a.flags;
        switch (a.tag) {
          case 22:
            (ql(n, a), s & 2048 && xc(a.alternate, a));
            break;
          case 24:
            (ql(n, a), s & 2048 && bc(a.alternate, a));
            break;
          default:
            ql(n, a);
        }
        e = e.sibling;
      }
  }
  var $a = 8192;
  function Wa(t, e, n) {
    if (t.subtreeFlags & $a) for (t = t.child; t !== null;) (Hp(t, e, n), (t = t.sibling));
  }
  function Hp(t, e, n) {
    switch (t.tag) {
      case 26:
        (Wa(t, e, n),
          t.flags & $a &&
            (t.memoizedState !== null
              ? yS(n, dn, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && Ky(n, t))));
        break;
      case 5:
        (Wa(t, e, n), t.flags & $a && ((t = t.stateNode), (e & 335544128) === e && Ky(n, t)));
        break;
      case 3:
      case 4:
        var a = dn;
        ((dn = Pl(t.stateNode.containerInfo)), Wa(t, e, n), (dn = a));
        break;
      case 22:
        t.memoizedState === null &&
          ((a = t.alternate),
          a !== null && a.memoizedState !== null
            ? ((a = $a), ($a = 16777216), Wa(t, e, n), ($a = a))
            : Wa(t, e, n));
        break;
      case 30:
        if ((t.flags & $a) !== 0 && ((a = t.memoizedProps.name), a != null && a !== 'auto')) {
          var s = t.stateNode;
          ((s.paired = null), Ke === null && (Ke = new Map()), Ke.set(a, s));
        }
        Wa(t, e, n);
        break;
      default:
        Wa(t, e, n);
    }
  }
  function Yp(t) {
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
          var a = e[n];
          ((ce = a), Gp(a, t));
        }
      Yp(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (qp(t), (t = t.sibling));
  }
  function qp(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Gl(t), t.flags & 2048 && pa(9, t, t.return));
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
          var a = e[n];
          ((ce = a), Gp(a, t));
        }
      Yp(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (pa(8, e, e.return), Cu(e));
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
  function Gp(t, e) {
    for (; ce !== null;) {
      var n = ce;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          pa(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var a = n.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          Al(n.memoizedState.cache);
      }
      if (((a = n.child), a !== null)) ((a.return = n), (ce = a));
      else
        t: for (n = t; ce !== null;) {
          a = ce;
          var s = a.sibling,
            u = a.return;
          if ((Op(a), a === n)) {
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
  var fb = {
      getCacheForType: function (t) {
        var e = pe($t),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return pe($t).controller.signal;
      },
    },
    db = typeof WeakMap == 'function' ? WeakMap : Map,
    Nt = 0,
    Lt = null,
    vt = null,
    St = 0,
    Ot = 0,
    ke = null,
    ga = !1,
    Li = !1,
    Sc = !1,
    Jn = 0,
    Zt = 0,
    va = 0,
    Ia = 0,
    Mu = 0,
    Je = 0,
    Hi = 0,
    Xl = null,
    Ue = null,
    Tc = !1,
    Du = 0,
    Xp = 0,
    ju = 1 / 0,
    Ou = null,
    xa = null,
    Xt = 0,
    mn = null,
    ti = null,
    Mn = 0,
    Ec = 0,
    wc = null,
    Qp = null,
    Yi = null,
    qi = null,
    Gi = null,
    Ql = 0,
    Ru = null;
  function Pe() {
    return (Nt & 2) !== 0 && St !== 0 ? St & -St : tt.T !== null ? _c() : kd();
  }
  function Zp() {
    if (Je === 0)
      if ((St & 536870912) === 0 || pt) {
        var t = Ns;
        ((Ns <<= 1), (Ns & 3932160) === 0 && (Ns = 262144), (Je = t));
      } else Je = 536870912;
    return ((t = ye.current), t !== null && (t.flags |= 32), Je);
  }
  function Xi(t, e) {
    if (e != null) {
      var n = t.stateNode,
        a = n.ref;
      (a === null && (a = n.ref = Ay(Ln(t.memoizedProps, n))),
        qi === null && (qi = []),
        qi.push(e.bind(null, a)));
    }
  }
  function Be(t, e, n) {
    (((t === Lt && (Ot === 2 || Ot === 9)) || t.cancelPendingCommit !== null) &&
      (Qi(t, 0), ba(t, St, Je, !1)),
      fl(t, n),
      ((Nt & 2) === 0 || t !== Lt) &&
        (t === Lt && ((Nt & 2) === 0 && (Ia |= n), Zt === 4 && ba(t, St, Je, !1)), Dn(t)));
  }
  function Kp(t, e, n) {
    if ((Nt & 6) !== 0) throw Error(r(327));
    var a = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || cl(t, e),
      s = a ? pb(t, e) : Nc(t, e, !0),
      u = a;
    do {
      if (s === 0) {
        Li && !a && ba(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), u && !hb(n))) {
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
              if ((T && (Qi(y, f).flags |= 256), (f = Nc(y, f, !1)), f !== 2 && f !== 6)) {
                if (Sc && !T) {
                  ((y.errorRecoveryDisabledLanes |= u), (Ia |= u), (s = 4));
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
          (Qi(t, 0), ba(t, e, 0, !0));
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
              ba(a, e, Je, !ga);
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
            if ((ba(a, e, Je, !ga), Ms(a, 0, !0) !== 0)) break t;
            ((Mn = e),
              (a.timeoutHandle = Zc(
                kp.bind(null, a, n, Ue, Ou, Tc, e, Je, Ia, Hi, ga, u, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          kp(a, n, Ue, Ou, Tc, e, Je, Ia, Hi, ga, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    Dn(t);
  }
  function kp(t, e, n, a, s, u, f, y, T, C, R, B, A, O) {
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
          unsuspend: xn,
        }),
        (Ke = null),
        Hp(e, u, B),
        W &&
          ((K = B),
          (W = t.containerInfo),
          (W = (W.nodeType === 9 ? W : W.ownerDocument).__reactViewTransition),
          W != null &&
            (K.count++,
            (K.waitingForViewTransition = !0),
            (K = Wl.bind(K)),
            W.finished.then(K, K))),
        (K = (u & 62914560) === u ? Du - Ye() : (u & 4194048) === u ? Xp - Ye() : 0),
        (K = gS(B, K)),
        K !== null))
    ) {
      ((Mn = u),
        (t.cancelPendingCommit = K(ey.bind(null, t, e, u, n, a, s, f, y, T, C, R, B, null, A, O))),
        ba(t, u, f, !C));
      return;
    }
    ey(t, e, u, n, a, s, f, y, T, C, R, B);
  }
  function hb(t) {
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
  function ba(t, e, n, a) {
    ((e = Gd(t, e)),
      (e &= ~Mu),
      (e &= ~Ia),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      a && (t.warmLanes |= e),
      (a = t.expirationTimes));
    for (var s = e; 0 < s;) {
      var u = 31 - Ge(s),
        f = 1 << u;
      ((a[u] = -1), (s &= ~f));
    }
    n !== 0 && Qd(t, n, e);
  }
  function zu() {
    return (Nt & 6) === 0 ? (Zl(0), !1) : !0;
  }
  function Ac() {
    if (vt !== null) {
      if (Ot === 0) var t = vt.return;
      else ((t = vt), (Gn = qa = null), zr(t), (ji = null), (Ml = 0), (t = vt));
      for (; t !== null;) (yp(t.alternate, t), (t = t.return));
      vt = null;
    }
  }
  function Qi(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), Bb(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (Mn = 0),
      Ac(),
      (Lt = t),
      (vt = n = Yn(t.current, null)),
      (St = e),
      (Ot = 0),
      (ke = null),
      (ga = !1),
      (Li = cl(t, e)),
      (Sc = !1),
      (Hi = Je = Mu = Ia = va = Zt = 0),
      (Ue = Xl = null),
      (Tc = !1),
      (Jn = Gd(t, e)),
      qs(),
      n
    );
  }
  function Jp(t, e) {
    ((ft = null),
      (tt.H = du),
      e === Di || e === Ws
        ? ((e = em()), (Ot = 3))
        : e === br
          ? ((e = em()), (Ot = 4))
          : (Ot =
              e === Jr
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      (ke = e),
      vt === null && ((Zt = 1), hu(t, tn(e, t.current))));
  }
  function Pp() {
    var t = ye.current;
    return t === null
      ? !0
      : (St & 4194048) === St
        ? Ee === null
        : (St & 62914560) === St || (St & 536870912) !== 0
          ? t === Ee
          : !1;
  }
  function Fp() {
    var t = tt.H;
    return ((tt.H = du), t === null ? du : t);
  }
  function $p() {
    var t = tt.A;
    return ((tt.A = fb), t);
  }
  function _u() {
    ((Zt = 4),
      ga || ((St & 4194048) !== St && ye.current !== null) || (Li = !0),
      ((va & 134217727) === 0 && (Ia & 134217727) === 0) || Lt === null || ba(Lt, St, Je, !1));
  }
  function Nc(t, e, n) {
    var a = Nt;
    Nt |= 2;
    var s = Fp(),
      u = $p();
    ((Lt !== t || St !== e) && ((Ou = null), Qi(t, e)), (e = !1));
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
              var C = Ot;
              if (((Ot = 0), (ke = null), Zi(t, y, T, C), n && Li)) {
                f = 0;
                break t;
              }
              break;
            default:
              ((C = Ot), (Ot = 0), (ke = null), Zi(t, y, T, C));
          }
        }
        (mb(), (f = Zt));
        break;
      } catch (R) {
        Jp(t, R);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Gn = qa = null),
      (Nt = a),
      (tt.H = s),
      (tt.A = u),
      vt === null && ((Lt = null), (St = 0), qs()),
      f
    );
  }
  function mb() {
    for (; vt !== null;) Wp(vt);
  }
  function pb(t, e) {
    var n = Nt;
    Nt |= 2;
    var a = Fp(),
      s = $p();
    Lt !== t || St !== e ? ((Ou = null), (ju = Ye() + 500), Qi(t, e)) : (Li = cl(t, e));
    t: do
      try {
        if (Ot !== 0 && vt !== null) {
          e = vt;
          var u = ke;
          e: switch (Ot) {
            case 1:
              ((Ot = 0), (ke = null), Zi(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (Ih(u)) {
                ((Ot = 0), (ke = null), Ip(e));
                break;
              }
              ((e = function () {
                ((Ot !== 2 && Ot !== 9) || Lt !== t || (Ot = 7), Dn(t));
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
              Ih(u) ? ((Ot = 0), (ke = null), Ip(e)) : ((Ot = 0), (ke = null), Zi(t, e, u, 7));
              break;
            case 5:
              var f = null;
              switch (vt.tag) {
                case 26:
                  f = vt.memoizedState;
                case 5:
                case 27:
                  var y = vt;
                  if (f ? Qy(f) : y.stateNode.complete) {
                    ((Ot = 0), (ke = null));
                    var T = y.sibling;
                    if (T !== null) vt = T;
                    else {
                      var C = y.return;
                      C !== null ? ((vt = C), Vu(C)) : (vt = null);
                    }
                    break e;
                  }
              }
              ((Ot = 0), (ke = null), Zi(t, e, u, 5));
              break;
            case 6:
              ((Ot = 0), (ke = null), Zi(t, e, u, 6));
              break;
            case 8:
              (Ac(), (Zt = 6));
              break t;
            default:
              throw Error(r(462));
          }
        }
        yb();
        break;
      } catch (R) {
        Jp(t, R);
      }
    while (!0);
    return (
      (Gn = qa = null),
      (tt.H = a),
      (tt.A = s),
      (Nt = n),
      vt !== null ? 0 : ((Lt = null), (St = 0), qs(), Zt)
    );
  }
  function yb() {
    for (; vt !== null && !z1();) Wp(vt);
  }
  function Wp(t) {
    var e = mp(t.alternate, t, Jn);
    ((t.memoizedProps = t.pendingProps), e === null ? Vu(t) : (vt = e));
  }
  function Ip(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = up(n, e, e.pendingProps, e.type, void 0, St);
        break;
      case 11:
        e = up(n, e, e.pendingProps, e.type.render, e.ref, St);
        break;
      case 5:
        zr(e);
        var a = e;
        a === oe &&
          (pt
            ? (ks(a), a.tag === 5 && a.stateNode != null && (Ht = a.stateNode))
            : (ks(a), (pt = !0)));
      default:
        (yp(n, e), (e = vt = Gh(e, Jn)), (e = mp(n, e, Jn)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? Vu(t) : (vt = e));
  }
  function Zi(t, e, n, a) {
    ((Gn = qa = null), zr(e), (ji = null), (Ml = 0));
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
      ? (pt || a === 1
          ? (t = !0)
          : Li || (St & 536870912) !== 0
            ? (t = !1)
            : ((ga = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = ye.current), a !== null && a.tag === 13 && (a.flags |= 16384))),
        ty(e, t))
      : Vu(e);
  }
  function Vu(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        ty(e, ga);
        return;
      }
      t = e.return;
      var n = ub(e.alternate, e, Jn);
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
  function ty(t, e) {
    do {
      var n = ob(t.alternate, t);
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
  function ey(t, e, n, a, s, u, f, y, T, C, R, B) {
    t.cancelPendingCommit = null;
    do Uu();
    while (Xt !== 0);
    if ((Nt & 6) !== 0) throw Error(r(327));
    if (e !== null) {
      if (e === t.current) throw Error(r(177));
      (t === Lt && ((vt = Lt = null), (St = 0)),
        (ti = e),
        (mn = t),
        (Mn = n),
        (wc = s),
        (Qp = a),
        gb(t, e, n, f, y, T, B));
    }
  }
  function gb(t, e, n, a, s, u, f) {
    var y = e.lanes | e.childLanes;
    if (
      ((Ec = y),
      (y |= ur),
      X1(t, n, y, a, s, u),
      (qi = null),
      (n & 335544064) === n ? ((Gi = Zx(t)), (a = 10262)) : ((Gi = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          Eb(ws, function () {
            return (jc(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (Su = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = tt.T), (tt.T = null), (s = ut.p), (ut.p = 2), (u = Nt), (Nt |= 4));
      try {
        rb(t, e, n);
      } finally {
        ((Nt = u), (ut.p = s), (tt.T = a));
      }
    }
    ((Xt = 1), Su ? (Yi = Xb(f, t.containerInfo, Gi, Cc, Mc, xb, Dc, jc, vb)) : (Cc(), Mc(), Dc()));
  }
  function vb(t) {
    if (Xt !== 0) {
      var e = mn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function xb() {
    Xt === 3 && ((Xt = 0), Bp(ti, mn), (Xt = 4));
  }
  function Cc() {
    if (Xt === 1) {
      Xt = 0;
      var t = mn,
        e = ti,
        n = Mn,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = tt.T), (tt.T = null));
        var s = ut.p;
        ut.p = 2;
        var u = Nt;
        Nt |= 4;
        try {
          ((Yl = wu = !1), Vp(e, t, n), (n = Gc));
          var f = Rh(t.containerInfo),
            y = n.focusedElem,
            T = n.selectionRange;
          if (f !== y && y && y.ownerDocument && Oh(y.ownerDocument.documentElement, y)) {
            if (T !== null && nr(y)) {
              var C = T.start,
                R = T.end;
              if ((R === void 0 && (R = C), 'selectionStart' in y))
                ((y.selectionStart = C), (y.selectionEnd = Math.min(R, y.value.length)));
              else {
                var B = y.ownerDocument || document,
                  A = (B && B.defaultView) || window;
                if (A.getSelection) {
                  var O = A.getSelection(),
                    K = y.textContent.length,
                    W = Math.min(T.start, K),
                    dt = T.end === void 0 ? W : Math.min(T.end, K);
                  !O.extend && W > dt && ((f = dt), (dt = W), (W = f));
                  var N = jh(y, W),
                    E = jh(y, dt);
                  if (
                    N &&
                    E &&
                    (O.rangeCount !== 1 ||
                      O.anchorNode !== N.node ||
                      O.anchorOffset !== N.offset ||
                      O.focusNode !== E.node ||
                      O.focusOffset !== E.offset)
                  ) {
                    var j = B.createRange();
                    (j.setStart(N.node, N.offset),
                      O.removeAllRanges(),
                      W > dt
                        ? (O.addRange(j), O.extend(E.node, E.offset))
                        : (j.setEnd(E.node, E.offset), O.addRange(j)));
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
          ((Ii = !!qc), (Gc = qc = null));
        } finally {
          ((Nt = u), (ut.p = s), (tt.T = a));
        }
      }
      ((t.current = e), (Xt = 2));
    }
  }
  function Mc() {
    if (Xt === 2) {
      Xt = 0;
      var t = mn,
        e = ti,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = tt.T), (tt.T = null));
        var a = ut.p;
        ut.p = 2;
        var s = Nt;
        Nt |= 4;
        try {
          Dp(t, e.alternate, e);
        } finally {
          ((Nt = s), (ut.p = a), (tt.T = n));
        }
      }
      Xt = 3;
    }
  }
  function Dc() {
    if (Xt === 4 || Xt === 3) {
      Xt = 0;
      var t = Yi;
      ((Yi = null), _1());
      var e = mn,
        n = ti,
        a = Mn,
        s = Qp,
        u = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0
          ? (Xt = 5)
          : ((Xt = 0), (ti = mn = null), ny(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (xa = null),
        Lo(a),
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
        ((s = qi),
        (f = Gi),
        (Gi = null),
        s !== null && ((qi = null), f === null && (f = []), t !== null))
      )
        for (T = 0; T < s.length; T++) ((n = (0, s[T])(f)), n !== void 0 && t.finished.finally(n));
      ((Mn & 3) !== 0 && Uu(),
        Dn(e),
        (u = e.pendingLanes),
        (a & 261930) !== 0 && (u & 42) !== 0
          ? e === Ru
            ? Ql++
            : ((Ql = 0), (Ru = e))
          : ((Ql = 0), (Ru = null)),
        Zl(0));
    }
  }
  function ny(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), Al(e)));
  }
  function Uu() {
    return (Yi !== null && (Yi.skipTransition(), (Yi = null)), Cc(), Mc(), Dc(), jc());
  }
  function jc() {
    if (Xt !== 5) return !1;
    var t = mn,
      e = Ec;
    Ec = 0;
    var n = Lo(Mn),
      a = tt.T,
      s = ut.p;
    try {
      ((ut.p = 32 > n ? 32 : n), (tt.T = null), (n = wc), (wc = null));
      var u = mn,
        f = Mn;
      if (((Xt = 0), (ti = mn = null), (Mn = 0), (Nt & 6) !== 0)) throw Error(r(331));
      var y = Nt;
      if (
        ((Nt |= 4),
        qp(u.current),
        Lp(u, u.current, f, n),
        (Nt = y),
        Zl(0, !1),
        qe && typeof qe.onPostCommitFiberRoot == 'function')
      )
        try {
          qe.onPostCommitFiberRoot(rl, u);
        } catch {}
      return !0;
    } finally {
      ((ut.p = s), (tt.T = a), ny(t, e));
    }
  }
  function ay(t, e, n) {
    ((e = tn(n, e)),
      (e = kr(t.stateNode, e, 2)),
      (t = fa(t, e, 2)),
      t !== null && (fl(t, 2), Dn(t)));
  }
  function Rt(t, e, n) {
    if (t.tag === 3) ay(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          ay(e, t, n);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof a.componentDidCatch == 'function' && (xa === null || !xa.has(a)))
          ) {
            ((t = tn(n, t)),
              (n = Im(2)),
              (a = fa(e, n, 2)),
              a !== null && (tp(n, a, e, t), fl(a, 2), Dn(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function Oc(t, e, n) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new db();
      var s = new Set();
      a.set(e, s);
    } else ((s = a.get(e)), s === void 0 && ((s = new Set()), a.set(e, s)));
    s.has(n) || ((Sc = !0), s.add(n), (t = bb.bind(null, t, e, n)), e.then(t, t));
  }
  function bb(t, e, n) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Lt === t &&
        (St & n) === n &&
        ((Zt === 4 || (Zt === 3 && (St & 62914560) === St && 300 > Ye() - Du)) && (Nt & 2) === 0
          ? Qi(t, 0)
          : (Mu |= n),
        Hi === St && (Hi = 0)),
      Dn(t));
  }
  function iy(t, e) {
    (e === 0 && (e = Xd()), (t = La(t, e)), t !== null && (fl(t, e), Dn(t)));
  }
  function Sb(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), iy(t, n));
  }
  function Tb(t, e) {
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
    (a !== null && a.delete(e), iy(t, n));
  }
  function Eb(t, e) {
    return _o(t, e);
  }
  var Ki = null,
    ki = null,
    Rc = !1,
    Bu = !1,
    zc = !1,
    Sa = 0;
  function Dn(t) {
    (t !== ki && t.next === null && (ki === null ? (Ki = ki = t) : (ki = ki.next = t)),
      (Bu = !0),
      Rc || ((Rc = !0), Ab()));
  }
  function Zl(t, e) {
    if (!zc && Bu) {
      zc = !0;
      do
        for (var n = !1, a = Ki; a !== null;) {
          if (t !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var f = a.suspendedLanes,
                y = a.pingedLanes;
              ((u = (1 << (31 - Ge(42 | t) + 1)) - 1),
                (u &= s & ~(f & ~y)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((n = !0), oy(a, u));
          } else
            ((u = St),
              (u = Ms(
                a,
                a === Lt ? u : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1
              )),
              (u & 3) === 0 || cl(a, u) || ((n = !0), oy(a, u)));
          a = a.next;
        }
      while (n);
      zc = !1;
    }
  }
  function wb() {
    ly();
  }
  function ly() {
    Bu = Rc = !1;
    var t = 0;
    Sa !== 0 && Ub() && (t = Sa);
    for (var e = Ye(), n = null, a = Ki; a !== null;) {
      var s = a.next,
        u = sy(a, e);
      (u === 0
        ? ((a.next = null), n === null ? (Ki = s) : (n.next = s), s === null && (ki = n))
        : ((n = a), (t !== 0 || (u & 3) !== 0) && (Bu = !0)),
        (a = s));
    }
    ((Xt !== 0 && Xt !== 5) || Zl(t), Sa !== 0 && (Sa = 0));
  }
  function sy(t, e) {
    for (
      var n = t.suspendedLanes,
        a = t.pingedLanes,
        s = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var f = 31 - Ge(u),
        y = 1 << f,
        T = s[f];
      (T === -1
        ? ((y & n) === 0 || (y & a) !== 0) && (s[f] = G1(y, e))
        : T <= e && (t.expiredLanes |= y),
        (u &= ~y));
    }
    if (
      ((e = Lt),
      (n = St),
      (n = Ms(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (a = t.callbackNode),
      n === 0 || (t === e && (Ot === 2 || Ot === 9)) || t.cancelPendingCommit !== null)
    )
      return (a !== null && a !== null && Vo(a), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || cl(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((a !== null && Vo(a), Lo(n))) {
        case 2:
        case 8:
          n = Yd;
          break;
        case 32:
          n = ws;
          break;
        case 268435456:
          n = qd;
          break;
        default:
          n = ws;
      }
      return (
        (a = uy.bind(null, t)),
        (n = _o(n, a)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      a !== null && a !== null && Vo(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function uy(t, e) {
    if (Xt !== 0 && Xt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (Uu() && t.callbackNode !== n) return null;
    var a = St;
    return (
      (a = Ms(t, t === Lt ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      a === 0
        ? null
        : (Kp(t, a, e),
          sy(t, Ye()),
          t.callbackNode != null && t.callbackNode === n ? uy.bind(null, t) : null)
    );
  }
  function oy(t, e) {
    if (Uu()) return null;
    Kp(t, e, !0);
  }
  function Ab() {
    Lb(function () {
      (Nt & 6) !== 0 ? _o(Hd, wb) : ly();
    });
  }
  function _c() {
    if (Sa === 0) {
      var t = Qa;
      (t === 0 && ((t = As), (As <<= 1), (As & 261888) === 0 && (As = 256)), (Sa = t));
    }
    return Sa;
  }
  function ry(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : zs(t);
  }
  function Nb(t, e, n, a, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var u = ry((s[Re] || null).action),
        f = a.submitter;
      f &&
        ((e = (e = f[Re] || null) ? ry(e.formAction) : f.getAttribute('formAction')),
        e !== null && ((u = e), (f = null)));
      var y = new Bs('action', 'action', null, a, s);
      t.push({
        event: y,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Sa !== 0) {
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
      Cb = Uc.toLowerCase(),
      Mb = Uc[0].toUpperCase() + Uc.slice(1);
    cn(Cb, 'on' + Mb);
  }
  (cn(Vh, 'onAnimationEnd'),
    cn(Uh, 'onAnimationIteration'),
    cn(Bh, 'onAnimationStart'),
    cn('dblclick', 'onDoubleClick'),
    cn('focusin', 'onFocus'),
    cn('focusout', 'onBlur'),
    cn(Bx, 'onTransitionRun'),
    cn(Lx, 'onTransitionStart'),
    cn(Hx, 'onTransitionCancel'),
    cn(Lh, 'onTransitionEnd'),
    pi('onMouseEnter', ['mouseout', 'mouseover']),
    pi('onMouseLeave', ['mouseout', 'mouseover']),
    pi('onPointerEnter', ['pointerout', 'pointerover']),
    pi('onPointerLeave', ['pointerout', 'pointerover']),
    Va('onChange', 'change click focusin focusout input keydown keyup selectionchange'.split(' ')),
    Va(
      'onSelect',
      'focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange'.split(
        ' '
      )
    ),
    Va('onBeforeInput', ['compositionend', 'keypress', 'textInput', 'paste']),
    Va('onCompositionEnd', 'compositionend focusout keydown keypress keyup mousedown'.split(' ')),
    Va(
      'onCompositionStart',
      'compositionstart focusout keydown keypress keyup mousedown'.split(' ')
    ),
    Va(
      'onCompositionUpdate',
      'compositionupdate focusout keydown keypress keyup mousedown'.split(' ')
    ));
  var Kl =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    Db = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat(Kl)
    );
  function cy(t, e) {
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
              C = y.currentTarget;
            if (((y = y.listener), T !== u && s.isPropagationStopped())) break t;
            ((u = y), (s.currentTarget = C));
            try {
              u(s);
            } catch (R) {
              Ys(R);
            }
            ((s.currentTarget = null), (u = T));
          }
        else
          for (f = 0; f < a.length; f++) {
            if (
              ((y = a[f]),
              (T = y.instance),
              (C = y.currentTarget),
              (y = y.listener),
              T !== u && s.isPropagationStopped())
            )
              break t;
            ((u = y), (s.currentTarget = C));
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
    var n = e[Pd];
    n === void 0 && (n = e[Pd] = new Set());
    var a = t + '__bubble';
    n.has(a) || (fy(e, t, 2, !1), n.add(a));
  }
  function Bc(t, e, n) {
    var a = 0;
    (e && (a |= 4), fy(n, t, a, e));
  }
  var Lu = '_reactListening' + Math.random().toString(36).slice(2);
  function Lc(t) {
    if (!t[Lu]) {
      ((t[Lu] = !0),
        Wd.forEach(function (n) {
          n !== 'selectionchange' && (Db.has(n) || Bc(n, !1, t), Bc(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[Lu] || ((e[Lu] = !0), Bc('selectionchange', !1, e));
    }
  }
  function fy(t, e, n, a) {
    switch (t0(e)) {
      case 2:
        var s = SS;
        break;
      case 8:
        s = TS;
        break;
      default:
        s = lf;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !Ko || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      a
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function Hc(t, e, n, a, s) {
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
            if (((f = _a(y)), f === null)) return;
            if (((T = f.tag), T === 5 || T === 6 || T === 26 || T === 27)) {
              a = u = f;
              continue t;
            }
            y = y.parentNode;
          }
        }
        a = a.return;
      }
    fh(function () {
      var C = u,
        R = Qo(n),
        B = [];
      t: {
        var A = Hh.get(t);
        if (A !== void 0) {
          var O = Bs,
            K = t;
          switch (t) {
            case 'keypress':
              if (Vs(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              O = hx;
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
              O = mh;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              O = ex;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              O = vx;
              break;
            case Vh:
            case Uh:
            case Bh:
              O = ix;
              break;
            case Lh:
              O = bx;
              break;
            case 'scroll':
            case 'scrollend':
              O = I1;
              break;
            case 'wheel':
              O = Tx;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              O = sx;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              O = yh;
              break;
            case 'submit':
              O = yx;
              break;
            case 'toggle':
            case 'beforetoggle':
              O = wx;
          }
          var W = (e & 4) !== 0,
            dt = !W && (t === 'scroll' || t === 'scrollend'),
            N = W ? (A !== null ? A + 'Capture' : null) : A;
          W = [];
          for (var E = C, j; E !== null;) {
            var U = E;
            if (
              ((j = U.stateNode),
              (U = U.tag),
              (U !== 5 && U !== 26 && U !== 27) ||
                j === null ||
                N === null ||
                ((U = ml(E, N)), U != null && W.push(kl(E, U, j))),
              dt)
            )
              break;
            E = E.return;
          }
          0 < W.length && ((A = new O(A, K, null, n, R)), B.push({ event: A, listeners: W }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((O = t === 'mouseover' || t === 'pointerover'),
            (A = t === 'mouseout' || t === 'pointerout'),
            O && n !== Xo && (K = n.relatedTarget || n.fromElement) && (_a(K) || K[di]))
          )
            break t;
          (A || O) &&
            ((K =
              R.window === R
                ? R
                : (O = R.ownerDocument)
                  ? O.defaultView || O.parentWindow
                  : window),
            A
              ? ((O = n.relatedTarget || n.toElement),
                (A = C),
                (O = O ? _a(O) : null),
                O !== null &&
                  ((dt = h(O)), (W = O.tag), O !== dt || (W !== 5 && W !== 27 && W !== 6)) &&
                  (O = null))
              : ((A = null), (O = C)),
            A !== O &&
              ((W = mh),
              (U = 'onMouseLeave'),
              (N = 'onMouseEnter'),
              (E = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                ((W = yh), (U = 'onPointerLeave'), (N = 'onPointerEnter'), (E = 'pointer')),
              (dt = A == null ? K : hl(A)),
              (j = O == null ? K : hl(O)),
              (K = new W(U, E + 'leave', A, n, R)),
              (K.target = dt),
              (K.relatedTarget = j),
              (U = null),
              _a(R) === C &&
                ((W = new W(N, E + 'enter', O, n, R)),
                (W.target = j),
                (W.relatedTarget = dt),
                (U = W)),
              (dt = U),
              (W = A && O ? ot(A, O, jb) : null),
              A !== null && dy(B, K, A, W, !1),
              O !== null && dt !== null && dy(B, dt, O, W, !0)));
        }
        t: {
          if (
            ((A = C ? hl(C) : window),
            (O = A.nodeName && A.nodeName.toLowerCase()),
            O === 'select' || (O === 'input' && A.type === 'file'))
          )
            var J = wh;
          else if (Th(A))
            if (Ah) J = _x;
            else {
              J = Rx;
              var Tt = Ox;
            }
          else
            ((O = A.nodeName),
              !O || O.toLowerCase() !== 'input' || (A.type !== 'checkbox' && A.type !== 'radio')
                ? C && Go(C.elementType) && (J = wh)
                : (J = zx));
          if (J && (J = J(t, C))) {
            Eh(B, J, n, R);
            break t;
          }
          Tt && Tt(t, A, C);
        }
        switch (((Tt = C ? hl(C) : window), t)) {
          case 'focusin':
            (Th(Tt) || Tt.contentEditable === 'true') && ((Si = Tt), (ar = C), (Tl = null));
            break;
          case 'focusout':
            Tl = ar = Si = null;
            break;
          case 'mousedown':
            ir = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((ir = !1), zh(B, n, R));
            break;
          case 'selectionchange':
            if (Ux) break;
          case 'keydown':
          case 'keyup':
            zh(B, n, R);
        }
        var at;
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
          bi
            ? bh(t, n) && (st = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (st = 'onCompositionStart');
        (st &&
          (gh &&
            n.locale !== 'ko' &&
            (bi || st !== 'onCompositionStart'
              ? st === 'onCompositionEnd' && bi && (at = dh())
              : ((na = R), (ko = 'value' in na ? na.value : na.textContent), (bi = !0))),
          (Tt = Hu(C, st)),
          0 < Tt.length &&
            ((st = new ph(st, t, null, n, R)),
            B.push({ event: st, listeners: Tt }),
            at ? (st.data = at) : ((at = Sh(n)), at !== null && (st.data = at)))),
          (at = Nx ? Cx(t, n) : Mx(t, n)) &&
            ((st = Hu(C, 'onBeforeInput')),
            0 < st.length &&
              ((Tt = new ph('onBeforeInput', 'beforeinput', null, n, R)),
              B.push({ event: Tt, listeners: st }),
              (Tt.data = at))),
          Nb(B, t, C, n, R));
      }
      cy(B, e);
    });
  }
  function kl(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function Hu(t, e) {
    for (var n = e + 'Capture', a = []; t !== null;) {
      var s = t,
        u = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          u === null ||
          ((s = ml(t, n)),
          s != null && a.unshift(kl(t, s, u)),
          (s = ml(t, e)),
          s != null && a.push(kl(t, s, u))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function jb(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function dy(t, e, n, a, s) {
    for (var u = e._reactName, f = []; n !== null && n !== a;) {
      var y = n,
        T = y.alternate,
        C = y.stateNode;
      if (((y = y.tag), T !== null && T === a)) break;
      ((y !== 5 && y !== 26 && y !== 27) ||
        C === null ||
        ((T = C),
        s
          ? ((C = ml(n, u)), C != null && f.unshift(kl(n, C, T)))
          : s || ((C = ml(n, u)), C != null && f.push(kl(n, C, T)))),
        (n = n.return));
    }
    f.length !== 0 && t.push({ event: e, listeners: f });
  }
  var Ob = /\r\n?/g,
    Rb = /\u0000|\uFFFD/g;
  function hy(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        Ob,
        `
`
      )
      .replace(Rb, '');
  }
  function my(t, e) {
    return ((e = hy(e)), hy(t) === e);
  }
  function zt(t, e, n, a, s, u) {
    switch (n) {
      case 'children':
        if (typeof a == 'string') e === 'body' || (e === 'textarea' && a === '') || gi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') e !== 'body' && gi(t, '' + a);
        else return;
        break;
      case 'className':
        Rs(t, 'class', a);
        break;
      case 'tabIndex':
        Rs(t, 'tabindex', a);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        Rs(t, n, a);
        break;
      case 'style':
        rh(t, a, u);
        return;
      case 'data':
        if (e !== 'object') {
          Rs(t, 'data', a);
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
        ((a = zs(a)), t.setAttribute(n, a));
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
              ? (e !== 'input' && zt(t, e, 'name', s.name, s, null),
                zt(t, e, 'formEncType', s.formEncType, s, null),
                zt(t, e, 'formMethod', s.formMethod, s, null),
                zt(t, e, 'formTarget', s.formTarget, s, null))
              : (zt(t, e, 'encType', s.encType, s, null),
                zt(t, e, 'method', s.method, s, null),
                zt(t, e, 'target', s.target, s, null)));
        if (a == null || typeof a == 'symbol' || typeof a == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((a = zs(a)), t.setAttribute(n, a));
        break;
      case 'onClick':
        a != null && (t.onclick = xn);
        return;
      case 'onScroll':
        a != null && xt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && xt('scrollend', t);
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
        ((n = zs(a)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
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
        (xt('beforetoggle', t), xt('toggle', t), Os(t, 'popover', a));
        break;
      case 'xlinkActuate':
        Un(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', a);
        break;
      case 'xlinkArcrole':
        Un(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', a);
        break;
      case 'xlinkRole':
        Un(t, 'http://www.w3.org/1999/xlink', 'xlink:role', a);
        break;
      case 'xlinkShow':
        Un(t, 'http://www.w3.org/1999/xlink', 'xlink:show', a);
        break;
      case 'xlinkTitle':
        Un(t, 'http://www.w3.org/1999/xlink', 'xlink:title', a);
        break;
      case 'xlinkType':
        Un(t, 'http://www.w3.org/1999/xlink', 'xlink:type', a);
        break;
      case 'xmlBase':
        Un(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', a);
        break;
      case 'xmlLang':
        Un(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', a);
        break;
      case 'xmlSpace':
        Un(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', a);
        break;
      case 'is':
        Os(t, 'is', a);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = $1.get(n) || n), Os(t, n, a));
        else return;
    }
    At = !0;
  }
  function Yc(t, e, n, a, s, u) {
    switch (n) {
      case 'style':
        rh(t, a, u);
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
        if (typeof a == 'string') gi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') gi(t, '' + a);
        else return;
        break;
      case 'onScroll':
        a != null && xt('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && xt('scrollend', t);
        return;
      case 'onClick':
        a != null && (t.onclick = xn);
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
        if (!Id.hasOwnProperty(n))
          t: {
            if (
              n[0] === 'o' &&
              n[1] === 'n' &&
              ((s = n.endsWith('Capture')),
              (u = n.slice(2, s ? n.length - 7 : void 0)),
              (e = t[Re] || null),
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
            ((At = !0), n in t ? (t[n] = a) : a === !0 ? t.setAttribute(n, '') : Os(t, n, a));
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
                  zt(t, e, u, f, n, null);
              }
          }
        (s && zt(t, e, 'srcSet', n.srcSet, n, null), a && zt(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        xt('invalid', t);
        var y = (u = f = s = null),
          T = null,
          C = null;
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
                  C = R;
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
                  zt(t, e, a, R, n, null);
              }
          }
        lh(t, u, y, T, C, f, s, !1);
        return;
      case 'select':
        (xt('invalid', t), (a = f = u = null));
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
                zt(t, e, s, y, n, null);
            }
        ((e = u),
          (n = f),
          (t.multiple = !!a),
          e != null ? yi(t, !!a, e, !1) : n != null && yi(t, !!a, n, !0));
        return;
      case 'textarea':
        (xt('invalid', t), (u = s = a = null));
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
                zt(t, e, f, y, n, null);
            }
        uh(t, a, s, u);
        return;
      case 'option':
        for (T in n)
          if (n.hasOwnProperty(T) && ((a = n[T]), a != null))
            switch (T) {
              case 'selected':
                t.selected = a && typeof a != 'function' && typeof a != 'symbol';
                break;
              default:
                zt(t, e, T, a, n, null);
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
        for (a = 0; a < Kl.length; a++) xt(Kl[a], t);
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
        for (C in n)
          if (n.hasOwnProperty(C) && ((a = n[C]), a != null))
            switch (C) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                throw Error(r(137, e));
              default:
                zt(t, e, C, a, n, null);
            }
        return;
      default:
        if (Go(e)) {
          for (R in n)
            n.hasOwnProperty(R) && ((a = n[R]), a !== void 0 && Yc(t, e, R, a, n, void 0));
          return;
        }
    }
    for (y in n) n.hasOwnProperty(y) && ((a = n[y]), a != null && zt(t, e, y, a, n, null));
  }
  var zb = {};
  function _b(t, e, n, a) {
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
          C = null,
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
                a.hasOwnProperty(O) || zt(t, e, O, null, a, B);
            }
        }
        for (var A in a) {
          var O = a[A];
          if (((B = n[A]), a.hasOwnProperty(A) && (O != null || B != null)))
            switch (A) {
              case 'type':
                (O !== B && (At = !0), (u = O));
                break;
              case 'name':
                (O !== B && (At = !0), (s = O));
                break;
              case 'checked':
                (O !== B && (At = !0), (C = O));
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
                O !== B && zt(t, e, A, O, a, B);
            }
        }
        Yo(t, f, y, T, C, R, u, s);
        return;
      case 'select':
        O = f = y = A = null;
        for (u in n)
          if (((T = n[u]), n.hasOwnProperty(u) && T != null))
            switch (u) {
              case 'value':
                break;
              case 'multiple':
                O = T;
              default:
                a.hasOwnProperty(u) || zt(t, e, u, null, a, T);
            }
        for (s in a)
          if (((u = a[s]), (T = n[s]), a.hasOwnProperty(s) && (u != null || T != null)))
            switch (s) {
              case 'value':
                (u !== T && (At = !0), (A = u));
                break;
              case 'defaultValue':
                (u !== T && (At = !0), (y = u));
                break;
              case 'multiple':
                (u !== T && (At = !0), (f = u));
              default:
                u !== T && zt(t, e, s, u, a, T);
            }
        ((e = y),
          (n = f),
          (a = O),
          A != null
            ? yi(t, !!n, A, !1)
            : !!a != !!n && (e != null ? yi(t, !!n, e, !0) : yi(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        O = A = null;
        for (y in n)
          if (((s = n[y]), n.hasOwnProperty(y) && s != null && !a.hasOwnProperty(y)))
            switch (y) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                zt(t, e, y, null, a, s);
            }
        for (f in a)
          if (((s = a[f]), (u = n[f]), a.hasOwnProperty(f) && (s != null || u != null)))
            switch (f) {
              case 'value':
                (s !== u && (At = !0), (A = s));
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
                s !== u && zt(t, e, f, s, a, u);
            }
        sh(t, A, O);
        return;
      case 'option':
        for (var K in n)
          if (((A = n[K]), n.hasOwnProperty(K) && A != null && !a.hasOwnProperty(K)))
            switch (K) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                zt(t, e, K, null, a, A);
            }
        for (T in a)
          if (((A = a[T]), (O = n[T]), a.hasOwnProperty(T) && A !== O && (A != null || O != null)))
            switch (T) {
              case 'selected':
                (A !== O && (At = !0),
                  (t.selected = A && typeof A != 'function' && typeof A != 'symbol'));
                break;
              default:
                zt(t, e, T, A, a, O);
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
          ((A = n[W]),
            n.hasOwnProperty(W) && A != null && !a.hasOwnProperty(W) && zt(t, e, W, null, a, A));
        for (C in a)
          if (((A = a[C]), (O = n[C]), a.hasOwnProperty(C) && A !== O && (A != null || O != null)))
            switch (C) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (A != null) throw Error(r(137, e));
                break;
              default:
                zt(t, e, C, A, a, O);
            }
        return;
      default:
        if (Go(e)) {
          for (var dt in n)
            ((A = n[dt]),
              n.hasOwnProperty(dt) &&
                A !== void 0 &&
                !a.hasOwnProperty(dt) &&
                Yc(t, e, dt, void 0, a, A));
          for (R in a)
            ((A = a[R]),
              (O = n[R]),
              !a.hasOwnProperty(R) ||
                A === O ||
                (A === void 0 && O === void 0) ||
                Yc(t, e, R, A, a, O));
          return;
        }
    }
    for (var N in n)
      ((A = n[N]),
        n.hasOwnProperty(N) && A != null && !a.hasOwnProperty(N) && zt(t, e, N, null, a, A));
    for (B in a)
      ((A = a[B]),
        (O = n[B]),
        !a.hasOwnProperty(B) || A === O || (A == null && O == null) || zt(t, e, B, A, a, O));
  }
  function py(t) {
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
  function Vb() {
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
        if (u && y && py(f)) {
          for (f = 0, y = s.responseEnd, a += 1; a < n.length; a++) {
            var T = n[a],
              C = T.startTime;
            if (C > y) break;
            var R = T.transferSize,
              B = T.initiatorType;
            R && py(B) && ((T = T.responseEnd), (f += R * (T < y ? 1 : (y - C) / (T - C))));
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
  var qc = null,
    Gc = null;
  function Jl(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function yy(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function gy(t, e) {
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
  function vy(t, e, n, a) {
    return ((n = Jl(n).createElement(t)), (n[me] = a), (n[Re] = e), xe(n, t, e), ue(n), n);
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
  function Ub() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === Qc ? !1 : ((Qc = t), !0)) : ((Qc = null), !1);
  }
  var Zc = typeof setTimeout == 'function' ? setTimeout : void 0,
    Bb = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    xy = typeof Promise == 'function' ? Promise : void 0,
    by = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : Zc,
    Lb =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof xy < 'u'
          ? function (t) {
              return xy.resolve(null).then(t).catch(Hb);
            }
          : Zc;
  function Hb(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Ta(t) {
    return t === 'head';
  }
  function Sy(t, e) {
    var n = e,
      a = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (a === 0) {
            (t.removeChild(s), tl(e));
            return;
          }
          a--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') a++;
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
  function Ty(t, e) {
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
  function Ey(t, e, n) {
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
  function wy(t, e) {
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
  function Yb(t, e, n) {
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
    return Yb(e, n, t);
  }
  function qb(t) {
    return t.documentElement.clientHeight;
  }
  function Gb(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function Xb(t, e, n, a, s, u, f, y, T) {
    var C = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var R = C.startViewTransition({
        update: function () {
          var A = C.defaultView,
            O = A.navigation && A.navigation.transition,
            K = C.fonts.status;
          a();
          var W = [];
          if (
            (K === 'loaded' && (qb(C), C.fonts.status === 'loading' && W.push(C.fonts.ready)),
            (K = W.length),
            t !== null)
          )
            for (var dt = t.suspenseyImages, N = 0, E = 0; E < dt.length; E++) {
              var j = dt[E];
              if (!j.complete) {
                var U = j.getBoundingClientRect();
                if (0 < U.bottom && 0 < U.right && U.top < A.innerHeight && U.left < A.innerWidth) {
                  if (((N += Zy(j)), N > Gu)) {
                    W.length = K;
                    break;
                  }
                  ((j = new Promise(Gb.bind(j))), W.push(j));
                }
              }
            }
          if (0 < W.length)
            return (
              (A = Promise.race([
                Promise.all(W),
                new Promise(function (J) {
                  return setTimeout(J, 500);
                }),
              ]).then(s, s)),
              (O ? Promise.allSettled([O.finished, A]) : A).then(u, u)
            );
          if ((s(), O)) return O.finished.then(u, u);
          u();
        },
        types: n,
      });
      C.__reactViewTransition = R;
      var B = [];
      return (
        R.ready.then(
          function () {
            for (
              var A = C.documentElement.getAnimations({ subtree: !0 }), O = 0;
              O < A.length;
              O++
            ) {
              var K = A[O],
                W = K.effect,
                dt = W.pseudoElement;
              if (dt != null && dt.startsWith('::view-transition')) {
                (B.push(K), (K = W.getKeyframes()));
                for (var N = (dt = void 0), E = !0, j = 0; j < K.length; j++) {
                  var U = K[j],
                    J = U.width;
                  if (dt === void 0) dt = J;
                  else if (dt !== J) {
                    E = !1;
                    break;
                  }
                  if (((J = U.height), N === void 0)) N = J;
                  else if (N !== J) {
                    E = !1;
                    break;
                  }
                  (delete U.width, delete U.height, U.transform === 'none' && delete U.transform);
                }
                E &&
                  dt !== void 0 &&
                  N !== void 0 &&
                  (W.setKeyframes(K),
                  (E = getComputedStyle(W.target, W.pseudoElement)),
                  E.width !== dt || E.height !== N) &&
                  ((E = K[0]),
                  (E.width = dt),
                  (E.height = N),
                  (E = K[K.length - 1]),
                  (E.width = dt),
                  (E.height = N),
                  W.setKeyframes(K));
              }
            }
            f();
          },
          function (A) {
            C.__reactViewTransition === R && (C.__reactViewTransition = null);
            try {
              if (typeof A == 'object' && A !== null)
                switch (A.name) {
                  case 'InvalidStateError':
                    (A.message ===
                      'View transition was skipped because document visibility state is hidden.' ||
                      A.message ===
                        'Skipping view transition because document visibility state has become hidden.' ||
                      A.message === 'Skipping view transition because viewport size changed.' ||
                      A.message === 'Transition was aborted because of invalid state') &&
                      (A = null);
                }
              A !== null && T(A);
            } finally {
              (a(), s(), f());
            }
          }
        ),
        R.finished.finally(function () {
          for (var A = 0; A < B.length; A++) B[A].cancel();
          (C.__reactViewTransition === R && (C.__reactViewTransition = null), y());
        }),
        R
      );
    } catch {
      return (a(), s(), f(), null);
    }
  }
  function ei(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = '::view-transition-' + t + '(' + e + ')'));
  }
  ((ei.prototype.animate = function (t, e) {
    return (
      (e = typeof e == 'number' ? { duration: e } : Q({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    (ei.prototype.getAnimations = function () {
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
    (ei.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function Ay(t) {
    return {
      name: t,
      group: new ei('group', t),
      imagePair: new ei('image-pair', t),
      old: new ei('old', t),
      new: new ei('new', t),
    };
  }
  function Fe(t) {
    ((this._fragmentFiber = t), (this._observers = this._eventListeners = null));
  }
  Fe.prototype.addEventListener = function (t, e, n) {
    var a = null,
      s = null;
    if (!(
      n != null &&
      typeof n != 'boolean' &&
      ((a = n.signal || null), a !== null && a.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (Cy(u, t, e, n) === -1) {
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
          (a = Ji(n)),
          u.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: y, cleanup: s }),
          p(this._fragmentFiber.child, !1, Qb, t, y, a));
      }
      this._eventListeners = u;
    }
  };
  function Qb(t, e, n, a) {
    return (z(t).addEventListener(e, n, a), !1);
  }
  Fe.prototype.removeEventListener = function (t, e, n) {
    var a = this._eventListeners;
    if (a !== null && ((e = Cy(a, t, e, n)), e !== -1)) {
      var s = a[e];
      n = s.attachedListener;
      var u = s.cleanup;
      ((s = Ji(s.optionsOrUseCapture)),
        p(this._fragmentFiber.child, !1, Zb, t, n, s),
        a.splice(e, 1),
        u !== null && u());
    }
  };
  function Zb(t, e, n, a) {
    return (z(t).removeEventListener(e, n, a), !1);
  }
  function Ji(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function Ny(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function Cy(t, e, n, a) {
    if (t.length === 0) return -1;
    a = Ny(a);
    for (var s = 0; s < t.length; s++) {
      var u = t[s];
      if (u.type === e && u.listener === n && Ny(u.optionsOrUseCapture) === a) return s;
    }
    return -1;
  }
  ((Fe.prototype.dispatchEvent = function (t) {
    var e = S(this._fragmentFiber);
    if (e === null) return !0;
    e = z(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var a = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.addEventListener(u.type, u.attachedListener, Ji(u.optionsOrUseCapture));
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((u = n[s]),
            a.removeEventListener(u.type, u.attachedListener, Ji(u.optionsOrUseCapture)));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    (Fe.prototype.focus = function (t) {
      p(this._fragmentFiber.child, !0, My, t, void 0, void 0);
    }));
  function My(t, e) {
    return t.tag === 6 ? !1 : ((t = z(t)), aS(t, e));
  }
  Fe.prototype.focusLast = function (t) {
    var e = [];
    p(this._fragmentFiber.child, !0, kc, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !My(e[n], t); n--);
  };
  function kc(t, e) {
    return (e.push(t), !1);
  }
  Fe.prototype.blur = function () {
    var t = S(this._fragmentFiber);
    t !== null &&
      ((t = z(t)),
      (t = Jl(t).activeElement),
      t !== null && p(this._fragmentFiber.child, !1, Kb, t, void 0, void 0));
  };
  function Kb(t, e) {
    return t.tag === 6 ? !1 : ((t = z(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  Fe.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      p(this._fragmentFiber.child, !1, kb, t, void 0, void 0));
  };
  function kb(t, e) {
    return (t.tag === 6 || ((t = z(t)), e.observe(t)), !1);
  }
  Fe.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), p(this._fragmentFiber.child, !1, Jb, t, void 0, void 0));
      for (var n = (e = 0); n < pn.length; n++) {
        var a = pn[n];
        a.fragmentInstance === this && a.observer === t ? t.unobserve(a.instance) : (pn[e++] = a);
      }
      pn.length = e;
    }
  };
  function Jb(t, e) {
    return (t.tag === 6 || ((t = z(t)), e.unobserve(t)), !1);
  }
  var pn = [],
    Jc = !1;
  function Pb(t, e, n) {
    (pn.push({ fragmentInstance: t, observer: e, instance: n }),
      Jc ||
        ((Jc = !0),
        iS(function () {
          Jc = !1;
          var a = pn;
          pn = [];
          for (var s = 0; s < a.length; s++) {
            var u = a[s];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  Fe.prototype.getClientRects = function () {
    var t = [];
    return (p(this._fragmentFiber.child, !1, Fb, t, void 0, void 0), t);
  };
  function Fb(t, e) {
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
      var a = z(e);
      if (n.length === 0) {
        if (((n = a), M(this._fragmentFiber))) {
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
      var u = M(this._fragmentFiber) ? e.parentElement : a;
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
        $b(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function $b(t, e, n, a, s) {
    var u = _a(s);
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
          e === null ? (e = !1) : (p(e, !0, Y, u, n), (u = V), (V = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === a) &&
            ((e = ot(a, u, P)),
            e === null ? (e = !1) : (p(e, !0, G, u, a), (u = V), (H = V = null), (e = u !== null))),
          e)
        : !1;
  }
  function Dy(t, e) {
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
      var a = D(this._fragmentFiber);
      if (((a = n ? a[1] || a[0] || S(this._fragmentFiber) : a[0] || a[1]), a === null)) return;
      if (a.tag === 6) {
        ((t = z(a)), Dy(t, n));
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
      (s.tag === 6 ? ((s = z(s)), Dy(s, n)) : z(s).scrollIntoView(t), (a += n ? -1 : 1));
    }
  };
  function Wb(t, e) {
    return ((t = z(t)), jy(t, e), !1);
  }
  function jy(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function Oy(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.addEventListener(s.type, s.attachedListener, Ji(s.optionsOrUseCapture));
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
      jy(t, e));
  }
  function Ib(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.removeEventListener(s.type, s.attachedListener, Ji(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          typeof u.rootMargin == 'string' ? Pb(e, u, t) : u.unobserve(t);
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
  function tS(t, e, n, a) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (a) {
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
  function eS(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = sn(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function Ry(t, e) {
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
  function nS(t, e) {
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
  function zy(t) {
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
  function _y(t) {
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
  function iS(t) {
    by(function () {
      by(function (e) {
        return t(e);
      });
    });
  }
  function Vy(t, e, n) {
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
  function Uy(t, e, n) {
    for (var a in n) {
      var s = n[a];
      n.hasOwnProperty(a) && s != null && zt(t, e, a, null, zb, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === xn && (t.onclick = null),
      js(t));
  }
  function Ic(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    js(t);
  }
  var un = new Map(),
    By = new Set();
  function Pl(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var Pn = ut.d;
  ut.d = { f: lS, r: sS, D: uS, C: oS, L: rS, m: cS, X: dS, S: fS, M: hS };
  function lS() {
    var t = Pn.f(),
      e = zu();
    return t || e;
  }
  function sS(t) {
    var e = hi(t);
    e !== null && e.tag === 5 && e.type === 'form' ? Hm(e) : Pn.r(t);
  }
  var Pi = typeof document > 'u' ? null : document;
  function Ly(t, e, n) {
    var a = Pi;
    if (a && typeof e == 'string' && e) {
      var s = We(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        By.has(s) ||
          (By.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          a.querySelector(s) === null &&
            ((e = a.createElement('link')), xe(e, 'link', t), ue(e), a.head.appendChild(e))));
    }
  }
  function uS(t) {
    (Pn.D(t), Ly('dns-prefetch', t, null));
  }
  function oS(t, e) {
    (Pn.C(t, e), Ly('preconnect', t, e));
  }
  function rS(t, e, n) {
    Pn.L(t, e, n);
    var a = Pi;
    if (a && t && e) {
      var s = 'link[rel="preload"][as="' + We(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + We(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + We(n.imageSizes) + '"]'))
        : (s += '[href="' + We(t) + '"]');
      var u = s;
      switch (e) {
        case 'style':
          u = Fi(t);
          break;
        case 'script':
          u = $i(t);
      }
      if (!(
        un.has(u) ||
        ((t = Q(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        un.set(u, t),
        a.querySelector(s) !== null ||
          (e === 'style' && a.querySelector(Fl(u))) ||
          (e === 'script' && a.querySelector($l(u))))
      )) {
        var f = a.createElement('link');
        (xe(f, 'link', t),
          e === 'style' &&
            ((f[Ds] = !0),
            (f.onload = f.onerror =
              function () {
                $d(f);
              })),
          ue(f),
          a.head.appendChild(f));
      }
    }
  }
  function cS(t, e) {
    Pn.m(t, e);
    var n = Pi;
    if (n && t) {
      var a = e && typeof e.as == 'string' ? e.as : 'script',
        s = 'link[rel="modulepreload"][as="' + We(a) + '"][href="' + We(t) + '"]',
        u = s;
      switch (a) {
        case 'audioworklet':
        case 'paintworklet':
        case 'serviceworker':
        case 'sharedworker':
        case 'worker':
        case 'script':
          u = $i(t);
      }
      if (
        !un.has(u) &&
        ((t = Q({ rel: 'modulepreload', href: t }, e)), un.set(u, t), n.querySelector(s) === null)
      ) {
        switch (a) {
          case 'audioworklet':
          case 'paintworklet':
          case 'serviceworker':
          case 'sharedworker':
          case 'worker':
          case 'script':
            if (n.querySelector($l(u))) return;
        }
        ((a = n.createElement('link')), xe(a, 'link', t), ue(a), n.head.appendChild(a));
      }
    }
  }
  function fS(t, e, n) {
    Pn.S(t, e, n);
    var a = Pi;
    if (a && t) {
      var s = mi(a).hoistableStyles,
        u = Fi(t);
      e = e || 'default';
      var f = s.get(u);
      if (!f) {
        var y = { loading: 0, preload: null };
        if ((f = a.querySelector(Fl(u)))) y.loading = 5;
        else {
          ((t = Q({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = un.get(u)) && tf(t, n));
          var T = (f = a.createElement('link'));
          (ue(T),
            xe(T, 'link', t),
            (T._p = new Promise(function (C, R) {
              ((T.onload = C), (T.onerror = R));
            })),
            T.addEventListener('load', function () {
              y.loading |= 1;
            }),
            T.addEventListener('error', function () {
              y.loading |= 2;
            }),
            (y.loading |= 4),
            Yu(f, e, a));
        }
        ((f = { type: 'stylesheet', instance: f, count: 1, state: y }), s.set(u, f));
      }
    }
  }
  function dS(t, e) {
    Pn.X(t, e);
    var n = Pi;
    if (n && t) {
      var a = mi(n).hoistableScripts,
        s = $i(t),
        u = a.get(s);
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
        a.set(s, u));
    }
  }
  function hS(t, e) {
    Pn.M(t, e);
    var n = Pi;
    if (n && t) {
      var a = mi(n).hoistableScripts,
        s = $i(t),
        u = a.get(s);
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
        a.set(s, u));
    }
  }
  function Hy(t, e, n, a) {
    var s = (s = $.current) ? Pl(s) : null;
    if (!s) throw Error(r(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = Fi(n.href)),
            (e = mi(s).hoistableStyles),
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
          t = Fi(n.href);
          var u = mi(s).hoistableStyles,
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
                  mS(s, t, u, f.state))),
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
            ? ((n = $i(n)),
              (e = mi(s).hoistableScripts),
              (a = e.get(n)),
              a || ((a = { type: 'script', instance: null, count: 0, state: null }), e.set(n, a)),
              a)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(r(444, t));
    }
  }
  function Fi(t) {
    return 'href="' + We(t) + '"';
  }
  function Fl(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function Yy(t) {
    return Q({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function mS(t, e, n, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[Ds] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[Ds] = !0),
        (e.onload = e.onerror = $d.bind(null, e)),
        xe(e, 'link', n),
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
  function $i(t) {
    return '[src="' + We(t) + '"]';
  }
  function $l(t) {
    return 'script[async]' + t;
  }
  function qy(t, e, n) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case 'style':
          var a = t.querySelector('style[data-href~="' + We(n.href) + '"]');
          if (a) return ((e.instance = a), ue(a), a);
          var s = Q({}, n, {
            'data-href': n.href,
            'data-precedence': n.precedence,
            href: null,
            precedence: null,
          });
          return (
            (a = (t.ownerDocument || t).createElement('style')),
            ue(a),
            xe(a, 'style', s),
            Yu(a, n.precedence, t),
            (e.instance = a)
          );
        case 'stylesheet':
          s = Fi(n.href);
          var u = t.querySelector(Fl(s));
          if (u) return ((e.state.loading |= 4), (e.instance = u), ue(u), u);
          ((a = Yy(n)),
            (s = un.get(s)) && tf(a, s),
            (u = (t.ownerDocument || t).createElement('link')),
            ue(u));
          var f = u;
          return (
            (f._p = new Promise(function (y, T) {
              ((f.onload = y), (f.onerror = T));
            })),
            xe(u, 'link', a),
            (e.state.loading |= 4),
            Yu(u, n.precedence, t),
            (e.instance = u)
          );
        case 'script':
          return (
            (u = $i(n.src)),
            (s = t.querySelector($l(u)))
              ? ((e.instance = s), ue(s), s)
              : ((a = n),
                (s = un.get(u)) && ((a = Q({}, n)), ef(a, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                ue(s),
                xe(s, 'link', a),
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
        ((a = e.instance), (e.state.loading |= 4), Yu(a, n.precedence, t));
    return e.instance;
  }
  function Yu(t, e, n) {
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
  function Gy(t, e, n) {
    if (qu === null) {
      var a = new Map(),
        s = (qu = new Map());
      s.set(n, a);
    } else ((s = qu), (a = s.get(n)), a || ((a = new Map()), s.set(n, a)));
    if (a.has(t)) return a;
    for (a.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var u = n[s];
      if (
        !(u[dl] || u[me] || (t === 'link' && u.getAttribute('rel') === 'stylesheet')) &&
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
  function nf(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function pS(t, e, n) {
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
  function Xy(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function Qy(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function Zy(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function Ky(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += Zy(e)), t.suspenseyImages.push(e)),
      (t = vS.bind(t)),
      e.decode().then(t, t));
  }
  function yS(t, e, n, a) {
    if (
      n.type === 'stylesheet' &&
      (typeof a.media != 'string' || matchMedia(a.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = Fi(a.href),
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
          (a = Yy(a)),
          (s = un.get(s)) && tf(a, s),
          (u = u.createElement('link')),
          ue(u));
        var f = u;
        ((f._p = new Promise(function (y, T) {
          ((f.onload = y), (f.onerror = T));
        })),
          xe(u, 'link', a),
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
  function gS(t, e) {
    return (
      t.stylesheets && t.count === 0 && Qu(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var a = setTimeout(function () {
              if ((t.stylesheets && Qu(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && Gu === 0 && (Gu = 62500 * Vb());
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
                ((t.unsuspend = null), clearTimeout(a), clearTimeout(s));
              }
            );
          }
        : null
    );
  }
  function ky(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) Qu(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function Wl() {
    (this.count--, ky(this));
  }
  function vS() {
    (this.imgCount--, ky(this));
  }
  var Xu = null;
  function Qu(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (Xu = new Map()), e.forEach(xS, t), (Xu = null), Wl.call(t)));
  }
  function xS(t, e) {
    if (!(e.state.loading & 4)) {
      var n = Xu.get(t);
      if (n) var a = n.get(null);
      else {
        ((n = new Map()), Xu.set(t, n));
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
        (a = Wl.bind(this)),
        s.addEventListener('load', a),
        s.addEventListener('error', a),
        u
          ? u.parentNode.insertBefore(s, u.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(s, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var Wi = {
    $$typeof: Ct,
    Provider: null,
    Consumer: null,
    _currentValue: de,
    _currentValue2: de,
    _threadCount: 0,
  };
  function bS(t, e, n, a, s, u, f, y, T) {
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
  function Jy(t, e, n, a, s, u, f, y, T, C, R, B) {
    return (
      (t = new bS(t, e, n, f, T, C, R, B, y)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = ze(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = gr()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: a, isDehydrated: n, cache: e }),
      Sr(u),
      t
    );
  }
  function Py(t) {
    return t ? ((t = wi), t) : wi;
  }
  function Fy(t, e, n, a, s, u) {
    ((s = Py(s)),
      a.context === null ? (a.context = s) : (a.pendingContext = s),
      (a = ca(e)),
      (a.payload = { element: n }),
      (u = u === void 0 ? null : u),
      u !== null && (a.callback = u),
      (n = fa(t, a, e)),
      n !== null && (Be(n, t, e), Dl(n, t, e)));
  }
  function $y(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function af(t, e) {
    ($y(t, e), (t = t.alternate) && $y(t, e));
  }
  function Wy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = La(t, 67108864);
      (e !== null && Be(e, t, 67108864), af(t, 67108864));
    }
  }
  function Iy(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Pe();
      e = Bo(e);
      var n = La(t, e);
      (n !== null && Be(n, t, e), af(t, e));
    }
  }
  var Ii = !0;
  function SS(t, e, n, a) {
    var s = tt.T;
    tt.T = null;
    var u = ut.p;
    try {
      ((ut.p = 2), lf(t, e, n, a));
    } finally {
      ((ut.p = u), (tt.T = s));
    }
  }
  function TS(t, e, n, a) {
    var s = tt.T;
    tt.T = null;
    var u = ut.p;
    try {
      ((ut.p = 8), lf(t, e, n, a));
    } finally {
      ((ut.p = u), (tt.T = s));
    }
  }
  function lf(t, e, n, a) {
    if (Ii) {
      var s = sf(a);
      if (s === null) (Hc(t, e, a, Zu, n), e0(t, a));
      else if (wS(s, t, e, n, a)) a.stopPropagation();
      else if ((e0(t, a), e & 4 && -1 < ES.indexOf(t))) {
        for (; s !== null;) {
          var u = hi(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var f = za(u.pendingLanes);
                  if (f !== 0) {
                    var y = u;
                    for (y.pendingLanes |= 2, y.entangledLanes |= 2; f;) {
                      var T = 1 << (31 - Ge(f));
                      ((y.entanglements[1] |= T), (f &= ~T));
                    }
                    (Dn(u), (Nt & 6) === 0 && ((ju = Ye() + 500), Zl(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((y = La(u, 2)), y !== null && Be(y, u, 2), zu(), af(u, 2));
            }
          if (((u = sf(a)), u === null && Hc(t, e, a, Zu, n), u === s)) break;
          s = u;
        }
        s !== null && a.stopPropagation();
      } else Hc(t, e, a, null, n);
    }
  }
  function sf(t) {
    return ((t = Qo(t)), uf(t));
  }
  var Zu = null;
  function uf(t) {
    if (((Zu = null), (t = _a(t)), t !== null)) {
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
  function t0(t) {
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
        switch (V1()) {
          case Hd:
            return 2;
          case Yd:
            return 8;
          case ws:
          case U1:
            return 32;
          case qd:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var of = !1,
    Ea = null,
    wa = null,
    Aa = null,
    Il = new Map(),
    ts = new Map(),
    Na = [],
    ES =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function e0(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        Ea = null;
        break;
      case 'dragenter':
      case 'dragleave':
        wa = null;
        break;
      case 'mouseover':
      case 'mouseout':
        Aa = null;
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
  function es(t, e, n, a, s, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: a,
          nativeEvent: u,
          targetContainers: [s],
        }),
        e !== null && ((e = hi(e)), e !== null && Wy(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function wS(t, e, n, a, s) {
    switch (e) {
      case 'focusin':
        return ((Ea = es(Ea, t, e, n, a, s)), !0);
      case 'dragenter':
        return ((wa = es(wa, t, e, n, a, s)), !0);
      case 'mouseover':
        return ((Aa = es(Aa, t, e, n, a, s)), !0);
      case 'pointerover':
        var u = s.pointerId;
        return (Il.set(u, es(Il.get(u) || null, t, e, n, a, s)), !0);
      case 'gotpointercapture':
        return ((u = s.pointerId), ts.set(u, es(ts.get(u) || null, t, e, n, a, s)), !0);
    }
    return !1;
  }
  function n0(t) {
    var e = _a(t.target);
    if (e !== null) {
      var n = h(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = d(n)), e !== null)) {
            ((t.blockedOn = e),
              Jd(t.priority, function () {
                Iy(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = m(n)), e !== null)) {
            ((t.blockedOn = e),
              Jd(t.priority, function () {
                Iy(n);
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
        var a = new n.constructor(n.type, n);
        ((Xo = a), n.target.dispatchEvent(a), (Xo = null));
      } else return ((e = hi(n)), e !== null && Wy(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function a0(t, e, n) {
    Ku(t) && n.delete(e);
  }
  function AS() {
    ((of = !1),
      Ea !== null && Ku(Ea) && (Ea = null),
      wa !== null && Ku(wa) && (wa = null),
      Aa !== null && Ku(Aa) && (Aa = null),
      Il.forEach(a0),
      ts.forEach(a0));
  }
  function ku(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      of || ((of = !0), i.unstable_scheduleCallback(i.unstable_NormalPriority, AS)));
  }
  var Ju = null;
  function i0(t) {
    Ju !== t &&
      ((Ju = t),
      i.unstable_scheduleCallback(i.unstable_NormalPriority, function () {
        Ju === t && (Ju = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            a = t[e + 1],
            s = t[e + 2];
          if (typeof a != 'function') {
            if (uf(a || n) === null) continue;
            break;
          }
          var u = hi(n);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            Gr(u, { pending: !0, data: s, method: n.method, action: a }, a, s));
        }
      }));
  }
  function tl(t) {
    function e(T) {
      return ku(T, t);
    }
    (Ea !== null && ku(Ea, t),
      wa !== null && ku(wa, t),
      Aa !== null && ku(Aa, t),
      Il.forEach(e),
      ts.forEach(e));
    for (var n = 0; n < Na.length; n++) {
      var a = Na[n];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < Na.length && ((n = Na[0]), n.blockedOn === null);)
      (n0(n), n.blockedOn === null && Na.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (a = 0; a < n.length; a += 3) {
        var s = n[a],
          u = n[a + 1],
          f = s[Re] || null;
        if (typeof u == 'function') f || i0(n);
        else if (f) {
          var y = null;
          if (u && u.hasAttribute('formAction')) {
            if (((s = u), (f = u[Re] || null))) y = f.formAction;
            else if (uf(s) !== null) continue;
          } else y = f.action;
          (typeof y == 'function' ? (n[a + 1] = y) : (n.splice(a, 3), (a -= 3)), i0(n));
        }
      }
  }
  function l0() {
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
  function rf(t) {
    this._internalRoot = t;
  }
  ((Pu.prototype.render = rf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(r(409));
      var n = e.current,
        a = Pe();
      Fy(n, a, t, e, null, null);
    }),
    (Pu.prototype.unmount = rf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (Fy(t.current, 2, null, t, null, null), zu(), (e[di] = null));
        }
      }));
  function Pu(t) {
    this._internalRoot = t;
  }
  Pu.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = kd();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Na.length && e !== 0 && e < Na[n].priority; n++);
      (Na.splice(n, 0, t), n === 0 && n0(t));
    }
  };
  var s0 = l.version;
  if (s0 !== '19.3.1') throw Error(r(527, s0, '19.3.1'));
  ut.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(r(188))
        : ((t = Object.keys(t).join(',')), Error(r(268, t)));
    return ((t = g(e)), (t = t !== null ? v(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var NS = {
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
        ((rl = Fu.inject(NS)), (qe = Fu));
      } catch {}
  }
  return (
    (as.createRoot = function (t, e) {
      if (!c(t)) throw Error(r(299));
      var n = !1,
        a = '',
        s = Pm,
        u = Fm,
        f = $m;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (f = e.onRecoverableError)),
        (e = Jy(t, 1, !1, null, null, n, a, null, s, u, f, l0)),
        (t[di] = e.current),
        Lc(t),
        new rf(e)
      );
    }),
    (as.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(r(299));
      var a = !1,
        s = '',
        u = Pm,
        f = Fm,
        y = $m,
        T = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (a = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (u = n.onUncaughtError),
          n.onCaughtError !== void 0 && (f = n.onCaughtError),
          n.onRecoverableError !== void 0 && (y = n.onRecoverableError),
          n.formState !== void 0 && (T = n.formState)),
        (e = Jy(t, 1, !0, e, n ?? null, a, s, T, u, f, y, l0)),
        (e.context = Py(null)),
        (n = e.current),
        (a = Pe()),
        (a = Bo(a)),
        (s = ca(a)),
        (s.callback = null),
        fa(n, s, a),
        (n = a),
        (e.current.lanes = n),
        fl(e, n),
        Dn(e),
        (t[di] = e.current),
        Lc(t),
        new Pu(e)
      );
    }),
    (as.version = '19.3.1'),
    as
  );
}
var y0;
function US() {
  if (y0) return df.exports;
  y0 = 1;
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
  return (i(), (df.exports = VS()), df.exports);
}
var BS = US();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const LS = (i) => i.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  qg = (...i) =>
    i
      .filter((l, o, r) => !!l && l.trim() !== '' && r.indexOf(l) === o)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var HS = {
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
 */ const YS = L.forwardRef(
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
    L.createElement(
      'svg',
      {
        ref: x,
        ...HS,
        width: l,
        height: l,
        stroke: i,
        strokeWidth: r ? (Number(o) * 24) / Number(l) : o,
        className: qg('lucide', c),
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
 */ const _t = (i, l) => {
  const o = L.forwardRef(({ className: r, ...c }, h) =>
    L.createElement(YS, { ref: h, iconNode: l, className: qg(`lucide-${LS(i)}`, r), ...c })
  );
  return ((o.displayName = `${i}`), o);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const qS = _t('Bell', [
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
 */ const Gg = _t('Cast', [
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
 */ const GS = _t('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Xg = _t('CircleCheck', [
  ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const XS = _t('Copy', [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const g0 = _t('Disc3', [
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
 */ const QS = _t('Download', [
  ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ['polyline', { points: '7 10 12 15 17 10', key: '2ggqvy' }],
  ['line', { x1: '12', x2: '12', y1: '15', y2: '3', key: '1vk2je' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ZS = _t('FolderOpen', [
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
 */ const KS = _t('HardDriveDownload', [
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
 */ const kS = _t('LoaderCircle', [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const JS = _t('LogOut', [
  ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ['polyline', { points: '16 17 21 12 16 7', key: '1gabdz' }],
  ['line', { x1: '21', x2: '9', y1: '12', y2: '12', key: '1uyos4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const PS = _t('Maximize2', [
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
 */ const sd = _t('Pause', [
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
 */ const ud = _t('QrCode', [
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
 */ const FS = _t('RefreshCw', [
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
 */ const $S = _t('ShieldCheck', [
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
 */ const od = _t('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const rd = _t('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Qg = _t('Sparkles', [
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
 */ const WS = _t('TriangleAlert', [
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
 */ const cd = _t('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const IS = _t('UserCheck', [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
  ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ['polyline', { points: '16 11 18 13 22 9', key: '1pwet4' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Rf = _t('Users', [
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
  fd = L.createContext({});
function ci(i) {
  const l = L.useRef(null);
  return (l.current === null && (l.current = i()), l.current);
}
const t2 = typeof window < 'u',
  Eo = t2 ? L.useLayoutEffect : L.useEffect,
  wo = L.createContext(null);
function dd(i, l) {
  i.indexOf(l) === -1 && i.push(l);
}
function fo(i, l) {
  const o = i.indexOf(l);
  o > -1 && i.splice(o, 1);
}
function e2([...i], l, o) {
  const r = l < 0 ? i.length + l : l;
  if (r >= 0 && r < i.length) {
    const c = o < 0 ? i.length + o : o,
      [h] = i.splice(l, 1);
    i.splice(c, 0, h);
  }
  return i;
}
const zn = (i, l, o) => (o > l ? l : o < i ? i : o);
let Ao = () => {};
const ja = {},
  Zg = (i) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(i),
  Kg = (i) => typeof i == 'object' && i !== null,
  kg = (i) => /^0[^.\s]+$/u.test(i);
function Jg(i) {
  let l;
  return () => (l === void 0 && (l = i()), l);
}
const rn = (i) => i,
  bs = (...i) => i.reduce((l, o) => (r) => o(l(r))),
  ps = (i, l, o) => {
    const r = l - i;
    return r ? (o - i) / r : 1;
  };
class hd {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (dd(this.subscriptions, l), () => fo(this.subscriptions, l));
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
const $e = (i) => i * 1e3,
  on = (i) => i / 1e3,
  Pg = (i, l) => (l ? i * (1e3 / l) : 0),
  Fg = (i, l, o) => (((1 - 3 * o + 3 * l) * i + (3 * o - 6 * l)) * i + 3 * l) * i,
  n2 = 1e-7,
  a2 = 12;
function i2(i, l, o, r, c) {
  let h,
    d,
    m = 0;
  do ((d = l + (o - l) / 2), (h = Fg(d, r, c) - i), h > 0 ? (o = d) : (l = d));
  while (Math.abs(h) > n2 && ++m < a2);
  return d;
}
function Ss(i, l, o, r) {
  if (i === l && o === r) return rn;
  const c = (h) => i2(h, 0, 1, i, o);
  return (h) => (h === 0 || h === 1 ? h : Fg(c(h), l, r));
}
const $g = (i) => (l) => (l <= 0.5 ? i(2 * l) / 2 : (2 - i(2 * (1 - l))) / 2),
  Wg = (i) => (l) => 1 - i(1 - l),
  Ig = Ss(0.33, 1.53, 0.69, 0.99),
  md = Wg(Ig),
  tv = $g(md),
  ev = (i) => (i >= 1 ? 1 : (i *= 2) < 1 ? 0.5 * md(i) : 0.5 * (2 - Math.pow(2, -10 * (i - 1)))),
  pd = (i) => 1 - Math.sin(Math.acos(i)),
  nv = Wg(pd),
  av = $g(pd),
  l2 = Ss(0.42, 0, 1, 1),
  s2 = Ss(0, 0, 0.58, 1),
  iv = Ss(0.42, 0, 0.58, 1),
  u2 = (i) => Array.isArray(i) && typeof i[0] != 'number',
  lv = (i) => Array.isArray(i) && typeof i[0] == 'number',
  o2 = {
    linear: rn,
    easeIn: l2,
    easeInOut: iv,
    easeOut: s2,
    circIn: pd,
    circInOut: av,
    circOut: nv,
    backIn: md,
    backInOut: tv,
    backOut: Ig,
    anticipate: ev,
  },
  r2 = (i) => typeof i == 'string',
  S0 = (i) => {
    if (lv(i)) {
      Ao(i.length === 4);
      const [l, o, r, c] = i;
      return Ss(l, o, r, c);
    } else if (r2(i)) return o2[i];
    return i;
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
function c2(i) {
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
      const M = p && r ? l : o;
      return (v && h.add(g), M.add(g), g);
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
const f2 = 40;
function sv(i, l) {
  let o = !1,
    r = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    h = () => (o = !0),
    d = $u.reduce((Y, G) => ((Y[G] = c2(h)), Y), {}),
    {
      setup: m,
      read: x,
      resolveKeyframes: g,
      preUpdate: v,
      update: p,
      preRender: S,
      render: M,
      postRender: D,
    } = d,
    _ = () => {
      const Y = ja.useManualTiming,
        G = Y ? c.timestamp : performance.now();
      ((o = !1),
        Y || (c.delta = r ? 1e3 / 60 : Math.max(Math.min(G - c.timestamp, f2), 1)),
        (c.timestamp = G),
        (c.isProcessing = !0),
        m.process(c),
        x.process(c),
        g.process(c),
        v.process(c),
        p.process(c),
        S.process(c),
        M.process(c),
        D.process(c),
        (c.isProcessing = !1),
        o && l && ((r = !1), i(_)));
    },
    z = () => {
      ((o = !0), (r = !0), c.isProcessing || i(_));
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
  steps: yf,
} = sv(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : rn, !0);
let ao;
function d2() {
  ao = void 0;
}
const De = {
    now: () => (
      ao === void 0 &&
        De.set(Se.isProcessing || ja.useManualTiming ? Se.timestamp : performance.now()),
      ao
    ),
    set: (i) => {
      ((ao = i), queueMicrotask(d2));
    },
  },
  uv = (i) => (l) => typeof l == 'string' && l.startsWith(i),
  ov = uv('--'),
  h2 = uv('var(--'),
  yd = (i) => (h2(i) ? m2.test(i.split('/*')[0].trim()) : !1),
  m2 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function T0(i) {
  return typeof i != 'string' ? !1 : i.split('/*')[0].includes('var(--');
}
const sl = { test: (i) => typeof i == 'number', parse: parseFloat, transform: (i) => i },
  ys = { ...sl, transform: (i) => zn(0, 1, i) },
  Wu = { ...sl, default: 1 },
  us = (i) => Math.round(i * 1e5) / 1e5,
  gd = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function p2(i) {
  return i == null;
}
const y2 =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  vd = (i, l) => (o) =>
    !!(
      (typeof o == 'string' && y2.test(o) && o.startsWith(i)) ||
      (l && !p2(o) && Object.prototype.hasOwnProperty.call(o, l))
    ),
  rv = (i, l, o) => (r) => {
    if (typeof r != 'string') return r;
    const [c, h, d, m] = r.match(gd);
    return {
      [i]: parseFloat(c),
      [l]: parseFloat(h),
      [o]: parseFloat(d),
      alpha: m !== void 0 ? parseFloat(m) : 1,
    };
  },
  g2 = (i) => zn(0, 255, i),
  gf = { ...sl, transform: (i) => Math.round(g2(i)) },
  ii = {
    test: vd('rgb', 'red'),
    parse: rv('red', 'green', 'blue'),
    transform: ({ red: i, green: l, blue: o, alpha: r = 1 }) =>
      'rgba(' +
      gf.transform(i) +
      ', ' +
      gf.transform(l) +
      ', ' +
      gf.transform(o) +
      ', ' +
      us(ys.transform(r)) +
      ')',
  };
function v2(i) {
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
const zf = { test: vd('#'), parse: v2, transform: ii.transform },
  Ts = (i) => ({
    test: (l) => typeof l == 'string' && l.endsWith(i) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${i}`,
  }),
  Fn = Ts('deg'),
  Rn = Ts('%'),
  I = Ts('px'),
  x2 = Ts('vh'),
  b2 = Ts('vw'),
  E0 = { ...Rn, parse: (i) => Rn.parse(i) / 100, transform: (i) => Rn.transform(i * 100) },
  nl = {
    test: vd('hsl', 'hue'),
    parse: rv('hue', 'saturation', 'lightness'),
    transform: ({ hue: i, saturation: l, lightness: o, alpha: r = 1 }) =>
      'hsla(' +
      Math.round(i) +
      ', ' +
      Rn.transform(us(l)) +
      ', ' +
      Rn.transform(us(o)) +
      ', ' +
      us(ys.transform(r)) +
      ')',
  },
  ne = {
    test: (i) => ii.test(i) || zf.test(i) || nl.test(i),
    parse: (i) => (ii.test(i) ? ii.parse(i) : nl.test(i) ? nl.parse(i) : zf.parse(i)),
    transform: (i) =>
      typeof i == 'string' ? i : i.hasOwnProperty('red') ? ii.transform(i) : nl.transform(i),
    getAnimatableNone: (i) => {
      const l = ne.parse(i);
      return ((l.alpha = 0), ne.transform(l));
    },
  },
  S2 =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function T2(i) {
  var l, o;
  return (
    isNaN(i) &&
    typeof i == 'string' &&
    (((l = i.match(gd)) == null ? void 0 : l.length) || 0) +
      (((o = i.match(S2)) == null ? void 0 : o.length) || 0) >
      0
  );
}
const cv = 'number',
  fv = 'color',
  E2 = 'var',
  w2 = 'var(',
  w0 = '${}',
  A2 =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ll(i) {
  const l = i.toString(),
    o = [],
    r = { color: [], number: [], var: [] },
    c = [];
  let h = 0;
  const m = l
    .replace(
      A2,
      (x) => (
        ne.test(x)
          ? (r.color.push(h), c.push(fv), o.push(ne.parse(x)))
          : x.startsWith(w2)
            ? (r.var.push(h), c.push(E2), o.push(x))
            : (r.number.push(h), c.push(cv), o.push(parseFloat(x))),
        ++h,
        w0
      )
    )
    .split(w0);
  return { values: o, split: m, indexes: r, types: c };
}
function N2(i) {
  return ll(i).values;
}
function dv({ split: i, types: l }) {
  const o = i.length;
  return (r) => {
    let c = '';
    for (let h = 0; h < o; h++)
      if (((c += i[h]), r[h] !== void 0)) {
        const d = l[h];
        d === cv ? (c += us(r[h])) : d === fv ? (c += ne.transform(r[h])) : (c += r[h]);
      }
    return c;
  };
}
function C2(i) {
  return dv(ll(i));
}
const M2 = (i) => (typeof i == 'number' ? 0 : ne.test(i) ? ne.getAnimatableNone(i) : i),
  D2 = (i, l) => (typeof i == 'number' ? (l != null && l.trim().endsWith('/') ? i : 0) : M2(i));
function j2(i) {
  const l = ll(i);
  return dv(l)(l.values.map((r, c) => D2(r, l.split[c])));
}
const vn = { test: T2, parse: N2, createTransformer: C2, getAnimatableNone: j2 };
function vf(i, l, o) {
  return (
    o < 0 && (o += 1),
    o > 1 && (o -= 1),
    o < 1 / 6 ? i + (l - i) * 6 * o : o < 1 / 2 ? l : o < 2 / 3 ? i + (l - i) * (2 / 3 - o) * 6 : i
  );
}
function O2({ hue: i, saturation: l, lightness: o, alpha: r }) {
  ((i /= 360), (l /= 100), (o /= 100));
  let c = 0,
    h = 0,
    d = 0;
  if (!l) c = h = d = o;
  else {
    const m = o < 0.5 ? o * (1 + l) : o + l - o * l,
      x = 2 * o - m;
    ((c = vf(x, m, i + 1 / 3)), (h = vf(x, m, i)), (d = vf(x, m, i - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(h * 255),
    blue: Math.round(d * 255),
    alpha: r,
  };
}
function ho(i, l) {
  return (o) => (o > 0 ? l : i);
}
const Ut = (i, l, o) => i + (l - i) * o,
  xf = (i, l, o) => {
    const r = i * i,
      c = o * (l * l - r) + r;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  R2 = [zf, ii, nl],
  z2 = (i) => R2.find((l) => l.test(i));
function A0(i) {
  const l = z2(i);
  if (!l) return !1;
  let o = l.parse(i);
  return (l === nl && (o = O2(o)), o);
}
const N0 = (i, l) => {
    const o = A0(i),
      r = A0(l);
    if (!o || !r) return ho(i, l);
    const c = { ...o };
    return (h) => (
      (c.red = xf(o.red, r.red, h)),
      (c.green = xf(o.green, r.green, h)),
      (c.blue = xf(o.blue, r.blue, h)),
      (c.alpha = Ut(o.alpha, r.alpha, h)),
      ii.transform(c)
    );
  },
  _f = new Set(['none', 'hidden']);
function _2(i, l) {
  return _f.has(i) ? (o) => (o <= 0 ? i : l) : (o) => (o >= 1 ? l : i);
}
function V2(i, l) {
  return (o) => Ut(i, l, o);
}
function xd(i) {
  return typeof i == 'number'
    ? V2
    : typeof i == 'string'
      ? yd(i)
        ? ho
        : ne.test(i)
          ? N0
          : L2
      : Array.isArray(i)
        ? hv
        : typeof i == 'object'
          ? ne.test(i)
            ? N0
            : U2
          : ho;
}
function hv(i, l) {
  const o = [...i],
    r = o.length,
    c = i.map((h, d) => xd(h)(h, l[d]));
  return (h) => {
    for (let d = 0; d < r; d++) o[d] = c[d](h);
    return o;
  };
}
function U2(i, l) {
  const o = { ...i, ...l },
    r = {};
  for (const c in o) i[c] !== void 0 && l[c] !== void 0 && (r[c] = xd(i[c])(i[c], l[c]));
  return (c) => {
    for (const h in r) o[h] = r[h](c);
    return o;
  };
}
function B2(i, l) {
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
const L2 = (i, l) => {
  const o = vn.createTransformer(l),
    r = ll(i),
    c = ll(l);
  return r.indexes.var.length === c.indexes.var.length &&
    r.indexes.color.length === c.indexes.color.length &&
    r.indexes.number.length >= c.indexes.number.length
    ? (_f.has(i) && !c.values.length) || (_f.has(l) && !r.values.length)
      ? _2(i, l)
      : bs(hv(B2(r, c), c.values), o)
    : ho(i, l);
};
function mv(i, l, o) {
  return typeof i == 'number' && typeof l == 'number' && typeof o == 'number'
    ? Ut(i, l, o)
    : xd(i)(i, l);
}
const H2 = (i) => {
    const l = ({ timestamp: o }) => i(o);
    return {
      start: (o = !0) => Bt.update(l, o),
      stop: () => Wn(l),
      now: () => (Se.isProcessing ? Se.timestamp : De.now()),
    };
  },
  pv = (i, l, o = 10) => {
    let r = '';
    const c = Math.max(Math.round(l / o), 2);
    for (let h = 0; h < c; h++) r += Math.round(i(h / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${r.substring(0, r.length - 2)})`;
  },
  mo = 2e4;
function bd(i) {
  let l = 0;
  const o = 50;
  let r = i.next(l);
  for (; !r.done && l < mo;) ((l += o), (r = i.next(l)));
  return l >= mo ? 1 / 0 : l;
}
function Y2(i, l = 100, o) {
  const r = o({ ...i, keyframes: [0, l] }),
    c = Math.min(bd(r), mo);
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
function Vf(i, l) {
  return i * Math.sqrt(1 - l * l);
}
const q2 = 12;
function G2(i, l, o) {
  let r = o;
  for (let c = 1; c < q2; c++) r = r - i(r) / l(r);
  return r;
}
const bf = 0.001;
function X2({
  duration: i = Kt.duration,
  bounce: l = Kt.bounce,
  velocity: o = Kt.velocity,
  mass: r = Kt.mass,
}) {
  let c,
    h,
    d = 1 - l;
  ((d = zn(Kt.minDamping, Kt.maxDamping, d)),
    (i = zn(Kt.minDuration, Kt.maxDuration, on(i))),
    d < 1
      ? ((c = (g) => {
          const v = g * d,
            p = v * i,
            S = v - o,
            M = Vf(g, d),
            D = Math.exp(-p);
          return bf - (S / M) * D;
        }),
        (h = (g) => {
          const p = g * d * i,
            S = p * o + o,
            M = Math.pow(d, 2) * Math.pow(g, 2) * i,
            D = Math.exp(-p),
            _ = Vf(Math.pow(g, 2), d);
          return ((-c(g) + bf > 0 ? -1 : 1) * ((S - M) * D)) / _;
        }))
      : ((c = (g) => {
          const v = Math.exp(-g * i),
            p = (g - o) * i + 1;
          return -bf + v * p;
        }),
        (h = (g) => {
          const v = Math.exp(-g * i),
            p = (o - g) * (i * i);
          return v * p;
        })));
  const m = 5 / i,
    x = G2(c, h, m);
  if (((i = $e(i)), isNaN(x))) return { stiffness: Kt.stiffness, damping: Kt.damping, duration: i };
  {
    const g = Math.pow(x, 2) * r;
    return { stiffness: g, damping: d * 2 * Math.sqrt(r * g), duration: i };
  }
}
const Q2 = ['duration', 'bounce'],
  Z2 = ['stiffness', 'damping', 'mass'];
function C0(i, l) {
  return l.some((o) => i[o] !== void 0);
}
function K2(i) {
  let l = {
    velocity: Kt.velocity,
    stiffness: Kt.stiffness,
    damping: Kt.damping,
    mass: Kt.mass,
    isResolvedFromDuration: !1,
    ...i,
  };
  if (!C0(i, Z2) && C0(i, Q2))
    if (((l.velocity = 0), i.visualDuration)) {
      const o = i.visualDuration,
        r = (2 * Math.PI) / (o * 1.2),
        c = r * r,
        h = 2 * zn(0.05, 1, 1 - (i.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: Kt.mass, stiffness: c, damping: h };
    } else {
      const o = X2({ ...i, velocity: 0 });
      ((l = { ...l, ...o, mass: Kt.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function po(i = Kt.visualDuration, l = Kt.bounce) {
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
      isResolvedFromDuration: M,
    } = K2({ ...o, velocity: -on(o.velocity || 0) }),
    D = S || 0,
    _ = g / (2 * Math.sqrt(x * v)),
    z = d - h,
    V = on(Math.sqrt(x / v)),
    H = Math.abs(z) < 5;
  (r || (r = H ? Kt.restSpeed.granular : Kt.restSpeed.default),
    c || (c = H ? Kt.restDelta.granular : Kt.restDelta.default));
  let Y, G, P, ot, Q, X;
  if (_ < 1)
    ((P = Vf(V, _)),
      (ot = (D + _ * V * z) / P),
      (Y = (k) => {
        const mt = Math.exp(-_ * V * k);
        return d - mt * (ot * Math.sin(P * k) + z * Math.cos(P * k));
      }),
      (Q = _ * V * ot + z * P),
      (X = _ * V * z - ot * P),
      (G = (k) => Math.exp(-_ * V * k) * (Q * Math.sin(P * k) + X * Math.cos(P * k))));
  else if (_ === 1) {
    Y = (mt) => d - Math.exp(-V * mt) * (z + (D + V * z) * mt);
    const k = D + V * z;
    G = (mt) => Math.exp(-V * mt) * (V * k * mt - D);
  } else {
    const k = V * Math.sqrt(_ * _ - 1);
    Y = (Pt) => {
      const Ct = Math.exp(-_ * V * Pt),
        Z = Math.min(k * Pt, 300);
      return d - (Ct * ((D + _ * V * z) * Math.sinh(Z) + k * z * Math.cosh(Z))) / k;
    };
    const mt = (D + _ * V * z) / k,
      yt = _ * V * mt - z * k,
      ae = _ * V * z - mt * k;
    G = (Pt) => {
      const Ct = Math.exp(-_ * V * Pt),
        Z = Math.min(k * Pt, 300);
      return Ct * (yt * Math.sinh(Z) + ae * Math.cosh(Z));
    };
  }
  const it = {
    calculatedDuration: (M && p) || null,
    velocity: (k) => $e(G(k)),
    next: (k) => {
      if (!M && _ < 1) {
        const yt = Math.exp(-_ * V * k),
          ae = Math.sin(P * k),
          Pt = Math.cos(P * k),
          Ct = d - yt * (ot * ae + z * Pt),
          Z = $e(yt * (Q * ae + X * Pt));
        return (
          (m.done = Math.abs(Z) <= r && Math.abs(d - Ct) <= c),
          (m.value = m.done ? d : Ct),
          m
        );
      }
      const mt = Y(k);
      if (M) m.done = k >= p;
      else {
        const yt = $e(G(k));
        m.done = Math.abs(yt) <= r && Math.abs(d - mt) <= c;
      }
      return ((m.value = m.done ? d : mt), m);
    },
    toString: () => {
      const k = Math.min(bd(it), mo),
        mt = pv((yt) => it.next(k * yt).value, k, 30);
      return k + 'ms ' + mt;
    },
    toTransition: () => {},
  };
  return it;
}
po.applyToOptions = (i) => {
  const l = Y2(i, 100, po);
  return ((i.ease = l.ease), (i.duration = $e(l.duration)), (i.type = 'keyframes'), i);
};
const k2 = 5;
function yv(i, l, o) {
  const r = Math.max(l - k2, 0);
  return Pg(o - i(r), l - r);
}
function Uf({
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
    M = (X) => (m !== void 0 && X < m) || (x !== void 0 && X > x),
    D = (X) => (m === void 0 ? x : x === void 0 || Math.abs(m - X) < Math.abs(x - X) ? m : x);
  let _ = o * l;
  const z = p + _,
    V = d === void 0 ? z : d(z);
  V !== z && (_ = V - p);
  const H = (X) => -_ * Math.exp(-X / r),
    Y = (X) => V + H(X),
    G = (X) => {
      const it = H(X),
        k = Y(X);
      ((S.done = Math.abs(it) <= g), (S.value = S.done ? V : k));
    };
  let P, ot;
  const Q = (X) => {
    M(S.value) &&
      ((P = X),
      (ot = po({
        keyframes: [S.value, D(S.value)],
        velocity: yv(Y, X, S.value),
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
        let it = !1;
        return (
          !ot && P === void 0 && ((it = !0), G(X), Q(X)),
          P !== void 0 && X >= P ? ot.next(X - P) : (!it && G(X), S)
        );
      },
    }
  );
}
function J2(i, l, o) {
  const r = [],
    c = o || ja.mix || mv,
    h = i.length - 1;
  for (let d = 0; d < h; d++) {
    let m = c(i[d], i[d + 1]);
    if (l) {
      const x = Array.isArray(l) ? l[d] || rn : l;
      m = bs(x, m);
    }
    r.push(m);
  }
  return r;
}
function gv(i, l, { clamp: o = !0, ease: r, mixer: c } = {}) {
  const h = i.length;
  if ((Ao(h === l.length), h === 1)) return () => l[0];
  if (h === 2 && l[0] === l[1]) return () => l[1];
  const d = i[0] === i[1];
  i[0] > i[h - 1] && ((i = [...i].reverse()), (l = [...l].reverse()));
  const m = J2(l, r, c),
    x = m.length,
    g = (v) => {
      if (d && v < i[0]) return l[0];
      let p = 0;
      if (x > 1) for (; p < i.length - 2 && !(v < i[p + 1]); p++);
      const S = ps(i[p], i[p + 1], v);
      return m[p](S);
    };
  return o ? (v) => g(zn(i[0], i[h - 1], v)) : g;
}
function P2(i, l) {
  const o = i[i.length - 1];
  for (let r = 1; r <= l; r++) {
    const c = ps(0, l, r);
    i.push(Ut(o, 1, c));
  }
}
function F2(i) {
  const l = [0];
  return (P2(l, i.length - 1), l);
}
function $2(i, l) {
  return i.map((o) => o * l);
}
function W2(i, l) {
  return i.map(() => l || iv).splice(0, i.length - 1);
}
function os({ duration: i = 300, keyframes: l, times: o, ease: r = 'easeInOut' }) {
  const c = u2(r) ? r.map(S0) : S0(r),
    h = { done: !1, value: l[0] },
    d = $2(o && o.length === l.length ? o : F2(l), i),
    m = gv(d, l, { ease: Array.isArray(c) ? c : W2(l, c) });
  return { calculatedDuration: i, next: (x) => ((h.value = m(x)), (h.done = x >= i), h) };
}
const I2 = (i) => i !== null;
function No(i, { repeat: l, repeatType: o = 'loop' }, r, c = 1) {
  const h = i.filter(I2),
    m = c < 0 || (l && o !== 'loop' && l % 2 === 1) ? 0 : h.length - 1;
  return !m || r === void 0 ? h[m] : r;
}
const tT = { decay: Uf, inertia: Uf, tween: os, keyframes: os, spring: po };
function vv(i) {
  typeof i.type == 'string' && (i.type = tT[i.type]);
}
class Sd {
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
const eT = (i) => i / 100;
class yo extends Sd {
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
    vv(l);
    const { type: o = os, repeat: r = 0, repeatDelay: c = 0, repeatType: h, velocity: d = 0 } = l;
    let { keyframes: m } = l;
    const x = o || os;
    x !== os &&
      typeof m[0] != 'number' &&
      ((this.mixKeyframes = bs(eT, mv(m[0], m[1]))), (m = [0, 100]));
    const g = x({ ...l, keyframes: m });
    (h === 'mirror' &&
      (this.mirroredGenerator = x({ ...l, keyframes: [...m].reverse(), velocity: -d })),
      g.calculatedDuration === null && (g.calculatedDuration = bd(g)));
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
      repeatDelay: M,
      type: D,
      onUpdate: _,
      finalKeyframe: z,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      o ? (this.currentTime = l) : this.updateTime(l));
    const V = this.currentTime - g * (this.playbackSpeed >= 0 ? 1 : -1),
      H = this.playbackSpeed >= 0 ? V < 0 : V > c;
    ((this.currentTime = Math.max(V, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let Y = this.currentTime,
      G = r;
    if (p) {
      const X = Math.min(this.currentTime, c) / m;
      let it = Math.floor(X),
        k = X % 1;
      (!k && X >= 1 && (k = 1),
        k === 1 && it--,
        (it = Math.min(it, p + 1)),
        !!(it % 2) &&
          (S === 'reverse' ? ((k = 1 - k), M && (k -= M / m)) : S === 'mirror' && (G = d)),
        (Y = zn(0, 1, k) * m));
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
      Q && D !== Uf && (P.value = No(v, this.options, z, this.speed)),
      _ && _(P.value),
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
    return yv((r) => this.generator.next(r).value, l, o);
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
    const { driver: l = H2, startTime: o } = this.options;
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
function nT(i) {
  for (let l = 1; l < i.length; l++) i[l] ?? (i[l] = i[l - 1]);
}
const li = (i) => (i * 180) / Math.PI,
  Bf = (i) => {
    const l = li(Math.atan2(i[1], i[0]));
    return Lf(l);
  },
  aT = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (i) => (Math.abs(i[0]) + Math.abs(i[3])) / 2,
    rotate: Bf,
    rotateZ: Bf,
    skewX: (i) => li(Math.atan(i[1])),
    skewY: (i) => li(Math.atan(i[2])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[2])) / 2,
  },
  Lf = (i) => ((i = i % 360), i < 0 && (i += 360), i),
  M0 = Bf,
  D0 = (i) => Math.sqrt(i[0] * i[0] + i[1] * i[1]),
  j0 = (i) => Math.sqrt(i[4] * i[4] + i[5] * i[5]),
  iT = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: D0,
    scaleY: j0,
    scale: (i) => (D0(i) + j0(i)) / 2,
    rotateX: (i) => Lf(li(Math.atan2(i[6], i[5]))),
    rotateY: (i) => Lf(li(Math.atan2(-i[2], i[0]))),
    rotateZ: M0,
    rotate: M0,
    skewX: (i) => li(Math.atan(i[4])),
    skewY: (i) => li(Math.atan(i[1])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[4])) / 2,
  };
function Hf(i) {
  return i.includes('scale') ? 1 : 0;
}
function Yf(i, l) {
  if (!i || i === 'none') return Hf(l);
  const o = i.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let r, c;
  if (o) ((r = iT), (c = o));
  else {
    const m = i.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((r = aT), (c = m));
  }
  if (!c) return Hf(l);
  const h = r[l],
    d = c[1].split(',').map(sT);
  return typeof h == 'function' ? h(d) : d[h];
}
const lT = (i, l) => {
  const { transform: o = 'none' } = getComputedStyle(i);
  return Yf(o, l);
};
function sT(i) {
  return parseFloat(i.trim());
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
  O0 = (i) => i === sl || i === I,
  uT = new Set(['x', 'y', 'z']),
  oT = ul.filter((i) => !uT.has(i));
function rT(i) {
  const l = [];
  return (
    oT.forEach((o) => {
      const r = i.getValue(o);
      r !== void 0 && (l.push([o, r.get()]), r.set(o.startsWith('scale') ? 1 : 0));
    }),
    l
  );
}
const Da = {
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
  x: (i, { transform: l }) => Yf(l, 'x'),
  y: (i, { transform: l }) => Yf(l, 'y'),
};
Da.translateX = Da.x;
Da.translateY = Da.y;
const ui = new Set();
let qf = !1,
  Gf = !1,
  Xf = !1;
function xv() {
  if (Gf) {
    const i = Array.from(ui).filter((r) => r.needsMeasurement),
      l = new Set(i.map((r) => r.element)),
      o = new Map();
    (l.forEach((r) => {
      const c = rT(r);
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
  ((Gf = !1), (qf = !1), ui.forEach((i) => i.complete(Xf)), ui.clear());
}
function bv() {
  ui.forEach((i) => {
    (i.readKeyframes(), i.needsMeasurement && (Gf = !0));
  });
}
function cT() {
  ((Xf = !0), bv(), xv(), (Xf = !1));
}
class Td {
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
        ? (ui.add(this), qf || ((qf = !0), Bt.read(bv), Bt.resolveKeyframes(xv)))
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
    nT(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      ui.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (ui.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const fT = (i) => i.startsWith('--');
function Sv(i, l, o) {
  fT(l) ? i.style.setProperty(l, o) : (i.style[l] = o);
}
const dT = {};
function Tv(i, l) {
  const o = Jg(i);
  return () => dT[l] ?? o();
}
const hT = Tv(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  Ev = Tv(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  ls = ([i, l, o, r]) => `cubic-bezier(${i}, ${l}, ${o}, ${r})`,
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
function wv(i, l) {
  if (i)
    return typeof i == 'function'
      ? Ev()
        ? pv(i, l)
        : 'ease-out'
      : lv(i)
        ? ls(i)
        : Array.isArray(i)
          ? i.map((o) => wv(o, l) || R0.easeOut)
          : R0[i];
}
function mT(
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
  const p = wv(m, c);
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
function Av(i) {
  return typeof i == 'function' && 'applyToOptions' in i;
}
function pT({ type: i, ...l }) {
  return Av(i) && Ev()
    ? i.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class Nv extends Sd {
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
    const g = pT(l);
    ((this.animation = mT(o, r, c, g, h)),
      g.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !h)) {
          const v = No(c, this.options, m, this.speed);
          (this.updateMotionValue && this.updateMotionValue(v),
            Sv(o, r, v),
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
      l && hT()
        ? ((this.animation.timeline = l),
          o && (this.animation.rangeStart = o),
          r && (this.animation.rangeEnd = r),
          rn)
        : c(this)
    );
  }
}
const Cv = { anticipate: ev, backInOut: tv, circInOut: av };
function yT(i) {
  return i in Cv;
}
function gT(i) {
  typeof i.ease == 'string' && yT(i.ease) && (i.ease = Cv[i.ease]);
}
const Sf = 10;
class vT extends Nv {
  constructor(l) {
    (gT(l),
      vv(l),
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
      x = Math.max(Sf, De.now() - this.startTime),
      g = zn(0, Sf, x - Sf),
      v = m.sample(x).value,
      { name: p } = this.options;
    (h && p && Sv(h, p, v), o.setWithVelocity(m.sample(Math.max(0, x - g)).value, v, g), m.stop());
  }
}
const z0 = (i, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof i == 'number' ||
        Array.isArray(i) ||
        (typeof i == 'string' && (vn.test(i) || i === '0') && !i.startsWith('url('))
      );
function xT(i) {
  const l = i[0];
  if (i.length === 1) return !0;
  for (let o = 0; o < i.length; o++) if (i[o] !== l) return !0;
}
function bT(i, l, o, r) {
  const c = i[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const h = i[i.length - 1],
    d = z0(c, l),
    m = z0(h, l);
  return !d || !m ? !1 : xT(i) || ((o === 'spring' || Av(o)) && r);
}
function Qf(i) {
  ((i.duration = 0), (i.type = 'keyframes'));
}
const Mv = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  ST = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function TT(i) {
  for (let l = 0; l < i.length; l++) if (typeof i[l] == 'string' && ST.test(i[l])) return !0;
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
  wT = Jg(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function AT(i) {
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
    wT() &&
    o &&
    (Mv.has(o) || (ET.has(o) && TT(m))) &&
    (o !== 'transform' || !v) &&
    !g &&
    !r &&
    c !== 'mirror' &&
    h !== 0 &&
    d !== 'inertia'
  );
}
const NT = 40;
class CT extends Sd {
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
        var _, z;
        (this._animation &&
          (this._animation.stop(), (_ = this.stopTimeline) == null || _.call(this)),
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
      M = (v == null ? void 0 : v.KeyframeResolver) || Td;
    ((this.keyframeResolver = new M(
      m,
      (_, z, V) => this.onKeyframesResolved(_, z, S, !V),
      x,
      g,
      v
    )),
      (D = this.keyframeResolver) == null || D.scheduleResolve());
  }
  onKeyframesResolved(l, o, r, c) {
    var V, H;
    this.keyframeResolver = void 0;
    const { name: h, type: d, velocity: m, delay: x, isHandoff: g, onUpdate: v } = r;
    this.resolvedAt = De.now();
    let p = !0;
    bT(l, h, d, m) ||
      ((p = !1),
      (ja.instantAnimations || !x) && (v == null || v(No(l, r, o))),
      (l[0] = l[l.length - 1]),
      Qf(r),
      (r.repeat = 0));
    const M = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > NT
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: o,
        ...r,
        keyframes: l,
      },
      D = p && !g && AT(M),
      _ = (H = (V = M.motionValue) == null ? void 0 : V.owner) == null ? void 0 : H.current;
    let z;
    if (D)
      try {
        z = new vT({ ...M, element: _ });
      } catch {
        z = new yo(M);
      }
    else z = new yo(M);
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
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), cT()),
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
function Dv(i, l, o, r = 0, c = 1) {
  const h = Array.from(i)
      .sort((g, v) => g.sortNodePosition(v))
      .indexOf(l),
    d = i.size,
    m = (d - 1) * r;
  return typeof o == 'function' ? o(h, d) : c === 1 ? h * r : m - h * r;
}
const _0 = 30,
  MT = (i) => !isNaN(parseFloat(i)),
  rs = { current: void 0 };
class DT {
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
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = MT(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, o) {
    this.events[l] || (this.events[l] = new hd());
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
    return Pg(parseFloat(this.current) - parseFloat(this.prevFrameValue), o);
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
function ri(i, l) {
  return new DT(i, l);
}
function jv(i, l) {
  if (i != null && i.inherit && l) {
    const { inherit: o, ...r } = i;
    return { ...l, ...r };
  }
  return i;
}
function Ed(i, l) {
  const o = (i == null ? void 0 : i[l]) ?? (i == null ? void 0 : i.default) ?? i;
  return o !== i ? jv(o, i) : o;
}
const jT = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  OT = (i) => ({
    type: 'spring',
    stiffness: 550,
    damping: i === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  RT = { type: 'keyframes', duration: 0.8 },
  zT = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  _T = (i, { keyframes: l }) =>
    l.length > 2 ? RT : ol.has(i) ? (i.startsWith('scale') ? OT(l[1]) : jT) : zT,
  VT = new Set([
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
function UT(i) {
  for (const l in i) if (!VT.has(l)) return !0;
  return !1;
}
const wd =
    (i, l, o, r = {}, c, h) =>
    (d) => {
      const m = Ed(r, i) || {},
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
        name: i,
        motionValue: l,
        element: h ? void 0 : c,
      };
      (UT(m) || Object.assign(v, _T(i, v)),
        v.duration && (v.duration = $e(v.duration)),
        v.repeatDelay && (v.repeatDelay = $e(v.repeatDelay)),
        v.from !== void 0 && (v.keyframes[0] = v.from));
      let p = !1;
      if (
        ((v.type === !1 || (v.duration === 0 && !v.repeatDelay)) &&
          (Qf(v), v.delay === 0 && (p = !0)),
        (ja.instantAnimations ||
          ja.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          m.skipAnimations) &&
          ((p = !0), Qf(v), (v.delay = 0)),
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
      return m.isSync ? new yo(v) : new CT(v);
    },
  BT = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function LT(i) {
  const l = BT.exec(i);
  if (!l) return [,];
  const [, o, r, c] = l;
  return [`--${o ?? r}`, c];
}
function Ov(i, l, o = 1) {
  const [r, c] = LT(i);
  if (!r) return;
  const h = window.getComputedStyle(l).getPropertyValue(r);
  if (h) {
    const d = h.trim();
    return Zg(d) ? parseFloat(d) : d;
  }
  return yd(c) ? Ov(c, l, o + 1) : c;
}
function V0(i) {
  const l = [{}, {}];
  return (
    i == null ||
      i.values.forEach((o, r) => {
        ((l[0][r] = o.get()), (l[1][r] = o.getVelocity()));
      }),
    l
  );
}
function Ad(i, l, o, r) {
  if (typeof l == 'function') {
    const [c, h] = V0(r);
    l = l(o !== void 0 ? o : i.custom, c, h);
  }
  if ((typeof l == 'string' && (l = i.variants && i.variants[l]), typeof l == 'function')) {
    const [c, h] = V0(r);
    l = l(o !== void 0 ? o : i.custom, c, h);
  }
  return l;
}
function oi(i, l, o) {
  const r = i.getProps();
  return Ad(r, l, o !== void 0 ? o : r.custom, i);
}
const Rv = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...ul]),
  Zf = (i) => Array.isArray(i);
function HT(i, l, o) {
  i.hasValue(l) ? i.getValue(l).set(o) : i.addValue(l, ri(o));
}
function YT(i) {
  return Zf(i) ? i[i.length - 1] || 0 : i;
}
function qT(i, l) {
  const o = oi(i, l);
  let { transitionEnd: r = {}, transition: c = {}, ...h } = o || {};
  h = { ...h, ...r };
  for (const d in h) {
    const m = YT(h[d]);
    HT(i, d, m);
  }
}
const fe = (i) => !!(i && i.getVelocity);
function GT(i) {
  return !!(fe(i) && i.add);
}
function Kf(i, l) {
  const o = i.getValue('willChange');
  if (GT(o)) return o.add(l);
  if (!o && ja.WillChange) {
    const r = new ja.WillChange('auto');
    (i.addValue('willChange', r), r.add(l));
  }
}
function Nd(i) {
  return i.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const XT = 'framerAppearId',
  zv = 'data-' + Nd(XT);
function _v(i) {
  return i.props[zv];
}
function QT({ protectedKeys: i, needsAnimating: l }, o) {
  const r = i.hasOwnProperty(o) && l[o] !== !0;
  return ((l[o] = !1), r);
}
function Vv(i, l, { delay: o = 0, transitionOverride: r, type: c } = {}) {
  let { transition: h, transitionEnd: d, ...m } = l;
  const x = i.getDefaultTransition();
  h = h ? jv(h, x) : x;
  const g = h == null ? void 0 : h.reduceMotion,
    v = h == null ? void 0 : h.skipAnimations;
  r && (h = r);
  const p = [],
    S = c && i.animationState && i.animationState.getState()[c],
    M = h == null ? void 0 : h.path;
  M && M.animateVisualElement(i, m, h, o, p);
  for (const D in m) {
    const _ = i.getValue(D, i.latestValues[D] ?? null),
      z = m[D];
    if (z === void 0 || (S && QT(S, D))) continue;
    const V = { delay: o, ...Ed(h || {}, D) };
    v && (V.skipAnimations = !0);
    const H = _.get();
    if (H !== void 0 && !_.isAnimating() && !Array.isArray(z) && z === H && !V.velocity) {
      Bt.update(() => _.set(z));
      continue;
    }
    let Y = !1;
    if (window.MotionHandoffAnimation) {
      const ot = _v(i);
      if (ot) {
        const Q = window.MotionHandoffAnimation(ot, D, Bt);
        Q !== null && ((V.startTime = Q), (Y = !0));
      }
    }
    Kf(i, D);
    const G = g ?? i.shouldReduceMotion;
    _.start(wd(D, _, z, G && Rv.has(D) ? { type: !1 } : V, i, Y));
    const P = _.animation;
    P && p.push(P);
  }
  if (d) {
    const D = () =>
      Bt.update(() => {
        d && qT(i, d);
      });
    p.length ? Promise.all(p).then(D) : D();
  }
  return p;
}
function kf(i, l, o = {}) {
  var x;
  const r = oi(
    i,
    l,
    o.type === 'exit' ? ((x = i.presenceContext) == null ? void 0 : x.custom) : void 0
  );
  let { transition: c = i.getDefaultTransition() || {} } = r || {};
  o.transitionOverride && (c = o.transitionOverride);
  const h = r ? () => Promise.all(Vv(i, r, o)) : () => Promise.resolve(),
    d =
      i.variantChildren && i.variantChildren.size
        ? (g = 0) => {
            const { delayChildren: v = 0, staggerChildren: p, staggerDirection: S } = c;
            return ZT(i, l, g, v, p, S, o);
          }
        : () => Promise.resolve(),
    { when: m } = c;
  if (m) {
    const [g, v] = m === 'beforeChildren' ? [h, d] : [d, h];
    return g().then(() => v());
  } else return Promise.all([h(), d(o.delay)]);
}
function ZT(i, l, o = 0, r = 0, c = 0, h = 1, d) {
  const m = [];
  for (const x of i.variantChildren)
    (x.notify('AnimationStart', l),
      m.push(
        kf(x, l, {
          ...d,
          delay: o + (typeof r == 'function' ? 0 : r) + Dv(i.variantChildren, x, r, c, h),
        }).then(() => x.notify('AnimationComplete', l))
      ));
  return Promise.all(m);
}
function KT(i, l, o = {}) {
  i.notify('AnimationStart', l);
  let r;
  if (Array.isArray(l)) {
    const c = l.map((h) => kf(i, h, o));
    r = Promise.all(c);
  } else if (typeof l == 'string') r = kf(i, l, o);
  else {
    const c = typeof l == 'function' ? oi(i, l, o.custom) : l;
    r = Promise.all(Vv(i, c, o));
  }
  return r.then(() => {
    i.notify('AnimationComplete', l);
  });
}
const kT = { test: (i) => i === 'auto', parse: (i) => i },
  Uv = (i) => (l) => l.test(i),
  Bv = [sl, I, Rn, Fn, b2, x2, kT],
  U0 = (i) => Bv.find(Uv(i));
function JT(i) {
  return typeof i == 'number' ? i === 0 : i !== null ? i === 'none' || i === '0' || kg(i) : !0;
}
const PT = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function FT(i) {
  const [l, o] = i.slice(0, -1).split('(');
  if (l === 'drop-shadow') return i;
  const [r] = o.match(gd) || [];
  if (!r) return i;
  const c = o.replace(r, '');
  let h = PT.has(l) ? 1 : 0;
  return (r !== o && (h *= 100), l + '(' + h + c + ')');
}
const $T = /\b([a-z-]*)\(.*?\)/gu,
  Jf = {
    ...vn,
    getAnimatableNone: (i) => {
      const l = i.match($T);
      return l ? l.map(FT).join(' ') : i;
    },
  },
  Pf = {
    ...vn,
    getAnimatableNone: (i) => {
      const l = vn.parse(i);
      return vn.createTransformer(i)(
        l.map((r) => (typeof r == 'number' ? 0 : typeof r == 'object' ? { ...r, alpha: 1 } : r))
      );
    },
  },
  B0 = { ...sl, transform: Math.round },
  WT = {
    rotate: Fn,
    pathRotation: Fn,
    rotateX: Fn,
    rotateY: Fn,
    rotateZ: Fn,
    scale: Wu,
    scaleX: Wu,
    scaleY: Wu,
    scaleZ: Wu,
    skew: Fn,
    skewX: Fn,
    skewY: Fn,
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
    originX: E0,
    originY: E0,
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
    ...WT,
    zIndex: B0,
    fillOpacity: ys,
    strokeOpacity: ys,
    numOctaves: B0,
  },
  IT = {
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
    filter: Jf,
    WebkitFilter: Jf,
    mask: Pf,
    WebkitMask: Pf,
  },
  Lv = (i) => IT[i],
  t3 = new Set([Jf, Pf]);
function Hv(i, l) {
  let o = Lv(i);
  return (t3.has(o) || (o = vn), o.getAnimatableNone ? o.getAnimatableNone(l) : void 0);
}
const e3 = new Set(['auto', 'none', '0']);
function n3(i, l, o) {
  let r = 0,
    c;
  for (; r < i.length && !c;) {
    const h = i[r];
    (typeof h == 'string' && !e3.has(h) && ll(h).values.length && (c = i[r]), r++);
  }
  if (c && o) for (const h of l) i[h] = Hv(o, c);
}
class a3 extends Td {
  constructor(l, o, r, c, h) {
    super(l, o, r, c, h, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: o, name: r } = this;
    if (!o || !o.current) return;
    super.readKeyframes();
    for (let v = 0; v < l.length; v++) {
      let p = l[v];
      if (typeof p == 'string' && ((p = p.trim()), yd(p))) {
        const S = Ov(p, o.current);
        (S !== void 0 && (l[v] = S), v === l.length - 1 && (this.finalKeyframe = p));
      }
    }
    if ((this.resolveNoneKeyframes(), !Rv.has(r) || l.length !== 2)) return;
    const [c, h] = l,
      d = U0(c),
      m = U0(h),
      x = T0(c),
      g = T0(h);
    if (x !== g && Da[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== m)
      if (O0(d) && O0(m))
        for (let v = 0; v < l.length; v++) {
          const p = l[v];
          typeof p == 'string' && (l[v] = parseFloat(p));
        }
      else Da[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: o } = this,
      r = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || JT(l[c])) && r.push(c);
    r.length && n3(l, r, o);
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: o, name: r } = this;
    if (!l || !l.current) return;
    (r === 'height' && (this.suspendedScrollY = window.pageYOffset),
      (this.measuredOrigin = Da[r](l.measureViewportBox(), window.getComputedStyle(l.current))),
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
    ((r[h] = Da[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      d !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = d),
      (m = this.removedTransforms) != null &&
        m.length &&
        this.removedTransforms.forEach(([x, g]) => {
          l.getValue(x).set(g);
        }),
      this.resolveNoneKeyframes());
  }
}
const Cd = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function Yv(i, l, o) {
  if (i == null) return [];
  if (i instanceof EventTarget) return [i];
  if (typeof i == 'string') {
    let r = document;
    const c = (o == null ? void 0 : o[i]) ?? r.querySelectorAll(i);
    return c ? Array.from(c) : [];
  }
  return Array.from(i).filter((r) => r != null);
}
const Ff = (i, l) => (l && typeof i == 'number' ? l.transform(i) : i);
function io(i) {
  return Kg(i) && 'offsetHeight' in i && !('ownerSVGElement' in i);
}
const { schedule: Md } = sv(queueMicrotask, !1),
  gn = { x: !1, y: !1 };
function qv() {
  return gn.x || gn.y;
}
function i3(i) {
  return i === 'x' || i === 'y'
    ? gn[i]
      ? null
      : ((gn[i] = !0),
        () => {
          gn[i] = !1;
        })
    : gn.x || gn.y
      ? null
      : ((gn.x = gn.y = !0),
        () => {
          gn.x = gn.y = !1;
        });
}
function Gv(i, l) {
  const o = Yv(i),
    r = new AbortController(),
    c = { passive: !0, ...l, signal: r.signal };
  return [o, c, () => r.abort()];
}
function l3(i) {
  return !(i.pointerType === 'touch' || qv());
}
function s3(i, l, o = {}) {
  const [r, c, h] = Gv(i, o);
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
        M = () => {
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
        _ = (z) => {
          if (!l3(z)) return;
          x = !1;
          const V = l(d, z);
          typeof V == 'function' && ((g = V), d.addEventListener('pointerleave', D, c));
        };
      (d.addEventListener('pointerenter', _, c), d.addEventListener('pointerdown', M, c));
    }),
    h
  );
}
const Xv = (i, l) => (l ? (i === l ? !0 : Xv(i, l.parentElement)) : !1),
  Dd = (i) =>
    i.pointerType === 'mouse' ? typeof i.button != 'number' || i.button <= 0 : i.isPrimary !== !1,
  u3 = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function o3(i) {
  return u3.has(i.tagName) || i.isContentEditable === !0;
}
const r3 = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function c3(i) {
  return r3.has(i.tagName) || i.isContentEditable === !0;
}
const lo = new WeakSet();
function L0(i) {
  return (l) => {
    l.key === 'Enter' && i(l);
  };
}
function Tf(i, l) {
  i.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const f3 = (i, l) => {
  const o = i.currentTarget;
  if (!o) return;
  const r = L0(() => {
    if (lo.has(o)) return;
    Tf(o, 'down');
    const c = L0(() => {
        Tf(o, 'up');
      }),
      h = () => Tf(o, 'cancel');
    (o.addEventListener('keyup', c, l), o.addEventListener('blur', h, l));
  });
  (o.addEventListener('keydown', r, l),
    o.addEventListener('blur', () => o.removeEventListener('keydown', r), l));
};
function H0(i) {
  return Dd(i) && !qv();
}
const Y0 = new WeakSet();
function d3(i, l, o = {}) {
  const [r, c, h] = Gv(i, o),
    d = (m) => {
      const x = m.currentTarget;
      if (!H0(m) || Y0.has(m)) return;
      (lo.add(x), o.stopPropagation && Y0.add(m));
      const g = l(x, m),
        v = { ...c, capture: !0 },
        p = (D, _) => {
          (window.removeEventListener('pointerup', S, v),
            window.removeEventListener('pointercancel', M, v),
            lo.has(x) && lo.delete(x),
            H0(D) && typeof g == 'function' && g(D, { success: _ }));
        },
        S = (D) => {
          p(D, x === window || x === document || o.useGlobalTarget || Xv(x, D.target));
        },
        M = (D) => {
          p(D, !1);
        };
      (window.addEventListener('pointerup', S, v), window.addEventListener('pointercancel', M, v));
    };
  return (
    r.forEach((m) => {
      ((o.useGlobalTarget ? window : m).addEventListener('pointerdown', d, c),
        io(m) &&
          (m.addEventListener('focus', (g) => f3(g, c)),
          !o3(m) && !m.hasAttribute('tabindex') && (m.tabIndex = 0)));
    }),
    h
  );
}
function jd(i) {
  return Kg(i) && 'ownerSVGElement' in i;
}
const so = new WeakMap();
let Ma;
const Qv = (i, l, o) => (r, c) =>
    c && c[0] ? c[0][i + 'Size'] : jd(r) && 'getBBox' in r ? r.getBBox()[l] : r[o],
  h3 = Qv('inline', 'width', 'offsetWidth'),
  m3 = Qv('block', 'height', 'offsetHeight');
function p3({ target: i, borderBoxSize: l }) {
  var o;
  (o = so.get(i)) == null ||
    o.forEach((r) => {
      r(i, {
        get width() {
          return h3(i, l);
        },
        get height() {
          return m3(i, l);
        },
      });
    });
}
function y3(i) {
  i.forEach(p3);
}
function g3() {
  typeof ResizeObserver > 'u' || (Ma = new ResizeObserver(y3));
}
function v3(i, l) {
  Ma || g3();
  const o = Yv(i);
  return (
    o.forEach((r) => {
      let c = so.get(r);
      (c || ((c = new Set()), so.set(r, c)), c.add(l), Ma == null || Ma.observe(r));
    }),
    () => {
      o.forEach((r) => {
        const c = so.get(r);
        (c == null || c.delete(l), (c != null && c.size) || Ma == null || Ma.unobserve(r));
      });
    }
  );
}
const uo = new Set();
let al;
function x3() {
  ((al = () => {
    const i = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    uo.forEach((l) => l(i));
  }),
    window.addEventListener('resize', al));
}
function b3(i) {
  return (
    uo.add(i),
    al || x3(),
    () => {
      (uo.delete(i),
        !uo.size &&
          typeof al == 'function' &&
          (window.removeEventListener('resize', al), (al = void 0)));
    }
  );
}
function q0(i, l) {
  return typeof i == 'function' ? b3(i) : v3(i, l);
}
function S3(i) {
  return jd(i) && i.tagName === 'svg';
}
function T3(...i) {
  const l = !Array.isArray(i[0]),
    o = l ? 0 : -1,
    r = i[0 + o],
    c = i[1 + o],
    h = i[2 + o],
    d = i[3 + o],
    m = gv(c, h, d);
  return l ? m(r) : m;
}
const E3 = [...Bv, ne, vn],
  w3 = (i) => E3.find(Uv(i)),
  G0 = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  il = () => ({ x: G0(), y: G0() }),
  X0 = () => ({ min: 0, max: 0 }),
  le = () => ({ x: X0(), y: X0() }),
  A3 = new WeakMap();
function Co(i) {
  return i !== null && typeof i == 'object' && typeof i.start == 'function';
}
function gs(i) {
  return typeof i == 'string' || Array.isArray(i);
}
const Od = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  Rd = ['initial', ...Od];
function Mo(i) {
  return Co(i.animate) || Rd.some((l) => gs(i[l]));
}
function Zv(i) {
  return !!(Mo(i) || i.variants);
}
function N3(i, l, o) {
  for (const r in l) {
    const c = l[r],
      h = o[r];
    if (fe(c)) i.addValue(r, c);
    else if (fe(h)) i.addValue(r, ri(c, { owner: i }));
    else if (h !== c)
      if (i.hasValue(r)) {
        const d = i.getValue(r);
        d.liveStyle === !0 ? d.jump(c) : d.hasAnimated || d.set(c);
      } else {
        const d = i.getStaticValue(r);
        i.addValue(r, ri(d !== void 0 ? d : c, { owner: i }));
      }
  }
  for (const r in o) l[r] === void 0 && i.removeValue(r);
  return l;
}
const $f = { current: null },
  Kv = { current: !1 },
  C3 = typeof window < 'u';
function M3() {
  if (((Kv.current = !0), !!C3))
    if (window.matchMedia) {
      const i = window.matchMedia('(prefers-reduced-motion)'),
        l = () => ($f.current = i.matches);
      (i.addEventListener('change', l), l());
    } else $f.current = !1;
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
function kv(i) {
  vo = i;
}
function D3() {
  return vo;
}
class j3 {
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
      (this.KeyframeResolver = Td),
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
        const M = De.now();
        this.renderScheduledAt < M &&
          ((this.renderScheduledAt = M), Bt.render(this.render, !1, !0));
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
      (this.isVariantNode = Zv(o)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: p, ...S } = this.scrapeMotionValuesFromProps(o, {}, this);
    for (const M in S) {
      const D = S[M];
      g[M] !== void 0 && fe(D) && D.set(g[M]);
    }
  }
  mount(l) {
    var o, r;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((o = this.values.get(c)) == null || o.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      A3.set(l, this),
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
          : (Kv.current || M3(), (this.shouldReduceMotion = $f.current)),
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
      o.accelerate && Mv.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: d, keyframes: m, times: x, ease: g, duration: v } = o.accelerate,
        p = new Nv({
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
    ((this.prevMotionValues = N3(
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
        ((r = ri(o === null ? void 0 : o, { owner: this })), this.addValue(l, r)),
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
        (typeof r == 'string' && (Zg(r) || kg(r))
          ? (r = parseFloat(r))
          : !w3(r) && vn.test(o) && (r = Hv(l, o)),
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
      const d = Ad(this.props, o, (h = this.presenceContext) == null ? void 0 : h.custom);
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
    return (this.events[l] || (this.events[l] = new hd()), this.events[l].add(o));
  }
  notify(l, ...o) {
    this.events[l] && this.events[l].notify(...o);
  }
  scheduleRenderMicrotask() {
    Md.render(this.render);
  }
}
class Jv extends j3 {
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
class Oa {
  constructor(l) {
    ((this.isMounted = !1), (this.node = l));
  }
  update() {}
}
function Pv({ top: i, left: l, right: o, bottom: r }) {
  return { x: { min: l, max: o }, y: { min: i, max: r } };
}
function O3({ x: i, y: l }) {
  return { top: l.min, right: i.max, bottom: l.max, left: i.min };
}
function R3(i, l) {
  if (!l) return i;
  const o = l({ x: i.left, y: i.top }),
    r = l({ x: i.right, y: i.bottom });
  return { top: o.y, left: o.x, bottom: r.y, right: r.x };
}
function Ef(i) {
  return i === void 0 || i === 1;
}
function Wf({ scale: i, scaleX: l, scaleY: o }) {
  return !Ef(i) || !Ef(l) || !Ef(o);
}
function ai(i) {
  return Wf(i) || Fv(i) || i.z || i.rotate || i.rotateX || i.rotateY || i.skewX || i.skewY;
}
function Fv(i) {
  return Z0(i.x) || Z0(i.y);
}
function Z0(i) {
  return i && i !== '0%';
}
function xo(i, l, o) {
  const r = i - o,
    c = l * r;
  return o + c;
}
function K0(i, l, o, r, c) {
  return (c !== void 0 && (i = xo(i, c, r)), xo(i, o, r) + l);
}
function If(i, l = 0, o = 1, r, c) {
  ((i.min = K0(i.min, l, o, r, c)), (i.max = K0(i.max, l, o, r, c)));
}
function $v(i, { x: l, y: o }) {
  (If(i.x, l.translate, l.scale, l.originPoint), If(i.y, o.translate, o.scale, o.originPoint));
}
const k0 = 0.999999999999,
  J0 = 1.0000000000001;
function z3(i, l, o, r = !1) {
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
        (On(i.x, -h.scroll.offset.x), On(i.y, -h.scroll.offset.y)),
      d && ((l.x *= d.x.scale), (l.y *= d.y.scale), $v(i, d)),
      r &&
        ai(h.latestValues) &&
        oo(i, h.latestValues, (m = h.layout) == null ? void 0 : m.layoutBox));
  }
  (l.x < J0 && l.x > k0 && (l.x = 1), l.y < J0 && l.y > k0 && (l.y = 1));
}
function On(i, l) {
  ((i.min += l), (i.max += l));
}
function P0(i, l, o, r, c = 0.5) {
  const h = Ut(i.min, i.max, c);
  If(i, l, o, h, r);
}
function F0(i, l) {
  return typeof i == 'string' ? (parseFloat(i) / 100) * (l.max - l.min) : i;
}
function oo(i, l, o) {
  const r = o ?? i;
  (P0(i.x, F0(l.x, r.x), l.scaleX, l.scale, l.originX),
    P0(i.y, F0(l.y, r.y), l.scaleY, l.scale, l.originY));
}
function Wv(i, l) {
  return Pv(R3(i.getBoundingClientRect(), l));
}
function _3(i, l, o) {
  const r = Wv(i, o),
    { scroll: c } = l;
  return (c && (On(r.x, c.offset.x), On(r.y, c.offset.y)), r);
}
const V3 = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  U3 = ul.length;
function B3(i, l, o) {
  let r = '',
    c = !0;
  for (let d = 0; d < U3; d++) {
    const m = ul[d],
      x = i[m];
    if (x === void 0) continue;
    let g = !0;
    if (typeof x == 'number') g = x === (m.startsWith('scale') ? 1 : 0);
    else {
      const v = parseFloat(x);
      g = m.startsWith('scale') ? v === 1 : v === 0;
    }
    if (!g || o) {
      const v = Ff(x, go[m]);
      if (!g) {
        c = !1;
        const p = V3[m] || m;
        r += `${p}(${v}) `;
      }
      o && (l[m] = v);
    }
  }
  const h = i.pathRotation;
  return (
    h && ((c = !1), (r += `rotate(${Ff(h, go.pathRotation)}) `)),
    (r = r.trim()),
    o ? (r = o(l, c ? '' : r)) : c && (r = 'none'),
    r
  );
}
function zd(i, l, o) {
  const { style: r, vars: c, transformOrigin: h } = i;
  let d = !1,
    m = !1;
  for (const x in l) {
    const g = l[x];
    if (ol.has(x)) {
      d = !0;
      continue;
    } else if (ov(x)) {
      c[x] = g;
      continue;
    } else {
      const v = Ff(g, go[x]);
      x.startsWith('origin') ? ((m = !0), (h[x] = v)) : (r[x] = v);
    }
  }
  if (
    (l.transform ||
      (d || o ? (r.transform = B3(l, i.transform, o)) : r.transform && (r.transform = 'none')),
    m)
  ) {
    const { originX: x = '50%', originY: g = '50%', originZ: v = 0 } = h;
    r.transformOrigin = `${x} ${g} ${v}`;
  }
}
function Iv(i, { style: l, vars: o }, r, c) {
  const h = i.style;
  let d;
  for (d in l) h[d] = l[d];
  c == null || c.applyProjectionStyles(h, r);
  for (d in o) h.setProperty(d, o[d]);
}
function $0(i, l) {
  return l.max === l.min ? 0 : (i / (l.max - l.min)) * 100;
}
const is = {
    correct: (i, l) => {
      if (!l.target) return i;
      if (typeof i == 'string')
        if (I.test(i)) i = parseFloat(i);
        else return i;
      const o = $0(i, l.target.x),
        r = $0(i, l.target.y);
      return `${o}% ${r}%`;
    },
  },
  L3 = {
    correct: (i, { treeScale: l, projectionDelta: o }) => {
      const r = i,
        c = vn.parse(i);
      if (c.length > 5) return r;
      const h = vn.createTransformer(i),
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
  td = {
    borderRadius: { ...is, applyTo: [...Cd] },
    borderTopLeftRadius: is,
    borderTopRightRadius: is,
    borderBottomLeftRadius: is,
    borderBottomRightRadius: is,
    boxShadow: L3,
  };
function t1(i, { layout: l, layoutId: o }) {
  return (
    ol.has(i) || i.startsWith('origin') || ((l || o !== void 0) && (!!td[i] || i === 'opacity'))
  );
}
function _d(i, l, o) {
  var d;
  const r = i.style,
    c = l == null ? void 0 : l.style,
    h = {};
  if (!r) return h;
  for (const m in r)
    (fe(r[m]) ||
      (c && fe(c[m])) ||
      t1(m, i) ||
      ((d = o == null ? void 0 : o.getValue(m)) == null ? void 0 : d.liveStyle) !== void 0) &&
      (h[m] = r[m]);
  return h;
}
function H3(i) {
  return window.getComputedStyle(i);
}
class Y3 extends Jv {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = Iv));
  }
  mount(l) {
    (Ao(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, o) {
    var r;
    if (ol.has(o)) return (r = this.projection) != null && r.isProjecting ? Hf(o) : lT(l, o);
    {
      const c = H3(l),
        h = (ov(o) ? c.getPropertyValue(o) : c[o]) || 0;
      return typeof h == 'string' ? h.trim() : h;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: o }) {
    return Wv(l, o);
  }
  build(l, o, r) {
    zd(l, o, r.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return _d(l, o, r);
  }
}
const q3 = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  G3 = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function X3(i, l, o = 1, r = 0, c = !0) {
  i.pathLength = 1;
  const h = c ? q3 : G3;
  ((i[h.offset] = `${-r}`), (i[h.array] = `${l} ${o}`));
}
const Q3 = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function e1(
  i,
  { attrX: l, attrY: o, attrScale: r, pathLength: c, pathSpacing: h = 1, pathOffset: d = 0, ...m },
  x,
  g,
  v
) {
  if ((zd(i, m, g), x)) {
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
  for (const M of Q3) p[M] !== void 0 && ((S[M] = p[M]), delete p[M]);
  (l !== void 0 && (p.x = l),
    o !== void 0 && (p.y = o),
    r !== void 0 && (p.scale = r),
    c !== void 0 && X3(p, c, h, d, !1));
}
const n1 = new Set([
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
  a1 = (i) => typeof i == 'string' && i.toLowerCase() === 'svg';
function Z3(i, l, o, r) {
  Iv(i, l, void 0, r);
  for (const c in l.attrs) i.setAttribute(n1.has(c) ? c : Nd(c), l.attrs[c]);
}
function i1(i, l, o) {
  const r = _d(i, l, o);
  for (const c in i)
    if (fe(i[c]) || fe(l[c])) {
      const h = ul.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      r[h] = i[c];
    }
  return r;
}
class K3 extends Jv {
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
      const r = Lv(o);
      return (r && r.default) || 0;
    }
    return ((o = n1.has(o) ? o : Nd(o)), l.getAttribute(o));
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return i1(l, o, r);
  }
  build(l, o, r) {
    e1(l, o, this.isSVGTag, r.transformTemplate, r.style);
  }
  renderInstance(l, o, r, c) {
    Z3(l, o, r, c);
  }
  mount(l) {
    ((this.isSVGTag = a1(l.tagName)), super.mount(l));
  }
}
const k3 = Rd.length;
function l1(i) {
  if (!i) return;
  if (!i.isControllingVariants) {
    const o = i.parent ? l1(i.parent) || {} : {};
    return (i.props.initial !== void 0 && (o.initial = i.props.initial), o);
  }
  const l = {};
  for (let o = 0; o < k3; o++) {
    const r = Rd[o],
      c = i.props[r];
    (gs(c) || c === !1) && (l[r] = c);
  }
  return l;
}
function s1(i, l) {
  if (!Array.isArray(l)) return !1;
  const o = l.length;
  if (o !== i.length) return !1;
  for (let r = 0; r < o; r++) if (l[r] !== i[r]) return !1;
  return !0;
}
const J3 = [...Od].reverse(),
  P3 = Od.length;
function F3(i) {
  return (l) => Promise.all(l.map(({ animation: o, options: r }) => KT(i, o, r)));
}
function $3(i) {
  let l = F3(i),
    o = W0(),
    r = !0,
    c = !1;
  const h = (g) => (v, p) => {
    var M;
    const S = oi(
      i,
      p,
      g === 'exit' ? ((M = i.presenceContext) == null ? void 0 : M.custom) : void 0
    );
    if (S) {
      const { transition: D, transitionEnd: _, ...z } = S;
      v = { ...v, ...z, ..._ };
    }
    return v;
  };
  function d(g) {
    l = g(i);
  }
  function m(g) {
    const { props: v } = i,
      p = l1(i.parent) || {},
      S = [],
      M = new Set();
    let D = {},
      _ = 1 / 0;
    for (let V = 0; V < P3; V++) {
      const H = J3[V],
        Y = o[H],
        G = v[H] !== void 0 ? v[H] : p[H],
        P = gs(G),
        ot = H === g ? Y.isActive : null;
      ot === !1 && (_ = V);
      let Q = G === p[H] && G !== v[H] && P;
      if (
        (Q && (r || c) && i.manuallyAnimateOnMount && (Q = !1),
        (Y.protectedKeys = { ...D }),
        (!Y.isActive && ot === null) || (!G && !Y.prevProp) || Co(G) || typeof G == 'boolean')
      )
        continue;
      if (H === 'exit' && Y.isActive && ot !== !0) {
        Y.prevResolvedValues && (D = { ...D, ...Y.prevResolvedValues });
        continue;
      }
      const X = W3(Y.prevProp, G);
      let it = X || (H === g && Y.isActive && !Q && P) || (V > _ && P),
        k = !1;
      const mt = Array.isArray(G) ? G : [G];
      let yt = mt.reduce(h(H), {});
      ot === !1 && (yt = {});
      const { prevResolvedValues: ae = {} } = Y,
        Pt = { ...ae, ...yt },
        Ct = (F) => {
          ((it = !0), M.has(F) && ((k = !0), M.delete(F)), (Y.needsAnimating[F] = !0));
          const ct = i.getValue(F);
          ct && (ct.liveStyle = !1);
        };
      for (const F in Pt) {
        const ct = yt[F],
          ht = ae[F];
        if (D.hasOwnProperty(F)) continue;
        let Ft = !1;
        (Zf(ct) && Zf(ht) ? (Ft = !s1(ct, ht) || X) : (Ft = ct !== ht),
          Ft
            ? ct != null
              ? Ct(F)
              : M.add(F)
            : ct !== void 0 && M.has(F)
              ? Ct(F)
              : (Y.protectedKeys[F] = !0));
      }
      ((Y.prevProp = G),
        (Y.prevResolvedValues = yt),
        Y.isActive && (D = { ...D, ...yt }),
        (r || c) && i.blockInitialAnimation && (it = !1));
      const Z = Q && X;
      it &&
        (!Z || k) &&
        S.push(
          ...mt.map((F) => {
            const ct = { type: H };
            if (typeof F == 'string' && (r || c) && !Z && i.manuallyAnimateOnMount && i.parent) {
              const { parent: ht } = i,
                Ft = oi(ht, F);
              if (ht.enteringChildren && Ft) {
                const { delayChildren: Le } = Ft.transition || {};
                ct.delay = Dv(ht.enteringChildren, i, Le);
              }
            }
            return { animation: F, options: ct };
          })
        );
    }
    if (M.size) {
      const V = {};
      if (typeof v.initial != 'boolean') {
        const H = oi(i, Array.isArray(v.initial) ? v.initial[0] : v.initial);
        H && H.transition && (V.transition = H.transition);
      }
      (M.forEach((H) => {
        const Y = i.getBaseTarget(H),
          G = i.getValue(H);
        (G && (G.liveStyle = !0), (V[H] = Y ?? null));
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
      S.forEach((M) => {
        var D;
        return (D = M.animationState) == null ? void 0 : D.setActive(g, v);
      }),
      (o[g].isActive = v));
    const p = m(g);
    for (const M in o) o[M].protectedKeys = {};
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
function W3(i, l) {
  return typeof l == 'string' ? l !== i : Array.isArray(l) ? !s1(l, i) : !1;
}
function ni(i = !1) {
  return { isActive: i, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function W0() {
  return {
    animate: ni(!0),
    whileInView: ni(),
    whileHover: ni(),
    whileTap: ni(),
    whileDrag: ni(),
    whileFocus: ni(),
    exit: ni(),
  };
}
function ed(i, l) {
  ((i.min = l.min), (i.max = l.max));
}
function yn(i, l) {
  (ed(i.x, l.x), ed(i.y, l.y));
}
function I0(i, l) {
  ((i.translate = l.translate),
    (i.scale = l.scale),
    (i.originPoint = l.originPoint),
    (i.origin = l.origin));
}
const u1 = 1e-4,
  I3 = 1 - u1,
  tE = 1 + u1,
  o1 = 0.01,
  eE = 0 - o1,
  nE = 0 + o1;
function je(i) {
  return i.max - i.min;
}
function aE(i, l, o) {
  return Math.abs(i - l) <= o;
}
function tg(i, l, o, r = 0.5) {
  ((i.origin = r),
    (i.originPoint = Ut(l.min, l.max, i.origin)),
    (i.scale = je(o) / je(l)),
    (i.translate = Ut(o.min, o.max, i.origin) - i.originPoint),
    ((i.scale >= I3 && i.scale <= tE) || isNaN(i.scale)) && (i.scale = 1),
    ((i.translate >= eE && i.translate <= nE) || isNaN(i.translate)) && (i.translate = 0));
}
function cs(i, l, o, r) {
  (tg(i.x, l.x, o.x, r ? r.originX : void 0), tg(i.y, l.y, o.y, r ? r.originY : void 0));
}
function eg(i, l, o, r = 0) {
  const c = r ? Ut(o.min, o.max, r) : o.min;
  ((i.min = c + l.min), (i.max = i.min + je(l)));
}
function iE(i, l, o, r) {
  (eg(i.x, l.x, o.x, r == null ? void 0 : r.x), eg(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function ng(i, l, o, r = 0) {
  const c = r ? Ut(o.min, o.max, r) : o.min;
  ((i.min = l.min - c), (i.max = i.min + je(l)));
}
function bo(i, l, o, r) {
  (ng(i.x, l.x, o.x, r == null ? void 0 : r.x), ng(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function ag(i, l, o, r, c) {
  return ((i -= l), (i = xo(i, 1 / o, r)), c !== void 0 && (i = xo(i, 1 / c, r)), i);
}
function lE(i, l = 0, o = 1, r = 0.5, c, h = i, d = i) {
  if (
    (Rn.test(l) && ((l = parseFloat(l)), (l = Ut(d.min, d.max, l / 100) - d.min)),
    typeof l != 'number')
  )
    return;
  let m = Ut(h.min, h.max, r);
  (i === h && (m -= l), (i.min = ag(i.min, l, o, m, c)), (i.max = ag(i.max, l, o, m, c)));
}
function ig(i, l, [o, r, c], h, d) {
  lE(i, l[o], l[r], l[c], l.scale, h, d);
}
const sE = ['x', 'scaleX', 'originX'],
  uE = ['y', 'scaleY', 'originY'];
function lg(i, l, o, r) {
  (ig(i.x, l, sE, o ? o.x : void 0, r ? r.x : void 0),
    ig(i.y, l, uE, o ? o.y : void 0, r ? r.y : void 0));
}
function sg(i) {
  return i.translate === 0 && i.scale === 1;
}
function r1(i) {
  return sg(i.x) && sg(i.y);
}
function ug(i, l) {
  return i.min === l.min && i.max === l.max;
}
function oE(i, l) {
  return ug(i.x, l.x) && ug(i.y, l.y);
}
function og(i, l) {
  return Math.round(i.min) === Math.round(l.min) && Math.round(i.max) === Math.round(l.max);
}
function c1(i, l) {
  return og(i.x, l.x) && og(i.y, l.y);
}
function rg(i) {
  return je(i.x) / je(i.y);
}
function cg(i, l) {
  return i.translate === l.translate && i.scale === l.scale && i.originPoint === l.originPoint;
}
function jn(i) {
  return [i('x'), i('y')];
}
function rE(i, l, o) {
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
      rotateY: M,
      skewX: D,
      skewY: _,
    } = o;
    (g && (r = `perspective(${g}px) ${r}`),
      v && (r += `rotate(${v}deg) `),
      p && (r += `rotate(${p}deg) `),
      S && (r += `rotateX(${S}deg) `),
      M && (r += `rotateY(${M}deg) `),
      D && (r += `skewX(${D}deg) `),
      _ && (r += `skewY(${_}deg) `));
  }
  const m = i.x.scale * l.x,
    x = i.y.scale * l.y;
  return ((m !== 1 || x !== 1) && (r += `scale(${m}, ${x})`), r || 'none');
}
const cE = Cd.length,
  fg = (i) => (typeof i == 'string' ? parseFloat(i) : i),
  dg = (i) => typeof i == 'number' || I.test(i);
function fE(i, l, o, r, c, h) {
  c
    ? ((i.opacity = Ut(0, o.opacity ?? 1, dE(r))), (i.opacityExit = Ut(l.opacity ?? 1, 0, hE(r))))
    : h && (i.opacity = Ut(l.opacity ?? 1, o.opacity ?? 1, r));
  for (let d = 0; d < cE; d++) {
    const m = Cd[d];
    let x = hg(l, m),
      g = hg(o, m);
    if (x === void 0 && g === void 0) continue;
    (x || (x = 0),
      g || (g = 0),
      x === 0 || g === 0 || dg(x) === dg(g)
        ? ((i[m] = Math.max(Ut(fg(x), fg(g), r), 0)), (Rn.test(g) || Rn.test(x)) && (i[m] += '%'))
        : (i[m] = g));
  }
  (l.rotate || o.rotate) && (i.rotate = Ut(l.rotate || 0, o.rotate || 0, r));
}
function hg(i, l) {
  return i[l] !== void 0 ? i[l] : i.borderRadius;
}
const dE = f1(0, 0.5, nv),
  hE = f1(0.5, 0.95, rn);
function f1(i, l, o) {
  return (r) => (r < i ? 0 : r > l ? 1 : o(ps(i, l, r)));
}
function mE(i, l, o) {
  const r = fe(i) ? i : ri(i);
  return (r.start(wd('', r, l, o)), r.animation);
}
function vs(i, l, o, r = { passive: !0 }) {
  return (i.addEventListener(l, o, r), () => i.removeEventListener(l, o, r));
}
const pE = (i, l) => i.depth - l.depth;
class yE {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (dd(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (fo(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(pE), (this.isDirty = !1), this.children.forEach(l));
  }
}
function gE(i, l) {
  const o = De.now(),
    r = ({ timestamp: c }) => {
      const h = c - o;
      h >= l && (Wn(r), i(h - l));
    };
  return (Bt.setup(r, !0), () => Wn(r));
}
function ro(i) {
  return fe(i) ? i.get() : i;
}
class vE {
  constructor() {
    this.members = [];
  }
  add(l) {
    dd(this.members, l);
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
  wf = ['', 'X', 'Y', 'Z'],
  xE = 1e3;
let bE = 0;
function Af(i, l, o, r) {
  const { latestValues: c } = l;
  c[i] && ((o[i] = c[i]), l.setStaticValue(i, 0), r && (r[i] = 0));
}
function d1(i) {
  if (((i.hasCheckedOptimisedAppear = !0), i.root === i)) return;
  const { visualElement: l } = i.options;
  if (!l) return;
  const o = _v(l);
  if (window.MotionHasOptimisedAnimation(o, 'transform')) {
    const { layout: c, layoutId: h } = i.options;
    window.MotionCancelOptimisedAnimation(o, 'transform', Bt, !(c || h));
  }
  const { parent: r } = i;
  r && !r.hasCheckedOptimisedAppear && d1(r);
}
function h1({
  attachResizeListener: i,
  defaultParent: l,
  measureScroll: o,
  checkIsScrollRoot: r,
  resetTransform: c,
}) {
  return class {
    constructor(d = {}, m = l == null ? void 0 : l()) {
      ((this.id = bE++),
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
            this.nodes.forEach(EE),
            this.nodes.forEach(DE),
            this.nodes.forEach(jE),
            this.nodes.forEach(wE));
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
      this.root === this && (this.nodes = new yE());
    }
    addEventListener(d, m) {
      return (
        this.eventHandlers.has(d) || this.eventHandlers.set(d, new hd()),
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
      ((this.isSVG = jd(d) && !S3(d)), (this.instance = d));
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
        (Bt.read(() => {
          p = window.innerWidth;
        }),
          i(d, () => {
            const M = window.innerWidth;
            M !== p &&
              ((p = M),
              (this.root.updateBlockedByResize = !0),
              v && v(),
              (v = gE(S, 250)),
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
            ({ delta: v, hasLayoutChanged: p, hasRelativeLayoutChanged: S, layout: M }) => {
              if (this.isTreeAnimationBlocked()) {
                ((this.target = void 0), (this.relativeTarget = void 0));
                return;
              }
              const D = this.options.transition || g.getDefaultTransition() || VE,
                { onLayoutAnimationStart: _, onLayoutAnimationComplete: z } = g.getProps(),
                V = !this.targetLayout || !c1(this.targetLayout, M),
                H = !p && S;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                H ||
                (p && (V || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const Y = { ...Ed(D, 'layout'), onPlay: _, onComplete: z };
                ((g.shouldReduceMotion || this.options.layoutRoot) &&
                  ((Y.delay = 0), (Y.type = !1)),
                  this.startAnimation(Y),
                  this.setAnimationOrigin(v, H, Y.path));
              } else
                (p || yg(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete());
              this.targetLayout = M;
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
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(OE), this.animationId++);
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
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && d1(this),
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
          x && this.nodes.forEach(NE),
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
            this.nodes.forEach(CE),
            this.nodes.forEach(ME),
            this.nodes.forEach(SE),
            this.nodes.forEach(TE))
          : this.nodes.forEach(pg),
        this.clearAllSnapshots());
      const m = De.now();
      ((Se.delta = zn(0, 1e3 / 60, m - Se.timestamp)),
        (Se.timestamp = m),
        (Se.isProcessing = !0),
        yf.update.process(Se),
        yf.preRender.process(Se),
        yf.render.process(Se),
        (Se.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), Md.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(AE), this.sharedNodes.forEach(RE));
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
        m = this.projectionDelta && !r1(this.projectionDelta),
        x = this.getTransformTemplate(),
        g = x ? x(this.latestValues, '') : void 0,
        v = g !== this.prevTransformTemplateValue;
      d &&
        this.instance &&
        (m || ai(this.latestValues) || v) &&
        (c(this.instance, g), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(d = !0) {
      const m = this.measurePageBox();
      let x = this.removeElementScroll(m);
      return (
        d && (x = this.removeTransform(x)),
        UE(x),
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
      if (!(((g = this.scroll) == null ? void 0 : g.wasRoot) || this.path.some(BE))) {
        const { scroll: v } = this.root;
        v && (On(m.x, v.offset.x), On(m.y, v.offset.y));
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
          (p.wasRoot && yn(m, d), On(m.x, p.offset.x), On(m.y, p.offset.y));
      }
      return m;
    }
    applyTransform(d, m = !1, x) {
      var v, p;
      const g = x || le();
      yn(g, d);
      for (let S = 0; S < this.path.length; S++) {
        const M = this.path[S];
        (!m &&
          M.options.layoutScroll &&
          M.scroll &&
          M !== M.root &&
          (On(g.x, -M.scroll.offset.x), On(g.y, -M.scroll.offset.y)),
          ai(M.latestValues) &&
            oo(g, M.latestValues, (v = M.layout) == null ? void 0 : v.layoutBox));
      }
      return (
        ai(this.latestValues) &&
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
        if (!ai(v.latestValues)) continue;
        let p;
        (v.instance &&
          (Wf(v.latestValues) && v.updateSnapshot(), (p = le()), yn(p, v.measurePageBox())),
          lg(m, v.latestValues, (x = v.snapshot) == null ? void 0 : x.layoutBox, p));
      }
      return (ai(this.latestValues) && lg(m, this.latestValues), m);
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
      var M;
      const m = this.getLead();
      (this.isProjectionDirty || (this.isProjectionDirty = m.isProjectionDirty),
        this.isTransformDirty || (this.isTransformDirty = m.isTransformDirty),
        this.isSharedProjectionDirty || (this.isSharedProjectionDirty = m.isSharedProjectionDirty));
      const x = !!this.resumingFrom || this !== m;
      if (!(
        d ||
        (x && this.isSharedProjectionDirty) ||
        this.isProjectionDirty ||
        ((M = this.parent) != null && M.isProjectionDirty) ||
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
              iE(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : yn(this.target, this.layout.layoutBox),
                $v(this.target, this.targetDelta))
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
      if (!(!this.parent || Wf(this.parent.latestValues) || Fv(this.parent.latestValues)))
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
      (z3(this.layoutCorrected, this.treeScale, this.path, m),
        d.layout &&
          !d.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((d.target = d.layout.layoutBox), (d.targetWithTransforms = le())));
      const { target: M } = d;
      if (!M) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      (!this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (I0(this.prevProjectionDelta.x, this.projectionDelta.x),
          I0(this.prevProjectionDelta.y, this.projectionDelta.y)),
        cs(this.projectionDelta, this.layoutCorrected, M, this.latestValues),
        (this.treeScale.x !== p ||
          this.treeScale.y !== S ||
          !cg(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !cg(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners('projectionUpdate', M)));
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
      ((this.prevProjectionDelta = il()),
        (this.projectionDelta = il()),
        (this.projectionDeltaWithTransform = il()));
    }
    setAnimationOrigin(d, m = !1, x) {
      const g = this.snapshot,
        v = g ? g.latestValues : {},
        p = { ...this.latestValues },
        S = il();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !m));
      const M = le(),
        D = g ? g.source : void 0,
        _ = this.layout ? this.layout.source : void 0,
        z = D !== _,
        V = this.getStack(),
        H = !V || V.members.length <= 1,
        Y = !!(z && !H && this.options.crossfade === !0 && !this.path.some(_E));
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
              M,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            zE(this.relativeTarget, this.relativeTargetOrigin, M, Q),
            G && oE(this.relativeTarget, G) && (this.isProjectionDirty = !1),
            G || (G = le()),
            yn(G, this.relativeTarget)),
          z && ((this.animationValues = p), fE(p, v, this.latestValues, Q, Y, H)),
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
            this.motionValue || (this.motionValue = ri(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = mE(this.motionValue, [0, 1e3], {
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
        (this.mixTargetDelta && this.mixTargetDelta(xE), this.currentAnimation.stop()),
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
          m1(this.options.animationType, this.layout.layoutBox, g.layoutBox)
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
      (this.sharedNodes.has(d) || this.sharedNodes.set(d, new vE()),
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
      x.z && Af('z', d, g, this.animationValues);
      for (let v = 0; v < wf.length; v++)
        (Af(`rotate${wf[v]}`, d, g, this.animationValues),
          Af(`skew${wf[v]}`, d, g, this.animationValues));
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
            !ai(this.latestValues) &&
            ((d.transform = x ? x({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      d.visibility = '';
      const v = g.animationValues || g.latestValues;
      this.applyTransformsToTarget();
      let p = rE(this.projectionDeltaWithTransform, this.treeScale, v);
      (x && (p = x(v, p)), (d.transform = p));
      const { x: S, y: M } = this.projectionDelta;
      ((d.transformOrigin = `${S.origin * 100}% ${M.origin * 100}% 0`),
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
      for (const D in td) {
        if (v[D] === void 0) continue;
        const { correct: _, applyTo: z, isCSSVariable: V } = td[D],
          H = p === 'none' ? v[D] : _(v[D], g);
        if (z) {
          const Y = z.length;
          for (let G = 0; G < Y; G++) d[z[G]] = H;
        } else V ? (this.options.visualElement.renderState.vars[D] = H) : (d[D] = H);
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
function SE(i) {
  i.updateLayout();
}
function TE(i) {
  var o;
  const l = ((o = i.resumeFrom) == null ? void 0 : o.snapshot) || i.snapshot;
  if (i.isLead() && i.layout && l && i.hasListeners('didUpdate')) {
    const { layoutBox: r, measuredBox: c } = i.layout,
      { animationType: h } = i.options,
      d = l.source !== i.layout.source;
    if (h === 'size')
      jn((p) => {
        const S = d ? l.measuredBox[p] : l.layoutBox[p],
          M = je(S);
        ((S.min = r[p].min), (S.max = S.min + M));
      });
    else if (h === 'x' || h === 'y') {
      const p = h === 'x' ? 'y' : 'x';
      ed(d ? l.measuredBox[p] : l.layoutBox[p], r[p]);
    } else
      m1(h, l.layoutBox, r) &&
        jn((p) => {
          const S = d ? l.measuredBox[p] : l.layoutBox[p],
            M = je(r[p]);
          ((S.max = S.min + M),
            i.relativeTarget &&
              !i.currentAnimation &&
              ((i.isProjectionDirty = !0),
              (i.relativeTarget[p].max = i.relativeTarget[p].min + M)));
        });
    const m = il();
    cs(m, r, l.layoutBox);
    const x = il();
    d ? cs(x, i.applyTransform(c, !0), l.measuredBox) : cs(x, r, l.layoutBox);
    const g = !r1(m);
    let v = !1;
    if (!i.resumeFrom) {
      const p = i.getClosestProjectingParent();
      if (p && !p.resumeFrom) {
        const { snapshot: S, layout: M } = p;
        if (S && M) {
          const D = i.options.layoutAnchor || void 0,
            _ = le();
          bo(_, l.layoutBox, S.layoutBox, D);
          const z = le();
          (bo(z, r, M.layoutBox, D),
            c1(_, z) || (v = !0),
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
function EE(i) {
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
function wE(i) {
  i.isProjectionDirty = i.isSharedProjectionDirty = i.isTransformDirty = !1;
}
function AE(i) {
  i.clearSnapshot();
}
function mg(i) {
  i.clearMeasurements();
}
function NE(i) {
  ((i.isLayoutDirty = !0), i.updateLayout());
}
function pg(i) {
  i.isLayoutDirty = !1;
}
function CE(i) {
  i.isAnimationBlocked &&
    i.layout &&
    !i.isLayoutDirty &&
    ((i.snapshot = i.layout), (i.isLayoutDirty = !0));
}
function ME(i) {
  const { visualElement: l } = i.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), i.resetTransform());
}
function yg(i) {
  (i.finishAnimation(),
    (i.targetDelta = i.relativeTarget = i.target = void 0),
    (i.isProjectionDirty = !0));
}
function DE(i) {
  i.resolveTargetDelta();
}
function jE(i) {
  i.calcProjection();
}
function OE(i) {
  i.resetSkewAndRotation();
}
function RE(i) {
  i.removeLeadSnapshot();
}
function gg(i, l, o) {
  ((i.translate = Ut(l.translate, 0, o)),
    (i.scale = Ut(l.scale, 1, o)),
    (i.origin = l.origin),
    (i.originPoint = l.originPoint));
}
function vg(i, l, o, r) {
  ((i.min = Ut(l.min, o.min, r)), (i.max = Ut(l.max, o.max, r)));
}
function zE(i, l, o, r) {
  (vg(i.x, l.x, o.x, r), vg(i.y, l.y, o.y, r));
}
function _E(i) {
  return i.animationValues && i.animationValues.opacityExit !== void 0;
}
const VE = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  xg = (i) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(i),
  bg = xg('applewebkit/') && !xg('chrome/') ? Math.round : rn;
function Sg(i) {
  ((i.min = bg(i.min)), (i.max = bg(i.max)));
}
function UE(i) {
  (Sg(i.x), Sg(i.y));
}
function m1(i, l, o) {
  return i === 'position' || (i === 'preserve-aspect' && !aE(rg(l), rg(o), 0.2));
}
function BE(i) {
  var l;
  return i !== i.root && ((l = i.scroll) == null ? void 0 : l.wasRoot);
}
const LE = h1({
    attachResizeListener: (i, l) => vs(i, 'resize', l),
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
  Nf = { current: void 0 },
  p1 = h1({
    measureScroll: (i) => ({ x: i.scrollLeft, y: i.scrollTop }),
    defaultParent: () => {
      if (!Nf.current) {
        const i = new LE({});
        (i.mount(window), i.setOptions({ layoutScroll: !0 }), (Nf.current = i));
      }
      return Nf.current;
    },
    resetTransform: (i, l) => {
      i.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (i) => window.getComputedStyle(i).position === 'fixed',
  }),
  Do = L.createContext({ transformPagePoint: (i) => i, isStatic: !1, reducedMotion: 'never' });
function Tg(i, l) {
  if (typeof i == 'function') return i(l);
  i != null && (i.current = l);
}
function HE(...i) {
  return (l) => {
    let o = !1;
    const r = i.map((c) => {
      const h = Tg(c, l);
      return (!o && typeof h == 'function' && (o = !0), h);
    });
    if (o)
      return () => {
        for (let c = 0; c < r.length; c++) {
          const h = r[c];
          typeof h == 'function' ? h() : Tg(i[c], null);
        }
      };
  };
}
function YE(...i) {
  return L.useCallback(HE(...i), i);
}
class qE extends L.Component {
  getSnapshotBeforeUpdate(l) {
    const o = this.props.childRef.current;
    if (io(o) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const r = o.offsetParent,
        c = (io(r) && r.offsetWidth) || 0,
        h = (io(r) && r.offsetHeight) || 0,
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
function GE({ children: i, isPresent: l, anchorX: o, anchorY: r, root: c, pop: h }) {
  var S;
  const d = L.useId(),
    m = L.useRef(null),
    x = L.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: g } = L.useContext(Do),
    v =
      h !== !1
        ? (((S = i.props) == null ? void 0 : S.ref) ?? (i == null ? void 0 : i.ref))
        : void 0,
    p = YE(m, v);
  return (
    L.useInsertionEffect(() => {
      const { width: M, height: D, top: _, left: z, right: V, bottom: H, direction: Y } = x.current;
      if (l || h === !1 || !m.current || !M || !D) return;
      const G = Y === 'rtl',
        P = o === 'left' ? (G ? `right: ${V}` : `left: ${z}`) : G ? `left: ${z}` : `right: ${V}`,
        ot = r === 'bottom' ? `bottom: ${H}` : `top: ${_}`;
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
            width: ${M}px !important;
            height: ${D}px !important;
            ${P}px !important;
            ${ot}px !important;
          }
        `),
        () => {
          var it;
          ((it = m.current) == null || it.removeAttribute('data-motion-pop-id'),
            X.contains(Q) && X.removeChild(Q));
        }
      );
    }, [l]),
    b.jsx(qE, {
      isPresent: l,
      childRef: m,
      sizeRef: x,
      pop: h,
      children: h === !1 ? i : L.cloneElement(i, { ref: p }),
    })
  );
}
const XE = ({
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
  const v = ci(QE),
    p = L.useId(),
    S = L.useRef(o),
    M = L.useRef(r);
  Eo(() => {
    ((S.current = o), (M.current = r));
  });
  let D = !0,
    _ = L.useMemo(
      () => (
        (D = !1),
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
              (v.delete(z), !S.current && !v.size && ((V = M.current) == null || V.call(M)));
            }
          ),
        }
      ),
      [o, v, r]
    );
  return (
    h && D && (_ = { ..._ }),
    L.useMemo(() => {
      v.forEach((z, V) => v.set(V, !1));
    }, [o]),
    L.useEffect(() => {
      !o && !v.size && r && r();
    }, [o]),
    (i = b.jsx(GE, {
      pop: d === 'popLayout',
      isPresent: o,
      anchorX: m,
      anchorY: x,
      root: g,
      children: i,
    })),
    b.jsx(wo.Provider, { value: _, children: i })
  );
};
function QE() {
  return new Map();
}
function y1(i = !0) {
  const l = L.useContext(wo);
  if (l === null) return [!0, null];
  const { isPresent: o, onExitComplete: r, register: c } = l,
    h = L.useId();
  L.useEffect(() => {
    if (i) return c(h);
  }, [i]);
  const d = L.useCallback(() => i && r && r(h), [h, r, i]);
  return !o && r ? [!1, d] : [!0];
}
const Iu = (i) => i.key || '';
function Eg(i) {
  const l = [];
  return (
    L.Children.forEach(i, (o) => {
      L.isValidElement(o) && l.push(o);
    }),
    l
  );
}
const ZE = ({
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
    const [v, p] = y1(d),
      S = L.useMemo(() => Eg(i), [i]),
      M = d && !v ? [] : S.map(Iu),
      D = L.useRef(!0),
      _ = L.useRef(S),
      z = ci(() => new Map()),
      V = L.useRef(new Set()),
      [H, Y] = L.useState(S),
      [G, P] = L.useState(S);
    Eo(() => {
      ((D.current = !1), (_.current = S));
      for (let X = 0; X < G.length; X++) {
        const it = Iu(G[X]);
        M.includes(it) ? (z.delete(it), V.current.delete(it)) : z.get(it) !== !0 && z.set(it, !1);
      }
    }, [G, M.length, M.join('-')]);
    const ot = [];
    if (S !== H) {
      let X = [...S];
      for (let it = 0; it < G.length; it++) {
        const k = G[it],
          mt = Iu(k);
        M.includes(mt) || (X.splice(it, 0, k), ot.push(k));
      }
      return (h === 'wait' && ot.length && (X = ot), P(Eg(X)), Y(S), null);
    }
    const { forceRender: Q } = L.useContext(fd);
    return b.jsx(b.Fragment, {
      children: G.map((X) => {
        const it = Iu(X),
          k = d && !v ? !1 : S === G || M.includes(it),
          mt = () => {
            if (V.current.has(it)) return;
            if (z.has(it)) (V.current.add(it), z.set(it, !0));
            else return;
            let yt = !0;
            (z.forEach((ae) => {
              ae || (yt = !1);
            }),
              yt && (Q == null || Q(), P(_.current), d && (p == null || p()), r && r()));
          };
        return b.jsx(
          XE,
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
          it
        );
      }),
    });
  },
  g1 = L.createContext({ strict: !1 }),
  wg = {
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
function KE() {
  if (Ag) return;
  const i = {};
  for (const l in wg) i[l] = { isEnabled: (o) => wg[l].some((r) => !!o[r]) };
  (kv(i), (Ag = !0));
}
function v1() {
  return (KE(), D3());
}
function kE(i) {
  const l = v1();
  for (const o in i) l[o] = { ...l[o], ...i[o] };
  kv(l);
}
const JE = new Set([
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
function So(i) {
  return (
    i.startsWith('while') ||
    (i.startsWith('drag') && i !== 'draggable') ||
    i.startsWith('layout') ||
    i.startsWith('onTap') ||
    i.startsWith('onPan') ||
    i.startsWith('onLayout') ||
    JE.has(i)
  );
}
let x1 = (i) => !So(i);
function PE(i) {
  typeof i == 'function' && (x1 = (l) => (l.startsWith('on') ? !So(l) : i(l)));
}
try {
  PE(require('@emotion/is-prop-valid').default);
} catch {}
function FE(i, l, o) {
  const r = {};
  for (const c in i)
    (c === 'values' && typeof i.values == 'object') ||
      fe(i[c]) ||
      ((x1(c) ||
        (o === !0 && So(c)) ||
        (!l && !So(c)) ||
        (i.draggable && c.startsWith('onDrag'))) &&
        (r[c] = i[c]));
  return r;
}
const jo = L.createContext({});
function $E(i, l) {
  if (Mo(i)) {
    const { initial: o, animate: r } = i;
    return { initial: o === !1 || gs(o) ? o : void 0, animate: gs(r) ? r : void 0 };
  }
  return i.inherit !== !1 ? l : {};
}
function WE(i) {
  const { initial: l, animate: o } = $E(i, L.useContext(jo));
  return L.useMemo(() => ({ initial: l, animate: o }), [Ng(l), Ng(o)]);
}
function Ng(i) {
  return Array.isArray(i) ? i.join(' ') : i;
}
const Vd = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function b1(i, l, o) {
  for (const r in l) !fe(l[r]) && !t1(r, o) && (i[r] = l[r]);
}
function IE({ transformTemplate: i }, l) {
  return L.useMemo(() => {
    const o = Vd();
    return (zd(o, l, i), Object.assign({}, o.vars, o.style));
  }, [l]);
}
function tw(i, l) {
  const o = i.style || {},
    r = {};
  return (b1(r, o, i), Object.assign(r, IE(i, l)), r);
}
function ew(i, l) {
  const o = {},
    r = tw(i, l);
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
const S1 = () => ({ ...Vd(), attrs: {} });
function nw(i, l, o, r) {
  const c = L.useMemo(() => {
    const h = S1();
    return (e1(h, l, a1(r), i.transformTemplate, i.style), { ...h.attrs, style: { ...h.style } });
  }, [l]);
  if (i.style) {
    const h = {};
    (b1(h, i.style, i), (c.style = { ...h, ...c.style }));
  }
  return c;
}
const aw = [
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
function Ud(i) {
  return typeof i != 'string' || i.includes('-') ? !1 : !!(aw.indexOf(i) > -1 || /[A-Z]/u.test(i));
}
function iw(i, l, o, { latestValues: r }, c, h = !1, d) {
  const x = ((d ?? Ud(i)) ? nw : ew)(l, r, c, i),
    g = FE(l, typeof i == 'string', h),
    v = i !== L.Fragment ? { ...g, ...x, ref: o } : {},
    { children: p } = l,
    S = L.useMemo(() => (fe(p) ? p.get() : p), [p]);
  return L.createElement(i, { ...v, children: S });
}
function lw({ scrapeMotionValuesFromProps: i, createRenderState: l }, o, r, c) {
  return { latestValues: sw(o, r, c, i), renderState: l() };
}
function sw(i, l, o, r) {
  const c = {},
    h = r(i, {});
  for (const S in h) c[S] = ro(h[S]);
  let { initial: d, animate: m } = i;
  const x = Mo(i),
    g = Zv(i);
  l &&
    g &&
    !x &&
    i.inherit !== !1 &&
    (d === void 0 && (d = l.initial), m === void 0 && (m = l.animate));
  let v = o ? o.initial === !1 : !1;
  v = v || d === !1;
  const p = v ? m : d;
  if (p && typeof p != 'boolean' && !Co(p)) {
    const S = Array.isArray(p) ? p : [p];
    for (let M = 0; M < S.length; M++) {
      const D = Ad(i, S[M]);
      if (D) {
        const { transitionEnd: _, transition: z, ...V } = D;
        for (const H in V) {
          let Y = V[H];
          if (Array.isArray(Y)) {
            const G = v ? Y.length - 1 : 0;
            Y = Y[G];
          }
          Y !== null && (c[H] = Y);
        }
        for (const H in _) c[H] = _[H];
      }
    }
  }
  return c;
}
const T1 = (i) => (l, o) => {
    const r = L.useContext(jo),
      c = L.useContext(wo),
      h = () => lw(i, l, r, c);
    return o ? h() : ci(h);
  },
  uw = T1({ scrapeMotionValuesFromProps: _d, createRenderState: Vd }),
  ow = T1({ scrapeMotionValuesFromProps: i1, createRenderState: S1 }),
  rw = Symbol.for('motionComponentSymbol');
function cw(i, l, o) {
  const r = L.useRef(o);
  L.useInsertionEffect(() => {
    r.current = o;
  });
  const c = L.useRef(null);
  return L.useCallback(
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
const E1 = L.createContext({});
function el(i) {
  return i && typeof i == 'object' && Object.prototype.hasOwnProperty.call(i, 'current');
}
function fw(i, l, o, r, c, h) {
  var Y, G;
  const { visualElement: d } = L.useContext(jo),
    m = L.useContext(g1),
    x = L.useContext(wo),
    g = L.useContext(Do),
    v = g.reducedMotion,
    p = g.skipAnimations,
    S = L.useRef(null),
    M = L.useRef(!1);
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
      M.current && S.current && (S.current.manuallyAnimateOnMount = !0)));
  const D = S.current,
    _ = L.useContext(E1);
  D && !D.projection && c && (D.type === 'html' || D.type === 'svg') && dw(S.current, o, c, _);
  const z = L.useRef(!1);
  L.useInsertionEffect(() => {
    D && z.current && D.update(o, x);
  });
  const V = o[zv],
    H = L.useRef(
      !!V &&
        typeof window < 'u' &&
        !((Y = window.MotionHandoffIsComplete) != null && Y.call(window, V)) &&
        ((G = window.MotionHasOptimisedAnimation) == null ? void 0 : G.call(window, V))
    );
  return (
    Eo(() => {
      ((M.current = !0),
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
            (P = window.MotionHandoffMarkAsComplete) == null || P.call(window, V);
          }),
          (H.current = !1)),
        (D.enteringChildren = void 0));
    }),
    D
  );
}
function dw(i, l, o, r) {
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
  ((i.projection = new o(i.latestValues, l['data-framer-portal-id'] ? void 0 : w1(i.parent))),
    i.projection.setOptions({
      layoutId: c,
      layout: h,
      alwaysMeasureLayout: !!d || (m && el(m)),
      visualElement: i,
      animationType: typeof h == 'string' ? h : 'both',
      initialPromotionConfig: r,
      crossfade: p,
      layoutScroll: x,
      layoutRoot: g,
      layoutAnchor: v,
    }));
}
function w1(i) {
  if (i) return i.options.allowProjection !== !1 ? i.projection : w1(i.parent);
}
function Cf(i, { forwardMotionProps: l = !1, type: o } = {}, r, c) {
  r && kE(r);
  const h = o ? o === 'svg' : Ud(i),
    d = h ? ow : uw;
  function m(g, v) {
    let p;
    const S = { ...L.useContext(Do), ...g, layoutId: hw(g) },
      { isStatic: M } = S,
      D = WE(g),
      _ = d(g, M);
    if (!M && typeof window < 'u') {
      mw();
      const z = pw(S);
      ((p = z.MeasureLayout), (D.visualElement = fw(i, _, S, c, z.ProjectionNode, h)));
    }
    return b.jsxs(jo.Provider, {
      value: D,
      children: [
        p && D.visualElement ? b.jsx(p, { visualElement: D.visualElement, ...S }) : null,
        iw(i, g, cw(_, D.visualElement, v), _, M, l, h),
      ],
    });
  }
  m.displayName = `motion.${typeof i == 'string' ? i : `create(${i.displayName ?? i.name ?? ''})`}`;
  const x = L.forwardRef(m);
  return ((x[rw] = i), x);
}
function hw({ layoutId: i }) {
  const l = L.useContext(fd).id;
  return l && i !== void 0 ? l + '-' + i : i;
}
function mw(i, l) {
  L.useContext(g1).strict;
}
function pw(i) {
  const l = v1(),
    { drag: o, layout: r } = l;
  if (!o && !r) return {};
  const c = { ...o, ...r };
  return {
    MeasureLayout:
      (o != null && o.isEnabled(i)) || (r != null && r.isEnabled(i)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function yw(i, l) {
  if (typeof Proxy > 'u') return Cf;
  const o = new Map(),
    r = (h, d) => Cf(h, d, i, l),
    c = (h, d) => r(h, d);
  return new Proxy(c, {
    get: (h, d) => (d === 'create' ? r : (o.has(d) || o.set(d, Cf(d, void 0, i, l)), o.get(d))),
  });
}
const gw = (i, l) =>
  (l.isSVG ?? Ud(i)) ? new K3(l) : new Y3(l, { allowProjection: i !== L.Fragment });
class vw extends Oa {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = $3(l)));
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
let xw = 0;
class bw extends Oa {
  constructor() {
    (super(...arguments), (this.id = xw++), (this.isExitComplete = !1));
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
          const x = oi(this.node, d, m);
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
const Sw = { animation: { Feature: vw }, exit: { Feature: bw } };
function Es(i) {
  return { point: { x: i.pageX, y: i.pageY } };
}
const Tw = (i) => (l) => Dd(l) && i(l, Es(l));
function fs(i, l, o, r) {
  return vs(i, l, Tw(o), r);
}
const A1 = ({ current: i }) => (i ? i.ownerDocument.defaultView : null),
  Cg = (i, l) => Math.abs(i - l);
function Ew(i, l) {
  const o = Cg(i.x, l.x),
    r = Cg(i.y, l.y);
  return Math.sqrt(o ** 2 + r ** 2);
}
const Mg = new Set(['auto', 'scroll']);
class N1 {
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
        const D = Mf(this.lastMoveEventInfo, this.history),
          _ = this.startEvent !== null,
          z = Ew(D.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!_ && !z) return;
        const { point: V } = D,
          { timestamp: H } = Se;
        this.history.push({ ...V, timestamp: H });
        const { onStart: Y, onMove: G } = this.handlers;
        (_ || (Y && Y(this.lastMoveEvent, D), (this.startEvent = this.lastMoveEvent)),
          G && G(this.lastMoveEvent, D));
      }),
      (this.handlePointerMove = (D, _) => {
        ((this.lastMoveEvent = D),
          (this.lastRawMoveEventInfo = _),
          (this.lastMoveEventInfo = to(_, this.transformPagePoint)),
          Bt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (D, _) => {
        this.end();
        const { onEnd: z, onSessionEnd: V, resumeAnimation: H } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && H && H(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const Y = Mf(
          D.type === 'pointercancel' ? this.lastMoveEventInfo : to(_, this.transformPagePoint),
          this.history
        );
        (this.startEvent && z && z(D, Y), V && V(D, Y));
      }),
      !Dd(l))
    )
      return;
    ((this.dragSnapToOrigin = h),
      (this.handlers = o),
      (this.transformPagePoint = r),
      (this.distanceThreshold = d),
      (this.contextWindow = c || window));
    const x = Es(l),
      g = to(x, this.transformPagePoint),
      { point: v } = g,
      { timestamp: p } = Se;
    this.history = [{ ...v, timestamp: p }];
    const { onSessionStart: S } = o;
    S && S(l, Mf(g, this.history));
    const M = { passive: !0, capture: !0 };
    ((this.removeListeners = bs(
      fs(this.contextWindow, 'pointermove', this.handlePointerMove, M),
      fs(this.contextWindow, 'pointerup', this.handlePointerUp, M),
      fs(this.contextWindow, 'pointercancel', this.handlePointerUp, M)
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
function to(i, l) {
  return l ? { point: l(i.point) } : i;
}
function Dg(i, l) {
  return { x: i.x - l.x, y: i.y - l.y };
}
function Mf({ point: i }, l) {
  return { point: i, delta: Dg(i, C1(l)), offset: Dg(i, ww(l)), velocity: Aw(l, 0.1) };
}
function ww(i) {
  return i[0];
}
function C1(i) {
  return i[i.length - 1];
}
function Aw(i, l) {
  if (i.length < 2) return { x: 0, y: 0 };
  let o = i.length - 1,
    r = null;
  const c = C1(i);
  for (; o >= 0 && ((r = i[o]), !(c.timestamp - r.timestamp > $e(l)));) o--;
  if (!r) return { x: 0, y: 0 };
  r === i[0] && i.length > 2 && c.timestamp - r.timestamp > $e(l) * 2 && (r = i[1]);
  const h = on(c.timestamp - r.timestamp);
  if (h === 0) return { x: 0, y: 0 };
  const d = { x: (c.x - r.x) / h, y: (c.y - r.y) / h };
  return (d.x === 1 / 0 && (d.x = 0), d.y === 1 / 0 && (d.y = 0), d);
}
function Nw(i, { min: l, max: o }, r) {
  return (
    l !== void 0 && i < l
      ? (i = r ? Ut(l, i, r.min) : Math.max(i, l))
      : o !== void 0 && i > o && (i = r ? Ut(o, i, r.max) : Math.min(i, o)),
    i
  );
}
function jg(i, l, o) {
  return {
    min: l !== void 0 ? i.min + l : void 0,
    max: o !== void 0 ? i.max + o - (i.max - i.min) : void 0,
  };
}
function Cw(i, { top: l, left: o, bottom: r, right: c }) {
  return { x: jg(i.x, o, c), y: jg(i.y, l, r) };
}
function Og(i, l) {
  let o = l.min - i.min,
    r = l.max - i.max;
  return (l.max - l.min < i.max - i.min && ([o, r] = [r, o]), { min: o, max: r });
}
function Mw(i, l) {
  return { x: Og(i.x, l.x), y: Og(i.y, l.y) };
}
function Dw(i, l) {
  let o = 0.5;
  const r = je(i),
    c = je(l);
  return (
    c > r ? (o = ps(l.min, l.max - r, i.min)) : r > c && (o = ps(i.min, i.max - c, l.min)),
    zn(0, 1, o)
  );
}
function jw(i, l) {
  const o = {};
  return (
    l.min !== void 0 && (o.min = l.min - i.min),
    l.max !== void 0 && (o.max = l.max - i.min),
    o
  );
}
const nd = 0.35;
function Ow(i = nd) {
  return (
    i === !1 ? (i = 0) : i === !0 && (i = nd),
    { x: Rg(i, 'left', 'right'), y: Rg(i, 'top', 'bottom') }
  );
}
function Rg(i, l, o) {
  return { min: zg(i, l), max: zg(i, o) };
}
function zg(i, l) {
  return typeof i == 'number' ? i : i[l] || 0;
}
const Rw = new WeakMap();
class zw {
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
        (o && this.snapToCursor(Es(p).point), this.stopAnimation());
      },
      d = (p, S) => {
        const { drag: M, dragPropagation: D, onDragStart: _ } = this.getProps();
        if (
          M &&
          !D &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = i3(M)),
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
          jn((V) => {
            let H = this.getAxisMotionValue(V).get() || 0;
            if (Rn.test(H)) {
              const { projection: Y } = this.visualElement;
              if (Y && Y.layout) {
                const G = Y.layout.layoutBox[V];
                G && (H = je(G) * (parseFloat(H) / 100));
              }
            }
            this.originPoint[V] = H;
          }),
          _ && Bt.update(() => _(p, S), !1, !0),
          Kf(this.visualElement, 'transform'));
        const { animationState: z } = this.visualElement;
        z && z.setActive('whileDrag', !0);
      },
      m = (p, S) => {
        ((this.latestPointerEvent = p), (this.latestPanInfo = S));
        const {
          dragPropagation: M,
          dragDirectionLock: D,
          onDirectionLock: _,
          onDrag: z,
        } = this.getProps();
        if (!M && !this.openDragLock) return;
        const { offset: V } = S;
        if (D && this.currentDirection === null) {
          ((this.currentDirection = Vw(V)),
            this.currentDirection !== null && _ && _(this.currentDirection));
          return;
        }
        (this.updateAxis('x', S.point, V),
          this.updateAxis('y', S.point, V),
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
    this.panSession = new N1(
      l,
      { onSessionStart: h, onStart: d, onMove: m, onSessionEnd: x, resumeAnimation: g },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: v,
        distanceThreshold: r,
        contextWindow: A1(this.visualElement),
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
    (this.constraints && this.constraints[l] && (d = Nw(d, this.constraints[l], this.elastic[l])),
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
        ? (this.constraints = Cw(r.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = Ow(o)),
      c !== this.constraints &&
        !el(l) &&
        r &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        jn((d) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(d) &&
            (this.constraints[d] = jw(r.layoutBox[d], this.constraints[d]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: o } = this.getProps();
    if (!l || !el(l)) return !1;
    const r = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const h = _3(r, c.root, this.visualElement.getTransformPagePoint());
    let d = Mw(c.layout.layoutBox, h);
    if (o) {
      const m = o(O3(d));
      ((this.hasMutatedConstraints = !!m), m && (d = Pv(m)));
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
      g = jn((v) => {
        if (!eo(v, o, this.currentDirection)) return;
        let p = (x && x[v]) || {};
        (d === !0 || d === v) && (p = { min: 0, max: 0 });
        const S = c ? 200 : 1e6,
          M = c ? 40 : 1e7,
          D = {
            type: 'inertia',
            velocity: r ? l[v] : 0,
            bounceStiffness: S,
            bounceDamping: M,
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
    return (Kf(this.visualElement, l), r.start(wd(l, r, 0, o, this.visualElement, !1)));
  }
  stopAnimation() {
    jn((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const o = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[o];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    jn((o) => {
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
    jn((d) => {
      const m = this.getAxisMotionValue(d);
      if (m && this.constraints !== !1) {
        const x = m.get();
        c[d] = Dw({ min: x, max: x }, this.constraints[d]);
      }
    });
    const { transformTemplate: h } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = h ? h({}, '') : 'none'),
      r.root && r.root.updateScroll(),
      r.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      jn((d) => {
        if (!eo(d, l, null)) return;
        const m = this.getAxisMotionValue(d),
          { min: x, max: g } = this.constraints[d];
        m.set(Ut(x, g, c[d]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    Rw.set(this.visualElement, this);
    const l = this.visualElement.current,
      o = fs(l, 'pointerdown', (g) => {
        const { drag: v, dragListener: p = !0 } = this.getProps(),
          S = g.target,
          M = S !== l && c3(S);
        v && p && !M && this.start(g);
      });
    let r;
    const c = () => {
        const { dragConstraints: g } = this.getProps();
        el(g) &&
          g.current &&
          ((this.constraints = this.resolveRefConstraints()),
          r || (r = _w(l, g.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: h } = this.visualElement,
      d = h.addEventListener('measure', c);
    (h && !h.layout && (h.root && h.root.updateScroll(), h.updateLayout()), Bt.read(c));
    const m = vs(window, 'resize', () => this.scalePositionWithinConstraints()),
      x = h.addEventListener('didUpdate', ({ delta: g, hasLayoutChanged: v }) => {
        this.isDragging &&
          v &&
          (jn((p) => {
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
        dragElastic: d = nd,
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
function _g(i) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    i();
  };
}
function _w(i, l, o) {
  const r = q0(i, _g(o)),
    c = q0(l, _g(o));
  return () => {
    (r(), c());
  };
}
function eo(i, l, o) {
  return (l === !0 || l === i) && (o === null || o === i);
}
function Vw(i, l = 10) {
  let o = null;
  return (Math.abs(i.y) > l ? (o = 'y') : Math.abs(i.x) > l && (o = 'x'), o);
}
class Uw extends Oa {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = rn),
      (this.removeListeners = rn),
      (this.controls = new zw(l)));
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
const Df = (i) => (l, o) => {
  i && Bt.update(() => i(l, o), !1, !0);
};
class Bw extends Oa {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = rn));
  }
  onPointerDown(l) {
    this.session = new N1(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: A1(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: o, onPan: r, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: Df(l),
      onStart: Df(o),
      onMove: Df(r),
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
let jf = !1;
class Lw extends L.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r, layoutId: c } = this.props,
      { projection: h } = l;
    (h &&
      (o.group && o.group.add(h),
      r && r.register && c && r.register(h),
      jf && h.root.didUpdate(),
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
        (jf = !0),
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
      Md.postRender(() => {
        !r.currentAnimation && r.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r } = this.props,
      { projection: c } = l;
    ((jf = !0),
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
function M1(i) {
  const [l, o] = y1(),
    r = L.useContext(fd);
  return b.jsx(Lw, {
    ...i,
    layoutGroup: r,
    switchLayoutGroup: L.useContext(E1),
    isPresent: l,
    safeToRemove: o,
  });
}
const Hw = { pan: { Feature: Bw }, drag: { Feature: Uw, ProjectionNode: p1, MeasureLayout: M1 } };
function Vg(i, l, o) {
  const { props: r } = i;
  i.animationState && r.whileHover && i.animationState.setActive('whileHover', o === 'Start');
  const c = 'onHover' + o,
    h = r[c];
  h && Bt.postRender(() => h(l, Es(l)));
}
class Yw extends Oa {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = s3(l, (o, r) => (Vg(this.node, r, 'Start'), (c) => Vg(this.node, c, 'End'))));
  }
  unmount() {}
}
class qw extends Oa {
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
function Ug(i, l, o) {
  const { props: r } = i;
  if (i.current instanceof HTMLButtonElement && i.current.disabled) return;
  i.animationState && r.whileTap && i.animationState.setActive('whileTap', o === 'Start');
  const c = 'onTap' + (o === 'End' ? '' : o),
    h = r[c];
  h && Bt.postRender(() => h(l, Es(l)));
}
class Gw extends Oa {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: o, propagate: r } = this.node.props;
    this.unmount = d3(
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
  Of = new WeakMap(),
  Xw = (i) => {
    const l = ad.get(i.target);
    l && l(i);
  },
  Qw = (i) => {
    i.forEach(Xw);
  };
function Zw({ root: i, ...l }) {
  const o = i || document;
  Of.has(o) || Of.set(o, {});
  const r = Of.get(o),
    c = JSON.stringify(l);
  return (r[c] || (r[c] = new IntersectionObserver(Qw, { root: i, ...l })), r[c]);
}
function Kw(i, l, o) {
  const r = Zw(l);
  return (
    ad.set(i, o),
    r.observe(i),
    () => {
      (ad.delete(i), r.unobserve(i));
    }
  );
}
const kw = { some: 0, all: 1 };
class Jw extends Oa {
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
        threshold: typeof c == 'number' ? c : kw[c],
      },
      m = (g) => {
        const { isIntersecting: v } = g;
        if (this.isInView === v || ((this.isInView = v), h && !v && this.hasEnteredView)) return;
        (v && (this.hasEnteredView = !0),
          this.node.animationState && this.node.animationState.setActive('whileInView', v));
        const { onViewportEnter: p, onViewportLeave: S } = this.node.getProps(),
          M = v ? p : S;
        M && M(g);
      };
    this.stopObserver = Kw(this.node.current, d, m);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: o } = this.node;
    ['amount', 'margin', 'root'].some(Pw(l, o)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function Pw({ viewport: i = {} }, { viewport: l = {} } = {}) {
  return (o) => i[o] !== l[o];
}
const Fw = {
    inView: { Feature: Jw },
    tap: { Feature: Gw },
    focus: { Feature: qw },
    hover: { Feature: Yw },
  },
  $w = { layout: { ProjectionNode: p1, MeasureLayout: M1 } },
  Ww = { ...Sw, ...Fw, ...Hw, ...$w },
  $n = yw(Ww, gw);
function D1(i) {
  const l = ci(() => ri(i)),
    { isStatic: o } = L.useContext(Do);
  if (o) {
    const [, r] = L.useState(i);
    L.useEffect(() => l.on('change', r), []);
  }
  return l;
}
function j1(i, l) {
  const o = D1(l()),
    r = () => o.set(l());
  return (
    r(),
    Eo(() => {
      const c = () => Bt.preRender(r, !1, !0),
        h = i.map((d) => d.on('change', c));
      return () => {
        (h.forEach((d) => d()), Wn(r));
      };
    }),
    o
  );
}
function Iw(i) {
  ((rs.current = []), i());
  const l = j1(rs.current, i);
  return ((rs.current = void 0), l);
}
function tA(i, l, o, r) {
  if (typeof i == 'function') return Iw(i);
  const h = typeof l == 'function' ? l : T3(l, o, r),
    d = Array.isArray(i) ? Bg(i, h) : Bg([i], ([x]) => h(x)),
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
function Bg(i, l) {
  const o = ci(() => []);
  return j1(i, () => {
    o.length = 0;
    const r = i.length;
    for (let c = 0; c < r; c++) o[c] = i[c].get();
    return l(o);
  });
}
const O1 = L.createContext(null);
function eA(i, l, o, r) {
  if (!r) return i;
  const c = i.findIndex((v) => v.value === l);
  if (c === -1) return i;
  const h = r > 0 ? 1 : -1,
    d = i[c + h];
  if (!d) return i;
  const m = i[c],
    x = d.layout,
    g = Ut(x.min, x.max, 0.5);
  return (h === 1 && m.layout.max + o > g) || (h === -1 && m.layout.min + o < g)
    ? e2(i, c, c + h)
    : i;
}
function nA({ children: i, as: l = 'ul', axis: o = 'y', onReorder: r, values: c, ...h }, d) {
  const m = ci(() => $n[l]),
    x = [],
    g = L.useRef(!1),
    v = L.useRef(null),
    p = {
      axis: o,
      groupRef: v,
      registerItem: (D, _) => {
        const z = x.findIndex((V) => D === V.value);
        (z !== -1 ? (x[z].layout = _[o]) : x.push({ value: D, layout: _[o] }), x.sort(iA));
      },
      updateOrder: (D, _, z) => {
        if (g.current) return;
        const V = eA(x, D, _, z);
        if (x !== V) {
          g.current = !0;
          const H = [...c];
          for (let Y = 0; Y < V.length; Y++)
            if (x[Y].value !== V[Y].value) {
              const G = c.indexOf(x[Y].value),
                P = c.indexOf(V[Y].value);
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
    M = { overflowAnchor: 'none', ...h.style };
  return b.jsx(m, {
    ...h,
    style: M,
    ref: S,
    ignoreStrict: !0,
    children: b.jsx(O1.Provider, { value: p, children: i }),
  });
}
const aA = L.forwardRef(nA);
function iA(i, l) {
  return i.layout.min - l.layout.min;
}
const no = 50,
  Lg = 25,
  lA = new Set(['auto', 'scroll']),
  ds = new WeakMap(),
  hs = new WeakMap();
let ss = null;
function sA() {
  if (ss) {
    const i = id(ss, 'y');
    i && (hs.delete(i), ds.delete(i));
    const l = id(ss, 'x');
    (l && l !== i && (hs.delete(l), ds.delete(l)), (ss = null));
  }
}
function uA(i, l) {
  const o = getComputedStyle(i),
    r = l === 'x' ? o.overflowX : o.overflowY,
    c = i === document.body || i === document.documentElement;
  return lA.has(r) || c;
}
function id(i, l) {
  let o = i == null ? void 0 : i.parentElement;
  for (; o;) {
    if (uA(o, l)) return o;
    o = o.parentElement;
  }
  return null;
}
function oA(i, l, o) {
  const r = l.getBoundingClientRect(),
    c = o === 'x' ? Math.max(0, r.left) : Math.max(0, r.top),
    h = o === 'x' ? Math.min(window.innerWidth, r.right) : Math.min(window.innerHeight, r.bottom),
    d = i - c,
    m = h - i;
  if (d < no) {
    const x = 1 - d / no;
    return { amount: -Lg * x * x, edge: 'start' };
  } else if (m < no) {
    const x = 1 - m / no;
    return { amount: Lg * x * x, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function rA(i, l, o, r) {
  if (!i) return;
  ss = i;
  const c = id(i, o);
  if (!c) return;
  const h = l - (o === 'x' ? window.scrollX : window.scrollY),
    { amount: d, edge: m } = oA(h, c, o);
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
function Hg(i, l = 0) {
  return fe(i) ? i : D1(l);
}
function cA(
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
  const g = ci(() => $n[r]),
    v = L.useContext(O1),
    p = { x: Hg(l.x), y: Hg(l.y) },
    S = tA([p.x, p.y], ([V, H]) => (V || H ? 1 : 'unset')),
    { axis: M, registerItem: D, updateOrder: _, groupRef: z } = v;
  return b.jsx(g, {
    drag: M,
    ...m,
    dragSnapToOrigin: !0,
    style: { ...l, x: p.x, y: p.y, zIndex: S },
    layout: d,
    onDrag: (V, H) => {
      const { velocity: Y, point: G } = H,
        P = p[M].get();
      (_(o, P, Y[M]), rA(z.current, G[M], M, Y[M]), c && c(V, H));
    },
    onDragEnd: (V, H) => {
      (sA(), h && h(V, H));
    },
    onLayoutMeasure: (V) => {
      D(o, V);
    },
    ref: x,
    ignoreStrict: !0,
    children: i,
  });
}
const fA = L.forwardRef(cA),
  Yg = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function dA({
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
  const M = p.length ? Math.min(p.length - 1, Math.floor(S / 4)) : 0;
  return b.jsx(ZE, {
    children:
      i &&
      b.jsxs(
        $n.div,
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
                  children: [b.jsx(GS, { className: 'h-4 w-4' }), ' Classic View'],
                }),
                b.jsxs('button', {
                  onClick: m,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [
                    b.jsx(Gg, { className: 'h-4 w-4 text-emerald-400' }),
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
                    b.jsx($n.img, {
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
                        b.jsx($n.button, {
                          whileTap: { scale: 0.9 },
                          onClick: h,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: b.jsx(od, { className: 'h-5 w-5' }),
                        }),
                        b.jsx($n.button, {
                          whileTap: { scale: 0.92 },
                          onClick: c,
                          className:
                            'rounded-full bg-emerald-400 p-5 text-black shadow-lg shadow-emerald-500/30',
                          children: r
                            ? b.jsx(sd, { className: 'h-6 w-6' })
                            : b.jsx(xs, { className: 'h-6 w-6' }),
                        }),
                        b.jsx($n.button, {
                          whileTap: { scale: 0.9 },
                          onClick: d,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: b.jsx(rd, { className: 'h-5 w-5' }),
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
                            b.jsx(Qg, { className: 'h-3.5 w-3.5' }),
                            ' Swept Synced Lyrics',
                          ],
                        }),
                        p.length
                          ? b.jsx('div', {
                              className: 'space-y-2.5',
                              children: p.map((D, _) =>
                                b.jsx(
                                  $n.p,
                                  {
                                    animate: {
                                      opacity: _ === M ? 1 : 0.42,
                                      scale: _ === M ? 1.02 : 1,
                                    },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-medium ${_ === M ? 'text-white' : 'text-zinc-400'}`,
                                    children: D,
                                  },
                                  `${_}-${D.slice(0, 12)}`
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
                          children: x.map((D, _) =>
                            b.jsxs(
                              fA,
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
                              `${D.title}-${_}`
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
const hA = ['All', 'Music', 'Podcasts', 'Audiobooks'];
function mA({
  loading: i,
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
  const p = [...l, ...v];
  return b.jsxs('div', {
    className: 'space-y-6',
    children: [
      b.jsx('div', {
        className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
        children: hA.map((S) => {
          const M = d === S;
          return b.jsx(
            'button',
            {
              onClick: () => m(S),
              className: `revera-spring shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold active:scale-95 ${M ? 'bg-white text-black' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'}`,
              children: S,
            },
            S
          );
        }),
      }),
      i
        ? b.jsxs('div', {
            className: 'space-y-7',
            children: [
              b.jsxs('div', {
                children: [
                  b.jsx('div', { className: 'revera-skeleton mb-3 h-5 w-36 rounded-md' }),
                  b.jsx('div', {
                    className: 'no-scrollbar flex gap-3.5 overflow-hidden',
                    children: [0, 1].map((S) =>
                      b.jsx(
                        'div',
                        {
                          className:
                            'revera-skeleton h-72 w-[74vw] max-w-[300px] shrink-0 rounded-2xl',
                        },
                        S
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
                    children: [0, 1, 2].map((S) =>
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
                        S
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
                          children: b.jsx(Qg, { className: 'h-4 w-4' }),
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
                          ].map((S) =>
                            b.jsxs(
                              'button',
                              {
                                onClick: S.action,
                                className:
                                  'revera-spring group rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.1] active:scale-[0.97]',
                                children: [
                                  b.jsx('div', {
                                    className:
                                      'mb-2.5 grid aspect-square w-full place-items-center rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]',
                                    children: b.jsx(g0, {
                                      className:
                                        'h-9 w-9 text-white/50 transition-transform duration-300 group-hover:scale-110',
                                    }),
                                  }),
                                  b.jsx('div', {
                                    className: 'truncate text-sm font-semibold',
                                    children: S.title,
                                  }),
                                  b.jsx('div', {
                                    className: 'truncate text-xs text-white/55',
                                    children: S.sub,
                                  }),
                                ],
                              },
                              S.title
                            )
                          ),
                        }),
                      ],
                    }),
                  })
                : b.jsx('div', {
                    className: 'space-y-7',
                    children: p.map((S, M) => {
                      const D = M === 0 || S.layout === 'featured';
                      return b.jsxs(
                        'section',
                        {
                          children: [
                            b.jsx('h2', {
                              className: 'mb-3 text-[19px] font-bold tracking-tight',
                              children: S.title,
                            }),
                            b.jsx('div', {
                              className: 'no-scrollbar flex gap-3.5 overflow-x-auto pb-1',
                              children: S.items.map((_, z) =>
                                b.jsxs(
                                  'button',
                                  {
                                    onClick: () => c(_),
                                    className: `revera-spring group shrink-0 text-left active:scale-[0.97] ${D ? 'w-[72vw] max-w-[280px]' : 'w-[39vw] max-w-[164px]'}`,
                                    children: [
                                      b.jsxs('div', {
                                        className: `relative overflow-hidden bg-white/[0.06] ${D ? 'aspect-[4/4.3] rounded-2xl' : 'aspect-square rounded-xl'}`,
                                        children: [
                                          _.artwork
                                            ? b.jsx('img', {
                                                src: _.artwork,
                                                alt: _.title,
                                                loading: 'lazy',
                                                className:
                                                  'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
                                              })
                                            : b.jsx('div', {
                                                className:
                                                  'grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500/20 via-indigo-500/15 to-black',
                                                children: b.jsx(g0, {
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
                                        children: _.title,
                                      }),
                                      b.jsx('div', {
                                        className: 'truncate text-[12px] text-white/55',
                                        children: _.artist || _.subtitle || 'Track',
                                      }),
                                    ],
                                  },
                                  `${S.id}-${z}`
                                )
                              ),
                            }),
                          ],
                        },
                        S.id
                      );
                    }),
                  }),
            ],
          }),
    ],
  });
}
const pA = ['All', 'Offline', 'Local Files', 'Recent'];
function yA({
  offlineTracks: i,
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
      x.push({ label: `Offline Downloads (${i.length})`, items: i }),
    (d === 'All' || d === 'Local Files') &&
      x.push({ label: `Local Device Audio (${l.length})`, items: l }),
    (d === 'All' || d === 'Recent') && x.push({ label: `Recently Played (${o.length})`, items: o }),
    b.jsxs('div', {
      className: 'space-y-5',
      children: [
        b.jsx('div', {
          className: 'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
          children: pA.map((g) => {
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
                b.jsx(ZS, { className: 'h-3.5 w-3.5 text-[#1ed760]' }),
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
                                          children: b.jsx(KS, {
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
function gA() {
  const i = window.location.pathname,
    l = i.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const r = i.slice(l).split('/').filter(Boolean);
    if (r.length >= 3) return `/${r.slice(0, 3).join('/')}`;
  }
  return '';
}
const si = gA();
async function ee(i, l) {
  const o = await fetch(`${si}${i}`, l);
  if (!o.ok) {
    const r = await o.json().catch(() => ({}));
    throw new Error(r.detail || `HTTP ${o.status}`);
  }
  return await o.json();
}
async function vA(i) {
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
async function xA(i) {
  var v, p, S;
  if (!((v = navigator.storage) != null && v.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const o =
    (S =
      (p = (
        await ee('/api/v1/resolve/download', {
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
async function bA() {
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
function SA({ open: i, guestEnabled: l, onClose: o, onAuthenticated: r, onShowPassQr: c }) {
  const [h, d] = L.useState(null),
    [m, x] = L.useState(''),
    [g, v] = L.useState(''),
    [p, S] = L.useState(''),
    [M, D] = L.useState(!1);
  if (
    (L.useEffect(() => {
      if (!i || !h) return;
      let V = !1;
      const H = async () => {
          try {
            const G = await ee(`/api/v1/auth/provider-login/poll?provider=${h}`);
            !V && G.authenticated && (v(`Signed in as ${G.display_name || h}`), d(null), await r());
          } catch (G) {
            V || (S(G.message), d(null));
          }
        },
        Y = window.setInterval(H, 2200);
      return () => {
        ((V = !0), window.clearInterval(Y));
      };
    }, [i, h, r]),
    !i)
  )
    return null;
  const _ = async (V) => {
      (D(!0), S(''), v(''));
      try {
        if ((await ee(`/api/v1/auth/provider-login/poll?provider=${V}`)).authenticated) {
          await r();
          return;
        }
        const Y = await ee('/api/v1/auth/provider-login/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: V }),
        });
        if (!Y.novnc_enabled)
          throw new Error('Interactive browser login (noVNC) is disabled in add-on config.');
        (x(`${si}/${Y.novnc_url}`), d(V));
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
      } catch (V) {
        S(V.message);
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
                      b.jsx(kS, { className: 'h-4 w-4 animate-spin text-[#1ed760]' }),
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
                        src: `${si}/icon.png`,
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
                  children: [b.jsx(Xg, { className: 'h-4 w-4' }), ' ', g],
                }),
              b.jsxs('div', {
                className: 'space-y-3',
                children: [
                  b.jsxs('button', {
                    disabled: M,
                    onClick: () => _('spotify'),
                    className:
                      'revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60',
                    children: [b.jsx($S, { className: 'h-4 w-4' }), 'Continue with Spotify'],
                  }),
                  b.jsxs('button', {
                    disabled: M,
                    onClick: () => _('youtube_music'),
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
                      disabled: M,
                      onClick: c,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10',
                      children: [
                        b.jsx(ud, { className: 'h-4 w-4' }),
                        ' Sync from Revera Android App (QR)',
                      ],
                    }),
                  l &&
                    b.jsxs('button', {
                      disabled: M,
                      onClick: z,
                      className:
                        'revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white',
                      children: [
                        b.jsx(IS, { className: 'h-3.5 w-3.5' }),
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
function TA({
  extensions: i,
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
                children: [b.jsx(FS, { className: 'h-3 w-3' }), ' Sync'],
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
                  b.jsx(QS, { className: 'h-3.5 w-3.5' }),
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
                          b.jsx(WS, { className: 'h-3 w-3' }),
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
                  children: [b.jsx(Xg, { className: 'h-4 w-4 text-[#1ed760]' }), ' Switch Account'],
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
                  children: [b.jsx(Rf, { className: 'h-4 w-4 text-sky-400' }), ' Group Session'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), m());
                  },
                  className:
                    'flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [b.jsx(cd, { className: 'h-4 w-4 text-purple-400' }), ' TV / Cast UI'],
                }),
                b.jsxs('button', {
                  onClick: () => {
                    (c(), x());
                  },
                  className:
                    'col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]',
                  children: [
                    b.jsx(ud, { className: 'h-4 w-4 text-white/75' }),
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
                    children: [b.jsx(XS, { className: 'h-3 w-3' }), ' Copy'],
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
              children: [b.jsx(JS, { className: 'h-3.5 w-3.5' }), ' Sign Out'],
            }),
          ],
        }),
      })
    : null;
}
function wA({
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
                b.jsx(cd, { className: 'h-8 w-8 text-emerald-400' }),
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
                b.jsx($n.img, {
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
                      children: b.jsx(od, { className: 'h-6 w-6' }),
                    }),
                    b.jsx('button', {
                      onClick: c,
                      className: 'tv-focus rounded-full bg-emerald-400 p-5 text-black',
                      children: o
                        ? b.jsx(sd, { className: 'h-7 w-7' })
                        : b.jsx(xs, { className: 'h-7 w-7' }),
                    }),
                    b.jsx('button', {
                      onClick: d,
                      className: 'tv-focus glass-panel rounded-full p-4',
                      children: b.jsx(rd, { className: 'h-6 w-6' }),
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
function AA() {
  const i =
      window.location.pathname.endsWith('/tv') ||
      window.location.pathname.endsWith('/cast-receiver'),
    [l, o] = L.useState(i),
    [r, c] = L.useState('home'),
    [h, d] = L.useState(!0),
    [m, x] = L.useState([]),
    [g, v] = L.useState([]),
    [p, S] = L.useState([]),
    [M, D] = L.useState([]),
    [_, z] = L.useState({}),
    [V, H] = L.useState(''),
    [Y, G] = L.useState([]),
    [P, ot] = L.useState([]),
    [Q, X] = L.useState(null),
    [it, k] = L.useState(!1),
    [mt, yt] = L.useState(!1),
    [ae, Pt] = L.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [Ct, Z] = L.useState([]),
    [lt, F] = L.useState([]),
    [ct, ht] = L.useState([]),
    [Ft, Le] = L.useState(''),
    [qt, w] = L.useState(null),
    [q, et] = L.useState(!1),
    [nt, gt] = L.useState(!1),
    [bt, Et] = L.useState(null),
    [tt, ut] = L.useState(''),
    de = L.useRef(null),
    _n = ($) => {
      (ut($), window.setTimeout(() => ut(''), 3200));
    },
    se = L.useCallback(async () => {
      try {
        const $ = await ee('/api/v1/auth/me');
        if ((w($), !$.authenticated)) {
          (et(!0), d(!1));
          return;
        }
        et(!1);
        const [jt, He, we, he] = await Promise.all([
          ee('/api/v1/status'),
          ee('/api/v1/home'),
          ee('/api/v1/extensions'),
          ee('/api/v1/history/recent').catch(() => ({ items: [] })),
        ]);
        (z(jt.capabilities || {}),
          x(He.shelves || []),
          S(we.extensions || []),
          D(we.repos || []),
          v(he.items || []));
        const In = await bA();
        F(In.map((fi) => ({ title: fi.name, artist: 'Offline OPFS' })));
      } catch {
      } finally {
        d(!1);
      }
    }, []);
  (L.useEffect(() => {
    se();
    const $ = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      jt = new WebSocket(`${$}//${window.location.host}${si}/ws`);
    return (
      (jt.onmessage = (He) => {
        try {
          const we = JSON.parse(He.data);
          (we.event === 'extensions_changed' || we.event === 'pass_received') && se();
        } catch {}
      }),
      () => jt.close()
    );
  }, [se]),
    L.useEffect(() => {
      Q != null && Q.artwork && vA(Q.artwork).then(Pt);
    }, [Q]));
  const Te = async ($) => {
      var jt, He, we;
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
        Z(((we = In.lines) == null ? void 0 : we.lines) || []);
      } catch (he) {
        _n(he.message);
      }
    },
    kt = () => {
      de.current && (it ? (de.current.pause(), k(!1)) : (de.current.play(), k(!0)));
    },
    Dt = async () => {
      if (V.trim())
        try {
          const $ = await ee(`/api/v1/search?q=${encodeURIComponent(V)}`);
          G(($.results || []).flatMap((jt) => (Array.isArray(jt.result) ? jt.result : [])));
        } catch ($) {
          _n($.message);
        }
    },
    Oe = async () => {
      try {
        const $ = await ee('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Live Collaborative Session' }),
        });
        (Le($.share_url), _n('Collaborative session ready'));
      } catch ($) {
        _n($.message);
      }
    };
  if (l)
    return b.jsx(wA, {
      shelves: m,
      track: Q,
      isPlaying: it,
      onPlayTrack: Te,
      onTogglePlay: kt,
      onPrev: () => {},
      onNext: () => {},
      onExitTv: () => o(!1),
    });
  const Ra =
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
                    src: `${si}/icon.png`,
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
                    children: [b.jsx(Rf, { className: 'h-4 w-4' }), ' Group Session'],
                  }),
                  b.jsxs('button', {
                    onClick: () => o(!0),
                    className:
                      'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white',
                    children: [b.jsx(cd, { className: 'h-4 w-4' }), ' TV / Cast UI'],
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
                  b.jsx('h1', { className: 'text-[26px] font-bold tracking-tight', children: Ra }),
                  b.jsxs('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      b.jsx('button', {
                        onClick: () => void Oe(),
                        title: 'Group Session',
                        className:
                          'grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: b.jsx(Rf, { className: 'h-5 w-5' }),
                      }),
                      b.jsxs('button', {
                        onClick: () => gt(!0),
                        title: 'Status & Alerts',
                        className:
                          'relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10',
                        children: [
                          b.jsx(qS, { className: 'h-5 w-5' }),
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
                b.jsx(mA, {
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
                          value: V,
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
                                onClick: () => void xA($).then(() => void se()),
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
                b.jsx(yA, {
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
                b.jsx(TA, {
                  extensions: p,
                  repos: M,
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
                      await fetch(`${si}/api/v1/extensions/upload`, { method: 'POST', body: jt }),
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
                    src: Q.artwork || `${si}/icon.png`,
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
                    children: b.jsx(od, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: kt,
                    className: 'grid h-9 w-9 place-items-center rounded-full bg-white text-black',
                    children: it
                      ? b.jsx(sd, { className: 'h-4 w-4' })
                      : b.jsx(xs, { className: 'h-4 w-4 fill-current' }),
                  }),
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(rd, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'hidden p-2 text-white/65 hover:text-white sm:block',
                    children: b.jsx(Gg, { className: 'h-4 w-4' }),
                  }),
                  b.jsx('button', {
                    onClick: () => yt(!0),
                    className: 'p-2 text-white/65 hover:text-white',
                    children: b.jsx(PS, { className: 'h-3.5 w-3.5' }),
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
      b.jsx(SA, {
        open: q,
        guestEnabled: !!(qt != null && qt.public_guest_mode_enabled),
        onClose: qt != null && qt.authenticated ? () => et(!1) : void 0,
        onAuthenticated: se,
        onShowPassQr: async () => {
          const $ = await ee('/api/v1/pass/qr');
          Et($);
        },
      }),
      b.jsx(EA, {
        open: nt,
        user: qt,
        capabilities: _,
        sessionUrl: Ft,
        onClose: () => gt(!1),
        onOpenLogin: () => et(!0),
        onOpenStore: () => c('store'),
        onOpenTv: () => o(!0),
        onOpenPassQr: async () => {
          const $ = await ee('/api/v1/pass/qr');
          Et($);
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
                      b.jsx(ud, { className: 'h-4 w-4 text-[#1ed760]' }),
                      ' Revera PassSender',
                    ],
                  }),
                  b.jsx('button', {
                    onClick: () => Et(null),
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
      b.jsx(dA, {
        open: mt,
        onClose: () => yt(!1),
        track: Q,
        isPlaying: it,
        onTogglePlay: kt,
        onPrev: () => {},
        onNext: () => {},
        onCast: () => _n('Use Cast button or TV mode to cast playback'),
        queue: P,
        onReorderQueue: ot,
        onSelectTrack: Te,
        lyricsLines: Ct,
        currentTime: 0,
      }),
    ],
  });
}
BS.createRoot(document.getElementById('root')).render(
  b.jsx(L.StrictMode, { children: b.jsx(AA, {}) })
);
