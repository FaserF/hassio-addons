(function () {
  const l = document.createElement('link').relList;
  if (l && l.supports && l.supports('modulepreload')) return;
  for (const c of document.querySelectorAll('link[rel="modulepreload"]')) r(c);
  new MutationObserver((c) => {
    for (const d of c)
      if (d.type === 'childList')
        for (const h of d.addedNodes) h.tagName === 'LINK' && h.rel === 'modulepreload' && r(h);
  }).observe(document, { childList: !0, subtree: !0 });
  function o(c) {
    const d = {};
    return (
      c.integrity && (d.integrity = c.integrity),
      c.referrerPolicy && (d.referrerPolicy = c.referrerPolicy),
      c.crossOrigin === 'use-credentials'
        ? (d.credentials = 'include')
        : c.crossOrigin === 'anonymous'
          ? (d.credentials = 'omit')
          : (d.credentials = 'same-origin'),
      d
    );
  }
  function r(c) {
    if (c.ep) return;
    c.ep = !0;
    const d = o(c);
    fetch(c.href, d);
  }
})();
var uf = { exports: {} },
  es = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var ap;
function xT() {
  if (ap) return es;
  ap = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.fragment');
  function o(r, c, d) {
    var h = null;
    if ((d !== void 0 && (h = '' + d), c.key !== void 0 && (h = '' + c.key), 'key' in c)) {
      d = {};
      for (var m in c) m !== 'key' && (d[m] = c[m]);
    } else d = c;
    return ((c = d.ref), { $$typeof: i, type: r, key: h, ref: c !== void 0 ? c : null, props: d });
  }
  return ((es.Fragment = l), (es.jsx = o), (es.jsxs = o), es);
}
var ip;
function TT() {
  return (ip || ((ip = 1), (uf.exports = xT())), uf.exports);
}
var A = TT(),
  of = { exports: {} },
  rt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var lp;
function bT() {
  if (lp) return rt;
  lp = 1;
  var i = Symbol.for('react.transitional.element'),
    l = Symbol.for('react.portal'),
    o = Symbol.for('react.fragment'),
    r = Symbol.for('react.strict_mode'),
    c = Symbol.for('react.profiler'),
    d = Symbol.for('react.consumer'),
    h = Symbol.for('react.context'),
    m = Symbol.for('react.forward_ref'),
    g = Symbol.for('react.suspense'),
    S = Symbol.for('react.memo'),
    v = Symbol.for('react.lazy'),
    y = Symbol.for('react.activity'),
    x = Symbol.for('react.view_transition'),
    N = Symbol.iterator;
  function O(E) {
    return E === null || typeof E != 'object'
      ? null
      : ((E = (N && E[N]) || E['@@iterator']), typeof E == 'function' ? E : null);
  }
  var V = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    _ = Object.assign,
    j = {};
  function L(E, Y, nt) {
    ((this.props = E), (this.context = Y), (this.refs = j), (this.updater = nt || V));
  }
  ((L.prototype.isReactComponent = {}),
    (L.prototype.setState = function (E, Y) {
      if (typeof E != 'object' && typeof E != 'function' && E != null)
        throw Error(
          'takes an object of state variables to update or a function which returns an object of state variables.'
        );
      this.updater.enqueueSetState(this, E, Y, 'setState');
    }),
    (L.prototype.forceUpdate = function (E) {
      this.updater.enqueueForceUpdate(this, E, 'forceUpdate');
    }));
  function G() {}
  G.prototype = L.prototype;
  function X(E, Y, nt) {
    ((this.props = E), (this.context = Y), (this.refs = j), (this.updater = nt || V));
  }
  var F = (X.prototype = new G());
  ((F.constructor = X), _(F, L.prototype), (F.isPureReactComponent = !0));
  var ot = Array.isArray;
  function K() {}
  var Q = { H: null, A: null, T: null, S: null },
    lt = Object.prototype.hasOwnProperty;
  function W(E, Y, nt) {
    var et = nt.ref;
    return { $$typeof: i, type: E, key: Y, ref: et !== void 0 ? et : null, props: nt };
  }
  function mt(E, Y) {
    return W(E.type, Y, E.props);
  }
  function Ct(E) {
    return typeof E == 'object' && E !== null && E.$$typeof === i;
  }
  function Dt(E) {
    var Y = { '=': '=0', ':': '=2' };
    return (
      '$' +
      E.replace(/[=:]/g, function (nt) {
        return Y[nt];
      })
    );
  }
  var kt = /\/+/g;
  function gt(E, Y) {
    return typeof E == 'object' && E !== null && E.key != null ? Dt('' + E.key) : Y.toString(36);
  }
  function Z(E) {
    switch (E.status) {
      case 'fulfilled':
        return E.value;
      case 'rejected':
        throw E.reason;
      default:
        switch (
          (typeof E.status == 'string'
            ? E.then(K, K)
            : ((E.status = 'pending'),
              E.then(
                function (Y) {
                  E.status === 'pending' && ((E.status = 'fulfilled'), (E.value = Y));
                },
                function (Y) {
                  E.status === 'pending' && ((E.status = 'rejected'), (E.reason = Y));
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
  function it(E, Y, nt, et, bt) {
    var Et = typeof E;
    (Et === 'undefined' || Et === 'boolean') && (E = null);
    var Mt = !1;
    if (E === null) Mt = !0;
    else
      switch (Et) {
        case 'bigint':
        case 'string':
        case 'number':
          Mt = !0;
          break;
        case 'object':
          switch (E.$$typeof) {
            case i:
            case l:
              Mt = !0;
              break;
            case v:
              return ((Mt = E._init), it(Mt(E._payload), Y, nt, et, bt));
          }
      }
    if (Mt)
      return (
        (bt = bt(E)),
        (Mt = et === '' ? '.' + gt(E, 0) : et),
        ot(bt)
          ? ((nt = ''),
            Mt != null && (nt = Mt.replace(kt, '$&/') + '/'),
            it(bt, Y, nt, '', function (be) {
              return be;
            }))
          : bt != null &&
            (Ct(bt) &&
              (bt = mt(
                bt,
                nt +
                  (bt.key == null || (E && E.key === bt.key)
                    ? ''
                    : ('' + bt.key).replace(kt, '$&/') + '/') +
                  Mt
              )),
            Y.push(bt)),
        1
      );
    Mt = 0;
    var tt = et === '' ? '.' : et + ':';
    if (ot(E))
      for (var ut = 0; ut < E.length; ut++)
        ((et = E[ut]), (Et = tt + gt(et, ut)), (Mt += it(et, Y, nt, Et, bt)));
    else if (((ut = O(E)), typeof ut == 'function'))
      for (E = ut.call(E), ut = 0; !(et = E.next()).done;)
        ((et = et.value), (Et = tt + gt(et, ut++)), (Mt += it(et, Y, nt, Et, bt)));
    else if (Et === 'object') {
      if (typeof E.then == 'function') return it(Z(E), Y, nt, et, bt);
      throw (
        (Y = String(E)),
        Error(
          'Objects are not valid as a React child (found: ' +
            (Y === '[object Object]' ? 'object with keys {' + Object.keys(E).join(', ') + '}' : Y) +
            '). If you meant to render a collection of children, use an array instead.'
        )
      );
    }
    return Mt;
  }
  function k(E, Y, nt) {
    if (E == null) return E;
    var et = [],
      bt = 0;
    return (
      it(E, et, '', '', function (Et) {
        return Y.call(nt, Et, bt++);
      }),
      et
    );
  }
  function ct(E) {
    if (E._status === -1) {
      var Y = E._result,
        nt = Y();
      (nt.then(
        function (et) {
          (E._status === 0 || E._status === -1) &&
            ((E._status = 1),
            (E._result = et),
            nt.status === void 0 && ((nt.status = 'fulfilled'), (nt.value = et)));
        },
        function (et) {
          (E._status === 0 || E._status === -1) &&
            ((E._status = 2),
            (E._result = et),
            nt.status === void 0 && ((nt.status = 'rejected'), (nt.reason = et)));
        }
      ),
        E._status === -1 && ((E._status = 0), (E._result = nt)));
    }
    if (E._status === 1) return E._result.default;
    throw E._result;
  }
  var dt =
    typeof reportError == 'function'
      ? reportError
      : function (E) {
          if (typeof window == 'object' && typeof window.ErrorEvent == 'function') {
            var Y = new window.ErrorEvent('error', {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof E == 'object' && E !== null && typeof E.message == 'string'
                  ? String(E.message)
                  : String(E),
              error: E,
            });
            if (!window.dispatchEvent(Y)) return;
          } else if (typeof process == 'object' && typeof process.emit == 'function') {
            process.emit('uncaughtException', E);
            return;
          }
          console.error(E);
        };
  function Wt(E) {
    var Y = Q.T,
      nt = {};
    ((nt.types = Y !== null ? Y.types : null), (Q.T = nt));
    try {
      var et = E(),
        bt = Q.S;
      (bt !== null && bt(nt, et),
        typeof et == 'object' && et !== null && typeof et.then == 'function' && et.then(K, dt));
    } catch (Et) {
      dt(Et);
    } finally {
      (Y !== null && nt.types !== null && (Y.types = nt.types), (Q.T = Y));
    }
  }
  function Te(E) {
    var Y = Q.T;
    if (Y !== null) {
      var nt = Y.types;
      nt === null ? (Y.types = [E]) : nt.indexOf(E) === -1 && nt.push(E);
    } else Wt(Te.bind(null, E));
  }
  var Vn = {
    map: k,
    forEach: function (E, Y, nt) {
      k(
        E,
        function () {
          Y.apply(this, arguments);
        },
        nt
      );
    },
    count: function (E) {
      var Y = 0;
      return (
        k(E, function () {
          Y++;
        }),
        Y
      );
    },
    toArray: function (E) {
      return (
        k(E, function (Y) {
          return Y;
        }) || []
      );
    },
    only: function (E) {
      if (!Ct(E))
        throw Error('React.Children.only expected to receive a single React element child.');
      return E;
    },
  };
  return (
    (rt.Activity = y),
    (rt.Children = Vn),
    (rt.Component = L),
    (rt.Fragment = o),
    (rt.Profiler = c),
    (rt.PureComponent = X),
    (rt.StrictMode = r),
    (rt.Suspense = g),
    (rt.ViewTransition = x),
    (rt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Q),
    (rt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (E) {
        return Q.H.useMemoCache(E);
      },
    }),
    (rt.addTransitionType = Te),
    (rt.cache = function (E) {
      return function () {
        return E.apply(null, arguments);
      };
    }),
    (rt.cacheSignal = function () {
      return null;
    }),
    (rt.cloneElement = function (E, Y, nt) {
      if (E == null) throw Error('The argument must be a React element, but you passed ' + E + '.');
      var et = _({}, E.props),
        bt = E.key;
      if (Y != null)
        for (Et in (Y.key !== void 0 && (bt = '' + Y.key), Y))
          !lt.call(Y, Et) ||
            Et === 'key' ||
            Et === '__self' ||
            Et === '__source' ||
            (Et === 'ref' && Y.ref === void 0) ||
            (et[Et] = Y[Et]);
      var Et = arguments.length - 2;
      if (Et === 1) et.children = nt;
      else if (1 < Et) {
        for (var Mt = Array(Et), tt = 0; tt < Et; tt++) Mt[tt] = arguments[tt + 2];
        et.children = Mt;
      }
      return W(E.type, bt, et);
    }),
    (rt.createContext = function (E) {
      return (
        (E = {
          $$typeof: h,
          _currentValue: E,
          _currentValue2: E,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (E.Provider = E),
        (E.Consumer = { $$typeof: d, _context: E }),
        E
      );
    }),
    (rt.createElement = function (E, Y, nt) {
      var et,
        bt = {},
        Et = null;
      if (Y != null)
        for (et in (Y.key !== void 0 && (Et = '' + Y.key), Y))
          lt.call(Y, et) &&
            et !== 'key' &&
            et !== '__self' &&
            et !== '__source' &&
            (bt[et] = Y[et]);
      var Mt = arguments.length - 2;
      if (Mt === 1) bt.children = nt;
      else if (1 < Mt) {
        for (var tt = Array(Mt), ut = 0; ut < Mt; ut++) tt[ut] = arguments[ut + 2];
        bt.children = tt;
      }
      if (E && E.defaultProps)
        for (et in ((Mt = E.defaultProps), Mt)) bt[et] === void 0 && (bt[et] = Mt[et]);
      return W(E, Et, bt);
    }),
    (rt.createRef = function () {
      return { current: null };
    }),
    (rt.forwardRef = function (E) {
      return { $$typeof: m, render: E };
    }),
    (rt.isValidElement = Ct),
    (rt.lazy = function (E) {
      return { $$typeof: v, _payload: { _status: -1, _result: E }, _init: ct };
    }),
    (rt.memo = function (E, Y) {
      return { $$typeof: S, type: E, compare: Y === void 0 ? null : Y };
    }),
    (rt.startTransition = Wt),
    (rt.unstable_useCacheRefresh = function () {
      return Q.H.useCacheRefresh();
    }),
    (rt.use = function (E) {
      return Q.H.use(E);
    }),
    (rt.useActionState = function (E, Y, nt) {
      return Q.H.useActionState(E, Y, nt);
    }),
    (rt.useCallback = function (E, Y) {
      return Q.H.useCallback(E, Y);
    }),
    (rt.useContext = function (E) {
      return Q.H.useContext(E);
    }),
    (rt.useDebugValue = function () {}),
    (rt.useDeferredValue = function (E, Y) {
      return Q.H.useDeferredValue(E, Y);
    }),
    (rt.useEffect = function (E, Y) {
      return Q.H.useEffect(E, Y);
    }),
    (rt.useEffectEvent = function (E) {
      return Q.H.useEffectEvent(E);
    }),
    (rt.useId = function () {
      return Q.H.useId();
    }),
    (rt.useImperativeHandle = function (E, Y, nt) {
      return Q.H.useImperativeHandle(E, Y, nt);
    }),
    (rt.useInsertionEffect = function (E, Y) {
      return Q.H.useInsertionEffect(E, Y);
    }),
    (rt.useLayoutEffect = function (E, Y) {
      return Q.H.useLayoutEffect(E, Y);
    }),
    (rt.useMemo = function (E, Y) {
      return Q.H.useMemo(E, Y);
    }),
    (rt.useOptimistic = function (E, Y) {
      return Q.H.useOptimistic(E, Y);
    }),
    (rt.useReducer = function (E, Y, nt) {
      return Q.H.useReducer(E, Y, nt);
    }),
    (rt.useRef = function (E) {
      return Q.H.useRef(E);
    }),
    (rt.useState = function (E) {
      return Q.H.useState(E);
    }),
    (rt.useSyncExternalStore = function (E, Y, nt) {
      return Q.H.useSyncExternalStore(E, Y, nt);
    }),
    (rt.useTransition = function () {
      return Q.H.useTransition();
    }),
    (rt.version = '19.3.1'),
    rt
  );
}
var sp;
function ah() {
  return (sp || ((sp = 1), (of.exports = bT())), of.exports);
}
var H = ah(),
  rf = { exports: {} },
  ns = {},
  cf = { exports: {} },
  ff = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var up;
function ET() {
  return (
    up ||
      ((up = 1),
      (function (i) {
        function l(Z, it) {
          var k = Z.length;
          Z.push(it);
          t: for (; 0 < k;) {
            var ct = (k - 1) >>> 1,
              dt = Z[ct];
            if (0 < c(dt, it)) ((Z[ct] = it), (Z[k] = dt), (k = ct));
            else break t;
          }
        }
        function o(Z) {
          return Z.length === 0 ? null : Z[0];
        }
        function r(Z) {
          if (Z.length === 0) return null;
          var it = Z[0],
            k = Z.pop();
          if (k !== it) {
            Z[0] = k;
            t: for (var ct = 0, dt = Z.length, Wt = dt >>> 1; ct < Wt;) {
              var Te = 2 * (ct + 1) - 1,
                Vn = Z[Te],
                E = Te + 1,
                Y = Z[E];
              if (0 > c(Vn, k))
                E < dt && 0 > c(Y, Vn)
                  ? ((Z[ct] = Y), (Z[E] = k), (ct = E))
                  : ((Z[ct] = Vn), (Z[Te] = k), (ct = Te));
              else if (E < dt && 0 > c(Y, k)) ((Z[ct] = Y), (Z[E] = k), (ct = E));
              else break t;
            }
          }
          return it;
        }
        function c(Z, it) {
          var k = Z.sortIndex - it.sortIndex;
          return k !== 0 ? k : Z.id - it.id;
        }
        if (
          ((i.unstable_now = void 0),
          typeof performance == 'object' && typeof performance.now == 'function')
        ) {
          var d = performance;
          i.unstable_now = function () {
            return d.now();
          };
        } else {
          var h = Date,
            m = h.now();
          i.unstable_now = function () {
            return h.now() - m;
          };
        }
        var g = [],
          S = [],
          v = 1,
          y = null,
          x = 3,
          N = !1,
          O = !1,
          V = !1,
          _ = !1,
          j = typeof setTimeout == 'function' ? setTimeout : null,
          L = typeof clearTimeout == 'function' ? clearTimeout : null,
          G = typeof setImmediate < 'u' ? setImmediate : null;
        function X(Z) {
          for (var it = o(S); it !== null;) {
            if (it.callback === null) r(S);
            else if (it.startTime <= Z) (r(S), (it.sortIndex = it.expirationTime), l(g, it));
            else break;
            it = o(S);
          }
        }
        function F(Z) {
          if (((V = !1), X(Z), !O))
            if (o(g) !== null) ((O = !0), ot || ((ot = !0), Ct()));
            else {
              var it = o(S);
              it !== null && gt(F, it.startTime - Z);
            }
        }
        var ot = !1,
          K = -1,
          Q = 5,
          lt = -1;
        function W() {
          return _ ? !0 : !(i.unstable_now() - lt < Q);
        }
        function mt() {
          if (((_ = !1), ot)) {
            var Z = i.unstable_now();
            lt = Z;
            var it = !0;
            try {
              t: {
                ((O = !1), V && ((V = !1), L(K), (K = -1)), (N = !0));
                var k = x;
                try {
                  e: {
                    for (X(Z), y = o(g); y !== null && !(y.expirationTime > Z && W());) {
                      var ct = y.callback;
                      if (typeof ct == 'function') {
                        ((y.callback = null), (x = y.priorityLevel));
                        var dt = ct(y.expirationTime <= Z);
                        if (((Z = i.unstable_now()), typeof dt == 'function')) {
                          ((y.callback = dt), X(Z), (it = !0));
                          break e;
                        }
                        (y === o(g) && r(g), X(Z));
                      } else r(g);
                      y = o(g);
                    }
                    if (y !== null) it = !0;
                    else {
                      var Wt = o(S);
                      (Wt !== null && gt(F, Wt.startTime - Z), (it = !1));
                    }
                  }
                  break t;
                } finally {
                  ((y = null), (x = k), (N = !1));
                }
                it = void 0;
              }
            } finally {
              it ? Ct() : (ot = !1);
            }
          }
        }
        var Ct;
        if (typeof G == 'function')
          Ct = function () {
            G(mt);
          };
        else if (typeof MessageChannel < 'u') {
          var Dt = new MessageChannel(),
            kt = Dt.port2;
          ((Dt.port1.onmessage = mt),
            (Ct = function () {
              kt.postMessage(null);
            }));
        } else
          Ct = function () {
            j(mt, 0);
          };
        function gt(Z, it) {
          K = j(function () {
            Z(i.unstable_now());
          }, it);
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
            return x;
          }),
          (i.unstable_next = function (Z) {
            switch (x) {
              case 1:
              case 2:
              case 3:
                var it = 3;
                break;
              default:
                it = x;
            }
            var k = x;
            x = it;
            try {
              return Z();
            } finally {
              x = k;
            }
          }),
          (i.unstable_requestPaint = function () {
            _ = !0;
          }),
          (i.unstable_runWithPriority = function (Z, it) {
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
            var k = x;
            x = Z;
            try {
              return it();
            } finally {
              x = k;
            }
          }),
          (i.unstable_scheduleCallback = function (Z, it, k) {
            var ct = i.unstable_now();
            switch (
              (typeof k == 'object' && k !== null
                ? ((k = k.delay), (k = typeof k == 'number' && 0 < k ? ct + k : ct))
                : (k = ct),
              Z)
            ) {
              case 1:
                var dt = -1;
                break;
              case 2:
                dt = 250;
                break;
              case 5:
                dt = 1073741823;
                break;
              case 4:
                dt = 1e4;
                break;
              default:
                dt = 5e3;
            }
            return (
              (dt = k + dt),
              (Z = {
                id: v++,
                callback: it,
                priorityLevel: Z,
                startTime: k,
                expirationTime: dt,
                sortIndex: -1,
              }),
              k > ct
                ? ((Z.sortIndex = k),
                  l(S, Z),
                  o(g) === null && Z === o(S) && (V ? (L(K), (K = -1)) : (V = !0), gt(F, k - ct)))
                : ((Z.sortIndex = dt), l(g, Z), O || N || ((O = !0), ot || ((ot = !0), Ct()))),
              Z
            );
          }),
          (i.unstable_shouldYield = W),
          (i.unstable_wrapCallback = function (Z) {
            var it = x;
            return function () {
              var k = x;
              x = it;
              try {
                return Z.apply(this, arguments);
              } finally {
                x = k;
              }
            };
          }));
      })(ff)),
    ff
  );
}
var op;
function AT() {
  return (op || ((op = 1), (cf.exports = ET())), cf.exports);
}
var hf = { exports: {} },
  ve = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var rp;
function CT() {
  if (rp) return ve;
  rp = 1;
  var i = ah();
  function l(v) {
    var y = 'https://react.dev/errors/' + v;
    if (1 < arguments.length) {
      y += '?args[]=' + encodeURIComponent(arguments[1]);
      for (var x = 2; x < arguments.length; x++) y += '&args[]=' + encodeURIComponent(arguments[x]);
    }
    return (
      'Minified React error #' +
      v +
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
    d = Symbol.for('react.recoverable'),
    h = Symbol.for('react.optimistic_key');
  function m(v, y, x) {
    var N = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: N == null ? null : N === h ? h : '' + N,
      children: v,
      containerInfo: y,
      implementation: x,
    };
  }
  var g = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function S(v, y) {
    if (v === 'font') return '';
    if (typeof y == 'string') return y === 'use-credentials' ? y : '';
  }
  return (
    (ve.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r),
    (ve.browser = function (v) {
      return { $$typeof: d, _reason: v };
    }),
    (ve.createPortal = function (v, y) {
      var x = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!y || (y.nodeType !== 1 && y.nodeType !== 9 && y.nodeType !== 11)) throw Error(l(299));
      return m(v, y, null, x);
    }),
    (ve.flushSync = function (v) {
      var y = g.T,
        x = r.p;
      try {
        if (((g.T = null), (r.p = 2), v)) return v();
      } finally {
        ((g.T = y), (r.p = x), r.d.f());
      }
    }),
    (ve.preconnect = function (v, y) {
      typeof v == 'string' &&
        (y
          ? ((y = y.crossOrigin),
            (y = typeof y == 'string' ? (y === 'use-credentials' ? y : '') : void 0))
          : (y = null),
        r.d.C(v, y));
    }),
    (ve.prefetchDNS = function (v) {
      typeof v == 'string' && r.d.D(v);
    }),
    (ve.preinit = function (v, y) {
      if (typeof v == 'string' && y && typeof y.as == 'string') {
        var x = y.as,
          N = S(x, y.crossOrigin),
          O = typeof y.integrity == 'string' ? y.integrity : void 0,
          V = typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0;
        x === 'style'
          ? r.d.S(v, typeof y.precedence == 'string' ? y.precedence : void 0, {
              crossOrigin: N,
              integrity: O,
              fetchPriority: V,
            })
          : x === 'script' &&
            r.d.X(v, {
              crossOrigin: N,
              integrity: O,
              fetchPriority: V,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            });
      }
    }),
    (ve.preinitModule = function (v, y) {
      if (typeof v == 'string')
        if (typeof y == 'object' && y !== null) {
          if (y.as == null || y.as === 'script') {
            var x = S(y.as, y.crossOrigin);
            r.d.M(v, {
              crossOrigin: x,
              integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
              nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
              fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
            });
          }
        } else y == null && r.d.M(v);
    }),
    (ve.preload = function (v, y) {
      if (typeof v == 'string' && typeof y == 'object' && y !== null && typeof y.as == 'string') {
        var x = y.as,
          N = S(x, y.crossOrigin);
        r.d.L(v, x, {
          crossOrigin: N,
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
    (ve.preloadModule = function (v, y) {
      if (typeof v == 'string')
        if (y) {
          var x = S(y.as, y.crossOrigin);
          r.d.m(v, {
            as: typeof y.as == 'string' && y.as !== 'script' ? y.as : void 0,
            crossOrigin: x,
            integrity: typeof y.integrity == 'string' ? y.integrity : void 0,
            nonce: typeof y.nonce == 'string' ? y.nonce : void 0,
            fetchPriority: typeof y.fetchPriority == 'string' ? y.fetchPriority : void 0,
          });
        } else r.d.m(v);
    }),
    (ve.requestFormReset = function (v) {
      r.d.r(v);
    }),
    (ve.unstable_batchedUpdates = function (v, y) {
      return v(y);
    }),
    (ve.useFormState = function (v, y, x) {
      return g.H.useFormState(v, y, x);
    }),
    (ve.useFormStatus = function () {
      return g.H.useHostTransitionStatus();
    }),
    (ve.version = '19.3.1'),
    ve
  );
}
var cp;
function MT() {
  if (cp) return hf.exports;
  cp = 1;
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
  return (i(), (hf.exports = CT()), hf.exports);
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ var fp;
function DT() {
  if (fp) return ns;
  fp = 1;
  var i = AT(),
    l = ah(),
    o = MT();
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
  function d(t) {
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
  function m(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if ((e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)), e !== null))
        return e.dehydrated;
    }
    return null;
  }
  function g(t) {
    if (d(t) !== t) throw Error(r(188));
  }
  function S(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = d(t)), e === null)) throw Error(r(188));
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
          if (u === n) return (g(s), t);
          if (u === a) return (g(s), e);
          u = u.sibling;
        }
        throw Error(r(188));
      }
      if (n.return !== a.return) ((n = s), (a = u));
      else {
        for (var f = !1, p = s.child; p;) {
          if (p === n) {
            ((f = !0), (n = s), (a = u));
            break;
          }
          if (p === a) {
            ((f = !0), (a = s), (n = u));
            break;
          }
          p = p.sibling;
        }
        if (!f) {
          for (p = u.child; p;) {
            if (p === n) {
              ((f = !0), (n = u), (a = s));
              break;
            }
            if (p === a) {
              ((f = !0), (a = u), (n = s));
              break;
            }
            p = p.sibling;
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
  function x(t) {
    for (t = t.return; t !== null;) {
      if (t.tag === 3 || t.tag === 5 || t.tag === 27) return t;
      t = t.return;
    }
    return null;
  }
  function N(t) {
    var e = !1;
    for (
      t = t.return;
      t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27));
    )
      t = t.return;
    return e;
  }
  function O(t) {
    var e = [null, null],
      n = x(t);
    return (n === null || V(e, t, n.child, { foundSelf: !1 }), e);
  }
  function V(t, e, n, a) {
    for (; n !== null;) {
      if (n === e) a.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (a.foundSelf) return ((t[1] = n), !0);
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && V(t, e, n.child, a)) return !0;
      n = n.sibling;
    }
    return !1;
  }
  function _(t) {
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
  var j = null,
    L = null;
  function G(t, e, n) {
    return t === n ? !0 : t === e ? ((j = t), !0) : !1;
  }
  function X(t, e, n) {
    return t === n ? ((L = t), !1) : t === e ? (L !== null && (j = t), !0) : !1;
  }
  function F(t) {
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
  var K = Object.assign,
    Q = Symbol.for('react.element'),
    lt = Symbol.for('react.transitional.element'),
    W = Symbol.for('react.portal'),
    mt = Symbol.for('react.fragment'),
    Ct = Symbol.for('react.strict_mode'),
    Dt = Symbol.for('react.profiler'),
    kt = Symbol.for('react.consumer'),
    gt = Symbol.for('react.context'),
    Z = Symbol.for('react.forward_ref'),
    it = Symbol.for('react.suspense'),
    k = Symbol.for('react.suspense_list'),
    ct = Symbol.for('react.memo'),
    dt = Symbol.for('react.lazy'),
    Wt = Symbol.for('react.activity'),
    Te = Symbol.for('react.legacy_hidden'),
    Vn = Symbol.for('react.memo_cache_sentinel'),
    E = Symbol.for('react.view_transition'),
    Y = Symbol.for('react.recoverable'),
    nt = Symbol.iterator;
  function et(t) {
    return t === null || typeof t != 'object'
      ? null
      : ((t = (nt && t[nt]) || t['@@iterator']), typeof t == 'function' ? t : null);
  }
  var bt = Symbol.for('react.client.reference');
  function Et(t) {
    if (t == null) return null;
    if (typeof t == 'function') return t.$$typeof === bt ? null : t.displayName || t.name || null;
    if (typeof t == 'string') return t;
    switch (t) {
      case mt:
        return 'Fragment';
      case Dt:
        return 'Profiler';
      case Ct:
        return 'StrictMode';
      case it:
        return 'Suspense';
      case k:
        return 'SuspenseList';
      case Wt:
        return 'Activity';
      case E:
        return 'ViewTransition';
    }
    if (typeof t == 'object')
      switch (t.$$typeof) {
        case W:
          return 'Portal';
        case gt:
          return t.displayName || 'Context';
        case kt:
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
          return ((e = t.displayName || null), e !== null ? e : Et(t.type) || 'Memo');
        case dt:
          ((e = t._payload), (t = t._init));
          try {
            return Et(t(e));
          } catch {}
      }
    return null;
  }
  var Mt = Array.isArray,
    tt = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    ut = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    be = { pending: !1, data: null, method: null, action: null },
    ui = [],
    Re = -1;
  function Xt(t) {
    return { current: t };
  }
  function Pt(t) {
    0 > Re || ((t.current = ui[Re]), (ui[Re] = null), Re--);
  }
  function Rt(t, e) {
    (Re++, (ui[Re] = t.current), (t.current = e));
  }
  var q = Xt(null),
    pt = Xt(null),
    Ht = Xt(null),
    Ee = Xt(null);
  function rn(t, e) {
    switch ((Rt(Ht, e), Rt(pt, t), Rt(q, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? h0(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = h0(e)), (t = d0(e, t)));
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
    (Pt(q), Rt(q, t));
  }
  function jn() {
    (Pt(q), Pt(pt), Pt(Ht));
  }
  function oi(t) {
    var e = t.memoizedState;
    (e !== null && ((Fi._currentValue = e.memoizedState), Rt(Ee, t)), (e = q.current));
    var n = d0(e, t.type);
    e !== n && (Rt(pt, t), Rt(q, n));
  }
  function ul(t) {
    (pt.current === t && (Pt(q), Pt(pt)), Ee.current === t && (Pt(Ee), (Fi._currentValue = be)));
  }
  var ri, Do;
  function fe(t) {
    if (ri === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        ((ri = (e && e[1]) || ''),
          (Do =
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
      ri +
      t +
      Do
    );
  }
  var No = !1;
  function Oo(t, e) {
    if (!t || No) return '';
    No = !0;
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
                } catch (J) {
                  var C = J;
                }
                Reflect.construct(t, [], B);
              } else {
                try {
                  B.call();
                } catch (J) {
                  C = J;
                }
                B = !1;
                try {
                  var R = Object.getOwnPropertyDescriptor(t.prototype, 'props');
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
                    (R !== void 0
                      ? Object.defineProperty(t.prototype, 'props', R)
                      : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (J) {
                C = J;
              }
              (B = t()) && typeof B.catch == 'function' && B.catch(function () {});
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
        p = u[1];
      if (f && p) {
        var T = f.split(`
`),
          D = p.split(`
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
                  var z =
                    `
` + T[a].replace(' at new ', ' at ');
                  return (
                    t.displayName &&
                      z.includes('<anonymous>') &&
                      (z = z.replace('<anonymous>', t.displayName)),
                    z
                  );
                }
              while (1 <= a && 0 <= s);
            break;
          }
      }
    } finally {
      ((No = !1), (Error.prepareStackTrace = n));
    }
    return (n = t ? t.displayName || t.name : '') ? fe(n) : '';
  }
  function A1(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return fe(t.type);
      case 16:
        return fe('Lazy');
      case 13:
        return t.child !== e && e !== null ? fe('Suspense Fallback') : fe('Suspense');
      case 19:
        return fe('SuspenseList');
      case 0:
      case 15:
        return Oo(t.type, !1);
      case 11:
        return Oo(t.type.render, !1);
      case 1:
        return Oo(t.type, !0);
      case 31:
        return fe('Activity');
      case 30:
        return fe('ViewTransition');
      default:
        return '';
    }
  }
  function Vh(t) {
    try {
      var e = '',
        n = null;
      do ((e += A1(t, n)), (n = t), (t = t.return));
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
  var wo = Object.prototype.hasOwnProperty,
    Ro = i.unstable_scheduleCallback,
    zo = i.unstable_cancelCallback,
    C1 = i.unstable_shouldYield,
    M1 = i.unstable_requestPaint,
    He = i.unstable_now,
    D1 = i.unstable_getCurrentPriorityLevel,
    jh = i.unstable_ImmediatePriority,
    Uh = i.unstable_UserBlockingPriority,
    Ts = i.unstable_NormalPriority,
    N1 = i.unstable_LowPriority,
    Bh = i.unstable_IdlePriority,
    O1 = i.log,
    w1 = i.unstable_setDisableYieldValue,
    ol = null,
    Le = null;
  function In(t) {
    if ((typeof O1 == 'function' && w1(t), Le && typeof Le.setStrictMode == 'function'))
      try {
        Le.setStrictMode(ol, t);
      } catch {}
  }
  var Ye = Math.clz32 ? Math.clz32 : _1,
    R1 = Math.log,
    z1 = Math.LN2;
  function _1(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((R1(t) / z1) | 0)) | 0);
  }
  var bs = 256,
    Es = 262144,
    As = 4194304;
  function wa(t) {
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
  function Cs(t, e, n) {
    var a = t.pendingLanes;
    if (a === 0) return 0;
    var s = 0,
      u = t.suspendedLanes,
      f = t.pingedLanes;
    t = t.warmLanes;
    var p = a & 134217727;
    return (
      p !== 0
        ? ((a = p & ~u),
          a !== 0
            ? (s = wa(a))
            : ((f &= p), f !== 0 ? (s = wa(f)) : n || ((n = p & ~t), n !== 0 && (s = wa(n)))))
        : ((p = a & ~u),
          p !== 0
            ? (s = wa(p))
            : f !== 0
              ? (s = wa(f))
              : n || ((n = a & ~t), n !== 0 && (s = wa(n)))),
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
  function rl(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function Hh(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n;) {
        var a = 31 - Ye(n),
          s = 1 << a;
        ((e |= t[a]), (n &= ~s));
      }
    return e;
  }
  function V1(t, e) {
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
  function Lh() {
    var t = As;
    return ((As <<= 1), (As & 62914560) === 0 && (As = 4194304), t);
  }
  function _o(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function cl(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function j1(t, e, n, a, s, u) {
    var f = t.pendingLanes;
    ((t.pendingLanes = n),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= n),
      (t.entangledLanes &= n),
      (t.errorRecoveryDisabledLanes &= n),
      (t.shellSuspendCounter = 0));
    var p = t.entanglements,
      T = t.expirationTimes,
      D = t.hiddenUpdates;
    for (n = f & ~n; 0 < n;) {
      var z = 31 - Ye(n),
        B = 1 << z;
      ((p[z] = 0), (T[z] = -1));
      var C = D[z];
      if (C !== null)
        for (D[z] = null, z = 0; z < C.length; z++) {
          var R = C[z];
          R !== null && (R.lane &= -536870913);
        }
      n &= ~B;
    }
    (a !== 0 && Yh(t, a, 0),
      u !== 0 && s === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(f & ~e)));
  }
  function Yh(t, e, n) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - Ye(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (n & 261930)));
  }
  function qh(t, e) {
    var n = (t.entangledLanes |= e);
    for (t = t.entanglements; n;) {
      var a = 31 - Ye(n),
        s = 1 << a;
      ((s & e) | (t[a] & e) && (t[a] |= e), (n &= ~s));
    }
  }
  function Gh(t, e) {
    var n = e & -e;
    return ((n = (n & 42) !== 0 ? 1 : Vo(n)), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n);
  }
  function Vo(t) {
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
  function jo(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function Xh() {
    var t = ut.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : F0(t.type));
  }
  function Qh(t, e) {
    var n = ut.p;
    try {
      return ((ut.p = t), e());
    } finally {
      ut.p = n;
    }
  }
  var Un = Math.random().toString(36).slice(2),
    he = '__reactFiber$' + Un,
    ze = '__reactProps$' + Un,
    ci = '__reactContainer$' + Un,
    Zh = '__reactEvents$' + Un,
    U1 = '__reactListeners$' + Un,
    B1 = '__reactHandles$' + Un,
    Kh = '__reactResources$' + Un,
    fl = '__reactMarker$' + Un,
    Ms = '__reactLoad$' + Un;
  function Ds(t) {
    (delete t[he], delete t[ze], delete t[U1], delete t[B1]);
  }
  function Ra(t) {
    var e;
    if ((e = t[he])) return e;
    for (var n = t.parentNode; n;) {
      if ((e = n[ci] || n[he])) {
        if (((n = e.alternate), e.child !== null || (n !== null && n.child !== null)))
          for (t = w0(t); t !== null;) {
            if ((n = t[he])) return n;
            t = w0(t);
          }
        return e;
      }
      ((t = n), (n = t.parentNode));
    }
    return null;
  }
  function fi(t) {
    if ((t = t[he] || t[ci])) {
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
  function hi(t) {
    var e = t[Kh];
    return (e || (e = t[Kh] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function le(t) {
    t[fl] = !0;
  }
  function Jh(t) {
    t[Ms] = void 0;
  }
  var kh = new Set(),
    Ph = {};
  function za(t, e) {
    (di(t, e), di(t + 'Capture', e));
  }
  function di(t, e) {
    for (Ph[t] = e, t = 0; t < e.length; t++) kh.add(e[t]);
  }
  var H1 = RegExp(
      '^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$'
    ),
    Fh = {},
    Wh = {};
  function L1(t) {
    return wo.call(Wh, t)
      ? !0
      : wo.call(Fh, t)
        ? !1
        : H1.test(t)
          ? (Wh[t] = !0)
          : ((Fh[t] = !0), !1);
  }
  var Nt = !1;
  function $h() {
    var t = Nt;
    return ((Nt = !1), t);
  }
  function Ns(t, e, n) {
    if (L1(e))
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
  function Os(t, e, n) {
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
  function Bn(t, e, n, a) {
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
  function qe(t) {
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
  function Ih(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === 'input' && (e === 'checkbox' || e === 'radio');
  }
  function Y1(t, e, n) {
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
  function Uo(t) {
    if (!t._valueTracker) {
      var e = Ih(t) ? 'checked' : 'value';
      t._valueTracker = Y1(t, e, '' + t[e]);
    }
  }
  function td(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(),
      a = '';
    return (
      t && (a = Ih(t) ? (t.checked ? 'true' : 'false') : t.value),
      (t = a),
      t !== n ? (e.setValue(t), !0) : !1
    );
  }
  var q1 = /[\n"\\]/g;
  function We(t) {
    return t.replace(q1, function (e) {
      return '\\' + e.charCodeAt(0).toString(16) + ' ';
    });
  }
  function Bo(t, e, n, a, s, u, f, p) {
    ((t.name = ''),
      f != null && typeof f != 'function' && typeof f != 'symbol' && typeof f != 'boolean'
        ? (t.type = f)
        : t.removeAttribute('type'),
      e != null
        ? f === 'number'
          ? ((e === 0 && t.value === '') || t.value != e) && (t.value = '' + qe(e))
          : t.value !== '' + qe(e) && (t.value = '' + qe(e))
        : (f !== 'submit' && f !== 'reset') || t.removeAttribute('value'),
      e != null
        ? f === 'number' && t.value == e
          ? Ho(t, qe(t.value))
          : Ho(t, qe(e))
        : n != null
          ? Ho(t, qe(n))
          : a != null && t.removeAttribute('value'),
      s == null && u != null && (t.defaultChecked = !!u),
      s != null && (t.checked = s && typeof s != 'function' && typeof s != 'symbol'),
      p != null && typeof p != 'function' && typeof p != 'symbol' && typeof p != 'boolean'
        ? (t.name = '' + qe(p))
        : t.removeAttribute('name'));
  }
  function ed(t, e, n, a, s, u, f, p) {
    if (
      (u != null &&
        typeof u != 'function' &&
        typeof u != 'symbol' &&
        typeof u != 'boolean' &&
        (t.type = u),
      e != null || n != null)
    ) {
      if (!((u !== 'submit' && u !== 'reset') || e != null)) {
        Uo(t);
        return;
      }
      ((n = n != null ? '' + qe(n) : ''),
        (e = e != null ? '' + qe(e) : n),
        p || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((a = a ?? s),
      (a = typeof a != 'function' && typeof a != 'symbol' && !!a),
      (t.checked = p ? t.checked : !!a),
      (t.defaultChecked = !!a),
      f != null &&
        typeof f != 'function' &&
        typeof f != 'symbol' &&
        typeof f != 'boolean' &&
        (t.name = f),
      Uo(t));
  }
  function Ho(t, e) {
    t.defaultValue !== '' + e && (t.defaultValue = '' + e);
  }
  function mi(t, e, n, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var s = 0; s < n.length; s++) e['$' + n[s]] = !0;
      for (n = 0; n < t.length; n++)
        ((s = e.hasOwnProperty('$' + t[n].value)),
          t[n].selected !== s && (t[n].selected = s),
          s && a && (t[n].defaultSelected = !0));
    } else {
      for (n = '' + qe(n), e = null, s = 0; s < t.length; s++) {
        if (t[s].value === n) {
          ((t[s].selected = !0), a && (t[s].defaultSelected = !0));
          return;
        }
        e !== null || t[s].disabled || (e = t[s]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function nd(t, e, n) {
    if (e != null && ((e = '' + qe(e)), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? '' + qe(n) : '';
  }
  function ad(t, e, n, a) {
    if (e == null) {
      if (a != null) {
        if (n != null) throw Error(r(92));
        if (Mt(a)) {
          if (1 < a.length) throw Error(r(93));
          a = a[0];
        }
        n = a;
      }
      (n == null && (n = ''), (e = n));
    }
    ((n = qe(e)),
      (t.defaultValue = n),
      (a = t.textContent),
      a === n && a !== '' && a !== null && (t.value = a),
      Uo(t));
  }
  function yi(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var G1 = new Set(
    'animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp'.split(
      ' '
    )
  );
  function id(t, e, n) {
    var a = e.indexOf('--') === 0;
    n == null || typeof n == 'boolean' || n === ''
      ? a
        ? t.setProperty(e, '')
        : e === 'float'
          ? (t.cssFloat = '')
          : (t[e] = '')
      : a
        ? t.setProperty(e, n)
        : typeof n != 'number' || n === 0 || G1.has(e)
          ? e === 'float'
            ? (t.cssFloat = n)
            : (t[e] = ('' + n).trim())
          : (t[e] = n + 'px');
  }
  function ld(t, e, n) {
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
          (Nt = !0));
      for (var s in e) ((a = e[s]), e.hasOwnProperty(s) && n[s] !== a && (id(t, s, a), (Nt = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && id(t, u, e[u]);
  }
  function Lo(t) {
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
  var X1 = new Map([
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
    Q1 =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function ws(t) {
    return Q1.test('' + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function Sn() {}
  var Yo = null;
  function qo(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var pi = null,
    gi = null;
  function sd(t) {
    var e = fi(t);
    if (e && (t = e.stateNode)) {
      var n = t[ze] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case 'input':
          if (
            (Bo(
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
                var s = a[ze] || null;
                if (!s) throw Error(r(90));
                Bo(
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
            for (e = 0; e < n.length; e++) ((a = n[e]), a.form === t.form && td(a));
          }
          break t;
        case 'textarea':
          nd(t, n.value, n.defaultValue);
          break t;
        case 'select':
          ((e = n.value), e != null && mi(t, !!n.multiple, e, !1));
      }
    }
  }
  var Go = !1;
  function ud(t, e, n) {
    if (Go) return t(e, n);
    Go = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((Go = !1),
        (pi !== null || gi !== null) &&
          (wu(), pi && ((e = pi), (t = gi), (gi = pi = null), sd(e), t)))
      )
        for (e = 0; e < t.length; e++) sd(t[e]);
    }
  }
  function dl(t, e) {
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
  var Hn = !(
      typeof window > 'u' ||
      typeof window.document > 'u' ||
      typeof window.document.createElement > 'u'
    ),
    Xo = !1;
  if (Hn)
    try {
      var ml = {};
      (Object.defineProperty(ml, 'passive', {
        get: function () {
          Xo = !0;
        },
      }),
        window.addEventListener('test', ml, ml),
        window.removeEventListener('test', ml, ml));
    } catch {
      Xo = !1;
    }
  var ta = null,
    Qo = null,
    Rs = null;
  function od() {
    if (Rs) return Rs;
    var t,
      e = Qo,
      n = e.length,
      a,
      s = 'value' in ta ? ta.value : ta.textContent,
      u = s.length;
    for (t = 0; t < n && e[t] === s[t]; t++);
    var f = n - t;
    for (a = 1; a <= f && e[n - a] === s[u - a]; a++);
    return (Rs = s.slice(t, 1 < a ? 1 - a : void 0));
  }
  function zs(t) {
    var e = t.keyCode;
    return (
      'charCode' in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function _s() {
    return !0;
  }
  function rd() {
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
      for (var p in t) t.hasOwnProperty(p) && ((n = t[p]), (this[p] = n ? n(u) : u[p]));
      return (
        (this.isDefaultPrevented = (
          u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1
        )
          ? _s
          : rd),
        (this.isPropagationStopped = rd),
        this
      );
    }
    return (
      K(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var n = this.nativeEvent;
          n &&
            (n.preventDefault
              ? n.preventDefault()
              : typeof n.returnValue != 'unknown' && (n.returnValue = !1),
            (this.isDefaultPrevented = _s));
        },
        stopPropagation: function () {
          var n = this.nativeEvent;
          n &&
            (n.stopPropagation
              ? n.stopPropagation()
              : typeof n.cancelBubble != 'unknown' && (n.cancelBubble = !0),
            (this.isPropagationStopped = _s));
        },
        persist: function () {},
        isPersistent: _s,
      }),
      e
    );
  }
  var ea = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Vs = Ae(ea),
    yl = K({}, ea, { view: 0, detail: 0 }),
    Z1 = Ae(yl),
    Zo,
    Ko,
    pl,
    js = K({}, yl, {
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
      getModifierState: ko,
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
          : (t !== pl &&
              (pl && t.type === 'mousemove'
                ? ((Zo = t.screenX - pl.screenX), (Ko = t.screenY - pl.screenY))
                : (Ko = Zo = 0),
              (pl = t)),
            Zo);
      },
      movementY: function (t) {
        return 'movementY' in t ? t.movementY : Ko;
      },
    }),
    cd = Ae(js),
    K1 = K({}, js, { dataTransfer: 0 }),
    J1 = Ae(K1),
    k1 = K({}, yl, { relatedTarget: 0 }),
    Jo = Ae(k1),
    P1 = K({}, ea, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    F1 = Ae(P1),
    W1 = K({}, ea, {
      clipboardData: function (t) {
        return 'clipboardData' in t ? t.clipboardData : window.clipboardData;
      },
    }),
    $1 = Ae(W1),
    I1 = K({}, ea, { data: 0 }),
    fd = Ae(I1),
    tS = {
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
    eS = {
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
    nS = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };
  function aS(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = nS[t]) ? !!e[t] : !1;
  }
  function ko() {
    return aS;
  }
  var iS = K({}, yl, {
      key: function (t) {
        if (t.key) {
          var e = tS[t.key] || t.key;
          if (e !== 'Unidentified') return e;
        }
        return t.type === 'keypress'
          ? ((t = zs(t)), t === 13 ? 'Enter' : String.fromCharCode(t))
          : t.type === 'keydown' || t.type === 'keyup'
            ? eS[t.keyCode] || 'Unidentified'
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
      getModifierState: ko,
      charCode: function (t) {
        return t.type === 'keypress' ? zs(t) : 0;
      },
      keyCode: function (t) {
        return t.type === 'keydown' || t.type === 'keyup' ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === 'keypress'
          ? zs(t)
          : t.type === 'keydown' || t.type === 'keyup'
            ? t.keyCode
            : 0;
      },
    }),
    lS = Ae(iS),
    sS = K({}, js, {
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
    hd = Ae(sS),
    uS = K({}, ea, { submitter: 0 }),
    oS = Ae(uS),
    rS = K({}, yl, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: ko,
    }),
    cS = Ae(rS),
    fS = K({}, ea, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    hS = Ae(fS),
    dS = K({}, js, {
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
    mS = Ae(dS),
    yS = K({}, ea, { newState: 0, oldState: 0, source: 0 }),
    pS = Ae(yS),
    gS = [9, 13, 27, 32],
    Po = Hn && 'CompositionEvent' in window,
    gl = null;
  Hn && 'documentMode' in document && (gl = document.documentMode);
  var vS = Hn && 'TextEvent' in window && !gl,
    dd = Hn && (!Po || (gl && 8 < gl && 11 >= gl)),
    md = ' ',
    yd = !1;
  function pd(t, e) {
    switch (t) {
      case 'keyup':
        return gS.indexOf(e.keyCode) !== -1;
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
  function gd(t) {
    return ((t = t.detail), typeof t == 'object' && 'data' in t ? t.data : null);
  }
  var vi = !1;
  function SS(t, e) {
    switch (t) {
      case 'compositionend':
        return gd(e);
      case 'keypress':
        return e.which !== 32 ? null : ((yd = !0), md);
      case 'textInput':
        return ((t = e.data), t === md && yd ? null : t);
      default:
        return null;
    }
  }
  function xS(t, e) {
    if (vi)
      return t === 'compositionend' || (!Po && pd(t, e))
        ? ((t = od()), (Rs = Qo = ta = null), (vi = !1), t)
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
        return dd && e.locale !== 'ko' ? null : e.data;
      default:
        return null;
    }
  }
  var TS = {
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
  function vd(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === 'input' ? !!TS[t.type] : e === 'textarea';
  }
  function Sd(t, e, n, a) {
    (pi ? (gi ? gi.push(a) : (gi = [a])) : (pi = a),
      (e = Uu(e, 'onChange')),
      0 < e.length &&
        ((n = new Vs('onChange', 'change', null, n, a)), t.push({ event: n, listeners: e })));
  }
  var vl = null,
    Sl = null;
  function bS(t) {
    s0(t, 0);
  }
  function Us(t) {
    var e = hl(t);
    if (td(e)) return t;
  }
  function xd(t, e) {
    if (t === 'change') return e;
  }
  var Td = !1;
  if (Hn) {
    var Fo;
    if (Hn) {
      var Wo = 'oninput' in document;
      if (!Wo) {
        var bd = document.createElement('div');
        (bd.setAttribute('oninput', 'return;'), (Wo = typeof bd.oninput == 'function'));
      }
      Fo = Wo;
    } else Fo = !1;
    Td = Fo && (!document.documentMode || 9 < document.documentMode);
  }
  function Ed() {
    vl && (vl.detachEvent('onpropertychange', Ad), (Sl = vl = null));
  }
  function Ad(t) {
    if (t.propertyName === 'value' && Us(Sl)) {
      var e = [];
      (Sd(e, Sl, t, qo(t)), ud(bS, e));
    }
  }
  function ES(t, e, n) {
    t === 'focusin'
      ? (Ed(), (vl = e), (Sl = n), vl.attachEvent('onpropertychange', Ad))
      : t === 'focusout' && Ed();
  }
  function AS(t) {
    if (t === 'selectionchange' || t === 'keyup' || t === 'keydown') return Us(Sl);
  }
  function CS(t, e) {
    if (t === 'click') return Us(e);
  }
  function MS(t, e) {
    if (t === 'input' || t === 'change') return Us(e);
  }
  function DS(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Ge = typeof Object.is == 'function' ? Object.is : DS;
  function xl(t, e) {
    if (Ge(t, e)) return !0;
    if (typeof t != 'object' || t === null || typeof e != 'object' || e === null) return !1;
    var n = Object.keys(t),
      a = Object.keys(e);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var s = n[a];
      if (!wo.call(e, s) || !Ge(t[s], e[s])) return !1;
    }
    return !0;
  }
  function $o(t) {
    if (((t = t || (typeof document < 'u' ? document : void 0)), typeof t > 'u')) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function Cd(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function Md(t, e) {
    var n = Cd(t);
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
      n = Cd(n);
    }
  }
  function Dd(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? Dd(t, e.parentNode)
            : 'contains' in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function Nd(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = $o(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var n = typeof e.contentWindow.location.href == 'string';
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = $o(t.document);
    }
    return e;
  }
  function Io(t) {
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
  var NS = Hn && 'documentMode' in document && 11 >= document.documentMode,
    Si = null,
    tr = null,
    Tl = null,
    er = !1;
  function Od(t, e, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    er ||
      Si == null ||
      Si !== $o(a) ||
      ((a = Si),
      'selectionStart' in a && Io(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = ((a.ownerDocument && a.ownerDocument.defaultView) || window).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (Tl && xl(Tl, a)) ||
        ((Tl = a),
        (a = Uu(tr, 'onSelect')),
        0 < a.length &&
          ((e = new Vs('onSelect', 'select', null, e, n)),
          t.push({ event: e, listeners: a }),
          (e.target = Si))));
  }
  function _a(t, e) {
    var n = {};
    return (
      (n[t.toLowerCase()] = e.toLowerCase()),
      (n['Webkit' + t] = 'webkit' + e),
      (n['Moz' + t] = 'moz' + e),
      n
    );
  }
  var xi = {
      animationend: _a('Animation', 'AnimationEnd'),
      animationiteration: _a('Animation', 'AnimationIteration'),
      animationstart: _a('Animation', 'AnimationStart'),
      transitionrun: _a('Transition', 'TransitionRun'),
      transitionstart: _a('Transition', 'TransitionStart'),
      transitioncancel: _a('Transition', 'TransitionCancel'),
      transitionend: _a('Transition', 'TransitionEnd'),
    },
    nr = {},
    wd = {};
  Hn &&
    ((wd = document.createElement('div').style),
    'AnimationEvent' in window ||
      (delete xi.animationend.animation,
      delete xi.animationiteration.animation,
      delete xi.animationstart.animation),
    'TransitionEvent' in window || delete xi.transitionend.transition);
  function Va(t) {
    if (nr[t]) return nr[t];
    if (!xi[t]) return t;
    var e = xi[t],
      n;
    for (n in e) if (e.hasOwnProperty(n) && n in wd) return (nr[t] = e[n]);
    return t;
  }
  var Rd = Va('animationend'),
    zd = Va('animationiteration'),
    _d = Va('animationstart'),
    OS = Va('transitionrun'),
    wS = Va('transitionstart'),
    RS = Va('transitioncancel'),
    Vd = Va('transitionend'),
    jd = new Map(),
    ar =
      'abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel'.split(
        ' '
      );
  ar.push('scrollEnd');
  function cn(t, e) {
    (jd.set(t, e), za(e, [t]));
  }
  var zS = 0;
  function Ln(t, e) {
    if (t.name != null && t.name !== 'auto') return t.name;
    if (e.autoName !== null) return e.autoName;
    t = mn.identifierPrefix;
    var n = zS++;
    return ((t = '_' + t + 't_' + n.toString(32) + '_'), (e.autoName = t));
  }
  function Ud(t) {
    if (t == null || typeof t == 'string') return t;
    var e = null,
      n = Yi;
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
  function Yn(t, e) {
    return (
      (t = Ud(t)),
      (e = Ud(e)),
      e == null ? (t === 'auto' ? null : t) : e === 'auto' ? null : e
    );
  }
  var Bs =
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
    $e = [],
    Ti = 0,
    ir = 0;
  function Hs() {
    for (var t = Ti, e = (ir = Ti = 0); e < t;) {
      var n = $e[e];
      $e[e++] = null;
      var a = $e[e];
      $e[e++] = null;
      var s = $e[e];
      $e[e++] = null;
      var u = $e[e];
      if ((($e[e++] = null), a !== null && s !== null)) {
        var f = a.pending;
        (f === null ? (s.next = s) : ((s.next = f.next), (f.next = s)), (a.pending = s));
      }
      u !== 0 && Bd(n, s, u);
    }
  }
  function Ls(t, e, n, a) {
    (($e[Ti++] = t),
      ($e[Ti++] = e),
      ($e[Ti++] = n),
      ($e[Ti++] = a),
      (ir |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function lr(t, e, n, a) {
    return (Ls(t, e, n, a), Ys(t));
  }
  function ja(t, e) {
    return (Ls(t, null, null, e), Ys(t));
  }
  function Bd(t, e, n) {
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
          ((s = 31 - Ye(n)),
          (t = u.hiddenUpdates),
          (a = t[s]),
          a === null ? (t[s] = [e]) : a.push(e),
          (e.lane = n | 536870912)),
        u)
      : null;
  }
  function Ys(t) {
    if (50 < Xl) throw ((Xl = 0), (Ou = null), Error(r(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var bi = {};
  function _S(t, e, n, a) {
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
    return new _S(t, e, n, a);
  }
  function sr(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function qn(t, e) {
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
  function Hd(t, e) {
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
  function qs(t, e, n, a, s, u) {
    var f = 0;
    if (((a = t), typeof a == 'function')) sr(a) && (f = 1);
    else if (typeof a == 'string')
      f = uT(t, n, q.current) ? 26 : t === 'html' || t === 'head' || t === 'body' ? 27 : 5;
    else
      t: switch (a) {
        case Wt:
          return ((t = _e(31, n, e, s)), (t.elementType = Wt), (t.lanes = u), t);
        case mt:
          return Ua(n.children, s, u, e);
        case Ct:
          ((f = 8), (s |= 24));
          break;
        case Dt:
          return ((t = _e(12, n, e, s | 2)), (t.elementType = Dt), (t.lanes = u), t);
        case it:
          return ((t = _e(13, n, e, s)), (t.elementType = it), (t.lanes = u), t);
        case k:
          return ((t = _e(19, n, e, s)), (t.elementType = k), (t.lanes = u), t);
        case Te:
        case E:
          return (
            (t = s | 32),
            (t = _e(30, n, e, t)),
            (t.elementType = E),
            (t.lanes = u),
            (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
            t
          );
        default:
          if (typeof a == 'object' && a !== null)
            switch (a.$$typeof) {
              case gt:
                f = 10;
                break t;
              case kt:
                f = 9;
                break t;
              case Z:
                f = 11;
                break t;
              case ct:
                f = 14;
                break t;
              case dt:
                ((f = 16), (a = null));
                break t;
            }
          ((f = 29), (n = Error(r(130, t === null ? 'null' : typeof t, ''))), (a = null));
      }
    return ((e = _e(f, n, e, s)), (e.elementType = t), (e.type = a), (e.lanes = u), e);
  }
  function Ua(t, e, n, a) {
    return ((t = _e(7, t, a, e)), (t.lanes = n), t);
  }
  function ur(t, e, n) {
    return ((t = _e(6, t, null, e)), (t.lanes = n), t);
  }
  function Ld(t) {
    var e = _e(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function or(t, e, n) {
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
  var Yd = new WeakMap();
  function Ie(t, e) {
    if (typeof t == 'object' && t !== null) {
      var n = Yd.get(t);
      return n !== void 0 ? n : ((e = { value: t, source: e, stack: Vh(e) }), Yd.set(t, e), e);
    }
    return { value: t, source: e, stack: Vh(e) };
  }
  var Ei = [],
    Ai = 0,
    Gs = null,
    bl = 0,
    tn = [],
    en = 0,
    na = null,
    xn = 1,
    Tn = '';
  function Gn(t, e) {
    ((Ei[Ai++] = bl), (Ei[Ai++] = Gs), (Gs = t), (bl = e));
  }
  function qd(t, e, n) {
    ((tn[en++] = xn), (tn[en++] = Tn), (tn[en++] = na), (na = t));
    var a = xn;
    t = Tn;
    var s = 32 - Ye(a) - 1;
    ((a &= ~(1 << s)), (n += 1));
    var u = 32 - Ye(e) + s;
    if (30 < u) {
      var f = s - (s % 5);
      ((u = (a & ((1 << f) - 1)).toString(32)),
        (a >>= f),
        (s -= f),
        (xn = (1 << (32 - Ye(e) + s)) | (n << s) | a),
        (Tn = u + t));
    } else ((xn = (1 << u) | (n << s) | a), (Tn = t));
  }
  function Xs(t) {
    t.return !== null && (Gn(t, 1), qd(t, 1, 0));
  }
  function rr(t) {
    for (; t === Gs;) ((Gs = Ei[--Ai]), (Ei[Ai] = null), (bl = Ei[--Ai]), (Ei[Ai] = null));
    for (; t === na;)
      ((na = tn[--en]),
        (tn[en] = null),
        (Tn = tn[--en]),
        (tn[en] = null),
        (xn = tn[--en]),
        (tn[en] = null));
  }
  function Gd(t, e) {
    ((tn[en++] = xn), (tn[en++] = Tn), (tn[en++] = na), (xn = e.id), (Tn = e.overflow), (na = t));
  }
  var se = null,
    Yt = null,
    yt = !1,
    aa = null,
    nn = !1,
    cr = Error(r(519));
  function ia(t) {
    var e = Error(
      r(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? 'text' : 'HTML', '')
    );
    throw (El(Ie(e, t)), cr);
  }
  function Xd(t) {
    var e = t.stateNode,
      n = t.type,
      a = t.memoizedProps;
    switch (((e[he] = t), (e[ze] = a), n)) {
      case 'dialog':
        (St('cancel', e), St('close', e));
        break;
      case 'iframe':
      case 'object':
      case 'embed':
        St('load', e);
        break;
      case 'video':
      case 'audio':
        for (n = 0; n < Zl.length; n++) St(Zl[n], e);
        break;
      case 'source':
        St('error', e);
        break;
      case 'img':
      case 'image':
      case 'link':
        (St('error', e), St('load', e));
        break;
      case 'details':
        St('toggle', e);
        break;
      case 'input':
        (St('invalid', e),
          ed(e, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0));
        break;
      case 'select':
        St('invalid', e);
        break;
      case 'textarea':
        (St('invalid', e), ad(e, a.value, a.defaultValue, a.children));
    }
    ((n = a.children),
      (typeof n != 'string' && typeof n != 'number' && typeof n != 'bigint') ||
      e.textContent === '' + n ||
      a.suppressHydrationWarning === !0 ||
      c0(e.textContent, n)
        ? (a.popover != null && (St('beforetoggle', e), St('toggle', e)),
          a.onScroll != null && St('scroll', e),
          a.onScrollEnd != null && St('scrollend', e),
          a.onClick != null && (e.onclick = Sn),
          (e = !0))
        : (e = !1),
      e || ia(t, !0));
  }
  function Qs(t) {
    for (se = t.return; se;)
      switch (se.tag) {
        case 5:
        case 31:
        case 13:
          nn = !1;
          return;
        case 27:
        case 3:
          nn = !0;
          return;
        default:
          se = se.return;
      }
  }
  function Ci(t) {
    if (t !== se) return !1;
    if (!yt) return (Qs(t), (yt = !0), !1);
    var e = t.tag,
      n;
    if (
      ((n = e !== 3 && e !== 27) &&
        ((n = e === 5) &&
          ((n = t.type), (n = !(n !== 'form' && n !== 'button') || Yc(t.type, t.memoizedProps))),
        (n = !n)),
      n && Yt && ia(t),
      Qs(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Yt = O0(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(r(317));
      Yt = O0(t);
    } else
      e === 27
        ? ((e = Yt), xa(t.type) ? ((t = Pc), (Pc = null), (Yt = t)) : (Yt = e))
        : (Yt = se ? ln(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Ba() {
    ((Yt = se = null), (yt = !1));
  }
  function fr() {
    var t = aa;
    return (t !== null && (Ue === null ? (Ue = t) : Ue.push.apply(Ue, t), (aa = null)), t);
  }
  function El(t) {
    aa === null ? (aa = [t]) : aa.push(t);
  }
  var hr = Xt(null),
    Ha = null,
    Xn = null;
  function la(t, e, n) {
    (Rt(hr, e._currentValue), (e._currentValue = n));
  }
  function Qn(t) {
    ((t._currentValue = hr.current), Pt(hr));
  }
  function Zs(t, e, n) {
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
  function dr(t, e, n, a) {
    var s = t.child;
    for (s !== null && (s.return = t); s !== null;) {
      var u = s.dependencies;
      if (u !== null) {
        var f = s.child;
        u = u.firstContext;
        t: for (; u !== null;) {
          var p = u;
          u = s;
          for (var T = 0; T < e.length; T++)
            if (p.context === e[T]) {
              ((u.lanes |= n),
                (p = u.alternate),
                p !== null && (p.lanes |= n),
                Zs(u.return, n, t),
                a || (f = null));
              break t;
            }
          u = p.next;
        }
      } else if (s.tag === 18) {
        if (((f = s.return), f === null)) throw Error(r(341));
        ((f.lanes |= n), (u = f.alternate), u !== null && (u.lanes |= n), Zs(f, n, t), (f = null));
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null
          ? ((s.lanes |= n),
            (f = s.alternate),
            f !== null && (f.lanes |= n),
            Zs(s.return, n, t),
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
  function La(t, e, n, a) {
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
          var p = s.type;
          Ge(s.pendingProps.value, f.value) || (t !== null ? t.push(p) : (t = [p]));
        }
      } else if (s === Ee.current) {
        if (((f = s.alternate), f === null)) throw Error(r(387));
        f.memoizedState.memoizedState !== s.memoizedState.memoizedState &&
          (t !== null ? t.push(Fi) : (t = [Fi]));
      }
      s = s.return;
    }
    return (t !== null && dr(e, t, n, a), (e.flags |= 262144), t !== null);
  }
  function Ks(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Ge(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Ya(t) {
    ((Ha = t), (Xn = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function de(t) {
    return Qd(Ha, t);
  }
  function Js(t, e) {
    return (Ha === null && Ya(t), Qd(t, e));
  }
  function Qd(t, e) {
    var n = e._currentValue;
    if (((e = { context: e, memoizedValue: n, next: null }), Xn === null)) {
      if (t === null) throw Error(r(308));
      ((Xn = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else Xn = Xn.next = e;
    return n;
  }
  var VS =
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
    jS = i.unstable_scheduleCallback,
    US = i.unstable_NormalPriority,
    $t = {
      $$typeof: gt,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function mr() {
    return { controller: new VS(), data: new Map(), refCount: 0 };
  }
  function Al(t) {
    (t.refCount--,
      t.refCount === 0 &&
        jS(US, function () {
          t.controller.abort();
        }));
  }
  function Zd(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var a = e[t];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var Cl = null;
  function BS(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var Ml = null,
    yr = 0,
    qa = 0,
    Mi = null;
  function HS(t, e) {
    if (Ml === null) {
      var n = (Ml = []);
      ((yr = 0),
        (qa = Rc()),
        (Mi = {
          status: 'pending',
          value: void 0,
          then: function (a) {
            n.push(a);
          },
        }));
    }
    return (yr++, e.then(Kd, Kd), e);
  }
  function Kd() {
    if (--yr === 0 && ((Cl = null), Ml !== null)) {
      Mi !== null && (Mi.status = 'fulfilled');
      var t = Ml;
      ((Ml = null), (qa = 0), (Mi = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function LS(t, e) {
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
  var Jd = tt.S;
  tt.S = function (t, e) {
    if (
      ((Ly = He()),
      typeof e == 'object' && e !== null && typeof e.then == 'function' && HS(t, e),
      Cl !== null)
    )
      for (var n = Qi; n !== null;) (Zd(n, Cl), (n = n.next));
    if (((n = t.types), n !== null)) {
      for (var a = Qi; a !== null;) (Zd(a, n), (a = a.next));
      if (qa !== 0) {
        ((a = Cl), a === null && (a = Cl = []));
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    Jd !== null && Jd(t, e);
  };
  var Ga = Xt(null);
  function pr() {
    var t = Ga.current;
    return t !== null ? t : Lt.pooledCache;
  }
  function ks(t, e) {
    e === null ? Rt(Ga, Ga.current) : Rt(Ga, e.pool);
  }
  function kd() {
    var t = pr();
    return t === null ? null : { parent: $t._currentValue, pool: t };
  }
  var Di = Error(r(460)),
    gr = Error(r(474)),
    Ps = Error(r(542)),
    Fs = { then: function () {} };
  function Pd(t) {
    return ((t = t.status), t === 'fulfilled' || t === 'rejected');
  }
  function Fd(t, e, n) {
    switch (
      ((n = t[n]), n === void 0 ? t.push(e) : n !== e && (e.then(Sn, Sn), (e = n)), e.status)
    ) {
      case 'fulfilled':
        return e.value;
      case 'rejected':
        throw ((t = e.reason), $d(t), t === void 0 && !('reason' in e) ? Error(r(600)) : t);
      default:
        if (typeof e.status == 'string') e.then(Sn, Sn);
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
            throw ((t = e.reason), $d(t), t);
        }
        throw ((Qa = e), Di);
    }
  }
  function Xa(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == 'object' && typeof n.then == 'function' ? ((Qa = n), Di) : n;
    }
  }
  var Qa = null;
  function Wd() {
    if (Qa === null) throw Error(r(459));
    var t = Qa;
    return ((Qa = null), t);
  }
  function $d(t) {
    if (t === Di || t === Ps) throw Error(r(483));
  }
  var Ni = null,
    Dl = 0;
  function Ws(t) {
    var e = Dl;
    return ((Dl += 1), Ni === null && (Ni = []), Fd(Ni, t, e));
  }
  function sa(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function $s(t, e) {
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
  function Id(t) {
    function e(M, b) {
      if (t) {
        var w = M.deletions;
        w === null ? ((M.deletions = [b]), (M.flags |= 16)) : w.push(b);
      }
    }
    function n(M, b) {
      if (!t) return null;
      for (; b !== null;) (e(M, b), (b = b.sibling));
      return null;
    }
    function a(M) {
      for (var b = new Map(); M !== null;)
        (M.key === null ? b.set(M.index, M) : b.set(M.key, M), (M = M.sibling));
      return b;
    }
    function s(M, b) {
      return ((M = qn(M, b)), (M.index = 0), (M.sibling = null), M);
    }
    function u(M, b, w) {
      return (
        (M.index = w),
        t
          ? ((w = M.alternate),
            w !== null
              ? ((w = w.index), w < b ? ((M.flags |= 2), b) : w)
              : ((M.flags |= 134217730), b))
          : ((M.flags |= 1048576), b)
      );
    }
    function f(M) {
      return (t && M.alternate === null && (M.flags |= 134217730), M);
    }
    function p(M, b, w, U) {
      return b === null || b.tag !== 6
        ? ((b = ur(w, M.mode, U)), (b.return = M), b)
        : ((b = s(b, w)), (b.return = M), b);
    }
    function T(M, b, w, U) {
      var P = w.type;
      return P === mt
        ? ((M = z(M, b, w.props.children, U, w.key)), sa(M, w), M)
        : b !== null &&
            (b.elementType === P ||
              (typeof P == 'object' && P !== null && P.$$typeof === dt && Xa(P) === b.type))
          ? ((b = s(b, w.props)), sa(b, w), (b.return = M), b)
          : ((b = qs(w.type, w.key, w.props, null, M.mode, U)), sa(b, w), (b.return = M), b);
    }
    function D(M, b, w, U) {
      return b === null ||
        b.tag !== 4 ||
        b.stateNode.containerInfo !== w.containerInfo ||
        b.stateNode.implementation !== w.implementation
        ? ((b = or(w, M.mode, U)), (b.return = M), b)
        : ((b = s(b, w.children || [])), (b.return = M), b);
    }
    function z(M, b, w, U, P) {
      return b === null || b.tag !== 7
        ? ((b = Ua(w, M.mode, U, P)), (b.return = M), b)
        : ((b = s(b, w)), (b.return = M), b);
    }
    function B(M, b, w) {
      if ((typeof b == 'string' && b !== '') || typeof b == 'number' || typeof b == 'bigint')
        return ((b = ur('' + b, M.mode, w)), (b.return = M), b);
      if (typeof b == 'object' && b !== null) {
        switch (b.$$typeof) {
          case lt:
            return ((w = qs(b.type, b.key, b.props, null, M.mode, w)), sa(w, b), (w.return = M), w);
          case W:
            return ((b = or(b, M.mode, w)), (b.return = M), b);
          case dt:
            return ((b = Xa(b)), B(M, b, w));
        }
        if (Mt(b) || et(b)) return ((b = Ua(b, M.mode, w, null)), (b.return = M), b);
        if (typeof b.then == 'function') return B(M, Ws(b), w);
        if (b.$$typeof === gt) return B(M, Js(M, b), w);
        $s(M, b);
      }
      return null;
    }
    function C(M, b, w, U) {
      var P = b !== null ? b.key : null;
      if ((typeof w == 'string' && w !== '') || typeof w == 'number' || typeof w == 'bigint')
        return P !== null ? null : p(M, b, '' + w, U);
      if (typeof w == 'object' && w !== null) {
        switch (w.$$typeof) {
          case lt:
            return w.key === P ? T(M, b, w, U) : null;
          case W:
            return w.key === P ? D(M, b, w, U) : null;
          case dt:
            return ((w = Xa(w)), C(M, b, w, U));
        }
        if (Mt(w) || et(w)) return P !== null ? null : z(M, b, w, U, null);
        if (typeof w.then == 'function') return C(M, b, Ws(w), U);
        if (w.$$typeof === gt) return C(M, b, Js(M, w), U);
        $s(M, w);
      }
      return null;
    }
    function R(M, b, w, U, P) {
      if ((typeof U == 'string' && U !== '') || typeof U == 'number' || typeof U == 'bigint')
        return ((M = M.get(w) || null), p(b, M, '' + U, P));
      if (typeof U == 'object' && U !== null) {
        switch (U.$$typeof) {
          case lt:
            return ((M = M.get(U.key === null ? w : U.key) || null), T(b, M, U, P));
          case W:
            return ((M = M.get(U.key === null ? w : U.key) || null), D(b, M, U, P));
          case dt:
            return ((U = Xa(U)), R(M, b, w, U, P));
        }
        if (Mt(U) || et(U)) return ((M = M.get(w) || null), z(b, M, U, P, null));
        if (typeof U.then == 'function') return R(M, b, w, Ws(U), P);
        if (U.$$typeof === gt) return R(M, b, w, Js(b, U), P);
        $s(b, U);
      }
      return null;
    }
    function J(M, b, w, U) {
      for (
        var P = null, Tt = null, at = b, st = (b = 0), ee = null;
        at !== null && st < w.length;
        st++
      ) {
        at.index > st ? ((ee = at), (at = null)) : (ee = at.sibling);
        var At = C(M, at, w[st], U);
        if (At === null) {
          at === null && (at = ee);
          break;
        }
        (t && at && At.alternate === null && e(M, at),
          (b = u(At, b, st)),
          Tt === null ? (P = At) : (Tt.sibling = At),
          (Tt = At),
          (at = ee));
      }
      if (st === w.length) return (n(M, at), yt && Gn(M, st), P);
      if (at === null) {
        for (; st < w.length; st++)
          ((at = B(M, w[st], U)),
            at !== null &&
              ((b = u(at, b, st)), Tt === null ? (P = at) : (Tt.sibling = at), (Tt = at)));
        return (yt && Gn(M, st), P);
      }
      for (at = a(at); st < w.length; st++)
        ((ee = R(at, M, st, w[st], U)),
          ee !== null &&
            (t && ((At = ee.alternate), At !== null && at.delete(At.key === null ? st : At.key)),
            (b = u(ee, b, st)),
            Tt === null ? (P = ee) : (Tt.sibling = ee),
            (Tt = ee)));
      return (
        t &&
          at.forEach(function (Ca) {
            return e(M, Ca);
          }),
        yt && Gn(M, st),
        P
      );
    }
    function $(M, b, w, U) {
      if (w == null) throw Error(r(151));
      for (
        var P = null, Tt = null, at = b, st = (b = 0), ee = null, At = w.next();
        at !== null && !At.done;
        st++, At = w.next()
      ) {
        at.index > st ? ((ee = at), (at = null)) : (ee = at.sibling);
        var Ca = C(M, at, At.value, U);
        if (Ca === null) {
          at === null && (at = ee);
          break;
        }
        (t && at && Ca.alternate === null && e(M, at),
          (b = u(Ca, b, st)),
          Tt === null ? (P = Ca) : (Tt.sibling = Ca),
          (Tt = Ca),
          (at = ee));
      }
      if (At.done) return (n(M, at), yt && Gn(M, st), P);
      if (at === null) {
        for (; !At.done; st++, At = w.next())
          ((At = B(M, At.value, U)),
            At !== null &&
              ((b = u(At, b, st)), Tt === null ? (P = At) : (Tt.sibling = At), (Tt = At)));
        return (yt && Gn(M, st), P);
      }
      for (at = a(at); !At.done; st++, At = w.next())
        ((At = R(at, M, st, At.value, U)),
          At !== null &&
            (t && ((ee = At.alternate), ee !== null && at.delete(ee.key === null ? st : ee.key)),
            (b = u(At, b, st)),
            Tt === null ? (P = At) : (Tt.sibling = At),
            (Tt = At)));
      return (
        t &&
          at.forEach(function (ST) {
            return e(M, ST);
          }),
        yt && Gn(M, st),
        P
      );
    }
    function ht(M, b, w, U) {
      if (
        (typeof w == 'object' &&
          w !== null &&
          w.type === mt &&
          w.key === null &&
          w.props.ref === void 0 &&
          (w = w.props.children),
        typeof w == 'object' && w !== null)
      ) {
        switch (w.$$typeof) {
          case lt:
            t: {
              for (var P = w.key; b !== null;) {
                if (b.key === P) {
                  if (((P = w.type), P === mt)) {
                    if (b.tag === 7) {
                      (n(M, b.sibling),
                        (U = s(b, w.props.children)),
                        sa(U, w),
                        (U.return = M),
                        (M = U));
                      break t;
                    }
                  } else if (
                    b.elementType === P ||
                    (typeof P == 'object' && P !== null && P.$$typeof === dt && Xa(P) === b.type)
                  ) {
                    (n(M, b.sibling), (U = s(b, w.props)), sa(U, w), (U.return = M), (M = U));
                    break t;
                  }
                  n(M, b);
                  break;
                } else e(M, b);
                b = b.sibling;
              }
              w.type === mt
                ? ((U = Ua(w.props.children, M.mode, U, w.key)), sa(U, w), (U.return = M), (M = U))
                : ((U = qs(w.type, w.key, w.props, null, M.mode, U)),
                  sa(U, w),
                  (U.return = M),
                  (M = U));
            }
            return f(M);
          case W:
            t: {
              for (P = w.key; b !== null;) {
                if (b.key === P)
                  if (
                    b.tag === 4 &&
                    b.stateNode.containerInfo === w.containerInfo &&
                    b.stateNode.implementation === w.implementation
                  ) {
                    (n(M, b.sibling), (U = s(b, w.children || [])), (U.return = M), (M = U));
                    break t;
                  } else {
                    n(M, b);
                    break;
                  }
                else e(M, b);
                b = b.sibling;
              }
              ((U = or(w, M.mode, U)), (U.return = M), (M = U));
            }
            return f(M);
          case dt:
            return ((w = Xa(w)), ht(M, b, w, U));
        }
        if (Mt(w)) return J(M, b, w, U);
        if (et(w)) {
          if (((P = et(w)), typeof P != 'function')) throw Error(r(150));
          return ((w = P.call(w)), $(M, b, w, U));
        }
        if (typeof w.then == 'function') return ht(M, b, Ws(w), U);
        if (w.$$typeof === gt) return ht(M, b, Js(M, w), U);
        $s(M, w);
      }
      return (typeof w == 'string' && w !== '') || typeof w == 'number' || typeof w == 'bigint'
        ? ((w = '' + w),
          b !== null && b.tag === 6
            ? (n(M, b.sibling), (U = s(b, w)), (U.return = M), (M = U))
            : (n(M, b), (U = ur(w, M.mode, U)), (U.return = M), (M = U)),
          f(M))
        : n(M, b);
    }
    return function (M, b, w, U) {
      try {
        Dl = 0;
        var P = ht(M, b, w, U);
        return ((Ni = null), P);
      } catch (at) {
        if (at === Di || at === Ps) throw at;
        var Tt = _e(29, at, null, M.mode);
        return ((Tt.lanes = U), (Tt.return = M), Tt);
      } finally {
      }
    };
  }
  var Za = Id(!0),
    tm = Id(!1),
    ua = !1;
  function vr(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Sr(t, e) {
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
  function oa(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function ra(t, e, n) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (Ot & 2) !== 0)) {
      var s = a.pending;
      return (
        s === null ? (e.next = e) : ((e.next = s.next), (s.next = e)),
        (a.pending = e),
        (e = Ys(t)),
        Bd(t, null, n),
        e
      );
    }
    return (Ls(t, a, e, n), Ys(t));
  }
  function Nl(t, e, n) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (n & 4194048) !== 0))) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), qh(t, n));
    }
  }
  function xr(t, e) {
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
  var Tr = !1;
  function Ol() {
    if (Tr) {
      var t = Mi;
      if (t !== null) throw t;
    }
  }
  function wl(t, e, n, a) {
    Tr = !1;
    var s = t.updateQueue;
    ua = !1;
    var u = s.firstBaseUpdate,
      f = s.lastBaseUpdate,
      p = s.shared.pending;
    if (p !== null) {
      s.shared.pending = null;
      var T = p,
        D = T.next;
      ((T.next = null), f === null ? (u = D) : (f.next = D), (f = T));
      var z = t.alternate;
      z !== null &&
        ((z = z.updateQueue),
        (p = z.lastBaseUpdate),
        p !== f && (p === null ? (z.firstBaseUpdate = D) : (p.next = D), (z.lastBaseUpdate = T)));
    }
    if (u !== null) {
      var B = s.baseState;
      ((f = 0), (z = D = T = null), (p = u));
      do {
        var C = p.lane & -536870913,
          R = C !== p.lane;
        if (R ? (xt & C) === C : (a & C) === C) {
          (C !== 0 && C === qa && (Tr = !0),
            z !== null &&
              (z = z.next =
                { lane: 0, tag: p.tag, payload: p.payload, callback: null, next: null }));
          t: {
            var J = t,
              $ = p;
            C = e;
            var ht = n;
            switch ($.tag) {
              case 1:
                if (((J = $.payload), typeof J == 'function')) {
                  B = J.call(ht, B, C);
                  break t;
                }
                B = J;
                break t;
              case 3:
                J.flags = (J.flags & -65537) | 128;
              case 0:
                if (
                  ((J = $.payload), (C = typeof J == 'function' ? J.call(ht, B, C) : J), C == null)
                )
                  break t;
                B = K({}, B, C);
                break t;
              case 2:
                ua = !0;
            }
          }
          ((C = p.callback),
            C !== null &&
              ((t.flags |= 64),
              R && (t.flags |= 8192),
              (R = s.callbacks),
              R === null ? (s.callbacks = [C]) : R.push(C)));
        } else
          ((R = { lane: C, tag: p.tag, payload: p.payload, callback: p.callback, next: null }),
            z === null ? ((D = z = R), (T = B)) : (z = z.next = R),
            (f |= C));
        if (((p = p.next), p === null)) {
          if (((p = s.shared.pending), p === null)) break;
          ((R = p),
            (p = R.next),
            (R.next = null),
            (s.lastBaseUpdate = R),
            (s.shared.pending = null));
        }
      } while (!0);
      (z === null && (T = B),
        (s.baseState = T),
        (s.firstBaseUpdate = D),
        (s.lastBaseUpdate = z),
        u === null && (s.shared.lanes = 0),
        (pa |= f),
        (t.lanes = f),
        (t.memoizedState = B));
    }
  }
  function em(t, e) {
    if (typeof t != 'function') throw Error(r(191, t));
    t.call(e);
  }
  function nm(t, e) {
    var n = t.callbacks;
    if (n !== null) for (t.callbacks = null, t = 0; t < n.length; t++) em(n[t], e);
  }
  var ca = Xt(null),
    Is = Xt(0);
  function am(t, e) {
    ((t = Pn), Rt(Is, t), Rt(ca, e), (Pn = t | e.baseLanes));
  }
  function br() {
    (Rt(Is, Pn), Rt(ca, ca.current));
  }
  function Er() {
    ((Pn = Is.current), Pt(ca), Pt(Is));
  }
  var me = Xt(null),
    xe = null;
  function fa(t) {
    var e = t.alternate;
    (Rt(ye, ye.current & 1),
      Rt(me, t),
      xe === null && (e === null || ca.current !== null || e.memoizedState !== null) && (xe = t));
  }
  function Ar(t) {
    (Rt(ye, ye.current), Rt(me, t), xe === null && (xe = t));
  }
  function im(t) {
    t.tag === 22 ? (Rt(ye, ye.current), Rt(me, t), xe === null && (xe = t)) : ha();
  }
  function ha() {
    (Rt(ye, ye.current), Rt(me, me.current));
  }
  function Xe(t) {
    (Pt(me), xe === t && (xe = null), Pt(ye));
  }
  var ye = Xt(0);
  function Rl(t, e) {
    (Rt(me, me.current), Rt(ye, e));
  }
  function Cr(t) {
    (Pt(ye), Pt(me), xe === t && (xe = null));
  }
  function tu(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && ((n = n.dehydrated), n === null || Jc(n) || kc(n))) return e;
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
    jt = null,
    It = null,
    eu = !1,
    Oi = !1,
    Ka = !1,
    nu = 0,
    zl = 0,
    wi = null,
    YS = 0;
  function Zt() {
    throw Error(r(321));
  }
  function Mr(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++) if (!Ge(t[n], e[n])) return !1;
    return !0;
  }
  function Dr(t, e, n, a, s, u) {
    return (
      (Zn = u),
      (ft = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (tt.H = t === null || t.memoizedState === null ? qm : Gm),
      (Ka = !1),
      (u = n(a, s)),
      (Ka = !1),
      Oi && (u = sm(e, n, a, s)),
      lm(t),
      u
    );
  }
  function lm(t) {
    tt.H = ru;
    var e = jt !== null && jt.next !== null;
    if (((Zn = 0), (It = jt = ft = null), (eu = !1), (zl = 0), (wi = null), e)) throw Error(r(300));
    t === null || te || ((t = t.dependencies), t !== null && Ks(t) && (te = !0));
  }
  function sm(t, e, n, a) {
    ft = t;
    var s = 0;
    do {
      if ((Oi && (wi = null), (zl = 0), (Oi = !1), 25 <= s)) throw Error(r(301));
      if (((s += 1), (It = jt = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((tt.H = kS), (u = e(n, a)));
    } while (Oi);
    return u;
  }
  function qS() {
    var t = tt.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == 'function' ? _l(e) : e),
      (t = t.useState()[0]),
      (jt !== null ? jt.memoizedState : null) !== t && (ft.flags |= 1024),
      e
    );
  }
  function Nr() {
    var t = nu !== 0;
    return ((nu = 0), t);
  }
  function Or(t, e, n) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~n));
  }
  function wr(t) {
    if (eu) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      eu = !1;
    }
    ((Zn = 0), (It = jt = ft = null), (Oi = !1), (zl = nu = 0), (wi = null));
  }
  function Ce() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (It === null ? (ft.memoizedState = It = t) : (It = It.next = t), It);
  }
  function Ft() {
    if (jt === null) {
      var t = ft.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = jt.next;
    var e = It === null ? ft.memoizedState : It.next;
    if (e !== null) ((It = e), (jt = t));
    else {
      if (t === null) throw ft.alternate === null ? Error(r(467)) : Error(r(310));
      ((jt = t),
        (t = {
          memoizedState: jt.memoizedState,
          baseState: jt.baseState,
          baseQueue: jt.baseQueue,
          queue: jt.queue,
          next: null,
        }),
        It === null ? (ft.memoizedState = It = t) : (It = It.next = t));
    }
    return It;
  }
  function au() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function _l(t) {
    var e = zl;
    return (
      (zl += 1),
      wi === null && (wi = []),
      (t = Fd(wi, t, e)),
      (e = ft),
      (It === null ? e.memoizedState : It.next) === null &&
        ((e = e.alternate), (tt.H = e === null || e.memoizedState === null ? qm : Gm)),
      t
    );
  }
  function iu(t) {
    if (t !== null && typeof t == 'object') {
      if (typeof t.then == 'function') return _l(t);
      if (t.$$typeof === Y) return;
      if (t.$$typeof === gt) return de(t);
    }
    throw Error(r(438, String(t)));
  }
  function Rr(t) {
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
      n === null && ((n = au()), (ft.updateQueue = n)),
      (n.memoCache = e),
      (n = e.data[e.index]),
      n === void 0)
    )
      for (n = e.data[e.index] = Array(t), a = 0; a < t; a++) n[a] = Vn;
    return (e.index++, n);
  }
  function Kn(t, e) {
    return typeof e == 'function' ? e(t) : e;
  }
  function lu(t) {
    var e = Ft();
    return zr(e, jt, t);
  }
  function zr(t, e, n) {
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
      var p = (f = null),
        T = null,
        D = e,
        z = !1;
      do {
        var B = D.lane & -536870913;
        if (B !== D.lane ? (xt & B) === B : (Zn & B) === B) {
          var C = D.revertLane;
          if (C === 0)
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
              B === qa && (z = !0));
          else if ((Zn & C) === C) {
            ((D = D.next), C === qa && (z = !0));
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
              T === null ? ((p = T = B), (f = u)) : (T = T.next = B),
              (ft.lanes |= C),
              (pa |= C));
          ((B = D.action), Ka && n(u, B), (u = D.hasEagerState ? D.eagerState : n(u, B)));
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
            T === null ? ((p = T = C), (f = u)) : (T = T.next = C),
            (ft.lanes |= B),
            (pa |= B));
        D = D.next;
      } while (D !== null && D !== e);
      if (
        (T === null ? (f = u) : (T.next = p),
        !Ge(u, t.memoizedState) && ((te = !0), z && ((n = Mi), n !== null)))
      )
        throw n;
      ((t.memoizedState = u), (t.baseState = f), (t.baseQueue = T), (a.lastRenderedState = u));
    }
    return (s === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function _r(t) {
    var e = Ft(),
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
      (Ge(u, e.memoizedState) || (te = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (n.lastRenderedState = u));
    }
    return [u, a];
  }
  function um(t, e, n) {
    var a = ft,
      s = Ft(),
      u = yt;
    if (u) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = e();
    var f = !Ge((jt || s).memoizedState, n);
    if (
      (f && ((s.memoizedState = n), (te = !0)),
      (s = s.queue),
      Ur(cm.bind(null, a, s, t), [t]),
      (t = s.getSnapshot !== e || f || (It !== null && (It.memoizedState.tag & 1) !== 0)),
      Ri(t ? 9 : 8, { destroy: void 0 }, rm.bind(null, a, s, n, e), null),
      t)
    ) {
      if (((a.flags |= 2048), Lt === null)) throw Error(r(349));
      u || (Zn & 127) !== 0 || om(a, e, n);
    }
    return n;
  }
  function om(t, e, n) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: n }),
      (e = ft.updateQueue),
      e === null
        ? ((e = au()), (ft.updateQueue = e), (e.stores = [t]))
        : ((n = e.stores), n === null ? (e.stores = [t]) : n.push(t)));
  }
  function rm(t, e, n, a) {
    ((e.value = n), (e.getSnapshot = a), fm(e) && hm(t));
  }
  function cm(t, e, n) {
    return n(function () {
      fm(e) && hm(t);
    });
  }
  function fm(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Ge(t, n);
    } catch {
      return !0;
    }
  }
  function hm(t) {
    var e = ja(t, 2);
    e !== null && Be(e, t, 2);
  }
  function Vr(t) {
    var e = Ce();
    if (typeof t == 'function') {
      var n = t;
      if (((t = n()), Ka)) {
        In(!0);
        try {
          n();
        } finally {
          In(!1);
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
  function dm(t, e, n, a) {
    return ((t.baseState = n), zr(t, jt, typeof a == 'function' ? a : Kn));
  }
  function GS(t, e, n, a, s) {
    if (ou(t)) throw Error(r(485));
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
          ? ((u.next = e.pending = u), mm(e, u))
          : ((u.next = n.next), (e.pending = n.next = u)));
    }
  }
  function mm(t, e) {
    var n = e.action,
      a = e.payload,
      s = t.state;
    if (e.isTransition) {
      var u = tt.T,
        f = {};
      ((f.types = u !== null ? u.types : null), (tt.T = f));
      try {
        var p = n(s, a),
          T = tt.S;
        (T !== null && T(f, p), ym(t, e, p));
      } catch (D) {
        jr(t, e, D);
      } finally {
        (u !== null && f.types !== null && (u.types = f.types), (tt.T = u));
      }
    } else
      try {
        ((u = n(s, a)), ym(t, e, u));
      } catch (D) {
        jr(t, e, D);
      }
  }
  function ym(t, e, n) {
    n !== null && typeof n == 'object' && typeof n.then == 'function'
      ? n.then(
          function (a) {
            pm(t, e, a);
          },
          function (a) {
            return jr(t, e, a);
          }
        )
      : pm(t, e, n);
  }
  function pm(t, e, n) {
    ((e.status = 'fulfilled'),
      (e.value = n),
      gm(e),
      (t.state = n),
      (e = t.pending),
      e !== null &&
        ((n = e.next), n === e ? (t.pending = null) : ((n = n.next), (e.next = n), mm(t, n))));
  }
  function jr(t, e, n) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = 'rejected'), (e.reason = n), gm(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function gm(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function vm(t, e) {
    return e;
  }
  function Sm(t, e) {
    if (yt) {
      var n = Lt.formState;
      if (n !== null) {
        t: {
          var a = ft;
          if (yt) {
            if (Yt) {
              e: {
                for (var s = Yt, u = nn; s.nodeType !== 8;) {
                  if (!u) {
                    s = null;
                    break e;
                  }
                  if (((s = ln(s.nextSibling)), s === null)) {
                    s = null;
                    break e;
                  }
                }
                ((u = s.data), (s = u === 'F!' || u === 'F' ? s : null));
              }
              if (s) {
                ((Yt = ln(s.nextSibling)), (a = s.data === 'F!'));
                break t;
              }
            }
            ia(a);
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
        lastRenderedReducer: vm,
        lastRenderedState: e,
      }),
      (n.queue = a),
      (n = Hm.bind(null, ft, a)),
      (a.dispatch = n),
      (a = Vr(!1)),
      (u = qr.bind(null, ft, !1, a.queue)),
      (a = Ce()),
      (s = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = s),
      (n = GS.bind(null, ft, s, u, n)),
      (s.dispatch = n),
      (a.memoizedState = t),
      [e, n, !1]
    );
  }
  function xm(t) {
    var e = Ft();
    return Tm(e, jt, t);
  }
  function Tm(t, e, n) {
    if (
      ((e = zr(t, e, vm)[0]),
      (t = lu(Kn)[0]),
      typeof e == 'object' && e !== null && typeof e.then == 'function')
    )
      try {
        var a = _l(e);
      } catch (f) {
        throw f === Di ? Ps : f;
      }
    else a = e;
    e = Ft();
    var s = e.queue,
      u = s.dispatch;
    return (
      n !== e.memoizedState &&
        ((ft.flags |= 2048), Ri(9, { destroy: void 0 }, XS.bind(null, s, n), null)),
      [a, u, t]
    );
  }
  function XS(t, e) {
    t.action = e;
  }
  function bm(t) {
    var e = Ft(),
      n = jt;
    if (n !== null) return Tm(e, n, t);
    (Ft(), (e = e.memoizedState), (n = Ft()));
    var a = n.queue.dispatch;
    return ((n.memoizedState = t), [e, a, !1]);
  }
  function Ri(t, e, n, a) {
    return (
      (t = { tag: t, create: n, deps: a, inst: e, next: null }),
      (e = ft.updateQueue),
      e === null && ((e = au()), (ft.updateQueue = e)),
      (n = e.lastEffect),
      n === null
        ? (e.lastEffect = t.next = t)
        : ((a = n.next), (n.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function Em() {
    return Ft().memoizedState;
  }
  function su(t, e, n, a) {
    var s = Ce();
    ((ft.flags |= t),
      (s.memoizedState = Ri(1 | e, { destroy: void 0 }, n, a === void 0 ? null : a)));
  }
  function uu(t, e, n, a) {
    var s = Ft();
    a = a === void 0 ? null : a;
    var u = s.memoizedState.inst;
    jt !== null && a !== null && Mr(a, jt.memoizedState.deps)
      ? (s.memoizedState = Ri(e, u, n, a))
      : ((ft.flags |= t), (s.memoizedState = Ri(1 | e, u, n, a)));
  }
  function Am(t, e) {
    su(8390656, 8, t, e);
  }
  function Ur(t, e) {
    uu(2048, 8, t, e);
  }
  function QS(t) {
    ft.flags |= 4;
    var e = ft.updateQueue;
    if (e === null) ((e = au()), (ft.updateQueue = e), (e.events = [t]));
    else {
      var n = e.events;
      n === null ? (e.events = [t]) : n.push(t);
    }
  }
  function Cm(t) {
    var e = Ft().memoizedState;
    return (
      QS({ ref: e, nextImpl: t }),
      function () {
        if ((Ot & 2) !== 0) throw Error(r(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function Mm(t, e) {
    return uu(4, 2, t, e);
  }
  function Dm(t, e) {
    return uu(4, 4, t, e);
  }
  function Nm(t, e) {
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
  function Om(t, e, n) {
    ((n = n != null ? n.concat([t]) : null), uu(4, 4, Nm.bind(null, e, t), n));
  }
  function Br() {}
  function wm(t, e) {
    var n = Ft();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    return e !== null && Mr(e, a[1]) ? a[0] : ((n.memoizedState = [t, e]), t);
  }
  function Rm(t, e) {
    var n = Ft();
    e = e === void 0 ? null : e;
    var a = n.memoizedState;
    if (e !== null && Mr(e, a[1])) return a[0];
    if (((a = t()), Ka)) {
      In(!0);
      try {
        t();
      } finally {
        In(!1);
      }
    }
    return ((n.memoizedState = [a, e]), a);
  }
  function Hr(t, e, n) {
    return n === void 0 || ((Zn & 1073741824) !== 0 && (xt & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = n), (t = qy()), (ft.lanes |= t), (pa |= t), n);
  }
  function zm(t, e, n, a) {
    return Ge(n, e)
      ? n
      : ca.current !== null
        ? ((t = Hr(t, n, a)), Ge(t, e) || (te = !0), t)
        : (Zn & 106) === 0 || ((Zn & 1073741824) !== 0 && (xt & 261930) === 0)
          ? ((te = !0), (t.memoizedState = n))
          : ((t = qy()), (ft.lanes |= t), (pa |= t), e);
  }
  function _m(t, e, n, a, s) {
    var u = ut.p;
    ut.p = u !== 0 && 8 > u ? u : 8;
    var f = tt.T,
      p = {};
    ((p.types = f !== null ? f.types : null), (tt.T = p), qr(t, !1, e, n));
    try {
      var T = s(),
        D = tt.S;
      if (
        (D !== null && D(p, T), T !== null && typeof T == 'object' && typeof T.then == 'function')
      ) {
        var z = LS(T, a);
        Vl(t, e, z, Je(t));
      } else Vl(t, e, a, Je(t));
    } catch (B) {
      Vl(t, e, { then: function () {}, status: 'rejected', reason: B }, Je());
    } finally {
      ((ut.p = u), f !== null && p.types !== null && (f.types = p.types), (tt.T = f));
    }
  }
  function ZS() {}
  function Lr(t, e, n, a) {
    if (t.tag !== 5) throw Error(r(476));
    var s = Vm(t).queue;
    _m(
      t,
      s,
      e,
      be,
      n === null
        ? ZS
        : function () {
            return (jm(t), n(a));
          }
    );
  }
  function Vm(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: be,
      baseState: be,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Kn,
        lastRenderedState: be,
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
  function jm(t) {
    var e = Vm(t);
    (e.next === null && (e = t.alternate.memoizedState), Vl(t, e.next.queue, {}, Je()));
  }
  function Yr() {
    return de(Fi);
  }
  function Um() {
    return Ft().memoizedState;
  }
  function Bm() {
    return Ft().memoizedState;
  }
  function KS(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = Je();
          t = oa(n);
          var a = ra(e, t, n);
          (a !== null && (Be(a, e, n), Nl(a, e, n)), (e = { cache: mr() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function JS(t, e, n) {
    var a = Je();
    ((n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      ou(t) ? Lm(e, n) : ((n = lr(t, e, n, a)), n !== null && (Be(n, t, a), Ym(n, e, a))));
  }
  function Hm(t, e, n) {
    var a = Je();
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
    if (ou(t)) Lm(e, s);
    else {
      var u = t.alternate;
      if (
        t.lanes === 0 &&
        (u === null || u.lanes === 0) &&
        ((u = e.lastRenderedReducer), u !== null)
      )
        try {
          var f = e.lastRenderedState,
            p = u(f, n);
          if (((s.hasEagerState = !0), (s.eagerState = p), Ge(p, f)))
            return (Ls(t, e, s, 0), Lt === null && Hs(), !1);
        } catch {
        } finally {
        }
      if (((n = lr(t, e, s, a)), n !== null)) return (Be(n, t, a), Ym(n, e, a), !0);
    }
    return !1;
  }
  function qr(t, e, n, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: Rc(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      ou(t))
    ) {
      if (e) throw Error(r(479));
    } else ((e = lr(t, n, a, 2)), e !== null && Be(e, t, 2));
  }
  function ou(t) {
    var e = t.alternate;
    return t === ft || (e !== null && e === ft);
  }
  function Lm(t, e) {
    Oi = eu = !0;
    var n = t.pending;
    (n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)), (t.pending = e));
  }
  function Ym(t, e, n) {
    if ((n & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (n |= a), (e.lanes = n), qh(t, n));
    }
  }
  var ru = {
      readContext: de,
      use: iu,
      useCallback: Zt,
      useContext: Zt,
      useEffect: Zt,
      useImperativeHandle: Zt,
      useLayoutEffect: Zt,
      useInsertionEffect: Zt,
      useMemo: Zt,
      useReducer: Zt,
      useRef: Zt,
      useState: Zt,
      useDebugValue: Zt,
      useDeferredValue: Zt,
      useTransition: Zt,
      useSyncExternalStore: Zt,
      useId: Zt,
      useHostTransitionStatus: Zt,
      useFormState: Zt,
      useActionState: Zt,
      useOptimistic: Zt,
      useMemoCache: Zt,
      useCacheRefresh: Zt,
      useEffectEvent: Zt,
    },
    qm = {
      readContext: de,
      use: iu,
      useCallback: function (t, e) {
        return ((Ce().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: de,
      useEffect: Am,
      useImperativeHandle: function (t, e, n) {
        ((n = n != null ? n.concat([t]) : null), su(4194308, 4, Nm.bind(null, e, t), n));
      },
      useLayoutEffect: function (t, e) {
        return su(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        su(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var n = Ce();
        e = e === void 0 ? null : e;
        var a = t();
        if (Ka) {
          In(!0);
          try {
            t();
          } finally {
            In(!1);
          }
        }
        return ((n.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, n) {
        var a = Ce();
        if (n !== void 0) {
          var s = n(e);
          if (Ka) {
            In(!0);
            try {
              n(e);
            } finally {
              In(!1);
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
          (t = t.dispatch = JS.bind(null, ft, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Ce();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = Vr(t);
        var e = t.queue,
          n = Hm.bind(null, ft, e);
        return ((e.dispatch = n), [t.memoizedState, n]);
      },
      useDebugValue: Br,
      useDeferredValue: function (t, e) {
        var n = Ce();
        return Hr(n, t, e);
      },
      useTransition: function () {
        var t = Vr(!1);
        return ((t = _m.bind(null, ft, t.queue, !0, !1)), (Ce().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, n) {
        var a = ft,
          s = Ce();
        if (yt) {
          if (n === void 0) throw Error(r(407));
          n = n();
        } else {
          if (((n = e()), Lt === null)) throw Error(r(349));
          (xt & 127) !== 0 || om(a, e, n);
        }
        s.memoizedState = n;
        var u = { value: n, getSnapshot: e };
        return (
          (s.queue = u),
          Am(cm.bind(null, a, u, t), [t]),
          (a.flags |= 2048),
          Ri(9, { destroy: void 0 }, rm.bind(null, a, u, n, e), null),
          n
        );
      },
      useId: function () {
        var t = Ce(),
          e = Lt.identifierPrefix;
        if (yt) {
          var n = Tn,
            a = xn;
          ((n = (a & ~(1 << (32 - Ye(a) - 1))).toString(32) + n),
            (e = '_' + e + 'R_' + n),
            (n = nu++),
            0 < n && (e += 'H' + n.toString(32)),
            (e += '_'));
        } else ((n = YS++), (e = '_' + e + 'r_' + n.toString(32) + '_'));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: Yr,
      useFormState: Sm,
      useActionState: Sm,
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
        return ((e.queue = n), (e = qr.bind(null, ft, !0, n)), (n.dispatch = e), [t, e]);
      },
      useMemoCache: Rr,
      useCacheRefresh: function () {
        return (Ce().memoizedState = KS.bind(null, ft));
      },
      useEffectEvent: function (t) {
        var e = Ce(),
          n = { impl: t };
        return (
          (e.memoizedState = n),
          function () {
            if ((Ot & 2) !== 0) throw Error(r(440));
            return n.impl.apply(void 0, arguments);
          }
        );
      },
    },
    Gm = {
      readContext: de,
      use: iu,
      useCallback: wm,
      useContext: de,
      useEffect: Ur,
      useImperativeHandle: Om,
      useInsertionEffect: Mm,
      useLayoutEffect: Dm,
      useMemo: Rm,
      useReducer: lu,
      useRef: Em,
      useState: function () {
        return lu(Kn);
      },
      useDebugValue: Br,
      useDeferredValue: function (t, e) {
        var n = Ft();
        return zm(n, jt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = lu(Kn)[0],
          e = Ft().memoizedState;
        return [typeof t == 'boolean' ? t : _l(t), e];
      },
      useSyncExternalStore: um,
      useId: Um,
      useHostTransitionStatus: Yr,
      useFormState: xm,
      useActionState: xm,
      useOptimistic: function (t, e) {
        var n = Ft();
        return dm(n, jt, t, e);
      },
      useMemoCache: Rr,
      useCacheRefresh: Bm,
      useEffectEvent: Cm,
    },
    kS = {
      readContext: de,
      use: iu,
      useCallback: wm,
      useContext: de,
      useEffect: Ur,
      useImperativeHandle: Om,
      useInsertionEffect: Mm,
      useLayoutEffect: Dm,
      useMemo: Rm,
      useReducer: _r,
      useRef: Em,
      useState: function () {
        return _r(Kn);
      },
      useDebugValue: Br,
      useDeferredValue: function (t, e) {
        var n = Ft();
        return jt === null ? Hr(n, t, e) : zm(n, jt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = _r(Kn)[0],
          e = Ft().memoizedState;
        return [typeof t == 'boolean' ? t : _l(t), e];
      },
      useSyncExternalStore: um,
      useId: Um,
      useHostTransitionStatus: Yr,
      useFormState: bm,
      useActionState: bm,
      useOptimistic: function (t, e) {
        var n = Ft();
        return jt !== null ? dm(n, jt, t, e) : ((n.baseState = t), [t, n.queue.dispatch]);
      },
      useMemoCache: Rr,
      useCacheRefresh: Bm,
      useEffectEvent: Cm,
    };
  function Gr(t, e, n, a) {
    ((e = t.memoizedState),
      (n = n(a, e)),
      (n = n == null ? e : K({}, e, n)),
      (t.memoizedState = n),
      t.lanes === 0 && (t.updateQueue.baseState = n));
  }
  var Xr = {
    enqueueSetState: function (t, e, n) {
      t = t._reactInternals;
      var a = Je(),
        s = oa(a);
      ((s.payload = e),
        n != null && (s.callback = n),
        (e = ra(t, s, a)),
        e !== null && (Be(e, t, a), Nl(e, t, a)));
    },
    enqueueReplaceState: function (t, e, n) {
      t = t._reactInternals;
      var a = Je(),
        s = oa(a);
      ((s.tag = 1),
        (s.payload = e),
        n != null && (s.callback = n),
        (e = ra(t, s, a)),
        e !== null && (Be(e, t, a), Nl(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var n = Je(),
        a = oa(n);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = ra(t, a, n)),
        e !== null && (Be(e, t, n), Nl(e, t, n)));
    },
  };
  function Xm(t, e, n, a, s, u, f) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == 'function'
        ? t.shouldComponentUpdate(a, u, f)
        : e.prototype && e.prototype.isPureReactComponent
          ? !xl(n, a) || !xl(s, u)
          : !0
    );
  }
  function Qm(t, e, n, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == 'function' && e.componentWillReceiveProps(n, a),
      typeof e.UNSAFE_componentWillReceiveProps == 'function' &&
        e.UNSAFE_componentWillReceiveProps(n, a),
      e.state !== t && Xr.enqueueReplaceState(e, e.state, null));
  }
  function Ja(t, e) {
    var n = e;
    if ('ref' in e) {
      n = {};
      for (var a in e) a !== 'ref' && (n[a] = e[a]);
    }
    if ((t = t.defaultProps)) {
      n === e && (n = K({}, n));
      for (var s in t) n[s] === void 0 && (n[s] = t[s]);
    }
    return n;
  }
  function Zm(t) {
    Bs(t);
  }
  function Km(t) {
    console.error(t);
  }
  function Jm(t) {
    Bs(t);
  }
  function cu(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function km(t, e, n) {
    try {
      var a = t.onCaughtError;
      a(n.value, { componentStack: n.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (s) {
      setTimeout(function () {
        throw s;
      });
    }
  }
  function Qr(t, e, n) {
    return (
      (n = oa(n)),
      (n.tag = 3),
      (n.payload = { element: null }),
      (n.callback = function () {
        cu(t, e);
      }),
      n
    );
  }
  function Pm(t) {
    return ((t = oa(t)), (t.tag = 3), t);
  }
  function Fm(t, e, n, a) {
    var s = n.type.getDerivedStateFromError;
    if (typeof s == 'function') {
      var u = a.value;
      ((t.payload = function () {
        return s(u);
      }),
        (t.callback = function () {
          km(e, n, a);
        }));
    }
    var f = n.stateNode;
    f !== null &&
      typeof f.componentDidCatch == 'function' &&
      (t.callback = function () {
        (km(e, n, a),
          typeof s != 'function' && (ga === null ? (ga = new Set([this])) : ga.add(this)));
        var p = a.stack;
        this.componentDidCatch(a.value, { componentStack: p !== null ? p : '' });
      });
  }
  function PS(t, e, n, a, s) {
    if (((n.flags |= 32768), a !== null && typeof a == 'object' && typeof a.then == 'function')) {
      if (((e = n.alternate), e !== null && La(e, n, s, !0), (n = me.current), n !== null)) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return (
              xe === null ? Ru() : n.alternate === null && Kt === 0 && (Kt = 3),
              (n.flags &= -257),
              (n.flags |= 65536),
              (n.lanes = s),
              a === Fs
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null ? (n.updateQueue = new Set([a])) : e.add(a),
                  Nc(t, a, s)),
              !1
            );
          case 22:
            return (
              (n.flags |= 65536),
              a === Fs
                ? (n.flags |= 16384)
                : ((e = n.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([a]) }),
                      (n.updateQueue = e))
                    : ((n = e.retryQueue), n === null ? (e.retryQueue = new Set([a])) : n.add(a)),
                  Nc(t, a, s)),
              !1
            );
        }
        throw Error(r(435, n.tag));
      }
      return (Nc(t, a, s), Ru(), !1);
    }
    if (yt)
      return (
        (e = me.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = s),
            a !== cr && ((t = Error(r(422), { cause: a })), El(Ie(t, n))))
          : (a !== cr && ((e = Error(r(423), { cause: a })), El(Ie(e, n))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (s &= -s),
            (t.lanes |= s),
            (a = Ie(a, n)),
            (s = Qr(t.stateNode, a, s)),
            xr(t, s),
            Kt !== 4 && (Kt = 2)),
        !1
      );
    var u = Error(r(520), { cause: a });
    if (((u = Ie(u, n)), Gl === null ? (Gl = [u]) : Gl.push(u), Kt !== 4 && (Kt = 2), e === null))
      return !0;
    ((a = Ie(a, n)), (n = e));
    do {
      switch (n.tag) {
        case 3:
          return (
            (n.flags |= 65536),
            (t = s & -s),
            (n.lanes |= t),
            (t = Qr(n.stateNode, a, t)),
            xr(n, t),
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
                  (ga === null || !ga.has(u)))))
          )
            return (
              (n.flags |= 65536),
              (s &= -s),
              (n.lanes |= s),
              (s = Pm(s)),
              Fm(s, t, n, a),
              xr(n, s),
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
  var Zr = Error(r(461)),
    te = !1;
  function ae(t, e, n, a) {
    e.child = t === null ? tm(e, null, n, a) : Za(e, t.child, n, a);
  }
  function Wm(t, e, n, a, s) {
    n = n.render;
    var u = e.ref;
    if ('ref' in a) {
      var f = {};
      for (var p in a) p !== 'ref' && (f[p] = a[p]);
    } else f = a;
    return (
      Ya(e),
      (a = Dr(t, e, n, f, u, s)),
      (p = Nr()),
      t !== null && !te
        ? (Or(t, e, s), Jn(t, e, s))
        : (yt && p && Xs(e), (e.flags |= 1), ae(t, e, a, s), e.child)
    );
  }
  function $m(t, e, n, a, s) {
    if (t === null) {
      var u = n.type;
      return typeof u == 'function' && !sr(u) && u.defaultProps === void 0 && n.compare === null
        ? ((e.tag = 15), (e.type = u), Im(t, e, u, a, s))
        : ((t = qs(n.type, null, a, e, e.mode, s)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((u = t.child), !Ir(t, s))) {
      var f = u.memoizedProps;
      if (((n = n.compare), (n = n !== null ? n : xl), n(f, a) && t.ref === e.ref))
        return Jn(t, e, s);
    }
    return ((e.flags |= 1), (t = qn(u, a)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function Im(t, e, n, a, s) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (xl(u, a) && t.ref === e.ref)
        if (((te = !1), (e.pendingProps = a = u), Ir(t, s))) (t.flags & 131072) !== 0 && (te = !0);
        else return ((e.lanes = t.lanes), Jn(t, e, s));
    }
    return Kr(t, e, n, a, s);
  }
  function ty(t, e, n, a) {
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
        return ey(t, e, u, n, a);
      }
      if ((n & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && ks(e, u !== null ? u.cachePool : null),
          u !== null ? am(e, u) : br(),
          im(e));
      else return ((a = e.lanes = 536870912), ey(t, e, u !== null ? u.baseLanes | n : n, n, a));
    } else
      u !== null
        ? (ks(e, u.cachePool), am(e, u), ha(), (e.memoizedState = null))
        : (t !== null && ks(e, null), br(), ha());
    return (ae(t, e, s, n), e.child);
  }
  function jl(t, e) {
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
  function ey(t, e, n, a, s) {
    var u = pr();
    return (
      (u = u === null ? null : { parent: $t._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: n, cachePool: u }),
      t !== null && ks(e, null),
      br(),
      im(e),
      t !== null && La(t, e, a, !0),
      (e.childLanes = s),
      null
    );
  }
  function fu(t, e) {
    return (
      (e = hu({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function ny(t, e, n) {
    return (
      Za(e, t.child, null, n),
      (t = fu(e, e.pendingProps)),
      (t.flags |= 2),
      Xe(e),
      (e.memoizedState = null),
      t
    );
  }
  function FS(t, e, n) {
    var a = e.pendingProps,
      s = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (yt) {
        if (a.mode === 'hidden')
          return (
            (t = fu(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            jl(null, t)
          );
        if (
          (Ar(e),
          (t = Yt)
            ? ((t = N0(t, nn)),
              (t = t !== null && t.data === '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: na !== null ? { id: xn, overflow: Tn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Ld(t)),
                (n.return = e),
                (e.child = n),
                (se = e),
                (Yt = null)))
            : (t = null),
          t === null)
        )
          throw ia(e);
        return ((e.lanes = 536870912), null);
      }
      return fu(e, a);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var f = u.dehydrated;
      if ((Ar(e), s))
        if (e.flags & 256) ((e.flags &= -257), (e = ny(t, e, n)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(r(558));
      else if ((te || La(t, e, n, !1), (s = (n & t.childLanes) !== 0), te || s)) {
        if (ca.current === null) {
          if (((a = Lt), a !== null && ((f = Gh(a, n)), f !== 0 && f !== u.retryLane)))
            throw ((u.retryLane = f), ja(t, f), Be(a, t, f), Zr);
          Ru();
        }
        e = ny(t, e, n);
      } else
        ((t = u.treeContext),
          (Yt = ln(f.nextSibling)),
          (se = e),
          (yt = !0),
          (aa = null),
          (nn = !1),
          t !== null && Gd(e, t),
          (e = fu(e, a)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = qn(t.child, { mode: a.mode, children: a.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function zi(t, e) {
    var n = e.ref;
    if (n === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != 'function' && typeof n != 'object') throw Error(r(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function Kr(t, e, n, a, s) {
    return (
      Ya(e),
      (n = Dr(t, e, n, a, void 0, s)),
      (a = Nr()),
      t !== null && !te
        ? (Or(t, e, s), Jn(t, e, s))
        : (yt && a && Xs(e), (e.flags |= 1), ae(t, e, n, s), e.child)
    );
  }
  function ay(t, e, n, a, s, u) {
    return (
      Ya(e),
      (e.updateQueue = null),
      (n = sm(e, a, n, s)),
      lm(t),
      (a = Nr()),
      t !== null && !te
        ? (Or(t, e, u), Jn(t, e, u))
        : (yt && a && Xs(e), (e.flags |= 1), ae(t, e, n, u), e.child)
    );
  }
  function iy(t, e, n, a, s) {
    if ((Ya(e), e.stateNode === null)) {
      var u = bi,
        f = n.contextType;
      (typeof f == 'object' && f !== null && (u = de(f)),
        (u = new n(a, u)),
        (e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = Xr),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = a),
        (u.state = e.memoizedState),
        (u.refs = {}),
        vr(e),
        (f = n.contextType),
        (u.context = typeof f == 'object' && f !== null ? de(f) : bi),
        (u.state = e.memoizedState),
        (f = n.getDerivedStateFromProps),
        typeof f == 'function' && (Gr(e, n, f, a), (u.state = e.memoizedState)),
        typeof n.getDerivedStateFromProps == 'function' ||
          typeof u.getSnapshotBeforeUpdate == 'function' ||
          (typeof u.UNSAFE_componentWillMount != 'function' &&
            typeof u.componentWillMount != 'function') ||
          ((f = u.state),
          typeof u.componentWillMount == 'function' && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == 'function' && u.UNSAFE_componentWillMount(),
          f !== u.state && Xr.enqueueReplaceState(u, u.state, null),
          wl(e, a, u, s),
          Ol(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == 'function' && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      u = e.stateNode;
      var p = e.memoizedProps,
        T = Ja(n, p);
      u.props = T;
      var D = u.context,
        z = n.contextType;
      ((f = bi), typeof z == 'object' && z !== null && (f = de(z)));
      var B = n.getDerivedStateFromProps;
      ((z = typeof B == 'function' || typeof u.getSnapshotBeforeUpdate == 'function'),
        (p = e.pendingProps !== p),
        z ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((p || D !== f) && Qm(e, u, a, f)),
        (ua = !1));
      var C = e.memoizedState;
      ((u.state = C),
        wl(e, a, u, s),
        Ol(),
        (D = e.memoizedState),
        p || C !== D || ua
          ? (typeof B == 'function' && (Gr(e, n, B, a), (D = e.memoizedState)),
            (T = ua || Xm(e, n, T, a, C, D, f))
              ? (z ||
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
        Sr(t, e),
        (f = e.memoizedProps),
        (z = Ja(n, f)),
        (u.props = z),
        (B = e.pendingProps),
        (C = u.context),
        (D = n.contextType),
        (T = bi),
        typeof D == 'object' && D !== null && (T = de(D)),
        (p = n.getDerivedStateFromProps),
        (D = typeof p == 'function' || typeof u.getSnapshotBeforeUpdate == 'function') ||
          (typeof u.UNSAFE_componentWillReceiveProps != 'function' &&
            typeof u.componentWillReceiveProps != 'function') ||
          ((f !== B || C !== T) && Qm(e, u, a, T)),
        (ua = !1),
        (C = e.memoizedState),
        (u.state = C),
        wl(e, a, u, s),
        Ol());
      var R = e.memoizedState;
      f !== B || C !== R || ua || (t !== null && t.dependencies !== null && Ks(t.dependencies))
        ? (typeof p == 'function' && (Gr(e, n, p, a), (R = e.memoizedState)),
          (z =
            ua ||
            Xm(e, n, z, a, C, R, T) ||
            (t !== null && t.dependencies !== null && Ks(t.dependencies)))
            ? (D ||
                (typeof u.UNSAFE_componentWillUpdate != 'function' &&
                  typeof u.componentWillUpdate != 'function') ||
                (typeof u.componentWillUpdate == 'function' && u.componentWillUpdate(a, R, T),
                typeof u.UNSAFE_componentWillUpdate == 'function' &&
                  u.UNSAFE_componentWillUpdate(a, R, T)),
              typeof u.componentDidUpdate == 'function' && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == 'function' && (e.flags |= 1024))
            : (typeof u.componentDidUpdate != 'function' ||
                (f === t.memoizedProps && C === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != 'function' ||
                (f === t.memoizedProps && C === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = R)),
          (u.props = a),
          (u.state = R),
          (u.context = T),
          (a = z))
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
      zi(t, e),
      (a = (e.flags & 128) !== 0),
      u || a
        ? ((u = e.stateNode),
          (n = a && typeof n.getDerivedStateFromError != 'function' ? null : u.render()),
          (e.flags |= 1),
          t !== null && a
            ? ((e.child = Za(e, t.child, null, s)), (e.child = Za(e, null, n, s)))
            : ae(t, e, n, s),
          (e.memoizedState = u.state),
          (t = e.child))
        : (t = Jn(t, e, s)),
      t
    );
  }
  function ly(t, e, n, a) {
    return (Ba(), (e.flags |= 256), ae(t, e, n, a), e.child);
  }
  var Jr = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function kr(t) {
    return { baseLanes: t, cachePool: kd() };
  }
  function Pr(t, e, n) {
    return ((t = t !== null ? t.childLanes & ~n : 0), e && (t |= Ke), t);
  }
  function sy(t, e, n) {
    var a = e.pendingProps,
      s = !1,
      u = (e.flags & 128) !== 0,
      f;
    if (
      ((f = u) || (f = t !== null && t.memoizedState === null ? !1 : (ye.current & 2) !== 0),
      f && ((s = !0), (e.flags &= -129)),
      (f = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (yt) {
        if (
          (s ? fa(e) : ha(),
          (t = Yt)
            ? ((t = N0(t, nn)),
              (t = t !== null && t.data !== '&' ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: na !== null ? { id: xn, overflow: Tn } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (n = Ld(t)),
                (n.return = e),
                (e.child = n),
                (se = e),
                (Yt = null)))
            : (t = null),
          t === null)
        )
          throw ia(e);
        return (kc(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = a.children),
        (a = a.fallback),
        s
          ? (ha(),
            (s = e.mode),
            (u = hu({ mode: 'hidden', children: u }, s)),
            (a = Ua(a, s, n, null)),
            (u.return = e),
            (a.return = e),
            (u.sibling = a),
            (e.child = u),
            (a = e.child),
            (a.memoizedState = kr(n)),
            (a.childLanes = Pr(t, f, n)),
            (e.memoizedState = Jr),
            jl(null, a))
          : (fa(e), Fr(e, u))
      );
    }
    var p = t.memoizedState;
    if (p !== null) {
      var T = p.dehydrated;
      if (T !== null) return WS(t, e, u, f, a, T, p, n);
    }
    return s
      ? (ha(),
        (s = a.fallback),
        (u = e.mode),
        (p = t.child),
        (T = p.sibling),
        (a = qn(p, { mode: 'hidden', children: a.children })),
        (a.subtreeFlags = p.subtreeFlags & 1206910976),
        T !== null ? (s = qn(T, s)) : ((s = Ua(s, u, n, null)), (s.flags |= 2)),
        (s.return = e),
        (a.return = e),
        (a.sibling = s),
        (e.child = a),
        jl(null, a),
        (a = e.child),
        (s = t.child.memoizedState),
        s === null
          ? (s = kr(n))
          : ((u = s.cachePool),
            u !== null
              ? ((p = $t._currentValue), (u = u.parent !== p ? { parent: p, pool: p } : u))
              : (u = kd()),
            (s = { baseLanes: s.baseLanes | n, cachePool: u })),
        (a.memoizedState = s),
        (a.childLanes = Pr(t, f, n)),
        (e.memoizedState = Jr),
        jl(t.child, a))
      : (fa(e),
        (n = t.child),
        (t = n.sibling),
        (n = qn(n, { mode: 'visible', children: a.children })),
        (n.return = e),
        (n.sibling = null),
        t !== null &&
          ((f = e.deletions), f === null ? ((e.deletions = [t]), (e.flags |= 16)) : f.push(t)),
        (e.child = n),
        (e.memoizedState = null),
        n);
  }
  function Fr(t, e) {
    return ((e = hu({ mode: 'visible', children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function hu(t, e) {
    return ((t = _e(22, t, null, e)), (t.lanes = 0), t);
  }
  function du(t, e, n) {
    return (
      Za(e, t.child, null, n),
      (t = Fr(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function WS(t, e, n, a, s, u, f, p) {
    if (n)
      return e.flags & 256
        ? (fa(e), (e.flags &= -257), du(t, e, p))
        : e.memoizedState !== null
          ? (ha(), (e.child = t.child), (e.flags |= 128), null)
          : (ha(),
            (u = s.fallback),
            (f = e.mode),
            (s = hu({ mode: 'visible', children: s.children }, f)),
            (u = Ua(u, f, p, null)),
            (u.flags |= 2),
            (s.return = e),
            (u.return = e),
            (s.sibling = u),
            (e.child = s),
            Za(e, t.child, null, p),
            (s = e.child),
            (s.memoizedState = kr(p)),
            (s.childLanes = Pr(t, a, p)),
            (e.memoizedState = Jr),
            jl(null, s));
    if ((fa(e), kc(u))) {
      if (((a = u.nextSibling && u.nextSibling.dataset), a)) var T = a.dgst;
      return (
        (a = T),
        a !== '' &&
          ((s = Error(r(419))),
          (s.stack = ''),
          (s.digest = a),
          El({ value: s, source: null, stack: null })),
        du(t, e, p)
      );
    }
    if ((te || La(t, e, p, !1), (a = (p & t.childLanes) !== 0), te || a)) {
      if (ca.current !== null) return du(t, e, p);
      if (((a = Lt), a !== null && ((s = Gh(a, p)), s !== 0 && s !== f.retryLane)))
        throw ((f.retryLane = s), ja(t, s), Be(a, t, s), Zr);
      return (Jc(u) || Ru(), du(t, e, p));
    }
    return Jc(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = f.treeContext),
        (Yt = ln(u.nextSibling)),
        (se = e),
        (yt = !0),
        (aa = null),
        (nn = !1),
        t !== null && Gd(e, t),
        (e = Fr(e, s.children)),
        (e.flags |= 134221824),
        e);
  }
  function uy(t, e, n) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), Zs(t.return, e, n));
  }
  function oy(t) {
    for (var e = null; t !== null;) {
      var n = t.alternate;
      (n !== null && tu(n) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function mu(t, e, n, a, s, u) {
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
  function Wr(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var n = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = n));
    }
  }
  function $r(t, e, n) {
    var a = e.pendingProps,
      s = a.revealOrder,
      u = a.tail;
    a = a.children;
    var f = ye.current;
    if (e.flags & 128) return (Rl(e, f), null);
    var p = (f & 2) !== 0;
    if (
      (p ? ((f = (f & 1) | 2), (e.flags |= 128)) : (f &= 1),
      Rl(e, f),
      s === 'backwards' && t !== null ? (Wr(t), ae(t, e, a, n), Wr(t)) : ae(t, e, a, n),
      (a = yt ? bl : 0),
      !p && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && uy(t, n, e);
        else if (t.tag === 19) uy(t, n, e);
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
        ((n = oy(e.child)),
          n === null
            ? ((s = e.child), (e.child = null))
            : ((s = n.sibling), (n.sibling = null), Wr(e)),
          mu(e, !0, s, null, u, a));
        break;
      case 'unstable_legacy-backwards':
        for (n = null, s = e.child, e.child = null; s !== null;) {
          if (((t = s.alternate), t !== null && tu(t) === null)) {
            e.child = s;
            break;
          }
          ((t = s.sibling), (s.sibling = n), (n = s), (s = t));
        }
        mu(e, !0, n, null, u, a);
        break;
      case 'together':
        mu(e, !1, null, null, void 0, a);
        break;
      case 'independent':
        e.memoizedState = null;
        break;
      default:
        ((n = oy(e.child)),
          n === null ? ((s = e.child), (e.child = null)) : ((s = n.sibling), (n.sibling = null)),
          mu(e, !1, s, n, u, a));
    }
    return e.child;
  }
  function ry(t, e, n) {
    var a = e.pendingProps;
    return (la(e, e.type, a.value), ae(t, e, a.children, n), e.child);
  }
  function Jn(t, e, n) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (pa |= e.lanes), (n & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((La(t, e, n, !1), (n & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(r(153));
    if (e.child !== null) {
      for (t = e.child, n = qn(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null;)
        ((t = t.sibling), (n = n.sibling = qn(t, t.pendingProps)), (n.return = e));
      n.sibling = null;
    }
    return e.child;
  }
  function Ir(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && Ks(t)));
  }
  function $S(t, e, n) {
    switch (e.tag) {
      case 3:
        (rn(e, e.stateNode.containerInfo), la(e, $t, t.memoizedState.cache), Ba());
        break;
      case 27:
      case 5:
        oi(e);
        break;
      case 4:
        rn(e, e.stateNode.containerInfo);
        break;
      case 10:
        la(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), Ar(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (fa(e), (e.flags |= 128), null);
          a = La(t, e, n, !1);
          var s = e.child.childLanes;
          return a || (n & s) !== 0
            ? sy(t, e, n)
            : (fa(e), (t = Jn(t, e, n)), t !== null ? t.sibling : null);
        }
        fa(e);
        break;
      case 19:
        if (e.flags & 128) return $r(t, e, n);
        if (
          ((s = (t.flags & 128) !== 0),
          (a = (n & e.childLanes) !== 0),
          a || (La(t, e, n, !1), (a = (n & e.childLanes) !== 0)),
          s)
        ) {
          if (a) return $r(t, e, n);
          e.flags |= 128;
        }
        if (
          ((s = e.memoizedState),
          s !== null && ((s.rendering = null), (s.tail = null), (s.lastEffect = null)),
          Rl(e, ye.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), ty(t, e, n, e.pendingProps));
      case 24:
        la(e, $t, t.memoizedState.cache);
    }
    return Jn(t, e, n);
  }
  function cy(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) te = !0;
      else {
        if (!Ir(t, n) && (e.flags & 128) === 0) return ((te = !1), $S(t, e, n));
        te = (t.flags & 131072) !== 0;
      }
    else ((te = !1), yt && (e.flags & 1048576) !== 0 && qd(e, bl, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = Xa(e.elementType)), (e.type = t), typeof t == 'function'))
            sr(t)
              ? ((a = Ja(t, a)), (e.tag = 1), (e = iy(null, e, t, a, n)))
              : ((e.tag = 0), (e = Kr(null, e, t, a, n)));
          else {
            if (t != null) {
              var s = t.$$typeof;
              if (s === Z) {
                ((e.tag = 11), (e = Wm(null, e, t, a, n)));
                break t;
              } else if (s === ct) {
                ((e.tag = 14), (e = $m(null, e, t, a, n)));
                break t;
              } else if (s === gt) {
                ((e.tag = 10), (e.type = t), (e = ry(null, e, n)));
                break t;
              }
            }
            throw ((e = Et(t) || t), Error(r(306, e, '')));
          }
        }
        return e;
      case 0:
        return Kr(t, e, e.type, e.pendingProps, n);
      case 1:
        return ((a = e.type), (s = Ja(a, e.pendingProps)), iy(t, e, a, s, n));
      case 3:
        t: {
          if ((rn(e, e.stateNode.containerInfo), t === null)) throw Error(r(387));
          a = e.pendingProps;
          var u = e.memoizedState;
          ((s = u.element), Sr(t, e), wl(e, a, null, n));
          var f = e.memoizedState;
          if (
            ((a = f.cache),
            la(e, $t, a),
            a !== u.cache && dr(e, [$t], n, !0),
            Ol(),
            (a = f.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: a, isDehydrated: !1, cache: f.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = ly(t, e, a, n);
              break t;
            } else if (a !== s) {
              ((s = Ie(Error(r(424)), e)), El(s), (e = ly(t, e, a, n)));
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
                Yt = ln(t.firstChild),
                  se = e,
                  yt = !0,
                  aa = null,
                  nn = !0,
                  n = tm(e, null, a, n),
                  e.child = n;
                n;
              )
                ((n.flags = (n.flags & -3) | 134221824), (n = n.sibling));
            }
          else {
            if ((Ba(), a === s)) {
              e = Jn(t, e, n);
              break t;
            }
            ae(t, e, a, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          zi(t, e),
          t === null
            ? (n = j0(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = n)
              : yt || (e.stateNode = m0(e.type, e.pendingProps, Ht.current, e))
            : (e.memoizedState = j0(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          oi(e),
          t === null &&
            yt &&
            ((a = e.stateNode = R0(e.type, e.pendingProps, Ht.current)),
            (se = e),
            (nn = !0),
            (s = Yt),
            xa(e.type) ? ((Pc = s), (Yt = ln(a.firstChild))) : (Yt = s)),
          ae(t, e, e.pendingProps.children, n),
          zi(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            yt &&
            ((s = a = Yt) &&
              ((a = Kx(a, e.type, e.pendingProps, nn)),
              a !== null
                ? ((e.stateNode = a), (se = e), (Yt = ln(a.firstChild)), (nn = !1), (s = !0))
                : (s = !1)),
            s || ia(e)),
          oi(e),
          (s = e.type),
          (u = e.pendingProps),
          (f = t !== null ? t.memoizedProps : null),
          (a = u.children),
          Yc(s, u) ? (a = null) : f !== null && Yc(s, f) && (e.flags |= 32),
          e.memoizedState !== null && ((s = Dr(t, e, qS, null, null, n)), (Fi._currentValue = s)),
          zi(t, e),
          ae(t, e, a, n),
          e.child
        );
      case 6:
        return (
          t === null &&
            yt &&
            ((t = n = Yt) &&
              ((n = Jx(n, e.pendingProps, nn)),
              n !== null ? ((e.stateNode = n), (se = e), (Yt = null), (t = !0)) : (t = !1)),
            t || ia(e)),
          null
        );
      case 13:
        return sy(t, e, n);
      case 4:
        return (
          rn(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = Za(e, null, a, n)) : ae(t, e, a, n),
          e.child
        );
      case 11:
        return Wm(t, e, e.type, e.pendingProps, n);
      case 7:
        return ((a = e.pendingProps), zi(t, e), ae(t, e, a, n), e.child);
      case 8:
        return (ae(t, e, e.pendingProps.children, n), e.child);
      case 12:
        return (ae(t, e, e.pendingProps.children, n), e.child);
      case 10:
        return ry(t, e, n);
      case 9:
        return (
          (s = e.type._context),
          (a = e.pendingProps.children),
          Ya(e),
          (s = de(s)),
          (a = a(s)),
          (e.flags |= 1),
          ae(t, e, a, n),
          e.child
        );
      case 14:
        return $m(t, e, e.type, e.pendingProps, n);
      case 15:
        return Im(t, e, e.type, e.pendingProps, n);
      case 19:
        return $r(t, e, n);
      case 31:
        return FS(t, e, n);
      case 22:
        return ty(t, e, n, e.pendingProps);
      case 24:
        return (
          Ya(e),
          (a = de($t)),
          t === null
            ? ((s = pr()),
              s === null &&
                ((s = Lt),
                (u = mr()),
                (s.pooledCache = u),
                u.refCount++,
                u !== null && (s.pooledCacheLanes |= n),
                (s = u)),
              (e.memoizedState = { parent: a, cache: s }),
              vr(e),
              la(e, $t, s))
            : ((t.lanes & n) !== 0 && (Sr(t, e), wl(e, null, null, n), Ol()),
              (s = t.memoizedState),
              (u = e.memoizedState),
              s.parent !== a
                ? ((s = { parent: a, cache: a }),
                  (e.memoizedState = s),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = s),
                  la(e, $t, a))
                : ((a = u.cache), la(e, $t, a), a !== s.cache && dr(e, [$t], n, !0))),
          ae(t, e, e.pendingProps.children, n),
          e.child
        );
      case 30:
        return (
          e.stateNode === null &&
            (e.stateNode = { autoName: null, paired: null, clones: null, ref: null }),
          (a = e.pendingProps),
          a.name != null && a.name !== 'auto'
            ? (e.flags |= t === null ? 18882560 : 18874368)
            : yt && Xs(e),
          t !== null && t.memoizedProps.name !== a.name ? (e.flags |= 4194816) : zi(t, e),
          ae(t, e, a.children, n),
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
  function tc(t, e, n, a, s) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u = n === null ? L0(e, a) : L0(e, a) && (a.src !== n.src || a.srcSet !== n.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (s & 335544128) === s))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (Zy()) t.flags |= 8192;
        else throw ((Qa = Fs), gr);
    } else t.flags &= -16777217;
  }
  function fy(t, e) {
    if (e.type !== 'stylesheet' || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !Y0(e)))
      if (Zy()) t.flags |= 8192;
      else throw ((Qa = Fs), gr);
  }
  function yu(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? Lh() : 536870912), (t.lanes |= e), (Bi |= e)));
  }
  function Ul(t, e) {
    if (!yt)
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
  function IS(t, e, n) {
    var a = e.pendingProps;
    switch ((rr(e), e.tag)) {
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
          Qn($t),
          jn(),
          n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
          (t === null || t.child === null) &&
            (Ci(e)
              ? kn(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), fr())),
          qt(e),
          null
        );
      case 26:
        var s = e.type,
          u = e.memoizedState;
        return (
          t === null
            ? (kn(e), u !== null ? (qt(e), fy(e, u)) : (qt(e), tc(e, s, null, a, n)))
            : u
              ? u !== t.memoizedState
                ? (kn(e), qt(e), fy(e, u))
                : (qt(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== a && kn(e), qt(e), tc(e, s, t, a, n)),
          null
        );
      case 27:
        if ((ul(e), (n = Ht.current), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && kn(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (qt(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = q.current), Ci(e) ? Xd(e) : ((t = R0(s, a, n)), (e.stateNode = t), kn(e)));
        }
        return (qt(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((ul(e), (s = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && kn(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(r(166));
            return (qt(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = q.current), Ci(e))) Xd(e);
          else {
            var f = Jl(Ht.current);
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
            ((u[he] = e), (u[ze] = a));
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
            t: switch ((ge(u, s, a), s)) {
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
          qt(e),
          (e.subtreeFlags &= -33554433),
          tc(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, n),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && kn(e);
        else {
          if (typeof a != 'string' && e.stateNode === null) throw Error(r(166));
          if (((t = Ht.current), Ci(e))) {
            if (((t = e.stateNode), (n = e.memoizedProps), (a = null), (s = se), s !== null))
              switch (s.tag) {
                case 27:
                case 5:
                  a = s.memoizedProps;
              }
            ((t[he] = e),
              (t = !!(
                t.nodeValue === n ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                c0(t.nodeValue, n)
              )),
              t || ia(e, !0));
          } else ((t = Jl(t).createTextNode(a)), (t[he] = e), (e.stateNode = t));
        }
        return (qt(e), null);
      case 31:
        if (((n = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = Ci(e)), n !== null)) {
            if (t === null) {
              if (!a) throw Error(r(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(r(557));
              t[he] = e;
            } else (Ba(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (qt(e), (t = !1));
          } else
            ((n = fr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (t = !0));
          if (!t) return e.flags & 256 ? (Xe(e), e) : (Xe(e), null);
          if ((e.flags & 128) !== 0) throw Error(r(558));
        }
        return (qt(e), null);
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
              s[he] = e;
            } else (Ba(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (qt(e), (s = !1));
          } else
            ((s = fr()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = s),
              (s = !0));
          if (!s) return e.flags & 256 ? (Xe(e), e) : (Xe(e), null);
        }
        return (
          Xe(e),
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
              yu(e, e.updateQueue),
              qt(e),
              null)
        );
      case 4:
        return (
          jn(),
          t === null && jc(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          qt(e),
          null
        );
      case 10:
        return (Qn(e.type), qt(e), null);
      case 19:
        if ((Cr(e), (a = e.memoizedState), a === null)) return (qt(e), null);
        if (((s = (e.flags & 128) !== 0), (u = a.rendering), u === null))
          if (s) Ul(a, !1);
          else {
            if (Kt !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = tu(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      Ul(a, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      yu(e, t),
                      e.subtreeFlags = 0,
                      t = n,
                      n = e.child;
                    n !== null;
                  )
                    (Hd(n, t), (n = n.sibling));
                  return (Rl(e, (ye.current & 1) | 2), yt && Gn(e, a.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            a.tail !== null &&
              He() > Du &&
              ((e.flags |= 128), (s = !0), Ul(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!s)
            if (((t = tu(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (s = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                yu(e, t),
                Ul(a, !0),
                a.tail === null &&
                  a.tailMode !== 'collapsed' &&
                  a.tailMode !== 'visible' &&
                  !u.alternate &&
                  !yt)
              )
                return (qt(e), null);
            } else
              2 * He() - a.renderingStartTime > Du &&
                n !== 536870912 &&
                ((e.flags |= 128), (s = !0), Ul(a, !1), (e.lanes = 4194304));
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
            (a.renderingStartTime = He()),
            (t.sibling = null),
            (u = ye.current),
            (u = s ? (u & 1) | 2 : u & 1),
            a.tailMode === 'visible' || a.tailMode === 'collapsed' || !n || yt
              ? Rl(e, u)
              : ((n = u), Rt(me, e), Rt(ye, n), xe === null && (xe = e)),
            yt && Gn(e, a.treeForkCount),
            t
          );
        }
        return (qt(e), null);
      case 22:
      case 23:
        return (
          Xe(e),
          Er(),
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
          n !== null && yu(e, n.retryQueue),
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
          t !== null && Pt(Ga),
          null
        );
      case 24:
        return (
          (n = null),
          t !== null && (n = t.memoizedState.cache),
          e.memoizedState.cache !== n && (e.flags |= 2048),
          Qn($t),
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
  function tx(t, e) {
    switch ((rr(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          Qn($t),
          jn(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (ul(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((Xe(e), e.alternate === null)) throw Error(r(340));
          Ba();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((Xe(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(r(340));
          Ba();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (
          Cr(e),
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
        return (jn(), null);
      case 10:
        return (Qn(e.type), null);
      case 22:
      case 23:
        return (
          Xe(e),
          Er(),
          t !== null && Pt(Ga),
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
  function hy(t, e) {
    switch ((rr(e), e.tag)) {
      case 3:
        (Qn($t), jn());
        break;
      case 26:
      case 27:
      case 5:
        ul(e);
        break;
      case 4:
        jn();
        break;
      case 31:
        e.memoizedState !== null && Xe(e);
        break;
      case 13:
        Xe(e);
        break;
      case 19:
        Cr(e);
        break;
      case 10:
        Qn(e.type);
        break;
      case 22:
      case 23:
        (Xe(e), Er(), t !== null && Pt(Ga));
        break;
      case 24:
        Qn($t);
    }
  }
  function Bl(t, e) {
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
    } catch (p) {
      _t(e, e.return, p);
    }
  }
  function da(t, e, n) {
    try {
      var a = e.updateQueue,
        s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var u = s.next;
        a = u;
        do {
          if ((a.tag & t) === t) {
            var f = a.inst,
              p = f.destroy;
            if (p !== void 0) {
              ((f.destroy = void 0), (s = e));
              var T = n,
                D = p;
              try {
                D();
              } catch (z) {
                _t(s, T, z);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (z) {
      _t(e, e.return, z);
    }
  }
  function dy(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        nm(e, n);
      } catch (a) {
        _t(t, t.return, a);
      }
    }
  }
  function my(t, e, n) {
    ((n.props = Ja(t.type, t.memoizedProps)), (n.state = t.memoizedState));
    try {
      n.componentWillUnmount();
    } catch (a) {
      _t(t, e, a);
    }
  }
  function bn(t, e) {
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
            ((s.ref === null || s.ref.name !== u) && (s.ref = T0(u)), (a = s.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var f = new ke(t);
              (y(t.child, !1, Qx, f, void 0, void 0), (t.stateNode = f));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof n == 'function' ? (t.refCleanup = n(a)) : (n.current = a);
      }
    } catch (p) {
      _t(t, e, p);
    }
  }
  function pe(t, e) {
    var n = t.ref,
      a = t.refCleanup;
    if (n !== null)
      if (typeof a == 'function')
        try {
          a();
        } catch (s) {
          _t(t, e, s);
        } finally {
          ((t.refCleanup = null), (t = t.alternate), t != null && (t.refCleanup = null));
        }
      else if (typeof n == 'function')
        try {
          n(null);
        } catch (s) {
          _t(t, e, s);
        }
      else n.current = null;
  }
  function pu(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++) D0(t.stateNode, e[n]);
  }
  function yy(t) {
    for (var e = t.return; e !== null && (nc(e) && D0(t.stateNode, e.stateNode), !ec(e));)
      e = e.return;
  }
  function Hl(t) {
    for (var e = t.return; e !== null && (nc(e) && Zx(t.stateNode, e.stateNode), !ec(e));)
      e = e.return;
  }
  function ec(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function nc(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function ac(t) {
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
      _t(t, t.return, s);
    }
  }
  function ic(t, e, n) {
    try {
      var a = t.stateNode;
      (Mx(a, t.type, n, e), (a[ze] = e));
    } catch (s) {
      _t(t, t.return, s);
    }
  }
  function py(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && xa(t.type)) || t.tag === 4
    );
  }
  function lc(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || py(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && xa(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function sc(t, e, n, a) {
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
            n != null || e.onclick !== null || (e.onclick = Sn)),
        pu(t, a),
        (Nt = !0));
    else if (
      s !== 4 &&
      (s === 27 && (pu(t, a), (a = null), xa(t.type) && ((n = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (sc(t, e, n, a), t = t.sibling; t !== null;) (sc(t, e, n, a), (t = t.sibling));
  }
  function gu(t, e, n, a) {
    var s = t.tag;
    if (s === 5 || s === 6)
      ((s = t.stateNode), e ? n.insertBefore(s, e) : n.appendChild(s), pu(t, a), (Nt = !0));
    else if (
      s !== 4 &&
      (s === 27 && (pu(t, a), (a = null), xa(t.type) && (n = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (gu(t, e, n, a), t = t.sibling; t !== null;) (gu(t, e, n, a), (t = t.sibling));
  }
  function gy(t) {
    var e = t.stateNode,
      n = t.memoizedProps;
    try {
      for (var a = t.type, s = e.attributes; s.length;) e.removeAttributeNode(s[0]);
      (ge(e, a, n), (e[he] = t), (e[ze] = n));
    } catch (u) {
      _t(t, t.return, u);
    }
  }
  var vu = !1,
    Qe = null;
  function vy(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (vu = !0);
  }
  var En = null;
  function Sy() {
    var t = En;
    return ((En = null), t);
  }
  var Ve = 0;
  function _i(t, e, n, a, s) {
    return ((Ve = 0), xy(t.child, e, n, a, s));
  }
  function xy(t, e, n, a, s) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var f = t.stateNode;
        if (a !== null) {
          var p = Xc(f);
          (a.push(p), p.view && (u = !0));
        } else u || (Xc(f).view && (u = !0));
        ((vu = !0), S0(f, Ve === 0 ? e : e + '_' + Ve, n), Ve++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && s) || (xy(t.child, e, n, a, s) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function An(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? x0(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) && ((t.tag === 30 && e) || An(t.child, e)),
        (t = t.sibling));
  }
  function Su(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (Su(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === 'auto') throw Error(r(544));
          var n = e.name;
          ((e = Yn(e.default, e.share)),
            e !== 'none' && (_i(t, n, e, null, !1) || An(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function uc(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode,
        a = t.memoizedProps,
        s = Ln(a, n),
        u = Yn(a.default, n.paired ? a.share : a.enter);
      u !== 'none'
        ? _i(t, s, u, null, !1)
          ? (Su(t), n.paired || e || qi(t, a.onEnter))
          : An(t.child, !1)
        : Su(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (uc(t, e), (t = t.sibling));
    else Su(t);
  }
  function oc(t) {
    if (Qe !== null && Qe.size !== 0) {
      var e = Qe;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null;) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var n = t.memoizedProps,
                a = n.name;
              if (a != null && a !== 'auto') {
                var s = e.get(a);
                if (s !== void 0) {
                  var u = Yn(n.default, n.share);
                  if (
                    (u !== 'none' &&
                      (_i(t, a, u, null, !1)
                        ? ((u = t.stateNode), (s.paired = u), (u.paired = s), qi(t, n.onShare))
                        : An(t.child, !1)),
                    e.delete(a),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            oc(t);
          }
          t = t.sibling;
        }
    }
  }
  function rc(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        n = Ln(e, t.stateNode),
        a = Qe !== null ? Qe.get(n) : void 0,
        s = Yn(e.default, a !== void 0 ? e.share : e.exit);
      (s !== 'none' &&
        (_i(t, n, s, null, !1)
          ? a !== void 0
            ? ((s = t.stateNode), (a.paired = s), (s.paired = a), Qe.delete(n), qi(t, e.onShare))
            : qi(t, e.onExit)
          : An(t.child, !1)),
        Qe !== null && oc(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (rc(t), (t = t.sibling));
    else Qe !== null && oc(t);
  }
  function Ty(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          n = Ln(e, t.stateNode);
        ((e = Yn(e.default, e.update)),
          (t.flags &= -5),
          e !== 'none' && _i(t, n, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && Ty(t);
      t = t.sibling;
    }
  }
  function cc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), An(t.child, !1));
          }
          cc(t);
        }
        t = t.sibling;
      }
  }
  function xu(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), An(t.child, !1), cc(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (xu(t), (t = t.sibling));
    else cc(t);
  }
  function by(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30 ? An(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && by(t),
        (t = t.sibling));
  }
  function fc(t, e, n, a, s, u, f) {
    for (var p = !1; e !== null;) {
      if (e.tag === 5) {
        var T = e.stateNode;
        if (u !== null && Ve < u.length) {
          var D = u[Ve],
            z = Xc(T);
          (D.view || z.view) && (p = !0);
          var B;
          if ((B = (t.flags & 4) === 0))
            if (z.clip) B = !0;
            else {
              B = D.rect;
              var C = z.rect;
              B = B.y !== C.y || B.x !== C.x || B.height !== C.height || B.width !== C.width;
            }
          (B && (t.flags |= 4),
            z.abs
              ? (z = !D.abs)
              : ((D = D.rect), (z = z.rect), (z = D.height !== z.height || D.width !== z.width)),
            z && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && S0(T, Ve === 0 ? n : n + '_' + Ve, s),
          (p && (t.flags & 4) !== 0) ||
            (En === null && (En = []), En.push(T, Ve === 0 ? a : a + '_' + Ve, e.memoizedProps)),
          Ve++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && f
            ? (t.flags |= e.flags & 32)
            : fc(t, e.child, n, a, s, u, f) && (p = !0));
      e = e.sibling;
    }
    return p;
  }
  function Ey(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var n = t.memoizedProps,
          a = t.stateNode,
          s = Ln(n, a),
          u = Yn(n.default, n.update),
          f;
        ((f = t.memoizedState), (t.memoizedState = null), (a = t));
        var p = t.child;
        ((Ve = 0), (s = fc(a, p, s, s, u, f, !1)), (t.flags & 4) !== 0 && s && qi(t, n.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && Ey(t);
      t = t.sibling;
    }
  }
  var ue = !1,
    wt = !1,
    Cn = !1,
    hc = !1,
    Ay = typeof WeakSet == 'function' ? WeakSet : Set,
    oe = null,
    Mn = !1,
    Ll = !1,
    Tu = !1,
    dc = !1;
  function ex(t, e, n) {
    if (((t = t.containerInfo), (Hc = Wi), (t = Nd(t)), Io(t))) {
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
            var p = 0,
              T = -1,
              D = -1,
              z = 0,
              B = 0,
              C = t,
              R = null;
            e: for (;;) {
              for (
                var J;
                C !== a || (u !== 0 && C.nodeType !== 3) || (T = p + u),
                  C !== f || (s !== 0 && C.nodeType !== 3) || (D = p + s),
                  C.nodeType === 3 && (p += C.nodeValue.length),
                  (J = C.firstChild) !== null;
              )
                ((R = C), (C = J));
              for (;;) {
                if (C === t) break e;
                if (
                  (R === a && ++z === u && (T = p),
                  R === f && ++B === s && (D = p),
                  (J = C.nextSibling) !== null)
                )
                  break;
                ((C = R), (R = C.parentNode));
              }
              C = J;
            }
            a = T === -1 || D === -1 ? null : { start: T, end: D };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      Lc = { focusedElem: t, selectionRange: a },
        Wi = !1,
        n = (n & 335544064) === n,
        oe = e,
        e = n ? 9270 : 1024;
      oe !== null;
    ) {
      if (((t = oe), n && ((a = t.deletions), a !== null)))
        for (u = 0; u < a.length; u++) n && rc(a[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (n && vy(t), bu(n));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && n && rc(a), bu(n));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (n && vy(t), bu(n));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (oe = a))
            : (n && Ty(t), bu(n)));
      }
    }
    Qe = null;
  }
  function bu(t) {
    for (; oe !== null;) {
      var e = oe,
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
              var f = Ja(e.type, s);
              ((n = u.getSnapshotBeforeUpdate(f, a)), (u.__reactInternalSnapshotBeforeUpdate = n));
            } catch (p) {
              _t(e, e.return, p);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (n = a.nodeType), n === 9)) Kc(a);
            else if (n === 1)
              switch (a.nodeName) {
                case 'HEAD':
                case 'HTML':
                case 'BODY':
                  Kc(a);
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
            (s = Yn(s.default, s.update)),
            s !== 'none' && _i(a, n, s, (a.memoizedState = []), !0));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(r(163));
      }
      if (((a = e.sibling), a !== null)) {
        ((a.return = e.return), (oe = a));
        break;
      }
      oe = e.return;
    }
  }
  function Cy(t, e, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        (Dn(t, n), a & 4 && Bl(5, n));
        break;
      case 1:
        if ((Dn(t, n), a & 4))
          if (((t = n.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (f) {
              _t(n, n.return, f);
            }
          else {
            var s = Ja(n.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(s, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (f) {
              _t(n, n.return, f);
            }
          }
        (a & 64 && dy(n), a & 512 && bn(n, n.return));
        break;
      case 3:
        if ((Dn(t, n), a & 64 && ((t = n.updateQueue), t !== null))) {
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
            nm(t, e);
          } catch (f) {
            _t(n, n.return, f);
          }
        }
        break;
      case 27:
        e === null && a & 4 && gy(n);
      case 26:
      case 5:
        (Dn(t, n), e === null && a & 4 && ac(n), a & 512 && bn(n, n.return));
        break;
      case 12:
        Dn(t, n);
        break;
      case 31:
        (Dn(t, n), a & 4 && Oy(t, n));
        break;
      case 13:
        (Dn(t, n),
          a & 4 && wy(t, n),
          a & 64 &&
            ((t = n.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((n = dx.bind(null, n)), kx(t, n)))));
        break;
      case 22:
        if (((a = n.memoizedState !== null || ue), !a)) {
          var u = (e !== null && e.memoizedState !== null) || wt;
          ((e = ue),
            (s = wt),
            (ue = a),
            (wt = u) && !s
              ? ((a = 2), (n.subtreeFlags & 8772) !== 0 && (a |= 1), dn(t, n, a))
              : Dn(t, n),
            (ue = e),
            (wt = s));
        }
        break;
      case 30:
        (Dn(t, n), a & 512 && bn(n, n.return));
        break;
      case 7:
        a & 512 && bn(n, n.return);
      default:
        Dn(t, n);
    }
  }
  function mc(t, e) {
    for (t = t.child; t !== null;) (My(t, e), (t = t.sibling));
  }
  function My(t, e) {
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
          _t(t, t.return, T);
        }
        yc(t, e);
        break;
      case 6:
        try {
          ((t.stateNode.nodeValue = e ? '' : t.memoizedProps), (Nt = !0));
        } catch (T) {
          _t(t, t.return, T);
        }
        break;
      case 18:
        try {
          var p = t.stateNode;
          e ? v0(p, !0) : v0(t.stateNode, !1);
        } catch (T) {
          _t(t, t.return, T);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && mc(t, e);
        break;
      default:
        mc(t, e);
    }
  }
  function yc(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var n = t,
            a = e;
          switch (n.tag) {
            case 4:
              My(n, a);
              break t;
            case 22:
              n.memoizedState === null && yc(n, a);
              break t;
            default:
              yc(n, a);
          }
        }
        t = t.sibling;
      }
  }
  function Dy(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), Dy(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && Ds(e)),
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
    je = !1;
  function fn(t, e, n) {
    for (n = n.child; n !== null;) (Ny(t, e, n), (n = n.sibling));
  }
  function Ny(t, e, n) {
    if (Le && typeof Le.onCommitFiberUnmount == 'function')
      try {
        Le.onCommitFiberUnmount(ol, n);
      } catch {}
    switch (n.tag) {
      case 26:
        (wt || pe(n, e),
          fn(t, e, n),
          n.memoizedState
            ? n.memoizedState.count--
            : n.stateNode && !wt && ((n = n.stateNode), n.parentNode.removeChild(n)));
        break;
      case 27:
        (wt || pe(n, e), Hl(n));
        var a = Gt,
          s = je;
        (xa(n.type) && ((Gt = n.stateNode), (je = !1)),
          fn(t, e, n),
          z0(n.stateNode, n.type, n.memoizedProps),
          (Gt = a),
          (je = s));
        break;
      case 5:
        (wt || pe(n, e), Hl(n));
      case 6:
        if (
          (n.tag === 6 && Hl(n),
          (a = Gt),
          (s = je),
          (Gt = null),
          fn(t, e, n),
          (Gt = a),
          (je = s),
          Gt !== null)
        )
          if (je)
            try {
              ((Gt.nodeType === 9
                ? Gt.body
                : Gt.nodeName === 'HTML'
                  ? Gt.ownerDocument.body
                  : Gt
              ).removeChild(n.stateNode),
                (Nt = !0));
            } catch (u) {
              _t(n, e, u);
            }
          else
            try {
              (Gt.removeChild(n.stateNode), (Nt = !0));
            } catch (u) {
              _t(n, e, u);
            }
        break;
      case 18:
        Gt !== null &&
          (je
            ? ((t = Gt),
              g0(
                t.nodeType === 9 ? t.body : t.nodeName === 'HTML' ? t.ownerDocument.body : t,
                n.stateNode
              ),
              $i(t))
            : g0(Gt, n.stateNode));
        break;
      case 4:
        ((a = Gt),
          (s = je),
          (Gt = n.stateNode.containerInfo),
          (je = !0),
          fn(t, e, n),
          (Gt = a),
          (je = s));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (da(2, n, e), wt || da(4, n, e), fn(t, e, n));
        break;
      case 1:
        (wt ||
          (pe(n, e), (a = n.stateNode), typeof a.componentWillUnmount == 'function' && my(n, e, a)),
          fn(t, e, n));
        break;
      case 21:
        fn(t, e, n);
        break;
      case 22:
        ((wt = (a = wt) || n.memoizedState !== null), fn(t, e, n), (wt = a));
        break;
      case 30:
        (pe(n, e), fn(t, e, n));
        break;
      case 7:
        (wt || pe(n, e), fn(t, e, n));
        break;
      default:
        fn(t, e, n);
    }
  }
  function Oy(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        $i(t);
      } catch (n) {
        _t(e, e.return, n);
      }
    }
  }
  function wy(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        $i(t);
      } catch (n) {
        _t(e, e.return, n);
      }
  }
  function nx(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new Ay()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new Ay()),
          e
        );
      default:
        throw Error(r(435, t.tag));
    }
  }
  function Eu(t, e) {
    var n = nx(t);
    e.forEach(function (a) {
      if (!n.has(a)) {
        n.add(a);
        var s = mx.bind(null, t, a);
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
          p = e,
          T = p;
        t: for (; T !== null;) {
          switch (T.tag) {
            case 27:
              if (xa(T.type)) {
                ((Gt = T.stateNode), (je = !1));
                break t;
              }
              break;
            case 5:
              ((Gt = T.stateNode), (je = !1));
              break t;
            case 3:
            case 4:
              ((Gt = T.stateNode.containerInfo), (je = !0));
              break t;
          }
          T = T.return;
        }
        if (Gt === null) throw Error(r(160));
        (Ny(f, p, u),
          (Gt = null),
          (je = !1),
          (f = u.alternate),
          f !== null && (f.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null;) (Ry(e, t, n), (e = e.sibling));
  }
  var hn = null;
  function Ry(t, e, n) {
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
        (Me(e, t, n), De(t), s & 4 && (da(3, t, t.return), Bl(3, t), da(5, t, t.return)));
        break;
      case 1:
        (Me(e, t, n),
          De(t),
          s & 512 && (wt || a === null || pe(a, a.return)),
          s & 64 &&
            ue &&
            ((t = t.updateQueue),
            t !== null &&
              ((e = t.callbacks),
              e !== null &&
                ((n = t.shared.hiddenCallbacks),
                (t.shared.hiddenCallbacks = n === null ? e : n.concat(e))))));
        break;
      case 26:
        if (((u = hn), Me(e, t, n), De(t), s & 512 && (wt || a === null || pe(a, a.return)), s & 4))
          if (((s = a !== null ? a.memoizedState : null), (n = t.memoizedState), a === null))
            if (n === null)
              if (t.stateNode === null)
                if (ue) t.stateNode = m0(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type), (n = t.memoizedProps), (s = u.ownerDocument || u));
                    e: switch (e) {
                      case 'title':
                        ((a = s.getElementsByTagName('title')[0]),
                          (!a ||
                            a[fl] ||
                            a[he] ||
                            a.namespaceURI === 'http://www.w3.org/2000/svg' ||
                            a.hasAttribute('itemprop')) &&
                            ((a = s.createElement(e)),
                            s.head.insertBefore(a, s.querySelector('head > title'))),
                          ge(a, e, n),
                          (a[he] = t),
                          le(a),
                          (e = a));
                        break t;
                      case 'link':
                        if ((u = H0('link', 'href', s).get(e + (n.href || '')))) {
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
                        ((a = s.createElement(e)), ge(a, e, n), s.head.appendChild(a));
                        break;
                      case 'meta':
                        if ((u = H0('meta', 'content', s).get(e + (n.content || '')))) {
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
                        ((a = s.createElement(e)), ge(a, e, n), s.head.appendChild(a));
                        break;
                      default:
                        throw Error(r(468, e));
                    }
                    ((a[he] = t), le(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else ue || Ic(u, t.type, t.stateNode);
            else t.stateNode = B0(u, n, t.memoizedProps);
          else
            s !== n
              ? (s === null
                  ? ((e = a.stateNode), e === null || wt || e.parentNode.removeChild(e))
                  : s.count--,
                n === null ? ue || Ic(u, t.type, t.stateNode) : B0(u, n, t.memoizedProps))
              : n === null && t.stateNode !== null && ic(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (Me(e, t, n),
          De(t),
          s & 512 && (wt || a === null || pe(a, a.return)),
          a !== null && s & 4 && ic(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((u = Cn),
          (Cn = !1),
          Me(e, t, n),
          (Cn = u),
          De(t),
          s & 512 && (wt || a === null || pe(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (yi(e, ''), (Nt = !0));
          } catch (z) {
            _t(t, t.return, z);
          }
        }
        (s & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), ic(t, e, a !== null ? a.memoizedProps : e)),
          s & 1024 && (hc = !0));
        break;
      case 6:
        if ((Me(e, t, n), De(t), s & 4)) {
          if (t.stateNode === null) throw Error(r(162));
          ((e = t.memoizedProps), (n = t.stateNode));
          try {
            ((n.nodeValue = e), (Nt = !0));
          } catch (z) {
            _t(t, t.return, z);
          }
        }
        break;
      case 3:
        if (
          ((Nt = !1),
          (Hu = null),
          (u = hn),
          (hn = kl(e.containerInfo)),
          Me(e, t, n),
          (hn = u),
          De(t),
          s & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            $i(e.containerInfo);
          } catch (z) {
            _t(t, t.return, z);
          }
        (hc && ((hc = !1), zy(t)), (Nt = !1));
        break;
      case 4:
        ((s = Cn),
          (Cn = ue),
          (a = $h()),
          (u = hn),
          (hn = kl(t.stateNode.containerInfo)),
          Me(e, t, n),
          De(t),
          (hn = u),
          Nt && Ll && (Tu = !0),
          (Nt = a),
          (Cn = s));
        break;
      case 12:
        (Me(e, t, n), De(t));
        break;
      case 31:
        (Me(e, t, n),
          De(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Eu(t, e))));
        break;
      case 13:
        (Me(e, t, n),
          De(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (Mu = He()),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Eu(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null), (f = a !== null && a.memoizedState !== null));
        var p = ue,
          T = wt,
          D = Cn;
        ((ue = p || u),
          (Cn = D || u),
          (wt = T || f),
          Me(e, t, n),
          (wt = T),
          (Cn = D),
          (ue = p),
          De(t),
          s & 8192 &&
            ((e = t.stateNode),
            (e._visibility = u ? e._visibility & -2 : e._visibility | 1),
            !u ||
              a === null ||
              f ||
              ue ||
              wt ||
              ((e = f || wt),
              (n = ue),
              (a = wt),
              (ue = u || ue),
              (wt = e),
              ma(t, 2),
              (ue = n),
              (wt = a)),
            (!u && Cn) || mc(t, u)),
          s & 4 &&
            ((e = t.updateQueue),
            e !== null && ((n = e.retryQueue), n !== null && ((e.retryQueue = null), Eu(t, n)))));
        break;
      case 19:
        (Me(e, t, n),
          De(t),
          s & 4 && ((e = t.updateQueue), e !== null && ((t.updateQueue = null), Eu(t, e))));
        break;
      case 30:
        (s & 512 && (wt || a === null || pe(a, a.return)),
          (s = $h()),
          (u = Ll),
          (f = (n & 335544064) === n),
          (p = t.memoizedProps),
          (Ll = f && Yn(p.default, p.update) !== 'none'),
          Me(e, t, n),
          De(t),
          f && a !== null && Nt && (t.flags |= 4),
          (Ll = u),
          (Nt = s));
        break;
      case 21:
        break;
      case 7:
        (s & 512 && (wt || a === null || pe(a, a.return)),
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
          if (py(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var s = t.return; s !== null;) {
          if (nc(s)) {
            var u = s.stateNode;
            a === null ? (a = [u]) : a.push(u);
          }
          if (ec(s)) break;
          s = s.return;
        }
        var f = a;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var p = n.stateNode,
              T = lc(t);
            gu(t, T, p, f);
            break;
          case 5:
            var D = n.stateNode;
            n.flags & 32 && (yi(D, ''), (n.flags &= -33));
            var z = lc(t);
            gu(t, z, D, f);
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo,
              C = lc(t);
            sc(t, C, B, f);
            break;
          default:
            throw Error(r(161));
        }
      } catch (R) {
        _t(t, t.return, R);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function zy(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (zy(e),
          e.tag === 5 && e.flags & 1024 && ((e = e.stateNode), (Wi = !0), e.reset(), (Wi = !1)),
          (t = t.sibling));
      }
  }
  function Vi(t, e) {
    if (e.subtreeFlags & 9270) for (e = e.child; e !== null;) (_y(e, t), (e = e.sibling));
    else Ey(e);
  }
  function _y(t, e) {
    var n = t.alternate;
    if (n === null) uc(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((dc = Mn = !1), Sy(), Vi(e, t), !Mn && !Tu)) {
            if (((t = En), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                n = t[a];
                var s = t[a + 1];
                (x0(n, t[a + 2]),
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
              (dc = !0));
          }
          En = null;
          break;
        case 5:
          Vi(e, t);
          break;
        case 4:
          ((a = Mn), (Mn = !1), Vi(e, t), Mn && (Tu = !0), (Mn = a));
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? uc(t, !1) : Vi(e, t));
          break;
        case 30:
          ((a = Mn), (s = Sy()), (Mn = !1), Vi(e, t), Mn && (t.flags |= 4));
          var u = t.memoizedProps,
            f = t.stateNode;
          ((e = Ln(u, f)), (f = Ln(n.memoizedProps, f)));
          var p = Yn(u.default, u.update);
          (p === 'none'
            ? (e = !1)
            : ((u = n.memoizedState),
              (n.memoizedState = null),
              (n = t.child),
              (Ve = 0),
              (e = fc(t, n, e, f, p, u, !0)),
              Ve !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (qi(t, t.memoizedProps.onUpdate), (En = s))
              : s !== null && (s.push.apply(s, En), (En = s)),
            (Mn = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          Vi(e, t);
      }
  }
  function Dn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (Cy(t, e.alternate, e), (e = e.sibling));
  }
  function ma(t, e) {
    for (t = t.child; t !== null;) {
      var n = t,
        a = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (da(4, n, n.return), ma(n, a));
          break;
        case 1:
          pe(n, n.return);
          var s = n.stateNode;
          (typeof s.componentWillUnmount == 'function' && my(n, n.return, s), ma(n, a));
          break;
        case 27:
          (a & 2) !== 0 && z0(n.stateNode, n.type, n.memoizedProps);
        case 5:
          (pe(n, n.return), (n.tag !== 5 && n.tag !== 27) || Hl(n), ma(n, a));
          break;
        case 6:
          Hl(n);
          break;
        case 26:
          (pe(n, n.return),
            (s = n.stateNode),
            n.memoizedState !== null || s === null || wt || s.parentNode.removeChild(s),
            ma(n, a));
          break;
        case 22:
          n.memoizedState === null && ma(n, a);
          break;
        case 30:
          (pe(n, n.return), ma(n, a));
          break;
        case 7:
          pe(n, n.return);
        default:
          ma(n, a);
      }
      t = t.sibling;
    }
  }
  function dn(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null;) {
      var a = e.alternate,
        s = t,
        u = e,
        f = u.flags,
        p = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          (dn(s, u, n), Bl(4, u));
          break;
        case 1:
          if ((dn(s, u, n), (a = u), (s = a.stateNode), typeof s.componentDidMount == 'function'))
            try {
              s.componentDidMount();
            } catch (z) {
              _t(a, a.return, z);
            }
          if (((a = u), (s = a.updateQueue), s !== null)) {
            var T = a.stateNode;
            try {
              var D = s.shared.hiddenCallbacks;
              if (D !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < D.length; s++) em(D[s], T);
            } catch (z) {
              _t(a, a.return, z);
            }
          }
          (p && f & 64 && dy(u), bn(u, u.return));
          break;
        case 27:
          (n & 2) !== 0 && gy(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || yy(u),
            dn(s, u, n),
            p && a === null && f & 4 && ac(u),
            bn(u, u.return));
          break;
        case 6:
          yy(u);
          break;
        case 26:
          ((T = u.stateNode),
            u.memoizedState !== null || T === null || ue || Ic(kl(T.ownerDocument), u.type, T),
            dn(s, u, n),
            p && a === null && f & 4 && ac(u),
            bn(u, u.return));
          break;
        case 12:
          dn(s, u, n);
          break;
        case 31:
          (dn(s, u, n), p && f & 4 && Oy(s, u));
          break;
        case 13:
          (dn(s, u, n), p && f & 4 && wy(s, u));
          break;
        case 22:
          (u.memoizedState === null && dn(s, u, n), bn(u, u.return));
          break;
        case 30:
          (dn(s, u, n), bn(u, u.return));
          break;
        case 7:
          bn(u, u.return);
        default:
          dn(s, u, n);
      }
      e = e.sibling;
    }
  }
  function pc(t, e) {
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
  function gc(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && Al(t)));
  }
  function an(t, e, n, a) {
    var s = (n & 335544064) === n;
    if (e.subtreeFlags & (s ? 10262 : 10256))
      for (e = e.child; e !== null;) (Vy(t, e, n, a), (e = e.sibling));
    else s && by(e);
  }
  function Vy(t, e, n, a) {
    var s = (n & 335544064) === n;
    s && e.alternate === null && e.return !== null && e.return.alternate !== null && xu(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (an(t, e, n, a), u & 2048 && Bl(9, e));
        break;
      case 1:
        an(t, e, n, a);
        break;
      case 3:
        (an(t, e, n, a),
          s &&
            dc &&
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
          (an(t, e, n, a), (u = e.stateNode));
          try {
            var f = e.memoizedProps,
              p = f.id,
              T = f.onPostCommit;
            typeof T == 'function' &&
              T(p, e.alternate === null ? 'mount' : 'update', u.passiveEffectDuration, -0);
          } catch (D) {
            _t(e, e.return, D);
          }
        } else an(t, e, n, a);
        break;
      case 31:
        an(t, e, n, a);
        break;
      case 13:
        an(t, e, n, a);
        break;
      case 23:
        break;
      case 22:
        ((f = e.stateNode),
          (p = e.alternate),
          e.memoizedState !== null
            ? (s && p !== null && p.memoizedState === null && xu(p),
              f._visibility & 2 ? an(t, e, n, a) : Yl(t, e))
            : (s && p !== null && p.memoizedState !== null && xu(e),
              f._visibility & 2
                ? an(t, e, n, a)
                : ((f._visibility |= 2), ji(t, e, n, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && pc(p, e));
        break;
      case 24:
        (an(t, e, n, a), u & 2048 && gc(e.alternate, e));
        break;
      case 30:
        (s && ((u = e.alternate), u !== null && (An(u.child, !0), An(e.child, !0))),
          an(t, e, n, a));
        break;
      default:
        an(t, e, n, a);
    }
  }
  function ji(t, e, n, a, s) {
    for (s = s && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null;) {
      var u = t,
        f = e,
        p = n,
        T = a,
        D = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          (ji(u, f, p, T, s), Bl(8, f));
          break;
        case 23:
          break;
        case 22:
          var z = f.stateNode;
          (f.memoizedState !== null
            ? z._visibility & 2
              ? ji(u, f, p, T, s)
              : Yl(u, f)
            : ((z._visibility |= 2), ji(u, f, p, T, s)),
            s && D & 2048 && pc(f.alternate, f));
          break;
        case 24:
          (ji(u, f, p, T, s), s && D & 2048 && gc(f.alternate, f));
          break;
        default:
          ji(u, f, p, T, s);
      }
      e = e.sibling;
    }
  }
  function Yl(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var n = t,
          a = e,
          s = a.flags;
        switch (a.tag) {
          case 22:
            (Yl(n, a), s & 2048 && pc(a.alternate, a));
            break;
          case 24:
            (Yl(n, a), s & 2048 && gc(a.alternate, a));
            break;
          default:
            Yl(n, a);
        }
        e = e.sibling;
      }
  }
  var ka = 8192;
  function Pa(t, e, n) {
    if (t.subtreeFlags & ka) for (t = t.child; t !== null;) (jy(t, e, n), (t = t.sibling));
  }
  function jy(t, e, n) {
    switch (t.tag) {
      case 26:
        (Pa(t, e, n),
          t.flags & ka &&
            (t.memoizedState !== null
              ? oT(n, hn, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && G0(n, t))));
        break;
      case 5:
        (Pa(t, e, n), t.flags & ka && ((t = t.stateNode), (e & 335544128) === e && G0(n, t)));
        break;
      case 3:
      case 4:
        var a = hn;
        ((hn = kl(t.stateNode.containerInfo)), Pa(t, e, n), (hn = a));
        break;
      case 22:
        t.memoizedState === null &&
          ((a = t.alternate),
          a !== null && a.memoizedState !== null
            ? ((a = ka), (ka = 16777216), Pa(t, e, n), (ka = a))
            : Pa(t, e, n));
        break;
      case 30:
        if ((t.flags & ka) !== 0 && ((a = t.memoizedProps.name), a != null && a !== 'auto')) {
          var s = t.stateNode;
          ((s.paired = null), Qe === null && (Qe = new Map()), Qe.set(a, s));
        }
        Pa(t, e, n);
        break;
      default:
        Pa(t, e, n);
    }
  }
  function Uy(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function ql(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((oe = a), Hy(a, t));
        }
      Uy(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) (By(t), (t = t.sibling));
  }
  function By(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (ql(t), t.flags & 2048 && da(9, t, t.return));
        break;
      case 3:
        ql(t);
        break;
      case 12:
        ql(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), Au(t))
          : ql(t);
        break;
      default:
        ql(t);
    }
  }
  function Au(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var a = e[n];
          ((oe = a), Hy(a, t));
        }
      Uy(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (da(8, e, e.return), Au(e));
          break;
        case 22:
          ((n = e.stateNode), n._visibility & 2 && ((n._visibility &= -3), Au(e)));
          break;
        default:
          Au(e);
      }
      t = t.sibling;
    }
  }
  function Hy(t, e) {
    for (; oe !== null;) {
      var n = oe;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          da(8, n, e);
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
      if (((a = n.child), a !== null)) ((a.return = n), (oe = a));
      else
        t: for (n = t; oe !== null;) {
          a = oe;
          var s = a.sibling,
            u = a.return;
          if ((Dy(a), a === n)) {
            oe = null;
            break t;
          }
          if (s !== null) {
            ((s.return = u), (oe = s));
            break t;
          }
          oe = u;
        }
    }
  }
  var ax = {
      getCacheForType: function (t) {
        var e = de($t),
          n = e.data.get(t);
        return (n === void 0 && ((n = t()), e.data.set(t, n)), n);
      },
      cacheSignal: function () {
        return de($t).controller.signal;
      },
    },
    ix = typeof WeakMap == 'function' ? WeakMap : Map,
    Ot = 0,
    Lt = null,
    vt = null,
    xt = 0,
    zt = 0,
    Ze = null,
    ya = !1,
    Ui = !1,
    vc = !1,
    Pn = 0,
    Kt = 0,
    pa = 0,
    Fa = 0,
    Cu = 0,
    Ke = 0,
    Bi = 0,
    Gl = null,
    Ue = null,
    Sc = !1,
    Mu = 0,
    Ly = 0,
    Du = 1 / 0,
    Nu = null,
    ga = null,
    Qt = 0,
    mn = null,
    Wa = null,
    Nn = 0,
    xc = 0,
    Tc = null,
    Yy = null,
    Hi = null,
    Li = null,
    Yi = null,
    Xl = 0,
    Ou = null;
  function Je() {
    return (Ot & 2) !== 0 && xt !== 0 ? xt & -xt : tt.T !== null ? Rc() : Xh();
  }
  function qy() {
    if (Ke === 0)
      if ((xt & 536870912) === 0 || yt) {
        var t = Es;
        ((Es <<= 1), (Es & 3932160) === 0 && (Es = 262144), (Ke = t));
      } else Ke = 536870912;
    return ((t = me.current), t !== null && (t.flags |= 32), Ke);
  }
  function qi(t, e) {
    if (e != null) {
      var n = t.stateNode,
        a = n.ref;
      (a === null && (a = n.ref = T0(Ln(t.memoizedProps, n))),
        Li === null && (Li = []),
        Li.push(e.bind(null, a)));
    }
  }
  function Be(t, e, n) {
    (((t === Lt && (zt === 2 || zt === 9)) || t.cancelPendingCommit !== null) &&
      (Gi(t, 0), va(t, xt, Ke, !1)),
      cl(t, n),
      ((Ot & 2) === 0 || t !== Lt) &&
        (t === Lt && ((Ot & 2) === 0 && (Fa |= n), Kt === 4 && va(t, xt, Ke, !1)), On(t)));
  }
  function Gy(t, e, n) {
    if ((Ot & 6) !== 0) throw Error(r(327));
    var a = (!n && (e & 127) === 0 && (e & t.expiredLanes) === 0) || rl(t, e),
      s = a ? ux(t, e) : Ec(t, e, !0),
      u = a;
    do {
      if (s === 0) {
        Ui && !a && va(t, e, 0, !1);
        break;
      } else {
        if (((n = t.current.alternate), u && !lx(n))) {
          ((s = Ec(t, e, !1)), (u = !1));
          continue;
        }
        if (s === 2) {
          if (((u = e), t.errorRecoveryDisabledLanes & u)) var f = 0;
          else
            ((f = t.pendingLanes & -536870913), (f = f !== 0 ? f : f & 536870912 ? 536870912 : 0));
          if (f !== 0) {
            e = f;
            t: {
              var p = t;
              s = Gl;
              var T = p.current.memoizedState.isDehydrated;
              if ((T && (Gi(p, f).flags |= 256), (f = Ec(p, f, !1)), f !== 2 && f !== 6)) {
                if (vc && !T) {
                  ((p.errorRecoveryDisabledLanes |= u), (Fa |= u), (s = 4));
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
          (Gi(t, 0), va(t, e, 0, !0));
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
              va(a, e, Ke, !ya);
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
          if ((e & 62914560) === e && ((s = Mu + 300 - He()), 10 < s)) {
            if ((va(a, e, Ke, !ya), Cs(a, 0, !0) !== 0)) break t;
            ((Nn = e),
              (a.timeoutHandle = Gc(
                Xy.bind(null, a, n, Ue, Nu, Sc, e, Ke, Fa, Bi, ya, u, 'Throttled', -0, 0),
                s
              )));
            break t;
          }
          Xy(a, n, Ue, Nu, Sc, e, Ke, Fa, Bi, ya, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    On(t);
  }
  function Xy(t, e, n, a, s, u, f, p, T, D, z, B, C, R) {
    t.timeoutHandle = -1;
    var J = e.subtreeFlags,
      $ = (u & 335544064) === u;
    if (
      ((B = null),
      ($ || J & 8192 || (J & 16785408) === 16785408) &&
        ((B = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: Sn,
        }),
        (Qe = null),
        jy(e, u, B),
        $ &&
          ((J = B),
          ($ = t.containerInfo),
          ($ = ($.nodeType === 9 ? $ : $.ownerDocument).__reactViewTransition),
          $ != null &&
            (J.count++,
            (J.waitingForViewTransition = !0),
            (J = Wl.bind(J)),
            $.finished.then(J, J))),
        (J = (u & 62914560) === u ? Mu - He() : (u & 4194048) === u ? Ly - He() : 0),
        (J = rT(B, J)),
        J !== null))
    ) {
      ((Nn = u),
        (t.cancelPendingCommit = J(Wy.bind(null, t, e, u, n, a, s, f, p, T, D, z, B, null, C, R))),
        va(t, u, f, !D));
      return;
    }
    Wy(t, e, u, n, a, s, f, p, T, D, z, B);
  }
  function lx(t) {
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
            if (!Ge(u(), s)) return !1;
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
  function va(t, e, n, a) {
    ((e = Hh(t, e)),
      (e &= ~Cu),
      (e &= ~Fa),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      a && (t.warmLanes |= e),
      (a = t.expirationTimes));
    for (var s = e; 0 < s;) {
      var u = 31 - Ye(s),
        f = 1 << u;
      ((a[u] = -1), (s &= ~f));
    }
    n !== 0 && Yh(t, n, e);
  }
  function wu() {
    return (Ot & 6) === 0 ? (Ql(0), !1) : !0;
  }
  function bc() {
    if (vt !== null) {
      if (zt === 0) var t = vt.return;
      else ((t = vt), (Xn = Ha = null), wr(t), (Ni = null), (Dl = 0), (t = vt));
      for (; t !== null;) (hy(t.alternate, t), (t = t.return));
      vt = null;
    }
  }
  function Gi(t, e) {
    var n = t.timeoutHandle;
    return (
      n !== -1 && ((t.timeoutHandle = -1), Ox(n)),
      (n = t.cancelPendingCommit),
      n !== null && ((t.cancelPendingCommit = null), n()),
      (Nn = 0),
      bc(),
      (Lt = t),
      (vt = n = qn(t.current, null)),
      (xt = e),
      (zt = 0),
      (Ze = null),
      (ya = !1),
      (Ui = rl(t, e)),
      (vc = !1),
      (Bi = Ke = Cu = Fa = pa = Kt = 0),
      (Ue = Gl = null),
      (Sc = !1),
      (Pn = Hh(t, e)),
      Hs(),
      n
    );
  }
  function Qy(t, e) {
    ((ft = null),
      (tt.H = ru),
      e === Di || e === Ps
        ? ((e = Wd()), (zt = 3))
        : e === gr
          ? ((e = Wd()), (zt = 4))
          : (zt =
              e === Zr
                ? 8
                : e !== null && typeof e == 'object' && typeof e.then == 'function'
                  ? 6
                  : 1),
      (Ze = e),
      vt === null && ((Kt = 1), cu(t, Ie(e, t.current))));
  }
  function Zy() {
    var t = me.current;
    return t === null
      ? !0
      : (xt & 4194048) === xt
        ? xe === null
        : (xt & 62914560) === xt || (xt & 536870912) !== 0
          ? t === xe
          : !1;
  }
  function Ky() {
    var t = tt.H;
    return ((tt.H = ru), t === null ? ru : t);
  }
  function Jy() {
    var t = tt.A;
    return ((tt.A = ax), t);
  }
  function Ru() {
    ((Kt = 4),
      ya || ((xt & 4194048) !== xt && me.current !== null) || (Ui = !0),
      ((pa & 134217727) === 0 && (Fa & 134217727) === 0) || Lt === null || va(Lt, xt, Ke, !1));
  }
  function Ec(t, e, n) {
    var a = Ot;
    Ot |= 2;
    var s = Ky(),
      u = Jy();
    ((Lt !== t || xt !== e) && ((Nu = null), Gi(t, e)), (e = !1));
    var f = Kt;
    t: do
      try {
        if (zt !== 0 && vt !== null) {
          var p = vt,
            T = Ze;
          switch (zt) {
            case 8:
              (bc(), (f = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              me.current === null && (e = !0);
              var D = zt;
              if (((zt = 0), (Ze = null), Xi(t, p, T, D), n && Ui)) {
                f = 0;
                break t;
              }
              break;
            default:
              ((D = zt), (zt = 0), (Ze = null), Xi(t, p, T, D));
          }
        }
        (sx(), (f = Kt));
        break;
      } catch (z) {
        Qy(t, z);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Xn = Ha = null),
      (Ot = a),
      (tt.H = s),
      (tt.A = u),
      vt === null && ((Lt = null), (xt = 0), Hs()),
      f
    );
  }
  function sx() {
    for (; vt !== null;) ky(vt);
  }
  function ux(t, e) {
    var n = Ot;
    Ot |= 2;
    var a = Ky(),
      s = Jy();
    Lt !== t || xt !== e ? ((Nu = null), (Du = He() + 500), Gi(t, e)) : (Ui = rl(t, e));
    t: do
      try {
        if (zt !== 0 && vt !== null) {
          e = vt;
          var u = Ze;
          e: switch (zt) {
            case 1:
              ((zt = 0), (Ze = null), Xi(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (Pd(u)) {
                ((zt = 0), (Ze = null), Py(e));
                break;
              }
              ((e = function () {
                ((zt !== 2 && zt !== 9) || Lt !== t || (zt = 7), On(t));
              }),
                u.then(e, e));
              break t;
            case 3:
              zt = 7;
              break t;
            case 4:
              zt = 5;
              break t;
            case 7:
              Pd(u) ? ((zt = 0), (Ze = null), Py(e)) : ((zt = 0), (Ze = null), Xi(t, e, u, 7));
              break;
            case 5:
              var f = null;
              switch (vt.tag) {
                case 26:
                  f = vt.memoizedState;
                case 5:
                case 27:
                  var p = vt;
                  if (f ? Y0(f) : p.stateNode.complete) {
                    ((zt = 0), (Ze = null));
                    var T = p.sibling;
                    if (T !== null) vt = T;
                    else {
                      var D = p.return;
                      D !== null ? ((vt = D), zu(D)) : (vt = null);
                    }
                    break e;
                  }
              }
              ((zt = 0), (Ze = null), Xi(t, e, u, 5));
              break;
            case 6:
              ((zt = 0), (Ze = null), Xi(t, e, u, 6));
              break;
            case 8:
              (bc(), (Kt = 6));
              break t;
            default:
              throw Error(r(462));
          }
        }
        ox();
        break;
      } catch (z) {
        Qy(t, z);
      }
    while (!0);
    return (
      (Xn = Ha = null),
      (tt.H = a),
      (tt.A = s),
      (Ot = n),
      vt !== null ? 0 : ((Lt = null), (xt = 0), Hs(), Kt)
    );
  }
  function ox() {
    for (; vt !== null && !C1();) ky(vt);
  }
  function ky(t) {
    var e = cy(t.alternate, t, Pn);
    ((t.memoizedProps = t.pendingProps), e === null ? zu(t) : (vt = e));
  }
  function Py(t) {
    var e = t,
      n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = ay(n, e, e.pendingProps, e.type, void 0, xt);
        break;
      case 11:
        e = ay(n, e, e.pendingProps, e.type.render, e.ref, xt);
        break;
      case 5:
        wr(e);
        var a = e;
        a === se &&
          (yt
            ? (Qs(a), a.tag === 5 && a.stateNode != null && (Yt = a.stateNode))
            : (Qs(a), (yt = !0)));
      default:
        (hy(n, e), (e = vt = Hd(e, Pn)), (e = cy(n, e, Pn)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? zu(t) : (vt = e));
  }
  function Xi(t, e, n, a) {
    ((Xn = Ha = null), wr(e), (Ni = null), (Dl = 0));
    var s = e.return;
    try {
      if (PS(t, s, e, n, xt)) {
        ((Kt = 1), cu(t, Ie(n, t.current)), (vt = null));
        return;
      }
    } catch (u) {
      if (s !== null) throw ((vt = s), u);
      ((Kt = 1), cu(t, Ie(n, t.current)), (vt = null));
      return;
    }
    e.flags & 32768
      ? (yt || a === 1
          ? (t = !0)
          : Ui || (xt & 536870912) !== 0
            ? (t = !1)
            : ((ya = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = me.current), a !== null && a.tag === 13 && (a.flags |= 16384))),
        Fy(e, t))
      : zu(e);
  }
  function zu(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        Fy(e, ya);
        return;
      }
      t = e.return;
      var n = IS(e.alternate, e, Pn);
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
    Kt === 0 && (Kt = 5);
  }
  function Fy(t, e) {
    do {
      var n = tx(t.alternate, t);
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
    ((Kt = 6), (vt = null));
  }
  function Wy(t, e, n, a, s, u, f, p, T, D, z, B) {
    t.cancelPendingCommit = null;
    do _u();
    while (Qt !== 0);
    if ((Ot & 6) !== 0) throw Error(r(327));
    if (e !== null) {
      if (e === t.current) throw Error(r(177));
      (t === Lt && ((vt = Lt = null), (xt = 0)),
        (Wa = e),
        (mn = t),
        (Nn = n),
        (Tc = s),
        (Yy = a),
        rx(t, e, n, f, p, T, B));
    }
  }
  function rx(t, e, n, a, s, u, f) {
    var p = e.lanes | e.childLanes;
    if (
      ((xc = p),
      (p |= ir),
      j1(t, n, p, a, s, u),
      (Li = null),
      (n & 335544064) === n ? ((Yi = BS(t)), (a = 10262)) : ((Yi = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          yx(Ts, function () {
            return (Dc(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (vu = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = tt.T), (tt.T = null), (s = ut.p), (ut.p = 2), (u = Ot), (Ot |= 4));
      try {
        ex(t, e, n);
      } finally {
        ((Ot = u), (ut.p = s), (tt.T = a));
      }
    }
    ((Qt = 1), vu ? (Hi = jx(f, t.containerInfo, Yi, Ac, Cc, fx, Mc, Dc, cx)) : (Ac(), Cc(), Mc()));
  }
  function cx(t) {
    if (Qt !== 0) {
      var e = mn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function fx() {
    Qt === 3 && ((Qt = 0), _y(Wa, mn), (Qt = 4));
  }
  function Ac() {
    if (Qt === 1) {
      Qt = 0;
      var t = mn,
        e = Wa,
        n = Nn,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = tt.T), (tt.T = null));
        var s = ut.p;
        ut.p = 2;
        var u = Ot;
        Ot |= 4;
        try {
          ((Ll = Tu = !1), Ry(e, t, n), (n = Lc));
          var f = Nd(t.containerInfo),
            p = n.focusedElem,
            T = n.selectionRange;
          if (f !== p && p && p.ownerDocument && Dd(p.ownerDocument.documentElement, p)) {
            if (T !== null && Io(p)) {
              var D = T.start,
                z = T.end;
              if ((z === void 0 && (z = D), 'selectionStart' in p))
                ((p.selectionStart = D), (p.selectionEnd = Math.min(z, p.value.length)));
              else {
                var B = p.ownerDocument || document,
                  C = (B && B.defaultView) || window;
                if (C.getSelection) {
                  var R = C.getSelection(),
                    J = p.textContent.length,
                    $ = Math.min(T.start, J),
                    ht = T.end === void 0 ? $ : Math.min(T.end, J);
                  !R.extend && $ > ht && ((f = ht), (ht = $), ($ = f));
                  var M = Md(p, $),
                    b = Md(p, ht);
                  if (
                    M &&
                    b &&
                    (R.rangeCount !== 1 ||
                      R.anchorNode !== M.node ||
                      R.anchorOffset !== M.offset ||
                      R.focusNode !== b.node ||
                      R.focusOffset !== b.offset)
                  ) {
                    var w = B.createRange();
                    (w.setStart(M.node, M.offset),
                      R.removeAllRanges(),
                      $ > ht
                        ? (R.addRange(w), R.extend(b.node, b.offset))
                        : (w.setEnd(b.node, b.offset), R.addRange(w)));
                  }
                }
              }
            }
            for (B = [], R = p; (R = R.parentNode);)
              R.nodeType === 1 && B.push({ element: R, left: R.scrollLeft, top: R.scrollTop });
            for (typeof p.focus == 'function' && p.focus(), p = 0; p < B.length; p++) {
              var U = B[p];
              ((U.element.scrollLeft = U.left), (U.element.scrollTop = U.top));
            }
          }
          ((Wi = !!Hc), (Lc = Hc = null));
        } finally {
          ((Ot = u), (ut.p = s), (tt.T = a));
        }
      }
      ((t.current = e), (Qt = 2));
    }
  }
  function Cc() {
    if (Qt === 2) {
      Qt = 0;
      var t = mn,
        e = Wa,
        n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        ((n = tt.T), (tt.T = null));
        var a = ut.p;
        ut.p = 2;
        var s = Ot;
        Ot |= 4;
        try {
          Cy(t, e.alternate, e);
        } finally {
          ((Ot = s), (ut.p = a), (tt.T = n));
        }
      }
      Qt = 3;
    }
  }
  function Mc() {
    if (Qt === 4 || Qt === 3) {
      Qt = 0;
      var t = Hi;
      ((Hi = null), M1());
      var e = mn,
        n = Wa,
        a = Nn,
        s = Yy,
        u = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0
          ? (Qt = 5)
          : ((Qt = 0), (Wa = mn = null), $y(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (ga = null),
        jo(a),
        (n = n.stateNode),
        Le && typeof Le.onCommitFiberRoot == 'function')
      )
        try {
          Le.onCommitFiberRoot(ol, n, void 0, (n.current.flags & 128) === 128);
        } catch {}
      if (s !== null) {
        ((n = tt.T), (u = ut.p), (ut.p = 2), (tt.T = null));
        try {
          for (var f = e.onRecoverableError, p = 0; p < s.length; p++) {
            var T = s[p];
            f(T.value, { componentStack: T.stack });
          }
        } finally {
          ((tt.T = n), (ut.p = u));
        }
      }
      if (
        ((s = Li),
        (f = Yi),
        (Yi = null),
        s !== null && ((Li = null), f === null && (f = []), t !== null))
      )
        for (T = 0; T < s.length; T++) ((n = (0, s[T])(f)), n !== void 0 && t.finished.finally(n));
      ((Nn & 3) !== 0 && _u(),
        On(e),
        (u = e.pendingLanes),
        (a & 261930) !== 0 && (u & 42) !== 0
          ? e === Ou
            ? Xl++
            : ((Xl = 0), (Ou = e))
          : ((Xl = 0), (Ou = null)),
        Ql(0));
    }
  }
  function $y(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), Al(e)));
  }
  function _u() {
    return (Hi !== null && (Hi.skipTransition(), (Hi = null)), Ac(), Cc(), Mc(), Dc());
  }
  function Dc() {
    if (Qt !== 5) return !1;
    var t = mn,
      e = xc;
    xc = 0;
    var n = jo(Nn),
      a = tt.T,
      s = ut.p;
    try {
      ((ut.p = 32 > n ? 32 : n), (tt.T = null), (n = Tc), (Tc = null));
      var u = mn,
        f = Nn;
      if (((Qt = 0), (Wa = mn = null), (Nn = 0), (Ot & 6) !== 0)) throw Error(r(331));
      var p = Ot;
      if (
        ((Ot |= 4),
        By(u.current),
        Vy(u, u.current, f, n),
        (Ot = p),
        Ql(0, !1),
        Le && typeof Le.onPostCommitFiberRoot == 'function')
      )
        try {
          Le.onPostCommitFiberRoot(ol, u);
        } catch {}
      return !0;
    } finally {
      ((ut.p = s), (tt.T = a), $y(t, e));
    }
  }
  function Iy(t, e, n) {
    ((e = Ie(n, e)),
      (e = Qr(t.stateNode, e, 2)),
      (t = ra(t, e, 2)),
      t !== null && (cl(t, 2), On(t)));
  }
  function _t(t, e, n) {
    if (t.tag === 3) Iy(t, t, n);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          Iy(e, t, n);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == 'function' ||
            (typeof a.componentDidCatch == 'function' && (ga === null || !ga.has(a)))
          ) {
            ((t = Ie(n, t)),
              (n = Pm(2)),
              (a = ra(e, n, 2)),
              a !== null && (Fm(n, a, e, t), cl(a, 2), On(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function Nc(t, e, n) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new ix();
      var s = new Set();
      a.set(e, s);
    } else ((s = a.get(e)), s === void 0 && ((s = new Set()), a.set(e, s)));
    s.has(n) || ((vc = !0), s.add(n), (t = hx.bind(null, t, e, n)), e.then(t, t));
  }
  function hx(t, e, n) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & n),
      (t.warmLanes &= ~n),
      Lt === t &&
        (xt & n) === n &&
        ((Kt === 4 || (Kt === 3 && (xt & 62914560) === xt && 300 > He() - Mu)) && (Ot & 2) === 0
          ? Gi(t, 0)
          : (Cu |= n),
        Bi === xt && (Bi = 0)),
      On(t));
  }
  function t0(t, e) {
    (e === 0 && (e = Lh()), (t = ja(t, e)), t !== null && (cl(t, e), On(t)));
  }
  function dx(t) {
    var e = t.memoizedState,
      n = 0;
    (e !== null && (n = e.retryLane), t0(t, n));
  }
  function mx(t, e) {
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
    (a !== null && a.delete(e), t0(t, n));
  }
  function yx(t, e) {
    return Ro(t, e);
  }
  var Qi = null,
    Zi = null,
    Oc = !1,
    Vu = !1,
    wc = !1,
    Sa = 0;
  function On(t) {
    (t !== Zi && t.next === null && (Zi === null ? (Qi = Zi = t) : (Zi = Zi.next = t)),
      (Vu = !0),
      Oc || ((Oc = !0), gx()));
  }
  function Ql(t, e) {
    if (!wc && Vu) {
      wc = !0;
      do
        for (var n = !1, a = Qi; a !== null;) {
          if (t !== 0) {
            var s = a.pendingLanes;
            if (s === 0) var u = 0;
            else {
              var f = a.suspendedLanes,
                p = a.pingedLanes;
              ((u = (1 << (31 - Ye(42 | t) + 1)) - 1),
                (u &= s & ~(f & ~p)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((n = !0), i0(a, u));
          } else
            ((u = xt),
              (u = Cs(
                a,
                a === Lt ? u : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1
              )),
              (u & 3) === 0 || rl(a, u) || ((n = !0), i0(a, u)));
          a = a.next;
        }
      while (n);
      wc = !1;
    }
  }
  function px() {
    e0();
  }
  function e0() {
    Vu = Oc = !1;
    var t = 0;
    Sa !== 0 && Nx() && (t = Sa);
    for (var e = He(), n = null, a = Qi; a !== null;) {
      var s = a.next,
        u = n0(a, e);
      (u === 0
        ? ((a.next = null), n === null ? (Qi = s) : (n.next = s), s === null && (Zi = n))
        : ((n = a), (t !== 0 || (u & 3) !== 0) && (Vu = !0)),
        (a = s));
    }
    ((Qt !== 0 && Qt !== 5) || Ql(t), Sa !== 0 && (Sa = 0));
  }
  function n0(t, e) {
    for (
      var n = t.suspendedLanes,
        a = t.pingedLanes,
        s = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var f = 31 - Ye(u),
        p = 1 << f,
        T = s[f];
      (T === -1
        ? ((p & n) === 0 || (p & a) !== 0) && (s[f] = V1(p, e))
        : T <= e && (t.expiredLanes |= p),
        (u &= ~p));
    }
    if (
      ((e = Lt),
      (n = xt),
      (n = Cs(t, t === e ? n : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (a = t.callbackNode),
      n === 0 || (t === e && (zt === 2 || zt === 9)) || t.cancelPendingCommit !== null)
    )
      return (a !== null && a !== null && zo(a), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((n & 3) === 0 || rl(t, n)) {
      if (((e = n & -n), e === t.callbackPriority)) return e;
      switch ((a !== null && zo(a), jo(n))) {
        case 2:
        case 8:
          n = Uh;
          break;
        case 32:
          n = Ts;
          break;
        case 268435456:
          n = Bh;
          break;
        default:
          n = Ts;
      }
      return (
        (a = a0.bind(null, t)),
        (n = Ro(n, a)),
        (t.callbackPriority = e),
        (t.callbackNode = n),
        e
      );
    }
    return (
      a !== null && a !== null && zo(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function a0(t, e) {
    if (Qt !== 0 && Qt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var n = t.callbackNode;
    if (_u() && t.callbackNode !== n) return null;
    var a = xt;
    return (
      (a = Cs(t, t === Lt ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      a === 0
        ? null
        : (Gy(t, a, e),
          n0(t, He()),
          t.callbackNode != null && t.callbackNode === n ? a0.bind(null, t) : null)
    );
  }
  function i0(t, e) {
    if (_u()) return null;
    Gy(t, e, !0);
  }
  function gx() {
    wx(function () {
      (Ot & 6) !== 0 ? Ro(jh, px) : e0();
    });
  }
  function Rc() {
    if (Sa === 0) {
      var t = qa;
      (t === 0 && ((t = bs), (bs <<= 1), (bs & 261888) === 0 && (bs = 256)), (Sa = t));
    }
    return Sa;
  }
  function l0(t) {
    return t == null || typeof t == 'symbol' || typeof t == 'boolean'
      ? null
      : typeof t == 'function'
        ? t
        : ws(t);
  }
  function vx(t, e, n, a, s) {
    if (e === 'submit' && n && n.stateNode === s) {
      var u = l0((s[ze] || null).action),
        f = a.submitter;
      f &&
        ((e = (e = f[ze] || null) ? l0(e.formAction) : f.getAttribute('formAction')),
        e !== null && ((u = e), (f = null)));
      var p = new Vs('action', 'action', null, a, s);
      t.push({
        event: p,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Sa !== 0) {
                  var T = new FormData(s, f);
                  Lr(n, { pending: !0, data: T, method: s.method, action: u }, null, T);
                }
              } else
                typeof u == 'function' &&
                  (p.preventDefault(),
                  (T = new FormData(s, f)),
                  Lr(n, { pending: !0, data: T, method: s.method, action: u }, u, T));
            },
            currentTarget: s,
          },
        ],
      });
    }
  }
  for (var zc = 0; zc < ar.length; zc++) {
    var _c = ar[zc],
      Sx = _c.toLowerCase(),
      xx = _c[0].toUpperCase() + _c.slice(1);
    cn(Sx, 'on' + xx);
  }
  (cn(Rd, 'onAnimationEnd'),
    cn(zd, 'onAnimationIteration'),
    cn(_d, 'onAnimationStart'),
    cn('dblclick', 'onDoubleClick'),
    cn('focusin', 'onFocus'),
    cn('focusout', 'onBlur'),
    cn(OS, 'onTransitionRun'),
    cn(wS, 'onTransitionStart'),
    cn(RS, 'onTransitionCancel'),
    cn(Vd, 'onTransitionEnd'),
    di('onMouseEnter', ['mouseout', 'mouseover']),
    di('onMouseLeave', ['mouseout', 'mouseover']),
    di('onPointerEnter', ['pointerout', 'pointerover']),
    di('onPointerLeave', ['pointerout', 'pointerover']),
    za('onChange', 'change click focusin focusout input keydown keyup selectionchange'.split(' ')),
    za(
      'onSelect',
      'focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange'.split(
        ' '
      )
    ),
    za('onBeforeInput', ['compositionend', 'keypress', 'textInput', 'paste']),
    za('onCompositionEnd', 'compositionend focusout keydown keypress keyup mousedown'.split(' ')),
    za(
      'onCompositionStart',
      'compositionstart focusout keydown keypress keyup mousedown'.split(' ')
    ),
    za(
      'onCompositionUpdate',
      'compositionupdate focusout keydown keypress keyup mousedown'.split(' ')
    ));
  var Zl =
      'abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting'.split(
        ' '
      ),
    Tx = new Set(
      'beforetoggle cancel close invalid load scroll scrollend toggle'.split(' ').concat(Zl)
    );
  function s0(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var a = t[n],
        s = a.event;
      a = a.listeners;
      t: {
        var u = void 0;
        if (e)
          for (var f = a.length - 1; 0 <= f; f--) {
            var p = a[f],
              T = p.instance,
              D = p.currentTarget;
            if (((p = p.listener), T !== u && s.isPropagationStopped())) break t;
            ((u = p), (s.currentTarget = D));
            try {
              u(s);
            } catch (z) {
              Bs(z);
            }
            ((s.currentTarget = null), (u = T));
          }
        else
          for (f = 0; f < a.length; f++) {
            if (
              ((p = a[f]),
              (T = p.instance),
              (D = p.currentTarget),
              (p = p.listener),
              T !== u && s.isPropagationStopped())
            )
              break t;
            ((u = p), (s.currentTarget = D));
            try {
              u(s);
            } catch (z) {
              Bs(z);
            }
            ((s.currentTarget = null), (u = T));
          }
      }
    }
  }
  function St(t, e) {
    var n = e[Zh];
    n === void 0 && (n = e[Zh] = new Set());
    var a = t + '__bubble';
    n.has(a) || (u0(e, t, 2, !1), n.add(a));
  }
  function Vc(t, e, n) {
    var a = 0;
    (e && (a |= 4), u0(n, t, a, e));
  }
  var ju = '_reactListening' + Math.random().toString(36).slice(2);
  function jc(t) {
    if (!t[ju]) {
      ((t[ju] = !0),
        kh.forEach(function (n) {
          n !== 'selectionchange' && (Tx.has(n) || Vc(n, !1, t), Vc(n, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[ju] || ((e[ju] = !0), Vc('selectionchange', !1, e));
    }
  }
  function u0(t, e, n, a) {
    switch (F0(e)) {
      case 2:
        var s = dT;
        break;
      case 8:
        s = mT;
        break;
      default:
        s = ef;
    }
    ((n = s.bind(null, e, n, t)),
      (s = void 0),
      !Xo || (e !== 'touchstart' && e !== 'touchmove' && e !== 'wheel') || (s = !0),
      a
        ? s !== void 0
          ? t.addEventListener(e, n, { capture: !0, passive: s })
          : t.addEventListener(e, n, !0)
        : s !== void 0
          ? t.addEventListener(e, n, { passive: s })
          : t.addEventListener(e, n, !1));
  }
  function Uc(t, e, n, a, s) {
    var u = a;
    if ((e & 1) === 0 && (e & 2) === 0 && a !== null)
      t: for (;;) {
        if (a === null) return;
        var f = a.tag;
        if (f === 3 || f === 4) {
          var p = a.stateNode.containerInfo;
          if (p === s) break;
          if (f === 4)
            for (f = a.return; f !== null;) {
              var T = f.tag;
              if ((T === 3 || T === 4) && f.stateNode.containerInfo === s) return;
              f = f.return;
            }
          for (; p !== null;) {
            if (((f = Ra(p)), f === null)) return;
            if (((T = f.tag), T === 5 || T === 6 || T === 26 || T === 27)) {
              a = u = f;
              continue t;
            }
            p = p.parentNode;
          }
        }
        a = a.return;
      }
    ud(function () {
      var D = u,
        z = qo(n),
        B = [];
      t: {
        var C = jd.get(t);
        if (C !== void 0) {
          var R = Vs,
            J = t;
          switch (t) {
            case 'keypress':
              if (zs(n) === 0) break t;
            case 'keydown':
            case 'keyup':
              R = lS;
              break;
            case 'focusin':
              ((J = 'focus'), (R = Jo));
              break;
            case 'focusout':
              ((J = 'blur'), (R = Jo));
              break;
            case 'beforeblur':
            case 'afterblur':
              R = Jo;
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
              R = cd;
              break;
            case 'drag':
            case 'dragend':
            case 'dragenter':
            case 'dragexit':
            case 'dragleave':
            case 'dragover':
            case 'dragstart':
            case 'drop':
              R = J1;
              break;
            case 'touchcancel':
            case 'touchend':
            case 'touchmove':
            case 'touchstart':
              R = cS;
              break;
            case Rd:
            case zd:
            case _d:
              R = F1;
              break;
            case Vd:
              R = hS;
              break;
            case 'scroll':
            case 'scrollend':
              R = Z1;
              break;
            case 'wheel':
              R = mS;
              break;
            case 'copy':
            case 'cut':
            case 'paste':
              R = $1;
              break;
            case 'gotpointercapture':
            case 'lostpointercapture':
            case 'pointercancel':
            case 'pointerdown':
            case 'pointermove':
            case 'pointerout':
            case 'pointerover':
            case 'pointerup':
              R = hd;
              break;
            case 'submit':
              R = oS;
              break;
            case 'toggle':
            case 'beforetoggle':
              R = pS;
          }
          var $ = (e & 4) !== 0,
            ht = !$ && (t === 'scroll' || t === 'scrollend'),
            M = $ ? (C !== null ? C + 'Capture' : null) : C;
          $ = [];
          for (var b = D, w; b !== null;) {
            var U = b;
            if (
              ((w = U.stateNode),
              (U = U.tag),
              (U !== 5 && U !== 26 && U !== 27) ||
                w === null ||
                M === null ||
                ((U = dl(b, M)), U != null && $.push(Kl(b, U, w))),
              ht)
            )
              break;
            b = b.return;
          }
          0 < $.length && ((C = new R(C, J, null, n, z)), B.push({ event: C, listeners: $ }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((R = t === 'mouseover' || t === 'pointerover'),
            (C = t === 'mouseout' || t === 'pointerout'),
            R && n !== Yo && (J = n.relatedTarget || n.fromElement) && (Ra(J) || J[ci]))
          )
            break t;
          (C || R) &&
            ((J =
              z.window === z
                ? z
                : (R = z.ownerDocument)
                  ? R.defaultView || R.parentWindow
                  : window),
            C
              ? ((R = n.relatedTarget || n.toElement),
                (C = D),
                (R = R ? Ra(R) : null),
                R !== null &&
                  ((ht = d(R)), ($ = R.tag), R !== ht || ($ !== 5 && $ !== 27 && $ !== 6)) &&
                  (R = null))
              : ((C = null), (R = D)),
            C !== R &&
              (($ = cd),
              (U = 'onMouseLeave'),
              (M = 'onMouseEnter'),
              (b = 'mouse'),
              (t === 'pointerout' || t === 'pointerover') &&
                (($ = hd), (U = 'onPointerLeave'), (M = 'onPointerEnter'), (b = 'pointer')),
              (ht = C == null ? J : hl(C)),
              (w = R == null ? J : hl(R)),
              (J = new $(U, b + 'leave', C, n, z)),
              (J.target = ht),
              (J.relatedTarget = w),
              (U = null),
              Ra(z) === D &&
                (($ = new $(M, b + 'enter', R, n, z)),
                ($.target = w),
                ($.relatedTarget = ht),
                (U = $)),
              (ht = U),
              ($ = C && R ? ot(C, R, bx) : null),
              C !== null && o0(B, J, C, $, !1),
              R !== null && ht !== null && o0(B, ht, R, $, !0)));
        }
        t: {
          if (
            ((C = D ? hl(D) : window),
            (R = C.nodeName && C.nodeName.toLowerCase()),
            R === 'select' || (R === 'input' && C.type === 'file'))
          )
            var P = xd;
          else if (vd(C))
            if (Td) P = MS;
            else {
              P = AS;
              var Tt = ES;
            }
          else
            ((R = C.nodeName),
              !R || R.toLowerCase() !== 'input' || (C.type !== 'checkbox' && C.type !== 'radio')
                ? D && Lo(D.elementType) && (P = xd)
                : (P = CS));
          if (P && (P = P(t, D))) {
            Sd(B, P, n, z);
            break t;
          }
          Tt && Tt(t, C, D);
        }
        switch (((Tt = D ? hl(D) : window), t)) {
          case 'focusin':
            (vd(Tt) || Tt.contentEditable === 'true') && ((Si = Tt), (tr = D), (Tl = null));
            break;
          case 'focusout':
            Tl = tr = Si = null;
            break;
          case 'mousedown':
            er = !0;
            break;
          case 'contextmenu':
          case 'mouseup':
          case 'dragend':
            ((er = !1), Od(B, n, z));
            break;
          case 'selectionchange':
            if (NS) break;
          case 'keydown':
          case 'keyup':
            Od(B, n, z);
        }
        var at;
        if (Po)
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
          vi
            ? pd(t, n) && (st = 'onCompositionEnd')
            : t === 'keydown' && n.keyCode === 229 && (st = 'onCompositionStart');
        (st &&
          (dd &&
            n.locale !== 'ko' &&
            (vi || st !== 'onCompositionStart'
              ? st === 'onCompositionEnd' && vi && (at = od())
              : ((ta = z), (Qo = 'value' in ta ? ta.value : ta.textContent), (vi = !0))),
          (Tt = Uu(D, st)),
          0 < Tt.length &&
            ((st = new fd(st, t, null, n, z)),
            B.push({ event: st, listeners: Tt }),
            at ? (st.data = at) : ((at = gd(n)), at !== null && (st.data = at)))),
          (at = vS ? SS(t, n) : xS(t, n)) &&
            ((st = Uu(D, 'onBeforeInput')),
            0 < st.length &&
              ((Tt = new fd('onBeforeInput', 'beforeinput', null, n, z)),
              B.push({ event: Tt, listeners: st }),
              (Tt.data = at))),
          vx(B, t, D, n, z));
      }
      s0(B, e);
    });
  }
  function Kl(t, e, n) {
    return { instance: t, listener: e, currentTarget: n };
  }
  function Uu(t, e) {
    for (var n = e + 'Capture', a = []; t !== null;) {
      var s = t,
        u = s.stateNode;
      if (
        ((s = s.tag),
        (s !== 5 && s !== 26 && s !== 27) ||
          u === null ||
          ((s = dl(t, n)),
          s != null && a.unshift(Kl(t, s, u)),
          (s = dl(t, e)),
          s != null && a.push(Kl(t, s, u))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function bx(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function o0(t, e, n, a, s) {
    for (var u = e._reactName, f = []; n !== null && n !== a;) {
      var p = n,
        T = p.alternate,
        D = p.stateNode;
      if (((p = p.tag), T !== null && T === a)) break;
      ((p !== 5 && p !== 26 && p !== 27) ||
        D === null ||
        ((T = D),
        s
          ? ((D = dl(n, u)), D != null && f.unshift(Kl(n, D, T)))
          : s || ((D = dl(n, u)), D != null && f.push(Kl(n, D, T)))),
        (n = n.return));
    }
    f.length !== 0 && t.push({ event: e, listeners: f });
  }
  var Ex = /\r\n?/g,
    Ax = /\u0000|\uFFFD/g;
  function r0(t) {
    return (typeof t == 'string' ? t : '' + t)
      .replace(
        Ex,
        `
`
      )
      .replace(Ax, '');
  }
  function c0(t, e) {
    return ((e = r0(e)), r0(t) === e);
  }
  function Vt(t, e, n, a, s, u) {
    switch (n) {
      case 'children':
        if (typeof a == 'string') e === 'body' || (e === 'textarea' && a === '') || yi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') e !== 'body' && yi(t, '' + a);
        else return;
        break;
      case 'className':
        Os(t, 'class', a);
        break;
      case 'tabIndex':
        Os(t, 'tabindex', a);
        break;
      case 'dir':
      case 'role':
      case 'viewBox':
      case 'width':
      case 'height':
        Os(t, n, a);
        break;
      case 'style':
        ld(t, a, u);
        return;
      case 'data':
        if (e !== 'object') {
          Os(t, 'data', a);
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
        ((a = ws(a)), t.setAttribute(n, a));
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
              ? (e !== 'input' && Vt(t, e, 'name', s.name, s, null),
                Vt(t, e, 'formEncType', s.formEncType, s, null),
                Vt(t, e, 'formMethod', s.formMethod, s, null),
                Vt(t, e, 'formTarget', s.formTarget, s, null))
              : (Vt(t, e, 'encType', s.encType, s, null),
                Vt(t, e, 'method', s.method, s, null),
                Vt(t, e, 'target', s.target, s, null)));
        if (a == null || typeof a == 'symbol' || typeof a == 'boolean') {
          t.removeAttribute(n);
          break;
        }
        ((a = ws(a)), t.setAttribute(n, a));
        break;
      case 'onClick':
        a != null && (t.onclick = Sn);
        return;
      case 'onScroll':
        a != null && St('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && St('scrollend', t);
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
        ((n = ws(a)), t.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', n));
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
        (St('beforetoggle', t), St('toggle', t), Ns(t, 'popover', a));
        break;
      case 'xlinkActuate':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:actuate', a);
        break;
      case 'xlinkArcrole':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:arcrole', a);
        break;
      case 'xlinkRole':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:role', a);
        break;
      case 'xlinkShow':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:show', a);
        break;
      case 'xlinkTitle':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:title', a);
        break;
      case 'xlinkType':
        Bn(t, 'http://www.w3.org/1999/xlink', 'xlink:type', a);
        break;
      case 'xmlBase':
        Bn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:base', a);
        break;
      case 'xmlLang':
        Bn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:lang', a);
        break;
      case 'xmlSpace':
        Bn(t, 'http://www.w3.org/XML/1998/namespace', 'xml:space', a);
        break;
      case 'is':
        Ns(t, 'is', a);
        break;
      case 'innerText':
      case 'textContent':
        return;
      default:
        if (!(2 < n.length) || (n[0] !== 'o' && n[0] !== 'O') || (n[1] !== 'n' && n[1] !== 'N'))
          ((n = X1.get(n) || n), Ns(t, n, a));
        else return;
    }
    Nt = !0;
  }
  function Bc(t, e, n, a, s, u) {
    switch (n) {
      case 'style':
        ld(t, a, u);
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
        if (typeof a == 'string') yi(t, a);
        else if (typeof a == 'number' || typeof a == 'bigint') yi(t, '' + a);
        else return;
        break;
      case 'onScroll':
        a != null && St('scroll', t);
        return;
      case 'onScrollEnd':
        a != null && St('scrollend', t);
        return;
      case 'onClick':
        a != null && (t.onclick = Sn);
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
        if (!Ph.hasOwnProperty(n))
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
            ((Nt = !0), n in t ? (t[n] = a) : a === !0 ? t.setAttribute(n, '') : Ns(t, n, a));
          }
        return;
    }
    Nt = !0;
  }
  function ge(t, e, n) {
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
        (St('error', t), St('load', t));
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
                  Vt(t, e, u, f, n, null);
              }
          }
        (s && Vt(t, e, 'srcSet', n.srcSet, n, null), a && Vt(t, e, 'src', n.src, n, null));
        return;
      case 'input':
        St('invalid', t);
        var p = (u = f = s = null),
          T = null,
          D = null;
        for (a in n)
          if (n.hasOwnProperty(a)) {
            var z = n[a];
            if (z != null)
              switch (a) {
                case 'name':
                  s = z;
                  break;
                case 'type':
                  f = z;
                  break;
                case 'checked':
                  T = z;
                  break;
                case 'defaultChecked':
                  D = z;
                  break;
                case 'value':
                  u = z;
                  break;
                case 'defaultValue':
                  p = z;
                  break;
                case 'children':
                case 'dangerouslySetInnerHTML':
                  if (z != null) throw Error(r(137, e));
                  break;
                default:
                  Vt(t, e, a, z, n, null);
              }
          }
        ed(t, u, p, T, D, f, s, !1);
        return;
      case 'select':
        (St('invalid', t), (a = f = u = null));
        for (s in n)
          if (n.hasOwnProperty(s) && ((p = n[s]), p != null))
            switch (s) {
              case 'value':
                u = p;
                break;
              case 'defaultValue':
                f = p;
                break;
              case 'multiple':
                a = p;
              default:
                Vt(t, e, s, p, n, null);
            }
        ((e = u),
          (n = f),
          (t.multiple = !!a),
          e != null ? mi(t, !!a, e, !1) : n != null && mi(t, !!a, n, !0));
        return;
      case 'textarea':
        (St('invalid', t), (u = s = a = null));
        for (f in n)
          if (n.hasOwnProperty(f) && ((p = n[f]), p != null))
            switch (f) {
              case 'value':
                a = p;
                break;
              case 'defaultValue':
                s = p;
                break;
              case 'children':
                u = p;
                break;
              case 'dangerouslySetInnerHTML':
                if (p != null) throw Error(r(91));
                break;
              default:
                Vt(t, e, f, p, n, null);
            }
        ad(t, a, s, u);
        return;
      case 'option':
        for (T in n)
          if (n.hasOwnProperty(T) && ((a = n[T]), a != null))
            switch (T) {
              case 'selected':
                t.selected = a && typeof a != 'function' && typeof a != 'symbol';
                break;
              default:
                Vt(t, e, T, a, n, null);
            }
        return;
      case 'dialog':
        (St('beforetoggle', t), St('toggle', t), St('cancel', t), St('close', t));
        break;
      case 'iframe':
      case 'object':
        St('load', t);
        break;
      case 'video':
      case 'audio':
        for (a = 0; a < Zl.length; a++) St(Zl[a], t);
        break;
      case 'image':
        (St('error', t), St('load', t));
        break;
      case 'details':
        St('toggle', t);
        break;
      case 'embed':
      case 'source':
      case 'link':
        (St('error', t), St('load', t));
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
                Vt(t, e, D, a, n, null);
            }
        return;
      default:
        if (Lo(e)) {
          for (z in n)
            n.hasOwnProperty(z) && ((a = n[z]), a !== void 0 && Bc(t, e, z, a, n, void 0));
          return;
        }
    }
    for (p in n) n.hasOwnProperty(p) && ((a = n[p]), a != null && Vt(t, e, p, a, n, null));
  }
  var Cx = {};
  function Mx(t, e, n, a) {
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
          p = null,
          T = null,
          D = null,
          z = null;
        for (R in n) {
          var B = n[R];
          if (n.hasOwnProperty(R) && B != null)
            switch (R) {
              case 'checked':
                break;
              case 'value':
                break;
              case 'defaultValue':
                T = B;
              default:
                a.hasOwnProperty(R) || Vt(t, e, R, null, a, B);
            }
        }
        for (var C in a) {
          var R = a[C];
          if (((B = n[C]), a.hasOwnProperty(C) && (R != null || B != null)))
            switch (C) {
              case 'type':
                (R !== B && (Nt = !0), (u = R));
                break;
              case 'name':
                (R !== B && (Nt = !0), (s = R));
                break;
              case 'checked':
                (R !== B && (Nt = !0), (D = R));
                break;
              case 'defaultChecked':
                (R !== B && (Nt = !0), (z = R));
                break;
              case 'value':
                (R !== B && (Nt = !0), (f = R));
                break;
              case 'defaultValue':
                (R !== B && (Nt = !0), (p = R));
                break;
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (R != null) throw Error(r(137, e));
                break;
              default:
                R !== B && Vt(t, e, C, R, a, B);
            }
        }
        Bo(t, f, p, T, D, z, u, s);
        return;
      case 'select':
        R = f = p = C = null;
        for (u in n)
          if (((T = n[u]), n.hasOwnProperty(u) && T != null))
            switch (u) {
              case 'value':
                break;
              case 'multiple':
                R = T;
              default:
                a.hasOwnProperty(u) || Vt(t, e, u, null, a, T);
            }
        for (s in a)
          if (((u = a[s]), (T = n[s]), a.hasOwnProperty(s) && (u != null || T != null)))
            switch (s) {
              case 'value':
                (u !== T && (Nt = !0), (C = u));
                break;
              case 'defaultValue':
                (u !== T && (Nt = !0), (p = u));
                break;
              case 'multiple':
                (u !== T && (Nt = !0), (f = u));
              default:
                u !== T && Vt(t, e, s, u, a, T);
            }
        ((e = p),
          (n = f),
          (a = R),
          C != null
            ? mi(t, !!n, C, !1)
            : !!a != !!n && (e != null ? mi(t, !!n, e, !0) : mi(t, !!n, n ? [] : '', !1)));
        return;
      case 'textarea':
        R = C = null;
        for (p in n)
          if (((s = n[p]), n.hasOwnProperty(p) && s != null && !a.hasOwnProperty(p)))
            switch (p) {
              case 'value':
                break;
              case 'children':
                break;
              default:
                Vt(t, e, p, null, a, s);
            }
        for (f in a)
          if (((s = a[f]), (u = n[f]), a.hasOwnProperty(f) && (s != null || u != null)))
            switch (f) {
              case 'value':
                (s !== u && (Nt = !0), (C = s));
                break;
              case 'defaultValue':
                (s !== u && (Nt = !0), (R = s));
                break;
              case 'children':
                break;
              case 'dangerouslySetInnerHTML':
                if (s != null) throw Error(r(91));
                break;
              default:
                s !== u && Vt(t, e, f, s, a, u);
            }
        nd(t, C, R);
        return;
      case 'option':
        for (var J in n)
          if (((C = n[J]), n.hasOwnProperty(J) && C != null && !a.hasOwnProperty(J)))
            switch (J) {
              case 'selected':
                t.selected = !1;
                break;
              default:
                Vt(t, e, J, null, a, C);
            }
        for (T in a)
          if (((C = a[T]), (R = n[T]), a.hasOwnProperty(T) && C !== R && (C != null || R != null)))
            switch (T) {
              case 'selected':
                (C !== R && (Nt = !0),
                  (t.selected = C && typeof C != 'function' && typeof C != 'symbol'));
                break;
              default:
                Vt(t, e, T, C, a, R);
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
        for (var $ in n)
          ((C = n[$]),
            n.hasOwnProperty($) && C != null && !a.hasOwnProperty($) && Vt(t, e, $, null, a, C));
        for (D in a)
          if (((C = a[D]), (R = n[D]), a.hasOwnProperty(D) && C !== R && (C != null || R != null)))
            switch (D) {
              case 'children':
              case 'dangerouslySetInnerHTML':
                if (C != null) throw Error(r(137, e));
                break;
              default:
                Vt(t, e, D, C, a, R);
            }
        return;
      default:
        if (Lo(e)) {
          for (var ht in n)
            ((C = n[ht]),
              n.hasOwnProperty(ht) &&
                C !== void 0 &&
                !a.hasOwnProperty(ht) &&
                Bc(t, e, ht, void 0, a, C));
          for (z in a)
            ((C = a[z]),
              (R = n[z]),
              !a.hasOwnProperty(z) ||
                C === R ||
                (C === void 0 && R === void 0) ||
                Bc(t, e, z, C, a, R));
          return;
        }
    }
    for (var M in n)
      ((C = n[M]),
        n.hasOwnProperty(M) && C != null && !a.hasOwnProperty(M) && Vt(t, e, M, null, a, C));
    for (B in a)
      ((C = a[B]),
        (R = n[B]),
        !a.hasOwnProperty(B) || C === R || (C == null && R == null) || Vt(t, e, B, C, a, R));
  }
  function f0(t) {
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
  function Dx() {
    if (typeof performance.getEntriesByType == 'function') {
      for (
        var t = 0, e = 0, n = performance.getEntriesByType('resource'), a = 0;
        a < n.length;
        a++
      ) {
        var s = n[a],
          u = s.transferSize,
          f = s.initiatorType,
          p = s.duration;
        if (u && p && f0(f)) {
          for (f = 0, p = s.responseEnd, a += 1; a < n.length; a++) {
            var T = n[a],
              D = T.startTime;
            if (D > p) break;
            var z = T.transferSize,
              B = T.initiatorType;
            z && f0(B) && ((T = T.responseEnd), (f += z * (T < p ? 1 : (p - D) / (T - D))));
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
  var Hc = null,
    Lc = null;
  function Jl(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function h0(t) {
    switch (t) {
      case 'http://www.w3.org/2000/svg':
        return 1;
      case 'http://www.w3.org/1998/Math/MathML':
        return 2;
      default:
        return 0;
    }
  }
  function d0(t, e) {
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
  function m0(t, e, n, a) {
    return ((n = Jl(n).createElement(t)), (n[he] = a), (n[ze] = e), ge(n, t, e), le(n), n);
  }
  function Yc(t, e) {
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
  var qc = null;
  function Nx() {
    var t = window.event;
    return t && t.type === 'popstate' ? (t === qc ? !1 : ((qc = t), !0)) : ((qc = null), !1);
  }
  var Gc = typeof setTimeout == 'function' ? setTimeout : void 0,
    Ox = typeof clearTimeout == 'function' ? clearTimeout : void 0,
    y0 = typeof Promise == 'function' ? Promise : void 0,
    p0 = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : Gc,
    wx =
      typeof queueMicrotask == 'function'
        ? queueMicrotask
        : typeof y0 < 'u'
          ? function (t) {
              return y0.resolve(null).then(t).catch(Rx);
            }
          : Gc;
  function Rx(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function xa(t) {
    return t === 'head';
  }
  function g0(t, e) {
    var n = e,
      a = 0;
    do {
      var s = n.nextSibling;
      if ((t.removeChild(n), s && s.nodeType === 8))
        if (((n = s.data), n === '/$' || n === '/&')) {
          if (a === 0) {
            (t.removeChild(s), $i(e));
            return;
          }
          a--;
        } else if (n === '$' || n === '$?' || n === '$~' || n === '$!' || n === '&') a++;
        else if (n === 'html') Fc(t.ownerDocument.documentElement);
        else if (n === 'head') {
          ((n = t.ownerDocument.head), Fc(n));
          for (var u = n.firstChild; u;) {
            var f = u.nextSibling,
              p = u.nodeName;
            (u[fl] ||
              p === 'SCRIPT' ||
              p === 'STYLE' ||
              (p === 'LINK' && u.rel.toLowerCase() === 'stylesheet') ||
              n.removeChild(u),
              (u = f));
          }
        } else n === 'body' && Fc(t.ownerDocument.body);
      n = s;
    } while (n);
    $i(e);
  }
  function v0(t, e) {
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
  function S0(t, e, n) {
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
  function x0(t, e) {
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
  function zx(t, e, n) {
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
  function Xc(t) {
    var e = t.getBoundingClientRect(),
      n = getComputedStyle(t);
    return zx(e, n, t);
  }
  function _x(t) {
    return t.documentElement.clientHeight;
  }
  function Vx(t) {
    (this.addEventListener('load', t), this.addEventListener('error', t));
  }
  function jx(t, e, n, a, s, u, f, p, T) {
    var D = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var z = D.startViewTransition({
        update: function () {
          var C = D.defaultView,
            R = C.navigation && C.navigation.transition,
            J = D.fonts.status;
          a();
          var $ = [];
          if (
            (J === 'loaded' && (_x(D), D.fonts.status === 'loading' && $.push(D.fonts.ready)),
            (J = $.length),
            t !== null)
          )
            for (var ht = t.suspenseyImages, M = 0, b = 0; b < ht.length; b++) {
              var w = ht[b];
              if (!w.complete) {
                var U = w.getBoundingClientRect();
                if (0 < U.bottom && 0 < U.right && U.top < C.innerHeight && U.left < C.innerWidth) {
                  if (((M += q0(w)), M > Lu)) {
                    $.length = J;
                    break;
                  }
                  ((w = new Promise(Vx.bind(w))), $.push(w));
                }
              }
            }
          if (0 < $.length)
            return (
              (C = Promise.race([
                Promise.all($),
                new Promise(function (P) {
                  return setTimeout(P, 500);
                }),
              ]).then(s, s)),
              (R ? Promise.allSettled([R.finished, C]) : C).then(u, u)
            );
          if ((s(), R)) return R.finished.then(u, u);
          u();
        },
        types: n,
      });
      D.__reactViewTransition = z;
      var B = [];
      return (
        z.ready.then(
          function () {
            for (
              var C = D.documentElement.getAnimations({ subtree: !0 }), R = 0;
              R < C.length;
              R++
            ) {
              var J = C[R],
                $ = J.effect,
                ht = $.pseudoElement;
              if (ht != null && ht.startsWith('::view-transition')) {
                (B.push(J), (J = $.getKeyframes()));
                for (var M = (ht = void 0), b = !0, w = 0; w < J.length; w++) {
                  var U = J[w],
                    P = U.width;
                  if (ht === void 0) ht = P;
                  else if (ht !== P) {
                    b = !1;
                    break;
                  }
                  if (((P = U.height), M === void 0)) M = P;
                  else if (M !== P) {
                    b = !1;
                    break;
                  }
                  (delete U.width, delete U.height, U.transform === 'none' && delete U.transform);
                }
                b &&
                  ht !== void 0 &&
                  M !== void 0 &&
                  ($.setKeyframes(J),
                  (b = getComputedStyle($.target, $.pseudoElement)),
                  b.width !== ht || b.height !== M) &&
                  ((b = J[0]),
                  (b.width = ht),
                  (b.height = M),
                  (b = J[J.length - 1]),
                  (b.width = ht),
                  (b.height = M),
                  $.setKeyframes(J));
              }
            }
            f();
          },
          function (C) {
            D.__reactViewTransition === z && (D.__reactViewTransition = null);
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
        z.finished.finally(function () {
          for (var C = 0; C < B.length; C++) B[C].cancel();
          (D.__reactViewTransition === z && (D.__reactViewTransition = null), p());
        }),
        z
      );
    } catch {
      return (a(), s(), f(), null);
    }
  }
  function $a(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = '::view-transition-' + t + '(' + e + ')'));
  }
  (($a.prototype.animate = function (t, e) {
    return (
      (e = typeof e == 'number' ? { duration: e } : K({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    ($a.prototype.getAnimations = function () {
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
    ($a.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function T0(t) {
    return {
      name: t,
      group: new $a('group', t),
      imagePair: new $a('image-pair', t),
      old: new $a('old', t),
      new: new $a('new', t),
    };
  }
  function ke(t) {
    ((this._fragmentFiber = t), (this._observers = this._eventListeners = null));
  }
  ke.prototype.addEventListener = function (t, e, n) {
    var a = null,
      s = null;
    if (!(
      n != null &&
      typeof n != 'boolean' &&
      ((a = n.signal || null), a !== null && a.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (E0(u, t, e, n) === -1) {
        var f = this,
          p = e;
        (n != null &&
          typeof n != 'boolean' &&
          n.once === !0 &&
          (p = function (T) {
            (f.removeEventListener(t, e, n),
              typeof e == 'function' ? e.call(this, T) : e.handleEvent(T));
          }),
          a !== null &&
            ((s = f.removeEventListener.bind(f, t, e, n)),
            a.addEventListener('abort', s, { once: !0 }),
            (s = a.removeEventListener.bind(a, 'abort', s))),
          (a = Ki(n)),
          u.push({ type: t, listener: e, optionsOrUseCapture: n, attachedListener: p, cleanup: s }),
          y(this._fragmentFiber.child, !1, Ux, t, p, a));
      }
      this._eventListeners = u;
    }
  };
  function Ux(t, e, n, a) {
    return (_(t).addEventListener(e, n, a), !1);
  }
  ke.prototype.removeEventListener = function (t, e, n) {
    var a = this._eventListeners;
    if (a !== null && ((e = E0(a, t, e, n)), e !== -1)) {
      var s = a[e];
      n = s.attachedListener;
      var u = s.cleanup;
      ((s = Ki(s.optionsOrUseCapture)),
        y(this._fragmentFiber.child, !1, Bx, t, n, s),
        a.splice(e, 1),
        u !== null && u());
    }
  };
  function Bx(t, e, n, a) {
    return (_(t).removeEventListener(e, n, a), !1);
  }
  function Ki(t) {
    return t != null && typeof t != 'boolean' && (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function b0(t) {
    return t == null
      ? 'c=0'
      : typeof t == 'boolean'
        ? 'c=' + (t ? '1' : '0')
        : 'c=' + (t.capture ? '1' : '0');
  }
  function E0(t, e, n, a) {
    if (t.length === 0) return -1;
    a = b0(a);
    for (var s = 0; s < t.length; s++) {
      var u = t[s];
      if (u.type === e && u.listener === n && b0(u.optionsOrUseCapture) === a) return s;
    }
    return -1;
  }
  ((ke.prototype.dispatchEvent = function (t) {
    var e = x(this._fragmentFiber);
    if (e === null) return !0;
    e = _(e);
    var n = this._eventListeners;
    if ((n !== null && 0 < n.length) || !t.bubbles) {
      var a = e.nodeType === 9 ? e.createComment('') : document.createTextNode('');
      if (n)
        for (var s = 0; s < n.length; s++) {
          var u = n[s];
          a.addEventListener(u.type, u.attachedListener, Ki(u.optionsOrUseCapture));
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), n))
        for (s = 0; s < n.length; s++)
          ((u = n[s]),
            a.removeEventListener(u.type, u.attachedListener, Ki(u.optionsOrUseCapture)));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    (ke.prototype.focus = function (t) {
      y(this._fragmentFiber.child, !0, A0, t, void 0, void 0);
    }));
  function A0(t, e) {
    return t.tag === 6 ? !1 : ((t = _(t)), Px(t, e));
  }
  ke.prototype.focusLast = function (t) {
    var e = [];
    y(this._fragmentFiber.child, !0, Qc, e, void 0, void 0);
    for (var n = e.length - 1; 0 <= n && !A0(e[n], t); n--);
  };
  function Qc(t, e) {
    return (e.push(t), !1);
  }
  ke.prototype.blur = function () {
    var t = x(this._fragmentFiber);
    t !== null &&
      ((t = _(t)),
      (t = Jl(t).activeElement),
      t !== null && y(this._fragmentFiber.child, !1, Hx, t, void 0, void 0));
  };
  function Hx(t, e) {
    return t.tag === 6 ? !1 : ((t = _(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  ke.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      y(this._fragmentFiber.child, !1, Lx, t, void 0, void 0));
  };
  function Lx(t, e) {
    return (t.tag === 6 || ((t = _(t)), e.observe(t)), !1);
  }
  ke.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), y(this._fragmentFiber.child, !1, Yx, t, void 0, void 0));
      for (var n = (e = 0); n < yn.length; n++) {
        var a = yn[n];
        a.fragmentInstance === this && a.observer === t ? t.unobserve(a.instance) : (yn[e++] = a);
      }
      yn.length = e;
    }
  };
  function Yx(t, e) {
    return (t.tag === 6 || ((t = _(t)), e.unobserve(t)), !1);
  }
  var yn = [],
    Zc = !1;
  function qx(t, e, n) {
    (yn.push({ fragmentInstance: t, observer: e, instance: n }),
      Zc ||
        ((Zc = !0),
        Fx(function () {
          Zc = !1;
          var a = yn;
          yn = [];
          for (var s = 0; s < a.length; s++) {
            var u = a[s];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  ke.prototype.getClientRects = function () {
    var t = [];
    return (y(this._fragmentFiber.child, !1, Gx, t, void 0, void 0), t);
  };
  function Gx(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      (n.selectNodeContents(t), e.push.apply(e, n.getClientRects()));
    } else ((t = _(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  ((ke.prototype.getRootNode = function (t) {
    var e = x(this._fragmentFiber);
    return e === null ? this : _(e).getRootNode(t);
  }),
    (ke.prototype.compareDocumentPosition = function (t) {
      var e = x(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var n = [];
      y(this._fragmentFiber.child, !1, Qc, n, void 0, void 0);
      var a = _(e);
      if (n.length === 0) {
        if (((n = a), N(this._fragmentFiber))) {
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
              ((n = O(e)[1]),
              n === null
                ? (s = Node.DOCUMENT_POSITION_PRECEDING)
                : ((t = _(n).compareDocumentPosition(t)),
                  (s =
                    t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING
                      ? Node.DOCUMENT_POSITION_FOLLOWING
                      : Node.DOCUMENT_POSITION_PRECEDING))),
          (s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC)
        );
      }
      ((e = _(n[0])), (s = _(n[n.length - 1])));
      var u = N(this._fragmentFiber) ? e.parentElement : a;
      if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((a = u.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (u = u.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var f = e.compareDocumentPosition(t),
        p = s.compareDocumentPosition(t),
        T = f & Node.DOCUMENT_POSITION_CONTAINED_BY || p & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (p =
          a && u && f & Node.DOCUMENT_POSITION_FOLLOWING && p & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (a && e === t) || (u && s === t) || T || p
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!a && e === t) || (!u && s === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : f),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        Xx(e, this._fragmentFiber, n[0], n[n.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function Xx(t, e, n, a, s) {
    var u = Ra(s);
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
        for (u = e, e = x(e); u !== null;) {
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
          ((e = ot(n, u, F)),
          e === null ? (e = !1) : (y(e, !0, G, u, n), (u = j), (j = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === a) &&
            ((e = ot(a, u, F)),
            e === null ? (e = !1) : (y(e, !0, X, u, a), (u = j), (L = j = null), (e = u !== null))),
          e)
        : !1;
  }
  function C0(t, e) {
    var n = t.ownerDocument.createRange();
    (n.selectNodeContents(t),
      (t = n.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
      ));
  }
  ke.prototype.scrollIntoView = function (t) {
    if (typeof t == 'object') throw Error(r(566));
    var e = [];
    y(this._fragmentFiber.child, !1, Qc, e, void 0, void 0);
    var n = t !== !1;
    if (e.length === 0) {
      var a = O(this._fragmentFiber);
      if (((a = n ? a[1] || a[0] || x(this._fragmentFiber) : a[0] || a[1]), a === null)) return;
      if (a.tag === 6) {
        ((t = _(a)), C0(t, n));
        return;
      }
      if (((a = _(a)), a.nodeType !== 9)) {
        if (a.nodeType === 11) {
          ((n = 'host' in a ? a.host : null), n !== null && n.scrollIntoView(t));
          return;
        }
        a.scrollIntoView(t);
      }
    }
    for (a = n ? e.length - 1 : 0; a !== (n ? -1 : e.length);) {
      var s = e[a];
      (s.tag === 6 ? ((s = _(s)), C0(s, n)) : _(s).scrollIntoView(t), (a += n ? -1 : 1));
    }
  };
  function Qx(t, e) {
    return ((t = _(t)), M0(t, e), !1);
  }
  function M0(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()), t.reactFragments.add(e));
  }
  function D0(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.addEventListener(s.type, s.attachedListener, Ki(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          for (var f = 0, p = 0; p < yn.length; p++) {
            var T = yn[p];
            (T.fragmentInstance !== e || T.observer !== u || T.instance !== t) && (yn[f++] = T);
          }
          ((yn.length = f), u.observe(t));
        }),
      M0(t, e));
  }
  function Zx(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var s = n[a];
        t.removeEventListener(s.type, s.attachedListener, Ki(s.optionsOrUseCapture));
      }
    t.nodeType !== 3 &&
      ((n = e._observers),
      n !== null &&
        n.forEach(function (u) {
          typeof u.rootMargin == 'string' ? qx(e, u, t) : u.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function Kc(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var n = e;
      switch (((e = e.nextSibling), n.nodeName)) {
        case 'HTML':
        case 'HEAD':
        case 'BODY':
          (Kc(n), Ds(n));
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
  function Kx(t, e, n, a) {
    for (; t.nodeType === 1;) {
      var s = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== 'INPUT' || t.type !== 'hidden')) break;
      } else if (a) {
        if (!t[fl])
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
      if (((t = ln(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function Jx(t, e, n) {
    if (e === '') return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !n) ||
        ((t = ln(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function N0(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== 'INPUT' || t.type !== 'hidden') && !e) ||
        ((t = ln(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function Jc(t) {
    return t.data === '$?' || t.data === '$~';
  }
  function kc(t) {
    return t.data === '$!' || (t.data === '$?' && t.ownerDocument.readyState !== 'loading');
  }
  function kx(t, e) {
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
  function ln(t) {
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
  var Pc = null;
  function O0(t) {
    t = t.nextSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === '/$' || n === '/&') {
          if (e === 0) return ln(t.nextSibling);
          e--;
        } else (n !== '$' && n !== '$!' && n !== '$?' && n !== '$~' && n !== '&') || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function w0(t) {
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
  function Px(t, e) {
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
  function Fx(t) {
    p0(function () {
      p0(function (e) {
        return t(e);
      });
    });
  }
  function R0(t, e, n) {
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
  function z0(t, e, n) {
    for (var a in n) {
      var s = n[a];
      n.hasOwnProperty(a) && s != null && Vt(t, e, a, null, Cx, s);
    }
    (n.dangerouslySetInnerHTML != null && (t.textContent = ''),
      t.onclick === Sn && (t.onclick = null),
      Ds(t));
  }
  function Fc(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    Ds(t);
  }
  var sn = new Map(),
    _0 = new Set();
  function kl(t) {
    if (typeof t.getRootNode == 'function') {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var Fn = ut.d;
  ut.d = { f: Wx, r: $x, D: Ix, C: tT, L: eT, m: nT, X: iT, S: aT, M: lT };
  function Wx() {
    var t = Fn.f(),
      e = wu();
    return t || e;
  }
  function $x(t) {
    var e = fi(t);
    e !== null && e.tag === 5 && e.type === 'form' ? jm(e) : Fn.r(t);
  }
  var Ji = typeof document > 'u' ? null : document;
  function V0(t, e, n) {
    var a = Ji;
    if (a && typeof e == 'string' && e) {
      var s = We(e);
      ((s = 'link[rel="' + t + '"][href="' + s + '"]'),
        typeof n == 'string' && (s += '[crossorigin="' + n + '"]'),
        _0.has(s) ||
          (_0.add(s),
          (t = { rel: t, crossOrigin: n, href: e }),
          a.querySelector(s) === null &&
            ((e = a.createElement('link')), ge(e, 'link', t), le(e), a.head.appendChild(e))));
    }
  }
  function Ix(t) {
    (Fn.D(t), V0('dns-prefetch', t, null));
  }
  function tT(t, e) {
    (Fn.C(t, e), V0('preconnect', t, e));
  }
  function eT(t, e, n) {
    Fn.L(t, e, n);
    var a = Ji;
    if (a && t && e) {
      var s = 'link[rel="preload"][as="' + We(e) + '"]';
      e === 'image' && n && n.imageSrcSet
        ? ((s += '[imagesrcset="' + We(n.imageSrcSet) + '"]'),
          typeof n.imageSizes == 'string' && (s += '[imagesizes="' + We(n.imageSizes) + '"]'))
        : (s += '[href="' + We(t) + '"]');
      var u = s;
      switch (e) {
        case 'style':
          u = ki(t);
          break;
        case 'script':
          u = Pi(t);
      }
      if (!(
        sn.has(u) ||
        ((t = K(
          { rel: 'preload', href: e === 'image' && n && n.imageSrcSet ? void 0 : t, as: e },
          n
        )),
        sn.set(u, t),
        a.querySelector(s) !== null ||
          (e === 'style' && a.querySelector(Pl(u))) ||
          (e === 'script' && a.querySelector(Fl(u))))
      )) {
        var f = a.createElement('link');
        (ge(f, 'link', t),
          e === 'style' &&
            ((f[Ms] = !0),
            (f.onload = f.onerror =
              function () {
                Jh(f);
              })),
          le(f),
          a.head.appendChild(f));
      }
    }
  }
  function nT(t, e) {
    Fn.m(t, e);
    var n = Ji;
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
          u = Pi(t);
      }
      if (
        !sn.has(u) &&
        ((t = K({ rel: 'modulepreload', href: t }, e)), sn.set(u, t), n.querySelector(s) === null)
      ) {
        switch (a) {
          case 'audioworklet':
          case 'paintworklet':
          case 'serviceworker':
          case 'sharedworker':
          case 'worker':
          case 'script':
            if (n.querySelector(Fl(u))) return;
        }
        ((a = n.createElement('link')), ge(a, 'link', t), le(a), n.head.appendChild(a));
      }
    }
  }
  function aT(t, e, n) {
    Fn.S(t, e, n);
    var a = Ji;
    if (a && t) {
      var s = hi(a).hoistableStyles,
        u = ki(t);
      e = e || 'default';
      var f = s.get(u);
      if (!f) {
        var p = { loading: 0, preload: null };
        if ((f = a.querySelector(Pl(u)))) p.loading = 5;
        else {
          ((t = K({ rel: 'stylesheet', href: t, 'data-precedence': e }, n)),
            (n = sn.get(u)) && Wc(t, n));
          var T = (f = a.createElement('link'));
          (le(T),
            ge(T, 'link', t),
            (T._p = new Promise(function (D, z) {
              ((T.onload = D), (T.onerror = z));
            })),
            T.addEventListener('load', function () {
              p.loading |= 1;
            }),
            T.addEventListener('error', function () {
              p.loading |= 2;
            }),
            (p.loading |= 4),
            Bu(f, e, a));
        }
        ((f = { type: 'stylesheet', instance: f, count: 1, state: p }), s.set(u, f));
      }
    }
  }
  function iT(t, e) {
    Fn.X(t, e);
    var n = Ji;
    if (n && t) {
      var a = hi(n).hoistableScripts,
        s = Pi(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(Fl(s))),
        u ||
          ((t = K({ src: t, async: !0 }, e)),
          (e = sn.get(s)) && $c(t, e),
          (u = n.createElement('script')),
          le(u),
          ge(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function lT(t, e) {
    Fn.M(t, e);
    var n = Ji;
    if (n && t) {
      var a = hi(n).hoistableScripts,
        s = Pi(t),
        u = a.get(s);
      u ||
        ((u = n.querySelector(Fl(s))),
        u ||
          ((t = K({ src: t, async: !0, type: 'module' }, e)),
          (e = sn.get(s)) && $c(t, e),
          (u = n.createElement('script')),
          le(u),
          ge(u, 'link', t),
          n.head.appendChild(u)),
        (u = { type: 'script', instance: u, count: 1, state: null }),
        a.set(s, u));
    }
  }
  function j0(t, e, n, a) {
    var s = (s = Ht.current) ? kl(s) : null;
    if (!s) throw Error(r(446));
    switch (t) {
      case 'meta':
      case 'title':
        return null;
      case 'style':
        return typeof n.precedence == 'string' && typeof n.href == 'string'
          ? ((n = ki(n.href)),
            (e = hi(s).hoistableStyles),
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
          t = ki(n.href);
          var u = hi(s).hoistableStyles,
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
              (u = s.querySelector(Pl(t)))
                ? u._p || ((f.instance = u), (f.state.loading = 5))
                : ((u = sn.get(t)),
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
                    sn.set(t, u)),
                  sT(s, t, u, f.state))),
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
            ? ((n = Pi(n)),
              (e = hi(s).hoistableScripts),
              (a = e.get(n)),
              a || ((a = { type: 'script', instance: null, count: 0, state: null }), e.set(n, a)),
              a)
            : { type: 'void', instance: null, count: 0, state: null }
        );
      default:
        throw Error(r(444, t));
    }
  }
  function ki(t) {
    return 'href="' + We(t) + '"';
  }
  function Pl(t) {
    return 'link[rel="stylesheet"][' + t + ']';
  }
  function U0(t) {
    return K({}, t, { 'data-precedence': t.precedence, precedence: null });
  }
  function sT(t, e, n, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + ']'))) {
      if (e[Ms] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement('link')),
        (e[Ms] = !0),
        (e.onload = e.onerror = Jh.bind(null, e)),
        ge(e, 'link', n),
        le(e),
        t.head.appendChild(e));
    ((a.preload = e),
      e.addEventListener('load', function () {
        return (a.loading |= 1);
      }),
      e.addEventListener('error', function () {
        return (a.loading |= 2);
      }));
  }
  function Pi(t) {
    return '[src="' + We(t) + '"]';
  }
  function Fl(t) {
    return 'script[async]' + t;
  }
  function B0(t, e, n) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case 'style':
          var a = t.querySelector('style[data-href~="' + We(n.href) + '"]');
          if (a) return ((e.instance = a), le(a), a);
          var s = K({}, n, {
            'data-href': n.href,
            'data-precedence': n.precedence,
            href: null,
            precedence: null,
          });
          return (
            (a = (t.ownerDocument || t).createElement('style')),
            le(a),
            ge(a, 'style', s),
            Bu(a, n.precedence, t),
            (e.instance = a)
          );
        case 'stylesheet':
          s = ki(n.href);
          var u = t.querySelector(Pl(s));
          if (u) return ((e.state.loading |= 4), (e.instance = u), le(u), u);
          ((a = U0(n)),
            (s = sn.get(s)) && Wc(a, s),
            (u = (t.ownerDocument || t).createElement('link')),
            le(u));
          var f = u;
          return (
            (f._p = new Promise(function (p, T) {
              ((f.onload = p), (f.onerror = T));
            })),
            ge(u, 'link', a),
            (e.state.loading |= 4),
            Bu(u, n.precedence, t),
            (e.instance = u)
          );
        case 'script':
          return (
            (u = Pi(n.src)),
            (s = t.querySelector(Fl(u)))
              ? ((e.instance = s), le(s), s)
              : ((a = n),
                (s = sn.get(u)) && ((a = K({}, n)), $c(a, s)),
                (t = t.ownerDocument || t),
                (s = t.createElement('script')),
                le(s),
                ge(s, 'link', a),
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
        ((a = e.instance), (e.state.loading |= 4), Bu(a, n.precedence, t));
    return e.instance;
  }
  function Bu(t, e, n) {
    for (
      var a = n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),
        s = a.length ? a[a.length - 1] : null,
        u = s,
        f = 0;
      f < a.length;
      f++
    ) {
      var p = a[f];
      if (p.dataset.precedence === e) u = p;
      else if (u !== s) break;
    }
    u
      ? u.parentNode.insertBefore(t, u.nextSibling)
      : ((e = n.nodeType === 9 ? n.head : n), e.insertBefore(t, e.firstChild));
  }
  function Wc(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function $c(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var Hu = null;
  function H0(t, e, n) {
    if (Hu === null) {
      var a = new Map(),
        s = (Hu = new Map());
      s.set(n, a);
    } else ((s = Hu), (a = s.get(n)), a || ((a = new Map()), s.set(n, a)));
    if (a.has(t)) return a;
    for (a.set(t, null), n = n.getElementsByTagName(t), s = 0; s < n.length; s++) {
      var u = n[s];
      if (
        !(u[fl] || u[he] || (t === 'link' && u.getAttribute('rel') === 'stylesheet')) &&
        u.namespaceURI !== 'http://www.w3.org/2000/svg'
      ) {
        var f = u.getAttribute(e) || '';
        f = t + f;
        var p = a.get(f);
        p ? p.push(u) : a.set(f, [u]);
      }
    }
    return a;
  }
  function Ic(t, e, n) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(n, e === 'title' ? t.querySelector('head > title') : null));
  }
  function uT(t, e, n) {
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
  function L0(t, e) {
    return t === 'img' && e.src != null && e.src !== '' && e.onLoad == null && e.loading !== 'lazy';
  }
  function Y0(t) {
    return !(t.type === 'stylesheet' && (t.state.loading & 3) === 0);
  }
  function q0(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == 'number' ? devicePixelRatio : 1) *
      0.25
    );
  }
  function G0(t, e) {
    typeof e.decode == 'function' &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += q0(e)), t.suspenseyImages.push(e)),
      (t = cT.bind(t)),
      e.decode().then(t, t));
  }
  function oT(t, e, n, a) {
    if (
      n.type === 'stylesheet' &&
      (typeof a.media != 'string' || matchMedia(a.media).matches !== !1) &&
      (n.state.loading & 4) === 0
    ) {
      if (n.instance === null) {
        var s = ki(a.href),
          u = e.querySelector(Pl(s));
        if (u) {
          ((e = u._p),
            e !== null &&
              typeof e == 'object' &&
              typeof e.then == 'function' &&
              (t.count++, (t = Wl.bind(t)), e.then(t, t)),
            (n.state.loading |= 4),
            (n.instance = u),
            le(u));
          return;
        }
        ((u = e.ownerDocument || e),
          (a = U0(a)),
          (s = sn.get(s)) && Wc(a, s),
          (u = u.createElement('link')),
          le(u));
        var f = u;
        ((f._p = new Promise(function (p, T) {
          ((f.onload = p), (f.onerror = T));
        })),
          ge(u, 'link', a),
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
  var Lu = 0;
  function rT(t, e) {
    return (
      t.stylesheets && t.count === 0 && qu(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (n) {
            var a = setTimeout(function () {
              if ((t.stylesheets && qu(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && Lu === 0 && (Lu = 62500 * Dx());
            var s = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && qu(t, t.stylesheets), t.unsuspend))
                ) {
                  var u = t.unsuspend;
                  ((t.unsuspend = null), u());
                }
              },
              (t.imgBytes > Lu ? 50 : 800) + e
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
  function X0(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) qu(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function Wl() {
    (this.count--, X0(this));
  }
  function cT() {
    (this.imgCount--, X0(this));
  }
  var Yu = null;
  function qu(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (Yu = new Map()), e.forEach(fT, t), (Yu = null), Wl.call(t)));
  }
  function fT(t, e) {
    if (!(e.state.loading & 4)) {
      var n = Yu.get(t);
      if (n) var a = n.get(null);
      else {
        ((n = new Map()), Yu.set(t, n));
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
  var Fi = {
    $$typeof: gt,
    Provider: null,
    Consumer: null,
    _currentValue: be,
    _currentValue2: be,
    _threadCount: 0,
  };
  function hT(t, e, n, a, s, u, f, p, T) {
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
      (this.expirationTimes = _o(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = _o(0)),
      (this.hiddenUpdates = _o(null)),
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
  function Q0(t, e, n, a, s, u, f, p, T, D, z, B) {
    return (
      (t = new hT(t, e, n, f, T, D, z, B, p)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = _e(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = mr()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: a, isDehydrated: n, cache: e }),
      vr(u),
      t
    );
  }
  function Z0(t) {
    return t ? ((t = bi), t) : bi;
  }
  function K0(t, e, n, a, s, u) {
    ((s = Z0(s)),
      a.context === null ? (a.context = s) : (a.pendingContext = s),
      (a = oa(e)),
      (a.payload = { element: n }),
      (u = u === void 0 ? null : u),
      u !== null && (a.callback = u),
      (n = ra(t, a, e)),
      n !== null && (Be(n, t, e), Nl(n, t, e)));
  }
  function J0(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function tf(t, e) {
    (J0(t, e), (t = t.alternate) && J0(t, e));
  }
  function k0(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = ja(t, 67108864);
      (e !== null && Be(e, t, 67108864), tf(t, 67108864));
    }
  }
  function P0(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Je();
      e = Vo(e);
      var n = ja(t, e);
      (n !== null && Be(n, t, e), tf(t, e));
    }
  }
  var Wi = !0;
  function dT(t, e, n, a) {
    var s = tt.T;
    tt.T = null;
    var u = ut.p;
    try {
      ((ut.p = 2), ef(t, e, n, a));
    } finally {
      ((ut.p = u), (tt.T = s));
    }
  }
  function mT(t, e, n, a) {
    var s = tt.T;
    tt.T = null;
    var u = ut.p;
    try {
      ((ut.p = 8), ef(t, e, n, a));
    } finally {
      ((ut.p = u), (tt.T = s));
    }
  }
  function ef(t, e, n, a) {
    if (Wi) {
      var s = nf(a);
      if (s === null) (Uc(t, e, a, Gu, n), W0(t, a));
      else if (pT(s, t, e, n, a)) a.stopPropagation();
      else if ((W0(t, a), e & 4 && -1 < yT.indexOf(t))) {
        for (; s !== null;) {
          var u = fi(s);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var f = wa(u.pendingLanes);
                  if (f !== 0) {
                    var p = u;
                    for (p.pendingLanes |= 2, p.entangledLanes |= 2; f;) {
                      var T = 1 << (31 - Ye(f));
                      ((p.entanglements[1] |= T), (f &= ~T));
                    }
                    (On(u), (Ot & 6) === 0 && ((Du = He() + 500), Ql(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((p = ja(u, 2)), p !== null && Be(p, u, 2), wu(), tf(u, 2));
            }
          if (((u = nf(a)), u === null && Uc(t, e, a, Gu, n), u === s)) break;
          s = u;
        }
        s !== null && a.stopPropagation();
      } else Uc(t, e, a, null, n);
    }
  }
  function nf(t) {
    return ((t = qo(t)), af(t));
  }
  var Gu = null;
  function af(t) {
    if (((Gu = null), (t = Ra(t)), t !== null)) {
      var e = d(t);
      if (e === null) t = null;
      else {
        var n = e.tag;
        if (n === 13) {
          if (((t = h(e)), t !== null)) return t;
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
    return ((Gu = t), null);
  }
  function F0(t) {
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
        switch (D1()) {
          case jh:
            return 2;
          case Uh:
            return 8;
          case Ts:
          case N1:
            return 32;
          case Bh:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var lf = !1,
    Ta = null,
    ba = null,
    Ea = null,
    $l = new Map(),
    Il = new Map(),
    Aa = [],
    yT =
      'mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset'.split(
        ' '
      );
  function W0(t, e) {
    switch (t) {
      case 'focusin':
      case 'focusout':
        Ta = null;
        break;
      case 'dragenter':
      case 'dragleave':
        ba = null;
        break;
      case 'mouseover':
      case 'mouseout':
        Ea = null;
        break;
      case 'pointerover':
      case 'pointerout':
        $l.delete(e.pointerId);
        break;
      case 'gotpointercapture':
      case 'lostpointercapture':
        Il.delete(e.pointerId);
    }
  }
  function ts(t, e, n, a, s, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: n,
          eventSystemFlags: a,
          nativeEvent: u,
          targetContainers: [s],
        }),
        e !== null && ((e = fi(e)), e !== null && k0(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        s !== null && e.indexOf(s) === -1 && e.push(s),
        t);
  }
  function pT(t, e, n, a, s) {
    switch (e) {
      case 'focusin':
        return ((Ta = ts(Ta, t, e, n, a, s)), !0);
      case 'dragenter':
        return ((ba = ts(ba, t, e, n, a, s)), !0);
      case 'mouseover':
        return ((Ea = ts(Ea, t, e, n, a, s)), !0);
      case 'pointerover':
        var u = s.pointerId;
        return ($l.set(u, ts($l.get(u) || null, t, e, n, a, s)), !0);
      case 'gotpointercapture':
        return ((u = s.pointerId), Il.set(u, ts(Il.get(u) || null, t, e, n, a, s)), !0);
    }
    return !1;
  }
  function $0(t) {
    var e = Ra(t.target);
    if (e !== null) {
      var n = d(e);
      if (n !== null) {
        if (((e = n.tag), e === 13)) {
          if (((e = h(n)), e !== null)) {
            ((t.blockedOn = e),
              Qh(t.priority, function () {
                P0(n);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = m(n)), e !== null)) {
            ((t.blockedOn = e),
              Qh(t.priority, function () {
                P0(n);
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
  function Xu(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var n = nf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var a = new n.constructor(n.type, n);
        ((Yo = a), n.target.dispatchEvent(a), (Yo = null));
      } else return ((e = fi(n)), e !== null && k0(e), (t.blockedOn = n), !1);
      e.shift();
    }
    return !0;
  }
  function I0(t, e, n) {
    Xu(t) && n.delete(e);
  }
  function gT() {
    ((lf = !1),
      Ta !== null && Xu(Ta) && (Ta = null),
      ba !== null && Xu(ba) && (ba = null),
      Ea !== null && Xu(Ea) && (Ea = null),
      $l.forEach(I0),
      Il.forEach(I0));
  }
  function Qu(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      lf || ((lf = !0), i.unstable_scheduleCallback(i.unstable_NormalPriority, gT)));
  }
  var Zu = null;
  function tp(t) {
    Zu !== t &&
      ((Zu = t),
      i.unstable_scheduleCallback(i.unstable_NormalPriority, function () {
        Zu === t && (Zu = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e],
            a = t[e + 1],
            s = t[e + 2];
          if (typeof a != 'function') {
            if (af(a || n) === null) continue;
            break;
          }
          var u = fi(n);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            Lr(u, { pending: !0, data: s, method: n.method, action: a }, a, s));
        }
      }));
  }
  function $i(t) {
    function e(T) {
      return Qu(T, t);
    }
    (Ta !== null && Qu(Ta, t),
      ba !== null && Qu(ba, t),
      Ea !== null && Qu(Ea, t),
      $l.forEach(e),
      Il.forEach(e));
    for (var n = 0; n < Aa.length; n++) {
      var a = Aa[n];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < Aa.length && ((n = Aa[0]), n.blockedOn === null);)
      ($0(n), n.blockedOn === null && Aa.shift());
    if (((n = (t.ownerDocument || t).$$reactFormReplay), n != null))
      for (a = 0; a < n.length; a += 3) {
        var s = n[a],
          u = n[a + 1],
          f = s[ze] || null;
        if (typeof u == 'function') f || tp(n);
        else if (f) {
          var p = null;
          if (u && u.hasAttribute('formAction')) {
            if (((s = u), (f = u[ze] || null))) p = f.formAction;
            else if (af(s) !== null) continue;
          } else p = f.action;
          (typeof p == 'function' ? (n[a + 1] = p) : (n.splice(a, 3), (a -= 3)), tp(n));
        }
      }
  }
  function ep() {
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
  function sf(t) {
    this._internalRoot = t;
  }
  ((Ku.prototype.render = sf.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(r(409));
      var n = e.current,
        a = Je();
      K0(n, a, t, e, null, null);
    }),
    (Ku.prototype.unmount = sf.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (K0(t.current, 2, null, t, null, null), wu(), (e[ci] = null));
        }
      }));
  function Ku(t) {
    this._internalRoot = t;
  }
  Ku.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = Xh();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Aa.length && e !== 0 && e < Aa[n].priority; n++);
      (Aa.splice(n, 0, t), n === 0 && $0(t));
    }
  };
  var np = l.version;
  if (np !== '19.3.1') throw Error(r(527, np, '19.3.1'));
  ut.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == 'function'
        ? Error(r(188))
        : ((t = Object.keys(t).join(',')), Error(r(268, t)));
    return ((t = S(e)), (t = t !== null ? v(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var vT = {
    bundleType: 0,
    version: '19.3.1',
    rendererPackageName: 'react-dom',
    currentDispatcherRef: tt,
    reconcilerVersion: '19.3.1',
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < 'u') {
    var Ju = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Ju.isDisabled && Ju.supportsFiber)
      try {
        ((ol = Ju.inject(vT)), (Le = Ju));
      } catch {}
  }
  return (
    (ns.createRoot = function (t, e) {
      if (!c(t)) throw Error(r(299));
      var n = !1,
        a = '',
        s = Zm,
        u = Km,
        f = Jm;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (n = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (s = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (f = e.onRecoverableError)),
        (e = Q0(t, 1, !1, null, null, n, a, null, s, u, f, ep)),
        (t[ci] = e.current),
        jc(t),
        new sf(e)
      );
    }),
    (ns.hydrateRoot = function (t, e, n) {
      if (!c(t)) throw Error(r(299));
      var a = !1,
        s = '',
        u = Zm,
        f = Km,
        p = Jm,
        T = null;
      return (
        n != null &&
          (n.unstable_strictMode === !0 && (a = !0),
          n.identifierPrefix !== void 0 && (s = n.identifierPrefix),
          n.onUncaughtError !== void 0 && (u = n.onUncaughtError),
          n.onCaughtError !== void 0 && (f = n.onCaughtError),
          n.onRecoverableError !== void 0 && (p = n.onRecoverableError),
          n.formState !== void 0 && (T = n.formState)),
        (e = Q0(t, 1, !0, e, n ?? null, a, s, T, u, f, p, ep)),
        (e.context = Z0(null)),
        (n = e.current),
        (a = Je()),
        (a = Vo(a)),
        (s = oa(a)),
        (s.callback = null),
        ra(n, s, a),
        (n = a),
        (e.current.lanes = n),
        cl(e, n),
        On(e),
        (t[ci] = e.current),
        jc(t),
        new Ku(e)
      );
    }),
    (ns.version = '19.3.1'),
    ns
  );
}
var hp;
function NT() {
  if (hp) return rf.exports;
  hp = 1;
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
  return (i(), (rf.exports = DT()), rf.exports);
}
var OT = NT();
const ih = H.createContext({});
function si(i) {
  const l = H.useRef(null);
  return (l.current === null && (l.current = i()), l.current);
}
const wT = typeof window < 'u',
  So = wT ? H.useLayoutEffect : H.useEffect,
  xo = H.createContext(null);
function lh(i, l) {
  i.indexOf(l) === -1 && i.push(l);
}
function oo(i, l) {
  const o = i.indexOf(l);
  o > -1 && i.splice(o, 1);
}
function RT([...i], l, o) {
  const r = l < 0 ? i.length + l : l;
  if (r >= 0 && r < i.length) {
    const c = o < 0 ? i.length + o : o,
      [d] = i.splice(l, 1);
    i.splice(c, 0, d);
  }
  return i;
}
const _n = (i, l, o) => (o > l ? l : o < i ? i : o);
let To = () => {};
const Na = {},
  Vg = (i) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(i),
  jg = (i) => typeof i == 'object' && i !== null,
  Ug = (i) => /^0[^.\s]+$/u.test(i);
function Bg(i) {
  let l;
  return () => (l === void 0 && (l = i()), l);
}
const on = (i) => i,
  gs = (...i) => i.reduce((l, o) => (r) => o(l(r))),
  ds = (i, l, o) => {
    const r = l - i;
    return r ? (o - i) / r : 1;
  };
class sh {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return (lh(this.subscriptions, l), () => oo(this.subscriptions, l));
  }
  notify(l, o, r) {
    const c = this.subscriptions.length;
    if (c)
      if (c === 1) this.subscriptions[0](l, o, r);
      else
        for (let d = 0; d < c; d++) {
          const h = this.subscriptions[d];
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
const Fe = (i) => i * 1e3,
  un = (i) => i / 1e3,
  Hg = (i, l) => (l ? i * (1e3 / l) : 0),
  Lg = (i, l, o) => (((1 - 3 * o + 3 * l) * i + (3 * o - 6 * l)) * i + 3 * l) * i,
  zT = 1e-7,
  _T = 12;
function VT(i, l, o, r, c) {
  let d,
    h,
    m = 0;
  do ((h = l + (o - l) / 2), (d = Lg(h, r, c) - i), d > 0 ? (o = h) : (l = h));
  while (Math.abs(d) > zT && ++m < _T);
  return h;
}
function vs(i, l, o, r) {
  if (i === l && o === r) return on;
  const c = (d) => VT(d, 0, 1, i, o);
  return (d) => (d === 0 || d === 1 ? d : Lg(c(d), l, r));
}
const Yg = (i) => (l) => (l <= 0.5 ? i(2 * l) / 2 : (2 - i(2 * (1 - l))) / 2),
  qg = (i) => (l) => 1 - i(1 - l),
  Gg = vs(0.33, 1.53, 0.69, 0.99),
  uh = qg(Gg),
  Xg = Yg(uh),
  Qg = (i) => (i >= 1 ? 1 : (i *= 2) < 1 ? 0.5 * uh(i) : 0.5 * (2 - Math.pow(2, -10 * (i - 1)))),
  oh = (i) => 1 - Math.sin(Math.acos(i)),
  Zg = qg(oh),
  Kg = Yg(oh),
  jT = vs(0.42, 0, 1, 1),
  UT = vs(0, 0, 0.58, 1),
  Jg = vs(0.42, 0, 0.58, 1),
  BT = (i) => Array.isArray(i) && typeof i[0] != 'number',
  kg = (i) => Array.isArray(i) && typeof i[0] == 'number',
  HT = {
    linear: on,
    easeIn: jT,
    easeInOut: Jg,
    easeOut: UT,
    circIn: oh,
    circInOut: Kg,
    circOut: Zg,
    backIn: uh,
    backInOut: Xg,
    backOut: Gg,
    anticipate: Qg,
  },
  LT = (i) => typeof i == 'string',
  dp = (i) => {
    if (kg(i)) {
      To(i.length === 4);
      const [l, o, r, c] = i;
      return vs(l, o, r, c);
    } else if (LT(i)) return HT[i];
    return i;
  },
  ku = [
    'setup',
    'read',
    'resolveKeyframes',
    'preUpdate',
    'update',
    'preRender',
    'render',
    'postRender',
  ];
function YT(i) {
  let l = new Set(),
    o = new Set(),
    r = !1,
    c = !1;
  const d = new WeakSet();
  let h = { delta: 0, timestamp: 0, isProcessing: !1 };
  function m(S) {
    (d.has(S) && (g.schedule(S), i()), S(h));
  }
  const g = {
    schedule: (S, v = !1, y = !1) => {
      const N = y && r ? l : o;
      return (v && d.add(S), N.add(S), S);
    },
    cancel: (S) => {
      (o.delete(S), d.delete(S));
    },
    process: (S) => {
      if (((h = S), r)) {
        c = !0;
        return;
      }
      r = !0;
      const v = l;
      ((l = o), (o = v), l.forEach(m), l.clear(), (r = !1), c && ((c = !1), g.process(S)));
    },
  };
  return g;
}
const qT = 40;
function Pg(i, l) {
  let o = !1,
    r = !0;
  const c = { delta: 0, timestamp: 0, isProcessing: !1 },
    d = () => (o = !0),
    h = ku.reduce((G, X) => ((G[X] = YT(d)), G), {}),
    {
      setup: m,
      read: g,
      resolveKeyframes: S,
      preUpdate: v,
      update: y,
      preRender: x,
      render: N,
      postRender: O,
    } = h,
    V = () => {
      const G = Na.useManualTiming,
        X = G ? c.timestamp : performance.now();
      ((o = !1),
        G || (c.delta = r ? 1e3 / 60 : Math.max(Math.min(X - c.timestamp, qT), 1)),
        (c.timestamp = X),
        (c.isProcessing = !0),
        m.process(c),
        g.process(c),
        S.process(c),
        v.process(c),
        y.process(c),
        x.process(c),
        N.process(c),
        O.process(c),
        (c.isProcessing = !1),
        o && l && ((r = !1), i(V)));
    },
    _ = () => {
      ((o = !0), (r = !0), c.isProcessing || i(V));
    };
  return {
    schedule: ku.reduce((G, X) => {
      const F = h[X];
      return ((G[X] = (ot, K = !1, Q = !1) => (o || _(), F.schedule(ot, K, Q))), G);
    }, {}),
    cancel: (G) => {
      for (let X = 0; X < ku.length; X++) h[ku[X]].cancel(G);
    },
    state: c,
    steps: h,
  };
}
const {
  schedule: Bt,
  cancel: $n,
  state: Se,
  steps: df,
} = Pg(typeof requestAnimationFrame < 'u' ? requestAnimationFrame : on, !0);
let to;
function GT() {
  to = void 0;
}
const Oe = {
    now: () => (
      to === void 0 &&
        Oe.set(Se.isProcessing || Na.useManualTiming ? Se.timestamp : performance.now()),
      to
    ),
    set: (i) => {
      ((to = i), queueMicrotask(GT));
    },
  },
  Fg = (i) => (l) => typeof l == 'string' && l.startsWith(i),
  Wg = Fg('--'),
  XT = Fg('var(--'),
  rh = (i) => (XT(i) ? QT.test(i.split('/*')[0].trim()) : !1),
  QT = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function mp(i) {
  return typeof i != 'string' ? !1 : i.split('/*')[0].includes('var(--');
}
const il = { test: (i) => typeof i == 'number', parse: parseFloat, transform: (i) => i },
  ms = { ...il, transform: (i) => _n(0, 1, i) },
  Pu = { ...il, default: 1 },
  ss = (i) => Math.round(i * 1e5) / 1e5,
  ch = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function ZT(i) {
  return i == null;
}
const KT =
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
  fh = (i, l) => (o) =>
    !!(
      (typeof o == 'string' && KT.test(o) && o.startsWith(i)) ||
      (l && !ZT(o) && Object.prototype.hasOwnProperty.call(o, l))
    ),
  $g = (i, l, o) => (r) => {
    if (typeof r != 'string') return r;
    const [c, d, h, m] = r.match(ch);
    return {
      [i]: parseFloat(c),
      [l]: parseFloat(d),
      [o]: parseFloat(h),
      alpha: m !== void 0 ? parseFloat(m) : 1,
    };
  },
  JT = (i) => _n(0, 255, i),
  mf = { ...il, transform: (i) => Math.round(JT(i)) },
  ei = {
    test: fh('rgb', 'red'),
    parse: $g('red', 'green', 'blue'),
    transform: ({ red: i, green: l, blue: o, alpha: r = 1 }) =>
      'rgba(' +
      mf.transform(i) +
      ', ' +
      mf.transform(l) +
      ', ' +
      mf.transform(o) +
      ', ' +
      ss(ms.transform(r)) +
      ')',
  };
function kT(i) {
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
const wf = { test: fh('#'), parse: kT, transform: ei.transform },
  Ss = (i) => ({
    test: (l) => typeof l == 'string' && l.endsWith(i) && l.split(' ').length === 1,
    parse: parseFloat,
    transform: (l) => `${l}${i}`,
  }),
  Wn = Ss('deg'),
  zn = Ss('%'),
  I = Ss('px'),
  PT = Ss('vh'),
  FT = Ss('vw'),
  yp = { ...zn, parse: (i) => zn.parse(i) / 100, transform: (i) => zn.transform(i * 100) },
  tl = {
    test: fh('hsl', 'hue'),
    parse: $g('hue', 'saturation', 'lightness'),
    transform: ({ hue: i, saturation: l, lightness: o, alpha: r = 1 }) =>
      'hsla(' +
      Math.round(i) +
      ', ' +
      zn.transform(ss(l)) +
      ', ' +
      zn.transform(ss(o)) +
      ', ' +
      ss(ms.transform(r)) +
      ')',
  },
  ne = {
    test: (i) => ei.test(i) || wf.test(i) || tl.test(i),
    parse: (i) => (ei.test(i) ? ei.parse(i) : tl.test(i) ? tl.parse(i) : wf.parse(i)),
    transform: (i) =>
      typeof i == 'string' ? i : i.hasOwnProperty('red') ? ei.transform(i) : tl.transform(i),
    getAnimatableNone: (i) => {
      const l = ne.parse(i);
      return ((l.alpha = 0), ne.transform(l));
    },
  },
  WT =
    /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function $T(i) {
  var l, o;
  return (
    isNaN(i) &&
    typeof i == 'string' &&
    (((l = i.match(ch)) == null ? void 0 : l.length) || 0) +
      (((o = i.match(WT)) == null ? void 0 : o.length) || 0) >
      0
  );
}
const Ig = 'number',
  tv = 'color',
  IT = 'var',
  tb = 'var(',
  pp = '${}',
  eb =
    /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function al(i) {
  const l = i.toString(),
    o = [],
    r = { color: [], number: [], var: [] },
    c = [];
  let d = 0;
  const m = l
    .replace(
      eb,
      (g) => (
        ne.test(g)
          ? (r.color.push(d), c.push(tv), o.push(ne.parse(g)))
          : g.startsWith(tb)
            ? (r.var.push(d), c.push(IT), o.push(g))
            : (r.number.push(d), c.push(Ig), o.push(parseFloat(g))),
        ++d,
        pp
      )
    )
    .split(pp);
  return { values: o, split: m, indexes: r, types: c };
}
function nb(i) {
  return al(i).values;
}
function ev({ split: i, types: l }) {
  const o = i.length;
  return (r) => {
    let c = '';
    for (let d = 0; d < o; d++)
      if (((c += i[d]), r[d] !== void 0)) {
        const h = l[d];
        h === Ig ? (c += ss(r[d])) : h === tv ? (c += ne.transform(r[d])) : (c += r[d]);
      }
    return c;
  };
}
function ab(i) {
  return ev(al(i));
}
const ib = (i) => (typeof i == 'number' ? 0 : ne.test(i) ? ne.getAnimatableNone(i) : i),
  lb = (i, l) => (typeof i == 'number' ? (l != null && l.trim().endsWith('/') ? i : 0) : ib(i));
function sb(i) {
  const l = al(i);
  return ev(l)(l.values.map((r, c) => lb(r, l.split[c])));
}
const vn = { test: $T, parse: nb, createTransformer: ab, getAnimatableNone: sb };
function yf(i, l, o) {
  return (
    o < 0 && (o += 1),
    o > 1 && (o -= 1),
    o < 1 / 6 ? i + (l - i) * 6 * o : o < 1 / 2 ? l : o < 2 / 3 ? i + (l - i) * (2 / 3 - o) * 6 : i
  );
}
function ub({ hue: i, saturation: l, lightness: o, alpha: r }) {
  ((i /= 360), (l /= 100), (o /= 100));
  let c = 0,
    d = 0,
    h = 0;
  if (!l) c = d = h = o;
  else {
    const m = o < 0.5 ? o * (1 + l) : o + l - o * l,
      g = 2 * o - m;
    ((c = yf(g, m, i + 1 / 3)), (d = yf(g, m, i)), (h = yf(g, m, i - 1 / 3)));
  }
  return {
    red: Math.round(c * 255),
    green: Math.round(d * 255),
    blue: Math.round(h * 255),
    alpha: r,
  };
}
function ro(i, l) {
  return (o) => (o > 0 ? l : i);
}
const Ut = (i, l, o) => i + (l - i) * o,
  pf = (i, l, o) => {
    const r = i * i,
      c = o * (l * l - r) + r;
    return c < 0 ? 0 : Math.sqrt(c);
  },
  ob = [wf, ei, tl],
  rb = (i) => ob.find((l) => l.test(i));
function gp(i) {
  const l = rb(i);
  if (!l) return !1;
  let o = l.parse(i);
  return (l === tl && (o = ub(o)), o);
}
const vp = (i, l) => {
    const o = gp(i),
      r = gp(l);
    if (!o || !r) return ro(i, l);
    const c = { ...o };
    return (d) => (
      (c.red = pf(o.red, r.red, d)),
      (c.green = pf(o.green, r.green, d)),
      (c.blue = pf(o.blue, r.blue, d)),
      (c.alpha = Ut(o.alpha, r.alpha, d)),
      ei.transform(c)
    );
  },
  Rf = new Set(['none', 'hidden']);
function cb(i, l) {
  return Rf.has(i) ? (o) => (o <= 0 ? i : l) : (o) => (o >= 1 ? l : i);
}
function fb(i, l) {
  return (o) => Ut(i, l, o);
}
function hh(i) {
  return typeof i == 'number'
    ? fb
    : typeof i == 'string'
      ? rh(i)
        ? ro
        : ne.test(i)
          ? vp
          : mb
      : Array.isArray(i)
        ? nv
        : typeof i == 'object'
          ? ne.test(i)
            ? vp
            : hb
          : ro;
}
function nv(i, l) {
  const o = [...i],
    r = o.length,
    c = i.map((d, h) => hh(d)(d, l[h]));
  return (d) => {
    for (let h = 0; h < r; h++) o[h] = c[h](d);
    return o;
  };
}
function hb(i, l) {
  const o = { ...i, ...l },
    r = {};
  for (const c in o) i[c] !== void 0 && l[c] !== void 0 && (r[c] = hh(i[c])(i[c], l[c]));
  return (c) => {
    for (const d in r) o[d] = r[d](c);
    return o;
  };
}
function db(i, l) {
  const o = [],
    r = { color: 0, var: 0, number: 0 };
  for (let c = 0; c < l.values.length; c++) {
    const d = l.types[c],
      h = i.indexes[d][r[d]],
      m = i.values[h] ?? 0;
    ((o[c] = m), r[d]++);
  }
  return o;
}
const mb = (i, l) => {
  const o = vn.createTransformer(l),
    r = al(i),
    c = al(l);
  return r.indexes.var.length === c.indexes.var.length &&
    r.indexes.color.length === c.indexes.color.length &&
    r.indexes.number.length >= c.indexes.number.length
    ? (Rf.has(i) && !c.values.length) || (Rf.has(l) && !r.values.length)
      ? cb(i, l)
      : gs(nv(db(r, c), c.values), o)
    : ro(i, l);
};
function av(i, l, o) {
  return typeof i == 'number' && typeof l == 'number' && typeof o == 'number'
    ? Ut(i, l, o)
    : hh(i)(i, l);
}
const yb = (i) => {
    const l = ({ timestamp: o }) => i(o);
    return {
      start: (o = !0) => Bt.update(l, o),
      stop: () => $n(l),
      now: () => (Se.isProcessing ? Se.timestamp : Oe.now()),
    };
  },
  iv = (i, l, o = 10) => {
    let r = '';
    const c = Math.max(Math.round(l / o), 2);
    for (let d = 0; d < c; d++) r += Math.round(i(d / (c - 1)) * 1e4) / 1e4 + ', ';
    return `linear(${r.substring(0, r.length - 2)})`;
  },
  co = 2e4;
function dh(i) {
  let l = 0;
  const o = 50;
  let r = i.next(l);
  for (; !r.done && l < co;) ((l += o), (r = i.next(l)));
  return l >= co ? 1 / 0 : l;
}
function pb(i, l = 100, o) {
  const r = o({ ...i, keyframes: [0, l] }),
    c = Math.min(dh(r), co);
  return { type: 'keyframes', ease: (d) => r.next(c * d).value / l, duration: un(c) };
}
const Jt = {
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
function zf(i, l) {
  return i * Math.sqrt(1 - l * l);
}
const gb = 12;
function vb(i, l, o) {
  let r = o;
  for (let c = 1; c < gb; c++) r = r - i(r) / l(r);
  return r;
}
const gf = 0.001;
function Sb({
  duration: i = Jt.duration,
  bounce: l = Jt.bounce,
  velocity: o = Jt.velocity,
  mass: r = Jt.mass,
}) {
  let c,
    d,
    h = 1 - l;
  ((h = _n(Jt.minDamping, Jt.maxDamping, h)),
    (i = _n(Jt.minDuration, Jt.maxDuration, un(i))),
    h < 1
      ? ((c = (S) => {
          const v = S * h,
            y = v * i,
            x = v - o,
            N = zf(S, h),
            O = Math.exp(-y);
          return gf - (x / N) * O;
        }),
        (d = (S) => {
          const y = S * h * i,
            x = y * o + o,
            N = Math.pow(h, 2) * Math.pow(S, 2) * i,
            O = Math.exp(-y),
            V = zf(Math.pow(S, 2), h);
          return ((-c(S) + gf > 0 ? -1 : 1) * ((x - N) * O)) / V;
        }))
      : ((c = (S) => {
          const v = Math.exp(-S * i),
            y = (S - o) * i + 1;
          return -gf + v * y;
        }),
        (d = (S) => {
          const v = Math.exp(-S * i),
            y = (o - S) * (i * i);
          return v * y;
        })));
  const m = 5 / i,
    g = vb(c, d, m);
  if (((i = Fe(i)), isNaN(g))) return { stiffness: Jt.stiffness, damping: Jt.damping, duration: i };
  {
    const S = Math.pow(g, 2) * r;
    return { stiffness: S, damping: h * 2 * Math.sqrt(r * S), duration: i };
  }
}
const xb = ['duration', 'bounce'],
  Tb = ['stiffness', 'damping', 'mass'];
function Sp(i, l) {
  return l.some((o) => i[o] !== void 0);
}
function bb(i) {
  let l = {
    velocity: Jt.velocity,
    stiffness: Jt.stiffness,
    damping: Jt.damping,
    mass: Jt.mass,
    isResolvedFromDuration: !1,
    ...i,
  };
  if (!Sp(i, Tb) && Sp(i, xb))
    if (((l.velocity = 0), i.visualDuration)) {
      const o = i.visualDuration,
        r = (2 * Math.PI) / (o * 1.2),
        c = r * r,
        d = 2 * _n(0.05, 1, 1 - (i.bounce || 0)) * Math.sqrt(c);
      l = { ...l, mass: Jt.mass, stiffness: c, damping: d };
    } else {
      const o = Sb({ ...i, velocity: 0 });
      ((l = { ...l, ...o, mass: Jt.mass }), (l.isResolvedFromDuration = !0));
    }
  return l;
}
function fo(i = Jt.visualDuration, l = Jt.bounce) {
  const o = typeof i != 'object' ? { visualDuration: i, keyframes: [0, 1], bounce: l } : i;
  let { restSpeed: r, restDelta: c } = o;
  const d = o.keyframes[0],
    h = o.keyframes[o.keyframes.length - 1],
    m = { done: !1, value: d },
    {
      stiffness: g,
      damping: S,
      mass: v,
      duration: y,
      velocity: x,
      isResolvedFromDuration: N,
    } = bb({ ...o, velocity: -un(o.velocity || 0) }),
    O = x || 0,
    V = S / (2 * Math.sqrt(g * v)),
    _ = h - d,
    j = un(Math.sqrt(g / v)),
    L = Math.abs(_) < 5;
  (r || (r = L ? Jt.restSpeed.granular : Jt.restSpeed.default),
    c || (c = L ? Jt.restDelta.granular : Jt.restDelta.default));
  let G, X, F, ot, K, Q;
  if (V < 1)
    ((F = zf(j, V)),
      (ot = (O + V * j * _) / F),
      (G = (W) => {
        const mt = Math.exp(-V * j * W);
        return h - mt * (ot * Math.sin(F * W) + _ * Math.cos(F * W));
      }),
      (K = V * j * ot + _ * F),
      (Q = V * j * _ - ot * F),
      (X = (W) => Math.exp(-V * j * W) * (K * Math.sin(F * W) + Q * Math.cos(F * W))));
  else if (V === 1) {
    G = (mt) => h - Math.exp(-j * mt) * (_ + (O + j * _) * mt);
    const W = O + j * _;
    X = (mt) => Math.exp(-j * mt) * (j * W * mt - O);
  } else {
    const W = j * Math.sqrt(V * V - 1);
    G = (kt) => {
      const gt = Math.exp(-V * j * kt),
        Z = Math.min(W * kt, 300);
      return h - (gt * ((O + V * j * _) * Math.sinh(Z) + W * _ * Math.cosh(Z))) / W;
    };
    const mt = (O + V * j * _) / W,
      Ct = V * j * mt - _ * W,
      Dt = V * j * _ - mt * W;
    X = (kt) => {
      const gt = Math.exp(-V * j * kt),
        Z = Math.min(W * kt, 300);
      return gt * (Ct * Math.sinh(Z) + Dt * Math.cosh(Z));
    };
  }
  const lt = {
    calculatedDuration: (N && y) || null,
    velocity: (W) => Fe(X(W)),
    next: (W) => {
      if (!N && V < 1) {
        const Ct = Math.exp(-V * j * W),
          Dt = Math.sin(F * W),
          kt = Math.cos(F * W),
          gt = h - Ct * (ot * Dt + _ * kt),
          Z = Fe(Ct * (K * Dt + Q * kt));
        return (
          (m.done = Math.abs(Z) <= r && Math.abs(h - gt) <= c),
          (m.value = m.done ? h : gt),
          m
        );
      }
      const mt = G(W);
      if (N) m.done = W >= y;
      else {
        const Ct = Fe(X(W));
        m.done = Math.abs(Ct) <= r && Math.abs(h - mt) <= c;
      }
      return ((m.value = m.done ? h : mt), m);
    },
    toString: () => {
      const W = Math.min(dh(lt), co),
        mt = iv((Ct) => lt.next(W * Ct).value, W, 30);
      return W + 'ms ' + mt;
    },
    toTransition: () => {},
  };
  return lt;
}
fo.applyToOptions = (i) => {
  const l = pb(i, 100, fo);
  return ((i.ease = l.ease), (i.duration = Fe(l.duration)), (i.type = 'keyframes'), i);
};
const Eb = 5;
function lv(i, l, o) {
  const r = Math.max(l - Eb, 0);
  return Hg(o - i(r), l - r);
}
function _f({
  keyframes: i,
  velocity: l = 0,
  power: o = 0.8,
  timeConstant: r = 325,
  bounceDamping: c = 10,
  bounceStiffness: d = 500,
  modifyTarget: h,
  min: m,
  max: g,
  restDelta: S = 0.5,
  restSpeed: v,
}) {
  const y = i[0],
    x = { done: !1, value: y },
    N = (Q) => (m !== void 0 && Q < m) || (g !== void 0 && Q > g),
    O = (Q) => (m === void 0 ? g : g === void 0 || Math.abs(m - Q) < Math.abs(g - Q) ? m : g);
  let V = o * l;
  const _ = y + V,
    j = h === void 0 ? _ : h(_);
  j !== _ && (V = j - y);
  const L = (Q) => -V * Math.exp(-Q / r),
    G = (Q) => j + L(Q),
    X = (Q) => {
      const lt = L(Q),
        W = G(Q);
      ((x.done = Math.abs(lt) <= S), (x.value = x.done ? j : W));
    };
  let F, ot;
  const K = (Q) => {
    N(x.value) &&
      ((F = Q),
      (ot = fo({
        keyframes: [x.value, O(x.value)],
        velocity: lv(G, Q, x.value),
        damping: c,
        stiffness: d,
        restDelta: S,
        restSpeed: v,
      })));
  };
  return (
    K(0),
    {
      calculatedDuration: null,
      next: (Q) => {
        let lt = !1;
        return (
          !ot && F === void 0 && ((lt = !0), X(Q), K(Q)),
          F !== void 0 && Q >= F ? ot.next(Q - F) : (!lt && X(Q), x)
        );
      },
    }
  );
}
function Ab(i, l, o) {
  const r = [],
    c = o || Na.mix || av,
    d = i.length - 1;
  for (let h = 0; h < d; h++) {
    let m = c(i[h], i[h + 1]);
    if (l) {
      const g = Array.isArray(l) ? l[h] || on : l;
      m = gs(g, m);
    }
    r.push(m);
  }
  return r;
}
function sv(i, l, { clamp: o = !0, ease: r, mixer: c } = {}) {
  const d = i.length;
  if ((To(d === l.length), d === 1)) return () => l[0];
  if (d === 2 && l[0] === l[1]) return () => l[1];
  const h = i[0] === i[1];
  i[0] > i[d - 1] && ((i = [...i].reverse()), (l = [...l].reverse()));
  const m = Ab(l, r, c),
    g = m.length,
    S = (v) => {
      if (h && v < i[0]) return l[0];
      let y = 0;
      if (g > 1) for (; y < i.length - 2 && !(v < i[y + 1]); y++);
      const x = ds(i[y], i[y + 1], v);
      return m[y](x);
    };
  return o ? (v) => S(_n(i[0], i[d - 1], v)) : S;
}
function Cb(i, l) {
  const o = i[i.length - 1];
  for (let r = 1; r <= l; r++) {
    const c = ds(0, l, r);
    i.push(Ut(o, 1, c));
  }
}
function Mb(i) {
  const l = [0];
  return (Cb(l, i.length - 1), l);
}
function Db(i, l) {
  return i.map((o) => o * l);
}
function Nb(i, l) {
  return i.map(() => l || Jg).splice(0, i.length - 1);
}
function us({ duration: i = 300, keyframes: l, times: o, ease: r = 'easeInOut' }) {
  const c = BT(r) ? r.map(dp) : dp(r),
    d = { done: !1, value: l[0] },
    h = Db(o && o.length === l.length ? o : Mb(l), i),
    m = sv(h, l, { ease: Array.isArray(c) ? c : Nb(l, c) });
  return { calculatedDuration: i, next: (g) => ((d.value = m(g)), (d.done = g >= i), d) };
}
const Ob = (i) => i !== null;
function bo(i, { repeat: l, repeatType: o = 'loop' }, r, c = 1) {
  const d = i.filter(Ob),
    m = c < 0 || (l && o !== 'loop' && l % 2 === 1) ? 0 : d.length - 1;
  return !m || r === void 0 ? d[m] : r;
}
const wb = { decay: _f, inertia: _f, tween: us, keyframes: us, spring: fo };
function uv(i) {
  typeof i.type == 'string' && (i.type = wb[i.type]);
}
class mh {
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
const Rb = (i) => i / 100;
class ho extends mh {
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
        (o && o.updatedAt !== Oe.now() && this.tick(Oe.now()),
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
    uv(l);
    const { type: o = us, repeat: r = 0, repeatDelay: c = 0, repeatType: d, velocity: h = 0 } = l;
    let { keyframes: m } = l;
    const g = o || us;
    g !== us &&
      typeof m[0] != 'number' &&
      ((this.mixKeyframes = gs(Rb, av(m[0], m[1]))), (m = [0, 100]));
    const S = g({ ...l, keyframes: m });
    (d === 'mirror' &&
      (this.mirroredGenerator = g({ ...l, keyframes: [...m].reverse(), velocity: -h })),
      S.calculatedDuration === null && (S.calculatedDuration = dh(S)));
    const { calculatedDuration: v } = S;
    ((this.calculatedDuration = v),
      (this.resolvedDuration = v + c),
      (this.totalDuration = this.resolvedDuration * (r + 1) - c),
      (this.generator = S));
  }
  updateTime(l) {
    const o = Math.round(l - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? (this.currentTime = this.holdTime) : (this.currentTime = o);
  }
  tick(l, o = !1) {
    const {
      generator: r,
      totalDuration: c,
      mixKeyframes: d,
      mirroredGenerator: h,
      resolvedDuration: m,
      calculatedDuration: g,
    } = this;
    if (this.startTime === null) return r.next(0);
    const {
      delay: S = 0,
      keyframes: v,
      repeat: y,
      repeatType: x,
      repeatDelay: N,
      type: O,
      onUpdate: V,
      finalKeyframe: _,
    } = this.options;
    (this.speed > 0
      ? (this.startTime = Math.min(this.startTime, l))
      : this.speed < 0 && (this.startTime = Math.min(l - c / this.speed, this.startTime)),
      o ? (this.currentTime = l) : this.updateTime(l));
    const j = this.currentTime - S * (this.playbackSpeed >= 0 ? 1 : -1),
      L = this.playbackSpeed >= 0 ? j < 0 : j > c;
    ((this.currentTime = Math.max(j, 0)),
      this.state === 'finished' && this.holdTime === null && (this.currentTime = c));
    let G = this.currentTime,
      X = r;
    if (y) {
      const Q = Math.min(this.currentTime, c) / m;
      let lt = Math.floor(Q),
        W = Q % 1;
      (!W && Q >= 1 && (W = 1),
        W === 1 && lt--,
        (lt = Math.min(lt, y + 1)),
        !!(lt % 2) &&
          (x === 'reverse' ? ((W = 1 - W), N && (W -= N / m)) : x === 'mirror' && (X = h)),
        (G = _n(0, 1, W) * m));
    }
    let F;
    (L ? ((this.delayState.value = v[0]), (F = this.delayState)) : (F = X.next(G)),
      d && !L && (F.value = d(F.value)));
    let { done: ot } = F;
    !L &&
      g !== null &&
      (ot = this.playbackSpeed >= 0 ? this.currentTime >= c : this.currentTime <= 0);
    const K =
      this.holdTime === null && (this.state === 'finished' || (this.state === 'running' && ot));
    return (
      K && O !== _f && (F.value = bo(v, this.options, _, this.speed)),
      V && V(F.value),
      K && this.finish(),
      F
    );
  }
  then(l, o) {
    return this.finished.then(l, o);
  }
  get duration() {
    return un(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + un(l);
  }
  get time() {
    return un(this.currentTime);
  }
  set time(l) {
    ((l = Fe(l)),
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
    return lv((r) => this.generator.next(r).value, l, o);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const o = this.playbackSpeed !== l;
    (o && this.driver && this.updateTime(Oe.now()),
      (this.playbackSpeed = l),
      o && this.driver && (this.time = un(this.currentTime)));
  }
  play() {
    var c, d;
    if (this.isStopped) return;
    const { driver: l = yb, startTime: o } = this.options;
    (this.driver || (this.driver = l((h) => this.tick(h))),
      (d = (c = this.options).onPlay) == null || d.call(c));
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
    ((this.state = 'paused'), this.updateTime(Oe.now()), (this.holdTime = this.currentTime));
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
function zb(i) {
  for (let l = 1; l < i.length; l++) i[l] ?? (i[l] = i[l - 1]);
}
const ni = (i) => (i * 180) / Math.PI,
  Vf = (i) => {
    const l = ni(Math.atan2(i[1], i[0]));
    return jf(l);
  },
  _b = {
    x: 4,
    y: 5,
    translateX: 4,
    translateY: 5,
    scaleX: 0,
    scaleY: 3,
    scale: (i) => (Math.abs(i[0]) + Math.abs(i[3])) / 2,
    rotate: Vf,
    rotateZ: Vf,
    skewX: (i) => ni(Math.atan(i[1])),
    skewY: (i) => ni(Math.atan(i[2])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[2])) / 2,
  },
  jf = (i) => ((i = i % 360), i < 0 && (i += 360), i),
  xp = Vf,
  Tp = (i) => Math.sqrt(i[0] * i[0] + i[1] * i[1]),
  bp = (i) => Math.sqrt(i[4] * i[4] + i[5] * i[5]),
  Vb = {
    x: 12,
    y: 13,
    z: 14,
    translateX: 12,
    translateY: 13,
    translateZ: 14,
    scaleX: Tp,
    scaleY: bp,
    scale: (i) => (Tp(i) + bp(i)) / 2,
    rotateX: (i) => jf(ni(Math.atan2(i[6], i[5]))),
    rotateY: (i) => jf(ni(Math.atan2(-i[2], i[0]))),
    rotateZ: xp,
    rotate: xp,
    skewX: (i) => ni(Math.atan(i[4])),
    skewY: (i) => ni(Math.atan(i[1])),
    skew: (i) => (Math.abs(i[1]) + Math.abs(i[4])) / 2,
  };
function Uf(i) {
  return i.includes('scale') ? 1 : 0;
}
function Bf(i, l) {
  if (!i || i === 'none') return Uf(l);
  const o = i.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let r, c;
  if (o) ((r = Vb), (c = o));
  else {
    const m = i.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    ((r = _b), (c = m));
  }
  if (!c) return Uf(l);
  const d = r[l],
    h = c[1].split(',').map(Ub);
  return typeof d == 'function' ? d(h) : h[d];
}
const jb = (i, l) => {
  const { transform: o = 'none' } = getComputedStyle(i);
  return Bf(o, l);
};
function Ub(i) {
  return parseFloat(i.trim());
}
const ll = [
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
  sl = new Set([...ll, 'pathRotation']),
  Ep = (i) => i === il || i === I,
  Bb = new Set(['x', 'y', 'z']),
  Hb = ll.filter((i) => !Bb.has(i));
function Lb(i) {
  const l = [];
  return (
    Hb.forEach((o) => {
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
  x: (i, { transform: l }) => Bf(l, 'x'),
  y: (i, { transform: l }) => Bf(l, 'y'),
};
Da.translateX = Da.x;
Da.translateY = Da.y;
const ai = new Set();
let Hf = !1,
  Lf = !1,
  Yf = !1;
function ov() {
  if (Lf) {
    const i = Array.from(ai).filter((r) => r.needsMeasurement),
      l = new Set(i.map((r) => r.element)),
      o = new Map();
    (l.forEach((r) => {
      const c = Lb(r);
      c.length && (o.set(r, c), r.render());
    }),
      i.forEach((r) => r.measureInitialState()),
      l.forEach((r) => {
        r.render();
        const c = o.get(r);
        c &&
          c.forEach(([d, h]) => {
            var m;
            (m = r.getValue(d)) == null || m.set(h);
          });
      }),
      i.forEach((r) => r.measureEndState()),
      i.forEach((r) => {
        r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
      }));
  }
  ((Lf = !1), (Hf = !1), ai.forEach((i) => i.complete(Yf)), ai.clear());
}
function rv() {
  ai.forEach((i) => {
    (i.readKeyframes(), i.needsMeasurement && (Lf = !0));
  });
}
function Yb() {
  ((Yf = !0), rv(), ov(), (Yf = !1));
}
class yh {
  constructor(l, o, r, c, d, h = !1) {
    ((this.state = 'pending'),
      (this.isAsync = !1),
      (this.needsMeasurement = !1),
      (this.unresolvedKeyframes = [...l]),
      (this.onComplete = o),
      (this.name = r),
      (this.motionValue = c),
      (this.element = d),
      (this.isAsync = h));
  }
  scheduleResolve() {
    ((this.state = 'scheduled'),
      this.isAsync
        ? (ai.add(this), Hf || ((Hf = !0), Bt.read(rv), Bt.resolveKeyframes(ov)))
        : (this.readKeyframes(), this.complete()));
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, name: o, element: r, motionValue: c } = this;
    if (l[0] === null) {
      const d = c == null ? void 0 : c.get(),
        h = l[l.length - 1];
      if (d !== void 0) l[0] = d;
      else if (r && o) {
        const m = r.readValue(o, h);
        m != null && (l[0] = m);
      }
      (l[0] === void 0 && (l[0] = h), c && d === void 0 && c.set(l[0]));
    }
    zb(l);
  }
  setFinalKeyframe() {}
  measureInitialState() {}
  renderEndStyles() {}
  measureEndState() {}
  complete(l = !1) {
    ((this.state = 'complete'),
      this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l),
      ai.delete(this));
  }
  cancel() {
    this.state === 'scheduled' && (ai.delete(this), (this.state = 'pending'));
  }
  resume() {
    this.state === 'pending' && this.scheduleResolve();
  }
}
const qb = (i) => i.startsWith('--');
function cv(i, l, o) {
  qb(l) ? i.style.setProperty(l, o) : (i.style[l] = o);
}
const Gb = {};
function fv(i, l) {
  const o = Bg(i);
  return () => Gb[l] ?? o();
}
const Xb = fv(() => window.ScrollTimeline !== void 0, 'scrollTimeline'),
  hv = fv(() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
    } catch {
      return !1;
    }
    return !0;
  }, 'linearEasing'),
  is = ([i, l, o, r]) => `cubic-bezier(${i}, ${l}, ${o}, ${r})`,
  Ap = {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    circIn: is([0, 0.65, 0.55, 1]),
    circOut: is([0.55, 0, 1, 0.45]),
    backIn: is([0.31, 0.01, 0.66, -0.59]),
    backOut: is([0.33, 1.53, 0.69, 0.99]),
  };
function dv(i, l) {
  if (i)
    return typeof i == 'function'
      ? hv()
        ? iv(i, l)
        : 'ease-out'
      : kg(i)
        ? is(i)
        : Array.isArray(i)
          ? i.map((o) => dv(o, l) || Ap.easeOut)
          : Ap[i];
}
function Qb(
  i,
  l,
  o,
  {
    delay: r = 0,
    duration: c = 300,
    repeat: d = 0,
    repeatType: h = 'loop',
    ease: m = 'easeOut',
    times: g,
  } = {},
  S = void 0
) {
  const v = { [l]: o };
  g && (v.offset = g);
  const y = dv(m, c);
  Array.isArray(y) && (v.easing = y);
  const x = {
    delay: r,
    duration: c,
    easing: Array.isArray(y) ? 'linear' : y,
    fill: 'both',
    iterations: d + 1,
    direction: h === 'reverse' ? 'alternate' : 'normal',
  };
  return (S && (x.pseudoElement = S), i.animate(v, x));
}
function mv(i) {
  return typeof i == 'function' && 'applyToOptions' in i;
}
function Zb({ type: i, ...l }) {
  return mv(i) && hv()
    ? i.applyToOptions(l)
    : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = 'easeOut'), l);
}
class yv extends mh {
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
      pseudoElement: d,
      allowFlatten: h = !1,
      finalKeyframe: m,
      onComplete: g,
    } = l;
    ((this.isPseudoElement = !!d),
      (this.allowFlatten = h),
      (this.options = l),
      To(typeof l.type != 'string'));
    const S = Zb(l);
    ((this.animation = Qb(o, r, c, S, d)),
      S.autoplay === !1 && this.animation.pause(),
      (this.animation.onfinish = () => {
        if (((this.finishedTime = this.time), !d)) {
          const v = bo(c, this.options, m, this.speed);
          (this.updateMotionValue && this.updateMotionValue(v),
            cv(o, r, v),
            this.animation.cancel());
        }
        (g == null || g(), this.notifyFinished());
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
    return un(Number(l));
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + un(l);
  }
  get time() {
    return un(Number(this.animation.currentTime) || 0);
  }
  set time(l) {
    const o = this.finishedTime !== null;
    ((this.manualStartTime = null),
      (this.finishedTime = null),
      (this.animation.currentTime = Fe(l)),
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
    var d;
    return (
      this.allowFlatten &&
        ((d = this.animation.effect) == null || d.updateTiming({ easing: 'linear' })),
      (this.animation.onfinish = null),
      l && Xb()
        ? ((this.animation.timeline = l),
          o && (this.animation.rangeStart = o),
          r && (this.animation.rangeEnd = r),
          on)
        : c(this)
    );
  }
}
const pv = { anticipate: Qg, backInOut: Xg, circInOut: Kg };
function Kb(i) {
  return i in pv;
}
function Jb(i) {
  typeof i.ease == 'string' && Kb(i.ease) && (i.ease = pv[i.ease]);
}
const vf = 10;
class kb extends yv {
  constructor(l) {
    (Jb(l),
      uv(l),
      super(l),
      l.startTime !== void 0 && l.autoplay !== !1 && (this.startTime = l.startTime),
      (this.options = l));
  }
  updateMotionValue(l) {
    const { motionValue: o, onUpdate: r, onComplete: c, element: d, ...h } = this.options;
    if (!o) return;
    if (l !== void 0) {
      o.set(l);
      return;
    }
    const m = new ho({ ...h, autoplay: !1 }),
      g = Math.max(vf, Oe.now() - this.startTime),
      S = _n(0, vf, g - vf),
      v = m.sample(g).value,
      { name: y } = this.options;
    (d && y && cv(d, y, v), o.setWithVelocity(m.sample(Math.max(0, g - S)).value, v, S), m.stop());
  }
}
const Cp = (i, l) =>
  l === 'zIndex'
    ? !1
    : !!(
        typeof i == 'number' ||
        Array.isArray(i) ||
        (typeof i == 'string' && (vn.test(i) || i === '0') && !i.startsWith('url('))
      );
function Pb(i) {
  const l = i[0];
  if (i.length === 1) return !0;
  for (let o = 0; o < i.length; o++) if (i[o] !== l) return !0;
}
function Fb(i, l, o, r) {
  const c = i[0];
  if (c === null) return !1;
  if (l === 'display' || l === 'visibility') return !0;
  const d = i[i.length - 1],
    h = Cp(c, l),
    m = Cp(d, l);
  return !h || !m ? !1 : Pb(i) || ((o === 'spring' || mv(o)) && r);
}
function qf(i) {
  ((i.duration = 0), (i.type = 'keyframes'));
}
const gv = new Set(['opacity', 'clipPath', 'filter', 'transform', 'backgroundColor']),
  Wb = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function $b(i) {
  for (let l = 0; l < i.length; l++) if (typeof i[l] == 'string' && Wb.test(i[l])) return !0;
  return !1;
}
const Ib = new Set([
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
  t2 = Bg(() => Object.hasOwnProperty.call(Element.prototype, 'animate'));
function e2(i) {
  var y;
  const {
      motionValue: l,
      name: o,
      repeatDelay: r,
      repeatType: c,
      damping: d,
      type: h,
      keyframes: m,
    } = i,
    g = (y = l == null ? void 0 : l.owner) == null ? void 0 : y.current;
  if (!(g instanceof HTMLElement) && !(g instanceof SVGElement)) return !1;
  const { onUpdate: S, transformTemplate: v } = l.owner.getProps();
  return (
    t2() &&
    o &&
    (gv.has(o) || (Ib.has(o) && $b(m))) &&
    (o !== 'transform' || !v) &&
    !S &&
    !r &&
    c !== 'mirror' &&
    d !== 0 &&
    h !== 'inertia'
  );
}
const n2 = 40;
class a2 extends mh {
  constructor({
    autoplay: l = !0,
    delay: o = 0,
    type: r = 'keyframes',
    repeat: c = 0,
    repeatDelay: d = 0,
    repeatType: h = 'loop',
    keyframes: m,
    name: g,
    motionValue: S,
    element: v,
    ...y
  }) {
    var O;
    (super(),
      (this.stop = () => {
        var V, _;
        (this._animation &&
          (this._animation.stop(), (V = this.stopTimeline) == null || V.call(this)),
          (_ = this.keyframeResolver) == null || _.cancel());
      }),
      (this.createdAt = Oe.now()));
    const x = {
        autoplay: l,
        delay: o,
        type: r,
        repeat: c,
        repeatDelay: d,
        repeatType: h,
        name: g,
        motionValue: S,
        element: v,
        ...y,
      },
      N = (v == null ? void 0 : v.KeyframeResolver) || yh;
    ((this.keyframeResolver = new N(
      m,
      (V, _, j) => this.onKeyframesResolved(V, _, x, !j),
      g,
      S,
      v
    )),
      (O = this.keyframeResolver) == null || O.scheduleResolve());
  }
  onKeyframesResolved(l, o, r, c) {
    var j, L;
    this.keyframeResolver = void 0;
    const { name: d, type: h, velocity: m, delay: g, isHandoff: S, onUpdate: v } = r;
    this.resolvedAt = Oe.now();
    let y = !0;
    Fb(l, d, h, m) ||
      ((y = !1),
      (Na.instantAnimations || !g) && (v == null || v(bo(l, r, o))),
      (l[0] = l[l.length - 1]),
      qf(r),
      (r.repeat = 0));
    const N = {
        startTime: c
          ? this.resolvedAt
            ? this.resolvedAt - this.createdAt > n2
              ? this.resolvedAt
              : this.createdAt
            : this.createdAt
          : void 0,
        finalKeyframe: o,
        ...r,
        keyframes: l,
      },
      O = y && !S && e2(N),
      V = (L = (j = N.motionValue) == null ? void 0 : j.owner) == null ? void 0 : L.current;
    let _;
    if (O)
      try {
        _ = new kb({ ...N, element: V });
      } catch {
        _ = new ho(N);
      }
    else _ = new ho(N);
    (_.finished
      .then(() => {
        this.notifyFinished();
      })
      .catch(on),
      this.pendingTimeline &&
        ((this.stopTimeline = _.attachTimeline(this.pendingTimeline)),
        (this.pendingTimeline = void 0)),
      (this._animation = _));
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
      this._animation || ((l = this.keyframeResolver) == null || l.resume(), Yb()),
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
function vv(i, l, o, r = 0, c = 1) {
  const d = Array.from(i)
      .sort((S, v) => S.sortNodePosition(v))
      .indexOf(l),
    h = i.size,
    m = (h - 1) * r;
  return typeof o == 'function' ? o(d, h) : c === 1 ? d * r : m - d * r;
}
const Mp = 30,
  i2 = (i) => !isNaN(parseFloat(i)),
  os = { current: void 0 };
class l2 {
  constructor(l, o = {}) {
    ((this.canTrackVelocity = null),
      (this.events = {}),
      (this.updateAndNotify = (r) => {
        var d;
        const c = Oe.now();
        if (
          (this.updatedAt !== c && this.setPrevFrameValue(),
          (this.prev = this.current),
          this.setCurrent(r),
          this.current !== this.prev &&
            ((d = this.events.change) == null || d.notify(this.current), this.dependents))
        )
          for (const h of this.dependents) h.dirty();
      }),
      (this.hasAnimated = !1),
      this.setCurrent(l),
      (this.owner = o.owner));
  }
  setCurrent(l) {
    ((this.current = l),
      (this.updatedAt = Oe.now()),
      this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = i2(this.current)));
  }
  setPrevFrameValue(l = this.current) {
    ((this.prevFrameValue = l), (this.prevUpdatedAt = this.updatedAt));
  }
  onChange(l) {
    return this.on('change', l);
  }
  on(l, o) {
    this.events[l] || (this.events[l] = new sh());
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
    return (os.current && os.current.push(this), this.current);
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const l = Oe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > Mp)
      return 0;
    const o = Math.min(this.updatedAt - this.prevUpdatedAt, Mp);
    return Hg(parseFloat(this.current) - parseFloat(this.prevFrameValue), o);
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
function li(i, l) {
  return new l2(i, l);
}
function Sv(i, l) {
  if (i != null && i.inherit && l) {
    const { inherit: o, ...r } = i;
    return { ...l, ...r };
  }
  return i;
}
function ph(i, l) {
  const o = (i == null ? void 0 : i[l]) ?? (i == null ? void 0 : i.default) ?? i;
  return o !== i ? Sv(o, i) : o;
}
const s2 = { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 },
  u2 = (i) => ({
    type: 'spring',
    stiffness: 550,
    damping: i === 0 ? 2 * Math.sqrt(550) : 30,
    restSpeed: 10,
  }),
  o2 = { type: 'keyframes', duration: 0.8 },
  r2 = { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 },
  c2 = (i, { keyframes: l }) =>
    l.length > 2 ? o2 : sl.has(i) ? (i.startsWith('scale') ? u2(l[1]) : s2) : r2,
  f2 = new Set([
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
function h2(i) {
  for (const l in i) if (!f2.has(l)) return !0;
  return !1;
}
const gh =
    (i, l, o, r = {}, c, d) =>
    (h) => {
      const m = ph(r, i) || {},
        g = m.delay || r.delay || 0;
      let { elapsed: S = 0 } = r;
      S = S - Fe(g);
      const v = {
        keyframes: Array.isArray(o) ? o : [null, o],
        ease: 'easeOut',
        velocity: l.getVelocity(),
        ...m,
        delay: -S,
        onUpdate: (x) => {
          (l.set(x), m.onUpdate && m.onUpdate(x));
        },
        onComplete: () => {
          (h(), m.onComplete && m.onComplete());
        },
        name: i,
        motionValue: l,
        element: d ? void 0 : c,
      };
      (h2(m) || Object.assign(v, c2(i, v)),
        v.duration && (v.duration = Fe(v.duration)),
        v.repeatDelay && (v.repeatDelay = Fe(v.repeatDelay)),
        v.from !== void 0 && (v.keyframes[0] = v.from));
      let y = !1;
      if (
        ((v.type === !1 || (v.duration === 0 && !v.repeatDelay)) &&
          (qf(v), v.delay === 0 && (y = !0)),
        (Na.instantAnimations ||
          Na.skipAnimations ||
          (c != null && c.shouldSkipAnimations) ||
          m.skipAnimations) &&
          ((y = !0), qf(v), (v.delay = 0)),
        (v.allowFlatten = !m.type && !m.ease),
        y && !d && l.get() !== void 0)
      ) {
        const x = bo(v.keyframes, m);
        if (x !== void 0) {
          Bt.update(() => {
            (v.onUpdate(x), v.onComplete());
          });
          return;
        }
      }
      return m.isSync ? new ho(v) : new a2(v);
    },
  d2 = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function m2(i) {
  const l = d2.exec(i);
  if (!l) return [,];
  const [, o, r, c] = l;
  return [`--${o ?? r}`, c];
}
function xv(i, l, o = 1) {
  const [r, c] = m2(i);
  if (!r) return;
  const d = window.getComputedStyle(l).getPropertyValue(r);
  if (d) {
    const h = d.trim();
    return Vg(h) ? parseFloat(h) : h;
  }
  return rh(c) ? xv(c, l, o + 1) : c;
}
function Dp(i) {
  const l = [{}, {}];
  return (
    i == null ||
      i.values.forEach((o, r) => {
        ((l[0][r] = o.get()), (l[1][r] = o.getVelocity()));
      }),
    l
  );
}
function vh(i, l, o, r) {
  if (typeof l == 'function') {
    const [c, d] = Dp(r);
    l = l(o !== void 0 ? o : i.custom, c, d);
  }
  if ((typeof l == 'string' && (l = i.variants && i.variants[l]), typeof l == 'function')) {
    const [c, d] = Dp(r);
    l = l(o !== void 0 ? o : i.custom, c, d);
  }
  return l;
}
function ii(i, l, o) {
  const r = i.getProps();
  return vh(r, l, o !== void 0 ? o : r.custom, i);
}
const Tv = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', ...ll]),
  Gf = (i) => Array.isArray(i);
function y2(i, l, o) {
  i.hasValue(l) ? i.getValue(l).set(o) : i.addValue(l, li(o));
}
function p2(i) {
  return Gf(i) ? i[i.length - 1] || 0 : i;
}
function g2(i, l) {
  const o = ii(i, l);
  let { transitionEnd: r = {}, transition: c = {}, ...d } = o || {};
  d = { ...d, ...r };
  for (const h in d) {
    const m = p2(d[h]);
    y2(i, h, m);
  }
}
const re = (i) => !!(i && i.getVelocity);
function v2(i) {
  return !!(re(i) && i.add);
}
function Xf(i, l) {
  const o = i.getValue('willChange');
  if (v2(o)) return o.add(l);
  if (!o && Na.WillChange) {
    const r = new Na.WillChange('auto');
    (i.addValue('willChange', r), r.add(l));
  }
}
function Sh(i) {
  return i.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const S2 = 'framerAppearId',
  bv = 'data-' + Sh(S2);
function Ev(i) {
  return i.props[bv];
}
function x2({ protectedKeys: i, needsAnimating: l }, o) {
  const r = i.hasOwnProperty(o) && l[o] !== !0;
  return ((l[o] = !1), r);
}
function Av(i, l, { delay: o = 0, transitionOverride: r, type: c } = {}) {
  let { transition: d, transitionEnd: h, ...m } = l;
  const g = i.getDefaultTransition();
  d = d ? Sv(d, g) : g;
  const S = d == null ? void 0 : d.reduceMotion,
    v = d == null ? void 0 : d.skipAnimations;
  r && (d = r);
  const y = [],
    x = c && i.animationState && i.animationState.getState()[c],
    N = d == null ? void 0 : d.path;
  N && N.animateVisualElement(i, m, d, o, y);
  for (const O in m) {
    const V = i.getValue(O, i.latestValues[O] ?? null),
      _ = m[O];
    if (_ === void 0 || (x && x2(x, O))) continue;
    const j = { delay: o, ...ph(d || {}, O) };
    v && (j.skipAnimations = !0);
    const L = V.get();
    if (L !== void 0 && !V.isAnimating() && !Array.isArray(_) && _ === L && !j.velocity) {
      Bt.update(() => V.set(_));
      continue;
    }
    let G = !1;
    if (window.MotionHandoffAnimation) {
      const ot = Ev(i);
      if (ot) {
        const K = window.MotionHandoffAnimation(ot, O, Bt);
        K !== null && ((j.startTime = K), (G = !0));
      }
    }
    Xf(i, O);
    const X = S ?? i.shouldReduceMotion;
    V.start(gh(O, V, _, X && Tv.has(O) ? { type: !1 } : j, i, G));
    const F = V.animation;
    F && y.push(F);
  }
  if (h) {
    const O = () =>
      Bt.update(() => {
        h && g2(i, h);
      });
    y.length ? Promise.all(y).then(O) : O();
  }
  return y;
}
function Qf(i, l, o = {}) {
  var g;
  const r = ii(
    i,
    l,
    o.type === 'exit' ? ((g = i.presenceContext) == null ? void 0 : g.custom) : void 0
  );
  let { transition: c = i.getDefaultTransition() || {} } = r || {};
  o.transitionOverride && (c = o.transitionOverride);
  const d = r ? () => Promise.all(Av(i, r, o)) : () => Promise.resolve(),
    h =
      i.variantChildren && i.variantChildren.size
        ? (S = 0) => {
            const { delayChildren: v = 0, staggerChildren: y, staggerDirection: x } = c;
            return T2(i, l, S, v, y, x, o);
          }
        : () => Promise.resolve(),
    { when: m } = c;
  if (m) {
    const [S, v] = m === 'beforeChildren' ? [d, h] : [h, d];
    return S().then(() => v());
  } else return Promise.all([d(), h(o.delay)]);
}
function T2(i, l, o = 0, r = 0, c = 0, d = 1, h) {
  const m = [];
  for (const g of i.variantChildren)
    (g.notify('AnimationStart', l),
      m.push(
        Qf(g, l, {
          ...h,
          delay: o + (typeof r == 'function' ? 0 : r) + vv(i.variantChildren, g, r, c, d),
        }).then(() => g.notify('AnimationComplete', l))
      ));
  return Promise.all(m);
}
function b2(i, l, o = {}) {
  i.notify('AnimationStart', l);
  let r;
  if (Array.isArray(l)) {
    const c = l.map((d) => Qf(i, d, o));
    r = Promise.all(c);
  } else if (typeof l == 'string') r = Qf(i, l, o);
  else {
    const c = typeof l == 'function' ? ii(i, l, o.custom) : l;
    r = Promise.all(Av(i, c, o));
  }
  return r.then(() => {
    i.notify('AnimationComplete', l);
  });
}
const E2 = { test: (i) => i === 'auto', parse: (i) => i },
  Cv = (i) => (l) => l.test(i),
  Mv = [il, I, zn, Wn, FT, PT, E2],
  Np = (i) => Mv.find(Cv(i));
function A2(i) {
  return typeof i == 'number' ? i === 0 : i !== null ? i === 'none' || i === '0' || Ug(i) : !0;
}
const C2 = new Set(['brightness', 'contrast', 'saturate', 'opacity']);
function M2(i) {
  const [l, o] = i.slice(0, -1).split('(');
  if (l === 'drop-shadow') return i;
  const [r] = o.match(ch) || [];
  if (!r) return i;
  const c = o.replace(r, '');
  let d = C2.has(l) ? 1 : 0;
  return (r !== o && (d *= 100), l + '(' + d + c + ')');
}
const D2 = /\b([a-z-]*)\(.*?\)/gu,
  Zf = {
    ...vn,
    getAnimatableNone: (i) => {
      const l = i.match(D2);
      return l ? l.map(M2).join(' ') : i;
    },
  },
  Kf = {
    ...vn,
    getAnimatableNone: (i) => {
      const l = vn.parse(i);
      return vn.createTransformer(i)(
        l.map((r) => (typeof r == 'number' ? 0 : typeof r == 'object' ? { ...r, alpha: 1 } : r))
      );
    },
  },
  Op = { ...il, transform: Math.round },
  N2 = {
    rotate: Wn,
    pathRotation: Wn,
    rotateX: Wn,
    rotateY: Wn,
    rotateZ: Wn,
    scale: Pu,
    scaleX: Pu,
    scaleY: Pu,
    scaleZ: Pu,
    skew: Wn,
    skewX: Wn,
    skewY: Wn,
    distance: I,
    translateX: I,
    translateY: I,
    translateZ: I,
    x: I,
    y: I,
    z: I,
    perspective: I,
    transformPerspective: I,
    opacity: ms,
    originX: yp,
    originY: yp,
    originZ: I,
  },
  mo = {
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
    ...N2,
    zIndex: Op,
    fillOpacity: ms,
    strokeOpacity: ms,
    numOctaves: Op,
  },
  O2 = {
    ...mo,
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
    filter: Zf,
    WebkitFilter: Zf,
    mask: Kf,
    WebkitMask: Kf,
  },
  Dv = (i) => O2[i],
  w2 = new Set([Zf, Kf]);
function Nv(i, l) {
  let o = Dv(i);
  return (w2.has(o) || (o = vn), o.getAnimatableNone ? o.getAnimatableNone(l) : void 0);
}
const R2 = new Set(['auto', 'none', '0']);
function z2(i, l, o) {
  let r = 0,
    c;
  for (; r < i.length && !c;) {
    const d = i[r];
    (typeof d == 'string' && !R2.has(d) && al(d).values.length && (c = i[r]), r++);
  }
  if (c && o) for (const d of l) i[d] = Nv(o, c);
}
class _2 extends yh {
  constructor(l, o, r, c, d) {
    super(l, o, r, c, d, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: o, name: r } = this;
    if (!o || !o.current) return;
    super.readKeyframes();
    for (let v = 0; v < l.length; v++) {
      let y = l[v];
      if (typeof y == 'string' && ((y = y.trim()), rh(y))) {
        const x = xv(y, o.current);
        (x !== void 0 && (l[v] = x), v === l.length - 1 && (this.finalKeyframe = y));
      }
    }
    if ((this.resolveNoneKeyframes(), !Tv.has(r) || l.length !== 2)) return;
    const [c, d] = l,
      h = Np(c),
      m = Np(d),
      g = mp(c),
      S = mp(d);
    if (g !== S && Da[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (h !== m)
      if (Ep(h) && Ep(m))
        for (let v = 0; v < l.length; v++) {
          const y = l[v];
          typeof y == 'string' && (l[v] = parseFloat(y));
        }
      else Da[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: o } = this,
      r = [];
    for (let c = 0; c < l.length; c++) (l[c] === null || A2(l[c])) && r.push(c);
    r.length && z2(l, r, o);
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
    const d = r.length - 1,
      h = r[d];
    ((r[d] = Da[o](l.measureViewportBox(), window.getComputedStyle(l.current))),
      h !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = h),
      (m = this.removedTransforms) != null &&
        m.length &&
        this.removedTransforms.forEach(([g, S]) => {
          l.getValue(g).set(S);
        }),
      this.resolveNoneKeyframes());
  }
}
const xh = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
];
function Ov(i, l, o) {
  if (i == null) return [];
  if (i instanceof EventTarget) return [i];
  if (typeof i == 'string') {
    let r = document;
    const c = (o == null ? void 0 : o[i]) ?? r.querySelectorAll(i);
    return c ? Array.from(c) : [];
  }
  return Array.from(i).filter((r) => r != null);
}
const Jf = (i, l) => (l && typeof i == 'number' ? l.transform(i) : i);
function eo(i) {
  return jg(i) && 'offsetHeight' in i && !('ownerSVGElement' in i);
}
const { schedule: Th } = Pg(queueMicrotask, !1),
  gn = { x: !1, y: !1 };
function wv() {
  return gn.x || gn.y;
}
function V2(i) {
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
function Rv(i, l) {
  const o = Ov(i),
    r = new AbortController(),
    c = { passive: !0, ...l, signal: r.signal };
  return [o, c, () => r.abort()];
}
function j2(i) {
  return !(i.pointerType === 'touch' || wv());
}
function U2(i, l, o = {}) {
  const [r, c, d] = Rv(i, o);
  return (
    r.forEach((h) => {
      let m = !1,
        g = !1,
        S;
      const v = () => {
          h.removeEventListener('pointerleave', O);
        },
        y = (_) => {
          (S && (S(_), (S = void 0)), v());
        },
        x = (_) => {
          ((m = !1),
            window.removeEventListener('pointerup', x),
            window.removeEventListener('pointercancel', x),
            g && ((g = !1), y(_)));
        },
        N = () => {
          ((m = !0),
            window.addEventListener('pointerup', x, c),
            window.addEventListener('pointercancel', x, c));
        },
        O = (_) => {
          if (_.pointerType !== 'touch') {
            if (m) {
              g = !0;
              return;
            }
            y(_);
          }
        },
        V = (_) => {
          if (!j2(_)) return;
          g = !1;
          const j = l(h, _);
          typeof j == 'function' && ((S = j), h.addEventListener('pointerleave', O, c));
        };
      (h.addEventListener('pointerenter', V, c), h.addEventListener('pointerdown', N, c));
    }),
    d
  );
}
const zv = (i, l) => (l ? (i === l ? !0 : zv(i, l.parentElement)) : !1),
  bh = (i) =>
    i.pointerType === 'mouse' ? typeof i.button != 'number' || i.button <= 0 : i.isPrimary !== !1,
  B2 = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);
function H2(i) {
  return B2.has(i.tagName) || i.isContentEditable === !0;
}
const L2 = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
function Y2(i) {
  return L2.has(i.tagName) || i.isContentEditable === !0;
}
const no = new WeakSet();
function wp(i) {
  return (l) => {
    l.key === 'Enter' && i(l);
  };
}
function Sf(i, l) {
  i.dispatchEvent(new PointerEvent('pointer' + l, { isPrimary: !0, bubbles: !0 }));
}
const q2 = (i, l) => {
  const o = i.currentTarget;
  if (!o) return;
  const r = wp(() => {
    if (no.has(o)) return;
    Sf(o, 'down');
    const c = wp(() => {
        Sf(o, 'up');
      }),
      d = () => Sf(o, 'cancel');
    (o.addEventListener('keyup', c, l), o.addEventListener('blur', d, l));
  });
  (o.addEventListener('keydown', r, l),
    o.addEventListener('blur', () => o.removeEventListener('keydown', r), l));
};
function Rp(i) {
  return bh(i) && !wv();
}
const zp = new WeakSet();
function G2(i, l, o = {}) {
  const [r, c, d] = Rv(i, o),
    h = (m) => {
      const g = m.currentTarget;
      if (!Rp(m) || zp.has(m)) return;
      (no.add(g), o.stopPropagation && zp.add(m));
      const S = l(g, m),
        v = { ...c, capture: !0 },
        y = (O, V) => {
          (window.removeEventListener('pointerup', x, v),
            window.removeEventListener('pointercancel', N, v),
            no.has(g) && no.delete(g),
            Rp(O) && typeof S == 'function' && S(O, { success: V }));
        },
        x = (O) => {
          y(O, g === window || g === document || o.useGlobalTarget || zv(g, O.target));
        },
        N = (O) => {
          y(O, !1);
        };
      (window.addEventListener('pointerup', x, v), window.addEventListener('pointercancel', N, v));
    };
  return (
    r.forEach((m) => {
      ((o.useGlobalTarget ? window : m).addEventListener('pointerdown', h, c),
        eo(m) &&
          (m.addEventListener('focus', (S) => q2(S, c)),
          !H2(m) && !m.hasAttribute('tabindex') && (m.tabIndex = 0)));
    }),
    d
  );
}
function Eh(i) {
  return jg(i) && 'ownerSVGElement' in i;
}
const ao = new WeakMap();
let Ma;
const _v = (i, l, o) => (r, c) =>
    c && c[0] ? c[0][i + 'Size'] : Eh(r) && 'getBBox' in r ? r.getBBox()[l] : r[o],
  X2 = _v('inline', 'width', 'offsetWidth'),
  Q2 = _v('block', 'height', 'offsetHeight');
function Z2({ target: i, borderBoxSize: l }) {
  var o;
  (o = ao.get(i)) == null ||
    o.forEach((r) => {
      r(i, {
        get width() {
          return X2(i, l);
        },
        get height() {
          return Q2(i, l);
        },
      });
    });
}
function K2(i) {
  i.forEach(Z2);
}
function J2() {
  typeof ResizeObserver > 'u' || (Ma = new ResizeObserver(K2));
}
function k2(i, l) {
  Ma || J2();
  const o = Ov(i);
  return (
    o.forEach((r) => {
      let c = ao.get(r);
      (c || ((c = new Set()), ao.set(r, c)), c.add(l), Ma == null || Ma.observe(r));
    }),
    () => {
      o.forEach((r) => {
        const c = ao.get(r);
        (c == null || c.delete(l), (c != null && c.size) || Ma == null || Ma.unobserve(r));
      });
    }
  );
}
const io = new Set();
let el;
function P2() {
  ((el = () => {
    const i = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      },
    };
    io.forEach((l) => l(i));
  }),
    window.addEventListener('resize', el));
}
function F2(i) {
  return (
    io.add(i),
    el || P2(),
    () => {
      (io.delete(i),
        !io.size &&
          typeof el == 'function' &&
          (window.removeEventListener('resize', el), (el = void 0)));
    }
  );
}
function _p(i, l) {
  return typeof i == 'function' ? F2(i) : k2(i, l);
}
function W2(i) {
  return Eh(i) && i.tagName === 'svg';
}
function $2(...i) {
  const l = !Array.isArray(i[0]),
    o = l ? 0 : -1,
    r = i[0 + o],
    c = i[1 + o],
    d = i[2 + o],
    h = i[3 + o],
    m = sv(c, d, h);
  return l ? m(r) : m;
}
const I2 = [...Mv, ne, vn],
  tE = (i) => I2.find(Cv(i)),
  Vp = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }),
  nl = () => ({ x: Vp(), y: Vp() }),
  jp = () => ({ min: 0, max: 0 }),
  ie = () => ({ x: jp(), y: jp() }),
  eE = new WeakMap();
function Eo(i) {
  return i !== null && typeof i == 'object' && typeof i.start == 'function';
}
function ys(i) {
  return typeof i == 'string' || Array.isArray(i);
}
const Ah = ['animate', 'whileInView', 'whileFocus', 'whileHover', 'whileTap', 'whileDrag', 'exit'],
  Ch = ['initial', ...Ah];
function Ao(i) {
  return Eo(i.animate) || Ch.some((l) => ys(i[l]));
}
function Vv(i) {
  return !!(Ao(i) || i.variants);
}
function nE(i, l, o) {
  for (const r in l) {
    const c = l[r],
      d = o[r];
    if (re(c)) i.addValue(r, c);
    else if (re(d)) i.addValue(r, li(c, { owner: i }));
    else if (d !== c)
      if (i.hasValue(r)) {
        const h = i.getValue(r);
        h.liveStyle === !0 ? h.jump(c) : h.hasAnimated || h.set(c);
      } else {
        const h = i.getStaticValue(r);
        i.addValue(r, li(h !== void 0 ? h : c, { owner: i }));
      }
  }
  for (const r in o) l[r] === void 0 && i.removeValue(r);
  return l;
}
const kf = { current: null },
  jv = { current: !1 },
  aE = typeof window < 'u';
function iE() {
  if (((jv.current = !0), !!aE))
    if (window.matchMedia) {
      const i = window.matchMedia('(prefers-reduced-motion)'),
        l = () => (kf.current = i.matches);
      (i.addEventListener('change', l), l());
    } else kf.current = !1;
}
const Up = [
  'AnimationStart',
  'AnimationComplete',
  'Update',
  'BeforeLayoutMeasure',
  'LayoutMeasure',
  'LayoutAnimationStart',
  'LayoutAnimationComplete',
];
let yo = {};
function Uv(i) {
  yo = i;
}
function lE() {
  return yo;
}
class sE {
  scrapeMotionValuesFromProps(l, o, r) {
    return {};
  }
  constructor(
    {
      parent: l,
      props: o,
      presenceContext: r,
      reducedMotionConfig: c,
      skipAnimations: d,
      blockInitialAnimation: h,
      visualState: m,
    },
    g = {}
  ) {
    ((this.current = null),
      (this.children = new Set()),
      (this.isVariantNode = !1),
      (this.isControllingVariants = !1),
      (this.shouldReduceMotion = null),
      (this.shouldSkipAnimations = !1),
      (this.values = new Map()),
      (this.KeyframeResolver = yh),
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
        const N = Oe.now();
        this.renderScheduledAt < N &&
          ((this.renderScheduledAt = N), Bt.render(this.render, !1, !0));
      }));
    const { latestValues: S, renderState: v } = m;
    ((this.latestValues = S),
      (this.baseTarget = { ...S }),
      (this.initialValues = o.initial ? { ...S } : {}),
      (this.renderState = v),
      (this.parent = l),
      (this.props = o),
      (this.presenceContext = r),
      (this.depth = l ? l.depth + 1 : 0),
      (this.reducedMotionConfig = c),
      (this.skipAnimationsConfig = d),
      (this.options = g),
      (this.blockInitialAnimation = !!h),
      (this.isControllingVariants = Ao(o)),
      (this.isVariantNode = Vv(o)),
      this.isVariantNode && (this.variantChildren = new Set()),
      (this.manuallyAnimateOnMount = !!(l && l.current)));
    const { willChange: y, ...x } = this.scrapeMotionValuesFromProps(o, {}, this);
    for (const N in x) {
      const O = x[N];
      S[N] !== void 0 && re(O) && O.set(S[N]);
    }
  }
  mount(l) {
    var o, r;
    if (this.hasBeenMounted)
      for (const c in this.initialValues)
        ((o = this.values.get(c)) == null || o.jump(this.initialValues[c]),
          (this.latestValues[c] = this.initialValues[c]));
    ((this.current = l),
      eE.set(l, this),
      this.projection && !this.projection.instance && this.projection.mount(l),
      this.parent &&
        this.isVariantNode &&
        !this.isControllingVariants &&
        (this.removeFromVariantTree = this.parent.addVariantChild(this)),
      this.values.forEach((c, d) => this.bindToMotionValue(d, c)),
      this.reducedMotionConfig === 'never'
        ? (this.shouldReduceMotion = !1)
        : this.reducedMotionConfig === 'always'
          ? (this.shouldReduceMotion = !0)
          : (jv.current || iE(), (this.shouldReduceMotion = kf.current)),
      (this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1),
      (r = this.parent) == null || r.addChild(this),
      this.update(this.props, this.presenceContext),
      (this.hasBeenMounted = !0));
  }
  unmount() {
    var l;
    (this.projection && this.projection.unmount(),
      $n(this.notifyUpdate),
      $n(this.render),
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
      o.accelerate && gv.has(l) && this.current instanceof HTMLElement)
    ) {
      const { factory: h, keyframes: m, times: g, ease: S, duration: v } = o.accelerate,
        y = new yv({
          element: this.current,
          name: l,
          keyframes: m,
          times: g,
          ease: S,
          duration: Fe(v),
        }),
        x = h(y);
      this.valueSubscriptions.set(l, () => {
        (x(), y.cancel());
      });
      return;
    }
    const r = sl.has(l);
    r && this.onBindTransform && this.onBindTransform();
    const c = o.on('change', (h) => {
      ((this.latestValues[l] = h),
        this.props.onUpdate && Bt.preRender(this.notifyUpdate),
        r && this.projection && (this.projection.isTransformDirty = !0),
        this.scheduleRender());
    });
    let d;
    (typeof window < 'u' &&
      window.MotionCheckAppearSync &&
      (d = window.MotionCheckAppearSync(this, l, o)),
      this.valueSubscriptions.set(l, () => {
        (c(), d && d());
      }));
  }
  sortNodePosition(l) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== l.type
      ? 0
      : this.sortInstanceNodePosition(this.current, l.current);
  }
  updateFeatures() {
    let l = 'animation';
    for (l in yo) {
      const o = yo[l];
      if (!o) continue;
      const { isEnabled: r, Feature: c } = o;
      if (
        (!this.features[l] && c && r(this.props) && (this.features[l] = new c(this)),
        this.features[l])
      ) {
        const d = this.features[l];
        d.isMounted ? d.update() : (d.mount(), (d.isMounted = !0));
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ie();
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
    for (let r = 0; r < Up.length; r++) {
      const c = Up[r];
      this.propEventSubscriptions[c] &&
        (this.propEventSubscriptions[c](), delete this.propEventSubscriptions[c]);
      const d = 'on' + c,
        h = l[d];
      h && (this.propEventSubscriptions[c] = this.on(c, h));
    }
    ((this.prevMotionValues = nE(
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
        ((r = li(o === null ? void 0 : o, { owner: this })), this.addValue(l, r)),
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
        (typeof r == 'string' && (Vg(r) || Ug(r))
          ? (r = parseFloat(r))
          : !tE(r) && vn.test(o) && (r = Nv(l, o)),
        this.setBaseTarget(l, re(r) ? r.get() : r)),
      re(r) ? r.get() : r
    );
  }
  setBaseTarget(l, o) {
    this.baseTarget[l] = o;
  }
  getBaseTarget(l) {
    var d;
    const { initial: o } = this.props;
    let r;
    if (typeof o == 'string' || typeof o == 'object') {
      const h = vh(this.props, o, (d = this.presenceContext) == null ? void 0 : d.custom);
      h && (r = h[l]);
    }
    if (o && r !== void 0) return r;
    const c = this.getBaseTargetFromProps(this.props, l);
    return c !== void 0 && !re(c)
      ? c
      : this.initialValues[l] !== void 0 && r === void 0
        ? void 0
        : this.baseTarget[l];
  }
  on(l, o) {
    return (this.events[l] || (this.events[l] = new sh()), this.events[l].add(o));
  }
  notify(l, ...o) {
    this.events[l] && this.events[l].notify(...o);
  }
  scheduleRenderMicrotask() {
    Th.render(this.render);
  }
}
class Bv extends sE {
  constructor() {
    (super(...arguments), (this.KeyframeResolver = _2));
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
    re(l) &&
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
function Hv({ top: i, left: l, right: o, bottom: r }) {
  return { x: { min: l, max: o }, y: { min: i, max: r } };
}
function uE({ x: i, y: l }) {
  return { top: l.min, right: i.max, bottom: l.max, left: i.min };
}
function oE(i, l) {
  if (!l) return i;
  const o = l({ x: i.left, y: i.top }),
    r = l({ x: i.right, y: i.bottom });
  return { top: o.y, left: o.x, bottom: r.y, right: r.x };
}
function xf(i) {
  return i === void 0 || i === 1;
}
function Pf({ scale: i, scaleX: l, scaleY: o }) {
  return !xf(i) || !xf(l) || !xf(o);
}
function ti(i) {
  return Pf(i) || Lv(i) || i.z || i.rotate || i.rotateX || i.rotateY || i.skewX || i.skewY;
}
function Lv(i) {
  return Bp(i.x) || Bp(i.y);
}
function Bp(i) {
  return i && i !== '0%';
}
function po(i, l, o) {
  const r = i - o,
    c = l * r;
  return o + c;
}
function Hp(i, l, o, r, c) {
  return (c !== void 0 && (i = po(i, c, r)), po(i, o, r) + l);
}
function Ff(i, l = 0, o = 1, r, c) {
  ((i.min = Hp(i.min, l, o, r, c)), (i.max = Hp(i.max, l, o, r, c)));
}
function Yv(i, { x: l, y: o }) {
  (Ff(i.x, l.translate, l.scale, l.originPoint), Ff(i.y, o.translate, o.scale, o.originPoint));
}
const Lp = 0.999999999999,
  Yp = 1.0000000000001;
function rE(i, l, o, r = !1) {
  var m;
  const c = o.length;
  if (!c) return;
  l.x = l.y = 1;
  let d, h;
  for (let g = 0; g < c; g++) {
    ((d = o[g]), (h = d.projectionDelta));
    const { visualElement: S } = d.options;
    (S && S.props.style && S.props.style.display === 'contents') ||
      (r &&
        d.options.layoutScroll &&
        d.scroll &&
        d !== d.root &&
        (Rn(i.x, -d.scroll.offset.x), Rn(i.y, -d.scroll.offset.y)),
      h && ((l.x *= h.x.scale), (l.y *= h.y.scale), Yv(i, h)),
      r &&
        ti(d.latestValues) &&
        lo(i, d.latestValues, (m = d.layout) == null ? void 0 : m.layoutBox));
  }
  (l.x < Yp && l.x > Lp && (l.x = 1), l.y < Yp && l.y > Lp && (l.y = 1));
}
function Rn(i, l) {
  ((i.min += l), (i.max += l));
}
function qp(i, l, o, r, c = 0.5) {
  const d = Ut(i.min, i.max, c);
  Ff(i, l, o, d, r);
}
function Gp(i, l) {
  return typeof i == 'string' ? (parseFloat(i) / 100) * (l.max - l.min) : i;
}
function lo(i, l, o) {
  const r = o ?? i;
  (qp(i.x, Gp(l.x, r.x), l.scaleX, l.scale, l.originX),
    qp(i.y, Gp(l.y, r.y), l.scaleY, l.scale, l.originY));
}
function qv(i, l) {
  return Hv(oE(i.getBoundingClientRect(), l));
}
function cE(i, l, o) {
  const r = qv(i, o),
    { scroll: c } = l;
  return (c && (Rn(r.x, c.offset.x), Rn(r.y, c.offset.y)), r);
}
const fE = {
    x: 'translateX',
    y: 'translateY',
    z: 'translateZ',
    transformPerspective: 'perspective',
  },
  hE = ll.length;
function dE(i, l, o) {
  let r = '',
    c = !0;
  for (let h = 0; h < hE; h++) {
    const m = ll[h],
      g = i[m];
    if (g === void 0) continue;
    let S = !0;
    if (typeof g == 'number') S = g === (m.startsWith('scale') ? 1 : 0);
    else {
      const v = parseFloat(g);
      S = m.startsWith('scale') ? v === 1 : v === 0;
    }
    if (!S || o) {
      const v = Jf(g, mo[m]);
      if (!S) {
        c = !1;
        const y = fE[m] || m;
        r += `${y}(${v}) `;
      }
      o && (l[m] = v);
    }
  }
  const d = i.pathRotation;
  return (
    d && ((c = !1), (r += `rotate(${Jf(d, mo.pathRotation)}) `)),
    (r = r.trim()),
    o ? (r = o(l, c ? '' : r)) : c && (r = 'none'),
    r
  );
}
function Mh(i, l, o) {
  const { style: r, vars: c, transformOrigin: d } = i;
  let h = !1,
    m = !1;
  for (const g in l) {
    const S = l[g];
    if (sl.has(g)) {
      h = !0;
      continue;
    } else if (Wg(g)) {
      c[g] = S;
      continue;
    } else {
      const v = Jf(S, mo[g]);
      g.startsWith('origin') ? ((m = !0), (d[g] = v)) : (r[g] = v);
    }
  }
  if (
    (l.transform ||
      (h || o ? (r.transform = dE(l, i.transform, o)) : r.transform && (r.transform = 'none')),
    m)
  ) {
    const { originX: g = '50%', originY: S = '50%', originZ: v = 0 } = d;
    r.transformOrigin = `${g} ${S} ${v}`;
  }
}
function Gv(i, { style: l, vars: o }, r, c) {
  const d = i.style;
  let h;
  for (h in l) d[h] = l[h];
  c == null || c.applyProjectionStyles(d, r);
  for (h in o) d.setProperty(h, o[h]);
}
function Xp(i, l) {
  return l.max === l.min ? 0 : (i / (l.max - l.min)) * 100;
}
const as = {
    correct: (i, l) => {
      if (!l.target) return i;
      if (typeof i == 'string')
        if (I.test(i)) i = parseFloat(i);
        else return i;
      const o = Xp(i, l.target.x),
        r = Xp(i, l.target.y);
      return `${o}% ${r}%`;
    },
  },
  mE = {
    correct: (i, { treeScale: l, projectionDelta: o }) => {
      const r = i,
        c = vn.parse(i);
      if (c.length > 5) return r;
      const d = vn.createTransformer(i),
        h = typeof c[0] != 'number' ? 1 : 0,
        m = o.x.scale * l.x,
        g = o.y.scale * l.y;
      ((c[0 + h] /= m), (c[1 + h] /= g));
      const S = Ut(m, g, 0.5);
      return (
        typeof c[2 + h] == 'number' && (c[2 + h] /= S),
        typeof c[3 + h] == 'number' && (c[3 + h] /= S),
        d(c)
      );
    },
  },
  Wf = {
    borderRadius: { ...as, applyTo: [...xh] },
    borderTopLeftRadius: as,
    borderTopRightRadius: as,
    borderBottomLeftRadius: as,
    borderBottomRightRadius: as,
    boxShadow: mE,
  };
function Xv(i, { layout: l, layoutId: o }) {
  return (
    sl.has(i) || i.startsWith('origin') || ((l || o !== void 0) && (!!Wf[i] || i === 'opacity'))
  );
}
function Dh(i, l, o) {
  var h;
  const r = i.style,
    c = l == null ? void 0 : l.style,
    d = {};
  if (!r) return d;
  for (const m in r)
    (re(r[m]) ||
      (c && re(c[m])) ||
      Xv(m, i) ||
      ((h = o == null ? void 0 : o.getValue(m)) == null ? void 0 : h.liveStyle) !== void 0) &&
      (d[m] = r[m]);
  return d;
}
function yE(i) {
  return window.getComputedStyle(i);
}
class pE extends Bv {
  constructor() {
    (super(...arguments), (this.type = 'html'), (this.renderInstance = Gv));
  }
  mount(l) {
    (To(!!l.style), super.mount(l));
  }
  readValueFromInstance(l, o) {
    var r;
    if (sl.has(o)) return (r = this.projection) != null && r.isProjecting ? Uf(o) : jb(l, o);
    {
      const c = yE(l),
        d = (Wg(o) ? c.getPropertyValue(o) : c[o]) || 0;
      return typeof d == 'string' ? d.trim() : d;
    }
  }
  measureInstanceViewportBox(l, { transformPagePoint: o }) {
    return qv(l, o);
  }
  build(l, o, r) {
    Mh(l, o, r.transformTemplate);
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return Dh(l, o, r);
  }
}
const gE = { offset: 'stroke-dashoffset', array: 'stroke-dasharray' },
  vE = { offset: 'strokeDashoffset', array: 'strokeDasharray' };
function SE(i, l, o = 1, r = 0, c = !0) {
  i.pathLength = 1;
  const d = c ? gE : vE;
  ((i[d.offset] = `${-r}`), (i[d.array] = `${l} ${o}`));
}
const xE = ['offsetDistance', 'offsetPath', 'offsetRotate', 'offsetAnchor'];
function Qv(
  i,
  { attrX: l, attrY: o, attrScale: r, pathLength: c, pathSpacing: d = 1, pathOffset: h = 0, ...m },
  g,
  S,
  v
) {
  if ((Mh(i, m, S), g)) {
    i.style.viewBox && (i.attrs.viewBox = i.style.viewBox);
    return;
  }
  ((i.attrs = i.style), (i.style = {}));
  const { attrs: y, style: x } = i;
  (y.transform && ((x.transform = y.transform), delete y.transform),
    (x.transform || y.transformOrigin) &&
      ((x.transformOrigin = y.transformOrigin ?? '50% 50%'), delete y.transformOrigin),
    x.transform &&
      ((x.transformBox = (v == null ? void 0 : v.transformBox) ?? 'fill-box'),
      delete y.transformBox));
  for (const N of xE) y[N] !== void 0 && ((x[N] = y[N]), delete y[N]);
  (l !== void 0 && (y.x = l),
    o !== void 0 && (y.y = o),
    r !== void 0 && (y.scale = r),
    c !== void 0 && SE(y, c, d, h, !1));
}
const Zv = new Set([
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
  Kv = (i) => typeof i == 'string' && i.toLowerCase() === 'svg';
function TE(i, l, o, r) {
  Gv(i, l, void 0, r);
  for (const c in l.attrs) i.setAttribute(Zv.has(c) ? c : Sh(c), l.attrs[c]);
}
function Jv(i, l, o) {
  const r = Dh(i, l, o);
  for (const c in i)
    if (re(i[c]) || re(l[c])) {
      const d = ll.indexOf(c) !== -1 ? 'attr' + c.charAt(0).toUpperCase() + c.substring(1) : c;
      r[d] = i[c];
    }
  return r;
}
class bE extends Bv {
  constructor() {
    (super(...arguments),
      (this.type = 'svg'),
      (this.isSVGTag = !1),
      (this.measureInstanceViewportBox = ie));
  }
  getBaseTargetFromProps(l, o) {
    return l[o];
  }
  readValueFromInstance(l, o) {
    if (sl.has(o)) {
      const r = Dv(o);
      return (r && r.default) || 0;
    }
    return ((o = Zv.has(o) ? o : Sh(o)), l.getAttribute(o));
  }
  scrapeMotionValuesFromProps(l, o, r) {
    return Jv(l, o, r);
  }
  build(l, o, r) {
    Qv(l, o, this.isSVGTag, r.transformTemplate, r.style);
  }
  renderInstance(l, o, r, c) {
    TE(l, o, r, c);
  }
  mount(l) {
    ((this.isSVGTag = Kv(l.tagName)), super.mount(l));
  }
}
const EE = Ch.length;
function kv(i) {
  if (!i) return;
  if (!i.isControllingVariants) {
    const o = i.parent ? kv(i.parent) || {} : {};
    return (i.props.initial !== void 0 && (o.initial = i.props.initial), o);
  }
  const l = {};
  for (let o = 0; o < EE; o++) {
    const r = Ch[o],
      c = i.props[r];
    (ys(c) || c === !1) && (l[r] = c);
  }
  return l;
}
function Pv(i, l) {
  if (!Array.isArray(l)) return !1;
  const o = l.length;
  if (o !== i.length) return !1;
  for (let r = 0; r < o; r++) if (l[r] !== i[r]) return !1;
  return !0;
}
const AE = [...Ah].reverse(),
  CE = Ah.length;
function ME(i) {
  return (l) => Promise.all(l.map(({ animation: o, options: r }) => b2(i, o, r)));
}
function DE(i) {
  let l = ME(i),
    o = Qp(),
    r = !0,
    c = !1;
  const d = (S) => (v, y) => {
    var N;
    const x = ii(
      i,
      y,
      S === 'exit' ? ((N = i.presenceContext) == null ? void 0 : N.custom) : void 0
    );
    if (x) {
      const { transition: O, transitionEnd: V, ..._ } = x;
      v = { ...v, ..._, ...V };
    }
    return v;
  };
  function h(S) {
    l = S(i);
  }
  function m(S) {
    const { props: v } = i,
      y = kv(i.parent) || {},
      x = [],
      N = new Set();
    let O = {},
      V = 1 / 0;
    for (let j = 0; j < CE; j++) {
      const L = AE[j],
        G = o[L],
        X = v[L] !== void 0 ? v[L] : y[L],
        F = ys(X),
        ot = L === S ? G.isActive : null;
      ot === !1 && (V = j);
      let K = X === y[L] && X !== v[L] && F;
      if (
        (K && (r || c) && i.manuallyAnimateOnMount && (K = !1),
        (G.protectedKeys = { ...O }),
        (!G.isActive && ot === null) || (!X && !G.prevProp) || Eo(X) || typeof X == 'boolean')
      )
        continue;
      if (L === 'exit' && G.isActive && ot !== !0) {
        G.prevResolvedValues && (O = { ...O, ...G.prevResolvedValues });
        continue;
      }
      const Q = NE(G.prevProp, X);
      let lt = Q || (L === S && G.isActive && !K && F) || (j > V && F),
        W = !1;
      const mt = Array.isArray(X) ? X : [X];
      let Ct = mt.reduce(d(L), {});
      ot === !1 && (Ct = {});
      const { prevResolvedValues: Dt = {} } = G,
        kt = { ...Dt, ...Ct },
        gt = (k) => {
          ((lt = !0), N.has(k) && ((W = !0), N.delete(k)), (G.needsAnimating[k] = !0));
          const ct = i.getValue(k);
          ct && (ct.liveStyle = !1);
        };
      for (const k in kt) {
        const ct = Ct[k],
          dt = Dt[k];
        if (O.hasOwnProperty(k)) continue;
        let Wt = !1;
        (Gf(ct) && Gf(dt) ? (Wt = !Pv(ct, dt) || Q) : (Wt = ct !== dt),
          Wt
            ? ct != null
              ? gt(k)
              : N.add(k)
            : ct !== void 0 && N.has(k)
              ? gt(k)
              : (G.protectedKeys[k] = !0));
      }
      ((G.prevProp = X),
        (G.prevResolvedValues = Ct),
        G.isActive && (O = { ...O, ...Ct }),
        (r || c) && i.blockInitialAnimation && (lt = !1));
      const Z = K && Q;
      lt &&
        (!Z || W) &&
        x.push(
          ...mt.map((k) => {
            const ct = { type: L };
            if (typeof k == 'string' && (r || c) && !Z && i.manuallyAnimateOnMount && i.parent) {
              const { parent: dt } = i,
                Wt = ii(dt, k);
              if (dt.enteringChildren && Wt) {
                const { delayChildren: Te } = Wt.transition || {};
                ct.delay = vv(dt.enteringChildren, i, Te);
              }
            }
            return { animation: k, options: ct };
          })
        );
    }
    if (N.size) {
      const j = {};
      if (typeof v.initial != 'boolean') {
        const L = ii(i, Array.isArray(v.initial) ? v.initial[0] : v.initial);
        L && L.transition && (j.transition = L.transition);
      }
      (N.forEach((L) => {
        const G = i.getBaseTarget(L),
          X = i.getValue(L);
        (X && (X.liveStyle = !0), (j[L] = G ?? null));
      }),
        x.push({ animation: j }));
    }
    let _ = !!x.length;
    return (
      r && (v.initial === !1 || v.initial === v.animate) && !i.manuallyAnimateOnMount && (_ = !1),
      (r = !1),
      (c = !1),
      _ ? l(x) : Promise.resolve()
    );
  }
  function g(S, v) {
    var x;
    if (o[S].isActive === v) return Promise.resolve();
    ((x = i.variantChildren) == null ||
      x.forEach((N) => {
        var O;
        return (O = N.animationState) == null ? void 0 : O.setActive(S, v);
      }),
      (o[S].isActive = v));
    const y = m(S);
    for (const N in o) o[N].protectedKeys = {};
    return y;
  }
  return {
    animateChanges: m,
    setActive: g,
    setAnimateFunction: h,
    getState: () => o,
    reset: () => {
      ((o = Qp()), (c = !0));
    },
  };
}
function NE(i, l) {
  return typeof l == 'string' ? l !== i : Array.isArray(l) ? !Pv(l, i) : !1;
}
function Ia(i = !1) {
  return { isActive: i, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function Qp() {
  return {
    animate: Ia(!0),
    whileInView: Ia(),
    whileHover: Ia(),
    whileTap: Ia(),
    whileDrag: Ia(),
    whileFocus: Ia(),
    exit: Ia(),
  };
}
function $f(i, l) {
  ((i.min = l.min), (i.max = l.max));
}
function pn(i, l) {
  ($f(i.x, l.x), $f(i.y, l.y));
}
function Zp(i, l) {
  ((i.translate = l.translate),
    (i.scale = l.scale),
    (i.originPoint = l.originPoint),
    (i.origin = l.origin));
}
const Fv = 1e-4,
  OE = 1 - Fv,
  wE = 1 + Fv,
  Wv = 0.01,
  RE = 0 - Wv,
  zE = 0 + Wv;
function we(i) {
  return i.max - i.min;
}
function _E(i, l, o) {
  return Math.abs(i - l) <= o;
}
function Kp(i, l, o, r = 0.5) {
  ((i.origin = r),
    (i.originPoint = Ut(l.min, l.max, i.origin)),
    (i.scale = we(o) / we(l)),
    (i.translate = Ut(o.min, o.max, i.origin) - i.originPoint),
    ((i.scale >= OE && i.scale <= wE) || isNaN(i.scale)) && (i.scale = 1),
    ((i.translate >= RE && i.translate <= zE) || isNaN(i.translate)) && (i.translate = 0));
}
function rs(i, l, o, r) {
  (Kp(i.x, l.x, o.x, r ? r.originX : void 0), Kp(i.y, l.y, o.y, r ? r.originY : void 0));
}
function Jp(i, l, o, r = 0) {
  const c = r ? Ut(o.min, o.max, r) : o.min;
  ((i.min = c + l.min), (i.max = i.min + we(l)));
}
function VE(i, l, o, r) {
  (Jp(i.x, l.x, o.x, r == null ? void 0 : r.x), Jp(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function kp(i, l, o, r = 0) {
  const c = r ? Ut(o.min, o.max, r) : o.min;
  ((i.min = l.min - c), (i.max = i.min + we(l)));
}
function go(i, l, o, r) {
  (kp(i.x, l.x, o.x, r == null ? void 0 : r.x), kp(i.y, l.y, o.y, r == null ? void 0 : r.y));
}
function Pp(i, l, o, r, c) {
  return ((i -= l), (i = po(i, 1 / o, r)), c !== void 0 && (i = po(i, 1 / c, r)), i);
}
function jE(i, l = 0, o = 1, r = 0.5, c, d = i, h = i) {
  if (
    (zn.test(l) && ((l = parseFloat(l)), (l = Ut(h.min, h.max, l / 100) - h.min)),
    typeof l != 'number')
  )
    return;
  let m = Ut(d.min, d.max, r);
  (i === d && (m -= l), (i.min = Pp(i.min, l, o, m, c)), (i.max = Pp(i.max, l, o, m, c)));
}
function Fp(i, l, [o, r, c], d, h) {
  jE(i, l[o], l[r], l[c], l.scale, d, h);
}
const UE = ['x', 'scaleX', 'originX'],
  BE = ['y', 'scaleY', 'originY'];
function Wp(i, l, o, r) {
  (Fp(i.x, l, UE, o ? o.x : void 0, r ? r.x : void 0),
    Fp(i.y, l, BE, o ? o.y : void 0, r ? r.y : void 0));
}
function $p(i) {
  return i.translate === 0 && i.scale === 1;
}
function $v(i) {
  return $p(i.x) && $p(i.y);
}
function Ip(i, l) {
  return i.min === l.min && i.max === l.max;
}
function HE(i, l) {
  return Ip(i.x, l.x) && Ip(i.y, l.y);
}
function tg(i, l) {
  return Math.round(i.min) === Math.round(l.min) && Math.round(i.max) === Math.round(l.max);
}
function Iv(i, l) {
  return tg(i.x, l.x) && tg(i.y, l.y);
}
function eg(i) {
  return we(i.x) / we(i.y);
}
function ng(i, l) {
  return i.translate === l.translate && i.scale === l.scale && i.originPoint === l.originPoint;
}
function wn(i) {
  return [i('x'), i('y')];
}
function LE(i, l, o) {
  let r = '';
  const c = i.x.translate / l.x,
    d = i.y.translate / l.y,
    h = (o == null ? void 0 : o.z) || 0;
  if (
    ((c || d || h) && (r = `translate3d(${c}px, ${d}px, ${h}px) `),
    (l.x !== 1 || l.y !== 1) && (r += `scale(${1 / l.x}, ${1 / l.y}) `),
    o)
  ) {
    const {
      transformPerspective: S,
      rotate: v,
      pathRotation: y,
      rotateX: x,
      rotateY: N,
      skewX: O,
      skewY: V,
    } = o;
    (S && (r = `perspective(${S}px) ${r}`),
      v && (r += `rotate(${v}deg) `),
      y && (r += `rotate(${y}deg) `),
      x && (r += `rotateX(${x}deg) `),
      N && (r += `rotateY(${N}deg) `),
      O && (r += `skewX(${O}deg) `),
      V && (r += `skewY(${V}deg) `));
  }
  const m = i.x.scale * l.x,
    g = i.y.scale * l.y;
  return ((m !== 1 || g !== 1) && (r += `scale(${m}, ${g})`), r || 'none');
}
const YE = xh.length,
  ag = (i) => (typeof i == 'string' ? parseFloat(i) : i),
  ig = (i) => typeof i == 'number' || I.test(i);
function qE(i, l, o, r, c, d) {
  c
    ? ((i.opacity = Ut(0, o.opacity ?? 1, GE(r))), (i.opacityExit = Ut(l.opacity ?? 1, 0, XE(r))))
    : d && (i.opacity = Ut(l.opacity ?? 1, o.opacity ?? 1, r));
  for (let h = 0; h < YE; h++) {
    const m = xh[h];
    let g = lg(l, m),
      S = lg(o, m);
    if (g === void 0 && S === void 0) continue;
    (g || (g = 0),
      S || (S = 0),
      g === 0 || S === 0 || ig(g) === ig(S)
        ? ((i[m] = Math.max(Ut(ag(g), ag(S), r), 0)), (zn.test(S) || zn.test(g)) && (i[m] += '%'))
        : (i[m] = S));
  }
  (l.rotate || o.rotate) && (i.rotate = Ut(l.rotate || 0, o.rotate || 0, r));
}
function lg(i, l) {
  return i[l] !== void 0 ? i[l] : i.borderRadius;
}
const GE = t1(0, 0.5, Zg),
  XE = t1(0.5, 0.95, on);
function t1(i, l, o) {
  return (r) => (r < i ? 0 : r > l ? 1 : o(ds(i, l, r)));
}
function QE(i, l, o) {
  const r = re(i) ? i : li(i);
  return (r.start(gh('', r, l, o)), r.animation);
}
function ps(i, l, o, r = { passive: !0 }) {
  return (i.addEventListener(l, o, r), () => i.removeEventListener(l, o, r));
}
const ZE = (i, l) => i.depth - l.depth;
class KE {
  constructor() {
    ((this.children = []), (this.isDirty = !1));
  }
  add(l) {
    (lh(this.children, l), (this.isDirty = !0));
  }
  remove(l) {
    (oo(this.children, l), (this.isDirty = !0));
  }
  forEach(l) {
    (this.isDirty && this.children.sort(ZE), (this.isDirty = !1), this.children.forEach(l));
  }
}
function JE(i, l) {
  const o = Oe.now(),
    r = ({ timestamp: c }) => {
      const d = c - o;
      d >= l && ($n(r), i(d - l));
    };
  return (Bt.setup(r, !0), () => $n(r));
}
function so(i) {
  return re(i) ? i.get() : i;
}
class kE {
  constructor() {
    this.members = [];
  }
  add(l) {
    lh(this.members, l);
    for (let o = this.members.length - 1; o >= 0; o--) {
      const r = this.members[o];
      if (r === l || r === this.lead || r === this.prevLead) continue;
      const c = r.instance;
      (!c || c.isConnected === !1) && !r.snapshot && (oo(this.members, r), r.unmount());
    }
    l.scheduleRender();
  }
  remove(l) {
    if ((oo(this.members, l), l === this.prevLead && (this.prevLead = void 0), l === this.lead)) {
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
      const { layoutDependency: d } = r.options,
        { layoutDependency: h } = l.options;
      ((d === void 0 || d !== h) &&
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
      var o, r, c, d, h;
      ((r = (o = l.options).onExitComplete) == null || r.call(o),
        (h = (c = l.resumingFrom) == null ? void 0 : (d = c.options).onExitComplete) == null ||
          h.call(d));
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
const uo = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 },
  Tf = ['', 'X', 'Y', 'Z'],
  PE = 1e3;
let FE = 0;
function bf(i, l, o, r) {
  const { latestValues: c } = l;
  c[i] && ((o[i] = c[i]), l.setStaticValue(i, 0), r && (r[i] = 0));
}
function e1(i) {
  if (((i.hasCheckedOptimisedAppear = !0), i.root === i)) return;
  const { visualElement: l } = i.options;
  if (!l) return;
  const o = Ev(l);
  if (window.MotionHasOptimisedAnimation(o, 'transform')) {
    const { layout: c, layoutId: d } = i.options;
    window.MotionCancelOptimisedAnimation(o, 'transform', Bt, !(c || d));
  }
  const { parent: r } = i;
  r && !r.hasCheckedOptimisedAppear && e1(r);
}
function n1({
  attachResizeListener: i,
  defaultParent: l,
  measureScroll: o,
  checkIsScrollRoot: r,
  resetTransform: c,
}) {
  return class {
    constructor(h = {}, m = l == null ? void 0 : l()) {
      ((this.id = FE++),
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
            this.nodes.forEach(IE),
            this.nodes.forEach(lA),
            this.nodes.forEach(sA),
            this.nodes.forEach(tA));
        }),
        (this.resolvedRelativeTargetAt = 0),
        (this.linkedParentVersion = 0),
        (this.hasProjected = !1),
        (this.isVisible = !0),
        (this.animationProgress = 0),
        (this.sharedNodes = new Map()),
        (this.latestValues = h),
        (this.root = m ? m.root || m : this),
        (this.path = m ? [...m.path, m] : []),
        (this.parent = m),
        (this.depth = m ? m.depth + 1 : 0));
      for (let g = 0; g < this.path.length; g++) this.path[g].shouldResetTransform = !0;
      this.root === this && (this.nodes = new KE());
    }
    addEventListener(h, m) {
      return (
        this.eventHandlers.has(h) || this.eventHandlers.set(h, new sh()),
        this.eventHandlers.get(h).add(m)
      );
    }
    notifyListeners(h, ...m) {
      const g = this.eventHandlers.get(h);
      g && g.notify(...m);
    }
    hasListeners(h) {
      return this.eventHandlers.has(h);
    }
    mount(h) {
      if (this.instance) return;
      ((this.isSVG = Eh(h) && !W2(h)), (this.instance = h));
      const { layoutId: m, layout: g, visualElement: S } = this.options;
      if (
        (S && !S.current && S.mount(h),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        this.root.hasTreeAnimated && (g || m) && (this.isLayoutDirty = !0),
        i)
      ) {
        let v,
          y = 0;
        const x = () => (this.root.updateBlockedByResize = !1);
        (Bt.read(() => {
          y = window.innerWidth;
        }),
          i(h, () => {
            const N = window.innerWidth;
            N !== y &&
              ((y = N),
              (this.root.updateBlockedByResize = !0),
              v && v(),
              (v = JE(x, 250)),
              uo.hasAnimatedSinceResize &&
                ((uo.hasAnimatedSinceResize = !1), this.nodes.forEach(og)));
          }));
      }
      (m && this.root.registerSharedNode(m, this),
        this.options.animate !== !1 &&
          S &&
          (m || g) &&
          this.addEventListener(
            'didUpdate',
            ({ delta: v, hasLayoutChanged: y, hasRelativeLayoutChanged: x, layout: N }) => {
              if (this.isTreeAnimationBlocked()) {
                ((this.target = void 0), (this.relativeTarget = void 0));
                return;
              }
              const O = this.options.transition || S.getDefaultTransition() || fA,
                { onLayoutAnimationStart: V, onLayoutAnimationComplete: _ } = S.getProps(),
                j = !this.targetLayout || !Iv(this.targetLayout, N),
                L = !y && x;
              if (
                this.options.layoutRoot ||
                this.resumeFrom ||
                L ||
                (y && (j || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0));
                const G = { ...ph(O, 'layout'), onPlay: V, onComplete: _ };
                ((S.shouldReduceMotion || this.options.layoutRoot) &&
                  ((G.delay = 0), (G.type = !1)),
                  this.startAnimation(G),
                  this.setAnimationOrigin(v, L, G.path));
              } else
                (y || og(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete());
              this.targetLayout = N;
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
        $n(this.updateProjection));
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
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(uA), this.animationId++);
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
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && e1(this),
        !this.root.isUpdating && this.root.startUpdate(),
        this.isLayoutDirty)
      )
        return;
      this.isLayoutDirty = !0;
      for (let v = 0; v < this.path.length; v++) {
        const y = this.path[v];
        ((y.shouldResetTransform = !0),
          (typeof y.latestValues.x == 'string' || typeof y.latestValues.y == 'string') &&
            (y.isLayoutDirty = !0),
          y.updateScroll('snapshot'),
          y.options.layoutRoot && y.willUpdate(!1));
      }
      const { layoutId: m, layout: g } = this.options;
      if (m === void 0 && !g) return;
      const S = this.getTransformTemplate();
      ((this.prevTransformTemplateValue = S ? S(this.latestValues, '') : void 0),
        this.updateSnapshot(),
        h && this.notifyListeners('willUpdate'));
    }
    update() {
      if (((this.updateScheduled = !1), this.isUpdateBlocked())) {
        const g = this.updateBlockedByResize;
        (this.unblockUpdate(),
          (this.updateBlockedByResize = !1),
          this.clearAllSnapshots(),
          g && this.nodes.forEach(nA),
          this.nodes.forEach(sg));
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(ug);
        return;
      }
      ((this.animationCommitId = this.animationId),
        this.isUpdating
          ? ((this.isUpdating = !1),
            this.nodes.forEach(aA),
            this.nodes.forEach(iA),
            this.nodes.forEach(WE),
            this.nodes.forEach($E))
          : this.nodes.forEach(ug),
        this.clearAllSnapshots());
      const m = Oe.now();
      ((Se.delta = _n(0, 1e3 / 60, m - Se.timestamp)),
        (Se.timestamp = m),
        (Se.isProcessing = !0),
        df.update.process(Se),
        df.preRender.process(Se),
        df.render.process(Se),
        (Se.isProcessing = !1));
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), Th.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      (this.nodes.forEach(eA), this.sharedNodes.forEach(oA));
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
          !we(this.snapshot.measuredBox.x) &&
          !we(this.snapshot.measuredBox.y) &&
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
        for (let g = 0; g < this.path.length; g++) this.path[g].updateScroll();
      const h = this.layout;
      ((this.layout = this.measure(!1)),
        this.layoutVersion++,
        this.layoutCorrected || (this.layoutCorrected = ie()),
        (this.isLayoutDirty = !1),
        (this.projectionDelta = void 0),
        this.notifyListeners('measure', this.layout.layoutBox));
      const { visualElement: m } = this.options;
      m && m.notify('LayoutMeasure', this.layout.layoutBox, h ? h.layoutBox : void 0);
    }
    updateScroll(h = 'measure') {
      let m = !!(this.options.layoutScroll && this.instance);
      if (
        (this.scroll &&
          this.scroll.animationId === this.root.animationId &&
          this.scroll.phase === h &&
          (m = !1),
        m && this.instance)
      ) {
        const g = r(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: h,
          isRoot: g,
          offset: o(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : g,
        };
      }
    }
    resetTransform() {
      if (!c) return;
      const h = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout,
        m = this.projectionDelta && !$v(this.projectionDelta),
        g = this.getTransformTemplate(),
        S = g ? g(this.latestValues, '') : void 0,
        v = S !== this.prevTransformTemplateValue;
      h &&
        this.instance &&
        (m || ti(this.latestValues) || v) &&
        (c(this.instance, S), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(h = !0) {
      const m = this.measurePageBox();
      let g = this.removeElementScroll(m);
      return (
        h && (g = this.removeTransform(g)),
        hA(g),
        {
          animationId: this.root.animationId,
          measuredBox: m,
          layoutBox: g,
          latestValues: {},
          source: this.id,
        }
      );
    }
    measurePageBox() {
      var S;
      const { visualElement: h } = this.options;
      if (!h) return ie();
      const m = h.measureViewportBox();
      if (!(((S = this.scroll) == null ? void 0 : S.wasRoot) || this.path.some(dA))) {
        const { scroll: v } = this.root;
        v && (Rn(m.x, v.offset.x), Rn(m.y, v.offset.y));
      }
      return m;
    }
    removeElementScroll(h) {
      var g;
      const m = ie();
      if ((pn(m, h), (g = this.scroll) != null && g.wasRoot)) return m;
      for (let S = 0; S < this.path.length; S++) {
        const v = this.path[S],
          { scroll: y, options: x } = v;
        v !== this.root &&
          y &&
          x.layoutScroll &&
          (y.wasRoot && pn(m, h), Rn(m.x, y.offset.x), Rn(m.y, y.offset.y));
      }
      return m;
    }
    applyTransform(h, m = !1, g) {
      var v, y;
      const S = g || ie();
      pn(S, h);
      for (let x = 0; x < this.path.length; x++) {
        const N = this.path[x];
        (!m &&
          N.options.layoutScroll &&
          N.scroll &&
          N !== N.root &&
          (Rn(S.x, -N.scroll.offset.x), Rn(S.y, -N.scroll.offset.y)),
          ti(N.latestValues) &&
            lo(S, N.latestValues, (v = N.layout) == null ? void 0 : v.layoutBox));
      }
      return (
        ti(this.latestValues) &&
          lo(S, this.latestValues, (y = this.layout) == null ? void 0 : y.layoutBox),
        S
      );
    }
    removeTransform(h) {
      var g;
      const m = ie();
      pn(m, h);
      for (let S = 0; S < this.path.length; S++) {
        const v = this.path[S];
        if (!ti(v.latestValues)) continue;
        let y;
        (v.instance &&
          (Pf(v.latestValues) && v.updateSnapshot(), (y = ie()), pn(y, v.measurePageBox())),
          Wp(m, v.latestValues, (g = v.snapshot) == null ? void 0 : g.layoutBox, y));
      }
      return (ti(this.latestValues) && Wp(m, this.latestValues), m);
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
        this.relativeParent.resolvedRelativeTargetAt !== Se.timestamp &&
        this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(h = !1) {
      var N;
      const m = this.getLead();
      (this.isProjectionDirty || (this.isProjectionDirty = m.isProjectionDirty),
        this.isTransformDirty || (this.isTransformDirty = m.isTransformDirty),
        this.isSharedProjectionDirty || (this.isSharedProjectionDirty = m.isSharedProjectionDirty));
      const g = !!this.resumingFrom || this !== m;
      if (!(
        h ||
        (g && this.isSharedProjectionDirty) ||
        this.isProjectionDirty ||
        ((N = this.parent) != null && N.isProjectionDirty) ||
        this.attemptToResolveRelativeTarget ||
        this.root.updateBlockedByResize
      ))
        return;
      const { layout: v, layoutId: y } = this.options;
      if (!this.layout || !(v || y)) return;
      this.resolvedRelativeTargetAt = Se.timestamp;
      const x = this.getClosestProjectingParent();
      (x &&
        this.linkedParentVersion !== x.layoutVersion &&
        !x.options.layoutRoot &&
        this.removeRelativeTarget(),
        !this.targetDelta &&
          !this.relativeTarget &&
          (this.options.layoutAnchor !== !1 && x && x.layout
            ? this.createRelativeTarget(x, this.layout.layoutBox, x.layout.layoutBox)
            : this.removeRelativeTarget()),
        !(!this.relativeTarget && !this.targetDelta) &&
          (this.target || ((this.target = ie()), (this.targetWithTransforms = ie())),
          this.relativeTarget &&
          this.relativeTargetOrigin &&
          this.relativeParent &&
          this.relativeParent.target
            ? (this.forceRelativeParentToResolveTarget(),
              VE(
                this.target,
                this.relativeTarget,
                this.relativeParent.target,
                this.options.layoutAnchor || void 0
              ))
            : this.targetDelta
              ? (this.resumingFrom
                  ? this.applyTransform(this.layout.layoutBox, !1, this.target)
                  : pn(this.target, this.layout.layoutBox),
                Yv(this.target, this.targetDelta))
              : pn(this.target, this.layout.layoutBox),
          this.attemptToResolveRelativeTarget &&
            ((this.attemptToResolveRelativeTarget = !1),
            this.options.layoutAnchor !== !1 &&
            x &&
            !!x.resumingFrom == !!this.resumingFrom &&
            !x.options.layoutScroll &&
            x.target &&
            this.animationProgress !== 1
              ? this.createRelativeTarget(x, this.target, x.target)
              : (this.relativeParent = this.relativeTarget = void 0))));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Pf(this.parent.latestValues) || Lv(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!(
        (this.relativeTarget || this.targetDelta || this.options.layoutRoot) &&
        this.layout
      );
    }
    createRelativeTarget(h, m, g) {
      ((this.relativeParent = h),
        (this.linkedParentVersion = h.layoutVersion),
        this.forceRelativeParentToResolveTarget(),
        (this.relativeTarget = ie()),
        (this.relativeTargetOrigin = ie()),
        go(this.relativeTargetOrigin, m, g, this.options.layoutAnchor || void 0),
        pn(this.relativeTarget, this.relativeTargetOrigin));
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      var O;
      const h = this.getLead(),
        m = !!this.resumingFrom || this !== h;
      let g = !0;
      if (
        ((this.isProjectionDirty || ((O = this.parent) != null && O.isProjectionDirty)) && (g = !1),
        m && (this.isSharedProjectionDirty || this.isTransformDirty) && (g = !1),
        this.resolvedRelativeTargetAt === Se.timestamp && (g = !1),
        g)
      )
        return;
      const { layout: S, layoutId: v } = this.options;
      if (
        ((this.isTreeAnimating = !!(
          (this.parent && this.parent.isTreeAnimating) ||
          this.currentAnimation ||
          this.pendingAnimation
        )),
        this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0),
        !this.layout || !(S || v))
      )
        return;
      pn(this.layoutCorrected, this.layout.layoutBox);
      const y = this.treeScale.x,
        x = this.treeScale.y;
      (rE(this.layoutCorrected, this.treeScale, this.path, m),
        h.layout &&
          !h.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((h.target = h.layout.layoutBox), (h.targetWithTransforms = ie())));
      const { target: N } = h;
      if (!N) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      (!this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (Zp(this.prevProjectionDelta.x, this.projectionDelta.x),
          Zp(this.prevProjectionDelta.y, this.projectionDelta.y)),
        rs(this.projectionDelta, this.layoutCorrected, N, this.latestValues),
        (this.treeScale.x !== y ||
          this.treeScale.y !== x ||
          !ng(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !ng(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners('projectionUpdate', N)));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(h = !0) {
      var m;
      if (((m = this.options.visualElement) == null || m.scheduleRender(), h)) {
        const g = this.getStack();
        g && g.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      ((this.prevProjectionDelta = nl()),
        (this.projectionDelta = nl()),
        (this.projectionDeltaWithTransform = nl()));
    }
    setAnimationOrigin(h, m = !1, g) {
      const S = this.snapshot,
        v = S ? S.latestValues : {},
        y = { ...this.latestValues },
        x = nl();
      ((!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !m));
      const N = ie(),
        O = S ? S.source : void 0,
        V = this.layout ? this.layout.source : void 0,
        _ = O !== V,
        j = this.getStack(),
        L = !j || j.members.length <= 1,
        G = !!(_ && !L && this.options.crossfade === !0 && !this.path.some(cA));
      this.animationProgress = 0;
      let X;
      const F = g == null ? void 0 : g.interpolateProjection(h);
      ((this.mixTargetDelta = (ot) => {
        const K = ot / 1e3,
          Q = F == null ? void 0 : F(K);
        (Q
          ? ((x.x.translate = Q.x),
            (x.x.scale = Ut(h.x.scale, 1, K)),
            (x.x.origin = h.x.origin),
            (x.x.originPoint = h.x.originPoint),
            (x.y.translate = Q.y),
            (x.y.scale = Ut(h.y.scale, 1, K)),
            (x.y.origin = h.y.origin),
            (x.y.originPoint = h.y.originPoint))
          : (rg(x.x, h.x, K), rg(x.y, h.y, K)),
          this.setTargetDelta(x),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (go(
              N,
              this.layout.layoutBox,
              this.relativeParent.layout.layoutBox,
              this.options.layoutAnchor || void 0
            ),
            rA(this.relativeTarget, this.relativeTargetOrigin, N, K),
            X && HE(this.relativeTarget, X) && (this.isProjectionDirty = !1),
            X || (X = ie()),
            pn(X, this.relativeTarget)),
          _ && ((this.animationValues = y), qE(y, v, this.latestValues, K, G, L)),
          Q &&
            Q.rotate !== void 0 &&
            (this.animationValues || (this.animationValues = y),
            (this.animationValues.pathRotation = Q.rotate)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = K));
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0));
    }
    startAnimation(h) {
      var m, g, S;
      (this.notifyListeners('animationStart'),
        (m = this.currentAnimation) == null || m.stop(),
        (S = (g = this.resumingFrom) == null ? void 0 : g.currentAnimation) == null || S.stop(),
        this.pendingAnimation && ($n(this.pendingAnimation), (this.pendingAnimation = void 0)),
        (this.pendingAnimation = Bt.update(() => {
          ((uo.hasAnimatedSinceResize = !0),
            this.motionValue || (this.motionValue = li(0)),
            this.motionValue.jump(0, !1),
            (this.currentAnimation = QE(this.motionValue, [0, 1e3], {
              ...h,
              velocity: 0,
              isSync: !0,
              onUpdate: (v) => {
                (this.mixTargetDelta(v), h.onUpdate && h.onUpdate(v));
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
        (this.mixTargetDelta && this.mixTargetDelta(PE), this.currentAnimation.stop()),
        this.completeAnimation());
    }
    applyTransformsToTarget() {
      const h = this.getLead();
      let { targetWithTransforms: m, target: g, layout: S, latestValues: v } = h;
      if (!(!m || !g || !S)) {
        if (
          this !== h &&
          this.layout &&
          S &&
          a1(this.options.animationType, this.layout.layoutBox, S.layoutBox)
        ) {
          g = this.target || ie();
          const y = we(this.layout.layoutBox.x);
          ((g.x.min = h.target.x.min), (g.x.max = g.x.min + y));
          const x = we(this.layout.layoutBox.y);
          ((g.y.min = h.target.y.min), (g.y.max = g.y.min + x));
        }
        (pn(m, g), lo(m, v), rs(this.projectionDeltaWithTransform, this.layoutCorrected, m, v));
      }
    }
    registerSharedNode(h, m) {
      (this.sharedNodes.has(h) || this.sharedNodes.set(h, new kE()),
        this.sharedNodes.get(h).add(m));
      const S = m.options.initialPromotionConfig;
      m.promote({
        transition: S ? S.transition : void 0,
        preserveFollowOpacity:
          S && S.shouldPreserveFollowOpacity ? S.shouldPreserveFollowOpacity(m) : void 0,
      });
    }
    isLead() {
      const h = this.getStack();
      return h ? h.lead === this : !0;
    }
    getLead() {
      var m;
      const { layoutId: h } = this.options;
      return h ? ((m = this.getStack()) == null ? void 0 : m.lead) || this : this;
    }
    getPrevLead() {
      var m;
      const { layoutId: h } = this.options;
      return h ? ((m = this.getStack()) == null ? void 0 : m.prevLead) : void 0;
    }
    getStack() {
      const { layoutId: h } = this.options;
      if (h) return this.root.sharedNodes.get(h);
    }
    promote({ needsReset: h, transition: m, preserveFollowOpacity: g } = {}) {
      const S = this.getStack();
      (S && S.promote(this, g),
        h && ((this.projectionDelta = void 0), (this.needsReset = !0)),
        m && this.setOptions({ transition: m }));
    }
    relegate() {
      const h = this.getStack();
      return h ? h.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: h } = this.options;
      if (!h) return;
      let m = !1;
      const { latestValues: g } = h;
      if (
        ((g.z || g.rotate || g.rotateX || g.rotateY || g.rotateZ || g.skewX || g.skewY) && (m = !0),
        !m)
      )
        return;
      const S = {};
      g.z && bf('z', h, S, this.animationValues);
      for (let v = 0; v < Tf.length; v++)
        (bf(`rotate${Tf[v]}`, h, S, this.animationValues),
          bf(`skew${Tf[v]}`, h, S, this.animationValues));
      h.render();
      for (const v in S)
        (h.setStaticValue(v, S[v]), this.animationValues && (this.animationValues[v] = S[v]));
      h.scheduleRender();
    }
    applyProjectionStyles(h, m) {
      if (!this.instance || this.isSVG) return;
      if (!this.isVisible) {
        h.visibility = 'hidden';
        return;
      }
      const g = this.getTransformTemplate();
      if (this.needsReset) {
        ((this.needsReset = !1),
          (h.visibility = ''),
          (h.opacity = ''),
          (h.pointerEvents = so(m == null ? void 0 : m.pointerEvents) || ''),
          (h.transform = g ? g(this.latestValues, '') : 'none'));
        return;
      }
      const S = this.getLead();
      if (!this.projectionDelta || !this.layout || !S.target) {
        (this.options.layoutId &&
          ((h.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1),
          (h.pointerEvents = so(m == null ? void 0 : m.pointerEvents) || '')),
          this.hasProjected &&
            !ti(this.latestValues) &&
            ((h.transform = g ? g({}, '') : 'none'), (this.hasProjected = !1)));
        return;
      }
      h.visibility = '';
      const v = S.animationValues || S.latestValues;
      this.applyTransformsToTarget();
      let y = LE(this.projectionDeltaWithTransform, this.treeScale, v);
      (g && (y = g(v, y)), (h.transform = y));
      const { x, y: N } = this.projectionDelta;
      ((h.transformOrigin = `${x.origin * 100}% ${N.origin * 100}% 0`),
        S.animationValues
          ? (h.opacity =
              S === this
                ? (v.opacity ?? this.latestValues.opacity ?? 1)
                : this.preserveOpacity
                  ? this.latestValues.opacity
                  : v.opacityExit)
          : (h.opacity =
              S === this
                ? v.opacity !== void 0
                  ? v.opacity
                  : ''
                : v.opacityExit !== void 0
                  ? v.opacityExit
                  : 0));
      for (const O in Wf) {
        if (v[O] === void 0) continue;
        const { correct: V, applyTo: _, isCSSVariable: j } = Wf[O],
          L = y === 'none' ? v[O] : V(v[O], S);
        if (_) {
          const G = _.length;
          for (let X = 0; X < G; X++) h[_[X]] = L;
        } else j ? (this.options.visualElement.renderState.vars[O] = L) : (h[O] = L);
      }
      this.options.layoutId &&
        (h.pointerEvents = S === this ? so(m == null ? void 0 : m.pointerEvents) || '' : 'none');
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      (this.root.nodes.forEach((h) => {
        var m;
        return (m = h.currentAnimation) == null ? void 0 : m.stop();
      }),
        this.root.nodes.forEach(sg),
        this.root.sharedNodes.clear());
    }
  };
}
function WE(i) {
  i.updateLayout();
}
function $E(i) {
  var o;
  const l = ((o = i.resumeFrom) == null ? void 0 : o.snapshot) || i.snapshot;
  if (i.isLead() && i.layout && l && i.hasListeners('didUpdate')) {
    const { layoutBox: r, measuredBox: c } = i.layout,
      { animationType: d } = i.options,
      h = l.source !== i.layout.source;
    if (d === 'size')
      wn((y) => {
        const x = h ? l.measuredBox[y] : l.layoutBox[y],
          N = we(x);
        ((x.min = r[y].min), (x.max = x.min + N));
      });
    else if (d === 'x' || d === 'y') {
      const y = d === 'x' ? 'y' : 'x';
      $f(h ? l.measuredBox[y] : l.layoutBox[y], r[y]);
    } else
      a1(d, l.layoutBox, r) &&
        wn((y) => {
          const x = h ? l.measuredBox[y] : l.layoutBox[y],
            N = we(r[y]);
          ((x.max = x.min + N),
            i.relativeTarget &&
              !i.currentAnimation &&
              ((i.isProjectionDirty = !0),
              (i.relativeTarget[y].max = i.relativeTarget[y].min + N)));
        });
    const m = nl();
    rs(m, r, l.layoutBox);
    const g = nl();
    h ? rs(g, i.applyTransform(c, !0), l.measuredBox) : rs(g, r, l.layoutBox);
    const S = !$v(m);
    let v = !1;
    if (!i.resumeFrom) {
      const y = i.getClosestProjectingParent();
      if (y && !y.resumeFrom) {
        const { snapshot: x, layout: N } = y;
        if (x && N) {
          const O = i.options.layoutAnchor || void 0,
            V = ie();
          go(V, l.layoutBox, x.layoutBox, O);
          const _ = ie();
          (go(_, r, N.layoutBox, O),
            Iv(V, _) || (v = !0),
            y.options.layoutRoot &&
              ((i.relativeTarget = _), (i.relativeTargetOrigin = V), (i.relativeParent = y)));
        }
      }
    }
    i.notifyListeners('didUpdate', {
      layout: r,
      snapshot: l,
      delta: g,
      layoutDelta: m,
      hasLayoutChanged: S,
      hasRelativeLayoutChanged: v,
    });
  } else if (i.isLead()) {
    const { onExitComplete: r } = i.options;
    r && r();
  }
  i.options.transition = void 0;
}
function IE(i) {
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
function tA(i) {
  i.isProjectionDirty = i.isSharedProjectionDirty = i.isTransformDirty = !1;
}
function eA(i) {
  i.clearSnapshot();
}
function sg(i) {
  i.clearMeasurements();
}
function nA(i) {
  ((i.isLayoutDirty = !0), i.updateLayout());
}
function ug(i) {
  i.isLayoutDirty = !1;
}
function aA(i) {
  i.isAnimationBlocked &&
    i.layout &&
    !i.isLayoutDirty &&
    ((i.snapshot = i.layout), (i.isLayoutDirty = !0));
}
function iA(i) {
  const { visualElement: l } = i.options;
  (l && l.getProps().onBeforeLayoutMeasure && l.notify('BeforeLayoutMeasure'), i.resetTransform());
}
function og(i) {
  (i.finishAnimation(),
    (i.targetDelta = i.relativeTarget = i.target = void 0),
    (i.isProjectionDirty = !0));
}
function lA(i) {
  i.resolveTargetDelta();
}
function sA(i) {
  i.calcProjection();
}
function uA(i) {
  i.resetSkewAndRotation();
}
function oA(i) {
  i.removeLeadSnapshot();
}
function rg(i, l, o) {
  ((i.translate = Ut(l.translate, 0, o)),
    (i.scale = Ut(l.scale, 1, o)),
    (i.origin = l.origin),
    (i.originPoint = l.originPoint));
}
function cg(i, l, o, r) {
  ((i.min = Ut(l.min, o.min, r)), (i.max = Ut(l.max, o.max, r)));
}
function rA(i, l, o, r) {
  (cg(i.x, l.x, o.x, r), cg(i.y, l.y, o.y, r));
}
function cA(i) {
  return i.animationValues && i.animationValues.opacityExit !== void 0;
}
const fA = { duration: 0.45, ease: [0.4, 0, 0.1, 1] },
  fg = (i) =>
    typeof navigator < 'u' && navigator.userAgent && navigator.userAgent.toLowerCase().includes(i),
  hg = fg('applewebkit/') && !fg('chrome/') ? Math.round : on;
function dg(i) {
  ((i.min = hg(i.min)), (i.max = hg(i.max)));
}
function hA(i) {
  (dg(i.x), dg(i.y));
}
function a1(i, l, o) {
  return i === 'position' || (i === 'preserve-aspect' && !_E(eg(l), eg(o), 0.2));
}
function dA(i) {
  var l;
  return i !== i.root && ((l = i.scroll) == null ? void 0 : l.wasRoot);
}
const mA = n1({
    attachResizeListener: (i, l) => ps(i, 'resize', l),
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
  Ef = { current: void 0 },
  i1 = n1({
    measureScroll: (i) => ({ x: i.scrollLeft, y: i.scrollTop }),
    defaultParent: () => {
      if (!Ef.current) {
        const i = new mA({});
        (i.mount(window), i.setOptions({ layoutScroll: !0 }), (Ef.current = i));
      }
      return Ef.current;
    },
    resetTransform: (i, l) => {
      i.style.transform = l !== void 0 ? l : 'none';
    },
    checkIsScrollRoot: (i) => window.getComputedStyle(i).position === 'fixed',
  }),
  Co = H.createContext({ transformPagePoint: (i) => i, isStatic: !1, reducedMotion: 'never' });
function mg(i, l) {
  if (typeof i == 'function') return i(l);
  i != null && (i.current = l);
}
function yA(...i) {
  return (l) => {
    let o = !1;
    const r = i.map((c) => {
      const d = mg(c, l);
      return (!o && typeof d == 'function' && (o = !0), d);
    });
    if (o)
      return () => {
        for (let c = 0; c < r.length; c++) {
          const d = r[c];
          typeof d == 'function' ? d() : mg(i[c], null);
        }
      };
  };
}
function pA(...i) {
  return H.useCallback(yA(...i), i);
}
class gA extends H.Component {
  getSnapshotBeforeUpdate(l) {
    const o = this.props.childRef.current;
    if (eo(o) && l.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const r = o.offsetParent,
        c = (eo(r) && r.offsetWidth) || 0,
        d = (eo(r) && r.offsetHeight) || 0,
        h = getComputedStyle(o),
        m = this.props.sizeRef.current;
      ((m.height = parseFloat(h.height)),
        (m.width = parseFloat(h.width)),
        (m.top = o.offsetTop),
        (m.left = o.offsetLeft),
        (m.right = c - m.width - m.left),
        (m.bottom = d - m.height - m.top),
        (m.direction = h.direction));
    }
    return null;
  }
  componentDidUpdate() {}
  render() {
    return this.props.children;
  }
}
function vA({ children: i, isPresent: l, anchorX: o, anchorY: r, root: c, pop: d }) {
  var x;
  const h = H.useId(),
    m = H.useRef(null),
    g = H.useRef({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, direction: 'ltr' }),
    { nonce: S } = H.useContext(Co),
    v =
      d !== !1
        ? (((x = i.props) == null ? void 0 : x.ref) ?? (i == null ? void 0 : i.ref))
        : void 0,
    y = pA(m, v);
  return (
    H.useInsertionEffect(() => {
      const { width: N, height: O, top: V, left: _, right: j, bottom: L, direction: G } = g.current;
      if (l || d === !1 || !m.current || !N || !O) return;
      const X = G === 'rtl',
        F = o === 'left' ? (X ? `right: ${j}` : `left: ${_}`) : X ? `left: ${_}` : `right: ${j}`,
        ot = r === 'bottom' ? `bottom: ${L}` : `top: ${V}`;
      m.current.dataset.motionPopId = h;
      const K = document.createElement('style');
      S && (K.nonce = S);
      const Q = c ?? document.head;
      return (
        Q.appendChild(K),
        K.sheet &&
          K.sheet.insertRule(`
          [data-motion-pop-id="${h}"] {
            position: absolute !important;
            width: ${N}px !important;
            height: ${O}px !important;
            ${F}px !important;
            ${ot}px !important;
          }
        `),
        () => {
          var lt;
          ((lt = m.current) == null || lt.removeAttribute('data-motion-pop-id'),
            Q.contains(K) && Q.removeChild(K));
        }
      );
    }, [l]),
    A.jsx(gA, {
      isPresent: l,
      childRef: m,
      sizeRef: g,
      pop: d,
      children: d === !1 ? i : H.cloneElement(i, { ref: y }),
    })
  );
}
const SA = ({
  children: i,
  initial: l,
  isPresent: o,
  onExitComplete: r,
  custom: c,
  presenceAffectsLayout: d,
  mode: h,
  anchorX: m,
  anchorY: g,
  root: S,
}) => {
  const v = si(xA),
    y = H.useId(),
    x = H.useRef(o),
    N = H.useRef(r);
  So(() => {
    ((x.current = o), (N.current = r));
  });
  let O = !0,
    V = H.useMemo(
      () => (
        (O = !1),
        {
          id: y,
          initial: l,
          isPresent: o,
          custom: c,
          onExitComplete: (_) => {
            v.set(_, !0);
            for (const j of v.values()) if (!j) return;
            r && r();
          },
          register: (_) => (
            v.set(_, !1),
            () => {
              var j;
              (v.delete(_), !x.current && !v.size && ((j = N.current) == null || j.call(N)));
            }
          ),
        }
      ),
      [o, v, r]
    );
  return (
    d && O && (V = { ...V }),
    H.useMemo(() => {
      v.forEach((_, j) => v.set(j, !1));
    }, [o]),
    H.useEffect(() => {
      !o && !v.size && r && r();
    }, [o]),
    (i = A.jsx(vA, {
      pop: h === 'popLayout',
      isPresent: o,
      anchorX: m,
      anchorY: g,
      root: S,
      children: i,
    })),
    A.jsx(xo.Provider, { value: V, children: i })
  );
};
function xA() {
  return new Map();
}
function l1(i = !0) {
  const l = H.useContext(xo);
  if (l === null) return [!0, null];
  const { isPresent: o, onExitComplete: r, register: c } = l,
    d = H.useId();
  H.useEffect(() => {
    if (i) return c(d);
  }, [i]);
  const h = H.useCallback(() => i && r && r(d), [d, r, i]);
  return !o && r ? [!1, h] : [!0];
}
const Fu = (i) => i.key || '';
function yg(i) {
  const l = [];
  return (
    H.Children.forEach(i, (o) => {
      H.isValidElement(o) && l.push(o);
    }),
    l
  );
}
const TA = ({
    children: i,
    custom: l,
    initial: o = !0,
    onExitComplete: r,
    presenceAffectsLayout: c = !0,
    mode: d = 'sync',
    propagate: h = !1,
    anchorX: m = 'left',
    anchorY: g = 'top',
    root: S,
  }) => {
    const [v, y] = l1(h),
      x = H.useMemo(() => yg(i), [i]),
      N = h && !v ? [] : x.map(Fu),
      O = H.useRef(!0),
      V = H.useRef(x),
      _ = si(() => new Map()),
      j = H.useRef(new Set()),
      [L, G] = H.useState(x),
      [X, F] = H.useState(x);
    So(() => {
      ((O.current = !1), (V.current = x));
      for (let Q = 0; Q < X.length; Q++) {
        const lt = Fu(X[Q]);
        N.includes(lt) ? (_.delete(lt), j.current.delete(lt)) : _.get(lt) !== !0 && _.set(lt, !1);
      }
    }, [X, N.length, N.join('-')]);
    const ot = [];
    if (x !== L) {
      let Q = [...x];
      for (let lt = 0; lt < X.length; lt++) {
        const W = X[lt],
          mt = Fu(W);
        N.includes(mt) || (Q.splice(lt, 0, W), ot.push(W));
      }
      return (d === 'wait' && ot.length && (Q = ot), F(yg(Q)), G(x), null);
    }
    const { forceRender: K } = H.useContext(ih);
    return A.jsx(A.Fragment, {
      children: X.map((Q) => {
        const lt = Fu(Q),
          W = h && !v ? !1 : x === X || N.includes(lt),
          mt = () => {
            if (j.current.has(lt)) return;
            if (_.has(lt)) (j.current.add(lt), _.set(lt, !0));
            else return;
            let Ct = !0;
            (_.forEach((Dt) => {
              Dt || (Ct = !1);
            }),
              Ct && (K == null || K(), F(V.current), h && (y == null || y()), r && r()));
          };
        return A.jsx(
          SA,
          {
            isPresent: W,
            initial: !O.current || o ? void 0 : !1,
            custom: l,
            presenceAffectsLayout: c,
            mode: d,
            root: S,
            onExitComplete: W ? void 0 : mt,
            anchorX: m,
            anchorY: g,
            children: Q,
          },
          lt
        );
      }),
    });
  },
  s1 = H.createContext({ strict: !1 }),
  pg = {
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
let gg = !1;
function bA() {
  if (gg) return;
  const i = {};
  for (const l in pg) i[l] = { isEnabled: (o) => pg[l].some((r) => !!o[r]) };
  (Uv(i), (gg = !0));
}
function u1() {
  return (bA(), lE());
}
function EA(i) {
  const l = u1();
  for (const o in i) l[o] = { ...l[o], ...i[o] };
  Uv(l);
}
const AA = new Set([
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
function vo(i) {
  return (
    i.startsWith('while') ||
    (i.startsWith('drag') && i !== 'draggable') ||
    i.startsWith('layout') ||
    i.startsWith('onTap') ||
    i.startsWith('onPan') ||
    i.startsWith('onLayout') ||
    AA.has(i)
  );
}
let o1 = (i) => !vo(i);
function CA(i) {
  typeof i == 'function' && (o1 = (l) => (l.startsWith('on') ? !vo(l) : i(l)));
}
try {
  CA(require('@emotion/is-prop-valid').default);
} catch {}
function MA(i, l, o) {
  const r = {};
  for (const c in i)
    (c === 'values' && typeof i.values == 'object') ||
      re(i[c]) ||
      ((o1(c) ||
        (o === !0 && vo(c)) ||
        (!l && !vo(c)) ||
        (i.draggable && c.startsWith('onDrag'))) &&
        (r[c] = i[c]));
  return r;
}
const Mo = H.createContext({});
function DA(i, l) {
  if (Ao(i)) {
    const { initial: o, animate: r } = i;
    return { initial: o === !1 || ys(o) ? o : void 0, animate: ys(r) ? r : void 0 };
  }
  return i.inherit !== !1 ? l : {};
}
function NA(i) {
  const { initial: l, animate: o } = DA(i, H.useContext(Mo));
  return H.useMemo(() => ({ initial: l, animate: o }), [vg(l), vg(o)]);
}
function vg(i) {
  return Array.isArray(i) ? i.join(' ') : i;
}
const Nh = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
function r1(i, l, o) {
  for (const r in l) !re(l[r]) && !Xv(r, o) && (i[r] = l[r]);
}
function OA({ transformTemplate: i }, l) {
  return H.useMemo(() => {
    const o = Nh();
    return (Mh(o, l, i), Object.assign({}, o.vars, o.style));
  }, [l]);
}
function wA(i, l) {
  const o = i.style || {},
    r = {};
  return (r1(r, o, i), Object.assign(r, OA(i, l)), r);
}
function RA(i, l) {
  const o = {},
    r = wA(i, l);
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
const c1 = () => ({ ...Nh(), attrs: {} });
function zA(i, l, o, r) {
  const c = H.useMemo(() => {
    const d = c1();
    return (Qv(d, l, Kv(r), i.transformTemplate, i.style), { ...d.attrs, style: { ...d.style } });
  }, [l]);
  if (i.style) {
    const d = {};
    (r1(d, i.style, i), (c.style = { ...d, ...c.style }));
  }
  return c;
}
const _A = [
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
function Oh(i) {
  return typeof i != 'string' || i.includes('-') ? !1 : !!(_A.indexOf(i) > -1 || /[A-Z]/u.test(i));
}
function VA(i, l, o, { latestValues: r }, c, d = !1, h) {
  const g = ((h ?? Oh(i)) ? zA : RA)(l, r, c, i),
    S = MA(l, typeof i == 'string', d),
    v = i !== H.Fragment ? { ...S, ...g, ref: o } : {},
    { children: y } = l,
    x = H.useMemo(() => (re(y) ? y.get() : y), [y]);
  return H.createElement(i, { ...v, children: x });
}
function jA({ scrapeMotionValuesFromProps: i, createRenderState: l }, o, r, c) {
  return { latestValues: UA(o, r, c, i), renderState: l() };
}
function UA(i, l, o, r) {
  const c = {},
    d = r(i, {});
  for (const x in d) c[x] = so(d[x]);
  let { initial: h, animate: m } = i;
  const g = Ao(i),
    S = Vv(i);
  l &&
    S &&
    !g &&
    i.inherit !== !1 &&
    (h === void 0 && (h = l.initial), m === void 0 && (m = l.animate));
  let v = o ? o.initial === !1 : !1;
  v = v || h === !1;
  const y = v ? m : h;
  if (y && typeof y != 'boolean' && !Eo(y)) {
    const x = Array.isArray(y) ? y : [y];
    for (let N = 0; N < x.length; N++) {
      const O = vh(i, x[N]);
      if (O) {
        const { transitionEnd: V, transition: _, ...j } = O;
        for (const L in j) {
          let G = j[L];
          if (Array.isArray(G)) {
            const X = v ? G.length - 1 : 0;
            G = G[X];
          }
          G !== null && (c[L] = G);
        }
        for (const L in V) c[L] = V[L];
      }
    }
  }
  return c;
}
const f1 = (i) => (l, o) => {
    const r = H.useContext(Mo),
      c = H.useContext(xo),
      d = () => jA(i, l, r, c);
    return o ? d() : si(d);
  },
  BA = f1({ scrapeMotionValuesFromProps: Dh, createRenderState: Nh }),
  HA = f1({ scrapeMotionValuesFromProps: Jv, createRenderState: c1 }),
  LA = Symbol.for('motionComponentSymbol');
function YA(i, l, o) {
  const r = H.useRef(o);
  H.useInsertionEffect(() => {
    r.current = o;
  });
  const c = H.useRef(null);
  return H.useCallback(
    (d) => {
      var m;
      (d && ((m = i.onMount) == null || m.call(i, d)), l && (d ? l.mount(d) : l.unmount()));
      const h = r.current;
      if (typeof h == 'function')
        if (d) {
          const g = h(d);
          typeof g == 'function' && (c.current = g);
        } else c.current ? (c.current(), (c.current = null)) : h(d);
      else h && (h.current = d);
    },
    [l]
  );
}
const h1 = H.createContext({});
function Ii(i) {
  return i && typeof i == 'object' && Object.prototype.hasOwnProperty.call(i, 'current');
}
function qA(i, l, o, r, c, d) {
  var G, X;
  const { visualElement: h } = H.useContext(Mo),
    m = H.useContext(s1),
    g = H.useContext(xo),
    S = H.useContext(Co),
    v = S.reducedMotion,
    y = S.skipAnimations,
    x = H.useRef(null),
    N = H.useRef(!1);
  ((r = r || m.renderer),
    !x.current &&
      r &&
      ((x.current = r(i, {
        visualState: l,
        parent: h,
        props: o,
        presenceContext: g,
        blockInitialAnimation: g ? g.initial === !1 : !1,
        reducedMotionConfig: v,
        skipAnimations: y,
        isSVG: d,
      })),
      N.current && x.current && (x.current.manuallyAnimateOnMount = !0)));
  const O = x.current,
    V = H.useContext(h1);
  O && !O.projection && c && (O.type === 'html' || O.type === 'svg') && GA(x.current, o, c, V);
  const _ = H.useRef(!1);
  H.useInsertionEffect(() => {
    O && _.current && O.update(o, g);
  });
  const j = o[bv],
    L = H.useRef(
      !!j &&
        typeof window < 'u' &&
        !((G = window.MotionHandoffIsComplete) != null && G.call(window, j)) &&
        ((X = window.MotionHasOptimisedAnimation) == null ? void 0 : X.call(window, j))
    );
  return (
    So(() => {
      ((N.current = !0),
        O &&
          ((_.current = !0),
          (window.MotionIsMounted = !0),
          O.updateFeatures(),
          O.scheduleRenderMicrotask(),
          L.current && O.animationState && O.animationState.animateChanges()));
    }),
    H.useEffect(() => {
      O &&
        (!L.current && O.animationState && O.animationState.animateChanges(),
        L.current &&
          (queueMicrotask(() => {
            var F;
            (F = window.MotionHandoffMarkAsComplete) == null || F.call(window, j);
          }),
          (L.current = !1)),
        (O.enteringChildren = void 0));
    }),
    O
  );
}
function GA(i, l, o, r) {
  const {
    layoutId: c,
    layout: d,
    drag: h,
    dragConstraints: m,
    layoutScroll: g,
    layoutRoot: S,
    layoutAnchor: v,
    layoutCrossfade: y,
  } = l;
  ((i.projection = new o(i.latestValues, l['data-framer-portal-id'] ? void 0 : d1(i.parent))),
    i.projection.setOptions({
      layoutId: c,
      layout: d,
      alwaysMeasureLayout: !!h || (m && Ii(m)),
      visualElement: i,
      animationType: typeof d == 'string' ? d : 'both',
      initialPromotionConfig: r,
      crossfade: y,
      layoutScroll: g,
      layoutRoot: S,
      layoutAnchor: v,
    }));
}
function d1(i) {
  if (i) return i.options.allowProjection !== !1 ? i.projection : d1(i.parent);
}
function Af(i, { forwardMotionProps: l = !1, type: o } = {}, r, c) {
  r && EA(r);
  const d = o ? o === 'svg' : Oh(i),
    h = d ? HA : BA;
  function m(S, v) {
    let y;
    const x = { ...H.useContext(Co), ...S, layoutId: XA(S) },
      { isStatic: N } = x,
      O = NA(S),
      V = h(S, N);
    if (!N && typeof window < 'u') {
      QA();
      const _ = ZA(x);
      ((y = _.MeasureLayout), (O.visualElement = qA(i, V, x, c, _.ProjectionNode, d)));
    }
    return A.jsxs(Mo.Provider, {
      value: O,
      children: [
        y && O.visualElement ? A.jsx(y, { visualElement: O.visualElement, ...x }) : null,
        VA(i, S, YA(V, O.visualElement, v), V, N, l, d),
      ],
    });
  }
  m.displayName = `motion.${typeof i == 'string' ? i : `create(${i.displayName ?? i.name ?? ''})`}`;
  const g = H.forwardRef(m);
  return ((g[LA] = i), g);
}
function XA({ layoutId: i }) {
  const l = H.useContext(ih).id;
  return l && i !== void 0 ? l + '-' + i : i;
}
function QA(i, l) {
  H.useContext(s1).strict;
}
function ZA(i) {
  const l = u1(),
    { drag: o, layout: r } = l;
  if (!o && !r) return {};
  const c = { ...o, ...r };
  return {
    MeasureLayout:
      (o != null && o.isEnabled(i)) || (r != null && r.isEnabled(i)) ? c.MeasureLayout : void 0,
    ProjectionNode: c.ProjectionNode,
  };
}
function KA(i, l) {
  if (typeof Proxy > 'u') return Af;
  const o = new Map(),
    r = (d, h) => Af(d, h, i, l),
    c = (d, h) => r(d, h);
  return new Proxy(c, {
    get: (d, h) => (h === 'create' ? r : (o.has(h) || o.set(h, Af(h, void 0, i, l)), o.get(h))),
  });
}
const JA = (i, l) =>
  (l.isSVG ?? Oh(i)) ? new bE(l) : new pE(l, { allowProjection: i !== H.Fragment });
class kA extends Oa {
  constructor(l) {
    (super(l), l.animationState || (l.animationState = DE(l)));
  }
  updateAnimationControlsSubscription() {
    const { animate: l } = this.node.getProps();
    Eo(l) && (this.unmountControls = l.subscribe(this.node));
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
let PA = 0;
class FA extends Oa {
  constructor() {
    (super(...arguments), (this.id = PA++), (this.isExitComplete = !1));
  }
  update() {
    var d;
    if (!this.node.presenceContext) return;
    const { isPresent: l, onExitComplete: o } = this.node.presenceContext,
      { isPresent: r } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || l === r) return;
    if (l && r === !1) {
      if (this.isExitComplete) {
        const { initial: h, custom: m } = this.node.getProps();
        if (typeof h == 'string' || (typeof h == 'object' && h !== null && !Array.isArray(h))) {
          const g = ii(this.node, h, m);
          if (g) {
            const { transition: S, transitionEnd: v, ...y } = g;
            for (const x in y) (d = this.node.getValue(x)) == null || d.jump(y[x]);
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
const WA = { animation: { Feature: kA }, exit: { Feature: FA } };
function xs(i) {
  return { point: { x: i.pageX, y: i.pageY } };
}
const $A = (i) => (l) => bh(l) && i(l, xs(l));
function cs(i, l, o, r) {
  return ps(i, l, $A(o), r);
}
const m1 = ({ current: i }) => (i ? i.ownerDocument.defaultView : null),
  Sg = (i, l) => Math.abs(i - l);
function IA(i, l) {
  const o = Sg(i.x, l.x),
    r = Sg(i.y, l.y);
  return Math.sqrt(o ** 2 + r ** 2);
}
const xg = new Set(['auto', 'scroll']);
class y1 {
  constructor(
    l,
    o,
    {
      transformPagePoint: r,
      contextWindow: c = window,
      dragSnapToOrigin: d = !1,
      distanceThreshold: h = 3,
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
      (this.onElementScroll = (O) => {
        this.handleScroll(O.target);
      }),
      (this.onWindowScroll = () => {
        this.handleScroll(window);
      }),
      (this.updatePoint = () => {
        if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
        this.lastRawMoveEventInfo &&
          (this.lastMoveEventInfo = Wu(this.lastRawMoveEventInfo, this.transformPagePoint));
        const O = Cf(this.lastMoveEventInfo, this.history),
          V = this.startEvent !== null,
          _ = IA(O.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
        if (!V && !_) return;
        const { point: j } = O,
          { timestamp: L } = Se;
        this.history.push({ ...j, timestamp: L });
        const { onStart: G, onMove: X } = this.handlers;
        (V || (G && G(this.lastMoveEvent, O), (this.startEvent = this.lastMoveEvent)),
          X && X(this.lastMoveEvent, O));
      }),
      (this.handlePointerMove = (O, V) => {
        ((this.lastMoveEvent = O),
          (this.lastRawMoveEventInfo = V),
          (this.lastMoveEventInfo = Wu(V, this.transformPagePoint)),
          Bt.update(this.updatePoint, !0));
      }),
      (this.handlePointerUp = (O, V) => {
        this.end();
        const { onEnd: _, onSessionEnd: j, resumeAnimation: L } = this.handlers;
        if (
          ((this.dragSnapToOrigin || !this.startEvent) && L && L(),
          !(this.lastMoveEvent && this.lastMoveEventInfo))
        )
          return;
        const G = Cf(
          O.type === 'pointercancel' ? this.lastMoveEventInfo : Wu(V, this.transformPagePoint),
          this.history
        );
        (this.startEvent && _ && _(O, G), j && j(O, G));
      }),
      !bh(l))
    )
      return;
    ((this.dragSnapToOrigin = d),
      (this.handlers = o),
      (this.transformPagePoint = r),
      (this.distanceThreshold = h),
      (this.contextWindow = c || window));
    const g = xs(l),
      S = Wu(g, this.transformPagePoint),
      { point: v } = S,
      { timestamp: y } = Se;
    this.history = [{ ...v, timestamp: y }];
    const { onSessionStart: x } = o;
    x && x(l, Cf(S, this.history));
    const N = { passive: !0, capture: !0 };
    ((this.removeListeners = gs(
      cs(this.contextWindow, 'pointermove', this.handlePointerMove, N),
      cs(this.contextWindow, 'pointerup', this.handlePointerUp, N),
      cs(this.contextWindow, 'pointercancel', this.handlePointerUp, N)
    )),
      m && this.startScrollTracking(m));
  }
  startScrollTracking(l) {
    let o = l.parentElement;
    for (; o;) {
      const r = getComputedStyle(o);
      ((xg.has(r.overflowX) || xg.has(r.overflowY)) &&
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
      d = { x: c.x - o.x, y: c.y - o.y };
    (d.x === 0 && d.y === 0) ||
      (r
        ? this.lastMoveEventInfo &&
          ((this.lastMoveEventInfo.point.x += d.x), (this.lastMoveEventInfo.point.y += d.y))
        : this.history.length > 0 && ((this.history[0].x -= d.x), (this.history[0].y -= d.y)),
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
      $n(this.updatePoint));
  }
}
function Wu(i, l) {
  return l ? { point: l(i.point) } : i;
}
function Tg(i, l) {
  return { x: i.x - l.x, y: i.y - l.y };
}
function Cf({ point: i }, l) {
  return { point: i, delta: Tg(i, p1(l)), offset: Tg(i, t3(l)), velocity: e3(l, 0.1) };
}
function t3(i) {
  return i[0];
}
function p1(i) {
  return i[i.length - 1];
}
function e3(i, l) {
  if (i.length < 2) return { x: 0, y: 0 };
  let o = i.length - 1,
    r = null;
  const c = p1(i);
  for (; o >= 0 && ((r = i[o]), !(c.timestamp - r.timestamp > Fe(l)));) o--;
  if (!r) return { x: 0, y: 0 };
  r === i[0] && i.length > 2 && c.timestamp - r.timestamp > Fe(l) * 2 && (r = i[1]);
  const d = un(c.timestamp - r.timestamp);
  if (d === 0) return { x: 0, y: 0 };
  const h = { x: (c.x - r.x) / d, y: (c.y - r.y) / d };
  return (h.x === 1 / 0 && (h.x = 0), h.y === 1 / 0 && (h.y = 0), h);
}
function n3(i, { min: l, max: o }, r) {
  return (
    l !== void 0 && i < l
      ? (i = r ? Ut(l, i, r.min) : Math.max(i, l))
      : o !== void 0 && i > o && (i = r ? Ut(o, i, r.max) : Math.min(i, o)),
    i
  );
}
function bg(i, l, o) {
  return {
    min: l !== void 0 ? i.min + l : void 0,
    max: o !== void 0 ? i.max + o - (i.max - i.min) : void 0,
  };
}
function a3(i, { top: l, left: o, bottom: r, right: c }) {
  return { x: bg(i.x, o, c), y: bg(i.y, l, r) };
}
function Eg(i, l) {
  let o = l.min - i.min,
    r = l.max - i.max;
  return (l.max - l.min < i.max - i.min && ([o, r] = [r, o]), { min: o, max: r });
}
function i3(i, l) {
  return { x: Eg(i.x, l.x), y: Eg(i.y, l.y) };
}
function l3(i, l) {
  let o = 0.5;
  const r = we(i),
    c = we(l);
  return (
    c > r ? (o = ds(l.min, l.max - r, i.min)) : r > c && (o = ds(i.min, i.max - c, l.min)),
    _n(0, 1, o)
  );
}
function s3(i, l) {
  const o = {};
  return (
    l.min !== void 0 && (o.min = l.min - i.min),
    l.max !== void 0 && (o.max = l.max - i.min),
    o
  );
}
const If = 0.35;
function u3(i = If) {
  return (
    i === !1 ? (i = 0) : i === !0 && (i = If),
    { x: Ag(i, 'left', 'right'), y: Ag(i, 'top', 'bottom') }
  );
}
function Ag(i, l, o) {
  return { min: Cg(i, l), max: Cg(i, o) };
}
function Cg(i, l) {
  return typeof i == 'number' ? i : i[l] || 0;
}
const o3 = new WeakMap();
class r3 {
  constructor(l) {
    ((this.openDragLock = null),
      (this.isDragging = !1),
      (this.currentDirection = null),
      (this.originPoint = { x: 0, y: 0 }),
      (this.constraints = !1),
      (this.hasMutatedConstraints = !1),
      (this.elastic = ie()),
      (this.latestPointerEvent = null),
      (this.latestPanInfo = null),
      (this.visualElement = l));
  }
  start(l, { snapToCursor: o = !1, distanceThreshold: r } = {}) {
    const { presenceContext: c } = this.visualElement;
    if (c && c.isPresent === !1) return;
    const d = (y) => {
        (o && this.snapToCursor(xs(y).point), this.stopAnimation());
      },
      h = (y, x) => {
        const { drag: N, dragPropagation: O, onDragStart: V } = this.getProps();
        if (
          N &&
          !O &&
          (this.openDragLock && this.openDragLock(),
          (this.openDragLock = V2(N)),
          !this.openDragLock)
        )
          return;
        ((this.latestPointerEvent = y),
          (this.latestPanInfo = x),
          (this.isDragging = !0),
          (this.currentDirection = null),
          this.resolveConstraints(),
          this.visualElement.projection &&
            ((this.visualElement.projection.isAnimationBlocked = !0),
            (this.visualElement.projection.target = void 0)),
          wn((j) => {
            let L = this.getAxisMotionValue(j).get() || 0;
            if (zn.test(L)) {
              const { projection: G } = this.visualElement;
              if (G && G.layout) {
                const X = G.layout.layoutBox[j];
                X && (L = we(X) * (parseFloat(L) / 100));
              }
            }
            this.originPoint[j] = L;
          }),
          V && Bt.update(() => V(y, x), !1, !0),
          Xf(this.visualElement, 'transform'));
        const { animationState: _ } = this.visualElement;
        _ && _.setActive('whileDrag', !0);
      },
      m = (y, x) => {
        ((this.latestPointerEvent = y), (this.latestPanInfo = x));
        const {
          dragPropagation: N,
          dragDirectionLock: O,
          onDirectionLock: V,
          onDrag: _,
        } = this.getProps();
        if (!N && !this.openDragLock) return;
        const { offset: j } = x;
        if (O && this.currentDirection === null) {
          ((this.currentDirection = f3(j)),
            this.currentDirection !== null && V && V(this.currentDirection));
          return;
        }
        (this.updateAxis('x', x.point, j),
          this.updateAxis('y', x.point, j),
          this.visualElement.render(),
          _ && Bt.update(() => _(y, x), !1, !0));
      },
      g = (y, x) => {
        ((this.latestPointerEvent = y),
          (this.latestPanInfo = x),
          this.stop(y, x),
          (this.latestPointerEvent = null),
          (this.latestPanInfo = null));
      },
      S = () => {
        const { dragSnapToOrigin: y } = this.getProps();
        (y || this.constraints) && this.startAnimation({ x: 0, y: 0 });
      },
      { dragSnapToOrigin: v } = this.getProps();
    this.panSession = new y1(
      l,
      { onSessionStart: d, onStart: h, onMove: m, onSessionEnd: g, resumeAnimation: S },
      {
        transformPagePoint: this.visualElement.getTransformPagePoint(),
        dragSnapToOrigin: v,
        distanceThreshold: r,
        contextWindow: m1(this.visualElement),
        element: this.visualElement.current,
      }
    );
  }
  stop(l, o) {
    const r = l || this.latestPointerEvent,
      c = o || this.latestPanInfo,
      d = this.isDragging;
    if ((this.cancel(), !d || !c || !r)) return;
    const { velocity: h } = c;
    this.startAnimation(h);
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
    if (!r || !$u(l, c, this.currentDirection)) return;
    const d = this.getAxisMotionValue(l);
    let h = this.originPoint[l] + r[l];
    (this.constraints && this.constraints[l] && (h = n3(h, this.constraints[l], this.elastic[l])),
      d.set(h));
  }
  resolveConstraints() {
    var d;
    const { dragConstraints: l, dragElastic: o } = this.getProps(),
      r =
        this.visualElement.projection && !this.visualElement.projection.layout
          ? this.visualElement.projection.measure(!1)
          : (d = this.visualElement.projection) == null
            ? void 0
            : d.layout,
      c = this.constraints;
    (l && Ii(l)
      ? this.constraints || (this.constraints = this.resolveRefConstraints())
      : l && r
        ? (this.constraints = a3(r.layoutBox, l))
        : (this.constraints = !1),
      (this.elastic = u3(o)),
      c !== this.constraints &&
        !Ii(l) &&
        r &&
        this.constraints &&
        !this.hasMutatedConstraints &&
        wn((h) => {
          this.constraints !== !1 &&
            this.getAxisMotionValue(h) &&
            (this.constraints[h] = s3(r.layoutBox[h], this.constraints[h]));
        }));
  }
  resolveRefConstraints() {
    const { dragConstraints: l, onMeasureDragConstraints: o } = this.getProps();
    if (!l || !Ii(l)) return !1;
    const r = l.current,
      { projection: c } = this.visualElement;
    if (!c || !c.layout) return !1;
    c.root && ((c.root.scroll = void 0), c.root.updateScroll());
    const d = cE(r, c.root, this.visualElement.getTransformPagePoint());
    let h = i3(c.layout.layoutBox, d);
    if (o) {
      const m = o(uE(h));
      ((this.hasMutatedConstraints = !!m), m && (h = Hv(m)));
    }
    return h;
  }
  startAnimation(l) {
    const {
        drag: o,
        dragMomentum: r,
        dragElastic: c,
        dragTransition: d,
        dragSnapToOrigin: h,
        onDragTransitionEnd: m,
      } = this.getProps(),
      g = this.constraints || {},
      S = wn((v) => {
        if (!$u(v, o, this.currentDirection)) return;
        let y = (g && g[v]) || {};
        (h === !0 || h === v) && (y = { min: 0, max: 0 });
        const x = c ? 200 : 1e6,
          N = c ? 40 : 1e7,
          O = {
            type: 'inertia',
            velocity: r ? l[v] : 0,
            bounceStiffness: x,
            bounceDamping: N,
            timeConstant: 750,
            restDelta: 1,
            restSpeed: 10,
            ...d,
            ...y,
          };
        return this.startAxisValueAnimation(v, O);
      });
    return Promise.all(S).then(m);
  }
  startAxisValueAnimation(l, o) {
    const r = this.getAxisMotionValue(l);
    return (Xf(this.visualElement, l), r.start(gh(l, r, 0, o, this.visualElement, !1)));
  }
  stopAnimation() {
    wn((l) => this.getAxisMotionValue(l).stop());
  }
  getAxisMotionValue(l) {
    const o = `_drag${l.toUpperCase()}`,
      c = this.visualElement.getProps()[o];
    return c || this.visualElement.getValue(l, this.visualElement.latestValues[l] ?? 0);
  }
  snapToCursor(l) {
    wn((o) => {
      const { drag: r } = this.getProps();
      if (!$u(o, r, this.currentDirection)) return;
      const { projection: c } = this.visualElement,
        d = this.getAxisMotionValue(o);
      if (c && c.layout) {
        const { min: h, max: m } = c.layout.layoutBox[o],
          g = d.get() || 0;
        d.set(l[o] - Ut(h, m, 0.5) + g);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: l, dragConstraints: o } = this.getProps(),
      { projection: r } = this.visualElement;
    if (!Ii(o) || !r || !this.constraints) return;
    this.stopAnimation();
    const c = { x: 0, y: 0 };
    wn((h) => {
      const m = this.getAxisMotionValue(h);
      if (m && this.constraints !== !1) {
        const g = m.get();
        c[h] = l3({ min: g, max: g }, this.constraints[h]);
      }
    });
    const { transformTemplate: d } = this.visualElement.getProps();
    ((this.visualElement.current.style.transform = d ? d({}, '') : 'none'),
      r.root && r.root.updateScroll(),
      r.updateLayout(),
      (this.constraints = !1),
      this.resolveConstraints(),
      wn((h) => {
        if (!$u(h, l, null)) return;
        const m = this.getAxisMotionValue(h),
          { min: g, max: S } = this.constraints[h];
        m.set(Ut(g, S, c[h]));
      }),
      this.visualElement.render());
  }
  addListeners() {
    if (!this.visualElement.current) return;
    o3.set(this.visualElement, this);
    const l = this.visualElement.current,
      o = cs(l, 'pointerdown', (S) => {
        const { drag: v, dragListener: y = !0 } = this.getProps(),
          x = S.target,
          N = x !== l && Y2(x);
        v && y && !N && this.start(S);
      });
    let r;
    const c = () => {
        const { dragConstraints: S } = this.getProps();
        Ii(S) &&
          S.current &&
          ((this.constraints = this.resolveRefConstraints()),
          r || (r = c3(l, S.current, () => this.scalePositionWithinConstraints())));
      },
      { projection: d } = this.visualElement,
      h = d.addEventListener('measure', c);
    (d && !d.layout && (d.root && d.root.updateScroll(), d.updateLayout()), Bt.read(c));
    const m = ps(window, 'resize', () => this.scalePositionWithinConstraints()),
      g = d.addEventListener('didUpdate', ({ delta: S, hasLayoutChanged: v }) => {
        this.isDragging &&
          v &&
          (wn((y) => {
            const x = this.getAxisMotionValue(y);
            x && ((this.originPoint[y] += S[y].translate), x.set(x.get() + S[y].translate));
          }),
          this.visualElement.render());
      });
    return () => {
      (m(), o(), h(), g && g(), r && r());
    };
  }
  getProps() {
    const l = this.visualElement.getProps(),
      {
        drag: o = !1,
        dragDirectionLock: r = !1,
        dragPropagation: c = !1,
        dragConstraints: d = !1,
        dragElastic: h = If,
        dragMomentum: m = !0,
      } = l;
    return {
      ...l,
      drag: o,
      dragDirectionLock: r,
      dragPropagation: c,
      dragConstraints: d,
      dragElastic: h,
      dragMomentum: m,
    };
  }
}
function Mg(i) {
  let l = !0;
  return () => {
    if (l) {
      l = !1;
      return;
    }
    i();
  };
}
function c3(i, l, o) {
  const r = _p(i, Mg(o)),
    c = _p(l, Mg(o));
  return () => {
    (r(), c());
  };
}
function $u(i, l, o) {
  return (l === !0 || l === i) && (o === null || o === i);
}
function f3(i, l = 10) {
  let o = null;
  return (Math.abs(i.y) > l ? (o = 'y') : Math.abs(i.x) > l && (o = 'x'), o);
}
class h3 extends Oa {
  constructor(l) {
    (super(l),
      (this.removeGroupControls = on),
      (this.removeListeners = on),
      (this.controls = new r3(l)));
  }
  mount() {
    const { dragControls: l } = this.node.getProps();
    (l && (this.removeGroupControls = l.subscribe(this.controls)),
      (this.removeListeners = this.controls.addListeners() || on));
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
const Mf = (i) => (l, o) => {
  i && Bt.update(() => i(l, o), !1, !0);
};
class d3 extends Oa {
  constructor() {
    (super(...arguments), (this.removePointerDownListener = on));
  }
  onPointerDown(l) {
    this.session = new y1(l, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: m1(this.node),
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: l, onPanStart: o, onPan: r, onPanEnd: c } = this.node.getProps();
    return {
      onSessionStart: Mf(l),
      onStart: Mf(o),
      onMove: Mf(r),
      onEnd: (d, h) => {
        (delete this.session, c && Bt.postRender(() => c(d, h)));
      },
    };
  }
  mount() {
    this.removePointerDownListener = cs(this.node.current, 'pointerdown', (l) =>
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
let Df = !1;
class m3 extends H.Component {
  componentDidMount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r, layoutId: c } = this.props,
      { projection: d } = l;
    (d &&
      (o.group && o.group.add(d),
      r && r.register && c && r.register(d),
      Df && d.root.didUpdate(),
      d.addEventListener('animationComplete', () => {
        this.safeToRemove();
      }),
      d.setOptions({
        ...d.options,
        layoutDependency: this.props.layoutDependency,
        onExitComplete: () => this.safeToRemove(),
      })),
      (uo.hasEverUpdated = !0));
  }
  getSnapshotBeforeUpdate(l) {
    const { layoutDependency: o, visualElement: r, drag: c, isPresent: d } = this.props,
      { projection: h } = r;
    return (
      h &&
        ((h.isPresent = d),
        l.layoutDependency !== o && h.setOptions({ ...h.options, layoutDependency: o }),
        (Df = !0),
        c || l.layoutDependency !== o || o === void 0 || l.isPresent !== d
          ? h.willUpdate()
          : this.safeToRemove(),
        l.isPresent !== d &&
          (d
            ? h.promote()
            : h.relegate() ||
              Bt.postRender(() => {
                const m = h.getStack();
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
      Th.postRender(() => {
        !r.currentAnimation && r.isLead() && this.safeToRemove();
      }));
  }
  componentWillUnmount() {
    const { visualElement: l, layoutGroup: o, switchLayoutGroup: r } = this.props,
      { projection: c } = l;
    ((Df = !0),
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
function g1(i) {
  const [l, o] = l1(),
    r = H.useContext(ih);
  return A.jsx(m3, {
    ...i,
    layoutGroup: r,
    switchLayoutGroup: H.useContext(h1),
    isPresent: l,
    safeToRemove: o,
  });
}
const y3 = { pan: { Feature: d3 }, drag: { Feature: h3, ProjectionNode: i1, MeasureLayout: g1 } };
function Dg(i, l, o) {
  const { props: r } = i;
  i.animationState && r.whileHover && i.animationState.setActive('whileHover', o === 'Start');
  const c = 'onHover' + o,
    d = r[c];
  d && Bt.postRender(() => d(l, xs(l)));
}
class p3 extends Oa {
  mount() {
    const { current: l } = this.node;
    l &&
      (this.unmount = U2(l, (o, r) => (Dg(this.node, r, 'Start'), (c) => Dg(this.node, c, 'End'))));
  }
  unmount() {}
}
class g3 extends Oa {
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
    this.unmount = gs(
      ps(this.node.current, 'focus', () => this.onFocus()),
      ps(this.node.current, 'blur', () => this.onBlur())
    );
  }
  unmount() {}
}
function Ng(i, l, o) {
  const { props: r } = i;
  if (i.current instanceof HTMLButtonElement && i.current.disabled) return;
  i.animationState && r.whileTap && i.animationState.setActive('whileTap', o === 'Start');
  const c = 'onTap' + (o === 'End' ? '' : o),
    d = r[c];
  d && Bt.postRender(() => d(l, xs(l)));
}
class v3 extends Oa {
  mount() {
    const { current: l } = this.node;
    if (!l) return;
    const { globalTapTarget: o, propagate: r } = this.node.props;
    this.unmount = G2(
      l,
      (c, d) => (
        Ng(this.node, d, 'Start'),
        (h, { success: m }) => Ng(this.node, h, m ? 'End' : 'Cancel')
      ),
      { useGlobalTarget: o, stopPropagation: (r == null ? void 0 : r.tap) === !1 }
    );
  }
  unmount() {}
}
const th = new WeakMap(),
  Nf = new WeakMap(),
  S3 = (i) => {
    const l = th.get(i.target);
    l && l(i);
  },
  x3 = (i) => {
    i.forEach(S3);
  };
function T3({ root: i, ...l }) {
  const o = i || document;
  Nf.has(o) || Nf.set(o, {});
  const r = Nf.get(o),
    c = JSON.stringify(l);
  return (r[c] || (r[c] = new IntersectionObserver(x3, { root: i, ...l })), r[c]);
}
function b3(i, l, o) {
  const r = T3(l);
  return (
    th.set(i, o),
    r.observe(i),
    () => {
      (th.delete(i), r.unobserve(i));
    }
  );
}
const E3 = { some: 0, all: 1 };
class A3 extends Oa {
  constructor() {
    (super(...arguments), (this.hasEnteredView = !1), (this.isInView = !1));
  }
  startObserver() {
    var g;
    (g = this.stopObserver) == null || g.call(this);
    const { viewport: l = {} } = this.node.getProps(),
      { root: o, margin: r, amount: c = 'some', once: d } = l,
      h = {
        root: o ? o.current : void 0,
        rootMargin: r,
        threshold: typeof c == 'number' ? c : E3[c],
      },
      m = (S) => {
        const { isIntersecting: v } = S;
        if (this.isInView === v || ((this.isInView = v), d && !v && this.hasEnteredView)) return;
        (v && (this.hasEnteredView = !0),
          this.node.animationState && this.node.animationState.setActive('whileInView', v));
        const { onViewportEnter: y, onViewportLeave: x } = this.node.getProps(),
          N = v ? y : x;
        N && N(S);
      };
    this.stopObserver = b3(this.node.current, h, m);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > 'u') return;
    const { props: l, prevProps: o } = this.node;
    ['amount', 'margin', 'root'].some(C3(l, o)) && this.startObserver();
  }
  unmount() {
    var l;
    ((l = this.stopObserver) == null || l.call(this),
      (this.hasEnteredView = !1),
      (this.isInView = !1));
  }
}
function C3({ viewport: i = {} }, { viewport: l = {} } = {}) {
  return (o) => i[o] !== l[o];
}
const M3 = {
    inView: { Feature: A3 },
    tap: { Feature: v3 },
    focus: { Feature: g3 },
    hover: { Feature: p3 },
  },
  D3 = { layout: { ProjectionNode: i1, MeasureLayout: g1 } },
  N3 = { ...WA, ...M3, ...y3, ...D3 },
  Ne = KA(N3, JA);
function v1(i) {
  const l = si(() => li(i)),
    { isStatic: o } = H.useContext(Co);
  if (o) {
    const [, r] = H.useState(i);
    H.useEffect(() => l.on('change', r), []);
  }
  return l;
}
function S1(i, l) {
  const o = v1(l()),
    r = () => o.set(l());
  return (
    r(),
    So(() => {
      const c = () => Bt.preRender(r, !1, !0),
        d = i.map((h) => h.on('change', c));
      return () => {
        (d.forEach((h) => h()), $n(r));
      };
    }),
    o
  );
}
function O3(i) {
  ((os.current = []), i());
  const l = S1(os.current, i);
  return ((os.current = void 0), l);
}
function w3(i, l, o, r) {
  if (typeof i == 'function') return O3(i);
  const d = typeof l == 'function' ? l : $2(l, o, r),
    h = Array.isArray(i) ? Og(i, d) : Og([i], ([g]) => d(g)),
    m = Array.isArray(i) ? void 0 : i.accelerate;
  return (
    m &&
      !m.isTransformed &&
      typeof l != 'function' &&
      Array.isArray(o) &&
      (r == null ? void 0 : r.clamp) !== !1 &&
      (h.accelerate = { ...m, times: l, keyframes: o, isTransformed: !0 }),
    h
  );
}
function Og(i, l) {
  const o = si(() => []);
  return S1(i, () => {
    o.length = 0;
    const r = i.length;
    for (let c = 0; c < r; c++) o[c] = i[c].get();
    return l(o);
  });
}
const x1 = H.createContext(null);
function R3(i, l, o, r) {
  if (!r) return i;
  const c = i.findIndex((v) => v.value === l);
  if (c === -1) return i;
  const d = r > 0 ? 1 : -1,
    h = i[c + d];
  if (!h) return i;
  const m = i[c],
    g = h.layout,
    S = Ut(g.min, g.max, 0.5);
  return (d === 1 && m.layout.max + o > S) || (d === -1 && m.layout.min + o < S)
    ? RT(i, c, c + d)
    : i;
}
function z3({ children: i, as: l = 'ul', axis: o = 'y', onReorder: r, values: c, ...d }, h) {
  const m = si(() => Ne[l]),
    g = [],
    S = H.useRef(!1),
    v = H.useRef(null),
    y = {
      axis: o,
      groupRef: v,
      registerItem: (O, V) => {
        const _ = g.findIndex((j) => O === j.value);
        (_ !== -1 ? (g[_].layout = V[o]) : g.push({ value: O, layout: V[o] }), g.sort(V3));
      },
      updateOrder: (O, V, _) => {
        if (S.current) return;
        const j = R3(g, O, V, _);
        if (g !== j) {
          S.current = !0;
          const L = [...c];
          for (let G = 0; G < j.length; G++)
            if (g[G].value !== j[G].value) {
              const X = c.indexOf(g[G].value),
                F = c.indexOf(j[G].value);
              X !== -1 && F !== -1 && ([L[X], L[F]] = [L[F], L[X]]);
              break;
            }
          r(L);
        }
      },
    };
  H.useEffect(() => {
    S.current = !1;
  });
  const x = (O) => {
      ((v.current = O), typeof h == 'function' ? h(O) : h && (h.current = O));
    },
    N = { overflowAnchor: 'none', ...d.style };
  return A.jsx(m, {
    ...d,
    style: N,
    ref: x,
    ignoreStrict: !0,
    children: A.jsx(x1.Provider, { value: y, children: i }),
  });
}
const _3 = H.forwardRef(z3);
function V3(i, l) {
  return i.layout.min - l.layout.min;
}
const Iu = 50,
  wg = 25,
  j3 = new Set(['auto', 'scroll']),
  fs = new WeakMap(),
  hs = new WeakMap();
let ls = null;
function U3() {
  if (ls) {
    const i = eh(ls, 'y');
    i && (hs.delete(i), fs.delete(i));
    const l = eh(ls, 'x');
    (l && l !== i && (hs.delete(l), fs.delete(l)), (ls = null));
  }
}
function B3(i, l) {
  const o = getComputedStyle(i),
    r = l === 'x' ? o.overflowX : o.overflowY,
    c = i === document.body || i === document.documentElement;
  return j3.has(r) || c;
}
function eh(i, l) {
  let o = i == null ? void 0 : i.parentElement;
  for (; o;) {
    if (B3(o, l)) return o;
    o = o.parentElement;
  }
  return null;
}
function H3(i, l, o) {
  const r = l.getBoundingClientRect(),
    c = o === 'x' ? Math.max(0, r.left) : Math.max(0, r.top),
    d = o === 'x' ? Math.min(window.innerWidth, r.right) : Math.min(window.innerHeight, r.bottom),
    h = i - c,
    m = d - i;
  if (h < Iu) {
    const g = 1 - h / Iu;
    return { amount: -wg * g * g, edge: 'start' };
  } else if (m < Iu) {
    const g = 1 - m / Iu;
    return { amount: wg * g * g, edge: 'end' };
  }
  return { amount: 0, edge: null };
}
function L3(i, l, o, r) {
  if (!i) return;
  ls = i;
  const c = eh(i, o);
  if (!c) return;
  const d = l - (o === 'x' ? window.scrollX : window.scrollY),
    { amount: h, edge: m } = H3(d, c, o);
  if (m === null) {
    (hs.delete(c), fs.delete(c));
    return;
  }
  const g = hs.get(c),
    S = c === document.body || c === document.documentElement;
  if (g !== m) {
    if (!((m === 'start' && r < 0) || (m === 'end' && r > 0))) return;
    hs.set(c, m);
    const y =
      o === 'x'
        ? c.scrollWidth - (S ? window.innerWidth : c.clientWidth)
        : c.scrollHeight - (S ? window.innerHeight : c.clientHeight);
    fs.set(c, y);
  }
  if (h > 0) {
    const v = fs.get(c);
    if ((o === 'x' ? (S ? window.scrollX : c.scrollLeft) : S ? window.scrollY : c.scrollTop) >= v)
      return;
  }
  o === 'x'
    ? S
      ? window.scrollBy({ left: h })
      : (c.scrollLeft += h)
    : S
      ? window.scrollBy({ top: h })
      : (c.scrollTop += h);
}
function Rg(i, l = 0) {
  return re(i) ? i : v1(l);
}
function Y3(
  {
    children: i,
    style: l = {},
    value: o,
    as: r = 'li',
    onDrag: c,
    onDragEnd: d,
    layout: h = !0,
    ...m
  },
  g
) {
  const S = si(() => Ne[r]),
    v = H.useContext(x1),
    y = { x: Rg(l.x), y: Rg(l.y) },
    x = w3([y.x, y.y], ([j, L]) => (j || L ? 1 : 'unset')),
    { axis: N, registerItem: O, updateOrder: V, groupRef: _ } = v;
  return A.jsx(S, {
    drag: N,
    ...m,
    dragSnapToOrigin: !0,
    style: { ...l, x: y.x, y: y.y, zIndex: x },
    layout: h,
    onDrag: (j, L) => {
      const { velocity: G, point: X } = L,
        F = y[N].get();
      (V(o, F, G[N]), L3(_.current, X[N], N, G[N]), c && c(j, L));
    },
    onDragEnd: (j, L) => {
      (U3(), d && d(j, L));
    },
    onLayoutMeasure: (j) => {
      O(o, j);
    },
    ref: g,
    ignoreStrict: !0,
    children: i,
  });
}
const q3 = H.forwardRef(Y3);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const G3 = (i) => i.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  T1 = (...i) =>
    i
      .filter((l, o, r) => !!l && l.trim() !== '' && r.indexOf(l) === o)
      .join(' ')
      .trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ var X3 = {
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
 */ const Q3 = H.forwardRef(
  (
    {
      color: i = 'currentColor',
      size: l = 24,
      strokeWidth: o = 2,
      absoluteStrokeWidth: r,
      className: c = '',
      children: d,
      iconNode: h,
      ...m
    },
    g
  ) =>
    H.createElement(
      'svg',
      {
        ref: g,
        ...X3,
        width: l,
        height: l,
        stroke: i,
        strokeWidth: r ? (Number(o) * 24) / Number(l) : o,
        className: T1('lucide', c),
        ...m,
      },
      [...h.map(([S, v]) => H.createElement(S, v)), ...(Array.isArray(d) ? d : [d])]
    )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const ce = (i, l) => {
  const o = H.forwardRef(({ className: r, ...c }, d) =>
    H.createElement(Q3, { ref: d, iconNode: l, className: T1(`lucide-${G3(i)}`, r), ...c })
  );
  return ((o.displayName = `${i}`), o);
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const b1 = ce('Cast', [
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
 */ const Z3 = ce('ChevronDown', [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const K3 = ce('Disc3', [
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
 */ const J3 = ce('FolderOpen', [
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
 */ const k3 = ce('HardDriveDownload', [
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
 */ const P3 = ce('House', [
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
 */ const F3 = ce('Maximize2', [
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
 */ const W3 = ce('Moon', [['path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z', key: 'a7tn18' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const wh = ce('Pause', [
  ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1', key: 'zuxfzm' }],
  ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1', key: '1okwgv' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const Rh = ce('Play', [['polygon', { points: '6 3 20 12 6 21 6 3', key: '1oa8hb' }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const $3 = ce('Search', [
  ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ['path', { d: 'm21 21-4.3-4.3', key: '1qie3q' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const I3 = ce('Share2', [
  ['circle', { cx: '18', cy: '5', r: '3', key: 'gq8acd' }],
  ['circle', { cx: '6', cy: '12', r: '3', key: 'w7nqdw' }],
  ['circle', { cx: '18', cy: '19', r: '3', key: '1xt0gg' }],
  ['line', { x1: '8.59', x2: '15.42', y1: '13.51', y2: '17.49', key: '47mynk' }],
  ['line', { x1: '15.41', x2: '8.59', y1: '6.51', y2: '10.49', key: '1n3mei' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const zh = ce('SkipBack', [
  ['polygon', { points: '19 20 9 12 19 4 19 20', key: 'o2sva' }],
  ['line', { x1: '5', x2: '5', y1: '19', y2: '5', key: '1ocqjk' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const _h = ce('SkipForward', [
  ['polygon', { points: '5 4 15 12 5 20 5 4', key: '16p6eg' }],
  ['line', { x1: '19', x2: '19', y1: '5', y2: '19', key: 'futhcm' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const t4 = ce('Sparkles', [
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
 */ const e4 = ce('Store', [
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
 */ const E1 = ce('Tv', [
  ['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2', ry: '2', key: '10ag99' }],
  ['polyline', { points: '17 2 12 7 7 2', key: '11pgbg' }],
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */ const n4 = ce('User', [
  ['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', key: '975kel' }],
  ['circle', { cx: '12', cy: '7', r: '4', key: '17ys0d' }],
]);
function a4() {
  const i = window.location.pathname,
    l = i.indexOf('/api/hassio_ingress/');
  if (l !== -1) {
    const r = i.slice(l).split('/').filter(Boolean);
    if (r.length >= 3) return `/${r.slice(0, 3).join('/')}`;
  }
  return '';
}
const nh = a4();
async function Pe(i, l) {
  const o = await fetch(`${nh}${i}`, l);
  if (!o.ok) {
    const r = await o.json().catch(() => ({}));
    throw new Error(r.detail || `HTTP ${o.status}`);
  }
  return await o.json();
}
async function i4(i) {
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
              const d = c.getContext('2d');
              if (!d) return o(l);
              d.drawImage(r, 0, 0, 16, 16);
              const h = d.getImageData(0, 0, 16, 16).data,
                m = (g) => {
                  const S = h[g] ?? 30,
                    v = h[g + 1] ?? 215,
                    y = h[g + 2] ?? 96;
                  return `rgb(${S}, ${v}, ${y})`;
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
async function l4(i) {
  var v, y, x;
  if (!((v = navigator.storage) != null && v.getDirectory))
    throw new Error('OPFS not supported in this browser');
  const o =
    (x =
      (y = (
        await Pe('/api/v1/resolve/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: i.title, artist: i.artist, quality: 'flac' }),
        })
      ).source) == null
        ? void 0
        : y.result) == null
      ? void 0
      : x.url;
  if (!o) throw new Error('No download stream URL returned');
  const c = await (await fetch(o)).blob(),
    h = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    m = `${i.artist} - ${i.title}.audio`.replace(/[^\w.-]+/g, '_'),
    S = await (await h.getFileHandle(m, { create: !0 })).createWritable();
  return (await S.write(c), await S.close(), m);
}
async function Of() {
  var r;
  if (!((r = navigator.storage) != null && r.getDirectory)) return [];
  const l = await (
      await navigator.storage.getDirectory()
    ).getDirectoryHandle('revera_offline', { create: !0 }),
    o = [];
  for await (const [c, d] of l)
    d.kind === 'file' && o.push({ name: c, getFile: () => d.getFile() });
  return o;
}
function zg({ colors: i, amoled: l }) {
  return l
    ? A.jsx('div', { className: 'fixed inset-0 -z-10 bg-black' })
    : A.jsxs('div', {
        className: 'fixed inset-0 -z-10 overflow-hidden bg-[#07070b]',
        children: [
          A.jsx(Ne.div, {
            className:
              'gpu-layer absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-25 blur-[110px]',
            animate: { x: [0, 60, -30, 0], y: [0, -40, 50, 0], scale: [1, 1.08, 0.96, 1] },
            transition: { duration: 18, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[0]}, transparent 70%)` },
          }),
          A.jsx(Ne.div, {
            className:
              'gpu-layer absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-20 blur-[120px]',
            animate: { x: [0, -50, 40, 0], y: [0, 60, -30, 0], scale: [1, 0.94, 1.07, 1] },
            transition: { duration: 22, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[1]}, transparent 70%)` },
          }),
          A.jsx(Ne.div, {
            className:
              'gpu-layer absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-20 blur-[120px]',
            animate: { x: [0, 35, -45, 0], y: [0, -35, 25, 0] },
            transition: { duration: 24, repeat: 1 / 0, ease: 'easeInOut' },
            style: { background: `radial-gradient(circle, ${i[2]}, transparent 70%)` },
          }),
        ],
      });
}
const _g = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 };
function s4({
  open: i,
  onClose: l,
  track: o,
  isPlaying: r,
  onTogglePlay: c,
  onPrev: d,
  onNext: h,
  onCast: m,
  queue: g,
  onReorderQueue: S,
  onSelectTrack: v,
  lyricsLines: y,
  currentTime: x,
}) {
  const N = y.length ? Math.min(y.length - 1, Math.floor(x / 4)) : 0;
  return A.jsx(TA, {
    children:
      i &&
      A.jsxs(
        Ne.div,
        {
          initial: { opacity: 0, y: 48 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 48 },
          transition: _g,
          className:
            'gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto bg-black/75 p-6 backdrop-blur-3xl md:p-10',
          children: [
            A.jsxs('div', {
              className: 'mx-auto flex w-full max-w-5xl items-center justify-between',
              children: [
                A.jsxs('button', {
                  onClick: l,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [A.jsx(Z3, { className: 'h-4 w-4' }), ' Classic View'],
                }),
                A.jsxs('button', {
                  onClick: m,
                  className:
                    'glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10',
                  children: [
                    A.jsx(b1, { className: 'h-4 w-4 text-emerald-400' }),
                    ' Cast / AirPlay',
                  ],
                }),
              ],
            }),
            A.jsxs('div', {
              className:
                'mx-auto mt-8 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-2',
              children: [
                A.jsxs('div', {
                  className: 'flex flex-col items-center text-center',
                  children: [
                    A.jsx(Ne.img, {
                      src: (o == null ? void 0 : o.artwork) || 'icon.png',
                      alt: (o == null ? void 0 : o.title) || 'Cover',
                      animate: { scale: r ? 1 : 0.93 },
                      transition: _g,
                      className:
                        'gpu-layer aspect-square w-64 rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.7)] sm:w-80',
                    }),
                    A.jsx('h2', {
                      className: 'mt-6 text-2xl font-bold tracking-tight text-white',
                      children: (o == null ? void 0 : o.title) || 'Not Playing',
                    }),
                    A.jsx('p', {
                      className: 'mt-1 text-sm text-zinc-400',
                      children: (o == null ? void 0 : o.artist) || 'Select a track',
                    }),
                    A.jsxs('div', {
                      className: 'mt-6 flex items-center gap-5',
                      children: [
                        A.jsx(Ne.button, {
                          whileTap: { scale: 0.9 },
                          onClick: d,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: A.jsx(zh, { className: 'h-5 w-5' }),
                        }),
                        A.jsx(Ne.button, {
                          whileTap: { scale: 0.92 },
                          onClick: c,
                          className:
                            'rounded-full bg-emerald-400 p-5 text-black shadow-lg shadow-emerald-500/30',
                          children: r
                            ? A.jsx(wh, { className: 'h-6 w-6' })
                            : A.jsx(Rh, { className: 'h-6 w-6' }),
                        }),
                        A.jsx(Ne.button, {
                          whileTap: { scale: 0.9 },
                          onClick: h,
                          className: 'glass-panel rounded-full p-3.5 text-zinc-200',
                          children: A.jsx(_h, { className: 'h-5 w-5' }),
                        }),
                      ],
                    }),
                  ],
                }),
                A.jsxs('div', {
                  className: 'flex flex-col gap-5',
                  children: [
                    A.jsxs('div', {
                      className: 'glass-panel max-h-64 overflow-y-auto rounded-3xl p-5',
                      children: [
                        A.jsxs('div', {
                          className:
                            'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400',
                          children: [
                            A.jsx(t4, { className: 'h-3.5 w-3.5' }),
                            ' Swept Synced Lyrics',
                          ],
                        }),
                        y.length
                          ? A.jsx('div', {
                              className: 'space-y-2.5',
                              children: y.map((O, V) =>
                                A.jsx(
                                  Ne.p,
                                  {
                                    animate: {
                                      opacity: V === N ? 1 : 0.42,
                                      scale: V === N ? 1.02 : 1,
                                    },
                                    transition: { duration: 0.25 },
                                    className: `text-base font-medium ${V === N ? 'text-white' : 'text-zinc-400'}`,
                                    children: O,
                                  },
                                  `${V}-${O.slice(0, 12)}`
                                )
                              ),
                            })
                          : A.jsx('p', {
                              className: 'text-sm text-zinc-400',
                              children:
                                'Synced lyrics & annotations appear here when resolved by a lyrics extension.',
                            }),
                      ],
                    }),
                    A.jsxs('div', {
                      className: 'glass-panel max-h-56 overflow-y-auto rounded-3xl p-5',
                      children: [
                        A.jsxs('div', {
                          className:
                            'mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400',
                          children: ['Live Draggable Queue (', g.length, ')'],
                        }),
                        A.jsx(_3, {
                          axis: 'y',
                          values: g,
                          onReorder: S,
                          className: 'space-y-2',
                          children: g.map((O, V) =>
                            A.jsxs(
                              q3,
                              {
                                value: O,
                                onClick: () => v(O),
                                className:
                                  'flex cursor-grab items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm active:cursor-grabbing',
                                children: [
                                  A.jsx('span', {
                                    className: 'truncate font-medium text-zinc-200',
                                    children: O.title,
                                  }),
                                  A.jsx('span', {
                                    className: 'ml-3 shrink-0 text-xs text-zinc-400',
                                    children: O.artist,
                                  }),
                                ],
                              },
                              `${O.title}-${V}`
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
function u4({
  shelves: i,
  track: l,
  isPlaying: o,
  onPlayTrack: r,
  onTogglePlay: c,
  onPrev: d,
  onNext: h,
  onExitTv: m,
}) {
  return (
    H.useEffect(() => {
      const g = (S) => {
        S.key === 'MediaPlayPause'
          ? (S.preventDefault(), c())
          : S.key === 'MediaTrackNext'
            ? (S.preventDefault(), h())
            : S.key === 'MediaTrackPrevious' && (S.preventDefault(), d());
      };
      return (
        window.addEventListener('keydown', g),
        () => window.removeEventListener('keydown', g)
      );
    }, [c, h, d]),
    A.jsxs('div', {
      className: 'min-h-screen p-8 md:p-12',
      children: [
        A.jsxs('div', {
          className: 'mx-auto flex max-w-6xl items-center justify-between',
          children: [
            A.jsxs('div', {
              className: 'flex items-center gap-3',
              children: [
                A.jsx(E1, { className: 'h-8 w-8 text-emerald-400' }),
                A.jsxs('div', {
                  children: [
                    A.jsx('h1', {
                      className: 'text-2xl font-bold tracking-tight',
                      children: 'Revera TV',
                    }),
                    A.jsx('p', {
                      className: 'text-sm text-zinc-400',
                      children: '10-Foot D-Pad Remote Mode · Standalone Playback',
                    }),
                  ],
                }),
              ],
            }),
            A.jsx('button', {
              onClick: m,
              className:
                'tv-focus glass-panel rounded-2xl px-5 py-3 text-sm font-semibold text-zinc-200',
              children: 'Desktop / Mobile UI',
            }),
          ],
        }),
        A.jsxs('div', {
          className: 'mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-3',
          children: [
            A.jsxs('div', {
              className: 'glass-panel flex flex-col items-center rounded-3xl p-8 text-center',
              children: [
                A.jsx(Ne.img, {
                  src: (l == null ? void 0 : l.artwork) || 'icon.png',
                  alt: (l == null ? void 0 : l.title) || 'Cover',
                  animate: { scale: o ? 1 : 0.94 },
                  className: 'gpu-layer aspect-square w-52 rounded-2xl object-cover shadow-2xl',
                }),
                A.jsx('h2', {
                  className: 'mt-5 text-xl font-bold',
                  children: (l == null ? void 0 : l.title) || 'Ready to Play',
                }),
                A.jsx('p', {
                  className: 'text-sm text-zinc-400',
                  children: (l == null ? void 0 : l.artist) || 'Use D-Pad to pick a track',
                }),
                A.jsxs('div', {
                  className: 'mt-6 flex items-center gap-4',
                  children: [
                    A.jsx('button', {
                      onClick: d,
                      className: 'tv-focus glass-panel rounded-full p-4',
                      children: A.jsx(zh, { className: 'h-6 w-6' }),
                    }),
                    A.jsx('button', {
                      onClick: c,
                      className: 'tv-focus rounded-full bg-emerald-400 p-5 text-black',
                      children: o
                        ? A.jsx(wh, { className: 'h-7 w-7' })
                        : A.jsx(Rh, { className: 'h-7 w-7' }),
                    }),
                    A.jsx('button', {
                      onClick: h,
                      className: 'tv-focus glass-panel rounded-full p-4',
                      children: A.jsx(_h, { className: 'h-6 w-6' }),
                    }),
                  ],
                }),
              ],
            }),
            A.jsxs('div', {
              className: 'glass-panel rounded-3xl p-8 lg:col-span-2',
              children: [
                A.jsx('h3', { className: 'text-lg font-bold', children: 'Home Shelves' }),
                A.jsx('div', {
                  className: 'mt-4 space-y-6',
                  children: i.length
                    ? i.map((g) =>
                        A.jsxs(
                          'div',
                          {
                            children: [
                              A.jsx('h4', {
                                className: 'mb-3 text-sm font-semibold text-zinc-300',
                                children: g.title,
                              }),
                              A.jsx('div', {
                                className: 'grid grid-cols-2 gap-4 sm:grid-cols-3',
                                children: g.items
                                  .slice(0, 6)
                                  .map((S, v) =>
                                    A.jsxs(
                                      'button',
                                      {
                                        onClick: () => r(S),
                                        className:
                                          'tv-focus rounded-2xl bg-white/5 p-3 text-left transition hover:bg-white/10',
                                        children: [
                                          A.jsx('img', {
                                            src: S.artwork || 'icon.png',
                                            alt: S.title,
                                            className:
                                              'aspect-square w-full rounded-xl object-cover',
                                          }),
                                          A.jsx('div', {
                                            className: 'mt-2 truncate text-sm font-semibold',
                                            children: S.title,
                                          }),
                                          A.jsx('div', {
                                            className: 'truncate text-xs text-zinc-400',
                                            children: S.artist,
                                          }),
                                        ],
                                      },
                                      `${g.id}-${v}`
                                    )
                                  ),
                              }),
                            ],
                          },
                          g.id
                        )
                      )
                    : A.jsx('p', {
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
function o4() {
  const i =
      window.location.pathname.endsWith('/tv') ||
      new URLSearchParams(window.location.search).get('tv') === '1',
    [l, o] = H.useState(i),
    [r, c] = H.useState('home'),
    [d, h] = H.useState(!1),
    [m, g] = H.useState(!1),
    [S, v] = H.useState(['#1ed760', '#4f46e5', '#0ea5e9']),
    [y, x] = H.useState({ authenticated: !1 }),
    [N, O] = H.useState(!navigator.onLine),
    [V, _] = H.useState(!1),
    [j, L] = H.useState('spotify'),
    [G, X] = H.useState(''),
    [F, ot] = H.useState(''),
    [K, Q] = H.useState([]),
    [lt, W] = H.useState(''),
    [mt, Ct] = H.useState([]),
    [Dt, kt] = H.useState([]),
    [gt, Z] = H.useState(null),
    [it, k] = H.useState(!1),
    [ct, dt] = H.useState(0),
    [Wt, Te] = H.useState([]),
    [Vn, E] = H.useState([]),
    [Y, nt] = H.useState('Weekend Party Mix'),
    [et, bt] = H.useState(''),
    [Et, Mt] = H.useState([]),
    [tt, ut] = H.useState(''),
    be = H.useRef(null),
    ui = H.useRef(null),
    Re = H.useCallback(async () => {
      try {
        const q = await Pe('/api/v1/auth/me');
        if ((O(!1), x(q), !q.authenticated)) {
          _(!0);
          return;
        }
        const pt = await Pe('/api/v1/library/home');
        Q(pt.shelves || []);
        const Ht = await Of();
        E(Ht);
        try {
          const Ee = await Pe('/api/v1/extensions');
          Mt(Ee.extensions || []);
        } catch {}
      } catch {
        (O(!0),
          c('offline'),
          Of()
            .then(E)
            .catch(() => {}));
      }
    }, []);
  H.useEffect(() => {
    var Ht;
    ('serviceWorker' in navigator &&
      navigator.serviceWorker.register(`${nh}/sw.js`).catch(() => {}),
      (Ht = navigator.storage) != null && Ht.persist && navigator.storage.persist().catch(() => {}),
      Re());
    const q = window.location.protocol === 'https:' ? 'wss:' : 'ws:',
      pt = new WebSocket(`${q}//${window.location.host}${nh}/ws`);
    return (
      (pt.onmessage = (Ee) => {
        try {
          JSON.parse(Ee.data).event === 'extensions_updated' && Re();
        } catch {}
      }),
      () => pt.close()
    );
  }, [Re]);
  const Xt = H.useCallback(async (q) => {
      var Ee, rn, jn, oi;
      (Z(q),
        i4(q.artwork || '').then(v),
        'mediaSession' in navigator &&
          (navigator.mediaSession.metadata = new MediaMetadata({
            title: q.title,
            artist: q.artist,
            artwork: q.artwork ? [{ src: q.artwork }] : [],
          })));
      const pt = window.ReveraNative;
      pt == null || pt.updatePlayback(q.title, q.artist, !0);
      const Ht = be.current;
      if (Ht) {
        if (q.objectUrl) {
          ((Ht.src = q.objectUrl), await Ht.play().catch(() => {}), k(!0));
          return;
        }
        try {
          const ri =
            (rn =
              (Ee = (
                await Pe('/api/v1/resolve/audio', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(q),
                })
              ).source) == null
                ? void 0
                : Ee.result) == null
              ? void 0
              : rn.url;
          ri && ((Ht.src = ri), await Ht.play().catch(() => {}), k(!0));
          const fe =
            (oi =
              (jn = (
                await Pe('/api/v1/resolve/lyrics', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(q),
                })
              ).lyrics) == null
                ? void 0
                : jn[0]) == null
              ? void 0
              : oi.result;
          fe != null && fe.lines
            ? Te(fe.lines)
            : fe != null && fe.text
              ? Te(
                  fe.text.split(`
`)
                )
              : Te([]);
        } catch {}
      }
    }, []),
    Pt = H.useCallback(() => {
      const q = be.current;
      q && (q.paused ? (q.play().catch(() => {}), k(!0)) : (q.pause(), k(!1)));
    }, []),
    Rt = H.useCallback(async () => {
      var pt;
      const q = be.current;
      ((pt = q == null ? void 0 : q.remote) != null &&
        pt.prompt &&
        q.remote.prompt().catch(() => {}),
        q != null &&
          q.src &&
          (await Pe('/api/v1/cast/remote-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ track_url: q.src }),
          }).catch(() => {})));
    }, []);
  return l
    ? A.jsxs(A.Fragment, {
        children: [
          A.jsx(zg, { colors: S, amoled: d }),
          A.jsx(u4, {
            shelves: K,
            track: gt,
            isPlaying: it,
            onPlayTrack: Xt,
            onTogglePlay: Pt,
            onPrev: () => Dt[0] && Xt(Dt[0]),
            onNext: () => Dt[1] && Xt(Dt[1]),
            onExitTv: () => o(!1),
          }),
          A.jsx('audio', {
            ref: be,
            onTimeUpdate: (q) => dt(q.currentTarget.currentTime),
            onEnded: () => k(!1),
            playsInline: !0,
            className: 'hidden',
          }),
        ],
      })
    : A.jsxs('div', {
        className: 'min-h-screen pb-28',
        children: [
          A.jsx(zg, { colors: S, amoled: d }),
          A.jsxs('div', {
            className: 'mx-auto max-w-6xl space-y-5 p-4 md:p-6',
            children: [
              A.jsxs('header', {
                className:
                  'glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-3.5',
                children: [
                  A.jsxs('div', {
                    className: 'flex items-center gap-3',
                    children: [
                      A.jsx('img', {
                        src: 'icon.png',
                        alt: 'Revera',
                        className: 'h-9 w-9 rounded-xl',
                      }),
                      A.jsxs('div', {
                        children: [
                          A.jsx('div', {
                            className: 'text-sm font-bold tracking-tight text-white',
                            children: 'Revera Media Hub',
                          }),
                          A.jsx('div', {
                            className: 'text-xs text-zinc-400',
                            children: y.authenticated
                              ? `${y.display_name} · ${y.role}`
                              : 'Sign in required',
                          }),
                        ],
                      }),
                    ],
                  }),
                  A.jsxs('nav', {
                    className: 'flex flex-wrap items-center gap-1.5',
                    children: [
                      [
                        ['home', 'Home', P3],
                        ['search', 'Search', $3],
                        ['offline', 'Offline', k3],
                        ['sessions', 'Sessions', I3],
                        ['store', 'Store', e4],
                      ].map(([q, pt, Ht]) =>
                        A.jsxs(
                          'button',
                          {
                            onClick: () => c(q),
                            className: `flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${r === q ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'}`,
                            children: [A.jsx(Ht, { className: 'h-3.5 w-3.5' }), ' ', pt],
                          },
                          q
                        )
                      ),
                      A.jsx('button', {
                        onClick: () => o(!0),
                        className: 'rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10',
                        title: '10-Foot TV Mode',
                        children: A.jsx(E1, { className: 'h-4 w-4' }),
                      }),
                      A.jsx('button', {
                        onClick: () => h((q) => !q),
                        className: 'rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10',
                        title: 'Toggle AMOLED',
                        children: A.jsx(W3, { className: 'h-4 w-4' }),
                      }),
                      A.jsx('button', {
                        onClick: () => _(!0),
                        className: 'rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10',
                        title: 'Account',
                        children: A.jsx(n4, { className: 'h-4 w-4' }),
                      }),
                    ],
                  }),
                ],
              }),
              r === 'home' &&
                A.jsxs(Ne.section, {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  className: 'glass-panel rounded-3xl p-6',
                  children: [
                    A.jsx('h2', {
                      className: 'text-lg font-bold',
                      children: 'Home Recommendations',
                    }),
                    A.jsx('div', {
                      className: 'mt-4 space-y-6',
                      children: K.length
                        ? K.map((q) =>
                            A.jsxs(
                              'div',
                              {
                                children: [
                                  A.jsx('h3', {
                                    className: 'mb-3 text-sm font-semibold text-zinc-300',
                                    children: q.title,
                                  }),
                                  A.jsx('div', {
                                    className: 'flex gap-4 overflow-x-auto pb-2',
                                    children: q.items.map((pt, Ht) =>
                                      A.jsxs(
                                        Ne.button,
                                        {
                                          whileHover: { y: -4 },
                                          whileTap: { scale: 0.97 },
                                          onClick: () => {
                                            (kt((Ee) => [pt, ...Ee]), Xt(pt));
                                          },
                                          className:
                                            'w-44 shrink-0 rounded-2xl bg-white/5 p-3 text-left transition hover:bg-white/10',
                                          children: [
                                            A.jsx('img', {
                                              src: pt.artwork || 'icon.png',
                                              alt: pt.title,
                                              className:
                                                'aspect-square w-full rounded-xl object-cover',
                                            }),
                                            A.jsx('div', {
                                              className: 'mt-2.5 truncate text-sm font-semibold',
                                              children: pt.title,
                                            }),
                                            A.jsx('div', {
                                              className: 'truncate text-xs text-zinc-400',
                                              children: pt.subtitle || pt.artist,
                                            }),
                                          ],
                                        },
                                        `${q.id}-${Ht}`
                                      )
                                    ),
                                  }),
                                ],
                              },
                              q.id
                            )
                          )
                        : A.jsx('p', {
                            className: 'text-sm text-zinc-400',
                            children:
                              'No Home extension shelves active yet. Add e.g. orpheon-fresh-home in Store.',
                          }),
                    }),
                  ],
                }),
              r === 'search' &&
                A.jsxs('section', {
                  className: 'glass-panel rounded-3xl p-6',
                  children: [
                    A.jsxs('div', {
                      className: 'flex gap-2',
                      children: [
                        A.jsx('input', {
                          value: lt,
                          onChange: (q) => W(q.target.value),
                          placeholder: 'Search tracks across installed plugins...',
                          className:
                            'flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm outline-none focus:border-emerald-400',
                        }),
                        A.jsx('button', {
                          onClick: async () => {
                            const q = await Pe(`/api/v1/search?q=${encodeURIComponent(lt)}`),
                              pt = [];
                            ((q.extensions || []).forEach((Ht) => {
                              var rn;
                              const Ee = Array.isArray(Ht.result)
                                ? Ht.result
                                : ((rn = Ht.result) == null ? void 0 : rn.items) || [];
                              pt.push(...Ee.slice(0, 12));
                            }),
                              Ct(pt));
                          },
                          className:
                            'rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-black',
                          children: 'Search',
                        }),
                      ],
                    }),
                    A.jsx('div', {
                      className: 'mt-4 divide-y divide-white/5',
                      children: mt.map((q, pt) =>
                        A.jsxs(
                          'div',
                          {
                            className: 'flex items-center justify-between py-3',
                            children: [
                              A.jsxs('div', {
                                children: [
                                  A.jsx('div', {
                                    className: 'text-sm font-semibold',
                                    children: q.title,
                                  }),
                                  A.jsx('div', {
                                    className: 'text-xs text-zinc-400',
                                    children: q.artist,
                                  }),
                                ],
                              }),
                              A.jsxs('div', {
                                className: 'flex gap-2',
                                children: [
                                  A.jsx('button', {
                                    onClick: () => l4(q).then(() => Of().then(E)),
                                    className:
                                      'rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold',
                                    children: 'Save OPFS',
                                  }),
                                  A.jsx('button', {
                                    onClick: () => Xt(q),
                                    className:
                                      'rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-bold text-black',
                                    children: 'Play',
                                  }),
                                ],
                              }),
                            ],
                          },
                          pt
                        )
                      ),
                    }),
                  ],
                }),
              r === 'offline' &&
                A.jsxs('section', {
                  className: 'glass-panel rounded-3xl p-6',
                  children: [
                    A.jsxs('div', {
                      className: 'flex flex-wrap items-center justify-between gap-3',
                      children: [
                        A.jsxs('div', {
                          children: [
                            A.jsx('h2', {
                              className: 'text-lg font-bold',
                              children: 'Client OPFS Offline Cache & Local Files',
                            }),
                            A.jsx('p', {
                              className: 'text-xs text-zinc-400',
                              children:
                                'Offline downloads are persisted strictly on this client device (OPFS/IndexedDB), never stored permanently on the server.',
                            }),
                          ],
                        }),
                        A.jsxs('button', {
                          onClick: () => {
                            var q;
                            return (q = ui.current) == null ? void 0 : q.click();
                          },
                          className:
                            'flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-black',
                          children: [A.jsx(J3, { className: 'h-4 w-4' }), ' Play Local Folder'],
                        }),
                        A.jsx('input', {
                          ref: ui,
                          type: 'file',
                          webkitdirectory: '',
                          multiple: !0,
                          accept: 'audio/*',
                          className: 'hidden',
                          onChange: (q) => {
                            const pt = Array.from(q.target.files || []);
                            pt[0] &&
                              Xt({
                                title: pt[0].name,
                                artist: 'Local Device',
                                objectUrl: URL.createObjectURL(pt[0]),
                              });
                          },
                        }),
                      ],
                    }),
                    A.jsx('div', {
                      className: 'mt-4 divide-y divide-white/5',
                      children: Vn.map((q) =>
                        A.jsxs(
                          'div',
                          {
                            className: 'flex items-center justify-between py-2.5 text-sm',
                            children: [
                              A.jsx('span', { children: q.name }),
                              A.jsx('button', {
                                onClick: async () => {
                                  const pt = await q.getFile();
                                  Xt({
                                    title: q.name,
                                    artist: 'Client OPFS',
                                    objectUrl: URL.createObjectURL(pt),
                                  });
                                },
                                className: 'rounded-xl bg-white/10 px-3 py-1 text-xs font-semibold',
                                children: 'Play Offline',
                              }),
                            ],
                          },
                          q.name
                        )
                      ),
                    }),
                  ],
                }),
              r === 'sessions' &&
                A.jsxs('section', {
                  className: 'glass-panel rounded-3xl p-6',
                  children: [
                    A.jsx('h2', {
                      className: 'text-lg font-bold',
                      children: 'Cross-Platform Group Sessions',
                    }),
                    A.jsxs('div', {
                      className: 'mt-3 flex gap-2',
                      children: [
                        A.jsx('input', {
                          value: Y,
                          onChange: (q) => nt(q.target.value),
                          className:
                            'flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm',
                        }),
                        A.jsx('button', {
                          onClick: async () => {
                            const q = await Pe('/api/v1/sessions', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ title: Y }),
                            });
                            bt(q.share_url);
                          },
                          className:
                            'rounded-xl bg-emerald-400 px-5 py-2 text-sm font-bold text-black',
                          children: 'Create Session',
                        }),
                      ],
                    }),
                    et &&
                      A.jsx('a', {
                        href: et,
                        target: '_blank',
                        rel: 'noreferrer',
                        className: 'mt-3 inline-block text-sm text-emerald-400 underline',
                        children: et,
                      }),
                  ],
                }),
              r === 'store' &&
                A.jsxs('section', {
                  className: 'glass-panel rounded-3xl p-6',
                  children: [
                    A.jsx('h2', {
                      className: 'text-lg font-bold',
                      children: '1:1 Revera Extension Store',
                    }),
                    A.jsxs('div', {
                      className: 'mt-3 flex gap-2',
                      children: [
                        A.jsx('input', {
                          value: tt,
                          onChange: (q) => ut(q.target.value),
                          placeholder: 'Add repository index.json URL...',
                          className:
                            'flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm',
                        }),
                        A.jsx('button', {
                          onClick: async () => {
                            tt.trim() &&
                              (await Pe('/api/v1/extensions/repos', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ url: tt.trim() }),
                              }),
                              ut(''),
                              Re());
                          },
                          className:
                            'rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-black',
                          children: 'Add Repo',
                        }),
                      ],
                    }),
                    A.jsx('div', {
                      className: 'mt-4 divide-y divide-white/5',
                      children: Et.map((q) =>
                        A.jsxs(
                          'div',
                          {
                            className: 'flex items-center justify-between py-3',
                            children: [
                              A.jsxs('div', {
                                children: [
                                  A.jsxs('div', {
                                    className: 'text-sm font-semibold',
                                    children: [
                                      q.name,
                                      ' ',
                                      A.jsxs('span', {
                                        className: 'text-xs text-zinc-400',
                                        children: ['v', q.version],
                                      }),
                                    ],
                                  }),
                                  q.last_error &&
                                    A.jsxs('div', {
                                      className: 'text-xs text-rose-400',
                                      children: ['Error (', q.error_count, '/3): ', q.last_error],
                                    }),
                                ],
                              }),
                              A.jsx('button', {
                                onClick: async () => {
                                  (await Pe(
                                    `/api/v1/extensions/${encodeURIComponent(q.id)}/toggle?enabled=${!q.enabled}`,
                                    { method: 'POST' }
                                  ),
                                    Re());
                                },
                                className:
                                  'rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold',
                                children: q.enabled ? 'Disable' : 'Enable',
                              }),
                            ],
                          },
                          q.id
                        )
                      ),
                    }),
                  ],
                }),
            ],
          }),
          A.jsxs(Ne.div, {
            layout: !0,
            className:
              'glass-panel fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5 shadow-2xl',
            children: [
              A.jsxs('div', {
                className: 'flex min-w-0 items-center gap-3',
                children: [
                  A.jsx(K3, {
                    className: `h-9 w-9 shrink-0 text-emerald-400 ${it ? 'animate-spin' : ''}`,
                  }),
                  A.jsxs('div', {
                    className: 'min-w-0',
                    children: [
                      A.jsx('div', {
                        className: 'truncate text-sm font-bold',
                        children: (gt == null ? void 0 : gt.title) || 'Not Playing',
                      }),
                      A.jsx('div', {
                        className: 'truncate text-xs text-zinc-400',
                        children: (gt == null ? void 0 : gt.artist) || 'Revera Media Hub',
                      }),
                    ],
                  }),
                ],
              }),
              A.jsxs('div', {
                className: 'flex items-center gap-2',
                children: [
                  A.jsx('button', {
                    onClick: () => Dt[0] && Xt(Dt[0]),
                    className: 'rounded-xl bg-white/10 p-2',
                    children: A.jsx(zh, { className: 'h-4 w-4' }),
                  }),
                  A.jsx('button', {
                    onClick: Pt,
                    className: 'rounded-xl bg-emerald-400 p-2.5 text-black',
                    children: it
                      ? A.jsx(wh, { className: 'h-4 w-4' })
                      : A.jsx(Rh, { className: 'h-4 w-4' }),
                  }),
                  A.jsx('button', {
                    onClick: () => Dt[1] && Xt(Dt[1]),
                    className: 'rounded-xl bg-white/10 p-2',
                    children: A.jsx(_h, { className: 'h-4 w-4' }),
                  }),
                  A.jsx('button', {
                    onClick: Rt,
                    className: 'rounded-xl bg-white/10 p-2',
                    title: 'Cast / AirPlay',
                    children: A.jsx(b1, { className: 'h-4 w-4' }),
                  }),
                  A.jsx('button', {
                    onClick: () => g(!0),
                    className: 'rounded-xl bg-white/10 p-2',
                    title: 'Immersive Player',
                    children: A.jsx(F3, { className: 'h-4 w-4' }),
                  }),
                ],
              }),
            ],
          }),
          A.jsx(s4, {
            open: m,
            onClose: () => g(!1),
            track: gt,
            isPlaying: it,
            onTogglePlay: Pt,
            onPrev: () => Dt[0] && Xt(Dt[0]),
            onNext: () => Dt[1] && Xt(Dt[1]),
            onCast: Rt,
            queue: Dt,
            onReorderQueue: kt,
            onSelectTrack: Xt,
            lyricsLines: Wt,
            currentTime: ct,
          }),
          V &&
            A.jsx('div', {
              className:
                'fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-md',
              children: A.jsxs('div', {
                className: 'glass-panel w-full max-w-md space-y-3 rounded-3xl p-6',
                children: [
                  A.jsx('h3', {
                    className: 'text-lg font-bold',
                    children: 'Sign in to Revera Media Hub',
                  }),
                  A.jsxs('select', {
                    value: j,
                    onChange: (q) => L(q.target.value),
                    className:
                      'w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm',
                    children: [
                      A.jsx('option', { value: 'spotify', children: 'Spotify' }),
                      A.jsx('option', { value: 'youtube_music', children: 'YouTube Music' }),
                    ],
                  }),
                  A.jsx('input', {
                    value: G,
                    onChange: (q) => X(q.target.value),
                    placeholder: 'Account URL or handle (e.g. faserf)',
                    className:
                      'w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm',
                  }),
                  F && A.jsx('p', { className: 'text-xs text-rose-400', children: F }),
                  A.jsx('button', {
                    onClick: async () => {
                      ot('');
                      try {
                        (await Pe('/api/v1/auth/login', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ provider: j, account: G }),
                        }),
                          _(!1),
                          Re());
                      } catch (q) {
                        ot(q.message);
                      }
                    },
                    className:
                      'w-full rounded-xl bg-emerald-400 py-2.5 text-sm font-bold text-black',
                    children: 'Sign In',
                  }),
                  y.public_guest_mode_enabled &&
                    A.jsx('button', {
                      onClick: async () => {
                        (await Pe('/api/v1/auth/guest', { method: 'POST' }), _(!1), Re());
                      },
                      className: 'w-full rounded-xl bg-white/10 py-2.5 text-xs font-semibold',
                      children: 'Continue as Guest (Anonymous Plugins Only)',
                    }),
                  A.jsx('button', {
                    onClick: () => _(!1),
                    className: 'w-full text-xs text-zinc-400',
                    children: 'Close',
                  }),
                ],
              }),
            }),
          A.jsx('audio', {
            ref: be,
            onTimeUpdate: (q) => dt(q.currentTarget.currentTime),
            onEnded: () => k(!1),
            playsInline: !0,
            'x-webkit-airplay': 'allow',
            className: 'hidden',
          }),
        ],
      });
}
OT.createRoot(document.getElementById('root')).render(
  A.jsx(H.StrictMode, { children: A.jsx(o4, {}) })
);
