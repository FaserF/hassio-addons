/* Revera / Orpheon / MySpoti synchronous extension prelude (API.md v1). */
(function (global) {
  'use strict';

  var __hooks = Object.create(null);
  var __listeners = Object.create(null);

  function __rpc(op, payload) {
    var raw = global.__reveraHostRpc(String(op), JSON.stringify(payload || {}));
    var res = JSON.parse(raw);
    if (res && res.error) {
      throw new Error(String(res.error));
    }
    return res ? res.value : undefined;
  }

  // API.md §5: Dynamic code evaluation from strings is forbidden in extensions.
  function __forbidEval() {
    throw new Error('code from strings is not allowed in extensions');
  }
  try {
    global.eval = __forbidEval;
    global.Function = __forbidEval;
  } catch (_e) {
    // Ignore if non-configurable in host runtime
  }

  function __makeSpotifyProxy() {
    var areas = [
      'player',
      'search',
      'catalog',
      'library',
      'playlists',
      'home',
      'podcasts',
      'users',
      'extras',
      'devices',
      'recents',
      'blends',
      'raw',
    ];
    var spotify = {};
    areas.forEach(function (area) {
      spotify[area] = new Proxy(
        {},
        {
          get: function (_target, method) {
            if (typeof method !== 'string') return undefined;
            return function () {
              var args = Array.prototype.slice.call(arguments);
              return __rpc('spotify', { area: area, method: method, args: args });
            };
          },
        }
      );
    });
    return spotify;
  }

  var meta = __rpc('meta', {});

  var api = {
    apiVersion: 1,
    get locale() {
      return __rpc('locale', {});
    },
    extension: meta.extension,
    get features() {
      return __rpc('features', {});
    },
    provide: function (hook, fn) {
      if (typeof fn !== 'function') throw new Error('provide: callback must be a function');
      __hooks[String(hook)] = fn;
    },
    on: function (ev, fn) {
      if (typeof fn !== 'function') throw new Error('on: listener must be a function');
      var k = String(ev);
      if (!__listeners[k]) __listeners[k] = [];
      __listeners[k].push(fn);
      __rpc('subscribe', { event: k });
    },
    http: {
      request: function (opts) {
        var r = __rpc('http.request', opts || {});
        r.json = function () {
          return JSON.parse(r.body);
        };
        return r;
      },
      get: function (url, opts) {
        var req = Object.assign({}, opts || {}, { url: url, method: 'GET' });
        return api.http.request(req);
      },
      post: function (url, body, opts) {
        var req = Object.assign({}, opts || {}, { url: url, method: 'POST', body: body });
        return api.http.request(req);
      },
      all: function (reqs) {
        var arr = __rpc('http.all', { requests: reqs || [] });
        return arr.map(function (r) {
          if (r && !r.error) {
            r.json = function () {
              return JSON.parse(r.body);
            };
          }
          return r;
        });
      },
    },
    query: function (obj) {
      if (!obj || typeof obj !== 'object') return '';
      var parts = [];
      Object.keys(obj).forEach(function (k) {
        var v = obj[k];
        if (v !== null && v !== undefined) {
          parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
        }
      });
      return parts.join('&');
    },
    storage: {
      get: function (k) {
        return __rpc('storage.get', { key: String(k) });
      },
      set: function (k, v) {
        return __rpc('storage.set', { key: String(k), value: v });
      },
      remove: function (k) {
        return __rpc('storage.remove', { key: String(k) });
      },
    },
    settings: {
      get: function (k) {
        return __rpc('settings.get', { key: String(k) });
      },
    },
    player: {
      current: function () {
        return __rpc('player.current', {});
      },
      play: function () {
        return __rpc('player.cmd', { cmd: 'play' });
      },
      pause: function () {
        return __rpc('player.cmd', { cmd: 'pause' });
      },
      next: function () {
        return __rpc('player.cmd', { cmd: 'next' });
      },
      previous: function () {
        return __rpc('player.cmd', { cmd: 'previous' });
      },
      seek: function (ms) {
        return __rpc('player.cmd', { cmd: 'seek', ms: ms });
      },
    },
    ui: {
      refresh: function (place) {
        return __rpc('ui.refresh', { place: String(place) });
      },
    },
    page: {
      post: function (data) {
        return __rpc('page.post', { data: data });
      },
    },
    auth: {
      open: function (opts) {
        return __rpc('auth.open', opts || {});
      },
    },
    work: {
      whenOnline: function () {
        return __rpc('work.whenOnline', {});
      },
    },
    sources: {
      race: function (hook, query, lanes) {
        return __rpc('sources.race', { hook: String(hook), query: query, lanes: lanes });
      },
    },
    util: {
      base64Encode: function (s) {
        return __rpc('util.b64e', { text: String(s) });
      },
      base64Decode: function (s) {
        return __rpc('util.b64d', { text: String(s) });
      },
      md5: function (s) {
        return __rpc('util.hash', { alg: 'md5', text: String(s) });
      },
      sha1: function (s) {
        return __rpc('util.hash', { alg: 'sha1', text: String(s) });
      },
      sha256: function (s) {
        return __rpc('util.hash', { alg: 'sha256', text: String(s) });
      },
      hmacSha256: function (k, s) {
        return __rpc('util.hmac', { key: String(k), text: String(s) });
      },
      sleep: function (ms) {
        __rpc('util.sleep', { ms: ms });
        return undefined;
      },
    },
    cdp: {
      navigate: function (url) {
        return __rpc('cdp.navigate', { url: String(url) });
      },
      eval: function (expr) {
        return __rpc('cdp.eval', { expression: String(expr) });
      },
      setCookies: function (cookies, domain) {
        return __rpc('cdp.setCookies', { cookies: cookies, domain: String(domain) });
      },
      reload: function () {
        return __rpc('cdp.reload', {});
      },
      pollMessages: function () {
        return __rpc('cdp.pollMessages', {});
      },
      getState: function () {
        return __rpc('cdp.getState', {});
      },
    },
    audio: {
      setMute: function (muted) {
        return __rpc('audio.setMute', { muted: Boolean(muted) });
      },
      getStatus: function () {
        return __rpc('audio.getStatus', {});
      },
    },
    cliBridge: {
      exec: function (command, args) {
        return __rpc('cliBridge.exec', { command: String(command), args: args || [] });
      },
    },
    notify: function (text) {
      return __rpc('notify', { text: String(text) });
    },
    log: function () {
      var parts = Array.prototype.slice.call(arguments).map(function (a) {
        return typeof a === 'object' ? JSON.stringify(a) : String(a);
      });
      __rpc('log', { level: 'info', text: parts.join(' ').slice(0, 2000) });
    },
    spotify: __makeSpotifyProxy(),
  };

  Object.defineProperty(global, 'myspoti', { value: api, writable: false, configurable: false });
  Object.defineProperty(global, 'orpheon', { value: api, writable: false, configurable: false });
  global.console = {
    log: api.log,
    info: api.log,
    warn: function () {
      var parts = Array.prototype.slice.call(arguments).map(function (a) {
        return typeof a === 'object' ? JSON.stringify(a) : String(a);
      });
      __rpc('log', { level: 'warn', text: parts.join(' ').slice(0, 2000) });
    },
    error: function () {
      var parts = Array.prototype.slice.call(arguments).map(function (a) {
        return typeof a === 'object' ? JSON.stringify(a) : String(a);
      });
      __rpc('log', { level: 'error', text: parts.join(' ').slice(0, 2000) });
    },
  };

  global.__reveraInvokeHook = function (hookName, argJson) {
    var fn = __hooks[String(hookName)];
    if (!fn) return JSON.stringify({ missing: true });
    var arg = argJson ? JSON.parse(argJson) : undefined;
    var out = fn(arg);
    return JSON.stringify({ missing: false, result: out === undefined ? null : out });
  };

  global.__reveraEmitEvent = function (evName, payloadJson) {
    var list = __listeners[String(evName)] || [];
    var payload = payloadJson ? JSON.parse(payloadJson) : undefined;
    var called = 0;
    for (var i = 0; i < list.length; i++) {
      list[i](payload);
      called++;
    }
    return JSON.stringify({ called: called });
  };

  global.__reveraHasHook = function (hookName) {
    return typeof __hooks[String(hookName)] === 'function';
  };
})(globalThis);
