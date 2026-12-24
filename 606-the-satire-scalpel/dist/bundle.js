(() => {
  // ../home/sandbox/node_modules/gsap/gsap-core.js
  function _assertThisInitialized(self) {
    if (self === void 0) {
      throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
    }
    return self;
  }
  function _inheritsLoose(subClass, superClass) {
    subClass.prototype = Object.create(superClass.prototype);
    subClass.prototype.constructor = subClass;
    subClass.__proto__ = superClass;
  }
  var _config = {
    autoSleep: 120,
    force3D: "auto",
    nullTargetWarn: 1,
    units: {
      lineHeight: ""
    }
  };
  var _defaults = {
    duration: 0.5,
    overwrite: false,
    delay: 0
  };
  var _suppressOverwrites;
  var _reverting;
  var _context;
  var _bigNum = 1e8;
  var _tinyNum = 1 / _bigNum;
  var _2PI = Math.PI * 2;
  var _HALF_PI = _2PI / 4;
  var _gsID = 0;
  var _sqrt = Math.sqrt;
  var _cos = Math.cos;
  var _sin = Math.sin;
  var _isString = function _isString2(value) {
    return typeof value === "string";
  };
  var _isFunction = function _isFunction2(value) {
    return typeof value === "function";
  };
  var _isNumber = function _isNumber2(value) {
    return typeof value === "number";
  };
  var _isUndefined = function _isUndefined2(value) {
    return typeof value === "undefined";
  };
  var _isObject = function _isObject2(value) {
    return typeof value === "object";
  };
  var _isNotFalse = function _isNotFalse2(value) {
    return value !== false;
  };
  var _windowExists = function _windowExists2() {
    return typeof window !== "undefined";
  };
  var _isFuncOrString = function _isFuncOrString2(value) {
    return _isFunction(value) || _isString(value);
  };
  var _isTypedArray = typeof ArrayBuffer === "function" && ArrayBuffer.isView || function() {
  };
  var _isArray = Array.isArray;
  var _randomExp = /random\([^)]+\)/g;
  var _commaDelimExp = /,\s*/g;
  var _strictNumExp = /(?:-?\.?\d|\.)+/gi;
  var _numExp = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g;
  var _numWithUnitExp = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g;
  var _complexStringNumExp = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi;
  var _relExp = /[+-]=-?[.\d]+/;
  var _delimitedValueExp = /[^,'"\[\]\s]+/gi;
  var _unitExp = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i;
  var _globalTimeline;
  var _win;
  var _coreInitted;
  var _doc;
  var _globals = {};
  var _installScope = {};
  var _coreReady;
  var _install = function _install2(scope) {
    return (_installScope = _merge(scope, _globals)) && gsap;
  };
  var _missingPlugin = function _missingPlugin2(property, value) {
    return console.warn("Invalid property", property, "set to", value, "Missing plugin? gsap.registerPlugin()");
  };
  var _warn = function _warn2(message, suppress) {
    return !suppress && console.warn(message);
  };
  var _addGlobal = function _addGlobal2(name, obj) {
    return name && (_globals[name] = obj) && _installScope && (_installScope[name] = obj) || _globals;
  };
  var _emptyFunc = function _emptyFunc2() {
    return 0;
  };
  var _startAtRevertConfig = {
    suppressEvents: true,
    isStart: true,
    kill: false
  };
  var _revertConfigNoKill = {
    suppressEvents: true,
    kill: false
  };
  var _revertConfig = {
    suppressEvents: true
  };
  var _reservedProps = {};
  var _lazyTweens = [];
  var _lazyLookup = {};
  var _lastRenderedFrame;
  var _plugins = {};
  var _effects = {};
  var _nextGCFrame = 30;
  var _harnessPlugins = [];
  var _callbackNames = "";
  var _harness = function _harness2(targets) {
    var target = targets[0], harnessPlugin, i;
    _isObject(target) || _isFunction(target) || (targets = [targets]);
    if (!(harnessPlugin = (target._gsap || {}).harness)) {
      i = _harnessPlugins.length;
      while (i-- && !_harnessPlugins[i].targetTest(target)) {
      }
      harnessPlugin = _harnessPlugins[i];
    }
    i = targets.length;
    while (i--) {
      targets[i] && (targets[i]._gsap || (targets[i]._gsap = new GSCache(targets[i], harnessPlugin))) || targets.splice(i, 1);
    }
    return targets;
  };
  var _getCache = function _getCache2(target) {
    return target._gsap || _harness(toArray(target))[0]._gsap;
  };
  var _getProperty = function _getProperty2(target, property, v) {
    return (v = target[property]) && _isFunction(v) ? target[property]() : _isUndefined(v) && target.getAttribute && target.getAttribute(property) || v;
  };
  var _forEachName = function _forEachName2(names, func) {
    return (names = names.split(",")).forEach(func) || names;
  };
  var _round = function _round2(value) {
    return Math.round(value * 1e5) / 1e5 || 0;
  };
  var _roundPrecise = function _roundPrecise2(value) {
    return Math.round(value * 1e7) / 1e7 || 0;
  };
  var _parseRelative = function _parseRelative2(start, value) {
    var operator = value.charAt(0), end = parseFloat(value.substr(2));
    start = parseFloat(start);
    return operator === "+" ? start + end : operator === "-" ? start - end : operator === "*" ? start * end : start / end;
  };
  var _arrayContainsAny = function _arrayContainsAny2(toSearch, toFind) {
    var l = toFind.length, i = 0;
    for (; toSearch.indexOf(toFind[i]) < 0 && ++i < l; ) {
    }
    return i < l;
  };
  var _lazyRender = function _lazyRender2() {
    var l = _lazyTweens.length, a = _lazyTweens.slice(0), i, tween;
    _lazyLookup = {};
    _lazyTweens.length = 0;
    for (i = 0; i < l; i++) {
      tween = a[i];
      tween && tween._lazy && (tween.render(tween._lazy[0], tween._lazy[1], true)._lazy = 0);
    }
  };
  var _isRevertWorthy = function _isRevertWorthy2(animation) {
    return !!(animation._initted || animation._startAt || animation.add);
  };
  var _lazySafeRender = function _lazySafeRender2(animation, time, suppressEvents, force) {
    _lazyTweens.length && !_reverting && _lazyRender();
    animation.render(time, suppressEvents, force || !!(_reverting && time < 0 && _isRevertWorthy(animation)));
    _lazyTweens.length && !_reverting && _lazyRender();
  };
  var _numericIfPossible = function _numericIfPossible2(value) {
    var n = parseFloat(value);
    return (n || n === 0) && (value + "").match(_delimitedValueExp).length < 2 ? n : _isString(value) ? value.trim() : value;
  };
  var _passThrough = function _passThrough2(p) {
    return p;
  };
  var _setDefaults = function _setDefaults2(obj, defaults2) {
    for (var p in defaults2) {
      p in obj || (obj[p] = defaults2[p]);
    }
    return obj;
  };
  var _setKeyframeDefaults = function _setKeyframeDefaults2(excludeDuration) {
    return function(obj, defaults2) {
      for (var p in defaults2) {
        p in obj || p === "duration" && excludeDuration || p === "ease" || (obj[p] = defaults2[p]);
      }
    };
  };
  var _merge = function _merge2(base, toMerge) {
    for (var p in toMerge) {
      base[p] = toMerge[p];
    }
    return base;
  };
  var _mergeDeep = function _mergeDeep2(base, toMerge) {
    for (var p in toMerge) {
      p !== "__proto__" && p !== "constructor" && p !== "prototype" && (base[p] = _isObject(toMerge[p]) ? _mergeDeep2(base[p] || (base[p] = {}), toMerge[p]) : toMerge[p]);
    }
    return base;
  };
  var _copyExcluding = function _copyExcluding2(obj, excluding) {
    var copy = {}, p;
    for (p in obj) {
      p in excluding || (copy[p] = obj[p]);
    }
    return copy;
  };
  var _inheritDefaults = function _inheritDefaults2(vars) {
    var parent = vars.parent || _globalTimeline, func = vars.keyframes ? _setKeyframeDefaults(_isArray(vars.keyframes)) : _setDefaults;
    if (_isNotFalse(vars.inherit)) {
      while (parent) {
        func(vars, parent.vars.defaults);
        parent = parent.parent || parent._dp;
      }
    }
    return vars;
  };
  var _arraysMatch = function _arraysMatch2(a1, a2) {
    var i = a1.length, match = i === a2.length;
    while (match && i-- && a1[i] === a2[i]) {
    }
    return i < 0;
  };
  var _addLinkedListItem = function _addLinkedListItem2(parent, child, firstProp, lastProp, sortBy) {
    if (firstProp === void 0) {
      firstProp = "_first";
    }
    if (lastProp === void 0) {
      lastProp = "_last";
    }
    var prev = parent[lastProp], t;
    if (sortBy) {
      t = child[sortBy];
      while (prev && prev[sortBy] > t) {
        prev = prev._prev;
      }
    }
    if (prev) {
      child._next = prev._next;
      prev._next = child;
    } else {
      child._next = parent[firstProp];
      parent[firstProp] = child;
    }
    if (child._next) {
      child._next._prev = child;
    } else {
      parent[lastProp] = child;
    }
    child._prev = prev;
    child.parent = child._dp = parent;
    return child;
  };
  var _removeLinkedListItem = function _removeLinkedListItem2(parent, child, firstProp, lastProp) {
    if (firstProp === void 0) {
      firstProp = "_first";
    }
    if (lastProp === void 0) {
      lastProp = "_last";
    }
    var prev = child._prev, next = child._next;
    if (prev) {
      prev._next = next;
    } else if (parent[firstProp] === child) {
      parent[firstProp] = next;
    }
    if (next) {
      next._prev = prev;
    } else if (parent[lastProp] === child) {
      parent[lastProp] = prev;
    }
    child._next = child._prev = child.parent = null;
  };
  var _removeFromParent = function _removeFromParent2(child, onlyIfParentHasAutoRemove) {
    child.parent && (!onlyIfParentHasAutoRemove || child.parent.autoRemoveChildren) && child.parent.remove && child.parent.remove(child);
    child._act = 0;
  };
  var _uncache = function _uncache2(animation, child) {
    if (animation && (!child || child._end > animation._dur || child._start < 0)) {
      var a = animation;
      while (a) {
        a._dirty = 1;
        a = a.parent;
      }
    }
    return animation;
  };
  var _recacheAncestors = function _recacheAncestors2(animation) {
    var parent = animation.parent;
    while (parent && parent.parent) {
      parent._dirty = 1;
      parent.totalDuration();
      parent = parent.parent;
    }
    return animation;
  };
  var _rewindStartAt = function _rewindStartAt2(tween, totalTime, suppressEvents, force) {
    return tween._startAt && (_reverting ? tween._startAt.revert(_revertConfigNoKill) : tween.vars.immediateRender && !tween.vars.autoRevert || tween._startAt.render(totalTime, true, force));
  };
  var _hasNoPausedAncestors = function _hasNoPausedAncestors2(animation) {
    return !animation || animation._ts && _hasNoPausedAncestors2(animation.parent);
  };
  var _elapsedCycleDuration = function _elapsedCycleDuration2(animation) {
    return animation._repeat ? _animationCycle(animation._tTime, animation = animation.duration() + animation._rDelay) * animation : 0;
  };
  var _animationCycle = function _animationCycle2(tTime, cycleDuration) {
    var whole = Math.floor(tTime = _roundPrecise(tTime / cycleDuration));
    return tTime && whole === tTime ? whole - 1 : whole;
  };
  var _parentToChildTotalTime = function _parentToChildTotalTime2(parentTime, child) {
    return (parentTime - child._start) * child._ts + (child._ts >= 0 ? 0 : child._dirty ? child.totalDuration() : child._tDur);
  };
  var _setEnd = function _setEnd2(animation) {
    return animation._end = _roundPrecise(animation._start + (animation._tDur / Math.abs(animation._ts || animation._rts || _tinyNum) || 0));
  };
  var _alignPlayhead = function _alignPlayhead2(animation, totalTime) {
    var parent = animation._dp;
    if (parent && parent.smoothChildTiming && animation._ts) {
      animation._start = _roundPrecise(parent._time - (animation._ts > 0 ? totalTime / animation._ts : ((animation._dirty ? animation.totalDuration() : animation._tDur) - totalTime) / -animation._ts));
      _setEnd(animation);
      parent._dirty || _uncache(parent, animation);
    }
    return animation;
  };
  var _postAddChecks = function _postAddChecks2(timeline2, child) {
    var t;
    if (child._time || !child._dur && child._initted || child._start < timeline2._time && (child._dur || !child.add)) {
      t = _parentToChildTotalTime(timeline2.rawTime(), child);
      if (!child._dur || _clamp(0, child.totalDuration(), t) - child._tTime > _tinyNum) {
        child.render(t, true);
      }
    }
    if (_uncache(timeline2, child)._dp && timeline2._initted && timeline2._time >= timeline2._dur && timeline2._ts) {
      if (timeline2._dur < timeline2.duration()) {
        t = timeline2;
        while (t._dp) {
          t.rawTime() >= 0 && t.totalTime(t._tTime);
          t = t._dp;
        }
      }
      timeline2._zTime = -_tinyNum;
    }
  };
  var _addToTimeline = function _addToTimeline2(timeline2, child, position, skipChecks) {
    child.parent && _removeFromParent(child);
    child._start = _roundPrecise((_isNumber(position) ? position : !position && _isFromOrFromStart(child) && (!timeline2._last || timeline2._last._start >= timeline2._time) ? timeline2._last ? timeline2._last._start : timeline2._time : position || timeline2 !== _globalTimeline ? _parsePosition(timeline2, position, child) : timeline2._time) + child._delay);
    child._end = _roundPrecise(child._start + (child.totalDuration() / Math.abs(child.timeScale()) || 0));
    _addLinkedListItem(timeline2, child, "_first", "_last", timeline2._sort ? "_start" : 0);
    _isFromOrFromStart(child) || (timeline2._recent = child);
    skipChecks || _postAddChecks(timeline2, child);
    timeline2._ts < 0 && _alignPlayhead(timeline2, timeline2._tTime);
    return timeline2;
  };
  var _scrollTrigger = function _scrollTrigger2(animation, trigger) {
    return (_globals.ScrollTrigger || _missingPlugin("scrollTrigger", trigger)) && _globals.ScrollTrigger.create(trigger, animation);
  };
  var _attemptInitTween = function _attemptInitTween2(tween, time, force, suppressEvents, tTime) {
    _initTween(tween, time, tTime);
    if (!tween._initted) {
      return 1;
    }
    if (!force && tween._pt && !_reverting && (tween._dur && tween.vars.lazy !== false || !tween._dur && tween.vars.lazy) && _lastRenderedFrame !== _ticker.frame) {
      _lazyTweens.push(tween);
      tween._lazy = [tTime, suppressEvents];
      return 1;
    }
  };
  var _parentPlayheadIsBeforeStart = function _parentPlayheadIsBeforeStart2(_ref) {
    var parent = _ref.parent;
    return parent && parent._ts && parent._initted && !parent._lock && (parent.rawTime() < 0 || _parentPlayheadIsBeforeStart2(parent));
  };
  var _isFromOrFromStart = function _isFromOrFromStart2(_ref2) {
    var data = _ref2.data;
    return data === "isFromStart" || data === "isStart";
  };
  var _renderZeroDurationTween = function _renderZeroDurationTween2(tween, totalTime, suppressEvents, force) {
    var prevRatio = tween.ratio, ratio = totalTime < 0 || !totalTime && (!tween._start && _parentPlayheadIsBeforeStart(tween) && !(!tween._initted && _isFromOrFromStart(tween)) || (tween._ts < 0 || tween._dp._ts < 0) && !_isFromOrFromStart(tween)) ? 0 : 1, repeatDelay = tween._rDelay, tTime = 0, pt, iteration, prevIteration;
    if (repeatDelay && tween._repeat) {
      tTime = _clamp(0, tween._tDur, totalTime);
      iteration = _animationCycle(tTime, repeatDelay);
      tween._yoyo && iteration & 1 && (ratio = 1 - ratio);
      if (iteration !== _animationCycle(tween._tTime, repeatDelay)) {
        prevRatio = 1 - ratio;
        tween.vars.repeatRefresh && tween._initted && tween.invalidate();
      }
    }
    if (ratio !== prevRatio || _reverting || force || tween._zTime === _tinyNum || !totalTime && tween._zTime) {
      if (!tween._initted && _attemptInitTween(tween, totalTime, force, suppressEvents, tTime)) {
        return;
      }
      prevIteration = tween._zTime;
      tween._zTime = totalTime || (suppressEvents ? _tinyNum : 0);
      suppressEvents || (suppressEvents = totalTime && !prevIteration);
      tween.ratio = ratio;
      tween._from && (ratio = 1 - ratio);
      tween._time = 0;
      tween._tTime = tTime;
      pt = tween._pt;
      while (pt) {
        pt.r(ratio, pt.d);
        pt = pt._next;
      }
      totalTime < 0 && _rewindStartAt(tween, totalTime, suppressEvents, true);
      tween._onUpdate && !suppressEvents && _callback(tween, "onUpdate");
      tTime && tween._repeat && !suppressEvents && tween.parent && _callback(tween, "onRepeat");
      if ((totalTime >= tween._tDur || totalTime < 0) && tween.ratio === ratio) {
        ratio && _removeFromParent(tween, 1);
        if (!suppressEvents && !_reverting) {
          _callback(tween, ratio ? "onComplete" : "onReverseComplete", true);
          tween._prom && tween._prom();
        }
      }
    } else if (!tween._zTime) {
      tween._zTime = totalTime;
    }
  };
  var _findNextPauseTween = function _findNextPauseTween2(animation, prevTime, time) {
    var child;
    if (time > prevTime) {
      child = animation._first;
      while (child && child._start <= time) {
        if (child.data === "isPause" && child._start > prevTime) {
          return child;
        }
        child = child._next;
      }
    } else {
      child = animation._last;
      while (child && child._start >= time) {
        if (child.data === "isPause" && child._start < prevTime) {
          return child;
        }
        child = child._prev;
      }
    }
  };
  var _setDuration = function _setDuration2(animation, duration, skipUncache, leavePlayhead) {
    var repeat = animation._repeat, dur = _roundPrecise(duration) || 0, totalProgress = animation._tTime / animation._tDur;
    totalProgress && !leavePlayhead && (animation._time *= dur / animation._dur);
    animation._dur = dur;
    animation._tDur = !repeat ? dur : repeat < 0 ? 1e10 : _roundPrecise(dur * (repeat + 1) + animation._rDelay * repeat);
    totalProgress > 0 && !leavePlayhead && _alignPlayhead(animation, animation._tTime = animation._tDur * totalProgress);
    animation.parent && _setEnd(animation);
    skipUncache || _uncache(animation.parent, animation);
    return animation;
  };
  var _onUpdateTotalDuration = function _onUpdateTotalDuration2(animation) {
    return animation instanceof Timeline ? _uncache(animation) : _setDuration(animation, animation._dur);
  };
  var _zeroPosition = {
    _start: 0,
    endTime: _emptyFunc,
    totalDuration: _emptyFunc
  };
  var _parsePosition = function _parsePosition2(animation, position, percentAnimation) {
    var labels = animation.labels, recent = animation._recent || _zeroPosition, clippedDuration = animation.duration() >= _bigNum ? recent.endTime(false) : animation._dur, i, offset, isPercent;
    if (_isString(position) && (isNaN(position) || position in labels)) {
      offset = position.charAt(0);
      isPercent = position.substr(-1) === "%";
      i = position.indexOf("=");
      if (offset === "<" || offset === ">") {
        i >= 0 && (position = position.replace(/=/, ""));
        return (offset === "<" ? recent._start : recent.endTime(recent._repeat >= 0)) + (parseFloat(position.substr(1)) || 0) * (isPercent ? (i < 0 ? recent : percentAnimation).totalDuration() / 100 : 1);
      }
      if (i < 0) {
        position in labels || (labels[position] = clippedDuration);
        return labels[position];
      }
      offset = parseFloat(position.charAt(i - 1) + position.substr(i + 1));
      if (isPercent && percentAnimation) {
        offset = offset / 100 * (_isArray(percentAnimation) ? percentAnimation[0] : percentAnimation).totalDuration();
      }
      return i > 1 ? _parsePosition2(animation, position.substr(0, i - 1), percentAnimation) + offset : clippedDuration + offset;
    }
    return position == null ? clippedDuration : +position;
  };
  var _createTweenType = function _createTweenType2(type, params, timeline2) {
    var isLegacy = _isNumber(params[1]), varsIndex = (isLegacy ? 2 : 1) + (type < 2 ? 0 : 1), vars = params[varsIndex], irVars, parent;
    isLegacy && (vars.duration = params[1]);
    vars.parent = timeline2;
    if (type) {
      irVars = vars;
      parent = timeline2;
      while (parent && !("immediateRender" in irVars)) {
        irVars = parent.vars.defaults || {};
        parent = _isNotFalse(parent.vars.inherit) && parent.parent;
      }
      vars.immediateRender = _isNotFalse(irVars.immediateRender);
      type < 2 ? vars.runBackwards = 1 : vars.startAt = params[varsIndex - 1];
    }
    return new Tween(params[0], vars, params[varsIndex + 1]);
  };
  var _conditionalReturn = function _conditionalReturn2(value, func) {
    return value || value === 0 ? func(value) : func;
  };
  var _clamp = function _clamp2(min, max, value) {
    return value < min ? min : value > max ? max : value;
  };
  var getUnit = function getUnit2(value, v) {
    return !_isString(value) || !(v = _unitExp.exec(value)) ? "" : v[1];
  };
  var clamp = function clamp2(min, max, value) {
    return _conditionalReturn(value, function(v) {
      return _clamp(min, max, v);
    });
  };
  var _slice = [].slice;
  var _isArrayLike = function _isArrayLike2(value, nonEmpty) {
    return value && _isObject(value) && "length" in value && (!nonEmpty && !value.length || value.length - 1 in value && _isObject(value[0])) && !value.nodeType && value !== _win;
  };
  var _flatten = function _flatten2(ar, leaveStrings, accumulator) {
    if (accumulator === void 0) {
      accumulator = [];
    }
    return ar.forEach(function(value) {
      var _accumulator;
      return _isString(value) && !leaveStrings || _isArrayLike(value, 1) ? (_accumulator = accumulator).push.apply(_accumulator, toArray(value)) : accumulator.push(value);
    }) || accumulator;
  };
  var toArray = function toArray2(value, scope, leaveStrings) {
    return _context && !scope && _context.selector ? _context.selector(value) : _isString(value) && !leaveStrings && (_coreInitted || !_wake()) ? _slice.call((scope || _doc).querySelectorAll(value), 0) : _isArray(value) ? _flatten(value, leaveStrings) : _isArrayLike(value) ? _slice.call(value, 0) : value ? [value] : [];
  };
  var selector = function selector2(value) {
    value = toArray(value)[0] || _warn("Invalid scope") || {};
    return function(v) {
      var el = value.current || value.nativeElement || value;
      return toArray(v, el.querySelectorAll ? el : el === value ? _warn("Invalid scope") || _doc.createElement("div") : value);
    };
  };
  var shuffle = function shuffle2(a) {
    return a.sort(function() {
      return 0.5 - Math.random();
    });
  };
  var distribute = function distribute2(v) {
    if (_isFunction(v)) {
      return v;
    }
    var vars = _isObject(v) ? v : {
      each: v
    }, ease = _parseEase(vars.ease), from = vars.from || 0, base = parseFloat(vars.base) || 0, cache = {}, isDecimal = from > 0 && from < 1, ratios = isNaN(from) || isDecimal, axis = vars.axis, ratioX = from, ratioY = from;
    if (_isString(from)) {
      ratioX = ratioY = {
        center: 0.5,
        edges: 0.5,
        end: 1
      }[from] || 0;
    } else if (!isDecimal && ratios) {
      ratioX = from[0];
      ratioY = from[1];
    }
    return function(i, target, a) {
      var l = (a || vars).length, distances = cache[l], originX, originY, x, y, d, j, max, min, wrapAt;
      if (!distances) {
        wrapAt = vars.grid === "auto" ? 0 : (vars.grid || [1, _bigNum])[1];
        if (!wrapAt) {
          max = -_bigNum;
          while (max < (max = a[wrapAt++].getBoundingClientRect().left) && wrapAt < l) {
          }
          wrapAt < l && wrapAt--;
        }
        distances = cache[l] = [];
        originX = ratios ? Math.min(wrapAt, l) * ratioX - 0.5 : from % wrapAt;
        originY = wrapAt === _bigNum ? 0 : ratios ? l * ratioY / wrapAt - 0.5 : from / wrapAt | 0;
        max = 0;
        min = _bigNum;
        for (j = 0; j < l; j++) {
          x = j % wrapAt - originX;
          y = originY - (j / wrapAt | 0);
          distances[j] = d = !axis ? _sqrt(x * x + y * y) : Math.abs(axis === "y" ? y : x);
          d > max && (max = d);
          d < min && (min = d);
        }
        from === "random" && shuffle(distances);
        distances.max = max - min;
        distances.min = min;
        distances.v = l = (parseFloat(vars.amount) || parseFloat(vars.each) * (wrapAt > l ? l - 1 : !axis ? Math.max(wrapAt, l / wrapAt) : axis === "y" ? l / wrapAt : wrapAt) || 0) * (from === "edges" ? -1 : 1);
        distances.b = l < 0 ? base - l : base;
        distances.u = getUnit(vars.amount || vars.each) || 0;
        ease = ease && l < 0 ? _invertEase(ease) : ease;
      }
      l = (distances[i] - distances.min) / distances.max || 0;
      return _roundPrecise(distances.b + (ease ? ease(l) : l) * distances.v) + distances.u;
    };
  };
  var _roundModifier = function _roundModifier2(v) {
    var p = Math.pow(10, ((v + "").split(".")[1] || "").length);
    return function(raw) {
      var n = _roundPrecise(Math.round(parseFloat(raw) / v) * v * p);
      return (n - n % 1) / p + (_isNumber(raw) ? 0 : getUnit(raw));
    };
  };
  var snap = function snap2(snapTo, value) {
    var isArray = _isArray(snapTo), radius, is2D;
    if (!isArray && _isObject(snapTo)) {
      radius = isArray = snapTo.radius || _bigNum;
      if (snapTo.values) {
        snapTo = toArray(snapTo.values);
        if (is2D = !_isNumber(snapTo[0])) {
          radius *= radius;
        }
      } else {
        snapTo = _roundModifier(snapTo.increment);
      }
    }
    return _conditionalReturn(value, !isArray ? _roundModifier(snapTo) : _isFunction(snapTo) ? function(raw) {
      is2D = snapTo(raw);
      return Math.abs(is2D - raw) <= radius ? is2D : raw;
    } : function(raw) {
      var x = parseFloat(is2D ? raw.x : raw), y = parseFloat(is2D ? raw.y : 0), min = _bigNum, closest = 0, i = snapTo.length, dx, dy;
      while (i--) {
        if (is2D) {
          dx = snapTo[i].x - x;
          dy = snapTo[i].y - y;
          dx = dx * dx + dy * dy;
        } else {
          dx = Math.abs(snapTo[i] - x);
        }
        if (dx < min) {
          min = dx;
          closest = i;
        }
      }
      closest = !radius || min <= radius ? snapTo[closest] : raw;
      return is2D || closest === raw || _isNumber(raw) ? closest : closest + getUnit(raw);
    });
  };
  var random = function random2(min, max, roundingIncrement, returnFunction) {
    return _conditionalReturn(_isArray(min) ? !max : roundingIncrement === true ? !!(roundingIncrement = 0) : !returnFunction, function() {
      return _isArray(min) ? min[~~(Math.random() * min.length)] : (roundingIncrement = roundingIncrement || 1e-5) && (returnFunction = roundingIncrement < 1 ? Math.pow(10, (roundingIncrement + "").length - 2) : 1) && Math.floor(Math.round((min - roundingIncrement / 2 + Math.random() * (max - min + roundingIncrement * 0.99)) / roundingIncrement) * roundingIncrement * returnFunction) / returnFunction;
    });
  };
  var pipe = function pipe2() {
    for (var _len = arguments.length, functions = new Array(_len), _key = 0; _key < _len; _key++) {
      functions[_key] = arguments[_key];
    }
    return function(value) {
      return functions.reduce(function(v, f) {
        return f(v);
      }, value);
    };
  };
  var unitize = function unitize2(func, unit) {
    return function(value) {
      return func(parseFloat(value)) + (unit || getUnit(value));
    };
  };
  var normalize = function normalize2(min, max, value) {
    return mapRange(min, max, 0, 1, value);
  };
  var _wrapArray = function _wrapArray2(a, wrapper, value) {
    return _conditionalReturn(value, function(index) {
      return a[~~wrapper(index)];
    });
  };
  var wrap = function wrap2(min, max, value) {
    var range = max - min;
    return _isArray(min) ? _wrapArray(min, wrap2(0, min.length), max) : _conditionalReturn(value, function(value2) {
      return (range + (value2 - min) % range) % range + min;
    });
  };
  var wrapYoyo = function wrapYoyo2(min, max, value) {
    var range = max - min, total = range * 2;
    return _isArray(min) ? _wrapArray(min, wrapYoyo2(0, min.length - 1), max) : _conditionalReturn(value, function(value2) {
      value2 = (total + (value2 - min) % total) % total || 0;
      return min + (value2 > range ? total - value2 : value2);
    });
  };
  var _replaceRandom = function _replaceRandom2(s) {
    return s.replace(_randomExp, function(match) {
      var arIndex = match.indexOf("[") + 1, values = match.substring(arIndex || 7, arIndex ? match.indexOf("]") : match.length - 1).split(_commaDelimExp);
      return random(arIndex ? values : +values[0], arIndex ? 0 : +values[1], +values[2] || 1e-5);
    });
  };
  var mapRange = function mapRange2(inMin, inMax, outMin, outMax, value) {
    var inRange = inMax - inMin, outRange = outMax - outMin;
    return _conditionalReturn(value, function(value2) {
      return outMin + ((value2 - inMin) / inRange * outRange || 0);
    });
  };
  var interpolate = function interpolate2(start, end, progress, mutate) {
    var func = isNaN(start + end) ? 0 : function(p2) {
      return (1 - p2) * start + p2 * end;
    };
    if (!func) {
      var isString = _isString(start), master = {}, p, i, interpolators, l, il;
      progress === true && (mutate = 1) && (progress = null);
      if (isString) {
        start = {
          p: start
        };
        end = {
          p: end
        };
      } else if (_isArray(start) && !_isArray(end)) {
        interpolators = [];
        l = start.length;
        il = l - 2;
        for (i = 1; i < l; i++) {
          interpolators.push(interpolate2(start[i - 1], start[i]));
        }
        l--;
        func = function func2(p2) {
          p2 *= l;
          var i2 = Math.min(il, ~~p2);
          return interpolators[i2](p2 - i2);
        };
        progress = end;
      } else if (!mutate) {
        start = _merge(_isArray(start) ? [] : {}, start);
      }
      if (!interpolators) {
        for (p in end) {
          _addPropTween.call(master, start, p, "get", end[p]);
        }
        func = function func2(p2) {
          return _renderPropTweens(p2, master) || (isString ? start.p : start);
        };
      }
    }
    return _conditionalReturn(progress, func);
  };
  var _getLabelInDirection = function _getLabelInDirection2(timeline2, fromTime, backward) {
    var labels = timeline2.labels, min = _bigNum, p, distance, label;
    for (p in labels) {
      distance = labels[p] - fromTime;
      if (distance < 0 === !!backward && distance && min > (distance = Math.abs(distance))) {
        label = p;
        min = distance;
      }
    }
    return label;
  };
  var _callback = function _callback2(animation, type, executeLazyFirst) {
    var v = animation.vars, callback = v[type], prevContext = _context, context3 = animation._ctx, params, scope, result;
    if (!callback) {
      return;
    }
    params = v[type + "Params"];
    scope = v.callbackScope || animation;
    executeLazyFirst && _lazyTweens.length && _lazyRender();
    context3 && (_context = context3);
    result = params ? callback.apply(scope, params) : callback.call(scope);
    _context = prevContext;
    return result;
  };
  var _interrupt = function _interrupt2(animation) {
    _removeFromParent(animation);
    animation.scrollTrigger && animation.scrollTrigger.kill(!!_reverting);
    animation.progress() < 1 && _callback(animation, "onInterrupt");
    return animation;
  };
  var _quickTween;
  var _registerPluginQueue = [];
  var _createPlugin = function _createPlugin2(config3) {
    if (!config3) return;
    config3 = !config3.name && config3["default"] || config3;
    if (_windowExists() || config3.headless) {
      var name = config3.name, isFunc = _isFunction(config3), Plugin = name && !isFunc && config3.init ? function() {
        this._props = [];
      } : config3, instanceDefaults = {
        init: _emptyFunc,
        render: _renderPropTweens,
        add: _addPropTween,
        kill: _killPropTweensOf,
        modifier: _addPluginModifier,
        rawVars: 0
      }, statics = {
        targetTest: 0,
        get: 0,
        getSetter: _getSetter,
        aliases: {},
        register: 0
      };
      _wake();
      if (config3 !== Plugin) {
        if (_plugins[name]) {
          return;
        }
        _setDefaults(Plugin, _setDefaults(_copyExcluding(config3, instanceDefaults), statics));
        _merge(Plugin.prototype, _merge(instanceDefaults, _copyExcluding(config3, statics)));
        _plugins[Plugin.prop = name] = Plugin;
        if (config3.targetTest) {
          _harnessPlugins.push(Plugin);
          _reservedProps[name] = 1;
        }
        name = (name === "css" ? "CSS" : name.charAt(0).toUpperCase() + name.substr(1)) + "Plugin";
      }
      _addGlobal(name, Plugin);
      config3.register && config3.register(gsap, Plugin, PropTween);
    } else {
      _registerPluginQueue.push(config3);
    }
  };
  var _255 = 255;
  var _colorLookup = {
    aqua: [0, _255, _255],
    lime: [0, _255, 0],
    silver: [192, 192, 192],
    black: [0, 0, 0],
    maroon: [128, 0, 0],
    teal: [0, 128, 128],
    blue: [0, 0, _255],
    navy: [0, 0, 128],
    white: [_255, _255, _255],
    olive: [128, 128, 0],
    yellow: [_255, _255, 0],
    orange: [_255, 165, 0],
    gray: [128, 128, 128],
    purple: [128, 0, 128],
    green: [0, 128, 0],
    red: [_255, 0, 0],
    pink: [_255, 192, 203],
    cyan: [0, _255, _255],
    transparent: [_255, _255, _255, 0]
  };
  var _hue = function _hue2(h, m1, m2) {
    h += h < 0 ? 1 : h > 1 ? -1 : 0;
    return (h * 6 < 1 ? m1 + (m2 - m1) * h * 6 : h < 0.5 ? m2 : h * 3 < 2 ? m1 + (m2 - m1) * (2 / 3 - h) * 6 : m1) * _255 + 0.5 | 0;
  };
  var splitColor = function splitColor2(v, toHSL, forceAlpha) {
    var a = !v ? _colorLookup.black : _isNumber(v) ? [v >> 16, v >> 8 & _255, v & _255] : 0, r, g, b, h, s, l, max, min, d, wasHSL;
    if (!a) {
      if (v.substr(-1) === ",") {
        v = v.substr(0, v.length - 1);
      }
      if (_colorLookup[v]) {
        a = _colorLookup[v];
      } else if (v.charAt(0) === "#") {
        if (v.length < 6) {
          r = v.charAt(1);
          g = v.charAt(2);
          b = v.charAt(3);
          v = "#" + r + r + g + g + b + b + (v.length === 5 ? v.charAt(4) + v.charAt(4) : "");
        }
        if (v.length === 9) {
          a = parseInt(v.substr(1, 6), 16);
          return [a >> 16, a >> 8 & _255, a & _255, parseInt(v.substr(7), 16) / 255];
        }
        v = parseInt(v.substr(1), 16);
        a = [v >> 16, v >> 8 & _255, v & _255];
      } else if (v.substr(0, 3) === "hsl") {
        a = wasHSL = v.match(_strictNumExp);
        if (!toHSL) {
          h = +a[0] % 360 / 360;
          s = +a[1] / 100;
          l = +a[2] / 100;
          g = l <= 0.5 ? l * (s + 1) : l + s - l * s;
          r = l * 2 - g;
          a.length > 3 && (a[3] *= 1);
          a[0] = _hue(h + 1 / 3, r, g);
          a[1] = _hue(h, r, g);
          a[2] = _hue(h - 1 / 3, r, g);
        } else if (~v.indexOf("=")) {
          a = v.match(_numExp);
          forceAlpha && a.length < 4 && (a[3] = 1);
          return a;
        }
      } else {
        a = v.match(_strictNumExp) || _colorLookup.transparent;
      }
      a = a.map(Number);
    }
    if (toHSL && !wasHSL) {
      r = a[0] / _255;
      g = a[1] / _255;
      b = a[2] / _255;
      max = Math.max(r, g, b);
      min = Math.min(r, g, b);
      l = (max + min) / 2;
      if (max === min) {
        h = s = 0;
      } else {
        d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h *= 60;
      }
      a[0] = ~~(h + 0.5);
      a[1] = ~~(s * 100 + 0.5);
      a[2] = ~~(l * 100 + 0.5);
    }
    forceAlpha && a.length < 4 && (a[3] = 1);
    return a;
  };
  var _colorOrderData = function _colorOrderData2(v) {
    var values = [], c = [], i = -1;
    v.split(_colorExp).forEach(function(v2) {
      var a = v2.match(_numWithUnitExp) || [];
      values.push.apply(values, a);
      c.push(i += a.length + 1);
    });
    values.c = c;
    return values;
  };
  var _formatColors = function _formatColors2(s, toHSL, orderMatchData) {
    var result = "", colors = (s + result).match(_colorExp), type = toHSL ? "hsla(" : "rgba(", i = 0, c, shell, d, l;
    if (!colors) {
      return s;
    }
    colors = colors.map(function(color) {
      return (color = splitColor(color, toHSL, 1)) && type + (toHSL ? color[0] + "," + color[1] + "%," + color[2] + "%," + color[3] : color.join(",")) + ")";
    });
    if (orderMatchData) {
      d = _colorOrderData(s);
      c = orderMatchData.c;
      if (c.join(result) !== d.c.join(result)) {
        shell = s.replace(_colorExp, "1").split(_numWithUnitExp);
        l = shell.length - 1;
        for (; i < l; i++) {
          result += shell[i] + (~c.indexOf(i) ? colors.shift() || type + "0,0,0,0)" : (d.length ? d : colors.length ? colors : orderMatchData).shift());
        }
      }
    }
    if (!shell) {
      shell = s.split(_colorExp);
      l = shell.length - 1;
      for (; i < l; i++) {
        result += shell[i] + colors[i];
      }
    }
    return result + shell[l];
  };
  var _colorExp = (function() {
    var s = "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b", p;
    for (p in _colorLookup) {
      s += "|" + p + "\\b";
    }
    return new RegExp(s + ")", "gi");
  })();
  var _hslExp = /hsl[a]?\(/;
  var _colorStringFilter = function _colorStringFilter2(a) {
    var combined = a.join(" "), toHSL;
    _colorExp.lastIndex = 0;
    if (_colorExp.test(combined)) {
      toHSL = _hslExp.test(combined);
      a[1] = _formatColors(a[1], toHSL);
      a[0] = _formatColors(a[0], toHSL, _colorOrderData(a[1]));
      return true;
    }
  };
  var _tickerActive;
  var _ticker = (function() {
    var _getTime = Date.now, _lagThreshold = 500, _adjustedLag = 33, _startTime = _getTime(), _lastUpdate = _startTime, _gap = 1e3 / 240, _nextTime = _gap, _listeners2 = [], _id, _req, _raf, _self, _delta, _i, _tick = function _tick2(v) {
      var elapsed = _getTime() - _lastUpdate, manual = v === true, overlap, dispatch, time, frame;
      (elapsed > _lagThreshold || elapsed < 0) && (_startTime += elapsed - _adjustedLag);
      _lastUpdate += elapsed;
      time = _lastUpdate - _startTime;
      overlap = time - _nextTime;
      if (overlap > 0 || manual) {
        frame = ++_self.frame;
        _delta = time - _self.time * 1e3;
        _self.time = time = time / 1e3;
        _nextTime += overlap + (overlap >= _gap ? 0 : _gap - overlap);
        dispatch = 1;
      }
      manual || (_id = _req(_tick2));
      if (dispatch) {
        for (_i = 0; _i < _listeners2.length; _i++) {
          _listeners2[_i](time, _delta, frame, v);
        }
      }
    };
    _self = {
      time: 0,
      frame: 0,
      tick: function tick() {
        _tick(true);
      },
      deltaRatio: function deltaRatio(fps) {
        return _delta / (1e3 / (fps || 60));
      },
      wake: function wake() {
        if (_coreReady) {
          if (!_coreInitted && _windowExists()) {
            _win = _coreInitted = window;
            _doc = _win.document || {};
            _globals.gsap = gsap;
            (_win.gsapVersions || (_win.gsapVersions = [])).push(gsap.version);
            _install(_installScope || _win.GreenSockGlobals || !_win.gsap && _win || {});
            _registerPluginQueue.forEach(_createPlugin);
          }
          _raf = typeof requestAnimationFrame !== "undefined" && requestAnimationFrame;
          _id && _self.sleep();
          _req = _raf || function(f) {
            return setTimeout(f, _nextTime - _self.time * 1e3 + 1 | 0);
          };
          _tickerActive = 1;
          _tick(2);
        }
      },
      sleep: function sleep() {
        (_raf ? cancelAnimationFrame : clearTimeout)(_id);
        _tickerActive = 0;
        _req = _emptyFunc;
      },
      lagSmoothing: function lagSmoothing(threshold, adjustedLag) {
        _lagThreshold = threshold || Infinity;
        _adjustedLag = Math.min(adjustedLag || 33, _lagThreshold);
      },
      fps: function fps(_fps) {
        _gap = 1e3 / (_fps || 240);
        _nextTime = _self.time * 1e3 + _gap;
      },
      add: function add(callback, once, prioritize) {
        var func = once ? function(t, d, f, v) {
          callback(t, d, f, v);
          _self.remove(func);
        } : callback;
        _self.remove(callback);
        _listeners2[prioritize ? "unshift" : "push"](func);
        _wake();
        return func;
      },
      remove: function remove(callback, i) {
        ~(i = _listeners2.indexOf(callback)) && _listeners2.splice(i, 1) && _i >= i && _i--;
      },
      _listeners: _listeners2
    };
    return _self;
  })();
  var _wake = function _wake2() {
    return !_tickerActive && _ticker.wake();
  };
  var _easeMap = {};
  var _customEaseExp = /^[\d.\-M][\d.\-,\s]/;
  var _quotesExp = /["']/g;
  var _parseObjectInString = function _parseObjectInString2(value) {
    var obj = {}, split = value.substr(1, value.length - 3).split(":"), key = split[0], i = 1, l = split.length, index, val, parsedVal;
    for (; i < l; i++) {
      val = split[i];
      index = i !== l - 1 ? val.lastIndexOf(",") : val.length;
      parsedVal = val.substr(0, index);
      obj[key] = isNaN(parsedVal) ? parsedVal.replace(_quotesExp, "").trim() : +parsedVal;
      key = val.substr(index + 1).trim();
    }
    return obj;
  };
  var _valueInParentheses = function _valueInParentheses2(value) {
    var open = value.indexOf("(") + 1, close = value.indexOf(")"), nested = value.indexOf("(", open);
    return value.substring(open, ~nested && nested < close ? value.indexOf(")", close + 1) : close);
  };
  var _configEaseFromString = function _configEaseFromString2(name) {
    var split = (name + "").split("("), ease = _easeMap[split[0]];
    return ease && split.length > 1 && ease.config ? ease.config.apply(null, ~name.indexOf("{") ? [_parseObjectInString(split[1])] : _valueInParentheses(name).split(",").map(_numericIfPossible)) : _easeMap._CE && _customEaseExp.test(name) ? _easeMap._CE("", name) : ease;
  };
  var _invertEase = function _invertEase2(ease) {
    return function(p) {
      return 1 - ease(1 - p);
    };
  };
  var _parseEase = function _parseEase2(ease, defaultEase) {
    return !ease ? defaultEase : (_isFunction(ease) ? ease : _easeMap[ease] || _configEaseFromString(ease)) || defaultEase;
  };
  var _insertEase = function _insertEase2(names, easeIn, easeOut, easeInOut) {
    if (easeOut === void 0) {
      easeOut = function easeOut2(p) {
        return 1 - easeIn(1 - p);
      };
    }
    if (easeInOut === void 0) {
      easeInOut = function easeInOut2(p) {
        return p < 0.5 ? easeIn(p * 2) / 2 : 1 - easeIn((1 - p) * 2) / 2;
      };
    }
    var ease = {
      easeIn,
      easeOut,
      easeInOut
    }, lowercaseName;
    _forEachName(names, function(name) {
      _easeMap[name] = _globals[name] = ease;
      _easeMap[lowercaseName = name.toLowerCase()] = easeOut;
      for (var p in ease) {
        _easeMap[lowercaseName + (p === "easeIn" ? ".in" : p === "easeOut" ? ".out" : ".inOut")] = _easeMap[name + "." + p] = ease[p];
      }
    });
    return ease;
  };
  var _easeInOutFromOut = function _easeInOutFromOut2(easeOut) {
    return function(p) {
      return p < 0.5 ? (1 - easeOut(1 - p * 2)) / 2 : 0.5 + easeOut((p - 0.5) * 2) / 2;
    };
  };
  var _configElastic = function _configElastic2(type, amplitude, period) {
    var p1 = amplitude >= 1 ? amplitude : 1, p2 = (period || (type ? 0.3 : 0.45)) / (amplitude < 1 ? amplitude : 1), p3 = p2 / _2PI * (Math.asin(1 / p1) || 0), easeOut = function easeOut2(p) {
      return p === 1 ? 1 : p1 * Math.pow(2, -10 * p) * _sin((p - p3) * p2) + 1;
    }, ease = type === "out" ? easeOut : type === "in" ? function(p) {
      return 1 - easeOut(1 - p);
    } : _easeInOutFromOut(easeOut);
    p2 = _2PI / p2;
    ease.config = function(amplitude2, period2) {
      return _configElastic2(type, amplitude2, period2);
    };
    return ease;
  };
  var _configBack = function _configBack2(type, overshoot) {
    if (overshoot === void 0) {
      overshoot = 1.70158;
    }
    var easeOut = function easeOut2(p) {
      return p ? --p * p * ((overshoot + 1) * p + overshoot) + 1 : 0;
    }, ease = type === "out" ? easeOut : type === "in" ? function(p) {
      return 1 - easeOut(1 - p);
    } : _easeInOutFromOut(easeOut);
    ease.config = function(overshoot2) {
      return _configBack2(type, overshoot2);
    };
    return ease;
  };
  _forEachName("Linear,Quad,Cubic,Quart,Quint,Strong", function(name, i) {
    var power = i < 5 ? i + 1 : i;
    _insertEase(name + ",Power" + (power - 1), i ? function(p) {
      return Math.pow(p, power);
    } : function(p) {
      return p;
    }, function(p) {
      return 1 - Math.pow(1 - p, power);
    }, function(p) {
      return p < 0.5 ? Math.pow(p * 2, power) / 2 : 1 - Math.pow((1 - p) * 2, power) / 2;
    });
  });
  _easeMap.Linear.easeNone = _easeMap.none = _easeMap.Linear.easeIn;
  _insertEase("Elastic", _configElastic("in"), _configElastic("out"), _configElastic());
  (function(n, c) {
    var n1 = 1 / c, n2 = 2 * n1, n3 = 2.5 * n1, easeOut = function easeOut2(p) {
      return p < n1 ? n * p * p : p < n2 ? n * Math.pow(p - 1.5 / c, 2) + 0.75 : p < n3 ? n * (p -= 2.25 / c) * p + 0.9375 : n * Math.pow(p - 2.625 / c, 2) + 0.984375;
    };
    _insertEase("Bounce", function(p) {
      return 1 - easeOut(1 - p);
    }, easeOut);
  })(7.5625, 2.75);
  _insertEase("Expo", function(p) {
    return Math.pow(2, 10 * (p - 1)) * p + p * p * p * p * p * p * (1 - p);
  });
  _insertEase("Circ", function(p) {
    return -(_sqrt(1 - p * p) - 1);
  });
  _insertEase("Sine", function(p) {
    return p === 1 ? 1 : -_cos(p * _HALF_PI) + 1;
  });
  _insertEase("Back", _configBack("in"), _configBack("out"), _configBack());
  _easeMap.SteppedEase = _easeMap.steps = _globals.SteppedEase = {
    config: function config(steps, immediateStart) {
      if (steps === void 0) {
        steps = 1;
      }
      var p1 = 1 / steps, p2 = steps + (immediateStart ? 0 : 1), p3 = immediateStart ? 1 : 0, max = 1 - _tinyNum;
      return function(p) {
        return ((p2 * _clamp(0, max, p) | 0) + p3) * p1;
      };
    }
  };
  _defaults.ease = _easeMap["quad.out"];
  _forEachName("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt", function(name) {
    return _callbackNames += name + "," + name + "Params,";
  });
  var GSCache = function GSCache2(target, harness) {
    this.id = _gsID++;
    target._gsap = this;
    this.target = target;
    this.harness = harness;
    this.get = harness ? harness.get : _getProperty;
    this.set = harness ? harness.getSetter : _getSetter;
  };
  var Animation = /* @__PURE__ */ (function() {
    function Animation2(vars) {
      this.vars = vars;
      this._delay = +vars.delay || 0;
      if (this._repeat = vars.repeat === Infinity ? -2 : vars.repeat || 0) {
        this._rDelay = vars.repeatDelay || 0;
        this._yoyo = !!vars.yoyo || !!vars.yoyoEase;
      }
      this._ts = 1;
      _setDuration(this, +vars.duration, 1, 1);
      this.data = vars.data;
      if (_context) {
        this._ctx = _context;
        _context.data.push(this);
      }
      _tickerActive || _ticker.wake();
    }
    var _proto = Animation2.prototype;
    _proto.delay = function delay(value) {
      if (value || value === 0) {
        this.parent && this.parent.smoothChildTiming && this.startTime(this._start + value - this._delay);
        this._delay = value;
        return this;
      }
      return this._delay;
    };
    _proto.duration = function duration(value) {
      return arguments.length ? this.totalDuration(this._repeat > 0 ? value + (value + this._rDelay) * this._repeat : value) : this.totalDuration() && this._dur;
    };
    _proto.totalDuration = function totalDuration(value) {
      if (!arguments.length) {
        return this._tDur;
      }
      this._dirty = 0;
      return _setDuration(this, this._repeat < 0 ? value : (value - this._repeat * this._rDelay) / (this._repeat + 1));
    };
    _proto.totalTime = function totalTime(_totalTime, suppressEvents) {
      _wake();
      if (!arguments.length) {
        return this._tTime;
      }
      var parent = this._dp;
      if (parent && parent.smoothChildTiming && this._ts) {
        _alignPlayhead(this, _totalTime);
        !parent._dp || parent.parent || _postAddChecks(parent, this);
        while (parent && parent.parent) {
          if (parent.parent._time !== parent._start + (parent._ts >= 0 ? parent._tTime / parent._ts : (parent.totalDuration() - parent._tTime) / -parent._ts)) {
            parent.totalTime(parent._tTime, true);
          }
          parent = parent.parent;
        }
        if (!this.parent && this._dp.autoRemoveChildren && (this._ts > 0 && _totalTime < this._tDur || this._ts < 0 && _totalTime > 0 || !this._tDur && !_totalTime)) {
          _addToTimeline(this._dp, this, this._start - this._delay);
        }
      }
      if (this._tTime !== _totalTime || !this._dur && !suppressEvents || this._initted && Math.abs(this._zTime) === _tinyNum || !this._initted && this._dur && _totalTime || !_totalTime && !this._initted && (this.add || this._ptLookup)) {
        this._ts || (this._pTime = _totalTime);
        _lazySafeRender(this, _totalTime, suppressEvents);
      }
      return this;
    };
    _proto.time = function time(value, suppressEvents) {
      return arguments.length ? this.totalTime(Math.min(this.totalDuration(), value + _elapsedCycleDuration(this)) % (this._dur + this._rDelay) || (value ? this._dur : 0), suppressEvents) : this._time;
    };
    _proto.totalProgress = function totalProgress(value, suppressEvents) {
      return arguments.length ? this.totalTime(this.totalDuration() * value, suppressEvents) : this.totalDuration() ? Math.min(1, this._tTime / this._tDur) : this.rawTime() >= 0 && this._initted ? 1 : 0;
    };
    _proto.progress = function progress(value, suppressEvents) {
      return arguments.length ? this.totalTime(this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - value : value) + _elapsedCycleDuration(this), suppressEvents) : this.duration() ? Math.min(1, this._time / this._dur) : this.rawTime() > 0 ? 1 : 0;
    };
    _proto.iteration = function iteration(value, suppressEvents) {
      var cycleDuration = this.duration() + this._rDelay;
      return arguments.length ? this.totalTime(this._time + (value - 1) * cycleDuration, suppressEvents) : this._repeat ? _animationCycle(this._tTime, cycleDuration) + 1 : 1;
    };
    _proto.timeScale = function timeScale(value, suppressEvents) {
      if (!arguments.length) {
        return this._rts === -_tinyNum ? 0 : this._rts;
      }
      if (this._rts === value) {
        return this;
      }
      var tTime = this.parent && this._ts ? _parentToChildTotalTime(this.parent._time, this) : this._tTime, wasReversed = this._rts < 0;
      this._rts = +value || 0;
      this._ts = this._ps || value === -_tinyNum ? 0 : this._rts;
      var tDur = this.totalDuration();
      if (wasReversed !== this._rts < 0 || tTime > 0 && tTime < tDur) this.totalTime(_clamp(-Math.abs(this._delay), tDur, tTime), suppressEvents !== false);
      _setEnd(this);
      return _recacheAncestors(this);
    };
    _proto.paused = function paused(value) {
      if (!arguments.length) {
        return this._ps;
      }
      if (this._ps !== value) {
        this._ps = value;
        if (value) {
          this._pTime = this._tTime || Math.max(-this._delay, this.rawTime());
          this._ts = this._act = 0;
        } else {
          _wake();
          this._ts = this._rts;
          var tTime = this.parent && !this.parent.smoothChildTiming ? this.rawTime() : this._tTime || this._pTime, suppress = this.progress() === 1 && Math.abs(this._zTime) !== _tinyNum, child;
          if (suppress) {
            this._tTime -= _tinyNum;
            child = this._first;
            while (child) {
              if (!child._dur && child._zTime < 0 && child._ts && child._start <= tTime + _tinyNum) {
                suppress = false;
                break;
              }
              child = child._next;
            }
          }
          this.totalTime(tTime, suppress);
        }
      }
      return this;
    };
    _proto.startTime = function startTime(value) {
      if (arguments.length) {
        this._start = _roundPrecise(value);
        var parent = this.parent || this._dp;
        parent && (parent._sort || !this.parent) && _addToTimeline(parent, this, this._start - this._delay);
        return this;
      }
      return this._start;
    };
    _proto.endTime = function endTime(includeRepeats) {
      return this._start + (_isNotFalse(includeRepeats) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
    };
    _proto.rawTime = function rawTime(wrapRepeats) {
      var parent = this.parent || this._dp;
      return !parent ? this._tTime : wrapRepeats && (!this._ts || this._repeat && this._time && this.totalProgress() < 1) ? this._tTime % (this._dur + this._rDelay) : !this._ts ? this._tTime : _parentToChildTotalTime(parent.rawTime(wrapRepeats), this);
    };
    _proto.revert = function revert(config3) {
      if (config3 === void 0) {
        config3 = _revertConfig;
      }
      var prevIsReverting = _reverting;
      _reverting = config3;
      if (_isRevertWorthy(this)) {
        this.timeline && this.timeline.revert(config3);
        this.totalTime(-0.01, config3.suppressEvents);
      }
      this.data !== "nested" && config3.kill !== false && this.kill();
      _reverting = prevIsReverting;
      return this;
    };
    _proto.globalTime = function globalTime(rawTime) {
      var animation = this, time = arguments.length ? rawTime : animation.rawTime();
      while (animation) {
        time = animation._start + time / (Math.abs(animation._ts) || 1);
        animation = animation._dp;
      }
      return !this.parent && this._sat ? this._sat.globalTime(rawTime) : time;
    };
    _proto.repeat = function repeat(value) {
      if (arguments.length) {
        this._repeat = value === Infinity ? -2 : value;
        return _onUpdateTotalDuration(this);
      }
      return this._repeat === -2 ? Infinity : this._repeat;
    };
    _proto.repeatDelay = function repeatDelay(value) {
      if (arguments.length) {
        var time = this._time;
        this._rDelay = value;
        _onUpdateTotalDuration(this);
        return time ? this.time(time) : this;
      }
      return this._rDelay;
    };
    _proto.yoyo = function yoyo(value) {
      if (arguments.length) {
        this._yoyo = value;
        return this;
      }
      return this._yoyo;
    };
    _proto.seek = function seek(position, suppressEvents) {
      return this.totalTime(_parsePosition(this, position), _isNotFalse(suppressEvents));
    };
    _proto.restart = function restart(includeDelay, suppressEvents) {
      this.play().totalTime(includeDelay ? -this._delay : 0, _isNotFalse(suppressEvents));
      this._dur || (this._zTime = -_tinyNum);
      return this;
    };
    _proto.play = function play(from, suppressEvents) {
      from != null && this.seek(from, suppressEvents);
      return this.reversed(false).paused(false);
    };
    _proto.reverse = function reverse(from, suppressEvents) {
      from != null && this.seek(from || this.totalDuration(), suppressEvents);
      return this.reversed(true).paused(false);
    };
    _proto.pause = function pause(atTime, suppressEvents) {
      atTime != null && this.seek(atTime, suppressEvents);
      return this.paused(true);
    };
    _proto.resume = function resume() {
      return this.paused(false);
    };
    _proto.reversed = function reversed(value) {
      if (arguments.length) {
        !!value !== this.reversed() && this.timeScale(-this._rts || (value ? -_tinyNum : 0));
        return this;
      }
      return this._rts < 0;
    };
    _proto.invalidate = function invalidate() {
      this._initted = this._act = 0;
      this._zTime = -_tinyNum;
      return this;
    };
    _proto.isActive = function isActive() {
      var parent = this.parent || this._dp, start = this._start, rawTime;
      return !!(!parent || this._ts && this._initted && parent.isActive() && (rawTime = parent.rawTime(true)) >= start && rawTime < this.endTime(true) - _tinyNum);
    };
    _proto.eventCallback = function eventCallback(type, callback, params) {
      var vars = this.vars;
      if (arguments.length > 1) {
        if (!callback) {
          delete vars[type];
        } else {
          vars[type] = callback;
          params && (vars[type + "Params"] = params);
          type === "onUpdate" && (this._onUpdate = callback);
        }
        return this;
      }
      return vars[type];
    };
    _proto.then = function then(onFulfilled) {
      var self = this, prevProm = self._prom;
      return new Promise(function(resolve) {
        var f = _isFunction(onFulfilled) ? onFulfilled : _passThrough, _resolve = function _resolve2() {
          var _then = self.then;
          self.then = null;
          prevProm && prevProm();
          _isFunction(f) && (f = f(self)) && (f.then || f === self) && (self.then = _then);
          resolve(f);
          self.then = _then;
        };
        if (self._initted && self.totalProgress() === 1 && self._ts >= 0 || !self._tTime && self._ts < 0) {
          _resolve();
        } else {
          self._prom = _resolve;
        }
      });
    };
    _proto.kill = function kill() {
      _interrupt(this);
    };
    return Animation2;
  })();
  _setDefaults(Animation.prototype, {
    _time: 0,
    _start: 0,
    _end: 0,
    _tTime: 0,
    _tDur: 0,
    _dirty: 0,
    _repeat: 0,
    _yoyo: false,
    parent: null,
    _initted: false,
    _rDelay: 0,
    _ts: 1,
    _dp: 0,
    ratio: 0,
    _zTime: -_tinyNum,
    _prom: 0,
    _ps: false,
    _rts: 1
  });
  var Timeline = /* @__PURE__ */ (function(_Animation) {
    _inheritsLoose(Timeline2, _Animation);
    function Timeline2(vars, position) {
      var _this;
      if (vars === void 0) {
        vars = {};
      }
      _this = _Animation.call(this, vars) || this;
      _this.labels = {};
      _this.smoothChildTiming = !!vars.smoothChildTiming;
      _this.autoRemoveChildren = !!vars.autoRemoveChildren;
      _this._sort = _isNotFalse(vars.sortChildren);
      _globalTimeline && _addToTimeline(vars.parent || _globalTimeline, _assertThisInitialized(_this), position);
      vars.reversed && _this.reverse();
      vars.paused && _this.paused(true);
      vars.scrollTrigger && _scrollTrigger(_assertThisInitialized(_this), vars.scrollTrigger);
      return _this;
    }
    var _proto2 = Timeline2.prototype;
    _proto2.to = function to(targets, vars, position) {
      _createTweenType(0, arguments, this);
      return this;
    };
    _proto2.from = function from(targets, vars, position) {
      _createTweenType(1, arguments, this);
      return this;
    };
    _proto2.fromTo = function fromTo(targets, fromVars, toVars, position) {
      _createTweenType(2, arguments, this);
      return this;
    };
    _proto2.set = function set(targets, vars, position) {
      vars.duration = 0;
      vars.parent = this;
      _inheritDefaults(vars).repeatDelay || (vars.repeat = 0);
      vars.immediateRender = !!vars.immediateRender;
      new Tween(targets, vars, _parsePosition(this, position), 1);
      return this;
    };
    _proto2.call = function call(callback, params, position) {
      return _addToTimeline(this, Tween.delayedCall(0, callback, params), position);
    };
    _proto2.staggerTo = function staggerTo(targets, duration, vars, stagger, position, onCompleteAll, onCompleteAllParams) {
      vars.duration = duration;
      vars.stagger = vars.stagger || stagger;
      vars.onComplete = onCompleteAll;
      vars.onCompleteParams = onCompleteAllParams;
      vars.parent = this;
      new Tween(targets, vars, _parsePosition(this, position));
      return this;
    };
    _proto2.staggerFrom = function staggerFrom(targets, duration, vars, stagger, position, onCompleteAll, onCompleteAllParams) {
      vars.runBackwards = 1;
      _inheritDefaults(vars).immediateRender = _isNotFalse(vars.immediateRender);
      return this.staggerTo(targets, duration, vars, stagger, position, onCompleteAll, onCompleteAllParams);
    };
    _proto2.staggerFromTo = function staggerFromTo(targets, duration, fromVars, toVars, stagger, position, onCompleteAll, onCompleteAllParams) {
      toVars.startAt = fromVars;
      _inheritDefaults(toVars).immediateRender = _isNotFalse(toVars.immediateRender);
      return this.staggerTo(targets, duration, toVars, stagger, position, onCompleteAll, onCompleteAllParams);
    };
    _proto2.render = function render3(totalTime, suppressEvents, force) {
      var prevTime = this._time, tDur = this._dirty ? this.totalDuration() : this._tDur, dur = this._dur, tTime = totalTime <= 0 ? 0 : _roundPrecise(totalTime), crossingStart = this._zTime < 0 !== totalTime < 0 && (this._initted || !dur), time, child, next, iteration, cycleDuration, prevPaused, pauseTween, timeScale, prevStart, prevIteration, yoyo, isYoyo;
      this !== _globalTimeline && tTime > tDur && totalTime >= 0 && (tTime = tDur);
      if (tTime !== this._tTime || force || crossingStart) {
        if (prevTime !== this._time && dur) {
          tTime += this._time - prevTime;
          totalTime += this._time - prevTime;
        }
        time = tTime;
        prevStart = this._start;
        timeScale = this._ts;
        prevPaused = !timeScale;
        if (crossingStart) {
          dur || (prevTime = this._zTime);
          (totalTime || !suppressEvents) && (this._zTime = totalTime);
        }
        if (this._repeat) {
          yoyo = this._yoyo;
          cycleDuration = dur + this._rDelay;
          if (this._repeat < -1 && totalTime < 0) {
            return this.totalTime(cycleDuration * 100 + totalTime, suppressEvents, force);
          }
          time = _roundPrecise(tTime % cycleDuration);
          if (tTime === tDur) {
            iteration = this._repeat;
            time = dur;
          } else {
            prevIteration = _roundPrecise(tTime / cycleDuration);
            iteration = ~~prevIteration;
            if (iteration && iteration === prevIteration) {
              time = dur;
              iteration--;
            }
            time > dur && (time = dur);
          }
          prevIteration = _animationCycle(this._tTime, cycleDuration);
          !prevTime && this._tTime && prevIteration !== iteration && this._tTime - prevIteration * cycleDuration - this._dur <= 0 && (prevIteration = iteration);
          if (yoyo && iteration & 1) {
            time = dur - time;
            isYoyo = 1;
          }
          if (iteration !== prevIteration && !this._lock) {
            var rewinding = yoyo && prevIteration & 1, doesWrap = rewinding === (yoyo && iteration & 1);
            iteration < prevIteration && (rewinding = !rewinding);
            prevTime = rewinding ? 0 : tTime % dur ? dur : tTime;
            this._lock = 1;
            this.render(prevTime || (isYoyo ? 0 : _roundPrecise(iteration * cycleDuration)), suppressEvents, !dur)._lock = 0;
            this._tTime = tTime;
            !suppressEvents && this.parent && _callback(this, "onRepeat");
            if (this.vars.repeatRefresh && !isYoyo) {
              this.invalidate()._lock = 1;
              prevIteration = iteration;
            }
            if (prevTime && prevTime !== this._time || prevPaused !== !this._ts || this.vars.onRepeat && !this.parent && !this._act) {
              return this;
            }
            dur = this._dur;
            tDur = this._tDur;
            if (doesWrap) {
              this._lock = 2;
              prevTime = rewinding ? dur : -1e-4;
              this.render(prevTime, true);
              this.vars.repeatRefresh && !isYoyo && this.invalidate();
            }
            this._lock = 0;
            if (!this._ts && !prevPaused) {
              return this;
            }
          }
        }
        if (this._hasPause && !this._forcing && this._lock < 2) {
          pauseTween = _findNextPauseTween(this, _roundPrecise(prevTime), _roundPrecise(time));
          if (pauseTween) {
            tTime -= time - (time = pauseTween._start);
          }
        }
        this._tTime = tTime;
        this._time = time;
        this._act = !!timeScale;
        if (!this._initted) {
          this._onUpdate = this.vars.onUpdate;
          this._initted = 1;
          this._zTime = totalTime;
          prevTime = 0;
        }
        if (!prevTime && tTime && dur && !suppressEvents && !prevIteration) {
          _callback(this, "onStart");
          if (this._tTime !== tTime) {
            return this;
          }
        }
        if (time >= prevTime && totalTime >= 0) {
          child = this._first;
          while (child) {
            next = child._next;
            if ((child._act || time >= child._start) && child._ts && pauseTween !== child) {
              if (child.parent !== this) {
                return this.render(totalTime, suppressEvents, force);
              }
              child.render(child._ts > 0 ? (time - child._start) * child._ts : (child._dirty ? child.totalDuration() : child._tDur) + (time - child._start) * child._ts, suppressEvents, force);
              if (time !== this._time || !this._ts && !prevPaused) {
                pauseTween = 0;
                next && (tTime += this._zTime = -_tinyNum);
                break;
              }
            }
            child = next;
          }
        } else {
          child = this._last;
          var adjustedTime = totalTime < 0 ? totalTime : time;
          while (child) {
            next = child._prev;
            if ((child._act || adjustedTime <= child._end) && child._ts && pauseTween !== child) {
              if (child.parent !== this) {
                return this.render(totalTime, suppressEvents, force);
              }
              child.render(child._ts > 0 ? (adjustedTime - child._start) * child._ts : (child._dirty ? child.totalDuration() : child._tDur) + (adjustedTime - child._start) * child._ts, suppressEvents, force || _reverting && _isRevertWorthy(child));
              if (time !== this._time || !this._ts && !prevPaused) {
                pauseTween = 0;
                next && (tTime += this._zTime = adjustedTime ? -_tinyNum : _tinyNum);
                break;
              }
            }
            child = next;
          }
        }
        if (pauseTween && !suppressEvents) {
          this.pause();
          pauseTween.render(time >= prevTime ? 0 : -_tinyNum)._zTime = time >= prevTime ? 1 : -1;
          if (this._ts) {
            this._start = prevStart;
            _setEnd(this);
            return this.render(totalTime, suppressEvents, force);
          }
        }
        this._onUpdate && !suppressEvents && _callback(this, "onUpdate", true);
        if (tTime === tDur && this._tTime >= this.totalDuration() || !tTime && prevTime) {
          if (prevStart === this._start || Math.abs(timeScale) !== Math.abs(this._ts)) {
            if (!this._lock) {
              (totalTime || !dur) && (tTime === tDur && this._ts > 0 || !tTime && this._ts < 0) && _removeFromParent(this, 1);
              if (!suppressEvents && !(totalTime < 0 && !prevTime) && (tTime || prevTime || !tDur)) {
                _callback(this, tTime === tDur && totalTime >= 0 ? "onComplete" : "onReverseComplete", true);
                this._prom && !(tTime < tDur && this.timeScale() > 0) && this._prom();
              }
            }
          }
        }
      }
      return this;
    };
    _proto2.add = function add(child, position) {
      var _this2 = this;
      _isNumber(position) || (position = _parsePosition(this, position, child));
      if (!(child instanceof Animation)) {
        if (_isArray(child)) {
          child.forEach(function(obj) {
            return _this2.add(obj, position);
          });
          return this;
        }
        if (_isString(child)) {
          return this.addLabel(child, position);
        }
        if (_isFunction(child)) {
          child = Tween.delayedCall(0, child);
        } else {
          return this;
        }
      }
      return this !== child ? _addToTimeline(this, child, position) : this;
    };
    _proto2.getChildren = function getChildren(nested, tweens, timelines, ignoreBeforeTime) {
      if (nested === void 0) {
        nested = true;
      }
      if (tweens === void 0) {
        tweens = true;
      }
      if (timelines === void 0) {
        timelines = true;
      }
      if (ignoreBeforeTime === void 0) {
        ignoreBeforeTime = -_bigNum;
      }
      var a = [], child = this._first;
      while (child) {
        if (child._start >= ignoreBeforeTime) {
          if (child instanceof Tween) {
            tweens && a.push(child);
          } else {
            timelines && a.push(child);
            nested && a.push.apply(a, child.getChildren(true, tweens, timelines));
          }
        }
        child = child._next;
      }
      return a;
    };
    _proto2.getById = function getById2(id) {
      var animations = this.getChildren(1, 1, 1), i = animations.length;
      while (i--) {
        if (animations[i].vars.id === id) {
          return animations[i];
        }
      }
    };
    _proto2.remove = function remove(child) {
      if (_isString(child)) {
        return this.removeLabel(child);
      }
      if (_isFunction(child)) {
        return this.killTweensOf(child);
      }
      child.parent === this && _removeLinkedListItem(this, child);
      if (child === this._recent) {
        this._recent = this._last;
      }
      return _uncache(this);
    };
    _proto2.totalTime = function totalTime(_totalTime2, suppressEvents) {
      if (!arguments.length) {
        return this._tTime;
      }
      this._forcing = 1;
      if (!this._dp && this._ts) {
        this._start = _roundPrecise(_ticker.time - (this._ts > 0 ? _totalTime2 / this._ts : (this.totalDuration() - _totalTime2) / -this._ts));
      }
      _Animation.prototype.totalTime.call(this, _totalTime2, suppressEvents);
      this._forcing = 0;
      return this;
    };
    _proto2.addLabel = function addLabel(label, position) {
      this.labels[label] = _parsePosition(this, position);
      return this;
    };
    _proto2.removeLabel = function removeLabel(label) {
      delete this.labels[label];
      return this;
    };
    _proto2.addPause = function addPause(position, callback, params) {
      var t = Tween.delayedCall(0, callback || _emptyFunc, params);
      t.data = "isPause";
      this._hasPause = 1;
      return _addToTimeline(this, t, _parsePosition(this, position));
    };
    _proto2.removePause = function removePause(position) {
      var child = this._first;
      position = _parsePosition(this, position);
      while (child) {
        if (child._start === position && child.data === "isPause") {
          _removeFromParent(child);
        }
        child = child._next;
      }
    };
    _proto2.killTweensOf = function killTweensOf(targets, props, onlyActive) {
      var tweens = this.getTweensOf(targets, onlyActive), i = tweens.length;
      while (i--) {
        _overwritingTween !== tweens[i] && tweens[i].kill(targets, props);
      }
      return this;
    };
    _proto2.getTweensOf = function getTweensOf2(targets, onlyActive) {
      var a = [], parsedTargets = toArray(targets), child = this._first, isGlobalTime = _isNumber(onlyActive), children;
      while (child) {
        if (child instanceof Tween) {
          if (_arrayContainsAny(child._targets, parsedTargets) && (isGlobalTime ? (!_overwritingTween || child._initted && child._ts) && child.globalTime(0) <= onlyActive && child.globalTime(child.totalDuration()) > onlyActive : !onlyActive || child.isActive())) {
            a.push(child);
          }
        } else if ((children = child.getTweensOf(parsedTargets, onlyActive)).length) {
          a.push.apply(a, children);
        }
        child = child._next;
      }
      return a;
    };
    _proto2.tweenTo = function tweenTo(position, vars) {
      vars = vars || {};
      var tl = this, endTime = _parsePosition(tl, position), _vars = vars, startAt = _vars.startAt, _onStart = _vars.onStart, onStartParams = _vars.onStartParams, immediateRender = _vars.immediateRender, initted, tween = Tween.to(tl, _setDefaults({
        ease: vars.ease || "none",
        lazy: false,
        immediateRender: false,
        time: endTime,
        overwrite: "auto",
        duration: vars.duration || Math.abs((endTime - (startAt && "time" in startAt ? startAt.time : tl._time)) / tl.timeScale()) || _tinyNum,
        onStart: function onStart() {
          tl.pause();
          if (!initted) {
            var duration = vars.duration || Math.abs((endTime - (startAt && "time" in startAt ? startAt.time : tl._time)) / tl.timeScale());
            tween._dur !== duration && _setDuration(tween, duration, 0, 1).render(tween._time, true, true);
            initted = 1;
          }
          _onStart && _onStart.apply(tween, onStartParams || []);
        }
      }, vars));
      return immediateRender ? tween.render(0) : tween;
    };
    _proto2.tweenFromTo = function tweenFromTo(fromPosition, toPosition, vars) {
      return this.tweenTo(toPosition, _setDefaults({
        startAt: {
          time: _parsePosition(this, fromPosition)
        }
      }, vars));
    };
    _proto2.recent = function recent() {
      return this._recent;
    };
    _proto2.nextLabel = function nextLabel(afterTime) {
      if (afterTime === void 0) {
        afterTime = this._time;
      }
      return _getLabelInDirection(this, _parsePosition(this, afterTime));
    };
    _proto2.previousLabel = function previousLabel(beforeTime) {
      if (beforeTime === void 0) {
        beforeTime = this._time;
      }
      return _getLabelInDirection(this, _parsePosition(this, beforeTime), 1);
    };
    _proto2.currentLabel = function currentLabel(value) {
      return arguments.length ? this.seek(value, true) : this.previousLabel(this._time + _tinyNum);
    };
    _proto2.shiftChildren = function shiftChildren(amount, adjustLabels, ignoreBeforeTime) {
      if (ignoreBeforeTime === void 0) {
        ignoreBeforeTime = 0;
      }
      var child = this._first, labels = this.labels, p;
      amount = _roundPrecise(amount);
      while (child) {
        if (child._start >= ignoreBeforeTime) {
          child._start += amount;
          child._end += amount;
        }
        child = child._next;
      }
      if (adjustLabels) {
        for (p in labels) {
          if (labels[p] >= ignoreBeforeTime) {
            labels[p] += amount;
          }
        }
      }
      return _uncache(this);
    };
    _proto2.invalidate = function invalidate(soft) {
      var child = this._first;
      this._lock = 0;
      while (child) {
        child.invalidate(soft);
        child = child._next;
      }
      return _Animation.prototype.invalidate.call(this, soft);
    };
    _proto2.clear = function clear(includeLabels) {
      if (includeLabels === void 0) {
        includeLabels = true;
      }
      var child = this._first, next;
      while (child) {
        next = child._next;
        this.remove(child);
        child = next;
      }
      this._dp && (this._time = this._tTime = this._pTime = 0);
      includeLabels && (this.labels = {});
      return _uncache(this);
    };
    _proto2.totalDuration = function totalDuration(value) {
      var max = 0, self = this, child = self._last, prevStart = _bigNum, prev, start, parent;
      if (arguments.length) {
        return self.timeScale((self._repeat < 0 ? self.duration() : self.totalDuration()) / (self.reversed() ? -value : value));
      }
      if (self._dirty) {
        parent = self.parent;
        while (child) {
          prev = child._prev;
          child._dirty && child.totalDuration();
          start = child._start;
          if (start > prevStart && self._sort && child._ts && !self._lock) {
            self._lock = 1;
            _addToTimeline(self, child, start - child._delay, 1)._lock = 0;
          } else {
            prevStart = start;
          }
          if (start < 0 && child._ts) {
            max -= start;
            if (!parent && !self._dp || parent && parent.smoothChildTiming) {
              self._start += _roundPrecise(start / self._ts);
              self._time -= start;
              self._tTime -= start;
            }
            self.shiftChildren(-start, false, -Infinity);
            prevStart = 0;
          }
          child._end > max && child._ts && (max = child._end);
          child = prev;
        }
        _setDuration(self, self === _globalTimeline && self._time > max ? self._time : max, 1, 1);
        self._dirty = 0;
      }
      return self._tDur;
    };
    Timeline2.updateRoot = function updateRoot(time) {
      if (_globalTimeline._ts) {
        _lazySafeRender(_globalTimeline, _parentToChildTotalTime(time, _globalTimeline));
        _lastRenderedFrame = _ticker.frame;
      }
      if (_ticker.frame >= _nextGCFrame) {
        _nextGCFrame += _config.autoSleep || 120;
        var child = _globalTimeline._first;
        if (!child || !child._ts) {
          if (_config.autoSleep && _ticker._listeners.length < 2) {
            while (child && !child._ts) {
              child = child._next;
            }
            child || _ticker.sleep();
          }
        }
      }
    };
    return Timeline2;
  })(Animation);
  _setDefaults(Timeline.prototype, {
    _lock: 0,
    _hasPause: 0,
    _forcing: 0
  });
  var _addComplexStringPropTween = function _addComplexStringPropTween2(target, prop, start, end, setter, stringFilter, funcParam) {
    var pt = new PropTween(this._pt, target, prop, 0, 1, _renderComplexString, null, setter), index = 0, matchIndex = 0, result, startNums, color, endNum, chunk, startNum, hasRandom, a;
    pt.b = start;
    pt.e = end;
    start += "";
    end += "";
    if (hasRandom = ~end.indexOf("random(")) {
      end = _replaceRandom(end);
    }
    if (stringFilter) {
      a = [start, end];
      stringFilter(a, target, prop);
      start = a[0];
      end = a[1];
    }
    startNums = start.match(_complexStringNumExp) || [];
    while (result = _complexStringNumExp.exec(end)) {
      endNum = result[0];
      chunk = end.substring(index, result.index);
      if (color) {
        color = (color + 1) % 5;
      } else if (chunk.substr(-5) === "rgba(") {
        color = 1;
      }
      if (endNum !== startNums[matchIndex++]) {
        startNum = parseFloat(startNums[matchIndex - 1]) || 0;
        pt._pt = {
          _next: pt._pt,
          p: chunk || matchIndex === 1 ? chunk : ",",
          //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
          s: startNum,
          c: endNum.charAt(1) === "=" ? _parseRelative(startNum, endNum) - startNum : parseFloat(endNum) - startNum,
          m: color && color < 4 ? Math.round : 0
        };
        index = _complexStringNumExp.lastIndex;
      }
    }
    pt.c = index < end.length ? end.substring(index, end.length) : "";
    pt.fp = funcParam;
    if (_relExp.test(end) || hasRandom) {
      pt.e = 0;
    }
    this._pt = pt;
    return pt;
  };
  var _addPropTween = function _addPropTween2(target, prop, start, end, index, targets, modifier, stringFilter, funcParam, optional) {
    _isFunction(end) && (end = end(index || 0, target, targets));
    var currentValue = target[prop], parsedStart = start !== "get" ? start : !_isFunction(currentValue) ? currentValue : funcParam ? target[prop.indexOf("set") || !_isFunction(target["get" + prop.substr(3)]) ? prop : "get" + prop.substr(3)](funcParam) : target[prop](), setter = !_isFunction(currentValue) ? _setterPlain : funcParam ? _setterFuncWithParam : _setterFunc, pt;
    if (_isString(end)) {
      if (~end.indexOf("random(")) {
        end = _replaceRandom(end);
      }
      if (end.charAt(1) === "=") {
        pt = _parseRelative(parsedStart, end) + (getUnit(parsedStart) || 0);
        if (pt || pt === 0) {
          end = pt;
        }
      }
    }
    if (!optional || parsedStart !== end || _forceAllPropTweens) {
      if (!isNaN(parsedStart * end) && end !== "") {
        pt = new PropTween(this._pt, target, prop, +parsedStart || 0, end - (parsedStart || 0), typeof currentValue === "boolean" ? _renderBoolean : _renderPlain, 0, setter);
        funcParam && (pt.fp = funcParam);
        modifier && pt.modifier(modifier, this, target);
        return this._pt = pt;
      }
      !currentValue && !(prop in target) && _missingPlugin(prop, end);
      return _addComplexStringPropTween.call(this, target, prop, parsedStart, end, setter, stringFilter || _config.stringFilter, funcParam);
    }
  };
  var _processVars = function _processVars2(vars, index, target, targets, tween) {
    _isFunction(vars) && (vars = _parseFuncOrString(vars, tween, index, target, targets));
    if (!_isObject(vars) || vars.style && vars.nodeType || _isArray(vars) || _isTypedArray(vars)) {
      return _isString(vars) ? _parseFuncOrString(vars, tween, index, target, targets) : vars;
    }
    var copy = {}, p;
    for (p in vars) {
      copy[p] = _parseFuncOrString(vars[p], tween, index, target, targets);
    }
    return copy;
  };
  var _checkPlugin = function _checkPlugin2(property, vars, tween, index, target, targets) {
    var plugin, pt, ptLookup, i;
    if (_plugins[property] && (plugin = new _plugins[property]()).init(target, plugin.rawVars ? vars[property] : _processVars(vars[property], index, target, targets, tween), tween, index, targets) !== false) {
      tween._pt = pt = new PropTween(tween._pt, target, property, 0, 1, plugin.render, plugin, 0, plugin.priority);
      if (tween !== _quickTween) {
        ptLookup = tween._ptLookup[tween._targets.indexOf(target)];
        i = plugin._props.length;
        while (i--) {
          ptLookup[plugin._props[i]] = pt;
        }
      }
    }
    return plugin;
  };
  var _overwritingTween;
  var _forceAllPropTweens;
  var _initTween = function _initTween2(tween, time, tTime) {
    var vars = tween.vars, ease = vars.ease, startAt = vars.startAt, immediateRender = vars.immediateRender, lazy = vars.lazy, onUpdate = vars.onUpdate, runBackwards = vars.runBackwards, yoyoEase = vars.yoyoEase, keyframes = vars.keyframes, autoRevert = vars.autoRevert, dur = tween._dur, prevStartAt = tween._startAt, targets = tween._targets, parent = tween.parent, fullTargets = parent && parent.data === "nested" ? parent.vars.targets : targets, autoOverwrite = tween._overwrite === "auto" && !_suppressOverwrites, tl = tween.timeline, reverseEase = vars.easeReverse || yoyoEase, cleanVars, i, p, pt, target, hasPriority, gsData, harness, plugin, ptLookup, index, harnessVars, overwritten;
    tl && (!keyframes || !ease) && (ease = "none");
    tween._ease = _parseEase(ease, _defaults.ease);
    tween._rEase = reverseEase && (_parseEase(reverseEase) || tween._ease);
    tween._from = !tl && !!vars.runBackwards;
    if (tween._from) tween.ratio = 1;
    if (!tl || keyframes && !vars.stagger) {
      harness = targets[0] ? _getCache(targets[0]).harness : 0;
      harnessVars = harness && vars[harness.prop];
      cleanVars = _copyExcluding(vars, _reservedProps);
      if (prevStartAt) {
        prevStartAt._zTime < 0 && prevStartAt.progress(1);
        time < 0 && runBackwards && immediateRender && !autoRevert ? prevStartAt.render(-1, true) : prevStartAt.revert(runBackwards && dur ? _revertConfigNoKill : _startAtRevertConfig);
        prevStartAt._lazy = 0;
      }
      if (startAt) {
        _removeFromParent(tween._startAt = Tween.set(targets, _setDefaults({
          data: "isStart",
          overwrite: false,
          parent,
          immediateRender: true,
          lazy: !prevStartAt && _isNotFalse(lazy),
          startAt: null,
          delay: 0,
          onUpdate: onUpdate && function() {
            return _callback(tween, "onUpdate");
          },
          stagger: 0
        }, startAt)));
        tween._startAt._dp = 0;
        tween._startAt._sat = tween;
        time < 0 && (_reverting || !immediateRender && !autoRevert) && tween._startAt.revert(_revertConfigNoKill);
        if (immediateRender) {
          if (dur && time <= 0 && tTime <= 0) {
            time && (tween._zTime = time);
            return;
          }
        }
      } else if (runBackwards && dur) {
        if (!prevStartAt) {
          time && (immediateRender = false);
          p = _setDefaults({
            overwrite: false,
            data: "isFromStart",
            //we tag the tween with as "isFromStart" so that if [inside a plugin] we need to only do something at the very END of a tween, we have a way of identifying this tween as merely the one that's setting the beginning values for a "from()" tween. For example, clearProps in CSSPlugin should only get applied at the very END of a tween and without this tag, from(...{height:100, clearProps:"height", delay:1}) would wipe the height at the beginning of the tween and after 1 second, it'd kick back in.
            lazy: immediateRender && !prevStartAt && _isNotFalse(lazy),
            immediateRender,
            //zero-duration tweens render immediately by default, but if we're not specifically instructed to render this tween immediately, we should skip this and merely _init() to record the starting values (rendering them immediately would push them to completion which is wasteful in that case - we'd have to render(-1) immediately after)
            stagger: 0,
            parent
            //ensures that nested tweens that had a stagger are handled properly, like gsap.from(".class", {y: gsap.utils.wrap([-100,100]), stagger: 0.5})
          }, cleanVars);
          harnessVars && (p[harness.prop] = harnessVars);
          _removeFromParent(tween._startAt = Tween.set(targets, p));
          tween._startAt._dp = 0;
          tween._startAt._sat = tween;
          time < 0 && (_reverting ? tween._startAt.revert(_revertConfigNoKill) : tween._startAt.render(-1, true));
          tween._zTime = time;
          if (!immediateRender) {
            _initTween2(tween._startAt, _tinyNum, _tinyNum);
          } else if (!time) {
            return;
          }
        }
      }
      tween._pt = tween._ptCache = 0;
      lazy = dur && _isNotFalse(lazy) || lazy && !dur;
      for (i = 0; i < targets.length; i++) {
        target = targets[i];
        gsData = target._gsap || _harness(targets)[i]._gsap;
        tween._ptLookup[i] = ptLookup = {};
        _lazyLookup[gsData.id] && _lazyTweens.length && _lazyRender();
        index = fullTargets === targets ? i : fullTargets.indexOf(target);
        if (harness && (plugin = new harness()).init(target, harnessVars || cleanVars, tween, index, fullTargets) !== false) {
          tween._pt = pt = new PropTween(tween._pt, target, plugin.name, 0, 1, plugin.render, plugin, 0, plugin.priority);
          plugin._props.forEach(function(name) {
            ptLookup[name] = pt;
          });
          plugin.priority && (hasPriority = 1);
        }
        if (!harness || harnessVars) {
          for (p in cleanVars) {
            if (_plugins[p] && (plugin = _checkPlugin(p, cleanVars, tween, index, target, fullTargets))) {
              plugin.priority && (hasPriority = 1);
            } else {
              ptLookup[p] = pt = _addPropTween.call(tween, target, p, "get", cleanVars[p], index, fullTargets, 0, vars.stringFilter);
            }
          }
        }
        tween._op && tween._op[i] && tween.kill(target, tween._op[i]);
        if (autoOverwrite && tween._pt) {
          _overwritingTween = tween;
          _globalTimeline.killTweensOf(target, ptLookup, tween.globalTime(time));
          overwritten = !tween.parent;
          _overwritingTween = 0;
        }
        tween._pt && lazy && (_lazyLookup[gsData.id] = 1);
      }
      hasPriority && _sortPropTweensByPriority(tween);
      tween._onInit && tween._onInit(tween);
    }
    tween._onUpdate = onUpdate;
    tween._initted = (!tween._op || tween._pt) && !overwritten;
    keyframes && time <= 0 && tl.render(_bigNum, true, true);
  };
  var _updatePropTweens = function _updatePropTweens2(tween, property, value, start, startIsRelative, ratio, time, skipRecursion) {
    var ptCache = (tween._pt && tween._ptCache || (tween._ptCache = {}))[property], pt, rootPT, lookup, i;
    if (!ptCache) {
      ptCache = tween._ptCache[property] = [];
      lookup = tween._ptLookup;
      i = tween._targets.length;
      while (i--) {
        pt = lookup[i][property];
        if (pt && pt.d && pt.d._pt) {
          pt = pt.d._pt;
          while (pt && pt.p !== property && pt.fp !== property) {
            pt = pt._next;
          }
        }
        if (!pt) {
          _forceAllPropTweens = 1;
          tween.vars[property] = "+=0";
          _initTween(tween, time);
          _forceAllPropTweens = 0;
          return skipRecursion ? _warn(property + " not eligible for reset. Try splitting into individual properties") : 1;
        }
        ptCache.push(pt);
      }
    }
    i = ptCache.length;
    while (i--) {
      rootPT = ptCache[i];
      pt = rootPT._pt || rootPT;
      pt.s = (start || start === 0) && !startIsRelative ? start : pt.s + (start || 0) + ratio * pt.c;
      pt.c = value - pt.s;
      rootPT.e && (rootPT.e = _round(value) + getUnit(rootPT.e));
      rootPT.b && (rootPT.b = pt.s + getUnit(rootPT.b));
    }
  };
  var _addAliasesToVars = function _addAliasesToVars2(targets, vars) {
    var harness = targets[0] ? _getCache(targets[0]).harness : 0, propertyAliases = harness && harness.aliases, copy, p, i, aliases;
    if (!propertyAliases) {
      return vars;
    }
    copy = _merge({}, vars);
    for (p in propertyAliases) {
      if (p in copy) {
        aliases = propertyAliases[p].split(",");
        i = aliases.length;
        while (i--) {
          copy[aliases[i]] = copy[p];
        }
      }
    }
    return copy;
  };
  var _parseKeyframe = function _parseKeyframe2(prop, obj, allProps, easeEach) {
    var ease = obj.ease || easeEach || "power1.inOut", p, a;
    if (_isArray(obj)) {
      a = allProps[prop] || (allProps[prop] = []);
      obj.forEach(function(value, i) {
        return a.push({
          t: i / (obj.length - 1) * 100,
          v: value,
          e: ease
        });
      });
    } else {
      for (p in obj) {
        a = allProps[p] || (allProps[p] = []);
        p === "ease" || a.push({
          t: parseFloat(prop),
          v: obj[p],
          e: ease
        });
      }
    }
  };
  var _parseFuncOrString = function _parseFuncOrString2(value, tween, i, target, targets) {
    return _isFunction(value) ? value.call(tween, i, target, targets) : _isString(value) && ~value.indexOf("random(") ? _replaceRandom(value) : value;
  };
  var _staggerTweenProps = _callbackNames + "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert";
  var _staggerPropsToSkip = {};
  _forEachName(_staggerTweenProps + ",id,stagger,delay,duration,paused,scrollTrigger", function(name) {
    return _staggerPropsToSkip[name] = 1;
  });
  _staggerTweenProps = _staggerTweenProps.split(",");
  var Tween = /* @__PURE__ */ (function(_Animation2) {
    _inheritsLoose(Tween2, _Animation2);
    function Tween2(targets, vars, position, skipInherit) {
      var _this3;
      if (typeof vars === "number") {
        position.duration = vars;
        vars = position;
        position = null;
      }
      _this3 = _Animation2.call(this, skipInherit ? vars : _inheritDefaults(vars)) || this;
      var _this3$vars = _this3.vars, duration = _this3$vars.duration, delay = _this3$vars.delay, immediateRender = _this3$vars.immediateRender, stagger = _this3$vars.stagger, overwrite = _this3$vars.overwrite, keyframes = _this3$vars.keyframes, defaults2 = _this3$vars.defaults, scrollTrigger = _this3$vars.scrollTrigger, parent = vars.parent || _globalTimeline, parsedTargets = (_isArray(targets) || _isTypedArray(targets) ? _isNumber(targets[0]) : "length" in vars) ? [targets] : toArray(targets), tl, i, copy, l, p, curTarget, staggerFunc, staggerVarsToMerge;
      _this3._targets = parsedTargets.length ? _harness(parsedTargets) : _warn("GSAP target " + targets + " not found. https://gsap.com", !_config.nullTargetWarn) || [];
      _this3._ptLookup = [];
      _this3._overwrite = overwrite;
      if (keyframes || stagger || _isFuncOrString(duration) || _isFuncOrString(delay)) {
        vars = _this3.vars;
        var easeReverse = vars.easeReverse || vars.yoyoEase;
        tl = _this3.timeline = new Timeline({
          data: "nested",
          defaults: defaults2 || {},
          targets: parent && parent.data === "nested" ? parent.vars.targets : parsedTargets
        });
        tl.kill();
        tl.parent = tl._dp = _assertThisInitialized(_this3);
        tl._start = 0;
        if (stagger || _isFuncOrString(duration) || _isFuncOrString(delay)) {
          l = parsedTargets.length;
          staggerFunc = stagger && distribute(stagger);
          if (_isObject(stagger)) {
            for (p in stagger) {
              if (~_staggerTweenProps.indexOf(p)) {
                staggerVarsToMerge || (staggerVarsToMerge = {});
                staggerVarsToMerge[p] = stagger[p];
              }
            }
          }
          for (i = 0; i < l; i++) {
            copy = _copyExcluding(vars, _staggerPropsToSkip);
            copy.stagger = 0;
            easeReverse && (copy.easeReverse = easeReverse);
            staggerVarsToMerge && _merge(copy, staggerVarsToMerge);
            curTarget = parsedTargets[i];
            copy.duration = +_parseFuncOrString(duration, _assertThisInitialized(_this3), i, curTarget, parsedTargets);
            copy.delay = (+_parseFuncOrString(delay, _assertThisInitialized(_this3), i, curTarget, parsedTargets) || 0) - _this3._delay;
            if (!stagger && l === 1 && copy.delay) {
              _this3._delay = delay = copy.delay;
              _this3._start += delay;
              copy.delay = 0;
            }
            tl.to(curTarget, copy, staggerFunc ? staggerFunc(i, curTarget, parsedTargets) : 0);
            tl._ease = _easeMap.none;
          }
          tl.duration() ? duration = delay = 0 : _this3.timeline = 0;
        } else if (keyframes) {
          _inheritDefaults(_setDefaults(tl.vars.defaults, {
            ease: "none"
          }));
          tl._ease = _parseEase(keyframes.ease || vars.ease || "none");
          var time = 0, a, kf, v;
          if (_isArray(keyframes)) {
            keyframes.forEach(function(frame) {
              return tl.to(parsedTargets, frame, ">");
            });
            tl.duration();
          } else {
            copy = {};
            for (p in keyframes) {
              p === "ease" || p === "easeEach" || _parseKeyframe(p, keyframes[p], copy, keyframes.easeEach);
            }
            for (p in copy) {
              a = copy[p].sort(function(a2, b) {
                return a2.t - b.t;
              });
              time = 0;
              for (i = 0; i < a.length; i++) {
                kf = a[i];
                v = {
                  ease: kf.e,
                  duration: (kf.t - (i ? a[i - 1].t : 0)) / 100 * duration
                };
                v[p] = kf.v;
                tl.to(parsedTargets, v, time);
                time += v.duration;
              }
            }
            tl.duration() < duration && tl.to({}, {
              duration: duration - tl.duration()
            });
          }
        }
        duration || _this3.duration(duration = tl.duration());
      } else {
        _this3.timeline = 0;
      }
      if (overwrite === true && !_suppressOverwrites) {
        _overwritingTween = _assertThisInitialized(_this3);
        _globalTimeline.killTweensOf(parsedTargets);
        _overwritingTween = 0;
      }
      _addToTimeline(parent, _assertThisInitialized(_this3), position);
      vars.reversed && _this3.reverse();
      vars.paused && _this3.paused(true);
      if (immediateRender || !duration && !keyframes && _this3._start === _roundPrecise(parent._time) && _isNotFalse(immediateRender) && _hasNoPausedAncestors(_assertThisInitialized(_this3)) && parent.data !== "nested") {
        _this3._tTime = -_tinyNum;
        _this3.render(Math.max(0, -delay) || 0);
      }
      scrollTrigger && _scrollTrigger(_assertThisInitialized(_this3), scrollTrigger);
      return _this3;
    }
    var _proto3 = Tween2.prototype;
    _proto3.render = function render3(totalTime, suppressEvents, force) {
      var prevTime = this._time, tDur = this._tDur, dur = this._dur, isNegative = totalTime < 0, tTime = totalTime > tDur - _tinyNum && !isNegative ? tDur : totalTime < _tinyNum ? 0 : totalTime, time, pt, iteration, cycleDuration, prevIteration, isYoyo, ratio, timeline2;
      if (!dur) {
        _renderZeroDurationTween(this, totalTime, suppressEvents, force);
      } else if (tTime !== this._tTime || !totalTime || force || !this._initted && this._tTime || this._startAt && this._zTime < 0 !== isNegative || this._lazy) {
        time = tTime;
        timeline2 = this.timeline;
        if (this._repeat) {
          cycleDuration = dur + this._rDelay;
          if (this._repeat < -1 && isNegative) {
            return this.totalTime(cycleDuration * 100 + totalTime, suppressEvents, force);
          }
          time = _roundPrecise(tTime % cycleDuration);
          if (tTime === tDur) {
            iteration = this._repeat;
            time = dur;
          } else {
            prevIteration = _roundPrecise(tTime / cycleDuration);
            iteration = ~~prevIteration;
            if (iteration && iteration === prevIteration) {
              time = dur;
              iteration--;
            } else if (time > dur) {
              time = dur;
            }
          }
          isYoyo = this._yoyo && iteration & 1;
          if (isYoyo) time = dur - time;
          prevIteration = _animationCycle(this._tTime, cycleDuration);
          if (time === prevTime && !force && this._initted && iteration === prevIteration) {
            this._tTime = tTime;
            return this;
          }
          if (iteration !== prevIteration) {
            if (this.vars.repeatRefresh && !isYoyo && !this._lock && time !== cycleDuration && this._initted) {
              this._lock = force = 1;
              this.render(_roundPrecise(cycleDuration * iteration), true).invalidate()._lock = 0;
            }
          }
        }
        if (!this._initted) {
          if (_attemptInitTween(this, isNegative ? totalTime : time, force, suppressEvents, tTime)) {
            this._tTime = 0;
            return this;
          }
          if (prevTime !== this._time && !(force && this.vars.repeatRefresh && iteration !== prevIteration)) {
            return this;
          }
          if (dur !== this._dur) {
            return this.render(totalTime, suppressEvents, force);
          }
        }
        if (this._rEase) {
          var inv = time < prevTime;
          if (inv !== this._inv) {
            var segDur = inv ? prevTime : dur - prevTime;
            this._inv = inv;
            if (this._from) this.ratio = 1 - this.ratio;
            this._invRatio = this.ratio;
            this._invTime = prevTime;
            this._invRecip = segDur ? (inv ? -1 : 1) / segDur : 0;
            this._invScale = inv ? -this.ratio : 1 - this.ratio;
            this._invEase = inv ? this._rEase : this._ease;
          }
          this.ratio = ratio = this._invRatio + this._invScale * this._invEase((time - this._invTime) * this._invRecip);
        } else {
          this.ratio = ratio = this._ease(time / dur);
        }
        if (this._from) this.ratio = ratio = 1 - ratio;
        this._tTime = tTime;
        this._time = time;
        if (!this._act && this._ts) {
          this._act = 1;
          this._lazy = 0;
        }
        if (!prevTime && tTime && !suppressEvents && !prevIteration) {
          _callback(this, "onStart");
          if (this._tTime !== tTime) {
            return this;
          }
        }
        pt = this._pt;
        while (pt) {
          pt.r(ratio, pt.d);
          pt = pt._next;
        }
        timeline2 && timeline2.render(totalTime < 0 ? totalTime : timeline2._dur * timeline2._ease(time / this._dur), suppressEvents, force) || this._startAt && (this._zTime = totalTime);
        if (this._onUpdate && !suppressEvents) {
          isNegative && _rewindStartAt(this, totalTime, suppressEvents, force);
          _callback(this, "onUpdate");
        }
        this._repeat && iteration !== prevIteration && this.vars.onRepeat && !suppressEvents && this.parent && _callback(this, "onRepeat");
        if ((tTime === this._tDur || !tTime) && this._tTime === tTime) {
          isNegative && !this._onUpdate && _rewindStartAt(this, totalTime, true, true);
          (totalTime || !dur) && (tTime === this._tDur && this._ts > 0 || !tTime && this._ts < 0) && _removeFromParent(this, 1);
          if (!suppressEvents && !(isNegative && !prevTime) && (tTime || prevTime || isYoyo)) {
            _callback(this, tTime === tDur ? "onComplete" : "onReverseComplete", true);
            this._prom && !(tTime < tDur && this.timeScale() > 0) && this._prom();
          }
        }
      }
      return this;
    };
    _proto3.targets = function targets() {
      return this._targets;
    };
    _proto3.invalidate = function invalidate(soft) {
      (!soft || !this.vars.runBackwards) && (this._startAt = 0);
      this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0;
      this._ptLookup = [];
      this.timeline && this.timeline.invalidate(soft);
      return _Animation2.prototype.invalidate.call(this, soft);
    };
    _proto3.resetTo = function resetTo(property, value, start, startIsRelative, skipRecursion) {
      _tickerActive || _ticker.wake();
      this._ts || this.play();
      var time = Math.min(this._dur, (this._dp._time - this._start) * this._ts), ratio;
      this._initted || _initTween(this, time);
      ratio = this._ease(time / this._dur);
      if (_updatePropTweens(this, property, value, start, startIsRelative, ratio, time, skipRecursion)) {
        return this.resetTo(property, value, start, startIsRelative, 1);
      }
      _alignPlayhead(this, 0);
      this.parent || _addLinkedListItem(this._dp, this, "_first", "_last", this._dp._sort ? "_start" : 0);
      return this.render(0);
    };
    _proto3.kill = function kill(targets, vars) {
      if (vars === void 0) {
        vars = "all";
      }
      if (!targets && (!vars || vars === "all")) {
        this._lazy = this._pt = 0;
        this.parent ? _interrupt(this) : this.scrollTrigger && this.scrollTrigger.kill(!!_reverting);
        return this;
      }
      if (this.timeline) {
        var tDur = this.timeline.totalDuration();
        this.timeline.killTweensOf(targets, vars, _overwritingTween && _overwritingTween.vars.overwrite !== true)._first || _interrupt(this);
        this.parent && tDur !== this.timeline.totalDuration() && _setDuration(this, this._dur * this.timeline._tDur / tDur, 0, 1);
        return this;
      }
      var parsedTargets = this._targets, killingTargets = targets ? toArray(targets) : parsedTargets, propTweenLookup = this._ptLookup, firstPT = this._pt, overwrittenProps, curLookup, curOverwriteProps, props, p, pt, i;
      if ((!vars || vars === "all") && _arraysMatch(parsedTargets, killingTargets)) {
        vars === "all" && (this._pt = 0);
        return _interrupt(this);
      }
      overwrittenProps = this._op = this._op || [];
      if (vars !== "all") {
        if (_isString(vars)) {
          p = {};
          _forEachName(vars, function(name) {
            return p[name] = 1;
          });
          vars = p;
        }
        vars = _addAliasesToVars(parsedTargets, vars);
      }
      i = parsedTargets.length;
      while (i--) {
        if (~killingTargets.indexOf(parsedTargets[i])) {
          curLookup = propTweenLookup[i];
          if (vars === "all") {
            overwrittenProps[i] = vars;
            props = curLookup;
            curOverwriteProps = {};
          } else {
            curOverwriteProps = overwrittenProps[i] = overwrittenProps[i] || {};
            props = vars;
          }
          for (p in props) {
            pt = curLookup && curLookup[p];
            if (pt) {
              if (!("kill" in pt.d) || pt.d.kill(p) === true) {
                _removeLinkedListItem(this, pt, "_pt");
              }
              delete curLookup[p];
            }
            if (curOverwriteProps !== "all") {
              curOverwriteProps[p] = 1;
            }
          }
        }
      }
      this._initted && !this._pt && firstPT && _interrupt(this);
      return this;
    };
    Tween2.to = function to(targets, vars) {
      return new Tween2(targets, vars, arguments[2]);
    };
    Tween2.from = function from(targets, vars) {
      return _createTweenType(1, arguments);
    };
    Tween2.delayedCall = function delayedCall(delay, callback, params, scope) {
      return new Tween2(callback, 0, {
        immediateRender: false,
        lazy: false,
        overwrite: false,
        delay,
        onComplete: callback,
        onReverseComplete: callback,
        onCompleteParams: params,
        onReverseCompleteParams: params,
        callbackScope: scope
      });
    };
    Tween2.fromTo = function fromTo(targets, fromVars, toVars) {
      return _createTweenType(2, arguments);
    };
    Tween2.set = function set(targets, vars) {
      vars.duration = 0;
      vars.repeatDelay || (vars.repeat = 0);
      return new Tween2(targets, vars);
    };
    Tween2.killTweensOf = function killTweensOf(targets, props, onlyActive) {
      return _globalTimeline.killTweensOf(targets, props, onlyActive);
    };
    return Tween2;
  })(Animation);
  _setDefaults(Tween.prototype, {
    _targets: [],
    _lazy: 0,
    _startAt: 0,
    _op: 0,
    _onInit: 0
  });
  _forEachName("staggerTo,staggerFrom,staggerFromTo", function(name) {
    Tween[name] = function() {
      var tl = new Timeline(), params = _slice.call(arguments, 0);
      params.splice(name === "staggerFromTo" ? 5 : 4, 0, 0);
      return tl[name].apply(tl, params);
    };
  });
  var _setterPlain = function _setterPlain2(target, property, value) {
    return target[property] = value;
  };
  var _setterFunc = function _setterFunc2(target, property, value) {
    return target[property](value);
  };
  var _setterFuncWithParam = function _setterFuncWithParam2(target, property, value, data) {
    return target[property](data.fp, value);
  };
  var _setterAttribute = function _setterAttribute2(target, property, value) {
    return target.setAttribute(property, value);
  };
  var _getSetter = function _getSetter2(target, property) {
    return _isFunction(target[property]) ? _setterFunc : _isUndefined(target[property]) && target.setAttribute ? _setterAttribute : _setterPlain;
  };
  var _renderPlain = function _renderPlain2(ratio, data) {
    return data.set(data.t, data.p, Math.round((data.s + data.c * ratio) * 1e6) / 1e6, data);
  };
  var _renderBoolean = function _renderBoolean2(ratio, data) {
    return data.set(data.t, data.p, !!(data.s + data.c * ratio), data);
  };
  var _renderComplexString = function _renderComplexString2(ratio, data) {
    var pt = data._pt, s = "";
    if (!ratio && data.b) {
      s = data.b;
    } else if (ratio === 1 && data.e) {
      s = data.e;
    } else {
      while (pt) {
        s = pt.p + (pt.m ? pt.m(pt.s + pt.c * ratio) : Math.round((pt.s + pt.c * ratio) * 1e4) / 1e4) + s;
        pt = pt._next;
      }
      s += data.c;
    }
    data.set(data.t, data.p, s, data);
  };
  var _renderPropTweens = function _renderPropTweens2(ratio, data) {
    var pt = data._pt;
    while (pt) {
      pt.r(ratio, pt.d);
      pt = pt._next;
    }
  };
  var _addPluginModifier = function _addPluginModifier2(modifier, tween, target, property) {
    var pt = this._pt, next;
    while (pt) {
      next = pt._next;
      pt.p === property && pt.modifier(modifier, tween, target);
      pt = next;
    }
  };
  var _killPropTweensOf = function _killPropTweensOf2(property) {
    var pt = this._pt, hasNonDependentRemaining, next;
    while (pt) {
      next = pt._next;
      if (pt.p === property && !pt.op || pt.op === property) {
        _removeLinkedListItem(this, pt, "_pt");
      } else if (!pt.dep) {
        hasNonDependentRemaining = 1;
      }
      pt = next;
    }
    return !hasNonDependentRemaining;
  };
  var _setterWithModifier = function _setterWithModifier2(target, property, value, data) {
    data.mSet(target, property, data.m.call(data.tween, value, data.mt), data);
  };
  var _sortPropTweensByPriority = function _sortPropTweensByPriority2(parent) {
    var pt = parent._pt, next, pt2, first, last;
    while (pt) {
      next = pt._next;
      pt2 = first;
      while (pt2 && pt2.pr > pt.pr) {
        pt2 = pt2._next;
      }
      if (pt._prev = pt2 ? pt2._prev : last) {
        pt._prev._next = pt;
      } else {
        first = pt;
      }
      if (pt._next = pt2) {
        pt2._prev = pt;
      } else {
        last = pt;
      }
      pt = next;
    }
    parent._pt = first;
  };
  var PropTween = /* @__PURE__ */ (function() {
    function PropTween2(next, target, prop, start, change, renderer, data, setter, priority) {
      this.t = target;
      this.s = start;
      this.c = change;
      this.p = prop;
      this.r = renderer || _renderPlain;
      this.d = data || this;
      this.set = setter || _setterPlain;
      this.pr = priority || 0;
      this._next = next;
      if (next) {
        next._prev = this;
      }
    }
    var _proto4 = PropTween2.prototype;
    _proto4.modifier = function modifier(func, tween, target) {
      this.mSet = this.mSet || this.set;
      this.set = _setterWithModifier;
      this.m = func;
      this.mt = target;
      this.tween = tween;
    };
    return PropTween2;
  })();
  _forEachName(_callbackNames + "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse", function(name) {
    return _reservedProps[name] = 1;
  });
  _globals.TweenMax = _globals.TweenLite = Tween;
  _globals.TimelineLite = _globals.TimelineMax = Timeline;
  _globalTimeline = new Timeline({
    sortChildren: false,
    defaults: _defaults,
    autoRemoveChildren: true,
    id: "root",
    smoothChildTiming: true
  });
  _config.stringFilter = _colorStringFilter;
  var _media = [];
  var _listeners = {};
  var _emptyArray = [];
  var _lastMediaTime = 0;
  var _contextID = 0;
  var _dispatch = function _dispatch2(type) {
    return (_listeners[type] || _emptyArray).map(function(f) {
      return f();
    });
  };
  var _onMediaChange = function _onMediaChange2() {
    var time = Date.now(), matches = [];
    if (time - _lastMediaTime > 2) {
      _dispatch("matchMediaInit");
      _media.forEach(function(c) {
        var queries = c.queries, conditions = c.conditions, match, p, anyMatch, toggled;
        for (p in queries) {
          match = _win.matchMedia(queries[p]).matches;
          match && (anyMatch = 1);
          if (match !== conditions[p]) {
            conditions[p] = match;
            toggled = 1;
          }
        }
        if (toggled) {
          c.revert();
          anyMatch && matches.push(c);
        }
      });
      _dispatch("matchMediaRevert");
      matches.forEach(function(c) {
        return c.onMatch(c, function(func) {
          return c.add(null, func);
        });
      });
      _lastMediaTime = time;
      _dispatch("matchMedia");
    }
  };
  var Context = /* @__PURE__ */ (function() {
    function Context2(func, scope) {
      this.selector = scope && selector(scope);
      this.data = [];
      this._r = [];
      this.isReverted = false;
      this.id = _contextID++;
      func && this.add(func);
    }
    var _proto5 = Context2.prototype;
    _proto5.add = function add(name, func, scope) {
      if (_isFunction(name)) {
        scope = func;
        func = name;
        name = _isFunction;
      }
      var self = this, f = function f2() {
        var prev = _context, prevSelector = self.selector, result;
        prev && prev !== self && prev.data.push(self);
        scope && (self.selector = selector(scope));
        _context = self;
        result = func.apply(self, arguments);
        _isFunction(result) && self._r.push(result);
        _context = prev;
        self.selector = prevSelector;
        self.isReverted = false;
        return result;
      };
      self.last = f;
      return name === _isFunction ? f(self, function(func2) {
        return self.add(null, func2);
      }) : name ? self[name] = f : f;
    };
    _proto5.ignore = function ignore(func) {
      var prev = _context;
      _context = null;
      func(this);
      _context = prev;
    };
    _proto5.getTweens = function getTweens() {
      var a = [];
      this.data.forEach(function(e) {
        return e instanceof Context2 ? a.push.apply(a, e.getTweens()) : e instanceof Tween && !(e.parent && e.parent.data === "nested") && a.push(e);
      });
      return a;
    };
    _proto5.clear = function clear() {
      this._r.length = this.data.length = 0;
    };
    _proto5.kill = function kill(revert, matchMedia2) {
      var _this4 = this;
      if (revert) {
        (function() {
          var tweens = _this4.getTweens(), i2 = _this4.data.length, t;
          while (i2--) {
            t = _this4.data[i2];
            if (t.data === "isFlip") {
              t.revert();
              t.getChildren(true, true, false).forEach(function(tween) {
                return tweens.splice(tweens.indexOf(tween), 1);
              });
            }
          }
          tweens.map(function(t2) {
            return {
              g: t2._dur || t2._delay || t2._sat && !t2._sat.vars.immediateRender ? t2.globalTime(0) : -Infinity,
              t: t2
            };
          }).sort(function(a, b) {
            return b.g - a.g || -Infinity;
          }).forEach(function(o) {
            return o.t.revert(revert);
          });
          i2 = _this4.data.length;
          while (i2--) {
            t = _this4.data[i2];
            if (t instanceof Timeline) {
              if (t.data !== "nested") {
                t.scrollTrigger && t.scrollTrigger.revert();
                t.kill();
              }
            } else {
              !(t instanceof Tween) && t.revert && t.revert(revert);
            }
          }
          _this4._r.forEach(function(f) {
            return f(revert, _this4);
          });
          _this4.isReverted = true;
        })();
      } else {
        this.data.forEach(function(e) {
          return e.kill && e.kill();
        });
      }
      this.clear();
      if (matchMedia2) {
        var i = _media.length;
        while (i--) {
          _media[i].id === this.id && _media.splice(i, 1);
        }
        this._mqs && this._mqs.forEach(function(mq) {
          return mq.removeListener ? mq.removeListener(_onMediaChange) : mq.removeEventListener("change", _onMediaChange);
        });
        this._mqs = null;
      }
    };
    _proto5.revert = function revert(config3) {
      this.kill(config3 || {});
    };
    return Context2;
  })();
  var MatchMedia = /* @__PURE__ */ (function() {
    function MatchMedia2(scope) {
      this.contexts = [];
      this.scope = scope;
      _context && _context.data.push(this);
    }
    var _proto6 = MatchMedia2.prototype;
    _proto6.add = function add(conditions, func, scope) {
      _isObject(conditions) || (conditions = {
        matches: conditions
      });
      var context3 = new Context(0, scope || this.scope), cond = context3.conditions = {}, mq, p, active;
      _context && !context3.selector && (context3.selector = _context.selector);
      this.contexts.push(context3);
      func = context3.add("onMatch", func);
      context3.queries = conditions;
      for (p in conditions) {
        if (p === "all") {
          active = 1;
        } else {
          mq = _win.matchMedia(conditions[p]);
          if (mq) {
            _media.indexOf(context3) < 0 && _media.push(context3);
            (cond[p] = mq.matches) && (active = 1);
            mq.addListener ? mq.addListener(_onMediaChange) : mq.addEventListener("change", _onMediaChange);
            (context3._mqs || (context3._mqs = [])).push(mq);
          }
        }
      }
      active && func(context3, function(f) {
        return context3.add(null, f);
      });
      return this;
    };
    _proto6.revert = function revert(config3) {
      this.kill(config3 || {});
    };
    _proto6.kill = function kill(revert) {
      this.contexts.forEach(function(c) {
        return c.kill(revert, true);
      });
    };
    return MatchMedia2;
  })();
  var _gsap = {
    registerPlugin: function registerPlugin() {
      for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
        args[_key2] = arguments[_key2];
      }
      args.forEach(function(config3) {
        return _createPlugin(config3);
      });
    },
    timeline: function timeline(vars) {
      return new Timeline(vars);
    },
    getTweensOf: function getTweensOf(targets, onlyActive) {
      return _globalTimeline.getTweensOf(targets, onlyActive);
    },
    getProperty: function getProperty(target, property, unit, uncache) {
      _isString(target) && (target = toArray(target)[0]);
      var getter = _getCache(target || {}).get, format = unit ? _passThrough : _numericIfPossible;
      unit === "native" && (unit = "");
      return !target ? target : !property ? function(property2, unit2, uncache2) {
        return format((_plugins[property2] && _plugins[property2].get || getter)(target, property2, unit2, uncache2));
      } : format((_plugins[property] && _plugins[property].get || getter)(target, property, unit, uncache));
    },
    quickSetter: function quickSetter(target, property, unit) {
      target = toArray(target);
      if (target.length > 1) {
        var setters = target.map(function(t) {
          return gsap.quickSetter(t, property, unit);
        }), l = setters.length;
        return function(value) {
          var i = l;
          while (i--) {
            setters[i](value);
          }
        };
      }
      target = target[0] || {};
      var Plugin = _plugins[property], cache = _getCache(target), p = cache.harness && (cache.harness.aliases || {})[property] || property, setter = Plugin ? function(value) {
        var p2 = new Plugin();
        _quickTween._pt = 0;
        p2.init(target, unit ? value + unit : value, _quickTween, 0, [target]);
        p2.render(1, p2);
        _quickTween._pt && _renderPropTweens(1, _quickTween);
      } : cache.set(target, p);
      return Plugin ? setter : function(value) {
        return setter(target, p, unit ? value + unit : value, cache, 1);
      };
    },
    quickTo: function quickTo(target, property, vars) {
      var _setDefaults22;
      var tween = gsap.to(target, _setDefaults((_setDefaults22 = {}, _setDefaults22[property] = "+=0.1", _setDefaults22.paused = true, _setDefaults22.stagger = 0, _setDefaults22), vars || {})), func = function func2(value, start, startIsRelative) {
        return tween.resetTo(property, value, start, startIsRelative);
      };
      func.tween = tween;
      return func;
    },
    isTweening: function isTweening(targets) {
      return _globalTimeline.getTweensOf(targets, true).length > 0;
    },
    defaults: function defaults(value) {
      value && value.ease && (value.ease = _parseEase(value.ease, _defaults.ease));
      return _mergeDeep(_defaults, value || {});
    },
    config: function config2(value) {
      return _mergeDeep(_config, value || {});
    },
    registerEffect: function registerEffect(_ref3) {
      var name = _ref3.name, effect = _ref3.effect, plugins = _ref3.plugins, defaults2 = _ref3.defaults, extendTimeline = _ref3.extendTimeline;
      (plugins || "").split(",").forEach(function(pluginName) {
        return pluginName && !_plugins[pluginName] && !_globals[pluginName] && _warn(name + " effect requires " + pluginName + " plugin.");
      });
      _effects[name] = function(targets, vars, tl) {
        return effect(toArray(targets), _setDefaults(vars || {}, defaults2), tl);
      };
      if (extendTimeline) {
        Timeline.prototype[name] = function(targets, vars, position) {
          return this.add(_effects[name](targets, _isObject(vars) ? vars : (position = vars) && {}, this), position);
        };
      }
    },
    registerEase: function registerEase(name, ease) {
      _easeMap[name] = _parseEase(ease);
    },
    parseEase: function parseEase(ease, defaultEase) {
      return arguments.length ? _parseEase(ease, defaultEase) : _easeMap;
    },
    getById: function getById(id) {
      return _globalTimeline.getById(id);
    },
    exportRoot: function exportRoot(vars, includeDelayedCalls) {
      if (vars === void 0) {
        vars = {};
      }
      var tl = new Timeline(vars), child, next;
      tl.smoothChildTiming = _isNotFalse(vars.smoothChildTiming);
      _globalTimeline.remove(tl);
      tl._dp = 0;
      tl._time = tl._tTime = _globalTimeline._time;
      child = _globalTimeline._first;
      while (child) {
        next = child._next;
        if (includeDelayedCalls || !(!child._dur && child instanceof Tween && child.vars.onComplete === child._targets[0])) {
          _addToTimeline(tl, child, child._start - child._delay);
        }
        child = next;
      }
      _addToTimeline(_globalTimeline, tl, 0);
      return tl;
    },
    context: function context(func, scope) {
      return func ? new Context(func, scope) : _context;
    },
    matchMedia: function matchMedia(scope) {
      return new MatchMedia(scope);
    },
    matchMediaRefresh: function matchMediaRefresh() {
      return _media.forEach(function(c) {
        var cond = c.conditions, found, p;
        for (p in cond) {
          if (cond[p]) {
            cond[p] = false;
            found = 1;
          }
        }
        found && c.revert();
      }) || _onMediaChange();
    },
    addEventListener: function addEventListener(type, callback) {
      var a = _listeners[type] || (_listeners[type] = []);
      ~a.indexOf(callback) || a.push(callback);
    },
    removeEventListener: function removeEventListener(type, callback) {
      var a = _listeners[type], i = a && a.indexOf(callback);
      i >= 0 && a.splice(i, 1);
    },
    utils: {
      wrap,
      wrapYoyo,
      distribute,
      random,
      snap,
      normalize,
      getUnit,
      clamp,
      splitColor,
      toArray,
      selector,
      mapRange,
      pipe,
      unitize,
      interpolate,
      shuffle
    },
    install: _install,
    effects: _effects,
    ticker: _ticker,
    updateRoot: Timeline.updateRoot,
    plugins: _plugins,
    globalTimeline: _globalTimeline,
    core: {
      PropTween,
      globals: _addGlobal,
      Tween,
      Timeline,
      Animation,
      getCache: _getCache,
      _removeLinkedListItem,
      reverting: function reverting() {
        return _reverting;
      },
      context: function context2(toAdd) {
        if (toAdd && _context) {
          _context.data.push(toAdd);
          toAdd._ctx = _context;
        }
        return _context;
      },
      suppressOverwrites: function suppressOverwrites(value) {
        return _suppressOverwrites = value;
      }
    }
  };
  _forEachName("to,from,fromTo,delayedCall,set,killTweensOf", function(name) {
    return _gsap[name] = Tween[name];
  });
  _ticker.add(Timeline.updateRoot);
  _quickTween = _gsap.to({}, {
    duration: 0
  });
  var _getPluginPropTween = function _getPluginPropTween2(plugin, prop) {
    var pt = plugin._pt;
    while (pt && pt.p !== prop && pt.op !== prop && pt.fp !== prop) {
      pt = pt._next;
    }
    return pt;
  };
  var _addModifiers = function _addModifiers2(tween, modifiers) {
    var targets = tween._targets, p, i, pt;
    for (p in modifiers) {
      i = targets.length;
      while (i--) {
        pt = tween._ptLookup[i][p];
        if (pt && (pt = pt.d)) {
          if (pt._pt) {
            pt = _getPluginPropTween(pt, p);
          }
          pt && pt.modifier && pt.modifier(modifiers[p], tween, targets[i], p);
        }
      }
    }
  };
  var _buildModifierPlugin = function _buildModifierPlugin2(name, modifier) {
    return {
      name,
      headless: 1,
      rawVars: 1,
      //don't pre-process function-based values or "random()" strings.
      init: function init4(target, vars, tween) {
        tween._onInit = function(tween2) {
          var temp, p;
          if (_isString(vars)) {
            temp = {};
            _forEachName(vars, function(name2) {
              return temp[name2] = 1;
            });
            vars = temp;
          }
          if (modifier) {
            temp = {};
            for (p in vars) {
              temp[p] = modifier(vars[p]);
            }
            vars = temp;
          }
          _addModifiers(tween2, vars);
        };
      }
    };
  };
  var gsap = _gsap.registerPlugin({
    name: "attr",
    init: function init(target, vars, tween, index, targets) {
      var p, pt, v;
      this.tween = tween;
      for (p in vars) {
        v = target.getAttribute(p) || "";
        pt = this.add(target, "setAttribute", (v || 0) + "", vars[p], index, targets, 0, 0, p);
        pt.op = p;
        pt.b = v;
        this._props.push(p);
      }
    },
    render: function render(ratio, data) {
      var pt = data._pt;
      while (pt) {
        _reverting ? pt.set(pt.t, pt.p, pt.b, pt) : pt.r(ratio, pt.d);
        pt = pt._next;
      }
    }
  }, {
    name: "endArray",
    headless: 1,
    init: function init2(target, value) {
      var i = value.length;
      while (i--) {
        this.add(target, i, target[i] || 0, value[i], 0, 0, 0, 0, 0, 1);
      }
    }
  }, _buildModifierPlugin("roundProps", _roundModifier), _buildModifierPlugin("modifiers"), _buildModifierPlugin("snap", snap)) || _gsap;
  Tween.version = Timeline.version = gsap.version = "3.15.1";
  _coreReady = 1;
  _windowExists() && _wake();
  var Power0 = _easeMap.Power0;
  var Power1 = _easeMap.Power1;
  var Power2 = _easeMap.Power2;
  var Power3 = _easeMap.Power3;
  var Power4 = _easeMap.Power4;
  var Linear = _easeMap.Linear;
  var Quad = _easeMap.Quad;
  var Cubic = _easeMap.Cubic;
  var Quart = _easeMap.Quart;
  var Quint = _easeMap.Quint;
  var Strong = _easeMap.Strong;
  var Elastic = _easeMap.Elastic;
  var Back = _easeMap.Back;
  var SteppedEase = _easeMap.SteppedEase;
  var Bounce = _easeMap.Bounce;
  var Sine = _easeMap.Sine;
  var Expo = _easeMap.Expo;
  var Circ = _easeMap.Circ;

  // ../home/sandbox/node_modules/gsap/CSSPlugin.js
  var _win2;
  var _doc2;
  var _docElement;
  var _pluginInitted;
  var _tempDiv;
  var _tempDivStyler;
  var _recentSetterPlugin;
  var _reverting2;
  var _windowExists3 = function _windowExists4() {
    return typeof window !== "undefined";
  };
  var _transformProps = {};
  var _RAD2DEG = 180 / Math.PI;
  var _DEG2RAD = Math.PI / 180;
  var _atan2 = Math.atan2;
  var _bigNum2 = 1e8;
  var _capsExp = /([A-Z])/g;
  var _horizontalExp = /(left|right|width|margin|padding|x)/i;
  var _complexExp = /[\s,\(]\S/;
  var _propertyAliases = {
    autoAlpha: "opacity,visibility",
    scale: "scaleX,scaleY",
    alpha: "opacity"
  };
  var _renderCSSProp = function _renderCSSProp2(ratio, data) {
    return data.set(data.t, data.p, Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u, data);
  };
  var _renderPropWithEnd = function _renderPropWithEnd2(ratio, data) {
    return data.set(data.t, data.p, ratio === 1 ? data.e : Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u, data);
  };
  var _renderCSSPropWithBeginning = function _renderCSSPropWithBeginning2(ratio, data) {
    return data.set(data.t, data.p, ratio ? Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u : data.b, data);
  };
  var _renderCSSPropWithBeginningAndEnd = function _renderCSSPropWithBeginningAndEnd2(ratio, data) {
    return data.set(data.t, data.p, ratio === 1 ? data.e : ratio ? Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u : data.b, data);
  };
  var _renderRoundedCSSProp = function _renderRoundedCSSProp2(ratio, data) {
    var value = data.s + data.c * ratio;
    data.set(data.t, data.p, ~~(value + (value < 0 ? -0.5 : 0.5)) + data.u, data);
  };
  var _renderNonTweeningValue = function _renderNonTweeningValue2(ratio, data) {
    return data.set(data.t, data.p, ratio ? data.e : data.b, data);
  };
  var _renderNonTweeningValueOnlyAtEnd = function _renderNonTweeningValueOnlyAtEnd2(ratio, data) {
    return data.set(data.t, data.p, ratio !== 1 ? data.b : data.e, data);
  };
  var _setterCSSStyle = function _setterCSSStyle2(target, property, value) {
    return target.style[property] = value;
  };
  var _setterCSSProp = function _setterCSSProp2(target, property, value) {
    return target.style.setProperty(property, value);
  };
  var _setterTransform = function _setterTransform2(target, property, value) {
    return target._gsap[property] = value;
  };
  var _setterScale = function _setterScale2(target, property, value) {
    return target._gsap.scaleX = target._gsap.scaleY = value;
  };
  var _setterScaleWithRender = function _setterScaleWithRender2(target, property, value, data, ratio) {
    var cache = target._gsap;
    cache.scaleX = cache.scaleY = value;
    cache.renderTransform(ratio, cache);
  };
  var _setterTransformWithRender = function _setterTransformWithRender2(target, property, value, data, ratio) {
    var cache = target._gsap;
    cache[property] = value;
    cache.renderTransform(ratio, cache);
  };
  var _transformProp = "transform";
  var _transformOriginProp = _transformProp + "Origin";
  var _saveStyle = function _saveStyle2(property, isNotCSS) {
    var _this = this;
    var target = this.target, style = target.style, cache = target._gsap;
    if (property in _transformProps && style) {
      this.tfm = this.tfm || {};
      if (property !== "transform") {
        property = _propertyAliases[property] || property;
        ~property.indexOf(",") ? property.split(",").forEach(function(a) {
          return _this.tfm[a] = _get(target, a);
        }) : this.tfm[property] = cache.x ? cache[property] : _get(target, property);
        property === _transformOriginProp && (this.tfm.zOrigin = cache.zOrigin);
      } else {
        return _propertyAliases.transform.split(",").forEach(function(p) {
          return _saveStyle2.call(_this, p, isNotCSS);
        });
      }
      if (this.props.indexOf(_transformProp) >= 0) {
        return;
      }
      if (cache.svg) {
        this.svgo = target.getAttribute("data-svg-origin");
        this.props.push(_transformOriginProp, isNotCSS, "");
      }
      property = _transformProp;
    }
    (style || isNotCSS) && this.props.push(property, isNotCSS, style[property]);
  };
  var _removeIndependentTransforms = function _removeIndependentTransforms2(style) {
    if (style.translate) {
      style.removeProperty("translate");
      style.removeProperty("scale");
      style.removeProperty("rotate");
    }
  };
  var _revertStyle = function _revertStyle2() {
    var props = this.props, target = this.target, style = target.style, cache = target._gsap, i, p;
    for (i = 0; i < props.length; i += 3) {
      if (!props[i + 1]) {
        props[i + 2] ? style[props[i]] = props[i + 2] : style.removeProperty(props[i].substr(0, 2) === "--" ? props[i] : props[i].replace(_capsExp, "-$1").toLowerCase());
      } else if (props[i + 1] === 2) {
        target[props[i]](props[i + 2]);
      } else {
        target[props[i]] = props[i + 2];
      }
    }
    if (this.tfm) {
      for (p in this.tfm) {
        cache[p] = this.tfm[p];
      }
      if (cache.svg) {
        cache.renderTransform();
        target.setAttribute("data-svg-origin", this.svgo || "");
      }
      i = _reverting2();
      if ((!i || !i.isStart) && !style[_transformProp]) {
        _removeIndependentTransforms(style);
        if (cache.zOrigin && style[_transformOriginProp]) {
          style[_transformOriginProp] += " " + cache.zOrigin + "px";
          cache.zOrigin = 0;
          cache.renderTransform();
        }
        cache.uncache = 1;
      }
    }
  };
  var _getStyleSaver = function _getStyleSaver2(target, properties) {
    var saver = {
      target,
      props: [],
      revert: _revertStyle,
      save: _saveStyle
    };
    target._gsap || gsap.core.getCache(target);
    properties && target.style && target.nodeType && properties.split(",").forEach(function(p) {
      return saver.save(p);
    });
    return saver;
  };
  var _supports3D;
  var _createElement = function _createElement2(type, ns) {
    var e = _doc2.createElementNS ? _doc2.createElementNS((ns || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"), type) : _doc2.createElement(type);
    return e && e.style ? e : _doc2.createElement(type);
  };
  var _getComputedProperty = function _getComputedProperty2(target, property, skipPrefixFallback) {
    var cs = getComputedStyle(target);
    return cs[property] || cs.getPropertyValue(property.replace(_capsExp, "-$1").toLowerCase()) || cs.getPropertyValue(property) || !skipPrefixFallback && _getComputedProperty2(target, _checkPropPrefix(property) || property, 1) || "";
  };
  var _prefixes = "O,Moz,ms,Ms,Webkit".split(",");
  var _checkPropPrefix = function _checkPropPrefix2(property, element, preferPrefix) {
    var e = element || _tempDiv, s = e.style, i = 5;
    if (property in s && !preferPrefix) {
      return property;
    }
    property = property.charAt(0).toUpperCase() + property.substr(1);
    while (i-- && !(_prefixes[i] + property in s)) {
    }
    return i < 0 ? null : (i === 3 ? "ms" : i >= 0 ? _prefixes[i] : "") + property;
  };
  var _initCore = function _initCore2() {
    if (_windowExists3() && window.document) {
      _win2 = window;
      _doc2 = _win2.document;
      _docElement = _doc2.documentElement;
      _tempDiv = _createElement("div") || {
        style: {}
      };
      _tempDivStyler = _createElement("div");
      _transformProp = _checkPropPrefix(_transformProp);
      _transformOriginProp = _transformProp + "Origin";
      _tempDiv.style.cssText = "border-width:0;line-height:0;position:absolute;padding:0";
      _supports3D = !!_checkPropPrefix("perspective");
      _reverting2 = gsap.core.reverting;
      _pluginInitted = 1;
    }
  };
  var _getReparentedCloneBBox = function _getReparentedCloneBBox2(target) {
    var owner = target.ownerSVGElement, svg = _createElement("svg", owner && owner.getAttribute("xmlns") || "http://www.w3.org/2000/svg"), clone = target.cloneNode(true), bbox;
    clone.style.display = "block";
    svg.appendChild(clone);
    _docElement.appendChild(svg);
    try {
      bbox = clone.getBBox();
    } catch (e) {
    }
    svg.removeChild(clone);
    _docElement.removeChild(svg);
    return bbox;
  };
  var _getAttributeFallbacks = function _getAttributeFallbacks2(target, attributesArray) {
    var i = attributesArray.length;
    while (i--) {
      if (target.hasAttribute(attributesArray[i])) {
        return target.getAttribute(attributesArray[i]);
      }
    }
  };
  var _getBBox = function _getBBox2(target) {
    var bounds, cloned;
    try {
      bounds = target.getBBox();
    } catch (error) {
      bounds = _getReparentedCloneBBox(target);
      cloned = 1;
    }
    bounds && (bounds.width || bounds.height) || cloned || (bounds = _getReparentedCloneBBox(target));
    return bounds && !bounds.width && !bounds.x && !bounds.y ? {
      x: +_getAttributeFallbacks(target, ["x", "cx", "x1"]) || 0,
      y: +_getAttributeFallbacks(target, ["y", "cy", "y1"]) || 0,
      width: 0,
      height: 0
    } : bounds;
  };
  var _isSVG = function _isSVG2(e) {
    return !!(e.getCTM && (!e.parentNode || e.ownerSVGElement) && _getBBox(e));
  };
  var _removeProperty = function _removeProperty2(target, property) {
    if (property) {
      var style = target.style, first2Chars;
      if (property in _transformProps && property !== _transformOriginProp) {
        property = _transformProp;
      }
      if (style.removeProperty) {
        first2Chars = property.substr(0, 2);
        if (first2Chars === "ms" || property.substr(0, 6) === "webkit") {
          property = "-" + property;
        }
        style.removeProperty(first2Chars === "--" ? property : property.replace(_capsExp, "-$1").toLowerCase());
      } else {
        style.removeAttribute(property);
      }
    }
  };
  var _addNonTweeningPT = function _addNonTweeningPT2(plugin, target, property, beginning, end, onlySetAtEnd) {
    var pt = new PropTween(plugin._pt, target, property, 0, 1, onlySetAtEnd ? _renderNonTweeningValueOnlyAtEnd : _renderNonTweeningValue);
    plugin._pt = pt;
    pt.b = beginning;
    pt.e = end;
    plugin._props.push(property);
    return pt;
  };
  var _nonConvertibleUnits = {
    deg: 1,
    rad: 1,
    turn: 1
  };
  var _nonStandardLayouts = {
    grid: 1,
    flex: 1
  };
  var _convertToUnit = function _convertToUnit2(target, property, value, unit) {
    var curValue = parseFloat(value) || 0, curUnit = (value + "").trim().substr((curValue + "").length) || "px", style = _tempDiv.style, horizontal = _horizontalExp.test(property), isRootSVG = target.tagName.toLowerCase() === "svg", measureProperty = (isRootSVG ? "client" : "offset") + (horizontal ? "Width" : "Height"), amount = 100, toPixels = unit === "px", toPercent = unit === "%", px, parent, cache, isSVG;
    if (unit === curUnit || !curValue || _nonConvertibleUnits[unit] || _nonConvertibleUnits[curUnit]) {
      return curValue;
    }
    curUnit !== "px" && !toPixels && (curValue = _convertToUnit2(target, property, value, "px"));
    isSVG = target.getCTM && _isSVG(target);
    if ((toPercent || curUnit === "%") && (_transformProps[property] || ~property.indexOf("adius"))) {
      px = isSVG ? target.getBBox()[horizontal ? "width" : "height"] : target[measureProperty];
      return _round(toPercent ? curValue / px * amount : curValue / 100 * px);
    }
    style[horizontal ? "width" : "height"] = amount + (toPixels ? curUnit : unit);
    parent = unit !== "rem" && ~property.indexOf("adius") || unit === "em" && target.appendChild && !isRootSVG ? target : target.parentNode;
    if (isSVG) {
      parent = (target.ownerSVGElement || {}).parentNode;
    }
    if (!parent || parent === _doc2 || !parent.appendChild) {
      parent = _doc2.body;
    }
    cache = parent._gsap;
    if (cache && toPercent && cache.width && horizontal && cache.time === _ticker.time && !cache.uncache) {
      return _round(curValue / cache.width * amount);
    } else {
      if (toPercent && (property === "height" || property === "width")) {
        var v = target.style[property];
        target.style[property] = amount + unit;
        px = target[measureProperty];
        v ? target.style[property] = v : _removeProperty(target, property);
      } else {
        (toPercent || curUnit === "%") && !_nonStandardLayouts[_getComputedProperty(parent, "display")] && (style.position = _getComputedProperty(target, "position"));
        parent === target && (style.position = "static");
        parent.appendChild(_tempDiv);
        px = _tempDiv[measureProperty];
        parent.removeChild(_tempDiv);
        style.position = "absolute";
      }
      if (horizontal && toPercent) {
        cache = _getCache(parent);
        cache.time = _ticker.time;
        cache.width = parent[measureProperty];
      }
    }
    return _round(toPixels ? px * curValue / amount : px && curValue ? amount / px * curValue : 0);
  };
  var _get = function _get2(target, property, unit, uncache) {
    var value;
    _pluginInitted || _initCore();
    if (property in _propertyAliases && property !== "transform") {
      property = _propertyAliases[property];
      if (~property.indexOf(",")) {
        property = property.split(",")[0];
      }
    }
    if (_transformProps[property] && property !== "transform") {
      value = _parseTransform(target, uncache);
      value = property !== "transformOrigin" ? value[property] : value.svg ? value.origin : _firstTwoOnly(_getComputedProperty(target, _transformOriginProp)) + " " + value.zOrigin + "px";
    } else {
      value = target.style[property];
      if (!value || value === "auto" || uncache || ~(value + "").indexOf("calc(")) {
        value = _specialProps[property] && _specialProps[property](target, property, unit) || _getComputedProperty(target, property) || _getProperty(target, property) || (property === "opacity" ? 1 : 0);
      }
    }
    return unit && !~(value + "").trim().indexOf(" ") ? _convertToUnit(target, property, value, unit) + unit : value;
  };
  var _tweenComplexCSSString = function _tweenComplexCSSString2(target, prop, start, end) {
    if (!start || start === "none") {
      var p = _checkPropPrefix(prop, target, 1), s = p && _getComputedProperty(target, p, 1);
      if (s && s !== start) {
        prop = p;
        start = s;
      } else if (prop === "borderColor") {
        start = _getComputedProperty(target, "borderTopColor");
      }
    }
    var pt = new PropTween(this._pt, target.style, prop, 0, 1, _renderComplexString), index = 0, matchIndex = 0, a, result, startValues, startNum, color, startValue, endValue, endNum, chunk, endUnit, startUnit, endValues;
    pt.b = start;
    pt.e = end;
    start += "";
    end += "";
    if (end.substring(0, 6) === "var(--") {
      end = _getComputedProperty(target, end.substring(4, end.indexOf(")")));
    }
    if (end === "auto") {
      startValue = target.style[prop];
      target.style[prop] = end;
      end = _getComputedProperty(target, prop) || end;
      startValue ? target.style[prop] = startValue : _removeProperty(target, prop);
    }
    a = [start, end];
    _colorStringFilter(a);
    start = a[0];
    end = a[1];
    startValues = start.match(_numWithUnitExp) || [];
    endValues = end.match(_numWithUnitExp) || [];
    if (endValues.length) {
      while (result = _numWithUnitExp.exec(end)) {
        endValue = result[0];
        chunk = end.substring(index, result.index);
        if (color) {
          color = (color + 1) % 5;
        } else if (chunk.substr(-5) === "rgba(" || chunk.substr(-5) === "hsla(") {
          color = 1;
        }
        if (endValue !== (startValue = startValues[matchIndex++] || "")) {
          startNum = parseFloat(startValue) || 0;
          startUnit = startValue.substr((startNum + "").length);
          endValue.charAt(1) === "=" && (endValue = _parseRelative(startNum, endValue) + startUnit);
          endNum = parseFloat(endValue);
          endUnit = endValue.substr((endNum + "").length);
          index = _numWithUnitExp.lastIndex - endUnit.length;
          if (!endUnit) {
            endUnit = endUnit || _config.units[prop] || startUnit;
            if (index === end.length) {
              end += endUnit;
              pt.e += endUnit;
            }
          }
          if (startUnit !== endUnit) {
            startNum = _convertToUnit(target, prop, startValue, endUnit) || 0;
          }
          pt._pt = {
            _next: pt._pt,
            p: chunk || matchIndex === 1 ? chunk : ",",
            //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
            s: startNum,
            c: endNum - startNum,
            m: color && color < 4 || prop === "zIndex" ? Math.round : 0
          };
        }
      }
      pt.c = index < end.length ? end.substring(index, end.length) : "";
    } else {
      pt.r = prop === "display" && end === "none" ? _renderNonTweeningValueOnlyAtEnd : _renderNonTweeningValue;
    }
    _relExp.test(end) && (pt.e = 0);
    this._pt = pt;
    return pt;
  };
  var _keywordToPercent = {
    top: "0%",
    bottom: "100%",
    left: "0%",
    right: "100%",
    center: "50%"
  };
  var _convertKeywordsToPercentages = function _convertKeywordsToPercentages2(value) {
    var split = value.split(" "), x = split[0], y = split[1] || "50%";
    if (x === "top" || x === "bottom" || y === "left" || y === "right") {
      value = x;
      x = y;
      y = value;
    }
    split[0] = _keywordToPercent[x] || x;
    split[1] = _keywordToPercent[y] || y;
    return split.join(" ");
  };
  var _renderClearProps = function _renderClearProps2(ratio, data) {
    if (data.tween && data.tween._time === data.tween._dur) {
      var target = data.t, style = target.style, props = data.u, cache = target._gsap, prop, clearTransforms, i;
      if (props === "all" || props === true) {
        style.cssText = "";
        clearTransforms = 1;
      } else {
        props = props.split(",");
        i = props.length;
        while (--i > -1) {
          prop = props[i];
          if (_transformProps[prop]) {
            clearTransforms = 1;
            prop = prop === "transformOrigin" ? _transformOriginProp : _transformProp;
          }
          _removeProperty(target, prop);
        }
      }
      if (clearTransforms) {
        _removeProperty(target, _transformProp);
        if (cache) {
          cache.svg && target.removeAttribute("transform");
          style.scale = style.rotate = style.translate = "none";
          _parseTransform(target, 1);
          cache.uncache = 1;
          _removeIndependentTransforms(style);
        }
      }
    }
  };
  var _specialProps = {
    clearProps: function clearProps(plugin, target, property, endValue, tween) {
      if (tween.data !== "isFromStart") {
        var pt = plugin._pt = new PropTween(plugin._pt, target, property, 0, 0, _renderClearProps);
        pt.u = endValue;
        pt.pr = -10;
        pt.tween = tween;
        plugin._props.push(property);
        return 1;
      }
    }
    /* className feature (about 0.4kb gzipped).
    , className(plugin, target, property, endValue, tween) {
    	let _renderClassName = (ratio, data) => {
    			data.css.render(ratio, data.css);
    			if (!ratio || ratio === 1) {
    				let inline = data.rmv,
    					target = data.t,
    					p;
    				target.setAttribute("class", ratio ? data.e : data.b);
    				for (p in inline) {
    					_removeProperty(target, p);
    				}
    			}
    		},
    		_getAllStyles = (target) => {
    			let styles = {},
    				computed = getComputedStyle(target),
    				p;
    			for (p in computed) {
    				if (isNaN(p) && p !== "cssText" && p !== "length") {
    					styles[p] = computed[p];
    				}
    			}
    			_setDefaults(styles, _parseTransform(target, 1));
    			return styles;
    		},
    		startClassList = target.getAttribute("class"),
    		style = target.style,
    		cssText = style.cssText,
    		cache = target._gsap,
    		classPT = cache.classPT,
    		inlineToRemoveAtEnd = {},
    		data = {t:target, plugin:plugin, rmv:inlineToRemoveAtEnd, b:startClassList, e:(endValue.charAt(1) !== "=") ? endValue : startClassList.replace(new RegExp("(?:\\s|^)" + endValue.substr(2) + "(?![\\w-])"), "") + ((endValue.charAt(0) === "+") ? " " + endValue.substr(2) : "")},
    		changingVars = {},
    		startVars = _getAllStyles(target),
    		transformRelated = /(transform|perspective)/i,
    		endVars, p;
    	if (classPT) {
    		classPT.r(1, classPT.d);
    		_removeLinkedListItem(classPT.d.plugin, classPT, "_pt");
    	}
    	target.setAttribute("class", data.e);
    	endVars = _getAllStyles(target, true);
    	target.setAttribute("class", startClassList);
    	for (p in endVars) {
    		if (endVars[p] !== startVars[p] && !transformRelated.test(p)) {
    			changingVars[p] = endVars[p];
    			if (!style[p] && style[p] !== "0") {
    				inlineToRemoveAtEnd[p] = 1;
    			}
    		}
    	}
    	cache.classPT = plugin._pt = new PropTween(plugin._pt, target, "className", 0, 0, _renderClassName, data, 0, -11);
    	if (style.cssText !== cssText) { //only apply if things change. Otherwise, in cases like a background-image that's pulled dynamically, it could cause a refresh. See https://gsap.com/forums/topic/20368-possible-gsap-bug-switching-classnames-in-chrome/.
    		style.cssText = cssText; //we recorded cssText before we swapped classes and ran _getAllStyles() because in cases when a className tween is overwritten, we remove all the related tweening properties from that class change (otherwise class-specific stuff can't override properties we've directly set on the target's style object due to specificity).
    	}
    	_parseTransform(target, true); //to clear the caching of transforms
    	data.css = new gsap.plugins.css();
    	data.css.init(target, changingVars, tween);
    	plugin._props.push(...data.css._props);
    	return 1;
    }
    */
  };
  var _identity2DMatrix = [1, 0, 0, 1, 0, 0];
  var _rotationalProperties = {};
  var _isNullTransform = function _isNullTransform2(value) {
    return value === "matrix(1, 0, 0, 1, 0, 0)" || value === "none" || !value;
  };
  var _getComputedTransformMatrixAsArray = function _getComputedTransformMatrixAsArray2(target) {
    var matrixString = _getComputedProperty(target, _transformProp);
    return _isNullTransform(matrixString) ? _identity2DMatrix : matrixString.substr(7).match(_numExp).map(_round);
  };
  var _getMatrix = function _getMatrix2(target, force2D) {
    var cache = target._gsap || _getCache(target), style = target.style, matrix = _getComputedTransformMatrixAsArray(target), parent, nextSibling, temp, addedToDOM;
    if (cache.svg && target.getAttribute("transform")) {
      temp = target.transform.baseVal.consolidate().matrix;
      matrix = [temp.a, temp.b, temp.c, temp.d, temp.e, temp.f];
      return matrix.join(",") === "1,0,0,1,0,0" ? _identity2DMatrix : matrix;
    } else if (matrix === _identity2DMatrix && !target.offsetParent && target !== _docElement && !cache.svg) {
      temp = style.display;
      style.display = "block";
      parent = target.parentNode;
      if (!parent || !target.offsetParent && !target.getBoundingClientRect().width) {
        addedToDOM = 1;
        nextSibling = target.nextElementSibling;
        _docElement.appendChild(target);
      }
      matrix = _getComputedTransformMatrixAsArray(target);
      temp ? style.display = temp : _removeProperty(target, "display");
      if (addedToDOM) {
        nextSibling ? parent.insertBefore(target, nextSibling) : parent ? parent.appendChild(target) : _docElement.removeChild(target);
      }
    }
    return force2D && matrix.length > 6 ? [matrix[0], matrix[1], matrix[4], matrix[5], matrix[12], matrix[13]] : matrix;
  };
  var _applySVGOrigin = function _applySVGOrigin2(target, origin, originIsAbsolute, smooth, matrixArray, pluginToAddPropTweensTo) {
    var cache = target._gsap, matrix = matrixArray || _getMatrix(target, true), xOriginOld = cache.xOrigin || 0, yOriginOld = cache.yOrigin || 0, xOffsetOld = cache.xOffset || 0, yOffsetOld = cache.yOffset || 0, a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3], tx = matrix[4], ty = matrix[5], originSplit = origin.split(" "), xOrigin = parseFloat(originSplit[0]) || 0, yOrigin = parseFloat(originSplit[1]) || 0, bounds, determinant, x, y;
    if (!originIsAbsolute) {
      bounds = _getBBox(target);
      xOrigin = bounds.x + (~originSplit[0].indexOf("%") ? xOrigin / 100 * bounds.width : xOrigin);
      yOrigin = bounds.y + (~(originSplit[1] || originSplit[0]).indexOf("%") ? yOrigin / 100 * bounds.height : yOrigin);
    } else if (matrix !== _identity2DMatrix && (determinant = a * d - b * c)) {
      x = xOrigin * (d / determinant) + yOrigin * (-c / determinant) + (c * ty - d * tx) / determinant;
      y = xOrigin * (-b / determinant) + yOrigin * (a / determinant) - (a * ty - b * tx) / determinant;
      xOrigin = x;
      yOrigin = y;
    }
    if (smooth || smooth !== false && cache.smooth) {
      tx = xOrigin - xOriginOld;
      ty = yOrigin - yOriginOld;
      cache.xOffset = xOffsetOld + (tx * a + ty * c) - tx;
      cache.yOffset = yOffsetOld + (tx * b + ty * d) - ty;
    } else {
      cache.xOffset = cache.yOffset = 0;
    }
    cache.xOrigin = xOrigin;
    cache.yOrigin = yOrigin;
    cache.smooth = !!smooth;
    cache.origin = origin;
    cache.originIsAbsolute = !!originIsAbsolute;
    target.style[_transformOriginProp] = "0px 0px";
    if (pluginToAddPropTweensTo) {
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "xOrigin", xOriginOld, xOrigin);
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "yOrigin", yOriginOld, yOrigin);
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "xOffset", xOffsetOld, cache.xOffset);
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "yOffset", yOffsetOld, cache.yOffset);
    }
    target.setAttribute("data-svg-origin", xOrigin + " " + yOrigin);
  };
  var _parseTransform = function _parseTransform2(target, uncache) {
    var cache = target._gsap || new GSCache(target);
    if ("x" in cache && !uncache && !cache.uncache) {
      return cache;
    }
    var style = target.style, invertedScaleX = cache.scaleX < 0, px = "px", deg = "deg", cs = getComputedStyle(target), origin = _getComputedProperty(target, _transformOriginProp) || "0", x, y, z, scaleX, scaleY, rotation, rotationX, rotationY, skewX, skewY, perspective, xOrigin, yOrigin, matrix, angle, cos, sin, a, b, c, d, a12, a22, t1, t2, t3, a13, a23, a33, a42, a43, a32;
    x = y = z = rotation = rotationX = rotationY = skewX = skewY = perspective = 0;
    scaleX = scaleY = 1;
    cache.svg = !!(target.getCTM && _isSVG(target));
    if (cs.translate) {
      if (cs.translate !== "none" || cs.scale !== "none" || cs.rotate !== "none") {
        style[_transformProp] = (cs.translate !== "none" ? "translate3d(" + (cs.translate + " 0 0").split(" ").slice(0, 3).join(", ") + ") " : "") + (cs.rotate !== "none" ? "rotate(" + cs.rotate + ") " : "") + (cs.scale !== "none" ? "scale(" + cs.scale.split(" ").join(",") + ") " : "") + (cs[_transformProp] !== "none" ? cs[_transformProp] : "");
      }
      style.scale = style.rotate = style.translate = "none";
    }
    matrix = _getMatrix(target, cache.svg);
    if (cache.svg) {
      if (cache.uncache) {
        t2 = target.getBBox();
        origin = cache.xOrigin - t2.x + "px " + (cache.yOrigin - t2.y) + "px";
        t1 = "";
      } else {
        t1 = !uncache && target.getAttribute("data-svg-origin");
      }
      _applySVGOrigin(target, t1 || origin, !!t1 || cache.originIsAbsolute, cache.smooth !== false, matrix);
    }
    xOrigin = cache.xOrigin || 0;
    yOrigin = cache.yOrigin || 0;
    if (matrix !== _identity2DMatrix) {
      a = matrix[0];
      b = matrix[1];
      c = matrix[2];
      d = matrix[3];
      x = a12 = matrix[4];
      y = a22 = matrix[5];
      if (matrix.length === 6) {
        scaleX = Math.sqrt(a * a + b * b);
        scaleY = Math.sqrt(d * d + c * c);
        rotation = a || b ? _atan2(b, a) * _RAD2DEG : 0;
        skewX = c || d ? _atan2(c, d) * _RAD2DEG + rotation : 0;
        skewX && (scaleY *= Math.abs(Math.cos(skewX * _DEG2RAD)));
        if (cache.svg) {
          x -= xOrigin - (xOrigin * a + yOrigin * c);
          y -= yOrigin - (xOrigin * b + yOrigin * d);
        }
      } else {
        a32 = matrix[6];
        a42 = matrix[7];
        a13 = matrix[8];
        a23 = matrix[9];
        a33 = matrix[10];
        a43 = matrix[11];
        x = matrix[12];
        y = matrix[13];
        z = matrix[14];
        angle = _atan2(a32, a33);
        rotationX = angle * _RAD2DEG;
        if (angle) {
          cos = Math.cos(-angle);
          sin = Math.sin(-angle);
          t1 = a12 * cos + a13 * sin;
          t2 = a22 * cos + a23 * sin;
          t3 = a32 * cos + a33 * sin;
          a13 = a12 * -sin + a13 * cos;
          a23 = a22 * -sin + a23 * cos;
          a33 = a32 * -sin + a33 * cos;
          a43 = a42 * -sin + a43 * cos;
          a12 = t1;
          a22 = t2;
          a32 = t3;
        }
        angle = _atan2(-c, a33);
        rotationY = angle * _RAD2DEG;
        if (angle) {
          cos = Math.cos(-angle);
          sin = Math.sin(-angle);
          t1 = a * cos - a13 * sin;
          t2 = b * cos - a23 * sin;
          t3 = c * cos - a33 * sin;
          a43 = d * sin + a43 * cos;
          a = t1;
          b = t2;
          c = t3;
        }
        angle = _atan2(b, a);
        rotation = angle * _RAD2DEG;
        if (angle) {
          cos = Math.cos(angle);
          sin = Math.sin(angle);
          t1 = a * cos + b * sin;
          t2 = a12 * cos + a22 * sin;
          b = b * cos - a * sin;
          a22 = a22 * cos - a12 * sin;
          a = t1;
          a12 = t2;
        }
        if (rotationX && Math.abs(rotationX) + Math.abs(rotation) > 359.9) {
          rotationX = rotation = 0;
          rotationY = 180 - rotationY;
        }
        scaleX = _round(Math.sqrt(a * a + b * b + c * c));
        scaleY = _round(Math.sqrt(a22 * a22 + a32 * a32));
        angle = _atan2(a12, a22);
        skewX = Math.abs(angle) > 2e-4 ? angle * _RAD2DEG : 0;
        perspective = a43 ? 1 / (a43 < 0 ? -a43 : a43) : 0;
      }
      if (cache.svg) {
        t1 = target.getAttribute("transform");
        cache.forceCSS = target.setAttribute("transform", "") || !_isNullTransform(_getComputedProperty(target, _transformProp));
        t1 && target.setAttribute("transform", t1);
      }
    }
    if (Math.abs(skewX) > 90 && Math.abs(skewX) < 270) {
      if (invertedScaleX) {
        scaleX *= -1;
        skewX += rotation <= 0 ? 180 : -180;
        rotation += rotation <= 0 ? 180 : -180;
      } else {
        scaleY *= -1;
        skewX += skewX <= 0 ? 180 : -180;
      }
    }
    uncache = uncache || cache.uncache;
    cache.x = x - ((cache.xPercent = x && (!uncache && cache.xPercent || (Math.round(target.offsetWidth / 2) === Math.round(-x) ? -50 : 0))) ? target.offsetWidth * cache.xPercent / 100 : 0) + px;
    cache.y = y - ((cache.yPercent = y && (!uncache && cache.yPercent || (Math.round(target.offsetHeight / 2) === Math.round(-y) ? -50 : 0))) ? target.offsetHeight * cache.yPercent / 100 : 0) + px;
    cache.z = z + px;
    cache.scaleX = _round(scaleX);
    cache.scaleY = _round(scaleY);
    cache.rotation = _round(rotation) + deg;
    cache.rotationX = _round(rotationX) + deg;
    cache.rotationY = _round(rotationY) + deg;
    cache.skewX = skewX + deg;
    cache.skewY = skewY + deg;
    cache.transformPerspective = perspective + px;
    if (cache.zOrigin = parseFloat(origin.split(" ")[2]) || !uncache && cache.zOrigin || 0) {
      style[_transformOriginProp] = _firstTwoOnly(origin);
    }
    cache.xOffset = cache.yOffset = 0;
    cache.force3D = _config.force3D;
    cache.renderTransform = cache.svg ? _renderSVGTransforms : _supports3D ? _renderCSSTransforms : _renderNon3DTransforms;
    cache.uncache = 0;
    return cache;
  };
  var _firstTwoOnly = function _firstTwoOnly2(value) {
    return (value = value.split(" "))[0] + " " + value[1];
  };
  var _addPxTranslate = function _addPxTranslate2(target, start, value) {
    var unit = getUnit(start);
    return _round(parseFloat(start) + parseFloat(_convertToUnit(target, "x", value + "px", unit))) + unit;
  };
  var _renderNon3DTransforms = function _renderNon3DTransforms2(ratio, cache) {
    cache.z = "0px";
    cache.rotationY = cache.rotationX = "0deg";
    cache.force3D = 0;
    _renderCSSTransforms(ratio, cache);
  };
  var _zeroDeg = "0deg";
  var _zeroPx = "0px";
  var _endParenthesis = ") ";
  var _renderCSSTransforms = function _renderCSSTransforms2(ratio, cache) {
    var _ref = cache || this, xPercent = _ref.xPercent, yPercent = _ref.yPercent, x = _ref.x, y = _ref.y, z = _ref.z, rotation = _ref.rotation, rotationY = _ref.rotationY, rotationX = _ref.rotationX, skewX = _ref.skewX, skewY = _ref.skewY, scaleX = _ref.scaleX, scaleY = _ref.scaleY, transformPerspective = _ref.transformPerspective, force3D = _ref.force3D, target = _ref.target, zOrigin = _ref.zOrigin, transforms = "", use3D = force3D === "auto" && ratio && ratio !== 1 || force3D === true;
    if (zOrigin && (rotationX !== _zeroDeg || rotationY !== _zeroDeg)) {
      var angle = parseFloat(rotationY) * _DEG2RAD, a13 = Math.sin(angle), a33 = Math.cos(angle), cos;
      angle = parseFloat(rotationX) * _DEG2RAD;
      cos = Math.cos(angle);
      x = _addPxTranslate(target, x, a13 * cos * -zOrigin);
      y = _addPxTranslate(target, y, -Math.sin(angle) * -zOrigin);
      z = _addPxTranslate(target, z, a33 * cos * -zOrigin + zOrigin);
    }
    if (transformPerspective !== _zeroPx) {
      transforms += "perspective(" + transformPerspective + _endParenthesis;
    }
    if (xPercent || yPercent) {
      transforms += "translate(" + xPercent + "%, " + yPercent + "%) ";
    }
    if (use3D || x !== _zeroPx || y !== _zeroPx || z !== _zeroPx) {
      transforms += z !== _zeroPx || use3D ? "translate3d(" + x + ", " + y + ", " + z + ") " : "translate(" + x + ", " + y + _endParenthesis;
    }
    if (rotation !== _zeroDeg) {
      transforms += "rotate(" + rotation + _endParenthesis;
    }
    if (rotationY !== _zeroDeg) {
      transforms += "rotateY(" + rotationY + _endParenthesis;
    }
    if (rotationX !== _zeroDeg) {
      transforms += "rotateX(" + rotationX + _endParenthesis;
    }
    if (skewX !== _zeroDeg || skewY !== _zeroDeg) {
      transforms += "skew(" + skewX + ", " + skewY + _endParenthesis;
    }
    if (scaleX !== 1 || scaleY !== 1) {
      transforms += "scale(" + scaleX + ", " + scaleY + _endParenthesis;
    }
    target.style[_transformProp] = transforms || "translate(0, 0)";
  };
  var _renderSVGTransforms = function _renderSVGTransforms2(ratio, cache) {
    var _ref2 = cache || this, xPercent = _ref2.xPercent, yPercent = _ref2.yPercent, x = _ref2.x, y = _ref2.y, rotation = _ref2.rotation, skewX = _ref2.skewX, skewY = _ref2.skewY, scaleX = _ref2.scaleX, scaleY = _ref2.scaleY, target = _ref2.target, xOrigin = _ref2.xOrigin, yOrigin = _ref2.yOrigin, xOffset = _ref2.xOffset, yOffset = _ref2.yOffset, forceCSS = _ref2.forceCSS, tx = parseFloat(x), ty = parseFloat(y), a11, a21, a12, a22, temp;
    rotation = parseFloat(rotation);
    skewX = parseFloat(skewX);
    skewY = parseFloat(skewY);
    if (skewY) {
      skewY = parseFloat(skewY);
      skewX += skewY;
      rotation += skewY;
    }
    if (rotation || skewX) {
      rotation *= _DEG2RAD;
      skewX *= _DEG2RAD;
      a11 = Math.cos(rotation) * scaleX;
      a21 = Math.sin(rotation) * scaleX;
      a12 = Math.sin(rotation - skewX) * -scaleY;
      a22 = Math.cos(rotation - skewX) * scaleY;
      if (skewX) {
        skewY *= _DEG2RAD;
        temp = Math.tan(skewX - skewY);
        temp = Math.sqrt(1 + temp * temp);
        a12 *= temp;
        a22 *= temp;
        if (skewY) {
          temp = Math.tan(skewY);
          temp = Math.sqrt(1 + temp * temp);
          a11 *= temp;
          a21 *= temp;
        }
      }
      a11 = _round(a11);
      a21 = _round(a21);
      a12 = _round(a12);
      a22 = _round(a22);
    } else {
      a11 = scaleX;
      a22 = scaleY;
      a21 = a12 = 0;
    }
    if (tx && !~(x + "").indexOf("px") || ty && !~(y + "").indexOf("px")) {
      tx = _convertToUnit(target, "x", x, "px");
      ty = _convertToUnit(target, "y", y, "px");
    }
    if (xOrigin || yOrigin || xOffset || yOffset) {
      tx = _round(tx + xOrigin - (xOrigin * a11 + yOrigin * a12) + xOffset);
      ty = _round(ty + yOrigin - (xOrigin * a21 + yOrigin * a22) + yOffset);
    }
    if (xPercent || yPercent) {
      temp = target.getBBox();
      tx = _round(tx + xPercent / 100 * temp.width);
      ty = _round(ty + yPercent / 100 * temp.height);
    }
    temp = "matrix(" + a11 + "," + a21 + "," + a12 + "," + a22 + "," + tx + "," + ty + ")";
    target.setAttribute("transform", temp);
    forceCSS && (target.style[_transformProp] = temp);
  };
  var _addRotationalPropTween = function _addRotationalPropTween2(plugin, target, property, startNum, endValue) {
    var cap = 360, isString = _isString(endValue), endNum = parseFloat(endValue) * (isString && ~endValue.indexOf("rad") ? _RAD2DEG : 1), change = endNum - startNum, finalValue = startNum + change + "deg", direction, pt;
    if (isString) {
      direction = endValue.split("_")[1];
      if (direction === "short") {
        change %= cap;
        if (change !== change % (cap / 2)) {
          change += change < 0 ? cap : -cap;
        }
      }
      if (direction === "cw" && change < 0) {
        change = (change + cap * _bigNum2) % cap - ~~(change / cap) * cap;
      } else if (direction === "ccw" && change > 0) {
        change = (change - cap * _bigNum2) % cap - ~~(change / cap) * cap;
      }
    }
    plugin._pt = pt = new PropTween(plugin._pt, target, property, startNum, change, _renderPropWithEnd);
    pt.e = finalValue;
    pt.u = "deg";
    plugin._props.push(property);
    return pt;
  };
  var _assign = function _assign2(target, source) {
    for (var p in source) {
      target[p] = source[p];
    }
    return target;
  };
  var _addRawTransformPTs = function _addRawTransformPTs2(plugin, transforms, target) {
    var startCache = _assign({}, target._gsap), exclude = "perspective,force3D,transformOrigin,svgOrigin", style = target.style, endCache, p, startValue, endValue, startNum, endNum, startUnit, endUnit;
    if (startCache.svg) {
      startValue = target.getAttribute("transform");
      target.setAttribute("transform", "");
      style[_transformProp] = transforms;
      endCache = _parseTransform(target, 1);
      _removeProperty(target, _transformProp);
      target.setAttribute("transform", startValue);
    } else {
      startValue = getComputedStyle(target)[_transformProp];
      style[_transformProp] = transforms;
      endCache = _parseTransform(target, 1);
      style[_transformProp] = startValue;
    }
    for (p in _transformProps) {
      startValue = startCache[p];
      endValue = endCache[p];
      if (startValue !== endValue && exclude.indexOf(p) < 0) {
        startUnit = getUnit(startValue);
        endUnit = getUnit(endValue);
        startNum = startUnit !== endUnit ? _convertToUnit(target, p, startValue, endUnit) : parseFloat(startValue);
        endNum = parseFloat(endValue);
        plugin._pt = new PropTween(plugin._pt, endCache, p, startNum, endNum - startNum, _renderCSSProp);
        plugin._pt.u = endUnit || 0;
        plugin._props.push(p);
      }
    }
    _assign(endCache, startCache);
  };
  _forEachName("padding,margin,Width,Radius", function(name, index) {
    var t = "Top", r = "Right", b = "Bottom", l = "Left", props = (index < 3 ? [t, r, b, l] : [t + l, t + r, b + r, b + l]).map(function(side) {
      return index < 2 ? name + side : "border" + side + name;
    });
    _specialProps[index > 1 ? "border" + name : name] = function(plugin, target, property, endValue, tween) {
      var a, vars;
      if (arguments.length < 4) {
        a = props.map(function(prop) {
          return _get(plugin, prop, property);
        });
        vars = a.join(" ");
        return vars.split(a[0]).length === 5 ? a[0] : vars;
      }
      a = (endValue + "").split(" ");
      vars = {};
      props.forEach(function(prop, i) {
        return vars[prop] = a[i] = a[i] || a[(i - 1) / 2 | 0];
      });
      plugin.init(target, vars, tween);
    };
  });
  var CSSPlugin = {
    name: "css",
    register: _initCore,
    targetTest: function targetTest(target) {
      return target.style && target.nodeType;
    },
    init: function init3(target, vars, tween, index, targets) {
      var props = this._props, style = target.style, startAt = tween.vars.startAt, startValue, endValue, endNum, startNum, type, specialProp, p, startUnit, endUnit, relative, isTransformRelated, transformPropTween, cache, smooth, hasPriority, inlineProps, finalTransformValue;
      _pluginInitted || _initCore();
      this.styles = this.styles || _getStyleSaver(target);
      inlineProps = this.styles.props;
      this.tween = tween;
      for (p in vars) {
        if (p === "autoRound") {
          continue;
        }
        endValue = vars[p];
        if (_plugins[p] && _checkPlugin(p, vars, tween, index, target, targets)) {
          continue;
        }
        type = typeof endValue;
        specialProp = _specialProps[p];
        if (type === "function") {
          endValue = endValue.call(tween, index, target, targets);
          type = typeof endValue;
        }
        if (type === "string" && ~endValue.indexOf("random(")) {
          endValue = _replaceRandom(endValue);
        }
        if (specialProp) {
          specialProp(this, target, p, endValue, tween) && (hasPriority = 1);
        } else if (p.substr(0, 2) === "--") {
          startValue = (getComputedStyle(target).getPropertyValue(p) + "").trim();
          endValue += "";
          _colorExp.lastIndex = 0;
          if (!_colorExp.test(startValue)) {
            startUnit = getUnit(startValue);
            endUnit = getUnit(endValue);
            endUnit ? startUnit !== endUnit && (startValue = _convertToUnit(target, p, startValue, endUnit) + endUnit) : startUnit && (endValue += startUnit);
          }
          this.add(style, "setProperty", startValue, endValue, index, targets, 0, 0, p);
          props.push(p);
          inlineProps.push(p, 0, style[p]);
        } else if (type !== "undefined") {
          if (startAt && p in startAt) {
            startValue = typeof startAt[p] === "function" ? startAt[p].call(tween, index, target, targets) : startAt[p];
            _isString(startValue) && ~startValue.indexOf("random(") && (startValue = _replaceRandom(startValue));
            getUnit(startValue + "") || startValue === "auto" || (startValue += _config.units[p] || getUnit(_get(target, p)) || "");
            (startValue + "").charAt(1) === "=" && (startValue = _get(target, p));
          } else {
            startValue = _get(target, p);
          }
          startNum = parseFloat(startValue);
          relative = type === "string" && endValue.charAt(1) === "=" && endValue.substr(0, 2);
          relative && (endValue = endValue.substr(2));
          endNum = parseFloat(endValue);
          if (p in _propertyAliases) {
            if (p === "autoAlpha") {
              if (startNum === 1 && _get(target, "visibility") === "hidden" && endNum) {
                startNum = 0;
              }
              inlineProps.push("visibility", 0, style.visibility);
              _addNonTweeningPT(this, style, "visibility", startNum ? "inherit" : "hidden", endNum ? "inherit" : "hidden", !endNum);
            }
            if (p !== "scale" && p !== "transform") {
              p = _propertyAliases[p];
              ~p.indexOf(",") && (p = p.split(",")[0]);
            }
          }
          isTransformRelated = p in _transformProps;
          if (isTransformRelated) {
            this.styles.save(p);
            finalTransformValue = endValue;
            if (type === "string" && endValue.substring(0, 6) === "var(--") {
              endValue = _getComputedProperty(target, endValue.substring(4, endValue.indexOf(")")));
              if (endValue.substring(0, 5) === "calc(") {
                var origPerspective = target.style.perspective;
                target.style.perspective = endValue;
                endValue = _getComputedProperty(target, "perspective");
                origPerspective ? target.style.perspective = origPerspective : _removeProperty(target, "perspective");
              }
              endNum = parseFloat(endValue);
            }
            if (!transformPropTween) {
              cache = target._gsap;
              cache.renderTransform && !vars.parseTransform || _parseTransform(target, vars.parseTransform);
              smooth = vars.smoothOrigin !== false && cache.smooth;
              transformPropTween = this._pt = new PropTween(this._pt, style, _transformProp, 0, 1, cache.renderTransform, cache, 0, -1);
              transformPropTween.dep = 1;
            }
            if (p === "scale") {
              this._pt = new PropTween(this._pt, cache, "scaleY", cache.scaleY, (relative ? _parseRelative(cache.scaleY, relative + endNum) : endNum) - cache.scaleY || 0, _renderCSSProp);
              this._pt.u = 0;
              props.push("scaleY", p);
              p += "X";
            } else if (p === "transformOrigin") {
              inlineProps.push(_transformOriginProp, 0, style[_transformOriginProp]);
              endValue = _convertKeywordsToPercentages(endValue);
              if (cache.svg) {
                _applySVGOrigin(target, endValue, 0, smooth, 0, this);
              } else {
                endUnit = parseFloat(endValue.split(" ")[2]) || 0;
                endUnit !== cache.zOrigin && _addNonTweeningPT(this, cache, "zOrigin", cache.zOrigin, endUnit);
                _addNonTweeningPT(this, style, p, _firstTwoOnly(startValue), _firstTwoOnly(endValue));
              }
              continue;
            } else if (p === "svgOrigin") {
              _applySVGOrigin(target, endValue, 1, smooth, 0, this);
              continue;
            } else if (p in _rotationalProperties) {
              _addRotationalPropTween(this, cache, p, startNum, relative ? _parseRelative(startNum, relative + endValue) : endValue);
              continue;
            } else if (p === "smoothOrigin") {
              _addNonTweeningPT(this, cache, "smooth", cache.smooth, endValue);
              continue;
            } else if (p === "force3D") {
              cache[p] = endValue;
              continue;
            } else if (p === "transform") {
              _addRawTransformPTs(this, endValue, target);
              continue;
            }
          } else if (!(p in style)) {
            p = _checkPropPrefix(p) || p;
          }
          if (isTransformRelated || (endNum || endNum === 0) && (startNum || startNum === 0) && !_complexExp.test(endValue) && p in style) {
            startUnit = (startValue + "").substr((startNum + "").length);
            endNum || (endNum = 0);
            endUnit = getUnit(endValue) || (p in _config.units ? _config.units[p] : startUnit);
            startUnit !== endUnit && (startNum = _convertToUnit(target, p, startValue, endUnit));
            this._pt = new PropTween(this._pt, isTransformRelated ? cache : style, p, startNum, (relative ? _parseRelative(startNum, relative + endNum) : endNum) - startNum, !isTransformRelated && (endUnit === "px" || p === "zIndex") && vars.autoRound !== false ? _renderRoundedCSSProp : _renderCSSProp);
            this._pt.u = endUnit || 0;
            if (isTransformRelated && finalTransformValue !== endValue) {
              this._pt.b = startValue;
              this._pt.e = finalTransformValue;
              this._pt.r = _renderCSSPropWithBeginningAndEnd;
            } else if (startUnit !== endUnit && endUnit !== "%") {
              this._pt.b = startValue;
              this._pt.r = _renderCSSPropWithBeginning;
            }
          } else if (!(p in style)) {
            if (p in target) {
              this.add(target, p, startValue || target[p], relative ? relative + endValue : endValue, index, targets);
            } else if (p !== "parseTransform") {
              _missingPlugin(p, endValue);
              continue;
            }
          } else {
            _tweenComplexCSSString.call(this, target, p, startValue, relative ? relative + endValue : endValue);
          }
          isTransformRelated || (p in style ? inlineProps.push(p, 0, style[p]) : typeof target[p] === "function" ? inlineProps.push(p, 2, target[p]()) : inlineProps.push(p, 1, startValue || target[p]));
          props.push(p);
        }
      }
      hasPriority && _sortPropTweensByPriority(this);
    },
    render: function render2(ratio, data) {
      if (data.tween._time || !_reverting2()) {
        var pt = data._pt;
        while (pt) {
          pt.r(ratio, pt.d);
          pt = pt._next;
        }
      } else {
        data.styles.revert();
      }
    },
    get: _get,
    aliases: _propertyAliases,
    getSetter: function getSetter(target, property, plugin) {
      var p = _propertyAliases[property];
      p && p.indexOf(",") < 0 && (property = p);
      return property in _transformProps && property !== _transformOriginProp && (target._gsap.x || _get(target, "x")) ? plugin && _recentSetterPlugin === plugin ? property === "scale" ? _setterScale : _setterTransform : (_recentSetterPlugin = plugin || {}) && (property === "scale" ? _setterScaleWithRender : _setterTransformWithRender) : target.style && !_isUndefined(target.style[property]) ? _setterCSSStyle : ~property.indexOf("-") ? _setterCSSProp : _getSetter(target, property);
    },
    core: {
      _removeProperty,
      _getMatrix
    }
  };
  gsap.utils.checkPrefix = _checkPropPrefix;
  gsap.core.getStyleSaver = _getStyleSaver;
  (function(positionAndScale, rotation, others, aliases) {
    var all = _forEachName(positionAndScale + "," + rotation + "," + others, function(name) {
      _transformProps[name] = 1;
    });
    _forEachName(rotation, function(name) {
      _config.units[name] = "deg";
      _rotationalProperties[name] = 1;
    });
    _propertyAliases[all[13]] = positionAndScale + "," + rotation;
    _forEachName(aliases, function(name) {
      var split = name.split(":");
      _propertyAliases[split[1]] = all[split[0]];
    });
  })("x,y,z,scale,scaleX,scaleY,xPercent,yPercent", "rotation,rotationX,rotationY,skewX,skewY", "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective", "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");
  _forEachName("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective", function(name) {
    _config.units[name] = "px";
  });
  gsap.registerPlugin(CSSPlugin);

  // ../home/sandbox/node_modules/gsap/index.js
  var gsapWithCSS = gsap.registerPlugin(CSSPlugin) || gsap;
  var TweenMaxWithCSS = gsapWithCSS.core.Tween;

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // src/data/essays.ts
  var ESSAY_STACK = [
    {
      id: "case-01",
      caseNumber: "MEMO #01",
      publication: "THE CORPORATE CHRONICLE",
      issueDate: "VOL. XIV \xB7 OCT 1968",
      headline: "Why Every 5-Minute Check-In Deserves a Three-Day Offsite Summit",
      xrayHeadline: "[X-RAY] A Manifesto for Turning One Email Into an Entire Lost Workweek",
      byline: "By Barnaby P. Sterling, Chief Synergy Strategist",
      paragraphs: [
        [
          { type: "text", text: "Too many modern offices recklessly settle simple questions with a quick hallway chat. True alignment begins with " },
          { type: "cue", cueId: "c1-1" },
          { type: "text", text: " before anyone dares utter a single status update." }
        ],
        [
          { type: "text", text: "Critics complain that blocking forty hours on the calendar is " },
          { type: "cue", cueId: "c1-2" },
          { type: "text", text: ". Yet how else can leadership justify " },
          { type: "cue", cueId: "c1-3" },
          { type: "text", text: "?" }
        ]
      ],
      cues: {
        "c1-1": {
          id: "c1-1",
          literalText: "a brisk 42-hour pre-alignment workshop",
          xrayText: "42 hours of slides to answer a yes/no question",
          marginNote: "Wildly inflated duration!",
          correctTag: "hyperbole"
        },
        "c1-2": {
          id: "c1-2",
          literalText: "merely a modest inconvenience to anyone hoping to finish actual work",
          xrayText: "completely obliterates the entire week's output",
          marginNote: "Comically downplayed harm",
          correctTag: "understatement"
        },
        "c1-3": {
          id: "c1-3",
          literalText: "deploying twelve vice presidents to debate the font on the agenda",
          xrayText: "executive bloat disguised as high strategy",
          marginNote: "Absurdly overblown staffing",
          correctTag: "hyperbole"
        }
      },
      correctIntent: "satire",
      correctTool: "exaggeration",
      targetOptions: [
        "Endless corporate meetings & bloated calendars",
        "Graphic designers who choose readable fonts",
        "Remote employees who skip office coffee",
        "Municipal transit schedules during rush hour"
      ],
      correctTargetIndex: 0,
      criticNote: 'Inflating a five-minute check-in into a 42-hour summit while minimizing the lost work as a "modest inconvenience" uses classic exaggeration to skewer pointless meeting culture.'
    },
    {
      id: "case-02",
      caseNumber: "MEMO #02",
      publication: "THE CIVIC GAZETTE",
      issueDate: "VOL. IX \xB7 NOV 1968",
      headline: "Proposal: Quiet Hours in the Municipal Library Reading Room",
      xrayHeadline: "[X-RAY] Earnest Civic Plan \u2014 No Hidden Irony Detected",
      byline: "By Clara Holloway, Public Library Board",
      paragraphs: [
        [
          { type: "text", text: "Following feedback from students and evening readers, the board recommends " },
          { type: "cue", cueId: "c2-1" },
          { type: "text", text: " on weekdays throughout the academic term." }
        ],
        [
          { type: "text", text: "To support visitors who need to speak aloud, the renovation includes " },
          { type: "cue", cueId: "c2-2" },
          { type: "text", text: ", alongside " },
          { type: "cue", cueId: "c2-3" },
          { type: "text", text: "." }
        ]
      ],
      cues: {
        "c2-1": {
          id: "c2-1",
          literalText: "designating the north wing as a silent study zone after 2:00 PM",
          xrayText: "clear, reasonable afternoon schedule",
          marginNote: "Measured & sincere",
          correctTag: "literal"
        },
        "c2-2": {
          id: "c2-2",
          literalText: "installing three soundproof booths for patrons taking phone calls",
          xrayText: "practical accommodation, zero mockery",
          marginNote: "Proportionate solution",
          correctTag: "literal"
        },
        "c2-3": {
          id: "c2-3",
          literalText: "posting clear signage at the entrance to remind visitors of the policy",
          xrayText: "direct civic communication",
          marginNote: "Plain literal intent",
          correctTag: "literal"
        }
      },
      correctIntent: "genuine",
      correctTool: "none",
      targetOptions: [
        "Practical policy for shared public study spaces",
        "Book publishers charging too much for paperbacks",
        "Students who refuse to use fountain pens",
        "Overbearing corporate middle managers"
      ],
      correctTargetIndex: 0,
      criticNote: "Keep your scalpel steady! Every recommendation here is measured, concrete, and sincere\u2014a genuine proposal with no ironic gap between surface text and intent."
    },
    {
      id: "case-03",
      caseNumber: "MEMO #03",
      publication: "HUSTLE QUARTERLY",
      issueDate: "VOL. III \xB7 JAN 1969",
      headline: "A Modest Guide to Optimizing Your Sleep Into Billable Micro-Sprints",
      xrayHeadline: "[X-RAY] Turning Basic Human Rest Into a Joyless Spreadsheet",
      byline: "By Vance Sterling-Cross, Productivity Evangelist",
      paragraphs: [
        [
          { type: "text", text: "Why waste eight dark hours lying horizontally when you could be " },
          { type: "cue", cueId: "c3-1" },
          { type: "text", text: "? Ambitious sleepers treat every nap as a venture pitch." }
        ],
        [
          { type: "text", text: "Setting an alarm every fourteen minutes to log your dreams may seem like " },
          { type: "cue", cueId: "c3-2" },
          { type: "text", text: ", yet it is essential for " },
          { type: "cue", cueId: "c3-3" },
          { type: "text", text: "." }
        ]
      ],
      cues: {
        "c3-1": {
          id: "c3-1",
          literalText: "monetizing all 480 minutes of unconsciousness with quarterly REM KPIs",
          xrayText: "forcing corporate metrics onto literal sleep",
          marginNote: "Absurdly over-monetized!",
          correctTag: "hyperbole"
        },
        "c3-2": {
          id: "c3-2",
          literalText: "a slightly demanding bedtime routine",
          xrayText: "total sleep deprivation disguised as self-help",
          marginNote: "Dryly minimizes misery",
          correctTag: "understatement"
        },
        "c3-3": {
          id: "c3-3",
          literalText: "synergizing your pillow posture for maximum Q4 dream-deliverables",
          xrayText: "ridiculous boardroom buzzwords in bed",
          marginNote: "Overblown jargon clash",
          correctTag: "hyperbole"
        }
      },
      correctIntent: "satire",
      correctTool: "incongruity",
      targetOptions: [
        "Toxic hustle culture & over-engineered productivity",
        "Mattress factories raising cotton prices",
        "Night-shift hospital nurses needing rest",
        "Classical poetry about dreaming"
      ],
      correctTargetIndex: 0,
      criticNote: 'Colliding cold boardroom jargon ("REM KPIs", "Q4 deliverables") with something as vulnerable as sleep creates sharp incongruity, exposing obsessive hustle culture.'
    },
    {
      id: "case-04",
      caseNumber: "MEMO #04",
      publication: "THE SILICON REVIEW",
      issueDate: "VOL. XXII \xB7 MAR 1969",
      headline: "Open Letter: Let the Algorithms Grade Our Friendships",
      xrayHeadline: "[X-RAY] Treating Human Warmth as a Software Bug to Be Patched",
      byline: "By Dr. Evelyn Metrics, Institute of Optimal Ties",
      paragraphs: [
        [
          { type: "text", text: "Unstructured loyalty is terribly inefficient. Society will flourish once we begin " },
          { type: "cue", cueId: "c4-1" },
          { type: "text", text: " updated live after every dinner conversation." }
        ],
        [
          { type: "text", text: "Sure, there is " },
          { type: "cue", cueId: "c4-2" },
          { type: "text", text: ", but emotional clutter vanishes once you start " },
          { type: "cue", cueId: "c4-3" },
          { type: "text", text: "." }
        ]
      ],
      cues: {
        "c4-1": {
          id: "c4-1",
          literalText: "replacing messy human empathy with a crisp 5-star loyalty leaderboard",
          xrayText: "reducing real affection to an app score",
          marginNote: "Extreme social scoring",
          correctTag: "hyperbole"
        },
        "c4-2": {
          id: "c4-2",
          literalText: "a tiny hiccup when your grandmother drops to bronze tier",
          xrayText: "cruel, dehumanizing family rank-demotion",
          marginNote: "Casually shrugs off cruelty",
          correctTag: "understatement"
        },
        "c4-3": {
          id: "c4-3",
          literalText: "auto-archiving any friend who takes more than 90 seconds to reply",
          xrayText: "treating loved ones like support tickets",
          marginNote: "Absurdly rigid cutoff",
          correctTag: "hyperbole"
        }
      },
      correctIntent: "satire",
      correctTool: "reversal",
      targetOptions: [
        "Tech-driven quantification of human relationships",
        "Postal workers delivering birthday cards slowly",
        "Restaurants that refuse group reservations",
        "Board games with complicated scoring rules"
      ],
      correctTargetIndex: 0,
      criticNote: 'By flipping normal values upside down\u2014praising cold ratings as "wise" and dismissing human empathy as "messy"\u2014the author uses reversal to critique metric-obsessed tech culture.'
    },
    {
      id: "case-05",
      caseNumber: "MEMO #05",
      publication: "THE METRO LEDGER",
      issueDate: "VOL. VI \xB7 APR 1969",
      headline: "Pilot Program: Expanding Free Transit Passes for High School Students",
      xrayHeadline: "[X-RAY] Straightforward Municipal Report \u2014 Genuine Proposal",
      byline: "By Marcus Alvarez, Department of Civic Mobility",
      paragraphs: [
        [
          { type: "text", text: "Beginning this autumn, the transit authority proposes " },
          { type: "cue", cueId: "c5-1" },
          { type: "text", text: " across all twelve public high schools in the district." }
        ],
        [
          { type: "text", text: "The draft budget outlines " },
          { type: "cue", cueId: "c5-2" },
          { type: "text", text: ", with analysts " },
          { type: "cue", cueId: "c5-3" },
          { type: "text", text: " before deciding whether to make the program permanent." }
        ]
      ],
      cues: {
        "c5-1": {
          id: "c5-1",
          literalText: "issuing fare-free bus passes to students enrolled in grades nine through twelve",
          xrayText: "realistic, concrete student transit access",
          marginNote: "Direct policy scope",
          correctTag: "literal"
        },
        "c5-2": {
          id: "c5-2",
          literalText: "funding the first year through the existing municipal commuter grant",
          xrayText: "plausible budget source, no hidden joke",
          marginNote: "Factual funding note",
          correctTag: "literal"
        },
        "c5-3": {
          id: "c5-3",
          literalText: "tracking attendance rates at participating schools each semester",
          xrayText: "standard public-policy evaluation",
          marginNote: "Sincere literal metric",
          correctTag: "literal"
        }
      },
      correctIntent: "genuine",
      correctTool: "none",
      targetOptions: [
        "Equitable student transportation access",
        "Teenagers who talk loudly on morning buses",
        "Corporate executives who fly private jets",
        "Bicycle shops competing with city buses"
      ],
      correctTargetIndex: 0,
      criticNote: "Formal policy language does not automatically mean satire. Every clause is realistic, literal, and free of ironic exaggeration\u2014making this a genuine proposal."
    },
    {
      id: "case-06",
      caseNumber: "MEMO #06",
      publication: "BUREAUCRACY TODAY",
      issueDate: "INTERNAL DIRECTIVE \xB7 v4.2",
      headline: "Executive Memo: Mandatory Fun & Spontaneous Joy Schedule (v4.2)",
      xrayHeadline: "[X-RAY] Official HR Form-Speak Crushing the Morale It Claims to Boost",
      byline: "From: Office of Compliant Enthusiasm, Suite 900",
      paragraphs: [
        [
          { type: "text", text: "Pursuant to Morale Resolution 12-C, " },
          { type: "cue", cueId: "c6-1" },
          { type: "text", text: " in Breakroom B. Attendance is strictly voluntary and rigorously audited." }
        ],
        [
          { type: "text", text: "Supervisors will issue " },
          { type: "cue", cueId: "c6-2" },
          { type: "text", text: ". Staff wishing to celebrate early must begin by " },
          { type: "cue", cueId: "c6-3" },
          { type: "text", text: "." }
        ]
      ],
      cues: {
        "c6-1": {
          id: "c6-1",
          literalText: "all employees must exhibit unscripted delight between 3:14 and 3:29 PM",
          xrayText: "micromanaging human joy on a stopwatch",
          marginNote: 'Hyper-controlled "fun"',
          correctTag: "hyperbole"
        },
        "c6-2": {
          id: "c6-2",
          literalText: "minor administrative follow-up for anyone smiling below 60% capacity",
          xrayText: "punishing workers for not faking cheer",
          marginNote: "Polite mask for a threat",
          correctTag: "understatement"
        },
        "c6-3": {
          id: "c6-3",
          literalText: "filing Form 88-B in triplicate to request permission to enjoy a cupcake",
          xrayText: "red tape suffocating a simple treat",
          marginNote: "Exaggerated paperwork",
          correctTag: "hyperbole"
        }
      },
      correctIntent: "satire",
      correctTool: "parody",
      targetOptions: [
        "Forced corporate morale & hollow HR mandates",
        "Local bakeries selling stale frosted cupcakes",
        "Watchmakers who build accurate stopwatches",
        "Students organizing after-school drama clubs"
      ],
      correctTargetIndex: 0,
      criticNote: 'By faithfully imitating the stiff voice, version numbers ("v4.2"), and form codes ("Form 88-B") of a corporate HR directive, this piece uses parody to lampoon mandatory fun.'
    }
  ];

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_editorial.mp3",
    swoosh: "assets/audio/sfx_swoosh.wav",
    lensOn: "assets/audio/sfx_lens_on.wav",
    lensOff: "assets/audio/sfx_lens_off.wav",
    scratch: "assets/audio/sfx_pen_scratch.wav",
    stamp: "assets/audio/sfx_stamp.wav",
    stampWrong: "assets/audio/sfx_stamp_wrong.wav",
    click: "assets/audio/sfx_click.wav",
    fanfare: "assets/audio/sfx_fanfare.wav"
  };
  var EditorialAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "satire_scalpel_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      const nextMuted = this.mgr.toggleMute();
      if (!nextMuted && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return nextMuted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playSwoosh() {
      this.mgr.playSfx("swoosh", { volume: 0.85, jitter: 0.05 });
    }
    playLens(active) {
      this.mgr.playSfx(active ? "lensOn" : "lensOff", { volume: 0.72 });
    }
    playScratch() {
      this.mgr.playSfx("scratch", { volume: 0.78, jitter: 0.08 });
    }
    playStamp(good) {
      this.mgr.playSfx(good ? "stamp" : "stampWrong", { volume: 0.9 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.48, jitter: 0.06 });
    }
    playFanfare() {
      this.mgr.playSfx("fanfare", { volume: 0.82 });
    }
  };

  // src/deskCanvas.ts
  var DeskCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    shakeTime = 0;
    shakeIntensity = 0;
    motes = [];
    particles = [];
    images = {
      desk: null,
      coffee: null,
      pencil: null,
      stamp: null,
      loupe: null
    };
    onResizeBound;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D desk canvas context");
      }
      this.ctx = ctx;
      this.onResizeBound = () => this.resize();
      window.addEventListener("resize", this.onResizeBound);
      this.resize();
      this.initMotes();
      this.loadAssets();
    }
    loadAssets() {
      const manifest = {
        desk: "assets/bg_desk.png",
        coffee: "assets/prop_coffee_mug.png",
        pencil: "assets/prop_red_pencil.png",
        stamp: "assets/prop_stamp.png",
        loupe: "assets/prop_loupe.png"
      };
      for (const [key, src] of Object.entries(manifest)) {
        const img = new Image();
        img.onload = () => {
          this.images[key] = img;
        };
        img.src = src;
      }
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: 4 + Math.random() * 8,
          vy: -3 + Math.random() * 6,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.08 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    triggerBurst(x, y, color = "#b91c1c", count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const speed = 70 + Math.random() * 190;
        const maxLife = 0.45 + Math.random() * 0.4;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          size: 3 + Math.random() * 5,
          color: i % 3 === 0 ? "#d9a441" : color,
          life: maxLife,
          maxLife,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 8
        });
      }
    }
    triggerShake(intensity = 6, duration = 0.22) {
      this.shakeIntensity = intensity;
      this.shakeTime = duration;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
      }
      for (const m of this.motes) {
        m.x += m.vx * clampedDt;
        m.y += (m.vy + Math.sin(this.time * 0.9 + m.phase) * 4) * clampedDt;
        if (m.x > this.width + 10) m.x = -10;
        if (m.y < -10) m.y = this.height + 10;
        if (m.y > this.height + 10) m.y = -10;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= clampedDt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + 140 * clampedDt;
        p.rot += p.vrot * clampedDt;
      }
    }
    render(xrayActive) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (this.shakeTime > 0) {
        const mag = this.shakeIntensity * (this.shakeTime / 0.22);
        const ox = (Math.random() - 0.5) * 2 * mag;
        const oy = (Math.random() - 0.5) * 2 * mag;
        ctx.translate(ox, oy);
      }
      const desk = this.images.desk;
      if (desk && desk.complete && desk.naturalWidth > 0) {
        const scale = Math.max(this.width / desk.naturalWidth, this.height / desk.naturalHeight);
        const dw = desk.naturalWidth * scale;
        const dh = desk.naturalHeight * scale;
        const dx = (this.width - dw) * 0.5;
        const dy = (this.height - dh) * 0.5;
        ctx.drawImage(desk, dx, dy, dw, dh);
      } else {
        const grad = ctx.createRadialGradient(
          this.width * 0.15,
          this.height * 0.12,
          40,
          this.width * 0.5,
          this.height * 0.5,
          Math.max(this.width, this.height) * 0.85
        );
        grad.addColorStop(0, "#4f3522");
        grad.addColorStop(0.5, "#2b1c12");
        grad.addColorStop(1, "#18100a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const lampPulse = 0.88 + Math.sin(this.time * 1.4) * 0.08;
      const lampGrad = ctx.createRadialGradient(
        this.width * 0.08,
        this.height * 0.08,
        20,
        this.width * 0.16,
        this.height * 0.16,
        Math.max(this.width, this.height) * 0.65
      );
      if (xrayActive) {
        lampGrad.addColorStop(0, `rgba(220, 68, 55, ${0.22 * lampPulse})`);
        lampGrad.addColorStop(0.45, `rgba(185, 28, 28, ${0.1 * lampPulse})`);
        lampGrad.addColorStop(1, "rgba(12, 8, 6, 0.36)");
      } else {
        lampGrad.addColorStop(0, `rgba(255, 224, 150, ${0.16 * lampPulse})`);
        lampGrad.addColorStop(0.5, `rgba(218, 168, 84, ${0.06 * lampPulse})`);
        lampGrad.addColorStop(1, "rgba(14, 9, 6, 0.34)");
      }
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.width >= 960 && this.height >= 540) {
        this.drawProp(this.images.coffee, this.width - 78, 108, 124, 124, -0.12);
        this.drawProp(this.images.pencil, 138, this.height - 34, 176, 44, -0.06);
        this.drawProp(this.images.stamp, this.width - 72, this.height - 74, 104, 104, 0.14);
        this.drawProp(this.images.loupe, 52, this.height * 0.44, 62, 124, -0.22);
      }
      for (const m of this.motes) {
        const shimmer = m.alpha * (0.65 + 0.35 * Math.sin(this.time * 2.2 + m.phase));
        ctx.fillStyle = xrayActive ? `rgba(255, 190, 175, ${shimmer})` : `rgba(255, 236, 196, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.72);
        ctx.restore();
      }
      ctx.restore();
    }
    drawProp(img, cx, cy, w, h, angle) {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 8;
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
    }
    destroy() {
      window.removeEventListener("resize", this.onResizeBound);
    }
  };

  // src/styles.ts
  function injectStyles() {
    if (document.getElementById("satire-scalpel-styles")) return;
    const style = document.createElement("style");
    style.id = "satire-scalpel-styles";
    style.textContent = `
    :root {
      --paper-cream: #f5ecdc;
      --paper-warm: #efe2ca;
      --ink-dark: #1f1914;
      --ink-muted: #5a4c3e;
      --crimson: #b51d24;
      --crimson-dark: #871118;
      --crimson-soft: rgba(181, 29, 36, 0.12);
      --brass: #c99b3b;
      --brass-bright: #e3b95c;
      --forest: #1e4d37;
      --forest-soft: rgba(30, 77, 55, 0.14);
      --amber: #a85513;
      --amber-soft: rgba(168, 85, 19, 0.14);
    }

    * {
      box-sizing: border-box;
    }

    /* Top editorial HUD bar */
    .hud-bar {
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: max(12px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 8px max(72px, env(safe-area-inset-left));
      width: 100%;
      flex-shrink: 0;
    }

    .hud-group {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .hud-pill {
      background: rgba(24, 17, 12, 0.88);
      border: 1.5px solid rgba(201, 155, 59, 0.65);
      color: #f7efe0;
      padding: 6px 13px;
      border-radius: 4px;
      font-family: 'SpaceMono', monospace;
      font-size: 13px;
      letter-spacing: 0.04em;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42);
    }

    .hud-pill .accent {
      color: var(--brass-bright);
    }

    .hud-btn {
      pointer-events: auto;
      background: rgba(24, 17, 12, 0.9);
      border: 1.5px solid rgba(201, 155, 59, 0.72);
      color: #f7efe0;
      padding: 7px 14px;
      min-height: 38px;
      border-radius: 4px;
      font-family: 'SpaceMono', monospace;
      font-size: 12px;
      letter-spacing: 0.05em;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
      transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
    }

    .hud-btn:hover {
      background: #2f2117;
      border-color: var(--brass-bright);
    }

    .hud-btn:active {
      transform: scale(0.96);
    }

    .hud-btn.xray-toggle {
      background: linear-gradient(180deg, #3c1614 0%, #260d0c 100%);
      border-color: #d94c4c;
      color: #ffe8e6;
    }

    .hud-btn.xray-toggle.active {
      background: linear-gradient(180deg, #c6232a 0%, #8f1319 100%);
      border-color: #ffd57e;
      color: #fffaf0;
      box-shadow: 0 0 18px rgba(198, 35, 42, 0.55), 0 4px 12px rgba(0, 0, 0, 0.45);
    }

    /* Main desk workspace */
    .desk-workspace {
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: stretch;
      justify-content: center;
      gap: 20px;
      padding: 6px max(22px, env(safe-area-inset-right)) max(18px, env(safe-area-inset-bottom)) max(22px, env(safe-area-inset-left));
      max-width: 1260px;
      width: 100%;
      margin: 0 auto;
      pointer-events: none;
    }

    /* Left column: Memo stack + active dual-layer manuscript card */
    .memo-stage {
      flex: 1.35;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      pointer-events: none;
    }

    .memo-stack-shell {
      position: relative;
      width: 100%;
      max-height: 100%;
      display: flex;
      flex-direction: column;
      pointer-events: auto;
    }

    /* Peeking paper sheets beneath the active memo */
    .stack-underlayer {
      position: absolute;
      inset: 0;
      border-radius: 3px;
      background: #e3d5bc url('assets/paper_texture.png') repeat;
      background-size: 360px 360px;
      border: 1px solid rgba(72, 54, 38, 0.35);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
      pointer-events: none;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }

    .stack-underlayer.sheet-1 {
      transform: translate(-8px, 7px) rotate(-1.3deg);
      z-index: 1;
    }

    .stack-underlayer.sheet-2 {
      transform: translate(-15px, 14px) rotate(-2.4deg);
      z-index: 0;
      filter: brightness(0.93);
    }

    .memo-card {
      position: relative;
      z-index: 3;
      background: var(--paper-cream) url('assets/paper_texture.png') repeat;
      background-size: 420px 420px;
      border: 1.5px solid #bda889;
      border-radius: 3px;
      box-shadow:
        0 18px 40px rgba(0, 0, 0, 0.55),
        inset 0 0 0 1px rgba(255, 252, 245, 0.55);
      padding: 18px 24px 16px 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      transition: box-shadow 0.25s ease, border-color 0.25s ease;
    }

    .memo-card.xray-on {
      border-color: var(--crimson);
      box-shadow:
        0 0 0 2px rgba(181, 29, 36, 0.32),
        0 18px 42px rgba(0, 0, 0, 0.62),
        inset 0 0 38px rgba(181, 29, 36, 0.11);
      background-image:
        linear-gradient(rgba(181, 29, 36, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(181, 29, 36, 0.045) 1px, transparent 1px),
        url('assets/paper_texture.png');
      background-size: 24px 24px, 24px 24px, 420px 420px;
    }

    .memo-masthead {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-top: 2.5px solid #241c16;
      border-bottom: 1px solid #241c16;
      padding: 5px 0;
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      letter-spacing: 0.09em;
      color: #3a2f25;
      text-transform: uppercase;
    }

    .memo-pub {
      color: var(--crimson);
      font-weight: 700;
    }

    .memo-mode-badge {
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 3px;
      background: #2b221a;
      color: #f5ecdc;
      letter-spacing: 0.05em;
    }

    .memo-card.xray-on .memo-mode-badge {
      background: var(--crimson);
      color: #fff9f2;
    }

    .memo-headline {
      margin: 2px 0 0 0;
      font-size: clamp(19px, 2.2vw, 26px);
      line-height: 1.18;
      font-weight: 700;
      color: #19130f;
      transition: color 0.2s ease;
    }

    .memo-card.xray-on .memo-headline {
      color: var(--crimson-dark);
    }

    .memo-byline {
      font-size: 13px;
      font-style: italic;
      color: var(--ink-muted);
      border-bottom: 1px dashed rgba(90, 76, 62, 0.45);
      padding-bottom: 7px;
    }

    .memo-body {
      display: flex;
      flex-direction: column;
      gap: 11px;
      font-size: clamp(15px, 1.45vw, 17.5px);
      line-height: 1.62;
      color: var(--ink-dark);
      position: relative;
    }

    .memo-body p {
      margin: 0;
    }

    /* Interactive Evidence Cue Spans */
    .cue-span {
      position: relative;
      display: inline;
      padding: 1px 4px;
      border-radius: 3px;
      cursor: pointer;
      background: rgba(201, 155, 59, 0.17);
      border-bottom: 2px dotted rgba(168, 85, 19, 0.72);
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }

    .cue-span:hover,
    .cue-span.selected {
      background: rgba(181, 29, 36, 0.16);
      border-bottom: 2.5px solid var(--crimson);
      outline: 2px solid rgba(181, 29, 36, 0.28);
    }

    .cue-span.tag-hyperbole {
      background: rgba(181, 29, 36, 0.15);
      border-bottom: 3px double var(--crimson);
    }

    .cue-span.tag-understatement {
      background: var(--amber-soft);
      border-bottom: 2.5px dashed var(--amber);
    }

    .cue-span.tag-literal {
      background: var(--forest-soft);
      border-bottom: 2.5px solid var(--forest);
    }

    .cue-literal-strike {
      text-decoration: line-through;
      text-decoration-color: var(--crimson);
      text-decoration-thickness: 2px;
      opacity: 0.52;
      font-size: 0.92em;
    }

    .cue-xray-subtext {
      color: var(--crimson-dark);
      font-weight: 700;
      background: rgba(255, 245, 238, 0.85);
      padding: 0 4px;
      border-radius: 2px;
      margin-left: 4px;
    }

    .cue-badge {
      display: inline-block;
      margin-left: 5px;
      padding: 0 5px;
      border-radius: 2px;
      font-family: 'SpaceMono', monospace;
      font-size: 10px;
      line-height: 1.55;
      vertical-align: middle;
      letter-spacing: 0.04em;
      color: #fffaf2;
      text-transform: uppercase;
    }

    .cue-badge.hyperbole { background: var(--crimson); }
    .cue-badge.understatement { background: var(--amber); }
    .cue-badge.literal { background: var(--forest); }
    .cue-badge.untagged { background: #6b5a4a; }

    .cue-result-mark {
      display: inline-block;
      margin-left: 4px;
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      font-weight: 700;
    }
    .cue-result-mark.ok { color: var(--forest); }
    .cue-result-mark.miss { color: var(--crimson); }

    /* Inline Red-Ink Cue Tagger Bar at bottom of manuscript */
    .cue-tagger-bar {
      margin-top: 4px;
      padding: 9px 12px;
      border-radius: 4px;
      background: rgba(34, 24, 17, 0.07);
      border: 1px solid rgba(110, 84, 58, 0.35);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .cue-tagger-prompt {
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      color: #3a2d22;
      flex: 1;
      min-width: 150px;
    }

    .cue-tagger-actions {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }

    .tag-btn {
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      padding: 6px 11px;
      min-height: 36px;
      border-radius: 3px;
      border: 1.5px solid #4a3b2e;
      background: #fbf6ec;
      color: #241b15;
      cursor: pointer;
      transition: all 0.12s ease;
    }

    .tag-btn:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .tag-btn:disabled {
      opacity: 0.42;
      cursor: not-allowed;
    }

    .tag-btn.hyperbole.active,
    .tag-btn.hyperbole:hover:not(:disabled) {
      background: var(--crimson);
      border-color: var(--crimson-dark);
      color: #fffaf2;
    }

    .tag-btn.understatement.active,
    .tag-btn.understatement:hover:not(:disabled) {
      background: var(--amber);
      border-color: #7c3b09;
      color: #fffaf2;
    }

    .tag-btn.literal.active,
    .tag-btn.literal:hover:not(:disabled) {
      background: var(--forest);
      border-color: #133525;
      color: #fffaf2;
    }

    /* Rubber Ink Verdict Stamp overlaid on manuscript */
    .verdict-stamp-overlay {
      position: absolute;
      top: 18px;
      right: 22px;
      z-index: 8;
      pointer-events: none;
      padding: 8px 16px;
      border: 4px solid var(--crimson);
      border-radius: 5px;
      color: var(--crimson);
      font-family: 'SpaceMono', monospace;
      font-size: clamp(16px, 2vw, 22px);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: rgba(245, 236, 220, 0.86);
      transform: rotate(-10deg);
      box-shadow: inset 0 0 0 2px rgba(181, 29, 36, 0.25), 0 4px 14px rgba(0, 0, 0, 0.22);
      opacity: 0;
    }

    .verdict-stamp-overlay.genuine {
      border-color: var(--forest);
      color: var(--forest);
      box-shadow: inset 0 0 0 2px rgba(30, 77, 55, 0.25), 0 4px 14px rgba(0, 0, 0, 0.22);
    }

    /* X-Ray Loupe Peek floating tooltip on hover in Literal mode */
    .loupe-peek {
      position: fixed;
      z-index: 30;
      pointer-events: none;
      max-width: 260px;
      padding: 8px 12px;
      border-radius: 6px;
      background: rgba(26, 12, 12, 0.94);
      border: 2px solid var(--brass);
      color: #ffece9;
      font-size: 13px;
      line-height: 1.35;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55);
      display: none;
    }

    .loupe-peek-label {
      font-family: 'SpaceMono', monospace;
      font-size: 10px;
      color: var(--brass-bright);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 3px;
    }

    /* Right column: Diagnosis & Verdict Dossier Panel */
    .verdict-panel {
      flex: 0.92;
      min-width: 295px;
      max-width: 410px;
      pointer-events: auto;
      background: rgba(27, 20, 15, 0.93);
      border: 1.5px solid rgba(201, 155, 59, 0.6);
      border-radius: 5px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.58);
      color: #f4ebd8;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow-y: auto;
      align-self: center;
      max-height: 100%;
    }

    .panel-title {
      font-family: 'SpaceMono', monospace;
      font-size: 12px;
      letter-spacing: 0.1em;
      color: var(--brass-bright);
      text-transform: uppercase;
      border-bottom: 1px solid rgba(201, 155, 59, 0.35);
      padding-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .diag-section {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .diag-label {
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      letter-spacing: 0.06em;
      color: #d6c5ab;
      text-transform: uppercase;
    }

    .choice-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .choice-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .choice-btn {
      text-align: left;
      padding: 7px 10px;
      min-height: 36px;
      border-radius: 3px;
      border: 1.5px solid rgba(214, 197, 171, 0.28);
      background: rgba(255, 248, 235, 0.06);
      color: #f3ead9;
      font-family: 'Spectral', Georgia, serif;
      font-size: 13.5px;
      line-height: 1.25;
      cursor: pointer;
      transition: all 0.12s ease;
    }

    .choice-btn.centered {
      text-align: center;
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      letter-spacing: 0.03em;
    }

    .choice-btn:hover:not(:disabled) {
      background: rgba(201, 155, 59, 0.16);
      border-color: var(--brass-bright);
    }

    .choice-btn.selected {
      background: rgba(181, 29, 36, 0.85);
      border-color: #ffd57e;
      color: #fffaf2;
      font-weight: 700;
    }

    .choice-btn.correct-reveal {
      background: rgba(30, 77, 55, 0.9);
      border-color: #7ee2b0;
      color: #fff;
    }

    .choice-btn.wrong-reveal {
      background: rgba(135, 17, 24, 0.72);
      border-color: #ff8e8e;
      text-decoration: line-through;
    }

    .choice-btn:disabled {
      opacity: 0.5;
      cursor: default;
    }

    .muted-note {
      font-size: 12.5px;
      font-style: italic;
      color: #b5a48d;
      padding: 6px 8px;
      border: 1px dashed rgba(201, 155, 59, 0.35);
      border-radius: 3px;
    }

    .primary-cta {
      width: 100%;
      padding: 11px 16px;
      min-height: 44px;
      border-radius: 4px;
      border: 2px solid #f0c975;
      background: linear-gradient(180deg, #c6232a 0%, #8e1319 100%);
      color: #fff9f0;
      font-family: 'SpaceMono', monospace;
      font-size: 13px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
      transition: transform 0.12s ease, filter 0.15s ease;
    }

    .primary-cta:hover:not(:disabled) {
      filter: brightness(1.1);
    }

    .primary-cta:active:not(:disabled) {
      transform: scale(0.98);
    }

    .primary-cta:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      filter: grayscale(0.4);
    }

    .primary-cta.next-btn {
      background: linear-gradient(180deg, #276347 0%, #18412d 100%);
      border-color: #a9e5c6;
    }

    .critic-feedback {
      background: rgba(245, 236, 220, 0.1);
      border-left: 3px solid var(--brass-bright);
      padding: 8px 10px;
      border-radius: 0 3px 3px 0;
      font-size: 13px;
      line-height: 1.42;
      color: #f6ede0;
    }

    .critic-feedback-head {
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      color: var(--brass-bright);
      margin-bottom: 4px;
      display: flex;
      justify-content: space-between;
    }

    /* Fullscreen Overlays (Title & Summary) */
    .overlay-backdrop {
      position: fixed;
      inset: 0;
      z-index: 40;
      pointer-events: auto;
      background: rgba(16, 11, 8, 0.62);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .editorial-modal {
      width: min(620px, 94vw);
      max-height: 90dvh;
      overflow-y: auto;
      background: var(--paper-cream) url('assets/paper_texture.png') repeat;
      background-size: 400px 400px;
      border: 2px solid #9e8462;
      border-radius: 4px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.72), inset 0 0 0 6px var(--paper-cream), inset 0 0 0 8px #261e17;
      padding: 28px 32px;
      text-align: center;
      color: var(--ink-dark);
      display: flex;
      flex-direction: column;
      gap: 14px;
      align-items: center;
    }

    .modal-kicker {
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      letter-spacing: 0.14em;
      color: var(--crimson);
      text-transform: uppercase;
    }

    .modal-title {
      margin: 0;
      font-size: clamp(30px, 4.6vw, 46px);
      line-height: 1.05;
      color: #1a140f;
      letter-spacing: -0.01em;
    }

    .modal-rule {
      width: 100%;
      height: 3px;
      border-top: 2px solid #241c16;
      border-bottom: 1px solid #241c16;
    }

    .modal-subtitle {
      margin: 0;
      font-size: clamp(15px, 1.8vw, 18px);
      line-height: 1.48;
      color: #3b2f24;
      max-width: 500px;
    }

    .modal-steps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      width: 100%;
      text-align: left;
    }

    .step-chip {
      background: rgba(34, 24, 17, 0.06);
      border: 1px solid rgba(110, 84, 58, 0.35);
      border-radius: 3px;
      padding: 9px 10px;
      font-size: 13px;
      line-height: 1.32;
    }

    .step-chip strong {
      display: block;
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      color: var(--crimson);
      margin-bottom: 3px;
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      width: 100%;
    }

    .stat-box {
      background: rgba(34, 24, 17, 0.07);
      border: 1.5px solid #bda889;
      border-radius: 3px;
      padding: 10px 8px;
    }

    .stat-val {
      font-family: 'SpaceMono', monospace;
      font-size: 22px;
      color: var(--crimson);
    }

    .stat-lbl {
      font-family: 'SpaceMono', monospace;
      font-size: 10.5px;
      color: #534436;
      text-transform: uppercase;
      margin-top: 2px;
    }

    .ledger-list {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 5px;
      text-align: left;
    }

    .ledger-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      border-bottom: 1px dashed rgba(90, 76, 62, 0.35);
      font-size: 13.5px;
    }

    .ledger-pts {
      font-family: 'SpaceMono', monospace;
      font-size: 12px;
      color: var(--forest);
      flex-shrink: 0;
    }

    .ledger-pts.mid { color: var(--amber); }

    /* Compact responsive adjustments for editor pane (~820px) & phone landscape (844x390) */
    @media (max-width: 920px), (max-height: 520px) {
      .hud-bar {
        padding: 5px 12px 3px 64px;
        gap: 6px;
      }
      .hud-pill, .hud-btn {
        font-size: 11px;
        padding: 4px 8px;
        min-height: 30px;
      }
      .desk-workspace {
        gap: 10px;
        padding: 3px 12px 8px 12px;
      }
      .memo-card {
        padding: 9px 13px;
        gap: 5px;
      }
      .memo-masthead {
        font-size: 9.5px;
        padding: 3px 0;
      }
      .memo-mode-badge {
        font-size: 9.5px;
        padding: 1px 6px;
      }
      .memo-headline {
        font-size: 15px;
        line-height: 1.15;
      }
      .memo-byline {
        font-size: 11px;
        padding-bottom: 3px;
      }
      .memo-body {
        font-size: 12.5px;
        line-height: 1.38;
        gap: 5px;
      }
      .cue-tagger-bar {
        margin-top: 2px;
        padding: 5px 8px;
        gap: 6px;
      }
      .cue-tagger-prompt {
        font-size: 10px;
        min-width: 110px;
      }
      .tag-btn {
        font-size: 10.5px;
        padding: 4px 8px;
        min-height: 30px;
      }
      .verdict-panel {
        min-width: 265px;
        max-width: 340px;
        padding: 8px 10px;
        gap: 5px;
      }
      .panel-title {
        font-size: 10.5px;
        padding-bottom: 4px;
      }
      .diag-section {
        gap: 3px;
      }
      .diag-label {
        font-size: 9.5px;
      }
      .choice-list {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
      }
      .choice-btn {
        padding: 4px 6px;
        min-height: 28px;
        font-size: 11px;
        line-height: 1.18;
      }
      .choice-btn.centered {
        font-size: 10.5px;
      }
      .primary-cta {
        padding: 7px 12px;
        min-height: 34px;
        font-size: 11.5px;
      }
      .critic-feedback {
        padding: 5px 8px;
        font-size: 11px;
        line-height: 1.3;
      }
      .editorial-modal {
        padding: 14px 20px;
        gap: 8px;
        width: min(640px, 94vw);
      }
      .modal-title {
        font-size: 28px;
      }
      .modal-subtitle {
        font-size: 13.5px;
        line-height: 1.35;
      }
      .modal-steps {
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
      }
      .step-chip {
        padding: 6px 8px;
        font-size: 11.5px;
        line-height: 1.25;
      }
    }

    /* Portrait phone fallback */
    @media (max-width: 640px) and (orientation: portrait) {
      .desk-workspace {
        flex-direction: column;
        overflow-y: auto;
        pointer-events: auto;
      }
      .memo-stage {
        flex: none;
      }
      .verdict-panel {
        max-width: 100%;
        min-width: 0;
        width: 100%;
        overflow-y: visible;
      }
      .modal-steps {
        grid-template-columns: 1fr;
      }
    }
  `;
    document.head.appendChild(style);
  }

  // src/main.ts
  var STORAGE_KEY = "satire_scalpel_record_v1";
  var DEFAULT_RECORD = {
    bestScore: 0,
    bestAccuracy: 0,
    stacksCompleted: 0
  };
  var TOOL_LABELS = [
    { id: "exaggeration", label: "Exaggeration" },
    { id: "incongruity", label: "Incongruity" },
    { id: "reversal", label: "Reversal" },
    { id: "parody", label: "Parody" }
  ];
  var TAG_BADGE_TEXT = {
    hyperbole: "HYP",
    understatement: "UND",
    literal: "LIT"
  };
  function getShuffledTargetOrder(caseIdx, count) {
    const orders = [
      [1, 0, 2, 3],
      [2, 3, 0, 1],
      [0, 2, 1, 3],
      [3, 1, 0, 2],
      [1, 2, 3, 0],
      [2, 0, 3, 1]
    ];
    const chosen = orders[caseIdx % orders.length];
    if (chosen && chosen.length === count) return chosen;
    return Array.from({ length: count }, (_, i) => i);
  }
  var SatireScalpelGame = class {
    root;
    deskCanvas;
    audio;
    screen = "title";
    caseIndex = 0;
    score = 0;
    maxPossibleSoFar = 0;
    xrayActive = false;
    selectedCueId = null;
    cueTags = {};
    selectedIntent = null;
    selectedTool = null;
    selectedTargetIndex = null;
    currentEval = null;
    evaluations = [];
    record = { ...DEFAULT_RECORD };
    paused = false;
    lastTs = 0;
    rafId = 0;
    transitioning = false;
    loupeEl;
    constructor() {
      injectStyles();
      const canvas = document.getElementById("desk-canvas");
      const root = document.getElementById("app-root");
      if (!canvas || !root) {
        throw new Error("Missing #desk-canvas or #app-root");
      }
      this.root = root;
      this.deskCanvas = new DeskCanvas(canvas);
      this.audio = new EditorialAudio();
      this.loupeEl = document.createElement("div");
      this.loupeEl.className = "loupe-peek";
      document.body.appendChild(this.loupeEl);
      this.bindGlobalInputs();
      this.registerWindowHandle();
      this.render();
      this.startLoop();
      void this.audio.init();
      void this.hydrateRecord();
    }
    async hydrateRecord() {
      const saved = await loadState(STORAGE_KEY, DEFAULT_RECORD);
      if (saved && typeof saved === "object") {
        this.record = {
          bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
          bestAccuracy: Number.isFinite(saved.bestAccuracy) ? saved.bestAccuracy : 0,
          stacksCompleted: Number.isFinite(saved.stacksCompleted) ? saved.stacksCompleted : 0
        };
        this.syncHandleState();
      }
    }
    bindGlobalInputs() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startNewStack();
          return;
        }
        if (this.screen !== "playing" || this.transitioning) return;
        const key = e.key.toLowerCase();
        if (key === "x") {
          e.preventDefault();
          this.toggleXray();
        } else if (!this.currentEval && this.selectedCueId) {
          if (key === "1") this.tagCue(this.selectedCueId, "hyperbole");
          else if (key === "2") this.tagCue(this.selectedCueId, "understatement");
          else if (key === "3") this.tagCue(this.selectedCueId, "literal");
        } else if (this.currentEval && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceToNextMemo();
        }
      });
      window.addEventListener("pointerdown", () => {
        this.audio.unlockAndStartBgm();
      }, { once: true });
    }
    getCurrentCase() {
      return ESSAY_STACK[this.caseIndex] ?? ESSAY_STACK[0];
    }
    getAccuracy() {
      if (this.maxPossibleSoFar <= 0) return 100;
      return Math.round(this.score / this.maxPossibleSoFar * 100);
    }
    buildSnapshot() {
      const c = this.getCurrentCase();
      const totalCues = Object.keys(c.cues).length;
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        player: {
          caseIndex: this.caseIndex,
          totalCases: ESSAY_STACK.length,
          xrayActive: this.xrayActive,
          taggedCount: Object.keys(this.cueTags).length,
          totalCues,
          submitted: this.currentEval !== null,
          accuracy: this.getAccuracy()
        },
        bestScore: this.record.bestScore,
        muted: this.audio.isMuted()
      };
    }
    syncHandleState() {
      if (window.game) {
        window.game.state = this.buildSnapshot();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.deskCanvas.step(dt);
          }
          this.deskCanvas.render(this.xrayActive);
          this.syncHandleState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTs = performance.now();
        },
        startGame: () => {
          this.startNewStack();
        },
        toggleXray: () => {
          this.toggleXray();
        }
      };
    }
    startLoop() {
      this.lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1e3));
        this.lastTs = now;
        if (!this.paused) {
          this.deskCanvas.step(dt);
        }
        this.deskCanvas.render(this.xrayActive);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    startNewStack() {
      this.audio.unlockAndStartBgm();
      this.audio.playSwoosh();
      this.screen = "playing";
      this.caseIndex = 0;
      this.score = 0;
      this.maxPossibleSoFar = 0;
      this.evaluations = [];
      this.resetCaseInputs();
      this.render();
      this.animateMemoEntrance();
      this.syncHandleState();
    }
    resetCaseInputs() {
      const c = this.getCurrentCase();
      const cueIds = Object.keys(c.cues);
      this.xrayActive = false;
      this.selectedCueId = cueIds[0] ?? null;
      this.cueTags = {};
      this.selectedIntent = null;
      this.selectedTool = null;
      this.selectedTargetIndex = null;
      this.currentEval = null;
      this.hideLoupe();
    }
    toggleXray() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.xrayActive = !this.xrayActive;
      this.audio.playLens(this.xrayActive);
      this.hideLoupe();
      this.render();
      this.syncHandleState();
      const card = this.root.querySelector(".memo-card");
      if (card) {
        gsapWithCSS.fromTo(card, { scale: 0.992 }, { scale: 1, duration: 0.22, ease: "power2.out" });
      }
    }
    selectCue(cueId) {
      if (this.currentEval) return;
      this.audio.playClick();
      this.selectedCueId = cueId;
      this.render();
    }
    tagCue(cueId, tag) {
      if (this.currentEval) return;
      this.audio.unlockAndStartBgm();
      this.audio.playScratch();
      this.cueTags[cueId] = tag;
      const c = this.getCurrentCase();
      const cueIds = Object.keys(c.cues);
      const nextUntagged = cueIds.find((id) => !this.cueTags[id]);
      if (nextUntagged) {
        this.selectedCueId = nextUntagged;
      }
      this.render();
      this.syncHandleState();
      const span = this.root.querySelector(`[data-cue-id="${cueId}"]`);
      if (span) {
        const rect = span.getBoundingClientRect();
        const burstColor = tag === "hyperbole" ? "#b51d24" : tag === "understatement" ? "#a85513" : "#1e4d37";
        this.deskCanvas.triggerBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, burstColor, 12);
      }
    }
    selectIntent(intent) {
      if (this.currentEval) return;
      this.audio.playClick();
      this.selectedIntent = intent;
      if (intent === "genuine") {
        this.selectedTool = "none";
      } else if (this.selectedTool === "none") {
        this.selectedTool = null;
      }
      this.render();
    }
    selectTool(tool) {
      if (this.currentEval || this.selectedIntent === "genuine") return;
      this.audio.playClick();
      this.selectedTool = tool;
      this.render();
    }
    selectTarget(originalIndex) {
      if (this.currentEval) return;
      this.audio.playClick();
      this.selectedTargetIndex = originalIndex;
      this.render();
    }
    canSubmit() {
      if (this.currentEval !== null) return false;
      if (!this.selectedIntent) return false;
      if (this.selectedIntent === "satire" && (!this.selectedTool || this.selectedTool === "none")) {
        return false;
      }
      if (this.selectedTargetIndex === null) return false;
      return true;
    }
    submitVerdict() {
      if (!this.canSubmit()) return;
      const c = this.getCurrentCase();
      const cueList = Object.values(c.cues);
      let cuesCorrect = 0;
      for (const cue of cueList) {
        if (this.cueTags[cue.id] === cue.correctTag) {
          cuesCorrect++;
        }
      }
      const intentCorrect = this.selectedIntent === c.correctIntent;
      const toolCorrect = c.correctIntent === "genuine" ? this.selectedIntent === "genuine" : this.selectedTool === c.correctTool;
      const targetCorrect = this.selectedTargetIndex === c.correctTargetIndex;
      const maxPoints = cueList.length * 10 + 70;
      const pointsEarned = cuesCorrect * 10 + (intentCorrect ? 30 : 0) + (toolCorrect ? 20 : 0) + (targetCorrect ? 20 : 0);
      const stampLabel = this.selectedIntent === "satire" ? "SATIRE EXPOSED" : "GENUINE PROPOSAL";
      const isPerfect = pointsEarned === maxPoints;
      this.currentEval = {
        caseId: c.id,
        headline: c.headline,
        intentCorrect,
        toolCorrect,
        targetCorrect,
        cuesCorrect,
        cuesTotal: cueList.length,
        pointsEarned,
        maxPoints,
        stampLabel,
        isPerfect
      };
      this.evaluations.push(this.currentEval);
      this.score += pointsEarned;
      this.maxPossibleSoFar += maxPoints;
      this.xrayActive = true;
      this.audio.playStamp(intentCorrect && targetCorrect);
      this.deskCanvas.triggerShake(7, 0.24);
      this.render();
      this.syncHandleState();
      const stampEl = this.root.querySelector(".verdict-stamp-overlay");
      if (stampEl) {
        const rect = stampEl.getBoundingClientRect();
        this.deskCanvas.triggerBurst(
          rect.left + rect.width * 0.5,
          rect.top + rect.height * 0.5,
          this.selectedIntent === "satire" ? "#b51d24" : "#1e4d37",
          26
        );
        gsapWithCSS.fromTo(
          stampEl,
          { scale: 2.2, opacity: 0, rotation: -22 },
          { scale: 1, opacity: 0.96, rotation: -10, duration: 0.28, ease: "back.out(1.6)" }
        );
      }
    }
    advanceToNextMemo() {
      if (this.transitioning) return;
      this.transitioning = true;
      this.hideLoupe();
      const isLast = this.caseIndex >= ESSAY_STACK.length - 1;
      const shell = this.root.querySelector(".memo-stack-shell");
      const finishAdvance = () => {
        if (isLast) {
          this.finishStack();
        } else {
          this.caseIndex++;
          this.resetCaseInputs();
          this.audio.playSwoosh();
          this.render();
          this.animateMemoEntrance();
        }
        this.transitioning = false;
        this.syncHandleState();
      };
      if (shell) {
        this.audio.playSwoosh();
        gsapWithCSS.to(shell, {
          x: -window.innerWidth * 0.65,
          y: -36,
          rotation: -11,
          opacity: 0,
          duration: 0.34,
          ease: "power2.in",
          onComplete: finishAdvance
        });
      } else {
        finishAdvance();
      }
    }
    animateMemoEntrance() {
      const shell = this.root.querySelector(".memo-stack-shell");
      if (!shell) return;
      gsapWithCSS.fromTo(
        shell,
        { x: 140, y: -52, rotation: 6, opacity: 0 },
        { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.44, ease: "power3.out" }
      );
    }
    finishStack() {
      this.screen = "gameover";
      this.xrayActive = false;
      this.audio.playFanfare();
      const accuracy = this.getAccuracy();
      this.record = {
        bestScore: Math.max(this.record.bestScore, this.score),
        bestAccuracy: Math.max(this.record.bestAccuracy, accuracy),
        stacksCompleted: this.record.stacksCompleted + 1
      };
      void saveState(STORAGE_KEY, this.record);
      this.render();
      this.syncHandleState();
    }
    showLoupe(cueId, clientX, clientY) {
      if (this.xrayActive || this.screen !== "playing") return;
      const cue = this.getCurrentCase().cues[cueId];
      if (!cue) return;
      this.loupeEl.innerHTML = `
      <div class="loupe-peek-label">X-Ray Loupe Peek</div>
      <div>${cue.xrayText}</div>
    `;
      this.loupeEl.style.display = "block";
      const left = Math.min(window.innerWidth - 275, Math.max(12, clientX + 16));
      const top = Math.min(window.innerHeight - 90, Math.max(12, clientY - 68));
      this.loupeEl.style.left = `${left}px`;
      this.loupeEl.style.top = `${top}px`;
    }
    hideLoupe() {
      this.loupeEl.style.display = "none";
    }
    getCriticRank(accuracy) {
      if (accuracy >= 92) return "Chief Satire Surgeon";
      if (accuracy >= 78) return "Senior Literary Editor";
      if (accuracy >= 60) return "Sharp-Eyed Proofreader";
      return "Junior Desk Reviewer";
    }
    render() {
      if (this.screen === "title") {
        this.renderTitle();
        return;
      }
      if (this.screen === "gameover") {
        this.renderSummary();
        return;
      }
      this.renderDesk();
    }
    renderTitle() {
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const controlHint = isTouch ? "Tap phrases to tag cues, toggle the X-Ray Lens, and stamp your verdict." : "Click phrases to tag cues, press [X] for the X-Ray Lens, and stamp your verdict.";
      this.root.innerHTML = `
      <div class="overlay-backdrop" id="title-overlay">
        <div class="editorial-modal">
          <div class="modal-kicker">Literary Critique Desk \xB7 Est. 1968</div>
          <h1 class="modal-title">The Satire Scalpel</h1>
          <div class="modal-rule"></div>
          <p class="modal-subtitle">
            Peel back the deadpan surface of hyperbolic op-eds to expose the real target of criticism\u2014and spot genuine proposals before you slice them.
          </p>
          <div class="modal-steps">
            <div class="step-chip">
              <strong>1. X-RAY LENS</strong>
              Toggle Literal vs. Satirical Intent to reveal red editorial subtext.
            </div>
            <div class="step-chip">
              <strong>2. TAG CUES</strong>
              Mark highlighted lines as Hyperbole, Understatement, or Literal.
            </div>
            <div class="step-chip">
              <strong>3. STAMP VERDICT</strong>
              Name the comic tool & target, then stamp the memo to advance.
            </div>
          </div>
          <p style="margin:0; font-size:13px; color:#5a4c3e;">${controlHint}</p>
          <button class="primary-cta" id="btn-start-desk" style="max-width:280px;">
            Open Critique Desk
          </button>
        </div>
      </div>
    `;
      const startBtn = this.root.querySelector("#btn-start-desk");
      startBtn?.addEventListener("click", () => this.startNewStack());
    }
    renderSummary() {
      const accuracy = this.getAccuracy();
      const rank = this.getCriticRank(accuracy);
      const ledgerRows = this.evaluations.map(
        (ev, idx) => `
          <div class="ledger-row">
            <span><strong>#${idx + 1}</strong> ${ev.headline}</span>
            <span class="ledger-pts ${ev.pointsEarned < 70 ? "mid" : ""}">${ev.pointsEarned}/${ev.maxPoints}</span>
          </div>
        `
      ).join("");
      this.root.innerHTML = `
      <div class="overlay-backdrop" id="summary-overlay">
        <div class="editorial-modal">
          <div class="modal-kicker">Memo Stack Cleared \xB7 Editorial Review</div>
          <h1 class="modal-title">${rank}</h1>
          <div class="modal-rule"></div>
          <div class="summary-stats">
            <div class="stat-box">
              <div class="stat-val">${this.score}</div>
              <div class="stat-lbl">Total Score</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${accuracy}%</div>
              <div class="stat-lbl">Accuracy</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${this.record.bestScore}</div>
              <div class="stat-lbl">Best Score</div>
            </div>
          </div>
          <div class="ledger-list">${ledgerRows}</div>
          <button class="primary-cta" id="btn-play-again" style="max-width:280px;">
            Review New Stack
          </button>
        </div>
      </div>
    `;
      const replayBtn = this.root.querySelector("#btn-play-again");
      replayBtn?.addEventListener("click", () => this.startNewStack());
    }
    renderDesk() {
      const c = this.getCurrentCase();
      const remainingBelow = ESSAY_STACK.length - 1 - this.caseIndex;
      const isSubmitted = this.currentEval !== null;
      const cueIds = Object.keys(c.cues);
      const taggedCount = Object.keys(this.cueTags).length;
      const activeCue = this.selectedCueId ? c.cues[this.selectedCueId] : null;
      const activeCueTag = this.selectedCueId ? this.cueTags[this.selectedCueId] : void 0;
      const paragraphsHtml = c.paragraphs.map((segs) => {
        const inner = segs.map((seg) => {
          if (seg.type === "text") return seg.text ?? "";
          const cueId = seg.cueId ?? "";
          const cue = c.cues[cueId];
          if (!cue) return "";
          const tag = this.cueTags[cueId];
          const isSel = this.selectedCueId === cueId && !isSubmitted;
          const cls = [
            "cue-span",
            isSel ? "selected" : "",
            tag ? `tag-${tag}` : ""
          ].filter(Boolean).join(" ");
          const textContent = this.xrayActive ? `<span class="cue-literal-strike">${cue.literalText}</span><span class="cue-xray-subtext">\u2192 ${cue.xrayText}</span>` : cue.literalText;
          const badgeHtml = tag ? `<span class="cue-badge ${tag}">${TAG_BADGE_TEXT[tag]}</span>` : this.xrayActive ? `<span class="cue-badge untagged">TAG?</span>` : "";
          let resultHtml = "";
          if (isSubmitted) {
            const ok = tag === cue.correctTag;
            resultHtml = ok ? `<span class="cue-result-mark ok">\u2713</span>` : `<span class="cue-result-mark miss">\u2717(${TAG_BADGE_TEXT[cue.correctTag]})</span>`;
          }
          return `<span class="${cls}" data-cue-id="${cueId}" role="button" tabindex="0">${textContent}${badgeHtml}${resultHtml}</span>`;
        }).join("");
        return `<p>${inner}</p>`;
      }).join("");
      const targetOrder = getShuffledTargetOrder(this.caseIndex, c.targetOptions.length);
      const targetButtonsHtml = targetOrder.map((origIdx) => {
        const text = c.targetOptions[origIdx];
        const isSel = this.selectedTargetIndex === origIdx;
        let cls = "choice-btn";
        if (isSubmitted) {
          if (origIdx === c.correctTargetIndex) cls += " correct-reveal";
          else if (isSel) cls += " wrong-reveal";
        } else if (isSel) {
          cls += " selected";
        }
        return `<button class="${cls}" data-target-idx="${origIdx}" ${isSubmitted ? "disabled" : ""}>${text}</button>`;
      }).join("");
      const toolButtonsHtml = this.selectedIntent === "genuine" && !isSubmitted ? `<div class="muted-note">Not applicable \u2014 Genuine proposals have no satirical tool.</div>` : `<div class="choice-grid">
            ${TOOL_LABELS.map((t) => {
        const isSel = this.selectedTool === t.id;
        let cls = "choice-btn centered";
        if (isSubmitted) {
          if (c.correctTool === t.id) cls += " correct-reveal";
          else if (isSel) cls += " wrong-reveal";
        } else if (isSel) {
          cls += " selected";
        }
        const dis = isSubmitted || this.selectedIntent === "genuine";
        return `<button class="${cls}" data-tool="${t.id}" ${dis ? "disabled" : ""}>${t.label}</button>`;
      }).join("")}
          </div>`;
      const stampCls = this.selectedIntent === "genuine" ? "verdict-stamp-overlay genuine" : "verdict-stamp-overlay";
      const canSubmit = this.canSubmit();
      const isLastCase = this.caseIndex >= ESSAY_STACK.length - 1;
      this.root.innerHTML = `
      <header class="hud-bar">
        <div class="hud-group">
          <div class="hud-pill">STACK <span class="accent">${this.caseIndex + 1}/${ESSAY_STACK.length}</span></div>
          <div class="hud-pill">SCORE <span class="accent">${this.score}</span></div>
          <div class="hud-pill">ACCURACY <span class="accent">${this.getAccuracy()}%</span></div>
        </div>
        <div class="hud-group">
          <button class="hud-btn xray-toggle ${this.xrayActive ? "active" : ""}" id="btn-xray">
            ${this.xrayActive ? "\u25C9 X-RAY: SATIRICAL INTENT" : "\u25CE X-RAY LENS [X]"}
          </button>
          <button class="hud-btn" id="btn-mute" aria-label="Toggle Audio">
            ${this.audio.isMuted() ? "AUDIO: OFF" : "AUDIO: ON"}
          </button>
        </div>
      </header>

      <main class="desk-workspace">
        <section class="memo-stage">
          <div class="memo-stack-shell">
            ${remainingBelow >= 2 ? '<div class="stack-underlayer sheet-2"></div>' : ""}
            ${remainingBelow >= 1 ? '<div class="stack-underlayer sheet-1"></div>' : ""}
            <article class="memo-card ${this.xrayActive ? "xray-on" : ""}">
              ${this.currentEval ? `<div class="${stampCls}" style="opacity:0.96;">${this.currentEval.stampLabel}</div>` : ""}
              <div class="memo-masthead">
                <span class="memo-pub">${c.publication}</span>
                <span>${c.caseNumber} \xB7 ${c.issueDate}</span>
                <span class="memo-mode-badge">${this.xrayActive ? "X-RAY INTENT" : "LITERAL VIEW"}</span>
              </div>
              <h2 class="memo-headline">${this.xrayActive ? c.xrayHeadline : c.headline}</h2>
              <div class="memo-byline">${c.byline}</div>
              <div class="memo-body">${paragraphsHtml}</div>

              <div class="cue-tagger-bar">
                <div class="cue-tagger-prompt">
                  ${isSubmitted ? `CUES TAGGED: ${this.currentEval?.cuesCorrect}/${cueIds.length} ACCURATE` : activeCue ? `TAG SELECTED CUE (${taggedCount}/${cueIds.length}): "${activeCue.literalText.slice(0, 34)}${activeCue.literalText.length > 34 ? "\u2026" : ""}"` : `SELECT A HIGHLIGHTED PHRASE TO TAG (${taggedCount}/${cueIds.length})`}
                </div>
                <div class="cue-tagger-actions">
                  <button class="tag-btn hyperbole ${activeCueTag === "hyperbole" ? "active" : ""}" data-tag="hyperbole" ${isSubmitted || !this.selectedCueId ? "disabled" : ""}>Hyperbole</button>
                  <button class="tag-btn understatement ${activeCueTag === "understatement" ? "active" : ""}" data-tag="understatement" ${isSubmitted || !this.selectedCueId ? "disabled" : ""}>Understatement</button>
                  <button class="tag-btn literal ${activeCueTag === "literal" ? "active" : ""}" data-tag="literal" ${isSubmitted || !this.selectedCueId ? "disabled" : ""}>Literal</button>
                </div>
              </div>
            </article>
          </div>
        </section>

        <aside class="verdict-panel">
          <div class="panel-title">
            <span>EDITORIAL VERDICT</span>
            <span>${c.caseNumber}</span>
          </div>

          <div class="diag-section">
            <div class="diag-label">1. Author's Intent</div>
            <div class="choice-grid">
              <button class="choice-btn centered ${isSubmitted ? c.correctIntent === "satire" ? "correct-reveal" : this.selectedIntent === "satire" ? "wrong-reveal" : "" : this.selectedIntent === "satire" ? "selected" : ""}" data-intent="satire" ${isSubmitted ? "disabled" : ""}>Biting Satire</button>
              <button class="choice-btn centered ${isSubmitted ? c.correctIntent === "genuine" ? "correct-reveal" : this.selectedIntent === "genuine" ? "wrong-reveal" : "" : this.selectedIntent === "genuine" ? "selected" : ""}" data-intent="genuine" ${isSubmitted ? "disabled" : ""}>Genuine Proposal</button>
            </div>
          </div>

          <div class="diag-section">
            <div class="diag-label">2. Primary Comic Tool</div>
            ${toolButtonsHtml}
          </div>

          <div class="diag-section">
            <div class="diag-label">3. Target of Criticism</div>
            <div class="choice-list">${targetButtonsHtml}</div>
          </div>

          ${this.currentEval ? `
                <div class="critic-feedback">
                  <div class="critic-feedback-head">
                    <span>CRITIC'S NOTE</span>
                    <span>+${this.currentEval.pointsEarned} / ${this.currentEval.maxPoints} PTS</span>
                  </div>
                  <div>${c.criticNote}</div>
                </div>
                <button class="primary-cta next-btn" id="btn-next-memo">
                  ${isLastCase ? "View Final Review \u2192" : "Next Memo \u2192"}
                </button>
              ` : `
                <button class="primary-cta" id="btn-stamp-verdict" ${canSubmit ? "" : "disabled"}>
                  ${canSubmit ? "Stamp Verdict" : "Select Intent, Tool & Target"}
                </button>
              `}
        </aside>
      </main>
    `;
      this.root.querySelector("#btn-xray")?.addEventListener("click", () => this.toggleXray());
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        this.audio.toggleMute();
        this.render();
        this.syncHandleState();
      });
      this.root.querySelectorAll(".cue-span").forEach((el) => {
        const cueId = el.dataset.cueId ?? "";
        el.addEventListener("click", () => this.selectCue(cueId));
        el.addEventListener("pointermove", (ev) => {
          if (ev.pointerType === "mouse") {
            this.showLoupe(cueId, ev.clientX, ev.clientY);
          }
        });
        el.addEventListener("pointerleave", () => this.hideLoupe());
      });
      this.root.querySelectorAll("[data-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tag = btn.dataset.tag;
          if (this.selectedCueId) this.tagCue(this.selectedCueId, tag);
        });
      });
      this.root.querySelectorAll("[data-intent]").forEach((btn) => {
        btn.addEventListener("click", () => this.selectIntent(btn.dataset.intent));
      });
      this.root.querySelectorAll("[data-tool]").forEach((btn) => {
        btn.addEventListener("click", () => this.selectTool(btn.dataset.tool));
      });
      this.root.querySelectorAll("[data-target-idx]").forEach((btn) => {
        btn.addEventListener("click", () => this.selectTarget(Number(btn.dataset.targetIdx)));
      });
      this.root.querySelector("#btn-stamp-verdict")?.addEventListener("click", () => this.submitVerdict());
      this.root.querySelector("#btn-next-memo")?.addEventListener("click", () => this.advanceToNextMemo());
    }
  };
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    new SatireScalpelGame();
  }
  void boot();
})();
/*! Bundled license information:

gsap/gsap-core.js:
  (*!
   * GSAP 3.15.1
   * https://gsap.com
   *
   * @license Copyright 2008-2026, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)

gsap/CSSPlugin.js:
  (*!
   * CSSPlugin 3.15.1
   * https://gsap.com
   *
   * Copyright 2008-2026, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9nc2FwL2dzYXAtY29yZS5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2dzYXAvQ1NTUGx1Z2luLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZ3NhcC9pbmRleC5qcyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL2Vzc2F5cy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGVza0NhbnZhcy50cyIsICIuLi9zcmMvc3R5bGVzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJmdW5jdGlvbiBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKHNlbGYpIHsgaWYgKHNlbGYgPT09IHZvaWQgMCkgeyB0aHJvdyBuZXcgUmVmZXJlbmNlRXJyb3IoXCJ0aGlzIGhhc24ndCBiZWVuIGluaXRpYWxpc2VkIC0gc3VwZXIoKSBoYXNuJ3QgYmVlbiBjYWxsZWRcIik7IH0gcmV0dXJuIHNlbGY7IH1cblxuZnVuY3Rpb24gX2luaGVyaXRzTG9vc2Uoc3ViQ2xhc3MsIHN1cGVyQ2xhc3MpIHsgc3ViQ2xhc3MucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShzdXBlckNsYXNzLnByb3RvdHlwZSk7IHN1YkNsYXNzLnByb3RvdHlwZS5jb25zdHJ1Y3RvciA9IHN1YkNsYXNzOyBzdWJDbGFzcy5fX3Byb3RvX18gPSBzdXBlckNsYXNzOyB9XG5cbi8qIVxuICogR1NBUCAzLjE1LjFcbiAqIGh0dHBzOi8vZ3NhcC5jb21cbiAqXG4gKiBAbGljZW5zZSBDb3B5cmlnaHQgMjAwOC0yMDI2LCBHcmVlblNvY2suIEFsbCByaWdodHMgcmVzZXJ2ZWQuXG4gKiBTdWJqZWN0IHRvIHRoZSB0ZXJtcyBhdCBodHRwczovL2dzYXAuY29tL3N0YW5kYXJkLWxpY2Vuc2VcbiAqIEBhdXRob3I6IEphY2sgRG95bGUsIGphY2tAZ3JlZW5zb2NrLmNvbVxuKi9cblxuLyogZXNsaW50LWRpc2FibGUgKi9cbnZhciBfY29uZmlnID0ge1xuICBhdXRvU2xlZXA6IDEyMCxcbiAgZm9yY2UzRDogXCJhdXRvXCIsXG4gIG51bGxUYXJnZXRXYXJuOiAxLFxuICB1bml0czoge1xuICAgIGxpbmVIZWlnaHQ6IFwiXCJcbiAgfVxufSxcbiAgICBfZGVmYXVsdHMgPSB7XG4gIGR1cmF0aW9uOiAuNSxcbiAgb3ZlcndyaXRlOiBmYWxzZSxcbiAgZGVsYXk6IDBcbn0sXG4gICAgX3N1cHByZXNzT3ZlcndyaXRlcyxcbiAgICBfcmV2ZXJ0aW5nLFxuICAgIF9jb250ZXh0LFxuICAgIF9iaWdOdW0gPSAxZTgsXG4gICAgX3RpbnlOdW0gPSAxIC8gX2JpZ051bSxcbiAgICBfMlBJID0gTWF0aC5QSSAqIDIsXG4gICAgX0hBTEZfUEkgPSBfMlBJIC8gNCxcbiAgICBfZ3NJRCA9IDAsXG4gICAgX3NxcnQgPSBNYXRoLnNxcnQsXG4gICAgX2NvcyA9IE1hdGguY29zLFxuICAgIF9zaW4gPSBNYXRoLnNpbixcbiAgICBfaXNTdHJpbmcgPSBmdW5jdGlvbiBfaXNTdHJpbmcodmFsdWUpIHtcbiAgcmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gXCJzdHJpbmdcIjtcbn0sXG4gICAgX2lzRnVuY3Rpb24gPSBmdW5jdGlvbiBfaXNGdW5jdGlvbih2YWx1ZSkge1xuICByZXR1cm4gdHlwZW9mIHZhbHVlID09PSBcImZ1bmN0aW9uXCI7XG59LFxuICAgIF9pc051bWJlciA9IGZ1bmN0aW9uIF9pc051bWJlcih2YWx1ZSkge1xuICByZXR1cm4gdHlwZW9mIHZhbHVlID09PSBcIm51bWJlclwiO1xufSxcbiAgICBfaXNVbmRlZmluZWQgPSBmdW5jdGlvbiBfaXNVbmRlZmluZWQodmFsdWUpIHtcbiAgcmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gXCJ1bmRlZmluZWRcIjtcbn0sXG4gICAgX2lzT2JqZWN0ID0gZnVuY3Rpb24gX2lzT2JqZWN0KHZhbHVlKSB7XG4gIHJldHVybiB0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCI7XG59LFxuICAgIF9pc05vdEZhbHNlID0gZnVuY3Rpb24gX2lzTm90RmFsc2UodmFsdWUpIHtcbiAgcmV0dXJuIHZhbHVlICE9PSBmYWxzZTtcbn0sXG4gICAgX3dpbmRvd0V4aXN0cyA9IGZ1bmN0aW9uIF93aW5kb3dFeGlzdHMoKSB7XG4gIHJldHVybiB0eXBlb2Ygd2luZG93ICE9PSBcInVuZGVmaW5lZFwiO1xufSxcbiAgICBfaXNGdW5jT3JTdHJpbmcgPSBmdW5jdGlvbiBfaXNGdW5jT3JTdHJpbmcodmFsdWUpIHtcbiAgcmV0dXJuIF9pc0Z1bmN0aW9uKHZhbHVlKSB8fCBfaXNTdHJpbmcodmFsdWUpO1xufSxcbiAgICBfaXNUeXBlZEFycmF5ID0gdHlwZW9mIEFycmF5QnVmZmVyID09PSBcImZ1bmN0aW9uXCIgJiYgQXJyYXlCdWZmZXIuaXNWaWV3IHx8IGZ1bmN0aW9uICgpIHt9LFxuICAgIC8vIG5vdGU6IElFMTAgaGFzIEFycmF5QnVmZmVyLCBidXQgTk9UIEFycmF5QnVmZmVyLmlzVmlldygpLlxuX2lzQXJyYXkgPSBBcnJheS5pc0FycmF5LFxuICAgIF9yYW5kb21FeHAgPSAvcmFuZG9tXFwoW14pXStcXCkvZyxcbiAgICBfY29tbWFEZWxpbUV4cCA9IC8sXFxzKi9nLFxuICAgIF9zdHJpY3ROdW1FeHAgPSAvKD86LT9cXC4/XFxkfFxcLikrL2dpLFxuICAgIC8vb25seSBudW1iZXJzIChpbmNsdWRpbmcgbmVnYXRpdmVzIGFuZCBkZWNpbWFscykgYnV0IE5PVCByZWxhdGl2ZSB2YWx1ZXMuXG5fbnVtRXhwID0gL1stKz0uXSpcXGQrWy5lXFwtK10qXFxkKltlXFwtK10qXFxkKi9nLFxuICAgIC8vZmluZHMgYW55IG51bWJlcnMsIGluY2x1ZGluZyBvbmVzIHRoYXQgc3RhcnQgd2l0aCArPSBvciAtPSwgbmVnYXRpdmUgbnVtYmVycywgYW5kIG9uZXMgaW4gc2NpZW50aWZpYyBub3RhdGlvbiBsaWtlIDFlLTguXG5fbnVtV2l0aFVuaXRFeHAgPSAvWy0rPS5dKlxcZCtbLmUtXSpcXGQqW2EteiVdKi9nLFxuICAgIF9jb21wbGV4U3RyaW5nTnVtRXhwID0gL1stKz0uXSpcXGQrXFwuP1xcZCooPzplLXxlXFwrKT9cXGQqL2dpLFxuICAgIC8vZHVwbGljYXRlIHNvIHRoYXQgd2hpbGUgd2UncmUgbG9vcGluZyB0aHJvdWdoIG1hdGNoZXMgZnJvbSBleGVjKCksIGl0IGRvZXNuJ3QgY29udGFtaW5hdGUgdGhlIGxhc3RJbmRleCBvZiBfbnVtRXhwIHdoaWNoIHdlIHVzZSB0byBzZWFyY2ggZm9yIGNvbG9ycyB0b28uXG5fcmVsRXhwID0gL1srLV09LT9bLlxcZF0rLyxcbiAgICBfZGVsaW1pdGVkVmFsdWVFeHAgPSAvW14sJ1wiXFxbXFxdXFxzXSsvZ2ksXG4gICAgLy8gcHJldmlvdXNseSAvWyNcXC0rLl0qXFxiW2EtelxcZFxcLT0rJS5dKy9naSBidXQgZGlkbid0IGNhdGNoIHNwZWNpYWwgY2hhcmFjdGVycy5cbl91bml0RXhwID0gL15bK1xcLT1lXFxzXFxkXSpcXGQrWy5cXGRdKihbYS16XSp8JSlcXHMqJC9pLFxuICAgIF9nbG9iYWxUaW1lbGluZSxcbiAgICBfd2luLFxuICAgIF9jb3JlSW5pdHRlZCxcbiAgICBfZG9jLFxuICAgIF9nbG9iYWxzID0ge30sXG4gICAgX2luc3RhbGxTY29wZSA9IHt9LFxuICAgIF9jb3JlUmVhZHksXG4gICAgX2luc3RhbGwgPSBmdW5jdGlvbiBfaW5zdGFsbChzY29wZSkge1xuICByZXR1cm4gKF9pbnN0YWxsU2NvcGUgPSBfbWVyZ2Uoc2NvcGUsIF9nbG9iYWxzKSkgJiYgZ3NhcDtcbn0sXG4gICAgX21pc3NpbmdQbHVnaW4gPSBmdW5jdGlvbiBfbWlzc2luZ1BsdWdpbihwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIGNvbnNvbGUud2FybihcIkludmFsaWQgcHJvcGVydHlcIiwgcHJvcGVydHksIFwic2V0IHRvXCIsIHZhbHVlLCBcIk1pc3NpbmcgcGx1Z2luPyBnc2FwLnJlZ2lzdGVyUGx1Z2luKClcIik7XG59LFxuICAgIF93YXJuID0gZnVuY3Rpb24gX3dhcm4obWVzc2FnZSwgc3VwcHJlc3MpIHtcbiAgcmV0dXJuICFzdXBwcmVzcyAmJiBjb25zb2xlLndhcm4obWVzc2FnZSk7XG59LFxuICAgIF9hZGRHbG9iYWwgPSBmdW5jdGlvbiBfYWRkR2xvYmFsKG5hbWUsIG9iaikge1xuICByZXR1cm4gbmFtZSAmJiAoX2dsb2JhbHNbbmFtZV0gPSBvYmopICYmIF9pbnN0YWxsU2NvcGUgJiYgKF9pbnN0YWxsU2NvcGVbbmFtZV0gPSBvYmopIHx8IF9nbG9iYWxzO1xufSxcbiAgICBfZW1wdHlGdW5jID0gZnVuY3Rpb24gX2VtcHR5RnVuYygpIHtcbiAgcmV0dXJuIDA7XG59LFxuICAgIF9zdGFydEF0UmV2ZXJ0Q29uZmlnID0ge1xuICBzdXBwcmVzc0V2ZW50czogdHJ1ZSxcbiAgaXNTdGFydDogdHJ1ZSxcbiAga2lsbDogZmFsc2Vcbn0sXG4gICAgX3JldmVydENvbmZpZ05vS2lsbCA9IHtcbiAgc3VwcHJlc3NFdmVudHM6IHRydWUsXG4gIGtpbGw6IGZhbHNlXG59LFxuICAgIF9yZXZlcnRDb25maWcgPSB7XG4gIHN1cHByZXNzRXZlbnRzOiB0cnVlXG59LFxuICAgIF9yZXNlcnZlZFByb3BzID0ge30sXG4gICAgX2xhenlUd2VlbnMgPSBbXSxcbiAgICBfbGF6eUxvb2t1cCA9IHt9LFxuICAgIF9sYXN0UmVuZGVyZWRGcmFtZSxcbiAgICBfcGx1Z2lucyA9IHt9LFxuICAgIF9lZmZlY3RzID0ge30sXG4gICAgX25leHRHQ0ZyYW1lID0gMzAsXG4gICAgX2hhcm5lc3NQbHVnaW5zID0gW10sXG4gICAgX2NhbGxiYWNrTmFtZXMgPSBcIlwiLFxuICAgIF9oYXJuZXNzID0gZnVuY3Rpb24gX2hhcm5lc3ModGFyZ2V0cykge1xuICB2YXIgdGFyZ2V0ID0gdGFyZ2V0c1swXSxcbiAgICAgIGhhcm5lc3NQbHVnaW4sXG4gICAgICBpO1xuICBfaXNPYmplY3QodGFyZ2V0KSB8fCBfaXNGdW5jdGlvbih0YXJnZXQpIHx8ICh0YXJnZXRzID0gW3RhcmdldHNdKTtcblxuICBpZiAoIShoYXJuZXNzUGx1Z2luID0gKHRhcmdldC5fZ3NhcCB8fCB7fSkuaGFybmVzcykpIHtcbiAgICAvLyBmaW5kIHRoZSBmaXJzdCB0YXJnZXQgd2l0aCBhIGhhcm5lc3MuIFdlIGFzc3VtZSB0YXJnZXRzIHBhc3NlZCBpbnRvIGFuIGFuaW1hdGlvbiB3aWxsIGJlIG9mIHNpbWlsYXIgdHlwZSwgbWVhbmluZyB0aGUgc2FtZSBraW5kIG9mIGhhcm5lc3MgY2FuIGJlIHVzZWQgZm9yIHRoZW0gYWxsIChwZXJmb3JtYW5jZSBvcHRpbWl6YXRpb24pXG4gICAgaSA9IF9oYXJuZXNzUGx1Z2lucy5sZW5ndGg7XG5cbiAgICB3aGlsZSAoaS0tICYmICFfaGFybmVzc1BsdWdpbnNbaV0udGFyZ2V0VGVzdCh0YXJnZXQpKSB7fVxuXG4gICAgaGFybmVzc1BsdWdpbiA9IF9oYXJuZXNzUGx1Z2luc1tpXTtcbiAgfVxuXG4gIGkgPSB0YXJnZXRzLmxlbmd0aDtcblxuICB3aGlsZSAoaS0tKSB7XG4gICAgdGFyZ2V0c1tpXSAmJiAodGFyZ2V0c1tpXS5fZ3NhcCB8fCAodGFyZ2V0c1tpXS5fZ3NhcCA9IG5ldyBHU0NhY2hlKHRhcmdldHNbaV0sIGhhcm5lc3NQbHVnaW4pKSkgfHwgdGFyZ2V0cy5zcGxpY2UoaSwgMSk7XG4gIH1cblxuICByZXR1cm4gdGFyZ2V0cztcbn0sXG4gICAgX2dldENhY2hlID0gZnVuY3Rpb24gX2dldENhY2hlKHRhcmdldCkge1xuICByZXR1cm4gdGFyZ2V0Ll9nc2FwIHx8IF9oYXJuZXNzKHRvQXJyYXkodGFyZ2V0KSlbMF0uX2dzYXA7XG59LFxuICAgIF9nZXRQcm9wZXJ0eSA9IGZ1bmN0aW9uIF9nZXRQcm9wZXJ0eSh0YXJnZXQsIHByb3BlcnR5LCB2KSB7XG4gIHJldHVybiAodiA9IHRhcmdldFtwcm9wZXJ0eV0pICYmIF9pc0Z1bmN0aW9uKHYpID8gdGFyZ2V0W3Byb3BlcnR5XSgpIDogX2lzVW5kZWZpbmVkKHYpICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUgJiYgdGFyZ2V0LmdldEF0dHJpYnV0ZShwcm9wZXJ0eSkgfHwgdjtcbn0sXG4gICAgX2ZvckVhY2hOYW1lID0gZnVuY3Rpb24gX2ZvckVhY2hOYW1lKG5hbWVzLCBmdW5jKSB7XG4gIHJldHVybiAobmFtZXMgPSBuYW1lcy5zcGxpdChcIixcIikpLmZvckVhY2goZnVuYykgfHwgbmFtZXM7XG59LFxuICAgIC8vc3BsaXQgYSBjb21tYS1kZWxpbWl0ZWQgbGlzdCBvZiBuYW1lcyBpbnRvIGFuIGFycmF5LCB0aGVuIHJ1biBhIGZvckVhY2goKSBmdW5jdGlvbiBhbmQgcmV0dXJuIHRoZSBzcGxpdCBhcnJheSAodGhpcyBpcyBqdXN0IGEgd2F5IHRvIGNvbnNvbGlkYXRlL3Nob3J0ZW4gc29tZSBjb2RlKS5cbl9yb3VuZCA9IGZ1bmN0aW9uIF9yb3VuZCh2YWx1ZSkge1xuICByZXR1cm4gTWF0aC5yb3VuZCh2YWx1ZSAqIDEwMDAwMCkgLyAxMDAwMDAgfHwgMDtcbn0sXG4gICAgX3JvdW5kUHJlY2lzZSA9IGZ1bmN0aW9uIF9yb3VuZFByZWNpc2UodmFsdWUpIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodmFsdWUgKiAxMDAwMDAwMCkgLyAxMDAwMDAwMCB8fCAwO1xufSxcbiAgICAvLyBpbmNyZWFzZWQgcHJlY2lzaW9uIG1vc3RseSBmb3IgdGltaW5nIHZhbHVlcy5cbl9wYXJzZVJlbGF0aXZlID0gZnVuY3Rpb24gX3BhcnNlUmVsYXRpdmUoc3RhcnQsIHZhbHVlKSB7XG4gIHZhciBvcGVyYXRvciA9IHZhbHVlLmNoYXJBdCgwKSxcbiAgICAgIGVuZCA9IHBhcnNlRmxvYXQodmFsdWUuc3Vic3RyKDIpKTtcbiAgc3RhcnQgPSBwYXJzZUZsb2F0KHN0YXJ0KTtcbiAgcmV0dXJuIG9wZXJhdG9yID09PSBcIitcIiA/IHN0YXJ0ICsgZW5kIDogb3BlcmF0b3IgPT09IFwiLVwiID8gc3RhcnQgLSBlbmQgOiBvcGVyYXRvciA9PT0gXCIqXCIgPyBzdGFydCAqIGVuZCA6IHN0YXJ0IC8gZW5kO1xufSxcbiAgICBfYXJyYXlDb250YWluc0FueSA9IGZ1bmN0aW9uIF9hcnJheUNvbnRhaW5zQW55KHRvU2VhcmNoLCB0b0ZpbmQpIHtcbiAgLy9zZWFyY2hlcyBvbmUgYXJyYXkgdG8gZmluZCBtYXRjaGVzIGZvciBhbnkgb2YgdGhlIGl0ZW1zIGluIHRoZSB0b0ZpbmQgYXJyYXkuIEFzIHNvb24gYXMgb25lIGlzIGZvdW5kLCBpdCByZXR1cm5zIHRydWUuIEl0IGRvZXMgTk9UIHJldHVybiBhbGwgdGhlIG1hdGNoZXM7IGl0J3Mgc2ltcGx5IGEgYm9vbGVhbiBzZWFyY2guXG4gIHZhciBsID0gdG9GaW5kLmxlbmd0aCxcbiAgICAgIGkgPSAwO1xuXG4gIGZvciAoOyB0b1NlYXJjaC5pbmRleE9mKHRvRmluZFtpXSkgPCAwICYmICsraSA8IGw7KSB7fVxuXG4gIHJldHVybiBpIDwgbDtcbn0sXG4gICAgX2xhenlSZW5kZXIgPSBmdW5jdGlvbiBfbGF6eVJlbmRlcigpIHtcbiAgdmFyIGwgPSBfbGF6eVR3ZWVucy5sZW5ndGgsXG4gICAgICBhID0gX2xhenlUd2VlbnMuc2xpY2UoMCksXG4gICAgICBpLFxuICAgICAgdHdlZW47XG5cbiAgX2xhenlMb29rdXAgPSB7fTtcbiAgX2xhenlUd2VlbnMubGVuZ3RoID0gMDtcblxuICBmb3IgKGkgPSAwOyBpIDwgbDsgaSsrKSB7XG4gICAgdHdlZW4gPSBhW2ldO1xuICAgIHR3ZWVuICYmIHR3ZWVuLl9sYXp5ICYmICh0d2Vlbi5yZW5kZXIodHdlZW4uX2xhenlbMF0sIHR3ZWVuLl9sYXp5WzFdLCB0cnVlKS5fbGF6eSA9IDApO1xuICB9XG59LFxuICAgIF9pc1JldmVydFdvcnRoeSA9IGZ1bmN0aW9uIF9pc1JldmVydFdvcnRoeShhbmltYXRpb24pIHtcbiAgcmV0dXJuICEhKGFuaW1hdGlvbi5faW5pdHRlZCB8fCBhbmltYXRpb24uX3N0YXJ0QXQgfHwgYW5pbWF0aW9uLmFkZCk7XG59LFxuICAgIF9sYXp5U2FmZVJlbmRlciA9IGZ1bmN0aW9uIF9sYXp5U2FmZVJlbmRlcihhbmltYXRpb24sIHRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSkge1xuICBfbGF6eVR3ZWVucy5sZW5ndGggJiYgIV9yZXZlcnRpbmcgJiYgX2xhenlSZW5kZXIoKTtcbiAgYW5pbWF0aW9uLnJlbmRlcih0aW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UgfHwgISEoX3JldmVydGluZyAmJiB0aW1lIDwgMCAmJiBfaXNSZXZlcnRXb3J0aHkoYW5pbWF0aW9uKSkpO1xuICBfbGF6eVR3ZWVucy5sZW5ndGggJiYgIV9yZXZlcnRpbmcgJiYgX2xhenlSZW5kZXIoKTsgLy9pbiBjYXNlIHJlbmRlcmluZyBjYXVzZWQgYW55IHR3ZWVucyB0byBsYXp5LWluaXQsIHdlIHNob3VsZCByZW5kZXIgdGhlbSBiZWNhdXNlIHR5cGljYWxseSB3aGVuIHNvbWVvbmUgY2FsbHMgc2VlaygpIG9yIHRpbWUoKSBvciBwcm9ncmVzcygpLCB0aGV5IGV4cGVjdCBhbiBpbW1lZGlhdGUgcmVuZGVyLlxufSxcbiAgICBfbnVtZXJpY0lmUG9zc2libGUgPSBmdW5jdGlvbiBfbnVtZXJpY0lmUG9zc2libGUodmFsdWUpIHtcbiAgdmFyIG4gPSBwYXJzZUZsb2F0KHZhbHVlKTtcbiAgcmV0dXJuIChuIHx8IG4gPT09IDApICYmICh2YWx1ZSArIFwiXCIpLm1hdGNoKF9kZWxpbWl0ZWRWYWx1ZUV4cCkubGVuZ3RoIDwgMiA/IG4gOiBfaXNTdHJpbmcodmFsdWUpID8gdmFsdWUudHJpbSgpIDogdmFsdWU7XG59LFxuICAgIF9wYXNzVGhyb3VnaCA9IGZ1bmN0aW9uIF9wYXNzVGhyb3VnaChwKSB7XG4gIHJldHVybiBwO1xufSxcbiAgICBfc2V0RGVmYXVsdHMgPSBmdW5jdGlvbiBfc2V0RGVmYXVsdHMob2JqLCBkZWZhdWx0cykge1xuICBmb3IgKHZhciBwIGluIGRlZmF1bHRzKSB7XG4gICAgcCBpbiBvYmogfHwgKG9ialtwXSA9IGRlZmF1bHRzW3BdKTtcbiAgfVxuXG4gIHJldHVybiBvYmo7XG59LFxuICAgIF9zZXRLZXlmcmFtZURlZmF1bHRzID0gZnVuY3Rpb24gX3NldEtleWZyYW1lRGVmYXVsdHMoZXhjbHVkZUR1cmF0aW9uKSB7XG4gIHJldHVybiBmdW5jdGlvbiAob2JqLCBkZWZhdWx0cykge1xuICAgIGZvciAodmFyIHAgaW4gZGVmYXVsdHMpIHtcbiAgICAgIHAgaW4gb2JqIHx8IHAgPT09IFwiZHVyYXRpb25cIiAmJiBleGNsdWRlRHVyYXRpb24gfHwgcCA9PT0gXCJlYXNlXCIgfHwgKG9ialtwXSA9IGRlZmF1bHRzW3BdKTtcbiAgICB9XG4gIH07XG59LFxuICAgIF9tZXJnZSA9IGZ1bmN0aW9uIF9tZXJnZShiYXNlLCB0b01lcmdlKSB7XG4gIGZvciAodmFyIHAgaW4gdG9NZXJnZSkge1xuICAgIGJhc2VbcF0gPSB0b01lcmdlW3BdO1xuICB9XG5cbiAgcmV0dXJuIGJhc2U7XG59LFxuICAgIF9tZXJnZURlZXAgPSBmdW5jdGlvbiBfbWVyZ2VEZWVwKGJhc2UsIHRvTWVyZ2UpIHtcbiAgZm9yICh2YXIgcCBpbiB0b01lcmdlKSB7XG4gICAgcCAhPT0gXCJfX3Byb3RvX19cIiAmJiBwICE9PSBcImNvbnN0cnVjdG9yXCIgJiYgcCAhPT0gXCJwcm90b3R5cGVcIiAmJiAoYmFzZVtwXSA9IF9pc09iamVjdCh0b01lcmdlW3BdKSA/IF9tZXJnZURlZXAoYmFzZVtwXSB8fCAoYmFzZVtwXSA9IHt9KSwgdG9NZXJnZVtwXSkgOiB0b01lcmdlW3BdKTtcbiAgfVxuXG4gIHJldHVybiBiYXNlO1xufSxcbiAgICBfY29weUV4Y2x1ZGluZyA9IGZ1bmN0aW9uIF9jb3B5RXhjbHVkaW5nKG9iaiwgZXhjbHVkaW5nKSB7XG4gIHZhciBjb3B5ID0ge30sXG4gICAgICBwO1xuXG4gIGZvciAocCBpbiBvYmopIHtcbiAgICBwIGluIGV4Y2x1ZGluZyB8fCAoY29weVtwXSA9IG9ialtwXSk7XG4gIH1cblxuICByZXR1cm4gY29weTtcbn0sXG4gICAgX2luaGVyaXREZWZhdWx0cyA9IGZ1bmN0aW9uIF9pbmhlcml0RGVmYXVsdHModmFycykge1xuICB2YXIgcGFyZW50ID0gdmFycy5wYXJlbnQgfHwgX2dsb2JhbFRpbWVsaW5lLFxuICAgICAgZnVuYyA9IHZhcnMua2V5ZnJhbWVzID8gX3NldEtleWZyYW1lRGVmYXVsdHMoX2lzQXJyYXkodmFycy5rZXlmcmFtZXMpKSA6IF9zZXREZWZhdWx0cztcblxuICBpZiAoX2lzTm90RmFsc2UodmFycy5pbmhlcml0KSkge1xuICAgIHdoaWxlIChwYXJlbnQpIHtcbiAgICAgIGZ1bmModmFycywgcGFyZW50LnZhcnMuZGVmYXVsdHMpO1xuICAgICAgcGFyZW50ID0gcGFyZW50LnBhcmVudCB8fCBwYXJlbnQuX2RwO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB2YXJzO1xufSxcbiAgICBfYXJyYXlzTWF0Y2ggPSBmdW5jdGlvbiBfYXJyYXlzTWF0Y2goYTEsIGEyKSB7XG4gIHZhciBpID0gYTEubGVuZ3RoLFxuICAgICAgbWF0Y2ggPSBpID09PSBhMi5sZW5ndGg7XG5cbiAgd2hpbGUgKG1hdGNoICYmIGktLSAmJiBhMVtpXSA9PT0gYTJbaV0pIHt9XG5cbiAgcmV0dXJuIGkgPCAwO1xufSxcbiAgICBfYWRkTGlua2VkTGlzdEl0ZW0gPSBmdW5jdGlvbiBfYWRkTGlua2VkTGlzdEl0ZW0ocGFyZW50LCBjaGlsZCwgZmlyc3RQcm9wLCBsYXN0UHJvcCwgc29ydEJ5KSB7XG4gIGlmIChmaXJzdFByb3AgPT09IHZvaWQgMCkge1xuICAgIGZpcnN0UHJvcCA9IFwiX2ZpcnN0XCI7XG4gIH1cblxuICBpZiAobGFzdFByb3AgPT09IHZvaWQgMCkge1xuICAgIGxhc3RQcm9wID0gXCJfbGFzdFwiO1xuICB9XG5cbiAgdmFyIHByZXYgPSBwYXJlbnRbbGFzdFByb3BdLFxuICAgICAgdDtcblxuICBpZiAoc29ydEJ5KSB7XG4gICAgdCA9IGNoaWxkW3NvcnRCeV07XG5cbiAgICB3aGlsZSAocHJldiAmJiBwcmV2W3NvcnRCeV0gPiB0KSB7XG4gICAgICBwcmV2ID0gcHJldi5fcHJldjtcbiAgICB9XG4gIH1cblxuICBpZiAocHJldikge1xuICAgIGNoaWxkLl9uZXh0ID0gcHJldi5fbmV4dDtcbiAgICBwcmV2Ll9uZXh0ID0gY2hpbGQ7XG4gIH0gZWxzZSB7XG4gICAgY2hpbGQuX25leHQgPSBwYXJlbnRbZmlyc3RQcm9wXTtcbiAgICBwYXJlbnRbZmlyc3RQcm9wXSA9IGNoaWxkO1xuICB9XG5cbiAgaWYgKGNoaWxkLl9uZXh0KSB7XG4gICAgY2hpbGQuX25leHQuX3ByZXYgPSBjaGlsZDtcbiAgfSBlbHNlIHtcbiAgICBwYXJlbnRbbGFzdFByb3BdID0gY2hpbGQ7XG4gIH1cblxuICBjaGlsZC5fcHJldiA9IHByZXY7XG4gIGNoaWxkLnBhcmVudCA9IGNoaWxkLl9kcCA9IHBhcmVudDtcbiAgcmV0dXJuIGNoaWxkO1xufSxcbiAgICBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0gPSBmdW5jdGlvbiBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0ocGFyZW50LCBjaGlsZCwgZmlyc3RQcm9wLCBsYXN0UHJvcCkge1xuICBpZiAoZmlyc3RQcm9wID09PSB2b2lkIDApIHtcbiAgICBmaXJzdFByb3AgPSBcIl9maXJzdFwiO1xuICB9XG5cbiAgaWYgKGxhc3RQcm9wID09PSB2b2lkIDApIHtcbiAgICBsYXN0UHJvcCA9IFwiX2xhc3RcIjtcbiAgfVxuXG4gIHZhciBwcmV2ID0gY2hpbGQuX3ByZXYsXG4gICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG5cbiAgaWYgKHByZXYpIHtcbiAgICBwcmV2Ll9uZXh0ID0gbmV4dDtcbiAgfSBlbHNlIGlmIChwYXJlbnRbZmlyc3RQcm9wXSA9PT0gY2hpbGQpIHtcbiAgICBwYXJlbnRbZmlyc3RQcm9wXSA9IG5leHQ7XG4gIH1cblxuICBpZiAobmV4dCkge1xuICAgIG5leHQuX3ByZXYgPSBwcmV2O1xuICB9IGVsc2UgaWYgKHBhcmVudFtsYXN0UHJvcF0gPT09IGNoaWxkKSB7XG4gICAgcGFyZW50W2xhc3RQcm9wXSA9IHByZXY7XG4gIH1cblxuICBjaGlsZC5fbmV4dCA9IGNoaWxkLl9wcmV2ID0gY2hpbGQucGFyZW50ID0gbnVsbDsgLy8gZG9uJ3QgZGVsZXRlIHRoZSBfZHAganVzdCBzbyB3ZSBjYW4gcmV2ZXJ0IGlmIG5lY2Vzc2FyeS4gQnV0IHBhcmVudCBzaG91bGQgYmUgbnVsbCB0byBpbmRpY2F0ZSB0aGUgaXRlbSBpc24ndCBpbiBhIGxpbmtlZCBsaXN0LlxufSxcbiAgICBfcmVtb3ZlRnJvbVBhcmVudCA9IGZ1bmN0aW9uIF9yZW1vdmVGcm9tUGFyZW50KGNoaWxkLCBvbmx5SWZQYXJlbnRIYXNBdXRvUmVtb3ZlKSB7XG4gIGNoaWxkLnBhcmVudCAmJiAoIW9ubHlJZlBhcmVudEhhc0F1dG9SZW1vdmUgfHwgY2hpbGQucGFyZW50LmF1dG9SZW1vdmVDaGlsZHJlbikgJiYgY2hpbGQucGFyZW50LnJlbW92ZSAmJiBjaGlsZC5wYXJlbnQucmVtb3ZlKGNoaWxkKTtcbiAgY2hpbGQuX2FjdCA9IDA7XG59LFxuICAgIF91bmNhY2hlID0gZnVuY3Rpb24gX3VuY2FjaGUoYW5pbWF0aW9uLCBjaGlsZCkge1xuICBpZiAoYW5pbWF0aW9uICYmICghY2hpbGQgfHwgY2hpbGQuX2VuZCA+IGFuaW1hdGlvbi5fZHVyIHx8IGNoaWxkLl9zdGFydCA8IDApKSB7XG4gICAgLy8gcGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uOiBpZiBhIGNoaWxkIGFuaW1hdGlvbiBpcyBwYXNzZWQgaW4gd2Ugc2hvdWxkIG9ubHkgdW5jYWNoZSBpZiB0aGF0IGNoaWxkIEVYVEVORFMgdGhlIGFuaW1hdGlvbiAoaXRzIGVuZCB0aW1lIGlzIGJleW9uZCB0aGUgZW5kKVxuICAgIHZhciBhID0gYW5pbWF0aW9uO1xuXG4gICAgd2hpbGUgKGEpIHtcbiAgICAgIGEuX2RpcnR5ID0gMTtcbiAgICAgIGEgPSBhLnBhcmVudDtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gYW5pbWF0aW9uO1xufSxcbiAgICBfcmVjYWNoZUFuY2VzdG9ycyA9IGZ1bmN0aW9uIF9yZWNhY2hlQW5jZXN0b3JzKGFuaW1hdGlvbikge1xuICB2YXIgcGFyZW50ID0gYW5pbWF0aW9uLnBhcmVudDtcblxuICB3aGlsZSAocGFyZW50ICYmIHBhcmVudC5wYXJlbnQpIHtcbiAgICAvL3NvbWV0aW1lcyB3ZSBtdXN0IGZvcmNlIGEgcmUtc29ydCBvZiBhbGwgY2hpbGRyZW4gYW5kIHVwZGF0ZSB0aGUgZHVyYXRpb24vdG90YWxEdXJhdGlvbiBvZiBhbGwgYW5jZXN0b3IgdGltZWxpbmVzIGltbWVkaWF0ZWx5IGluIGNhc2UsIGZvciBleGFtcGxlLCBpbiB0aGUgbWlkZGxlIG9mIGEgcmVuZGVyIGxvb3AsIG9uZSB0d2VlbiBhbHRlcnMgYW5vdGhlciB0d2VlbidzIHRpbWVTY2FsZSB3aGljaCBzaG92ZXMgaXRzIHN0YXJ0VGltZSBiZWZvcmUgMCwgZm9yY2luZyB0aGUgcGFyZW50IHRpbWVsaW5lIHRvIHNoaWZ0IGFyb3VuZCBhbmQgc2hpZnRDaGlsZHJlbigpIHdoaWNoIGNvdWxkIGFmZmVjdCB0aGF0IG5leHQgdHdlZW4ncyByZW5kZXIgKHN0YXJ0VGltZSkuIERvZXNuJ3QgbWF0dGVyIGZvciB0aGUgcm9vdCB0aW1lbGluZSB0aG91Z2guXG4gICAgcGFyZW50Ll9kaXJ0eSA9IDE7XG4gICAgcGFyZW50LnRvdGFsRHVyYXRpb24oKTtcbiAgICBwYXJlbnQgPSBwYXJlbnQucGFyZW50O1xuICB9XG5cbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG4gICAgX3Jld2luZFN0YXJ0QXQgPSBmdW5jdGlvbiBfcmV3aW5kU3RhcnRBdCh0d2VlbiwgdG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpIHtcbiAgcmV0dXJuIHR3ZWVuLl9zdGFydEF0ICYmIChfcmV2ZXJ0aW5nID8gdHdlZW4uX3N0YXJ0QXQucmV2ZXJ0KF9yZXZlcnRDb25maWdOb0tpbGwpIDogdHdlZW4udmFycy5pbW1lZGlhdGVSZW5kZXIgJiYgIXR3ZWVuLnZhcnMuYXV0b1JldmVydCB8fCB0d2Vlbi5fc3RhcnRBdC5yZW5kZXIodG90YWxUaW1lLCB0cnVlLCBmb3JjZSkpO1xufSxcbiAgICBfaGFzTm9QYXVzZWRBbmNlc3RvcnMgPSBmdW5jdGlvbiBfaGFzTm9QYXVzZWRBbmNlc3RvcnMoYW5pbWF0aW9uKSB7XG4gIHJldHVybiAhYW5pbWF0aW9uIHx8IGFuaW1hdGlvbi5fdHMgJiYgX2hhc05vUGF1c2VkQW5jZXN0b3JzKGFuaW1hdGlvbi5wYXJlbnQpO1xufSxcbiAgICBfZWxhcHNlZEN5Y2xlRHVyYXRpb24gPSBmdW5jdGlvbiBfZWxhcHNlZEN5Y2xlRHVyYXRpb24oYW5pbWF0aW9uKSB7XG4gIHJldHVybiBhbmltYXRpb24uX3JlcGVhdCA/IF9hbmltYXRpb25DeWNsZShhbmltYXRpb24uX3RUaW1lLCBhbmltYXRpb24gPSBhbmltYXRpb24uZHVyYXRpb24oKSArIGFuaW1hdGlvbi5fckRlbGF5KSAqIGFuaW1hdGlvbiA6IDA7XG59LFxuICAgIC8vIGZlZWQgaW4gdGhlIHRvdGFsVGltZSBhbmQgY3ljbGVEdXJhdGlvbiBhbmQgaXQnbGwgcmV0dXJuIHRoZSBjeWNsZSAoaXRlcmF0aW9uIG1pbnVzIDEpIGFuZCBpZiB0aGUgcGxheWhlYWQgaXMgZXhhY3RseSBhdCB0aGUgdmVyeSBFTkQsIGl0IHdpbGwgTk9UIGJ1bXAgdXAgdG8gdGhlIG5leHQgY3ljbGUuXG5fYW5pbWF0aW9uQ3ljbGUgPSBmdW5jdGlvbiBfYW5pbWF0aW9uQ3ljbGUodFRpbWUsIGN5Y2xlRHVyYXRpb24pIHtcbiAgdmFyIHdob2xlID0gTWF0aC5mbG9vcih0VGltZSA9IF9yb3VuZFByZWNpc2UodFRpbWUgLyBjeWNsZUR1cmF0aW9uKSk7XG4gIHJldHVybiB0VGltZSAmJiB3aG9sZSA9PT0gdFRpbWUgPyB3aG9sZSAtIDEgOiB3aG9sZTtcbn0sXG4gICAgX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUgPSBmdW5jdGlvbiBfcGFyZW50VG9DaGlsZFRvdGFsVGltZShwYXJlbnRUaW1lLCBjaGlsZCkge1xuICByZXR1cm4gKHBhcmVudFRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzICsgKGNoaWxkLl90cyA+PSAwID8gMCA6IGNoaWxkLl9kaXJ0eSA/IGNoaWxkLnRvdGFsRHVyYXRpb24oKSA6IGNoaWxkLl90RHVyKTtcbn0sXG4gICAgX3NldEVuZCA9IGZ1bmN0aW9uIF9zZXRFbmQoYW5pbWF0aW9uKSB7XG4gIHJldHVybiBhbmltYXRpb24uX2VuZCA9IF9yb3VuZFByZWNpc2UoYW5pbWF0aW9uLl9zdGFydCArIChhbmltYXRpb24uX3REdXIgLyBNYXRoLmFicyhhbmltYXRpb24uX3RzIHx8IGFuaW1hdGlvbi5fcnRzIHx8IF90aW55TnVtKSB8fCAwKSk7XG59LFxuICAgIF9hbGlnblBsYXloZWFkID0gZnVuY3Rpb24gX2FsaWduUGxheWhlYWQoYW5pbWF0aW9uLCB0b3RhbFRpbWUpIHtcbiAgLy8gYWRqdXN0cyB0aGUgYW5pbWF0aW9uJ3MgX3N0YXJ0IGFuZCBfZW5kIGFjY29yZGluZyB0byB0aGUgcHJvdmlkZWQgdG90YWxUaW1lIChvbmx5IGlmIHRoZSBwYXJlbnQncyBzbW9vdGhDaGlsZFRpbWluZyBpcyB0cnVlIGFuZCB0aGUgYW5pbWF0aW9uIGlzbid0IHBhdXNlZCkuIEl0IGRvZXNuJ3QgZG8gYW55IHJlbmRlcmluZyBvciBmb3JjaW5nIHRoaW5ncyBiYWNrIGludG8gcGFyZW50IHRpbWVsaW5lcywgZXRjLiAtIHRoYXQncyB3aGF0IHRvdGFsVGltZSgpIGlzIGZvci5cbiAgdmFyIHBhcmVudCA9IGFuaW1hdGlvbi5fZHA7XG5cbiAgaWYgKHBhcmVudCAmJiBwYXJlbnQuc21vb3RoQ2hpbGRUaW1pbmcgJiYgYW5pbWF0aW9uLl90cykge1xuICAgIGFuaW1hdGlvbi5fc3RhcnQgPSBfcm91bmRQcmVjaXNlKHBhcmVudC5fdGltZSAtIChhbmltYXRpb24uX3RzID4gMCA/IHRvdGFsVGltZSAvIGFuaW1hdGlvbi5fdHMgOiAoKGFuaW1hdGlvbi5fZGlydHkgPyBhbmltYXRpb24udG90YWxEdXJhdGlvbigpIDogYW5pbWF0aW9uLl90RHVyKSAtIHRvdGFsVGltZSkgLyAtYW5pbWF0aW9uLl90cykpO1xuXG4gICAgX3NldEVuZChhbmltYXRpb24pO1xuXG4gICAgcGFyZW50Ll9kaXJ0eSB8fCBfdW5jYWNoZShwYXJlbnQsIGFuaW1hdGlvbik7IC8vZm9yIHBlcmZvcm1hbmNlIGltcHJvdmVtZW50LiBJZiB0aGUgcGFyZW50J3MgY2FjaGUgaXMgYWxyZWFkeSBkaXJ0eSwgaXQgYWxyZWFkeSB0b29rIGNhcmUgb2YgbWFya2luZyB0aGUgYW5jZXN0b3JzIGFzIGRpcnR5IHRvbywgc28gc2tpcCB0aGUgZnVuY3Rpb24gY2FsbCBoZXJlLlxuICB9XG5cbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG5cbi8qXG5fdG90YWxUaW1lVG9UaW1lID0gKGNsYW1wZWRUb3RhbFRpbWUsIGR1cmF0aW9uLCByZXBlYXQsIHJlcGVhdERlbGF5LCB5b3lvKSA9PiB7XG5cdGxldCBjeWNsZUR1cmF0aW9uID0gZHVyYXRpb24gKyByZXBlYXREZWxheSxcblx0XHR0aW1lID0gX3JvdW5kKGNsYW1wZWRUb3RhbFRpbWUgJSBjeWNsZUR1cmF0aW9uKTtcblx0aWYgKHRpbWUgPiBkdXJhdGlvbikge1xuXHRcdHRpbWUgPSBkdXJhdGlvbjtcblx0fVxuXHRyZXR1cm4gKHlveW8gJiYgKH5+KGNsYW1wZWRUb3RhbFRpbWUgLyBjeWNsZUR1cmF0aW9uKSAmIDEpKSA/IGR1cmF0aW9uIC0gdGltZSA6IHRpbWU7XG59LFxuKi9cbl9wb3N0QWRkQ2hlY2tzID0gZnVuY3Rpb24gX3Bvc3RBZGRDaGVja3ModGltZWxpbmUsIGNoaWxkKSB7XG4gIHZhciB0O1xuXG4gIGlmIChjaGlsZC5fdGltZSB8fCAhY2hpbGQuX2R1ciAmJiBjaGlsZC5faW5pdHRlZCB8fCBjaGlsZC5fc3RhcnQgPCB0aW1lbGluZS5fdGltZSAmJiAoY2hpbGQuX2R1ciB8fCAhY2hpbGQuYWRkKSkge1xuICAgIC8vIGluIGNhc2UsIGZvciBleGFtcGxlLCB0aGUgX3N0YXJ0IGlzIG1vdmVkIG9uIGEgdHdlZW4gdGhhdCBoYXMgYWxyZWFkeSByZW5kZXJlZCwgb3IgaWYgaXQncyBiZWluZyBpbnNlcnRlZCBpbnRvIGEgdGltZWxpbmUgQkVGT1JFIHdoZXJlIHRoZSBwbGF5aGVhZCBpcyBjdXJyZW50bHkuIEltYWdpbmUgaXQncyBhdCBpdHMgZW5kIHN0YXRlLCB0aGVuIHRoZSBzdGFydFRpbWUgaXMgbW92ZWQgV0FZIGxhdGVyIChhZnRlciB0aGUgZW5kIG9mIHRoaXMgdGltZWxpbmUpLCBpdCBzaG91bGQgcmVuZGVyIGF0IGl0cyBiZWdpbm5pbmcuIFNwZWNpYWwgY2FzZTogaWYgaXQncyBhIHRpbWVsaW5lIChoYXMgLmFkZCgpIG1ldGhvZCkgYW5kIG5vIGR1cmF0aW9uLCB3ZSBjYW4gc2tpcCByZW5kZXJpbmcgYmVjYXVzZSB0aGUgdXNlciBtYXkgYmUgcG9wdWxhdGluZyBpdCBBRlRFUiBhZGRpbmcgaXQgdG8gYSBwYXJlbnQgdGltZWxpbmUgKHVuY29udmVudGlvbmFsLCBidXQgcG9zc2libGUsIGFuZCB3ZSB3b3VsZG4ndCB3YW50IGl0IHRvIGdldCByZW1vdmVkIGlmIHRoZSBwYXJlbnQncyBhdXRvUmVtb3ZlQ2hpbGRyZW4gaXMgdHJ1ZSkuXG4gICAgdCA9IF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lKHRpbWVsaW5lLnJhd1RpbWUoKSwgY2hpbGQpO1xuXG4gICAgaWYgKCFjaGlsZC5fZHVyIHx8IF9jbGFtcCgwLCBjaGlsZC50b3RhbER1cmF0aW9uKCksIHQpIC0gY2hpbGQuX3RUaW1lID4gX3RpbnlOdW0pIHtcbiAgICAgIGNoaWxkLnJlbmRlcih0LCB0cnVlKTtcbiAgICB9XG4gIH0gLy9pZiB0aGUgdGltZWxpbmUgaGFzIGFscmVhZHkgZW5kZWQgYnV0IHRoZSBpbnNlcnRlZCB0d2Vlbi90aW1lbGluZSBleHRlbmRzIHRoZSBkdXJhdGlvbiwgd2Ugc2hvdWxkIGVuYWJsZSB0aGlzIHRpbWVsaW5lIGFnYWluIHNvIHRoYXQgaXQgcmVuZGVycyBwcm9wZXJseS4gV2Ugc2hvdWxkIGFsc28gYWxpZ24gdGhlIHBsYXloZWFkIHdpdGggdGhlIHBhcmVudCB0aW1lbGluZSdzIHdoZW4gYXBwcm9wcmlhdGUuXG5cblxuICBpZiAoX3VuY2FjaGUodGltZWxpbmUsIGNoaWxkKS5fZHAgJiYgdGltZWxpbmUuX2luaXR0ZWQgJiYgdGltZWxpbmUuX3RpbWUgPj0gdGltZWxpbmUuX2R1ciAmJiB0aW1lbGluZS5fdHMpIHtcbiAgICAvL2luIGNhc2UgYW55IG9mIHRoZSBhbmNlc3RvcnMgaGFkIGNvbXBsZXRlZCBidXQgc2hvdWxkIG5vdyBiZSBlbmFibGVkLi4uXG4gICAgaWYgKHRpbWVsaW5lLl9kdXIgPCB0aW1lbGluZS5kdXJhdGlvbigpKSB7XG4gICAgICB0ID0gdGltZWxpbmU7XG5cbiAgICAgIHdoaWxlICh0Ll9kcCkge1xuICAgICAgICB0LnJhd1RpbWUoKSA+PSAwICYmIHQudG90YWxUaW1lKHQuX3RUaW1lKTsgLy9tb3ZlcyB0aGUgdGltZWxpbmUgKHNoaWZ0cyBpdHMgc3RhcnRUaW1lKSBpZiBuZWNlc3NhcnksIGFuZCBhbHNvIGVuYWJsZXMgaXQuIElmIGl0J3MgY3VycmVudGx5IHplcm8sIHRob3VnaCwgaXQgbWF5IG5vdCBiZSBzY2hlZHVsZWQgdG8gcmVuZGVyIHVudGlsIGxhdGVyIHNvIHRoZXJlJ3Mgbm8gbmVlZCB0byBmb3JjZSBpdCB0byBhbGlnbiB3aXRoIHRoZSBjdXJyZW50IHBsYXloZWFkIHBvc2l0aW9uLiBPbmx5IG1vdmUgdG8gY2F0Y2ggdXAgd2l0aCB0aGUgcGxheWhlYWQuXG5cbiAgICAgICAgdCA9IHQuX2RwO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRpbWVsaW5lLl96VGltZSA9IC1fdGlueU51bTsgLy8gaGVscHMgZW5zdXJlIHRoYXQgdGhlIG5leHQgcmVuZGVyKCkgd2lsbCBiZSBmb3JjZWQgKGNyb3NzaW5nU3RhcnQgPSB0cnVlIGluIHJlbmRlcigpKSwgZXZlbiBpZiB0aGUgZHVyYXRpb24gaGFzbid0IGNoYW5nZWQgKHdlJ3JlIGFkZGluZyBhIGNoaWxkIHdoaWNoIHdvdWxkIG5lZWQgdG8gZ2V0IHJlbmRlcmVkKS4gRGVmaW5pdGVseSBhbiBlZGdlIGNhc2UuIE5vdGU6IHdlIE1VU1QgZG8gdGhpcyBBRlRFUiB0aGUgbG9vcCBhYm92ZSB3aGVyZSB0aGUgdG90YWxUaW1lKCkgbWlnaHQgdHJpZ2dlciBhIHJlbmRlcigpIGJlY2F1c2UgdGhpcyBfYWRkVG9UaW1lbGluZSgpIG1ldGhvZCBnZXRzIGNhbGxlZCBmcm9tIHRoZSBBbmltYXRpb24gY29uc3RydWN0b3IsIEJFRk9SRSB0d2VlbnMgZXZlbiByZWNvcmQgdGhlaXIgdGFyZ2V0cywgZXRjLiBzbyB3ZSB3b3VsZG4ndCB3YW50IHRoaW5ncyB0byBnZXQgdHJpZ2dlcmVkIGluIHRoZSB3cm9uZyBvcmRlci5cbiAgfVxufSxcbiAgICBfYWRkVG9UaW1lbGluZSA9IGZ1bmN0aW9uIF9hZGRUb1RpbWVsaW5lKHRpbWVsaW5lLCBjaGlsZCwgcG9zaXRpb24sIHNraXBDaGVja3MpIHtcbiAgY2hpbGQucGFyZW50ICYmIF9yZW1vdmVGcm9tUGFyZW50KGNoaWxkKTtcbiAgY2hpbGQuX3N0YXJ0ID0gX3JvdW5kUHJlY2lzZSgoX2lzTnVtYmVyKHBvc2l0aW9uKSA/IHBvc2l0aW9uIDogIXBvc2l0aW9uICYmIF9pc0Zyb21PckZyb21TdGFydChjaGlsZCkgJiYgKCF0aW1lbGluZS5fbGFzdCB8fCB0aW1lbGluZS5fbGFzdC5fc3RhcnQgPj0gdGltZWxpbmUuX3RpbWUpID8gdGltZWxpbmUuX2xhc3QgPyB0aW1lbGluZS5fbGFzdC5fc3RhcnQgOiB0aW1lbGluZS5fdGltZSA6IHBvc2l0aW9uIHx8IHRpbWVsaW5lICE9PSBfZ2xvYmFsVGltZWxpbmUgPyBfcGFyc2VQb3NpdGlvbih0aW1lbGluZSwgcG9zaXRpb24sIGNoaWxkKSA6IHRpbWVsaW5lLl90aW1lKSArIGNoaWxkLl9kZWxheSk7IC8vIGEgZnJvbSgpL3N0YXJ0QXQgdHdlZW4ncyBpbnRlcm5hbCBfc3RhcnRBdCBnZXRzIGFkZGVkIGFuZCB0aGVuIGltbWVkaWF0ZWx5IHJlbW92ZWQsIHNvIHNraXAgX3BhcnNlUG9zaXRpb24oKSB3aGljaCBjYWxscyBkdXJhdGlvbigpIChhIGZ1bGwgd2FsayBvZiBhIGRpcnR5IHRpbWVsaW5lLCBtYWtpbmcgbGFyZ2UgZnJvbSgpIHRpbWVsaW5lcyBPKG5cdTAwQjIpKS4gRHJvcHBpbmcgaXQgYXQgdGhlIF9sYXN0IGNoaWxkJ3MgX3N0YXJ0IGtlZXBzIHRoZSBzb3J0ZWQgaW5zZXJ0IE8oMSksIGFuZCB0aGUgcGxheWhlYWQgY2hlY2sgYXZvaWRzIGEgcmVuZGVyIGluIF9wb3N0QWRkQ2hlY2tzKCkuXG5cbiAgY2hpbGQuX2VuZCA9IF9yb3VuZFByZWNpc2UoY2hpbGQuX3N0YXJ0ICsgKGNoaWxkLnRvdGFsRHVyYXRpb24oKSAvIE1hdGguYWJzKGNoaWxkLnRpbWVTY2FsZSgpKSB8fCAwKSk7XG5cbiAgX2FkZExpbmtlZExpc3RJdGVtKHRpbWVsaW5lLCBjaGlsZCwgXCJfZmlyc3RcIiwgXCJfbGFzdFwiLCB0aW1lbGluZS5fc29ydCA/IFwiX3N0YXJ0XCIgOiAwKTtcblxuICBfaXNGcm9tT3JGcm9tU3RhcnQoY2hpbGQpIHx8ICh0aW1lbGluZS5fcmVjZW50ID0gY2hpbGQpO1xuICBza2lwQ2hlY2tzIHx8IF9wb3N0QWRkQ2hlY2tzKHRpbWVsaW5lLCBjaGlsZCk7XG4gIHRpbWVsaW5lLl90cyA8IDAgJiYgX2FsaWduUGxheWhlYWQodGltZWxpbmUsIHRpbWVsaW5lLl90VGltZSk7IC8vIGlmIHRoZSB0aW1lbGluZSBpcyByZXZlcnNlZCBhbmQgdGhlIG5ldyBjaGlsZCBtYWtlcyBpdCBsb25nZXIsIHdlIG1heSBuZWVkIHRvIGFkanVzdCB0aGUgcGFyZW50J3MgX3N0YXJ0IChwdXNoIGl0IGJhY2spXG5cbiAgcmV0dXJuIHRpbWVsaW5lO1xufSxcbiAgICBfc2Nyb2xsVHJpZ2dlciA9IGZ1bmN0aW9uIF9zY3JvbGxUcmlnZ2VyKGFuaW1hdGlvbiwgdHJpZ2dlcikge1xuICByZXR1cm4gKF9nbG9iYWxzLlNjcm9sbFRyaWdnZXIgfHwgX21pc3NpbmdQbHVnaW4oXCJzY3JvbGxUcmlnZ2VyXCIsIHRyaWdnZXIpKSAmJiBfZ2xvYmFscy5TY3JvbGxUcmlnZ2VyLmNyZWF0ZSh0cmlnZ2VyLCBhbmltYXRpb24pO1xufSxcbiAgICBfYXR0ZW1wdEluaXRUd2VlbiA9IGZ1bmN0aW9uIF9hdHRlbXB0SW5pdFR3ZWVuKHR3ZWVuLCB0aW1lLCBmb3JjZSwgc3VwcHJlc3NFdmVudHMsIHRUaW1lKSB7XG4gIF9pbml0VHdlZW4odHdlZW4sIHRpbWUsIHRUaW1lKTtcblxuICBpZiAoIXR3ZWVuLl9pbml0dGVkKSB7XG4gICAgcmV0dXJuIDE7XG4gIH1cblxuICBpZiAoIWZvcmNlICYmIHR3ZWVuLl9wdCAmJiAhX3JldmVydGluZyAmJiAodHdlZW4uX2R1ciAmJiB0d2Vlbi52YXJzLmxhenkgIT09IGZhbHNlIHx8ICF0d2Vlbi5fZHVyICYmIHR3ZWVuLnZhcnMubGF6eSkgJiYgX2xhc3RSZW5kZXJlZEZyYW1lICE9PSBfdGlja2VyLmZyYW1lKSB7XG4gICAgX2xhenlUd2VlbnMucHVzaCh0d2Vlbik7XG5cbiAgICB0d2Vlbi5fbGF6eSA9IFt0VGltZSwgc3VwcHJlc3NFdmVudHNdO1xuICAgIHJldHVybiAxO1xuICB9XG59LFxuICAgIF9wYXJlbnRQbGF5aGVhZElzQmVmb3JlU3RhcnQgPSBmdW5jdGlvbiBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0KF9yZWYpIHtcbiAgdmFyIHBhcmVudCA9IF9yZWYucGFyZW50O1xuICByZXR1cm4gcGFyZW50ICYmIHBhcmVudC5fdHMgJiYgcGFyZW50Ll9pbml0dGVkICYmICFwYXJlbnQuX2xvY2sgJiYgKHBhcmVudC5yYXdUaW1lKCkgPCAwIHx8IF9wYXJlbnRQbGF5aGVhZElzQmVmb3JlU3RhcnQocGFyZW50KSk7XG59LFxuICAgIC8vIGNoZWNrIHBhcmVudCdzIF9sb2NrIGJlY2F1c2Ugd2hlbiBhIHRpbWVsaW5lIHJlcGVhdHMveW95b3MgYW5kIGRvZXMgaXRzIGFydGlmaWNpYWwgd3JhcHBpbmcsIHdlIHNob3VsZG4ndCBmb3JjZSB0aGUgcmF0aW8gYmFjayB0byAwXG5faXNGcm9tT3JGcm9tU3RhcnQgPSBmdW5jdGlvbiBfaXNGcm9tT3JGcm9tU3RhcnQoX3JlZjIpIHtcbiAgdmFyIGRhdGEgPSBfcmVmMi5kYXRhO1xuICByZXR1cm4gZGF0YSA9PT0gXCJpc0Zyb21TdGFydFwiIHx8IGRhdGEgPT09IFwiaXNTdGFydFwiO1xufSxcbiAgICBfcmVuZGVyWmVyb0R1cmF0aW9uVHdlZW4gPSBmdW5jdGlvbiBfcmVuZGVyWmVyb0R1cmF0aW9uVHdlZW4odHdlZW4sIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB7XG4gIHZhciBwcmV2UmF0aW8gPSB0d2Vlbi5yYXRpbyxcbiAgICAgIHJhdGlvID0gdG90YWxUaW1lIDwgMCB8fCAhdG90YWxUaW1lICYmICghdHdlZW4uX3N0YXJ0ICYmIF9wYXJlbnRQbGF5aGVhZElzQmVmb3JlU3RhcnQodHdlZW4pICYmICEoIXR3ZWVuLl9pbml0dGVkICYmIF9pc0Zyb21PckZyb21TdGFydCh0d2VlbikpIHx8ICh0d2Vlbi5fdHMgPCAwIHx8IHR3ZWVuLl9kcC5fdHMgPCAwKSAmJiAhX2lzRnJvbU9yRnJvbVN0YXJ0KHR3ZWVuKSkgPyAwIDogMSxcbiAgICAgIC8vIGlmIHRoZSB0d2VlbiBvciBpdHMgcGFyZW50IGlzIHJldmVyc2VkIGFuZCB0aGUgdG90YWxUaW1lIGlzIDAsIHdlIHNob3VsZCBnbyB0byBhIHJhdGlvIG9mIDAuIEVkZ2UgY2FzZTogaWYgYSBmcm9tKCkgb3IgZnJvbVRvKCkgc3RhZ2dlciB0d2VlbiBpcyBwbGFjZWQgbGF0ZXIgaW4gYSB0aW1lbGluZSwgdGhlIFwic3RhcnRBdFwiIHplcm8tZHVyYXRpb24gdHdlZW4gY291bGQgaW5pdGlhbGx5IHJlbmRlciBhdCBhIHRpbWUgd2hlbiB0aGUgcGFyZW50IHRpbWVsaW5lJ3MgcGxheWhlYWQgaXMgdGVjaG5pY2FsbHkgQkVGT1JFIHdoZXJlIHRoaXMgdHdlZW4gaXMsIHNvIG1ha2Ugc3VyZSB0aGF0IGFueSBcImZyb21cIiBhbmQgXCJmcm9tVG9cIiBzdGFydEF0IHR3ZWVucyBhcmUgcmVuZGVyZWQgdGhlIGZpcnN0IHRpbWUgYXQgYSByYXRpbyBvZiAxLlxuICByZXBlYXREZWxheSA9IHR3ZWVuLl9yRGVsYXksXG4gICAgICB0VGltZSA9IDAsXG4gICAgICBwdCxcbiAgICAgIGl0ZXJhdGlvbixcbiAgICAgIHByZXZJdGVyYXRpb247XG5cbiAgaWYgKHJlcGVhdERlbGF5ICYmIHR3ZWVuLl9yZXBlYXQpIHtcbiAgICAvLyBpbiBjYXNlIHRoZXJlJ3MgYSB6ZXJvLWR1cmF0aW9uIHR3ZWVuIHRoYXQgaGFzIGEgcmVwZWF0IHdpdGggYSByZXBlYXREZWxheVxuICAgIHRUaW1lID0gX2NsYW1wKDAsIHR3ZWVuLl90RHVyLCB0b3RhbFRpbWUpO1xuICAgIGl0ZXJhdGlvbiA9IF9hbmltYXRpb25DeWNsZSh0VGltZSwgcmVwZWF0RGVsYXkpO1xuICAgIHR3ZWVuLl95b3lvICYmIGl0ZXJhdGlvbiAmIDEgJiYgKHJhdGlvID0gMSAtIHJhdGlvKTtcblxuICAgIGlmIChpdGVyYXRpb24gIT09IF9hbmltYXRpb25DeWNsZSh0d2Vlbi5fdFRpbWUsIHJlcGVhdERlbGF5KSkge1xuICAgICAgLy8gaWYgaXRlcmF0aW9uIGNoYW5nZWRcbiAgICAgIHByZXZSYXRpbyA9IDEgLSByYXRpbztcbiAgICAgIHR3ZWVuLnZhcnMucmVwZWF0UmVmcmVzaCAmJiB0d2Vlbi5faW5pdHRlZCAmJiB0d2Vlbi5pbnZhbGlkYXRlKCk7XG4gICAgfVxuICB9XG5cbiAgaWYgKHJhdGlvICE9PSBwcmV2UmF0aW8gfHwgX3JldmVydGluZyB8fCBmb3JjZSB8fCB0d2Vlbi5felRpbWUgPT09IF90aW55TnVtIHx8ICF0b3RhbFRpbWUgJiYgdHdlZW4uX3pUaW1lKSB7XG4gICAgaWYgKCF0d2Vlbi5faW5pdHRlZCAmJiBfYXR0ZW1wdEluaXRUd2Vlbih0d2VlbiwgdG90YWxUaW1lLCBmb3JjZSwgc3VwcHJlc3NFdmVudHMsIHRUaW1lKSkge1xuICAgICAgLy8gaWYgd2UgcmVuZGVyIHRoZSB2ZXJ5IGJlZ2lubmluZyAodGltZSA9PSAwKSBvZiBhIGZyb21UbygpLCB3ZSBtdXN0IGZvcmNlIHRoZSByZW5kZXIgKG5vcm1hbCB0d2VlbnMgd291bGRuJ3QgbmVlZCB0byByZW5kZXIgYXQgYSB0aW1lIG9mIDAgd2hlbiB0aGUgcHJldlRpbWUgd2FzIGFsc28gMCkuIFRoaXMgaXMgYWxzbyBtYW5kYXRvcnkgdG8gbWFrZSBzdXJlIG92ZXJ3cml0aW5nIGtpY2tzIGluIGltbWVkaWF0ZWx5LlxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHByZXZJdGVyYXRpb24gPSB0d2Vlbi5felRpbWU7XG4gICAgdHdlZW4uX3pUaW1lID0gdG90YWxUaW1lIHx8IChzdXBwcmVzc0V2ZW50cyA/IF90aW55TnVtIDogMCk7IC8vIHdoZW4gdGhlIHBsYXloZWFkIGFycml2ZXMgYXQgRVhBQ1RMWSB0aW1lIDAgKHJpZ2h0IG9uIHRvcCkgb2YgYSB6ZXJvLWR1cmF0aW9uIHR3ZWVuLCB3ZSBuZWVkIHRvIGRpc2Nlcm4gaWYgZXZlbnRzIGFyZSBzdXBwcmVzc2VkIHNvIHRoYXQgd2hlbiB0aGUgcGxheWhlYWQgbW92ZXMgYWdhaW4gKG5leHQgdGltZSksIGl0J2xsIHRyaWdnZXIgdGhlIGNhbGxiYWNrLiBJZiBldmVudHMgYXJlIE5PVCBzdXBwcmVzc2VkLCBvYnZpb3VzbHkgdGhlIGNhbGxiYWNrIHdvdWxkIGJlIHRyaWdnZXJlZCBpbiB0aGlzIHJlbmRlci4gQmFzaWNhbGx5LCB0aGUgY2FsbGJhY2sgc2hvdWxkIGZpcmUgZWl0aGVyIHdoZW4gdGhlIHBsYXloZWFkIEFSUklWRVMgb3IgTEVBVkVTIHRoaXMgZXhhY3Qgc3BvdCwgbm90IGJvdGguIEltYWdpbmUgZG9pbmcgYSB0aW1lbGluZS5zZWVrKDApIGFuZCB0aGVyZSdzIGEgY2FsbGJhY2sgdGhhdCBzaXRzIGF0IDAuIFNpbmNlIGV2ZW50cyBhcmUgc3VwcHJlc3NlZCBvbiB0aGF0IHNlZWsoKSBieSBkZWZhdWx0LCBub3RoaW5nIHdpbGwgZmlyZSwgYnV0IHdoZW4gdGhlIHBsYXloZWFkIG1vdmVzIG9mZiBvZiB0aGF0IHBvc2l0aW9uLCB0aGUgY2FsbGJhY2sgc2hvdWxkIGZpcmUuIFRoaXMgYmVoYXZpb3IgaXMgd2hhdCBwZW9wbGUgaW50dWl0aXZlbHkgZXhwZWN0LlxuXG4gICAgc3VwcHJlc3NFdmVudHMgfHwgKHN1cHByZXNzRXZlbnRzID0gdG90YWxUaW1lICYmICFwcmV2SXRlcmF0aW9uKTsgLy8gaWYgaXQgd2FzIHJlbmRlcmVkIHByZXZpb3VzbHkgYXQgZXhhY3RseSAwIChfelRpbWUpIGFuZCBub3cgdGhlIHBsYXloZWFkIGlzIG1vdmluZyBhd2F5LCBET04nVCBmaXJlIGNhbGxiYWNrcyBvdGhlcndpc2UgdGhleSdsbCBzZWVtIGxpa2UgZHVwbGljYXRlcy5cblxuICAgIHR3ZWVuLnJhdGlvID0gcmF0aW87XG4gICAgdHdlZW4uX2Zyb20gJiYgKHJhdGlvID0gMSAtIHJhdGlvKTtcbiAgICB0d2Vlbi5fdGltZSA9IDA7XG4gICAgdHdlZW4uX3RUaW1lID0gdFRpbWU7XG4gICAgcHQgPSB0d2Vlbi5fcHQ7XG5cbiAgICB3aGlsZSAocHQpIHtcbiAgICAgIHB0LnIocmF0aW8sIHB0LmQpO1xuICAgICAgcHQgPSBwdC5fbmV4dDtcbiAgICB9XG5cbiAgICB0b3RhbFRpbWUgPCAwICYmIF9yZXdpbmRTdGFydEF0KHR3ZWVuLCB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCB0cnVlKTtcbiAgICB0d2Vlbi5fb25VcGRhdGUgJiYgIXN1cHByZXNzRXZlbnRzICYmIF9jYWxsYmFjayh0d2VlbiwgXCJvblVwZGF0ZVwiKTtcbiAgICB0VGltZSAmJiB0d2Vlbi5fcmVwZWF0ICYmICFzdXBwcmVzc0V2ZW50cyAmJiB0d2Vlbi5wYXJlbnQgJiYgX2NhbGxiYWNrKHR3ZWVuLCBcIm9uUmVwZWF0XCIpO1xuXG4gICAgaWYgKCh0b3RhbFRpbWUgPj0gdHdlZW4uX3REdXIgfHwgdG90YWxUaW1lIDwgMCkgJiYgdHdlZW4ucmF0aW8gPT09IHJhdGlvKSB7XG4gICAgICByYXRpbyAmJiBfcmVtb3ZlRnJvbVBhcmVudCh0d2VlbiwgMSk7XG5cbiAgICAgIGlmICghc3VwcHJlc3NFdmVudHMgJiYgIV9yZXZlcnRpbmcpIHtcbiAgICAgICAgX2NhbGxiYWNrKHR3ZWVuLCByYXRpbyA/IFwib25Db21wbGV0ZVwiIDogXCJvblJldmVyc2VDb21wbGV0ZVwiLCB0cnVlKTtcblxuICAgICAgICB0d2Vlbi5fcHJvbSAmJiB0d2Vlbi5fcHJvbSgpO1xuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIGlmICghdHdlZW4uX3pUaW1lKSB7XG4gICAgdHdlZW4uX3pUaW1lID0gdG90YWxUaW1lO1xuICB9XG59LFxuICAgIF9maW5kTmV4dFBhdXNlVHdlZW4gPSBmdW5jdGlvbiBfZmluZE5leHRQYXVzZVR3ZWVuKGFuaW1hdGlvbiwgcHJldlRpbWUsIHRpbWUpIHtcbiAgdmFyIGNoaWxkO1xuXG4gIGlmICh0aW1lID4gcHJldlRpbWUpIHtcbiAgICBjaGlsZCA9IGFuaW1hdGlvbi5fZmlyc3Q7XG5cbiAgICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQuX3N0YXJ0IDw9IHRpbWUpIHtcbiAgICAgIGlmIChjaGlsZC5kYXRhID09PSBcImlzUGF1c2VcIiAmJiBjaGlsZC5fc3RhcnQgPiBwcmV2VGltZSkge1xuICAgICAgICByZXR1cm4gY2hpbGQ7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGNoaWxkID0gYW5pbWF0aW9uLl9sYXN0O1xuXG4gICAgd2hpbGUgKGNoaWxkICYmIGNoaWxkLl9zdGFydCA+PSB0aW1lKSB7XG4gICAgICBpZiAoY2hpbGQuZGF0YSA9PT0gXCJpc1BhdXNlXCIgJiYgY2hpbGQuX3N0YXJ0IDwgcHJldlRpbWUpIHtcbiAgICAgICAgcmV0dXJuIGNoaWxkO1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9wcmV2O1xuICAgIH1cbiAgfVxufSxcbiAgICBfc2V0RHVyYXRpb24gPSBmdW5jdGlvbiBfc2V0RHVyYXRpb24oYW5pbWF0aW9uLCBkdXJhdGlvbiwgc2tpcFVuY2FjaGUsIGxlYXZlUGxheWhlYWQpIHtcbiAgdmFyIHJlcGVhdCA9IGFuaW1hdGlvbi5fcmVwZWF0LFxuICAgICAgZHVyID0gX3JvdW5kUHJlY2lzZShkdXJhdGlvbikgfHwgMCxcbiAgICAgIHRvdGFsUHJvZ3Jlc3MgPSBhbmltYXRpb24uX3RUaW1lIC8gYW5pbWF0aW9uLl90RHVyO1xuICB0b3RhbFByb2dyZXNzICYmICFsZWF2ZVBsYXloZWFkICYmIChhbmltYXRpb24uX3RpbWUgKj0gZHVyIC8gYW5pbWF0aW9uLl9kdXIpO1xuICBhbmltYXRpb24uX2R1ciA9IGR1cjtcbiAgYW5pbWF0aW9uLl90RHVyID0gIXJlcGVhdCA/IGR1ciA6IHJlcGVhdCA8IDAgPyAxZTEwIDogX3JvdW5kUHJlY2lzZShkdXIgKiAocmVwZWF0ICsgMSkgKyBhbmltYXRpb24uX3JEZWxheSAqIHJlcGVhdCk7XG4gIHRvdGFsUHJvZ3Jlc3MgPiAwICYmICFsZWF2ZVBsYXloZWFkICYmIF9hbGlnblBsYXloZWFkKGFuaW1hdGlvbiwgYW5pbWF0aW9uLl90VGltZSA9IGFuaW1hdGlvbi5fdER1ciAqIHRvdGFsUHJvZ3Jlc3MpO1xuICBhbmltYXRpb24ucGFyZW50ICYmIF9zZXRFbmQoYW5pbWF0aW9uKTtcbiAgc2tpcFVuY2FjaGUgfHwgX3VuY2FjaGUoYW5pbWF0aW9uLnBhcmVudCwgYW5pbWF0aW9uKTtcbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG4gICAgX29uVXBkYXRlVG90YWxEdXJhdGlvbiA9IGZ1bmN0aW9uIF9vblVwZGF0ZVRvdGFsRHVyYXRpb24oYW5pbWF0aW9uKSB7XG4gIHJldHVybiBhbmltYXRpb24gaW5zdGFuY2VvZiBUaW1lbGluZSA/IF91bmNhY2hlKGFuaW1hdGlvbikgOiBfc2V0RHVyYXRpb24oYW5pbWF0aW9uLCBhbmltYXRpb24uX2R1cik7XG59LFxuICAgIF96ZXJvUG9zaXRpb24gPSB7XG4gIF9zdGFydDogMCxcbiAgZW5kVGltZTogX2VtcHR5RnVuYyxcbiAgdG90YWxEdXJhdGlvbjogX2VtcHR5RnVuY1xufSxcbiAgICBfcGFyc2VQb3NpdGlvbiA9IGZ1bmN0aW9uIF9wYXJzZVBvc2l0aW9uKGFuaW1hdGlvbiwgcG9zaXRpb24sIHBlcmNlbnRBbmltYXRpb24pIHtcbiAgdmFyIGxhYmVscyA9IGFuaW1hdGlvbi5sYWJlbHMsXG4gICAgICByZWNlbnQgPSBhbmltYXRpb24uX3JlY2VudCB8fCBfemVyb1Bvc2l0aW9uLFxuICAgICAgY2xpcHBlZER1cmF0aW9uID0gYW5pbWF0aW9uLmR1cmF0aW9uKCkgPj0gX2JpZ051bSA/IHJlY2VudC5lbmRUaW1lKGZhbHNlKSA6IGFuaW1hdGlvbi5fZHVyLFxuICAgICAgLy9pbiBjYXNlIHRoZXJlJ3MgYSBjaGlsZCB0aGF0IGluZmluaXRlbHkgcmVwZWF0cywgdXNlcnMgYWxtb3N0IG5ldmVyIGludGVuZCBmb3IgdGhlIGluc2VydGlvbiBwb2ludCBvZiBhIG5ldyBjaGlsZCB0byBiZSBiYXNlZCBvbiBhIFNVUEVSIGxvbmcgdmFsdWUgbGlrZSB0aGF0IHNvIHdlIGNsaXAgaXQgYW5kIGFzc3VtZSB0aGUgbW9zdCByZWNlbnRseS1hZGRlZCBjaGlsZCdzIGVuZFRpbWUgc2hvdWxkIGJlIHVzZWQgaW5zdGVhZC5cbiAgaSxcbiAgICAgIG9mZnNldCxcbiAgICAgIGlzUGVyY2VudDtcblxuICBpZiAoX2lzU3RyaW5nKHBvc2l0aW9uKSAmJiAoaXNOYU4ocG9zaXRpb24pIHx8IHBvc2l0aW9uIGluIGxhYmVscykpIHtcbiAgICAvL2lmIHRoZSBzdHJpbmcgaXMgYSBudW1iZXIgbGlrZSBcIjFcIiwgY2hlY2sgdG8gc2VlIGlmIHRoZXJlJ3MgYSBsYWJlbCB3aXRoIHRoYXQgbmFtZSwgb3RoZXJ3aXNlIGludGVycHJldCBpdCBhcyBhIG51bWJlciAoYWJzb2x1dGUgdmFsdWUpLlxuICAgIG9mZnNldCA9IHBvc2l0aW9uLmNoYXJBdCgwKTtcbiAgICBpc1BlcmNlbnQgPSBwb3NpdGlvbi5zdWJzdHIoLTEpID09PSBcIiVcIjtcbiAgICBpID0gcG9zaXRpb24uaW5kZXhPZihcIj1cIik7XG5cbiAgICBpZiAob2Zmc2V0ID09PSBcIjxcIiB8fCBvZmZzZXQgPT09IFwiPlwiKSB7XG4gICAgICBpID49IDAgJiYgKHBvc2l0aW9uID0gcG9zaXRpb24ucmVwbGFjZSgvPS8sIFwiXCIpKTtcbiAgICAgIHJldHVybiAob2Zmc2V0ID09PSBcIjxcIiA/IHJlY2VudC5fc3RhcnQgOiByZWNlbnQuZW5kVGltZShyZWNlbnQuX3JlcGVhdCA+PSAwKSkgKyAocGFyc2VGbG9hdChwb3NpdGlvbi5zdWJzdHIoMSkpIHx8IDApICogKGlzUGVyY2VudCA/IChpIDwgMCA/IHJlY2VudCA6IHBlcmNlbnRBbmltYXRpb24pLnRvdGFsRHVyYXRpb24oKSAvIDEwMCA6IDEpO1xuICAgIH1cblxuICAgIGlmIChpIDwgMCkge1xuICAgICAgcG9zaXRpb24gaW4gbGFiZWxzIHx8IChsYWJlbHNbcG9zaXRpb25dID0gY2xpcHBlZER1cmF0aW9uKTtcbiAgICAgIHJldHVybiBsYWJlbHNbcG9zaXRpb25dO1xuICAgIH1cblxuICAgIG9mZnNldCA9IHBhcnNlRmxvYXQocG9zaXRpb24uY2hhckF0KGkgLSAxKSArIHBvc2l0aW9uLnN1YnN0cihpICsgMSkpO1xuXG4gICAgaWYgKGlzUGVyY2VudCAmJiBwZXJjZW50QW5pbWF0aW9uKSB7XG4gICAgICBvZmZzZXQgPSBvZmZzZXQgLyAxMDAgKiAoX2lzQXJyYXkocGVyY2VudEFuaW1hdGlvbikgPyBwZXJjZW50QW5pbWF0aW9uWzBdIDogcGVyY2VudEFuaW1hdGlvbikudG90YWxEdXJhdGlvbigpO1xuICAgIH1cblxuICAgIHJldHVybiBpID4gMSA/IF9wYXJzZVBvc2l0aW9uKGFuaW1hdGlvbiwgcG9zaXRpb24uc3Vic3RyKDAsIGkgLSAxKSwgcGVyY2VudEFuaW1hdGlvbikgKyBvZmZzZXQgOiBjbGlwcGVkRHVyYXRpb24gKyBvZmZzZXQ7XG4gIH1cblxuICByZXR1cm4gcG9zaXRpb24gPT0gbnVsbCA/IGNsaXBwZWREdXJhdGlvbiA6ICtwb3NpdGlvbjtcbn0sXG4gICAgX2NyZWF0ZVR3ZWVuVHlwZSA9IGZ1bmN0aW9uIF9jcmVhdGVUd2VlblR5cGUodHlwZSwgcGFyYW1zLCB0aW1lbGluZSkge1xuICB2YXIgaXNMZWdhY3kgPSBfaXNOdW1iZXIocGFyYW1zWzFdKSxcbiAgICAgIHZhcnNJbmRleCA9IChpc0xlZ2FjeSA/IDIgOiAxKSArICh0eXBlIDwgMiA/IDAgOiAxKSxcbiAgICAgIHZhcnMgPSBwYXJhbXNbdmFyc0luZGV4XSxcbiAgICAgIGlyVmFycyxcbiAgICAgIHBhcmVudDtcblxuICBpc0xlZ2FjeSAmJiAodmFycy5kdXJhdGlvbiA9IHBhcmFtc1sxXSk7XG4gIHZhcnMucGFyZW50ID0gdGltZWxpbmU7XG5cbiAgaWYgKHR5cGUpIHtcbiAgICBpclZhcnMgPSB2YXJzO1xuICAgIHBhcmVudCA9IHRpbWVsaW5lO1xuXG4gICAgd2hpbGUgKHBhcmVudCAmJiAhKFwiaW1tZWRpYXRlUmVuZGVyXCIgaW4gaXJWYXJzKSkge1xuICAgICAgLy8gaW5oZXJpdGFuY2UgaGFzbid0IGhhcHBlbmVkIHlldCwgYnV0IHNvbWVvbmUgbWF5IGhhdmUgc2V0IGEgZGVmYXVsdCBpbiBhbiBhbmNlc3RvciB0aW1lbGluZS4gV2UgY291bGQgZG8gdmFycy5pbW1lZGlhdGVSZW5kZXIgPSBfaXNOb3RGYWxzZShfaW5oZXJpdERlZmF1bHRzKHZhcnMpLmltbWVkaWF0ZVJlbmRlcikgYnV0IHRoYXQnZCBleGFjdCBhIHNsaWdodCBwZXJmb3JtYW5jZSBwZW5hbHR5IGJlY2F1c2UgX2luaGVyaXREZWZhdWx0cygpIGFsc28gcnVucyBpbiB0aGUgVHdlZW4gY29uc3RydWN0b3IuIFdlJ3JlIHBheWluZyBhIHNtYWxsIGtiIHByaWNlIGhlcmUgdG8gZ2FpbiBzcGVlZC5cbiAgICAgIGlyVmFycyA9IHBhcmVudC52YXJzLmRlZmF1bHRzIHx8IHt9O1xuICAgICAgcGFyZW50ID0gX2lzTm90RmFsc2UocGFyZW50LnZhcnMuaW5oZXJpdCkgJiYgcGFyZW50LnBhcmVudDtcbiAgICB9XG5cbiAgICB2YXJzLmltbWVkaWF0ZVJlbmRlciA9IF9pc05vdEZhbHNlKGlyVmFycy5pbW1lZGlhdGVSZW5kZXIpO1xuICAgIHR5cGUgPCAyID8gdmFycy5ydW5CYWNrd2FyZHMgPSAxIDogdmFycy5zdGFydEF0ID0gcGFyYW1zW3ZhcnNJbmRleCAtIDFdOyAvLyBcImZyb21cIiB2YXJzXG4gIH1cblxuICByZXR1cm4gbmV3IFR3ZWVuKHBhcmFtc1swXSwgdmFycywgcGFyYW1zW3ZhcnNJbmRleCArIDFdKTtcbn0sXG4gICAgX2NvbmRpdGlvbmFsUmV0dXJuID0gZnVuY3Rpb24gX2NvbmRpdGlvbmFsUmV0dXJuKHZhbHVlLCBmdW5jKSB7XG4gIHJldHVybiB2YWx1ZSB8fCB2YWx1ZSA9PT0gMCA/IGZ1bmModmFsdWUpIDogZnVuYztcbn0sXG4gICAgX2NsYW1wID0gZnVuY3Rpb24gX2NsYW1wKG1pbiwgbWF4LCB2YWx1ZSkge1xuICByZXR1cm4gdmFsdWUgPCBtaW4gPyBtaW4gOiB2YWx1ZSA+IG1heCA/IG1heCA6IHZhbHVlO1xufSxcbiAgICBnZXRVbml0ID0gZnVuY3Rpb24gZ2V0VW5pdCh2YWx1ZSwgdikge1xuICByZXR1cm4gIV9pc1N0cmluZyh2YWx1ZSkgfHwgISh2ID0gX3VuaXRFeHAuZXhlYyh2YWx1ZSkpID8gXCJcIiA6IHZbMV07XG59LFxuICAgIC8vIG5vdGU6IHByb3RlY3QgYWdhaW5zdCBwYWRkZWQgbnVtYmVycyBhcyBzdHJpbmdzLCBsaWtlIFwiMTAwLjEwMFwiLiBUaGF0IHNob3VsZG4ndCByZXR1cm4gXCIwMFwiIGFzIHRoZSB1bml0LiBJZiBpdCdzIG51bWVyaWMsIHJldHVybiBubyB1bml0LlxuY2xhbXAgPSBmdW5jdGlvbiBjbGFtcChtaW4sIG1heCwgdmFsdWUpIHtcbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuY3Rpb24gKHYpIHtcbiAgICByZXR1cm4gX2NsYW1wKG1pbiwgbWF4LCB2KTtcbiAgfSk7XG59LFxuICAgIF9zbGljZSA9IFtdLnNsaWNlLFxuICAgIF9pc0FycmF5TGlrZSA9IGZ1bmN0aW9uIF9pc0FycmF5TGlrZSh2YWx1ZSwgbm9uRW1wdHkpIHtcbiAgcmV0dXJuIHZhbHVlICYmIF9pc09iamVjdCh2YWx1ZSkgJiYgXCJsZW5ndGhcIiBpbiB2YWx1ZSAmJiAoIW5vbkVtcHR5ICYmICF2YWx1ZS5sZW5ndGggfHwgdmFsdWUubGVuZ3RoIC0gMSBpbiB2YWx1ZSAmJiBfaXNPYmplY3QodmFsdWVbMF0pKSAmJiAhdmFsdWUubm9kZVR5cGUgJiYgdmFsdWUgIT09IF93aW47XG59LFxuICAgIF9mbGF0dGVuID0gZnVuY3Rpb24gX2ZsYXR0ZW4oYXIsIGxlYXZlU3RyaW5ncywgYWNjdW11bGF0b3IpIHtcbiAgaWYgKGFjY3VtdWxhdG9yID09PSB2b2lkIDApIHtcbiAgICBhY2N1bXVsYXRvciA9IFtdO1xuICB9XG5cbiAgcmV0dXJuIGFyLmZvckVhY2goZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgdmFyIF9hY2N1bXVsYXRvcjtcblxuICAgIHJldHVybiBfaXNTdHJpbmcodmFsdWUpICYmICFsZWF2ZVN0cmluZ3MgfHwgX2lzQXJyYXlMaWtlKHZhbHVlLCAxKSA/IChfYWNjdW11bGF0b3IgPSBhY2N1bXVsYXRvcikucHVzaC5hcHBseShfYWNjdW11bGF0b3IsIHRvQXJyYXkodmFsdWUpKSA6IGFjY3VtdWxhdG9yLnB1c2godmFsdWUpO1xuICB9KSB8fCBhY2N1bXVsYXRvcjtcbn0sXG4gICAgLy8gdGFrZXMgYW55IHZhbHVlIGFuZCByZXR1cm5zIGFuIEFycmF5LiBJZiBpdCdzIGEgc3RyaW5nIChhbmQgbGVhdmVTdHJpbmdzIGlzbid0IHRydWUpLCBpdCdsbCB1c2UgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgpIGFuZCBjb252ZXJ0IHRoYXQgdG8gYW4gYXJyYXkuIEl0J2xsIGFsc28gYWNjZXB0IGl0ZXJhYmxlcyBsaWtlIGpRdWVyeSBvYmplY3RzLlxudG9BcnJheSA9IGZ1bmN0aW9uIHRvQXJyYXkodmFsdWUsIHNjb3BlLCBsZWF2ZVN0cmluZ3MpIHtcbiAgcmV0dXJuIF9jb250ZXh0ICYmICFzY29wZSAmJiBfY29udGV4dC5zZWxlY3RvciA/IF9jb250ZXh0LnNlbGVjdG9yKHZhbHVlKSA6IF9pc1N0cmluZyh2YWx1ZSkgJiYgIWxlYXZlU3RyaW5ncyAmJiAoX2NvcmVJbml0dGVkIHx8ICFfd2FrZSgpKSA/IF9zbGljZS5jYWxsKChzY29wZSB8fCBfZG9jKS5xdWVyeVNlbGVjdG9yQWxsKHZhbHVlKSwgMCkgOiBfaXNBcnJheSh2YWx1ZSkgPyBfZmxhdHRlbih2YWx1ZSwgbGVhdmVTdHJpbmdzKSA6IF9pc0FycmF5TGlrZSh2YWx1ZSkgPyBfc2xpY2UuY2FsbCh2YWx1ZSwgMCkgOiB2YWx1ZSA/IFt2YWx1ZV0gOiBbXTtcbn0sXG4gICAgc2VsZWN0b3IgPSBmdW5jdGlvbiBzZWxlY3Rvcih2YWx1ZSkge1xuICB2YWx1ZSA9IHRvQXJyYXkodmFsdWUpWzBdIHx8IF93YXJuKFwiSW52YWxpZCBzY29wZVwiKSB8fCB7fTtcbiAgcmV0dXJuIGZ1bmN0aW9uICh2KSB7XG4gICAgdmFyIGVsID0gdmFsdWUuY3VycmVudCB8fCB2YWx1ZS5uYXRpdmVFbGVtZW50IHx8IHZhbHVlO1xuICAgIHJldHVybiB0b0FycmF5KHYsIGVsLnF1ZXJ5U2VsZWN0b3JBbGwgPyBlbCA6IGVsID09PSB2YWx1ZSA/IF93YXJuKFwiSW52YWxpZCBzY29wZVwiKSB8fCBfZG9jLmNyZWF0ZUVsZW1lbnQoXCJkaXZcIikgOiB2YWx1ZSk7XG4gIH07XG59LFxuICAgIHNodWZmbGUgPSBmdW5jdGlvbiBzaHVmZmxlKGEpIHtcbiAgcmV0dXJuIGEuc29ydChmdW5jdGlvbiAoKSB7XG4gICAgcmV0dXJuIC41IC0gTWF0aC5yYW5kb20oKTtcbiAgfSk7XG59LFxuICAgIC8vIGFsdGVybmF0aXZlIHRoYXQncyBhIGJpdCBmYXN0ZXIgYW5kIG1vcmUgcmVsaWFibHkgZGl2ZXJzZSBidXQgYmlnZ2VyOiAgIGZvciAobGV0IGosIHYsIGkgPSBhLmxlbmd0aDsgaTsgaiA9IChNYXRoLnJhbmRvbSgpICogaSkgfCAwLCB2ID0gYVstLWldLCBhW2ldID0gYVtqXSwgYVtqXSA9IHYpOyByZXR1cm4gYTtcbi8vIGZvciBkaXN0cmlidXRpbmcgdmFsdWVzIGFjcm9zcyBhbiBBcnJheS4gQ2FuIGFjY2VwdCBhIG51bWJlciwgYSBmdW5jdGlvbiBvciAobW9zdCBjb21tb25seSkgYW4gb2JqZWN0IHdoaWNoIGNhbiBjb250YWluIHRoZSBmb2xsb3dpbmcgcHJvcGVydGllczoge2Jhc2UsIGFtb3VudCwgZnJvbSwgZWFzZSwgZ3JpZCwgYXhpcywgbGVuZ3RoLCBlYWNofS4gUmV0dXJucyBhIGZ1bmN0aW9uIHRoYXQgZXhwZWN0cyB0aGUgZm9sbG93aW5nIHBhcmFtZXRlcnM6IGluZGV4LCB0YXJnZXQsIGFycmF5LlxuZGlzdHJpYnV0ZSA9IGZ1bmN0aW9uIGRpc3RyaWJ1dGUodikge1xuICBpZiAoX2lzRnVuY3Rpb24odikpIHtcbiAgICByZXR1cm4gdjtcbiAgfVxuXG4gIHZhciB2YXJzID0gX2lzT2JqZWN0KHYpID8gdiA6IHtcbiAgICBlYWNoOiB2XG4gIH0sXG4gICAgICAvL246MSBpcyBqdXN0IHRvIGluZGljYXRlIHYgd2FzIGEgbnVtYmVyOyB3ZSBsZXZlcmFnZSB0aGF0IGxhdGVyIHRvIHNldCB2IGFjY29yZGluZyB0byB0aGUgbGVuZ3RoIHdlIGdldC4gSWYgYSBudW1iZXIgaXMgcGFzc2VkIGluLCB3ZSB0cmVhdCBpdCBsaWtlIHRoZSBvbGQgc3RhZ2dlciB2YWx1ZSB3aGVyZSAwLjEsIGZvciBleGFtcGxlLCB3b3VsZCBtZWFuIHRoYXQgdGhpbmdzIHdvdWxkIGJlIGRpc3RyaWJ1dGVkIHdpdGggMC4xIGJldHdlZW4gZWFjaCBlbGVtZW50IGluIHRoZSBhcnJheSByYXRoZXIgdGhhbiBhIHRvdGFsIFwiYW1vdW50XCIgdGhhdCdzIGNodW5rZWQgb3V0IGFtb25nIHRoZW0gYWxsLlxuICBlYXNlID0gX3BhcnNlRWFzZSh2YXJzLmVhc2UpLFxuICAgICAgZnJvbSA9IHZhcnMuZnJvbSB8fCAwLFxuICAgICAgYmFzZSA9IHBhcnNlRmxvYXQodmFycy5iYXNlKSB8fCAwLFxuICAgICAgY2FjaGUgPSB7fSxcbiAgICAgIGlzRGVjaW1hbCA9IGZyb20gPiAwICYmIGZyb20gPCAxLFxuICAgICAgcmF0aW9zID0gaXNOYU4oZnJvbSkgfHwgaXNEZWNpbWFsLFxuICAgICAgYXhpcyA9IHZhcnMuYXhpcyxcbiAgICAgIHJhdGlvWCA9IGZyb20sXG4gICAgICByYXRpb1kgPSBmcm9tO1xuXG4gIGlmIChfaXNTdHJpbmcoZnJvbSkpIHtcbiAgICByYXRpb1ggPSByYXRpb1kgPSB7XG4gICAgICBjZW50ZXI6IC41LFxuICAgICAgZWRnZXM6IC41LFxuICAgICAgZW5kOiAxXG4gICAgfVtmcm9tXSB8fCAwO1xuICB9IGVsc2UgaWYgKCFpc0RlY2ltYWwgJiYgcmF0aW9zKSB7XG4gICAgcmF0aW9YID0gZnJvbVswXTtcbiAgICByYXRpb1kgPSBmcm9tWzFdO1xuICB9XG5cbiAgcmV0dXJuIGZ1bmN0aW9uIChpLCB0YXJnZXQsIGEpIHtcbiAgICB2YXIgbCA9IChhIHx8IHZhcnMpLmxlbmd0aCxcbiAgICAgICAgZGlzdGFuY2VzID0gY2FjaGVbbF0sXG4gICAgICAgIG9yaWdpblgsXG4gICAgICAgIG9yaWdpblksXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIGQsXG4gICAgICAgIGosXG4gICAgICAgIG1heCxcbiAgICAgICAgbWluLFxuICAgICAgICB3cmFwQXQ7XG5cbiAgICBpZiAoIWRpc3RhbmNlcykge1xuICAgICAgd3JhcEF0ID0gdmFycy5ncmlkID09PSBcImF1dG9cIiA/IDAgOiAodmFycy5ncmlkIHx8IFsxLCBfYmlnTnVtXSlbMV07XG5cbiAgICAgIGlmICghd3JhcEF0KSB7XG4gICAgICAgIG1heCA9IC1fYmlnTnVtO1xuXG4gICAgICAgIHdoaWxlIChtYXggPCAobWF4ID0gYVt3cmFwQXQrK10uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkubGVmdCkgJiYgd3JhcEF0IDwgbCkge31cblxuICAgICAgICB3cmFwQXQgPCBsICYmIHdyYXBBdC0tO1xuICAgICAgfVxuXG4gICAgICBkaXN0YW5jZXMgPSBjYWNoZVtsXSA9IFtdO1xuICAgICAgb3JpZ2luWCA9IHJhdGlvcyA/IE1hdGgubWluKHdyYXBBdCwgbCkgKiByYXRpb1ggLSAuNSA6IGZyb20gJSB3cmFwQXQ7XG4gICAgICBvcmlnaW5ZID0gd3JhcEF0ID09PSBfYmlnTnVtID8gMCA6IHJhdGlvcyA/IGwgKiByYXRpb1kgLyB3cmFwQXQgLSAuNSA6IGZyb20gLyB3cmFwQXQgfCAwO1xuICAgICAgbWF4ID0gMDtcbiAgICAgIG1pbiA9IF9iaWdOdW07XG5cbiAgICAgIGZvciAoaiA9IDA7IGogPCBsOyBqKyspIHtcbiAgICAgICAgeCA9IGogJSB3cmFwQXQgLSBvcmlnaW5YO1xuICAgICAgICB5ID0gb3JpZ2luWSAtIChqIC8gd3JhcEF0IHwgMCk7XG4gICAgICAgIGRpc3RhbmNlc1tqXSA9IGQgPSAhYXhpcyA/IF9zcXJ0KHggKiB4ICsgeSAqIHkpIDogTWF0aC5hYnMoYXhpcyA9PT0gXCJ5XCIgPyB5IDogeCk7XG4gICAgICAgIGQgPiBtYXggJiYgKG1heCA9IGQpO1xuICAgICAgICBkIDwgbWluICYmIChtaW4gPSBkKTtcbiAgICAgIH1cblxuICAgICAgZnJvbSA9PT0gXCJyYW5kb21cIiAmJiBzaHVmZmxlKGRpc3RhbmNlcyk7XG4gICAgICBkaXN0YW5jZXMubWF4ID0gbWF4IC0gbWluO1xuICAgICAgZGlzdGFuY2VzLm1pbiA9IG1pbjtcbiAgICAgIGRpc3RhbmNlcy52ID0gbCA9IChwYXJzZUZsb2F0KHZhcnMuYW1vdW50KSB8fCBwYXJzZUZsb2F0KHZhcnMuZWFjaCkgKiAod3JhcEF0ID4gbCA/IGwgLSAxIDogIWF4aXMgPyBNYXRoLm1heCh3cmFwQXQsIGwgLyB3cmFwQXQpIDogYXhpcyA9PT0gXCJ5XCIgPyBsIC8gd3JhcEF0IDogd3JhcEF0KSB8fCAwKSAqIChmcm9tID09PSBcImVkZ2VzXCIgPyAtMSA6IDEpO1xuICAgICAgZGlzdGFuY2VzLmIgPSBsIDwgMCA/IGJhc2UgLSBsIDogYmFzZTtcbiAgICAgIGRpc3RhbmNlcy51ID0gZ2V0VW5pdCh2YXJzLmFtb3VudCB8fCB2YXJzLmVhY2gpIHx8IDA7IC8vdW5pdFxuXG4gICAgICBlYXNlID0gZWFzZSAmJiBsIDwgMCA/IF9pbnZlcnRFYXNlKGVhc2UpIDogZWFzZTtcbiAgICB9XG5cbiAgICBsID0gKGRpc3RhbmNlc1tpXSAtIGRpc3RhbmNlcy5taW4pIC8gZGlzdGFuY2VzLm1heCB8fCAwO1xuICAgIHJldHVybiBfcm91bmRQcmVjaXNlKGRpc3RhbmNlcy5iICsgKGVhc2UgPyBlYXNlKGwpIDogbCkgKiBkaXN0YW5jZXMudikgKyBkaXN0YW5jZXMudTsgLy9yb3VuZCBpbiBvcmRlciB0byB3b3JrIGFyb3VuZCBmbG9hdGluZyBwb2ludCBlcnJvcnNcbiAgfTtcbn0sXG4gICAgX3JvdW5kTW9kaWZpZXIgPSBmdW5jdGlvbiBfcm91bmRNb2RpZmllcih2KSB7XG4gIC8vcGFzcyBpbiAwLjEgZ2V0IGEgZnVuY3Rpb24gdGhhdCdsbCByb3VuZCB0byB0aGUgbmVhcmVzdCB0ZW50aCwgb3IgNSB0byByb3VuZCB0byB0aGUgY2xvc2VzdCA1LCBvciAwLjAwMSB0byB0aGUgY2xvc2VzdCAxMDAwdGgsIGV0Yy5cbiAgdmFyIHAgPSBNYXRoLnBvdygxMCwgKCh2ICsgXCJcIikuc3BsaXQoXCIuXCIpWzFdIHx8IFwiXCIpLmxlbmd0aCk7IC8vdG8gYXZvaWQgZmxvYXRpbmcgcG9pbnQgbWF0aCBlcnJvcnMgKGxpa2UgMjQgKiAwLjEgPT0gMi40MDAwMDAwMDAwMDAwMDA0KSwgd2UgY2hvcCBvZmYgYXQgYSBzcGVjaWZpYyBudW1iZXIgb2YgZGVjaW1hbCBwbGFjZXMgKG11Y2ggZmFzdGVyIHRoYW4gdG9GaXhlZCgpKVxuXG4gIHJldHVybiBmdW5jdGlvbiAocmF3KSB7XG4gICAgdmFyIG4gPSBfcm91bmRQcmVjaXNlKE1hdGgucm91bmQocGFyc2VGbG9hdChyYXcpIC8gdikgKiB2ICogcCk7XG5cbiAgICByZXR1cm4gKG4gLSBuICUgMSkgLyBwICsgKF9pc051bWJlcihyYXcpID8gMCA6IGdldFVuaXQocmF3KSk7IC8vIG4gLSBuICUgMSByZXBsYWNlcyBNYXRoLmZsb29yKCkgaW4gb3JkZXIgdG8gaGFuZGxlIG5lZ2F0aXZlIHZhbHVlcyBwcm9wZXJseS4gRm9yIGV4YW1wbGUsIE1hdGguZmxvb3IoLTE1MC4wMDAwMDAwMDAwMDAwMykgaXMgMTUxIVxuICB9O1xufSxcbiAgICBzbmFwID0gZnVuY3Rpb24gc25hcChzbmFwVG8sIHZhbHVlKSB7XG4gIHZhciBpc0FycmF5ID0gX2lzQXJyYXkoc25hcFRvKSxcbiAgICAgIHJhZGl1cyxcbiAgICAgIGlzMkQ7XG5cbiAgaWYgKCFpc0FycmF5ICYmIF9pc09iamVjdChzbmFwVG8pKSB7XG4gICAgcmFkaXVzID0gaXNBcnJheSA9IHNuYXBUby5yYWRpdXMgfHwgX2JpZ051bTtcblxuICAgIGlmIChzbmFwVG8udmFsdWVzKSB7XG4gICAgICBzbmFwVG8gPSB0b0FycmF5KHNuYXBUby52YWx1ZXMpO1xuXG4gICAgICBpZiAoaXMyRCA9ICFfaXNOdW1iZXIoc25hcFRvWzBdKSkge1xuICAgICAgICByYWRpdXMgKj0gcmFkaXVzOyAvL3BlcmZvcm1hbmNlIG9wdGltaXphdGlvbiBzbyB3ZSBkb24ndCBoYXZlIHRvIE1hdGguc3FydCgpIGluIHRoZSBsb29wLlxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzbmFwVG8gPSBfcm91bmRNb2RpZmllcihzbmFwVG8uaW5jcmVtZW50KTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gX2NvbmRpdGlvbmFsUmV0dXJuKHZhbHVlLCAhaXNBcnJheSA/IF9yb3VuZE1vZGlmaWVyKHNuYXBUbykgOiBfaXNGdW5jdGlvbihzbmFwVG8pID8gZnVuY3Rpb24gKHJhdykge1xuICAgIGlzMkQgPSBzbmFwVG8ocmF3KTtcbiAgICByZXR1cm4gTWF0aC5hYnMoaXMyRCAtIHJhdykgPD0gcmFkaXVzID8gaXMyRCA6IHJhdztcbiAgfSA6IGZ1bmN0aW9uIChyYXcpIHtcbiAgICB2YXIgeCA9IHBhcnNlRmxvYXQoaXMyRCA/IHJhdy54IDogcmF3KSxcbiAgICAgICAgeSA9IHBhcnNlRmxvYXQoaXMyRCA/IHJhdy55IDogMCksXG4gICAgICAgIG1pbiA9IF9iaWdOdW0sXG4gICAgICAgIGNsb3Nlc3QgPSAwLFxuICAgICAgICBpID0gc25hcFRvLmxlbmd0aCxcbiAgICAgICAgZHgsXG4gICAgICAgIGR5O1xuXG4gICAgd2hpbGUgKGktLSkge1xuICAgICAgaWYgKGlzMkQpIHtcbiAgICAgICAgZHggPSBzbmFwVG9baV0ueCAtIHg7XG4gICAgICAgIGR5ID0gc25hcFRvW2ldLnkgLSB5O1xuICAgICAgICBkeCA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHggPSBNYXRoLmFicyhzbmFwVG9baV0gLSB4KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGR4IDwgbWluKSB7XG4gICAgICAgIG1pbiA9IGR4O1xuICAgICAgICBjbG9zZXN0ID0gaTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjbG9zZXN0ID0gIXJhZGl1cyB8fCBtaW4gPD0gcmFkaXVzID8gc25hcFRvW2Nsb3Nlc3RdIDogcmF3O1xuICAgIHJldHVybiBpczJEIHx8IGNsb3Nlc3QgPT09IHJhdyB8fCBfaXNOdW1iZXIocmF3KSA/IGNsb3Nlc3QgOiBjbG9zZXN0ICsgZ2V0VW5pdChyYXcpO1xuICB9KTtcbn0sXG4gICAgcmFuZG9tID0gZnVuY3Rpb24gcmFuZG9tKG1pbiwgbWF4LCByb3VuZGluZ0luY3JlbWVudCwgcmV0dXJuRnVuY3Rpb24pIHtcbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybihfaXNBcnJheShtaW4pID8gIW1heCA6IHJvdW5kaW5nSW5jcmVtZW50ID09PSB0cnVlID8gISEocm91bmRpbmdJbmNyZW1lbnQgPSAwKSA6ICFyZXR1cm5GdW5jdGlvbiwgZnVuY3Rpb24gKCkge1xuICAgIHJldHVybiBfaXNBcnJheShtaW4pID8gbWluW35+KE1hdGgucmFuZG9tKCkgKiBtaW4ubGVuZ3RoKV0gOiAocm91bmRpbmdJbmNyZW1lbnQgPSByb3VuZGluZ0luY3JlbWVudCB8fCAxZS01KSAmJiAocmV0dXJuRnVuY3Rpb24gPSByb3VuZGluZ0luY3JlbWVudCA8IDEgPyBNYXRoLnBvdygxMCwgKHJvdW5kaW5nSW5jcmVtZW50ICsgXCJcIikubGVuZ3RoIC0gMikgOiAxKSAmJiBNYXRoLmZsb29yKE1hdGgucm91bmQoKG1pbiAtIHJvdW5kaW5nSW5jcmVtZW50IC8gMiArIE1hdGgucmFuZG9tKCkgKiAobWF4IC0gbWluICsgcm91bmRpbmdJbmNyZW1lbnQgKiAuOTkpKSAvIHJvdW5kaW5nSW5jcmVtZW50KSAqIHJvdW5kaW5nSW5jcmVtZW50ICogcmV0dXJuRnVuY3Rpb24pIC8gcmV0dXJuRnVuY3Rpb247XG4gIH0pO1xufSxcbiAgICBwaXBlID0gZnVuY3Rpb24gcGlwZSgpIHtcbiAgZm9yICh2YXIgX2xlbiA9IGFyZ3VtZW50cy5sZW5ndGgsIGZ1bmN0aW9ucyA9IG5ldyBBcnJheShfbGVuKSwgX2tleSA9IDA7IF9rZXkgPCBfbGVuOyBfa2V5KyspIHtcbiAgICBmdW5jdGlvbnNbX2tleV0gPSBhcmd1bWVudHNbX2tleV07XG4gIH1cblxuICByZXR1cm4gZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9ucy5yZWR1Y2UoZnVuY3Rpb24gKHYsIGYpIHtcbiAgICAgIHJldHVybiBmKHYpO1xuICAgIH0sIHZhbHVlKTtcbiAgfTtcbn0sXG4gICAgdW5pdGl6ZSA9IGZ1bmN0aW9uIHVuaXRpemUoZnVuYywgdW5pdCkge1xuICByZXR1cm4gZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgcmV0dXJuIGZ1bmMocGFyc2VGbG9hdCh2YWx1ZSkpICsgKHVuaXQgfHwgZ2V0VW5pdCh2YWx1ZSkpO1xuICB9O1xufSxcbiAgICBub3JtYWxpemUgPSBmdW5jdGlvbiBub3JtYWxpemUobWluLCBtYXgsIHZhbHVlKSB7XG4gIHJldHVybiBtYXBSYW5nZShtaW4sIG1heCwgMCwgMSwgdmFsdWUpO1xufSxcbiAgICBfd3JhcEFycmF5ID0gZnVuY3Rpb24gX3dyYXBBcnJheShhLCB3cmFwcGVyLCB2YWx1ZSkge1xuICByZXR1cm4gX2NvbmRpdGlvbmFsUmV0dXJuKHZhbHVlLCBmdW5jdGlvbiAoaW5kZXgpIHtcbiAgICByZXR1cm4gYVt+fndyYXBwZXIoaW5kZXgpXTtcbiAgfSk7XG59LFxuICAgIHdyYXAgPSBmdW5jdGlvbiB3cmFwKG1pbiwgbWF4LCB2YWx1ZSkge1xuICAvLyBOT1RFOiB3cmFwKCkgQ0FOTk9UIGJlIGFuIGFycm93IGZ1bmN0aW9uISBBIHZlcnkgb2RkIGNvbXBpbGluZyBidWcgY2F1c2VzIHByb2JsZW1zICh1bnJlbGF0ZWQgdG8gR1NBUCkuXG4gIHZhciByYW5nZSA9IG1heCAtIG1pbjtcbiAgcmV0dXJuIF9pc0FycmF5KG1pbikgPyBfd3JhcEFycmF5KG1pbiwgd3JhcCgwLCBtaW4ubGVuZ3RoKSwgbWF4KSA6IF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgcmV0dXJuIChyYW5nZSArICh2YWx1ZSAtIG1pbikgJSByYW5nZSkgJSByYW5nZSArIG1pbjtcbiAgfSk7XG59LFxuICAgIHdyYXBZb3lvID0gZnVuY3Rpb24gd3JhcFlveW8obWluLCBtYXgsIHZhbHVlKSB7XG4gIHZhciByYW5nZSA9IG1heCAtIG1pbixcbiAgICAgIHRvdGFsID0gcmFuZ2UgKiAyO1xuICByZXR1cm4gX2lzQXJyYXkobWluKSA/IF93cmFwQXJyYXkobWluLCB3cmFwWW95bygwLCBtaW4ubGVuZ3RoIC0gMSksIG1heCkgOiBfY29uZGl0aW9uYWxSZXR1cm4odmFsdWUsIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHZhbHVlID0gKHRvdGFsICsgKHZhbHVlIC0gbWluKSAlIHRvdGFsKSAlIHRvdGFsIHx8IDA7XG4gICAgcmV0dXJuIG1pbiArICh2YWx1ZSA+IHJhbmdlID8gdG90YWwgLSB2YWx1ZSA6IHZhbHVlKTtcbiAgfSk7XG59LFxuICAgIF9yZXBsYWNlUmFuZG9tID0gZnVuY3Rpb24gX3JlcGxhY2VSYW5kb20ocykge1xuICByZXR1cm4gcy5yZXBsYWNlKF9yYW5kb21FeHAsIGZ1bmN0aW9uIChtYXRjaCkge1xuICAgIC8vcmVwbGFjZXMgYWxsIG9jY3VycmVuY2VzIG9mIHJhbmRvbSguLi4pIGluIGEgc3RyaW5nIHdpdGggdGhlIGNhbGN1bGF0ZWQgcmFuZG9tIHZhbHVlLiBjYW4gYmUgYSByYW5nZSBsaWtlIHJhbmRvbSgtMTAwLCAxMDAsIDUpIG9yIGFuIGFycmF5IGxpa2UgcmFuZG9tKFswLCAxMDAsIDUwMF0pXG4gICAgdmFyIGFySW5kZXggPSBtYXRjaC5pbmRleE9mKFwiW1wiKSArIDEsXG4gICAgICAgIHZhbHVlcyA9IG1hdGNoLnN1YnN0cmluZyhhckluZGV4IHx8IDcsIGFySW5kZXggPyBtYXRjaC5pbmRleE9mKFwiXVwiKSA6IG1hdGNoLmxlbmd0aCAtIDEpLnNwbGl0KF9jb21tYURlbGltRXhwKTtcbiAgICByZXR1cm4gcmFuZG9tKGFySW5kZXggPyB2YWx1ZXMgOiArdmFsdWVzWzBdLCBhckluZGV4ID8gMCA6ICt2YWx1ZXNbMV0sICt2YWx1ZXNbMl0gfHwgMWUtNSk7XG4gIH0pO1xufSxcbiAgICBtYXBSYW5nZSA9IGZ1bmN0aW9uIG1hcFJhbmdlKGluTWluLCBpbk1heCwgb3V0TWluLCBvdXRNYXgsIHZhbHVlKSB7XG4gIHZhciBpblJhbmdlID0gaW5NYXggLSBpbk1pbixcbiAgICAgIG91dFJhbmdlID0gb3V0TWF4IC0gb3V0TWluO1xuICByZXR1cm4gX2NvbmRpdGlvbmFsUmV0dXJuKHZhbHVlLCBmdW5jdGlvbiAodmFsdWUpIHtcbiAgICByZXR1cm4gb3V0TWluICsgKCh2YWx1ZSAtIGluTWluKSAvIGluUmFuZ2UgKiBvdXRSYW5nZSB8fCAwKTtcbiAgfSk7XG59LFxuICAgIGludGVycG9sYXRlID0gZnVuY3Rpb24gaW50ZXJwb2xhdGUoc3RhcnQsIGVuZCwgcHJvZ3Jlc3MsIG11dGF0ZSkge1xuICB2YXIgZnVuYyA9IGlzTmFOKHN0YXJ0ICsgZW5kKSA/IDAgOiBmdW5jdGlvbiAocCkge1xuICAgIHJldHVybiAoMSAtIHApICogc3RhcnQgKyBwICogZW5kO1xuICB9O1xuXG4gIGlmICghZnVuYykge1xuICAgIHZhciBpc1N0cmluZyA9IF9pc1N0cmluZyhzdGFydCksXG4gICAgICAgIG1hc3RlciA9IHt9LFxuICAgICAgICBwLFxuICAgICAgICBpLFxuICAgICAgICBpbnRlcnBvbGF0b3JzLFxuICAgICAgICBsLFxuICAgICAgICBpbDtcblxuICAgIHByb2dyZXNzID09PSB0cnVlICYmIChtdXRhdGUgPSAxKSAmJiAocHJvZ3Jlc3MgPSBudWxsKTtcblxuICAgIGlmIChpc1N0cmluZykge1xuICAgICAgc3RhcnQgPSB7XG4gICAgICAgIHA6IHN0YXJ0XG4gICAgICB9O1xuICAgICAgZW5kID0ge1xuICAgICAgICBwOiBlbmRcbiAgICAgIH07XG4gICAgfSBlbHNlIGlmIChfaXNBcnJheShzdGFydCkgJiYgIV9pc0FycmF5KGVuZCkpIHtcbiAgICAgIGludGVycG9sYXRvcnMgPSBbXTtcbiAgICAgIGwgPSBzdGFydC5sZW5ndGg7XG4gICAgICBpbCA9IGwgLSAyO1xuXG4gICAgICBmb3IgKGkgPSAxOyBpIDwgbDsgaSsrKSB7XG4gICAgICAgIGludGVycG9sYXRvcnMucHVzaChpbnRlcnBvbGF0ZShzdGFydFtpIC0gMV0sIHN0YXJ0W2ldKSk7IC8vYnVpbGQgdGhlIGludGVycG9sYXRvcnMgdXAgZnJvbnQgYXMgYSBwZXJmb3JtYW5jZSBvcHRpbWl6YXRpb24gc28gdGhhdCB3aGVuIHRoZSBmdW5jdGlvbiBpcyBjYWxsZWQgbWFueSB0aW1lcywgaXQgY2FuIGp1c3QgcmV1c2UgdGhlbS5cbiAgICAgIH1cblxuICAgICAgbC0tO1xuXG4gICAgICBmdW5jID0gZnVuY3Rpb24gZnVuYyhwKSB7XG4gICAgICAgIHAgKj0gbDtcbiAgICAgICAgdmFyIGkgPSBNYXRoLm1pbihpbCwgfn5wKTtcbiAgICAgICAgcmV0dXJuIGludGVycG9sYXRvcnNbaV0ocCAtIGkpO1xuICAgICAgfTtcblxuICAgICAgcHJvZ3Jlc3MgPSBlbmQ7XG4gICAgfSBlbHNlIGlmICghbXV0YXRlKSB7XG4gICAgICBzdGFydCA9IF9tZXJnZShfaXNBcnJheShzdGFydCkgPyBbXSA6IHt9LCBzdGFydCk7XG4gICAgfVxuXG4gICAgaWYgKCFpbnRlcnBvbGF0b3JzKSB7XG4gICAgICBmb3IgKHAgaW4gZW5kKSB7XG4gICAgICAgIF9hZGRQcm9wVHdlZW4uY2FsbChtYXN0ZXIsIHN0YXJ0LCBwLCBcImdldFwiLCBlbmRbcF0pO1xuICAgICAgfVxuXG4gICAgICBmdW5jID0gZnVuY3Rpb24gZnVuYyhwKSB7XG4gICAgICAgIHJldHVybiBfcmVuZGVyUHJvcFR3ZWVucyhwLCBtYXN0ZXIpIHx8IChpc1N0cmluZyA/IHN0YXJ0LnAgOiBzdGFydCk7XG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBfY29uZGl0aW9uYWxSZXR1cm4ocHJvZ3Jlc3MsIGZ1bmMpO1xufSxcbiAgICBfZ2V0TGFiZWxJbkRpcmVjdGlvbiA9IGZ1bmN0aW9uIF9nZXRMYWJlbEluRGlyZWN0aW9uKHRpbWVsaW5lLCBmcm9tVGltZSwgYmFja3dhcmQpIHtcbiAgLy91c2VkIGZvciBuZXh0TGFiZWwoKSBhbmQgcHJldmlvdXNMYWJlbCgpXG4gIHZhciBsYWJlbHMgPSB0aW1lbGluZS5sYWJlbHMsXG4gICAgICBtaW4gPSBfYmlnTnVtLFxuICAgICAgcCxcbiAgICAgIGRpc3RhbmNlLFxuICAgICAgbGFiZWw7XG5cbiAgZm9yIChwIGluIGxhYmVscykge1xuICAgIGRpc3RhbmNlID0gbGFiZWxzW3BdIC0gZnJvbVRpbWU7XG5cbiAgICBpZiAoZGlzdGFuY2UgPCAwID09PSAhIWJhY2t3YXJkICYmIGRpc3RhbmNlICYmIG1pbiA+IChkaXN0YW5jZSA9IE1hdGguYWJzKGRpc3RhbmNlKSkpIHtcbiAgICAgIGxhYmVsID0gcDtcbiAgICAgIG1pbiA9IGRpc3RhbmNlO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBsYWJlbDtcbn0sXG4gICAgX2NhbGxiYWNrID0gZnVuY3Rpb24gX2NhbGxiYWNrKGFuaW1hdGlvbiwgdHlwZSwgZXhlY3V0ZUxhenlGaXJzdCkge1xuICB2YXIgdiA9IGFuaW1hdGlvbi52YXJzLFxuICAgICAgY2FsbGJhY2sgPSB2W3R5cGVdLFxuICAgICAgcHJldkNvbnRleHQgPSBfY29udGV4dCxcbiAgICAgIGNvbnRleHQgPSBhbmltYXRpb24uX2N0eCxcbiAgICAgIHBhcmFtcyxcbiAgICAgIHNjb3BlLFxuICAgICAgcmVzdWx0O1xuXG4gIGlmICghY2FsbGJhY2spIHtcbiAgICByZXR1cm47XG4gIH1cblxuICBwYXJhbXMgPSB2W3R5cGUgKyBcIlBhcmFtc1wiXTtcbiAgc2NvcGUgPSB2LmNhbGxiYWNrU2NvcGUgfHwgYW5pbWF0aW9uO1xuICBleGVjdXRlTGF6eUZpcnN0ICYmIF9sYXp5VHdlZW5zLmxlbmd0aCAmJiBfbGF6eVJlbmRlcigpOyAvL2luIGNhc2UgcmVuZGVyaW5nIGNhdXNlZCBhbnkgdHdlZW5zIHRvIGxhenktaW5pdCwgd2Ugc2hvdWxkIHJlbmRlciB0aGVtIGJlY2F1c2UgdHlwaWNhbGx5IHdoZW4gYSB0aW1lbGluZSBmaW5pc2hlcywgdXNlcnMgZXhwZWN0IHRoaW5ncyB0byBoYXZlIHJlbmRlcmVkIGZ1bGx5LiBJbWFnaW5lIGFuIG9uVXBkYXRlIG9uIGEgdGltZWxpbmUgdGhhdCByZXBvcnRzL2NoZWNrcyB0d2VlbmVkIHZhbHVlcy5cblxuICBjb250ZXh0ICYmIChfY29udGV4dCA9IGNvbnRleHQpO1xuICByZXN1bHQgPSBwYXJhbXMgPyBjYWxsYmFjay5hcHBseShzY29wZSwgcGFyYW1zKSA6IGNhbGxiYWNrLmNhbGwoc2NvcGUpO1xuICBfY29udGV4dCA9IHByZXZDb250ZXh0O1xuICByZXR1cm4gcmVzdWx0O1xufSxcbiAgICBfaW50ZXJydXB0ID0gZnVuY3Rpb24gX2ludGVycnVwdChhbmltYXRpb24pIHtcbiAgX3JlbW92ZUZyb21QYXJlbnQoYW5pbWF0aW9uKTtcblxuICBhbmltYXRpb24uc2Nyb2xsVHJpZ2dlciAmJiBhbmltYXRpb24uc2Nyb2xsVHJpZ2dlci5raWxsKCEhX3JldmVydGluZyk7XG4gIGFuaW1hdGlvbi5wcm9ncmVzcygpIDwgMSAmJiBfY2FsbGJhY2soYW5pbWF0aW9uLCBcIm9uSW50ZXJydXB0XCIpO1xuICByZXR1cm4gYW5pbWF0aW9uO1xufSxcbiAgICBfcXVpY2tUd2VlbixcbiAgICBfcmVnaXN0ZXJQbHVnaW5RdWV1ZSA9IFtdLFxuICAgIF9jcmVhdGVQbHVnaW4gPSBmdW5jdGlvbiBfY3JlYXRlUGx1Z2luKGNvbmZpZykge1xuICBpZiAoIWNvbmZpZykgcmV0dXJuO1xuICBjb25maWcgPSAhY29uZmlnLm5hbWUgJiYgY29uZmlnW1wiZGVmYXVsdFwiXSB8fCBjb25maWc7IC8vIFVNRCBwYWNrYWdpbmcgd3JhcHMgdGhpbmdzIG9kZGx5LCBzbyBmb3IgZXhhbXBsZSBNb3Rpb25QYXRoSGVscGVyIGJlY29tZXMge01vdGlvblBhdGhIZWxwZXI6TW90aW9uUGF0aEhlbHBlciwgZGVmYXVsdDpNb3Rpb25QYXRoSGVscGVyfS5cblxuICBpZiAoX3dpbmRvd0V4aXN0cygpIHx8IGNvbmZpZy5oZWFkbGVzcykge1xuICAgIC8vIGVkZ2UgY2FzZTogc29tZSBidWlsZCB0b29scyBtYXkgcGFzcyBpbiBhIG51bGwvdW5kZWZpbmVkIHZhbHVlXG4gICAgdmFyIG5hbWUgPSBjb25maWcubmFtZSxcbiAgICAgICAgaXNGdW5jID0gX2lzRnVuY3Rpb24oY29uZmlnKSxcbiAgICAgICAgUGx1Z2luID0gbmFtZSAmJiAhaXNGdW5jICYmIGNvbmZpZy5pbml0ID8gZnVuY3Rpb24gKCkge1xuICAgICAgdGhpcy5fcHJvcHMgPSBbXTtcbiAgICB9IDogY29uZmlnLFxuICAgICAgICAvL2luIGNhc2Ugc29tZW9uZSBwYXNzZXMgaW4gYW4gb2JqZWN0IHRoYXQncyBub3QgYSBwbHVnaW4sIGxpa2UgQ3VzdG9tRWFzZVxuICAgIGluc3RhbmNlRGVmYXVsdHMgPSB7XG4gICAgICBpbml0OiBfZW1wdHlGdW5jLFxuICAgICAgcmVuZGVyOiBfcmVuZGVyUHJvcFR3ZWVucyxcbiAgICAgIGFkZDogX2FkZFByb3BUd2VlbixcbiAgICAgIGtpbGw6IF9raWxsUHJvcFR3ZWVuc09mLFxuICAgICAgbW9kaWZpZXI6IF9hZGRQbHVnaW5Nb2RpZmllcixcbiAgICAgIHJhd1ZhcnM6IDBcbiAgICB9LFxuICAgICAgICBzdGF0aWNzID0ge1xuICAgICAgdGFyZ2V0VGVzdDogMCxcbiAgICAgIGdldDogMCxcbiAgICAgIGdldFNldHRlcjogX2dldFNldHRlcixcbiAgICAgIGFsaWFzZXM6IHt9LFxuICAgICAgcmVnaXN0ZXI6IDBcbiAgICB9O1xuXG4gICAgX3dha2UoKTtcblxuICAgIGlmIChjb25maWcgIT09IFBsdWdpbikge1xuICAgICAgaWYgKF9wbHVnaW5zW25hbWVdKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgX3NldERlZmF1bHRzKFBsdWdpbiwgX3NldERlZmF1bHRzKF9jb3B5RXhjbHVkaW5nKGNvbmZpZywgaW5zdGFuY2VEZWZhdWx0cyksIHN0YXRpY3MpKTsgLy9zdGF0aWMgbWV0aG9kc1xuXG5cbiAgICAgIF9tZXJnZShQbHVnaW4ucHJvdG90eXBlLCBfbWVyZ2UoaW5zdGFuY2VEZWZhdWx0cywgX2NvcHlFeGNsdWRpbmcoY29uZmlnLCBzdGF0aWNzKSkpOyAvL2luc3RhbmNlIG1ldGhvZHNcblxuXG4gICAgICBfcGx1Z2luc1tQbHVnaW4ucHJvcCA9IG5hbWVdID0gUGx1Z2luO1xuXG4gICAgICBpZiAoY29uZmlnLnRhcmdldFRlc3QpIHtcbiAgICAgICAgX2hhcm5lc3NQbHVnaW5zLnB1c2goUGx1Z2luKTtcblxuICAgICAgICBfcmVzZXJ2ZWRQcm9wc1tuYW1lXSA9IDE7XG4gICAgICB9XG5cbiAgICAgIG5hbWUgPSAobmFtZSA9PT0gXCJjc3NcIiA/IFwiQ1NTXCIgOiBuYW1lLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgbmFtZS5zdWJzdHIoMSkpICsgXCJQbHVnaW5cIjsgLy9mb3IgdGhlIGdsb2JhbCBuYW1lLiBcIm1vdGlvblBhdGhcIiBzaG91bGQgYmVjb21lIE1vdGlvblBhdGhQbHVnaW5cbiAgICB9XG5cbiAgICBfYWRkR2xvYmFsKG5hbWUsIFBsdWdpbik7XG5cbiAgICBjb25maWcucmVnaXN0ZXIgJiYgY29uZmlnLnJlZ2lzdGVyKGdzYXAsIFBsdWdpbiwgUHJvcFR3ZWVuKTtcbiAgfSBlbHNlIHtcbiAgICBfcmVnaXN0ZXJQbHVnaW5RdWV1ZS5wdXNoKGNvbmZpZyk7XG4gIH1cbn0sXG5cbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogQ09MT1JTXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5fMjU1ID0gMjU1LFxuICAgIF9jb2xvckxvb2t1cCA9IHtcbiAgYXF1YTogWzAsIF8yNTUsIF8yNTVdLFxuICBsaW1lOiBbMCwgXzI1NSwgMF0sXG4gIHNpbHZlcjogWzE5MiwgMTkyLCAxOTJdLFxuICBibGFjazogWzAsIDAsIDBdLFxuICBtYXJvb246IFsxMjgsIDAsIDBdLFxuICB0ZWFsOiBbMCwgMTI4LCAxMjhdLFxuICBibHVlOiBbMCwgMCwgXzI1NV0sXG4gIG5hdnk6IFswLCAwLCAxMjhdLFxuICB3aGl0ZTogW18yNTUsIF8yNTUsIF8yNTVdLFxuICBvbGl2ZTogWzEyOCwgMTI4LCAwXSxcbiAgeWVsbG93OiBbXzI1NSwgXzI1NSwgMF0sXG4gIG9yYW5nZTogW18yNTUsIDE2NSwgMF0sXG4gIGdyYXk6IFsxMjgsIDEyOCwgMTI4XSxcbiAgcHVycGxlOiBbMTI4LCAwLCAxMjhdLFxuICBncmVlbjogWzAsIDEyOCwgMF0sXG4gIHJlZDogW18yNTUsIDAsIDBdLFxuICBwaW5rOiBbXzI1NSwgMTkyLCAyMDNdLFxuICBjeWFuOiBbMCwgXzI1NSwgXzI1NV0sXG4gIHRyYW5zcGFyZW50OiBbXzI1NSwgXzI1NSwgXzI1NSwgMF1cbn0sXG4gICAgLy8gcG9zc2libGUgZnV0dXJlIGlkZWEgdG8gcmVwbGFjZSB0aGUgaGFyZC1jb2RlZCBjb2xvciBuYW1lIHZhbHVlcyAtIHB1dCB0aGlzIGluIHRoZSB0aWNrZXIud2FrZSgpIHdoZXJlIHdlIHNldCB0aGUgX2RvYzpcbi8vIGxldCBjdHggPSBfZG9jLmNyZWF0ZUVsZW1lbnQoXCJjYW52YXNcIikuZ2V0Q29udGV4dChcIjJkXCIpO1xuLy8gX2ZvckVhY2hOYW1lKFwiYXF1YSxsaW1lLHNpbHZlcixibGFjayxtYXJvb24sdGVhbCxibHVlLG5hdnksd2hpdGUsb2xpdmUseWVsbG93LG9yYW5nZSxncmF5LHB1cnBsZSxncmVlbixyZWQscGluayxjeWFuXCIsIGNvbG9yID0+IHtjdHguZmlsbFN0eWxlID0gY29sb3I7IF9jb2xvckxvb2t1cFtjb2xvcl0gPSBzcGxpdENvbG9yKGN0eC5maWxsU3R5bGUpfSk7XG5faHVlID0gZnVuY3Rpb24gX2h1ZShoLCBtMSwgbTIpIHtcbiAgaCArPSBoIDwgMCA/IDEgOiBoID4gMSA/IC0xIDogMDtcbiAgcmV0dXJuIChoICogNiA8IDEgPyBtMSArIChtMiAtIG0xKSAqIGggKiA2IDogaCA8IC41ID8gbTIgOiBoICogMyA8IDIgPyBtMSArIChtMiAtIG0xKSAqICgyIC8gMyAtIGgpICogNiA6IG0xKSAqIF8yNTUgKyAuNSB8IDA7XG59LFxuICAgIHNwbGl0Q29sb3IgPSBmdW5jdGlvbiBzcGxpdENvbG9yKHYsIHRvSFNMLCBmb3JjZUFscGhhKSB7XG4gIHZhciBhID0gIXYgPyBfY29sb3JMb29rdXAuYmxhY2sgOiBfaXNOdW1iZXIodikgPyBbdiA+PiAxNiwgdiA+PiA4ICYgXzI1NSwgdiAmIF8yNTVdIDogMCxcbiAgICAgIHIsXG4gICAgICBnLFxuICAgICAgYixcbiAgICAgIGgsXG4gICAgICBzLFxuICAgICAgbCxcbiAgICAgIG1heCxcbiAgICAgIG1pbixcbiAgICAgIGQsXG4gICAgICB3YXNIU0w7XG5cbiAgaWYgKCFhKSB7XG4gICAgaWYgKHYuc3Vic3RyKC0xKSA9PT0gXCIsXCIpIHtcbiAgICAgIC8vc29tZXRpbWVzIGEgdHJhaWxpbmcgY29tbWEgaXMgaW5jbHVkZWQgYW5kIHdlIHNob3VsZCBjaG9wIGl0IG9mZiAodHlwaWNhbGx5IGZyb20gYSBjb21tYS1kZWxpbWl0ZWQgbGlzdCBvZiB2YWx1ZXMgbGlrZSBhIHRleHRTaGFkb3c6XCIycHggMnB4IDJweCBibHVlLCA1cHggNXB4IDVweCByZ2IoMjU1LDAsMClcIiAtIGluIHRoaXMgZXhhbXBsZSBcImJsdWUsXCIgaGFzIGEgdHJhaWxpbmcgY29tbWEuIFdlIGNvdWxkIHN0cmlwIGl0IG91dCBpbnNpZGUgcGFyc2VDb21wbGV4KCkgYnV0IHdlJ2QgbmVlZCB0byBkbyBpdCB0byB0aGUgYmVnaW5uaW5nIGFuZCBlbmRpbmcgdmFsdWVzIHBsdXMgaXQgd291bGRuJ3QgcHJvdmlkZSBwcm90ZWN0aW9uIGZyb20gb3RoZXIgcG90ZW50aWFsIHNjZW5hcmlvcyBsaWtlIGlmIHRoZSB1c2VyIHBhc3NlcyBpbiBhIHNpbWlsYXIgdmFsdWUuXG4gICAgICB2ID0gdi5zdWJzdHIoMCwgdi5sZW5ndGggLSAxKTtcbiAgICB9XG5cbiAgICBpZiAoX2NvbG9yTG9va3VwW3ZdKSB7XG4gICAgICBhID0gX2NvbG9yTG9va3VwW3ZdO1xuICAgIH0gZWxzZSBpZiAodi5jaGFyQXQoMCkgPT09IFwiI1wiKSB7XG4gICAgICBpZiAodi5sZW5ndGggPCA2KSB7XG4gICAgICAgIC8vZm9yIHNob3J0aGFuZCBsaWtlICM5RjAgb3IgIzlGMEYgKGNvdWxkIGhhdmUgYWxwaGEpXG4gICAgICAgIHIgPSB2LmNoYXJBdCgxKTtcbiAgICAgICAgZyA9IHYuY2hhckF0KDIpO1xuICAgICAgICBiID0gdi5jaGFyQXQoMyk7XG4gICAgICAgIHYgPSBcIiNcIiArIHIgKyByICsgZyArIGcgKyBiICsgYiArICh2Lmxlbmd0aCA9PT0gNSA/IHYuY2hhckF0KDQpICsgdi5jaGFyQXQoNCkgOiBcIlwiKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHYubGVuZ3RoID09PSA5KSB7XG4gICAgICAgIC8vIGhleCB3aXRoIGFscGhhLCBsaWtlICNmZDVlNTNmZlxuICAgICAgICBhID0gcGFyc2VJbnQodi5zdWJzdHIoMSwgNiksIDE2KTtcbiAgICAgICAgcmV0dXJuIFthID4+IDE2LCBhID4+IDggJiBfMjU1LCBhICYgXzI1NSwgcGFyc2VJbnQodi5zdWJzdHIoNyksIDE2KSAvIDI1NV07XG4gICAgICB9XG5cbiAgICAgIHYgPSBwYXJzZUludCh2LnN1YnN0cigxKSwgMTYpO1xuICAgICAgYSA9IFt2ID4+IDE2LCB2ID4+IDggJiBfMjU1LCB2ICYgXzI1NV07XG4gICAgfSBlbHNlIGlmICh2LnN1YnN0cigwLCAzKSA9PT0gXCJoc2xcIikge1xuICAgICAgYSA9IHdhc0hTTCA9IHYubWF0Y2goX3N0cmljdE51bUV4cCk7XG5cbiAgICAgIGlmICghdG9IU0wpIHtcbiAgICAgICAgaCA9ICthWzBdICUgMzYwIC8gMzYwO1xuICAgICAgICBzID0gK2FbMV0gLyAxMDA7XG4gICAgICAgIGwgPSArYVsyXSAvIDEwMDtcbiAgICAgICAgZyA9IGwgPD0gLjUgPyBsICogKHMgKyAxKSA6IGwgKyBzIC0gbCAqIHM7XG4gICAgICAgIHIgPSBsICogMiAtIGc7XG4gICAgICAgIGEubGVuZ3RoID4gMyAmJiAoYVszXSAqPSAxKTsgLy9jYXN0IGFzIG51bWJlclxuXG4gICAgICAgIGFbMF0gPSBfaHVlKGggKyAxIC8gMywgciwgZyk7XG4gICAgICAgIGFbMV0gPSBfaHVlKGgsIHIsIGcpO1xuICAgICAgICBhWzJdID0gX2h1ZShoIC0gMSAvIDMsIHIsIGcpO1xuICAgICAgfSBlbHNlIGlmICh+di5pbmRleE9mKFwiPVwiKSkge1xuICAgICAgICAvL2lmIHJlbGF0aXZlIHZhbHVlcyBhcmUgZm91bmQsIGp1c3QgcmV0dXJuIHRoZSByYXcgc3RyaW5ncyB3aXRoIHRoZSByZWxhdGl2ZSBwcmVmaXhlcyBpbiBwbGFjZS5cbiAgICAgICAgYSA9IHYubWF0Y2goX251bUV4cCk7XG4gICAgICAgIGZvcmNlQWxwaGEgJiYgYS5sZW5ndGggPCA0ICYmIChhWzNdID0gMSk7XG4gICAgICAgIHJldHVybiBhO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBhID0gdi5tYXRjaChfc3RyaWN0TnVtRXhwKSB8fCBfY29sb3JMb29rdXAudHJhbnNwYXJlbnQ7XG4gICAgfVxuXG4gICAgYSA9IGEubWFwKE51bWJlcik7XG4gIH1cblxuICBpZiAodG9IU0wgJiYgIXdhc0hTTCkge1xuICAgIHIgPSBhWzBdIC8gXzI1NTtcbiAgICBnID0gYVsxXSAvIF8yNTU7XG4gICAgYiA9IGFbMl0gLyBfMjU1O1xuICAgIG1heCA9IE1hdGgubWF4KHIsIGcsIGIpO1xuICAgIG1pbiA9IE1hdGgubWluKHIsIGcsIGIpO1xuICAgIGwgPSAobWF4ICsgbWluKSAvIDI7XG5cbiAgICBpZiAobWF4ID09PSBtaW4pIHtcbiAgICAgIGggPSBzID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgZCA9IG1heCAtIG1pbjtcbiAgICAgIHMgPSBsID4gMC41ID8gZCAvICgyIC0gbWF4IC0gbWluKSA6IGQgLyAobWF4ICsgbWluKTtcbiAgICAgIGggPSBtYXggPT09IHIgPyAoZyAtIGIpIC8gZCArIChnIDwgYiA/IDYgOiAwKSA6IG1heCA9PT0gZyA/IChiIC0gcikgLyBkICsgMiA6IChyIC0gZykgLyBkICsgNDtcbiAgICAgIGggKj0gNjA7XG4gICAgfVxuXG4gICAgYVswXSA9IH5+KGggKyAuNSk7XG4gICAgYVsxXSA9IH5+KHMgKiAxMDAgKyAuNSk7XG4gICAgYVsyXSA9IH5+KGwgKiAxMDAgKyAuNSk7XG4gIH1cblxuICBmb3JjZUFscGhhICYmIGEubGVuZ3RoIDwgNCAmJiAoYVszXSA9IDEpO1xuICByZXR1cm4gYTtcbn0sXG4gICAgX2NvbG9yT3JkZXJEYXRhID0gZnVuY3Rpb24gX2NvbG9yT3JkZXJEYXRhKHYpIHtcbiAgLy8gc3RyaXBzIG91dCB0aGUgY29sb3JzIGZyb20gdGhlIHN0cmluZywgZmluZHMgYWxsIHRoZSBudW1lcmljIHNsb3RzICh3aXRoIHVuaXRzKSBhbmQgcmV0dXJucyBhbiBhcnJheSBvZiB0aG9zZS4gVGhlIEFycmF5IGFsc28gaGFzIGEgXCJjXCIgcHJvcGVydHkgd2hpY2ggaXMgYW4gQXJyYXkgb2YgdGhlIGluZGV4IHZhbHVlcyB3aGVyZSB0aGUgY29sb3JzIGJlbG9uZy4gVGhpcyBpcyB0byBoZWxwIHdvcmsgYXJvdW5kIGlzc3VlcyB3aGVyZSB0aGVyZSdzIGEgbWlzLW1hdGNoZWQgb3JkZXIgb2YgY29sb3IvbnVtZXJpYyBkYXRhIGxpa2UgZHJvcC1zaGFkb3coI2YwMCAwcHggMXB4IDJweCkgYW5kIGRyb3Atc2hhZG93KDB4IDFweCAycHggI2YwMCkuIFRoaXMgaXMgYmFzaWNhbGx5IGEgaGVscGVyIGZ1bmN0aW9uIHVzZWQgaW4gX2Zvcm1hdENvbG9ycygpXG4gIHZhciB2YWx1ZXMgPSBbXSxcbiAgICAgIGMgPSBbXSxcbiAgICAgIGkgPSAtMTtcbiAgdi5zcGxpdChfY29sb3JFeHApLmZvckVhY2goZnVuY3Rpb24gKHYpIHtcbiAgICB2YXIgYSA9IHYubWF0Y2goX251bVdpdGhVbml0RXhwKSB8fCBbXTtcbiAgICB2YWx1ZXMucHVzaC5hcHBseSh2YWx1ZXMsIGEpO1xuICAgIGMucHVzaChpICs9IGEubGVuZ3RoICsgMSk7XG4gIH0pO1xuICB2YWx1ZXMuYyA9IGM7XG4gIHJldHVybiB2YWx1ZXM7XG59LFxuICAgIF9mb3JtYXRDb2xvcnMgPSBmdW5jdGlvbiBfZm9ybWF0Q29sb3JzKHMsIHRvSFNMLCBvcmRlck1hdGNoRGF0YSkge1xuICB2YXIgcmVzdWx0ID0gXCJcIixcbiAgICAgIGNvbG9ycyA9IChzICsgcmVzdWx0KS5tYXRjaChfY29sb3JFeHApLFxuICAgICAgdHlwZSA9IHRvSFNMID8gXCJoc2xhKFwiIDogXCJyZ2JhKFwiLFxuICAgICAgaSA9IDAsXG4gICAgICBjLFxuICAgICAgc2hlbGwsXG4gICAgICBkLFxuICAgICAgbDtcblxuICBpZiAoIWNvbG9ycykge1xuICAgIHJldHVybiBzO1xuICB9XG5cbiAgY29sb3JzID0gY29sb3JzLm1hcChmdW5jdGlvbiAoY29sb3IpIHtcbiAgICByZXR1cm4gKGNvbG9yID0gc3BsaXRDb2xvcihjb2xvciwgdG9IU0wsIDEpKSAmJiB0eXBlICsgKHRvSFNMID8gY29sb3JbMF0gKyBcIixcIiArIGNvbG9yWzFdICsgXCIlLFwiICsgY29sb3JbMl0gKyBcIiUsXCIgKyBjb2xvclszXSA6IGNvbG9yLmpvaW4oXCIsXCIpKSArIFwiKVwiO1xuICB9KTtcblxuICBpZiAob3JkZXJNYXRjaERhdGEpIHtcbiAgICBkID0gX2NvbG9yT3JkZXJEYXRhKHMpO1xuICAgIGMgPSBvcmRlck1hdGNoRGF0YS5jO1xuXG4gICAgaWYgKGMuam9pbihyZXN1bHQpICE9PSBkLmMuam9pbihyZXN1bHQpKSB7XG4gICAgICBzaGVsbCA9IHMucmVwbGFjZShfY29sb3JFeHAsIFwiMVwiKS5zcGxpdChfbnVtV2l0aFVuaXRFeHApO1xuICAgICAgbCA9IHNoZWxsLmxlbmd0aCAtIDE7XG5cbiAgICAgIGZvciAoOyBpIDwgbDsgaSsrKSB7XG4gICAgICAgIHJlc3VsdCArPSBzaGVsbFtpXSArICh+Yy5pbmRleE9mKGkpID8gY29sb3JzLnNoaWZ0KCkgfHwgdHlwZSArIFwiMCwwLDAsMClcIiA6IChkLmxlbmd0aCA/IGQgOiBjb2xvcnMubGVuZ3RoID8gY29sb3JzIDogb3JkZXJNYXRjaERhdGEpLnNoaWZ0KCkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGlmICghc2hlbGwpIHtcbiAgICBzaGVsbCA9IHMuc3BsaXQoX2NvbG9yRXhwKTtcbiAgICBsID0gc2hlbGwubGVuZ3RoIC0gMTtcblxuICAgIGZvciAoOyBpIDwgbDsgaSsrKSB7XG4gICAgICByZXN1bHQgKz0gc2hlbGxbaV0gKyBjb2xvcnNbaV07XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHJlc3VsdCArIHNoZWxsW2xdO1xufSxcbiAgICBfY29sb3JFeHAgPSBmdW5jdGlvbiAoKSB7XG4gIHZhciBzID0gXCIoPzpcXFxcYig/Oig/OnJnYnxyZ2JhfGhzbHxoc2xhKVxcXFwoLis/XFxcXCkpfFxcXFxCIyg/OlswLTlhLWZdezMsNH0pezEsMn1cXFxcYlwiLFxuICAgICAgLy93ZSdsbCBkeW5hbWljYWxseSBidWlsZCB0aGlzIFJlZ3VsYXIgRXhwcmVzc2lvbiB0byBjb25zZXJ2ZSBmaWxlIHNpemUuIEFmdGVyIGJ1aWxkaW5nIGl0LCBpdCB3aWxsIGJlIGFibGUgdG8gZmluZCByZ2IoKSwgcmdiYSgpLCAjIChoZXhhZGVjaW1hbCksIGFuZCBuYW1lZCBjb2xvciB2YWx1ZXMgbGlrZSByZWQsIGJsdWUsIHB1cnBsZSwgZXRjLixcbiAgcDtcblxuICBmb3IgKHAgaW4gX2NvbG9yTG9va3VwKSB7XG4gICAgcyArPSBcInxcIiArIHAgKyBcIlxcXFxiXCI7XG4gIH1cblxuICByZXR1cm4gbmV3IFJlZ0V4cChzICsgXCIpXCIsIFwiZ2lcIik7XG59KCksXG4gICAgX2hzbEV4cCA9IC9oc2xbYV0/XFwoLyxcbiAgICBfY29sb3JTdHJpbmdGaWx0ZXIgPSBmdW5jdGlvbiBfY29sb3JTdHJpbmdGaWx0ZXIoYSkge1xuICB2YXIgY29tYmluZWQgPSBhLmpvaW4oXCIgXCIpLFxuICAgICAgdG9IU0w7XG4gIF9jb2xvckV4cC5sYXN0SW5kZXggPSAwO1xuXG4gIGlmIChfY29sb3JFeHAudGVzdChjb21iaW5lZCkpIHtcbiAgICB0b0hTTCA9IF9oc2xFeHAudGVzdChjb21iaW5lZCk7XG4gICAgYVsxXSA9IF9mb3JtYXRDb2xvcnMoYVsxXSwgdG9IU0wpO1xuICAgIGFbMF0gPSBfZm9ybWF0Q29sb3JzKGFbMF0sIHRvSFNMLCBfY29sb3JPcmRlckRhdGEoYVsxXSkpOyAvLyBtYWtlIHN1cmUgdGhlIG9yZGVyIG9mIG51bWJlcnMvY29sb3JzIG1hdGNoIHdpdGggdGhlIEVORCB2YWx1ZS5cblxuICAgIHJldHVybiB0cnVlO1xuICB9XG59LFxuXG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIFRJQ0tFUlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuX3RpY2tlckFjdGl2ZSxcbiAgICBfdGlja2VyID0gZnVuY3Rpb24gKCkge1xuICB2YXIgX2dldFRpbWUgPSBEYXRlLm5vdyxcbiAgICAgIF9sYWdUaHJlc2hvbGQgPSA1MDAsXG4gICAgICBfYWRqdXN0ZWRMYWcgPSAzMyxcbiAgICAgIF9zdGFydFRpbWUgPSBfZ2V0VGltZSgpLFxuICAgICAgX2xhc3RVcGRhdGUgPSBfc3RhcnRUaW1lLFxuICAgICAgX2dhcCA9IDEwMDAgLyAyNDAsXG4gICAgICBfbmV4dFRpbWUgPSBfZ2FwLFxuICAgICAgX2xpc3RlbmVycyA9IFtdLFxuICAgICAgX2lkLFxuICAgICAgX3JlcSxcbiAgICAgIF9yYWYsXG4gICAgICBfc2VsZixcbiAgICAgIF9kZWx0YSxcbiAgICAgIF9pLFxuICAgICAgX3RpY2sgPSBmdW5jdGlvbiBfdGljayh2KSB7XG4gICAgdmFyIGVsYXBzZWQgPSBfZ2V0VGltZSgpIC0gX2xhc3RVcGRhdGUsXG4gICAgICAgIG1hbnVhbCA9IHYgPT09IHRydWUsXG4gICAgICAgIG92ZXJsYXAsXG4gICAgICAgIGRpc3BhdGNoLFxuICAgICAgICB0aW1lLFxuICAgICAgICBmcmFtZTtcblxuICAgIChlbGFwc2VkID4gX2xhZ1RocmVzaG9sZCB8fCBlbGFwc2VkIDwgMCkgJiYgKF9zdGFydFRpbWUgKz0gZWxhcHNlZCAtIF9hZGp1c3RlZExhZyk7XG4gICAgX2xhc3RVcGRhdGUgKz0gZWxhcHNlZDtcbiAgICB0aW1lID0gX2xhc3RVcGRhdGUgLSBfc3RhcnRUaW1lO1xuICAgIG92ZXJsYXAgPSB0aW1lIC0gX25leHRUaW1lO1xuXG4gICAgaWYgKG92ZXJsYXAgPiAwIHx8IG1hbnVhbCkge1xuICAgICAgZnJhbWUgPSArK19zZWxmLmZyYW1lO1xuICAgICAgX2RlbHRhID0gdGltZSAtIF9zZWxmLnRpbWUgKiAxMDAwO1xuICAgICAgX3NlbGYudGltZSA9IHRpbWUgPSB0aW1lIC8gMTAwMDtcbiAgICAgIF9uZXh0VGltZSArPSBvdmVybGFwICsgKG92ZXJsYXAgPj0gX2dhcCA/IDAgOiBfZ2FwIC0gb3ZlcmxhcCk7XG4gICAgICBkaXNwYXRjaCA9IDE7XG4gICAgfVxuXG4gICAgbWFudWFsIHx8IChfaWQgPSBfcmVxKF90aWNrKSk7IC8vbWFrZSBzdXJlIHRoZSByZXF1ZXN0IGlzIG1hZGUgYmVmb3JlIHdlIGRpc3BhdGNoIHRoZSBcInRpY2tcIiBldmVudCBzbyB0aGF0IHRpbWluZyBpcyBtYWludGFpbmVkLiBPdGhlcndpc2UsIGlmIHByb2Nlc3NpbmcgdGhlIFwidGlja1wiIHJlcXVpcmVzIGEgYnVuY2ggb2YgdGltZSAobGlrZSAxNW1zKSBhbmQgd2UncmUgdXNpbmcgYSBzZXRUaW1lb3V0KCkgdGhhdCdzIGJhc2VkIG9uIDE2LjdtcywgaXQnZCB0ZWNobmljYWxseSB0YWtlIDMxLjdtcyBiZXR3ZWVuIGZyYW1lcyBvdGhlcndpc2UuXG5cbiAgICBpZiAoZGlzcGF0Y2gpIHtcbiAgICAgIGZvciAoX2kgPSAwOyBfaSA8IF9saXN0ZW5lcnMubGVuZ3RoOyBfaSsrKSB7XG4gICAgICAgIC8vIHVzZSBfaSBhbmQgY2hlY2sgX2xpc3RlbmVycy5sZW5ndGggaW5zdGVhZCBvZiBhIHZhcmlhYmxlIGJlY2F1c2UgYSBsaXN0ZW5lciBjb3VsZCBnZXQgcmVtb3ZlZCBkdXJpbmcgdGhlIGxvb3AsIGFuZCBpZiB0aGF0IGhhcHBlbnMgdG8gYW4gZWxlbWVudCBsZXNzIHRoYW4gdGhlIGN1cnJlbnQgaW5kZXgsIGl0J2QgdGhyb3cgdGhpbmdzIG9mZiBpbiB0aGUgbG9vcC5cbiAgICAgICAgX2xpc3RlbmVyc1tfaV0odGltZSwgX2RlbHRhLCBmcmFtZSwgdik7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIF9zZWxmID0ge1xuICAgIHRpbWU6IDAsXG4gICAgZnJhbWU6IDAsXG4gICAgdGljazogZnVuY3Rpb24gdGljaygpIHtcbiAgICAgIF90aWNrKHRydWUpO1xuICAgIH0sXG4gICAgZGVsdGFSYXRpbzogZnVuY3Rpb24gZGVsdGFSYXRpbyhmcHMpIHtcbiAgICAgIHJldHVybiBfZGVsdGEgLyAoMTAwMCAvIChmcHMgfHwgNjApKTtcbiAgICB9LFxuICAgIHdha2U6IGZ1bmN0aW9uIHdha2UoKSB7XG4gICAgICBpZiAoX2NvcmVSZWFkeSkge1xuICAgICAgICBpZiAoIV9jb3JlSW5pdHRlZCAmJiBfd2luZG93RXhpc3RzKCkpIHtcbiAgICAgICAgICBfd2luID0gX2NvcmVJbml0dGVkID0gd2luZG93O1xuICAgICAgICAgIF9kb2MgPSBfd2luLmRvY3VtZW50IHx8IHt9O1xuICAgICAgICAgIF9nbG9iYWxzLmdzYXAgPSBnc2FwO1xuICAgICAgICAgIChfd2luLmdzYXBWZXJzaW9ucyB8fCAoX3dpbi5nc2FwVmVyc2lvbnMgPSBbXSkpLnB1c2goZ3NhcC52ZXJzaW9uKTtcblxuICAgICAgICAgIF9pbnN0YWxsKF9pbnN0YWxsU2NvcGUgfHwgX3dpbi5HcmVlblNvY2tHbG9iYWxzIHx8ICFfd2luLmdzYXAgJiYgX3dpbiB8fCB7fSk7XG5cbiAgICAgICAgICBfcmVnaXN0ZXJQbHVnaW5RdWV1ZS5mb3JFYWNoKF9jcmVhdGVQbHVnaW4pO1xuICAgICAgICB9XG5cbiAgICAgICAgX3JhZiA9IHR5cGVvZiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUgIT09IFwidW5kZWZpbmVkXCIgJiYgcmVxdWVzdEFuaW1hdGlvbkZyYW1lO1xuICAgICAgICBfaWQgJiYgX3NlbGYuc2xlZXAoKTtcblxuICAgICAgICBfcmVxID0gX3JhZiB8fCBmdW5jdGlvbiAoZikge1xuICAgICAgICAgIHJldHVybiBzZXRUaW1lb3V0KGYsIF9uZXh0VGltZSAtIF9zZWxmLnRpbWUgKiAxMDAwICsgMSB8IDApO1xuICAgICAgICB9O1xuXG4gICAgICAgIF90aWNrZXJBY3RpdmUgPSAxO1xuXG4gICAgICAgIF90aWNrKDIpO1xuICAgICAgfVxuICAgIH0sXG4gICAgc2xlZXA6IGZ1bmN0aW9uIHNsZWVwKCkge1xuICAgICAgKF9yYWYgPyBjYW5jZWxBbmltYXRpb25GcmFtZSA6IGNsZWFyVGltZW91dCkoX2lkKTtcbiAgICAgIF90aWNrZXJBY3RpdmUgPSAwO1xuICAgICAgX3JlcSA9IF9lbXB0eUZ1bmM7XG4gICAgfSxcbiAgICBsYWdTbW9vdGhpbmc6IGZ1bmN0aW9uIGxhZ1Ntb290aGluZyh0aHJlc2hvbGQsIGFkanVzdGVkTGFnKSB7XG4gICAgICBfbGFnVGhyZXNob2xkID0gdGhyZXNob2xkIHx8IEluZmluaXR5OyAvLyB6ZXJvIHNob3VsZCBiZSBpbnRlcnByZXRlZCBhcyBiYXNpY2FsbHkgdW5saW1pdGVkXG5cbiAgICAgIF9hZGp1c3RlZExhZyA9IE1hdGgubWluKGFkanVzdGVkTGFnIHx8IDMzLCBfbGFnVGhyZXNob2xkKTtcbiAgICB9LFxuICAgIGZwczogZnVuY3Rpb24gZnBzKF9mcHMpIHtcbiAgICAgIF9nYXAgPSAxMDAwIC8gKF9mcHMgfHwgMjQwKTtcbiAgICAgIF9uZXh0VGltZSA9IF9zZWxmLnRpbWUgKiAxMDAwICsgX2dhcDtcbiAgICB9LFxuICAgIGFkZDogZnVuY3Rpb24gYWRkKGNhbGxiYWNrLCBvbmNlLCBwcmlvcml0aXplKSB7XG4gICAgICB2YXIgZnVuYyA9IG9uY2UgPyBmdW5jdGlvbiAodCwgZCwgZiwgdikge1xuICAgICAgICBjYWxsYmFjayh0LCBkLCBmLCB2KTtcblxuICAgICAgICBfc2VsZi5yZW1vdmUoZnVuYyk7XG4gICAgICB9IDogY2FsbGJhY2s7XG5cbiAgICAgIF9zZWxmLnJlbW92ZShjYWxsYmFjayk7XG5cbiAgICAgIF9saXN0ZW5lcnNbcHJpb3JpdGl6ZSA/IFwidW5zaGlmdFwiIDogXCJwdXNoXCJdKGZ1bmMpO1xuXG4gICAgICBfd2FrZSgpO1xuXG4gICAgICByZXR1cm4gZnVuYztcbiAgICB9LFxuICAgIHJlbW92ZTogZnVuY3Rpb24gcmVtb3ZlKGNhbGxiYWNrLCBpKSB7XG4gICAgICB+KGkgPSBfbGlzdGVuZXJzLmluZGV4T2YoY2FsbGJhY2spKSAmJiBfbGlzdGVuZXJzLnNwbGljZShpLCAxKSAmJiBfaSA+PSBpICYmIF9pLS07XG4gICAgfSxcbiAgICBfbGlzdGVuZXJzOiBfbGlzdGVuZXJzXG4gIH07XG4gIHJldHVybiBfc2VsZjtcbn0oKSxcbiAgICBfd2FrZSA9IGZ1bmN0aW9uIF93YWtlKCkge1xuICByZXR1cm4gIV90aWNrZXJBY3RpdmUgJiYgX3RpY2tlci53YWtlKCk7XG59LFxuICAgIC8vYWxzbyBlbnN1cmVzIHRoZSBjb3JlIGNsYXNzZXMgYXJlIGluaXRpYWxpemVkLlxuXG4vKlxuKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4qIEVBU0lOR1xuKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4qL1xuX2Vhc2VNYXAgPSB7fSxcbiAgICBfY3VzdG9tRWFzZUV4cCA9IC9eW1xcZC5cXC1NXVtcXGQuXFwtLFxcc10vLFxuICAgIF9xdW90ZXNFeHAgPSAvW1wiJ10vZyxcbiAgICBfcGFyc2VPYmplY3RJblN0cmluZyA9IGZ1bmN0aW9uIF9wYXJzZU9iamVjdEluU3RyaW5nKHZhbHVlKSB7XG4gIC8vdGFrZXMgYSBzdHJpbmcgbGlrZSBcInt3aWdnbGVzOjEwLCB0eXBlOmFudGljaXBhdGV9KVwiIGFuZCB0dXJucyBpdCBpbnRvIGEgcmVhbCBvYmplY3QuIE5vdGljZSBpdCBlbmRzIGluIFwiKVwiIGFuZCBpbmNsdWRlcyB0aGUge30gd3JhcHBlcnMuIFRoaXMgaXMgYmVjYXVzZSB3ZSBvbmx5IHVzZSB0aGlzIGZ1bmN0aW9uIGZvciBwYXJzaW5nIGVhc2UgY29uZmlncyBhbmQgcHJpb3JpdGl6ZWQgb3B0aW1pemF0aW9uIHJhdGhlciB0aGFuIHJldXNhYmlsaXR5LlxuICB2YXIgb2JqID0ge30sXG4gICAgICBzcGxpdCA9IHZhbHVlLnN1YnN0cigxLCB2YWx1ZS5sZW5ndGggLSAzKS5zcGxpdChcIjpcIiksXG4gICAgICBrZXkgPSBzcGxpdFswXSxcbiAgICAgIGkgPSAxLFxuICAgICAgbCA9IHNwbGl0Lmxlbmd0aCxcbiAgICAgIGluZGV4LFxuICAgICAgdmFsLFxuICAgICAgcGFyc2VkVmFsO1xuXG4gIGZvciAoOyBpIDwgbDsgaSsrKSB7XG4gICAgdmFsID0gc3BsaXRbaV07XG4gICAgaW5kZXggPSBpICE9PSBsIC0gMSA/IHZhbC5sYXN0SW5kZXhPZihcIixcIikgOiB2YWwubGVuZ3RoO1xuICAgIHBhcnNlZFZhbCA9IHZhbC5zdWJzdHIoMCwgaW5kZXgpO1xuICAgIG9ialtrZXldID0gaXNOYU4ocGFyc2VkVmFsKSA/IHBhcnNlZFZhbC5yZXBsYWNlKF9xdW90ZXNFeHAsIFwiXCIpLnRyaW0oKSA6ICtwYXJzZWRWYWw7XG4gICAga2V5ID0gdmFsLnN1YnN0cihpbmRleCArIDEpLnRyaW0oKTtcbiAgfVxuXG4gIHJldHVybiBvYmo7XG59LFxuICAgIF92YWx1ZUluUGFyZW50aGVzZXMgPSBmdW5jdGlvbiBfdmFsdWVJblBhcmVudGhlc2VzKHZhbHVlKSB7XG4gIHZhciBvcGVuID0gdmFsdWUuaW5kZXhPZihcIihcIikgKyAxLFxuICAgICAgY2xvc2UgPSB2YWx1ZS5pbmRleE9mKFwiKVwiKSxcbiAgICAgIG5lc3RlZCA9IHZhbHVlLmluZGV4T2YoXCIoXCIsIG9wZW4pO1xuICByZXR1cm4gdmFsdWUuc3Vic3RyaW5nKG9wZW4sIH5uZXN0ZWQgJiYgbmVzdGVkIDwgY2xvc2UgPyB2YWx1ZS5pbmRleE9mKFwiKVwiLCBjbG9zZSArIDEpIDogY2xvc2UpO1xufSxcbiAgICBfY29uZmlnRWFzZUZyb21TdHJpbmcgPSBmdW5jdGlvbiBfY29uZmlnRWFzZUZyb21TdHJpbmcobmFtZSkge1xuICAvL25hbWUgY2FuIGJlIGEgc3RyaW5nIGxpa2UgXCJlbGFzdGljLm91dCgxLDAuNSlcIiwgYW5kIHBhc3MgaW4gX2Vhc2VNYXAgYXMgb2JqIGFuZCBpdCdsbCBwYXJzZSBpdCBvdXQgYW5kIGNhbGwgdGhlIGFjdHVhbCBmdW5jdGlvbiBsaWtlIF9lYXNlTWFwLkVsYXN0aWMuZWFzZU91dC5jb25maWcoMSwwLjUpLiBJdCB3aWxsIGFsc28gcGFyc2UgY3VzdG9tIGVhc2Ugc3RyaW5ncyBhcyBsb25nIGFzIEN1c3RvbUVhc2UgaXMgbG9hZGVkIGFuZCByZWdpc3RlcmVkIChpbnRlcm5hbGx5IGFzIF9lYXNlTWFwLl9DRSkuXG4gIHZhciBzcGxpdCA9IChuYW1lICsgXCJcIikuc3BsaXQoXCIoXCIpLFxuICAgICAgZWFzZSA9IF9lYXNlTWFwW3NwbGl0WzBdXTtcbiAgcmV0dXJuIGVhc2UgJiYgc3BsaXQubGVuZ3RoID4gMSAmJiBlYXNlLmNvbmZpZyA/IGVhc2UuY29uZmlnLmFwcGx5KG51bGwsIH5uYW1lLmluZGV4T2YoXCJ7XCIpID8gW19wYXJzZU9iamVjdEluU3RyaW5nKHNwbGl0WzFdKV0gOiBfdmFsdWVJblBhcmVudGhlc2VzKG5hbWUpLnNwbGl0KFwiLFwiKS5tYXAoX251bWVyaWNJZlBvc3NpYmxlKSkgOiBfZWFzZU1hcC5fQ0UgJiYgX2N1c3RvbUVhc2VFeHAudGVzdChuYW1lKSA/IF9lYXNlTWFwLl9DRShcIlwiLCBuYW1lKSA6IGVhc2U7XG59LFxuICAgIF9pbnZlcnRFYXNlID0gZnVuY3Rpb24gX2ludmVydEVhc2UoZWFzZSkge1xuICByZXR1cm4gZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gMSAtIGVhc2UoMSAtIHApO1xuICB9O1xufSxcbiAgICBfcGFyc2VFYXNlID0gZnVuY3Rpb24gX3BhcnNlRWFzZShlYXNlLCBkZWZhdWx0RWFzZSkge1xuICByZXR1cm4gIWVhc2UgPyBkZWZhdWx0RWFzZSA6IChfaXNGdW5jdGlvbihlYXNlKSA/IGVhc2UgOiBfZWFzZU1hcFtlYXNlXSB8fCBfY29uZmlnRWFzZUZyb21TdHJpbmcoZWFzZSkpIHx8IGRlZmF1bHRFYXNlO1xufSxcbiAgICBfaW5zZXJ0RWFzZSA9IGZ1bmN0aW9uIF9pbnNlcnRFYXNlKG5hbWVzLCBlYXNlSW4sIGVhc2VPdXQsIGVhc2VJbk91dCkge1xuICBpZiAoZWFzZU91dCA9PT0gdm9pZCAwKSB7XG4gICAgZWFzZU91dCA9IGZ1bmN0aW9uIGVhc2VPdXQocCkge1xuICAgICAgcmV0dXJuIDEgLSBlYXNlSW4oMSAtIHApO1xuICAgIH07XG4gIH1cblxuICBpZiAoZWFzZUluT3V0ID09PSB2b2lkIDApIHtcbiAgICBlYXNlSW5PdXQgPSBmdW5jdGlvbiBlYXNlSW5PdXQocCkge1xuICAgICAgcmV0dXJuIHAgPCAuNSA/IGVhc2VJbihwICogMikgLyAyIDogMSAtIGVhc2VJbigoMSAtIHApICogMikgLyAyO1xuICAgIH07XG4gIH1cblxuICB2YXIgZWFzZSA9IHtcbiAgICBlYXNlSW46IGVhc2VJbixcbiAgICBlYXNlT3V0OiBlYXNlT3V0LFxuICAgIGVhc2VJbk91dDogZWFzZUluT3V0XG4gIH0sXG4gICAgICBsb3dlcmNhc2VOYW1lO1xuXG4gIF9mb3JFYWNoTmFtZShuYW1lcywgZnVuY3Rpb24gKG5hbWUpIHtcbiAgICBfZWFzZU1hcFtuYW1lXSA9IF9nbG9iYWxzW25hbWVdID0gZWFzZTtcbiAgICBfZWFzZU1hcFtsb3dlcmNhc2VOYW1lID0gbmFtZS50b0xvd2VyQ2FzZSgpXSA9IGVhc2VPdXQ7XG5cbiAgICBmb3IgKHZhciBwIGluIGVhc2UpIHtcbiAgICAgIF9lYXNlTWFwW2xvd2VyY2FzZU5hbWUgKyAocCA9PT0gXCJlYXNlSW5cIiA/IFwiLmluXCIgOiBwID09PSBcImVhc2VPdXRcIiA/IFwiLm91dFwiIDogXCIuaW5PdXRcIildID0gX2Vhc2VNYXBbbmFtZSArIFwiLlwiICsgcF0gPSBlYXNlW3BdO1xuICAgIH1cbiAgfSk7XG5cbiAgcmV0dXJuIGVhc2U7XG59LFxuICAgIF9lYXNlSW5PdXRGcm9tT3V0ID0gZnVuY3Rpb24gX2Vhc2VJbk91dEZyb21PdXQoZWFzZU91dCkge1xuICByZXR1cm4gZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gcCA8IC41ID8gKDEgLSBlYXNlT3V0KDEgLSBwICogMikpIC8gMiA6IC41ICsgZWFzZU91dCgocCAtIC41KSAqIDIpIC8gMjtcbiAgfTtcbn0sXG4gICAgX2NvbmZpZ0VsYXN0aWMgPSBmdW5jdGlvbiBfY29uZmlnRWxhc3RpYyh0eXBlLCBhbXBsaXR1ZGUsIHBlcmlvZCkge1xuICB2YXIgcDEgPSBhbXBsaXR1ZGUgPj0gMSA/IGFtcGxpdHVkZSA6IDEsXG4gICAgICAvL25vdGU6IGlmIGFtcGxpdHVkZSBpcyA8IDEsIHdlIHNpbXBseSBhZGp1c3QgdGhlIHBlcmlvZCBmb3IgYSBtb3JlIG5hdHVyYWwgZmVlbC4gT3RoZXJ3aXNlIHRoZSBtYXRoIGRvZXNuJ3Qgd29yayByaWdodCBhbmQgdGhlIGN1cnZlIHN0YXJ0cyBhdCAxLlxuICBwMiA9IChwZXJpb2QgfHwgKHR5cGUgPyAuMyA6IC40NSkpIC8gKGFtcGxpdHVkZSA8IDEgPyBhbXBsaXR1ZGUgOiAxKSxcbiAgICAgIHAzID0gcDIgLyBfMlBJICogKE1hdGguYXNpbigxIC8gcDEpIHx8IDApLFxuICAgICAgZWFzZU91dCA9IGZ1bmN0aW9uIGVhc2VPdXQocCkge1xuICAgIHJldHVybiBwID09PSAxID8gMSA6IHAxICogTWF0aC5wb3coMiwgLTEwICogcCkgKiBfc2luKChwIC0gcDMpICogcDIpICsgMTtcbiAgfSxcbiAgICAgIGVhc2UgPSB0eXBlID09PSBcIm91dFwiID8gZWFzZU91dCA6IHR5cGUgPT09IFwiaW5cIiA/IGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBlYXNlT3V0KDEgLSBwKTtcbiAgfSA6IF9lYXNlSW5PdXRGcm9tT3V0KGVhc2VPdXQpO1xuXG4gIHAyID0gXzJQSSAvIHAyOyAvL3ByZWNhbGN1bGF0ZSB0byBvcHRpbWl6ZVxuXG4gIGVhc2UuY29uZmlnID0gZnVuY3Rpb24gKGFtcGxpdHVkZSwgcGVyaW9kKSB7XG4gICAgcmV0dXJuIF9jb25maWdFbGFzdGljKHR5cGUsIGFtcGxpdHVkZSwgcGVyaW9kKTtcbiAgfTtcblxuICByZXR1cm4gZWFzZTtcbn0sXG4gICAgX2NvbmZpZ0JhY2sgPSBmdW5jdGlvbiBfY29uZmlnQmFjayh0eXBlLCBvdmVyc2hvb3QpIHtcbiAgaWYgKG92ZXJzaG9vdCA9PT0gdm9pZCAwKSB7XG4gICAgb3ZlcnNob290ID0gMS43MDE1ODtcbiAgfVxuXG4gIHZhciBlYXNlT3V0ID0gZnVuY3Rpb24gZWFzZU91dChwKSB7XG4gICAgcmV0dXJuIHAgPyAtLXAgKiBwICogKChvdmVyc2hvb3QgKyAxKSAqIHAgKyBvdmVyc2hvb3QpICsgMSA6IDA7XG4gIH0sXG4gICAgICBlYXNlID0gdHlwZSA9PT0gXCJvdXRcIiA/IGVhc2VPdXQgOiB0eXBlID09PSBcImluXCIgPyBmdW5jdGlvbiAocCkge1xuICAgIHJldHVybiAxIC0gZWFzZU91dCgxIC0gcCk7XG4gIH0gOiBfZWFzZUluT3V0RnJvbU91dChlYXNlT3V0KTtcblxuICBlYXNlLmNvbmZpZyA9IGZ1bmN0aW9uIChvdmVyc2hvb3QpIHtcbiAgICByZXR1cm4gX2NvbmZpZ0JhY2sodHlwZSwgb3ZlcnNob290KTtcbiAgfTtcblxuICByZXR1cm4gZWFzZTtcbn07IC8vIGEgY2hlYXBlciAoa2IgYW5kIGNwdSkgYnV0IG1vcmUgbWlsZCB3YXkgdG8gZ2V0IGEgcGFyYW1ldGVyaXplZCB3ZWlnaHRlZCBlYXNlIGJ5IGZlZWRpbmcgaW4gYSB2YWx1ZSBiZXR3ZWVuIC0xIChlYXNlSW4pIGFuZCAxIChlYXNlT3V0KSB3aGVyZSAwIGlzIGxpbmVhci5cbi8vIF93ZWlnaHRlZEVhc2UgPSByYXRpbyA9PiB7XG4vLyBcdGxldCB5ID0gMC41ICsgcmF0aW8gLyAyO1xuLy8gXHRyZXR1cm4gcCA9PiAoMiAqICgxIC0gcCkgKiBwICogeSArIHAgKiBwKTtcbi8vIH0sXG4vLyBhIHN0cm9uZ2VyIChidXQgbW9yZSBleHBlbnNpdmUga2IvY3B1KSBwYXJhbWV0ZXJpemVkIHdlaWdodGVkIGVhc2UgdGhhdCBsZXRzIHlvdSBmZWVkIGluIGEgdmFsdWUgYmV0d2VlbiAtMSAoZWFzZUluKSBhbmQgMSAoZWFzZU91dCkgd2hlcmUgMCBpcyBsaW5lYXIuXG4vLyBfd2VpZ2h0ZWRFYXNlU3Ryb25nID0gcmF0aW8gPT4ge1xuLy8gXHRyYXRpbyA9IC41ICsgcmF0aW8gLyAyO1xuLy8gXHRsZXQgbyA9IDEgLyAzICogKHJhdGlvIDwgLjUgPyByYXRpbyA6IDEgLSByYXRpbyksXG4vLyBcdFx0YiA9IHJhdGlvIC0gbyxcbi8vIFx0XHRjID0gcmF0aW8gKyBvO1xuLy8gXHRyZXR1cm4gcCA9PiBwID09PSAxID8gcCA6IDMgKiBiICogKDEgLSBwKSAqICgxIC0gcCkgKiBwICsgMyAqIGMgKiAoMSAtIHApICogcCAqIHAgKyBwICogcCAqIHA7XG4vLyB9O1xuXG5cbl9mb3JFYWNoTmFtZShcIkxpbmVhcixRdWFkLEN1YmljLFF1YXJ0LFF1aW50LFN0cm9uZ1wiLCBmdW5jdGlvbiAobmFtZSwgaSkge1xuICB2YXIgcG93ZXIgPSBpIDwgNSA/IGkgKyAxIDogaTtcblxuICBfaW5zZXJ0RWFzZShuYW1lICsgXCIsUG93ZXJcIiArIChwb3dlciAtIDEpLCBpID8gZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gTWF0aC5wb3cocCwgcG93ZXIpO1xuICB9IDogZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gcDtcbiAgfSwgZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gMSAtIE1hdGgucG93KDEgLSBwLCBwb3dlcik7XG4gIH0sIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHAgPCAuNSA/IE1hdGgucG93KHAgKiAyLCBwb3dlcikgLyAyIDogMSAtIE1hdGgucG93KCgxIC0gcCkgKiAyLCBwb3dlcikgLyAyO1xuICB9KTtcbn0pO1xuXG5fZWFzZU1hcC5MaW5lYXIuZWFzZU5vbmUgPSBfZWFzZU1hcC5ub25lID0gX2Vhc2VNYXAuTGluZWFyLmVhc2VJbjtcblxuX2luc2VydEVhc2UoXCJFbGFzdGljXCIsIF9jb25maWdFbGFzdGljKFwiaW5cIiksIF9jb25maWdFbGFzdGljKFwib3V0XCIpLCBfY29uZmlnRWxhc3RpYygpKTtcblxuKGZ1bmN0aW9uIChuLCBjKSB7XG4gIHZhciBuMSA9IDEgLyBjLFxuICAgICAgbjIgPSAyICogbjEsXG4gICAgICBuMyA9IDIuNSAqIG4xLFxuICAgICAgZWFzZU91dCA9IGZ1bmN0aW9uIGVhc2VPdXQocCkge1xuICAgIHJldHVybiBwIDwgbjEgPyBuICogcCAqIHAgOiBwIDwgbjIgPyBuICogTWF0aC5wb3cocCAtIDEuNSAvIGMsIDIpICsgLjc1IDogcCA8IG4zID8gbiAqIChwIC09IDIuMjUgLyBjKSAqIHAgKyAuOTM3NSA6IG4gKiBNYXRoLnBvdyhwIC0gMi42MjUgLyBjLCAyKSArIC45ODQzNzU7XG4gIH07XG5cbiAgX2luc2VydEVhc2UoXCJCb3VuY2VcIiwgZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gMSAtIGVhc2VPdXQoMSAtIHApO1xuICB9LCBlYXNlT3V0KTtcbn0pKDcuNTYyNSwgMi43NSk7XG5cbl9pbnNlcnRFYXNlKFwiRXhwb1wiLCBmdW5jdGlvbiAocCkge1xuICByZXR1cm4gTWF0aC5wb3coMiwgMTAgKiAocCAtIDEpKSAqIHAgKyBwICogcCAqIHAgKiBwICogcCAqIHAgKiAoMSAtIHApO1xufSk7IC8vIHByZXZpb3VzbHkgMiAqKiAoMTAgKiAocCAtIDEpKSBidXQgdGhhdCBkb2Vzbid0IGVuZCB1cCB3aXRoIHRoZSB2YWx1ZSBxdWl0ZSBhdCB0aGUgcmlnaHQgc3BvdCBzbyB3ZSBkbyBhIGJsZW5kZWQgZWFzZSB0byBlbnN1cmUgaXQgbGFuZHMgd2hlcmUgaXQgc2hvdWxkIHBlcmZlY3RseS5cblxuXG5faW5zZXJ0RWFzZShcIkNpcmNcIiwgZnVuY3Rpb24gKHApIHtcbiAgcmV0dXJuIC0oX3NxcnQoMSAtIHAgKiBwKSAtIDEpO1xufSk7XG5cbl9pbnNlcnRFYXNlKFwiU2luZVwiLCBmdW5jdGlvbiAocCkge1xuICByZXR1cm4gcCA9PT0gMSA/IDEgOiAtX2NvcyhwICogX0hBTEZfUEkpICsgMTtcbn0pO1xuXG5faW5zZXJ0RWFzZShcIkJhY2tcIiwgX2NvbmZpZ0JhY2soXCJpblwiKSwgX2NvbmZpZ0JhY2soXCJvdXRcIiksIF9jb25maWdCYWNrKCkpO1xuXG5fZWFzZU1hcC5TdGVwcGVkRWFzZSA9IF9lYXNlTWFwLnN0ZXBzID0gX2dsb2JhbHMuU3RlcHBlZEVhc2UgPSB7XG4gIGNvbmZpZzogZnVuY3Rpb24gY29uZmlnKHN0ZXBzLCBpbW1lZGlhdGVTdGFydCkge1xuICAgIGlmIChzdGVwcyA9PT0gdm9pZCAwKSB7XG4gICAgICBzdGVwcyA9IDE7XG4gICAgfVxuXG4gICAgdmFyIHAxID0gMSAvIHN0ZXBzLFxuICAgICAgICBwMiA9IHN0ZXBzICsgKGltbWVkaWF0ZVN0YXJ0ID8gMCA6IDEpLFxuICAgICAgICBwMyA9IGltbWVkaWF0ZVN0YXJ0ID8gMSA6IDAsXG4gICAgICAgIG1heCA9IDEgLSBfdGlueU51bTtcbiAgICByZXR1cm4gZnVuY3Rpb24gKHApIHtcbiAgICAgIHJldHVybiAoKHAyICogX2NsYW1wKDAsIG1heCwgcCkgfCAwKSArIHAzKSAqIHAxO1xuICAgIH07XG4gIH1cbn07XG5fZGVmYXVsdHMuZWFzZSA9IF9lYXNlTWFwW1wicXVhZC5vdXRcIl07XG5cbl9mb3JFYWNoTmFtZShcIm9uQ29tcGxldGUsb25VcGRhdGUsb25TdGFydCxvblJlcGVhdCxvblJldmVyc2VDb21wbGV0ZSxvbkludGVycnVwdFwiLCBmdW5jdGlvbiAobmFtZSkge1xuICByZXR1cm4gX2NhbGxiYWNrTmFtZXMgKz0gbmFtZSArIFwiLFwiICsgbmFtZSArIFwiUGFyYW1zLFwiO1xufSk7XG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIENBQ0hFXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cblxuZXhwb3J0IHZhciBHU0NhY2hlID0gZnVuY3Rpb24gR1NDYWNoZSh0YXJnZXQsIGhhcm5lc3MpIHtcbiAgdGhpcy5pZCA9IF9nc0lEKys7XG4gIHRhcmdldC5fZ3NhcCA9IHRoaXM7XG4gIHRoaXMudGFyZ2V0ID0gdGFyZ2V0O1xuICB0aGlzLmhhcm5lc3MgPSBoYXJuZXNzO1xuICB0aGlzLmdldCA9IGhhcm5lc3MgPyBoYXJuZXNzLmdldCA6IF9nZXRQcm9wZXJ0eTtcbiAgdGhpcy5zZXQgPSBoYXJuZXNzID8gaGFybmVzcy5nZXRTZXR0ZXIgOiBfZ2V0U2V0dGVyO1xufTtcbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogQU5JTUFUSU9OXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cbmV4cG9ydCB2YXIgQW5pbWF0aW9uID0gLyojX19QVVJFX18qL2Z1bmN0aW9uICgpIHtcbiAgZnVuY3Rpb24gQW5pbWF0aW9uKHZhcnMpIHtcbiAgICB0aGlzLnZhcnMgPSB2YXJzO1xuICAgIHRoaXMuX2RlbGF5ID0gK3ZhcnMuZGVsYXkgfHwgMDtcblxuICAgIGlmICh0aGlzLl9yZXBlYXQgPSB2YXJzLnJlcGVhdCA9PT0gSW5maW5pdHkgPyAtMiA6IHZhcnMucmVwZWF0IHx8IDApIHtcbiAgICAgIC8vIFRPRE86IHJlcGVhdDogSW5maW5pdHkgb24gYSB0aW1lbGluZSdzIGNoaWxkcmVuIG11c3QgZmxhZyB0aGF0IHRpbWVsaW5lIGludGVybmFsbHkgYW5kIGFmZmVjdCBpdHMgdG90YWxEdXJhdGlvbiwgb3RoZXJ3aXNlIGl0J2xsIHN0b3AgaW4gdGhlIG5lZ2F0aXZlIGRpcmVjdGlvbiB3aGVuIHJlYWNoaW5nIHRoZSBzdGFydC5cbiAgICAgIHRoaXMuX3JEZWxheSA9IHZhcnMucmVwZWF0RGVsYXkgfHwgMDtcbiAgICAgIHRoaXMuX3lveW8gPSAhIXZhcnMueW95byB8fCAhIXZhcnMueW95b0Vhc2U7XG4gICAgfVxuXG4gICAgdGhpcy5fdHMgPSAxO1xuXG4gICAgX3NldER1cmF0aW9uKHRoaXMsICt2YXJzLmR1cmF0aW9uLCAxLCAxKTtcblxuICAgIHRoaXMuZGF0YSA9IHZhcnMuZGF0YTtcblxuICAgIGlmIChfY29udGV4dCkge1xuICAgICAgdGhpcy5fY3R4ID0gX2NvbnRleHQ7XG5cbiAgICAgIF9jb250ZXh0LmRhdGEucHVzaCh0aGlzKTtcbiAgICB9XG5cbiAgICBfdGlja2VyQWN0aXZlIHx8IF90aWNrZXIud2FrZSgpO1xuICB9XG5cbiAgdmFyIF9wcm90byA9IEFuaW1hdGlvbi5wcm90b3R5cGU7XG5cbiAgX3Byb3RvLmRlbGF5ID0gZnVuY3Rpb24gZGVsYXkodmFsdWUpIHtcbiAgICBpZiAodmFsdWUgfHwgdmFsdWUgPT09IDApIHtcbiAgICAgIHRoaXMucGFyZW50ICYmIHRoaXMucGFyZW50LnNtb290aENoaWxkVGltaW5nICYmIHRoaXMuc3RhcnRUaW1lKHRoaXMuX3N0YXJ0ICsgdmFsdWUgLSB0aGlzLl9kZWxheSk7XG4gICAgICB0aGlzLl9kZWxheSA9IHZhbHVlO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX2RlbGF5O1xuICB9O1xuXG4gIF9wcm90by5kdXJhdGlvbiA9IGZ1bmN0aW9uIGR1cmF0aW9uKHZhbHVlKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsRHVyYXRpb24odGhpcy5fcmVwZWF0ID4gMCA/IHZhbHVlICsgKHZhbHVlICsgdGhpcy5fckRlbGF5KSAqIHRoaXMuX3JlcGVhdCA6IHZhbHVlKSA6IHRoaXMudG90YWxEdXJhdGlvbigpICYmIHRoaXMuX2R1cjtcbiAgfTtcblxuICBfcHJvdG8udG90YWxEdXJhdGlvbiA9IGZ1bmN0aW9uIHRvdGFsRHVyYXRpb24odmFsdWUpIHtcbiAgICBpZiAoIWFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiB0aGlzLl90RHVyO1xuICAgIH1cblxuICAgIHRoaXMuX2RpcnR5ID0gMDtcbiAgICByZXR1cm4gX3NldER1cmF0aW9uKHRoaXMsIHRoaXMuX3JlcGVhdCA8IDAgPyB2YWx1ZSA6ICh2YWx1ZSAtIHRoaXMuX3JlcGVhdCAqIHRoaXMuX3JEZWxheSkgLyAodGhpcy5fcmVwZWF0ICsgMSkpO1xuICB9O1xuXG4gIF9wcm90by50b3RhbFRpbWUgPSBmdW5jdGlvbiB0b3RhbFRpbWUoX3RvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBfd2FrZSgpO1xuXG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fdFRpbWU7XG4gICAgfVxuXG4gICAgdmFyIHBhcmVudCA9IHRoaXMuX2RwO1xuXG4gICAgaWYgKHBhcmVudCAmJiBwYXJlbnQuc21vb3RoQ2hpbGRUaW1pbmcgJiYgdGhpcy5fdHMpIHtcbiAgICAgIF9hbGlnblBsYXloZWFkKHRoaXMsIF90b3RhbFRpbWUpO1xuXG4gICAgICAhcGFyZW50Ll9kcCB8fCBwYXJlbnQucGFyZW50IHx8IF9wb3N0QWRkQ2hlY2tzKHBhcmVudCwgdGhpcyk7IC8vIGVkZ2UgY2FzZTogaWYgdGhpcyBpcyBhIGNoaWxkIG9mIGEgdGltZWxpbmUgdGhhdCBhbHJlYWR5IGNvbXBsZXRlZCwgZm9yIGV4YW1wbGUsIHdlIG11c3QgcmUtYWN0aXZhdGUgdGhlIHBhcmVudC5cbiAgICAgIC8vaW4gY2FzZSBhbnkgb2YgdGhlIGFuY2VzdG9yIHRpbWVsaW5lcyBoYWQgY29tcGxldGVkIGJ1dCBzaG91bGQgbm93IGJlIGVuYWJsZWQsIHdlIHNob3VsZCByZXNldCB0aGVpciB0b3RhbFRpbWUoKSB3aGljaCB3aWxsIGFsc28gZW5zdXJlIHRoYXQgdGhleSdyZSBsaW5lZCB1cCBwcm9wZXJseSBhbmQgZW5hYmxlZC4gU2tpcCBmb3IgYW5pbWF0aW9ucyB0aGF0IGFyZSBvbiB0aGUgcm9vdCAod2FzdGVmdWwpLiBFeGFtcGxlOiBhIFRpbWVsaW5lTGl0ZS5leHBvcnRSb290KCkgaXMgcGVyZm9ybWVkIHdoZW4gdGhlcmUncyBhIHBhdXNlZCB0d2VlbiBvbiB0aGUgcm9vdCwgdGhlIGV4cG9ydCB3aWxsIG5vdCBjb21wbGV0ZSB1bnRpbCB0aGF0IHR3ZWVuIGlzIHVucGF1c2VkLCBidXQgaW1hZ2luZSBhIGNoaWxkIGdldHMgcmVzdGFydGVkIGxhdGVyLCBhZnRlciBhbGwgW3VucGF1c2VkXSB0d2VlbnMgaGF2ZSBjb21wbGV0ZWQuIFRoZSBzdGFydCBvZiB0aGF0IGNoaWxkIHdvdWxkIGdldCBwdXNoZWQgb3V0LCBidXQgb25lIG9mIHRoZSBhbmNlc3RvcnMgbWF5IGhhdmUgY29tcGxldGVkLlxuXG4gICAgICB3aGlsZSAocGFyZW50ICYmIHBhcmVudC5wYXJlbnQpIHtcbiAgICAgICAgaWYgKHBhcmVudC5wYXJlbnQuX3RpbWUgIT09IHBhcmVudC5fc3RhcnQgKyAocGFyZW50Ll90cyA+PSAwID8gcGFyZW50Ll90VGltZSAvIHBhcmVudC5fdHMgOiAocGFyZW50LnRvdGFsRHVyYXRpb24oKSAtIHBhcmVudC5fdFRpbWUpIC8gLXBhcmVudC5fdHMpKSB7XG4gICAgICAgICAgcGFyZW50LnRvdGFsVGltZShwYXJlbnQuX3RUaW1lLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHBhcmVudCA9IHBhcmVudC5wYXJlbnQ7XG4gICAgICB9XG5cbiAgICAgIGlmICghdGhpcy5wYXJlbnQgJiYgdGhpcy5fZHAuYXV0b1JlbW92ZUNoaWxkcmVuICYmICh0aGlzLl90cyA+IDAgJiYgX3RvdGFsVGltZSA8IHRoaXMuX3REdXIgfHwgdGhpcy5fdHMgPCAwICYmIF90b3RhbFRpbWUgPiAwIHx8ICF0aGlzLl90RHVyICYmICFfdG90YWxUaW1lKSkge1xuICAgICAgICAvL2lmIHRoZSBhbmltYXRpb24gZG9lc24ndCBoYXZlIGEgcGFyZW50LCBwdXQgaXQgYmFjayBpbnRvIGl0cyBsYXN0IHBhcmVudCAocmVjb3JkZWQgYXMgX2RwIGZvciBleGFjdGx5IGNhc2VzIGxpa2UgdGhpcykuIExpbWl0IHRvIHBhcmVudHMgd2l0aCBhdXRvUmVtb3ZlQ2hpbGRyZW4gKGxpa2UgZ2xvYmFsVGltZWxpbmUpIHNvIHRoYXQgaWYgdGhlIHVzZXIgbWFudWFsbHkgcmVtb3ZlcyBhbiBhbmltYXRpb24gZnJvbSBhIHRpbWVsaW5lIGFuZCB0aGVuIGFsdGVycyBpdHMgcGxheWhlYWQsIGl0IGRvZXNuJ3QgZ2V0IGFkZGVkIGJhY2sgaW4uXG4gICAgICAgIF9hZGRUb1RpbWVsaW5lKHRoaXMuX2RwLCB0aGlzLCB0aGlzLl9zdGFydCAtIHRoaXMuX2RlbGF5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5fdFRpbWUgIT09IF90b3RhbFRpbWUgfHwgIXRoaXMuX2R1ciAmJiAhc3VwcHJlc3NFdmVudHMgfHwgdGhpcy5faW5pdHRlZCAmJiBNYXRoLmFicyh0aGlzLl96VGltZSkgPT09IF90aW55TnVtIHx8ICF0aGlzLl9pbml0dGVkICYmIHRoaXMuX2R1ciAmJiBfdG90YWxUaW1lIHx8ICFfdG90YWxUaW1lICYmICF0aGlzLl9pbml0dGVkICYmICh0aGlzLmFkZCB8fCB0aGlzLl9wdExvb2t1cCkpIHtcbiAgICAgIC8vIGNoZWNrIGZvciBfcHRMb29rdXAgb24gYSBUd2VlbiBpbnN0YW5jZSB0byBlbnN1cmUgaXQgaGFzIGFjdHVhbGx5IGZpbmlzaGVkIGJlaW5nIGluc3RhbnRpYXRlZCwgb3RoZXJ3aXNlIGlmIHRoaXMucmV2ZXJzZSgpIGdldHMgY2FsbGVkIGluIHRoZSBBbmltYXRpb24gY29uc3RydWN0b3IsIGl0IGNvdWxkIHRyaWdnZXIgYSByZW5kZXIoKSBoZXJlIGV2ZW4gdGhvdWdoIHRoZSBfdGFyZ2V0cyB3ZXJlbid0IHBvcHVsYXRlZCwgdGh1cyB3aGVuIF9pbml0KCkgaXMgY2FsbGVkIHRoZXJlIHdvbid0IGJlIGFueSBQcm9wVHdlZW5zIChpdCdsbCBhY3QgbGlrZSB0aGUgdHdlZW4gaXMgbm9uLWZ1bmN0aW9uYWwpXG4gICAgICB0aGlzLl90cyB8fCAodGhpcy5fcFRpbWUgPSBfdG90YWxUaW1lKTsgLy8gb3RoZXJ3aXNlLCBpZiBhbiBhbmltYXRpb24gaXMgcGF1c2VkLCB0aGVuIHRoZSBwbGF5aGVhZCBpcyBtb3ZlZCBiYWNrIHRvIHplcm8sIHRoZW4gcmVzdW1lZCwgaXQnZCByZXZlcnQgYmFjayB0byB0aGUgb3JpZ2luYWwgdGltZSBhdCB0aGUgcGF1c2VcbiAgICAgIC8vaWYgKCF0aGlzLl9sb2NrKSB7IC8vIGF2b2lkIGVuZGxlc3MgcmVjdXJzaW9uIChub3Qgc3VyZSB3ZSBuZWVkIHRoaXMgeWV0IG9yIGlmIGl0J3Mgd29ydGggdGhlIHBlcmZvcm1hbmNlIGhpdClcbiAgICAgIC8vICAgdGhpcy5fbG9jayA9IDE7XG5cbiAgICAgIF9sYXp5U2FmZVJlbmRlcih0aGlzLCBfdG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cyk7IC8vICAgdGhpcy5fbG9jayA9IDA7XG4gICAgICAvL31cblxuICAgIH1cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90by50aW1lID0gZnVuY3Rpb24gdGltZSh2YWx1ZSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICByZXR1cm4gYXJndW1lbnRzLmxlbmd0aCA/IHRoaXMudG90YWxUaW1lKE1hdGgubWluKHRoaXMudG90YWxEdXJhdGlvbigpLCB2YWx1ZSArIF9lbGFwc2VkQ3ljbGVEdXJhdGlvbih0aGlzKSkgJSAodGhpcy5fZHVyICsgdGhpcy5fckRlbGF5KSB8fCAodmFsdWUgPyB0aGlzLl9kdXIgOiAwKSwgc3VwcHJlc3NFdmVudHMpIDogdGhpcy5fdGltZTsgLy8gbm90ZTogaWYgdGhlIG1vZHVsdXMgcmVzdWx0cyBpbiAwLCB0aGUgcGxheWhlYWQgY291bGQgYmUgZXhhY3RseSBhdCB0aGUgZW5kIG9yIHRoZSBiZWdpbm5pbmcsIGFuZCB3ZSBhbHdheXMgZGVmZXIgdG8gdGhlIEVORCB3aXRoIGEgbm9uLXplcm8gdmFsdWUsIG90aGVyd2lzZSBpZiB5b3Ugc2V0IHRoZSB0aW1lKCkgdG8gdGhlIHZlcnkgZW5kIChkdXJhdGlvbigpKSwgaXQgd291bGQgcmVuZGVyIGF0IHRoZSBTVEFSVCFcbiAgfTtcblxuICBfcHJvdG8udG90YWxQcm9ncmVzcyA9IGZ1bmN0aW9uIHRvdGFsUHJvZ3Jlc3ModmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZSh0aGlzLnRvdGFsRHVyYXRpb24oKSAqIHZhbHVlLCBzdXBwcmVzc0V2ZW50cykgOiB0aGlzLnRvdGFsRHVyYXRpb24oKSA/IE1hdGgubWluKDEsIHRoaXMuX3RUaW1lIC8gdGhpcy5fdER1cikgOiB0aGlzLnJhd1RpbWUoKSA+PSAwICYmIHRoaXMuX2luaXR0ZWQgPyAxIDogMDtcbiAgfTtcblxuICBfcHJvdG8ucHJvZ3Jlc3MgPSBmdW5jdGlvbiBwcm9ncmVzcyh2YWx1ZSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICByZXR1cm4gYXJndW1lbnRzLmxlbmd0aCA/IHRoaXMudG90YWxUaW1lKHRoaXMuZHVyYXRpb24oKSAqICh0aGlzLl95b3lvICYmICEodGhpcy5pdGVyYXRpb24oKSAmIDEpID8gMSAtIHZhbHVlIDogdmFsdWUpICsgX2VsYXBzZWRDeWNsZUR1cmF0aW9uKHRoaXMpLCBzdXBwcmVzc0V2ZW50cykgOiB0aGlzLmR1cmF0aW9uKCkgPyBNYXRoLm1pbigxLCB0aGlzLl90aW1lIC8gdGhpcy5fZHVyKSA6IHRoaXMucmF3VGltZSgpID4gMCA/IDEgOiAwO1xuICB9O1xuXG4gIF9wcm90by5pdGVyYXRpb24gPSBmdW5jdGlvbiBpdGVyYXRpb24odmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgdmFyIGN5Y2xlRHVyYXRpb24gPSB0aGlzLmR1cmF0aW9uKCkgKyB0aGlzLl9yRGVsYXk7XG5cbiAgICByZXR1cm4gYXJndW1lbnRzLmxlbmd0aCA/IHRoaXMudG90YWxUaW1lKHRoaXMuX3RpbWUgKyAodmFsdWUgLSAxKSAqIGN5Y2xlRHVyYXRpb24sIHN1cHByZXNzRXZlbnRzKSA6IHRoaXMuX3JlcGVhdCA/IF9hbmltYXRpb25DeWNsZSh0aGlzLl90VGltZSwgY3ljbGVEdXJhdGlvbikgKyAxIDogMTtcbiAgfSAvLyBwb3RlbnRpYWwgZnV0dXJlIGFkZGl0aW9uOlxuICAvLyBpc1BsYXlpbmdCYWNrd2FyZHMoKSB7XG4gIC8vIFx0bGV0IGFuaW1hdGlvbiA9IHRoaXMsXG4gIC8vIFx0XHRvcmllbnRhdGlvbiA9IDE7IC8vIDEgPSBmb3J3YXJkLCAtMSA9IGJhY2t3YXJkXG4gIC8vIFx0d2hpbGUgKGFuaW1hdGlvbikge1xuICAvLyBcdFx0b3JpZW50YXRpb24gKj0gYW5pbWF0aW9uLnJldmVyc2VkKCkgfHwgKGFuaW1hdGlvbi5yZXBlYXQoKSAmJiAhKGFuaW1hdGlvbi5pdGVyYXRpb24oKSAmIDEpKSA/IC0xIDogMTtcbiAgLy8gXHRcdGFuaW1hdGlvbiA9IGFuaW1hdGlvbi5wYXJlbnQ7XG4gIC8vIFx0fVxuICAvLyBcdHJldHVybiBvcmllbnRhdGlvbiA8IDA7XG4gIC8vIH1cbiAgO1xuXG4gIF9wcm90by50aW1lU2NhbGUgPSBmdW5jdGlvbiB0aW1lU2NhbGUodmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fcnRzID09PSAtX3RpbnlOdW0gPyAwIDogdGhpcy5fcnRzOyAvLyByZWNvcmRlZCB0aW1lU2NhbGUuIFNwZWNpYWwgY2FzZTogaWYgc29tZW9uZSBjYWxscyByZXZlcnNlKCkgb24gYW4gYW5pbWF0aW9uIHdpdGggdGltZVNjYWxlIG9mIDAsIHdlIGFzc2lnbiBpdCAtX3RpbnlOdW0gdG8gcmVtZW1iZXIgaXQncyByZXZlcnNlZC5cbiAgICB9XG5cbiAgICBpZiAodGhpcy5fcnRzID09PSB2YWx1ZSkge1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgdmFyIHRUaW1lID0gdGhpcy5wYXJlbnQgJiYgdGhpcy5fdHMgPyBfcGFyZW50VG9DaGlsZFRvdGFsVGltZSh0aGlzLnBhcmVudC5fdGltZSwgdGhpcykgOiB0aGlzLl90VGltZSxcbiAgICAgICAgLy8gbWFrZSBzdXJlIHRvIGRvIHRoZSBwYXJlbnRUb0NoaWxkVG90YWxUaW1lKCkgQkVGT1JFIHNldHRpbmcgdGhlIG5ldyBfdHMgYmVjYXVzZSB0aGUgb2xkIG9uZSBtdXN0IGJlIHVzZWQgaW4gdGhhdCBjYWxjdWxhdGlvbi5cbiAgICB3YXNSZXZlcnNlZCA9IHRoaXMuX3J0cyA8IDA7IC8vIGZ1dHVyZSBhZGRpdGlvbj8gVXAgc2lkZTogZmFzdCBhbmQgbWluaW1hbCBmaWxlIHNpemUuIERvd24gc2lkZTogb25seSB3b3JrcyBvbiB0aGlzIGFuaW1hdGlvbjsgaWYgYSB0aW1lbGluZSBpcyByZXZlcnNlZCwgZm9yIGV4YW1wbGUsIGl0cyBjaGlsZHJlbnMnIG9uUmV2ZXJzZSB3b3VsZG4ndCBnZXQgY2FsbGVkLlxuICAgIC8vKCt2YWx1ZSA8IDAgJiYgdGhpcy5fcnRzID49IDApICYmIF9jYWxsYmFjayh0aGlzLCBcIm9uUmV2ZXJzZVwiLCB0cnVlKTtcbiAgICAvLyBwcmlvcml0aXplIHJlbmRlcmluZyB3aGVyZSB0aGUgcGFyZW50J3MgcGxheWhlYWQgbGluZXMgdXAgaW5zdGVhZCBvZiB0aGlzLl90VGltZSBiZWNhdXNlIHRoZXJlIGNvdWxkIGJlIGEgdHdlZW4gdGhhdCdzIGFuaW1hdGluZyBhbm90aGVyIHR3ZWVuJ3MgdGltZVNjYWxlIGluIHRoZSBzYW1lIHJlbmRlcmluZyBsb29wIChzYW1lIHBhcmVudCksIHRodXMgaWYgdGhlIHRpbWVTY2FsZSB0d2VlbiByZW5kZXJzIGZpcnN0LCBpdCB3b3VsZCBhbHRlciBfc3RhcnQgQkVGT1JFIF90VGltZSB3YXMgc2V0IG9uIHRoYXQgdGljayAoaW4gdGhlIHJlbmRlcmluZyBsb29wKSwgZWZmZWN0aXZlbHkgZnJlZXppbmcgaXQgdW50aWwgdGhlIHRpbWVTY2FsZSB0d2VlbiBmaW5pc2hlcy5cblxuICAgIHRoaXMuX3J0cyA9ICt2YWx1ZSB8fCAwO1xuICAgIHRoaXMuX3RzID0gdGhpcy5fcHMgfHwgdmFsdWUgPT09IC1fdGlueU51bSA/IDAgOiB0aGlzLl9ydHM7IC8vIF90cyBpcyB0aGUgZnVuY3Rpb25hbCB0aW1lU2NhbGUgd2hpY2ggd291bGQgYmUgMCBpZiB0aGUgYW5pbWF0aW9uIGlzIHBhdXNlZC5cblxuICAgIHZhciB0RHVyID0gdGhpcy50b3RhbER1cmF0aW9uKCk7XG4gICAgaWYgKHdhc1JldmVyc2VkICE9PSB0aGlzLl9ydHMgPCAwIHx8IHRUaW1lID4gMCAmJiB0VGltZSA8IHREdXIpIHRoaXMudG90YWxUaW1lKF9jbGFtcCgtTWF0aC5hYnModGhpcy5fZGVsYXkpLCB0RHVyLCB0VGltZSksIHN1cHByZXNzRXZlbnRzICE9PSBmYWxzZSk7XG5cbiAgICBfc2V0RW5kKHRoaXMpOyAvLyBpZiBwYXJlbnQuc21vb3RoQ2hpbGRUaW1pbmcgd2FzIGZhbHNlLCB0aGUgZW5kIHRpbWUgZGlkbid0IGdldCB1cGRhdGVkIGluIHRoZSBfYWxpZ25QbGF5aGVhZCgpIG1ldGhvZCwgc28gZG8gaXQgaGVyZS5cblxuXG4gICAgcmV0dXJuIF9yZWNhY2hlQW5jZXN0b3JzKHRoaXMpO1xuICB9O1xuXG4gIF9wcm90by5wYXVzZWQgPSBmdW5jdGlvbiBwYXVzZWQodmFsdWUpIHtcbiAgICBpZiAoIWFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiB0aGlzLl9wcztcbiAgICB9IC8vIHBvc3NpYmxlIGZ1dHVyZSBhZGRpdGlvbiAtIGlmIGFuIGFuaW1hdGlvbiBpcyByZW1vdmVkIGZyb20gaXRzIHBhcmVudCBhbmQgdGhlbiAucmVzdGFydCgpIG9yIC5wbGF5KCkgb3IgLnJlc3VtZSgpIGlzIGNhbGxlZCwgcGVyaGFwcyB3ZSBzaG91bGQgZm9yY2UgaXQgYmFjayBpbnRvIHRoZSBnbG9iYWxUaW1lbGluZSBidXQgYmUgY2FyZWZ1bCBiZWNhdXNlIHdoYXQgaWYgaXQncyBhbHJlYWR5IGF0IGl0cyBlbmQ/IFdlIGRvbid0IHdhbnQgaXQgdG8ganVzdCBwZXJzaXN0IGZvcmV2ZXIgYW5kIG5vdCBnZXQgcmVsZWFzZWQgZm9yIEdDLlxuICAgIC8vICF0aGlzLnBhcmVudCAmJiAhdmFsdWUgJiYgdGhpcy5fdFRpbWUgPCB0aGlzLl90RHVyICYmIHRoaXMgIT09IF9nbG9iYWxUaW1lbGluZSAmJiBfZ2xvYmFsVGltZWxpbmUuYWRkKHRoaXMpO1xuXG5cbiAgICBpZiAodGhpcy5fcHMgIT09IHZhbHVlKSB7XG4gICAgICB0aGlzLl9wcyA9IHZhbHVlO1xuXG4gICAgICBpZiAodmFsdWUpIHtcbiAgICAgICAgdGhpcy5fcFRpbWUgPSB0aGlzLl90VGltZSB8fCBNYXRoLm1heCgtdGhpcy5fZGVsYXksIHRoaXMucmF3VGltZSgpKTsgLy8gaWYgdGhlIHBhdXNlIG9jY3VycyBkdXJpbmcgdGhlIGRlbGF5IHBoYXNlLCBtYWtlIHN1cmUgdGhhdCdzIGZhY3RvcmVkIGluIHdoZW4gcmVzdW1pbmcuXG5cbiAgICAgICAgdGhpcy5fdHMgPSB0aGlzLl9hY3QgPSAwOyAvLyBfdHMgaXMgdGhlIGZ1bmN0aW9uYWwgdGltZVNjYWxlLCBzbyBhIHBhdXNlZCB0d2VlbiB3b3VsZCBlZmZlY3RpdmVseSBoYXZlIGEgdGltZVNjYWxlIG9mIDAuIFdlIHJlY29yZCB0aGUgXCJyZWFsXCIgdGltZVNjYWxlIGFzIF9ydHMgKHJlY29yZGVkIHRpbWUgc2NhbGUpXG4gICAgICB9IGVsc2Uge1xuICAgICAgICBfd2FrZSgpO1xuXG4gICAgICAgIHRoaXMuX3RzID0gdGhpcy5fcnRzOyAvL29ubHkgZGVmZXIgdG8gX3BUaW1lIChwYXVzZVRpbWUpIGlmIHRUaW1lIGlzIHplcm8uIFJlbWVtYmVyLCBzb21lb25lIGNvdWxkIHBhdXNlKCkgYW4gYW5pbWF0aW9uLCB0aGVuIHNjcnViIHRoZSBwbGF5aGVhZCBhbmQgcmVzdW1lKCkuIElmIHRoZSBwYXJlbnQgZG9lc24ndCBoYXZlIHNtb290aENoaWxkVGltaW5nLCB3ZSByZW5kZXIgYXQgdGhlIHJhd1RpbWUoKSBiZWNhdXNlIHRoZSBzdGFydFRpbWUgd29uJ3QgZ2V0IHVwZGF0ZWQuXG4gICAgICAgIC8vIEF0IHByb2dyZXNzPT09MSwgbnVkZ2UgX3RUaW1lIHNvIHRoZSByZXN1bWUgcmVuZGVyIHJ1bnMgKGF1dG9SZW1vdmVDaGlsZHJlbiAvIHByb2dyZXNzKDEpLnBhdXNlKCkucGxheSgpKS4gRG9uJ3Qgc3VwcHJlc3MgaWYgYSBuZXZlci1yZW5kZXJlZCB6ZXJvLWR1cmF0aW9uIGNoaWxkIChlLmcuIGRlbGF5ZWRDYWxsKDApIHNjaGVkdWxlZCB3aGlsZSBpZGxlKSBzaXRzIG9uIHRoZSBwbGF5aGVhZCBcdTIwMTQgc3VwcHJlc3Mgd291bGQgY29tcGxldGUgaXQgc2lsZW50bHkgYW5kIGl0IHdvdWxkIG5ldmVyIGZpcmUuXG5cbiAgICAgICAgdmFyIHRUaW1lID0gdGhpcy5wYXJlbnQgJiYgIXRoaXMucGFyZW50LnNtb290aENoaWxkVGltaW5nID8gdGhpcy5yYXdUaW1lKCkgOiB0aGlzLl90VGltZSB8fCB0aGlzLl9wVGltZSxcbiAgICAgICAgICAgIHN1cHByZXNzID0gdGhpcy5wcm9ncmVzcygpID09PSAxICYmIE1hdGguYWJzKHRoaXMuX3pUaW1lKSAhPT0gX3RpbnlOdW0sXG4gICAgICAgICAgICBjaGlsZDtcblxuICAgICAgICBpZiAoc3VwcHJlc3MpIHtcbiAgICAgICAgICB0aGlzLl90VGltZSAtPSBfdGlueU51bTtcbiAgICAgICAgICBjaGlsZCA9IHRoaXMuX2ZpcnN0O1xuXG4gICAgICAgICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICAgICAgICBpZiAoIWNoaWxkLl9kdXIgJiYgY2hpbGQuX3pUaW1lIDwgMCAmJiBjaGlsZC5fdHMgJiYgY2hpbGQuX3N0YXJ0IDw9IHRUaW1lICsgX3RpbnlOdW0pIHtcbiAgICAgICAgICAgICAgc3VwcHJlc3MgPSBmYWxzZTtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy50b3RhbFRpbWUodFRpbWUsIHN1cHByZXNzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8uc3RhcnRUaW1lID0gZnVuY3Rpb24gc3RhcnRUaW1lKHZhbHVlKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuX3N0YXJ0ID0gX3JvdW5kUHJlY2lzZSh2YWx1ZSk7XG4gICAgICB2YXIgcGFyZW50ID0gdGhpcy5wYXJlbnQgfHwgdGhpcy5fZHA7XG4gICAgICBwYXJlbnQgJiYgKHBhcmVudC5fc29ydCB8fCAhdGhpcy5wYXJlbnQpICYmIF9hZGRUb1RpbWVsaW5lKHBhcmVudCwgdGhpcywgdGhpcy5fc3RhcnQgLSB0aGlzLl9kZWxheSk7XG4gICAgICByZXR1cm4gdGhpcztcbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcy5fc3RhcnQ7XG4gIH07XG5cbiAgX3Byb3RvLmVuZFRpbWUgPSBmdW5jdGlvbiBlbmRUaW1lKGluY2x1ZGVSZXBlYXRzKSB7XG4gICAgcmV0dXJuIHRoaXMuX3N0YXJ0ICsgKF9pc05vdEZhbHNlKGluY2x1ZGVSZXBlYXRzKSA/IHRoaXMudG90YWxEdXJhdGlvbigpIDogdGhpcy5kdXJhdGlvbigpKSAvIE1hdGguYWJzKHRoaXMuX3RzIHx8IDEpO1xuICB9O1xuXG4gIF9wcm90by5yYXdUaW1lID0gZnVuY3Rpb24gcmF3VGltZSh3cmFwUmVwZWF0cykge1xuICAgIHZhciBwYXJlbnQgPSB0aGlzLnBhcmVudCB8fCB0aGlzLl9kcDsgLy8gX2RwID0gZGV0YWNoZWQgcGFyZW50XG5cbiAgICByZXR1cm4gIXBhcmVudCA/IHRoaXMuX3RUaW1lIDogd3JhcFJlcGVhdHMgJiYgKCF0aGlzLl90cyB8fCB0aGlzLl9yZXBlYXQgJiYgdGhpcy5fdGltZSAmJiB0aGlzLnRvdGFsUHJvZ3Jlc3MoKSA8IDEpID8gdGhpcy5fdFRpbWUgJSAodGhpcy5fZHVyICsgdGhpcy5fckRlbGF5KSA6ICF0aGlzLl90cyA/IHRoaXMuX3RUaW1lIDogX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUocGFyZW50LnJhd1RpbWUod3JhcFJlcGVhdHMpLCB0aGlzKTtcbiAgfTtcblxuICBfcHJvdG8ucmV2ZXJ0ID0gZnVuY3Rpb24gcmV2ZXJ0KGNvbmZpZykge1xuICAgIGlmIChjb25maWcgPT09IHZvaWQgMCkge1xuICAgICAgY29uZmlnID0gX3JldmVydENvbmZpZztcbiAgICB9XG5cbiAgICB2YXIgcHJldklzUmV2ZXJ0aW5nID0gX3JldmVydGluZztcbiAgICBfcmV2ZXJ0aW5nID0gY29uZmlnO1xuXG4gICAgaWYgKF9pc1JldmVydFdvcnRoeSh0aGlzKSkge1xuICAgICAgdGhpcy50aW1lbGluZSAmJiB0aGlzLnRpbWVsaW5lLnJldmVydChjb25maWcpO1xuICAgICAgdGhpcy50b3RhbFRpbWUoLTAuMDEsIGNvbmZpZy5zdXBwcmVzc0V2ZW50cyk7XG4gICAgfVxuXG4gICAgdGhpcy5kYXRhICE9PSBcIm5lc3RlZFwiICYmIGNvbmZpZy5raWxsICE9PSBmYWxzZSAmJiB0aGlzLmtpbGwoKTtcbiAgICBfcmV2ZXJ0aW5nID0gcHJldklzUmV2ZXJ0aW5nO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90by5nbG9iYWxUaW1lID0gZnVuY3Rpb24gZ2xvYmFsVGltZShyYXdUaW1lKSB7XG4gICAgdmFyIGFuaW1hdGlvbiA9IHRoaXMsXG4gICAgICAgIHRpbWUgPSBhcmd1bWVudHMubGVuZ3RoID8gcmF3VGltZSA6IGFuaW1hdGlvbi5yYXdUaW1lKCk7XG5cbiAgICB3aGlsZSAoYW5pbWF0aW9uKSB7XG4gICAgICB0aW1lID0gYW5pbWF0aW9uLl9zdGFydCArIHRpbWUgLyAoTWF0aC5hYnMoYW5pbWF0aW9uLl90cykgfHwgMSk7XG4gICAgICBhbmltYXRpb24gPSBhbmltYXRpb24uX2RwO1xuICAgIH1cblxuICAgIHJldHVybiAhdGhpcy5wYXJlbnQgJiYgdGhpcy5fc2F0ID8gdGhpcy5fc2F0Lmdsb2JhbFRpbWUocmF3VGltZSkgOiB0aW1lOyAvLyB0aGUgX3N0YXJ0QXQgdHdlZW5zIGZvciAuZnJvbVRvKCkgYW5kIC5mcm9tKCkgdGhhdCBoYXZlIGltbWVkaWF0ZVJlbmRlciBzaG91bGQgYWx3YXlzIGJlIEZJUlNUIGluIHRoZSB0aW1lbGluZSAoaW1wb3J0YW50IGZvciBjb250ZXh0LnJldmVydCgpKS4gXCJfc2F0XCIgc3RhbmRzIGZvciBfc3RhcnRBdFR3ZWVuLCByZWZlcnJpbmcgdG8gdGhlIHBhcmVudCB0d2VlbiB0aGF0IGNyZWF0ZWQgdGhlIF9zdGFydEF0LiBXZSBtdXN0IGRpc2Nlcm4gaWYgdGhhdCB0d2VlbiBoYWQgaW1tZWRpYXRlUmVuZGVyIHNvIHRoYXQgd2UgY2FuIGtub3cgd2hldGhlciBvciBub3QgdG8gcHJpb3JpdGl6ZSBpdCBpbiByZXZlcnQoKS5cbiAgfTtcblxuICBfcHJvdG8ucmVwZWF0ID0gZnVuY3Rpb24gcmVwZWF0KHZhbHVlKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuX3JlcGVhdCA9IHZhbHVlID09PSBJbmZpbml0eSA/IC0yIDogdmFsdWU7XG4gICAgICByZXR1cm4gX29uVXBkYXRlVG90YWxEdXJhdGlvbih0aGlzKTtcbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcy5fcmVwZWF0ID09PSAtMiA/IEluZmluaXR5IDogdGhpcy5fcmVwZWF0O1xuICB9O1xuXG4gIF9wcm90by5yZXBlYXREZWxheSA9IGZ1bmN0aW9uIHJlcGVhdERlbGF5KHZhbHVlKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHZhciB0aW1lID0gdGhpcy5fdGltZTtcbiAgICAgIHRoaXMuX3JEZWxheSA9IHZhbHVlO1xuXG4gICAgICBfb25VcGRhdGVUb3RhbER1cmF0aW9uKHRoaXMpO1xuXG4gICAgICByZXR1cm4gdGltZSA/IHRoaXMudGltZSh0aW1lKSA6IHRoaXM7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3JEZWxheTtcbiAgfTtcblxuICBfcHJvdG8ueW95byA9IGZ1bmN0aW9uIHlveW8odmFsdWUpIHtcbiAgICBpZiAoYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgdGhpcy5feW95byA9IHZhbHVlO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3lveW87XG4gIH07XG5cbiAgX3Byb3RvLnNlZWsgPSBmdW5jdGlvbiBzZWVrKHBvc2l0aW9uLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIHJldHVybiB0aGlzLnRvdGFsVGltZShfcGFyc2VQb3NpdGlvbih0aGlzLCBwb3NpdGlvbiksIF9pc05vdEZhbHNlKHN1cHByZXNzRXZlbnRzKSk7XG4gIH07XG5cbiAgX3Byb3RvLnJlc3RhcnQgPSBmdW5jdGlvbiByZXN0YXJ0KGluY2x1ZGVEZWxheSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICB0aGlzLnBsYXkoKS50b3RhbFRpbWUoaW5jbHVkZURlbGF5ID8gLXRoaXMuX2RlbGF5IDogMCwgX2lzTm90RmFsc2Uoc3VwcHJlc3NFdmVudHMpKTtcbiAgICB0aGlzLl9kdXIgfHwgKHRoaXMuX3pUaW1lID0gLV90aW55TnVtKTsgLy8gZW5zdXJlcyBvbkNvbXBsZXRlIGZpcmVzIG9uIGEgemVyby1kdXJhdGlvbiBhbmltYXRpb24gdGhhdCBnZXRzIHJlc3RhcnRlZC5cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90by5wbGF5ID0gZnVuY3Rpb24gcGxheShmcm9tLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGZyb20gIT0gbnVsbCAmJiB0aGlzLnNlZWsoZnJvbSwgc3VwcHJlc3NFdmVudHMpO1xuICAgIHJldHVybiB0aGlzLnJldmVyc2VkKGZhbHNlKS5wYXVzZWQoZmFsc2UpO1xuICB9O1xuXG4gIF9wcm90by5yZXZlcnNlID0gZnVuY3Rpb24gcmV2ZXJzZShmcm9tLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGZyb20gIT0gbnVsbCAmJiB0aGlzLnNlZWsoZnJvbSB8fCB0aGlzLnRvdGFsRHVyYXRpb24oKSwgc3VwcHJlc3NFdmVudHMpO1xuICAgIHJldHVybiB0aGlzLnJldmVyc2VkKHRydWUpLnBhdXNlZChmYWxzZSk7XG4gIH07XG5cbiAgX3Byb3RvLnBhdXNlID0gZnVuY3Rpb24gcGF1c2UoYXRUaW1lLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGF0VGltZSAhPSBudWxsICYmIHRoaXMuc2VlayhhdFRpbWUsIHN1cHByZXNzRXZlbnRzKTtcbiAgICByZXR1cm4gdGhpcy5wYXVzZWQodHJ1ZSk7XG4gIH07XG5cbiAgX3Byb3RvLnJlc3VtZSA9IGZ1bmN0aW9uIHJlc3VtZSgpIHtcbiAgICByZXR1cm4gdGhpcy5wYXVzZWQoZmFsc2UpO1xuICB9O1xuXG4gIF9wcm90by5yZXZlcnNlZCA9IGZ1bmN0aW9uIHJldmVyc2VkKHZhbHVlKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgICEhdmFsdWUgIT09IHRoaXMucmV2ZXJzZWQoKSAmJiB0aGlzLnRpbWVTY2FsZSgtdGhpcy5fcnRzIHx8ICh2YWx1ZSA/IC1fdGlueU51bSA6IDApKTsgLy8gaW4gY2FzZSB0aW1lU2NhbGUgaXMgemVybywgcmV2ZXJzaW5nIHdvdWxkIGhhdmUgbm8gZWZmZWN0IHNvIHdlIHVzZSBfdGlueU51bS5cblxuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3J0cyA8IDA7XG4gIH07XG5cbiAgX3Byb3RvLmludmFsaWRhdGUgPSBmdW5jdGlvbiBpbnZhbGlkYXRlKCkge1xuICAgIHRoaXMuX2luaXR0ZWQgPSB0aGlzLl9hY3QgPSAwO1xuICAgIHRoaXMuX3pUaW1lID0gLV90aW55TnVtO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90by5pc0FjdGl2ZSA9IGZ1bmN0aW9uIGlzQWN0aXZlKCkge1xuICAgIHZhciBwYXJlbnQgPSB0aGlzLnBhcmVudCB8fCB0aGlzLl9kcCxcbiAgICAgICAgc3RhcnQgPSB0aGlzLl9zdGFydCxcbiAgICAgICAgcmF3VGltZTtcbiAgICByZXR1cm4gISEoIXBhcmVudCB8fCB0aGlzLl90cyAmJiB0aGlzLl9pbml0dGVkICYmIHBhcmVudC5pc0FjdGl2ZSgpICYmIChyYXdUaW1lID0gcGFyZW50LnJhd1RpbWUodHJ1ZSkpID49IHN0YXJ0ICYmIHJhd1RpbWUgPCB0aGlzLmVuZFRpbWUodHJ1ZSkgLSBfdGlueU51bSk7XG4gIH07XG5cbiAgX3Byb3RvLmV2ZW50Q2FsbGJhY2sgPSBmdW5jdGlvbiBldmVudENhbGxiYWNrKHR5cGUsIGNhbGxiYWNrLCBwYXJhbXMpIHtcbiAgICB2YXIgdmFycyA9IHRoaXMudmFycztcblxuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoID4gMSkge1xuICAgICAgaWYgKCFjYWxsYmFjaykge1xuICAgICAgICBkZWxldGUgdmFyc1t0eXBlXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZhcnNbdHlwZV0gPSBjYWxsYmFjaztcbiAgICAgICAgcGFyYW1zICYmICh2YXJzW3R5cGUgKyBcIlBhcmFtc1wiXSA9IHBhcmFtcyk7XG4gICAgICAgIHR5cGUgPT09IFwib25VcGRhdGVcIiAmJiAodGhpcy5fb25VcGRhdGUgPSBjYWxsYmFjayk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB2YXJzW3R5cGVdO1xuICB9O1xuXG4gIF9wcm90by50aGVuID0gZnVuY3Rpb24gdGhlbihvbkZ1bGZpbGxlZCkge1xuICAgIHZhciBzZWxmID0gdGhpcyxcbiAgICAgICAgcHJldlByb20gPSBzZWxmLl9wcm9tO1xuICAgIHJldHVybiBuZXcgUHJvbWlzZShmdW5jdGlvbiAocmVzb2x2ZSkge1xuICAgICAgdmFyIGYgPSBfaXNGdW5jdGlvbihvbkZ1bGZpbGxlZCkgPyBvbkZ1bGZpbGxlZCA6IF9wYXNzVGhyb3VnaCxcbiAgICAgICAgICBfcmVzb2x2ZSA9IGZ1bmN0aW9uIF9yZXNvbHZlKCkge1xuICAgICAgICB2YXIgX3RoZW4gPSBzZWxmLnRoZW47XG4gICAgICAgIHNlbGYudGhlbiA9IG51bGw7IC8vIHRlbXBvcmFyaWx5IG51bGwgdGhlIHRoZW4oKSBtZXRob2QgdG8gYXZvaWQgYW4gaW5maW5pdGUgbG9vcCAoc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9ncmVlbnNvY2svR1NBUC9pc3N1ZXMvMzIyKVxuXG4gICAgICAgIHByZXZQcm9tICYmIHByZXZQcm9tKCk7XG4gICAgICAgIF9pc0Z1bmN0aW9uKGYpICYmIChmID0gZihzZWxmKSkgJiYgKGYudGhlbiB8fCBmID09PSBzZWxmKSAmJiAoc2VsZi50aGVuID0gX3RoZW4pO1xuICAgICAgICByZXNvbHZlKGYpO1xuICAgICAgICBzZWxmLnRoZW4gPSBfdGhlbjtcbiAgICAgIH07XG5cbiAgICAgIGlmIChzZWxmLl9pbml0dGVkICYmIHNlbGYudG90YWxQcm9ncmVzcygpID09PSAxICYmIHNlbGYuX3RzID49IDAgfHwgIXNlbGYuX3RUaW1lICYmIHNlbGYuX3RzIDwgMCkge1xuICAgICAgICBfcmVzb2x2ZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5fcHJvbSA9IF9yZXNvbHZlO1xuICAgICAgfVxuICAgIH0pO1xuICB9O1xuXG4gIF9wcm90by5raWxsID0gZnVuY3Rpb24ga2lsbCgpIHtcbiAgICBfaW50ZXJydXB0KHRoaXMpO1xuICB9O1xuXG4gIHJldHVybiBBbmltYXRpb247XG59KCk7XG5cbl9zZXREZWZhdWx0cyhBbmltYXRpb24ucHJvdG90eXBlLCB7XG4gIF90aW1lOiAwLFxuICBfc3RhcnQ6IDAsXG4gIF9lbmQ6IDAsXG4gIF90VGltZTogMCxcbiAgX3REdXI6IDAsXG4gIF9kaXJ0eTogMCxcbiAgX3JlcGVhdDogMCxcbiAgX3lveW86IGZhbHNlLFxuICBwYXJlbnQ6IG51bGwsXG4gIF9pbml0dGVkOiBmYWxzZSxcbiAgX3JEZWxheTogMCxcbiAgX3RzOiAxLFxuICBfZHA6IDAsXG4gIHJhdGlvOiAwLFxuICBfelRpbWU6IC1fdGlueU51bSxcbiAgX3Byb206IDAsXG4gIF9wczogZmFsc2UsXG4gIF9ydHM6IDFcbn0pO1xuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIFRJTUVMSU5FXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKi9cblxuXG5leHBvcnQgdmFyIFRpbWVsaW5lID0gLyojX19QVVJFX18qL2Z1bmN0aW9uIChfQW5pbWF0aW9uKSB7XG4gIF9pbmhlcml0c0xvb3NlKFRpbWVsaW5lLCBfQW5pbWF0aW9uKTtcblxuICBmdW5jdGlvbiBUaW1lbGluZSh2YXJzLCBwb3NpdGlvbikge1xuICAgIHZhciBfdGhpcztcblxuICAgIGlmICh2YXJzID09PSB2b2lkIDApIHtcbiAgICAgIHZhcnMgPSB7fTtcbiAgICB9XG5cbiAgICBfdGhpcyA9IF9BbmltYXRpb24uY2FsbCh0aGlzLCB2YXJzKSB8fCB0aGlzO1xuICAgIF90aGlzLmxhYmVscyA9IHt9O1xuICAgIF90aGlzLnNtb290aENoaWxkVGltaW5nID0gISF2YXJzLnNtb290aENoaWxkVGltaW5nO1xuICAgIF90aGlzLmF1dG9SZW1vdmVDaGlsZHJlbiA9ICEhdmFycy5hdXRvUmVtb3ZlQ2hpbGRyZW47XG4gICAgX3RoaXMuX3NvcnQgPSBfaXNOb3RGYWxzZSh2YXJzLnNvcnRDaGlsZHJlbik7XG4gICAgX2dsb2JhbFRpbWVsaW5lICYmIF9hZGRUb1RpbWVsaW5lKHZhcnMucGFyZW50IHx8IF9nbG9iYWxUaW1lbGluZSwgX2Fzc2VydFRoaXNJbml0aWFsaXplZChfdGhpcyksIHBvc2l0aW9uKTtcbiAgICB2YXJzLnJldmVyc2VkICYmIF90aGlzLnJldmVyc2UoKTtcbiAgICB2YXJzLnBhdXNlZCAmJiBfdGhpcy5wYXVzZWQodHJ1ZSk7XG4gICAgdmFycy5zY3JvbGxUcmlnZ2VyICYmIF9zY3JvbGxUcmlnZ2VyKF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMpLCB2YXJzLnNjcm9sbFRyaWdnZXIpO1xuICAgIHJldHVybiBfdGhpcztcbiAgfVxuXG4gIHZhciBfcHJvdG8yID0gVGltZWxpbmUucHJvdG90eXBlO1xuXG4gIF9wcm90bzIudG8gPSBmdW5jdGlvbiB0byh0YXJnZXRzLCB2YXJzLCBwb3NpdGlvbikge1xuICAgIF9jcmVhdGVUd2VlblR5cGUoMCwgYXJndW1lbnRzLCB0aGlzKTtcblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuZnJvbSA9IGZ1bmN0aW9uIGZyb20odGFyZ2V0cywgdmFycywgcG9zaXRpb24pIHtcbiAgICBfY3JlYXRlVHdlZW5UeXBlKDEsIGFyZ3VtZW50cywgdGhpcyk7XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmZyb21UbyA9IGZ1bmN0aW9uIGZyb21Ubyh0YXJnZXRzLCBmcm9tVmFycywgdG9WYXJzLCBwb3NpdGlvbikge1xuICAgIF9jcmVhdGVUd2VlblR5cGUoMiwgYXJndW1lbnRzLCB0aGlzKTtcblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuc2V0ID0gZnVuY3Rpb24gc2V0KHRhcmdldHMsIHZhcnMsIHBvc2l0aW9uKSB7XG4gICAgdmFycy5kdXJhdGlvbiA9IDA7XG4gICAgdmFycy5wYXJlbnQgPSB0aGlzO1xuICAgIF9pbmhlcml0RGVmYXVsdHModmFycykucmVwZWF0RGVsYXkgfHwgKHZhcnMucmVwZWF0ID0gMCk7XG4gICAgdmFycy5pbW1lZGlhdGVSZW5kZXIgPSAhIXZhcnMuaW1tZWRpYXRlUmVuZGVyO1xuICAgIG5ldyBUd2Vlbih0YXJnZXRzLCB2YXJzLCBfcGFyc2VQb3NpdGlvbih0aGlzLCBwb3NpdGlvbiksIDEpO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuY2FsbCA9IGZ1bmN0aW9uIGNhbGwoY2FsbGJhY2ssIHBhcmFtcywgcG9zaXRpb24pIHtcbiAgICByZXR1cm4gX2FkZFRvVGltZWxpbmUodGhpcywgVHdlZW4uZGVsYXllZENhbGwoMCwgY2FsbGJhY2ssIHBhcmFtcyksIHBvc2l0aW9uKTtcbiAgfSAvL09OTFkgZm9yIGJhY2t3YXJkIGNvbXBhdGliaWxpdHkhIE1heWJlIGRlbGV0ZT9cbiAgO1xuXG4gIF9wcm90bzIuc3RhZ2dlclRvID0gZnVuY3Rpb24gc3RhZ2dlclRvKHRhcmdldHMsIGR1cmF0aW9uLCB2YXJzLCBzdGFnZ2VyLCBwb3NpdGlvbiwgb25Db21wbGV0ZUFsbCwgb25Db21wbGV0ZUFsbFBhcmFtcykge1xuICAgIHZhcnMuZHVyYXRpb24gPSBkdXJhdGlvbjtcbiAgICB2YXJzLnN0YWdnZXIgPSB2YXJzLnN0YWdnZXIgfHwgc3RhZ2dlcjtcbiAgICB2YXJzLm9uQ29tcGxldGUgPSBvbkNvbXBsZXRlQWxsO1xuICAgIHZhcnMub25Db21wbGV0ZVBhcmFtcyA9IG9uQ29tcGxldGVBbGxQYXJhbXM7XG4gICAgdmFycy5wYXJlbnQgPSB0aGlzO1xuICAgIG5ldyBUd2Vlbih0YXJnZXRzLCB2YXJzLCBfcGFyc2VQb3NpdGlvbih0aGlzLCBwb3NpdGlvbikpO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuc3RhZ2dlckZyb20gPSBmdW5jdGlvbiBzdGFnZ2VyRnJvbSh0YXJnZXRzLCBkdXJhdGlvbiwgdmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpIHtcbiAgICB2YXJzLnJ1bkJhY2t3YXJkcyA9IDE7XG4gICAgX2luaGVyaXREZWZhdWx0cyh2YXJzKS5pbW1lZGlhdGVSZW5kZXIgPSBfaXNOb3RGYWxzZSh2YXJzLmltbWVkaWF0ZVJlbmRlcik7XG4gICAgcmV0dXJuIHRoaXMuc3RhZ2dlclRvKHRhcmdldHMsIGR1cmF0aW9uLCB2YXJzLCBzdGFnZ2VyLCBwb3NpdGlvbiwgb25Db21wbGV0ZUFsbCwgb25Db21wbGV0ZUFsbFBhcmFtcyk7XG4gIH07XG5cbiAgX3Byb3RvMi5zdGFnZ2VyRnJvbVRvID0gZnVuY3Rpb24gc3RhZ2dlckZyb21Ubyh0YXJnZXRzLCBkdXJhdGlvbiwgZnJvbVZhcnMsIHRvVmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpIHtcbiAgICB0b1ZhcnMuc3RhcnRBdCA9IGZyb21WYXJzO1xuICAgIF9pbmhlcml0RGVmYXVsdHModG9WYXJzKS5pbW1lZGlhdGVSZW5kZXIgPSBfaXNOb3RGYWxzZSh0b1ZhcnMuaW1tZWRpYXRlUmVuZGVyKTtcbiAgICByZXR1cm4gdGhpcy5zdGFnZ2VyVG8odGFyZ2V0cywgZHVyYXRpb24sIHRvVmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpO1xuICB9O1xuXG4gIF9wcm90bzIucmVuZGVyID0gZnVuY3Rpb24gcmVuZGVyKHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB7XG4gICAgdmFyIHByZXZUaW1lID0gdGhpcy5fdGltZSxcbiAgICAgICAgdER1ciA9IHRoaXMuX2RpcnR5ID8gdGhpcy50b3RhbER1cmF0aW9uKCkgOiB0aGlzLl90RHVyLFxuICAgICAgICBkdXIgPSB0aGlzLl9kdXIsXG4gICAgICAgIHRUaW1lID0gdG90YWxUaW1lIDw9IDAgPyAwIDogX3JvdW5kUHJlY2lzZSh0b3RhbFRpbWUpLFxuICAgICAgICAvLyBpZiBhIHBhdXNlZCB0aW1lbGluZSBpcyByZXN1bWVkIChvciBpdHMgX3N0YXJ0IGlzIHVwZGF0ZWQgZm9yIGFub3RoZXIgcmVhc29uLi4ud2hpY2ggcm91bmRzIGl0KSwgdGhhdCBjb3VsZCByZXN1bHQgaW4gdGhlIHBsYXloZWFkIHNoaWZ0aW5nIGEgKip0aW55KiogYW1vdW50IGFuZCBhIHplcm8tZHVyYXRpb24gY2hpbGQgYXQgdGhhdCBzcG90IG1heSBnZXQgcmVuZGVyZWQgYXQgYSBkaWZmZXJlbnQgcmF0aW8sIGxpa2UgaXRzIHRvdGFsVGltZSBpbiByZW5kZXIoKSBtYXkgYmUgMWUtMTcgaW5zdGVhZCBvZiAwLCBmb3IgZXhhbXBsZS5cbiAgICBjcm9zc2luZ1N0YXJ0ID0gdGhpcy5felRpbWUgPCAwICE9PSB0b3RhbFRpbWUgPCAwICYmICh0aGlzLl9pbml0dGVkIHx8ICFkdXIpLFxuICAgICAgICB0aW1lLFxuICAgICAgICBjaGlsZCxcbiAgICAgICAgbmV4dCxcbiAgICAgICAgaXRlcmF0aW9uLFxuICAgICAgICBjeWNsZUR1cmF0aW9uLFxuICAgICAgICBwcmV2UGF1c2VkLFxuICAgICAgICBwYXVzZVR3ZWVuLFxuICAgICAgICB0aW1lU2NhbGUsXG4gICAgICAgIHByZXZTdGFydCxcbiAgICAgICAgcHJldkl0ZXJhdGlvbixcbiAgICAgICAgeW95byxcbiAgICAgICAgaXNZb3lvO1xuICAgIHRoaXMgIT09IF9nbG9iYWxUaW1lbGluZSAmJiB0VGltZSA+IHREdXIgJiYgdG90YWxUaW1lID49IDAgJiYgKHRUaW1lID0gdER1cik7XG5cbiAgICBpZiAodFRpbWUgIT09IHRoaXMuX3RUaW1lIHx8IGZvcmNlIHx8IGNyb3NzaW5nU3RhcnQpIHtcbiAgICAgIGlmIChwcmV2VGltZSAhPT0gdGhpcy5fdGltZSAmJiBkdXIpIHtcbiAgICAgICAgLy9pZiB0b3RhbER1cmF0aW9uKCkgZmluZHMgYSBjaGlsZCB3aXRoIGEgbmVnYXRpdmUgc3RhcnRUaW1lIGFuZCBzbW9vdGhDaGlsZFRpbWluZyBpcyB0cnVlLCB0aGluZ3MgZ2V0IHNoaWZ0ZWQgYXJvdW5kIGludGVybmFsbHkgc28gd2UgbmVlZCB0byBhZGp1c3QgdGhlIHRpbWUgYWNjb3JkaW5nbHkuIEZvciBleGFtcGxlLCBpZiBhIHR3ZWVuIHN0YXJ0cyBhdCAtMzAgd2UgbXVzdCBzaGlmdCBFVkVSWVRISU5HIGZvcndhcmQgMzAgc2Vjb25kcyBhbmQgbW92ZSB0aGlzIHRpbWVsaW5lJ3Mgc3RhcnRUaW1lIGJhY2t3YXJkIGJ5IDMwIHNlY29uZHMgc28gdGhhdCB0aGluZ3MgYWxpZ24gd2l0aCB0aGUgcGxheWhlYWQgKG5vIGp1bXApLlxuICAgICAgICB0VGltZSArPSB0aGlzLl90aW1lIC0gcHJldlRpbWU7XG4gICAgICAgIHRvdGFsVGltZSArPSB0aGlzLl90aW1lIC0gcHJldlRpbWU7XG4gICAgICB9XG5cbiAgICAgIHRpbWUgPSB0VGltZTtcbiAgICAgIHByZXZTdGFydCA9IHRoaXMuX3N0YXJ0O1xuICAgICAgdGltZVNjYWxlID0gdGhpcy5fdHM7XG4gICAgICBwcmV2UGF1c2VkID0gIXRpbWVTY2FsZTtcblxuICAgICAgaWYgKGNyb3NzaW5nU3RhcnQpIHtcbiAgICAgICAgZHVyIHx8IChwcmV2VGltZSA9IHRoaXMuX3pUaW1lKTsgLy93aGVuIHRoZSBwbGF5aGVhZCBhcnJpdmVzIGF0IEVYQUNUTFkgdGltZSAwIChyaWdodCBvbiB0b3ApIG9mIGEgemVyby1kdXJhdGlvbiB0aW1lbGluZSwgd2UgbmVlZCB0byBkaXNjZXJuIGlmIGV2ZW50cyBhcmUgc3VwcHJlc3NlZCBzbyB0aGF0IHdoZW4gdGhlIHBsYXloZWFkIG1vdmVzIGFnYWluIChuZXh0IHRpbWUpLCBpdCdsbCB0cmlnZ2VyIHRoZSBjYWxsYmFjay4gSWYgZXZlbnRzIGFyZSBOT1Qgc3VwcHJlc3NlZCwgb2J2aW91c2x5IHRoZSBjYWxsYmFjayB3b3VsZCBiZSB0cmlnZ2VyZWQgaW4gdGhpcyByZW5kZXIuIEJhc2ljYWxseSwgdGhlIGNhbGxiYWNrIHNob3VsZCBmaXJlIGVpdGhlciB3aGVuIHRoZSBwbGF5aGVhZCBBUlJJVkVTIG9yIExFQVZFUyB0aGlzIGV4YWN0IHNwb3QsIG5vdCBib3RoLiBJbWFnaW5lIGRvaW5nIGEgdGltZWxpbmUuc2VlaygwKSBhbmQgdGhlcmUncyBhIGNhbGxiYWNrIHRoYXQgc2l0cyBhdCAwLiBTaW5jZSBldmVudHMgYXJlIHN1cHByZXNzZWQgb24gdGhhdCBzZWVrKCkgYnkgZGVmYXVsdCwgbm90aGluZyB3aWxsIGZpcmUsIGJ1dCB3aGVuIHRoZSBwbGF5aGVhZCBtb3ZlcyBvZmYgb2YgdGhhdCBwb3NpdGlvbiwgdGhlIGNhbGxiYWNrIHNob3VsZCBmaXJlLiBUaGlzIGJlaGF2aW9yIGlzIHdoYXQgcGVvcGxlIGludHVpdGl2ZWx5IGV4cGVjdC5cblxuICAgICAgICAodG90YWxUaW1lIHx8ICFzdXBwcmVzc0V2ZW50cykgJiYgKHRoaXMuX3pUaW1lID0gdG90YWxUaW1lKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuX3JlcGVhdCkge1xuICAgICAgICAvL2FkanVzdCB0aGUgdGltZSBmb3IgcmVwZWF0cyBhbmQgeW95b3NcbiAgICAgICAgeW95byA9IHRoaXMuX3lveW87XG4gICAgICAgIGN5Y2xlRHVyYXRpb24gPSBkdXIgKyB0aGlzLl9yRGVsYXk7XG5cbiAgICAgICAgaWYgKHRoaXMuX3JlcGVhdCA8IC0xICYmIHRvdGFsVGltZSA8IDApIHtcbiAgICAgICAgICByZXR1cm4gdGhpcy50b3RhbFRpbWUoY3ljbGVEdXJhdGlvbiAqIDEwMCArIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRpbWUgPSBfcm91bmRQcmVjaXNlKHRUaW1lICUgY3ljbGVEdXJhdGlvbik7IC8vcm91bmQgdG8gYXZvaWQgZmxvYXRpbmcgcG9pbnQgZXJyb3JzLiAoNCAlIDAuOCBzaG91bGQgYmUgMCBidXQgc29tZSBicm93c2VycyByZXBvcnQgaXQgYXMgMC43OTk5OTk5OSEpXG5cbiAgICAgICAgaWYgKHRUaW1lID09PSB0RHVyKSB7XG4gICAgICAgICAgLy8gdGhlIHREdXIgPT09IHRUaW1lIGlzIGZvciBlZGdlIGNhc2VzIHdoZXJlIHRoZXJlJ3MgYSBsZW5ndGh5IGRlY2ltYWwgb24gdGhlIGR1cmF0aW9uIGFuZCBpdCBtYXkgcmVhY2ggdGhlIHZlcnkgZW5kIGJ1dCB0aGUgdGltZSBpcyByZW5kZXJlZCBhcyBub3QtcXVpdGUtdGhlcmUgKHJlbWVtYmVyLCB0RHVyIGlzIHJvdW5kZWQgdG8gNCBkZWNpbWFscyB3aGVyZWFzIGR1ciBpc24ndClcbiAgICAgICAgICBpdGVyYXRpb24gPSB0aGlzLl9yZXBlYXQ7XG4gICAgICAgICAgdGltZSA9IGR1cjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwcmV2SXRlcmF0aW9uID0gX3JvdW5kUHJlY2lzZSh0VGltZSAvIGN5Y2xlRHVyYXRpb24pOyAvLyBmdWxsIGRlY2ltYWwgdmVyc2lvbiBvZiBpdGVyYXRpb25zLCBub3QgdGhlIHByZXZpb3VzIGl0ZXJhdGlvbiAod2UncmUgcmV1c2luZyBwcmV2SXRlcmF0aW9uIHZhcmlhYmxlIGZvciBlZmZpY2llbmN5KVxuXG4gICAgICAgICAgaXRlcmF0aW9uID0gfn5wcmV2SXRlcmF0aW9uO1xuXG4gICAgICAgICAgaWYgKGl0ZXJhdGlvbiAmJiBpdGVyYXRpb24gPT09IHByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgICAgICBpdGVyYXRpb24tLTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aW1lID4gZHVyICYmICh0aW1lID0gZHVyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHByZXZJdGVyYXRpb24gPSBfYW5pbWF0aW9uQ3ljbGUodGhpcy5fdFRpbWUsIGN5Y2xlRHVyYXRpb24pO1xuICAgICAgICAhcHJldlRpbWUgJiYgdGhpcy5fdFRpbWUgJiYgcHJldkl0ZXJhdGlvbiAhPT0gaXRlcmF0aW9uICYmIHRoaXMuX3RUaW1lIC0gcHJldkl0ZXJhdGlvbiAqIGN5Y2xlRHVyYXRpb24gLSB0aGlzLl9kdXIgPD0gMCAmJiAocHJldkl0ZXJhdGlvbiA9IGl0ZXJhdGlvbik7IC8vIGVkZ2UgY2FzZSAtIGlmIHNvbWVvbmUgZG9lcyBhZGRQYXVzZSgpIGF0IHRoZSB2ZXJ5IGJlZ2lubmluZyBvZiBhIHJlcGVhdGluZyB0aW1lbGluZSwgdGhhdCBwYXVzZSBpcyB0ZWNobmljYWxseSBhdCB0aGUgc2FtZSBzcG90IGFzIHRoZSBlbmQgd2hpY2ggY2F1c2VzIHRoaXMuX3RpbWUgdG8gZ2V0IHNldCB0byAwIHdoZW4gdGhlIHRvdGFsVGltZSB3b3VsZCBub3JtYWxseSBwbGFjZSB0aGUgcGxheWhlYWQgYXQgdGhlIGVuZC4gU2VlIGh0dHBzOi8vZ3NhcC5jb20vZm9ydW1zL3RvcGljLzIzODIzLWNsb3NpbmctbmF2LWFuaW1hdGlvbi1ub3Qtd29ya2luZy1vbi1pZS1hbmQtaXBob25lLTYtbWF5YmUtb3RoZXItb2xkZXItYnJvd3Nlci8/dGFiPWNvbW1lbnRzI2NvbW1lbnQtMTEzMDA1IGFsc28sIHRoaXMuX3RUaW1lIC0gcHJldkl0ZXJhdGlvbiAqIGN5Y2xlRHVyYXRpb24gLSB0aGlzLl9kdXIgPD0gMCBqdXN0IGNoZWNrcyB0byBtYWtlIHN1cmUgaXQgd2Fzbid0IHByZXZpb3VzbHkgaW4gdGhlIFwicmVwZWF0RGVsYXlcIiBwb3J0aW9uXG5cbiAgICAgICAgaWYgKHlveW8gJiYgaXRlcmF0aW9uICYgMSkge1xuICAgICAgICAgIHRpbWUgPSBkdXIgLSB0aW1lO1xuICAgICAgICAgIGlzWW95byA9IDE7XG4gICAgICAgIH1cbiAgICAgICAgLypcbiAgICAgICAgbWFrZSBzdXJlIGNoaWxkcmVuIGF0IHRoZSBlbmQvYmVnaW5uaW5nIG9mIHRoZSB0aW1lbGluZSBhcmUgcmVuZGVyZWQgcHJvcGVybHkuIElmLCBmb3IgZXhhbXBsZSxcbiAgICAgICAgYSAzLXNlY29uZCBsb25nIHRpbWVsaW5lIHJlbmRlcmVkIGF0IDIuOSBzZWNvbmRzIHByZXZpb3VzbHksIGFuZCBub3cgcmVuZGVycyBhdCAzLjIgc2Vjb25kcyAod2hpY2hcbiAgICAgICAgd291bGQgZ2V0IHRyYW5zbGF0ZWQgdG8gMi44IHNlY29uZHMgaWYgdGhlIHRpbWVsaW5lIHlveW9zIG9yIDAuMiBzZWNvbmRzIGlmIGl0IGp1c3QgcmVwZWF0cyksIHRoZXJlXG4gICAgICAgIGNvdWxkIGJlIGEgY2FsbGJhY2sgb3IgYSBzaG9ydCB0d2VlbiB0aGF0J3MgYXQgMi45NSBvciAzIHNlY29uZHMgaW4gd2hpY2ggd291bGRuJ3QgcmVuZGVyLiBTb1xuICAgICAgICB3ZSBuZWVkIHRvIHB1c2ggdGhlIHRpbWVsaW5lIHRvIHRoZSBlbmQgKGFuZC9vciBiZWdpbm5pbmcgZGVwZW5kaW5nIG9uIGl0cyB5b3lvIHZhbHVlKS4gQWxzbyB3ZSBtdXN0XG4gICAgICAgIGVuc3VyZSB0aGF0IHplcm8tZHVyYXRpb24gdHdlZW5zIGF0IHRoZSB2ZXJ5IGJlZ2lubmluZyBvciBlbmQgb2YgdGhlIFRpbWVsaW5lIHdvcmsuXG4gICAgICAgICovXG5cblxuICAgICAgICBpZiAoaXRlcmF0aW9uICE9PSBwcmV2SXRlcmF0aW9uICYmICF0aGlzLl9sb2NrKSB7XG4gICAgICAgICAgdmFyIHJld2luZGluZyA9IHlveW8gJiYgcHJldkl0ZXJhdGlvbiAmIDEsXG4gICAgICAgICAgICAgIGRvZXNXcmFwID0gcmV3aW5kaW5nID09PSAoeW95byAmJiBpdGVyYXRpb24gJiAxKTtcbiAgICAgICAgICBpdGVyYXRpb24gPCBwcmV2SXRlcmF0aW9uICYmIChyZXdpbmRpbmcgPSAhcmV3aW5kaW5nKTtcbiAgICAgICAgICBwcmV2VGltZSA9IHJld2luZGluZyA/IDAgOiB0VGltZSAlIGR1ciA/IGR1ciA6IHRUaW1lOyAvLyBpZiB0aGUgcGxheWhlYWQgaXMgbGFuZGluZyBleGFjdGx5IGF0IHRoZSBlbmQgb2YgYW4gaXRlcmF0aW9uLCB1c2UgdGhhdCB0b3RhbFRpbWUgcmF0aGVyIHRoYW4gb25seSB0aGUgZHVyYXRpb24sIG90aGVyd2lzZSBpdCdsbCBza2lwIHRoZSAybmQgcmVuZGVyIHNpbmNlIGl0J3MgZWZmZWN0aXZlbHkgYXQgdGhlIHNhbWUgdGltZS5cblxuICAgICAgICAgIHRoaXMuX2xvY2sgPSAxO1xuICAgICAgICAgIHRoaXMucmVuZGVyKHByZXZUaW1lIHx8IChpc1lveW8gPyAwIDogX3JvdW5kUHJlY2lzZShpdGVyYXRpb24gKiBjeWNsZUR1cmF0aW9uKSksIHN1cHByZXNzRXZlbnRzLCAhZHVyKS5fbG9jayA9IDA7XG4gICAgICAgICAgdGhpcy5fdFRpbWUgPSB0VGltZTsgLy8gaWYgYSB1c2VyIGdldHMgdGhlIGl0ZXJhdGlvbigpIGluc2lkZSB0aGUgb25SZXBlYXQsIGZvciBleGFtcGxlLCBpdCBzaG91bGQgYmUgYWNjdXJhdGUuXG5cbiAgICAgICAgICAhc3VwcHJlc3NFdmVudHMgJiYgdGhpcy5wYXJlbnQgJiYgX2NhbGxiYWNrKHRoaXMsIFwib25SZXBlYXRcIik7XG5cbiAgICAgICAgICBpZiAodGhpcy52YXJzLnJlcGVhdFJlZnJlc2ggJiYgIWlzWW95bykge1xuICAgICAgICAgICAgdGhpcy5pbnZhbGlkYXRlKCkuX2xvY2sgPSAxO1xuICAgICAgICAgICAgcHJldkl0ZXJhdGlvbiA9IGl0ZXJhdGlvbjsgLy8gb3RoZXJ3aXNlLCB0aGUgb25TdGFydCgpIG1heSBmaXJlIG9uIHRoZSAybmQgaXRlcmF0aW9uLlxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChwcmV2VGltZSAmJiBwcmV2VGltZSAhPT0gdGhpcy5fdGltZSB8fCBwcmV2UGF1c2VkICE9PSAhdGhpcy5fdHMgfHwgdGhpcy52YXJzLm9uUmVwZWF0ICYmICF0aGlzLnBhcmVudCAmJiAhdGhpcy5fYWN0KSB7XG4gICAgICAgICAgICAvLyBpZiBwcmV2VGltZSBpcyAwIGFuZCB3ZSByZW5kZXIgYXQgdGhlIHZlcnkgZW5kLCBfdGltZSB3aWxsIGJlIHRoZSBlbmQsIHRodXMgd29uJ3QgbWF0Y2guIFNvIGluIHRoaXMgZWRnZSBjYXNlLCBwcmV2VGltZSB3b24ndCBtYXRjaCBfdGltZSBidXQgdGhhdCdzIG9rYXkuIElmIGl0IGdldHMga2lsbGVkIGluIHRoZSBvblJlcGVhdCwgZWplY3QgYXMgd2VsbC5cbiAgICAgICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGR1ciA9IHRoaXMuX2R1cjsgLy8gaW4gY2FzZSB0aGUgZHVyYXRpb24gY2hhbmdlZCBpbiB0aGUgb25SZXBlYXRcblxuICAgICAgICAgIHREdXIgPSB0aGlzLl90RHVyO1xuXG4gICAgICAgICAgaWYgKGRvZXNXcmFwKSB7XG4gICAgICAgICAgICB0aGlzLl9sb2NrID0gMjtcbiAgICAgICAgICAgIHByZXZUaW1lID0gcmV3aW5kaW5nID8gZHVyIDogLTAuMDAwMTtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyKHByZXZUaW1lLCB0cnVlKTtcbiAgICAgICAgICAgIHRoaXMudmFycy5yZXBlYXRSZWZyZXNoICYmICFpc1lveW8gJiYgdGhpcy5pbnZhbGlkYXRlKCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5fbG9jayA9IDA7XG5cbiAgICAgICAgICBpZiAoIXRoaXMuX3RzICYmICFwcmV2UGF1c2VkKSB7XG4gICAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuX2hhc1BhdXNlICYmICF0aGlzLl9mb3JjaW5nICYmIHRoaXMuX2xvY2sgPCAyKSB7XG4gICAgICAgIHBhdXNlVHdlZW4gPSBfZmluZE5leHRQYXVzZVR3ZWVuKHRoaXMsIF9yb3VuZFByZWNpc2UocHJldlRpbWUpLCBfcm91bmRQcmVjaXNlKHRpbWUpKTtcblxuICAgICAgICBpZiAocGF1c2VUd2Vlbikge1xuICAgICAgICAgIHRUaW1lIC09IHRpbWUgLSAodGltZSA9IHBhdXNlVHdlZW4uX3N0YXJ0KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLl90VGltZSA9IHRUaW1lO1xuICAgICAgdGhpcy5fdGltZSA9IHRpbWU7XG4gICAgICB0aGlzLl9hY3QgPSAhIXRpbWVTY2FsZTsgLy8gYXMgbG9uZyBhcyBpdCdzIG5vdCBwYXVzZWQsIGZvcmNlIGl0IHRvIGJlIGFjdGl2ZSBzbyB0aGF0IGlmIHRoZSB1c2VyIHJlbmRlcnMgaW5kZXBlbmRlbnQgb2YgdGhlIHBhcmVudCB0aW1lbGluZSwgaXQnbGwgYmUgZm9yY2VkIHRvIHJlLXJlbmRlciBvbiB0aGUgbmV4dCB0aWNrLlxuXG4gICAgICBpZiAoIXRoaXMuX2luaXR0ZWQpIHtcbiAgICAgICAgdGhpcy5fb25VcGRhdGUgPSB0aGlzLnZhcnMub25VcGRhdGU7XG4gICAgICAgIHRoaXMuX2luaXR0ZWQgPSAxO1xuICAgICAgICB0aGlzLl96VGltZSA9IHRvdGFsVGltZTtcbiAgICAgICAgcHJldlRpbWUgPSAwOyAvLyB1cG9uIGluaXQsIHRoZSBwbGF5aGVhZCBzaG91bGQgYWx3YXlzIGdvIGZvcndhcmQ7IHNvbWVvbmUgY291bGQgaW52YWxpZGF0ZSgpIGEgY29tcGxldGVkIHRpbWVsaW5lIGFuZCB0aGVuIGlmIHRoZXkgcmVzdGFydCgpLCB0aGF0IHdvdWxkIG1ha2UgY2hpbGQgdHdlZW5zIHJlbmRlciBpbiByZXZlcnNlIG9yZGVyIHdoaWNoIGNvdWxkIGxvY2sgaW4gdGhlIHdyb25nIHN0YXJ0aW5nIHZhbHVlcyBpZiB0aGV5IGJ1aWxkIG9uIGVhY2ggb3RoZXIsIGxpa2UgdGwudG8ob2JqLCB7eDogMTAwfSkudG8ob2JqLCB7eDogMH0pLlxuICAgICAgfVxuXG4gICAgICBpZiAoIXByZXZUaW1lICYmIHRUaW1lICYmIGR1ciAmJiAhc3VwcHJlc3NFdmVudHMgJiYgIXByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgX2NhbGxiYWNrKHRoaXMsIFwib25TdGFydFwiKTtcblxuICAgICAgICBpZiAodGhpcy5fdFRpbWUgIT09IHRUaW1lKSB7XG4gICAgICAgICAgLy8gaW4gY2FzZSB0aGUgb25TdGFydCB0cmlnZ2VyZWQgYSByZW5kZXIgYXQgYSBkaWZmZXJlbnQgc3BvdCwgZWplY3QuIExpa2UgaWYgc29tZW9uZSBkaWQgYW5pbWF0aW9uLnBhdXNlKDAuNSkgb3Igc29tZXRoaW5nIGluc2lkZSB0aGUgb25TdGFydC5cbiAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGltZSA+PSBwcmV2VGltZSAmJiB0b3RhbFRpbWUgPj0gMCkge1xuICAgICAgICBjaGlsZCA9IHRoaXMuX2ZpcnN0O1xuXG4gICAgICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgICAgIG5leHQgPSBjaGlsZC5fbmV4dDtcblxuICAgICAgICAgIGlmICgoY2hpbGQuX2FjdCB8fCB0aW1lID49IGNoaWxkLl9zdGFydCkgJiYgY2hpbGQuX3RzICYmIHBhdXNlVHdlZW4gIT09IGNoaWxkKSB7XG4gICAgICAgICAgICBpZiAoY2hpbGQucGFyZW50ICE9PSB0aGlzKSB7XG4gICAgICAgICAgICAgIC8vIGFuIGV4dHJlbWUgZWRnZSBjYXNlIC0gdGhlIGNoaWxkJ3MgcmVuZGVyIGNvdWxkIGRvIHNvbWV0aGluZyBsaWtlIGtpbGwoKSB0aGUgXCJuZXh0XCIgb25lIGluIHRoZSBsaW5rZWQgbGlzdCwgb3IgcmVwYXJlbnQgaXQuIEluIHRoYXQgY2FzZSB3ZSBtdXN0IHJlLWluaXRpYXRlIHRoZSB3aG9sZSByZW5kZXIgdG8gYmUgc2FmZS5cbiAgICAgICAgICAgICAgcmV0dXJuIHRoaXMucmVuZGVyKHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgY2hpbGQucmVuZGVyKGNoaWxkLl90cyA+IDAgPyAodGltZSAtIGNoaWxkLl9zdGFydCkgKiBjaGlsZC5fdHMgOiAoY2hpbGQuX2RpcnR5ID8gY2hpbGQudG90YWxEdXJhdGlvbigpIDogY2hpbGQuX3REdXIpICsgKHRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuXG4gICAgICAgICAgICBpZiAodGltZSAhPT0gdGhpcy5fdGltZSB8fCAhdGhpcy5fdHMgJiYgIXByZXZQYXVzZWQpIHtcbiAgICAgICAgICAgICAgLy9pbiBjYXNlIGEgdHdlZW4gcGF1c2VzIG9yIHNlZWtzIHRoZSB0aW1lbGluZSB3aGVuIHJlbmRlcmluZywgbGlrZSBpbnNpZGUgb2YgYW4gb25VcGRhdGUvb25Db21wbGV0ZVxuICAgICAgICAgICAgICBwYXVzZVR3ZWVuID0gMDtcbiAgICAgICAgICAgICAgbmV4dCAmJiAodFRpbWUgKz0gdGhpcy5felRpbWUgPSAtX3RpbnlOdW0pOyAvLyBpdCBkaWRuJ3QgZmluaXNoIHJlbmRlcmluZywgc28gZmxhZyB6VGltZSBhcyBuZWdhdGl2ZSBzbyB0aGF0IHRoZSBuZXh0IHRpbWUgcmVuZGVyKCkgaXMgY2FsbGVkIGl0J2xsIGJlIGZvcmNlZCAodG8gcmVuZGVyIGFueSByZW1haW5pbmcgY2hpbGRyZW4pXG5cbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY2hpbGQgPSBuZXh0O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjaGlsZCA9IHRoaXMuX2xhc3Q7XG4gICAgICAgIHZhciBhZGp1c3RlZFRpbWUgPSB0b3RhbFRpbWUgPCAwID8gdG90YWxUaW1lIDogdGltZTsgLy93aGVuIHRoZSBwbGF5aGVhZCBnb2VzIGJhY2t3YXJkIGJleW9uZCB0aGUgc3RhcnQgb2YgdGhpcyB0aW1lbGluZSwgd2UgbXVzdCBwYXNzIHRoYXQgaW5mb3JtYXRpb24gZG93biB0byB0aGUgY2hpbGQgYW5pbWF0aW9ucyBzbyB0aGF0IHplcm8tZHVyYXRpb24gdHdlZW5zIGtub3cgd2hldGhlciB0byByZW5kZXIgdGhlaXIgc3RhcnRpbmcgb3IgZW5kaW5nIHZhbHVlcy5cblxuICAgICAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgICAgICBuZXh0ID0gY2hpbGQuX3ByZXY7XG5cbiAgICAgICAgICBpZiAoKGNoaWxkLl9hY3QgfHwgYWRqdXN0ZWRUaW1lIDw9IGNoaWxkLl9lbmQpICYmIGNoaWxkLl90cyAmJiBwYXVzZVR3ZWVuICE9PSBjaGlsZCkge1xuICAgICAgICAgICAgaWYgKGNoaWxkLnBhcmVudCAhPT0gdGhpcykge1xuICAgICAgICAgICAgICAvLyBhbiBleHRyZW1lIGVkZ2UgY2FzZSAtIHRoZSBjaGlsZCdzIHJlbmRlciBjb3VsZCBkbyBzb21ldGhpbmcgbGlrZSBraWxsKCkgdGhlIFwibmV4dFwiIG9uZSBpbiB0aGUgbGlua2VkIGxpc3QsIG9yIHJlcGFyZW50IGl0LiBJbiB0aGF0IGNhc2Ugd2UgbXVzdCByZS1pbml0aWF0ZSB0aGUgd2hvbGUgcmVuZGVyIHRvIGJlIHNhZmUuXG4gICAgICAgICAgICAgIHJldHVybiB0aGlzLnJlbmRlcih0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNoaWxkLnJlbmRlcihjaGlsZC5fdHMgPiAwID8gKGFkanVzdGVkVGltZSAtIGNoaWxkLl9zdGFydCkgKiBjaGlsZC5fdHMgOiAoY2hpbGQuX2RpcnR5ID8gY2hpbGQudG90YWxEdXJhdGlvbigpIDogY2hpbGQuX3REdXIpICsgKGFkanVzdGVkVGltZSAtIGNoaWxkLl9zdGFydCkgKiBjaGlsZC5fdHMsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSB8fCBfcmV2ZXJ0aW5nICYmIF9pc1JldmVydFdvcnRoeShjaGlsZCkpOyAvLyBpZiByZXZlcnRpbmcsIHdlIHNob3VsZCBhbHdheXMgZm9yY2UgcmVuZGVycyBvZiBpbml0dGVkIHR3ZWVucyAoYnV0IHJlbWVtYmVyIHRoYXQgLmZyb21UbygpIG9yIC5mcm9tKCkgbWF5IGhhdmUgYSBfc3RhcnRBdCBidXQgbm90IF9pbml0dGVkIHlldCkuIElmLCBmb3IgZXhhbXBsZSwgYSAuZnJvbVRvKCkgdHdlZW4gd2l0aCBhIHN0YWdnZXIgKHdoaWNoIGNyZWF0ZXMgYW4gaW50ZXJuYWwgdGltZWxpbmUpIGdldHMgcmV2ZXJ0ZWQgQkVGT1JFIHNvbWUgb2YgaXRzIGNoaWxkIHR3ZWVucyByZW5kZXIgZm9yIHRoZSBmaXJzdCB0aW1lLCBpdCBtYXkgbm90IHByb3Blcmx5IHRyaWdnZXIgdGhlbSB0byByZXZlcnQuXG5cbiAgICAgICAgICAgIGlmICh0aW1lICE9PSB0aGlzLl90aW1lIHx8ICF0aGlzLl90cyAmJiAhcHJldlBhdXNlZCkge1xuICAgICAgICAgICAgICAvL2luIGNhc2UgYSB0d2VlbiBwYXVzZXMgb3Igc2Vla3MgdGhlIHRpbWVsaW5lIHdoZW4gcmVuZGVyaW5nLCBsaWtlIGluc2lkZSBvZiBhbiBvblVwZGF0ZS9vbkNvbXBsZXRlXG4gICAgICAgICAgICAgIHBhdXNlVHdlZW4gPSAwO1xuICAgICAgICAgICAgICBuZXh0ICYmICh0VGltZSArPSB0aGlzLl96VGltZSA9IGFkanVzdGVkVGltZSA/IC1fdGlueU51bSA6IF90aW55TnVtKTsgLy8gaXQgZGlkbid0IGZpbmlzaCByZW5kZXJpbmcsIHNvIGFkanVzdCB6VGltZSBzbyB0aGF0IHNvIHRoYXQgdGhlIG5leHQgdGltZSByZW5kZXIoKSBpcyBjYWxsZWQgaXQnbGwgYmUgZm9yY2VkICh0byByZW5kZXIgYW55IHJlbWFpbmluZyBjaGlsZHJlbilcblxuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjaGlsZCA9IG5leHQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHBhdXNlVHdlZW4gJiYgIXN1cHByZXNzRXZlbnRzKSB7XG4gICAgICAgIHRoaXMucGF1c2UoKTtcbiAgICAgICAgcGF1c2VUd2Vlbi5yZW5kZXIodGltZSA+PSBwcmV2VGltZSA/IDAgOiAtX3RpbnlOdW0pLl96VGltZSA9IHRpbWUgPj0gcHJldlRpbWUgPyAxIDogLTE7XG5cbiAgICAgICAgaWYgKHRoaXMuX3RzKSB7XG4gICAgICAgICAgLy90aGUgY2FsbGJhY2sgcmVzdW1lZCBwbGF5YmFjayEgU28gc2luY2Ugd2UgbWF5IGhhdmUgaGVsZCBiYWNrIHRoZSBwbGF5aGVhZCBkdWUgdG8gd2hlcmUgdGhlIHBhdXNlIGlzIHBvc2l0aW9uZWQsIGdvIGFoZWFkIGFuZCBqdW1wIHRvIHdoZXJlIGl0J3MgU1VQUE9TRUQgdG8gYmUgKGlmIG5vIHBhdXNlIGhhcHBlbmVkKS5cbiAgICAgICAgICB0aGlzLl9zdGFydCA9IHByZXZTdGFydDsgLy9pZiB0aGUgcGF1c2Ugd2FzIGF0IGFuIGVhcmxpZXIgdGltZSBhbmQgdGhlIHVzZXIgcmVzdW1lZCBpbiB0aGUgY2FsbGJhY2ssIGl0IGNvdWxkIHJlcG9zaXRpb24gdGhlIHRpbWVsaW5lIChjaGFuZ2luZyBpdHMgc3RhcnRUaW1lKSwgdGhyb3dpbmcgdGhpbmdzIG9mZiBzbGlnaHRseSwgc28gd2UgbWFrZSBzdXJlIHRoZSBfc3RhcnQgZG9lc24ndCBzaGlmdC5cblxuICAgICAgICAgIF9zZXRFbmQodGhpcyk7XG5cbiAgICAgICAgICByZXR1cm4gdGhpcy5yZW5kZXIodG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuX29uVXBkYXRlICYmICFzdXBwcmVzc0V2ZW50cyAmJiBfY2FsbGJhY2sodGhpcywgXCJvblVwZGF0ZVwiLCB0cnVlKTtcbiAgICAgIGlmICh0VGltZSA9PT0gdER1ciAmJiB0aGlzLl90VGltZSA+PSB0aGlzLnRvdGFsRHVyYXRpb24oKSB8fCAhdFRpbWUgJiYgcHJldlRpbWUpIGlmIChwcmV2U3RhcnQgPT09IHRoaXMuX3N0YXJ0IHx8IE1hdGguYWJzKHRpbWVTY2FsZSkgIT09IE1hdGguYWJzKHRoaXMuX3RzKSkgaWYgKCF0aGlzLl9sb2NrKSB7XG4gICAgICAgIC8vIHJlbWVtYmVyLCBhIGNoaWxkJ3MgY2FsbGJhY2sgbWF5IGFsdGVyIHRoaXMgdGltZWxpbmUncyBwbGF5aGVhZCBvciB0aW1lU2NhbGUgd2hpY2ggaXMgd2h5IHdlIG5lZWQgdG8gYWRkIHNvbWUgb2YgdGhlc2UgY2hlY2tzLlxuICAgICAgICAodG90YWxUaW1lIHx8ICFkdXIpICYmICh0VGltZSA9PT0gdER1ciAmJiB0aGlzLl90cyA+IDAgfHwgIXRUaW1lICYmIHRoaXMuX3RzIDwgMCkgJiYgX3JlbW92ZUZyb21QYXJlbnQodGhpcywgMSk7IC8vIGRvbid0IHJlbW92ZSBpZiB0aGUgdGltZWxpbmUgaXMgcmV2ZXJzZWQgYW5kIHRoZSBwbGF5aGVhZCBpc24ndCBhdCAwLCBvdGhlcndpc2UgdGwucHJvZ3Jlc3MoMSkucmV2ZXJzZSgpIHdvbid0IHdvcmsuIE9ubHkgcmVtb3ZlIGlmIHRoZSBwbGF5aGVhZCBpcyBhdCB0aGUgZW5kIGFuZCB0aW1lU2NhbGUgaXMgcG9zaXRpdmUsIG9yIGlmIHRoZSBwbGF5aGVhZCBpcyBhdCAwIGFuZCB0aGUgdGltZVNjYWxlIGlzIG5lZ2F0aXZlLlxuXG4gICAgICAgIGlmICghc3VwcHJlc3NFdmVudHMgJiYgISh0b3RhbFRpbWUgPCAwICYmICFwcmV2VGltZSkgJiYgKHRUaW1lIHx8IHByZXZUaW1lIHx8ICF0RHVyKSkge1xuICAgICAgICAgIF9jYWxsYmFjayh0aGlzLCB0VGltZSA9PT0gdER1ciAmJiB0b3RhbFRpbWUgPj0gMCA/IFwib25Db21wbGV0ZVwiIDogXCJvblJldmVyc2VDb21wbGV0ZVwiLCB0cnVlKTtcblxuICAgICAgICAgIHRoaXMuX3Byb20gJiYgISh0VGltZSA8IHREdXIgJiYgdGhpcy50aW1lU2NhbGUoKSA+IDApICYmIHRoaXMuX3Byb20oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuYWRkID0gZnVuY3Rpb24gYWRkKGNoaWxkLCBwb3NpdGlvbikge1xuICAgIHZhciBfdGhpczIgPSB0aGlzO1xuXG4gICAgX2lzTnVtYmVyKHBvc2l0aW9uKSB8fCAocG9zaXRpb24gPSBfcGFyc2VQb3NpdGlvbih0aGlzLCBwb3NpdGlvbiwgY2hpbGQpKTtcblxuICAgIGlmICghKGNoaWxkIGluc3RhbmNlb2YgQW5pbWF0aW9uKSkge1xuICAgICAgaWYgKF9pc0FycmF5KGNoaWxkKSkge1xuICAgICAgICBjaGlsZC5mb3JFYWNoKGZ1bmN0aW9uIChvYmopIHtcbiAgICAgICAgICByZXR1cm4gX3RoaXMyLmFkZChvYmosIHBvc2l0aW9uKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgfVxuXG4gICAgICBpZiAoX2lzU3RyaW5nKGNoaWxkKSkge1xuICAgICAgICByZXR1cm4gdGhpcy5hZGRMYWJlbChjaGlsZCwgcG9zaXRpb24pO1xuICAgICAgfVxuXG4gICAgICBpZiAoX2lzRnVuY3Rpb24oY2hpbGQpKSB7XG4gICAgICAgIGNoaWxkID0gVHdlZW4uZGVsYXllZENhbGwoMCwgY2hpbGQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMgIT09IGNoaWxkID8gX2FkZFRvVGltZWxpbmUodGhpcywgY2hpbGQsIHBvc2l0aW9uKSA6IHRoaXM7IC8vZG9uJ3QgYWxsb3cgYSB0aW1lbGluZSB0byBiZSBhZGRlZCB0byBpdHNlbGYgYXMgYSBjaGlsZCFcbiAgfTtcblxuICBfcHJvdG8yLmdldENoaWxkcmVuID0gZnVuY3Rpb24gZ2V0Q2hpbGRyZW4obmVzdGVkLCB0d2VlbnMsIHRpbWVsaW5lcywgaWdub3JlQmVmb3JlVGltZSkge1xuICAgIGlmIChuZXN0ZWQgPT09IHZvaWQgMCkge1xuICAgICAgbmVzdGVkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodHdlZW5zID09PSB2b2lkIDApIHtcbiAgICAgIHR3ZWVucyA9IHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRpbWVsaW5lcyA9PT0gdm9pZCAwKSB7XG4gICAgICB0aW1lbGluZXMgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmIChpZ25vcmVCZWZvcmVUaW1lID09PSB2b2lkIDApIHtcbiAgICAgIGlnbm9yZUJlZm9yZVRpbWUgPSAtX2JpZ051bTtcbiAgICB9XG5cbiAgICB2YXIgYSA9IFtdLFxuICAgICAgICBjaGlsZCA9IHRoaXMuX2ZpcnN0O1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBpZiAoY2hpbGQuX3N0YXJ0ID49IGlnbm9yZUJlZm9yZVRpbWUpIHtcbiAgICAgICAgaWYgKGNoaWxkIGluc3RhbmNlb2YgVHdlZW4pIHtcbiAgICAgICAgICB0d2VlbnMgJiYgYS5wdXNoKGNoaWxkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aW1lbGluZXMgJiYgYS5wdXNoKGNoaWxkKTtcbiAgICAgICAgICBuZXN0ZWQgJiYgYS5wdXNoLmFwcGx5KGEsIGNoaWxkLmdldENoaWxkcmVuKHRydWUsIHR3ZWVucywgdGltZWxpbmVzKSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY2hpbGQgPSBjaGlsZC5fbmV4dDtcbiAgICB9XG5cbiAgICByZXR1cm4gYTtcbiAgfTtcblxuICBfcHJvdG8yLmdldEJ5SWQgPSBmdW5jdGlvbiBnZXRCeUlkKGlkKSB7XG4gICAgdmFyIGFuaW1hdGlvbnMgPSB0aGlzLmdldENoaWxkcmVuKDEsIDEsIDEpLFxuICAgICAgICBpID0gYW5pbWF0aW9ucy5sZW5ndGg7XG5cbiAgICB3aGlsZSAoaS0tKSB7XG4gICAgICBpZiAoYW5pbWF0aW9uc1tpXS52YXJzLmlkID09PSBpZCkge1xuICAgICAgICByZXR1cm4gYW5pbWF0aW9uc1tpXTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgX3Byb3RvMi5yZW1vdmUgPSBmdW5jdGlvbiByZW1vdmUoY2hpbGQpIHtcbiAgICBpZiAoX2lzU3RyaW5nKGNoaWxkKSkge1xuICAgICAgcmV0dXJuIHRoaXMucmVtb3ZlTGFiZWwoY2hpbGQpO1xuICAgIH1cblxuICAgIGlmIChfaXNGdW5jdGlvbihjaGlsZCkpIHtcbiAgICAgIHJldHVybiB0aGlzLmtpbGxUd2VlbnNPZihjaGlsZCk7XG4gICAgfVxuXG4gICAgY2hpbGQucGFyZW50ID09PSB0aGlzICYmIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSh0aGlzLCBjaGlsZCk7XG5cbiAgICBpZiAoY2hpbGQgPT09IHRoaXMuX3JlY2VudCkge1xuICAgICAgdGhpcy5fcmVjZW50ID0gdGhpcy5fbGFzdDtcbiAgICB9XG5cbiAgICByZXR1cm4gX3VuY2FjaGUodGhpcyk7XG4gIH07XG5cbiAgX3Byb3RvMi50b3RhbFRpbWUgPSBmdW5jdGlvbiB0b3RhbFRpbWUoX3RvdGFsVGltZTIsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fdFRpbWU7XG4gICAgfVxuXG4gICAgdGhpcy5fZm9yY2luZyA9IDE7XG5cbiAgICBpZiAoIXRoaXMuX2RwICYmIHRoaXMuX3RzKSB7XG4gICAgICAvL3NwZWNpYWwgY2FzZSBmb3IgdGhlIGdsb2JhbCB0aW1lbGluZSAob3IgYW55IG90aGVyIHRoYXQgaGFzIG5vIHBhcmVudCBvciBkZXRhY2hlZCBwYXJlbnQpLlxuICAgICAgdGhpcy5fc3RhcnQgPSBfcm91bmRQcmVjaXNlKF90aWNrZXIudGltZSAtICh0aGlzLl90cyA+IDAgPyBfdG90YWxUaW1lMiAvIHRoaXMuX3RzIDogKHRoaXMudG90YWxEdXJhdGlvbigpIC0gX3RvdGFsVGltZTIpIC8gLXRoaXMuX3RzKSk7XG4gICAgfVxuXG4gICAgX0FuaW1hdGlvbi5wcm90b3R5cGUudG90YWxUaW1lLmNhbGwodGhpcywgX3RvdGFsVGltZTIsIHN1cHByZXNzRXZlbnRzKTtcblxuICAgIHRoaXMuX2ZvcmNpbmcgPSAwO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuYWRkTGFiZWwgPSBmdW5jdGlvbiBhZGRMYWJlbChsYWJlbCwgcG9zaXRpb24pIHtcbiAgICB0aGlzLmxhYmVsc1tsYWJlbF0gPSBfcGFyc2VQb3NpdGlvbih0aGlzLCBwb3NpdGlvbik7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMi5yZW1vdmVMYWJlbCA9IGZ1bmN0aW9uIHJlbW92ZUxhYmVsKGxhYmVsKSB7XG4gICAgZGVsZXRlIHRoaXMubGFiZWxzW2xhYmVsXTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmFkZFBhdXNlID0gZnVuY3Rpb24gYWRkUGF1c2UocG9zaXRpb24sIGNhbGxiYWNrLCBwYXJhbXMpIHtcbiAgICB2YXIgdCA9IFR3ZWVuLmRlbGF5ZWRDYWxsKDAsIGNhbGxiYWNrIHx8IF9lbXB0eUZ1bmMsIHBhcmFtcyk7XG4gICAgdC5kYXRhID0gXCJpc1BhdXNlXCI7XG4gICAgdGhpcy5faGFzUGF1c2UgPSAxO1xuICAgIHJldHVybiBfYWRkVG9UaW1lbGluZSh0aGlzLCB0LCBfcGFyc2VQb3NpdGlvbih0aGlzLCBwb3NpdGlvbikpO1xuICB9O1xuXG4gIF9wcm90bzIucmVtb3ZlUGF1c2UgPSBmdW5jdGlvbiByZW1vdmVQYXVzZShwb3NpdGlvbikge1xuICAgIHZhciBjaGlsZCA9IHRoaXMuX2ZpcnN0O1xuICAgIHBvc2l0aW9uID0gX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pO1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBpZiAoY2hpbGQuX3N0YXJ0ID09PSBwb3NpdGlvbiAmJiBjaGlsZC5kYXRhID09PSBcImlzUGF1c2VcIikge1xuICAgICAgICBfcmVtb3ZlRnJvbVBhcmVudChjaGlsZCk7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuICB9O1xuXG4gIF9wcm90bzIua2lsbFR3ZWVuc09mID0gZnVuY3Rpb24ga2lsbFR3ZWVuc09mKHRhcmdldHMsIHByb3BzLCBvbmx5QWN0aXZlKSB7XG4gICAgdmFyIHR3ZWVucyA9IHRoaXMuZ2V0VHdlZW5zT2YodGFyZ2V0cywgb25seUFjdGl2ZSksXG4gICAgICAgIGkgPSB0d2VlbnMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSkge1xuICAgICAgX292ZXJ3cml0aW5nVHdlZW4gIT09IHR3ZWVuc1tpXSAmJiB0d2VlbnNbaV0ua2lsbCh0YXJnZXRzLCBwcm9wcyk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMi5nZXRUd2VlbnNPZiA9IGZ1bmN0aW9uIGdldFR3ZWVuc09mKHRhcmdldHMsIG9ubHlBY3RpdmUpIHtcbiAgICB2YXIgYSA9IFtdLFxuICAgICAgICBwYXJzZWRUYXJnZXRzID0gdG9BcnJheSh0YXJnZXRzKSxcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdCxcbiAgICAgICAgaXNHbG9iYWxUaW1lID0gX2lzTnVtYmVyKG9ubHlBY3RpdmUpLFxuICAgICAgICAvLyBhIG51bWJlciBpcyBpbnRlcnByZXRlZCBhcyBhIGdsb2JhbCB0aW1lLiBJZiB0aGUgYW5pbWF0aW9uIHNwYW5zXG4gICAgY2hpbGRyZW47XG5cbiAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgIGlmIChjaGlsZCBpbnN0YW5jZW9mIFR3ZWVuKSB7XG4gICAgICAgIGlmIChfYXJyYXlDb250YWluc0FueShjaGlsZC5fdGFyZ2V0cywgcGFyc2VkVGFyZ2V0cykgJiYgKGlzR2xvYmFsVGltZSA/ICghX292ZXJ3cml0aW5nVHdlZW4gfHwgY2hpbGQuX2luaXR0ZWQgJiYgY2hpbGQuX3RzKSAmJiBjaGlsZC5nbG9iYWxUaW1lKDApIDw9IG9ubHlBY3RpdmUgJiYgY2hpbGQuZ2xvYmFsVGltZShjaGlsZC50b3RhbER1cmF0aW9uKCkpID4gb25seUFjdGl2ZSA6ICFvbmx5QWN0aXZlIHx8IGNoaWxkLmlzQWN0aXZlKCkpKSB7XG4gICAgICAgICAgLy8gbm90ZTogaWYgdGhpcyBpcyBmb3Igb3ZlcndyaXRpbmcsIGl0IHNob3VsZCBvbmx5IGJlIGZvciB0d2VlbnMgdGhhdCBhcmVuJ3QgcGF1c2VkIGFuZCBhcmUgaW5pdHRlZC5cbiAgICAgICAgICBhLnB1c2goY2hpbGQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKChjaGlsZHJlbiA9IGNoaWxkLmdldFR3ZWVuc09mKHBhcnNlZFRhcmdldHMsIG9ubHlBY3RpdmUpKS5sZW5ndGgpIHtcbiAgICAgICAgYS5wdXNoLmFwcGx5KGEsIGNoaWxkcmVuKTtcbiAgICAgIH1cblxuICAgICAgY2hpbGQgPSBjaGlsZC5fbmV4dDtcbiAgICB9XG5cbiAgICByZXR1cm4gYTtcbiAgfSAvLyBwb3RlbnRpYWwgZnV0dXJlIGZlYXR1cmUgLSB0YXJnZXRzKCkgb24gdGltZWxpbmVzXG4gIC8vIHRhcmdldHMoKSB7XG4gIC8vIFx0bGV0IHJlc3VsdCA9IFtdO1xuICAvLyBcdHRoaXMuZ2V0Q2hpbGRyZW4odHJ1ZSwgdHJ1ZSwgZmFsc2UpLmZvckVhY2godCA9PiByZXN1bHQucHVzaCguLi50LnRhcmdldHMoKSkpO1xuICAvLyBcdHJldHVybiByZXN1bHQuZmlsdGVyKCh2LCBpKSA9PiByZXN1bHQuaW5kZXhPZih2KSA9PT0gaSk7XG4gIC8vIH1cbiAgO1xuXG4gIF9wcm90bzIudHdlZW5UbyA9IGZ1bmN0aW9uIHR3ZWVuVG8ocG9zaXRpb24sIHZhcnMpIHtcbiAgICB2YXJzID0gdmFycyB8fCB7fTtcblxuICAgIHZhciB0bCA9IHRoaXMsXG4gICAgICAgIGVuZFRpbWUgPSBfcGFyc2VQb3NpdGlvbih0bCwgcG9zaXRpb24pLFxuICAgICAgICBfdmFycyA9IHZhcnMsXG4gICAgICAgIHN0YXJ0QXQgPSBfdmFycy5zdGFydEF0LFxuICAgICAgICBfb25TdGFydCA9IF92YXJzLm9uU3RhcnQsXG4gICAgICAgIG9uU3RhcnRQYXJhbXMgPSBfdmFycy5vblN0YXJ0UGFyYW1zLFxuICAgICAgICBpbW1lZGlhdGVSZW5kZXIgPSBfdmFycy5pbW1lZGlhdGVSZW5kZXIsXG4gICAgICAgIGluaXR0ZWQsXG4gICAgICAgIHR3ZWVuID0gVHdlZW4udG8odGwsIF9zZXREZWZhdWx0cyh7XG4gICAgICBlYXNlOiB2YXJzLmVhc2UgfHwgXCJub25lXCIsXG4gICAgICBsYXp5OiBmYWxzZSxcbiAgICAgIGltbWVkaWF0ZVJlbmRlcjogZmFsc2UsXG4gICAgICB0aW1lOiBlbmRUaW1lLFxuICAgICAgb3ZlcndyaXRlOiBcImF1dG9cIixcbiAgICAgIGR1cmF0aW9uOiB2YXJzLmR1cmF0aW9uIHx8IE1hdGguYWJzKChlbmRUaW1lIC0gKHN0YXJ0QXQgJiYgXCJ0aW1lXCIgaW4gc3RhcnRBdCA/IHN0YXJ0QXQudGltZSA6IHRsLl90aW1lKSkgLyB0bC50aW1lU2NhbGUoKSkgfHwgX3RpbnlOdW0sXG4gICAgICBvblN0YXJ0OiBmdW5jdGlvbiBvblN0YXJ0KCkge1xuICAgICAgICB0bC5wYXVzZSgpO1xuXG4gICAgICAgIGlmICghaW5pdHRlZCkge1xuICAgICAgICAgIHZhciBkdXJhdGlvbiA9IHZhcnMuZHVyYXRpb24gfHwgTWF0aC5hYnMoKGVuZFRpbWUgLSAoc3RhcnRBdCAmJiBcInRpbWVcIiBpbiBzdGFydEF0ID8gc3RhcnRBdC50aW1lIDogdGwuX3RpbWUpKSAvIHRsLnRpbWVTY2FsZSgpKTtcbiAgICAgICAgICB0d2Vlbi5fZHVyICE9PSBkdXJhdGlvbiAmJiBfc2V0RHVyYXRpb24odHdlZW4sIGR1cmF0aW9uLCAwLCAxKS5yZW5kZXIodHdlZW4uX3RpbWUsIHRydWUsIHRydWUpO1xuICAgICAgICAgIGluaXR0ZWQgPSAxO1xuICAgICAgICB9XG5cbiAgICAgICAgX29uU3RhcnQgJiYgX29uU3RhcnQuYXBwbHkodHdlZW4sIG9uU3RhcnRQYXJhbXMgfHwgW10pOyAvL2luIGNhc2UgdGhlIHVzZXIgaGFkIGFuIG9uU3RhcnQgaW4gdGhlIHZhcnMgLSB3ZSBkb24ndCB3YW50IHRvIG92ZXJ3cml0ZSBpdC5cbiAgICAgIH1cbiAgICB9LCB2YXJzKSk7XG5cbiAgICByZXR1cm4gaW1tZWRpYXRlUmVuZGVyID8gdHdlZW4ucmVuZGVyKDApIDogdHdlZW47XG4gIH07XG5cbiAgX3Byb3RvMi50d2VlbkZyb21UbyA9IGZ1bmN0aW9uIHR3ZWVuRnJvbVRvKGZyb21Qb3NpdGlvbiwgdG9Qb3NpdGlvbiwgdmFycykge1xuICAgIHJldHVybiB0aGlzLnR3ZWVuVG8odG9Qb3NpdGlvbiwgX3NldERlZmF1bHRzKHtcbiAgICAgIHN0YXJ0QXQ6IHtcbiAgICAgICAgdGltZTogX3BhcnNlUG9zaXRpb24odGhpcywgZnJvbVBvc2l0aW9uKVxuICAgICAgfVxuICAgIH0sIHZhcnMpKTtcbiAgfTtcblxuICBfcHJvdG8yLnJlY2VudCA9IGZ1bmN0aW9uIHJlY2VudCgpIHtcbiAgICByZXR1cm4gdGhpcy5fcmVjZW50O1xuICB9O1xuXG4gIF9wcm90bzIubmV4dExhYmVsID0gZnVuY3Rpb24gbmV4dExhYmVsKGFmdGVyVGltZSkge1xuICAgIGlmIChhZnRlclRpbWUgPT09IHZvaWQgMCkge1xuICAgICAgYWZ0ZXJUaW1lID0gdGhpcy5fdGltZTtcbiAgICB9XG5cbiAgICByZXR1cm4gX2dldExhYmVsSW5EaXJlY3Rpb24odGhpcywgX3BhcnNlUG9zaXRpb24odGhpcywgYWZ0ZXJUaW1lKSk7XG4gIH07XG5cbiAgX3Byb3RvMi5wcmV2aW91c0xhYmVsID0gZnVuY3Rpb24gcHJldmlvdXNMYWJlbChiZWZvcmVUaW1lKSB7XG4gICAgaWYgKGJlZm9yZVRpbWUgPT09IHZvaWQgMCkge1xuICAgICAgYmVmb3JlVGltZSA9IHRoaXMuX3RpbWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIF9nZXRMYWJlbEluRGlyZWN0aW9uKHRoaXMsIF9wYXJzZVBvc2l0aW9uKHRoaXMsIGJlZm9yZVRpbWUpLCAxKTtcbiAgfTtcblxuICBfcHJvdG8yLmN1cnJlbnRMYWJlbCA9IGZ1bmN0aW9uIGN1cnJlbnRMYWJlbCh2YWx1ZSkge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gdGhpcy5zZWVrKHZhbHVlLCB0cnVlKSA6IHRoaXMucHJldmlvdXNMYWJlbCh0aGlzLl90aW1lICsgX3RpbnlOdW0pO1xuICB9O1xuXG4gIF9wcm90bzIuc2hpZnRDaGlsZHJlbiA9IGZ1bmN0aW9uIHNoaWZ0Q2hpbGRyZW4oYW1vdW50LCBhZGp1c3RMYWJlbHMsIGlnbm9yZUJlZm9yZVRpbWUpIHtcbiAgICBpZiAoaWdub3JlQmVmb3JlVGltZSA9PT0gdm9pZCAwKSB7XG4gICAgICBpZ25vcmVCZWZvcmVUaW1lID0gMDtcbiAgICB9XG5cbiAgICB2YXIgY2hpbGQgPSB0aGlzLl9maXJzdCxcbiAgICAgICAgbGFiZWxzID0gdGhpcy5sYWJlbHMsXG4gICAgICAgIHA7XG4gICAgYW1vdW50ID0gX3JvdW5kUHJlY2lzZShhbW91bnQpO1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBpZiAoY2hpbGQuX3N0YXJ0ID49IGlnbm9yZUJlZm9yZVRpbWUpIHtcbiAgICAgICAgY2hpbGQuX3N0YXJ0ICs9IGFtb3VudDtcbiAgICAgICAgY2hpbGQuX2VuZCArPSBhbW91bnQ7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgaWYgKGFkanVzdExhYmVscykge1xuICAgICAgZm9yIChwIGluIGxhYmVscykge1xuICAgICAgICBpZiAobGFiZWxzW3BdID49IGlnbm9yZUJlZm9yZVRpbWUpIHtcbiAgICAgICAgICBsYWJlbHNbcF0gKz0gYW1vdW50O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIF91bmNhY2hlKHRoaXMpO1xuICB9O1xuXG4gIF9wcm90bzIuaW52YWxpZGF0ZSA9IGZ1bmN0aW9uIGludmFsaWRhdGUoc29mdCkge1xuICAgIHZhciBjaGlsZCA9IHRoaXMuX2ZpcnN0O1xuICAgIHRoaXMuX2xvY2sgPSAwO1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBjaGlsZC5pbnZhbGlkYXRlKHNvZnQpO1xuICAgICAgY2hpbGQgPSBjaGlsZC5fbmV4dDtcbiAgICB9XG5cbiAgICByZXR1cm4gX0FuaW1hdGlvbi5wcm90b3R5cGUuaW52YWxpZGF0ZS5jYWxsKHRoaXMsIHNvZnQpO1xuICB9O1xuXG4gIF9wcm90bzIuY2xlYXIgPSBmdW5jdGlvbiBjbGVhcihpbmNsdWRlTGFiZWxzKSB7XG4gICAgaWYgKGluY2x1ZGVMYWJlbHMgPT09IHZvaWQgMCkge1xuICAgICAgaW5jbHVkZUxhYmVscyA9IHRydWU7XG4gICAgfVxuXG4gICAgdmFyIGNoaWxkID0gdGhpcy5fZmlyc3QsXG4gICAgICAgIG5leHQ7XG5cbiAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgIG5leHQgPSBjaGlsZC5fbmV4dDtcbiAgICAgIHRoaXMucmVtb3ZlKGNoaWxkKTtcbiAgICAgIGNoaWxkID0gbmV4dDtcbiAgICB9XG5cbiAgICB0aGlzLl9kcCAmJiAodGhpcy5fdGltZSA9IHRoaXMuX3RUaW1lID0gdGhpcy5fcFRpbWUgPSAwKTtcbiAgICBpbmNsdWRlTGFiZWxzICYmICh0aGlzLmxhYmVscyA9IHt9KTtcbiAgICByZXR1cm4gX3VuY2FjaGUodGhpcyk7XG4gIH07XG5cbiAgX3Byb3RvMi50b3RhbER1cmF0aW9uID0gZnVuY3Rpb24gdG90YWxEdXJhdGlvbih2YWx1ZSkge1xuICAgIHZhciBtYXggPSAwLFxuICAgICAgICBzZWxmID0gdGhpcyxcbiAgICAgICAgY2hpbGQgPSBzZWxmLl9sYXN0LFxuICAgICAgICBwcmV2U3RhcnQgPSBfYmlnTnVtLFxuICAgICAgICBwcmV2LFxuICAgICAgICBzdGFydCxcbiAgICAgICAgcGFyZW50O1xuXG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiBzZWxmLnRpbWVTY2FsZSgoc2VsZi5fcmVwZWF0IDwgMCA/IHNlbGYuZHVyYXRpb24oKSA6IHNlbGYudG90YWxEdXJhdGlvbigpKSAvIChzZWxmLnJldmVyc2VkKCkgPyAtdmFsdWUgOiB2YWx1ZSkpO1xuICAgIH1cblxuICAgIGlmIChzZWxmLl9kaXJ0eSkge1xuICAgICAgcGFyZW50ID0gc2VsZi5wYXJlbnQ7XG5cbiAgICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgICBwcmV2ID0gY2hpbGQuX3ByZXY7IC8vcmVjb3JkIGl0IGhlcmUgaW4gY2FzZSB0aGUgdHdlZW4gY2hhbmdlcyBwb3NpdGlvbiBpbiB0aGUgc2VxdWVuY2UuLi5cblxuICAgICAgICBjaGlsZC5fZGlydHkgJiYgY2hpbGQudG90YWxEdXJhdGlvbigpOyAvL2NvdWxkIGNoYW5nZSB0aGUgdHdlZW4uX3N0YXJ0VGltZSwgc28gbWFrZSBzdXJlIHRoZSBhbmltYXRpb24ncyBjYWNoZSBpcyBjbGVhbiBiZWZvcmUgYW5hbHl6aW5nIGl0LlxuXG4gICAgICAgIHN0YXJ0ID0gY2hpbGQuX3N0YXJ0O1xuXG4gICAgICAgIGlmIChzdGFydCA+IHByZXZTdGFydCAmJiBzZWxmLl9zb3J0ICYmIGNoaWxkLl90cyAmJiAhc2VsZi5fbG9jaykge1xuICAgICAgICAgIC8vaW4gY2FzZSBvbmUgb2YgdGhlIHR3ZWVucyBzaGlmdGVkIG91dCBvZiBvcmRlciwgaXQgbmVlZHMgdG8gYmUgcmUtaW5zZXJ0ZWQgaW50byB0aGUgY29ycmVjdCBwb3NpdGlvbiBpbiB0aGUgc2VxdWVuY2VcbiAgICAgICAgICBzZWxmLl9sb2NrID0gMTsgLy9wcmV2ZW50IGVuZGxlc3MgcmVjdXJzaXZlIGNhbGxzIC0gdGhlcmUgYXJlIG1ldGhvZHMgdGhhdCBnZXQgdHJpZ2dlcmVkIHRoYXQgY2hlY2sgZHVyYXRpb24vdG90YWxEdXJhdGlvbiB3aGVuIHdlIGFkZCgpLlxuXG4gICAgICAgICAgX2FkZFRvVGltZWxpbmUoc2VsZiwgY2hpbGQsIHN0YXJ0IC0gY2hpbGQuX2RlbGF5LCAxKS5fbG9jayA9IDA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcHJldlN0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc3RhcnQgPCAwICYmIGNoaWxkLl90cykge1xuICAgICAgICAgIC8vY2hpbGRyZW4gYXJlbid0IGFsbG93ZWQgdG8gaGF2ZSBuZWdhdGl2ZSBzdGFydFRpbWVzIHVubGVzcyBzbW9vdGhDaGlsZFRpbWluZyBpcyB0cnVlLCBzbyBhZGp1c3QgaGVyZSBpZiBvbmUgaXMgZm91bmQuXG4gICAgICAgICAgbWF4IC09IHN0YXJ0O1xuXG4gICAgICAgICAgaWYgKCFwYXJlbnQgJiYgIXNlbGYuX2RwIHx8IHBhcmVudCAmJiBwYXJlbnQuc21vb3RoQ2hpbGRUaW1pbmcpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXJ0ICs9IF9yb3VuZFByZWNpc2Uoc3RhcnQgLyBzZWxmLl90cyk7XG4gICAgICAgICAgICBzZWxmLl90aW1lIC09IHN0YXJ0O1xuICAgICAgICAgICAgc2VsZi5fdFRpbWUgLT0gc3RhcnQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5zaGlmdENoaWxkcmVuKC1zdGFydCwgZmFsc2UsIC0xZTk5OSk7XG4gICAgICAgICAgcHJldlN0YXJ0ID0gMDtcbiAgICAgICAgfVxuXG4gICAgICAgIGNoaWxkLl9lbmQgPiBtYXggJiYgY2hpbGQuX3RzICYmIChtYXggPSBjaGlsZC5fZW5kKTtcbiAgICAgICAgY2hpbGQgPSBwcmV2O1xuICAgICAgfVxuXG4gICAgICBfc2V0RHVyYXRpb24oc2VsZiwgc2VsZiA9PT0gX2dsb2JhbFRpbWVsaW5lICYmIHNlbGYuX3RpbWUgPiBtYXggPyBzZWxmLl90aW1lIDogbWF4LCAxLCAxKTtcblxuICAgICAgc2VsZi5fZGlydHkgPSAwO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmLl90RHVyO1xuICB9O1xuXG4gIFRpbWVsaW5lLnVwZGF0ZVJvb3QgPSBmdW5jdGlvbiB1cGRhdGVSb290KHRpbWUpIHtcbiAgICBpZiAoX2dsb2JhbFRpbWVsaW5lLl90cykge1xuICAgICAgX2xhenlTYWZlUmVuZGVyKF9nbG9iYWxUaW1lbGluZSwgX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUodGltZSwgX2dsb2JhbFRpbWVsaW5lKSk7XG5cbiAgICAgIF9sYXN0UmVuZGVyZWRGcmFtZSA9IF90aWNrZXIuZnJhbWU7XG4gICAgfVxuXG4gICAgaWYgKF90aWNrZXIuZnJhbWUgPj0gX25leHRHQ0ZyYW1lKSB7XG4gICAgICBfbmV4dEdDRnJhbWUgKz0gX2NvbmZpZy5hdXRvU2xlZXAgfHwgMTIwO1xuICAgICAgdmFyIGNoaWxkID0gX2dsb2JhbFRpbWVsaW5lLl9maXJzdDtcbiAgICAgIGlmICghY2hpbGQgfHwgIWNoaWxkLl90cykgaWYgKF9jb25maWcuYXV0b1NsZWVwICYmIF90aWNrZXIuX2xpc3RlbmVycy5sZW5ndGggPCAyKSB7XG4gICAgICAgIHdoaWxlIChjaGlsZCAmJiAhY2hpbGQuX3RzKSB7XG4gICAgICAgICAgY2hpbGQgPSBjaGlsZC5fbmV4dDtcbiAgICAgICAgfVxuXG4gICAgICAgIGNoaWxkIHx8IF90aWNrZXIuc2xlZXAoKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcmV0dXJuIFRpbWVsaW5lO1xufShBbmltYXRpb24pO1xuXG5fc2V0RGVmYXVsdHMoVGltZWxpbmUucHJvdG90eXBlLCB7XG4gIF9sb2NrOiAwLFxuICBfaGFzUGF1c2U6IDAsXG4gIF9mb3JjaW5nOiAwXG59KTtcblxudmFyIF9hZGRDb21wbGV4U3RyaW5nUHJvcFR3ZWVuID0gZnVuY3Rpb24gX2FkZENvbXBsZXhTdHJpbmdQcm9wVHdlZW4odGFyZ2V0LCBwcm9wLCBzdGFydCwgZW5kLCBzZXR0ZXIsIHN0cmluZ0ZpbHRlciwgZnVuY1BhcmFtKSB7XG4gIC8vbm90ZTogd2UgY2FsbCBfYWRkQ29tcGxleFN0cmluZ1Byb3BUd2Vlbi5jYWxsKHR3ZWVuSW5zdGFuY2UuLi4pIHRvIGVuc3VyZSB0aGF0IGl0J3Mgc2NvcGVkIHByb3Blcmx5LiBXZSBtYXkgY2FsbCBpdCBmcm9tIHdpdGhpbiBhIHBsdWdpbiB0b28sIHRodXMgXCJ0aGlzXCIgd291bGQgcmVmZXIgdG8gdGhlIHBsdWdpbi5cbiAgdmFyIHB0ID0gbmV3IFByb3BUd2Vlbih0aGlzLl9wdCwgdGFyZ2V0LCBwcm9wLCAwLCAxLCBfcmVuZGVyQ29tcGxleFN0cmluZywgbnVsbCwgc2V0dGVyKSxcbiAgICAgIGluZGV4ID0gMCxcbiAgICAgIG1hdGNoSW5kZXggPSAwLFxuICAgICAgcmVzdWx0LFxuICAgICAgc3RhcnROdW1zLFxuICAgICAgY29sb3IsXG4gICAgICBlbmROdW0sXG4gICAgICBjaHVuayxcbiAgICAgIHN0YXJ0TnVtLFxuICAgICAgaGFzUmFuZG9tLFxuICAgICAgYTtcbiAgcHQuYiA9IHN0YXJ0O1xuICBwdC5lID0gZW5kO1xuICBzdGFydCArPSBcIlwiOyAvL2Vuc3VyZSB2YWx1ZXMgYXJlIHN0cmluZ3NcblxuICBlbmQgKz0gXCJcIjtcblxuICBpZiAoaGFzUmFuZG9tID0gfmVuZC5pbmRleE9mKFwicmFuZG9tKFwiKSkge1xuICAgIGVuZCA9IF9yZXBsYWNlUmFuZG9tKGVuZCk7XG4gIH1cblxuICBpZiAoc3RyaW5nRmlsdGVyKSB7XG4gICAgYSA9IFtzdGFydCwgZW5kXTtcbiAgICBzdHJpbmdGaWx0ZXIoYSwgdGFyZ2V0LCBwcm9wKTsgLy9wYXNzIGFuIGFycmF5IHdpdGggdGhlIHN0YXJ0aW5nIGFuZCBlbmRpbmcgdmFsdWVzIGFuZCBsZXQgdGhlIGZpbHRlciBkbyB3aGF0ZXZlciBpdCBuZWVkcyB0byB0aGUgdmFsdWVzLlxuXG4gICAgc3RhcnQgPSBhWzBdO1xuICAgIGVuZCA9IGFbMV07XG4gIH1cblxuICBzdGFydE51bXMgPSBzdGFydC5tYXRjaChfY29tcGxleFN0cmluZ051bUV4cCkgfHwgW107XG5cbiAgd2hpbGUgKHJlc3VsdCA9IF9jb21wbGV4U3RyaW5nTnVtRXhwLmV4ZWMoZW5kKSkge1xuICAgIGVuZE51bSA9IHJlc3VsdFswXTtcbiAgICBjaHVuayA9IGVuZC5zdWJzdHJpbmcoaW5kZXgsIHJlc3VsdC5pbmRleCk7XG5cbiAgICBpZiAoY29sb3IpIHtcbiAgICAgIGNvbG9yID0gKGNvbG9yICsgMSkgJSA1O1xuICAgIH0gZWxzZSBpZiAoY2h1bmsuc3Vic3RyKC01KSA9PT0gXCJyZ2JhKFwiKSB7XG4gICAgICBjb2xvciA9IDE7XG4gICAgfVxuXG4gICAgaWYgKGVuZE51bSAhPT0gc3RhcnROdW1zW21hdGNoSW5kZXgrK10pIHtcbiAgICAgIHN0YXJ0TnVtID0gcGFyc2VGbG9hdChzdGFydE51bXNbbWF0Y2hJbmRleCAtIDFdKSB8fCAwOyAvL3RoZXNlIG5lc3RlZCBQcm9wVHdlZW5zIGFyZSBoYW5kbGVkIGluIGEgc3BlY2lhbCB3YXkgLSB3ZSdsbCBuZXZlciBhY3R1YWxseSBjYWxsIGEgcmVuZGVyIG9yIHNldHRlciBtZXRob2Qgb24gdGhlbS4gV2UnbGwganVzdCBsb29wIHRocm91Z2ggdGhlbSBpbiB0aGUgcGFyZW50IGNvbXBsZXggc3RyaW5nIFByb3BUd2VlbidzIHJlbmRlciBtZXRob2QuXG5cbiAgICAgIHB0Ll9wdCA9IHtcbiAgICAgICAgX25leHQ6IHB0Ll9wdCxcbiAgICAgICAgcDogY2h1bmsgfHwgbWF0Y2hJbmRleCA9PT0gMSA/IGNodW5rIDogXCIsXCIsXG4gICAgICAgIC8vbm90ZTogU1ZHIHNwZWMgYWxsb3dzIG9taXNzaW9uIG9mIGNvbW1hL3NwYWNlIHdoZW4gYSBuZWdhdGl2ZSBzaWduIGlzIHdlZGdlZCBiZXR3ZWVuIHR3byBudW1iZXJzLCBsaWtlIDIuNS01LjMgaW5zdGVhZCBvZiAyLjUsLTUuMyBidXQgd2hlbiB0d2VlbmluZywgdGhlIG5lZ2F0aXZlIHZhbHVlIG1heSBzd2l0Y2ggdG8gcG9zaXRpdmUsIHNvIHdlIGluc2VydCB0aGUgY29tbWEganVzdCBpbiBjYXNlLlxuICAgICAgICBzOiBzdGFydE51bSxcbiAgICAgICAgYzogZW5kTnVtLmNoYXJBdCgxKSA9PT0gXCI9XCIgPyBfcGFyc2VSZWxhdGl2ZShzdGFydE51bSwgZW5kTnVtKSAtIHN0YXJ0TnVtIDogcGFyc2VGbG9hdChlbmROdW0pIC0gc3RhcnROdW0sXG4gICAgICAgIG06IGNvbG9yICYmIGNvbG9yIDwgNCA/IE1hdGgucm91bmQgOiAwXG4gICAgICB9O1xuICAgICAgaW5kZXggPSBfY29tcGxleFN0cmluZ051bUV4cC5sYXN0SW5kZXg7XG4gICAgfVxuICB9XG5cbiAgcHQuYyA9IGluZGV4IDwgZW5kLmxlbmd0aCA/IGVuZC5zdWJzdHJpbmcoaW5kZXgsIGVuZC5sZW5ndGgpIDogXCJcIjsgLy93ZSB1c2UgdGhlIFwiY1wiIG9mIHRoZSBQcm9wVHdlZW4gdG8gc3RvcmUgdGhlIGZpbmFsIHBhcnQgb2YgdGhlIHN0cmluZyAoYWZ0ZXIgdGhlIGxhc3QgbnVtYmVyKVxuXG4gIHB0LmZwID0gZnVuY1BhcmFtO1xuXG4gIGlmIChfcmVsRXhwLnRlc3QoZW5kKSB8fCBoYXNSYW5kb20pIHtcbiAgICBwdC5lID0gMDsgLy9pZiB0aGUgZW5kIHN0cmluZyBjb250YWlucyByZWxhdGl2ZSB2YWx1ZXMgb3IgZHluYW1pYyByYW5kb20oLi4uKSB2YWx1ZXMsIGRlbGV0ZSB0aGUgZW5kIGl0IHNvIHRoYXQgb24gdGhlIGZpbmFsIHJlbmRlciB3ZSBkb24ndCBhY3R1YWxseSBzZXQgaXQgdG8gdGhlIHN0cmluZyB3aXRoICs9IG9yIC09IGNoYXJhY3RlcnMgKGZvcmNlcyBpdCB0byB1c2UgdGhlIGNhbGN1bGF0ZWQgdmFsdWUpLlxuICB9XG5cbiAgdGhpcy5fcHQgPSBwdDsgLy9zdGFydCB0aGUgbGlua2VkIGxpc3Qgd2l0aCB0aGlzIG5ldyBQcm9wVHdlZW4uIFJlbWVtYmVyLCB3ZSBjYWxsIF9hZGRDb21wbGV4U3RyaW5nUHJvcFR3ZWVuLmNhbGwodHdlZW5JbnN0YW5jZS4uLikgdG8gZW5zdXJlIHRoYXQgaXQncyBzY29wZWQgcHJvcGVybHkuIFdlIG1heSBjYWxsIGl0IGZyb20gd2l0aGluIGEgcGx1Z2luIHRvbywgdGh1cyBcInRoaXNcIiB3b3VsZCByZWZlciB0byB0aGUgcGx1Z2luLlxuXG4gIHJldHVybiBwdDtcbn0sXG4gICAgX2FkZFByb3BUd2VlbiA9IGZ1bmN0aW9uIF9hZGRQcm9wVHdlZW4odGFyZ2V0LCBwcm9wLCBzdGFydCwgZW5kLCBpbmRleCwgdGFyZ2V0cywgbW9kaWZpZXIsIHN0cmluZ0ZpbHRlciwgZnVuY1BhcmFtLCBvcHRpb25hbCkge1xuICBfaXNGdW5jdGlvbihlbmQpICYmIChlbmQgPSBlbmQoaW5kZXggfHwgMCwgdGFyZ2V0LCB0YXJnZXRzKSk7XG4gIHZhciBjdXJyZW50VmFsdWUgPSB0YXJnZXRbcHJvcF0sXG4gICAgICBwYXJzZWRTdGFydCA9IHN0YXJ0ICE9PSBcImdldFwiID8gc3RhcnQgOiAhX2lzRnVuY3Rpb24oY3VycmVudFZhbHVlKSA/IGN1cnJlbnRWYWx1ZSA6IGZ1bmNQYXJhbSA/IHRhcmdldFtwcm9wLmluZGV4T2YoXCJzZXRcIikgfHwgIV9pc0Z1bmN0aW9uKHRhcmdldFtcImdldFwiICsgcHJvcC5zdWJzdHIoMyldKSA/IHByb3AgOiBcImdldFwiICsgcHJvcC5zdWJzdHIoMyldKGZ1bmNQYXJhbSkgOiB0YXJnZXRbcHJvcF0oKSxcbiAgICAgIHNldHRlciA9ICFfaXNGdW5jdGlvbihjdXJyZW50VmFsdWUpID8gX3NldHRlclBsYWluIDogZnVuY1BhcmFtID8gX3NldHRlckZ1bmNXaXRoUGFyYW0gOiBfc2V0dGVyRnVuYyxcbiAgICAgIHB0O1xuXG4gIGlmIChfaXNTdHJpbmcoZW5kKSkge1xuICAgIGlmICh+ZW5kLmluZGV4T2YoXCJyYW5kb20oXCIpKSB7XG4gICAgICBlbmQgPSBfcmVwbGFjZVJhbmRvbShlbmQpO1xuICAgIH1cblxuICAgIGlmIChlbmQuY2hhckF0KDEpID09PSBcIj1cIikge1xuICAgICAgcHQgPSBfcGFyc2VSZWxhdGl2ZShwYXJzZWRTdGFydCwgZW5kKSArIChnZXRVbml0KHBhcnNlZFN0YXJ0KSB8fCAwKTtcblxuICAgICAgaWYgKHB0IHx8IHB0ID09PSAwKSB7XG4gICAgICAgIC8vIHRvIGF2b2lkIGlzTmFOLCBsaWtlIGlmIHNvbWVvbmUgcGFzc2VzIGluIGEgdmFsdWUgbGlrZSBcIiE9IHdoYXRldmVyXCJcbiAgICAgICAgZW5kID0gcHQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaWYgKCFvcHRpb25hbCB8fCBwYXJzZWRTdGFydCAhPT0gZW5kIHx8IF9mb3JjZUFsbFByb3BUd2VlbnMpIHtcbiAgICBpZiAoIWlzTmFOKHBhcnNlZFN0YXJ0ICogZW5kKSAmJiBlbmQgIT09IFwiXCIpIHtcbiAgICAgIC8vIGZ1biBmYWN0OiBhbnkgbnVtYmVyIG11bHRpcGxpZWQgYnkgXCJcIiBpcyBldmFsdWF0ZWQgYXMgdGhlIG51bWJlciAwIVxuICAgICAgcHQgPSBuZXcgUHJvcFR3ZWVuKHRoaXMuX3B0LCB0YXJnZXQsIHByb3AsICtwYXJzZWRTdGFydCB8fCAwLCBlbmQgLSAocGFyc2VkU3RhcnQgfHwgMCksIHR5cGVvZiBjdXJyZW50VmFsdWUgPT09IFwiYm9vbGVhblwiID8gX3JlbmRlckJvb2xlYW4gOiBfcmVuZGVyUGxhaW4sIDAsIHNldHRlcik7XG4gICAgICBmdW5jUGFyYW0gJiYgKHB0LmZwID0gZnVuY1BhcmFtKTtcbiAgICAgIG1vZGlmaWVyICYmIHB0Lm1vZGlmaWVyKG1vZGlmaWVyLCB0aGlzLCB0YXJnZXQpO1xuICAgICAgcmV0dXJuIHRoaXMuX3B0ID0gcHQ7XG4gICAgfVxuXG4gICAgIWN1cnJlbnRWYWx1ZSAmJiAhKHByb3AgaW4gdGFyZ2V0KSAmJiBfbWlzc2luZ1BsdWdpbihwcm9wLCBlbmQpO1xuICAgIHJldHVybiBfYWRkQ29tcGxleFN0cmluZ1Byb3BUd2Vlbi5jYWxsKHRoaXMsIHRhcmdldCwgcHJvcCwgcGFyc2VkU3RhcnQsIGVuZCwgc2V0dGVyLCBzdHJpbmdGaWx0ZXIgfHwgX2NvbmZpZy5zdHJpbmdGaWx0ZXIsIGZ1bmNQYXJhbSk7XG4gIH1cbn0sXG4gICAgLy9jcmVhdGVzIGEgY29weSBvZiB0aGUgdmFycyBvYmplY3QgYW5kIHByb2Nlc3NlcyBhbnkgZnVuY3Rpb24tYmFzZWQgdmFsdWVzIChwdXR0aW5nIHRoZSByZXN1bHRpbmcgdmFsdWVzIGRpcmVjdGx5IGludG8gdGhlIGNvcHkpIGFzIHdlbGwgYXMgc3RyaW5ncyB3aXRoIFwicmFuZG9tKClcIiBpbiB0aGVtLiBJdCBkb2VzIE5PVCBwcm9jZXNzIHJlbGF0aXZlIHZhbHVlcy5cbl9wcm9jZXNzVmFycyA9IGZ1bmN0aW9uIF9wcm9jZXNzVmFycyh2YXJzLCBpbmRleCwgdGFyZ2V0LCB0YXJnZXRzLCB0d2Vlbikge1xuICBfaXNGdW5jdGlvbih2YXJzKSAmJiAodmFycyA9IF9wYXJzZUZ1bmNPclN0cmluZyh2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykpO1xuXG4gIGlmICghX2lzT2JqZWN0KHZhcnMpIHx8IHZhcnMuc3R5bGUgJiYgdmFycy5ub2RlVHlwZSB8fCBfaXNBcnJheSh2YXJzKSB8fCBfaXNUeXBlZEFycmF5KHZhcnMpKSB7XG4gICAgcmV0dXJuIF9pc1N0cmluZyh2YXJzKSA/IF9wYXJzZUZ1bmNPclN0cmluZyh2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykgOiB2YXJzO1xuICB9XG5cbiAgdmFyIGNvcHkgPSB7fSxcbiAgICAgIHA7XG5cbiAgZm9yIChwIGluIHZhcnMpIHtcbiAgICBjb3B5W3BdID0gX3BhcnNlRnVuY09yU3RyaW5nKHZhcnNbcF0sIHR3ZWVuLCBpbmRleCwgdGFyZ2V0LCB0YXJnZXRzKTtcbiAgfVxuXG4gIHJldHVybiBjb3B5O1xufSxcbiAgICBfY2hlY2tQbHVnaW4gPSBmdW5jdGlvbiBfY2hlY2tQbHVnaW4ocHJvcGVydHksIHZhcnMsIHR3ZWVuLCBpbmRleCwgdGFyZ2V0LCB0YXJnZXRzKSB7XG4gIHZhciBwbHVnaW4sIHB0LCBwdExvb2t1cCwgaTtcblxuICBpZiAoX3BsdWdpbnNbcHJvcGVydHldICYmIChwbHVnaW4gPSBuZXcgX3BsdWdpbnNbcHJvcGVydHldKCkpLmluaXQodGFyZ2V0LCBwbHVnaW4ucmF3VmFycyA/IHZhcnNbcHJvcGVydHldIDogX3Byb2Nlc3NWYXJzKHZhcnNbcHJvcGVydHldLCBpbmRleCwgdGFyZ2V0LCB0YXJnZXRzLCB0d2VlbiksIHR3ZWVuLCBpbmRleCwgdGFyZ2V0cykgIT09IGZhbHNlKSB7XG4gICAgdHdlZW4uX3B0ID0gcHQgPSBuZXcgUHJvcFR3ZWVuKHR3ZWVuLl9wdCwgdGFyZ2V0LCBwcm9wZXJ0eSwgMCwgMSwgcGx1Z2luLnJlbmRlciwgcGx1Z2luLCAwLCBwbHVnaW4ucHJpb3JpdHkpO1xuXG4gICAgaWYgKHR3ZWVuICE9PSBfcXVpY2tUd2Vlbikge1xuICAgICAgcHRMb29rdXAgPSB0d2Vlbi5fcHRMb29rdXBbdHdlZW4uX3RhcmdldHMuaW5kZXhPZih0YXJnZXQpXTsgLy9ub3RlOiB3ZSBjYW4ndCB1c2UgdHdlZW4uX3B0TG9va3VwW2luZGV4XSBiZWNhdXNlIGZvciBzdGFnZ2VyZWQgdHdlZW5zLCB0aGUgaW5kZXggZnJvbSB0aGUgZnVsbFRhcmdldHMgYXJyYXkgd29uJ3QgbWF0Y2ggd2hhdCBpdCBpcyBpbiBlYWNoIGluZGl2aWR1YWwgdHdlZW4gdGhhdCBzcGF3bnMgZnJvbSB0aGUgc3RhZ2dlci5cblxuICAgICAgaSA9IHBsdWdpbi5fcHJvcHMubGVuZ3RoO1xuXG4gICAgICB3aGlsZSAoaS0tKSB7XG4gICAgICAgIHB0TG9va3VwW3BsdWdpbi5fcHJvcHNbaV1dID0gcHQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHBsdWdpbjtcbn0sXG4gICAgX292ZXJ3cml0aW5nVHdlZW4sXG4gICAgLy9zdG9yZSBhIHJlZmVyZW5jZSB0ZW1wb3JhcmlseSBzbyB3ZSBjYW4gYXZvaWQgb3ZlcndyaXRpbmcgaXRzZWxmLlxuX2ZvcmNlQWxsUHJvcFR3ZWVucyxcbiAgICBfaW5pdFR3ZWVuID0gZnVuY3Rpb24gX2luaXRUd2Vlbih0d2VlbiwgdGltZSwgdFRpbWUpIHtcbiAgdmFyIHZhcnMgPSB0d2Vlbi52YXJzLFxuICAgICAgZWFzZSA9IHZhcnMuZWFzZSxcbiAgICAgIHN0YXJ0QXQgPSB2YXJzLnN0YXJ0QXQsXG4gICAgICBpbW1lZGlhdGVSZW5kZXIgPSB2YXJzLmltbWVkaWF0ZVJlbmRlcixcbiAgICAgIGxhenkgPSB2YXJzLmxhenksXG4gICAgICBvblVwZGF0ZSA9IHZhcnMub25VcGRhdGUsXG4gICAgICBydW5CYWNrd2FyZHMgPSB2YXJzLnJ1bkJhY2t3YXJkcyxcbiAgICAgIHlveW9FYXNlID0gdmFycy55b3lvRWFzZSxcbiAgICAgIGtleWZyYW1lcyA9IHZhcnMua2V5ZnJhbWVzLFxuICAgICAgYXV0b1JldmVydCA9IHZhcnMuYXV0b1JldmVydCxcbiAgICAgIGR1ciA9IHR3ZWVuLl9kdXIsXG4gICAgICBwcmV2U3RhcnRBdCA9IHR3ZWVuLl9zdGFydEF0LFxuICAgICAgdGFyZ2V0cyA9IHR3ZWVuLl90YXJnZXRzLFxuICAgICAgcGFyZW50ID0gdHdlZW4ucGFyZW50LFxuICAgICAgZnVsbFRhcmdldHMgPSBwYXJlbnQgJiYgcGFyZW50LmRhdGEgPT09IFwibmVzdGVkXCIgPyBwYXJlbnQudmFycy50YXJnZXRzIDogdGFyZ2V0cyxcbiAgICAgIGF1dG9PdmVyd3JpdGUgPSB0d2Vlbi5fb3ZlcndyaXRlID09PSBcImF1dG9cIiAmJiAhX3N1cHByZXNzT3ZlcndyaXRlcyxcbiAgICAgIHRsID0gdHdlZW4udGltZWxpbmUsXG4gICAgICByZXZlcnNlRWFzZSA9IHZhcnMuZWFzZVJldmVyc2UgfHwgeW95b0Vhc2UsXG4gICAgICBjbGVhblZhcnMsXG4gICAgICBpLFxuICAgICAgcCxcbiAgICAgIHB0LFxuICAgICAgdGFyZ2V0LFxuICAgICAgaGFzUHJpb3JpdHksXG4gICAgICBnc0RhdGEsXG4gICAgICBoYXJuZXNzLFxuICAgICAgcGx1Z2luLFxuICAgICAgcHRMb29rdXAsXG4gICAgICBpbmRleCxcbiAgICAgIGhhcm5lc3NWYXJzLFxuICAgICAgb3ZlcndyaXR0ZW47XG4gIHRsICYmICgha2V5ZnJhbWVzIHx8ICFlYXNlKSAmJiAoZWFzZSA9IFwibm9uZVwiKTtcbiAgdHdlZW4uX2Vhc2UgPSBfcGFyc2VFYXNlKGVhc2UsIF9kZWZhdWx0cy5lYXNlKTtcbiAgdHdlZW4uX3JFYXNlID0gcmV2ZXJzZUVhc2UgJiYgKF9wYXJzZUVhc2UocmV2ZXJzZUVhc2UpIHx8IHR3ZWVuLl9lYXNlKTtcbiAgdHdlZW4uX2Zyb20gPSAhdGwgJiYgISF2YXJzLnJ1bkJhY2t3YXJkczsgLy9uZXN0ZWQgdGltZWxpbmVzIHNob3VsZCBuZXZlciBydW4gYmFja3dhcmRzIC0gdGhlIGJhY2t3YXJkcy1uZXNzIGlzIGluIHRoZSBjaGlsZCB0d2VlbnMuXG5cbiAgaWYgKHR3ZWVuLl9mcm9tKSB0d2Vlbi5yYXRpbyA9IDE7XG5cbiAgaWYgKCF0bCB8fCBrZXlmcmFtZXMgJiYgIXZhcnMuc3RhZ2dlcikge1xuICAgIC8vaWYgdGhlcmUncyBhbiBpbnRlcm5hbCB0aW1lbGluZSwgc2tpcCBhbGwgdGhlIHBhcnNpbmcgYmVjYXVzZSB3ZSBwYXNzZWQgdGhhdCB0YXNrIGRvd24gdGhlIGNoYWluLlxuICAgIGhhcm5lc3MgPSB0YXJnZXRzWzBdID8gX2dldENhY2hlKHRhcmdldHNbMF0pLmhhcm5lc3MgOiAwO1xuICAgIGhhcm5lc3NWYXJzID0gaGFybmVzcyAmJiB2YXJzW2hhcm5lc3MucHJvcF07IC8vc29tZW9uZSBtYXkgbmVlZCB0byBzcGVjaWZ5IENTUy1zcGVjaWZpYyB2YWx1ZXMgQU5EIG5vbi1DU1MgdmFsdWVzLCBsaWtlIGlmIHRoZSBlbGVtZW50IGhhcyBhbiBcInhcIiBwcm9wZXJ0eSBwbHVzIGl0J3MgYSBzdGFuZGFyZCBET00gZWxlbWVudC4gV2UgYWxsb3cgcGVvcGxlIHRvIGRpc3Rpbmd1aXNoIGJ5IHdyYXBwaW5nIHBsdWdpbi1zcGVjaWZpYyBzdHVmZiBpbiBhIGNzczp7fSBvYmplY3QgZm9yIGV4YW1wbGUuXG5cbiAgICBjbGVhblZhcnMgPSBfY29weUV4Y2x1ZGluZyh2YXJzLCBfcmVzZXJ2ZWRQcm9wcyk7XG5cbiAgICBpZiAocHJldlN0YXJ0QXQpIHtcbiAgICAgIHByZXZTdGFydEF0Ll96VGltZSA8IDAgJiYgcHJldlN0YXJ0QXQucHJvZ3Jlc3MoMSk7IC8vIGluIGNhc2UgaXQncyBhIGxhenkgc3RhcnRBdCB0aGF0IGhhc24ndCByZW5kZXJlZCB5ZXQuXG5cbiAgICAgIHRpbWUgPCAwICYmIHJ1bkJhY2t3YXJkcyAmJiBpbW1lZGlhdGVSZW5kZXIgJiYgIWF1dG9SZXZlcnQgPyBwcmV2U3RhcnRBdC5yZW5kZXIoLTEsIHRydWUpIDogcHJldlN0YXJ0QXQucmV2ZXJ0KHJ1bkJhY2t3YXJkcyAmJiBkdXIgPyBfcmV2ZXJ0Q29uZmlnTm9LaWxsIDogX3N0YXJ0QXRSZXZlcnRDb25maWcpOyAvLyBpZiBpdCdzIGEgXCJzdGFydEF0XCIgKG5vdCBcImZyb20oKVwiIG9yIHJ1bkJhY2t3YXJkczogdHJ1ZSksIHdlIG9ubHkgbmVlZCB0byBkbyBhIHNoYWxsb3cgcmV2ZXJ0IChrZWVwIHRyYW5zZm9ybXMgY2FjaGVkIGluIENTU1BsdWdpbilcbiAgICAgIC8vIGRvbid0IGp1c3QgX3JlbW92ZUZyb21QYXJlbnQocHJldlN0YXJ0QXQucmVuZGVyKC0xLCB0cnVlKSkgYmVjYXVzZSB0aGF0J2xsIGxlYXZlIGlubGluZSBzdHlsZXMuIFdlJ3JlIGNyZWF0aW5nIGEgbmV3IF9zdGFydEF0IGZvciBcInN0YXJ0QXRcIiB0d2VlbnMgdGhhdCByZS1jYXB0dXJlIHRoaW5ncyB0byBlbnN1cmUgdGhhdCBpZiB0aGUgcHJlLXR3ZWVuIHZhbHVlcyBjaGFuZ2VkIHNpbmNlIHRoZSB0d2VlbiB3YXMgY3JlYXRlZCwgdGhleSdyZSByZWNvcmRlZC5cblxuICAgICAgcHJldlN0YXJ0QXQuX2xhenkgPSAwO1xuICAgIH1cblxuICAgIGlmIChzdGFydEF0KSB7XG4gICAgICBfcmVtb3ZlRnJvbVBhcmVudCh0d2Vlbi5fc3RhcnRBdCA9IFR3ZWVuLnNldCh0YXJnZXRzLCBfc2V0RGVmYXVsdHMoe1xuICAgICAgICBkYXRhOiBcImlzU3RhcnRcIixcbiAgICAgICAgb3ZlcndyaXRlOiBmYWxzZSxcbiAgICAgICAgcGFyZW50OiBwYXJlbnQsXG4gICAgICAgIGltbWVkaWF0ZVJlbmRlcjogdHJ1ZSxcbiAgICAgICAgbGF6eTogIXByZXZTdGFydEF0ICYmIF9pc05vdEZhbHNlKGxhenkpLFxuICAgICAgICBzdGFydEF0OiBudWxsLFxuICAgICAgICBkZWxheTogMCxcbiAgICAgICAgb25VcGRhdGU6IG9uVXBkYXRlICYmIGZ1bmN0aW9uICgpIHtcbiAgICAgICAgICByZXR1cm4gX2NhbGxiYWNrKHR3ZWVuLCBcIm9uVXBkYXRlXCIpO1xuICAgICAgICB9LFxuICAgICAgICBzdGFnZ2VyOiAwXG4gICAgICB9LCBzdGFydEF0KSkpOyAvL2NvcHkgdGhlIHByb3BlcnRpZXMvdmFsdWVzIGludG8gYSBuZXcgb2JqZWN0IHRvIGF2b2lkIGNvbGxpc2lvbnMsIGxpa2UgdmFyIHRvID0ge3g6MH0sIGZyb20gPSB7eDo1MDB9OyB0aW1lbGluZS5mcm9tVG8oZSwgZnJvbSwgdG8pLmZyb21UbyhlLCB0bywgZnJvbSk7XG5cblxuICAgICAgdHdlZW4uX3N0YXJ0QXQuX2RwID0gMDsgLy8gZG9uJ3QgYWxsb3cgaXQgdG8gZ2V0IHB1dCBiYWNrIGludG8gcm9vdCB0aW1lbGluZSEgTGlrZSB3aGVuIHJldmVydCgpIGlzIGNhbGxlZCBhbmQgdG90YWxUaW1lKCkgZ2V0cyBzZXQuXG5cbiAgICAgIHR3ZWVuLl9zdGFydEF0Ll9zYXQgPSB0d2VlbjsgLy8gdXNlZCBpbiBnbG9iYWxUaW1lKCkuIF9zYXQgc3RhbmRzIGZvciBfc3RhcnRBdFR3ZWVuXG5cbiAgICAgIHRpbWUgPCAwICYmIChfcmV2ZXJ0aW5nIHx8ICFpbW1lZGlhdGVSZW5kZXIgJiYgIWF1dG9SZXZlcnQpICYmIHR3ZWVuLl9zdGFydEF0LnJldmVydChfcmV2ZXJ0Q29uZmlnTm9LaWxsKTsgLy8gcmFyZSBlZGdlIGNhc2UsIGxpa2UgaWYgYSByZW5kZXIgaXMgZm9yY2VkIGluIHRoZSBuZWdhdGl2ZSBkaXJlY3Rpb24gb2YgYSBub24taW5pdHRlZCB0d2Vlbi5cblxuICAgICAgaWYgKGltbWVkaWF0ZVJlbmRlcikge1xuICAgICAgICBpZiAoZHVyICYmIHRpbWUgPD0gMCAmJiB0VGltZSA8PSAwKSB7XG4gICAgICAgICAgLy8gY2hlY2sgdFRpbWUgaGVyZSBiZWNhdXNlIGluIHRoZSBjYXNlIG9mIGEgeW95byB0d2VlbiB3aG9zZSBwbGF5aGVhZCBnZXRzIHB1c2hlZCB0byB0aGUgZW5kIGxpa2UgdHdlZW4ucHJvZ3Jlc3MoMSksIHdlIHNob3VsZCBhbGxvdyBpdCB0aHJvdWdoIHNvIHRoYXQgdGhlIG9uQ29tcGxldGUgZ2V0cyBmaXJlZCBwcm9wZXJseS5cbiAgICAgICAgICB0aW1lICYmICh0d2Vlbi5felRpbWUgPSB0aW1lKTtcbiAgICAgICAgICByZXR1cm47IC8vd2Ugc2tpcCBpbml0aWFsaXphdGlvbiBoZXJlIHNvIHRoYXQgb3ZlcndyaXRpbmcgZG9lc24ndCBvY2N1ciB1bnRpbCB0aGUgdHdlZW4gYWN0dWFsbHkgYmVnaW5zLiBPdGhlcndpc2UsIGlmIHlvdSBjcmVhdGUgc2V2ZXJhbCBpbW1lZGlhdGVSZW5kZXI6dHJ1ZSB0d2VlbnMgb2YgdGhlIHNhbWUgdGFyZ2V0L3Byb3BlcnRpZXMgdG8gZHJvcCBpbnRvIGEgVGltZWxpbmUsIHRoZSBsYXN0IG9uZSBjcmVhdGVkIHdvdWxkIG92ZXJ3cml0ZSB0aGUgZmlyc3Qgb25lcyBiZWNhdXNlIHRoZXkgZGlkbid0IGdldCBwbGFjZWQgaW50byB0aGUgdGltZWxpbmUgeWV0IGJlZm9yZSB0aGUgZmlyc3QgcmVuZGVyIG9jY3VycyBhbmQga2lja3MgaW4gb3ZlcndyaXRpbmcuXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHJ1bkJhY2t3YXJkcyAmJiBkdXIpIHtcbiAgICAgIC8vIGZyb20oKSB0d2VlbnMgbXVzdCBiZSBoYW5kbGVkIHVuaXF1ZWx5OiB0aGVpciBiZWdpbm5pbmcgdmFsdWVzIG11c3QgYmUgcmVuZGVyZWQgYnV0IHdlIGRvbid0IHdhbnQgb3ZlcndyaXRpbmcgdG8gb2NjdXIgeWV0ICh3aGVuIHRpbWUgaXMgc3RpbGwgMCkuIFdhaXQgdW50aWwgdGhlIHR3ZWVuIGFjdHVhbGx5IGJlZ2lucyBiZWZvcmUgZG9pbmcgYWxsIHRoZSByb3V0aW5lcyBsaWtlIG92ZXJ3cml0aW5nLiBBdCB0aGF0IHRpbWUsIHdlIHNob3VsZCByZW5kZXIgYXQgdGhlIEVORCBvZiB0aGUgdHdlZW4gdG8gZW5zdXJlIHRoYXQgdGhpbmdzIGluaXRpYWxpemUgY29ycmVjdGx5IChyZW1lbWJlciwgZnJvbSgpIHR3ZWVucyBnbyBiYWNrd2FyZHMpXG4gICAgICBpZiAoIXByZXZTdGFydEF0KSB7XG4gICAgICAgIHRpbWUgJiYgKGltbWVkaWF0ZVJlbmRlciA9IGZhbHNlKTsgLy9pbiByYXJlIGNhc2VzIChsaWtlIGlmIGEgZnJvbSgpIHR3ZWVuIHJ1bnMgYW5kIHRoZW4gaXMgaW52YWxpZGF0ZSgpLWVkKSwgaW1tZWRpYXRlUmVuZGVyIGNvdWxkIGJlIHRydWUgYnV0IHRoZSBpbml0aWFsIGZvcmNlZC1yZW5kZXIgZ2V0cyBza2lwcGVkLCBzbyB0aGVyZSdzIG5vIG5lZWQgdG8gZm9yY2UgdGhlIHJlbmRlciBpbiB0aGlzIGNvbnRleHQgd2hlbiB0aGUgX3RpbWUgaXMgZ3JlYXRlciB0aGFuIDBcblxuICAgICAgICBwID0gX3NldERlZmF1bHRzKHtcbiAgICAgICAgICBvdmVyd3JpdGU6IGZhbHNlLFxuICAgICAgICAgIGRhdGE6IFwiaXNGcm9tU3RhcnRcIixcbiAgICAgICAgICAvL3dlIHRhZyB0aGUgdHdlZW4gd2l0aCBhcyBcImlzRnJvbVN0YXJ0XCIgc28gdGhhdCBpZiBbaW5zaWRlIGEgcGx1Z2luXSB3ZSBuZWVkIHRvIG9ubHkgZG8gc29tZXRoaW5nIGF0IHRoZSB2ZXJ5IEVORCBvZiBhIHR3ZWVuLCB3ZSBoYXZlIGEgd2F5IG9mIGlkZW50aWZ5aW5nIHRoaXMgdHdlZW4gYXMgbWVyZWx5IHRoZSBvbmUgdGhhdCdzIHNldHRpbmcgdGhlIGJlZ2lubmluZyB2YWx1ZXMgZm9yIGEgXCJmcm9tKClcIiB0d2Vlbi4gRm9yIGV4YW1wbGUsIGNsZWFyUHJvcHMgaW4gQ1NTUGx1Z2luIHNob3VsZCBvbmx5IGdldCBhcHBsaWVkIGF0IHRoZSB2ZXJ5IEVORCBvZiBhIHR3ZWVuIGFuZCB3aXRob3V0IHRoaXMgdGFnLCBmcm9tKC4uLntoZWlnaHQ6MTAwLCBjbGVhclByb3BzOlwiaGVpZ2h0XCIsIGRlbGF5OjF9KSB3b3VsZCB3aXBlIHRoZSBoZWlnaHQgYXQgdGhlIGJlZ2lubmluZyBvZiB0aGUgdHdlZW4gYW5kIGFmdGVyIDEgc2Vjb25kLCBpdCdkIGtpY2sgYmFjayBpbi5cbiAgICAgICAgICBsYXp5OiBpbW1lZGlhdGVSZW5kZXIgJiYgIXByZXZTdGFydEF0ICYmIF9pc05vdEZhbHNlKGxhenkpLFxuICAgICAgICAgIGltbWVkaWF0ZVJlbmRlcjogaW1tZWRpYXRlUmVuZGVyLFxuICAgICAgICAgIC8vemVyby1kdXJhdGlvbiB0d2VlbnMgcmVuZGVyIGltbWVkaWF0ZWx5IGJ5IGRlZmF1bHQsIGJ1dCBpZiB3ZSdyZSBub3Qgc3BlY2lmaWNhbGx5IGluc3RydWN0ZWQgdG8gcmVuZGVyIHRoaXMgdHdlZW4gaW1tZWRpYXRlbHksIHdlIHNob3VsZCBza2lwIHRoaXMgYW5kIG1lcmVseSBfaW5pdCgpIHRvIHJlY29yZCB0aGUgc3RhcnRpbmcgdmFsdWVzIChyZW5kZXJpbmcgdGhlbSBpbW1lZGlhdGVseSB3b3VsZCBwdXNoIHRoZW0gdG8gY29tcGxldGlvbiB3aGljaCBpcyB3YXN0ZWZ1bCBpbiB0aGF0IGNhc2UgLSB3ZSdkIGhhdmUgdG8gcmVuZGVyKC0xKSBpbW1lZGlhdGVseSBhZnRlcilcbiAgICAgICAgICBzdGFnZ2VyOiAwLFxuICAgICAgICAgIHBhcmVudDogcGFyZW50IC8vZW5zdXJlcyB0aGF0IG5lc3RlZCB0d2VlbnMgdGhhdCBoYWQgYSBzdGFnZ2VyIGFyZSBoYW5kbGVkIHByb3Blcmx5LCBsaWtlIGdzYXAuZnJvbShcIi5jbGFzc1wiLCB7eTogZ3NhcC51dGlscy53cmFwKFstMTAwLDEwMF0pLCBzdGFnZ2VyOiAwLjV9KVxuXG4gICAgICAgIH0sIGNsZWFuVmFycyk7XG4gICAgICAgIGhhcm5lc3NWYXJzICYmIChwW2hhcm5lc3MucHJvcF0gPSBoYXJuZXNzVmFycyk7IC8vIGluIGNhc2Ugc29tZW9uZSBkb2VzIHNvbWV0aGluZyBsaWtlIC5mcm9tKC4uLiwge2Nzczp7fX0pXG5cbiAgICAgICAgX3JlbW92ZUZyb21QYXJlbnQodHdlZW4uX3N0YXJ0QXQgPSBUd2Vlbi5zZXQodGFyZ2V0cywgcCkpO1xuXG4gICAgICAgIHR3ZWVuLl9zdGFydEF0Ll9kcCA9IDA7IC8vIGRvbid0IGFsbG93IGl0IHRvIGdldCBwdXQgYmFjayBpbnRvIHJvb3QgdGltZWxpbmUhXG5cbiAgICAgICAgdHdlZW4uX3N0YXJ0QXQuX3NhdCA9IHR3ZWVuOyAvLyB1c2VkIGluIGdsb2JhbFRpbWUoKVxuXG4gICAgICAgIHRpbWUgPCAwICYmIChfcmV2ZXJ0aW5nID8gdHdlZW4uX3N0YXJ0QXQucmV2ZXJ0KF9yZXZlcnRDb25maWdOb0tpbGwpIDogdHdlZW4uX3N0YXJ0QXQucmVuZGVyKC0xLCB0cnVlKSk7XG4gICAgICAgIHR3ZWVuLl96VGltZSA9IHRpbWU7XG5cbiAgICAgICAgaWYgKCFpbW1lZGlhdGVSZW5kZXIpIHtcbiAgICAgICAgICBfaW5pdFR3ZWVuKHR3ZWVuLl9zdGFydEF0LCBfdGlueU51bSwgX3RpbnlOdW0pOyAvL2Vuc3VyZXMgdGhhdCB0aGUgaW5pdGlhbCB2YWx1ZXMgYXJlIHJlY29yZGVkXG5cbiAgICAgICAgfSBlbHNlIGlmICghdGltZSkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHR3ZWVuLl9wdCA9IHR3ZWVuLl9wdENhY2hlID0gMDtcbiAgICBsYXp5ID0gZHVyICYmIF9pc05vdEZhbHNlKGxhenkpIHx8IGxhenkgJiYgIWR1cjtcblxuICAgIGZvciAoaSA9IDA7IGkgPCB0YXJnZXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0YXJnZXQgPSB0YXJnZXRzW2ldO1xuICAgICAgZ3NEYXRhID0gdGFyZ2V0Ll9nc2FwIHx8IF9oYXJuZXNzKHRhcmdldHMpW2ldLl9nc2FwO1xuICAgICAgdHdlZW4uX3B0TG9va3VwW2ldID0gcHRMb29rdXAgPSB7fTtcbiAgICAgIF9sYXp5TG9va3VwW2dzRGF0YS5pZF0gJiYgX2xhenlUd2VlbnMubGVuZ3RoICYmIF9sYXp5UmVuZGVyKCk7IC8vaWYgb3RoZXIgdHdlZW5zIG9mIHRoZSBzYW1lIHRhcmdldCBoYXZlIHJlY2VudGx5IGluaXR0ZWQgYnV0IGhhdmVuJ3QgcmVuZGVyZWQgeWV0LCB3ZSd2ZSBnb3QgdG8gZm9yY2UgdGhlIHJlbmRlciBzbyB0aGF0IHRoZSBzdGFydGluZyB2YWx1ZXMgYXJlIGNvcnJlY3QgKGltYWdpbmUgcG9wdWxhdGluZyBhIHRpbWVsaW5lIHdpdGggYSBidW5jaCBvZiBzZXF1ZW50aWFsIHR3ZWVucyBhbmQgdGhlbiBqdW1waW5nIHRvIHRoZSBlbmQpXG5cbiAgICAgIGluZGV4ID0gZnVsbFRhcmdldHMgPT09IHRhcmdldHMgPyBpIDogZnVsbFRhcmdldHMuaW5kZXhPZih0YXJnZXQpO1xuXG4gICAgICBpZiAoaGFybmVzcyAmJiAocGx1Z2luID0gbmV3IGhhcm5lc3MoKSkuaW5pdCh0YXJnZXQsIGhhcm5lc3NWYXJzIHx8IGNsZWFuVmFycywgdHdlZW4sIGluZGV4LCBmdWxsVGFyZ2V0cykgIT09IGZhbHNlKSB7XG4gICAgICAgIHR3ZWVuLl9wdCA9IHB0ID0gbmV3IFByb3BUd2Vlbih0d2Vlbi5fcHQsIHRhcmdldCwgcGx1Z2luLm5hbWUsIDAsIDEsIHBsdWdpbi5yZW5kZXIsIHBsdWdpbiwgMCwgcGx1Z2luLnByaW9yaXR5KTtcblxuICAgICAgICBwbHVnaW4uX3Byb3BzLmZvckVhY2goZnVuY3Rpb24gKG5hbWUpIHtcbiAgICAgICAgICBwdExvb2t1cFtuYW1lXSA9IHB0O1xuICAgICAgICB9KTtcblxuICAgICAgICBwbHVnaW4ucHJpb3JpdHkgJiYgKGhhc1ByaW9yaXR5ID0gMSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghaGFybmVzcyB8fCBoYXJuZXNzVmFycykge1xuICAgICAgICBmb3IgKHAgaW4gY2xlYW5WYXJzKSB7XG4gICAgICAgICAgaWYgKF9wbHVnaW5zW3BdICYmIChwbHVnaW4gPSBfY2hlY2tQbHVnaW4ocCwgY2xlYW5WYXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgZnVsbFRhcmdldHMpKSkge1xuICAgICAgICAgICAgcGx1Z2luLnByaW9yaXR5ICYmIChoYXNQcmlvcml0eSA9IDEpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBwdExvb2t1cFtwXSA9IHB0ID0gX2FkZFByb3BUd2Vlbi5jYWxsKHR3ZWVuLCB0YXJnZXQsIHAsIFwiZ2V0XCIsIGNsZWFuVmFyc1twXSwgaW5kZXgsIGZ1bGxUYXJnZXRzLCAwLCB2YXJzLnN0cmluZ0ZpbHRlcik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHR3ZWVuLl9vcCAmJiB0d2Vlbi5fb3BbaV0gJiYgdHdlZW4ua2lsbCh0YXJnZXQsIHR3ZWVuLl9vcFtpXSk7XG5cbiAgICAgIGlmIChhdXRvT3ZlcndyaXRlICYmIHR3ZWVuLl9wdCkge1xuICAgICAgICBfb3ZlcndyaXRpbmdUd2VlbiA9IHR3ZWVuO1xuXG4gICAgICAgIF9nbG9iYWxUaW1lbGluZS5raWxsVHdlZW5zT2YodGFyZ2V0LCBwdExvb2t1cCwgdHdlZW4uZ2xvYmFsVGltZSh0aW1lKSk7IC8vIG1ha2Ugc3VyZSB0aGUgb3ZlcndyaXRpbmcgZG9lc24ndCBvdmVyd3JpdGUgVEhJUyB0d2VlbiEhIVxuXG5cbiAgICAgICAgb3ZlcndyaXR0ZW4gPSAhdHdlZW4ucGFyZW50O1xuICAgICAgICBfb3ZlcndyaXRpbmdUd2VlbiA9IDA7XG4gICAgICB9XG5cbiAgICAgIHR3ZWVuLl9wdCAmJiBsYXp5ICYmIChfbGF6eUxvb2t1cFtnc0RhdGEuaWRdID0gMSk7XG4gICAgfVxuXG4gICAgaGFzUHJpb3JpdHkgJiYgX3NvcnRQcm9wVHdlZW5zQnlQcmlvcml0eSh0d2Vlbik7XG4gICAgdHdlZW4uX29uSW5pdCAmJiB0d2Vlbi5fb25Jbml0KHR3ZWVuKTsgLy9wbHVnaW5zIGxpa2UgUm91bmRQcm9wcyBtdXN0IHdhaXQgdW50aWwgQUxMIG9mIHRoZSBQcm9wVHdlZW5zIGFyZSBpbnN0YW50aWF0ZWQuIEluIHRoZSBwbHVnaW4ncyBpbml0KCkgZnVuY3Rpb24sIGl0IHNldHMgdGhlIF9vbkluaXQgb24gdGhlIHR3ZWVuIGluc3RhbmNlLiBNYXkgbm90IGJlIHByZXR0eS9pbnR1aXRpdmUsIGJ1dCBpdCdzIGZhc3QgYW5kIGtlZXBzIGZpbGUgc2l6ZSBkb3duLlxuICB9XG5cbiAgdHdlZW4uX29uVXBkYXRlID0gb25VcGRhdGU7XG4gIHR3ZWVuLl9pbml0dGVkID0gKCF0d2Vlbi5fb3AgfHwgdHdlZW4uX3B0KSAmJiAhb3ZlcndyaXR0ZW47IC8vIGlmIG92ZXJ3cml0dGVuUHJvcHMgcmVzdWx0ZWQgaW4gdGhlIGVudGlyZSB0d2VlbiBiZWluZyBraWxsZWQsIGRvIE5PVCBmbGFnIGl0IGFzIGluaXR0ZWQgb3IgZWxzZSBpdCBtYXkgcmVuZGVyIGZvciBvbmUgdGljay5cblxuICBrZXlmcmFtZXMgJiYgdGltZSA8PSAwICYmIHRsLnJlbmRlcihfYmlnTnVtLCB0cnVlLCB0cnVlKTsgLy8gaWYgdGhlcmUncyBhIDAlIGtleWZyYW1lLCBpdCdsbCByZW5kZXIgaW4gdGhlIFwiYmVmb3JlXCIgc3RhdGUgZm9yIGFueSBzdGFnZ2VyZWQvZGVsYXllZCBhbmltYXRpb25zIHRodXMgd2hlbiB0aGUgZm9sbG93aW5nIHR3ZWVuIGluaXRpYWxpemVzLCBpdCdsbCB1c2UgdGhlIFwiYmVmb3JlXCIgc3RhdGUgaW5zdGVhZCBvZiB0aGUgXCJhZnRlclwiIHN0YXRlIGFzIHRoZSBpbml0aWFsIHZhbHVlcy5cbn0sXG4gICAgX3VwZGF0ZVByb3BUd2VlbnMgPSBmdW5jdGlvbiBfdXBkYXRlUHJvcFR3ZWVucyh0d2VlbiwgcHJvcGVydHksIHZhbHVlLCBzdGFydCwgc3RhcnRJc1JlbGF0aXZlLCByYXRpbywgdGltZSwgc2tpcFJlY3Vyc2lvbikge1xuICB2YXIgcHRDYWNoZSA9ICh0d2Vlbi5fcHQgJiYgdHdlZW4uX3B0Q2FjaGUgfHwgKHR3ZWVuLl9wdENhY2hlID0ge30pKVtwcm9wZXJ0eV0sXG4gICAgICBwdCxcbiAgICAgIHJvb3RQVCxcbiAgICAgIGxvb2t1cCxcbiAgICAgIGk7XG5cbiAgaWYgKCFwdENhY2hlKSB7XG4gICAgcHRDYWNoZSA9IHR3ZWVuLl9wdENhY2hlW3Byb3BlcnR5XSA9IFtdO1xuICAgIGxvb2t1cCA9IHR3ZWVuLl9wdExvb2t1cDtcbiAgICBpID0gdHdlZW4uX3RhcmdldHMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSkge1xuICAgICAgcHQgPSBsb29rdXBbaV1bcHJvcGVydHldO1xuXG4gICAgICBpZiAocHQgJiYgcHQuZCAmJiBwdC5kLl9wdCkge1xuICAgICAgICAvLyBpdCdzIGEgcGx1Z2luLCBzbyBmaW5kIHRoZSBuZXN0ZWQgUHJvcFR3ZWVuXG4gICAgICAgIHB0ID0gcHQuZC5fcHQ7XG5cbiAgICAgICAgd2hpbGUgKHB0ICYmIHB0LnAgIT09IHByb3BlcnR5ICYmIHB0LmZwICE9PSBwcm9wZXJ0eSkge1xuICAgICAgICAgIC8vIFwiZnBcIiBpcyBmdW5jdGlvblBhcmFtIGZvciB0aGluZ3MgbGlrZSBzZXR0aW5nIENTUyB2YXJpYWJsZXMgd2hpY2ggcmVxdWlyZSAuc2V0UHJvcGVydHkoXCItLXZhci1uYW1lXCIsIHZhbHVlKVxuICAgICAgICAgIHB0ID0gcHQuX25leHQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFwdCkge1xuICAgICAgICAvLyB0aGVyZSBpcyBubyBQcm9wVHdlZW4gYXNzb2NpYXRlZCB3aXRoIHRoYXQgcHJvcGVydHksIHNvIHdlIG11c3QgRk9SQ0Ugb25lIHRvIGJlIGNyZWF0ZWQgYW5kIGRpdGNoIG91dCBvZiB0aGlzXG4gICAgICAgIC8vIGlmIHRoZSB0d2VlbiBoYXMgb3RoZXIgcHJvcGVydGllcyB0aGF0IGFscmVhZHkgcmVuZGVyZWQgYXQgbmV3IHBvc2l0aW9ucywgd2UnZCBub3JtYWxseSBoYXZlIHRvIHJld2luZCB0byBwdXQgdGhlbSBiYWNrIGxpa2UgdHdlZW4ucmVuZGVyKDAsIHRydWUpIGJlZm9yZSBmb3JjaW5nIGFuIF9pbml0VHdlZW4oKSwgYnV0IHRoYXQgY2FuIGNyZWF0ZSBhbm90aGVyIGVkZ2UgY2FzZSBsaWtlIHR3ZWVuaW5nIGEgdGltZWxpbmUncyBwcm9ncmVzcyB3b3VsZCB0cmlnZ2VyIG9uVXBkYXRlcyB0byBmaXJlIHdoaWNoIGNvdWxkIG1vdmUgb3RoZXIgdGhpbmdzIGFyb3VuZC4gSXQncyBiZXR0ZXIgdG8ganVzdCBpbmZvcm0gdXNlcnMgdGhhdCAucmVzZXRUbygpIHNob3VsZCBPTkxZIGJlIHVzZWQgZm9yIHR3ZWVucyB0aGF0IGFscmVhZHkgaGF2ZSB0aGF0IHByb3BlcnR5LiBGb3IgZXhhbXBsZSwgeW91IGNhbid0IGdzYXAudG8oLi4ueyB5OiAwIH0pIGFuZCB0aGVuIHR3ZWVuLnJlc3RUbyhcInhcIiwgMjAwKSBmb3IgZXhhbXBsZS5cbiAgICAgICAgX2ZvcmNlQWxsUHJvcFR3ZWVucyA9IDE7IC8vIG90aGVyd2lzZSwgd2hlbiB3ZSBfYWRkUHJvcFR3ZWVuKCkgYW5kIGl0IGZpbmRzIG5vIGNoYW5nZSBiZXR3ZWVuIHRoZSBzdGFydCBhbmQgZW5kIHZhbHVlcywgaXQgc2tpcHMgY3JlYXRpbmcgYSBQcm9wVHdlZW4gKGZvciBlZmZpY2llbmN5Li4ud2h5IHR3ZWVuIHdoZW4gdGhlcmUncyBubyBkaWZmZXJlbmNlPykgYnV0IGluIHRoaXMgY2FzZSB3ZSBORUVEIHRoYXQgUHJvcFR3ZWVuIGNyZWF0ZWQgc28gd2UgY2FuIGVkaXQgaXQuXG5cbiAgICAgICAgdHdlZW4udmFyc1twcm9wZXJ0eV0gPSBcIis9MFwiO1xuXG4gICAgICAgIF9pbml0VHdlZW4odHdlZW4sIHRpbWUpO1xuXG4gICAgICAgIF9mb3JjZUFsbFByb3BUd2VlbnMgPSAwO1xuICAgICAgICByZXR1cm4gc2tpcFJlY3Vyc2lvbiA/IF93YXJuKHByb3BlcnR5ICsgXCIgbm90IGVsaWdpYmxlIGZvciByZXNldC4gVHJ5IHNwbGl0dGluZyBpbnRvIGluZGl2aWR1YWwgcHJvcGVydGllc1wiKSA6IDE7IC8vIGlmIHNvbWVvbmUgdHJpZXMgdG8gZG8gYSBxdWlja1RvKCkgb24gYSBzcGVjaWFsIHByb3BlcnR5IGxpa2UgYm9yZGVyUmFkaXVzIHdoaWNoIG11c3QgZ2V0IHNwbGl0IGludG8gNCBkaWZmZXJlbnQgcHJvcGVydGllcywgdGhhdCdzIG5vdCBlbGlnaWJsZSBmb3IgLnJlc2V0VG8oKS5cbiAgICAgIH1cblxuICAgICAgcHRDYWNoZS5wdXNoKHB0KTtcbiAgICB9XG4gIH1cblxuICBpID0gcHRDYWNoZS5sZW5ndGg7XG5cbiAgd2hpbGUgKGktLSkge1xuICAgIHJvb3RQVCA9IHB0Q2FjaGVbaV07XG4gICAgcHQgPSByb290UFQuX3B0IHx8IHJvb3RQVDsgLy8gY29tcGxleCB2YWx1ZXMgbWF5IGhhdmUgbmVzdGVkIFByb3BUd2VlbnMuIFdlIG9ubHkgYWNjb21tb2RhdGUgdGhlIEZJUlNUIHZhbHVlLlxuXG4gICAgcHQucyA9IChzdGFydCB8fCBzdGFydCA9PT0gMCkgJiYgIXN0YXJ0SXNSZWxhdGl2ZSA/IHN0YXJ0IDogcHQucyArIChzdGFydCB8fCAwKSArIHJhdGlvICogcHQuYztcbiAgICBwdC5jID0gdmFsdWUgLSBwdC5zO1xuICAgIHJvb3RQVC5lICYmIChyb290UFQuZSA9IF9yb3VuZCh2YWx1ZSkgKyBnZXRVbml0KHJvb3RQVC5lKSk7IC8vIG1haW5seSBmb3IgQ1NTUGx1Z2luIChlbmQgdmFsdWUpXG5cbiAgICByb290UFQuYiAmJiAocm9vdFBULmIgPSBwdC5zICsgZ2V0VW5pdChyb290UFQuYikpOyAvLyAoYmVnaW5uaW5nIHZhbHVlKVxuICB9XG59LFxuICAgIF9hZGRBbGlhc2VzVG9WYXJzID0gZnVuY3Rpb24gX2FkZEFsaWFzZXNUb1ZhcnModGFyZ2V0cywgdmFycykge1xuICB2YXIgaGFybmVzcyA9IHRhcmdldHNbMF0gPyBfZ2V0Q2FjaGUodGFyZ2V0c1swXSkuaGFybmVzcyA6IDAsXG4gICAgICBwcm9wZXJ0eUFsaWFzZXMgPSBoYXJuZXNzICYmIGhhcm5lc3MuYWxpYXNlcyxcbiAgICAgIGNvcHksXG4gICAgICBwLFxuICAgICAgaSxcbiAgICAgIGFsaWFzZXM7XG5cbiAgaWYgKCFwcm9wZXJ0eUFsaWFzZXMpIHtcbiAgICByZXR1cm4gdmFycztcbiAgfVxuXG4gIGNvcHkgPSBfbWVyZ2Uoe30sIHZhcnMpO1xuXG4gIGZvciAocCBpbiBwcm9wZXJ0eUFsaWFzZXMpIHtcbiAgICBpZiAocCBpbiBjb3B5KSB7XG4gICAgICBhbGlhc2VzID0gcHJvcGVydHlBbGlhc2VzW3BdLnNwbGl0KFwiLFwiKTtcbiAgICAgIGkgPSBhbGlhc2VzLmxlbmd0aDtcblxuICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICBjb3B5W2FsaWFzZXNbaV1dID0gY29weVtwXTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gY29weTtcbn0sXG4gICAgLy8gcGFyc2VzIG11bHRpcGxlIGZvcm1hdHMsIGxpa2Uge1wiMCVcIjoge3g6IDEwMH0sIHtcIjUwJVwiOiB7eDogLTIwfX0gYW5kIHsgeDoge1wiMCVcIjogMTAwLCBcIjUwJVwiOiAtMjB9IH0sIGFuZCBhbiBcImVhc2VcIiBjYW4gYmUgc2V0IG9uIGFueSBvYmplY3QuIFdlIHBvcHVsYXRlIGFuIFwiYWxsUHJvcHNcIiBvYmplY3Qgd2l0aCBhbiBBcnJheSBmb3IgZWFjaCBwcm9wZXJ0eSwgbGlrZSB7eDogW3t9LCB7fV0sIHk6W3t9LCB7fV19IHdpdGggZGF0YSBmb3IgZWFjaCBwcm9wZXJ0eSB0d2Vlbi4gVGhlIG9iamVjdHMgaGF2ZSBhIFwidFwiICh0aW1lKSwgXCJ2XCIsICh2YWx1ZSksIGFuZCBcImVcIiAoZWFzZSkgcHJvcGVydHkuIFRoaXMgYWxsb3dzIHVzIHRvIHBpZWNlIHRvZ2V0aGVyIGEgdGltZWxpbmUgbGF0ZXIuXG5fcGFyc2VLZXlmcmFtZSA9IGZ1bmN0aW9uIF9wYXJzZUtleWZyYW1lKHByb3AsIG9iaiwgYWxsUHJvcHMsIGVhc2VFYWNoKSB7XG4gIHZhciBlYXNlID0gb2JqLmVhc2UgfHwgZWFzZUVhY2ggfHwgXCJwb3dlcjEuaW5PdXRcIixcbiAgICAgIHAsXG4gICAgICBhO1xuXG4gIGlmIChfaXNBcnJheShvYmopKSB7XG4gICAgYSA9IGFsbFByb3BzW3Byb3BdIHx8IChhbGxQcm9wc1twcm9wXSA9IFtdKTsgLy8gdCA9IHRpbWUgKG91dCBvZiAxMDApLCB2ID0gdmFsdWUsIGUgPSBlYXNlXG5cbiAgICBvYmouZm9yRWFjaChmdW5jdGlvbiAodmFsdWUsIGkpIHtcbiAgICAgIHJldHVybiBhLnB1c2goe1xuICAgICAgICB0OiBpIC8gKG9iai5sZW5ndGggLSAxKSAqIDEwMCxcbiAgICAgICAgdjogdmFsdWUsXG4gICAgICAgIGU6IGVhc2VcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9IGVsc2Uge1xuICAgIGZvciAocCBpbiBvYmopIHtcbiAgICAgIGEgPSBhbGxQcm9wc1twXSB8fCAoYWxsUHJvcHNbcF0gPSBbXSk7XG4gICAgICBwID09PSBcImVhc2VcIiB8fCBhLnB1c2goe1xuICAgICAgICB0OiBwYXJzZUZsb2F0KHByb3ApLFxuICAgICAgICB2OiBvYmpbcF0sXG4gICAgICAgIGU6IGVhc2VcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxufSxcbiAgICBfcGFyc2VGdW5jT3JTdHJpbmcgPSBmdW5jdGlvbiBfcGFyc2VGdW5jT3JTdHJpbmcodmFsdWUsIHR3ZWVuLCBpLCB0YXJnZXQsIHRhcmdldHMpIHtcbiAgcmV0dXJuIF9pc0Z1bmN0aW9uKHZhbHVlKSA/IHZhbHVlLmNhbGwodHdlZW4sIGksIHRhcmdldCwgdGFyZ2V0cykgOiBfaXNTdHJpbmcodmFsdWUpICYmIH52YWx1ZS5pbmRleE9mKFwicmFuZG9tKFwiKSA/IF9yZXBsYWNlUmFuZG9tKHZhbHVlKSA6IHZhbHVlO1xufSxcbiAgICBfc3RhZ2dlclR3ZWVuUHJvcHMgPSBfY2FsbGJhY2tOYW1lcyArIFwicmVwZWF0LHJlcGVhdERlbGF5LHlveW8scmVwZWF0UmVmcmVzaCx5b3lvRWFzZSxlYXNlUmV2ZXJzZSxhdXRvUmV2ZXJ0XCIsXG4gICAgX3N0YWdnZXJQcm9wc1RvU2tpcCA9IHt9O1xuXG5fZm9yRWFjaE5hbWUoX3N0YWdnZXJUd2VlblByb3BzICsgXCIsaWQsc3RhZ2dlcixkZWxheSxkdXJhdGlvbixwYXVzZWQsc2Nyb2xsVHJpZ2dlclwiLCBmdW5jdGlvbiAobmFtZSkge1xuICByZXR1cm4gX3N0YWdnZXJQcm9wc1RvU2tpcFtuYW1lXSA9IDE7XG59KTtcblxuX3N0YWdnZXJUd2VlblByb3BzID0gX3N0YWdnZXJUd2VlblByb3BzLnNwbGl0KFwiLFwiKTtcbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogVFdFRU5cbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKi9cblxuZXhwb3J0IHZhciBUd2VlbiA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoX0FuaW1hdGlvbjIpIHtcbiAgX2luaGVyaXRzTG9vc2UoVHdlZW4sIF9BbmltYXRpb24yKTtcblxuICBmdW5jdGlvbiBUd2Vlbih0YXJnZXRzLCB2YXJzLCBwb3NpdGlvbiwgc2tpcEluaGVyaXQpIHtcbiAgICB2YXIgX3RoaXMzO1xuXG4gICAgaWYgKHR5cGVvZiB2YXJzID09PSBcIm51bWJlclwiKSB7XG4gICAgICBwb3NpdGlvbi5kdXJhdGlvbiA9IHZhcnM7XG4gICAgICB2YXJzID0gcG9zaXRpb247XG4gICAgICBwb3NpdGlvbiA9IG51bGw7XG4gICAgfVxuXG4gICAgX3RoaXMzID0gX0FuaW1hdGlvbjIuY2FsbCh0aGlzLCBza2lwSW5oZXJpdCA/IHZhcnMgOiBfaW5oZXJpdERlZmF1bHRzKHZhcnMpKSB8fCB0aGlzO1xuICAgIHZhciBfdGhpczMkdmFycyA9IF90aGlzMy52YXJzLFxuICAgICAgICBkdXJhdGlvbiA9IF90aGlzMyR2YXJzLmR1cmF0aW9uLFxuICAgICAgICBkZWxheSA9IF90aGlzMyR2YXJzLmRlbGF5LFxuICAgICAgICBpbW1lZGlhdGVSZW5kZXIgPSBfdGhpczMkdmFycy5pbW1lZGlhdGVSZW5kZXIsXG4gICAgICAgIHN0YWdnZXIgPSBfdGhpczMkdmFycy5zdGFnZ2VyLFxuICAgICAgICBvdmVyd3JpdGUgPSBfdGhpczMkdmFycy5vdmVyd3JpdGUsXG4gICAgICAgIGtleWZyYW1lcyA9IF90aGlzMyR2YXJzLmtleWZyYW1lcyxcbiAgICAgICAgZGVmYXVsdHMgPSBfdGhpczMkdmFycy5kZWZhdWx0cyxcbiAgICAgICAgc2Nyb2xsVHJpZ2dlciA9IF90aGlzMyR2YXJzLnNjcm9sbFRyaWdnZXIsXG4gICAgICAgIHBhcmVudCA9IHZhcnMucGFyZW50IHx8IF9nbG9iYWxUaW1lbGluZSxcbiAgICAgICAgcGFyc2VkVGFyZ2V0cyA9IChfaXNBcnJheSh0YXJnZXRzKSB8fCBfaXNUeXBlZEFycmF5KHRhcmdldHMpID8gX2lzTnVtYmVyKHRhcmdldHNbMF0pIDogXCJsZW5ndGhcIiBpbiB2YXJzKSA/IFt0YXJnZXRzXSA6IHRvQXJyYXkodGFyZ2V0cyksXG4gICAgICAgIHRsLFxuICAgICAgICBpLFxuICAgICAgICBjb3B5LFxuICAgICAgICBsLFxuICAgICAgICBwLFxuICAgICAgICBjdXJUYXJnZXQsXG4gICAgICAgIHN0YWdnZXJGdW5jLFxuICAgICAgICBzdGFnZ2VyVmFyc1RvTWVyZ2U7XG4gICAgX3RoaXMzLl90YXJnZXRzID0gcGFyc2VkVGFyZ2V0cy5sZW5ndGggPyBfaGFybmVzcyhwYXJzZWRUYXJnZXRzKSA6IF93YXJuKFwiR1NBUCB0YXJnZXQgXCIgKyB0YXJnZXRzICsgXCIgbm90IGZvdW5kLiBodHRwczovL2dzYXAuY29tXCIsICFfY29uZmlnLm51bGxUYXJnZXRXYXJuKSB8fCBbXTtcbiAgICBfdGhpczMuX3B0TG9va3VwID0gW107IC8vUHJvcFR3ZWVuIGxvb2t1cC4gQW4gYXJyYXkgY29udGFpbmluZyBhbiBvYmplY3QgZm9yIGVhY2ggdGFyZ2V0LCBoYXZpbmcga2V5cyBmb3IgZWFjaCB0d2VlbmluZyBwcm9wZXJ0eVxuXG4gICAgX3RoaXMzLl9vdmVyd3JpdGUgPSBvdmVyd3JpdGU7XG5cbiAgICBpZiAoa2V5ZnJhbWVzIHx8IHN0YWdnZXIgfHwgX2lzRnVuY09yU3RyaW5nKGR1cmF0aW9uKSB8fCBfaXNGdW5jT3JTdHJpbmcoZGVsYXkpKSB7XG4gICAgICB2YXJzID0gX3RoaXMzLnZhcnM7XG4gICAgICB2YXIgZWFzZVJldmVyc2UgPSB2YXJzLmVhc2VSZXZlcnNlIHx8IHZhcnMueW95b0Vhc2U7XG4gICAgICB0bCA9IF90aGlzMy50aW1lbGluZSA9IG5ldyBUaW1lbGluZSh7XG4gICAgICAgIGRhdGE6IFwibmVzdGVkXCIsXG4gICAgICAgIGRlZmF1bHRzOiBkZWZhdWx0cyB8fCB7fSxcbiAgICAgICAgdGFyZ2V0czogcGFyZW50ICYmIHBhcmVudC5kYXRhID09PSBcIm5lc3RlZFwiID8gcGFyZW50LnZhcnMudGFyZ2V0cyA6IHBhcnNlZFRhcmdldHNcbiAgICAgIH0pOyAvLyB3ZSBuZWVkIHRvIHN0b3JlIHRoZSB0YXJnZXRzIGJlY2F1c2UgZm9yIHN0YWdnZXJzIGFuZCBrZXlmcmFtZXMsIHdlIGVuZCB1cCBjcmVhdGluZyBhbiBpbmRpdmlkdWFsIHR3ZWVuIGZvciBlYWNoIGJ1dCBmdW5jdGlvbi1iYXNlZCB2YWx1ZXMgbmVlZCB0byBrbm93IHRoZSBpbmRleCBhbmQgdGhlIHdob2xlIEFycmF5IG9mIHRhcmdldHMuXG5cbiAgICAgIHRsLmtpbGwoKTtcbiAgICAgIHRsLnBhcmVudCA9IHRsLl9kcCA9IF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMzKTtcbiAgICAgIHRsLl9zdGFydCA9IDA7XG5cbiAgICAgIGlmIChzdGFnZ2VyIHx8IF9pc0Z1bmNPclN0cmluZyhkdXJhdGlvbikgfHwgX2lzRnVuY09yU3RyaW5nKGRlbGF5KSkge1xuICAgICAgICBsID0gcGFyc2VkVGFyZ2V0cy5sZW5ndGg7XG4gICAgICAgIHN0YWdnZXJGdW5jID0gc3RhZ2dlciAmJiBkaXN0cmlidXRlKHN0YWdnZXIpO1xuXG4gICAgICAgIGlmIChfaXNPYmplY3Qoc3RhZ2dlcikpIHtcbiAgICAgICAgICAvL3VzZXJzIGNhbiBwYXNzIGluIGNhbGxiYWNrcyBsaWtlIG9uU3RhcnQvb25Db21wbGV0ZSBpbiB0aGUgc3RhZ2dlciBvYmplY3QuIFRoZXNlIHNob3VsZCBmaXJlIHdpdGggZWFjaCBpbmRpdmlkdWFsIHR3ZWVuLlxuICAgICAgICAgIGZvciAocCBpbiBzdGFnZ2VyKSB7XG4gICAgICAgICAgICBpZiAofl9zdGFnZ2VyVHdlZW5Qcm9wcy5pbmRleE9mKHApKSB7XG4gICAgICAgICAgICAgIHN0YWdnZXJWYXJzVG9NZXJnZSB8fCAoc3RhZ2dlclZhcnNUb01lcmdlID0ge30pO1xuICAgICAgICAgICAgICBzdGFnZ2VyVmFyc1RvTWVyZ2VbcF0gPSBzdGFnZ2VyW3BdO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGZvciAoaSA9IDA7IGkgPCBsOyBpKyspIHtcbiAgICAgICAgICBjb3B5ID0gX2NvcHlFeGNsdWRpbmcodmFycywgX3N0YWdnZXJQcm9wc1RvU2tpcCk7XG4gICAgICAgICAgY29weS5zdGFnZ2VyID0gMDtcbiAgICAgICAgICBlYXNlUmV2ZXJzZSAmJiAoY29weS5lYXNlUmV2ZXJzZSA9IGVhc2VSZXZlcnNlKTtcbiAgICAgICAgICBzdGFnZ2VyVmFyc1RvTWVyZ2UgJiYgX21lcmdlKGNvcHksIHN0YWdnZXJWYXJzVG9NZXJnZSk7XG4gICAgICAgICAgY3VyVGFyZ2V0ID0gcGFyc2VkVGFyZ2V0c1tpXTsgLy9kb24ndCBqdXN0IGNvcHkgZHVyYXRpb24gb3IgZGVsYXkgYmVjYXVzZSBpZiB0aGV5J3JlIGEgc3RyaW5nIG9yIGZ1bmN0aW9uLCB3ZSdkIGVuZCB1cCBpbiBhbiBpbmZpbml0ZSBsb29wIGJlY2F1c2UgX2lzRnVuY09yU3RyaW5nKCkgd291bGQgZXZhbHVhdGUgYXMgdHJ1ZSBpbiB0aGUgY2hpbGQgdHdlZW5zLCBlbnRlcmluZyB0aGlzIGxvb3AsIGV0Yy4gU28gd2UgcGFyc2UgdGhlIHZhbHVlIHN0cmFpZ2h0IGZyb20gdmFycyBhbmQgZGVmYXVsdCB0byAwLlxuXG4gICAgICAgICAgY29weS5kdXJhdGlvbiA9ICtfcGFyc2VGdW5jT3JTdHJpbmcoZHVyYXRpb24sIF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMzKSwgaSwgY3VyVGFyZ2V0LCBwYXJzZWRUYXJnZXRzKTtcbiAgICAgICAgICBjb3B5LmRlbGF5ID0gKCtfcGFyc2VGdW5jT3JTdHJpbmcoZGVsYXksIF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMzKSwgaSwgY3VyVGFyZ2V0LCBwYXJzZWRUYXJnZXRzKSB8fCAwKSAtIF90aGlzMy5fZGVsYXk7XG5cbiAgICAgICAgICBpZiAoIXN0YWdnZXIgJiYgbCA9PT0gMSAmJiBjb3B5LmRlbGF5KSB7XG4gICAgICAgICAgICAvLyBpZiBzb21lb25lIGRvZXMgZGVsYXk6XCJyYW5kb20oMSwgNSlcIiwgcmVwZWF0Oi0xLCBmb3IgZXhhbXBsZSwgdGhlIGRlbGF5IHNob3VsZG4ndCBiZSBpbnNpZGUgdGhlIHJlcGVhdC5cbiAgICAgICAgICAgIF90aGlzMy5fZGVsYXkgPSBkZWxheSA9IGNvcHkuZGVsYXk7XG4gICAgICAgICAgICBfdGhpczMuX3N0YXJ0ICs9IGRlbGF5O1xuICAgICAgICAgICAgY29weS5kZWxheSA9IDA7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGwudG8oY3VyVGFyZ2V0LCBjb3B5LCBzdGFnZ2VyRnVuYyA/IHN0YWdnZXJGdW5jKGksIGN1clRhcmdldCwgcGFyc2VkVGFyZ2V0cykgOiAwKTtcbiAgICAgICAgICB0bC5fZWFzZSA9IF9lYXNlTWFwLm5vbmU7XG4gICAgICAgIH1cblxuICAgICAgICB0bC5kdXJhdGlvbigpID8gZHVyYXRpb24gPSBkZWxheSA9IDAgOiBfdGhpczMudGltZWxpbmUgPSAwOyAvLyBpZiB0aGUgdGltZWxpbmUncyBkdXJhdGlvbiBpcyAwLCB3ZSBkb24ndCBuZWVkIGEgdGltZWxpbmUgaW50ZXJuYWxseSFcbiAgICAgIH0gZWxzZSBpZiAoa2V5ZnJhbWVzKSB7XG4gICAgICAgIF9pbmhlcml0RGVmYXVsdHMoX3NldERlZmF1bHRzKHRsLnZhcnMuZGVmYXVsdHMsIHtcbiAgICAgICAgICBlYXNlOiBcIm5vbmVcIlxuICAgICAgICB9KSk7XG5cbiAgICAgICAgdGwuX2Vhc2UgPSBfcGFyc2VFYXNlKGtleWZyYW1lcy5lYXNlIHx8IHZhcnMuZWFzZSB8fCBcIm5vbmVcIik7XG4gICAgICAgIHZhciB0aW1lID0gMCxcbiAgICAgICAgICAgIGEsXG4gICAgICAgICAgICBrZixcbiAgICAgICAgICAgIHY7XG5cbiAgICAgICAgaWYgKF9pc0FycmF5KGtleWZyYW1lcykpIHtcbiAgICAgICAgICBrZXlmcmFtZXMuZm9yRWFjaChmdW5jdGlvbiAoZnJhbWUpIHtcbiAgICAgICAgICAgIHJldHVybiB0bC50byhwYXJzZWRUYXJnZXRzLCBmcmFtZSwgXCI+XCIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRsLmR1cmF0aW9uKCk7IC8vIHRvIGVuc3VyZSB0bC5fZHVyIGlzIGNhY2hlZCBiZWNhdXNlIHdlIHRhcCBpbnRvIGl0IGZvciBwZXJmb3JtYW5jZSBwdXJwb3NlcyBpbiB0aGUgcmVuZGVyKCkgbWV0aG9kLlxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvcHkgPSB7fTtcblxuICAgICAgICAgIGZvciAocCBpbiBrZXlmcmFtZXMpIHtcbiAgICAgICAgICAgIHAgPT09IFwiZWFzZVwiIHx8IHAgPT09IFwiZWFzZUVhY2hcIiB8fCBfcGFyc2VLZXlmcmFtZShwLCBrZXlmcmFtZXNbcF0sIGNvcHksIGtleWZyYW1lcy5lYXNlRWFjaCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgZm9yIChwIGluIGNvcHkpIHtcbiAgICAgICAgICAgIGEgPSBjb3B5W3BdLnNvcnQoZnVuY3Rpb24gKGEsIGIpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIGEudCAtIGIudDtcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGltZSA9IDA7XG5cbiAgICAgICAgICAgIGZvciAoaSA9IDA7IGkgPCBhLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgIGtmID0gYVtpXTtcbiAgICAgICAgICAgICAgdiA9IHtcbiAgICAgICAgICAgICAgICBlYXNlOiBrZi5lLFxuICAgICAgICAgICAgICAgIGR1cmF0aW9uOiAoa2YudCAtIChpID8gYVtpIC0gMV0udCA6IDApKSAvIDEwMCAqIGR1cmF0aW9uXG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIHZbcF0gPSBrZi52O1xuICAgICAgICAgICAgICB0bC50byhwYXJzZWRUYXJnZXRzLCB2LCB0aW1lKTtcbiAgICAgICAgICAgICAgdGltZSArPSB2LmR1cmF0aW9uO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHRsLmR1cmF0aW9uKCkgPCBkdXJhdGlvbiAmJiB0bC50byh7fSwge1xuICAgICAgICAgICAgZHVyYXRpb246IGR1cmF0aW9uIC0gdGwuZHVyYXRpb24oKVxuICAgICAgICAgIH0pOyAvLyBpbiBjYXNlIGtleWZyYW1lcyBkaWRuJ3QgZ28gdG8gMTAwJVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGR1cmF0aW9uIHx8IF90aGlzMy5kdXJhdGlvbihkdXJhdGlvbiA9IHRsLmR1cmF0aW9uKCkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBfdGhpczMudGltZWxpbmUgPSAwOyAvL3NwZWVkIG9wdGltaXphdGlvbiwgZmFzdGVyIGxvb2t1cHMgKG5vIGdvaW5nIHVwIHRoZSBwcm90b3R5cGUgY2hhaW4pXG4gICAgfVxuXG4gICAgaWYgKG92ZXJ3cml0ZSA9PT0gdHJ1ZSAmJiAhX3N1cHByZXNzT3ZlcndyaXRlcykge1xuICAgICAgX292ZXJ3cml0aW5nVHdlZW4gPSBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyk7XG5cbiAgICAgIF9nbG9iYWxUaW1lbGluZS5raWxsVHdlZW5zT2YocGFyc2VkVGFyZ2V0cyk7XG5cbiAgICAgIF9vdmVyd3JpdGluZ1R3ZWVuID0gMDtcbiAgICB9XG5cbiAgICBfYWRkVG9UaW1lbGluZShwYXJlbnQsIF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMzKSwgcG9zaXRpb24pO1xuXG4gICAgdmFycy5yZXZlcnNlZCAmJiBfdGhpczMucmV2ZXJzZSgpO1xuICAgIHZhcnMucGF1c2VkICYmIF90aGlzMy5wYXVzZWQodHJ1ZSk7XG5cbiAgICBpZiAoaW1tZWRpYXRlUmVuZGVyIHx8ICFkdXJhdGlvbiAmJiAha2V5ZnJhbWVzICYmIF90aGlzMy5fc3RhcnQgPT09IF9yb3VuZFByZWNpc2UocGFyZW50Ll90aW1lKSAmJiBfaXNOb3RGYWxzZShpbW1lZGlhdGVSZW5kZXIpICYmIF9oYXNOb1BhdXNlZEFuY2VzdG9ycyhfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMykpICYmIHBhcmVudC5kYXRhICE9PSBcIm5lc3RlZFwiKSB7XG4gICAgICBfdGhpczMuX3RUaW1lID0gLV90aW55TnVtOyAvL2ZvcmNlcyBhIHJlbmRlciB3aXRob3V0IGhhdmluZyB0byBzZXQgdGhlIHJlbmRlcigpIFwiZm9yY2VcIiBwYXJhbWV0ZXIgdG8gdHJ1ZSBiZWNhdXNlIHdlIHdhbnQgdG8gYWxsb3cgbGF6eWluZyBieSBkZWZhdWx0ICh1c2luZyB0aGUgXCJmb3JjZVwiIHBhcmFtZXRlciBhbHdheXMgZm9yY2VzIGFuIGltbWVkaWF0ZSBmdWxsIHJlbmRlcilcblxuICAgICAgX3RoaXMzLnJlbmRlcihNYXRoLm1heCgwLCAtZGVsYXkpIHx8IDApOyAvL2luIGNhc2UgZGVsYXkgaXMgbmVnYXRpdmVcblxuICAgIH1cblxuICAgIHNjcm9sbFRyaWdnZXIgJiYgX3Njcm9sbFRyaWdnZXIoX2Fzc2VydFRoaXNJbml0aWFsaXplZChfdGhpczMpLCBzY3JvbGxUcmlnZ2VyKTtcbiAgICByZXR1cm4gX3RoaXMzO1xuICB9XG5cbiAgdmFyIF9wcm90bzMgPSBUd2Vlbi5wcm90b3R5cGU7XG5cbiAgX3Byb3RvMy5yZW5kZXIgPSBmdW5jdGlvbiByZW5kZXIodG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpIHtcbiAgICB2YXIgcHJldlRpbWUgPSB0aGlzLl90aW1lLFxuICAgICAgICB0RHVyID0gdGhpcy5fdER1cixcbiAgICAgICAgZHVyID0gdGhpcy5fZHVyLFxuICAgICAgICBpc05lZ2F0aXZlID0gdG90YWxUaW1lIDwgMCxcbiAgICAgICAgdFRpbWUgPSB0b3RhbFRpbWUgPiB0RHVyIC0gX3RpbnlOdW0gJiYgIWlzTmVnYXRpdmUgPyB0RHVyIDogdG90YWxUaW1lIDwgX3RpbnlOdW0gPyAwIDogdG90YWxUaW1lLFxuICAgICAgICB0aW1lLFxuICAgICAgICBwdCxcbiAgICAgICAgaXRlcmF0aW9uLFxuICAgICAgICBjeWNsZUR1cmF0aW9uLFxuICAgICAgICBwcmV2SXRlcmF0aW9uLFxuICAgICAgICBpc1lveW8sXG4gICAgICAgIHJhdGlvLFxuICAgICAgICB0aW1lbGluZTtcblxuICAgIGlmICghZHVyKSB7XG4gICAgICBfcmVuZGVyWmVyb0R1cmF0aW9uVHdlZW4odGhpcywgdG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgIH0gZWxzZSBpZiAodFRpbWUgIT09IHRoaXMuX3RUaW1lIHx8ICF0b3RhbFRpbWUgfHwgZm9yY2UgfHwgIXRoaXMuX2luaXR0ZWQgJiYgdGhpcy5fdFRpbWUgfHwgdGhpcy5fc3RhcnRBdCAmJiB0aGlzLl96VGltZSA8IDAgIT09IGlzTmVnYXRpdmUgfHwgdGhpcy5fbGF6eSkge1xuICAgICAgLy8gdGhpcyBzZW5zZXMgaWYgd2UncmUgY3Jvc3Npbmcgb3ZlciB0aGUgc3RhcnQgdGltZSwgaW4gd2hpY2ggY2FzZSB3ZSBtdXN0IHJlY29yZCBfelRpbWUgYW5kIGZvcmNlIHRoZSByZW5kZXIsIGJ1dCB3ZSBkbyBpdCBpbiB0aGlzIGxlbmd0aHkgY29uZGl0aW9uYWwgd2F5IGZvciBwZXJmb3JtYW5jZSByZWFzb25zICh1c3VhbGx5IHdlIGNhbiBza2lwIHRoZSBjYWxjdWxhdGlvbnMpOiB0aGlzLl9pbml0dGVkICYmICh0aGlzLl96VGltZSA8IDApICE9PSAodG90YWxUaW1lIDwgMClcbiAgICAgIHRpbWUgPSB0VGltZTtcbiAgICAgIHRpbWVsaW5lID0gdGhpcy50aW1lbGluZTtcblxuICAgICAgaWYgKHRoaXMuX3JlcGVhdCkge1xuICAgICAgICAvL2FkanVzdCB0aGUgdGltZSBmb3IgcmVwZWF0cyBhbmQgeW95b3NcbiAgICAgICAgY3ljbGVEdXJhdGlvbiA9IGR1ciArIHRoaXMuX3JEZWxheTtcblxuICAgICAgICBpZiAodGhpcy5fcmVwZWF0IDwgLTEgJiYgaXNOZWdhdGl2ZSkge1xuICAgICAgICAgIHJldHVybiB0aGlzLnRvdGFsVGltZShjeWNsZUR1cmF0aW9uICogMTAwICsgdG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgICAgICB9XG5cbiAgICAgICAgdGltZSA9IF9yb3VuZFByZWNpc2UodFRpbWUgJSBjeWNsZUR1cmF0aW9uKTsgLy9yb3VuZCB0byBhdm9pZCBmbG9hdGluZyBwb2ludCBlcnJvcnMuICg0ICUgMC44IHNob3VsZCBiZSAwIGJ1dCBzb21lIGJyb3dzZXJzIHJlcG9ydCBpdCBhcyAwLjc5OTk5OTk5ISlcblxuICAgICAgICBpZiAodFRpbWUgPT09IHREdXIpIHtcbiAgICAgICAgICAvLyB0aGUgdER1ciA9PT0gdFRpbWUgaXMgZm9yIGVkZ2UgY2FzZXMgd2hlcmUgdGhlcmUncyBhIGxlbmd0aHkgZGVjaW1hbCBvbiB0aGUgZHVyYXRpb24gYW5kIGl0IG1heSByZWFjaCB0aGUgdmVyeSBlbmQgYnV0IHRoZSB0aW1lIGlzIHJlbmRlcmVkIGFzIG5vdC1xdWl0ZS10aGVyZSAocmVtZW1iZXIsIHREdXIgaXMgcm91bmRlZCB0byA0IGRlY2ltYWxzIHdoZXJlYXMgZHVyIGlzbid0KVxuICAgICAgICAgIGl0ZXJhdGlvbiA9IHRoaXMuX3JlcGVhdDtcbiAgICAgICAgICB0aW1lID0gZHVyO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHByZXZJdGVyYXRpb24gPSBfcm91bmRQcmVjaXNlKHRUaW1lIC8gY3ljbGVEdXJhdGlvbik7IC8vIGZ1bGwgZGVjaW1hbCB2ZXJzaW9uIG9mIGl0ZXJhdGlvbnMsIG5vdCB0aGUgcHJldmlvdXMgaXRlcmF0aW9uICh3ZSdyZSByZXVzaW5nIHByZXZJdGVyYXRpb24gdmFyaWFibGUgZm9yIGVmZmljaWVuY3kpXG5cbiAgICAgICAgICBpdGVyYXRpb24gPSB+fnByZXZJdGVyYXRpb247XG5cbiAgICAgICAgICBpZiAoaXRlcmF0aW9uICYmIGl0ZXJhdGlvbiA9PT0gcHJldkl0ZXJhdGlvbikge1xuICAgICAgICAgICAgdGltZSA9IGR1cjtcbiAgICAgICAgICAgIGl0ZXJhdGlvbi0tO1xuICAgICAgICAgIH0gZWxzZSBpZiAodGltZSA+IGR1cikge1xuICAgICAgICAgICAgdGltZSA9IGR1cjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpc1lveW8gPSB0aGlzLl95b3lvICYmIGl0ZXJhdGlvbiAmIDE7XG4gICAgICAgIGlmIChpc1lveW8pIHRpbWUgPSBkdXIgLSB0aW1lO1xuICAgICAgICBwcmV2SXRlcmF0aW9uID0gX2FuaW1hdGlvbkN5Y2xlKHRoaXMuX3RUaW1lLCBjeWNsZUR1cmF0aW9uKTtcblxuICAgICAgICBpZiAodGltZSA9PT0gcHJldlRpbWUgJiYgIWZvcmNlICYmIHRoaXMuX2luaXR0ZWQgJiYgaXRlcmF0aW9uID09PSBwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgICAgLy9jb3VsZCBiZSBkdXJpbmcgdGhlIHJlcGVhdERlbGF5IHBhcnQuIE5vIG5lZWQgdG8gcmVuZGVyIGFuZCBmaXJlIGNhbGxiYWNrcy5cbiAgICAgICAgICB0aGlzLl90VGltZSA9IHRUaW1lO1xuICAgICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGl0ZXJhdGlvbiAhPT0gcHJldkl0ZXJhdGlvbikge1xuICAgICAgICAgIC8vcmVwZWF0UmVmcmVzaCBmdW5jdGlvbmFsaXR5XG4gICAgICAgICAgaWYgKHRoaXMudmFycy5yZXBlYXRSZWZyZXNoICYmICFpc1lveW8gJiYgIXRoaXMuX2xvY2sgJiYgdGltZSAhPT0gY3ljbGVEdXJhdGlvbiAmJiB0aGlzLl9pbml0dGVkKSB7XG4gICAgICAgICAgICAvLyB0aGlzLl90aW1lIHdpbGwgPT09IGN5Y2xlRHVyYXRpb24gd2hlbiB3ZSByZW5kZXIgYXQgRVhBQ1RMWSB0aGUgZW5kIG9mIGFuIGl0ZXJhdGlvbi4gV2l0aG91dCB0aGlzIGNvbmRpdGlvbiwgaXQnZCBvZnRlbiBkbyB0aGUgcmVwZWF0UmVmcmVzaCByZW5kZXIgVFdJQ0UgKGFnYWluIG9uIHRoZSB2ZXJ5IG5leHQgdGljaykuXG4gICAgICAgICAgICB0aGlzLl9sb2NrID0gZm9yY2UgPSAxOyAvL2ZvcmNlLCBvdGhlcndpc2UgaWYgbGF6eSBpcyB0cnVlLCB0aGUgX2F0dGVtcHRJbml0VHdlZW4oKSB3aWxsIHJldHVybiBhbmQgd2UnbGwganVtcCBvdXQgYW5kIGdldCBjYXVnaHQgYm91bmNpbmcgb24gZWFjaCB0aWNrLlxuXG4gICAgICAgICAgICB0aGlzLnJlbmRlcihfcm91bmRQcmVjaXNlKGN5Y2xlRHVyYXRpb24gKiBpdGVyYXRpb24pLCB0cnVlKS5pbnZhbGlkYXRlKCkuX2xvY2sgPSAwO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuX2luaXR0ZWQpIHtcbiAgICAgICAgaWYgKF9hdHRlbXB0SW5pdFR3ZWVuKHRoaXMsIGlzTmVnYXRpdmUgPyB0b3RhbFRpbWUgOiB0aW1lLCBmb3JjZSwgc3VwcHJlc3NFdmVudHMsIHRUaW1lKSkge1xuICAgICAgICAgIHRoaXMuX3RUaW1lID0gMDsgLy8gaW4gY29uc3RydWN0b3IgaWYgaW1tZWRpYXRlUmVuZGVyIGlzIHRydWUsIHdlIHNldCBfdFRpbWUgdG8gLV90aW55TnVtIHRvIGhhdmUgdGhlIHBsYXloZWFkIGNyb3NzIHRoZSBzdGFydGluZyBwb2ludCBidXQgd2UgY2FuJ3QgbGVhdmUgX3RUaW1lIGFzIGEgbmVnYXRpdmUgbnVtYmVyLlxuXG4gICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAocHJldlRpbWUgIT09IHRoaXMuX3RpbWUgJiYgIShmb3JjZSAmJiB0aGlzLnZhcnMucmVwZWF0UmVmcmVzaCAmJiBpdGVyYXRpb24gIT09IHByZXZJdGVyYXRpb24pKSB7XG4gICAgICAgICAgLy8gcmFyZSBlZGdlIGNhc2UgLSBkdXJpbmcgaW5pdGlhbGl6YXRpb24sIGFuIG9uVXBkYXRlIGluIHRoZSBfc3RhcnRBdCAoLmZyb21UbygpKSBtaWdodCBmb3JjZSB0aGlzIHR3ZWVuIHRvIHJlbmRlciBhdCBhIGRpZmZlcmVudCBzcG90IGluIHdoaWNoIGNhc2Ugd2Ugc2hvdWxkIGRpdGNoIHRoaXMgcmVuZGVyKCkgY2FsbCBzbyB0aGF0IGl0IGRvZXNuJ3QgcmV2ZXJ0IHRoZSB2YWx1ZXMuIEJ1dCB3ZSBhbHNvIGRvbid0IHdhbnQgdG8gZHVtcCBpZiB3ZSdyZSBkb2luZyBhIHJlcGVhdFJlZnJlc2ggcmVuZGVyIVxuICAgICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGR1ciAhPT0gdGhpcy5fZHVyKSB7XG4gICAgICAgICAgLy8gd2hpbGUgaW5pdHRpbmcsIGEgcGx1Z2luIGxpa2UgSW5lcnRpYVBsdWdpbiBtaWdodCBhbHRlciB0aGUgZHVyYXRpb24sIHNvIHJlcnVuIGZyb20gdGhlIHN0YXJ0IHRvIGVuc3VyZSBldmVyeXRoaW5nIHJlbmRlcnMgYXMgaXQgc2hvdWxkLlxuICAgICAgICAgIHJldHVybiB0aGlzLnJlbmRlcih0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuX3JFYXNlKSB7XG4gICAgICAgIHZhciBpbnYgPSB0aW1lIDwgcHJldlRpbWU7XG5cbiAgICAgICAgaWYgKGludiAhPT0gdGhpcy5faW52KSB7XG4gICAgICAgICAgdmFyIHNlZ0R1ciA9IGludiA/IHByZXZUaW1lIDogZHVyIC0gcHJldlRpbWU7XG4gICAgICAgICAgdGhpcy5faW52ID0gaW52O1xuICAgICAgICAgIGlmICh0aGlzLl9mcm9tKSB0aGlzLnJhdGlvID0gMSAtIHRoaXMucmF0aW87XG4gICAgICAgICAgdGhpcy5faW52UmF0aW8gPSB0aGlzLnJhdGlvO1xuICAgICAgICAgIHRoaXMuX2ludlRpbWUgPSBwcmV2VGltZTtcbiAgICAgICAgICB0aGlzLl9pbnZSZWNpcCA9IHNlZ0R1ciA/IChpbnYgPyAtMSA6IDEpIC8gc2VnRHVyIDogMDtcbiAgICAgICAgICB0aGlzLl9pbnZTY2FsZSA9IGludiA/IC10aGlzLnJhdGlvIDogMSAtIHRoaXMucmF0aW87XG4gICAgICAgICAgdGhpcy5faW52RWFzZSA9IGludiA/IHRoaXMuX3JFYXNlIDogdGhpcy5fZWFzZTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMucmF0aW8gPSByYXRpbyA9IHRoaXMuX2ludlJhdGlvICsgdGhpcy5faW52U2NhbGUgKiB0aGlzLl9pbnZFYXNlKCh0aW1lIC0gdGhpcy5faW52VGltZSkgKiB0aGlzLl9pbnZSZWNpcCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJhdGlvID0gcmF0aW8gPSB0aGlzLl9lYXNlKHRpbWUgLyBkdXIpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5fZnJvbSkgdGhpcy5yYXRpbyA9IHJhdGlvID0gMSAtIHJhdGlvO1xuICAgICAgdGhpcy5fdFRpbWUgPSB0VGltZTtcbiAgICAgIHRoaXMuX3RpbWUgPSB0aW1lO1xuXG4gICAgICBpZiAoIXRoaXMuX2FjdCAmJiB0aGlzLl90cykge1xuICAgICAgICB0aGlzLl9hY3QgPSAxOyAvL2FzIGxvbmcgYXMgaXQncyBub3QgcGF1c2VkLCBmb3JjZSBpdCB0byBiZSBhY3RpdmUgc28gdGhhdCBpZiB0aGUgdXNlciByZW5kZXJzIGluZGVwZW5kZW50IG9mIHRoZSBwYXJlbnQgdGltZWxpbmUsIGl0J2xsIGJlIGZvcmNlZCB0byByZS1yZW5kZXIgb24gdGhlIG5leHQgdGljay5cblxuICAgICAgICB0aGlzLl9sYXp5ID0gMDtcbiAgICAgIH1cblxuICAgICAgaWYgKCFwcmV2VGltZSAmJiB0VGltZSAmJiAhc3VwcHJlc3NFdmVudHMgJiYgIXByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgX2NhbGxiYWNrKHRoaXMsIFwib25TdGFydFwiKTtcblxuICAgICAgICBpZiAodGhpcy5fdFRpbWUgIT09IHRUaW1lKSB7XG4gICAgICAgICAgLy8gaW4gY2FzZSB0aGUgb25TdGFydCB0cmlnZ2VyZWQgYSByZW5kZXIgYXQgYSBkaWZmZXJlbnQgc3BvdCwgZWplY3QuIExpa2UgaWYgc29tZW9uZSBkaWQgYW5pbWF0aW9uLnBhdXNlKDAuNSkgb3Igc29tZXRoaW5nIGluc2lkZSB0aGUgb25TdGFydC5cbiAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBwdCA9IHRoaXMuX3B0O1xuXG4gICAgICB3aGlsZSAocHQpIHtcbiAgICAgICAgcHQucihyYXRpbywgcHQuZCk7XG4gICAgICAgIHB0ID0gcHQuX25leHQ7XG4gICAgICB9XG5cbiAgICAgIHRpbWVsaW5lICYmIHRpbWVsaW5lLnJlbmRlcih0b3RhbFRpbWUgPCAwID8gdG90YWxUaW1lIDogdGltZWxpbmUuX2R1ciAqIHRpbWVsaW5lLl9lYXNlKHRpbWUgLyB0aGlzLl9kdXIpLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpIHx8IHRoaXMuX3N0YXJ0QXQgJiYgKHRoaXMuX3pUaW1lID0gdG90YWxUaW1lKTtcblxuICAgICAgaWYgKHRoaXMuX29uVXBkYXRlICYmICFzdXBwcmVzc0V2ZW50cykge1xuICAgICAgICBpc05lZ2F0aXZlICYmIF9yZXdpbmRTdGFydEF0KHRoaXMsIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTsgLy9ub3RlOiBmb3IgcGVyZm9ybWFuY2UgcmVhc29ucywgd2UgdHVjayB0aGlzIGNvbmRpdGlvbmFsIGxvZ2ljIGluc2lkZSBsZXNzIHRyYXZlbGVkIGFyZWFzIChtb3N0IHR3ZWVucyBkb24ndCBoYXZlIGFuIG9uVXBkYXRlKS4gV2UnZCBqdXN0IGhhdmUgaXQgYXQgdGhlIGVuZCBiZWZvcmUgdGhlIG9uQ29tcGxldGUsIGJ1dCB0aGUgdmFsdWVzIHNob3VsZCBiZSB1cGRhdGVkIGJlZm9yZSBhbnkgb25VcGRhdGUgaXMgY2FsbGVkLCBzbyB3ZSBBTFNPIHB1dCBpdCBoZXJlIGFuZCB0aGVuIGlmIGl0J3Mgbm90IGNhbGxlZCwgd2UgZG8gc28gbGF0ZXIgbmVhciB0aGUgb25Db21wbGV0ZS5cblxuICAgICAgICBfY2FsbGJhY2sodGhpcywgXCJvblVwZGF0ZVwiKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5fcmVwZWF0ICYmIGl0ZXJhdGlvbiAhPT0gcHJldkl0ZXJhdGlvbiAmJiB0aGlzLnZhcnMub25SZXBlYXQgJiYgIXN1cHByZXNzRXZlbnRzICYmIHRoaXMucGFyZW50ICYmIF9jYWxsYmFjayh0aGlzLCBcIm9uUmVwZWF0XCIpO1xuXG4gICAgICBpZiAoKHRUaW1lID09PSB0aGlzLl90RHVyIHx8ICF0VGltZSkgJiYgdGhpcy5fdFRpbWUgPT09IHRUaW1lKSB7XG4gICAgICAgIGlzTmVnYXRpdmUgJiYgIXRoaXMuX29uVXBkYXRlICYmIF9yZXdpbmRTdGFydEF0KHRoaXMsIHRvdGFsVGltZSwgdHJ1ZSwgdHJ1ZSk7XG4gICAgICAgICh0b3RhbFRpbWUgfHwgIWR1cikgJiYgKHRUaW1lID09PSB0aGlzLl90RHVyICYmIHRoaXMuX3RzID4gMCB8fCAhdFRpbWUgJiYgdGhpcy5fdHMgPCAwKSAmJiBfcmVtb3ZlRnJvbVBhcmVudCh0aGlzLCAxKTsgLy8gZG9uJ3QgcmVtb3ZlIGlmIHdlJ3JlIHJlbmRlcmluZyBhdCBleGFjdGx5IGEgdGltZSBvZiAwLCBhcyB0aGVyZSBjb3VsZCBiZSBhdXRvUmV2ZXJ0IHZhbHVlcyB0aGF0IHNob3VsZCBnZXQgc2V0IG9uIHRoZSBuZXh0IHRpY2sgKGlmIHRoZSBwbGF5aGVhZCBnb2VzIGJhY2t3YXJkIGJleW9uZCB0aGUgc3RhcnRUaW1lLCBuZWdhdGl2ZSB0b3RhbFRpbWUpLiBEb24ndCByZW1vdmUgaWYgdGhlIHRpbWVsaW5lIGlzIHJldmVyc2VkIGFuZCB0aGUgcGxheWhlYWQgaXNuJ3QgYXQgMCwgb3RoZXJ3aXNlIHRsLnByb2dyZXNzKDEpLnJldmVyc2UoKSB3b24ndCB3b3JrLiBPbmx5IHJlbW92ZSBpZiB0aGUgcGxheWhlYWQgaXMgYXQgdGhlIGVuZCBhbmQgdGltZVNjYWxlIGlzIHBvc2l0aXZlLCBvciBpZiB0aGUgcGxheWhlYWQgaXMgYXQgMCBhbmQgdGhlIHRpbWVTY2FsZSBpcyBuZWdhdGl2ZS5cblxuICAgICAgICBpZiAoIXN1cHByZXNzRXZlbnRzICYmICEoaXNOZWdhdGl2ZSAmJiAhcHJldlRpbWUpICYmICh0VGltZSB8fCBwcmV2VGltZSB8fCBpc1lveW8pKSB7XG4gICAgICAgICAgLy8gaWYgcHJldlRpbWUgYW5kIHRUaW1lIGFyZSB6ZXJvLCB3ZSBzaG91bGRuJ3QgZmlyZSB0aGUgb25SZXZlcnNlQ29tcGxldGUuIFRoaXMgY291bGQgaGFwcGVuIGlmIHlvdSBnc2FwLnRvKC4uLiB7cGF1c2VkOnRydWV9KS5wbGF5KCk7XG4gICAgICAgICAgX2NhbGxiYWNrKHRoaXMsIHRUaW1lID09PSB0RHVyID8gXCJvbkNvbXBsZXRlXCIgOiBcIm9uUmV2ZXJzZUNvbXBsZXRlXCIsIHRydWUpO1xuXG4gICAgICAgICAgdGhpcy5fcHJvbSAmJiAhKHRUaW1lIDwgdER1ciAmJiB0aGlzLnRpbWVTY2FsZSgpID4gMCkgJiYgdGhpcy5fcHJvbSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMy50YXJnZXRzID0gZnVuY3Rpb24gdGFyZ2V0cygpIHtcbiAgICByZXR1cm4gdGhpcy5fdGFyZ2V0cztcbiAgfTtcblxuICBfcHJvdG8zLmludmFsaWRhdGUgPSBmdW5jdGlvbiBpbnZhbGlkYXRlKHNvZnQpIHtcbiAgICAvLyBcInNvZnRcIiBnaXZlcyB1cyBhIHdheSB0byBjbGVhciBvdXQgZXZlcnl0aGluZyBFWENFUFQgdGhlIHJlY29yZGVkIHByZS1cImZyb21cIiBwb3J0aW9uIG9mIGZyb20oKSB0d2VlbnMuIE90aGVyd2lzZSwgZm9yIGV4YW1wbGUsIGlmIHlvdSB0d2Vlbi5wcm9ncmVzcygxKS5yZW5kZXIoMCwgdHJ1ZSB0cnVlKS5pbnZhbGlkYXRlKCksIHRoZSBcImZyb21cIiB2YWx1ZXMgd291bGQgcGVyc2lzdCBhbmQgdGhlbiBvbiB0aGUgbmV4dCByZW5kZXIsIHRoZSBmcm9tKCkgdHdlZW5zIHdvdWxkIGluaXRpYWxpemUgYW5kIHRoZSBjdXJyZW50IHZhbHVlIHdvdWxkIG1hdGNoIHRoZSBcImZyb21cIiB2YWx1ZXMsIHRodXMgYW5pbWF0ZSBmcm9tIHRoZSBzYW1lIHZhbHVlIHRvIHRoZSBzYW1lIHZhbHVlIChubyBhbmltYXRpb24pLiBXZSB0YXAgaW50byB0aGlzIGluIFNjcm9sbFRyaWdnZXIncyByZWZyZXNoKCkgd2hlcmUgd2UgbXVzdCBwdXNoIGEgdHdlZW4gdG8gY29tcGxldGlvbiBhbmQgdGhlbiBiYWNrIGFnYWluIGJ1dCBob25vciBpdHMgaW5pdCBzdGF0ZSBpbiBjYXNlIHRoZSB0d2VlbiBpcyBkZXBlbmRlbnQgb24gYW5vdGhlciB0d2VlbiBmdXJ0aGVyIHVwIG9uIHRoZSBwYWdlLlxuICAgICghc29mdCB8fCAhdGhpcy52YXJzLnJ1bkJhY2t3YXJkcykgJiYgKHRoaXMuX3N0YXJ0QXQgPSAwKTtcbiAgICB0aGlzLl9wdCA9IHRoaXMuX29wID0gdGhpcy5fb25VcGRhdGUgPSB0aGlzLl9sYXp5ID0gdGhpcy5yYXRpbyA9IDA7XG4gICAgdGhpcy5fcHRMb29rdXAgPSBbXTtcbiAgICB0aGlzLnRpbWVsaW5lICYmIHRoaXMudGltZWxpbmUuaW52YWxpZGF0ZShzb2Z0KTtcbiAgICByZXR1cm4gX0FuaW1hdGlvbjIucHJvdG90eXBlLmludmFsaWRhdGUuY2FsbCh0aGlzLCBzb2Z0KTtcbiAgfTtcblxuICBfcHJvdG8zLnJlc2V0VG8gPSBmdW5jdGlvbiByZXNldFRvKHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSwgc2tpcFJlY3Vyc2lvbikge1xuICAgIF90aWNrZXJBY3RpdmUgfHwgX3RpY2tlci53YWtlKCk7XG4gICAgdGhpcy5fdHMgfHwgdGhpcy5wbGF5KCk7XG4gICAgdmFyIHRpbWUgPSBNYXRoLm1pbih0aGlzLl9kdXIsICh0aGlzLl9kcC5fdGltZSAtIHRoaXMuX3N0YXJ0KSAqIHRoaXMuX3RzKSxcbiAgICAgICAgcmF0aW87XG4gICAgdGhpcy5faW5pdHRlZCB8fCBfaW5pdFR3ZWVuKHRoaXMsIHRpbWUpO1xuICAgIHJhdGlvID0gdGhpcy5fZWFzZSh0aW1lIC8gdGhpcy5fZHVyKTsgLy8gZG9uJ3QganVzdCBnZXQgdHdlZW4ucmF0aW8gYmVjYXVzZSBpdCBtYXkgbm90IGhhdmUgcmVuZGVyZWQgeWV0LlxuICAgIC8vIHBvc3NpYmxlIGZ1dHVyZSBhZGRpdGlvbiB0byBhbGxvdyBhbiBvYmplY3Qgd2l0aCBtdWx0aXBsZSB2YWx1ZXMgdG8gdXBkYXRlLCBsaWtlIHR3ZWVuLnJlc2V0VG8oe3g6IDEwMCwgeTogMjAwfSk7IEF0IHRoaXMgcG9pbnQsIGl0IGRvZXNuJ3Qgc2VlbSB3b3J0aCB0aGUgYWRkZWQga2IgZ2l2ZW4gdGhlIGZhY3QgdGhhdCBtb3N0IHVzZXJzIHdpbGwgbGlrZWx5IG9wdCBmb3IgdGhlIGNvbnZlbmllbnQgZ3NhcC5xdWlja1RvKCkgd2F5IG9mIGludGVyYWN0aW5nIHdpdGggdGhpcyBtZXRob2QuXG4gICAgLy8gaWYgKF9pc09iamVjdChwcm9wZXJ0eSkpIHsgLy8gcGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uXG4gICAgLy8gXHRmb3IgKHAgaW4gcHJvcGVydHkpIHtcbiAgICAvLyBcdFx0aWYgKF91cGRhdGVQcm9wVHdlZW5zKHRoaXMsIHAsIHByb3BlcnR5W3BdLCB2YWx1ZSA/IHZhbHVlW3BdIDogbnVsbCwgc3RhcnQsIHJhdGlvLCB0aW1lKSkge1xuICAgIC8vIFx0XHRcdHJldHVybiB0aGlzLnJlc2V0VG8ocHJvcGVydHksIHZhbHVlLCBzdGFydCwgc3RhcnRJc1JlbGF0aXZlKTsgLy8gaWYgYSBQcm9wVHdlZW4gd2Fzbid0IGZvdW5kIGZvciB0aGUgcHJvcGVydHksIGl0J2xsIGdldCBmb3JjZWQgd2l0aCBhIHJlLWluaXRpYWxpemF0aW9uIHNvIHdlIG5lZWQgdG8ganVtcCBvdXQgYW5kIHN0YXJ0IG92ZXIgYWdhaW4uXG4gICAgLy8gXHRcdH1cbiAgICAvLyBcdH1cbiAgICAvLyB9IGVsc2Uge1xuXG4gICAgaWYgKF91cGRhdGVQcm9wVHdlZW5zKHRoaXMsIHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSwgcmF0aW8sIHRpbWUsIHNraXBSZWN1cnNpb24pKSB7XG4gICAgICByZXR1cm4gdGhpcy5yZXNldFRvKHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSwgMSk7IC8vIGlmIGEgUHJvcFR3ZWVuIHdhc24ndCBmb3VuZCBmb3IgdGhlIHByb3BlcnR5LCBpdCdsbCBnZXQgZm9yY2VkIHdpdGggYSByZS1pbml0aWFsaXphdGlvbiBzbyB3ZSBuZWVkIHRvIGp1bXAgb3V0IGFuZCBzdGFydCBvdmVyIGFnYWluLlxuICAgIH0gLy99XG5cblxuICAgIF9hbGlnblBsYXloZWFkKHRoaXMsIDApO1xuXG4gICAgdGhpcy5wYXJlbnQgfHwgX2FkZExpbmtlZExpc3RJdGVtKHRoaXMuX2RwLCB0aGlzLCBcIl9maXJzdFwiLCBcIl9sYXN0XCIsIHRoaXMuX2RwLl9zb3J0ID8gXCJfc3RhcnRcIiA6IDApO1xuICAgIHJldHVybiB0aGlzLnJlbmRlcigwKTtcbiAgfTtcblxuICBfcHJvdG8zLmtpbGwgPSBmdW5jdGlvbiBraWxsKHRhcmdldHMsIHZhcnMpIHtcbiAgICBpZiAodmFycyA9PT0gdm9pZCAwKSB7XG4gICAgICB2YXJzID0gXCJhbGxcIjtcbiAgICB9XG5cbiAgICBpZiAoIXRhcmdldHMgJiYgKCF2YXJzIHx8IHZhcnMgPT09IFwiYWxsXCIpKSB7XG4gICAgICB0aGlzLl9sYXp5ID0gdGhpcy5fcHQgPSAwO1xuICAgICAgdGhpcy5wYXJlbnQgPyBfaW50ZXJydXB0KHRoaXMpIDogdGhpcy5zY3JvbGxUcmlnZ2VyICYmIHRoaXMuc2Nyb2xsVHJpZ2dlci5raWxsKCEhX3JldmVydGluZyk7XG4gICAgICByZXR1cm4gdGhpcztcbiAgICB9XG5cbiAgICBpZiAodGhpcy50aW1lbGluZSkge1xuICAgICAgdmFyIHREdXIgPSB0aGlzLnRpbWVsaW5lLnRvdGFsRHVyYXRpb24oKTtcbiAgICAgIHRoaXMudGltZWxpbmUua2lsbFR3ZWVuc09mKHRhcmdldHMsIHZhcnMsIF9vdmVyd3JpdGluZ1R3ZWVuICYmIF9vdmVyd3JpdGluZ1R3ZWVuLnZhcnMub3ZlcndyaXRlICE9PSB0cnVlKS5fZmlyc3QgfHwgX2ludGVycnVwdCh0aGlzKTsgLy8gaWYgbm90aGluZyBpcyBsZWZ0IHR3ZWVuaW5nLCBpbnRlcnJ1cHQuXG5cbiAgICAgIHRoaXMucGFyZW50ICYmIHREdXIgIT09IHRoaXMudGltZWxpbmUudG90YWxEdXJhdGlvbigpICYmIF9zZXREdXJhdGlvbih0aGlzLCB0aGlzLl9kdXIgKiB0aGlzLnRpbWVsaW5lLl90RHVyIC8gdER1ciwgMCwgMSk7IC8vIGlmIGEgbmVzdGVkIHR3ZWVuIGlzIGtpbGxlZCB0aGF0IGNoYW5nZXMgdGhlIGR1cmF0aW9uLCBpdCBzaG91bGQgYWZmZWN0IHRoaXMgdHdlZW4ncyBkdXJhdGlvbi4gV2UgbXVzdCB1c2UgdGhlIHJhdGlvLCB0aG91Z2gsIGJlY2F1c2Ugc29tZXRpbWVzIHRoZSBpbnRlcm5hbCB0aW1lbGluZSBpcyBzdHJldGNoZWQgbGlrZSBmb3Iga2V5ZnJhbWVzIHdoZXJlIHRoZXkgZG9uJ3QgYWxsIGFkZCB1cCB0byB3aGF0ZXZlciB0aGUgcGFyZW50IHR3ZWVuJ3MgZHVyYXRpb24gd2FzIHNldCB0by5cblxuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgdmFyIHBhcnNlZFRhcmdldHMgPSB0aGlzLl90YXJnZXRzLFxuICAgICAgICBraWxsaW5nVGFyZ2V0cyA9IHRhcmdldHMgPyB0b0FycmF5KHRhcmdldHMpIDogcGFyc2VkVGFyZ2V0cyxcbiAgICAgICAgcHJvcFR3ZWVuTG9va3VwID0gdGhpcy5fcHRMb29rdXAsXG4gICAgICAgIGZpcnN0UFQgPSB0aGlzLl9wdCxcbiAgICAgICAgb3ZlcndyaXR0ZW5Qcm9wcyxcbiAgICAgICAgY3VyTG9va3VwLFxuICAgICAgICBjdXJPdmVyd3JpdGVQcm9wcyxcbiAgICAgICAgcHJvcHMsXG4gICAgICAgIHAsXG4gICAgICAgIHB0LFxuICAgICAgICBpO1xuXG4gICAgaWYgKCghdmFycyB8fCB2YXJzID09PSBcImFsbFwiKSAmJiBfYXJyYXlzTWF0Y2gocGFyc2VkVGFyZ2V0cywga2lsbGluZ1RhcmdldHMpKSB7XG4gICAgICB2YXJzID09PSBcImFsbFwiICYmICh0aGlzLl9wdCA9IDApO1xuICAgICAgcmV0dXJuIF9pbnRlcnJ1cHQodGhpcyk7XG4gICAgfVxuXG4gICAgb3ZlcndyaXR0ZW5Qcm9wcyA9IHRoaXMuX29wID0gdGhpcy5fb3AgfHwgW107XG5cbiAgICBpZiAodmFycyAhPT0gXCJhbGxcIikge1xuICAgICAgLy9zbyBwZW9wbGUgY2FuIHBhc3MgaW4gYSBjb21tYS1kZWxpbWl0ZWQgbGlzdCBvZiBwcm9wZXJ0eSBuYW1lc1xuICAgICAgaWYgKF9pc1N0cmluZyh2YXJzKSkge1xuICAgICAgICBwID0ge307XG5cbiAgICAgICAgX2ZvckVhY2hOYW1lKHZhcnMsIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgICAgICAgcmV0dXJuIHBbbmFtZV0gPSAxO1xuICAgICAgICB9KTtcblxuICAgICAgICB2YXJzID0gcDtcbiAgICAgIH1cblxuICAgICAgdmFycyA9IF9hZGRBbGlhc2VzVG9WYXJzKHBhcnNlZFRhcmdldHMsIHZhcnMpO1xuICAgIH1cblxuICAgIGkgPSBwYXJzZWRUYXJnZXRzLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIGlmICh+a2lsbGluZ1RhcmdldHMuaW5kZXhPZihwYXJzZWRUYXJnZXRzW2ldKSkge1xuICAgICAgICBjdXJMb29rdXAgPSBwcm9wVHdlZW5Mb29rdXBbaV07XG5cbiAgICAgICAgaWYgKHZhcnMgPT09IFwiYWxsXCIpIHtcbiAgICAgICAgICBvdmVyd3JpdHRlblByb3BzW2ldID0gdmFycztcbiAgICAgICAgICBwcm9wcyA9IGN1ckxvb2t1cDtcbiAgICAgICAgICBjdXJPdmVyd3JpdGVQcm9wcyA9IHt9O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN1ck92ZXJ3cml0ZVByb3BzID0gb3ZlcndyaXR0ZW5Qcm9wc1tpXSA9IG92ZXJ3cml0dGVuUHJvcHNbaV0gfHwge307XG4gICAgICAgICAgcHJvcHMgPSB2YXJzO1xuICAgICAgICB9XG5cbiAgICAgICAgZm9yIChwIGluIHByb3BzKSB7XG4gICAgICAgICAgcHQgPSBjdXJMb29rdXAgJiYgY3VyTG9va3VwW3BdO1xuXG4gICAgICAgICAgaWYgKHB0KSB7XG4gICAgICAgICAgICBpZiAoIShcImtpbGxcIiBpbiBwdC5kKSB8fCBwdC5kLmtpbGwocCkgPT09IHRydWUpIHtcbiAgICAgICAgICAgICAgX3JlbW92ZUxpbmtlZExpc3RJdGVtKHRoaXMsIHB0LCBcIl9wdFwiKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgZGVsZXRlIGN1ckxvb2t1cFtwXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoY3VyT3ZlcndyaXRlUHJvcHMgIT09IFwiYWxsXCIpIHtcbiAgICAgICAgICAgIGN1ck92ZXJ3cml0ZVByb3BzW3BdID0gMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLl9pbml0dGVkICYmICF0aGlzLl9wdCAmJiBmaXJzdFBUICYmIF9pbnRlcnJ1cHQodGhpcyk7IC8vaWYgYWxsIHR3ZWVuaW5nIHByb3BlcnRpZXMgYXJlIGtpbGxlZCwga2lsbCB0aGUgdHdlZW4uIFdpdGhvdXQgdGhpcyBsaW5lLCBpZiB0aGVyZSdzIGEgdHdlZW4gd2l0aCBtdWx0aXBsZSB0YXJnZXRzIGFuZCB0aGVuIHlvdSBraWxsVHdlZW5zT2YoKSBlYWNoIHRhcmdldCBpbmRpdmlkdWFsbHksIHRoZSB0d2VlbiB3b3VsZCB0ZWNobmljYWxseSBzdGlsbCByZW1haW4gYWN0aXZlIGFuZCBmaXJlIGl0cyBvbkNvbXBsZXRlIGV2ZW4gdGhvdWdoIHRoZXJlIGFyZW4ndCBhbnkgbW9yZSBwcm9wZXJ0aWVzIHR3ZWVuaW5nLlxuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgVHdlZW4udG8gPSBmdW5jdGlvbiB0byh0YXJnZXRzLCB2YXJzKSB7XG4gICAgcmV0dXJuIG5ldyBUd2Vlbih0YXJnZXRzLCB2YXJzLCBhcmd1bWVudHNbMl0pO1xuICB9O1xuXG4gIFR3ZWVuLmZyb20gPSBmdW5jdGlvbiBmcm9tKHRhcmdldHMsIHZhcnMpIHtcbiAgICByZXR1cm4gX2NyZWF0ZVR3ZWVuVHlwZSgxLCBhcmd1bWVudHMpO1xuICB9O1xuXG4gIFR3ZWVuLmRlbGF5ZWRDYWxsID0gZnVuY3Rpb24gZGVsYXllZENhbGwoZGVsYXksIGNhbGxiYWNrLCBwYXJhbXMsIHNjb3BlKSB7XG4gICAgcmV0dXJuIG5ldyBUd2VlbihjYWxsYmFjaywgMCwge1xuICAgICAgaW1tZWRpYXRlUmVuZGVyOiBmYWxzZSxcbiAgICAgIGxhenk6IGZhbHNlLFxuICAgICAgb3ZlcndyaXRlOiBmYWxzZSxcbiAgICAgIGRlbGF5OiBkZWxheSxcbiAgICAgIG9uQ29tcGxldGU6IGNhbGxiYWNrLFxuICAgICAgb25SZXZlcnNlQ29tcGxldGU6IGNhbGxiYWNrLFxuICAgICAgb25Db21wbGV0ZVBhcmFtczogcGFyYW1zLFxuICAgICAgb25SZXZlcnNlQ29tcGxldGVQYXJhbXM6IHBhcmFtcyxcbiAgICAgIGNhbGxiYWNrU2NvcGU6IHNjb3BlXG4gICAgfSk7IC8vIHdlIG11c3QgdXNlIG9uUmV2ZXJzZUNvbXBsZXRlIHRvbyBmb3IgdGhpbmdzIGxpa2UgdGltZWxpbmUuYWRkKCgpID0+IHsuLi59KSB3aGljaCBzaG91bGQgYmUgdHJpZ2dlcmVkIGluIEJPVEggZGlyZWN0aW9ucyAoZm9yd2FyZCBhbmQgcmV2ZXJzZSlcbiAgfTtcblxuICBUd2Vlbi5mcm9tVG8gPSBmdW5jdGlvbiBmcm9tVG8odGFyZ2V0cywgZnJvbVZhcnMsIHRvVmFycykge1xuICAgIHJldHVybiBfY3JlYXRlVHdlZW5UeXBlKDIsIGFyZ3VtZW50cyk7XG4gIH07XG5cbiAgVHdlZW4uc2V0ID0gZnVuY3Rpb24gc2V0KHRhcmdldHMsIHZhcnMpIHtcbiAgICB2YXJzLmR1cmF0aW9uID0gMDtcbiAgICB2YXJzLnJlcGVhdERlbGF5IHx8ICh2YXJzLnJlcGVhdCA9IDApO1xuICAgIHJldHVybiBuZXcgVHdlZW4odGFyZ2V0cywgdmFycyk7XG4gIH07XG5cbiAgVHdlZW4ua2lsbFR3ZWVuc09mID0gZnVuY3Rpb24ga2lsbFR3ZWVuc09mKHRhcmdldHMsIHByb3BzLCBvbmx5QWN0aXZlKSB7XG4gICAgcmV0dXJuIF9nbG9iYWxUaW1lbGluZS5raWxsVHdlZW5zT2YodGFyZ2V0cywgcHJvcHMsIG9ubHlBY3RpdmUpO1xuICB9O1xuXG4gIHJldHVybiBUd2Vlbjtcbn0oQW5pbWF0aW9uKTtcblxuX3NldERlZmF1bHRzKFR3ZWVuLnByb3RvdHlwZSwge1xuICBfdGFyZ2V0czogW10sXG4gIF9sYXp5OiAwLFxuICBfc3RhcnRBdDogMCxcbiAgX29wOiAwLFxuICBfb25Jbml0OiAwXG59KTsgLy9hZGQgdGhlIHBlcnRpbmVudCB0aW1lbGluZSBtZXRob2RzIHRvIFR3ZWVuIGluc3RhbmNlcyBzbyB0aGF0IHVzZXJzIGNhbiBjaGFpbiBjb252ZW5pZW50bHkgYW5kIGNyZWF0ZSBhIHRpbWVsaW5lIGF1dG9tYXRpY2FsbHkuIChyZW1vdmVkIGR1ZSB0byBjb25jZXJucyB0aGF0IGl0J2QgdWx0aW1hdGVseSBhZGQgdG8gbW9yZSBjb25mdXNpb24gZXNwZWNpYWxseSBmb3IgYmVnaW5uZXJzKVxuLy8gX2ZvckVhY2hOYW1lKFwidG8sZnJvbSxmcm9tVG8sc2V0LGNhbGwsYWRkLGFkZExhYmVsLGFkZFBhdXNlXCIsIG5hbWUgPT4ge1xuLy8gXHRUd2Vlbi5wcm90b3R5cGVbbmFtZV0gPSBmdW5jdGlvbigpIHtcbi8vIFx0XHRsZXQgdGwgPSBuZXcgVGltZWxpbmUoKTtcbi8vIFx0XHRyZXR1cm4gX2FkZFRvVGltZWxpbmUodGwsIHRoaXMpW25hbWVdLmFwcGx5KHRsLCB0b0FycmF5KGFyZ3VtZW50cykpO1xuLy8gXHR9XG4vLyB9KTtcbi8vZm9yIGJhY2t3YXJkIGNvbXBhdGliaWxpdHkuIExldmVyYWdlIHRoZSB0aW1lbGluZSBjYWxscy5cblxuXG5fZm9yRWFjaE5hbWUoXCJzdGFnZ2VyVG8sc3RhZ2dlckZyb20sc3RhZ2dlckZyb21Ub1wiLCBmdW5jdGlvbiAobmFtZSkge1xuICBUd2VlbltuYW1lXSA9IGZ1bmN0aW9uICgpIHtcbiAgICB2YXIgdGwgPSBuZXcgVGltZWxpbmUoKSxcbiAgICAgICAgcGFyYW1zID0gX3NsaWNlLmNhbGwoYXJndW1lbnRzLCAwKTtcblxuICAgIHBhcmFtcy5zcGxpY2UobmFtZSA9PT0gXCJzdGFnZ2VyRnJvbVRvXCIgPyA1IDogNCwgMCwgMCk7XG4gICAgcmV0dXJuIHRsW25hbWVdLmFwcGx5KHRsLCBwYXJhbXMpO1xuICB9O1xufSk7XG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIFBST1BUV0VFTlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5cbnZhciBfc2V0dGVyUGxhaW4gPSBmdW5jdGlvbiBfc2V0dGVyUGxhaW4odGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldFtwcm9wZXJ0eV0gPSB2YWx1ZTtcbn0sXG4gICAgX3NldHRlckZ1bmMgPSBmdW5jdGlvbiBfc2V0dGVyRnVuYyh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0W3Byb3BlcnR5XSh2YWx1ZSk7XG59LFxuICAgIF9zZXR0ZXJGdW5jV2l0aFBhcmFtID0gZnVuY3Rpb24gX3NldHRlckZ1bmNXaXRoUGFyYW0odGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIGRhdGEpIHtcbiAgcmV0dXJuIHRhcmdldFtwcm9wZXJ0eV0oZGF0YS5mcCwgdmFsdWUpO1xufSxcbiAgICBfc2V0dGVyQXR0cmlidXRlID0gZnVuY3Rpb24gX3NldHRlckF0dHJpYnV0ZSh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0LnNldEF0dHJpYnV0ZShwcm9wZXJ0eSwgdmFsdWUpO1xufSxcbiAgICBfZ2V0U2V0dGVyID0gZnVuY3Rpb24gX2dldFNldHRlcih0YXJnZXQsIHByb3BlcnR5KSB7XG4gIHJldHVybiBfaXNGdW5jdGlvbih0YXJnZXRbcHJvcGVydHldKSA/IF9zZXR0ZXJGdW5jIDogX2lzVW5kZWZpbmVkKHRhcmdldFtwcm9wZXJ0eV0pICYmIHRhcmdldC5zZXRBdHRyaWJ1dGUgPyBfc2V0dGVyQXR0cmlidXRlIDogX3NldHRlclBsYWluO1xufSxcbiAgICBfcmVuZGVyUGxhaW4gPSBmdW5jdGlvbiBfcmVuZGVyUGxhaW4ocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCBNYXRoLnJvdW5kKChkYXRhLnMgKyBkYXRhLmMgKiByYXRpbykgKiAxMDAwMDAwKSAvIDEwMDAwMDAsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyQm9vbGVhbiA9IGZ1bmN0aW9uIF9yZW5kZXJCb29sZWFuKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgISEoZGF0YS5zICsgZGF0YS5jICogcmF0aW8pLCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlckNvbXBsZXhTdHJpbmcgPSBmdW5jdGlvbiBfcmVuZGVyQ29tcGxleFN0cmluZyhyYXRpbywgZGF0YSkge1xuICB2YXIgcHQgPSBkYXRhLl9wdCxcbiAgICAgIHMgPSBcIlwiO1xuXG4gIGlmICghcmF0aW8gJiYgZGF0YS5iKSB7XG4gICAgLy9iID0gYmVnaW5uaW5nIHN0cmluZ1xuICAgIHMgPSBkYXRhLmI7XG4gIH0gZWxzZSBpZiAocmF0aW8gPT09IDEgJiYgZGF0YS5lKSB7XG4gICAgLy9lID0gZW5kaW5nIHN0cmluZ1xuICAgIHMgPSBkYXRhLmU7XG4gIH0gZWxzZSB7XG4gICAgd2hpbGUgKHB0KSB7XG4gICAgICBzID0gcHQucCArIChwdC5tID8gcHQubShwdC5zICsgcHQuYyAqIHJhdGlvKSA6IE1hdGgucm91bmQoKHB0LnMgKyBwdC5jICogcmF0aW8pICogMTAwMDApIC8gMTAwMDApICsgczsgLy93ZSB1c2UgdGhlIFwicFwiIHByb3BlcnR5IGZvciB0aGUgdGV4dCBpbmJldHdlZW4gKGxpa2UgYSBzdWZmaXgpLiBBbmQgaW4gdGhlIGNvbnRleHQgb2YgYSBjb21wbGV4IHN0cmluZywgdGhlIG1vZGlmaWVyIChtKSBpcyB0eXBpY2FsbHkganVzdCBNYXRoLnJvdW5kKCksIGxpa2UgZm9yIFJHQiBjb2xvcnMuXG5cbiAgICAgIHB0ID0gcHQuX25leHQ7XG4gICAgfVxuXG4gICAgcyArPSBkYXRhLmM7IC8vd2UgdXNlIHRoZSBcImNcIiBvZiB0aGUgUHJvcFR3ZWVuIHRvIHN0b3JlIHRoZSBmaW5hbCBjaHVuayBvZiBub24tbnVtZXJpYyB0ZXh0LlxuICB9XG5cbiAgZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsIHMsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyUHJvcFR3ZWVucyA9IGZ1bmN0aW9uIF9yZW5kZXJQcm9wVHdlZW5zKHJhdGlvLCBkYXRhKSB7XG4gIHZhciBwdCA9IGRhdGEuX3B0O1xuXG4gIHdoaWxlIChwdCkge1xuICAgIHB0LnIocmF0aW8sIHB0LmQpO1xuICAgIHB0ID0gcHQuX25leHQ7XG4gIH1cbn0sXG4gICAgX2FkZFBsdWdpbk1vZGlmaWVyID0gZnVuY3Rpb24gX2FkZFBsdWdpbk1vZGlmaWVyKG1vZGlmaWVyLCB0d2VlbiwgdGFyZ2V0LCBwcm9wZXJ0eSkge1xuICB2YXIgcHQgPSB0aGlzLl9wdCxcbiAgICAgIG5leHQ7XG5cbiAgd2hpbGUgKHB0KSB7XG4gICAgbmV4dCA9IHB0Ll9uZXh0O1xuICAgIHB0LnAgPT09IHByb3BlcnR5ICYmIHB0Lm1vZGlmaWVyKG1vZGlmaWVyLCB0d2VlbiwgdGFyZ2V0KTtcbiAgICBwdCA9IG5leHQ7XG4gIH1cbn0sXG4gICAgX2tpbGxQcm9wVHdlZW5zT2YgPSBmdW5jdGlvbiBfa2lsbFByb3BUd2VlbnNPZihwcm9wZXJ0eSkge1xuICB2YXIgcHQgPSB0aGlzLl9wdCxcbiAgICAgIGhhc05vbkRlcGVuZGVudFJlbWFpbmluZyxcbiAgICAgIG5leHQ7XG5cbiAgd2hpbGUgKHB0KSB7XG4gICAgbmV4dCA9IHB0Ll9uZXh0O1xuXG4gICAgaWYgKHB0LnAgPT09IHByb3BlcnR5ICYmICFwdC5vcCB8fCBwdC5vcCA9PT0gcHJvcGVydHkpIHtcbiAgICAgIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSh0aGlzLCBwdCwgXCJfcHRcIik7XG4gICAgfSBlbHNlIGlmICghcHQuZGVwKSB7XG4gICAgICBoYXNOb25EZXBlbmRlbnRSZW1haW5pbmcgPSAxO1xuICAgIH1cblxuICAgIHB0ID0gbmV4dDtcbiAgfVxuXG4gIHJldHVybiAhaGFzTm9uRGVwZW5kZW50UmVtYWluaW5nO1xufSxcbiAgICBfc2V0dGVyV2l0aE1vZGlmaWVyID0gZnVuY3Rpb24gX3NldHRlcldpdGhNb2RpZmllcih0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSwgZGF0YSkge1xuICBkYXRhLm1TZXQodGFyZ2V0LCBwcm9wZXJ0eSwgZGF0YS5tLmNhbGwoZGF0YS50d2VlbiwgdmFsdWUsIGRhdGEubXQpLCBkYXRhKTtcbn0sXG4gICAgX3NvcnRQcm9wVHdlZW5zQnlQcmlvcml0eSA9IGZ1bmN0aW9uIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkocGFyZW50KSB7XG4gIHZhciBwdCA9IHBhcmVudC5fcHQsXG4gICAgICBuZXh0LFxuICAgICAgcHQyLFxuICAgICAgZmlyc3QsXG4gICAgICBsYXN0OyAvL3NvcnRzIHRoZSBQcm9wVHdlZW4gbGlua2VkIGxpc3QgaW4gb3JkZXIgb2YgcHJpb3JpdHkgYmVjYXVzZSBzb21lIHBsdWdpbnMgbmVlZCB0byBkbyB0aGVpciB3b3JrIGFmdGVyIEFMTCBvZiB0aGUgUHJvcFR3ZWVucyB3ZXJlIGNyZWF0ZWQgKGxpa2UgUm91bmRQcm9wc1BsdWdpbiBhbmQgTW9kaWZpZXJzUGx1Z2luKVxuXG4gIHdoaWxlIChwdCkge1xuICAgIG5leHQgPSBwdC5fbmV4dDtcbiAgICBwdDIgPSBmaXJzdDtcblxuICAgIHdoaWxlIChwdDIgJiYgcHQyLnByID4gcHQucHIpIHtcbiAgICAgIHB0MiA9IHB0Mi5fbmV4dDtcbiAgICB9XG5cbiAgICBpZiAocHQuX3ByZXYgPSBwdDIgPyBwdDIuX3ByZXYgOiBsYXN0KSB7XG4gICAgICBwdC5fcHJldi5fbmV4dCA9IHB0O1xuICAgIH0gZWxzZSB7XG4gICAgICBmaXJzdCA9IHB0O1xuICAgIH1cblxuICAgIGlmIChwdC5fbmV4dCA9IHB0Mikge1xuICAgICAgcHQyLl9wcmV2ID0gcHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxhc3QgPSBwdDtcbiAgICB9XG5cbiAgICBwdCA9IG5leHQ7XG4gIH1cblxuICBwYXJlbnQuX3B0ID0gZmlyc3Q7XG59OyAvL1Byb3BUd2VlbiBrZXk6IHQgPSB0YXJnZXQsIHAgPSBwcm9wLCByID0gcmVuZGVyZXIsIGQgPSBkYXRhLCBzID0gc3RhcnQsIGMgPSBjaGFuZ2UsIG9wID0gb3ZlcndyaXRlUHJvcGVydHkgKE9OTFkgcG9wdWxhdGVkIHdoZW4gaXQncyBkaWZmZXJlbnQgdGhhbiBwKSwgcHIgPSBwcmlvcml0eSwgX25leHQvX3ByZXYgZm9yIHRoZSBsaW5rZWQgbGlzdCBzaWJsaW5ncywgc2V0ID0gc2V0dGVyLCBtID0gbW9kaWZpZXIsIG1TZXQgPSBtb2RpZmllclNldHRlciAodGhlIG9yaWdpbmFsIHNldHRlciwgYmVmb3JlIGEgbW9kaWZpZXIgd2FzIGFkZGVkKVxuXG5cbmV4cG9ydCB2YXIgUHJvcFR3ZWVuID0gLyojX19QVVJFX18qL2Z1bmN0aW9uICgpIHtcbiAgZnVuY3Rpb24gUHJvcFR3ZWVuKG5leHQsIHRhcmdldCwgcHJvcCwgc3RhcnQsIGNoYW5nZSwgcmVuZGVyZXIsIGRhdGEsIHNldHRlciwgcHJpb3JpdHkpIHtcbiAgICB0aGlzLnQgPSB0YXJnZXQ7XG4gICAgdGhpcy5zID0gc3RhcnQ7XG4gICAgdGhpcy5jID0gY2hhbmdlO1xuICAgIHRoaXMucCA9IHByb3A7XG4gICAgdGhpcy5yID0gcmVuZGVyZXIgfHwgX3JlbmRlclBsYWluO1xuICAgIHRoaXMuZCA9IGRhdGEgfHwgdGhpcztcbiAgICB0aGlzLnNldCA9IHNldHRlciB8fCBfc2V0dGVyUGxhaW47XG4gICAgdGhpcy5wciA9IHByaW9yaXR5IHx8IDA7XG4gICAgdGhpcy5fbmV4dCA9IG5leHQ7XG5cbiAgICBpZiAobmV4dCkge1xuICAgICAgbmV4dC5fcHJldiA9IHRoaXM7XG4gICAgfVxuICB9XG5cbiAgdmFyIF9wcm90bzQgPSBQcm9wVHdlZW4ucHJvdG90eXBlO1xuXG4gIF9wcm90bzQubW9kaWZpZXIgPSBmdW5jdGlvbiBtb2RpZmllcihmdW5jLCB0d2VlbiwgdGFyZ2V0KSB7XG4gICAgdGhpcy5tU2V0ID0gdGhpcy5tU2V0IHx8IHRoaXMuc2V0OyAvL2luIGNhc2UgaXQgd2FzIGFscmVhZHkgc2V0IChhIFByb3BUd2VlbiBjYW4gb25seSBoYXZlIG9uZSBtb2RpZmllcilcblxuICAgIHRoaXMuc2V0ID0gX3NldHRlcldpdGhNb2RpZmllcjtcbiAgICB0aGlzLm0gPSBmdW5jO1xuICAgIHRoaXMubXQgPSB0YXJnZXQ7IC8vbW9kaWZpZXIgdGFyZ2V0XG5cbiAgICB0aGlzLnR3ZWVuID0gdHdlZW47XG4gIH07XG5cbiAgcmV0dXJuIFByb3BUd2Vlbjtcbn0oKTsgLy9Jbml0aWFsaXphdGlvbiB0YXNrc1xuXG5fZm9yRWFjaE5hbWUoX2NhbGxiYWNrTmFtZXMgKyBcInBhcmVudCxkdXJhdGlvbixlYXNlLGRlbGF5LG92ZXJ3cml0ZSxydW5CYWNrd2FyZHMsc3RhcnRBdCx5b3lvLGltbWVkaWF0ZVJlbmRlcixyZXBlYXQscmVwZWF0RGVsYXksZGF0YSxwYXVzZWQscmV2ZXJzZWQsbGF6eSxjYWxsYmFja1Njb3BlLHN0cmluZ0ZpbHRlcixpZCx5b3lvRWFzZSxzdGFnZ2VyLGluaGVyaXQscmVwZWF0UmVmcmVzaCxrZXlmcmFtZXMsYXV0b1JldmVydCxzY3JvbGxUcmlnZ2VyLGVhc2VSZXZlcnNlXCIsIGZ1bmN0aW9uIChuYW1lKSB7XG4gIHJldHVybiBfcmVzZXJ2ZWRQcm9wc1tuYW1lXSA9IDE7XG59KTtcblxuX2dsb2JhbHMuVHdlZW5NYXggPSBfZ2xvYmFscy5Ud2VlbkxpdGUgPSBUd2Vlbjtcbl9nbG9iYWxzLlRpbWVsaW5lTGl0ZSA9IF9nbG9iYWxzLlRpbWVsaW5lTWF4ID0gVGltZWxpbmU7XG5fZ2xvYmFsVGltZWxpbmUgPSBuZXcgVGltZWxpbmUoe1xuICBzb3J0Q2hpbGRyZW46IGZhbHNlLFxuICBkZWZhdWx0czogX2RlZmF1bHRzLFxuICBhdXRvUmVtb3ZlQ2hpbGRyZW46IHRydWUsXG4gIGlkOiBcInJvb3RcIixcbiAgc21vb3RoQ2hpbGRUaW1pbmc6IHRydWVcbn0pO1xuX2NvbmZpZy5zdHJpbmdGaWx0ZXIgPSBfY29sb3JTdHJpbmdGaWx0ZXI7XG5cbnZhciBfbWVkaWEgPSBbXSxcbiAgICBfbGlzdGVuZXJzID0ge30sXG4gICAgX2VtcHR5QXJyYXkgPSBbXSxcbiAgICBfbGFzdE1lZGlhVGltZSA9IDAsXG4gICAgX2NvbnRleHRJRCA9IDAsXG4gICAgX2Rpc3BhdGNoID0gZnVuY3Rpb24gX2Rpc3BhdGNoKHR5cGUpIHtcbiAgcmV0dXJuIChfbGlzdGVuZXJzW3R5cGVdIHx8IF9lbXB0eUFycmF5KS5tYXAoZnVuY3Rpb24gKGYpIHtcbiAgICByZXR1cm4gZigpO1xuICB9KTtcbn0sXG4gICAgX29uTWVkaWFDaGFuZ2UgPSBmdW5jdGlvbiBfb25NZWRpYUNoYW5nZSgpIHtcbiAgdmFyIHRpbWUgPSBEYXRlLm5vdygpLFxuICAgICAgbWF0Y2hlcyA9IFtdO1xuXG4gIGlmICh0aW1lIC0gX2xhc3RNZWRpYVRpbWUgPiAyKSB7XG4gICAgX2Rpc3BhdGNoKFwibWF0Y2hNZWRpYUluaXRcIik7XG5cbiAgICBfbWVkaWEuZm9yRWFjaChmdW5jdGlvbiAoYykge1xuICAgICAgdmFyIHF1ZXJpZXMgPSBjLnF1ZXJpZXMsXG4gICAgICAgICAgY29uZGl0aW9ucyA9IGMuY29uZGl0aW9ucyxcbiAgICAgICAgICBtYXRjaCxcbiAgICAgICAgICBwLFxuICAgICAgICAgIGFueU1hdGNoLFxuICAgICAgICAgIHRvZ2dsZWQ7XG5cbiAgICAgIGZvciAocCBpbiBxdWVyaWVzKSB7XG4gICAgICAgIG1hdGNoID0gX3dpbi5tYXRjaE1lZGlhKHF1ZXJpZXNbcF0pLm1hdGNoZXM7IC8vIEZpcmVmb3ggZG9lc24ndCB1cGRhdGUgdGhlIFwibWF0Y2hlc1wiIHByb3BlcnR5IG9mIHRoZSBNZWRpYVF1ZXJ5TGlzdCBvYmplY3QgY29ycmVjdGx5IC0gaXQgb25seSBkb2VzIHNvIGFzIGl0IGNhbGxzIGl0cyBjaGFuZ2UgaGFuZGxlciAtIHNvIHdlIG11c3QgcmUtY3JlYXRlIGEgbWVkaWEgcXVlcnkgaGVyZSB0byBlbnN1cmUgaXQncyBhY2N1cmF0ZS5cblxuICAgICAgICBtYXRjaCAmJiAoYW55TWF0Y2ggPSAxKTtcblxuICAgICAgICBpZiAobWF0Y2ggIT09IGNvbmRpdGlvbnNbcF0pIHtcbiAgICAgICAgICBjb25kaXRpb25zW3BdID0gbWF0Y2g7XG4gICAgICAgICAgdG9nZ2xlZCA9IDE7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRvZ2dsZWQpIHtcbiAgICAgICAgYy5yZXZlcnQoKTtcbiAgICAgICAgYW55TWF0Y2ggJiYgbWF0Y2hlcy5wdXNoKGMpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgX2Rpc3BhdGNoKFwibWF0Y2hNZWRpYVJldmVydFwiKTtcblxuICAgIG1hdGNoZXMuZm9yRWFjaChmdW5jdGlvbiAoYykge1xuICAgICAgcmV0dXJuIGMub25NYXRjaChjLCBmdW5jdGlvbiAoZnVuYykge1xuICAgICAgICByZXR1cm4gYy5hZGQobnVsbCwgZnVuYyk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICBfbGFzdE1lZGlhVGltZSA9IHRpbWU7XG5cbiAgICBfZGlzcGF0Y2goXCJtYXRjaE1lZGlhXCIpO1xuICB9XG59O1xuXG52YXIgQ29udGV4dCA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoKSB7XG4gIGZ1bmN0aW9uIENvbnRleHQoZnVuYywgc2NvcGUpIHtcbiAgICB0aGlzLnNlbGVjdG9yID0gc2NvcGUgJiYgc2VsZWN0b3Ioc2NvcGUpO1xuICAgIHRoaXMuZGF0YSA9IFtdO1xuICAgIHRoaXMuX3IgPSBbXTsgLy8gcmV0dXJuZWQvY2xlYW51cCBmdW5jdGlvbnNcblxuICAgIHRoaXMuaXNSZXZlcnRlZCA9IGZhbHNlO1xuICAgIHRoaXMuaWQgPSBfY29udGV4dElEKys7IC8vIHRvIHdvcmsgYXJvdW5kIGlzc3VlcyB0aGF0IGZyYW1ld29ya3MgbGlrZSBWdWUgY2F1c2UgYnkgbWFraW5nIHRoaW5ncyBpbnRvIFByb3hpZXMgd2hpY2ggbWFrZSBpdCBpbXBvc3NpYmxlIHRvIGRvIHNvbWV0aGluZyBsaWtlIF9tZWRpYS5pbmRleE9mKHRoaXMpIGJlY2F1c2UgXCJ0aGlzXCIgd291bGQgbm8gbG9uZ2VyIHJlZmVyIHRvIHRoZSBDb250ZXh0IGluc3RhbmNlIGl0c2VsZiAtIGl0J2QgcmVmZXIgdG8gYSBQcm94eSEgV2UgbmVlZGVkIGEgd2F5IHRvIGlkZW50aWZ5IHRoZSBjb250ZXh0IHVuaXF1ZWx5XG5cbiAgICBmdW5jICYmIHRoaXMuYWRkKGZ1bmMpO1xuICB9XG5cbiAgdmFyIF9wcm90bzUgPSBDb250ZXh0LnByb3RvdHlwZTtcblxuICBfcHJvdG81LmFkZCA9IGZ1bmN0aW9uIGFkZChuYW1lLCBmdW5jLCBzY29wZSkge1xuICAgIC8vIHBvc3NpYmxlIGZ1dHVyZSBhZGRpdGlvbiBpZiB3ZSBuZWVkIHRoZSBhYmlsaXR5IHRvIGFkZCgpIGFuIGFuaW1hdGlvbiB0byBhIGNvbnRleHQgYW5kIGZvciB3aGF0ZXZlciByZWFzb24gY2Fubm90IGNyZWF0ZSB0aGF0IGFuaW1hdGlvbiBpbnNpZGUgb2YgYSBjb250ZXh0LmFkZCgoKSA9PiB7Li4ufSkgZnVuY3Rpb24uXG4gICAgLy8gaWYgKG5hbWUgJiYgX2lzRnVuY3Rpb24obmFtZS5yZXZlcnQpKSB7XG4gICAgLy8gXHR0aGlzLmRhdGEucHVzaChuYW1lKTtcbiAgICAvLyBcdHJldHVybiAobmFtZS5fY3R4ID0gdGhpcyk7XG4gICAgLy8gfVxuICAgIGlmIChfaXNGdW5jdGlvbihuYW1lKSkge1xuICAgICAgc2NvcGUgPSBmdW5jO1xuICAgICAgZnVuYyA9IG5hbWU7XG4gICAgICBuYW1lID0gX2lzRnVuY3Rpb247XG4gICAgfVxuXG4gICAgdmFyIHNlbGYgPSB0aGlzLFxuICAgICAgICBmID0gZnVuY3Rpb24gZigpIHtcbiAgICAgIHZhciBwcmV2ID0gX2NvbnRleHQsXG4gICAgICAgICAgcHJldlNlbGVjdG9yID0gc2VsZi5zZWxlY3RvcixcbiAgICAgICAgICByZXN1bHQ7XG4gICAgICBwcmV2ICYmIHByZXYgIT09IHNlbGYgJiYgcHJldi5kYXRhLnB1c2goc2VsZik7XG4gICAgICBzY29wZSAmJiAoc2VsZi5zZWxlY3RvciA9IHNlbGVjdG9yKHNjb3BlKSk7XG4gICAgICBfY29udGV4dCA9IHNlbGY7XG4gICAgICByZXN1bHQgPSBmdW5jLmFwcGx5KHNlbGYsIGFyZ3VtZW50cyk7XG4gICAgICBfaXNGdW5jdGlvbihyZXN1bHQpICYmIHNlbGYuX3IucHVzaChyZXN1bHQpO1xuICAgICAgX2NvbnRleHQgPSBwcmV2O1xuICAgICAgc2VsZi5zZWxlY3RvciA9IHByZXZTZWxlY3RvcjtcbiAgICAgIHNlbGYuaXNSZXZlcnRlZCA9IGZhbHNlO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9O1xuXG4gICAgc2VsZi5sYXN0ID0gZjtcbiAgICByZXR1cm4gbmFtZSA9PT0gX2lzRnVuY3Rpb24gPyBmKHNlbGYsIGZ1bmN0aW9uIChmdW5jKSB7XG4gICAgICByZXR1cm4gc2VsZi5hZGQobnVsbCwgZnVuYyk7XG4gICAgfSkgOiBuYW1lID8gc2VsZltuYW1lXSA9IGYgOiBmO1xuICB9O1xuXG4gIF9wcm90bzUuaWdub3JlID0gZnVuY3Rpb24gaWdub3JlKGZ1bmMpIHtcbiAgICB2YXIgcHJldiA9IF9jb250ZXh0O1xuICAgIF9jb250ZXh0ID0gbnVsbDtcbiAgICBmdW5jKHRoaXMpO1xuICAgIF9jb250ZXh0ID0gcHJldjtcbiAgfTtcblxuICBfcHJvdG81LmdldFR3ZWVucyA9IGZ1bmN0aW9uIGdldFR3ZWVucygpIHtcbiAgICB2YXIgYSA9IFtdO1xuICAgIHRoaXMuZGF0YS5mb3JFYWNoKGZ1bmN0aW9uIChlKSB7XG4gICAgICByZXR1cm4gZSBpbnN0YW5jZW9mIENvbnRleHQgPyBhLnB1c2guYXBwbHkoYSwgZS5nZXRUd2VlbnMoKSkgOiBlIGluc3RhbmNlb2YgVHdlZW4gJiYgIShlLnBhcmVudCAmJiBlLnBhcmVudC5kYXRhID09PSBcIm5lc3RlZFwiKSAmJiBhLnB1c2goZSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGE7XG4gIH07XG5cbiAgX3Byb3RvNS5jbGVhciA9IGZ1bmN0aW9uIGNsZWFyKCkge1xuICAgIHRoaXMuX3IubGVuZ3RoID0gdGhpcy5kYXRhLmxlbmd0aCA9IDA7XG4gIH07XG5cbiAgX3Byb3RvNS5raWxsID0gZnVuY3Rpb24ga2lsbChyZXZlcnQsIG1hdGNoTWVkaWEpIHtcbiAgICB2YXIgX3RoaXM0ID0gdGhpcztcblxuICAgIGlmIChyZXZlcnQpIHtcbiAgICAgIChmdW5jdGlvbiAoKSB7XG4gICAgICAgIHZhciB0d2VlbnMgPSBfdGhpczQuZ2V0VHdlZW5zKCksXG4gICAgICAgICAgICBpID0gX3RoaXM0LmRhdGEubGVuZ3RoLFxuICAgICAgICAgICAgdDtcblxuICAgICAgICB3aGlsZSAoaS0tKSB7XG4gICAgICAgICAgLy8gRmxpcCBwbHVnaW4gdHdlZW5zIGFyZSB2ZXJ5IGRpZmZlcmVudCBpbiB0aGF0IHRoZXkgc2hvdWxkIGFjdHVhbGx5IGJlIHB1c2hlZCB0byB0aGVpciBlbmQuIFRoZSBwbHVnaW4gcmVwbGFjZXMgdGhlIHRpbWVsaW5lJ3MgLnJldmVydCgpIG1ldGhvZCB0byBkbyBleGFjdGx5IHRoYXQuIEJ1dCB3ZSBhbHNvIG5lZWQgdG8gcmVtb3ZlIGFueSBvZiB0aG9zZSBuZXN0ZWQgdHdlZW5zIGluc2lkZSB0aGUgZmxpcCB0aW1lbGluZSBzbyB0aGF0IHRoZXkgZG9uJ3QgZ2V0IGluZGl2aWR1YWxseSByZXZlcnRlZC5cbiAgICAgICAgICB0ID0gX3RoaXM0LmRhdGFbaV07XG5cbiAgICAgICAgICBpZiAodC5kYXRhID09PSBcImlzRmxpcFwiKSB7XG4gICAgICAgICAgICB0LnJldmVydCgpO1xuICAgICAgICAgICAgdC5nZXRDaGlsZHJlbih0cnVlLCB0cnVlLCBmYWxzZSkuZm9yRWFjaChmdW5jdGlvbiAodHdlZW4pIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHR3ZWVucy5zcGxpY2UodHdlZW5zLmluZGV4T2YodHdlZW4pLCAxKTtcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSAvLyBzYXZlIGFzIGFuIG9iamVjdCBzbyB0aGF0IHdlIGNhbiBjYWNoZSB0aGUgZ2xvYmFsVGltZSBmb3IgZWFjaCB0d2VlbiB0byBvcHRpbWl6ZSBwZXJmb3JtYW5jZSBkdXJpbmcgdGhlIHNvcnRcblxuXG4gICAgICAgIHR3ZWVucy5tYXAoZnVuY3Rpb24gKHQpIHtcbiAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgZzogdC5fZHVyIHx8IHQuX2RlbGF5IHx8IHQuX3NhdCAmJiAhdC5fc2F0LnZhcnMuaW1tZWRpYXRlUmVuZGVyID8gdC5nbG9iYWxUaW1lKDApIDogLUluZmluaXR5LFxuICAgICAgICAgICAgdDogdFxuICAgICAgICAgIH07XG4gICAgICAgIH0pLnNvcnQoZnVuY3Rpb24gKGEsIGIpIHtcbiAgICAgICAgICByZXR1cm4gYi5nIC0gYS5nIHx8IC1JbmZpbml0eTtcbiAgICAgICAgfSkuZm9yRWFjaChmdW5jdGlvbiAobykge1xuICAgICAgICAgIHJldHVybiBvLnQucmV2ZXJ0KHJldmVydCk7XG4gICAgICAgIH0pOyAvLyBub3RlOiBhbGwgb2YgdGhlIF9zdGFydEF0IHR3ZWVucyBzaG91bGQgYmUgcmV2ZXJ0ZWQgaW4gcmV2ZXJzZSBvcmRlciB0aGF0IHRoZXkgd2VyZSBjcmVhdGVkLCBhbmQgdGhleSdsbCBhbGwgaGF2ZSB0aGUgc2FtZSBnbG9iYWxUaW1lICgtMSkgc28gdGhlIFwiIHx8IC0xXCIgaW4gdGhlIHNvcnQga2VlcHMgdGhlIG9yZGVyIHByb3Blcmx5LlxuXG4gICAgICAgIGkgPSBfdGhpczQuZGF0YS5sZW5ndGg7XG5cbiAgICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICAgIC8vIG1ha2Ugc3VyZSB3ZSBsb29wIGJhY2t3YXJkcyBzbyB0aGF0LCBmb3IgZXhhbXBsZSwgU3BsaXRUZXh0cyB0aGF0IHdlcmUgY3JlYXRlZCBsYXRlciBvbiB0aGUgc2FtZSBlbGVtZW50IGdldCByZXZlcnRlZCBmaXJzdFxuICAgICAgICAgIHQgPSBfdGhpczQuZGF0YVtpXTtcblxuICAgICAgICAgIGlmICh0IGluc3RhbmNlb2YgVGltZWxpbmUpIHtcbiAgICAgICAgICAgIGlmICh0LmRhdGEgIT09IFwibmVzdGVkXCIpIHtcbiAgICAgICAgICAgICAgdC5zY3JvbGxUcmlnZ2VyICYmIHQuc2Nyb2xsVHJpZ2dlci5yZXZlcnQoKTtcbiAgICAgICAgICAgICAgdC5raWxsKCk7IC8vIGRvbid0IHJldmVydCgpIHRoZSB0aW1lbGluZSBiZWNhdXNlIHRoYXQncyBkdXBsaWNhdGluZyBlZmZvcnRzIHNpbmNlIHdlIGFscmVhZHkgcmV2ZXJ0ZWQgYWxsIHRoZSB0d2VlbnNcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgISh0IGluc3RhbmNlb2YgVHdlZW4pICYmIHQucmV2ZXJ0ICYmIHQucmV2ZXJ0KHJldmVydCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgX3RoaXM0Ll9yLmZvckVhY2goZnVuY3Rpb24gKGYpIHtcbiAgICAgICAgICByZXR1cm4gZihyZXZlcnQsIF90aGlzNCk7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIF90aGlzNC5pc1JldmVydGVkID0gdHJ1ZTtcbiAgICAgIH0pKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGF0YS5mb3JFYWNoKGZ1bmN0aW9uIChlKSB7XG4gICAgICAgIHJldHVybiBlLmtpbGwgJiYgZS5raWxsKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNsZWFyKCk7XG5cbiAgICBpZiAobWF0Y2hNZWRpYSkge1xuICAgICAgdmFyIGkgPSBfbWVkaWEubGVuZ3RoO1xuXG4gICAgICB3aGlsZSAoaS0tKSB7XG4gICAgICAgIC8vIHByZXZpb3VzbHksIHdlIGNoZWNrZWQgX21lZGlhLmluZGV4T2YodGhpcyksIGJ1dCBzb21lIGZyYW1ld29ya3MgbGlrZSBWdWUgZW5mb3JjZSBQcm94eSBvYmplY3RzIHRoYXQgbWFrZSBpdCBpbXBvc3NpYmxlIHRvIGdldCB0aGUgcHJvcGVyIHJlc3VsdCB0aGF0IHdheSwgc28gd2UgbXVzdCB1c2UgYSB1bmlxdWUgSUQgbnVtYmVyIGluc3RlYWQuXG4gICAgICAgIF9tZWRpYVtpXS5pZCA9PT0gdGhpcy5pZCAmJiBfbWVkaWEuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLl9tcXMgJiYgdGhpcy5fbXFzLmZvckVhY2goZnVuY3Rpb24gKG1xKSB7XG4gICAgICAgIHJldHVybiBtcS5yZW1vdmVMaXN0ZW5lciA/IG1xLnJlbW92ZUxpc3RlbmVyKF9vbk1lZGlhQ2hhbmdlKSA6IG1xLnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJjaGFuZ2VcIiwgX29uTWVkaWFDaGFuZ2UpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLl9tcXMgPSBudWxsO1xuICAgIH1cbiAgfSAvLyBraWxsV2l0aENsZWFudXAoKSB7XG4gIC8vIFx0dGhpcy5raWxsKCk7XG4gIC8vIFx0dGhpcy5fci5mb3JFYWNoKGYgPT4gZihmYWxzZSwgdGhpcykpO1xuICAvLyB9XG4gIDtcblxuICBfcHJvdG81LnJldmVydCA9IGZ1bmN0aW9uIHJldmVydChjb25maWcpIHtcbiAgICB0aGlzLmtpbGwoY29uZmlnIHx8IHt9KTtcbiAgfTtcblxuICByZXR1cm4gQ29udGV4dDtcbn0oKTtcblxudmFyIE1hdGNoTWVkaWEgPSAvKiNfX1BVUkVfXyovZnVuY3Rpb24gKCkge1xuICBmdW5jdGlvbiBNYXRjaE1lZGlhKHNjb3BlKSB7XG4gICAgdGhpcy5jb250ZXh0cyA9IFtdO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICBfY29udGV4dCAmJiBfY29udGV4dC5kYXRhLnB1c2godGhpcyk7XG4gIH1cblxuICB2YXIgX3Byb3RvNiA9IE1hdGNoTWVkaWEucHJvdG90eXBlO1xuXG4gIF9wcm90bzYuYWRkID0gZnVuY3Rpb24gYWRkKGNvbmRpdGlvbnMsIGZ1bmMsIHNjb3BlKSB7XG4gICAgX2lzT2JqZWN0KGNvbmRpdGlvbnMpIHx8IChjb25kaXRpb25zID0ge1xuICAgICAgbWF0Y2hlczogY29uZGl0aW9uc1xuICAgIH0pO1xuICAgIHZhciBjb250ZXh0ID0gbmV3IENvbnRleHQoMCwgc2NvcGUgfHwgdGhpcy5zY29wZSksXG4gICAgICAgIGNvbmQgPSBjb250ZXh0LmNvbmRpdGlvbnMgPSB7fSxcbiAgICAgICAgbXEsXG4gICAgICAgIHAsXG4gICAgICAgIGFjdGl2ZTtcbiAgICBfY29udGV4dCAmJiAhY29udGV4dC5zZWxlY3RvciAmJiAoY29udGV4dC5zZWxlY3RvciA9IF9jb250ZXh0LnNlbGVjdG9yKTsgLy8gaW4gY2FzZSBhIGNvbnRleHQgaXMgY3JlYXRlZCBpbnNpZGUgYSBjb250ZXh0LiBMaWtlIGEgZ3NhcC5tYXRjaE1lZGlhKCkgdGhhdCdzIGluc2lkZSBhIHNjb3BlZCBnc2FwLmNvbnRleHQoKVxuXG4gICAgdGhpcy5jb250ZXh0cy5wdXNoKGNvbnRleHQpO1xuICAgIGZ1bmMgPSBjb250ZXh0LmFkZChcIm9uTWF0Y2hcIiwgZnVuYyk7XG4gICAgY29udGV4dC5xdWVyaWVzID0gY29uZGl0aW9ucztcblxuICAgIGZvciAocCBpbiBjb25kaXRpb25zKSB7XG4gICAgICBpZiAocCA9PT0gXCJhbGxcIikge1xuICAgICAgICBhY3RpdmUgPSAxO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbXEgPSBfd2luLm1hdGNoTWVkaWEoY29uZGl0aW9uc1twXSk7XG5cbiAgICAgICAgaWYgKG1xKSB7XG4gICAgICAgICAgX21lZGlhLmluZGV4T2YoY29udGV4dCkgPCAwICYmIF9tZWRpYS5wdXNoKGNvbnRleHQpO1xuICAgICAgICAgIChjb25kW3BdID0gbXEubWF0Y2hlcykgJiYgKGFjdGl2ZSA9IDEpO1xuICAgICAgICAgIG1xLmFkZExpc3RlbmVyID8gbXEuYWRkTGlzdGVuZXIoX29uTWVkaWFDaGFuZ2UpIDogbXEuYWRkRXZlbnRMaXN0ZW5lcihcImNoYW5nZVwiLCBfb25NZWRpYUNoYW5nZSk7XG4gICAgICAgICAgKGNvbnRleHQuX21xcyB8fCAoY29udGV4dC5fbXFzID0gW10pKS5wdXNoKG1xKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGFjdGl2ZSAmJiBmdW5jKGNvbnRleHQsIGZ1bmN0aW9uIChmKSB7XG4gICAgICByZXR1cm4gY29udGV4dC5hZGQobnVsbCwgZik7XG4gICAgfSk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH0gLy8gcmVmcmVzaCgpIHtcbiAgLy8gXHRsZXQgdGltZSA9IF9sYXN0TWVkaWFUaW1lLFxuICAvLyBcdFx0bWVkaWEgPSBfbWVkaWE7XG4gIC8vIFx0X2xhc3RNZWRpYVRpbWUgPSAtMTtcbiAgLy8gXHRfbWVkaWEgPSB0aGlzLmNvbnRleHRzO1xuICAvLyBcdF9vbk1lZGlhQ2hhbmdlKCk7XG4gIC8vIFx0X2xhc3RNZWRpYVRpbWUgPSB0aW1lO1xuICAvLyBcdF9tZWRpYSA9IG1lZGlhO1xuICAvLyB9XG4gIDtcblxuICBfcHJvdG82LnJldmVydCA9IGZ1bmN0aW9uIHJldmVydChjb25maWcpIHtcbiAgICB0aGlzLmtpbGwoY29uZmlnIHx8IHt9KTtcbiAgfTtcblxuICBfcHJvdG82LmtpbGwgPSBmdW5jdGlvbiBraWxsKHJldmVydCkge1xuICAgIHRoaXMuY29udGV4dHMuZm9yRWFjaChmdW5jdGlvbiAoYykge1xuICAgICAgcmV0dXJuIGMua2lsbChyZXZlcnQsIHRydWUpO1xuICAgIH0pO1xuICB9O1xuXG4gIHJldHVybiBNYXRjaE1lZGlhO1xufSgpO1xuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBHU0FQXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cblxudmFyIF9nc2FwID0ge1xuICByZWdpc3RlclBsdWdpbjogZnVuY3Rpb24gcmVnaXN0ZXJQbHVnaW4oKSB7XG4gICAgZm9yICh2YXIgX2xlbjIgPSBhcmd1bWVudHMubGVuZ3RoLCBhcmdzID0gbmV3IEFycmF5KF9sZW4yKSwgX2tleTIgPSAwOyBfa2V5MiA8IF9sZW4yOyBfa2V5MisrKSB7XG4gICAgICBhcmdzW19rZXkyXSA9IGFyZ3VtZW50c1tfa2V5Ml07XG4gICAgfVxuXG4gICAgYXJncy5mb3JFYWNoKGZ1bmN0aW9uIChjb25maWcpIHtcbiAgICAgIHJldHVybiBfY3JlYXRlUGx1Z2luKGNvbmZpZyk7XG4gICAgfSk7XG4gIH0sXG4gIHRpbWVsaW5lOiBmdW5jdGlvbiB0aW1lbGluZSh2YXJzKSB7XG4gICAgcmV0dXJuIG5ldyBUaW1lbGluZSh2YXJzKTtcbiAgfSxcbiAgZ2V0VHdlZW5zT2Y6IGZ1bmN0aW9uIGdldFR3ZWVuc09mKHRhcmdldHMsIG9ubHlBY3RpdmUpIHtcbiAgICByZXR1cm4gX2dsb2JhbFRpbWVsaW5lLmdldFR3ZWVuc09mKHRhcmdldHMsIG9ubHlBY3RpdmUpO1xuICB9LFxuICBnZXRQcm9wZXJ0eTogZnVuY3Rpb24gZ2V0UHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSwgdW5pdCwgdW5jYWNoZSkge1xuICAgIF9pc1N0cmluZyh0YXJnZXQpICYmICh0YXJnZXQgPSB0b0FycmF5KHRhcmdldClbMF0pOyAvL2luIGNhc2Ugc2VsZWN0b3IgdGV4dCBvciBhbiBhcnJheSBpcyBwYXNzZWQgaW5cblxuICAgIHZhciBnZXR0ZXIgPSBfZ2V0Q2FjaGUodGFyZ2V0IHx8IHt9KS5nZXQsXG4gICAgICAgIGZvcm1hdCA9IHVuaXQgPyBfcGFzc1Rocm91Z2ggOiBfbnVtZXJpY0lmUG9zc2libGU7XG5cbiAgICB1bml0ID09PSBcIm5hdGl2ZVwiICYmICh1bml0ID0gXCJcIik7XG4gICAgcmV0dXJuICF0YXJnZXQgPyB0YXJnZXQgOiAhcHJvcGVydHkgPyBmdW5jdGlvbiAocHJvcGVydHksIHVuaXQsIHVuY2FjaGUpIHtcbiAgICAgIHJldHVybiBmb3JtYXQoKF9wbHVnaW5zW3Byb3BlcnR5XSAmJiBfcGx1Z2luc1twcm9wZXJ0eV0uZ2V0IHx8IGdldHRlcikodGFyZ2V0LCBwcm9wZXJ0eSwgdW5pdCwgdW5jYWNoZSkpO1xuICAgIH0gOiBmb3JtYXQoKF9wbHVnaW5zW3Byb3BlcnR5XSAmJiBfcGx1Z2luc1twcm9wZXJ0eV0uZ2V0IHx8IGdldHRlcikodGFyZ2V0LCBwcm9wZXJ0eSwgdW5pdCwgdW5jYWNoZSkpO1xuICB9LFxuICBxdWlja1NldHRlcjogZnVuY3Rpb24gcXVpY2tTZXR0ZXIodGFyZ2V0LCBwcm9wZXJ0eSwgdW5pdCkge1xuICAgIHRhcmdldCA9IHRvQXJyYXkodGFyZ2V0KTtcblxuICAgIGlmICh0YXJnZXQubGVuZ3RoID4gMSkge1xuICAgICAgdmFyIHNldHRlcnMgPSB0YXJnZXQubWFwKGZ1bmN0aW9uICh0KSB7XG4gICAgICAgIHJldHVybiBnc2FwLnF1aWNrU2V0dGVyKHQsIHByb3BlcnR5LCB1bml0KTtcbiAgICAgIH0pLFxuICAgICAgICAgIGwgPSBzZXR0ZXJzLmxlbmd0aDtcbiAgICAgIHJldHVybiBmdW5jdGlvbiAodmFsdWUpIHtcbiAgICAgICAgdmFyIGkgPSBsO1xuXG4gICAgICAgIHdoaWxlIChpLS0pIHtcbiAgICAgICAgICBzZXR0ZXJzW2ldKHZhbHVlKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0YXJnZXQgPSB0YXJnZXRbMF0gfHwge307XG5cbiAgICB2YXIgUGx1Z2luID0gX3BsdWdpbnNbcHJvcGVydHldLFxuICAgICAgICBjYWNoZSA9IF9nZXRDYWNoZSh0YXJnZXQpLFxuICAgICAgICBwID0gY2FjaGUuaGFybmVzcyAmJiAoY2FjaGUuaGFybmVzcy5hbGlhc2VzIHx8IHt9KVtwcm9wZXJ0eV0gfHwgcHJvcGVydHksXG4gICAgICAgIC8vIGluIGNhc2UgaXQncyBhbiBhbGlhcywgbGlrZSBcInJvdGF0ZVwiIGZvciBcInJvdGF0aW9uXCIuXG4gICAgc2V0dGVyID0gUGx1Z2luID8gZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgICB2YXIgcCA9IG5ldyBQbHVnaW4oKTtcbiAgICAgIF9xdWlja1R3ZWVuLl9wdCA9IDA7XG4gICAgICBwLmluaXQodGFyZ2V0LCB1bml0ID8gdmFsdWUgKyB1bml0IDogdmFsdWUsIF9xdWlja1R3ZWVuLCAwLCBbdGFyZ2V0XSk7XG4gICAgICBwLnJlbmRlcigxLCBwKTtcbiAgICAgIF9xdWlja1R3ZWVuLl9wdCAmJiBfcmVuZGVyUHJvcFR3ZWVucygxLCBfcXVpY2tUd2Vlbik7XG4gICAgfSA6IGNhY2hlLnNldCh0YXJnZXQsIHApO1xuXG4gICAgcmV0dXJuIFBsdWdpbiA/IHNldHRlciA6IGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgICAgcmV0dXJuIHNldHRlcih0YXJnZXQsIHAsIHVuaXQgPyB2YWx1ZSArIHVuaXQgOiB2YWx1ZSwgY2FjaGUsIDEpO1xuICAgIH07XG4gIH0sXG4gIHF1aWNrVG86IGZ1bmN0aW9uIHF1aWNrVG8odGFyZ2V0LCBwcm9wZXJ0eSwgdmFycykge1xuICAgIHZhciBfc2V0RGVmYXVsdHMyO1xuXG4gICAgdmFyIHR3ZWVuID0gZ3NhcC50byh0YXJnZXQsIF9zZXREZWZhdWx0cygoX3NldERlZmF1bHRzMiA9IHt9LCBfc2V0RGVmYXVsdHMyW3Byb3BlcnR5XSA9IFwiKz0wLjFcIiwgX3NldERlZmF1bHRzMi5wYXVzZWQgPSB0cnVlLCBfc2V0RGVmYXVsdHMyLnN0YWdnZXIgPSAwLCBfc2V0RGVmYXVsdHMyKSwgdmFycyB8fCB7fSkpLFxuICAgICAgICBmdW5jID0gZnVuY3Rpb24gZnVuYyh2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSkge1xuICAgICAgcmV0dXJuIHR3ZWVuLnJlc2V0VG8ocHJvcGVydHksIHZhbHVlLCBzdGFydCwgc3RhcnRJc1JlbGF0aXZlKTtcbiAgICB9O1xuXG4gICAgZnVuYy50d2VlbiA9IHR3ZWVuO1xuICAgIHJldHVybiBmdW5jO1xuICB9LFxuICBpc1R3ZWVuaW5nOiBmdW5jdGlvbiBpc1R3ZWVuaW5nKHRhcmdldHMpIHtcbiAgICByZXR1cm4gX2dsb2JhbFRpbWVsaW5lLmdldFR3ZWVuc09mKHRhcmdldHMsIHRydWUpLmxlbmd0aCA+IDA7XG4gIH0sXG4gIGRlZmF1bHRzOiBmdW5jdGlvbiBkZWZhdWx0cyh2YWx1ZSkge1xuICAgIHZhbHVlICYmIHZhbHVlLmVhc2UgJiYgKHZhbHVlLmVhc2UgPSBfcGFyc2VFYXNlKHZhbHVlLmVhc2UsIF9kZWZhdWx0cy5lYXNlKSk7XG4gICAgcmV0dXJuIF9tZXJnZURlZXAoX2RlZmF1bHRzLCB2YWx1ZSB8fCB7fSk7XG4gIH0sXG4gIGNvbmZpZzogZnVuY3Rpb24gY29uZmlnKHZhbHVlKSB7XG4gICAgcmV0dXJuIF9tZXJnZURlZXAoX2NvbmZpZywgdmFsdWUgfHwge30pO1xuICB9LFxuICByZWdpc3RlckVmZmVjdDogZnVuY3Rpb24gcmVnaXN0ZXJFZmZlY3QoX3JlZjMpIHtcbiAgICB2YXIgbmFtZSA9IF9yZWYzLm5hbWUsXG4gICAgICAgIGVmZmVjdCA9IF9yZWYzLmVmZmVjdCxcbiAgICAgICAgcGx1Z2lucyA9IF9yZWYzLnBsdWdpbnMsXG4gICAgICAgIGRlZmF1bHRzID0gX3JlZjMuZGVmYXVsdHMsXG4gICAgICAgIGV4dGVuZFRpbWVsaW5lID0gX3JlZjMuZXh0ZW5kVGltZWxpbmU7XG4gICAgKHBsdWdpbnMgfHwgXCJcIikuc3BsaXQoXCIsXCIpLmZvckVhY2goZnVuY3Rpb24gKHBsdWdpbk5hbWUpIHtcbiAgICAgIHJldHVybiBwbHVnaW5OYW1lICYmICFfcGx1Z2luc1twbHVnaW5OYW1lXSAmJiAhX2dsb2JhbHNbcGx1Z2luTmFtZV0gJiYgX3dhcm4obmFtZSArIFwiIGVmZmVjdCByZXF1aXJlcyBcIiArIHBsdWdpbk5hbWUgKyBcIiBwbHVnaW4uXCIpO1xuICAgIH0pO1xuXG4gICAgX2VmZmVjdHNbbmFtZV0gPSBmdW5jdGlvbiAodGFyZ2V0cywgdmFycywgdGwpIHtcbiAgICAgIHJldHVybiBlZmZlY3QodG9BcnJheSh0YXJnZXRzKSwgX3NldERlZmF1bHRzKHZhcnMgfHwge30sIGRlZmF1bHRzKSwgdGwpO1xuICAgIH07XG5cbiAgICBpZiAoZXh0ZW5kVGltZWxpbmUpIHtcbiAgICAgIFRpbWVsaW5lLnByb3RvdHlwZVtuYW1lXSA9IGZ1bmN0aW9uICh0YXJnZXRzLCB2YXJzLCBwb3NpdGlvbikge1xuICAgICAgICByZXR1cm4gdGhpcy5hZGQoX2VmZmVjdHNbbmFtZV0odGFyZ2V0cywgX2lzT2JqZWN0KHZhcnMpID8gdmFycyA6IChwb3NpdGlvbiA9IHZhcnMpICYmIHt9LCB0aGlzKSwgcG9zaXRpb24pO1xuICAgICAgfTtcbiAgICB9XG4gIH0sXG4gIHJlZ2lzdGVyRWFzZTogZnVuY3Rpb24gcmVnaXN0ZXJFYXNlKG5hbWUsIGVhc2UpIHtcbiAgICBfZWFzZU1hcFtuYW1lXSA9IF9wYXJzZUVhc2UoZWFzZSk7XG4gIH0sXG4gIHBhcnNlRWFzZTogZnVuY3Rpb24gcGFyc2VFYXNlKGVhc2UsIGRlZmF1bHRFYXNlKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyBfcGFyc2VFYXNlKGVhc2UsIGRlZmF1bHRFYXNlKSA6IF9lYXNlTWFwO1xuICB9LFxuICBnZXRCeUlkOiBmdW5jdGlvbiBnZXRCeUlkKGlkKSB7XG4gICAgcmV0dXJuIF9nbG9iYWxUaW1lbGluZS5nZXRCeUlkKGlkKTtcbiAgfSxcbiAgZXhwb3J0Um9vdDogZnVuY3Rpb24gZXhwb3J0Um9vdCh2YXJzLCBpbmNsdWRlRGVsYXllZENhbGxzKSB7XG4gICAgaWYgKHZhcnMgPT09IHZvaWQgMCkge1xuICAgICAgdmFycyA9IHt9O1xuICAgIH1cblxuICAgIHZhciB0bCA9IG5ldyBUaW1lbGluZSh2YXJzKSxcbiAgICAgICAgY2hpbGQsXG4gICAgICAgIG5leHQ7XG4gICAgdGwuc21vb3RoQ2hpbGRUaW1pbmcgPSBfaXNOb3RGYWxzZSh2YXJzLnNtb290aENoaWxkVGltaW5nKTtcblxuICAgIF9nbG9iYWxUaW1lbGluZS5yZW1vdmUodGwpO1xuXG4gICAgdGwuX2RwID0gMDsgLy9vdGhlcndpc2UgaXQnbGwgZ2V0IHJlLWFjdGl2YXRlZCB3aGVuIGFkZGluZyBjaGlsZHJlbiBhbmQgYmUgcmUtaW50cm9kdWNlZCBpbnRvIF9nbG9iYWxUaW1lbGluZSdzIGxpbmtlZCBsaXN0ICh0aGVuIGFkZGVkIHRvIGl0c2VsZikuXG5cbiAgICB0bC5fdGltZSA9IHRsLl90VGltZSA9IF9nbG9iYWxUaW1lbGluZS5fdGltZTtcbiAgICBjaGlsZCA9IF9nbG9iYWxUaW1lbGluZS5fZmlyc3Q7XG5cbiAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgIG5leHQgPSBjaGlsZC5fbmV4dDtcblxuICAgICAgaWYgKGluY2x1ZGVEZWxheWVkQ2FsbHMgfHwgISghY2hpbGQuX2R1ciAmJiBjaGlsZCBpbnN0YW5jZW9mIFR3ZWVuICYmIGNoaWxkLnZhcnMub25Db21wbGV0ZSA9PT0gY2hpbGQuX3RhcmdldHNbMF0pKSB7XG4gICAgICAgIF9hZGRUb1RpbWVsaW5lKHRsLCBjaGlsZCwgY2hpbGQuX3N0YXJ0IC0gY2hpbGQuX2RlbGF5KTtcbiAgICAgIH1cblxuICAgICAgY2hpbGQgPSBuZXh0O1xuICAgIH1cblxuICAgIF9hZGRUb1RpbWVsaW5lKF9nbG9iYWxUaW1lbGluZSwgdGwsIDApO1xuXG4gICAgcmV0dXJuIHRsO1xuICB9LFxuICBjb250ZXh0OiBmdW5jdGlvbiBjb250ZXh0KGZ1bmMsIHNjb3BlKSB7XG4gICAgcmV0dXJuIGZ1bmMgPyBuZXcgQ29udGV4dChmdW5jLCBzY29wZSkgOiBfY29udGV4dDtcbiAgfSxcbiAgbWF0Y2hNZWRpYTogZnVuY3Rpb24gbWF0Y2hNZWRpYShzY29wZSkge1xuICAgIHJldHVybiBuZXcgTWF0Y2hNZWRpYShzY29wZSk7XG4gIH0sXG4gIG1hdGNoTWVkaWFSZWZyZXNoOiBmdW5jdGlvbiBtYXRjaE1lZGlhUmVmcmVzaCgpIHtcbiAgICByZXR1cm4gX21lZGlhLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHZhciBjb25kID0gYy5jb25kaXRpb25zLFxuICAgICAgICAgIGZvdW5kLFxuICAgICAgICAgIHA7XG5cbiAgICAgIGZvciAocCBpbiBjb25kKSB7XG4gICAgICAgIGlmIChjb25kW3BdKSB7XG4gICAgICAgICAgY29uZFtwXSA9IGZhbHNlO1xuICAgICAgICAgIGZvdW5kID0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBmb3VuZCAmJiBjLnJldmVydCgpO1xuICAgIH0pIHx8IF9vbk1lZGlhQ2hhbmdlKCk7XG4gIH0sXG4gIGFkZEV2ZW50TGlzdGVuZXI6IGZ1bmN0aW9uIGFkZEV2ZW50TGlzdGVuZXIodHlwZSwgY2FsbGJhY2spIHtcbiAgICB2YXIgYSA9IF9saXN0ZW5lcnNbdHlwZV0gfHwgKF9saXN0ZW5lcnNbdHlwZV0gPSBbXSk7XG4gICAgfmEuaW5kZXhPZihjYWxsYmFjaykgfHwgYS5wdXNoKGNhbGxiYWNrKTtcbiAgfSxcbiAgcmVtb3ZlRXZlbnRMaXN0ZW5lcjogZnVuY3Rpb24gcmVtb3ZlRXZlbnRMaXN0ZW5lcih0eXBlLCBjYWxsYmFjaykge1xuICAgIHZhciBhID0gX2xpc3RlbmVyc1t0eXBlXSxcbiAgICAgICAgaSA9IGEgJiYgYS5pbmRleE9mKGNhbGxiYWNrKTtcbiAgICBpID49IDAgJiYgYS5zcGxpY2UoaSwgMSk7XG4gIH0sXG4gIHV0aWxzOiB7XG4gICAgd3JhcDogd3JhcCxcbiAgICB3cmFwWW95bzogd3JhcFlveW8sXG4gICAgZGlzdHJpYnV0ZTogZGlzdHJpYnV0ZSxcbiAgICByYW5kb206IHJhbmRvbSxcbiAgICBzbmFwOiBzbmFwLFxuICAgIG5vcm1hbGl6ZTogbm9ybWFsaXplLFxuICAgIGdldFVuaXQ6IGdldFVuaXQsXG4gICAgY2xhbXA6IGNsYW1wLFxuICAgIHNwbGl0Q29sb3I6IHNwbGl0Q29sb3IsXG4gICAgdG9BcnJheTogdG9BcnJheSxcbiAgICBzZWxlY3Rvcjogc2VsZWN0b3IsXG4gICAgbWFwUmFuZ2U6IG1hcFJhbmdlLFxuICAgIHBpcGU6IHBpcGUsXG4gICAgdW5pdGl6ZTogdW5pdGl6ZSxcbiAgICBpbnRlcnBvbGF0ZTogaW50ZXJwb2xhdGUsXG4gICAgc2h1ZmZsZTogc2h1ZmZsZVxuICB9LFxuICBpbnN0YWxsOiBfaW5zdGFsbCxcbiAgZWZmZWN0czogX2VmZmVjdHMsXG4gIHRpY2tlcjogX3RpY2tlcixcbiAgdXBkYXRlUm9vdDogVGltZWxpbmUudXBkYXRlUm9vdCxcbiAgcGx1Z2luczogX3BsdWdpbnMsXG4gIGdsb2JhbFRpbWVsaW5lOiBfZ2xvYmFsVGltZWxpbmUsXG4gIGNvcmU6IHtcbiAgICBQcm9wVHdlZW46IFByb3BUd2VlbixcbiAgICBnbG9iYWxzOiBfYWRkR2xvYmFsLFxuICAgIFR3ZWVuOiBUd2VlbixcbiAgICBUaW1lbGluZTogVGltZWxpbmUsXG4gICAgQW5pbWF0aW9uOiBBbmltYXRpb24sXG4gICAgZ2V0Q2FjaGU6IF9nZXRDYWNoZSxcbiAgICBfcmVtb3ZlTGlua2VkTGlzdEl0ZW06IF9yZW1vdmVMaW5rZWRMaXN0SXRlbSxcbiAgICByZXZlcnRpbmc6IGZ1bmN0aW9uIHJldmVydGluZygpIHtcbiAgICAgIHJldHVybiBfcmV2ZXJ0aW5nO1xuICAgIH0sXG4gICAgY29udGV4dDogZnVuY3Rpb24gY29udGV4dCh0b0FkZCkge1xuICAgICAgaWYgKHRvQWRkICYmIF9jb250ZXh0KSB7XG4gICAgICAgIF9jb250ZXh0LmRhdGEucHVzaCh0b0FkZCk7XG5cbiAgICAgICAgdG9BZGQuX2N0eCA9IF9jb250ZXh0O1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gX2NvbnRleHQ7XG4gICAgfSxcbiAgICBzdXBwcmVzc092ZXJ3cml0ZXM6IGZ1bmN0aW9uIHN1cHByZXNzT3ZlcndyaXRlcyh2YWx1ZSkge1xuICAgICAgcmV0dXJuIF9zdXBwcmVzc092ZXJ3cml0ZXMgPSB2YWx1ZTtcbiAgICB9XG4gIH1cbn07XG5cbl9mb3JFYWNoTmFtZShcInRvLGZyb20sZnJvbVRvLGRlbGF5ZWRDYWxsLHNldCxraWxsVHdlZW5zT2ZcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgcmV0dXJuIF9nc2FwW25hbWVdID0gVHdlZW5bbmFtZV07XG59KTtcblxuX3RpY2tlci5hZGQoVGltZWxpbmUudXBkYXRlUm9vdCk7XG5cbl9xdWlja1R3ZWVuID0gX2dzYXAudG8oe30sIHtcbiAgZHVyYXRpb246IDBcbn0pOyAvLyAtLS0tIEVYVFJBIFBMVUdJTlMgLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxudmFyIF9nZXRQbHVnaW5Qcm9wVHdlZW4gPSBmdW5jdGlvbiBfZ2V0UGx1Z2luUHJvcFR3ZWVuKHBsdWdpbiwgcHJvcCkge1xuICB2YXIgcHQgPSBwbHVnaW4uX3B0O1xuXG4gIHdoaWxlIChwdCAmJiBwdC5wICE9PSBwcm9wICYmIHB0Lm9wICE9PSBwcm9wICYmIHB0LmZwICE9PSBwcm9wKSB7XG4gICAgcHQgPSBwdC5fbmV4dDtcbiAgfVxuXG4gIHJldHVybiBwdDtcbn0sXG4gICAgX2FkZE1vZGlmaWVycyA9IGZ1bmN0aW9uIF9hZGRNb2RpZmllcnModHdlZW4sIG1vZGlmaWVycykge1xuICB2YXIgdGFyZ2V0cyA9IHR3ZWVuLl90YXJnZXRzLFxuICAgICAgcCxcbiAgICAgIGksXG4gICAgICBwdDtcblxuICBmb3IgKHAgaW4gbW9kaWZpZXJzKSB7XG4gICAgaSA9IHRhcmdldHMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSkge1xuICAgICAgcHQgPSB0d2Vlbi5fcHRMb29rdXBbaV1bcF07XG5cbiAgICAgIGlmIChwdCAmJiAocHQgPSBwdC5kKSkge1xuICAgICAgICBpZiAocHQuX3B0KSB7XG4gICAgICAgICAgLy8gaXMgYSBwbHVnaW5cbiAgICAgICAgICBwdCA9IF9nZXRQbHVnaW5Qcm9wVHdlZW4ocHQsIHApO1xuICAgICAgICB9XG5cbiAgICAgICAgcHQgJiYgcHQubW9kaWZpZXIgJiYgcHQubW9kaWZpZXIobW9kaWZpZXJzW3BdLCB0d2VlbiwgdGFyZ2V0c1tpXSwgcCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59LFxuICAgIF9idWlsZE1vZGlmaWVyUGx1Z2luID0gZnVuY3Rpb24gX2J1aWxkTW9kaWZpZXJQbHVnaW4obmFtZSwgbW9kaWZpZXIpIHtcbiAgcmV0dXJuIHtcbiAgICBuYW1lOiBuYW1lLFxuICAgIGhlYWRsZXNzOiAxLFxuICAgIHJhd1ZhcnM6IDEsXG4gICAgLy9kb24ndCBwcmUtcHJvY2VzcyBmdW5jdGlvbi1iYXNlZCB2YWx1ZXMgb3IgXCJyYW5kb20oKVwiIHN0cmluZ3MuXG4gICAgaW5pdDogZnVuY3Rpb24gaW5pdCh0YXJnZXQsIHZhcnMsIHR3ZWVuKSB7XG4gICAgICB0d2Vlbi5fb25Jbml0ID0gZnVuY3Rpb24gKHR3ZWVuKSB7XG4gICAgICAgIHZhciB0ZW1wLCBwO1xuXG4gICAgICAgIGlmIChfaXNTdHJpbmcodmFycykpIHtcbiAgICAgICAgICB0ZW1wID0ge307XG5cbiAgICAgICAgICBfZm9yRWFjaE5hbWUodmFycywgZnVuY3Rpb24gKG5hbWUpIHtcbiAgICAgICAgICAgIHJldHVybiB0ZW1wW25hbWVdID0gMTtcbiAgICAgICAgICB9KTsgLy9pZiB0aGUgdXNlciBwYXNzZXMgaW4gYSBjb21tYS1kZWxpbWl0ZWQgbGlzdCBvZiBwcm9wZXJ0eSBuYW1lcyB0byByb3VuZFByb3BzLCBsaWtlIFwieCx5XCIsIHdlIHJvdW5kIHRvIHdob2xlIG51bWJlcnMuXG5cblxuICAgICAgICAgIHZhcnMgPSB0ZW1wO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKG1vZGlmaWVyKSB7XG4gICAgICAgICAgdGVtcCA9IHt9O1xuXG4gICAgICAgICAgZm9yIChwIGluIHZhcnMpIHtcbiAgICAgICAgICAgIHRlbXBbcF0gPSBtb2RpZmllcih2YXJzW3BdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB2YXJzID0gdGVtcDtcbiAgICAgICAgfVxuXG4gICAgICAgIF9hZGRNb2RpZmllcnModHdlZW4sIHZhcnMpO1xuICAgICAgfTtcbiAgICB9XG4gIH07XG59OyAvL3JlZ2lzdGVyIGNvcmUgcGx1Z2luc1xuXG5cbmV4cG9ydCB2YXIgZ3NhcCA9IF9nc2FwLnJlZ2lzdGVyUGx1Z2luKHtcbiAgbmFtZTogXCJhdHRyXCIsXG4gIGluaXQ6IGZ1bmN0aW9uIGluaXQodGFyZ2V0LCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldHMpIHtcbiAgICB2YXIgcCwgcHQsIHY7XG4gICAgdGhpcy50d2VlbiA9IHR3ZWVuO1xuXG4gICAgZm9yIChwIGluIHZhcnMpIHtcbiAgICAgIHYgPSB0YXJnZXQuZ2V0QXR0cmlidXRlKHApIHx8IFwiXCI7XG4gICAgICBwdCA9IHRoaXMuYWRkKHRhcmdldCwgXCJzZXRBdHRyaWJ1dGVcIiwgKHYgfHwgMCkgKyBcIlwiLCB2YXJzW3BdLCBpbmRleCwgdGFyZ2V0cywgMCwgMCwgcCk7XG4gICAgICBwdC5vcCA9IHA7XG4gICAgICBwdC5iID0gdjsgLy8gcmVjb3JkIHRoZSBiZWdpbm5pbmcgdmFsdWUgc28gd2UgY2FuIHJldmVydCgpXG5cbiAgICAgIHRoaXMuX3Byb3BzLnB1c2gocCk7XG4gICAgfVxuICB9LFxuICByZW5kZXI6IGZ1bmN0aW9uIHJlbmRlcihyYXRpbywgZGF0YSkge1xuICAgIHZhciBwdCA9IGRhdGEuX3B0O1xuXG4gICAgd2hpbGUgKHB0KSB7XG4gICAgICBfcmV2ZXJ0aW5nID8gcHQuc2V0KHB0LnQsIHB0LnAsIHB0LmIsIHB0KSA6IHB0LnIocmF0aW8sIHB0LmQpOyAvLyBpZiByZXZlcnRpbmcsIGdvIGJhY2sgdG8gdGhlIG9yaWdpbmFsIChwdC5iKVxuXG4gICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgIH1cbiAgfVxufSwge1xuICBuYW1lOiBcImVuZEFycmF5XCIsXG4gIGhlYWRsZXNzOiAxLFxuICBpbml0OiBmdW5jdGlvbiBpbml0KHRhcmdldCwgdmFsdWUpIHtcbiAgICB2YXIgaSA9IHZhbHVlLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIHRoaXMuYWRkKHRhcmdldCwgaSwgdGFyZ2V0W2ldIHx8IDAsIHZhbHVlW2ldLCAwLCAwLCAwLCAwLCAwLCAxKTtcbiAgICB9XG4gIH1cbn0sIF9idWlsZE1vZGlmaWVyUGx1Z2luKFwicm91bmRQcm9wc1wiLCBfcm91bmRNb2RpZmllciksIF9idWlsZE1vZGlmaWVyUGx1Z2luKFwibW9kaWZpZXJzXCIpLCBfYnVpbGRNb2RpZmllclBsdWdpbihcInNuYXBcIiwgc25hcCkpIHx8IF9nc2FwOyAvL3RvIHByZXZlbnQgdGhlIGNvcmUgcGx1Z2lucyBmcm9tIGJlaW5nIGRyb3BwZWQgdmlhIGFnZ3Jlc3NpdmUgdHJlZSBzaGFraW5nLCB3ZSBtdXN0IGluY2x1ZGUgdGhlbSBpbiB0aGUgdmFyaWFibGUgZGVjbGFyYXRpb24gaW4gdGhpcyB3YXkuXG5cblR3ZWVuLnZlcnNpb24gPSBUaW1lbGluZS52ZXJzaW9uID0gZ3NhcC52ZXJzaW9uID0gXCIzLjE1LjFcIjtcbl9jb3JlUmVhZHkgPSAxO1xuX3dpbmRvd0V4aXN0cygpICYmIF93YWtlKCk7XG52YXIgUG93ZXIwID0gX2Vhc2VNYXAuUG93ZXIwLFxuICAgIFBvd2VyMSA9IF9lYXNlTWFwLlBvd2VyMSxcbiAgICBQb3dlcjIgPSBfZWFzZU1hcC5Qb3dlcjIsXG4gICAgUG93ZXIzID0gX2Vhc2VNYXAuUG93ZXIzLFxuICAgIFBvd2VyNCA9IF9lYXNlTWFwLlBvd2VyNCxcbiAgICBMaW5lYXIgPSBfZWFzZU1hcC5MaW5lYXIsXG4gICAgUXVhZCA9IF9lYXNlTWFwLlF1YWQsXG4gICAgQ3ViaWMgPSBfZWFzZU1hcC5DdWJpYyxcbiAgICBRdWFydCA9IF9lYXNlTWFwLlF1YXJ0LFxuICAgIFF1aW50ID0gX2Vhc2VNYXAuUXVpbnQsXG4gICAgU3Ryb25nID0gX2Vhc2VNYXAuU3Ryb25nLFxuICAgIEVsYXN0aWMgPSBfZWFzZU1hcC5FbGFzdGljLFxuICAgIEJhY2sgPSBfZWFzZU1hcC5CYWNrLFxuICAgIFN0ZXBwZWRFYXNlID0gX2Vhc2VNYXAuU3RlcHBlZEVhc2UsXG4gICAgQm91bmNlID0gX2Vhc2VNYXAuQm91bmNlLFxuICAgIFNpbmUgPSBfZWFzZU1hcC5TaW5lLFxuICAgIEV4cG8gPSBfZWFzZU1hcC5FeHBvLFxuICAgIENpcmMgPSBfZWFzZU1hcC5DaXJjO1xuZXhwb3J0IHsgUG93ZXIwLCBQb3dlcjEsIFBvd2VyMiwgUG93ZXIzLCBQb3dlcjQsIExpbmVhciwgUXVhZCwgQ3ViaWMsIFF1YXJ0LCBRdWludCwgU3Ryb25nLCBFbGFzdGljLCBCYWNrLCBTdGVwcGVkRWFzZSwgQm91bmNlLCBTaW5lLCBFeHBvLCBDaXJjIH07XG5leHBvcnQgeyBUd2VlbiBhcyBUd2Vlbk1heCwgVHdlZW4gYXMgVHdlZW5MaXRlLCBUaW1lbGluZSBhcyBUaW1lbGluZU1heCwgVGltZWxpbmUgYXMgVGltZWxpbmVMaXRlLCBnc2FwIGFzIGRlZmF1bHQsIHdyYXAsIHdyYXBZb3lvLCBkaXN0cmlidXRlLCByYW5kb20sIHNuYXAsIG5vcm1hbGl6ZSwgZ2V0VW5pdCwgY2xhbXAsIHNwbGl0Q29sb3IsIHRvQXJyYXksIHNlbGVjdG9yLCBtYXBSYW5nZSwgcGlwZSwgdW5pdGl6ZSwgaW50ZXJwb2xhdGUsIHNodWZmbGUgfTsgLy9leHBvcnQgc29tZSBpbnRlcm5hbCBtZXRob2RzL29yb2plY3RzIGZvciB1c2UgaW4gQ1NTUGx1Z2luIHNvIHRoYXQgd2UgY2FuIGV4dGVybmFsaXplIHRoYXQgZmlsZSBhbmQgYWxsb3cgY3VzdG9tIGJ1aWxkcyB0aGF0IGV4Y2x1ZGUgaXQuXG5cbmV4cG9ydCB7IF9nZXRQcm9wZXJ0eSwgX251bUV4cCwgX251bVdpdGhVbml0RXhwLCBfaXNTdHJpbmcsIF9pc1VuZGVmaW5lZCwgX3JlbmRlckNvbXBsZXhTdHJpbmcsIF9yZWxFeHAsIF9zZXREZWZhdWx0cywgX3JlbW92ZUxpbmtlZExpc3RJdGVtLCBfZm9yRWFjaE5hbWUsIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHksIF9jb2xvclN0cmluZ0ZpbHRlciwgX3JlcGxhY2VSYW5kb20sIF9jaGVja1BsdWdpbiwgX3BsdWdpbnMsIF90aWNrZXIsIF9jb25maWcsIF9yb3VuZE1vZGlmaWVyLCBfcm91bmQsIF9taXNzaW5nUGx1Z2luLCBfZ2V0U2V0dGVyLCBfZ2V0Q2FjaGUsIF9jb2xvckV4cCwgX3BhcnNlUmVsYXRpdmUgfTsiLCAiLyohXG4gKiBDU1NQbHVnaW4gMy4xNS4xXG4gKiBodHRwczovL2dzYXAuY29tXG4gKlxuICogQ29weXJpZ2h0IDIwMDgtMjAyNiwgR3JlZW5Tb2NrLiBBbGwgcmlnaHRzIHJlc2VydmVkLlxuICogU3ViamVjdCB0byB0aGUgdGVybXMgYXQgaHR0cHM6Ly9nc2FwLmNvbS9zdGFuZGFyZC1saWNlbnNlXG4gKiBAYXV0aG9yOiBKYWNrIERveWxlLCBqYWNrQGdyZWVuc29jay5jb21cbiovXG5cbi8qIGVzbGludC1kaXNhYmxlICovXG5pbXBvcnQgeyBnc2FwLCBfZ2V0UHJvcGVydHksIF9udW1FeHAsIF9udW1XaXRoVW5pdEV4cCwgZ2V0VW5pdCwgX2lzU3RyaW5nLCBfaXNVbmRlZmluZWQsIF9yZW5kZXJDb21wbGV4U3RyaW5nLCBfcmVsRXhwLCBfZm9yRWFjaE5hbWUsIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHksIF9jb2xvclN0cmluZ0ZpbHRlciwgX2NoZWNrUGx1Z2luLCBfcmVwbGFjZVJhbmRvbSwgX3BsdWdpbnMsIEdTQ2FjaGUsIFByb3BUd2VlbiwgX2NvbmZpZywgX3RpY2tlciwgX3JvdW5kLCBfbWlzc2luZ1BsdWdpbiwgX2dldFNldHRlciwgX2dldENhY2hlLCBfY29sb3JFeHAsIF9wYXJzZVJlbGF0aXZlLCBfc2V0RGVmYXVsdHMsIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSAvL2ZvciB0aGUgY29tbWVudGVkLW91dCBjbGFzc05hbWUgZmVhdHVyZS5cbn0gZnJvbSBcIi4vZ3NhcC1jb3JlLmpzXCI7XG5cbnZhciBfd2luLFxuICAgIF9kb2MsXG4gICAgX2RvY0VsZW1lbnQsXG4gICAgX3BsdWdpbkluaXR0ZWQsXG4gICAgX3RlbXBEaXYsXG4gICAgX3RlbXBEaXZTdHlsZXIsXG4gICAgX3JlY2VudFNldHRlclBsdWdpbixcbiAgICBfcmV2ZXJ0aW5nLFxuICAgIF93aW5kb3dFeGlzdHMgPSBmdW5jdGlvbiBfd2luZG93RXhpc3RzKCkge1xuICByZXR1cm4gdHlwZW9mIHdpbmRvdyAhPT0gXCJ1bmRlZmluZWRcIjtcbn0sXG4gICAgX3RyYW5zZm9ybVByb3BzID0ge30sXG4gICAgX1JBRDJERUcgPSAxODAgLyBNYXRoLlBJLFxuICAgIF9ERUcyUkFEID0gTWF0aC5QSSAvIDE4MCxcbiAgICBfYXRhbjIgPSBNYXRoLmF0YW4yLFxuICAgIF9iaWdOdW0gPSAxZTgsXG4gICAgX2NhcHNFeHAgPSAvKFtBLVpdKS9nLFxuICAgIF9ob3Jpem9udGFsRXhwID0gLyhsZWZ0fHJpZ2h0fHdpZHRofG1hcmdpbnxwYWRkaW5nfHgpL2ksXG4gICAgX2NvbXBsZXhFeHAgPSAvW1xccyxcXChdXFxTLyxcbiAgICBfcHJvcGVydHlBbGlhc2VzID0ge1xuICBhdXRvQWxwaGE6IFwib3BhY2l0eSx2aXNpYmlsaXR5XCIsXG4gIHNjYWxlOiBcInNjYWxlWCxzY2FsZVlcIixcbiAgYWxwaGE6IFwib3BhY2l0eVwiXG59LFxuICAgIF9yZW5kZXJDU1NQcm9wID0gZnVuY3Rpb24gX3JlbmRlckNTU1Byb3AocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCBNYXRoLnJvdW5kKChkYXRhLnMgKyBkYXRhLmMgKiByYXRpbykgKiAxMDAwMCkgLyAxMDAwMCArIGRhdGEudSwgZGF0YSk7XG59LFxuICAgIF9yZW5kZXJQcm9wV2l0aEVuZCA9IGZ1bmN0aW9uIF9yZW5kZXJQcm9wV2l0aEVuZChyYXRpbywgZGF0YSkge1xuICByZXR1cm4gZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsIHJhdGlvID09PSAxID8gZGF0YS5lIDogTWF0aC5yb3VuZCgoZGF0YS5zICsgZGF0YS5jICogcmF0aW8pICogMTAwMDApIC8gMTAwMDAgKyBkYXRhLnUsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmcgPSBmdW5jdGlvbiBfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmcocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCByYXRpbyA/IE1hdGgucm91bmQoKGRhdGEucyArIGRhdGEuYyAqIHJhdGlvKSAqIDEwMDAwKSAvIDEwMDAwICsgZGF0YS51IDogZGF0YS5iLCBkYXRhKTtcbn0sXG4gICAgLy9pZiB1bml0cyBjaGFuZ2UsIHdlIG5lZWQgYSB3YXkgdG8gcmVuZGVyIHRoZSBvcmlnaW5hbCB1bml0L3ZhbHVlIHdoZW4gdGhlIHR3ZWVuIGdvZXMgYWxsIHRoZSB3YXkgYmFjayB0byB0aGUgYmVnaW5uaW5nIChyYXRpbzowKVxuX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nQW5kRW5kID0gZnVuY3Rpb24gX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nQW5kRW5kKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gPT09IDEgPyBkYXRhLmUgOiByYXRpbyA/IE1hdGgucm91bmQoKGRhdGEucyArIGRhdGEuYyAqIHJhdGlvKSAqIDEwMDAwKSAvIDEwMDAwICsgZGF0YS51IDogZGF0YS5iLCBkYXRhKTtcbn0sXG4gICAgLy9pZiB1bml0cyBjaGFuZ2UsIHdlIG5lZWQgYSB3YXkgdG8gcmVuZGVyIHRoZSBvcmlnaW5hbCB1bml0L3ZhbHVlIHdoZW4gdGhlIHR3ZWVuIGdvZXMgYWxsIHRoZSB3YXkgYmFjayB0byB0aGUgYmVnaW5uaW5nIChyYXRpbzowKVxuX3JlbmRlclJvdW5kZWRDU1NQcm9wID0gZnVuY3Rpb24gX3JlbmRlclJvdW5kZWRDU1NQcm9wKHJhdGlvLCBkYXRhKSB7XG4gIHZhciB2YWx1ZSA9IGRhdGEucyArIGRhdGEuYyAqIHJhdGlvO1xuICBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgfn4odmFsdWUgKyAodmFsdWUgPCAwID8gLS41IDogLjUpKSArIGRhdGEudSwgZGF0YSk7XG59LFxuICAgIF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlID0gZnVuY3Rpb24gX3JlbmRlck5vblR3ZWVuaW5nVmFsdWUocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCByYXRpbyA/IGRhdGEuZSA6IGRhdGEuYiwgZGF0YSk7XG59LFxuICAgIF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kID0gZnVuY3Rpb24gX3JlbmRlck5vblR3ZWVuaW5nVmFsdWVPbmx5QXRFbmQocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCByYXRpbyAhPT0gMSA/IGRhdGEuYiA6IGRhdGEuZSwgZGF0YSk7XG59LFxuICAgIF9zZXR0ZXJDU1NTdHlsZSA9IGZ1bmN0aW9uIF9zZXR0ZXJDU1NTdHlsZSh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0LnN0eWxlW3Byb3BlcnR5XSA9IHZhbHVlO1xufSxcbiAgICBfc2V0dGVyQ1NTUHJvcCA9IGZ1bmN0aW9uIF9zZXR0ZXJDU1NQcm9wKHRhcmdldCwgcHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiB0YXJnZXQuc3R5bGUuc2V0UHJvcGVydHkocHJvcGVydHksIHZhbHVlKTtcbn0sXG4gICAgX3NldHRlclRyYW5zZm9ybSA9IGZ1bmN0aW9uIF9zZXR0ZXJUcmFuc2Zvcm0odGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldC5fZ3NhcFtwcm9wZXJ0eV0gPSB2YWx1ZTtcbn0sXG4gICAgX3NldHRlclNjYWxlID0gZnVuY3Rpb24gX3NldHRlclNjYWxlKHRhcmdldCwgcHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiB0YXJnZXQuX2dzYXAuc2NhbGVYID0gdGFyZ2V0Ll9nc2FwLnNjYWxlWSA9IHZhbHVlO1xufSxcbiAgICBfc2V0dGVyU2NhbGVXaXRoUmVuZGVyID0gZnVuY3Rpb24gX3NldHRlclNjYWxlV2l0aFJlbmRlcih0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSwgZGF0YSwgcmF0aW8pIHtcbiAgdmFyIGNhY2hlID0gdGFyZ2V0Ll9nc2FwO1xuICBjYWNoZS5zY2FsZVggPSBjYWNoZS5zY2FsZVkgPSB2YWx1ZTtcbiAgY2FjaGUucmVuZGVyVHJhbnNmb3JtKHJhdGlvLCBjYWNoZSk7XG59LFxuICAgIF9zZXR0ZXJUcmFuc2Zvcm1XaXRoUmVuZGVyID0gZnVuY3Rpb24gX3NldHRlclRyYW5zZm9ybVdpdGhSZW5kZXIodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIGRhdGEsIHJhdGlvKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcDtcbiAgY2FjaGVbcHJvcGVydHldID0gdmFsdWU7XG4gIGNhY2hlLnJlbmRlclRyYW5zZm9ybShyYXRpbywgY2FjaGUpO1xufSxcbiAgICBfdHJhbnNmb3JtUHJvcCA9IFwidHJhbnNmb3JtXCIsXG4gICAgX3RyYW5zZm9ybU9yaWdpblByb3AgPSBfdHJhbnNmb3JtUHJvcCArIFwiT3JpZ2luXCIsXG4gICAgX3NhdmVTdHlsZSA9IGZ1bmN0aW9uIF9zYXZlU3R5bGUocHJvcGVydHksIGlzTm90Q1NTKSB7XG4gIHZhciBfdGhpcyA9IHRoaXM7XG5cbiAgdmFyIHRhcmdldCA9IHRoaXMudGFyZ2V0LFxuICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICBjYWNoZSA9IHRhcmdldC5fZ3NhcDtcblxuICBpZiAocHJvcGVydHkgaW4gX3RyYW5zZm9ybVByb3BzICYmIHN0eWxlKSB7XG4gICAgdGhpcy50Zm0gPSB0aGlzLnRmbSB8fCB7fTtcblxuICAgIGlmIChwcm9wZXJ0eSAhPT0gXCJ0cmFuc2Zvcm1cIikge1xuICAgICAgcHJvcGVydHkgPSBfcHJvcGVydHlBbGlhc2VzW3Byb3BlcnR5XSB8fCBwcm9wZXJ0eTtcbiAgICAgIH5wcm9wZXJ0eS5pbmRleE9mKFwiLFwiKSA/IHByb3BlcnR5LnNwbGl0KFwiLFwiKS5mb3JFYWNoKGZ1bmN0aW9uIChhKSB7XG4gICAgICAgIHJldHVybiBfdGhpcy50Zm1bYV0gPSBfZ2V0KHRhcmdldCwgYSk7XG4gICAgICB9KSA6IHRoaXMudGZtW3Byb3BlcnR5XSA9IGNhY2hlLnggPyBjYWNoZVtwcm9wZXJ0eV0gOiBfZ2V0KHRhcmdldCwgcHJvcGVydHkpOyAvLyBub3RlOiBzY2FsZSB3b3VsZCBtYXAgdG8gXCJzY2FsZVgsc2NhbGVZXCIsIHRodXMgd2UgbG9vcCBhbmQgYXBwbHkgdGhlbSBib3RoLlxuXG4gICAgICBwcm9wZXJ0eSA9PT0gX3RyYW5zZm9ybU9yaWdpblByb3AgJiYgKHRoaXMudGZtLnpPcmlnaW4gPSBjYWNoZS56T3JpZ2luKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIF9wcm9wZXJ0eUFsaWFzZXMudHJhbnNmb3JtLnNwbGl0KFwiLFwiKS5mb3JFYWNoKGZ1bmN0aW9uIChwKSB7XG4gICAgICAgIHJldHVybiBfc2F2ZVN0eWxlLmNhbGwoX3RoaXMsIHAsIGlzTm90Q1NTKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnByb3BzLmluZGV4T2YoX3RyYW5zZm9ybVByb3ApID49IDApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICB0aGlzLnN2Z28gPSB0YXJnZXQuZ2V0QXR0cmlidXRlKFwiZGF0YS1zdmctb3JpZ2luXCIpO1xuICAgICAgdGhpcy5wcm9wcy5wdXNoKF90cmFuc2Zvcm1PcmlnaW5Qcm9wLCBpc05vdENTUywgXCJcIik7XG4gICAgfVxuXG4gICAgcHJvcGVydHkgPSBfdHJhbnNmb3JtUHJvcDtcbiAgfVxuXG4gIChzdHlsZSB8fCBpc05vdENTUykgJiYgdGhpcy5wcm9wcy5wdXNoKHByb3BlcnR5LCBpc05vdENTUywgc3R5bGVbcHJvcGVydHldKTtcbn0sXG4gICAgX3JlbW92ZUluZGVwZW5kZW50VHJhbnNmb3JtcyA9IGZ1bmN0aW9uIF9yZW1vdmVJbmRlcGVuZGVudFRyYW5zZm9ybXMoc3R5bGUpIHtcbiAgaWYgKHN0eWxlLnRyYW5zbGF0ZSkge1xuICAgIHN0eWxlLnJlbW92ZVByb3BlcnR5KFwidHJhbnNsYXRlXCIpO1xuICAgIHN0eWxlLnJlbW92ZVByb3BlcnR5KFwic2NhbGVcIik7XG4gICAgc3R5bGUucmVtb3ZlUHJvcGVydHkoXCJyb3RhdGVcIik7XG4gIH1cbn0sXG4gICAgX3JldmVydFN0eWxlID0gZnVuY3Rpb24gX3JldmVydFN0eWxlKCkge1xuICB2YXIgcHJvcHMgPSB0aGlzLnByb3BzLFxuICAgICAgdGFyZ2V0ID0gdGhpcy50YXJnZXQsXG4gICAgICBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgIGNhY2hlID0gdGFyZ2V0Ll9nc2FwLFxuICAgICAgaSxcbiAgICAgIHA7XG5cbiAgZm9yIChpID0gMDsgaSA8IHByb3BzLmxlbmd0aDsgaSArPSAzKSB7XG4gICAgLy8gc3RvcmVkIGxpa2UgdGhpczogcHJvcGVydHksIGlzTm90Q1NTLCB2YWx1ZVxuICAgIGlmICghcHJvcHNbaSArIDFdKSB7XG4gICAgICBwcm9wc1tpICsgMl0gPyBzdHlsZVtwcm9wc1tpXV0gPSBwcm9wc1tpICsgMl0gOiBzdHlsZS5yZW1vdmVQcm9wZXJ0eShwcm9wc1tpXS5zdWJzdHIoMCwgMikgPT09IFwiLS1cIiA/IHByb3BzW2ldIDogcHJvcHNbaV0ucmVwbGFjZShfY2Fwc0V4cCwgXCItJDFcIikudG9Mb3dlckNhc2UoKSk7XG4gICAgfSBlbHNlIGlmIChwcm9wc1tpICsgMV0gPT09IDIpIHtcbiAgICAgIC8vIG5vbi1DU1MgdmFsdWUgKGZ1bmN0aW9uLWJhc2VkKVxuICAgICAgdGFyZ2V0W3Byb3BzW2ldXShwcm9wc1tpICsgMl0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBub24tQ1NTIHZhbHVlIChub3QgZnVuY3Rpb24tYmFzZWQpXG4gICAgICB0YXJnZXRbcHJvcHNbaV1dID0gcHJvcHNbaSArIDJdO1xuICAgIH1cbiAgfVxuXG4gIGlmICh0aGlzLnRmbSkge1xuICAgIGZvciAocCBpbiB0aGlzLnRmbSkge1xuICAgICAgY2FjaGVbcF0gPSB0aGlzLnRmbVtwXTtcbiAgICB9XG5cbiAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICBjYWNoZS5yZW5kZXJUcmFuc2Zvcm0oKTtcbiAgICAgIHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJkYXRhLXN2Zy1vcmlnaW5cIiwgdGhpcy5zdmdvIHx8IFwiXCIpO1xuICAgIH1cblxuICAgIGkgPSBfcmV2ZXJ0aW5nKCk7XG5cbiAgICBpZiAoKCFpIHx8ICFpLmlzU3RhcnQpICYmICFzdHlsZVtfdHJhbnNmb3JtUHJvcF0pIHtcbiAgICAgIF9yZW1vdmVJbmRlcGVuZGVudFRyYW5zZm9ybXMoc3R5bGUpO1xuXG4gICAgICBpZiAoY2FjaGUuek9yaWdpbiAmJiBzdHlsZVtfdHJhbnNmb3JtT3JpZ2luUHJvcF0pIHtcbiAgICAgICAgc3R5bGVbX3RyYW5zZm9ybU9yaWdpblByb3BdICs9IFwiIFwiICsgY2FjaGUuek9yaWdpbiArIFwicHhcIjsgLy8gc2luY2Ugd2UncmUgdW5jYWNoaW5nLCB3ZSBtdXN0IHB1dCB0aGUgek9yaWdpbiBiYWNrIGludG8gdGhlIHRyYW5zZm9ybU9yaWdpbiBzbyB0aGF0IHdlIGNhbiBwdWxsIGl0IG91dCBhY2N1cmF0ZWx5IHdoZW4gd2UgcGFyc2UgYWdhaW4uIE90aGVyd2lzZSwgd2UnZCBsb3NlIHRoZSB6IHBvcnRpb24gb2YgdGhlIG9yaWdpbiBzaW5jZSB3ZSBleHRyYWN0IGl0IHRvIHByb3RlY3QgZnJvbSBTYWZhcmkgYnVncy5cblxuICAgICAgICBjYWNoZS56T3JpZ2luID0gMDtcbiAgICAgICAgY2FjaGUucmVuZGVyVHJhbnNmb3JtKCk7XG4gICAgICB9XG5cbiAgICAgIGNhY2hlLnVuY2FjaGUgPSAxOyAvLyBpZiBpdCdzIGEgc3RhcnRBdCB0aGF0J3MgYmVpbmcgcmV2ZXJ0ZWQgaW4gdGhlIF9pbml0VHdlZW4oKSBvZiB0aGUgY29yZSwgd2UgZG9uJ3QgbmVlZCB0byB1bmNhY2hlIHRyYW5zZm9ybXMuIFRoaXMgaXMgcHVyZWx5IGEgcGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uLlxuICAgIH1cbiAgfVxufSxcbiAgICBfZ2V0U3R5bGVTYXZlciA9IGZ1bmN0aW9uIF9nZXRTdHlsZVNhdmVyKHRhcmdldCwgcHJvcGVydGllcykge1xuICB2YXIgc2F2ZXIgPSB7XG4gICAgdGFyZ2V0OiB0YXJnZXQsXG4gICAgcHJvcHM6IFtdLFxuICAgIHJldmVydDogX3JldmVydFN0eWxlLFxuICAgIHNhdmU6IF9zYXZlU3R5bGVcbiAgfTtcbiAgdGFyZ2V0Ll9nc2FwIHx8IGdzYXAuY29yZS5nZXRDYWNoZSh0YXJnZXQpOyAvLyBqdXN0IG1ha2Ugc3VyZSB0aGVyZSdzIGEgX2dzYXAgY2FjaGUgZGVmaW5lZCBiZWNhdXNlIHdlIHJlYWQgZnJvbSBpdCBpbiBfc2F2ZVN0eWxlKCkgYW5kIGl0J3MgbW9yZSBlZmZpY2llbnQgdG8ganVzdCBjaGVjayBpdCBoZXJlIG9uY2UuXG5cbiAgcHJvcGVydGllcyAmJiB0YXJnZXQuc3R5bGUgJiYgdGFyZ2V0Lm5vZGVUeXBlICYmIHByb3BlcnRpZXMuc3BsaXQoXCIsXCIpLmZvckVhY2goZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gc2F2ZXIuc2F2ZShwKTtcbiAgfSk7IC8vIG1ha2Ugc3VyZSBpdCdzIGEgRE9NIG5vZGUgdG9vLlxuXG4gIHJldHVybiBzYXZlcjtcbn0sXG4gICAgX3N1cHBvcnRzM0QsXG4gICAgX2NyZWF0ZUVsZW1lbnQgPSBmdW5jdGlvbiBfY3JlYXRlRWxlbWVudCh0eXBlLCBucykge1xuICB2YXIgZSA9IF9kb2MuY3JlYXRlRWxlbWVudE5TID8gX2RvYy5jcmVhdGVFbGVtZW50TlMoKG5zIHx8IFwiaHR0cDovL3d3dy53My5vcmcvMTk5OS94aHRtbFwiKS5yZXBsYWNlKC9eaHR0cHMvLCBcImh0dHBcIiksIHR5cGUpIDogX2RvYy5jcmVhdGVFbGVtZW50KHR5cGUpOyAvL3NvbWUgc2VydmVycyBzd2FwIGluIGh0dHBzIGZvciBodHRwIGluIHRoZSBuYW1lc3BhY2Ugd2hpY2ggY2FuIGJyZWFrIHRoaW5ncywgbWFraW5nIFwic3R5bGVcIiBpbmFjY2Vzc2libGUuXG5cbiAgcmV0dXJuIGUgJiYgZS5zdHlsZSA/IGUgOiBfZG9jLmNyZWF0ZUVsZW1lbnQodHlwZSk7IC8vc29tZSBlbnZpcm9ubWVudHMgd29uJ3QgYWxsb3cgYWNjZXNzIHRvIHRoZSBlbGVtZW50J3Mgc3R5bGUgd2hlbiBjcmVhdGVkIHdpdGggYSBuYW1lc3BhY2UgaW4gd2hpY2ggY2FzZSB3ZSBkZWZhdWx0IHRvIHRoZSBzdGFuZGFyZCBjcmVhdGVFbGVtZW50KCkgdG8gd29yayBhcm91bmQgdGhlIGlzc3VlLiBBbHNvIG5vdGUgdGhhdCB3aGVuIEdTQVAgaXMgZW1iZWRkZWQgZGlyZWN0bHkgaW5zaWRlIGFuIFNWRyBmaWxlLCBjcmVhdGVFbGVtZW50KCkgd29uJ3QgYWxsb3cgYWNjZXNzIHRvIHRoZSBzdHlsZSBvYmplY3QgaW4gRmlyZWZveCAoc2VlIGh0dHBzOi8vZ3NhcC5jb20vZm9ydW1zL3RvcGljLzIwMjE1LXByb2JsZW0tdXNpbmctdHdlZW5tYXgtaW4tc3RhbmRhbG9uZS1zZWxmLWNvbnRhaW5pbmctc3ZnLWZpbGUtZXJyLWNhbm5vdC1zZXQtcHJvcGVydHktY3NzdGV4dC1vZi11bmRlZmluZWQvKS5cbn0sXG4gICAgX2dldENvbXB1dGVkUHJvcGVydHkgPSBmdW5jdGlvbiBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIHByb3BlcnR5LCBza2lwUHJlZml4RmFsbGJhY2spIHtcbiAgdmFyIGNzID0gZ2V0Q29tcHV0ZWRTdHlsZSh0YXJnZXQpO1xuICByZXR1cm4gY3NbcHJvcGVydHldIHx8IGNzLmdldFByb3BlcnR5VmFsdWUocHJvcGVydHkucmVwbGFjZShfY2Fwc0V4cCwgXCItJDFcIikudG9Mb3dlckNhc2UoKSkgfHwgY3MuZ2V0UHJvcGVydHlWYWx1ZShwcm9wZXJ0eSkgfHwgIXNraXBQcmVmaXhGYWxsYmFjayAmJiBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIF9jaGVja1Byb3BQcmVmaXgocHJvcGVydHkpIHx8IHByb3BlcnR5LCAxKSB8fCBcIlwiOyAvL2NzcyB2YXJpYWJsZXMgbWF5IG5vdCBuZWVkIGNhcHMgc3dhcHBlZCBvdXQgZm9yIGRhc2hlcyBhbmQgbG93ZXJjYXNlLlxufSxcbiAgICBfcHJlZml4ZXMgPSBcIk8sTW96LG1zLE1zLFdlYmtpdFwiLnNwbGl0KFwiLFwiKSxcbiAgICBfY2hlY2tQcm9wUHJlZml4ID0gZnVuY3Rpb24gX2NoZWNrUHJvcFByZWZpeChwcm9wZXJ0eSwgZWxlbWVudCwgcHJlZmVyUHJlZml4KSB7XG4gIHZhciBlID0gZWxlbWVudCB8fCBfdGVtcERpdixcbiAgICAgIHMgPSBlLnN0eWxlLFxuICAgICAgaSA9IDU7XG5cbiAgaWYgKHByb3BlcnR5IGluIHMgJiYgIXByZWZlclByZWZpeCkge1xuICAgIHJldHVybiBwcm9wZXJ0eTtcbiAgfVxuXG4gIHByb3BlcnR5ID0gcHJvcGVydHkuY2hhckF0KDApLnRvVXBwZXJDYXNlKCkgKyBwcm9wZXJ0eS5zdWJzdHIoMSk7XG5cbiAgd2hpbGUgKGktLSAmJiAhKF9wcmVmaXhlc1tpXSArIHByb3BlcnR5IGluIHMpKSB7fVxuXG4gIHJldHVybiBpIDwgMCA/IG51bGwgOiAoaSA9PT0gMyA/IFwibXNcIiA6IGkgPj0gMCA/IF9wcmVmaXhlc1tpXSA6IFwiXCIpICsgcHJvcGVydHk7XG59LFxuICAgIF9pbml0Q29yZSA9IGZ1bmN0aW9uIF9pbml0Q29yZSgpIHtcbiAgaWYgKF93aW5kb3dFeGlzdHMoKSAmJiB3aW5kb3cuZG9jdW1lbnQpIHtcbiAgICBfd2luID0gd2luZG93O1xuICAgIF9kb2MgPSBfd2luLmRvY3VtZW50O1xuICAgIF9kb2NFbGVtZW50ID0gX2RvYy5kb2N1bWVudEVsZW1lbnQ7XG4gICAgX3RlbXBEaXYgPSBfY3JlYXRlRWxlbWVudChcImRpdlwiKSB8fCB7XG4gICAgICBzdHlsZToge31cbiAgICB9O1xuICAgIF90ZW1wRGl2U3R5bGVyID0gX2NyZWF0ZUVsZW1lbnQoXCJkaXZcIik7XG4gICAgX3RyYW5zZm9ybVByb3AgPSBfY2hlY2tQcm9wUHJlZml4KF90cmFuc2Zvcm1Qcm9wKTtcbiAgICBfdHJhbnNmb3JtT3JpZ2luUHJvcCA9IF90cmFuc2Zvcm1Qcm9wICsgXCJPcmlnaW5cIjtcbiAgICBfdGVtcERpdi5zdHlsZS5jc3NUZXh0ID0gXCJib3JkZXItd2lkdGg6MDtsaW5lLWhlaWdodDowO3Bvc2l0aW9uOmFic29sdXRlO3BhZGRpbmc6MFwiOyAvL21ha2Ugc3VyZSB0byBvdmVycmlkZSBjZXJ0YWluIHByb3BlcnRpZXMgdGhhdCBtYXkgY29udGFtaW5hdGUgbWVhc3VyZW1lbnRzLCBpbiBjYXNlIHRoZSB1c2VyIGhhcyBvdmVycmVhY2hpbmcgc3R5bGUgc2hlZXRzLlxuXG4gICAgX3N1cHBvcnRzM0QgPSAhIV9jaGVja1Byb3BQcmVmaXgoXCJwZXJzcGVjdGl2ZVwiKTtcbiAgICBfcmV2ZXJ0aW5nID0gZ3NhcC5jb3JlLnJldmVydGluZztcbiAgICBfcGx1Z2luSW5pdHRlZCA9IDE7XG4gIH1cbn0sXG4gICAgX2dldFJlcGFyZW50ZWRDbG9uZUJCb3ggPSBmdW5jdGlvbiBfZ2V0UmVwYXJlbnRlZENsb25lQkJveCh0YXJnZXQpIHtcbiAgLy93b3JrcyBhcm91bmQgaXNzdWVzIGluIHNvbWUgYnJvd3NlcnMgKGxpa2UgRmlyZWZveCkgdGhhdCBkb24ndCBjb3JyZWN0bHkgcmVwb3J0IGdldEJCb3goKSBvbiBTVkcgZWxlbWVudHMgaW5zaWRlIGEgPGRlZnM+IGVsZW1lbnQgYW5kL29yIDxtYXNrPi4gV2UgdHJ5IGNyZWF0aW5nIGFuIFNWRywgYWRkaW5nIGl0IHRvIHRoZSBkb2N1bWVudEVsZW1lbnQgYW5kIHRvc3MgdGhlIGVsZW1lbnQgaW4gdGhlcmUgc28gdGhhdCBpdCdzIGRlZmluaXRlbHkgcGFydCBvZiB0aGUgcmVuZGVyaW5nIHRyZWUsIHRoZW4gZ3JhYiB0aGUgYmJveCBhbmQgaWYgaXQgd29ya3MsIHdlIGFjdHVhbGx5IHN3YXAgb3V0IHRoZSBvcmlnaW5hbCBnZXRCQm94KCkgbWV0aG9kIGZvciBvdXIgb3duIHRoYXQgZG9lcyB0aGVzZSBleHRyYSBzdGVwcyB3aGVuZXZlciBnZXRCQm94IGlzIG5lZWRlZC4gVGhpcyBoZWxwcyBlbnN1cmUgdGhhdCBwZXJmb3JtYW5jZSBpcyBvcHRpbWFsIChvbmx5IGRvIGFsbCB0aGVzZSBleHRyYSBzdGVwcyB3aGVuIGFic29sdXRlbHkgbmVjZXNzYXJ5Li4ubW9zdCBlbGVtZW50cyBkb24ndCBuZWVkIGl0KS5cbiAgdmFyIG93bmVyID0gdGFyZ2V0Lm93bmVyU1ZHRWxlbWVudCxcbiAgICAgIHN2ZyA9IF9jcmVhdGVFbGVtZW50KFwic3ZnXCIsIG93bmVyICYmIG93bmVyLmdldEF0dHJpYnV0ZShcInhtbG5zXCIpIHx8IFwiaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmdcIiksXG4gICAgICBjbG9uZSA9IHRhcmdldC5jbG9uZU5vZGUodHJ1ZSksXG4gICAgICBiYm94O1xuXG4gIGNsb25lLnN0eWxlLmRpc3BsYXkgPSBcImJsb2NrXCI7XG4gIHN2Zy5hcHBlbmRDaGlsZChjbG9uZSk7XG5cbiAgX2RvY0VsZW1lbnQuYXBwZW5kQ2hpbGQoc3ZnKTtcblxuICB0cnkge1xuICAgIGJib3ggPSBjbG9uZS5nZXRCQm94KCk7XG4gIH0gY2F0Y2ggKGUpIHt9XG5cbiAgc3ZnLnJlbW92ZUNoaWxkKGNsb25lKTtcblxuICBfZG9jRWxlbWVudC5yZW1vdmVDaGlsZChzdmcpO1xuXG4gIHJldHVybiBiYm94O1xufSxcbiAgICBfZ2V0QXR0cmlidXRlRmFsbGJhY2tzID0gZnVuY3Rpb24gX2dldEF0dHJpYnV0ZUZhbGxiYWNrcyh0YXJnZXQsIGF0dHJpYnV0ZXNBcnJheSkge1xuICB2YXIgaSA9IGF0dHJpYnV0ZXNBcnJheS5sZW5ndGg7XG5cbiAgd2hpbGUgKGktLSkge1xuICAgIGlmICh0YXJnZXQuaGFzQXR0cmlidXRlKGF0dHJpYnV0ZXNBcnJheVtpXSkpIHtcbiAgICAgIHJldHVybiB0YXJnZXQuZ2V0QXR0cmlidXRlKGF0dHJpYnV0ZXNBcnJheVtpXSk7XG4gICAgfVxuICB9XG59LFxuICAgIF9nZXRCQm94ID0gZnVuY3Rpb24gX2dldEJCb3godGFyZ2V0KSB7XG4gIHZhciBib3VuZHMsIGNsb25lZDtcblxuICB0cnkge1xuICAgIGJvdW5kcyA9IHRhcmdldC5nZXRCQm94KCk7IC8vRmlyZWZveCB0aHJvd3MgZXJyb3JzIGlmIHlvdSB0cnkgY2FsbGluZyBnZXRCQm94KCkgb24gYW4gU1ZHIGVsZW1lbnQgdGhhdCdzIG5vdCByZW5kZXJlZCAobGlrZSBpbiBhIDxzeW1ib2w+IG9yIDxkZWZzPikuIGh0dHBzOi8vYnVnemlsbGEubW96aWxsYS5vcmcvc2hvd19idWcuY2dpP2lkPTYxMjExOFxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGJvdW5kcyA9IF9nZXRSZXBhcmVudGVkQ2xvbmVCQm94KHRhcmdldCk7XG4gICAgY2xvbmVkID0gMTtcbiAgfVxuXG4gIGJvdW5kcyAmJiAoYm91bmRzLndpZHRoIHx8IGJvdW5kcy5oZWlnaHQpIHx8IGNsb25lZCB8fCAoYm91bmRzID0gX2dldFJlcGFyZW50ZWRDbG9uZUJCb3godGFyZ2V0KSk7IC8vc29tZSBicm93c2VycyAobGlrZSBGaXJlZm94KSBtaXNyZXBvcnQgdGhlIGJvdW5kcyBpZiB0aGUgZWxlbWVudCBoYXMgemVybyB3aWR0aCBhbmQgaGVpZ2h0IChpdCBqdXN0IGFzc3VtZXMgaXQncyBhdCB4OjAsIHk6MCksIHRodXMgd2UgbmVlZCB0byBtYW51YWxseSBncmFiIHRoZSBwb3NpdGlvbiBpbiB0aGF0IGNhc2UuXG5cbiAgcmV0dXJuIGJvdW5kcyAmJiAhYm91bmRzLndpZHRoICYmICFib3VuZHMueCAmJiAhYm91bmRzLnkgPyB7XG4gICAgeDogK19nZXRBdHRyaWJ1dGVGYWxsYmFja3ModGFyZ2V0LCBbXCJ4XCIsIFwiY3hcIiwgXCJ4MVwiXSkgfHwgMCxcbiAgICB5OiArX2dldEF0dHJpYnV0ZUZhbGxiYWNrcyh0YXJnZXQsIFtcInlcIiwgXCJjeVwiLCBcInkxXCJdKSB8fCAwLFxuICAgIHdpZHRoOiAwLFxuICAgIGhlaWdodDogMFxuICB9IDogYm91bmRzO1xufSxcbiAgICBfaXNTVkcgPSBmdW5jdGlvbiBfaXNTVkcoZSkge1xuICByZXR1cm4gISEoZS5nZXRDVE0gJiYgKCFlLnBhcmVudE5vZGUgfHwgZS5vd25lclNWR0VsZW1lbnQpICYmIF9nZXRCQm94KGUpKTtcbn0sXG4gICAgLy9yZXBvcnRzIGlmIHRoZSBlbGVtZW50IGlzIGFuIFNWRyBvbiB3aGljaCBnZXRCQm94KCkgYWN0dWFsbHkgd29ya3Ncbl9yZW1vdmVQcm9wZXJ0eSA9IGZ1bmN0aW9uIF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3BlcnR5KSB7XG4gIGlmIChwcm9wZXJ0eSkge1xuICAgIHZhciBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgICAgZmlyc3QyQ2hhcnM7XG5cbiAgICBpZiAocHJvcGVydHkgaW4gX3RyYW5zZm9ybVByb3BzICYmIHByb3BlcnR5ICE9PSBfdHJhbnNmb3JtT3JpZ2luUHJvcCkge1xuICAgICAgcHJvcGVydHkgPSBfdHJhbnNmb3JtUHJvcDtcbiAgICB9XG5cbiAgICBpZiAoc3R5bGUucmVtb3ZlUHJvcGVydHkpIHtcbiAgICAgIGZpcnN0MkNoYXJzID0gcHJvcGVydHkuc3Vic3RyKDAsIDIpO1xuXG4gICAgICBpZiAoZmlyc3QyQ2hhcnMgPT09IFwibXNcIiB8fCBwcm9wZXJ0eS5zdWJzdHIoMCwgNikgPT09IFwid2Via2l0XCIpIHtcbiAgICAgICAgLy9NaWNyb3NvZnQgYW5kIHNvbWUgV2Via2l0IGJyb3dzZXJzIGRvbid0IGNvbmZvcm0gdG8gdGhlIHN0YW5kYXJkIG9mIGNhcGl0YWxpemluZyB0aGUgZmlyc3QgcHJlZml4IGNoYXJhY3Rlciwgc28gd2UgYWRqdXN0IHNvIHRoYXQgd2hlbiB3ZSBwcmVmaXggdGhlIGNhcHMgd2l0aCBhIGRhc2gsIGl0J3MgY29ycmVjdCAob3RoZXJ3aXNlIGl0J2QgYmUgXCJtcy10cmFuc2Zvcm1cIiBpbnN0ZWFkIG9mIFwiLW1zLXRyYW5zZm9ybVwiIGZvciBJRTksIGZvciBleGFtcGxlKVxuICAgICAgICBwcm9wZXJ0eSA9IFwiLVwiICsgcHJvcGVydHk7XG4gICAgICB9XG5cbiAgICAgIHN0eWxlLnJlbW92ZVByb3BlcnR5KGZpcnN0MkNoYXJzID09PSBcIi0tXCIgPyBwcm9wZXJ0eSA6IHByb3BlcnR5LnJlcGxhY2UoX2NhcHNFeHAsIFwiLSQxXCIpLnRvTG93ZXJDYXNlKCkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvL25vdGU6IG9sZCB2ZXJzaW9ucyBvZiBJRSB1c2UgXCJyZW1vdmVBdHRyaWJ1dGUoKVwiIGluc3RlYWQgb2YgXCJyZW1vdmVQcm9wZXJ0eSgpXCJcbiAgICAgIHN0eWxlLnJlbW92ZUF0dHJpYnV0ZShwcm9wZXJ0eSk7XG4gICAgfVxuICB9XG59LFxuICAgIF9hZGROb25Ud2VlbmluZ1BUID0gZnVuY3Rpb24gX2FkZE5vblR3ZWVuaW5nUFQocGx1Z2luLCB0YXJnZXQsIHByb3BlcnR5LCBiZWdpbm5pbmcsIGVuZCwgb25seVNldEF0RW5kKSB7XG4gIHZhciBwdCA9IG5ldyBQcm9wVHdlZW4ocGx1Z2luLl9wdCwgdGFyZ2V0LCBwcm9wZXJ0eSwgMCwgMSwgb25seVNldEF0RW5kID8gX3JlbmRlck5vblR3ZWVuaW5nVmFsdWVPbmx5QXRFbmQgOiBfcmVuZGVyTm9uVHdlZW5pbmdWYWx1ZSk7XG4gIHBsdWdpbi5fcHQgPSBwdDtcbiAgcHQuYiA9IGJlZ2lubmluZztcbiAgcHQuZSA9IGVuZDtcblxuICBwbHVnaW4uX3Byb3BzLnB1c2gocHJvcGVydHkpO1xuXG4gIHJldHVybiBwdDtcbn0sXG4gICAgX25vbkNvbnZlcnRpYmxlVW5pdHMgPSB7XG4gIGRlZzogMSxcbiAgcmFkOiAxLFxuICB0dXJuOiAxXG59LFxuICAgIF9ub25TdGFuZGFyZExheW91dHMgPSB7XG4gIGdyaWQ6IDEsXG4gIGZsZXg6IDFcbn0sXG4gICAgLy90YWtlcyBhIHNpbmdsZSB2YWx1ZSBsaWtlIDIwcHggYW5kIGNvbnZlcnRzIGl0IHRvIHRoZSB1bml0IHNwZWNpZmllZCwgbGlrZSBcIiVcIiwgcmV0dXJuaW5nIG9ubHkgdGhlIG51bWVyaWMgYW1vdW50LlxuX2NvbnZlcnRUb1VuaXQgPSBmdW5jdGlvbiBfY29udmVydFRvVW5pdCh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSwgdW5pdCkge1xuICB2YXIgY3VyVmFsdWUgPSBwYXJzZUZsb2F0KHZhbHVlKSB8fCAwLFxuICAgICAgY3VyVW5pdCA9ICh2YWx1ZSArIFwiXCIpLnRyaW0oKS5zdWJzdHIoKGN1clZhbHVlICsgXCJcIikubGVuZ3RoKSB8fCBcInB4XCIsXG4gICAgICAvLyBzb21lIGJyb3dzZXJzIGxlYXZlIGV4dHJhIHdoaXRlc3BhY2UgYXQgdGhlIGJlZ2lubmluZyBvZiBDU1MgdmFyaWFibGVzLCBoZW5jZSB0aGUgbmVlZCB0byB0cmltKClcbiAgc3R5bGUgPSBfdGVtcERpdi5zdHlsZSxcbiAgICAgIGhvcml6b250YWwgPSBfaG9yaXpvbnRhbEV4cC50ZXN0KHByb3BlcnR5KSxcbiAgICAgIGlzUm9vdFNWRyA9IHRhcmdldC50YWdOYW1lLnRvTG93ZXJDYXNlKCkgPT09IFwic3ZnXCIsXG4gICAgICBtZWFzdXJlUHJvcGVydHkgPSAoaXNSb290U1ZHID8gXCJjbGllbnRcIiA6IFwib2Zmc2V0XCIpICsgKGhvcml6b250YWwgPyBcIldpZHRoXCIgOiBcIkhlaWdodFwiKSxcbiAgICAgIGFtb3VudCA9IDEwMCxcbiAgICAgIHRvUGl4ZWxzID0gdW5pdCA9PT0gXCJweFwiLFxuICAgICAgdG9QZXJjZW50ID0gdW5pdCA9PT0gXCIlXCIsXG4gICAgICBweCxcbiAgICAgIHBhcmVudCxcbiAgICAgIGNhY2hlLFxuICAgICAgaXNTVkc7XG5cbiAgaWYgKHVuaXQgPT09IGN1clVuaXQgfHwgIWN1clZhbHVlIHx8IF9ub25Db252ZXJ0aWJsZVVuaXRzW3VuaXRdIHx8IF9ub25Db252ZXJ0aWJsZVVuaXRzW2N1clVuaXRdKSB7XG4gICAgcmV0dXJuIGN1clZhbHVlO1xuICB9XG5cbiAgY3VyVW5pdCAhPT0gXCJweFwiICYmICF0b1BpeGVscyAmJiAoY3VyVmFsdWUgPSBfY29udmVydFRvVW5pdCh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSwgXCJweFwiKSk7XG4gIGlzU1ZHID0gdGFyZ2V0LmdldENUTSAmJiBfaXNTVkcodGFyZ2V0KTtcblxuICBpZiAoKHRvUGVyY2VudCB8fCBjdXJVbml0ID09PSBcIiVcIikgJiYgKF90cmFuc2Zvcm1Qcm9wc1twcm9wZXJ0eV0gfHwgfnByb3BlcnR5LmluZGV4T2YoXCJhZGl1c1wiKSkpIHtcbiAgICBweCA9IGlzU1ZHID8gdGFyZ2V0LmdldEJCb3goKVtob3Jpem9udGFsID8gXCJ3aWR0aFwiIDogXCJoZWlnaHRcIl0gOiB0YXJnZXRbbWVhc3VyZVByb3BlcnR5XTtcbiAgICByZXR1cm4gX3JvdW5kKHRvUGVyY2VudCA/IGN1clZhbHVlIC8gcHggKiBhbW91bnQgOiBjdXJWYWx1ZSAvIDEwMCAqIHB4KTtcbiAgfVxuXG4gIHN0eWxlW2hvcml6b250YWwgPyBcIndpZHRoXCIgOiBcImhlaWdodFwiXSA9IGFtb3VudCArICh0b1BpeGVscyA/IGN1clVuaXQgOiB1bml0KTtcbiAgcGFyZW50ID0gdW5pdCAhPT0gXCJyZW1cIiAmJiB+cHJvcGVydHkuaW5kZXhPZihcImFkaXVzXCIpIHx8IHVuaXQgPT09IFwiZW1cIiAmJiB0YXJnZXQuYXBwZW5kQ2hpbGQgJiYgIWlzUm9vdFNWRyA/IHRhcmdldCA6IHRhcmdldC5wYXJlbnROb2RlO1xuXG4gIGlmIChpc1NWRykge1xuICAgIHBhcmVudCA9ICh0YXJnZXQub3duZXJTVkdFbGVtZW50IHx8IHt9KS5wYXJlbnROb2RlO1xuICB9XG5cbiAgaWYgKCFwYXJlbnQgfHwgcGFyZW50ID09PSBfZG9jIHx8ICFwYXJlbnQuYXBwZW5kQ2hpbGQpIHtcbiAgICBwYXJlbnQgPSBfZG9jLmJvZHk7XG4gIH1cblxuICBjYWNoZSA9IHBhcmVudC5fZ3NhcDtcblxuICBpZiAoY2FjaGUgJiYgdG9QZXJjZW50ICYmIGNhY2hlLndpZHRoICYmIGhvcml6b250YWwgJiYgY2FjaGUudGltZSA9PT0gX3RpY2tlci50aW1lICYmICFjYWNoZS51bmNhY2hlKSB7XG4gICAgcmV0dXJuIF9yb3VuZChjdXJWYWx1ZSAvIGNhY2hlLndpZHRoICogYW1vdW50KTtcbiAgfSBlbHNlIHtcbiAgICBpZiAodG9QZXJjZW50ICYmIChwcm9wZXJ0eSA9PT0gXCJoZWlnaHRcIiB8fCBwcm9wZXJ0eSA9PT0gXCJ3aWR0aFwiKSkge1xuICAgICAgLy8gaWYgd2UncmUgZGVhbGluZyB3aXRoIHdpZHRoL2hlaWdodCB0aGF0J3MgaW5zaWRlIGEgY29udGFpbmVyIHdpdGggcGFkZGluZyBhbmQvb3IgaXQncyBhIGZsZXhib3gvZ3JpZCBjb250YWluZXIsIHdlIG11c3QgYXBwbHkgaXQgdG8gdGhlIHRhcmdldCBpdHNlbGYgcmF0aGVyIHRoYW4gdGhlIF90ZW1wRGl2IGluIG9yZGVyIHRvIGVuc3VyZSBjb21wbGV0ZSBhY2N1cmFjeSwgZmFjdG9yaW5nIGluIHRoZSBwYXJlbnQncyBwYWRkaW5nLlxuICAgICAgdmFyIHYgPSB0YXJnZXQuc3R5bGVbcHJvcGVydHldO1xuICAgICAgdGFyZ2V0LnN0eWxlW3Byb3BlcnR5XSA9IGFtb3VudCArIHVuaXQ7XG4gICAgICBweCA9IHRhcmdldFttZWFzdXJlUHJvcGVydHldO1xuICAgICAgdiA/IHRhcmdldC5zdHlsZVtwcm9wZXJ0eV0gPSB2IDogX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgcHJvcGVydHkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAodG9QZXJjZW50IHx8IGN1clVuaXQgPT09IFwiJVwiKSAmJiAhX25vblN0YW5kYXJkTGF5b3V0c1tfZ2V0Q29tcHV0ZWRQcm9wZXJ0eShwYXJlbnQsIFwiZGlzcGxheVwiKV0gJiYgKHN0eWxlLnBvc2l0aW9uID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBcInBvc2l0aW9uXCIpKTtcbiAgICAgIHBhcmVudCA9PT0gdGFyZ2V0ICYmIChzdHlsZS5wb3NpdGlvbiA9IFwic3RhdGljXCIpOyAvLyBsaWtlIGZvciBib3JkZXJSYWRpdXMsIGlmIGl0J3MgYSAlIHdlIG11c3QgaGF2ZSBpdCByZWxhdGl2ZSB0byB0aGUgdGFyZ2V0IGl0c2VsZiBidXQgdGhhdCBtYXkgbm90IGhhdmUgcG9zaXRpb246IHJlbGF0aXZlIG9yIHBvc2l0aW9uOiBhYnNvbHV0ZSBpbiB3aGljaCBjYXNlIGl0J2QgZ28gdXAgdGhlIGNoYWluIHVudGlsIGl0IGZpbmRzIGl0cyBvZmZzZXRQYXJlbnQgKGJhZCkuIHBvc2l0aW9uOiBzdGF0aWMgcHJvdGVjdHMgYWdhaW5zdCB0aGF0LlxuXG4gICAgICBwYXJlbnQuYXBwZW5kQ2hpbGQoX3RlbXBEaXYpO1xuICAgICAgcHggPSBfdGVtcERpdlttZWFzdXJlUHJvcGVydHldO1xuICAgICAgcGFyZW50LnJlbW92ZUNoaWxkKF90ZW1wRGl2KTtcbiAgICAgIHN0eWxlLnBvc2l0aW9uID0gXCJhYnNvbHV0ZVwiO1xuICAgIH1cblxuICAgIGlmIChob3Jpem9udGFsICYmIHRvUGVyY2VudCkge1xuICAgICAgY2FjaGUgPSBfZ2V0Q2FjaGUocGFyZW50KTtcbiAgICAgIGNhY2hlLnRpbWUgPSBfdGlja2VyLnRpbWU7XG4gICAgICBjYWNoZS53aWR0aCA9IHBhcmVudFttZWFzdXJlUHJvcGVydHldO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBfcm91bmQodG9QaXhlbHMgPyBweCAqIGN1clZhbHVlIC8gYW1vdW50IDogcHggJiYgY3VyVmFsdWUgPyBhbW91bnQgLyBweCAqIGN1clZhbHVlIDogMCk7XG59LFxuICAgIF9nZXQgPSBmdW5jdGlvbiBfZ2V0KHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpIHtcbiAgdmFyIHZhbHVlO1xuICBfcGx1Z2luSW5pdHRlZCB8fCBfaW5pdENvcmUoKTtcblxuICBpZiAocHJvcGVydHkgaW4gX3Byb3BlcnR5QWxpYXNlcyAmJiBwcm9wZXJ0eSAhPT0gXCJ0cmFuc2Zvcm1cIikge1xuICAgIHByb3BlcnR5ID0gX3Byb3BlcnR5QWxpYXNlc1twcm9wZXJ0eV07XG5cbiAgICBpZiAofnByb3BlcnR5LmluZGV4T2YoXCIsXCIpKSB7XG4gICAgICBwcm9wZXJ0eSA9IHByb3BlcnR5LnNwbGl0KFwiLFwiKVswXTtcbiAgICB9XG4gIH1cblxuICBpZiAoX3RyYW5zZm9ybVByb3BzW3Byb3BlcnR5XSAmJiBwcm9wZXJ0eSAhPT0gXCJ0cmFuc2Zvcm1cIikge1xuICAgIHZhbHVlID0gX3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgdW5jYWNoZSk7XG4gICAgdmFsdWUgPSBwcm9wZXJ0eSAhPT0gXCJ0cmFuc2Zvcm1PcmlnaW5cIiA/IHZhbHVlW3Byb3BlcnR5XSA6IHZhbHVlLnN2ZyA/IHZhbHVlLm9yaWdpbiA6IF9maXJzdFR3b09ubHkoX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtT3JpZ2luUHJvcCkpICsgXCIgXCIgKyB2YWx1ZS56T3JpZ2luICsgXCJweFwiO1xuICB9IGVsc2Uge1xuICAgIHZhbHVlID0gdGFyZ2V0LnN0eWxlW3Byb3BlcnR5XTtcblxuICAgIGlmICghdmFsdWUgfHwgdmFsdWUgPT09IFwiYXV0b1wiIHx8IHVuY2FjaGUgfHwgfih2YWx1ZSArIFwiXCIpLmluZGV4T2YoXCJjYWxjKFwiKSkge1xuICAgICAgdmFsdWUgPSBfc3BlY2lhbFByb3BzW3Byb3BlcnR5XSAmJiBfc3BlY2lhbFByb3BzW3Byb3BlcnR5XSh0YXJnZXQsIHByb3BlcnR5LCB1bml0KSB8fCBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIHByb3BlcnR5KSB8fCBfZ2V0UHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSkgfHwgKHByb3BlcnR5ID09PSBcIm9wYWNpdHlcIiA/IDEgOiAwKTsgLy8gbm90ZTogc29tZSBicm93c2VycywgbGlrZSBGaXJlZm94LCBkb24ndCByZXBvcnQgYm9yZGVyUmFkaXVzIGNvcnJlY3RseSEgSW5zdGVhZCwgaXQgb25seSByZXBvcnRzIGV2ZXJ5IGNvcm5lciBsaWtlICBib3JkZXJUb3BMZWZ0UmFkaXVzXG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHVuaXQgJiYgIX4odmFsdWUgKyBcIlwiKS50cmltKCkuaW5kZXhPZihcIiBcIikgPyBfY29udmVydFRvVW5pdCh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSwgdW5pdCkgKyB1bml0IDogdmFsdWU7XG59LFxuICAgIF90d2VlbkNvbXBsZXhDU1NTdHJpbmcgPSBmdW5jdGlvbiBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nKHRhcmdldCwgcHJvcCwgc3RhcnQsIGVuZCkge1xuICAvLyBub3RlOiB3ZSBjYWxsIF90d2VlbkNvbXBsZXhDU1NTdHJpbmcuY2FsbChwbHVnaW5JbnN0YW5jZS4uLikgdG8gZW5zdXJlIHRoYXQgaXQncyBzY29wZWQgcHJvcGVybHkuIFdlIG1heSBjYWxsIGl0IGZyb20gd2l0aGluIGEgcGx1Z2luIHRvbywgdGh1cyBcInRoaXNcIiB3b3VsZCByZWZlciB0byB0aGUgcGx1Z2luLlxuICBpZiAoIXN0YXJ0IHx8IHN0YXJ0ID09PSBcIm5vbmVcIikge1xuICAgIC8vIHNvbWUgYnJvd3NlcnMgbGlrZSBTYWZhcmkgYWN0dWFsbHkgUFJFRkVSIHRoZSBwcmVmaXhlZCBwcm9wZXJ0eSBhbmQgbWlzLXJlcG9ydCB0aGUgdW5wcmVmaXhlZCB2YWx1ZSBsaWtlIGNsaXBQYXRoIChCVUcpLiBJbiBvdGhlciB3b3JkcywgZXZlbiB0aG91Z2ggY2xpcFBhdGggZXhpc3RzIGluIHRoZSBzdHlsZSAoXCJjbGlwUGF0aFwiIGluIHRhcmdldC5zdHlsZSkgYW5kIGl0J3Mgc2V0IGluIHRoZSBDU1MgcHJvcGVybHkgKGFsb25nIHdpdGggLXdlYmtpdC1jbGlwLXBhdGgpLCBTYWZhcmkgcmVwb3J0cyBjbGlwUGF0aCBhcyBcIm5vbmVcIiB3aGVyZWFzIFdlYmtpdENsaXBQYXRoIHJlcG9ydHMgYWNjdXJhdGVseSBsaWtlIFwiZWxsaXBzZSgxMDAlIDAlIGF0IDUwJSAwJSlcIiwgc28gaW4gdGhpcyBjYXNlIHdlIG11c3QgU1dJVENIIHRvIHVzaW5nIHRoZSBwcmVmaXhlZCBwcm9wZXJ0eSBpbnN0ZWFkLiBTZWUgaHR0cHM6Ly9nc2FwLmNvbS9mb3J1bXMvdG9waWMvMTgzMTAtY2xpcHBhdGgtZG9lc250LXdvcmstb24taW9zL1xuICAgIHZhciBwID0gX2NoZWNrUHJvcFByZWZpeChwcm9wLCB0YXJnZXQsIDEpLFxuICAgICAgICBzID0gcCAmJiBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIHAsIDEpO1xuXG4gICAgaWYgKHMgJiYgcyAhPT0gc3RhcnQpIHtcbiAgICAgIHByb3AgPSBwO1xuICAgICAgc3RhcnQgPSBzO1xuICAgIH0gZWxzZSBpZiAocHJvcCA9PT0gXCJib3JkZXJDb2xvclwiKSB7XG4gICAgICBzdGFydCA9IF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgXCJib3JkZXJUb3BDb2xvclwiKTsgLy8gRmlyZWZveCBidWc6IGFsd2F5cyByZXBvcnRzIFwiYm9yZGVyQ29sb3JcIiBhcyBcIlwiLCBzbyB3ZSBtdXN0IGZhbGwgYmFjayB0byBib3JkZXJUb3BDb2xvci4gU2VlIGh0dHBzOi8vZ3NhcC5jb20vZm9ydW1zL3RvcGljLzI0NTgzLWhvdy10by1yZXR1cm4tY29sb3JzLXRoYXQtaS1oYWQtYWZ0ZXItcmV2ZXJzZS9cbiAgICB9XG4gIH1cblxuICB2YXIgcHQgPSBuZXcgUHJvcFR3ZWVuKHRoaXMuX3B0LCB0YXJnZXQuc3R5bGUsIHByb3AsIDAsIDEsIF9yZW5kZXJDb21wbGV4U3RyaW5nKSxcbiAgICAgIGluZGV4ID0gMCxcbiAgICAgIG1hdGNoSW5kZXggPSAwLFxuICAgICAgYSxcbiAgICAgIHJlc3VsdCxcbiAgICAgIHN0YXJ0VmFsdWVzLFxuICAgICAgc3RhcnROdW0sXG4gICAgICBjb2xvcixcbiAgICAgIHN0YXJ0VmFsdWUsXG4gICAgICBlbmRWYWx1ZSxcbiAgICAgIGVuZE51bSxcbiAgICAgIGNodW5rLFxuICAgICAgZW5kVW5pdCxcbiAgICAgIHN0YXJ0VW5pdCxcbiAgICAgIGVuZFZhbHVlcztcbiAgcHQuYiA9IHN0YXJ0O1xuICBwdC5lID0gZW5kO1xuICBzdGFydCArPSBcIlwiOyAvLyBlbnN1cmUgdmFsdWVzIGFyZSBzdHJpbmdzXG5cbiAgZW5kICs9IFwiXCI7XG5cbiAgaWYgKGVuZC5zdWJzdHJpbmcoMCwgNikgPT09IFwidmFyKC0tXCIpIHtcbiAgICBlbmQgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIGVuZC5zdWJzdHJpbmcoNCwgZW5kLmluZGV4T2YoXCIpXCIpKSk7XG4gIH1cblxuICBpZiAoZW5kID09PSBcImF1dG9cIikge1xuICAgIHN0YXJ0VmFsdWUgPSB0YXJnZXQuc3R5bGVbcHJvcF07XG4gICAgdGFyZ2V0LnN0eWxlW3Byb3BdID0gZW5kO1xuICAgIGVuZCA9IF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgcHJvcCkgfHwgZW5kO1xuICAgIHN0YXJ0VmFsdWUgPyB0YXJnZXQuc3R5bGVbcHJvcF0gPSBzdGFydFZhbHVlIDogX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgcHJvcCk7XG4gIH1cblxuICBhID0gW3N0YXJ0LCBlbmRdO1xuXG4gIF9jb2xvclN0cmluZ0ZpbHRlcihhKTsgLy8gcGFzcyBhbiBhcnJheSB3aXRoIHRoZSBzdGFydGluZyBhbmQgZW5kaW5nIHZhbHVlcyBhbmQgbGV0IHRoZSBmaWx0ZXIgZG8gd2hhdGV2ZXIgaXQgbmVlZHMgdG8gdGhlIHZhbHVlcy4gSWYgY29sb3JzIGFyZSBmb3VuZCwgaXQgcmV0dXJucyB0cnVlIGFuZCB0aGVuIHdlIG11c3QgbWF0Y2ggd2hlcmUgdGhlIGNvbG9yIHNob3dzIHVwIG9yZGVyLXdpc2UgYmVjYXVzZSBmb3IgdGhpbmdzIGxpa2UgYm94U2hhZG93LCBzb21ldGltZXMgdGhlIGJyb3dzZXIgcHJvdmlkZXMgdGhlIGNvbXB1dGVkIHZhbHVlcyB3aXRoIHRoZSBjb2xvciBGSVJTVCwgYnV0IHRoZSB1c2VyIHByb3ZpZGVzIGl0IHdpdGggdGhlIGNvbG9yIExBU1QsIHNvIGZsaXAgdGhlbSBpZiBuZWNlc3NhcnkuIFNhbWUgZm9yIGRyb3Atc2hhZG93KCkuXG5cblxuICBzdGFydCA9IGFbMF07XG4gIGVuZCA9IGFbMV07XG4gIHN0YXJ0VmFsdWVzID0gc3RhcnQubWF0Y2goX251bVdpdGhVbml0RXhwKSB8fCBbXTtcbiAgZW5kVmFsdWVzID0gZW5kLm1hdGNoKF9udW1XaXRoVW5pdEV4cCkgfHwgW107XG5cbiAgaWYgKGVuZFZhbHVlcy5sZW5ndGgpIHtcbiAgICB3aGlsZSAocmVzdWx0ID0gX251bVdpdGhVbml0RXhwLmV4ZWMoZW5kKSkge1xuICAgICAgZW5kVmFsdWUgPSByZXN1bHRbMF07XG4gICAgICBjaHVuayA9IGVuZC5zdWJzdHJpbmcoaW5kZXgsIHJlc3VsdC5pbmRleCk7XG5cbiAgICAgIGlmIChjb2xvcikge1xuICAgICAgICBjb2xvciA9IChjb2xvciArIDEpICUgNTtcbiAgICAgIH0gZWxzZSBpZiAoY2h1bmsuc3Vic3RyKC01KSA9PT0gXCJyZ2JhKFwiIHx8IGNodW5rLnN1YnN0cigtNSkgPT09IFwiaHNsYShcIikge1xuICAgICAgICBjb2xvciA9IDE7XG4gICAgICB9XG5cbiAgICAgIGlmIChlbmRWYWx1ZSAhPT0gKHN0YXJ0VmFsdWUgPSBzdGFydFZhbHVlc1ttYXRjaEluZGV4KytdIHx8IFwiXCIpKSB7XG4gICAgICAgIHN0YXJ0TnVtID0gcGFyc2VGbG9hdChzdGFydFZhbHVlKSB8fCAwO1xuICAgICAgICBzdGFydFVuaXQgPSBzdGFydFZhbHVlLnN1YnN0cigoc3RhcnROdW0gKyBcIlwiKS5sZW5ndGgpO1xuICAgICAgICBlbmRWYWx1ZS5jaGFyQXQoMSkgPT09IFwiPVwiICYmIChlbmRWYWx1ZSA9IF9wYXJzZVJlbGF0aXZlKHN0YXJ0TnVtLCBlbmRWYWx1ZSkgKyBzdGFydFVuaXQpO1xuICAgICAgICBlbmROdW0gPSBwYXJzZUZsb2F0KGVuZFZhbHVlKTtcbiAgICAgICAgZW5kVW5pdCA9IGVuZFZhbHVlLnN1YnN0cigoZW5kTnVtICsgXCJcIikubGVuZ3RoKTtcbiAgICAgICAgaW5kZXggPSBfbnVtV2l0aFVuaXRFeHAubGFzdEluZGV4IC0gZW5kVW5pdC5sZW5ndGg7XG5cbiAgICAgICAgaWYgKCFlbmRVbml0KSB7XG4gICAgICAgICAgLy9pZiBzb21ldGhpbmcgbGlrZSBcInBlcnNwZWN0aXZlOjMwMFwiIGlzIHBhc3NlZCBpbiBhbmQgd2UgbXVzdCBhZGQgYSB1bml0IHRvIHRoZSBlbmRcbiAgICAgICAgICBlbmRVbml0ID0gZW5kVW5pdCB8fCBfY29uZmlnLnVuaXRzW3Byb3BdIHx8IHN0YXJ0VW5pdDtcblxuICAgICAgICAgIGlmIChpbmRleCA9PT0gZW5kLmxlbmd0aCkge1xuICAgICAgICAgICAgZW5kICs9IGVuZFVuaXQ7XG4gICAgICAgICAgICBwdC5lICs9IGVuZFVuaXQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCkge1xuICAgICAgICAgIHN0YXJ0TnVtID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wLCBzdGFydFZhbHVlLCBlbmRVbml0KSB8fCAwO1xuICAgICAgICB9IC8vIHRoZXNlIG5lc3RlZCBQcm9wVHdlZW5zIGFyZSBoYW5kbGVkIGluIGEgc3BlY2lhbCB3YXkgLSB3ZSdsbCBuZXZlciBhY3R1YWxseSBjYWxsIGEgcmVuZGVyIG9yIHNldHRlciBtZXRob2Qgb24gdGhlbS4gV2UnbGwganVzdCBsb29wIHRocm91Z2ggdGhlbSBpbiB0aGUgcGFyZW50IGNvbXBsZXggc3RyaW5nIFByb3BUd2VlbidzIHJlbmRlciBtZXRob2QuXG5cblxuICAgICAgICBwdC5fcHQgPSB7XG4gICAgICAgICAgX25leHQ6IHB0Ll9wdCxcbiAgICAgICAgICBwOiBjaHVuayB8fCBtYXRjaEluZGV4ID09PSAxID8gY2h1bmsgOiBcIixcIixcbiAgICAgICAgICAvL25vdGU6IFNWRyBzcGVjIGFsbG93cyBvbWlzc2lvbiBvZiBjb21tYS9zcGFjZSB3aGVuIGEgbmVnYXRpdmUgc2lnbiBpcyB3ZWRnZWQgYmV0d2VlbiB0d28gbnVtYmVycywgbGlrZSAyLjUtNS4zIGluc3RlYWQgb2YgMi41LC01LjMgYnV0IHdoZW4gdHdlZW5pbmcsIHRoZSBuZWdhdGl2ZSB2YWx1ZSBtYXkgc3dpdGNoIHRvIHBvc2l0aXZlLCBzbyB3ZSBpbnNlcnQgdGhlIGNvbW1hIGp1c3QgaW4gY2FzZS5cbiAgICAgICAgICBzOiBzdGFydE51bSxcbiAgICAgICAgICBjOiBlbmROdW0gLSBzdGFydE51bSxcbiAgICAgICAgICBtOiBjb2xvciAmJiBjb2xvciA8IDQgfHwgcHJvcCA9PT0gXCJ6SW5kZXhcIiA/IE1hdGgucm91bmQgOiAwXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgcHQuYyA9IGluZGV4IDwgZW5kLmxlbmd0aCA/IGVuZC5zdWJzdHJpbmcoaW5kZXgsIGVuZC5sZW5ndGgpIDogXCJcIjsgLy93ZSB1c2UgdGhlIFwiY1wiIG9mIHRoZSBQcm9wVHdlZW4gdG8gc3RvcmUgdGhlIGZpbmFsIHBhcnQgb2YgdGhlIHN0cmluZyAoYWZ0ZXIgdGhlIGxhc3QgbnVtYmVyKVxuICB9IGVsc2Uge1xuICAgIHB0LnIgPSBwcm9wID09PSBcImRpc3BsYXlcIiAmJiBlbmQgPT09IFwibm9uZVwiID8gX3JlbmRlck5vblR3ZWVuaW5nVmFsdWVPbmx5QXRFbmQgOiBfcmVuZGVyTm9uVHdlZW5pbmdWYWx1ZTtcbiAgfVxuXG4gIF9yZWxFeHAudGVzdChlbmQpICYmIChwdC5lID0gMCk7IC8vaWYgdGhlIGVuZCBzdHJpbmcgY29udGFpbnMgcmVsYXRpdmUgdmFsdWVzIG9yIGR5bmFtaWMgcmFuZG9tKC4uLikgdmFsdWVzLCBkZWxldGUgdGhlIGVuZCBpdCBzbyB0aGF0IG9uIHRoZSBmaW5hbCByZW5kZXIgd2UgZG9uJ3QgYWN0dWFsbHkgc2V0IGl0IHRvIHRoZSBzdHJpbmcgd2l0aCArPSBvciAtPSBjaGFyYWN0ZXJzIChmb3JjZXMgaXQgdG8gdXNlIHRoZSBjYWxjdWxhdGVkIHZhbHVlKS5cblxuICB0aGlzLl9wdCA9IHB0OyAvL3N0YXJ0IHRoZSBsaW5rZWQgbGlzdCB3aXRoIHRoaXMgbmV3IFByb3BUd2Vlbi4gUmVtZW1iZXIsIHdlIGNhbGwgX3R3ZWVuQ29tcGxleENTU1N0cmluZy5jYWxsKHBsdWdpbkluc3RhbmNlLi4uKSB0byBlbnN1cmUgdGhhdCBpdCdzIHNjb3BlZCBwcm9wZXJseS4gV2UgbWF5IGNhbGwgaXQgZnJvbSB3aXRoaW4gYW5vdGhlciBwbHVnaW4gdG9vLCB0aHVzIFwidGhpc1wiIHdvdWxkIHJlZmVyIHRvIHRoZSBwbHVnaW4uXG5cbiAgcmV0dXJuIHB0O1xufSxcbiAgICBfa2V5d29yZFRvUGVyY2VudCA9IHtcbiAgdG9wOiBcIjAlXCIsXG4gIGJvdHRvbTogXCIxMDAlXCIsXG4gIGxlZnQ6IFwiMCVcIixcbiAgcmlnaHQ6IFwiMTAwJVwiLFxuICBjZW50ZXI6IFwiNTAlXCJcbn0sXG4gICAgX2NvbnZlcnRLZXl3b3Jkc1RvUGVyY2VudGFnZXMgPSBmdW5jdGlvbiBfY29udmVydEtleXdvcmRzVG9QZXJjZW50YWdlcyh2YWx1ZSkge1xuICB2YXIgc3BsaXQgPSB2YWx1ZS5zcGxpdChcIiBcIiksXG4gICAgICB4ID0gc3BsaXRbMF0sXG4gICAgICB5ID0gc3BsaXRbMV0gfHwgXCI1MCVcIjtcblxuICBpZiAoeCA9PT0gXCJ0b3BcIiB8fCB4ID09PSBcImJvdHRvbVwiIHx8IHkgPT09IFwibGVmdFwiIHx8IHkgPT09IFwicmlnaHRcIikge1xuICAgIC8vdGhlIHVzZXIgcHJvdmlkZWQgdGhlbSBpbiB0aGUgd3Jvbmcgb3JkZXIsIHNvIGZsaXAgdGhlbVxuICAgIHZhbHVlID0geDtcbiAgICB4ID0geTtcbiAgICB5ID0gdmFsdWU7XG4gIH1cblxuICBzcGxpdFswXSA9IF9rZXl3b3JkVG9QZXJjZW50W3hdIHx8IHg7XG4gIHNwbGl0WzFdID0gX2tleXdvcmRUb1BlcmNlbnRbeV0gfHwgeTtcbiAgcmV0dXJuIHNwbGl0LmpvaW4oXCIgXCIpO1xufSxcbiAgICBfcmVuZGVyQ2xlYXJQcm9wcyA9IGZ1bmN0aW9uIF9yZW5kZXJDbGVhclByb3BzKHJhdGlvLCBkYXRhKSB7XG4gIGlmIChkYXRhLnR3ZWVuICYmIGRhdGEudHdlZW4uX3RpbWUgPT09IGRhdGEudHdlZW4uX2R1cikge1xuICAgIHZhciB0YXJnZXQgPSBkYXRhLnQsXG4gICAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgICBwcm9wcyA9IGRhdGEudSxcbiAgICAgICAgY2FjaGUgPSB0YXJnZXQuX2dzYXAsXG4gICAgICAgIHByb3AsXG4gICAgICAgIGNsZWFyVHJhbnNmb3JtcyxcbiAgICAgICAgaTtcblxuICAgIGlmIChwcm9wcyA9PT0gXCJhbGxcIiB8fCBwcm9wcyA9PT0gdHJ1ZSkge1xuICAgICAgc3R5bGUuY3NzVGV4dCA9IFwiXCI7XG4gICAgICBjbGVhclRyYW5zZm9ybXMgPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICBwcm9wcyA9IHByb3BzLnNwbGl0KFwiLFwiKTtcbiAgICAgIGkgPSBwcm9wcy5sZW5ndGg7XG5cbiAgICAgIHdoaWxlICgtLWkgPiAtMSkge1xuICAgICAgICBwcm9wID0gcHJvcHNbaV07XG5cbiAgICAgICAgaWYgKF90cmFuc2Zvcm1Qcm9wc1twcm9wXSkge1xuICAgICAgICAgIGNsZWFyVHJhbnNmb3JtcyA9IDE7XG4gICAgICAgICAgcHJvcCA9IHByb3AgPT09IFwidHJhbnNmb3JtT3JpZ2luXCIgPyBfdHJhbnNmb3JtT3JpZ2luUHJvcCA6IF90cmFuc2Zvcm1Qcm9wO1xuICAgICAgICB9XG5cbiAgICAgICAgX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgcHJvcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGNsZWFyVHJhbnNmb3Jtcykge1xuICAgICAgX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgX3RyYW5zZm9ybVByb3ApO1xuXG4gICAgICBpZiAoY2FjaGUpIHtcbiAgICAgICAgY2FjaGUuc3ZnICYmIHRhcmdldC5yZW1vdmVBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIik7XG4gICAgICAgIHN0eWxlLnNjYWxlID0gc3R5bGUucm90YXRlID0gc3R5bGUudHJhbnNsYXRlID0gXCJub25lXCI7XG5cbiAgICAgICAgX3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgMSk7IC8vIGZvcmNlIGFsbCB0aGUgY2FjaGVkIHZhbHVlcyBiYWNrIHRvIFwibm9ybWFsXCIvaWRlbnRpdHksIG90aGVyd2lzZSBpZiB0aGVyZSdzIGFub3RoZXIgdHdlZW4gdGhhdCdzIGFscmVhZHkgc2V0IHRvIHJlbmRlciB0cmFuc2Zvcm1zIG9uIHRoaXMgZWxlbWVudCwgaXQgY291bGQgZGlzcGxheSB0aGUgd3JvbmcgdmFsdWVzLlxuXG5cbiAgICAgICAgY2FjaGUudW5jYWNoZSA9IDE7XG5cbiAgICAgICAgX3JlbW92ZUluZGVwZW5kZW50VHJhbnNmb3JtcyhzdHlsZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59LFxuICAgIC8vIG5vdGU6IHNwZWNpYWxQcm9wcyBzaG91bGQgcmV0dXJuIDEgaWYgKGFuZCBvbmx5IGlmKSB0aGV5IGhhdmUgYSBub24temVybyBwcmlvcml0eS4gSXQgaW5kaWNhdGVzIHdlIG5lZWQgdG8gc29ydCB0aGUgbGlua2VkIGxpc3QuXG5fc3BlY2lhbFByb3BzID0ge1xuICBjbGVhclByb3BzOiBmdW5jdGlvbiBjbGVhclByb3BzKHBsdWdpbiwgdGFyZ2V0LCBwcm9wZXJ0eSwgZW5kVmFsdWUsIHR3ZWVuKSB7XG4gICAgaWYgKHR3ZWVuLmRhdGEgIT09IFwiaXNGcm9tU3RhcnRcIikge1xuICAgICAgdmFyIHB0ID0gcGx1Z2luLl9wdCA9IG5ldyBQcm9wVHdlZW4ocGx1Z2luLl9wdCwgdGFyZ2V0LCBwcm9wZXJ0eSwgMCwgMCwgX3JlbmRlckNsZWFyUHJvcHMpO1xuICAgICAgcHQudSA9IGVuZFZhbHVlO1xuICAgICAgcHQucHIgPSAtMTA7XG4gICAgICBwdC50d2VlbiA9IHR3ZWVuO1xuXG4gICAgICBwbHVnaW4uX3Byb3BzLnB1c2gocHJvcGVydHkpO1xuXG4gICAgICByZXR1cm4gMTtcbiAgICB9XG4gIH1cbiAgLyogY2xhc3NOYW1lIGZlYXR1cmUgKGFib3V0IDAuNGtiIGd6aXBwZWQpLlxuICAsIGNsYXNzTmFtZShwbHVnaW4sIHRhcmdldCwgcHJvcGVydHksIGVuZFZhbHVlLCB0d2Vlbikge1xuICBcdGxldCBfcmVuZGVyQ2xhc3NOYW1lID0gKHJhdGlvLCBkYXRhKSA9PiB7XG4gIFx0XHRcdGRhdGEuY3NzLnJlbmRlcihyYXRpbywgZGF0YS5jc3MpO1xuICBcdFx0XHRpZiAoIXJhdGlvIHx8IHJhdGlvID09PSAxKSB7XG4gIFx0XHRcdFx0bGV0IGlubGluZSA9IGRhdGEucm12LFxuICBcdFx0XHRcdFx0dGFyZ2V0ID0gZGF0YS50LFxuICBcdFx0XHRcdFx0cDtcbiAgXHRcdFx0XHR0YXJnZXQuc2V0QXR0cmlidXRlKFwiY2xhc3NcIiwgcmF0aW8gPyBkYXRhLmUgOiBkYXRhLmIpO1xuICBcdFx0XHRcdGZvciAocCBpbiBpbmxpbmUpIHtcbiAgXHRcdFx0XHRcdF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHApO1xuICBcdFx0XHRcdH1cbiAgXHRcdFx0fVxuICBcdFx0fSxcbiAgXHRcdF9nZXRBbGxTdHlsZXMgPSAodGFyZ2V0KSA9PiB7XG4gIFx0XHRcdGxldCBzdHlsZXMgPSB7fSxcbiAgXHRcdFx0XHRjb21wdXRlZCA9IGdldENvbXB1dGVkU3R5bGUodGFyZ2V0KSxcbiAgXHRcdFx0XHRwO1xuICBcdFx0XHRmb3IgKHAgaW4gY29tcHV0ZWQpIHtcbiAgXHRcdFx0XHRpZiAoaXNOYU4ocCkgJiYgcCAhPT0gXCJjc3NUZXh0XCIgJiYgcCAhPT0gXCJsZW5ndGhcIikge1xuICBcdFx0XHRcdFx0c3R5bGVzW3BdID0gY29tcHV0ZWRbcF07XG4gIFx0XHRcdFx0fVxuICBcdFx0XHR9XG4gIFx0XHRcdF9zZXREZWZhdWx0cyhzdHlsZXMsIF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIDEpKTtcbiAgXHRcdFx0cmV0dXJuIHN0eWxlcztcbiAgXHRcdH0sXG4gIFx0XHRzdGFydENsYXNzTGlzdCA9IHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJjbGFzc1wiKSxcbiAgXHRcdHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICBcdFx0Y3NzVGV4dCA9IHN0eWxlLmNzc1RleHQsXG4gIFx0XHRjYWNoZSA9IHRhcmdldC5fZ3NhcCxcbiAgXHRcdGNsYXNzUFQgPSBjYWNoZS5jbGFzc1BULFxuICBcdFx0aW5saW5lVG9SZW1vdmVBdEVuZCA9IHt9LFxuICBcdFx0ZGF0YSA9IHt0OnRhcmdldCwgcGx1Z2luOnBsdWdpbiwgcm12OmlubGluZVRvUmVtb3ZlQXRFbmQsIGI6c3RhcnRDbGFzc0xpc3QsIGU6KGVuZFZhbHVlLmNoYXJBdCgxKSAhPT0gXCI9XCIpID8gZW5kVmFsdWUgOiBzdGFydENsYXNzTGlzdC5yZXBsYWNlKG5ldyBSZWdFeHAoXCIoPzpcXFxcc3xeKVwiICsgZW5kVmFsdWUuc3Vic3RyKDIpICsgXCIoPyFbXFxcXHctXSlcIiksIFwiXCIpICsgKChlbmRWYWx1ZS5jaGFyQXQoMCkgPT09IFwiK1wiKSA/IFwiIFwiICsgZW5kVmFsdWUuc3Vic3RyKDIpIDogXCJcIil9LFxuICBcdFx0Y2hhbmdpbmdWYXJzID0ge30sXG4gIFx0XHRzdGFydFZhcnMgPSBfZ2V0QWxsU3R5bGVzKHRhcmdldCksXG4gIFx0XHR0cmFuc2Zvcm1SZWxhdGVkID0gLyh0cmFuc2Zvcm18cGVyc3BlY3RpdmUpL2ksXG4gIFx0XHRlbmRWYXJzLCBwO1xuICBcdGlmIChjbGFzc1BUKSB7XG4gIFx0XHRjbGFzc1BULnIoMSwgY2xhc3NQVC5kKTtcbiAgXHRcdF9yZW1vdmVMaW5rZWRMaXN0SXRlbShjbGFzc1BULmQucGx1Z2luLCBjbGFzc1BULCBcIl9wdFwiKTtcbiAgXHR9XG4gIFx0dGFyZ2V0LnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIGRhdGEuZSk7XG4gIFx0ZW5kVmFycyA9IF9nZXRBbGxTdHlsZXModGFyZ2V0LCB0cnVlKTtcbiAgXHR0YXJnZXQuc2V0QXR0cmlidXRlKFwiY2xhc3NcIiwgc3RhcnRDbGFzc0xpc3QpO1xuICBcdGZvciAocCBpbiBlbmRWYXJzKSB7XG4gIFx0XHRpZiAoZW5kVmFyc1twXSAhPT0gc3RhcnRWYXJzW3BdICYmICF0cmFuc2Zvcm1SZWxhdGVkLnRlc3QocCkpIHtcbiAgXHRcdFx0Y2hhbmdpbmdWYXJzW3BdID0gZW5kVmFyc1twXTtcbiAgXHRcdFx0aWYgKCFzdHlsZVtwXSAmJiBzdHlsZVtwXSAhPT0gXCIwXCIpIHtcbiAgXHRcdFx0XHRpbmxpbmVUb1JlbW92ZUF0RW5kW3BdID0gMTtcbiAgXHRcdFx0fVxuICBcdFx0fVxuICBcdH1cbiAgXHRjYWNoZS5jbGFzc1BUID0gcGx1Z2luLl9wdCA9IG5ldyBQcm9wVHdlZW4ocGx1Z2luLl9wdCwgdGFyZ2V0LCBcImNsYXNzTmFtZVwiLCAwLCAwLCBfcmVuZGVyQ2xhc3NOYW1lLCBkYXRhLCAwLCAtMTEpO1xuICBcdGlmIChzdHlsZS5jc3NUZXh0ICE9PSBjc3NUZXh0KSB7IC8vb25seSBhcHBseSBpZiB0aGluZ3MgY2hhbmdlLiBPdGhlcndpc2UsIGluIGNhc2VzIGxpa2UgYSBiYWNrZ3JvdW5kLWltYWdlIHRoYXQncyBwdWxsZWQgZHluYW1pY2FsbHksIGl0IGNvdWxkIGNhdXNlIGEgcmVmcmVzaC4gU2VlIGh0dHBzOi8vZ3NhcC5jb20vZm9ydW1zL3RvcGljLzIwMzY4LXBvc3NpYmxlLWdzYXAtYnVnLXN3aXRjaGluZy1jbGFzc25hbWVzLWluLWNocm9tZS8uXG4gIFx0XHRzdHlsZS5jc3NUZXh0ID0gY3NzVGV4dDsgLy93ZSByZWNvcmRlZCBjc3NUZXh0IGJlZm9yZSB3ZSBzd2FwcGVkIGNsYXNzZXMgYW5kIHJhbiBfZ2V0QWxsU3R5bGVzKCkgYmVjYXVzZSBpbiBjYXNlcyB3aGVuIGEgY2xhc3NOYW1lIHR3ZWVuIGlzIG92ZXJ3cml0dGVuLCB3ZSByZW1vdmUgYWxsIHRoZSByZWxhdGVkIHR3ZWVuaW5nIHByb3BlcnRpZXMgZnJvbSB0aGF0IGNsYXNzIGNoYW5nZSAob3RoZXJ3aXNlIGNsYXNzLXNwZWNpZmljIHN0dWZmIGNhbid0IG92ZXJyaWRlIHByb3BlcnRpZXMgd2UndmUgZGlyZWN0bHkgc2V0IG9uIHRoZSB0YXJnZXQncyBzdHlsZSBvYmplY3QgZHVlIHRvIHNwZWNpZmljaXR5KS5cbiAgXHR9XG4gIFx0X3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgdHJ1ZSk7IC8vdG8gY2xlYXIgdGhlIGNhY2hpbmcgb2YgdHJhbnNmb3Jtc1xuICBcdGRhdGEuY3NzID0gbmV3IGdzYXAucGx1Z2lucy5jc3MoKTtcbiAgXHRkYXRhLmNzcy5pbml0KHRhcmdldCwgY2hhbmdpbmdWYXJzLCB0d2Vlbik7XG4gIFx0cGx1Z2luLl9wcm9wcy5wdXNoKC4uLmRhdGEuY3NzLl9wcm9wcyk7XG4gIFx0cmV0dXJuIDE7XG4gIH1cbiAgKi9cblxufSxcblxuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBUUkFOU0ZPUk1TXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5faWRlbnRpdHkyRE1hdHJpeCA9IFsxLCAwLCAwLCAxLCAwLCAwXSxcbiAgICBfcm90YXRpb25hbFByb3BlcnRpZXMgPSB7fSxcbiAgICBfaXNOdWxsVHJhbnNmb3JtID0gZnVuY3Rpb24gX2lzTnVsbFRyYW5zZm9ybSh2YWx1ZSkge1xuICByZXR1cm4gdmFsdWUgPT09IFwibWF0cml4KDEsIDAsIDAsIDEsIDAsIDApXCIgfHwgdmFsdWUgPT09IFwibm9uZVwiIHx8ICF2YWx1ZTtcbn0sXG4gICAgX2dldENvbXB1dGVkVHJhbnNmb3JtTWF0cml4QXNBcnJheSA9IGZ1bmN0aW9uIF9nZXRDb21wdXRlZFRyYW5zZm9ybU1hdHJpeEFzQXJyYXkodGFyZ2V0KSB7XG4gIHZhciBtYXRyaXhTdHJpbmcgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIF90cmFuc2Zvcm1Qcm9wKTtcblxuICByZXR1cm4gX2lzTnVsbFRyYW5zZm9ybShtYXRyaXhTdHJpbmcpID8gX2lkZW50aXR5MkRNYXRyaXggOiBtYXRyaXhTdHJpbmcuc3Vic3RyKDcpLm1hdGNoKF9udW1FeHApLm1hcChfcm91bmQpO1xufSxcbiAgICBfZ2V0TWF0cml4ID0gZnVuY3Rpb24gX2dldE1hdHJpeCh0YXJnZXQsIGZvcmNlMkQpIHtcbiAgdmFyIGNhY2hlID0gdGFyZ2V0Ll9nc2FwIHx8IF9nZXRDYWNoZSh0YXJnZXQpLFxuICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICBtYXRyaXggPSBfZ2V0Q29tcHV0ZWRUcmFuc2Zvcm1NYXRyaXhBc0FycmF5KHRhcmdldCksXG4gICAgICBwYXJlbnQsXG4gICAgICBuZXh0U2libGluZyxcbiAgICAgIHRlbXAsXG4gICAgICBhZGRlZFRvRE9NO1xuXG4gIGlmIChjYWNoZS5zdmcgJiYgdGFyZ2V0LmdldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiKSkge1xuICAgIHRlbXAgPSB0YXJnZXQudHJhbnNmb3JtLmJhc2VWYWwuY29uc29saWRhdGUoKS5tYXRyaXg7IC8vZW5zdXJlcyB0aGF0IGV2ZW4gY29tcGxleCB2YWx1ZXMgbGlrZSBcInRyYW5zbGF0ZSg1MCw2MCkgcm90YXRlKDEzNSwwLDApXCIgYXJlIHBhcnNlZCBiZWNhdXNlIGl0IG1hc2hlcyBpdCBpbnRvIGEgbWF0cml4LlxuXG4gICAgbWF0cml4ID0gW3RlbXAuYSwgdGVtcC5iLCB0ZW1wLmMsIHRlbXAuZCwgdGVtcC5lLCB0ZW1wLmZdO1xuICAgIHJldHVybiBtYXRyaXguam9pbihcIixcIikgPT09IFwiMSwwLDAsMSwwLDBcIiA/IF9pZGVudGl0eTJETWF0cml4IDogbWF0cml4O1xuICB9IGVsc2UgaWYgKG1hdHJpeCA9PT0gX2lkZW50aXR5MkRNYXRyaXggJiYgIXRhcmdldC5vZmZzZXRQYXJlbnQgJiYgdGFyZ2V0ICE9PSBfZG9jRWxlbWVudCAmJiAhY2FjaGUuc3ZnKSB7XG4gICAgLy9ub3RlOiBpZiBvZmZzZXRQYXJlbnQgaXMgbnVsbCwgdGhhdCBtZWFucyB0aGUgZWxlbWVudCBpc24ndCBpbiB0aGUgbm9ybWFsIGRvY3VtZW50IGZsb3csIGxpa2UgaWYgaXQgaGFzIGRpc3BsYXk6bm9uZSBvciBvbmUgb2YgaXRzIGFuY2VzdG9ycyBoYXMgZGlzcGxheTpub25lKS4gRmlyZWZveCByZXR1cm5zIG51bGwgZm9yIGdldENvbXB1dGVkU3R5bGUoKSBpZiB0aGUgZWxlbWVudCBpcyBpbiBhbiBpZnJhbWUgdGhhdCBoYXMgZGlzcGxheTpub25lLiBodHRwczovL2J1Z3ppbGxhLm1vemlsbGEub3JnL3Nob3dfYnVnLmNnaT9pZD01NDgzOTdcbiAgICAvL2Jyb3dzZXJzIGRvbid0IHJlcG9ydCB0cmFuc2Zvcm1zIGFjY3VyYXRlbHkgdW5sZXNzIHRoZSBlbGVtZW50IGlzIGluIHRoZSBET00gYW5kIGhhcyBhIGRpc3BsYXkgdmFsdWUgdGhhdCdzIG5vdCBcIm5vbmVcIi4gRmlyZWZveCBhbmQgTWljcm9zb2Z0IGJyb3dzZXJzIGhhdmUgYSBwYXJ0aWFsIGJ1ZyB3aGVyZSB0aGV5J2xsIHJlcG9ydCB0cmFuc2Zvcm1zIGV2ZW4gaWYgZGlzcGxheTpub25lIEJVVCBub3QgYW55IHBlcmNlbnRhZ2UtYmFzZWQgdmFsdWVzIGxpa2UgdHJhbnNsYXRlKC01MCUsIDhweCkgd2lsbCBiZSByZXBvcnRlZCBhcyBpZiBpdCdzIHRyYW5zbGF0ZSgwLCA4cHgpLlxuICAgIHRlbXAgPSBzdHlsZS5kaXNwbGF5O1xuICAgIHN0eWxlLmRpc3BsYXkgPSBcImJsb2NrXCI7XG4gICAgcGFyZW50ID0gdGFyZ2V0LnBhcmVudE5vZGU7XG5cbiAgICBpZiAoIXBhcmVudCB8fCAhdGFyZ2V0Lm9mZnNldFBhcmVudCAmJiAhdGFyZ2V0LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLndpZHRoKSB7XG4gICAgICAvLyBub3RlOiBpbiAzLjMuMCB3ZSBzd2l0Y2hlZCB0YXJnZXQub2Zmc2V0UGFyZW50IHRvIF9kb2MuYm9keS5jb250YWlucyh0YXJnZXQpIHRvIGF2b2lkIFtzb21ldGltZXMgdW5uZWNlc3NhcnldIE11dGF0aW9uT2JzZXJ2ZXIgY2FsbHMgYnV0IHRoYXQgd2Fzbid0IGFkZXF1YXRlIGJlY2F1c2UgdGhlcmUgYXJlIGVkZ2UgY2FzZXMgd2hlcmUgbmVzdGVkIHBvc2l0aW9uOiBmaXhlZCBlbGVtZW50cyBuZWVkIHRvIGdldCByZXBhcmVudGVkIHRvIGFjY3VyYXRlbHkgc2Vuc2UgdHJhbnNmb3Jtcy4gU2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9ncmVlbnNvY2svR1NBUC9pc3N1ZXMvMzg4IGFuZCBodHRwczovL2dpdGh1Yi5jb20vZ3JlZW5zb2NrL0dTQVAvaXNzdWVzLzM3NS4gTm90ZTogcG9zaXRpb246IGZpeGVkIGVsZW1lbnRzIHJlcG9ydCBhIG51bGwgb2Zmc2V0UGFyZW50IGJ1dCB0aGV5IGNvdWxkIGFsc28gYmUgaW52aXNpYmxlIGJlY2F1c2UgdGhleSdyZSBpbiBhbiBhbmNlc3RvciB3aXRoIGRpc3BsYXk6IG5vbmUsIHNvIHdlIGNoZWNrIGdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLiBXZSBvbmx5IHdhbnQgdG8gYWx0ZXIgdGhlIERPTSBpZiB3ZSBhYnNvbHV0ZWx5IGhhdmUgdG8gYmVjYXVzZSBpdCBjYW4gY2F1c2UgaWZyYW1lIGNvbnRlbnQgdG8gcmVsb2FkLCBsaWtlIGEgVmltZW8gdmlkZW8uXG4gICAgICBhZGRlZFRvRE9NID0gMTsgLy9mbGFnXG5cbiAgICAgIG5leHRTaWJsaW5nID0gdGFyZ2V0Lm5leHRFbGVtZW50U2libGluZztcblxuICAgICAgX2RvY0VsZW1lbnQuYXBwZW5kQ2hpbGQodGFyZ2V0KTsgLy93ZSBtdXN0IGFkZCBpdCB0byB0aGUgRE9NIGluIG9yZGVyIHRvIGdldCB2YWx1ZXMgcHJvcGVybHlcblxuICAgIH1cblxuICAgIG1hdHJpeCA9IF9nZXRDb21wdXRlZFRyYW5zZm9ybU1hdHJpeEFzQXJyYXkodGFyZ2V0KTtcbiAgICB0ZW1wID8gc3R5bGUuZGlzcGxheSA9IHRlbXAgOiBfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBcImRpc3BsYXlcIik7XG5cbiAgICBpZiAoYWRkZWRUb0RPTSkge1xuICAgICAgbmV4dFNpYmxpbmcgPyBwYXJlbnQuaW5zZXJ0QmVmb3JlKHRhcmdldCwgbmV4dFNpYmxpbmcpIDogcGFyZW50ID8gcGFyZW50LmFwcGVuZENoaWxkKHRhcmdldCkgOiBfZG9jRWxlbWVudC5yZW1vdmVDaGlsZCh0YXJnZXQpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBmb3JjZTJEICYmIG1hdHJpeC5sZW5ndGggPiA2ID8gW21hdHJpeFswXSwgbWF0cml4WzFdLCBtYXRyaXhbNF0sIG1hdHJpeFs1XSwgbWF0cml4WzEyXSwgbWF0cml4WzEzXV0gOiBtYXRyaXg7XG59LFxuICAgIF9hcHBseVNWR09yaWdpbiA9IGZ1bmN0aW9uIF9hcHBseVNWR09yaWdpbih0YXJnZXQsIG9yaWdpbiwgb3JpZ2luSXNBYnNvbHV0ZSwgc21vb3RoLCBtYXRyaXhBcnJheSwgcGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8pIHtcbiAgdmFyIGNhY2hlID0gdGFyZ2V0Ll9nc2FwLFxuICAgICAgbWF0cml4ID0gbWF0cml4QXJyYXkgfHwgX2dldE1hdHJpeCh0YXJnZXQsIHRydWUpLFxuICAgICAgeE9yaWdpbk9sZCA9IGNhY2hlLnhPcmlnaW4gfHwgMCxcbiAgICAgIHlPcmlnaW5PbGQgPSBjYWNoZS55T3JpZ2luIHx8IDAsXG4gICAgICB4T2Zmc2V0T2xkID0gY2FjaGUueE9mZnNldCB8fCAwLFxuICAgICAgeU9mZnNldE9sZCA9IGNhY2hlLnlPZmZzZXQgfHwgMCxcbiAgICAgIGEgPSBtYXRyaXhbMF0sXG4gICAgICBiID0gbWF0cml4WzFdLFxuICAgICAgYyA9IG1hdHJpeFsyXSxcbiAgICAgIGQgPSBtYXRyaXhbM10sXG4gICAgICB0eCA9IG1hdHJpeFs0XSxcbiAgICAgIHR5ID0gbWF0cml4WzVdLFxuICAgICAgb3JpZ2luU3BsaXQgPSBvcmlnaW4uc3BsaXQoXCIgXCIpLFxuICAgICAgeE9yaWdpbiA9IHBhcnNlRmxvYXQob3JpZ2luU3BsaXRbMF0pIHx8IDAsXG4gICAgICB5T3JpZ2luID0gcGFyc2VGbG9hdChvcmlnaW5TcGxpdFsxXSkgfHwgMCxcbiAgICAgIGJvdW5kcyxcbiAgICAgIGRldGVybWluYW50LFxuICAgICAgeCxcbiAgICAgIHk7XG5cbiAgaWYgKCFvcmlnaW5Jc0Fic29sdXRlKSB7XG4gICAgYm91bmRzID0gX2dldEJCb3godGFyZ2V0KTtcbiAgICB4T3JpZ2luID0gYm91bmRzLnggKyAofm9yaWdpblNwbGl0WzBdLmluZGV4T2YoXCIlXCIpID8geE9yaWdpbiAvIDEwMCAqIGJvdW5kcy53aWR0aCA6IHhPcmlnaW4pO1xuICAgIHlPcmlnaW4gPSBib3VuZHMueSArICh+KG9yaWdpblNwbGl0WzFdIHx8IG9yaWdpblNwbGl0WzBdKS5pbmRleE9mKFwiJVwiKSA/IHlPcmlnaW4gLyAxMDAgKiBib3VuZHMuaGVpZ2h0IDogeU9yaWdpbik7IC8vIGlmICghKFwieE9yaWdpblwiIGluIGNhY2hlKSAmJiAoeE9yaWdpbiB8fCB5T3JpZ2luKSkgeyAvLyBhZGRlZCBpbiAzLjEyLjMsIHJldmVydGVkIGluIDMuMTIuNDsgcmVxdWlyZXMgbW9yZSBleHBsb3JhdGlvblxuICAgIC8vIFx0eE9yaWdpbiAtPSBib3VuZHMueDtcbiAgICAvLyBcdHlPcmlnaW4gLT0gYm91bmRzLnk7XG4gICAgLy8gfVxuICB9IGVsc2UgaWYgKG1hdHJpeCAhPT0gX2lkZW50aXR5MkRNYXRyaXggJiYgKGRldGVybWluYW50ID0gYSAqIGQgLSBiICogYykpIHtcbiAgICAvL2lmIGl0J3MgemVybyAobGlrZSBpZiBzY2FsZVggYW5kIHNjYWxlWSBhcmUgemVybyksIHNraXAgaXQgdG8gYXZvaWQgZXJyb3JzIHdpdGggZGl2aWRpbmcgYnkgemVyby5cbiAgICB4ID0geE9yaWdpbiAqIChkIC8gZGV0ZXJtaW5hbnQpICsgeU9yaWdpbiAqICgtYyAvIGRldGVybWluYW50KSArIChjICogdHkgLSBkICogdHgpIC8gZGV0ZXJtaW5hbnQ7XG4gICAgeSA9IHhPcmlnaW4gKiAoLWIgLyBkZXRlcm1pbmFudCkgKyB5T3JpZ2luICogKGEgLyBkZXRlcm1pbmFudCkgLSAoYSAqIHR5IC0gYiAqIHR4KSAvIGRldGVybWluYW50O1xuICAgIHhPcmlnaW4gPSB4O1xuICAgIHlPcmlnaW4gPSB5OyAvLyB0aGVvcnk6IHdlIG9ubHkgaGFkIHRvIGRvIHRoaXMgZm9yIHNtb290aGluZyBhbmQgaXQgYXNzdW1lcyB0aGF0IHRoZSBwcmV2aW91cyBvbmUgd2FzIG5vdCBvcmlnaW5Jc0Fic29sdXRlLlxuICB9XG5cbiAgaWYgKHNtb290aCB8fCBzbW9vdGggIT09IGZhbHNlICYmIGNhY2hlLnNtb290aCkge1xuICAgIHR4ID0geE9yaWdpbiAtIHhPcmlnaW5PbGQ7XG4gICAgdHkgPSB5T3JpZ2luIC0geU9yaWdpbk9sZDtcbiAgICBjYWNoZS54T2Zmc2V0ID0geE9mZnNldE9sZCArICh0eCAqIGEgKyB0eSAqIGMpIC0gdHg7XG4gICAgY2FjaGUueU9mZnNldCA9IHlPZmZzZXRPbGQgKyAodHggKiBiICsgdHkgKiBkKSAtIHR5O1xuICB9IGVsc2Uge1xuICAgIGNhY2hlLnhPZmZzZXQgPSBjYWNoZS55T2Zmc2V0ID0gMDtcbiAgfVxuXG4gIGNhY2hlLnhPcmlnaW4gPSB4T3JpZ2luO1xuICBjYWNoZS55T3JpZ2luID0geU9yaWdpbjtcbiAgY2FjaGUuc21vb3RoID0gISFzbW9vdGg7XG4gIGNhY2hlLm9yaWdpbiA9IG9yaWdpbjtcbiAgY2FjaGUub3JpZ2luSXNBYnNvbHV0ZSA9ICEhb3JpZ2luSXNBYnNvbHV0ZTtcbiAgdGFyZ2V0LnN0eWxlW190cmFuc2Zvcm1PcmlnaW5Qcm9wXSA9IFwiMHB4IDBweFwiOyAvL290aGVyd2lzZSwgaWYgc29tZW9uZSBzZXRzICBhbiBvcmlnaW4gdmlhIENTUywgaXQgd2lsbCBsaWtlbHkgaW50ZXJmZXJlIHdpdGggdGhlIFNWRyB0cmFuc2Zvcm0gYXR0cmlidXRlIG9uZXMgKGJlY2F1c2UgcmVtZW1iZXIsIHdlJ3JlIGJha2luZyB0aGUgb3JpZ2luIGludG8gdGhlIG1hdHJpeCgpIHZhbHVlKS5cblxuICBpZiAocGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8pIHtcbiAgICBfYWRkTm9uVHdlZW5pbmdQVChwbHVnaW5Ub0FkZFByb3BUd2VlbnNUbywgY2FjaGUsIFwieE9yaWdpblwiLCB4T3JpZ2luT2xkLCB4T3JpZ2luKTtcblxuICAgIF9hZGROb25Ud2VlbmluZ1BUKHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvLCBjYWNoZSwgXCJ5T3JpZ2luXCIsIHlPcmlnaW5PbGQsIHlPcmlnaW4pO1xuXG4gICAgX2FkZE5vblR3ZWVuaW5nUFQocGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8sIGNhY2hlLCBcInhPZmZzZXRcIiwgeE9mZnNldE9sZCwgY2FjaGUueE9mZnNldCk7XG5cbiAgICBfYWRkTm9uVHdlZW5pbmdQVChwbHVnaW5Ub0FkZFByb3BUd2VlbnNUbywgY2FjaGUsIFwieU9mZnNldFwiLCB5T2Zmc2V0T2xkLCBjYWNoZS55T2Zmc2V0KTtcbiAgfVxuXG4gIHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJkYXRhLXN2Zy1vcmlnaW5cIiwgeE9yaWdpbiArIFwiIFwiICsgeU9yaWdpbik7XG59LFxuICAgIF9wYXJzZVRyYW5zZm9ybSA9IGZ1bmN0aW9uIF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHVuY2FjaGUpIHtcbiAgdmFyIGNhY2hlID0gdGFyZ2V0Ll9nc2FwIHx8IG5ldyBHU0NhY2hlKHRhcmdldCk7XG5cbiAgaWYgKFwieFwiIGluIGNhY2hlICYmICF1bmNhY2hlICYmICFjYWNoZS51bmNhY2hlKSB7XG4gICAgcmV0dXJuIGNhY2hlO1xuICB9XG5cbiAgdmFyIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgaW52ZXJ0ZWRTY2FsZVggPSBjYWNoZS5zY2FsZVggPCAwLFxuICAgICAgcHggPSBcInB4XCIsXG4gICAgICBkZWcgPSBcImRlZ1wiLFxuICAgICAgY3MgPSBnZXRDb21wdXRlZFN0eWxlKHRhcmdldCksXG4gICAgICBvcmlnaW4gPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIF90cmFuc2Zvcm1PcmlnaW5Qcm9wKSB8fCBcIjBcIixcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgeixcbiAgICAgIHNjYWxlWCxcbiAgICAgIHNjYWxlWSxcbiAgICAgIHJvdGF0aW9uLFxuICAgICAgcm90YXRpb25YLFxuICAgICAgcm90YXRpb25ZLFxuICAgICAgc2tld1gsXG4gICAgICBza2V3WSxcbiAgICAgIHBlcnNwZWN0aXZlLFxuICAgICAgeE9yaWdpbixcbiAgICAgIHlPcmlnaW4sXG4gICAgICBtYXRyaXgsXG4gICAgICBhbmdsZSxcbiAgICAgIGNvcyxcbiAgICAgIHNpbixcbiAgICAgIGEsXG4gICAgICBiLFxuICAgICAgYyxcbiAgICAgIGQsXG4gICAgICBhMTIsXG4gICAgICBhMjIsXG4gICAgICB0MSxcbiAgICAgIHQyLFxuICAgICAgdDMsXG4gICAgICBhMTMsXG4gICAgICBhMjMsXG4gICAgICBhMzMsXG4gICAgICBhNDIsXG4gICAgICBhNDMsXG4gICAgICBhMzI7XG4gIHggPSB5ID0geiA9IHJvdGF0aW9uID0gcm90YXRpb25YID0gcm90YXRpb25ZID0gc2tld1ggPSBza2V3WSA9IHBlcnNwZWN0aXZlID0gMDtcbiAgc2NhbGVYID0gc2NhbGVZID0gMTtcbiAgY2FjaGUuc3ZnID0gISEodGFyZ2V0LmdldENUTSAmJiBfaXNTVkcodGFyZ2V0KSk7XG5cbiAgaWYgKGNzLnRyYW5zbGF0ZSkge1xuICAgIC8vIGFjY29tbW9kYXRlIGluZGVwZW5kZW50IHRyYW5zZm9ybXMgYnkgY29tYmluaW5nIHRoZW0gaW50byBub3JtYWwgb25lcy5cbiAgICBpZiAoY3MudHJhbnNsYXRlICE9PSBcIm5vbmVcIiB8fCBjcy5zY2FsZSAhPT0gXCJub25lXCIgfHwgY3Mucm90YXRlICE9PSBcIm5vbmVcIikge1xuICAgICAgc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gKGNzLnRyYW5zbGF0ZSAhPT0gXCJub25lXCIgPyBcInRyYW5zbGF0ZTNkKFwiICsgKGNzLnRyYW5zbGF0ZSArIFwiIDAgMFwiKS5zcGxpdChcIiBcIikuc2xpY2UoMCwgMykuam9pbihcIiwgXCIpICsgXCIpIFwiIDogXCJcIikgKyAoY3Mucm90YXRlICE9PSBcIm5vbmVcIiA/IFwicm90YXRlKFwiICsgY3Mucm90YXRlICsgXCIpIFwiIDogXCJcIikgKyAoY3Muc2NhbGUgIT09IFwibm9uZVwiID8gXCJzY2FsZShcIiArIGNzLnNjYWxlLnNwbGl0KFwiIFwiKS5qb2luKFwiLFwiKSArIFwiKSBcIiA6IFwiXCIpICsgKGNzW190cmFuc2Zvcm1Qcm9wXSAhPT0gXCJub25lXCIgPyBjc1tfdHJhbnNmb3JtUHJvcF0gOiBcIlwiKTtcbiAgICB9XG5cbiAgICBzdHlsZS5zY2FsZSA9IHN0eWxlLnJvdGF0ZSA9IHN0eWxlLnRyYW5zbGF0ZSA9IFwibm9uZVwiO1xuICB9XG5cbiAgbWF0cml4ID0gX2dldE1hdHJpeCh0YXJnZXQsIGNhY2hlLnN2Zyk7XG5cbiAgaWYgKGNhY2hlLnN2Zykge1xuICAgIGlmIChjYWNoZS51bmNhY2hlKSB7XG4gICAgICAvLyBpZiBjYWNoZS51bmNhY2hlIGlzIHRydWUgKGFuZCBtYXliZSBpZiBvcmlnaW4gaXMgMCwwKSwgd2UgbmVlZCB0byBzZXQgZWxlbWVudC5zdHlsZS50cmFuc2Zvcm1PcmlnaW4gPSAoY2FjaGUueE9yaWdpbiAtIGJib3gueCkgKyBcInB4IFwiICsgKGNhY2hlLnlPcmlnaW4gLSBiYm94LnkpICsgXCJweFwiLiBQcmV2aW91c2x5IHdlIGxldCB0aGUgZGF0YS1zdmctb3JpZ2luIHN0YXkgaW5zdGVhZCwgYnV0IHdoZW4gaW50cm9kdWNpbmcgcmV2ZXJ0KCksIGl0IGNvbXBsaWNhdGVkIHRoaW5ncy5cbiAgICAgIHQyID0gdGFyZ2V0LmdldEJCb3goKTtcbiAgICAgIG9yaWdpbiA9IGNhY2hlLnhPcmlnaW4gLSB0Mi54ICsgXCJweCBcIiArIChjYWNoZS55T3JpZ2luIC0gdDIueSkgKyBcInB4XCI7XG4gICAgICB0MSA9IFwiXCI7XG4gICAgfSBlbHNlIHtcbiAgICAgIHQxID0gIXVuY2FjaGUgJiYgdGFyZ2V0LmdldEF0dHJpYnV0ZShcImRhdGEtc3ZnLW9yaWdpblwiKTsgLy8gIFJlbWVtYmVyLCB0byB3b3JrIGFyb3VuZCBicm93c2VyIGluY29uc2lzdGVuY2llcyB3ZSBhbHdheXMgZm9yY2UgU1ZHIGVsZW1lbnRzJyB0cmFuc2Zvcm1PcmlnaW4gdG8gMCwwIGFuZCBvZmZzZXQgdGhlIHRyYW5zbGF0aW9uIGFjY29yZGluZ2x5LlxuICAgIH1cblxuICAgIF9hcHBseVNWR09yaWdpbih0YXJnZXQsIHQxIHx8IG9yaWdpbiwgISF0MSB8fCBjYWNoZS5vcmlnaW5Jc0Fic29sdXRlLCBjYWNoZS5zbW9vdGggIT09IGZhbHNlLCBtYXRyaXgpO1xuICB9XG5cbiAgeE9yaWdpbiA9IGNhY2hlLnhPcmlnaW4gfHwgMDtcbiAgeU9yaWdpbiA9IGNhY2hlLnlPcmlnaW4gfHwgMDtcblxuICBpZiAobWF0cml4ICE9PSBfaWRlbnRpdHkyRE1hdHJpeCkge1xuICAgIGEgPSBtYXRyaXhbMF07IC8vYTExXG5cbiAgICBiID0gbWF0cml4WzFdOyAvL2EyMVxuXG4gICAgYyA9IG1hdHJpeFsyXTsgLy9hMzFcblxuICAgIGQgPSBtYXRyaXhbM107IC8vYTQxXG5cbiAgICB4ID0gYTEyID0gbWF0cml4WzRdO1xuICAgIHkgPSBhMjIgPSBtYXRyaXhbNV07IC8vMkQgbWF0cml4XG5cbiAgICBpZiAobWF0cml4Lmxlbmd0aCA9PT0gNikge1xuICAgICAgc2NhbGVYID0gTWF0aC5zcXJ0KGEgKiBhICsgYiAqIGIpO1xuICAgICAgc2NhbGVZID0gTWF0aC5zcXJ0KGQgKiBkICsgYyAqIGMpO1xuICAgICAgcm90YXRpb24gPSBhIHx8IGIgPyBfYXRhbjIoYiwgYSkgKiBfUkFEMkRFRyA6IDA7IC8vbm90ZTogaWYgc2NhbGVYIGlzIDAsIHdlIGNhbm5vdCBhY2N1cmF0ZWx5IG1lYXN1cmUgcm90YXRpb24uIFNhbWUgZm9yIHNrZXdYIHdpdGggYSBzY2FsZVkgb2YgMC4gVGhlcmVmb3JlLCB3ZSBkZWZhdWx0IHRvIHRoZSBwcmV2aW91c2x5IHJlY29yZGVkIHZhbHVlIChvciB6ZXJvIGlmIHRoYXQgZG9lc24ndCBleGlzdCkuXG5cbiAgICAgIHNrZXdYID0gYyB8fCBkID8gX2F0YW4yKGMsIGQpICogX1JBRDJERUcgKyByb3RhdGlvbiA6IDA7XG4gICAgICBza2V3WCAmJiAoc2NhbGVZICo9IE1hdGguYWJzKE1hdGguY29zKHNrZXdYICogX0RFRzJSQUQpKSk7XG5cbiAgICAgIGlmIChjYWNoZS5zdmcpIHtcbiAgICAgICAgeCAtPSB4T3JpZ2luIC0gKHhPcmlnaW4gKiBhICsgeU9yaWdpbiAqIGMpO1xuICAgICAgICB5IC09IHlPcmlnaW4gLSAoeE9yaWdpbiAqIGIgKyB5T3JpZ2luICogZCk7XG4gICAgICB9IC8vM0QgbWF0cml4XG5cbiAgICB9IGVsc2Uge1xuICAgICAgYTMyID0gbWF0cml4WzZdO1xuICAgICAgYTQyID0gbWF0cml4WzddO1xuICAgICAgYTEzID0gbWF0cml4WzhdO1xuICAgICAgYTIzID0gbWF0cml4WzldO1xuICAgICAgYTMzID0gbWF0cml4WzEwXTtcbiAgICAgIGE0MyA9IG1hdHJpeFsxMV07XG4gICAgICB4ID0gbWF0cml4WzEyXTtcbiAgICAgIHkgPSBtYXRyaXhbMTNdO1xuICAgICAgeiA9IG1hdHJpeFsxNF07XG4gICAgICBhbmdsZSA9IF9hdGFuMihhMzIsIGEzMyk7XG4gICAgICByb3RhdGlvblggPSBhbmdsZSAqIF9SQUQyREVHOyAvL3JvdGF0aW9uWFxuXG4gICAgICBpZiAoYW5nbGUpIHtcbiAgICAgICAgY29zID0gTWF0aC5jb3MoLWFuZ2xlKTtcbiAgICAgICAgc2luID0gTWF0aC5zaW4oLWFuZ2xlKTtcbiAgICAgICAgdDEgPSBhMTIgKiBjb3MgKyBhMTMgKiBzaW47XG4gICAgICAgIHQyID0gYTIyICogY29zICsgYTIzICogc2luO1xuICAgICAgICB0MyA9IGEzMiAqIGNvcyArIGEzMyAqIHNpbjtcbiAgICAgICAgYTEzID0gYTEyICogLXNpbiArIGExMyAqIGNvcztcbiAgICAgICAgYTIzID0gYTIyICogLXNpbiArIGEyMyAqIGNvcztcbiAgICAgICAgYTMzID0gYTMyICogLXNpbiArIGEzMyAqIGNvcztcbiAgICAgICAgYTQzID0gYTQyICogLXNpbiArIGE0MyAqIGNvcztcbiAgICAgICAgYTEyID0gdDE7XG4gICAgICAgIGEyMiA9IHQyO1xuICAgICAgICBhMzIgPSB0MztcbiAgICAgIH0gLy9yb3RhdGlvbllcblxuXG4gICAgICBhbmdsZSA9IF9hdGFuMigtYywgYTMzKTtcbiAgICAgIHJvdGF0aW9uWSA9IGFuZ2xlICogX1JBRDJERUc7XG5cbiAgICAgIGlmIChhbmdsZSkge1xuICAgICAgICBjb3MgPSBNYXRoLmNvcygtYW5nbGUpO1xuICAgICAgICBzaW4gPSBNYXRoLnNpbigtYW5nbGUpO1xuICAgICAgICB0MSA9IGEgKiBjb3MgLSBhMTMgKiBzaW47XG4gICAgICAgIHQyID0gYiAqIGNvcyAtIGEyMyAqIHNpbjtcbiAgICAgICAgdDMgPSBjICogY29zIC0gYTMzICogc2luO1xuICAgICAgICBhNDMgPSBkICogc2luICsgYTQzICogY29zO1xuICAgICAgICBhID0gdDE7XG4gICAgICAgIGIgPSB0MjtcbiAgICAgICAgYyA9IHQzO1xuICAgICAgfSAvL3JvdGF0aW9uWlxuXG5cbiAgICAgIGFuZ2xlID0gX2F0YW4yKGIsIGEpO1xuICAgICAgcm90YXRpb24gPSBhbmdsZSAqIF9SQUQyREVHO1xuXG4gICAgICBpZiAoYW5nbGUpIHtcbiAgICAgICAgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgICAgICBzaW4gPSBNYXRoLnNpbihhbmdsZSk7XG4gICAgICAgIHQxID0gYSAqIGNvcyArIGIgKiBzaW47XG4gICAgICAgIHQyID0gYTEyICogY29zICsgYTIyICogc2luO1xuICAgICAgICBiID0gYiAqIGNvcyAtIGEgKiBzaW47XG4gICAgICAgIGEyMiA9IGEyMiAqIGNvcyAtIGExMiAqIHNpbjtcbiAgICAgICAgYSA9IHQxO1xuICAgICAgICBhMTIgPSB0MjtcbiAgICAgIH1cblxuICAgICAgaWYgKHJvdGF0aW9uWCAmJiBNYXRoLmFicyhyb3RhdGlvblgpICsgTWF0aC5hYnMocm90YXRpb24pID4gMzU5LjkpIHtcbiAgICAgICAgLy93aGVuIHJvdGF0aW9uWSBpcyBzZXQsIGl0IHdpbGwgb2Z0ZW4gYmUgcGFyc2VkIGFzIDE4MCBkZWdyZWVzIGRpZmZlcmVudCB0aGFuIGl0IHNob3VsZCBiZSwgYW5kIHJvdGF0aW9uWCBhbmQgcm90YXRpb24gYm90aCBiZWluZyAxODAgKGl0IGxvb2tzIHRoZSBzYW1lKSwgc28gd2UgYWRqdXN0IGZvciB0aGF0IGhlcmUuXG4gICAgICAgIHJvdGF0aW9uWCA9IHJvdGF0aW9uID0gMDtcbiAgICAgICAgcm90YXRpb25ZID0gMTgwIC0gcm90YXRpb25ZO1xuICAgICAgfVxuXG4gICAgICBzY2FsZVggPSBfcm91bmQoTWF0aC5zcXJ0KGEgKiBhICsgYiAqIGIgKyBjICogYykpO1xuICAgICAgc2NhbGVZID0gX3JvdW5kKE1hdGguc3FydChhMjIgKiBhMjIgKyBhMzIgKiBhMzIpKTtcbiAgICAgIGFuZ2xlID0gX2F0YW4yKGExMiwgYTIyKTtcbiAgICAgIHNrZXdYID0gTWF0aC5hYnMoYW5nbGUpID4gMC4wMDAyID8gYW5nbGUgKiBfUkFEMkRFRyA6IDA7XG4gICAgICBwZXJzcGVjdGl2ZSA9IGE0MyA/IDEgLyAoYTQzIDwgMCA/IC1hNDMgOiBhNDMpIDogMDtcbiAgICB9XG5cbiAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICAvL3NlbnNlIGlmIHRoZXJlIGFyZSBDU1MgdHJhbnNmb3JtcyBhcHBsaWVkIG9uIGFuIFNWRyBlbGVtZW50IGluIHdoaWNoIGNhc2Ugd2UgbXVzdCBvdmVyd3JpdGUgdGhlbSB3aGVuIHJlbmRlcmluZy4gVGhlIHRyYW5zZm9ybSBhdHRyaWJ1dGUgaXMgbW9yZSByZWxpYWJsZSBjcm9zcy1icm93c2VyLCBidXQgd2UgY2FuJ3QganVzdCByZW1vdmUgdGhlIENTUyBvbmVzIGJlY2F1c2UgdGhleSBtYXkgYmUgYXBwbGllZCBpbiBhIENTUyBydWxlIHNvbWV3aGVyZSAobm90IGp1c3QgaW5saW5lKS5cbiAgICAgIHQxID0gdGFyZ2V0LmdldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiKTtcbiAgICAgIGNhY2hlLmZvcmNlQ1NTID0gdGFyZ2V0LnNldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiLCBcIlwiKSB8fCAhX2lzTnVsbFRyYW5zZm9ybShfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIF90cmFuc2Zvcm1Qcm9wKSk7XG4gICAgICB0MSAmJiB0YXJnZXQuc2V0QXR0cmlidXRlKFwidHJhbnNmb3JtXCIsIHQxKTtcbiAgICB9XG4gIH1cblxuICBpZiAoTWF0aC5hYnMoc2tld1gpID4gOTAgJiYgTWF0aC5hYnMoc2tld1gpIDwgMjcwKSB7XG4gICAgaWYgKGludmVydGVkU2NhbGVYKSB7XG4gICAgICBzY2FsZVggKj0gLTE7XG4gICAgICBza2V3WCArPSByb3RhdGlvbiA8PSAwID8gMTgwIDogLTE4MDtcbiAgICAgIHJvdGF0aW9uICs9IHJvdGF0aW9uIDw9IDAgPyAxODAgOiAtMTgwO1xuICAgIH0gZWxzZSB7XG4gICAgICBzY2FsZVkgKj0gLTE7XG4gICAgICBza2V3WCArPSBza2V3WCA8PSAwID8gMTgwIDogLTE4MDtcbiAgICB9XG4gIH1cblxuICB1bmNhY2hlID0gdW5jYWNoZSB8fCBjYWNoZS51bmNhY2hlO1xuICBjYWNoZS54ID0geCAtICgoY2FjaGUueFBlcmNlbnQgPSB4ICYmICghdW5jYWNoZSAmJiBjYWNoZS54UGVyY2VudCB8fCAoTWF0aC5yb3VuZCh0YXJnZXQub2Zmc2V0V2lkdGggLyAyKSA9PT0gTWF0aC5yb3VuZCgteCkgPyAtNTAgOiAwKSkpID8gdGFyZ2V0Lm9mZnNldFdpZHRoICogY2FjaGUueFBlcmNlbnQgLyAxMDAgOiAwKSArIHB4O1xuICBjYWNoZS55ID0geSAtICgoY2FjaGUueVBlcmNlbnQgPSB5ICYmICghdW5jYWNoZSAmJiBjYWNoZS55UGVyY2VudCB8fCAoTWF0aC5yb3VuZCh0YXJnZXQub2Zmc2V0SGVpZ2h0IC8gMikgPT09IE1hdGgucm91bmQoLXkpID8gLTUwIDogMCkpKSA/IHRhcmdldC5vZmZzZXRIZWlnaHQgKiBjYWNoZS55UGVyY2VudCAvIDEwMCA6IDApICsgcHg7XG4gIGNhY2hlLnogPSB6ICsgcHg7XG4gIGNhY2hlLnNjYWxlWCA9IF9yb3VuZChzY2FsZVgpO1xuICBjYWNoZS5zY2FsZVkgPSBfcm91bmQoc2NhbGVZKTtcbiAgY2FjaGUucm90YXRpb24gPSBfcm91bmQocm90YXRpb24pICsgZGVnO1xuICBjYWNoZS5yb3RhdGlvblggPSBfcm91bmQocm90YXRpb25YKSArIGRlZztcbiAgY2FjaGUucm90YXRpb25ZID0gX3JvdW5kKHJvdGF0aW9uWSkgKyBkZWc7XG4gIGNhY2hlLnNrZXdYID0gc2tld1ggKyBkZWc7XG4gIGNhY2hlLnNrZXdZID0gc2tld1kgKyBkZWc7XG4gIGNhY2hlLnRyYW5zZm9ybVBlcnNwZWN0aXZlID0gcGVyc3BlY3RpdmUgKyBweDtcblxuICBpZiAoY2FjaGUuek9yaWdpbiA9IHBhcnNlRmxvYXQob3JpZ2luLnNwbGl0KFwiIFwiKVsyXSkgfHwgIXVuY2FjaGUgJiYgY2FjaGUuek9yaWdpbiB8fCAwKSB7XG4gICAgc3R5bGVbX3RyYW5zZm9ybU9yaWdpblByb3BdID0gX2ZpcnN0VHdvT25seShvcmlnaW4pO1xuICB9XG5cbiAgY2FjaGUueE9mZnNldCA9IGNhY2hlLnlPZmZzZXQgPSAwO1xuICBjYWNoZS5mb3JjZTNEID0gX2NvbmZpZy5mb3JjZTNEO1xuICBjYWNoZS5yZW5kZXJUcmFuc2Zvcm0gPSBjYWNoZS5zdmcgPyBfcmVuZGVyU1ZHVHJhbnNmb3JtcyA6IF9zdXBwb3J0czNEID8gX3JlbmRlckNTU1RyYW5zZm9ybXMgOiBfcmVuZGVyTm9uM0RUcmFuc2Zvcm1zO1xuICBjYWNoZS51bmNhY2hlID0gMDtcbiAgcmV0dXJuIGNhY2hlO1xufSxcbiAgICBfZmlyc3RUd29Pbmx5ID0gZnVuY3Rpb24gX2ZpcnN0VHdvT25seSh2YWx1ZSkge1xuICByZXR1cm4gKHZhbHVlID0gdmFsdWUuc3BsaXQoXCIgXCIpKVswXSArIFwiIFwiICsgdmFsdWVbMV07XG59LFxuICAgIC8vZm9yIGhhbmRsaW5nIHRyYW5zZm9ybU9yaWdpbiB2YWx1ZXMsIHN0cmlwcGluZyBvdXQgdGhlIDNyZCBkaW1lbnNpb25cbl9hZGRQeFRyYW5zbGF0ZSA9IGZ1bmN0aW9uIF9hZGRQeFRyYW5zbGF0ZSh0YXJnZXQsIHN0YXJ0LCB2YWx1ZSkge1xuICB2YXIgdW5pdCA9IGdldFVuaXQoc3RhcnQpO1xuICByZXR1cm4gX3JvdW5kKHBhcnNlRmxvYXQoc3RhcnQpICsgcGFyc2VGbG9hdChfY29udmVydFRvVW5pdCh0YXJnZXQsIFwieFwiLCB2YWx1ZSArIFwicHhcIiwgdW5pdCkpKSArIHVuaXQ7XG59LFxuICAgIF9yZW5kZXJOb24zRFRyYW5zZm9ybXMgPSBmdW5jdGlvbiBfcmVuZGVyTm9uM0RUcmFuc2Zvcm1zKHJhdGlvLCBjYWNoZSkge1xuICBjYWNoZS56ID0gXCIwcHhcIjtcbiAgY2FjaGUucm90YXRpb25ZID0gY2FjaGUucm90YXRpb25YID0gXCIwZGVnXCI7XG4gIGNhY2hlLmZvcmNlM0QgPSAwO1xuXG4gIF9yZW5kZXJDU1NUcmFuc2Zvcm1zKHJhdGlvLCBjYWNoZSk7XG59LFxuICAgIF96ZXJvRGVnID0gXCIwZGVnXCIsXG4gICAgX3plcm9QeCA9IFwiMHB4XCIsXG4gICAgX2VuZFBhcmVudGhlc2lzID0gXCIpIFwiLFxuICAgIF9yZW5kZXJDU1NUcmFuc2Zvcm1zID0gZnVuY3Rpb24gX3JlbmRlckNTU1RyYW5zZm9ybXMocmF0aW8sIGNhY2hlKSB7XG4gIHZhciBfcmVmID0gY2FjaGUgfHwgdGhpcyxcbiAgICAgIHhQZXJjZW50ID0gX3JlZi54UGVyY2VudCxcbiAgICAgIHlQZXJjZW50ID0gX3JlZi55UGVyY2VudCxcbiAgICAgIHggPSBfcmVmLngsXG4gICAgICB5ID0gX3JlZi55LFxuICAgICAgeiA9IF9yZWYueixcbiAgICAgIHJvdGF0aW9uID0gX3JlZi5yb3RhdGlvbixcbiAgICAgIHJvdGF0aW9uWSA9IF9yZWYucm90YXRpb25ZLFxuICAgICAgcm90YXRpb25YID0gX3JlZi5yb3RhdGlvblgsXG4gICAgICBza2V3WCA9IF9yZWYuc2tld1gsXG4gICAgICBza2V3WSA9IF9yZWYuc2tld1ksXG4gICAgICBzY2FsZVggPSBfcmVmLnNjYWxlWCxcbiAgICAgIHNjYWxlWSA9IF9yZWYuc2NhbGVZLFxuICAgICAgdHJhbnNmb3JtUGVyc3BlY3RpdmUgPSBfcmVmLnRyYW5zZm9ybVBlcnNwZWN0aXZlLFxuICAgICAgZm9yY2UzRCA9IF9yZWYuZm9yY2UzRCxcbiAgICAgIHRhcmdldCA9IF9yZWYudGFyZ2V0LFxuICAgICAgek9yaWdpbiA9IF9yZWYuek9yaWdpbixcbiAgICAgIHRyYW5zZm9ybXMgPSBcIlwiLFxuICAgICAgdXNlM0QgPSBmb3JjZTNEID09PSBcImF1dG9cIiAmJiByYXRpbyAmJiByYXRpbyAhPT0gMSB8fCBmb3JjZTNEID09PSB0cnVlOyAvLyBTYWZhcmkgaGFzIGEgYnVnIHRoYXQgY2F1c2VzIGl0IG5vdCB0byByZW5kZXIgM0QgdHJhbnNmb3JtLW9yaWdpbiB2YWx1ZXMgcHJvcGVybHksIHNvIHdlIGZvcmNlIHRoZSB6IG9yaWdpbiB0byAwLCByZWNvcmQgaXQgaW4gdGhlIGNhY2hlLCBhbmQgdGhlbiBkbyB0aGUgbWF0aCBoZXJlIHRvIG9mZnNldCB0aGUgdHJhbnNsYXRlIHZhbHVlcyBhY2NvcmRpbmdseSAoYmFzaWNhbGx5IGRvIHRoZSAzRCB0cmFuc2Zvcm0tb3JpZ2luIHBhcnQgbWFudWFsbHkpXG5cblxuICBpZiAoek9yaWdpbiAmJiAocm90YXRpb25YICE9PSBfemVyb0RlZyB8fCByb3RhdGlvblkgIT09IF96ZXJvRGVnKSkge1xuICAgIHZhciBhbmdsZSA9IHBhcnNlRmxvYXQocm90YXRpb25ZKSAqIF9ERUcyUkFELFxuICAgICAgICBhMTMgPSBNYXRoLnNpbihhbmdsZSksXG4gICAgICAgIGEzMyA9IE1hdGguY29zKGFuZ2xlKSxcbiAgICAgICAgY29zO1xuXG4gICAgYW5nbGUgPSBwYXJzZUZsb2F0KHJvdGF0aW9uWCkgKiBfREVHMlJBRDtcbiAgICBjb3MgPSBNYXRoLmNvcyhhbmdsZSk7XG4gICAgeCA9IF9hZGRQeFRyYW5zbGF0ZSh0YXJnZXQsIHgsIGExMyAqIGNvcyAqIC16T3JpZ2luKTtcbiAgICB5ID0gX2FkZFB4VHJhbnNsYXRlKHRhcmdldCwgeSwgLU1hdGguc2luKGFuZ2xlKSAqIC16T3JpZ2luKTtcbiAgICB6ID0gX2FkZFB4VHJhbnNsYXRlKHRhcmdldCwgeiwgYTMzICogY29zICogLXpPcmlnaW4gKyB6T3JpZ2luKTtcbiAgfVxuXG4gIGlmICh0cmFuc2Zvcm1QZXJzcGVjdGl2ZSAhPT0gX3plcm9QeCkge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJwZXJzcGVjdGl2ZShcIiArIHRyYW5zZm9ybVBlcnNwZWN0aXZlICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHhQZXJjZW50IHx8IHlQZXJjZW50KSB7XG4gICAgdHJhbnNmb3JtcyArPSBcInRyYW5zbGF0ZShcIiArIHhQZXJjZW50ICsgXCIlLCBcIiArIHlQZXJjZW50ICsgXCIlKSBcIjtcbiAgfVxuXG4gIGlmICh1c2UzRCB8fCB4ICE9PSBfemVyb1B4IHx8IHkgIT09IF96ZXJvUHggfHwgeiAhPT0gX3plcm9QeCkge1xuICAgIHRyYW5zZm9ybXMgKz0geiAhPT0gX3plcm9QeCB8fCB1c2UzRCA/IFwidHJhbnNsYXRlM2QoXCIgKyB4ICsgXCIsIFwiICsgeSArIFwiLCBcIiArIHogKyBcIikgXCIgOiBcInRyYW5zbGF0ZShcIiArIHggKyBcIiwgXCIgKyB5ICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHJvdGF0aW9uICE9PSBfemVyb0RlZykge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJyb3RhdGUoXCIgKyByb3RhdGlvbiArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmIChyb3RhdGlvblkgIT09IF96ZXJvRGVnKSB7XG4gICAgdHJhbnNmb3JtcyArPSBcInJvdGF0ZVkoXCIgKyByb3RhdGlvblkgKyBfZW5kUGFyZW50aGVzaXM7XG4gIH1cblxuICBpZiAocm90YXRpb25YICE9PSBfemVyb0RlZykge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJyb3RhdGVYKFwiICsgcm90YXRpb25YICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHNrZXdYICE9PSBfemVyb0RlZyB8fCBza2V3WSAhPT0gX3plcm9EZWcpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwic2tldyhcIiArIHNrZXdYICsgXCIsIFwiICsgc2tld1kgKyBfZW5kUGFyZW50aGVzaXM7XG4gIH1cblxuICBpZiAoc2NhbGVYICE9PSAxIHx8IHNjYWxlWSAhPT0gMSkge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJzY2FsZShcIiArIHNjYWxlWCArIFwiLCBcIiArIHNjYWxlWSArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIHRhcmdldC5zdHlsZVtfdHJhbnNmb3JtUHJvcF0gPSB0cmFuc2Zvcm1zIHx8IFwidHJhbnNsYXRlKDAsIDApXCI7XG59LFxuICAgIF9yZW5kZXJTVkdUcmFuc2Zvcm1zID0gZnVuY3Rpb24gX3JlbmRlclNWR1RyYW5zZm9ybXMocmF0aW8sIGNhY2hlKSB7XG4gIHZhciBfcmVmMiA9IGNhY2hlIHx8IHRoaXMsXG4gICAgICB4UGVyY2VudCA9IF9yZWYyLnhQZXJjZW50LFxuICAgICAgeVBlcmNlbnQgPSBfcmVmMi55UGVyY2VudCxcbiAgICAgIHggPSBfcmVmMi54LFxuICAgICAgeSA9IF9yZWYyLnksXG4gICAgICByb3RhdGlvbiA9IF9yZWYyLnJvdGF0aW9uLFxuICAgICAgc2tld1ggPSBfcmVmMi5za2V3WCxcbiAgICAgIHNrZXdZID0gX3JlZjIuc2tld1ksXG4gICAgICBzY2FsZVggPSBfcmVmMi5zY2FsZVgsXG4gICAgICBzY2FsZVkgPSBfcmVmMi5zY2FsZVksXG4gICAgICB0YXJnZXQgPSBfcmVmMi50YXJnZXQsXG4gICAgICB4T3JpZ2luID0gX3JlZjIueE9yaWdpbixcbiAgICAgIHlPcmlnaW4gPSBfcmVmMi55T3JpZ2luLFxuICAgICAgeE9mZnNldCA9IF9yZWYyLnhPZmZzZXQsXG4gICAgICB5T2Zmc2V0ID0gX3JlZjIueU9mZnNldCxcbiAgICAgIGZvcmNlQ1NTID0gX3JlZjIuZm9yY2VDU1MsXG4gICAgICB0eCA9IHBhcnNlRmxvYXQoeCksXG4gICAgICB0eSA9IHBhcnNlRmxvYXQoeSksXG4gICAgICBhMTEsXG4gICAgICBhMjEsXG4gICAgICBhMTIsXG4gICAgICBhMjIsXG4gICAgICB0ZW1wO1xuXG4gIHJvdGF0aW9uID0gcGFyc2VGbG9hdChyb3RhdGlvbik7XG4gIHNrZXdYID0gcGFyc2VGbG9hdChza2V3WCk7XG4gIHNrZXdZID0gcGFyc2VGbG9hdChza2V3WSk7XG5cbiAgaWYgKHNrZXdZKSB7XG4gICAgLy9mb3IgcGVyZm9ybWFuY2UgcmVhc29ucywgd2UgY29tYmluZSBhbGwgc2tld2luZyBpbnRvIHRoZSBza2V3WCBhbmQgcm90YXRpb24gdmFsdWVzLiBSZW1lbWJlciwgYSBza2V3WSBvZiAxMCBkZWdyZWVzIGxvb2tzIHRoZSBzYW1lIGFzIGEgcm90YXRpb24gb2YgMTAgZGVncmVlcyBwbHVzIGEgc2tld1ggb2YgMTAgZGVncmVlcy5cbiAgICBza2V3WSA9IHBhcnNlRmxvYXQoc2tld1kpO1xuICAgIHNrZXdYICs9IHNrZXdZO1xuICAgIHJvdGF0aW9uICs9IHNrZXdZO1xuICB9XG5cbiAgaWYgKHJvdGF0aW9uIHx8IHNrZXdYKSB7XG4gICAgcm90YXRpb24gKj0gX0RFRzJSQUQ7XG4gICAgc2tld1ggKj0gX0RFRzJSQUQ7XG4gICAgYTExID0gTWF0aC5jb3Mocm90YXRpb24pICogc2NhbGVYO1xuICAgIGEyMSA9IE1hdGguc2luKHJvdGF0aW9uKSAqIHNjYWxlWDtcbiAgICBhMTIgPSBNYXRoLnNpbihyb3RhdGlvbiAtIHNrZXdYKSAqIC1zY2FsZVk7XG4gICAgYTIyID0gTWF0aC5jb3Mocm90YXRpb24gLSBza2V3WCkgKiBzY2FsZVk7XG5cbiAgICBpZiAoc2tld1gpIHtcbiAgICAgIHNrZXdZICo9IF9ERUcyUkFEO1xuICAgICAgdGVtcCA9IE1hdGgudGFuKHNrZXdYIC0gc2tld1kpO1xuICAgICAgdGVtcCA9IE1hdGguc3FydCgxICsgdGVtcCAqIHRlbXApO1xuICAgICAgYTEyICo9IHRlbXA7XG4gICAgICBhMjIgKj0gdGVtcDtcblxuICAgICAgaWYgKHNrZXdZKSB7XG4gICAgICAgIHRlbXAgPSBNYXRoLnRhbihza2V3WSk7XG4gICAgICAgIHRlbXAgPSBNYXRoLnNxcnQoMSArIHRlbXAgKiB0ZW1wKTtcbiAgICAgICAgYTExICo9IHRlbXA7XG4gICAgICAgIGEyMSAqPSB0ZW1wO1xuICAgICAgfVxuICAgIH1cblxuICAgIGExMSA9IF9yb3VuZChhMTEpO1xuICAgIGEyMSA9IF9yb3VuZChhMjEpO1xuICAgIGExMiA9IF9yb3VuZChhMTIpO1xuICAgIGEyMiA9IF9yb3VuZChhMjIpO1xuICB9IGVsc2Uge1xuICAgIGExMSA9IHNjYWxlWDtcbiAgICBhMjIgPSBzY2FsZVk7XG4gICAgYTIxID0gYTEyID0gMDtcbiAgfVxuXG4gIGlmICh0eCAmJiAhfih4ICsgXCJcIikuaW5kZXhPZihcInB4XCIpIHx8IHR5ICYmICF+KHkgKyBcIlwiKS5pbmRleE9mKFwicHhcIikpIHtcbiAgICB0eCA9IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgXCJ4XCIsIHgsIFwicHhcIik7XG4gICAgdHkgPSBfY29udmVydFRvVW5pdCh0YXJnZXQsIFwieVwiLCB5LCBcInB4XCIpO1xuICB9XG5cbiAgaWYgKHhPcmlnaW4gfHwgeU9yaWdpbiB8fCB4T2Zmc2V0IHx8IHlPZmZzZXQpIHtcbiAgICB0eCA9IF9yb3VuZCh0eCArIHhPcmlnaW4gLSAoeE9yaWdpbiAqIGExMSArIHlPcmlnaW4gKiBhMTIpICsgeE9mZnNldCk7XG4gICAgdHkgPSBfcm91bmQodHkgKyB5T3JpZ2luIC0gKHhPcmlnaW4gKiBhMjEgKyB5T3JpZ2luICogYTIyKSArIHlPZmZzZXQpO1xuICB9XG5cbiAgaWYgKHhQZXJjZW50IHx8IHlQZXJjZW50KSB7XG4gICAgLy9UaGUgU1ZHIHNwZWMgZG9lc24ndCBzdXBwb3J0IHBlcmNlbnRhZ2UtYmFzZWQgdHJhbnNsYXRpb24gaW4gdGhlIFwidHJhbnNmb3JtXCIgYXR0cmlidXRlLCBzbyB3ZSBtZXJnZSBpdCBpbnRvIHRoZSB0cmFuc2xhdGlvbiB0byBzaW11bGF0ZSBpdC5cbiAgICB0ZW1wID0gdGFyZ2V0LmdldEJCb3goKTtcbiAgICB0eCA9IF9yb3VuZCh0eCArIHhQZXJjZW50IC8gMTAwICogdGVtcC53aWR0aCk7XG4gICAgdHkgPSBfcm91bmQodHkgKyB5UGVyY2VudCAvIDEwMCAqIHRlbXAuaGVpZ2h0KTtcbiAgfVxuXG4gIHRlbXAgPSBcIm1hdHJpeChcIiArIGExMSArIFwiLFwiICsgYTIxICsgXCIsXCIgKyBhMTIgKyBcIixcIiArIGEyMiArIFwiLFwiICsgdHggKyBcIixcIiArIHR5ICsgXCIpXCI7XG4gIHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIiwgdGVtcCk7XG4gIGZvcmNlQ1NTICYmICh0YXJnZXQuc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gdGVtcCk7IC8vc29tZSBicm93c2VycyBwcmlvcml0aXplIENTUyB0cmFuc2Zvcm1zIG92ZXIgdGhlIHRyYW5zZm9ybSBhdHRyaWJ1dGUuIFdoZW4gd2Ugc2Vuc2UgdGhhdCB0aGUgdXNlciBoYXMgQ1NTIHRyYW5zZm9ybXMgYXBwbGllZCwgd2UgbXVzdCBvdmVyd3JpdGUgdGhlbSB0aGlzIHdheSAob3RoZXJ3aXNlIHNvbWUgYnJvd3NlciBzaW1wbHkgd29uJ3QgcmVuZGVyIHRoZSB0cmFuc2Zvcm0gYXR0cmlidXRlIGNoYW5nZXMhKVxufSxcbiAgICBfYWRkUm90YXRpb25hbFByb3BUd2VlbiA9IGZ1bmN0aW9uIF9hZGRSb3RhdGlvbmFsUHJvcFR3ZWVuKHBsdWdpbiwgdGFyZ2V0LCBwcm9wZXJ0eSwgc3RhcnROdW0sIGVuZFZhbHVlKSB7XG4gIHZhciBjYXAgPSAzNjAsXG4gICAgICBpc1N0cmluZyA9IF9pc1N0cmluZyhlbmRWYWx1ZSksXG4gICAgICBlbmROdW0gPSBwYXJzZUZsb2F0KGVuZFZhbHVlKSAqIChpc1N0cmluZyAmJiB+ZW5kVmFsdWUuaW5kZXhPZihcInJhZFwiKSA/IF9SQUQyREVHIDogMSksXG4gICAgICBjaGFuZ2UgPSBlbmROdW0gLSBzdGFydE51bSxcbiAgICAgIGZpbmFsVmFsdWUgPSBzdGFydE51bSArIGNoYW5nZSArIFwiZGVnXCIsXG4gICAgICBkaXJlY3Rpb24sXG4gICAgICBwdDtcblxuICBpZiAoaXNTdHJpbmcpIHtcbiAgICBkaXJlY3Rpb24gPSBlbmRWYWx1ZS5zcGxpdChcIl9cIilbMV07XG5cbiAgICBpZiAoZGlyZWN0aW9uID09PSBcInNob3J0XCIpIHtcbiAgICAgIGNoYW5nZSAlPSBjYXA7XG5cbiAgICAgIGlmIChjaGFuZ2UgIT09IGNoYW5nZSAlIChjYXAgLyAyKSkge1xuICAgICAgICBjaGFuZ2UgKz0gY2hhbmdlIDwgMCA/IGNhcCA6IC1jYXA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGRpcmVjdGlvbiA9PT0gXCJjd1wiICYmIGNoYW5nZSA8IDApIHtcbiAgICAgIGNoYW5nZSA9IChjaGFuZ2UgKyBjYXAgKiBfYmlnTnVtKSAlIGNhcCAtIH5+KGNoYW5nZSAvIGNhcCkgKiBjYXA7XG4gICAgfSBlbHNlIGlmIChkaXJlY3Rpb24gPT09IFwiY2N3XCIgJiYgY2hhbmdlID4gMCkge1xuICAgICAgY2hhbmdlID0gKGNoYW5nZSAtIGNhcCAqIF9iaWdOdW0pICUgY2FwIC0gfn4oY2hhbmdlIC8gY2FwKSAqIGNhcDtcbiAgICB9XG4gIH1cblxuICBwbHVnaW4uX3B0ID0gcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIHN0YXJ0TnVtLCBjaGFuZ2UsIF9yZW5kZXJQcm9wV2l0aEVuZCk7XG4gIHB0LmUgPSBmaW5hbFZhbHVlO1xuICBwdC51ID0gXCJkZWdcIjtcblxuICBwbHVnaW4uX3Byb3BzLnB1c2gocHJvcGVydHkpO1xuXG4gIHJldHVybiBwdDtcbn0sXG4gICAgX2Fzc2lnbiA9IGZ1bmN0aW9uIF9hc3NpZ24odGFyZ2V0LCBzb3VyY2UpIHtcbiAgLy8gSW50ZXJuZXQgRXhwbG9yZXIgZG9lc24ndCBoYXZlIE9iamVjdC5hc3NpZ24oKSwgc28gd2UgcmVjcmVhdGUgaXQgaGVyZS5cbiAgZm9yICh2YXIgcCBpbiBzb3VyY2UpIHtcbiAgICB0YXJnZXRbcF0gPSBzb3VyY2VbcF07XG4gIH1cblxuICByZXR1cm4gdGFyZ2V0O1xufSxcbiAgICBfYWRkUmF3VHJhbnNmb3JtUFRzID0gZnVuY3Rpb24gX2FkZFJhd1RyYW5zZm9ybVBUcyhwbHVnaW4sIHRyYW5zZm9ybXMsIHRhcmdldCkge1xuICAvL2ZvciBoYW5kbGluZyBjYXNlcyB3aGVyZSBzb21lb25lIHBhc3NlcyBpbiBhIHdob2xlIHRyYW5zZm9ybSBzdHJpbmcsIGxpa2UgdHJhbnNmb3JtOiBcInNjYWxlKDIsIDMpIHJvdGF0ZSgyMGRlZykgdHJhbnNsYXRlWSgzMGVtKVwiXG4gIHZhciBzdGFydENhY2hlID0gX2Fzc2lnbih7fSwgdGFyZ2V0Ll9nc2FwKSxcbiAgICAgIGV4Y2x1ZGUgPSBcInBlcnNwZWN0aXZlLGZvcmNlM0QsdHJhbnNmb3JtT3JpZ2luLHN2Z09yaWdpblwiLFxuICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICBlbmRDYWNoZSxcbiAgICAgIHAsXG4gICAgICBzdGFydFZhbHVlLFxuICAgICAgZW5kVmFsdWUsXG4gICAgICBzdGFydE51bSxcbiAgICAgIGVuZE51bSxcbiAgICAgIHN0YXJ0VW5pdCxcbiAgICAgIGVuZFVuaXQ7XG5cbiAgaWYgKHN0YXJ0Q2FjaGUuc3ZnKSB7XG4gICAgc3RhcnRWYWx1ZSA9IHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIik7XG4gICAgdGFyZ2V0LnNldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiLCBcIlwiKTtcbiAgICBzdHlsZVtfdHJhbnNmb3JtUHJvcF0gPSB0cmFuc2Zvcm1zO1xuICAgIGVuZENhY2hlID0gX3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgMSk7XG5cbiAgICBfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtUHJvcCk7XG5cbiAgICB0YXJnZXQuc2V0QXR0cmlidXRlKFwidHJhbnNmb3JtXCIsIHN0YXJ0VmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIHN0YXJ0VmFsdWUgPSBnZXRDb21wdXRlZFN0eWxlKHRhcmdldClbX3RyYW5zZm9ybVByb3BdO1xuICAgIHN0eWxlW190cmFuc2Zvcm1Qcm9wXSA9IHRyYW5zZm9ybXM7XG4gICAgZW5kQ2FjaGUgPSBfcGFyc2VUcmFuc2Zvcm0odGFyZ2V0LCAxKTtcbiAgICBzdHlsZVtfdHJhbnNmb3JtUHJvcF0gPSBzdGFydFZhbHVlO1xuICB9XG5cbiAgZm9yIChwIGluIF90cmFuc2Zvcm1Qcm9wcykge1xuICAgIHN0YXJ0VmFsdWUgPSBzdGFydENhY2hlW3BdO1xuICAgIGVuZFZhbHVlID0gZW5kQ2FjaGVbcF07XG5cbiAgICBpZiAoc3RhcnRWYWx1ZSAhPT0gZW5kVmFsdWUgJiYgZXhjbHVkZS5pbmRleE9mKHApIDwgMCkge1xuICAgICAgLy90d2VlbmluZyB0byBubyBwZXJzcGVjdGl2ZSBnaXZlcyB2ZXJ5IHVuaW50dWl0aXZlIHJlc3VsdHMgLSBqdXN0IGtlZXAgdGhlIHNhbWUgcGVyc3BlY3RpdmUgaW4gdGhhdCBjYXNlLlxuICAgICAgc3RhcnRVbml0ID0gZ2V0VW5pdChzdGFydFZhbHVlKTtcbiAgICAgIGVuZFVuaXQgPSBnZXRVbml0KGVuZFZhbHVlKTtcbiAgICAgIHN0YXJ0TnVtID0gc3RhcnRVbml0ICE9PSBlbmRVbml0ID8gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwLCBzdGFydFZhbHVlLCBlbmRVbml0KSA6IHBhcnNlRmxvYXQoc3RhcnRWYWx1ZSk7XG4gICAgICBlbmROdW0gPSBwYXJzZUZsb2F0KGVuZFZhbHVlKTtcbiAgICAgIHBsdWdpbi5fcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIGVuZENhY2hlLCBwLCBzdGFydE51bSwgZW5kTnVtIC0gc3RhcnROdW0sIF9yZW5kZXJDU1NQcm9wKTtcbiAgICAgIHBsdWdpbi5fcHQudSA9IGVuZFVuaXQgfHwgMDtcblxuICAgICAgcGx1Z2luLl9wcm9wcy5wdXNoKHApO1xuICAgIH1cbiAgfVxuXG4gIF9hc3NpZ24oZW5kQ2FjaGUsIHN0YXJ0Q2FjaGUpO1xufTsgLy8gaGFuZGxlIHNwbGl0dGluZyBhcGFydCBwYWRkaW5nLCBtYXJnaW4sIGJvcmRlcldpZHRoLCBhbmQgYm9yZGVyUmFkaXVzIGludG8gdGhlaXIgNCBjb21wb25lbnRzLiBGaXJlZm94LCBmb3IgZXhhbXBsZSwgd29uJ3QgcmVwb3J0IGJvcmRlclJhZGl1cyBjb3JyZWN0bHkgLSBpdCB3aWxsIG9ubHkgZG8gYm9yZGVyVG9wTGVmdFJhZGl1cyBhbmQgdGhlIG90aGVyIGNvcm5lcnMuIFdlIGFsc28gd2FudCB0byBoYW5kbGUgcGFkZGluZ1RvcCwgbWFyZ2luTGVmdCwgYm9yZGVyUmlnaHRXaWR0aCwgZXRjLlxuXG5cbl9mb3JFYWNoTmFtZShcInBhZGRpbmcsbWFyZ2luLFdpZHRoLFJhZGl1c1wiLCBmdW5jdGlvbiAobmFtZSwgaW5kZXgpIHtcbiAgdmFyIHQgPSBcIlRvcFwiLFxuICAgICAgciA9IFwiUmlnaHRcIixcbiAgICAgIGIgPSBcIkJvdHRvbVwiLFxuICAgICAgbCA9IFwiTGVmdFwiLFxuICAgICAgcHJvcHMgPSAoaW5kZXggPCAzID8gW3QsIHIsIGIsIGxdIDogW3QgKyBsLCB0ICsgciwgYiArIHIsIGIgKyBsXSkubWFwKGZ1bmN0aW9uIChzaWRlKSB7XG4gICAgcmV0dXJuIGluZGV4IDwgMiA/IG5hbWUgKyBzaWRlIDogXCJib3JkZXJcIiArIHNpZGUgKyBuYW1lO1xuICB9KTtcblxuICBfc3BlY2lhbFByb3BzW2luZGV4ID4gMSA/IFwiYm9yZGVyXCIgKyBuYW1lIDogbmFtZV0gPSBmdW5jdGlvbiAocGx1Z2luLCB0YXJnZXQsIHByb3BlcnR5LCBlbmRWYWx1ZSwgdHdlZW4pIHtcbiAgICB2YXIgYSwgdmFycztcblxuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoIDwgNCkge1xuICAgICAgLy8gZ2V0dGVyLCBwYXNzZWQgdGFyZ2V0LCBwcm9wZXJ0eSwgYW5kIHVuaXQgKGZyb20gX2dldCgpKVxuICAgICAgYSA9IHByb3BzLm1hcChmdW5jdGlvbiAocHJvcCkge1xuICAgICAgICByZXR1cm4gX2dldChwbHVnaW4sIHByb3AsIHByb3BlcnR5KTtcbiAgICAgIH0pO1xuICAgICAgdmFycyA9IGEuam9pbihcIiBcIik7XG4gICAgICByZXR1cm4gdmFycy5zcGxpdChhWzBdKS5sZW5ndGggPT09IDUgPyBhWzBdIDogdmFycztcbiAgICB9XG5cbiAgICBhID0gKGVuZFZhbHVlICsgXCJcIikuc3BsaXQoXCIgXCIpO1xuICAgIHZhcnMgPSB7fTtcbiAgICBwcm9wcy5mb3JFYWNoKGZ1bmN0aW9uIChwcm9wLCBpKSB7XG4gICAgICByZXR1cm4gdmFyc1twcm9wXSA9IGFbaV0gPSBhW2ldIHx8IGFbKGkgLSAxKSAvIDIgfCAwXTtcbiAgICB9KTtcbiAgICBwbHVnaW4uaW5pdCh0YXJnZXQsIHZhcnMsIHR3ZWVuKTtcbiAgfTtcbn0pO1xuXG5leHBvcnQgdmFyIENTU1BsdWdpbiA9IHtcbiAgbmFtZTogXCJjc3NcIixcbiAgcmVnaXN0ZXI6IF9pbml0Q29yZSxcbiAgdGFyZ2V0VGVzdDogZnVuY3Rpb24gdGFyZ2V0VGVzdCh0YXJnZXQpIHtcbiAgICByZXR1cm4gdGFyZ2V0LnN0eWxlICYmIHRhcmdldC5ub2RlVHlwZTtcbiAgfSxcbiAgaW5pdDogZnVuY3Rpb24gaW5pdCh0YXJnZXQsIHZhcnMsIHR3ZWVuLCBpbmRleCwgdGFyZ2V0cykge1xuICAgIHZhciBwcm9wcyA9IHRoaXMuX3Byb3BzLFxuICAgICAgICBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgICAgc3RhcnRBdCA9IHR3ZWVuLnZhcnMuc3RhcnRBdCxcbiAgICAgICAgc3RhcnRWYWx1ZSxcbiAgICAgICAgZW5kVmFsdWUsXG4gICAgICAgIGVuZE51bSxcbiAgICAgICAgc3RhcnROdW0sXG4gICAgICAgIHR5cGUsXG4gICAgICAgIHNwZWNpYWxQcm9wLFxuICAgICAgICBwLFxuICAgICAgICBzdGFydFVuaXQsXG4gICAgICAgIGVuZFVuaXQsXG4gICAgICAgIHJlbGF0aXZlLFxuICAgICAgICBpc1RyYW5zZm9ybVJlbGF0ZWQsXG4gICAgICAgIHRyYW5zZm9ybVByb3BUd2VlbixcbiAgICAgICAgY2FjaGUsXG4gICAgICAgIHNtb290aCxcbiAgICAgICAgaGFzUHJpb3JpdHksXG4gICAgICAgIGlubGluZVByb3BzLFxuICAgICAgICBmaW5hbFRyYW5zZm9ybVZhbHVlO1xuICAgIF9wbHVnaW5Jbml0dGVkIHx8IF9pbml0Q29yZSgpOyAvLyB3ZSBtYXkgY2FsbCBpbml0KCkgbXVsdGlwbGUgdGltZXMgb24gdGhlIHNhbWUgcGx1Z2luIGluc3RhbmNlLCBsaWtlIHdoZW4gYWRkaW5nIHNwZWNpYWwgcHJvcGVydGllcywgc28gbWFrZSBzdXJlIHdlIGRvbid0IG92ZXJ3cml0ZSB0aGUgcmV2ZXJ0IGRhdGEgb3IgaW5saW5lUHJvcHNcblxuICAgIHRoaXMuc3R5bGVzID0gdGhpcy5zdHlsZXMgfHwgX2dldFN0eWxlU2F2ZXIodGFyZ2V0KTtcbiAgICBpbmxpbmVQcm9wcyA9IHRoaXMuc3R5bGVzLnByb3BzO1xuICAgIHRoaXMudHdlZW4gPSB0d2VlbjtcblxuICAgIGZvciAocCBpbiB2YXJzKSB7XG4gICAgICBpZiAocCA9PT0gXCJhdXRvUm91bmRcIikge1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgZW5kVmFsdWUgPSB2YXJzW3BdO1xuXG4gICAgICBpZiAoX3BsdWdpbnNbcF0gJiYgX2NoZWNrUGx1Z2luKHAsIHZhcnMsIHR3ZWVuLCBpbmRleCwgdGFyZ2V0LCB0YXJnZXRzKSkge1xuICAgICAgICAvLyBwbHVnaW5zXG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICB0eXBlID0gdHlwZW9mIGVuZFZhbHVlO1xuICAgICAgc3BlY2lhbFByb3AgPSBfc3BlY2lhbFByb3BzW3BdO1xuXG4gICAgICBpZiAodHlwZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICAgIGVuZFZhbHVlID0gZW5kVmFsdWUuY2FsbCh0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cyk7XG4gICAgICAgIHR5cGUgPSB0eXBlb2YgZW5kVmFsdWU7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlID09PSBcInN0cmluZ1wiICYmIH5lbmRWYWx1ZS5pbmRleE9mKFwicmFuZG9tKFwiKSkge1xuICAgICAgICBlbmRWYWx1ZSA9IF9yZXBsYWNlUmFuZG9tKGVuZFZhbHVlKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHNwZWNpYWxQcm9wKSB7XG4gICAgICAgIHNwZWNpYWxQcm9wKHRoaXMsIHRhcmdldCwgcCwgZW5kVmFsdWUsIHR3ZWVuKSAmJiAoaGFzUHJpb3JpdHkgPSAxKTtcbiAgICAgIH0gZWxzZSBpZiAocC5zdWJzdHIoMCwgMikgPT09IFwiLS1cIikge1xuICAgICAgICAvL0NTUyB2YXJpYWJsZVxuICAgICAgICBzdGFydFZhbHVlID0gKGdldENvbXB1dGVkU3R5bGUodGFyZ2V0KS5nZXRQcm9wZXJ0eVZhbHVlKHApICsgXCJcIikudHJpbSgpO1xuICAgICAgICBlbmRWYWx1ZSArPSBcIlwiO1xuICAgICAgICBfY29sb3JFeHAubGFzdEluZGV4ID0gMDtcblxuICAgICAgICBpZiAoIV9jb2xvckV4cC50ZXN0KHN0YXJ0VmFsdWUpKSB7XG4gICAgICAgICAgLy8gY29sb3JzIGRvbid0IGhhdmUgdW5pdHNcbiAgICAgICAgICBzdGFydFVuaXQgPSBnZXRVbml0KHN0YXJ0VmFsdWUpO1xuICAgICAgICAgIGVuZFVuaXQgPSBnZXRVbml0KGVuZFZhbHVlKTtcbiAgICAgICAgICBlbmRVbml0ID8gc3RhcnRVbml0ICE9PSBlbmRVbml0ICYmIChzdGFydFZhbHVlID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwLCBzdGFydFZhbHVlLCBlbmRVbml0KSArIGVuZFVuaXQpIDogc3RhcnRVbml0ICYmIChlbmRWYWx1ZSArPSBzdGFydFVuaXQpO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5hZGQoc3R5bGUsIFwic2V0UHJvcGVydHlcIiwgc3RhcnRWYWx1ZSwgZW5kVmFsdWUsIGluZGV4LCB0YXJnZXRzLCAwLCAwLCBwKTtcbiAgICAgICAgcHJvcHMucHVzaChwKTtcbiAgICAgICAgaW5saW5lUHJvcHMucHVzaChwLCAwLCBzdHlsZVtwXSk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGUgIT09IFwidW5kZWZpbmVkXCIpIHtcbiAgICAgICAgaWYgKHN0YXJ0QXQgJiYgcCBpbiBzdGFydEF0KSB7XG4gICAgICAgICAgLy8gaW4gY2FzZSBzb21lb25lIGhhcmQtY29kZXMgYSBjb21wbGV4IHZhbHVlIGFzIHRoZSBzdGFydCwgbGlrZSB0b3A6IFwiY2FsYygydmggLyAyKVwiLiBXaXRob3V0IHRoaXMsIGl0J2QgdXNlIHRoZSBjb21wdXRlZCB2YWx1ZSAoYWx3YXlzIGluIHB4KVxuICAgICAgICAgIHN0YXJ0VmFsdWUgPSB0eXBlb2Ygc3RhcnRBdFtwXSA9PT0gXCJmdW5jdGlvblwiID8gc3RhcnRBdFtwXS5jYWxsKHR3ZWVuLCBpbmRleCwgdGFyZ2V0LCB0YXJnZXRzKSA6IHN0YXJ0QXRbcF07XG4gICAgICAgICAgX2lzU3RyaW5nKHN0YXJ0VmFsdWUpICYmIH5zdGFydFZhbHVlLmluZGV4T2YoXCJyYW5kb20oXCIpICYmIChzdGFydFZhbHVlID0gX3JlcGxhY2VSYW5kb20oc3RhcnRWYWx1ZSkpO1xuICAgICAgICAgIGdldFVuaXQoc3RhcnRWYWx1ZSArIFwiXCIpIHx8IHN0YXJ0VmFsdWUgPT09IFwiYXV0b1wiIHx8IChzdGFydFZhbHVlICs9IF9jb25maWcudW5pdHNbcF0gfHwgZ2V0VW5pdChfZ2V0KHRhcmdldCwgcCkpIHx8IFwiXCIpOyAvLyBmb3IgY2FzZXMgd2hlbiBzb21lb25lIHBhc3NlcyBpbiBhIHVuaXRsZXNzIHZhbHVlIGxpa2Uge3g6IDEwMH07IGlmIHdlIHRyeSBzZXR0aW5nIHRyYW5zbGF0ZSgxMDAsIDBweCkgaXQgd29uJ3Qgd29yay5cblxuICAgICAgICAgIChzdGFydFZhbHVlICsgXCJcIikuY2hhckF0KDEpID09PSBcIj1cIiAmJiAoc3RhcnRWYWx1ZSA9IF9nZXQodGFyZ2V0LCBwKSk7IC8vIGNhbid0IHdvcmsgd2l0aCByZWxhdGl2ZSB2YWx1ZXNcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzdGFydFZhbHVlID0gX2dldCh0YXJnZXQsIHApO1xuICAgICAgICB9XG5cbiAgICAgICAgc3RhcnROdW0gPSBwYXJzZUZsb2F0KHN0YXJ0VmFsdWUpO1xuICAgICAgICByZWxhdGl2ZSA9IHR5cGUgPT09IFwic3RyaW5nXCIgJiYgZW5kVmFsdWUuY2hhckF0KDEpID09PSBcIj1cIiAmJiBlbmRWYWx1ZS5zdWJzdHIoMCwgMik7XG4gICAgICAgIHJlbGF0aXZlICYmIChlbmRWYWx1ZSA9IGVuZFZhbHVlLnN1YnN0cigyKSk7XG4gICAgICAgIGVuZE51bSA9IHBhcnNlRmxvYXQoZW5kVmFsdWUpO1xuXG4gICAgICAgIGlmIChwIGluIF9wcm9wZXJ0eUFsaWFzZXMpIHtcbiAgICAgICAgICBpZiAocCA9PT0gXCJhdXRvQWxwaGFcIikge1xuICAgICAgICAgICAgLy9zcGVjaWFsIGNhc2Ugd2hlcmUgd2UgY29udHJvbCB0aGUgdmlzaWJpbGl0eSBhbG9uZyB3aXRoIG9wYWNpdHkuIFdlIHN0aWxsIGFsbG93IHRoZSBvcGFjaXR5IHZhbHVlIHRvIHBhc3MgdGhyb3VnaCBhbmQgZ2V0IHR3ZWVuZWQuXG4gICAgICAgICAgICBpZiAoc3RhcnROdW0gPT09IDEgJiYgX2dldCh0YXJnZXQsIFwidmlzaWJpbGl0eVwiKSA9PT0gXCJoaWRkZW5cIiAmJiBlbmROdW0pIHtcbiAgICAgICAgICAgICAgLy9pZiB2aXNpYmlsaXR5IGlzIGluaXRpYWxseSBzZXQgdG8gXCJoaWRkZW5cIiwgd2Ugc2hvdWxkIGludGVycHJldCB0aGF0IGFzIGludGVudCB0byBtYWtlIG9wYWNpdHkgMCAoYSBjb252ZW5pZW5jZSlcbiAgICAgICAgICAgICAgc3RhcnROdW0gPSAwO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpbmxpbmVQcm9wcy5wdXNoKFwidmlzaWJpbGl0eVwiLCAwLCBzdHlsZS52aXNpYmlsaXR5KTtcblxuICAgICAgICAgICAgX2FkZE5vblR3ZWVuaW5nUFQodGhpcywgc3R5bGUsIFwidmlzaWJpbGl0eVwiLCBzdGFydE51bSA/IFwiaW5oZXJpdFwiIDogXCJoaWRkZW5cIiwgZW5kTnVtID8gXCJpbmhlcml0XCIgOiBcImhpZGRlblwiLCAhZW5kTnVtKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAocCAhPT0gXCJzY2FsZVwiICYmIHAgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICAgICAgICAgIHAgPSBfcHJvcGVydHlBbGlhc2VzW3BdO1xuICAgICAgICAgICAgfnAuaW5kZXhPZihcIixcIikgJiYgKHAgPSBwLnNwbGl0KFwiLFwiKVswXSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaXNUcmFuc2Zvcm1SZWxhdGVkID0gcCBpbiBfdHJhbnNmb3JtUHJvcHM7IC8vLS0tIFRSQU5TRk9STS1SRUxBVEVEIC0tLVxuXG4gICAgICAgIGlmIChpc1RyYW5zZm9ybVJlbGF0ZWQpIHtcbiAgICAgICAgICB0aGlzLnN0eWxlcy5zYXZlKHApO1xuICAgICAgICAgIGZpbmFsVHJhbnNmb3JtVmFsdWUgPSBlbmRWYWx1ZTsgLy8gdGhpcyBpcyBhbHdheXMgdGhlIHNhbWUgYXMgZW5kVmFsdWUgZXhjZXB0IHdoZW4gaXQncyBhIHZhcigtLSkgdmFsdWUsIGluIHdoaWNoIGNhc2Ugd2UgbmVlZCB0byBjYWxjdWxhdGUgdGhlIGVuZCB2YWx1ZS5cblxuICAgICAgICAgIGlmICh0eXBlID09PSBcInN0cmluZ1wiICYmIGVuZFZhbHVlLnN1YnN0cmluZygwLCA2KSA9PT0gXCJ2YXIoLS1cIikge1xuICAgICAgICAgICAgZW5kVmFsdWUgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIGVuZFZhbHVlLnN1YnN0cmluZyg0LCBlbmRWYWx1ZS5pbmRleE9mKFwiKVwiKSkpO1xuXG4gICAgICAgICAgICBpZiAoZW5kVmFsdWUuc3Vic3RyaW5nKDAsIDUpID09PSBcImNhbGMoXCIpIHtcbiAgICAgICAgICAgICAgdmFyIG9yaWdQZXJzcGVjdGl2ZSA9IHRhcmdldC5zdHlsZS5wZXJzcGVjdGl2ZTtcbiAgICAgICAgICAgICAgdGFyZ2V0LnN0eWxlLnBlcnNwZWN0aXZlID0gZW5kVmFsdWU7XG4gICAgICAgICAgICAgIGVuZFZhbHVlID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBcInBlcnNwZWN0aXZlXCIpO1xuICAgICAgICAgICAgICBvcmlnUGVyc3BlY3RpdmUgPyB0YXJnZXQuc3R5bGUucGVyc3BlY3RpdmUgPSBvcmlnUGVyc3BlY3RpdmUgOiBfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBcInBlcnNwZWN0aXZlXCIpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBlbmROdW0gPSBwYXJzZUZsb2F0KGVuZFZhbHVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIXRyYW5zZm9ybVByb3BUd2Vlbikge1xuICAgICAgICAgICAgY2FjaGUgPSB0YXJnZXQuX2dzYXA7XG4gICAgICAgICAgICBjYWNoZS5yZW5kZXJUcmFuc2Zvcm0gJiYgIXZhcnMucGFyc2VUcmFuc2Zvcm0gfHwgX3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgdmFycy5wYXJzZVRyYW5zZm9ybSk7IC8vIGlmLCBmb3IgZXhhbXBsZSwgZ3NhcC5zZXQoLi4uIHt0cmFuc2Zvcm06XCJ0cmFuc2xhdGVYKDUwdncpXCJ9KSwgdGhlIF9nZXQoKSBjYWxsIGRvZXNuJ3QgcGFyc2UgdGhlIHRyYW5zZm9ybSwgdGh1cyBjYWNoZS5yZW5kZXJUcmFuc2Zvcm0gd29uJ3QgYmUgc2V0IHlldCBzbyBmb3JjZSB0aGUgcGFyc2luZyBvZiB0aGUgdHJhbnNmb3JtIGhlcmUuXG5cbiAgICAgICAgICAgIHNtb290aCA9IHZhcnMuc21vb3RoT3JpZ2luICE9PSBmYWxzZSAmJiBjYWNoZS5zbW9vdGg7XG4gICAgICAgICAgICB0cmFuc2Zvcm1Qcm9wVHdlZW4gPSB0aGlzLl9wdCA9IG5ldyBQcm9wVHdlZW4odGhpcy5fcHQsIHN0eWxlLCBfdHJhbnNmb3JtUHJvcCwgMCwgMSwgY2FjaGUucmVuZGVyVHJhbnNmb3JtLCBjYWNoZSwgMCwgLTEpOyAvL3RoZSBmaXJzdCB0aW1lIHRocm91Z2gsIGNyZWF0ZSB0aGUgcmVuZGVyaW5nIFByb3BUd2VlbiBzbyB0aGF0IGl0IHJ1bnMgTEFTVCAoaW4gdGhlIGxpbmtlZCBsaXN0LCB3ZSBrZWVwIGFkZGluZyB0byB0aGUgYmVnaW5uaW5nKVxuXG4gICAgICAgICAgICB0cmFuc2Zvcm1Qcm9wVHdlZW4uZGVwID0gMTsgLy9mbGFnIGl0IGFzIGRlcGVuZGVudCBzbyB0aGF0IGlmIHRoaW5ncyBnZXQga2lsbGVkL292ZXJ3cml0dGVuIGFuZCB0aGlzIGlzIHRoZSBvbmx5IFByb3BUd2VlbiBsZWZ0LCB3ZSBjYW4gc2FmZWx5IGtpbGwgdGhlIHdob2xlIHR3ZWVuLlxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChwID09PSBcInNjYWxlXCIpIHtcbiAgICAgICAgICAgIHRoaXMuX3B0ID0gbmV3IFByb3BUd2Vlbih0aGlzLl9wdCwgY2FjaGUsIFwic2NhbGVZXCIsIGNhY2hlLnNjYWxlWSwgKHJlbGF0aXZlID8gX3BhcnNlUmVsYXRpdmUoY2FjaGUuc2NhbGVZLCByZWxhdGl2ZSArIGVuZE51bSkgOiBlbmROdW0pIC0gY2FjaGUuc2NhbGVZIHx8IDAsIF9yZW5kZXJDU1NQcm9wKTtcbiAgICAgICAgICAgIHRoaXMuX3B0LnUgPSAwO1xuICAgICAgICAgICAgcHJvcHMucHVzaChcInNjYWxlWVwiLCBwKTtcbiAgICAgICAgICAgIHAgKz0gXCJYXCI7XG4gICAgICAgICAgfSBlbHNlIGlmIChwID09PSBcInRyYW5zZm9ybU9yaWdpblwiKSB7XG4gICAgICAgICAgICBpbmxpbmVQcm9wcy5wdXNoKF90cmFuc2Zvcm1PcmlnaW5Qcm9wLCAwLCBzdHlsZVtfdHJhbnNmb3JtT3JpZ2luUHJvcF0pO1xuICAgICAgICAgICAgZW5kVmFsdWUgPSBfY29udmVydEtleXdvcmRzVG9QZXJjZW50YWdlcyhlbmRWYWx1ZSk7IC8vaW4gY2FzZSBzb21ldGhpbmcgbGlrZSBcImxlZnQgdG9wXCIgb3IgXCJib3R0b20gcmlnaHRcIiBpcyBwYXNzZWQgaW4uIENvbnZlcnQgdG8gcGVyY2VudGFnZXMuXG5cbiAgICAgICAgICAgIGlmIChjYWNoZS5zdmcpIHtcbiAgICAgICAgICAgICAgX2FwcGx5U1ZHT3JpZ2luKHRhcmdldCwgZW5kVmFsdWUsIDAsIHNtb290aCwgMCwgdGhpcyk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBlbmRVbml0ID0gcGFyc2VGbG9hdChlbmRWYWx1ZS5zcGxpdChcIiBcIilbMl0pIHx8IDA7IC8vaGFuZGxlIHRoZSB6T3JpZ2luIHNlcGFyYXRlbHkhXG5cbiAgICAgICAgICAgICAgZW5kVW5pdCAhPT0gY2FjaGUuek9yaWdpbiAmJiBfYWRkTm9uVHdlZW5pbmdQVCh0aGlzLCBjYWNoZSwgXCJ6T3JpZ2luXCIsIGNhY2hlLnpPcmlnaW4sIGVuZFVuaXQpO1xuXG4gICAgICAgICAgICAgIF9hZGROb25Ud2VlbmluZ1BUKHRoaXMsIHN0eWxlLCBwLCBfZmlyc3RUd29Pbmx5KHN0YXJ0VmFsdWUpLCBfZmlyc3RUd29Pbmx5KGVuZFZhbHVlKSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCA9PT0gXCJzdmdPcmlnaW5cIikge1xuICAgICAgICAgICAgX2FwcGx5U1ZHT3JpZ2luKHRhcmdldCwgZW5kVmFsdWUsIDEsIHNtb290aCwgMCwgdGhpcyk7XG5cbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCBpbiBfcm90YXRpb25hbFByb3BlcnRpZXMpIHtcbiAgICAgICAgICAgIF9hZGRSb3RhdGlvbmFsUHJvcFR3ZWVuKHRoaXMsIGNhY2hlLCBwLCBzdGFydE51bSwgcmVsYXRpdmUgPyBfcGFyc2VSZWxhdGl2ZShzdGFydE51bSwgcmVsYXRpdmUgKyBlbmRWYWx1ZSkgOiBlbmRWYWx1ZSk7XG5cbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCA9PT0gXCJzbW9vdGhPcmlnaW5cIikge1xuICAgICAgICAgICAgX2FkZE5vblR3ZWVuaW5nUFQodGhpcywgY2FjaGUsIFwic21vb3RoXCIsIGNhY2hlLnNtb290aCwgZW5kVmFsdWUpO1xuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgPT09IFwiZm9yY2UzRFwiKSB7XG4gICAgICAgICAgICBjYWNoZVtwXSA9IGVuZFZhbHVlO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfSBlbHNlIGlmIChwID09PSBcInRyYW5zZm9ybVwiKSB7XG4gICAgICAgICAgICBfYWRkUmF3VHJhbnNmb3JtUFRzKHRoaXMsIGVuZFZhbHVlLCB0YXJnZXQpO1xuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoIShwIGluIHN0eWxlKSkge1xuICAgICAgICAgIHAgPSBfY2hlY2tQcm9wUHJlZml4KHApIHx8IHA7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoaXNUcmFuc2Zvcm1SZWxhdGVkIHx8IChlbmROdW0gfHwgZW5kTnVtID09PSAwKSAmJiAoc3RhcnROdW0gfHwgc3RhcnROdW0gPT09IDApICYmICFfY29tcGxleEV4cC50ZXN0KGVuZFZhbHVlKSAmJiBwIGluIHN0eWxlKSB7XG4gICAgICAgICAgc3RhcnRVbml0ID0gKHN0YXJ0VmFsdWUgKyBcIlwiKS5zdWJzdHIoKHN0YXJ0TnVtICsgXCJcIikubGVuZ3RoKTtcbiAgICAgICAgICBlbmROdW0gfHwgKGVuZE51bSA9IDApOyAvLyBwcm90ZWN0IGFnYWluc3QgTmFOXG5cbiAgICAgICAgICBlbmRVbml0ID0gZ2V0VW5pdChlbmRWYWx1ZSkgfHwgKHAgaW4gX2NvbmZpZy51bml0cyA/IF9jb25maWcudW5pdHNbcF0gOiBzdGFydFVuaXQpO1xuICAgICAgICAgIHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCAmJiAoc3RhcnROdW0gPSBfY29udmVydFRvVW5pdCh0YXJnZXQsIHAsIHN0YXJ0VmFsdWUsIGVuZFVuaXQpKTtcbiAgICAgICAgICB0aGlzLl9wdCA9IG5ldyBQcm9wVHdlZW4odGhpcy5fcHQsIGlzVHJhbnNmb3JtUmVsYXRlZCA/IGNhY2hlIDogc3R5bGUsIHAsIHN0YXJ0TnVtLCAocmVsYXRpdmUgPyBfcGFyc2VSZWxhdGl2ZShzdGFydE51bSwgcmVsYXRpdmUgKyBlbmROdW0pIDogZW5kTnVtKSAtIHN0YXJ0TnVtLCAhaXNUcmFuc2Zvcm1SZWxhdGVkICYmIChlbmRVbml0ID09PSBcInB4XCIgfHwgcCA9PT0gXCJ6SW5kZXhcIikgJiYgdmFycy5hdXRvUm91bmQgIT09IGZhbHNlID8gX3JlbmRlclJvdW5kZWRDU1NQcm9wIDogX3JlbmRlckNTU1Byb3ApO1xuICAgICAgICAgIHRoaXMuX3B0LnUgPSBlbmRVbml0IHx8IDA7XG5cbiAgICAgICAgICBpZiAoaXNUcmFuc2Zvcm1SZWxhdGVkICYmIGZpbmFsVHJhbnNmb3JtVmFsdWUgIT09IGVuZFZhbHVlKSB7XG4gICAgICAgICAgICB0aGlzLl9wdC5iID0gc3RhcnRWYWx1ZTtcbiAgICAgICAgICAgIHRoaXMuX3B0LmUgPSBmaW5hbFRyYW5zZm9ybVZhbHVlO1xuICAgICAgICAgICAgdGhpcy5fcHQuciA9IF9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZ0FuZEVuZDtcbiAgICAgICAgICB9IGVsc2UgaWYgKHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCAmJiBlbmRVbml0ICE9PSBcIiVcIikge1xuICAgICAgICAgICAgLy93aGVuIHRoZSB0d2VlbiBnb2VzIGFsbCB0aGUgd2F5IGJhY2sgdG8gdGhlIGJlZ2lubmluZywgd2UgbmVlZCB0byByZXZlcnQgaXQgdG8gdGhlIE9MRC9PUklHSU5BTCB2YWx1ZSAod2l0aCB0aG9zZSB1bml0cykuIFdlIHJlY29yZCB0aGF0IGFzIGEgXCJiXCIgKGJlZ2lubmluZykgcHJvcGVydHkgYW5kIHBvaW50IHRvIGEgcmVuZGVyIG1ldGhvZCB0aGF0IGhhbmRsZXMgdGhhdC4gKHBlcmZvcm1hbmNlIG9wdGltaXphdGlvbilcbiAgICAgICAgICAgIHRoaXMuX3B0LmIgPSBzdGFydFZhbHVlO1xuICAgICAgICAgICAgdGhpcy5fcHQuciA9IF9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZztcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoIShwIGluIHN0eWxlKSkge1xuICAgICAgICAgIGlmIChwIGluIHRhcmdldCkge1xuICAgICAgICAgICAgLy9tYXliZSBpdCdzIG5vdCBhIHN0eWxlIC0gaXQgY291bGQgYmUgYSBwcm9wZXJ0eSBhZGRlZCBkaXJlY3RseSB0byBhbiBlbGVtZW50IGluIHdoaWNoIGNhc2Ugd2UnbGwgdHJ5IHRvIGFuaW1hdGUgdGhhdC5cbiAgICAgICAgICAgIHRoaXMuYWRkKHRhcmdldCwgcCwgc3RhcnRWYWx1ZSB8fCB0YXJnZXRbcF0sIHJlbGF0aXZlID8gcmVsYXRpdmUgKyBlbmRWYWx1ZSA6IGVuZFZhbHVlLCBpbmRleCwgdGFyZ2V0cyk7XG4gICAgICAgICAgfSBlbHNlIGlmIChwICE9PSBcInBhcnNlVHJhbnNmb3JtXCIpIHtcbiAgICAgICAgICAgIF9taXNzaW5nUGx1Z2luKHAsIGVuZFZhbHVlKTtcblxuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIF90d2VlbkNvbXBsZXhDU1NTdHJpbmcuY2FsbCh0aGlzLCB0YXJnZXQsIHAsIHN0YXJ0VmFsdWUsIHJlbGF0aXZlID8gcmVsYXRpdmUgKyBlbmRWYWx1ZSA6IGVuZFZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlzVHJhbnNmb3JtUmVsYXRlZCB8fCAocCBpbiBzdHlsZSA/IGlubGluZVByb3BzLnB1c2gocCwgMCwgc3R5bGVbcF0pIDogdHlwZW9mIHRhcmdldFtwXSA9PT0gXCJmdW5jdGlvblwiID8gaW5saW5lUHJvcHMucHVzaChwLCAyLCB0YXJnZXRbcF0oKSkgOiBpbmxpbmVQcm9wcy5wdXNoKHAsIDEsIHN0YXJ0VmFsdWUgfHwgdGFyZ2V0W3BdKSk7XG4gICAgICAgIHByb3BzLnB1c2gocCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaGFzUHJpb3JpdHkgJiYgX3NvcnRQcm9wVHdlZW5zQnlQcmlvcml0eSh0aGlzKTtcbiAgfSxcbiAgcmVuZGVyOiBmdW5jdGlvbiByZW5kZXIocmF0aW8sIGRhdGEpIHtcbiAgICBpZiAoZGF0YS50d2Vlbi5fdGltZSB8fCAhX3JldmVydGluZygpKSB7XG4gICAgICB2YXIgcHQgPSBkYXRhLl9wdDtcblxuICAgICAgd2hpbGUgKHB0KSB7XG4gICAgICAgIHB0LnIocmF0aW8sIHB0LmQpO1xuICAgICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBkYXRhLnN0eWxlcy5yZXZlcnQoKTtcbiAgICB9XG4gIH0sXG4gIGdldDogX2dldCxcbiAgYWxpYXNlczogX3Byb3BlcnR5QWxpYXNlcyxcbiAgZ2V0U2V0dGVyOiBmdW5jdGlvbiBnZXRTZXR0ZXIodGFyZ2V0LCBwcm9wZXJ0eSwgcGx1Z2luKSB7XG4gICAgLy9yZXR1cm5zIGEgc2V0dGVyIGZ1bmN0aW9uIHRoYXQgYWNjZXB0cyB0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSBhbmQgYXBwbGllcyBpdCBhY2NvcmRpbmdseS4gUmVtZW1iZXIsIHByb3BlcnRpZXMgbGlrZSBcInhcIiBhcmVuJ3QgYXMgc2ltcGxlIGFzIHRhcmdldC5zdHlsZS5wcm9wZXJ0eSA9IHZhbHVlIGJlY2F1c2UgdGhleSd2ZSBnb3QgdG8gYmUgYXBwbGllZCB0byBhIHByb3h5IG9iamVjdCBhbmQgdGhlbiBtZXJnZWQgaW50byBhIHRyYW5zZm9ybSBzdHJpbmcgaW4gYSByZW5kZXJlci5cbiAgICB2YXIgcCA9IF9wcm9wZXJ0eUFsaWFzZXNbcHJvcGVydHldO1xuICAgIHAgJiYgcC5pbmRleE9mKFwiLFwiKSA8IDAgJiYgKHByb3BlcnR5ID0gcCk7XG4gICAgcmV0dXJuIHByb3BlcnR5IGluIF90cmFuc2Zvcm1Qcm9wcyAmJiBwcm9wZXJ0eSAhPT0gX3RyYW5zZm9ybU9yaWdpblByb3AgJiYgKHRhcmdldC5fZ3NhcC54IHx8IF9nZXQodGFyZ2V0LCBcInhcIikpID8gcGx1Z2luICYmIF9yZWNlbnRTZXR0ZXJQbHVnaW4gPT09IHBsdWdpbiA/IHByb3BlcnR5ID09PSBcInNjYWxlXCIgPyBfc2V0dGVyU2NhbGUgOiBfc2V0dGVyVHJhbnNmb3JtIDogKF9yZWNlbnRTZXR0ZXJQbHVnaW4gPSBwbHVnaW4gfHwge30pICYmIChwcm9wZXJ0eSA9PT0gXCJzY2FsZVwiID8gX3NldHRlclNjYWxlV2l0aFJlbmRlciA6IF9zZXR0ZXJUcmFuc2Zvcm1XaXRoUmVuZGVyKSA6IHRhcmdldC5zdHlsZSAmJiAhX2lzVW5kZWZpbmVkKHRhcmdldC5zdHlsZVtwcm9wZXJ0eV0pID8gX3NldHRlckNTU1N0eWxlIDogfnByb3BlcnR5LmluZGV4T2YoXCItXCIpID8gX3NldHRlckNTU1Byb3AgOiBfZ2V0U2V0dGVyKHRhcmdldCwgcHJvcGVydHkpO1xuICB9LFxuICBjb3JlOiB7XG4gICAgX3JlbW92ZVByb3BlcnR5OiBfcmVtb3ZlUHJvcGVydHksXG4gICAgX2dldE1hdHJpeDogX2dldE1hdHJpeFxuICB9XG59O1xuZ3NhcC51dGlscy5jaGVja1ByZWZpeCA9IF9jaGVja1Byb3BQcmVmaXg7XG5nc2FwLmNvcmUuZ2V0U3R5bGVTYXZlciA9IF9nZXRTdHlsZVNhdmVyO1xuXG4oZnVuY3Rpb24gKHBvc2l0aW9uQW5kU2NhbGUsIHJvdGF0aW9uLCBvdGhlcnMsIGFsaWFzZXMpIHtcbiAgdmFyIGFsbCA9IF9mb3JFYWNoTmFtZShwb3NpdGlvbkFuZFNjYWxlICsgXCIsXCIgKyByb3RhdGlvbiArIFwiLFwiICsgb3RoZXJzLCBmdW5jdGlvbiAobmFtZSkge1xuICAgIF90cmFuc2Zvcm1Qcm9wc1tuYW1lXSA9IDE7XG4gIH0pO1xuXG4gIF9mb3JFYWNoTmFtZShyb3RhdGlvbiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgICBfY29uZmlnLnVuaXRzW25hbWVdID0gXCJkZWdcIjtcbiAgICBfcm90YXRpb25hbFByb3BlcnRpZXNbbmFtZV0gPSAxO1xuICB9KTtcblxuICBfcHJvcGVydHlBbGlhc2VzW2FsbFsxM11dID0gcG9zaXRpb25BbmRTY2FsZSArIFwiLFwiICsgcm90YXRpb247XG5cbiAgX2ZvckVhY2hOYW1lKGFsaWFzZXMsIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgdmFyIHNwbGl0ID0gbmFtZS5zcGxpdChcIjpcIik7XG4gICAgX3Byb3BlcnR5QWxpYXNlc1tzcGxpdFsxXV0gPSBhbGxbc3BsaXRbMF1dO1xuICB9KTtcbn0pKFwieCx5LHosc2NhbGUsc2NhbGVYLHNjYWxlWSx4UGVyY2VudCx5UGVyY2VudFwiLCBcInJvdGF0aW9uLHJvdGF0aW9uWCxyb3RhdGlvblksc2tld1gsc2tld1lcIiwgXCJ0cmFuc2Zvcm0sdHJhbnNmb3JtT3JpZ2luLHN2Z09yaWdpbixmb3JjZTNELHNtb290aE9yaWdpbix0cmFuc2Zvcm1QZXJzcGVjdGl2ZVwiLCBcIjA6dHJhbnNsYXRlWCwxOnRyYW5zbGF0ZVksMjp0cmFuc2xhdGVaLDg6cm90YXRlLDg6cm90YXRpb25aLDg6cm90YXRlWiw5OnJvdGF0ZVgsMTA6cm90YXRlWVwiKTtcblxuX2ZvckVhY2hOYW1lKFwieCx5LHosdG9wLHJpZ2h0LGJvdHRvbSxsZWZ0LHdpZHRoLGhlaWdodCxmb250U2l6ZSxwYWRkaW5nLG1hcmdpbixwZXJzcGVjdGl2ZVwiLCBmdW5jdGlvbiAobmFtZSkge1xuICBfY29uZmlnLnVuaXRzW25hbWVdID0gXCJweFwiO1xufSk7XG5cbmdzYXAucmVnaXN0ZXJQbHVnaW4oQ1NTUGx1Z2luKTtcbmV4cG9ydCB7IENTU1BsdWdpbiBhcyBkZWZhdWx0LCBfZ2V0QkJveCwgX2NyZWF0ZUVsZW1lbnQsIF9jaGVja1Byb3BQcmVmaXggYXMgY2hlY2tQcmVmaXggfTsiLCAiaW1wb3J0IHsgZ3NhcCwgUG93ZXIwLCBQb3dlcjEsIFBvd2VyMiwgUG93ZXIzLCBQb3dlcjQsIExpbmVhciwgUXVhZCwgQ3ViaWMsIFF1YXJ0LCBRdWludCwgU3Ryb25nLCBFbGFzdGljLCBCYWNrLCBTdGVwcGVkRWFzZSwgQm91bmNlLCBTaW5lLCBFeHBvLCBDaXJjLCBUd2VlbkxpdGUsIFRpbWVsaW5lTGl0ZSwgVGltZWxpbmVNYXggfSBmcm9tIFwiLi9nc2FwLWNvcmUuanNcIjtcbmltcG9ydCB7IENTU1BsdWdpbiB9IGZyb20gXCIuL0NTU1BsdWdpbi5qc1wiO1xudmFyIGdzYXBXaXRoQ1NTID0gZ3NhcC5yZWdpc3RlclBsdWdpbihDU1NQbHVnaW4pIHx8IGdzYXAsXG4gICAgLy8gdG8gcHJvdGVjdCBmcm9tIHRyZWUgc2hha2luZ1xuVHdlZW5NYXhXaXRoQ1NTID0gZ3NhcFdpdGhDU1MuY29yZS5Ud2VlbjtcbmV4cG9ydCB7IGdzYXBXaXRoQ1NTIGFzIGdzYXAsIGdzYXBXaXRoQ1NTIGFzIGRlZmF1bHQsIENTU1BsdWdpbiwgVHdlZW5NYXhXaXRoQ1NTIGFzIFR3ZWVuTWF4LCBUd2VlbkxpdGUsIFRpbWVsaW5lTWF4LCBUaW1lbGluZUxpdGUsIFBvd2VyMCwgUG93ZXIxLCBQb3dlcjIsIFBvd2VyMywgUG93ZXI0LCBMaW5lYXIsIFF1YWQsIEN1YmljLCBRdWFydCwgUXVpbnQsIFN0cm9uZywgRWxhc3RpYywgQmFjaywgU3RlcHBlZEVhc2UsIEJvdW5jZSwgU2luZSwgRXhwbywgQ2lyYyB9OyIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEVzc2F5Q2FzZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVTU0FZX1NUQUNLOiBFc3NheUNhc2VbXSA9IFtcbiAge1xuICAgIGlkOiAnY2FzZS0wMScsXG4gICAgY2FzZU51bWJlcjogJ01FTU8gIzAxJyxcbiAgICBwdWJsaWNhdGlvbjogJ1RIRSBDT1JQT1JBVEUgQ0hST05JQ0xFJyxcbiAgICBpc3N1ZURhdGU6ICdWT0wuIFhJViBcdTAwQjcgT0NUIDE5NjgnLFxuICAgIGhlYWRsaW5lOiAnV2h5IEV2ZXJ5IDUtTWludXRlIENoZWNrLUluIERlc2VydmVzIGEgVGhyZWUtRGF5IE9mZnNpdGUgU3VtbWl0JyxcbiAgICB4cmF5SGVhZGxpbmU6ICdbWC1SQVldIEEgTWFuaWZlc3RvIGZvciBUdXJuaW5nIE9uZSBFbWFpbCBJbnRvIGFuIEVudGlyZSBMb3N0IFdvcmt3ZWVrJyxcbiAgICBieWxpbmU6ICdCeSBCYXJuYWJ5IFAuIFN0ZXJsaW5nLCBDaGllZiBTeW5lcmd5IFN0cmF0ZWdpc3QnLFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICdUb28gbWFueSBtb2Rlcm4gb2ZmaWNlcyByZWNrbGVzc2x5IHNldHRsZSBzaW1wbGUgcXVlc3Rpb25zIHdpdGggYSBxdWljayBoYWxsd2F5IGNoYXQuIFRydWUgYWxpZ25tZW50IGJlZ2lucyB3aXRoICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjMS0xJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBiZWZvcmUgYW55b25lIGRhcmVzIHV0dGVyIGEgc2luZ2xlIHN0YXR1cyB1cGRhdGUuJyB9LFxuICAgICAgXSxcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICdDcml0aWNzIGNvbXBsYWluIHRoYXQgYmxvY2tpbmcgZm9ydHkgaG91cnMgb24gdGhlIGNhbGVuZGFyIGlzICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjMS0yJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4gWWV0IGhvdyBlbHNlIGNhbiBsZWFkZXJzaGlwIGp1c3RpZnkgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2MxLTMnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnPycgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjdWVzOiB7XG4gICAgICAnYzEtMSc6IHtcbiAgICAgICAgaWQ6ICdjMS0xJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICdhIGJyaXNrIDQyLWhvdXIgcHJlLWFsaWdubWVudCB3b3Jrc2hvcCcsXG4gICAgICAgIHhyYXlUZXh0OiAnNDIgaG91cnMgb2Ygc2xpZGVzIHRvIGFuc3dlciBhIHllcy9ubyBxdWVzdGlvbicsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdXaWxkbHkgaW5mbGF0ZWQgZHVyYXRpb24hJyxcbiAgICAgICAgY29ycmVjdFRhZzogJ2h5cGVyYm9sZScsXG4gICAgICB9LFxuICAgICAgJ2MxLTInOiB7XG4gICAgICAgIGlkOiAnYzEtMicsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnbWVyZWx5IGEgbW9kZXN0IGluY29udmVuaWVuY2UgdG8gYW55b25lIGhvcGluZyB0byBmaW5pc2ggYWN0dWFsIHdvcmsnLFxuICAgICAgICB4cmF5VGV4dDogJ2NvbXBsZXRlbHkgb2JsaXRlcmF0ZXMgdGhlIGVudGlyZSB3ZWVrXFwncyBvdXRwdXQnLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnQ29taWNhbGx5IGRvd25wbGF5ZWQgaGFybScsXG4gICAgICAgIGNvcnJlY3RUYWc6ICd1bmRlcnN0YXRlbWVudCcsXG4gICAgICB9LFxuICAgICAgJ2MxLTMnOiB7XG4gICAgICAgIGlkOiAnYzEtMycsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnZGVwbG95aW5nIHR3ZWx2ZSB2aWNlIHByZXNpZGVudHMgdG8gZGViYXRlIHRoZSBmb250IG9uIHRoZSBhZ2VuZGEnLFxuICAgICAgICB4cmF5VGV4dDogJ2V4ZWN1dGl2ZSBibG9hdCBkaXNndWlzZWQgYXMgaGlnaCBzdHJhdGVneScsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdBYnN1cmRseSBvdmVyYmxvd24gc3RhZmZpbmcnLFxuICAgICAgICBjb3JyZWN0VGFnOiAnaHlwZXJib2xlJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBjb3JyZWN0SW50ZW50OiAnc2F0aXJlJyxcbiAgICBjb3JyZWN0VG9vbDogJ2V4YWdnZXJhdGlvbicsXG4gICAgdGFyZ2V0T3B0aW9uczogW1xuICAgICAgJ0VuZGxlc3MgY29ycG9yYXRlIG1lZXRpbmdzICYgYmxvYXRlZCBjYWxlbmRhcnMnLFxuICAgICAgJ0dyYXBoaWMgZGVzaWduZXJzIHdobyBjaG9vc2UgcmVhZGFibGUgZm9udHMnLFxuICAgICAgJ1JlbW90ZSBlbXBsb3llZXMgd2hvIHNraXAgb2ZmaWNlIGNvZmZlZScsXG4gICAgICAnTXVuaWNpcGFsIHRyYW5zaXQgc2NoZWR1bGVzIGR1cmluZyBydXNoIGhvdXInLFxuICAgIF0sXG4gICAgY29ycmVjdFRhcmdldEluZGV4OiAwLFxuICAgIGNyaXRpY05vdGU6XG4gICAgICAnSW5mbGF0aW5nIGEgZml2ZS1taW51dGUgY2hlY2staW4gaW50byBhIDQyLWhvdXIgc3VtbWl0IHdoaWxlIG1pbmltaXppbmcgdGhlIGxvc3Qgd29yayBhcyBhIFwibW9kZXN0IGluY29udmVuaWVuY2VcIiB1c2VzIGNsYXNzaWMgZXhhZ2dlcmF0aW9uIHRvIHNrZXdlciBwb2ludGxlc3MgbWVldGluZyBjdWx0dXJlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMDInLFxuICAgIGNhc2VOdW1iZXI6ICdNRU1PICMwMicsXG4gICAgcHVibGljYXRpb246ICdUSEUgQ0lWSUMgR0FaRVRURScsXG4gICAgaXNzdWVEYXRlOiAnVk9MLiBJWCBcdTAwQjcgTk9WIDE5NjgnLFxuICAgIGhlYWRsaW5lOiAnUHJvcG9zYWw6IFF1aWV0IEhvdXJzIGluIHRoZSBNdW5pY2lwYWwgTGlicmFyeSBSZWFkaW5nIFJvb20nLFxuICAgIHhyYXlIZWFkbGluZTogJ1tYLVJBWV0gRWFybmVzdCBDaXZpYyBQbGFuIFx1MjAxNCBObyBIaWRkZW4gSXJvbnkgRGV0ZWN0ZWQnLFxuICAgIGJ5bGluZTogJ0J5IENsYXJhIEhvbGxvd2F5LCBQdWJsaWMgTGlicmFyeSBCb2FyZCcsXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ0ZvbGxvd2luZyBmZWVkYmFjayBmcm9tIHN0dWRlbnRzIGFuZCBldmVuaW5nIHJlYWRlcnMsIHRoZSBib2FyZCByZWNvbW1lbmRzICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjMi0xJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBvbiB3ZWVrZGF5cyB0aHJvdWdob3V0IHRoZSBhY2FkZW1pYyB0ZXJtLicgfSxcbiAgICAgIF0sXG4gICAgICBbXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnVG8gc3VwcG9ydCB2aXNpdG9ycyB3aG8gbmVlZCB0byBzcGVhayBhbG91ZCwgdGhlIHJlbm92YXRpb24gaW5jbHVkZXMgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2MyLTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLCBhbG9uZ3NpZGUgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2MyLTMnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLicgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjdWVzOiB7XG4gICAgICAnYzItMSc6IHtcbiAgICAgICAgaWQ6ICdjMi0xJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICdkZXNpZ25hdGluZyB0aGUgbm9ydGggd2luZyBhcyBhIHNpbGVudCBzdHVkeSB6b25lIGFmdGVyIDI6MDAgUE0nLFxuICAgICAgICB4cmF5VGV4dDogJ2NsZWFyLCByZWFzb25hYmxlIGFmdGVybm9vbiBzY2hlZHVsZScsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdNZWFzdXJlZCAmIHNpbmNlcmUnLFxuICAgICAgICBjb3JyZWN0VGFnOiAnbGl0ZXJhbCcsXG4gICAgICB9LFxuICAgICAgJ2MyLTInOiB7XG4gICAgICAgIGlkOiAnYzItMicsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnaW5zdGFsbGluZyB0aHJlZSBzb3VuZHByb29mIGJvb3RocyBmb3IgcGF0cm9ucyB0YWtpbmcgcGhvbmUgY2FsbHMnLFxuICAgICAgICB4cmF5VGV4dDogJ3ByYWN0aWNhbCBhY2NvbW1vZGF0aW9uLCB6ZXJvIG1vY2tlcnknLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnUHJvcG9ydGlvbmF0ZSBzb2x1dGlvbicsXG4gICAgICAgIGNvcnJlY3RUYWc6ICdsaXRlcmFsJyxcbiAgICAgIH0sXG4gICAgICAnYzItMyc6IHtcbiAgICAgICAgaWQ6ICdjMi0zJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICdwb3N0aW5nIGNsZWFyIHNpZ25hZ2UgYXQgdGhlIGVudHJhbmNlIHRvIHJlbWluZCB2aXNpdG9ycyBvZiB0aGUgcG9saWN5JyxcbiAgICAgICAgeHJheVRleHQ6ICdkaXJlY3QgY2l2aWMgY29tbXVuaWNhdGlvbicsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdQbGFpbiBsaXRlcmFsIGludGVudCcsXG4gICAgICAgIGNvcnJlY3RUYWc6ICdsaXRlcmFsJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBjb3JyZWN0SW50ZW50OiAnZ2VudWluZScsXG4gICAgY29ycmVjdFRvb2w6ICdub25lJyxcbiAgICB0YXJnZXRPcHRpb25zOiBbXG4gICAgICAnUHJhY3RpY2FsIHBvbGljeSBmb3Igc2hhcmVkIHB1YmxpYyBzdHVkeSBzcGFjZXMnLFxuICAgICAgJ0Jvb2sgcHVibGlzaGVycyBjaGFyZ2luZyB0b28gbXVjaCBmb3IgcGFwZXJiYWNrcycsXG4gICAgICAnU3R1ZGVudHMgd2hvIHJlZnVzZSB0byB1c2UgZm91bnRhaW4gcGVucycsXG4gICAgICAnT3ZlcmJlYXJpbmcgY29ycG9yYXRlIG1pZGRsZSBtYW5hZ2VycycsXG4gICAgXSxcbiAgICBjb3JyZWN0VGFyZ2V0SW5kZXg6IDAsXG4gICAgY3JpdGljTm90ZTpcbiAgICAgICdLZWVwIHlvdXIgc2NhbHBlbCBzdGVhZHkhIEV2ZXJ5IHJlY29tbWVuZGF0aW9uIGhlcmUgaXMgbWVhc3VyZWQsIGNvbmNyZXRlLCBhbmQgc2luY2VyZVx1MjAxNGEgZ2VudWluZSBwcm9wb3NhbCB3aXRoIG5vIGlyb25pYyBnYXAgYmV0d2VlbiBzdXJmYWNlIHRleHQgYW5kIGludGVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlLTAzJyxcbiAgICBjYXNlTnVtYmVyOiAnTUVNTyAjMDMnLFxuICAgIHB1YmxpY2F0aW9uOiAnSFVTVExFIFFVQVJURVJMWScsXG4gICAgaXNzdWVEYXRlOiAnVk9MLiBJSUkgXHUwMEI3IEpBTiAxOTY5JyxcbiAgICBoZWFkbGluZTogJ0EgTW9kZXN0IEd1aWRlIHRvIE9wdGltaXppbmcgWW91ciBTbGVlcCBJbnRvIEJpbGxhYmxlIE1pY3JvLVNwcmludHMnLFxuICAgIHhyYXlIZWFkbGluZTogJ1tYLVJBWV0gVHVybmluZyBCYXNpYyBIdW1hbiBSZXN0IEludG8gYSBKb3lsZXNzIFNwcmVhZHNoZWV0JyxcbiAgICBieWxpbmU6ICdCeSBWYW5jZSBTdGVybGluZy1Dcm9zcywgUHJvZHVjdGl2aXR5IEV2YW5nZWxpc3QnLFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICdXaHkgd2FzdGUgZWlnaHQgZGFyayBob3VycyBseWluZyBob3Jpem9udGFsbHkgd2hlbiB5b3UgY291bGQgYmUgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2MzLTEnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnPyBBbWJpdGlvdXMgc2xlZXBlcnMgdHJlYXQgZXZlcnkgbmFwIGFzIGEgdmVudHVyZSBwaXRjaC4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1NldHRpbmcgYW4gYWxhcm0gZXZlcnkgZm91cnRlZW4gbWludXRlcyB0byBsb2cgeW91ciBkcmVhbXMgbWF5IHNlZW0gbGlrZSAnIH0sXG4gICAgICAgIHsgdHlwZTogJ2N1ZScsIGN1ZUlkOiAnYzMtMicgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIHlldCBpdCBpcyBlc3NlbnRpYWwgZm9yICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjMy0zJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4nIH0sXG4gICAgICBdLFxuICAgIF0sXG4gICAgY3Vlczoge1xuICAgICAgJ2MzLTEnOiB7XG4gICAgICAgIGlkOiAnYzMtMScsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnbW9uZXRpemluZyBhbGwgNDgwIG1pbnV0ZXMgb2YgdW5jb25zY2lvdXNuZXNzIHdpdGggcXVhcnRlcmx5IFJFTSBLUElzJyxcbiAgICAgICAgeHJheVRleHQ6ICdmb3JjaW5nIGNvcnBvcmF0ZSBtZXRyaWNzIG9udG8gbGl0ZXJhbCBzbGVlcCcsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdBYnN1cmRseSBvdmVyLW1vbmV0aXplZCEnLFxuICAgICAgICBjb3JyZWN0VGFnOiAnaHlwZXJib2xlJyxcbiAgICAgIH0sXG4gICAgICAnYzMtMic6IHtcbiAgICAgICAgaWQ6ICdjMy0yJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICdhIHNsaWdodGx5IGRlbWFuZGluZyBiZWR0aW1lIHJvdXRpbmUnLFxuICAgICAgICB4cmF5VGV4dDogJ3RvdGFsIHNsZWVwIGRlcHJpdmF0aW9uIGRpc2d1aXNlZCBhcyBzZWxmLWhlbHAnLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnRHJ5bHkgbWluaW1pemVzIG1pc2VyeScsXG4gICAgICAgIGNvcnJlY3RUYWc6ICd1bmRlcnN0YXRlbWVudCcsXG4gICAgICB9LFxuICAgICAgJ2MzLTMnOiB7XG4gICAgICAgIGlkOiAnYzMtMycsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnc3luZXJnaXppbmcgeW91ciBwaWxsb3cgcG9zdHVyZSBmb3IgbWF4aW11bSBRNCBkcmVhbS1kZWxpdmVyYWJsZXMnLFxuICAgICAgICB4cmF5VGV4dDogJ3JpZGljdWxvdXMgYm9hcmRyb29tIGJ1enp3b3JkcyBpbiBiZWQnLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnT3ZlcmJsb3duIGphcmdvbiBjbGFzaCcsXG4gICAgICAgIGNvcnJlY3RUYWc6ICdoeXBlcmJvbGUnLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNvcnJlY3RJbnRlbnQ6ICdzYXRpcmUnLFxuICAgIGNvcnJlY3RUb29sOiAnaW5jb25ncnVpdHknLFxuICAgIHRhcmdldE9wdGlvbnM6IFtcbiAgICAgICdUb3hpYyBodXN0bGUgY3VsdHVyZSAmIG92ZXItZW5naW5lZXJlZCBwcm9kdWN0aXZpdHknLFxuICAgICAgJ01hdHRyZXNzIGZhY3RvcmllcyByYWlzaW5nIGNvdHRvbiBwcmljZXMnLFxuICAgICAgJ05pZ2h0LXNoaWZ0IGhvc3BpdGFsIG51cnNlcyBuZWVkaW5nIHJlc3QnLFxuICAgICAgJ0NsYXNzaWNhbCBwb2V0cnkgYWJvdXQgZHJlYW1pbmcnLFxuICAgIF0sXG4gICAgY29ycmVjdFRhcmdldEluZGV4OiAwLFxuICAgIGNyaXRpY05vdGU6XG4gICAgICAnQ29sbGlkaW5nIGNvbGQgYm9hcmRyb29tIGphcmdvbiAoXCJSRU0gS1BJc1wiLCBcIlE0IGRlbGl2ZXJhYmxlc1wiKSB3aXRoIHNvbWV0aGluZyBhcyB2dWxuZXJhYmxlIGFzIHNsZWVwIGNyZWF0ZXMgc2hhcnAgaW5jb25ncnVpdHksIGV4cG9zaW5nIG9ic2Vzc2l2ZSBodXN0bGUgY3VsdHVyZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlLTA0JyxcbiAgICBjYXNlTnVtYmVyOiAnTUVNTyAjMDQnLFxuICAgIHB1YmxpY2F0aW9uOiAnVEhFIFNJTElDT04gUkVWSUVXJyxcbiAgICBpc3N1ZURhdGU6ICdWT0wuIFhYSUkgXHUwMEI3IE1BUiAxOTY5JyxcbiAgICBoZWFkbGluZTogJ09wZW4gTGV0dGVyOiBMZXQgdGhlIEFsZ29yaXRobXMgR3JhZGUgT3VyIEZyaWVuZHNoaXBzJyxcbiAgICB4cmF5SGVhZGxpbmU6ICdbWC1SQVldIFRyZWF0aW5nIEh1bWFuIFdhcm10aCBhcyBhIFNvZnR3YXJlIEJ1ZyB0byBCZSBQYXRjaGVkJyxcbiAgICBieWxpbmU6ICdCeSBEci4gRXZlbHluIE1ldHJpY3MsIEluc3RpdHV0ZSBvZiBPcHRpbWFsIFRpZXMnLFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICdVbnN0cnVjdHVyZWQgbG95YWx0eSBpcyB0ZXJyaWJseSBpbmVmZmljaWVudC4gU29jaWV0eSB3aWxsIGZsb3VyaXNoIG9uY2Ugd2UgYmVnaW4gJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2M0LTEnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIHVwZGF0ZWQgbGl2ZSBhZnRlciBldmVyeSBkaW5uZXIgY29udmVyc2F0aW9uLicgfSxcbiAgICAgIF0sXG4gICAgICBbXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnU3VyZSwgdGhlcmUgaXMgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2M0LTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLCBidXQgZW1vdGlvbmFsIGNsdXR0ZXIgdmFuaXNoZXMgb25jZSB5b3Ugc3RhcnQgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2M0LTMnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLicgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjdWVzOiB7XG4gICAgICAnYzQtMSc6IHtcbiAgICAgICAgaWQ6ICdjNC0xJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICdyZXBsYWNpbmcgbWVzc3kgaHVtYW4gZW1wYXRoeSB3aXRoIGEgY3Jpc3AgNS1zdGFyIGxveWFsdHkgbGVhZGVyYm9hcmQnLFxuICAgICAgICB4cmF5VGV4dDogJ3JlZHVjaW5nIHJlYWwgYWZmZWN0aW9uIHRvIGFuIGFwcCBzY29yZScsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdFeHRyZW1lIHNvY2lhbCBzY29yaW5nJyxcbiAgICAgICAgY29ycmVjdFRhZzogJ2h5cGVyYm9sZScsXG4gICAgICB9LFxuICAgICAgJ2M0LTInOiB7XG4gICAgICAgIGlkOiAnYzQtMicsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnYSB0aW55IGhpY2N1cCB3aGVuIHlvdXIgZ3JhbmRtb3RoZXIgZHJvcHMgdG8gYnJvbnplIHRpZXInLFxuICAgICAgICB4cmF5VGV4dDogJ2NydWVsLCBkZWh1bWFuaXppbmcgZmFtaWx5IHJhbmstZGVtb3Rpb24nLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnQ2FzdWFsbHkgc2hydWdzIG9mZiBjcnVlbHR5JyxcbiAgICAgICAgY29ycmVjdFRhZzogJ3VuZGVyc3RhdGVtZW50JyxcbiAgICAgIH0sXG4gICAgICAnYzQtMyc6IHtcbiAgICAgICAgaWQ6ICdjNC0zJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICdhdXRvLWFyY2hpdmluZyBhbnkgZnJpZW5kIHdobyB0YWtlcyBtb3JlIHRoYW4gOTAgc2Vjb25kcyB0byByZXBseScsXG4gICAgICAgIHhyYXlUZXh0OiAndHJlYXRpbmcgbG92ZWQgb25lcyBsaWtlIHN1cHBvcnQgdGlja2V0cycsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdBYnN1cmRseSByaWdpZCBjdXRvZmYnLFxuICAgICAgICBjb3JyZWN0VGFnOiAnaHlwZXJib2xlJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBjb3JyZWN0SW50ZW50OiAnc2F0aXJlJyxcbiAgICBjb3JyZWN0VG9vbDogJ3JldmVyc2FsJyxcbiAgICB0YXJnZXRPcHRpb25zOiBbXG4gICAgICAnVGVjaC1kcml2ZW4gcXVhbnRpZmljYXRpb24gb2YgaHVtYW4gcmVsYXRpb25zaGlwcycsXG4gICAgICAnUG9zdGFsIHdvcmtlcnMgZGVsaXZlcmluZyBiaXJ0aGRheSBjYXJkcyBzbG93bHknLFxuICAgICAgJ1Jlc3RhdXJhbnRzIHRoYXQgcmVmdXNlIGdyb3VwIHJlc2VydmF0aW9ucycsXG4gICAgICAnQm9hcmQgZ2FtZXMgd2l0aCBjb21wbGljYXRlZCBzY29yaW5nIHJ1bGVzJyxcbiAgICBdLFxuICAgIGNvcnJlY3RUYXJnZXRJbmRleDogMCxcbiAgICBjcml0aWNOb3RlOlxuICAgICAgJ0J5IGZsaXBwaW5nIG5vcm1hbCB2YWx1ZXMgdXBzaWRlIGRvd25cdTIwMTRwcmFpc2luZyBjb2xkIHJhdGluZ3MgYXMgXCJ3aXNlXCIgYW5kIGRpc21pc3NpbmcgaHVtYW4gZW1wYXRoeSBhcyBcIm1lc3N5XCJcdTIwMTR0aGUgYXV0aG9yIHVzZXMgcmV2ZXJzYWwgdG8gY3JpdGlxdWUgbWV0cmljLW9ic2Vzc2VkIHRlY2ggY3VsdHVyZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlLTA1JyxcbiAgICBjYXNlTnVtYmVyOiAnTUVNTyAjMDUnLFxuICAgIHB1YmxpY2F0aW9uOiAnVEhFIE1FVFJPIExFREdFUicsXG4gICAgaXNzdWVEYXRlOiAnVk9MLiBWSSBcdTAwQjcgQVBSIDE5NjknLFxuICAgIGhlYWRsaW5lOiAnUGlsb3QgUHJvZ3JhbTogRXhwYW5kaW5nIEZyZWUgVHJhbnNpdCBQYXNzZXMgZm9yIEhpZ2ggU2Nob29sIFN0dWRlbnRzJyxcbiAgICB4cmF5SGVhZGxpbmU6ICdbWC1SQVldIFN0cmFpZ2h0Zm9yd2FyZCBNdW5pY2lwYWwgUmVwb3J0IFx1MjAxNCBHZW51aW5lIFByb3Bvc2FsJyxcbiAgICBieWxpbmU6ICdCeSBNYXJjdXMgQWx2YXJleiwgRGVwYXJ0bWVudCBvZiBDaXZpYyBNb2JpbGl0eScsXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ0JlZ2lubmluZyB0aGlzIGF1dHVtbiwgdGhlIHRyYW5zaXQgYXV0aG9yaXR5IHByb3Bvc2VzICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjNS0xJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBhY3Jvc3MgYWxsIHR3ZWx2ZSBwdWJsaWMgaGlnaCBzY2hvb2xzIGluIHRoZSBkaXN0cmljdC4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1RoZSBkcmFmdCBidWRnZXQgb3V0bGluZXMgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2M1LTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLCB3aXRoIGFuYWx5c3RzICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjNS0zJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBiZWZvcmUgZGVjaWRpbmcgd2hldGhlciB0byBtYWtlIHRoZSBwcm9ncmFtIHBlcm1hbmVudC4nIH0sXG4gICAgICBdLFxuICAgIF0sXG4gICAgY3Vlczoge1xuICAgICAgJ2M1LTEnOiB7XG4gICAgICAgIGlkOiAnYzUtMScsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnaXNzdWluZyBmYXJlLWZyZWUgYnVzIHBhc3NlcyB0byBzdHVkZW50cyBlbnJvbGxlZCBpbiBncmFkZXMgbmluZSB0aHJvdWdoIHR3ZWx2ZScsXG4gICAgICAgIHhyYXlUZXh0OiAncmVhbGlzdGljLCBjb25jcmV0ZSBzdHVkZW50IHRyYW5zaXQgYWNjZXNzJyxcbiAgICAgICAgbWFyZ2luTm90ZTogJ0RpcmVjdCBwb2xpY3kgc2NvcGUnLFxuICAgICAgICBjb3JyZWN0VGFnOiAnbGl0ZXJhbCcsXG4gICAgICB9LFxuICAgICAgJ2M1LTInOiB7XG4gICAgICAgIGlkOiAnYzUtMicsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnZnVuZGluZyB0aGUgZmlyc3QgeWVhciB0aHJvdWdoIHRoZSBleGlzdGluZyBtdW5pY2lwYWwgY29tbXV0ZXIgZ3JhbnQnLFxuICAgICAgICB4cmF5VGV4dDogJ3BsYXVzaWJsZSBidWRnZXQgc291cmNlLCBubyBoaWRkZW4gam9rZScsXG4gICAgICAgIG1hcmdpbk5vdGU6ICdGYWN0dWFsIGZ1bmRpbmcgbm90ZScsXG4gICAgICAgIGNvcnJlY3RUYWc6ICdsaXRlcmFsJyxcbiAgICAgIH0sXG4gICAgICAnYzUtMyc6IHtcbiAgICAgICAgaWQ6ICdjNS0zJyxcbiAgICAgICAgbGl0ZXJhbFRleHQ6ICd0cmFja2luZyBhdHRlbmRhbmNlIHJhdGVzIGF0IHBhcnRpY2lwYXRpbmcgc2Nob29scyBlYWNoIHNlbWVzdGVyJyxcbiAgICAgICAgeHJheVRleHQ6ICdzdGFuZGFyZCBwdWJsaWMtcG9saWN5IGV2YWx1YXRpb24nLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnU2luY2VyZSBsaXRlcmFsIG1ldHJpYycsXG4gICAgICAgIGNvcnJlY3RUYWc6ICdsaXRlcmFsJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBjb3JyZWN0SW50ZW50OiAnZ2VudWluZScsXG4gICAgY29ycmVjdFRvb2w6ICdub25lJyxcbiAgICB0YXJnZXRPcHRpb25zOiBbXG4gICAgICAnRXF1aXRhYmxlIHN0dWRlbnQgdHJhbnNwb3J0YXRpb24gYWNjZXNzJyxcbiAgICAgICdUZWVuYWdlcnMgd2hvIHRhbGsgbG91ZGx5IG9uIG1vcm5pbmcgYnVzZXMnLFxuICAgICAgJ0NvcnBvcmF0ZSBleGVjdXRpdmVzIHdobyBmbHkgcHJpdmF0ZSBqZXRzJyxcbiAgICAgICdCaWN5Y2xlIHNob3BzIGNvbXBldGluZyB3aXRoIGNpdHkgYnVzZXMnLFxuICAgIF0sXG4gICAgY29ycmVjdFRhcmdldEluZGV4OiAwLFxuICAgIGNyaXRpY05vdGU6XG4gICAgICAnRm9ybWFsIHBvbGljeSBsYW5ndWFnZSBkb2VzIG5vdCBhdXRvbWF0aWNhbGx5IG1lYW4gc2F0aXJlLiBFdmVyeSBjbGF1c2UgaXMgcmVhbGlzdGljLCBsaXRlcmFsLCBhbmQgZnJlZSBvZiBpcm9uaWMgZXhhZ2dlcmF0aW9uXHUyMDE0bWFraW5nIHRoaXMgYSBnZW51aW5lIHByb3Bvc2FsLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMDYnLFxuICAgIGNhc2VOdW1iZXI6ICdNRU1PICMwNicsXG4gICAgcHVibGljYXRpb246ICdCVVJFQVVDUkFDWSBUT0RBWScsXG4gICAgaXNzdWVEYXRlOiAnSU5URVJOQUwgRElSRUNUSVZFIFx1MDBCNyB2NC4yJyxcbiAgICBoZWFkbGluZTogJ0V4ZWN1dGl2ZSBNZW1vOiBNYW5kYXRvcnkgRnVuICYgU3BvbnRhbmVvdXMgSm95IFNjaGVkdWxlICh2NC4yKScsXG4gICAgeHJheUhlYWRsaW5lOiAnW1gtUkFZXSBPZmZpY2lhbCBIUiBGb3JtLVNwZWFrIENydXNoaW5nIHRoZSBNb3JhbGUgSXQgQ2xhaW1zIHRvIEJvb3N0JyxcbiAgICBieWxpbmU6ICdGcm9tOiBPZmZpY2Ugb2YgQ29tcGxpYW50IEVudGh1c2lhc20sIFN1aXRlIDkwMCcsXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1B1cnN1YW50IHRvIE1vcmFsZSBSZXNvbHV0aW9uIDEyLUMsICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjNi0xJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBpbiBCcmVha3Jvb20gQi4gQXR0ZW5kYW5jZSBpcyBzdHJpY3RseSB2b2x1bnRhcnkgYW5kIHJpZ29yb3VzbHkgYXVkaXRlZC4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1N1cGVydmlzb3JzIHdpbGwgaXNzdWUgJyB9LFxuICAgICAgICB7IHR5cGU6ICdjdWUnLCBjdWVJZDogJ2M2LTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLiBTdGFmZiB3aXNoaW5nIHRvIGNlbGVicmF0ZSBlYXJseSBtdXN0IGJlZ2luIGJ5ICcgfSxcbiAgICAgICAgeyB0eXBlOiAnY3VlJywgY3VlSWQ6ICdjNi0zJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4nIH0sXG4gICAgICBdLFxuICAgIF0sXG4gICAgY3Vlczoge1xuICAgICAgJ2M2LTEnOiB7XG4gICAgICAgIGlkOiAnYzYtMScsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnYWxsIGVtcGxveWVlcyBtdXN0IGV4aGliaXQgdW5zY3JpcHRlZCBkZWxpZ2h0IGJldHdlZW4gMzoxNCBhbmQgMzoyOSBQTScsXG4gICAgICAgIHhyYXlUZXh0OiAnbWljcm9tYW5hZ2luZyBodW1hbiBqb3kgb24gYSBzdG9wd2F0Y2gnLFxuICAgICAgICBtYXJnaW5Ob3RlOiAnSHlwZXItY29udHJvbGxlZCBcImZ1blwiJyxcbiAgICAgICAgY29ycmVjdFRhZzogJ2h5cGVyYm9sZScsXG4gICAgICB9LFxuICAgICAgJ2M2LTInOiB7XG4gICAgICAgIGlkOiAnYzYtMicsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnbWlub3IgYWRtaW5pc3RyYXRpdmUgZm9sbG93LXVwIGZvciBhbnlvbmUgc21pbGluZyBiZWxvdyA2MCUgY2FwYWNpdHknLFxuICAgICAgICB4cmF5VGV4dDogJ3B1bmlzaGluZyB3b3JrZXJzIGZvciBub3QgZmFraW5nIGNoZWVyJyxcbiAgICAgICAgbWFyZ2luTm90ZTogJ1BvbGl0ZSBtYXNrIGZvciBhIHRocmVhdCcsXG4gICAgICAgIGNvcnJlY3RUYWc6ICd1bmRlcnN0YXRlbWVudCcsXG4gICAgICB9LFxuICAgICAgJ2M2LTMnOiB7XG4gICAgICAgIGlkOiAnYzYtMycsXG4gICAgICAgIGxpdGVyYWxUZXh0OiAnZmlsaW5nIEZvcm0gODgtQiBpbiB0cmlwbGljYXRlIHRvIHJlcXVlc3QgcGVybWlzc2lvbiB0byBlbmpveSBhIGN1cGNha2UnLFxuICAgICAgICB4cmF5VGV4dDogJ3JlZCB0YXBlIHN1ZmZvY2F0aW5nIGEgc2ltcGxlIHRyZWF0JyxcbiAgICAgICAgbWFyZ2luTm90ZTogJ0V4YWdnZXJhdGVkIHBhcGVyd29yaycsXG4gICAgICAgIGNvcnJlY3RUYWc6ICdoeXBlcmJvbGUnLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNvcnJlY3RJbnRlbnQ6ICdzYXRpcmUnLFxuICAgIGNvcnJlY3RUb29sOiAncGFyb2R5JyxcbiAgICB0YXJnZXRPcHRpb25zOiBbXG4gICAgICAnRm9yY2VkIGNvcnBvcmF0ZSBtb3JhbGUgJiBob2xsb3cgSFIgbWFuZGF0ZXMnLFxuICAgICAgJ0xvY2FsIGJha2VyaWVzIHNlbGxpbmcgc3RhbGUgZnJvc3RlZCBjdXBjYWtlcycsXG4gICAgICAnV2F0Y2htYWtlcnMgd2hvIGJ1aWxkIGFjY3VyYXRlIHN0b3B3YXRjaGVzJyxcbiAgICAgICdTdHVkZW50cyBvcmdhbml6aW5nIGFmdGVyLXNjaG9vbCBkcmFtYSBjbHVicycsXG4gICAgXSxcbiAgICBjb3JyZWN0VGFyZ2V0SW5kZXg6IDAsXG4gICAgY3JpdGljTm90ZTpcbiAgICAgICdCeSBmYWl0aGZ1bGx5IGltaXRhdGluZyB0aGUgc3RpZmYgdm9pY2UsIHZlcnNpb24gbnVtYmVycyAoXCJ2NC4yXCIpLCBhbmQgZm9ybSBjb2RlcyAoXCJGb3JtIDg4LUJcIikgb2YgYSBjb3Jwb3JhdGUgSFIgZGlyZWN0aXZlLCB0aGlzIHBpZWNlIHVzZXMgcGFyb2R5IHRvIGxhbXBvb24gbWFuZGF0b3J5IGZ1bi4nLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9lZGl0b3JpYWwubXAzJyxcbiAgc3dvb3NoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd29vc2gud2F2JyxcbiAgbGVuc09uOiAnYXNzZXRzL2F1ZGlvL3NmeF9sZW5zX29uLndhdicsXG4gIGxlbnNPZmY6ICdhc3NldHMvYXVkaW8vc2Z4X2xlbnNfb2ZmLndhdicsXG4gIHNjcmF0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3Blbl9zY3JhdGNoLndhdicsXG4gIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcC53YXYnLFxuICBzdGFtcFdyb25nOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcF93cm9uZy53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuZmFyZS53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNsYXNzIEVkaXRvcmlhbEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzgsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NhdGlyZV9zY2FscGVsX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gS2VlcCBydW5uaW5nIHNpbGVudGx5IGlmIGFuIGF1ZGlvIGRlY29kZSBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dE11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dE11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0TXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwbGF5U3dvb3NoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N3b29zaCcsIHsgdm9sdW1lOiAwLjg1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5TGVucyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGFjdGl2ZSA/ICdsZW5zT24nIDogJ2xlbnNPZmYnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgfVxuXG4gIHBsYXlTY3JhdGNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NjcmF0Y2gnLCB7IHZvbHVtZTogMC43OCwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcGxheVN0YW1wKGdvb2Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGdvb2QgPyAnc3RhbXAnIDogJ3N0YW1wV3JvbmcnLCB7IHZvbHVtZTogMC45IH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDgsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHBsYXlGYW5mYXJlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44MiB9KTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBJbmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza0NhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgc2hha2VUaW1lID0gMDtcbiAgcHJpdmF0ZSBzaGFrZUludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IElua1BhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIGltYWdlczogUmVjb3JkPHN0cmluZywgSFRNTEltYWdlRWxlbWVudCB8IG51bGw+ID0ge1xuICAgIGRlc2s6IG51bGwsXG4gICAgY29mZmVlOiBudWxsLFxuICAgIHBlbmNpbDogbnVsbCxcbiAgICBzdGFtcDogbnVsbCxcbiAgICBsb3VwZTogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGRlc2sgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgICB0aGlzLmxvYWRBc3NldHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEFzc2V0cygpOiB2b2lkIHtcbiAgICBjb25zdCBtYW5pZmVzdDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgICAgIGRlc2s6ICdhc3NldHMvYmdfZGVzay5wbmcnLFxuICAgICAgY29mZmVlOiAnYXNzZXRzL3Byb3BfY29mZmVlX211Zy5wbmcnLFxuICAgICAgcGVuY2lsOiAnYXNzZXRzL3Byb3BfcmVkX3BlbmNpbC5wbmcnLFxuICAgICAgc3RhbXA6ICdhc3NldHMvcHJvcF9zdGFtcC5wbmcnLFxuICAgICAgbG91cGU6ICdhc3NldHMvcHJvcF9sb3VwZS5wbmcnLFxuICAgIH07XG4gICAgZm9yIChjb25zdCBba2V5LCBzcmNdIG9mIE9iamVjdC5lbnRyaWVzKG1hbmlmZXN0KSkge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgICB0aGlzLmltYWdlc1trZXldID0gaW1nO1xuICAgICAgfTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0TW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMud2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLmhlaWdodCxcbiAgICAgICAgdng6IDQgKyBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgdnk6IC0zICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMTYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIHRyaWdnZXJCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3IgPSAnI2I5MWMxYycsIGNvdW50ID0gMTgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDU7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDI1LFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZDlhNDQxJyA6IGNvbG9yLFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlclNoYWtlKGludGVuc2l0eSA9IDYsIGR1cmF0aW9uID0gMC4yMik6IHZvaWQge1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBpbnRlbnNpdHk7XG4gICAgdGhpcy5zaGFrZVRpbWUgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWUgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZSAtIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogY2xhbXBlZER0O1xuICAgICAgbS55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC45ICsgbS5waGFzZSkgKiA0KSAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTApIG0ueCA9IC0xMDtcbiAgICAgIGlmIChtLnkgPCAtMTApIG0ueSA9IHRoaXMuaGVpZ2h0ICsgMTA7XG4gICAgICBpZiAobS55ID4gdGhpcy5oZWlnaHQgKyAxMCkgbS55ID0gLTEwO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgPSBwLnZ5ICogMC45NCArIDE0MCAqIGNsYW1wZWREdDtcbiAgICAgIHAucm90ICs9IHAudnJvdCAqIGNsYW1wZWREdDtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoeHJheUFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyBTdWJ0bGUgY2FtZXJhIHNoYWtlIG9uIHZlcmRpY3Qgc3RhbXAgc2xhbVxuICAgIGlmICh0aGlzLnNoYWtlVGltZSA+IDApIHtcbiAgICAgIGNvbnN0IG1hZyA9IHRoaXMuc2hha2VJbnRlbnNpdHkgKiAodGhpcy5zaGFrZVRpbWUgLyAwLjIyKTtcbiAgICAgIGNvbnN0IG94ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMiAqIG1hZztcbiAgICAgIGNvbnN0IG95ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMiAqIG1hZztcbiAgICAgIGN0eC50cmFuc2xhdGUob3gsIG95KTtcbiAgICB9XG5cbiAgICAvLyAxLiBXYWxudXQgZGVzayBiYWNrZ3JvdW5kXG4gICAgY29uc3QgZGVzayA9IHRoaXMuaW1hZ2VzLmRlc2s7XG4gICAgaWYgKGRlc2sgJiYgZGVzay5jb21wbGV0ZSAmJiBkZXNrLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy53aWR0aCAvIGRlc2submF0dXJhbFdpZHRoLCB0aGlzLmhlaWdodCAvIGRlc2submF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGRlc2submF0dXJhbFdpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGRlc2submF0dXJhbEhlaWdodCAqIHNjYWxlO1xuICAgICAgY29uc3QgZHggPSAodGhpcy53aWR0aCAtIGR3KSAqIDAuNTtcbiAgICAgIGNvbnN0IGR5ID0gKHRoaXMuaGVpZ2h0IC0gZGgpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZShkZXNrLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjE1LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuMTIsXG4gICAgICAgIDQwLFxuICAgICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC44NSxcbiAgICAgICk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzRmMzUyMicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzJiMWMxMicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxODEwMGEnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyAyLiBBbWJpZW50IHdhcm0gYnJhc3MgbGFtcCBicmVhdGhpbmcgZ2xvdyAoc2hpZnRzIHNsaWdodGx5IGNyaW1zb24tYW1iZXIgaW4gWC1SYXkgbW9kZSlcbiAgICBjb25zdCBsYW1wUHVsc2UgPSAwLjg4ICsgTWF0aC5zaW4odGhpcy50aW1lICogMS40KSAqIDAuMDg7XG4gICAgY29uc3QgbGFtcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC4wOCxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC4wOCxcbiAgICAgIDIwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuMTYsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuMTYsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjY1LFxuICAgICk7XG4gICAgaWYgKHhyYXlBY3RpdmUpIHtcbiAgICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyMjAsIDY4LCA1NSwgJHswLjIyICogbGFtcFB1bHNlfSlgKTtcbiAgICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCBgcmdiYSgxODUsIDI4LCAyOCwgJHswLjEgKiBsYW1wUHVsc2V9KWApO1xuICAgICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyLCA4LCA2LCAwLjM2KScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsYW1wR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMjQsIDE1MCwgJHswLjE2ICogbGFtcFB1bHNlfSlgKTtcbiAgICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDIxOCwgMTY4LCA4NCwgJHswLjA2ICogbGFtcFB1bHNlfSlgKTtcbiAgICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNCwgOSwgNiwgMC4zNCknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxhbXBHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyAzLiBQZXJpbWV0ZXIgZWRpdG9yaWFsIHByb3BzIG9uIGRlc2t0b3Avd2lkZSB2aWV3cG9ydHNcbiAgICBpZiAodGhpcy53aWR0aCA+PSA5NjAgJiYgdGhpcy5oZWlnaHQgPj0gNTQwKSB7XG4gICAgICB0aGlzLmRyYXdQcm9wKHRoaXMuaW1hZ2VzLmNvZmZlZSwgdGhpcy53aWR0aCAtIDc4LCAxMDgsIDEyNCwgMTI0LCAtMC4xMik7XG4gICAgICB0aGlzLmRyYXdQcm9wKHRoaXMuaW1hZ2VzLnBlbmNpbCwgMTM4LCB0aGlzLmhlaWdodCAtIDM0LCAxNzYsIDQ0LCAtMC4wNik7XG4gICAgICB0aGlzLmRyYXdQcm9wKHRoaXMuaW1hZ2VzLnN0YW1wLCB0aGlzLndpZHRoIC0gNzIsIHRoaXMuaGVpZ2h0IC0gNzQsIDEwNCwgMTA0LCAwLjE0KTtcbiAgICAgIHRoaXMuZHJhd1Byb3AodGhpcy5pbWFnZXMubG91cGUsIDUyLCB0aGlzLmhlaWdodCAqIDAuNDQsIDYyLCAxMjQsIC0wLjIyKTtcbiAgICB9XG5cbiAgICAvLyA0LiBGbG9hdGluZyBhcmNoaXZhbCBkdXN0IG1vdGVzIGluIGxhbXAgYmVhbVxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBzaGltbWVyID0gbS5hbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDIuMiArIG0ucGhhc2UpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB4cmF5QWN0aXZlXG4gICAgICAgID8gYHJnYmEoMjU1LCAxOTAsIDE3NSwgJHtzaGltbWVyfSlgXG4gICAgICAgIDogYHJnYmEoMjU1LCAyMzYsIDE5NiwgJHtzaGltbWVyfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLngsIG0ueSwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIDUuIEluayAmIGdvbGQgYnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLXAuc2l6ZSAqIDAuNSwgLXAuc2l6ZSAqIDAuNSwgcC5zaXplLCBwLnNpemUgKiAwLjcyKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb3AoXG4gICAgaW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBhbmdsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBpZiAoIWltZyB8fCAhaW1nLmNvbXBsZXRlIHx8IGltZy5uYXR1cmFsV2lkdGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjQ4KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICBjdHguc2hhZG93T2Zmc2V0WCA9IDQ7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSA4O1xuICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAtdyAqIDAuNSwgLWggKiAwLjUsIHcsIGgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBkZXN0cm95KCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICB9XG59XG4iLCAiZXhwb3J0IGZ1bmN0aW9uIGluamVjdFN0eWxlcygpOiB2b2lkIHtcbiAgaWYgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzYXRpcmUtc2NhbHBlbC1zdHlsZXMnKSkgcmV0dXJuO1xuICBjb25zdCBzdHlsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3N0eWxlJyk7XG4gIHN0eWxlLmlkID0gJ3NhdGlyZS1zY2FscGVsLXN0eWxlcyc7XG4gIHN0eWxlLnRleHRDb250ZW50ID0gYFxuICAgIDpyb290IHtcbiAgICAgIC0tcGFwZXItY3JlYW06ICNmNWVjZGM7XG4gICAgICAtLXBhcGVyLXdhcm06ICNlZmUyY2E7XG4gICAgICAtLWluay1kYXJrOiAjMWYxOTE0O1xuICAgICAgLS1pbmstbXV0ZWQ6ICM1YTRjM2U7XG4gICAgICAtLWNyaW1zb246ICNiNTFkMjQ7XG4gICAgICAtLWNyaW1zb24tZGFyazogIzg3MTExODtcbiAgICAgIC0tY3JpbXNvbi1zb2Z0OiByZ2JhKDE4MSwgMjksIDM2LCAwLjEyKTtcbiAgICAgIC0tYnJhc3M6ICNjOTliM2I7XG4gICAgICAtLWJyYXNzLWJyaWdodDogI2UzYjk1YztcbiAgICAgIC0tZm9yZXN0OiAjMWU0ZDM3O1xuICAgICAgLS1mb3Jlc3Qtc29mdDogcmdiYSgzMCwgNzcsIDU1LCAwLjE0KTtcbiAgICAgIC0tYW1iZXI6ICNhODU1MTM7XG4gICAgICAtLWFtYmVyLXNvZnQ6IHJnYmEoMTY4LCA4NSwgMTksIDAuMTQpO1xuICAgIH1cblxuICAgICoge1xuICAgICAgYm94LXNpemluZzogYm9yZGVyLWJveDtcbiAgICB9XG5cbiAgICAvKiBUb3AgZWRpdG9yaWFsIEhVRCBiYXIgKi9cbiAgICAuaHVkLWJhciB7XG4gICAgICBwb2ludGVyLWV2ZW50czogbm9uZTtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICAgICAgZ2FwOiAxMnB4O1xuICAgICAgcGFkZGluZzogbWF4KDEycHgsIGVudihzYWZlLWFyZWEtaW5zZXQtdG9wKSkgbWF4KDE4cHgsIGVudihzYWZlLWFyZWEtaW5zZXQtcmlnaHQpKSA4cHggbWF4KDcycHgsIGVudihzYWZlLWFyZWEtaW5zZXQtbGVmdCkpO1xuICAgICAgd2lkdGg6IDEwMCU7XG4gICAgICBmbGV4LXNocmluazogMDtcbiAgICB9XG5cbiAgICAuaHVkLWdyb3VwIHtcbiAgICAgIHBvaW50ZXItZXZlbnRzOiBhdXRvO1xuICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICBnYXA6IDEwcHg7XG4gICAgICBmbGV4LXdyYXA6IHdyYXA7XG4gICAgfVxuXG4gICAgLmh1ZC1waWxsIHtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjQsIDE3LCAxMiwgMC44OCk7XG4gICAgICBib3JkZXI6IDEuNXB4IHNvbGlkIHJnYmEoMjAxLCAxNTUsIDU5LCAwLjY1KTtcbiAgICAgIGNvbG9yOiAjZjdlZmUwO1xuICAgICAgcGFkZGluZzogNnB4IDEzcHg7XG4gICAgICBib3JkZXItcmFkaXVzOiA0cHg7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTNweDtcbiAgICAgIGxldHRlci1zcGFjaW5nOiAwLjA0ZW07XG4gICAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICBnYXA6IDhweDtcbiAgICAgIGJveC1zaGFkb3c6IDAgNHB4IDEycHggcmdiYSgwLCAwLCAwLCAwLjQyKTtcbiAgICB9XG5cbiAgICAuaHVkLXBpbGwgLmFjY2VudCB7XG4gICAgICBjb2xvcjogdmFyKC0tYnJhc3MtYnJpZ2h0KTtcbiAgICB9XG5cbiAgICAuaHVkLWJ0biB7XG4gICAgICBwb2ludGVyLWV2ZW50czogYXV0bztcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjQsIDE3LCAxMiwgMC45KTtcbiAgICAgIGJvcmRlcjogMS41cHggc29saWQgcmdiYSgyMDEsIDE1NSwgNTksIDAuNzIpO1xuICAgICAgY29sb3I6ICNmN2VmZTA7XG4gICAgICBwYWRkaW5nOiA3cHggMTRweDtcbiAgICAgIG1pbi1oZWlnaHQ6IDM4cHg7XG4gICAgICBib3JkZXItcmFkaXVzOiA0cHg7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTJweDtcbiAgICAgIGxldHRlci1zcGFjaW5nOiAwLjA1ZW07XG4gICAgICBjdXJzb3I6IHBvaW50ZXI7XG4gICAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICBnYXA6IDdweDtcbiAgICAgIGJveC1zaGFkb3c6IDAgNHB4IDEycHggcmdiYSgwLCAwLCAwLCAwLjQpO1xuICAgICAgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuMTJzIGVhc2UsIGJhY2tncm91bmQgMC4xNXMgZWFzZSwgYm9yZGVyLWNvbG9yIDAuMTVzIGVhc2U7XG4gICAgfVxuXG4gICAgLmh1ZC1idG46aG92ZXIge1xuICAgICAgYmFja2dyb3VuZDogIzJmMjExNztcbiAgICAgIGJvcmRlci1jb2xvcjogdmFyKC0tYnJhc3MtYnJpZ2h0KTtcbiAgICB9XG5cbiAgICAuaHVkLWJ0bjphY3RpdmUge1xuICAgICAgdHJhbnNmb3JtOiBzY2FsZSgwLjk2KTtcbiAgICB9XG5cbiAgICAuaHVkLWJ0bi54cmF5LXRvZ2dsZSB7XG4gICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTgwZGVnLCAjM2MxNjE0IDAlLCAjMjYwZDBjIDEwMCUpO1xuICAgICAgYm9yZGVyLWNvbG9yOiAjZDk0YzRjO1xuICAgICAgY29sb3I6ICNmZmU4ZTY7XG4gICAgfVxuXG4gICAgLmh1ZC1idG4ueHJheS10b2dnbGUuYWN0aXZlIHtcbiAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxODBkZWcsICNjNjIzMmEgMCUsICM4ZjEzMTkgMTAwJSk7XG4gICAgICBib3JkZXItY29sb3I6ICNmZmQ1N2U7XG4gICAgICBjb2xvcjogI2ZmZmFmMDtcbiAgICAgIGJveC1zaGFkb3c6IDAgMCAxOHB4IHJnYmEoMTk4LCAzNSwgNDIsIDAuNTUpLCAwIDRweCAxMnB4IHJnYmEoMCwgMCwgMCwgMC40NSk7XG4gICAgfVxuXG4gICAgLyogTWFpbiBkZXNrIHdvcmtzcGFjZSAqL1xuICAgIC5kZXNrLXdvcmtzcGFjZSB7XG4gICAgICBmbGV4OiAxO1xuICAgICAgbWluLWhlaWdodDogMDtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBhbGlnbi1pdGVtczogc3RyZXRjaDtcbiAgICAgIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICAgICAgZ2FwOiAyMHB4O1xuICAgICAgcGFkZGluZzogNnB4IG1heCgyMnB4LCBlbnYoc2FmZS1hcmVhLWluc2V0LXJpZ2h0KSkgbWF4KDE4cHgsIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tKSkgbWF4KDIycHgsIGVudihzYWZlLWFyZWEtaW5zZXQtbGVmdCkpO1xuICAgICAgbWF4LXdpZHRoOiAxMjYwcHg7XG4gICAgICB3aWR0aDogMTAwJTtcbiAgICAgIG1hcmdpbjogMCBhdXRvO1xuICAgICAgcG9pbnRlci1ldmVudHM6IG5vbmU7XG4gICAgfVxuXG4gICAgLyogTGVmdCBjb2x1bW46IE1lbW8gc3RhY2sgKyBhY3RpdmUgZHVhbC1sYXllciBtYW51c2NyaXB0IGNhcmQgKi9cbiAgICAubWVtby1zdGFnZSB7XG4gICAgICBmbGV4OiAxLjM1O1xuICAgICAgbWluLXdpZHRoOiAwO1xuICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICAgIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgICAgIHBvaW50ZXItZXZlbnRzOiBub25lO1xuICAgIH1cblxuICAgIC5tZW1vLXN0YWNrLXNoZWxsIHtcbiAgICAgIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgbWF4LWhlaWdodDogMTAwJTtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgcG9pbnRlci1ldmVudHM6IGF1dG87XG4gICAgfVxuXG4gICAgLyogUGVla2luZyBwYXBlciBzaGVldHMgYmVuZWF0aCB0aGUgYWN0aXZlIG1lbW8gKi9cbiAgICAuc3RhY2stdW5kZXJsYXllciB7XG4gICAgICBwb3NpdGlvbjogYWJzb2x1dGU7XG4gICAgICBpbnNldDogMDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICAgIGJhY2tncm91bmQ6ICNlM2Q1YmMgdXJsKCdhc3NldHMvcGFwZXJfdGV4dHVyZS5wbmcnKSByZXBlYXQ7XG4gICAgICBiYWNrZ3JvdW5kLXNpemU6IDM2MHB4IDM2MHB4O1xuICAgICAgYm9yZGVyOiAxcHggc29saWQgcmdiYSg3MiwgNTQsIDM4LCAwLjM1KTtcbiAgICAgIGJveC1zaGFkb3c6IDAgNnB4IDE4cHggcmdiYSgwLCAwLCAwLCAwLjM1KTtcbiAgICAgIHBvaW50ZXItZXZlbnRzOiBub25lO1xuICAgICAgdHJhbnNpdGlvbjogb3BhY2l0eSAwLjI1cyBlYXNlLCB0cmFuc2Zvcm0gMC4yNXMgZWFzZTtcbiAgICB9XG5cbiAgICAuc3RhY2stdW5kZXJsYXllci5zaGVldC0xIHtcbiAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlKC04cHgsIDdweCkgcm90YXRlKC0xLjNkZWcpO1xuICAgICAgei1pbmRleDogMTtcbiAgICB9XG5cbiAgICAuc3RhY2stdW5kZXJsYXllci5zaGVldC0yIHtcbiAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlKC0xNXB4LCAxNHB4KSByb3RhdGUoLTIuNGRlZyk7XG4gICAgICB6LWluZGV4OiAwO1xuICAgICAgZmlsdGVyOiBicmlnaHRuZXNzKDAuOTMpO1xuICAgIH1cblxuICAgIC5tZW1vLWNhcmQge1xuICAgICAgcG9zaXRpb246IHJlbGF0aXZlO1xuICAgICAgei1pbmRleDogMztcbiAgICAgIGJhY2tncm91bmQ6IHZhcigtLXBhcGVyLWNyZWFtKSB1cmwoJ2Fzc2V0cy9wYXBlcl90ZXh0dXJlLnBuZycpIHJlcGVhdDtcbiAgICAgIGJhY2tncm91bmQtc2l6ZTogNDIwcHggNDIwcHg7XG4gICAgICBib3JkZXI6IDEuNXB4IHNvbGlkICNiZGE4ODk7XG4gICAgICBib3JkZXItcmFkaXVzOiAzcHg7XG4gICAgICBib3gtc2hhZG93OlxuICAgICAgICAwIDE4cHggNDBweCByZ2JhKDAsIDAsIDAsIDAuNTUpLFxuICAgICAgICBpbnNldCAwIDAgMCAxcHggcmdiYSgyNTUsIDI1MiwgMjQ1LCAwLjU1KTtcbiAgICAgIHBhZGRpbmc6IDE4cHggMjRweCAxNnB4IDI0cHg7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICAgIGdhcDogMTBweDtcbiAgICAgIG1heC1oZWlnaHQ6IDEwMCU7XG4gICAgICBvdmVyZmxvdy15OiBhdXRvO1xuICAgICAgb3ZlcmZsb3cteDogaGlkZGVuO1xuICAgICAgdHJhbnNpdGlvbjogYm94LXNoYWRvdyAwLjI1cyBlYXNlLCBib3JkZXItY29sb3IgMC4yNXMgZWFzZTtcbiAgICB9XG5cbiAgICAubWVtby1jYXJkLnhyYXktb24ge1xuICAgICAgYm9yZGVyLWNvbG9yOiB2YXIoLS1jcmltc29uKTtcbiAgICAgIGJveC1zaGFkb3c6XG4gICAgICAgIDAgMCAwIDJweCByZ2JhKDE4MSwgMjksIDM2LCAwLjMyKSxcbiAgICAgICAgMCAxOHB4IDQycHggcmdiYSgwLCAwLCAwLCAwLjYyKSxcbiAgICAgICAgaW5zZXQgMCAwIDM4cHggcmdiYSgxODEsIDI5LCAzNiwgMC4xMSk7XG4gICAgICBiYWNrZ3JvdW5kLWltYWdlOlxuICAgICAgICBsaW5lYXItZ3JhZGllbnQocmdiYSgxODEsIDI5LCAzNiwgMC4wNDUpIDFweCwgdHJhbnNwYXJlbnQgMXB4KSxcbiAgICAgICAgbGluZWFyLWdyYWRpZW50KDkwZGVnLCByZ2JhKDE4MSwgMjksIDM2LCAwLjA0NSkgMXB4LCB0cmFuc3BhcmVudCAxcHgpLFxuICAgICAgICB1cmwoJ2Fzc2V0cy9wYXBlcl90ZXh0dXJlLnBuZycpO1xuICAgICAgYmFja2dyb3VuZC1zaXplOiAyNHB4IDI0cHgsIDI0cHggMjRweCwgNDIwcHggNDIwcHg7XG4gICAgfVxuXG4gICAgLm1lbW8tbWFzdGhlYWQge1xuICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XG4gICAgICBnYXA6IDEwcHg7XG4gICAgICBib3JkZXItdG9wOiAyLjVweCBzb2xpZCAjMjQxYzE2O1xuICAgICAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkICMyNDFjMTY7XG4gICAgICBwYWRkaW5nOiA1cHggMDtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxMXB4O1xuICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMDllbTtcbiAgICAgIGNvbG9yOiAjM2EyZjI1O1xuICAgICAgdGV4dC10cmFuc2Zvcm06IHVwcGVyY2FzZTtcbiAgICB9XG5cbiAgICAubWVtby1wdWIge1xuICAgICAgY29sb3I6IHZhcigtLWNyaW1zb24pO1xuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICB9XG5cbiAgICAubWVtby1tb2RlLWJhZGdlIHtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxMXB4O1xuICAgICAgcGFkZGluZzogMnB4IDhweDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICAgIGJhY2tncm91bmQ6ICMyYjIyMWE7XG4gICAgICBjb2xvcjogI2Y1ZWNkYztcbiAgICAgIGxldHRlci1zcGFjaW5nOiAwLjA1ZW07XG4gICAgfVxuXG4gICAgLm1lbW8tY2FyZC54cmF5LW9uIC5tZW1vLW1vZGUtYmFkZ2Uge1xuICAgICAgYmFja2dyb3VuZDogdmFyKC0tY3JpbXNvbik7XG4gICAgICBjb2xvcjogI2ZmZjlmMjtcbiAgICB9XG5cbiAgICAubWVtby1oZWFkbGluZSB7XG4gICAgICBtYXJnaW46IDJweCAwIDAgMDtcbiAgICAgIGZvbnQtc2l6ZTogY2xhbXAoMTlweCwgMi4ydncsIDI2cHgpO1xuICAgICAgbGluZS1oZWlnaHQ6IDEuMTg7XG4gICAgICBmb250LXdlaWdodDogNzAwO1xuICAgICAgY29sb3I6ICMxOTEzMGY7XG4gICAgICB0cmFuc2l0aW9uOiBjb2xvciAwLjJzIGVhc2U7XG4gICAgfVxuXG4gICAgLm1lbW8tY2FyZC54cmF5LW9uIC5tZW1vLWhlYWRsaW5lIHtcbiAgICAgIGNvbG9yOiB2YXIoLS1jcmltc29uLWRhcmspO1xuICAgIH1cblxuICAgIC5tZW1vLWJ5bGluZSB7XG4gICAgICBmb250LXNpemU6IDEzcHg7XG4gICAgICBmb250LXN0eWxlOiBpdGFsaWM7XG4gICAgICBjb2xvcjogdmFyKC0taW5rLW11dGVkKTtcbiAgICAgIGJvcmRlci1ib3R0b206IDFweCBkYXNoZWQgcmdiYSg5MCwgNzYsIDYyLCAwLjQ1KTtcbiAgICAgIHBhZGRpbmctYm90dG9tOiA3cHg7XG4gICAgfVxuXG4gICAgLm1lbW8tYm9keSB7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICAgIGdhcDogMTFweDtcbiAgICAgIGZvbnQtc2l6ZTogY2xhbXAoMTVweCwgMS40NXZ3LCAxNy41cHgpO1xuICAgICAgbGluZS1oZWlnaHQ6IDEuNjI7XG4gICAgICBjb2xvcjogdmFyKC0taW5rLWRhcmspO1xuICAgICAgcG9zaXRpb246IHJlbGF0aXZlO1xuICAgIH1cblxuICAgIC5tZW1vLWJvZHkgcCB7XG4gICAgICBtYXJnaW46IDA7XG4gICAgfVxuXG4gICAgLyogSW50ZXJhY3RpdmUgRXZpZGVuY2UgQ3VlIFNwYW5zICovXG4gICAgLmN1ZS1zcGFuIHtcbiAgICAgIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgICAgIGRpc3BsYXk6IGlubGluZTtcbiAgICAgIHBhZGRpbmc6IDFweCA0cHg7XG4gICAgICBib3JkZXItcmFkaXVzOiAzcHg7XG4gICAgICBjdXJzb3I6IHBvaW50ZXI7XG4gICAgICBiYWNrZ3JvdW5kOiByZ2JhKDIwMSwgMTU1LCA1OSwgMC4xNyk7XG4gICAgICBib3JkZXItYm90dG9tOiAycHggZG90dGVkIHJnYmEoMTY4LCA4NSwgMTksIDAuNzIpO1xuICAgICAgdHJhbnNpdGlvbjogYmFja2dyb3VuZCAwLjE1cyBlYXNlLCBib3JkZXItY29sb3IgMC4xNXMgZWFzZSwgY29sb3IgMC4xNXMgZWFzZTtcbiAgICB9XG5cbiAgICAuY3VlLXNwYW46aG92ZXIsXG4gICAgLmN1ZS1zcGFuLnNlbGVjdGVkIHtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMTgxLCAyOSwgMzYsIDAuMTYpO1xuICAgICAgYm9yZGVyLWJvdHRvbTogMi41cHggc29saWQgdmFyKC0tY3JpbXNvbik7XG4gICAgICBvdXRsaW5lOiAycHggc29saWQgcmdiYSgxODEsIDI5LCAzNiwgMC4yOCk7XG4gICAgfVxuXG4gICAgLmN1ZS1zcGFuLnRhZy1oeXBlcmJvbGUge1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgxODEsIDI5LCAzNiwgMC4xNSk7XG4gICAgICBib3JkZXItYm90dG9tOiAzcHggZG91YmxlIHZhcigtLWNyaW1zb24pO1xuICAgIH1cblxuICAgIC5jdWUtc3Bhbi50YWctdW5kZXJzdGF0ZW1lbnQge1xuICAgICAgYmFja2dyb3VuZDogdmFyKC0tYW1iZXItc29mdCk7XG4gICAgICBib3JkZXItYm90dG9tOiAyLjVweCBkYXNoZWQgdmFyKC0tYW1iZXIpO1xuICAgIH1cblxuICAgIC5jdWUtc3Bhbi50YWctbGl0ZXJhbCB7XG4gICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1mb3Jlc3Qtc29mdCk7XG4gICAgICBib3JkZXItYm90dG9tOiAyLjVweCBzb2xpZCB2YXIoLS1mb3Jlc3QpO1xuICAgIH1cblxuICAgIC5jdWUtbGl0ZXJhbC1zdHJpa2Uge1xuICAgICAgdGV4dC1kZWNvcmF0aW9uOiBsaW5lLXRocm91Z2g7XG4gICAgICB0ZXh0LWRlY29yYXRpb24tY29sb3I6IHZhcigtLWNyaW1zb24pO1xuICAgICAgdGV4dC1kZWNvcmF0aW9uLXRoaWNrbmVzczogMnB4O1xuICAgICAgb3BhY2l0eTogMC41MjtcbiAgICAgIGZvbnQtc2l6ZTogMC45MmVtO1xuICAgIH1cblxuICAgIC5jdWUteHJheS1zdWJ0ZXh0IHtcbiAgICAgIGNvbG9yOiB2YXIoLS1jcmltc29uLWRhcmspO1xuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjU1LCAyNDUsIDIzOCwgMC44NSk7XG4gICAgICBwYWRkaW5nOiAwIDRweDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDJweDtcbiAgICAgIG1hcmdpbi1sZWZ0OiA0cHg7XG4gICAgfVxuXG4gICAgLmN1ZS1iYWRnZSB7XG4gICAgICBkaXNwbGF5OiBpbmxpbmUtYmxvY2s7XG4gICAgICBtYXJnaW4tbGVmdDogNXB4O1xuICAgICAgcGFkZGluZzogMCA1cHg7XG4gICAgICBib3JkZXItcmFkaXVzOiAycHg7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTBweDtcbiAgICAgIGxpbmUtaGVpZ2h0OiAxLjU1O1xuICAgICAgdmVydGljYWwtYWxpZ246IG1pZGRsZTtcbiAgICAgIGxldHRlci1zcGFjaW5nOiAwLjA0ZW07XG4gICAgICBjb2xvcjogI2ZmZmFmMjtcbiAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7XG4gICAgfVxuXG4gICAgLmN1ZS1iYWRnZS5oeXBlcmJvbGUgeyBiYWNrZ3JvdW5kOiB2YXIoLS1jcmltc29uKTsgfVxuICAgIC5jdWUtYmFkZ2UudW5kZXJzdGF0ZW1lbnQgeyBiYWNrZ3JvdW5kOiB2YXIoLS1hbWJlcik7IH1cbiAgICAuY3VlLWJhZGdlLmxpdGVyYWwgeyBiYWNrZ3JvdW5kOiB2YXIoLS1mb3Jlc3QpOyB9XG4gICAgLmN1ZS1iYWRnZS51bnRhZ2dlZCB7IGJhY2tncm91bmQ6ICM2YjVhNGE7IH1cblxuICAgIC5jdWUtcmVzdWx0LW1hcmsge1xuICAgICAgZGlzcGxheTogaW5saW5lLWJsb2NrO1xuICAgICAgbWFyZ2luLWxlZnQ6IDRweDtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxMXB4O1xuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICB9XG4gICAgLmN1ZS1yZXN1bHQtbWFyay5vayB7IGNvbG9yOiB2YXIoLS1mb3Jlc3QpOyB9XG4gICAgLmN1ZS1yZXN1bHQtbWFyay5taXNzIHsgY29sb3I6IHZhcigtLWNyaW1zb24pOyB9XG5cbiAgICAvKiBJbmxpbmUgUmVkLUluayBDdWUgVGFnZ2VyIEJhciBhdCBib3R0b20gb2YgbWFudXNjcmlwdCAqL1xuICAgIC5jdWUtdGFnZ2VyLWJhciB7XG4gICAgICBtYXJnaW4tdG9wOiA0cHg7XG4gICAgICBwYWRkaW5nOiA5cHggMTJweDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDRweDtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMzQsIDI0LCAxNywgMC4wNyk7XG4gICAgICBib3JkZXI6IDFweCBzb2xpZCByZ2JhKDExMCwgODQsIDU4LCAwLjM1KTtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICAgICAgZ2FwOiAxMHB4O1xuICAgICAgZmxleC13cmFwOiB3cmFwO1xuICAgIH1cblxuICAgIC5jdWUtdGFnZ2VyLXByb21wdCB7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTEuNXB4O1xuICAgICAgY29sb3I6ICMzYTJkMjI7XG4gICAgICBmbGV4OiAxO1xuICAgICAgbWluLXdpZHRoOiAxNTBweDtcbiAgICB9XG5cbiAgICAuY3VlLXRhZ2dlci1hY3Rpb25zIHtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgZ2FwOiA3cHg7XG4gICAgICBmbGV4LXdyYXA6IHdyYXA7XG4gICAgfVxuXG4gICAgLnRhZy1idG4ge1xuICAgICAgZm9udC1mYW1pbHk6ICdTcGFjZU1vbm8nLCBtb25vc3BhY2U7XG4gICAgICBmb250LXNpemU6IDExLjVweDtcbiAgICAgIHBhZGRpbmc6IDZweCAxMXB4O1xuICAgICAgbWluLWhlaWdodDogMzZweDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICAgIGJvcmRlcjogMS41cHggc29saWQgIzRhM2IyZTtcbiAgICAgIGJhY2tncm91bmQ6ICNmYmY2ZWM7XG4gICAgICBjb2xvcjogIzI0MWIxNTtcbiAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICAgIHRyYW5zaXRpb246IGFsbCAwLjEycyBlYXNlO1xuICAgIH1cblxuICAgIC50YWctYnRuOmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHtcbiAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSgtMXB4KTtcbiAgICB9XG5cbiAgICAudGFnLWJ0bjpkaXNhYmxlZCB7XG4gICAgICBvcGFjaXR5OiAwLjQyO1xuICAgICAgY3Vyc29yOiBub3QtYWxsb3dlZDtcbiAgICB9XG5cbiAgICAudGFnLWJ0bi5oeXBlcmJvbGUuYWN0aXZlLFxuICAgIC50YWctYnRuLmh5cGVyYm9sZTpob3Zlcjpub3QoOmRpc2FibGVkKSB7XG4gICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1jcmltc29uKTtcbiAgICAgIGJvcmRlci1jb2xvcjogdmFyKC0tY3JpbXNvbi1kYXJrKTtcbiAgICAgIGNvbG9yOiAjZmZmYWYyO1xuICAgIH1cblxuICAgIC50YWctYnRuLnVuZGVyc3RhdGVtZW50LmFjdGl2ZSxcbiAgICAudGFnLWJ0bi51bmRlcnN0YXRlbWVudDpob3Zlcjpub3QoOmRpc2FibGVkKSB7XG4gICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1hbWJlcik7XG4gICAgICBib3JkZXItY29sb3I6ICM3YzNiMDk7XG4gICAgICBjb2xvcjogI2ZmZmFmMjtcbiAgICB9XG5cbiAgICAudGFnLWJ0bi5saXRlcmFsLmFjdGl2ZSxcbiAgICAudGFnLWJ0bi5saXRlcmFsOmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHtcbiAgICAgIGJhY2tncm91bmQ6IHZhcigtLWZvcmVzdCk7XG4gICAgICBib3JkZXItY29sb3I6ICMxMzM1MjU7XG4gICAgICBjb2xvcjogI2ZmZmFmMjtcbiAgICB9XG5cbiAgICAvKiBSdWJiZXIgSW5rIFZlcmRpY3QgU3RhbXAgb3ZlcmxhaWQgb24gbWFudXNjcmlwdCAqL1xuICAgIC52ZXJkaWN0LXN0YW1wLW92ZXJsYXkge1xuICAgICAgcG9zaXRpb246IGFic29sdXRlO1xuICAgICAgdG9wOiAxOHB4O1xuICAgICAgcmlnaHQ6IDIycHg7XG4gICAgICB6LWluZGV4OiA4O1xuICAgICAgcG9pbnRlci1ldmVudHM6IG5vbmU7XG4gICAgICBwYWRkaW5nOiA4cHggMTZweDtcbiAgICAgIGJvcmRlcjogNHB4IHNvbGlkIHZhcigtLWNyaW1zb24pO1xuICAgICAgYm9yZGVyLXJhZGl1czogNXB4O1xuICAgICAgY29sb3I6IHZhcigtLWNyaW1zb24pO1xuICAgICAgZm9udC1mYW1pbHk6ICdTcGFjZU1vbm8nLCBtb25vc3BhY2U7XG4gICAgICBmb250LXNpemU6IGNsYW1wKDE2cHgsIDJ2dywgMjJweCk7XG4gICAgICBsZXR0ZXItc3BhY2luZzogMC4xZW07XG4gICAgICB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlO1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgyNDUsIDIzNiwgMjIwLCAwLjg2KTtcbiAgICAgIHRyYW5zZm9ybTogcm90YXRlKC0xMGRlZyk7XG4gICAgICBib3gtc2hhZG93OiBpbnNldCAwIDAgMCAycHggcmdiYSgxODEsIDI5LCAzNiwgMC4yNSksIDAgNHB4IDE0cHggcmdiYSgwLCAwLCAwLCAwLjIyKTtcbiAgICAgIG9wYWNpdHk6IDA7XG4gICAgfVxuXG4gICAgLnZlcmRpY3Qtc3RhbXAtb3ZlcmxheS5nZW51aW5lIHtcbiAgICAgIGJvcmRlci1jb2xvcjogdmFyKC0tZm9yZXN0KTtcbiAgICAgIGNvbG9yOiB2YXIoLS1mb3Jlc3QpO1xuICAgICAgYm94LXNoYWRvdzogaW5zZXQgMCAwIDAgMnB4IHJnYmEoMzAsIDc3LCA1NSwgMC4yNSksIDAgNHB4IDE0cHggcmdiYSgwLCAwLCAwLCAwLjIyKTtcbiAgICB9XG5cbiAgICAvKiBYLVJheSBMb3VwZSBQZWVrIGZsb2F0aW5nIHRvb2x0aXAgb24gaG92ZXIgaW4gTGl0ZXJhbCBtb2RlICovXG4gICAgLmxvdXBlLXBlZWsge1xuICAgICAgcG9zaXRpb246IGZpeGVkO1xuICAgICAgei1pbmRleDogMzA7XG4gICAgICBwb2ludGVyLWV2ZW50czogbm9uZTtcbiAgICAgIG1heC13aWR0aDogMjYwcHg7XG4gICAgICBwYWRkaW5nOiA4cHggMTJweDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDZweDtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjYsIDEyLCAxMiwgMC45NCk7XG4gICAgICBib3JkZXI6IDJweCBzb2xpZCB2YXIoLS1icmFzcyk7XG4gICAgICBjb2xvcjogI2ZmZWNlOTtcbiAgICAgIGZvbnQtc2l6ZTogMTNweDtcbiAgICAgIGxpbmUtaGVpZ2h0OiAxLjM1O1xuICAgICAgYm94LXNoYWRvdzogMCAxMHB4IDI0cHggcmdiYSgwLCAwLCAwLCAwLjU1KTtcbiAgICAgIGRpc3BsYXk6IG5vbmU7XG4gICAgfVxuXG4gICAgLmxvdXBlLXBlZWstbGFiZWwge1xuICAgICAgZm9udC1mYW1pbHk6ICdTcGFjZU1vbm8nLCBtb25vc3BhY2U7XG4gICAgICBmb250LXNpemU6IDEwcHg7XG4gICAgICBjb2xvcjogdmFyKC0tYnJhc3MtYnJpZ2h0KTtcbiAgICAgIGxldHRlci1zcGFjaW5nOiAwLjA4ZW07XG4gICAgICB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlO1xuICAgICAgbWFyZ2luLWJvdHRvbTogM3B4O1xuICAgIH1cblxuICAgIC8qIFJpZ2h0IGNvbHVtbjogRGlhZ25vc2lzICYgVmVyZGljdCBEb3NzaWVyIFBhbmVsICovXG4gICAgLnZlcmRpY3QtcGFuZWwge1xuICAgICAgZmxleDogMC45MjtcbiAgICAgIG1pbi13aWR0aDogMjk1cHg7XG4gICAgICBtYXgtd2lkdGg6IDQxMHB4O1xuICAgICAgcG9pbnRlci1ldmVudHM6IGF1dG87XG4gICAgICBiYWNrZ3JvdW5kOiByZ2JhKDI3LCAyMCwgMTUsIDAuOTMpO1xuICAgICAgYm9yZGVyOiAxLjVweCBzb2xpZCByZ2JhKDIwMSwgMTU1LCA1OSwgMC42KTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDVweDtcbiAgICAgIGJveC1zaGFkb3c6IDAgMTZweCAzNnB4IHJnYmEoMCwgMCwgMCwgMC41OCk7XG4gICAgICBjb2xvcjogI2Y0ZWJkODtcbiAgICAgIHBhZGRpbmc6IDE0cHggMTZweDtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgZ2FwOiAxMHB4O1xuICAgICAgb3ZlcmZsb3cteTogYXV0bztcbiAgICAgIGFsaWduLXNlbGY6IGNlbnRlcjtcbiAgICAgIG1heC1oZWlnaHQ6IDEwMCU7XG4gICAgfVxuXG4gICAgLnBhbmVsLXRpdGxlIHtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxMnB4O1xuICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMWVtO1xuICAgICAgY29sb3I6IHZhcigtLWJyYXNzLWJyaWdodCk7XG4gICAgICB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlO1xuICAgICAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkIHJnYmEoMjAxLCAxNTUsIDU5LCAwLjM1KTtcbiAgICAgIHBhZGRpbmctYm90dG9tOiA2cHg7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcbiAgICB9XG5cbiAgICAuZGlhZy1zZWN0aW9uIHtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgZ2FwOiA2cHg7XG4gICAgfVxuXG4gICAgLmRpYWctbGFiZWwge1xuICAgICAgZm9udC1mYW1pbHk6ICdTcGFjZU1vbm8nLCBtb25vc3BhY2U7XG4gICAgICBmb250LXNpemU6IDExcHg7XG4gICAgICBsZXR0ZXItc3BhY2luZzogMC4wNmVtO1xuICAgICAgY29sb3I6ICNkNmM1YWI7XG4gICAgICB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlO1xuICAgIH1cblxuICAgIC5jaG9pY2UtZ3JpZCB7XG4gICAgICBkaXNwbGF5OiBncmlkO1xuICAgICAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiAxZnIgMWZyO1xuICAgICAgZ2FwOiA2cHg7XG4gICAgfVxuXG4gICAgLmNob2ljZS1saXN0IHtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgZ2FwOiA1cHg7XG4gICAgfVxuXG4gICAgLmNob2ljZS1idG4ge1xuICAgICAgdGV4dC1hbGlnbjogbGVmdDtcbiAgICAgIHBhZGRpbmc6IDdweCAxMHB4O1xuICAgICAgbWluLWhlaWdodDogMzZweDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICAgIGJvcmRlcjogMS41cHggc29saWQgcmdiYSgyMTQsIDE5NywgMTcxLCAwLjI4KTtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjU1LCAyNDgsIDIzNSwgMC4wNik7XG4gICAgICBjb2xvcjogI2YzZWFkOTtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BlY3RyYWwnLCBHZW9yZ2lhLCBzZXJpZjtcbiAgICAgIGZvbnQtc2l6ZTogMTMuNXB4O1xuICAgICAgbGluZS1oZWlnaHQ6IDEuMjU7XG4gICAgICBjdXJzb3I6IHBvaW50ZXI7XG4gICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xMnMgZWFzZTtcbiAgICB9XG5cbiAgICAuY2hvaWNlLWJ0bi5jZW50ZXJlZCB7XG4gICAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTEuNXB4O1xuICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMDNlbTtcbiAgICB9XG5cbiAgICAuY2hvaWNlLWJ0bjpob3Zlcjpub3QoOmRpc2FibGVkKSB7XG4gICAgICBiYWNrZ3JvdW5kOiByZ2JhKDIwMSwgMTU1LCA1OSwgMC4xNik7XG4gICAgICBib3JkZXItY29sb3I6IHZhcigtLWJyYXNzLWJyaWdodCk7XG4gICAgfVxuXG4gICAgLmNob2ljZS1idG4uc2VsZWN0ZWQge1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgxODEsIDI5LCAzNiwgMC44NSk7XG4gICAgICBib3JkZXItY29sb3I6ICNmZmQ1N2U7XG4gICAgICBjb2xvcjogI2ZmZmFmMjtcbiAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgfVxuXG4gICAgLmNob2ljZS1idG4uY29ycmVjdC1yZXZlYWwge1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgzMCwgNzcsIDU1LCAwLjkpO1xuICAgICAgYm9yZGVyLWNvbG9yOiAjN2VlMmIwO1xuICAgICAgY29sb3I6ICNmZmY7XG4gICAgfVxuXG4gICAgLmNob2ljZS1idG4ud3JvbmctcmV2ZWFsIHtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMTM1LCAxNywgMjQsIDAuNzIpO1xuICAgICAgYm9yZGVyLWNvbG9yOiAjZmY4ZThlO1xuICAgICAgdGV4dC1kZWNvcmF0aW9uOiBsaW5lLXRocm91Z2g7XG4gICAgfVxuXG4gICAgLmNob2ljZS1idG46ZGlzYWJsZWQge1xuICAgICAgb3BhY2l0eTogMC41O1xuICAgICAgY3Vyc29yOiBkZWZhdWx0O1xuICAgIH1cblxuICAgIC5tdXRlZC1ub3RlIHtcbiAgICAgIGZvbnQtc2l6ZTogMTIuNXB4O1xuICAgICAgZm9udC1zdHlsZTogaXRhbGljO1xuICAgICAgY29sb3I6ICNiNWE0OGQ7XG4gICAgICBwYWRkaW5nOiA2cHggOHB4O1xuICAgICAgYm9yZGVyOiAxcHggZGFzaGVkIHJnYmEoMjAxLCAxNTUsIDU5LCAwLjM1KTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICB9XG5cbiAgICAucHJpbWFyeS1jdGEge1xuICAgICAgd2lkdGg6IDEwMCU7XG4gICAgICBwYWRkaW5nOiAxMXB4IDE2cHg7XG4gICAgICBtaW4taGVpZ2h0OiA0NHB4O1xuICAgICAgYm9yZGVyLXJhZGl1czogNHB4O1xuICAgICAgYm9yZGVyOiAycHggc29saWQgI2YwYzk3NTtcbiAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxODBkZWcsICNjNjIzMmEgMCUsICM4ZTEzMTkgMTAwJSk7XG4gICAgICBjb2xvcjogI2ZmZjlmMDtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxM3B4O1xuICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMDhlbTtcbiAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7XG4gICAgICBjdXJzb3I6IHBvaW50ZXI7XG4gICAgICBib3gtc2hhZG93OiAwIDZweCAxNnB4IHJnYmEoMCwgMCwgMCwgMC40NSk7XG4gICAgICB0cmFuc2l0aW9uOiB0cmFuc2Zvcm0gMC4xMnMgZWFzZSwgZmlsdGVyIDAuMTVzIGVhc2U7XG4gICAgfVxuXG4gICAgLnByaW1hcnktY3RhOmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHtcbiAgICAgIGZpbHRlcjogYnJpZ2h0bmVzcygxLjEpO1xuICAgIH1cblxuICAgIC5wcmltYXJ5LWN0YTphY3RpdmU6bm90KDpkaXNhYmxlZCkge1xuICAgICAgdHJhbnNmb3JtOiBzY2FsZSgwLjk4KTtcbiAgICB9XG5cbiAgICAucHJpbWFyeS1jdGE6ZGlzYWJsZWQge1xuICAgICAgb3BhY2l0eTogMC40NTtcbiAgICAgIGN1cnNvcjogbm90LWFsbG93ZWQ7XG4gICAgICBmaWx0ZXI6IGdyYXlzY2FsZSgwLjQpO1xuICAgIH1cblxuICAgIC5wcmltYXJ5LWN0YS5uZXh0LWJ0biB7XG4gICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTgwZGVnLCAjMjc2MzQ3IDAlLCAjMTg0MTJkIDEwMCUpO1xuICAgICAgYm9yZGVyLWNvbG9yOiAjYTllNWM2O1xuICAgIH1cblxuICAgIC5jcml0aWMtZmVlZGJhY2sge1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgyNDUsIDIzNiwgMjIwLCAwLjEpO1xuICAgICAgYm9yZGVyLWxlZnQ6IDNweCBzb2xpZCB2YXIoLS1icmFzcy1icmlnaHQpO1xuICAgICAgcGFkZGluZzogOHB4IDEwcHg7XG4gICAgICBib3JkZXItcmFkaXVzOiAwIDNweCAzcHggMDtcbiAgICAgIGZvbnQtc2l6ZTogMTNweDtcbiAgICAgIGxpbmUtaGVpZ2h0OiAxLjQyO1xuICAgICAgY29sb3I6ICNmNmVkZTA7XG4gICAgfVxuXG4gICAgLmNyaXRpYy1mZWVkYmFjay1oZWFkIHtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxMXB4O1xuICAgICAgY29sb3I6IHZhcigtLWJyYXNzLWJyaWdodCk7XG4gICAgICBtYXJnaW4tYm90dG9tOiA0cHg7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICAgIH1cblxuICAgIC8qIEZ1bGxzY3JlZW4gT3ZlcmxheXMgKFRpdGxlICYgU3VtbWFyeSkgKi9cbiAgICAub3ZlcmxheS1iYWNrZHJvcCB7XG4gICAgICBwb3NpdGlvbjogZml4ZWQ7XG4gICAgICBpbnNldDogMDtcbiAgICAgIHotaW5kZXg6IDQwO1xuICAgICAgcG9pbnRlci1ldmVudHM6IGF1dG87XG4gICAgICBiYWNrZ3JvdW5kOiByZ2JhKDE2LCAxMSwgOCwgMC42Mik7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICAgICAgcGFkZGluZzogMjBweDtcbiAgICB9XG5cbiAgICAuZWRpdG9yaWFsLW1vZGFsIHtcbiAgICAgIHdpZHRoOiBtaW4oNjIwcHgsIDk0dncpO1xuICAgICAgbWF4LWhlaWdodDogOTBkdmg7XG4gICAgICBvdmVyZmxvdy15OiBhdXRvO1xuICAgICAgYmFja2dyb3VuZDogdmFyKC0tcGFwZXItY3JlYW0pIHVybCgnYXNzZXRzL3BhcGVyX3RleHR1cmUucG5nJykgcmVwZWF0O1xuICAgICAgYmFja2dyb3VuZC1zaXplOiA0MDBweCA0MDBweDtcbiAgICAgIGJvcmRlcjogMnB4IHNvbGlkICM5ZTg0NjI7XG4gICAgICBib3JkZXItcmFkaXVzOiA0cHg7XG4gICAgICBib3gtc2hhZG93OiAwIDI0cHggNjBweCByZ2JhKDAsIDAsIDAsIDAuNzIpLCBpbnNldCAwIDAgMCA2cHggdmFyKC0tcGFwZXItY3JlYW0pLCBpbnNldCAwIDAgMCA4cHggIzI2MWUxNztcbiAgICAgIHBhZGRpbmc6IDI4cHggMzJweDtcbiAgICAgIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgICAgIGNvbG9yOiB2YXIoLS1pbmstZGFyayk7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICAgIGdhcDogMTRweDtcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgfVxuXG4gICAgLm1vZGFsLWtpY2tlciB7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTEuNXB4O1xuICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMTRlbTtcbiAgICAgIGNvbG9yOiB2YXIoLS1jcmltc29uKTtcbiAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7XG4gICAgfVxuXG4gICAgLm1vZGFsLXRpdGxlIHtcbiAgICAgIG1hcmdpbjogMDtcbiAgICAgIGZvbnQtc2l6ZTogY2xhbXAoMzBweCwgNC42dncsIDQ2cHgpO1xuICAgICAgbGluZS1oZWlnaHQ6IDEuMDU7XG4gICAgICBjb2xvcjogIzFhMTQwZjtcbiAgICAgIGxldHRlci1zcGFjaW5nOiAtMC4wMWVtO1xuICAgIH1cblxuICAgIC5tb2RhbC1ydWxlIHtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgaGVpZ2h0OiAzcHg7XG4gICAgICBib3JkZXItdG9wOiAycHggc29saWQgIzI0MWMxNjtcbiAgICAgIGJvcmRlci1ib3R0b206IDFweCBzb2xpZCAjMjQxYzE2O1xuICAgIH1cblxuICAgIC5tb2RhbC1zdWJ0aXRsZSB7XG4gICAgICBtYXJnaW46IDA7XG4gICAgICBmb250LXNpemU6IGNsYW1wKDE1cHgsIDEuOHZ3LCAxOHB4KTtcbiAgICAgIGxpbmUtaGVpZ2h0OiAxLjQ4O1xuICAgICAgY29sb3I6ICMzYjJmMjQ7XG4gICAgICBtYXgtd2lkdGg6IDUwMHB4O1xuICAgIH1cblxuICAgIC5tb2RhbC1zdGVwcyB7XG4gICAgICBkaXNwbGF5OiBncmlkO1xuICAgICAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQoMywgMWZyKTtcbiAgICAgIGdhcDogMTBweDtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgdGV4dC1hbGlnbjogbGVmdDtcbiAgICB9XG5cbiAgICAuc3RlcC1jaGlwIHtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMzQsIDI0LCAxNywgMC4wNik7XG4gICAgICBib3JkZXI6IDFweCBzb2xpZCByZ2JhKDExMCwgODQsIDU4LCAwLjM1KTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICAgIHBhZGRpbmc6IDlweCAxMHB4O1xuICAgICAgZm9udC1zaXplOiAxM3B4O1xuICAgICAgbGluZS1oZWlnaHQ6IDEuMzI7XG4gICAgfVxuXG4gICAgLnN0ZXAtY2hpcCBzdHJvbmcge1xuICAgICAgZGlzcGxheTogYmxvY2s7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTFweDtcbiAgICAgIGNvbG9yOiB2YXIoLS1jcmltc29uKTtcbiAgICAgIG1hcmdpbi1ib3R0b206IDNweDtcbiAgICB9XG5cbiAgICAuc3VtbWFyeS1zdGF0cyB7XG4gICAgICBkaXNwbGF5OiBncmlkO1xuICAgICAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQoMywgMWZyKTtcbiAgICAgIGdhcDogMTBweDtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgIH1cblxuICAgIC5zdGF0LWJveCB7XG4gICAgICBiYWNrZ3JvdW5kOiByZ2JhKDM0LCAyNCwgMTcsIDAuMDcpO1xuICAgICAgYm9yZGVyOiAxLjVweCBzb2xpZCAjYmRhODg5O1xuICAgICAgYm9yZGVyLXJhZGl1czogM3B4O1xuICAgICAgcGFkZGluZzogMTBweCA4cHg7XG4gICAgfVxuXG4gICAgLnN0YXQtdmFsIHtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAyMnB4O1xuICAgICAgY29sb3I6IHZhcigtLWNyaW1zb24pO1xuICAgIH1cblxuICAgIC5zdGF0LWxibCB7XG4gICAgICBmb250LWZhbWlseTogJ1NwYWNlTW9ubycsIG1vbm9zcGFjZTtcbiAgICAgIGZvbnQtc2l6ZTogMTAuNXB4O1xuICAgICAgY29sb3I6ICM1MzQ0MzY7XG4gICAgICB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlO1xuICAgICAgbWFyZ2luLXRvcDogMnB4O1xuICAgIH1cblxuICAgIC5sZWRnZXItbGlzdCB7XG4gICAgICB3aWR0aDogMTAwJTtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgZ2FwOiA1cHg7XG4gICAgICB0ZXh0LWFsaWduOiBsZWZ0O1xuICAgIH1cblxuICAgIC5sZWRnZXItcm93IHtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICAgICAgZ2FwOiA4cHg7XG4gICAgICBwYWRkaW5nOiA2cHggMTBweDtcbiAgICAgIGJvcmRlci1ib3R0b206IDFweCBkYXNoZWQgcmdiYSg5MCwgNzYsIDYyLCAwLjM1KTtcbiAgICAgIGZvbnQtc2l6ZTogMTMuNXB4O1xuICAgIH1cblxuICAgIC5sZWRnZXItcHRzIHtcbiAgICAgIGZvbnQtZmFtaWx5OiAnU3BhY2VNb25vJywgbW9ub3NwYWNlO1xuICAgICAgZm9udC1zaXplOiAxMnB4O1xuICAgICAgY29sb3I6IHZhcigtLWZvcmVzdCk7XG4gICAgICBmbGV4LXNocmluazogMDtcbiAgICB9XG5cbiAgICAubGVkZ2VyLXB0cy5taWQgeyBjb2xvcjogdmFyKC0tYW1iZXIpOyB9XG5cbiAgICAvKiBDb21wYWN0IHJlc3BvbnNpdmUgYWRqdXN0bWVudHMgZm9yIGVkaXRvciBwYW5lICh+ODIwcHgpICYgcGhvbmUgbGFuZHNjYXBlICg4NDR4MzkwKSAqL1xuICAgIEBtZWRpYSAobWF4LXdpZHRoOiA5MjBweCksIChtYXgtaGVpZ2h0OiA1MjBweCkge1xuICAgICAgLmh1ZC1iYXIge1xuICAgICAgICBwYWRkaW5nOiA1cHggMTJweCAzcHggNjRweDtcbiAgICAgICAgZ2FwOiA2cHg7XG4gICAgICB9XG4gICAgICAuaHVkLXBpbGwsIC5odWQtYnRuIHtcbiAgICAgICAgZm9udC1zaXplOiAxMXB4O1xuICAgICAgICBwYWRkaW5nOiA0cHggOHB4O1xuICAgICAgICBtaW4taGVpZ2h0OiAzMHB4O1xuICAgICAgfVxuICAgICAgLmRlc2std29ya3NwYWNlIHtcbiAgICAgICAgZ2FwOiAxMHB4O1xuICAgICAgICBwYWRkaW5nOiAzcHggMTJweCA4cHggMTJweDtcbiAgICAgIH1cbiAgICAgIC5tZW1vLWNhcmQge1xuICAgICAgICBwYWRkaW5nOiA5cHggMTNweDtcbiAgICAgICAgZ2FwOiA1cHg7XG4gICAgICB9XG4gICAgICAubWVtby1tYXN0aGVhZCB7XG4gICAgICAgIGZvbnQtc2l6ZTogOS41cHg7XG4gICAgICAgIHBhZGRpbmc6IDNweCAwO1xuICAgICAgfVxuICAgICAgLm1lbW8tbW9kZS1iYWRnZSB7XG4gICAgICAgIGZvbnQtc2l6ZTogOS41cHg7XG4gICAgICAgIHBhZGRpbmc6IDFweCA2cHg7XG4gICAgICB9XG4gICAgICAubWVtby1oZWFkbGluZSB7XG4gICAgICAgIGZvbnQtc2l6ZTogMTVweDtcbiAgICAgICAgbGluZS1oZWlnaHQ6IDEuMTU7XG4gICAgICB9XG4gICAgICAubWVtby1ieWxpbmUge1xuICAgICAgICBmb250LXNpemU6IDExcHg7XG4gICAgICAgIHBhZGRpbmctYm90dG9tOiAzcHg7XG4gICAgICB9XG4gICAgICAubWVtby1ib2R5IHtcbiAgICAgICAgZm9udC1zaXplOiAxMi41cHg7XG4gICAgICAgIGxpbmUtaGVpZ2h0OiAxLjM4O1xuICAgICAgICBnYXA6IDVweDtcbiAgICAgIH1cbiAgICAgIC5jdWUtdGFnZ2VyLWJhciB7XG4gICAgICAgIG1hcmdpbi10b3A6IDJweDtcbiAgICAgICAgcGFkZGluZzogNXB4IDhweDtcbiAgICAgICAgZ2FwOiA2cHg7XG4gICAgICB9XG4gICAgICAuY3VlLXRhZ2dlci1wcm9tcHQge1xuICAgICAgICBmb250LXNpemU6IDEwcHg7XG4gICAgICAgIG1pbi13aWR0aDogMTEwcHg7XG4gICAgICB9XG4gICAgICAudGFnLWJ0biB7XG4gICAgICAgIGZvbnQtc2l6ZTogMTAuNXB4O1xuICAgICAgICBwYWRkaW5nOiA0cHggOHB4O1xuICAgICAgICBtaW4taGVpZ2h0OiAzMHB4O1xuICAgICAgfVxuICAgICAgLnZlcmRpY3QtcGFuZWwge1xuICAgICAgICBtaW4td2lkdGg6IDI2NXB4O1xuICAgICAgICBtYXgtd2lkdGg6IDM0MHB4O1xuICAgICAgICBwYWRkaW5nOiA4cHggMTBweDtcbiAgICAgICAgZ2FwOiA1cHg7XG4gICAgICB9XG4gICAgICAucGFuZWwtdGl0bGUge1xuICAgICAgICBmb250LXNpemU6IDEwLjVweDtcbiAgICAgICAgcGFkZGluZy1ib3R0b206IDRweDtcbiAgICAgIH1cbiAgICAgIC5kaWFnLXNlY3Rpb24ge1xuICAgICAgICBnYXA6IDNweDtcbiAgICAgIH1cbiAgICAgIC5kaWFnLWxhYmVsIHtcbiAgICAgICAgZm9udC1zaXplOiA5LjVweDtcbiAgICAgIH1cbiAgICAgIC5jaG9pY2UtbGlzdCB7XG4gICAgICAgIGRpc3BsYXk6IGdyaWQ7XG4gICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogMWZyIDFmcjtcbiAgICAgICAgZ2FwOiA0cHg7XG4gICAgICB9XG4gICAgICAuY2hvaWNlLWJ0biB7XG4gICAgICAgIHBhZGRpbmc6IDRweCA2cHg7XG4gICAgICAgIG1pbi1oZWlnaHQ6IDI4cHg7XG4gICAgICAgIGZvbnQtc2l6ZTogMTFweDtcbiAgICAgICAgbGluZS1oZWlnaHQ6IDEuMTg7XG4gICAgICB9XG4gICAgICAuY2hvaWNlLWJ0bi5jZW50ZXJlZCB7XG4gICAgICAgIGZvbnQtc2l6ZTogMTAuNXB4O1xuICAgICAgfVxuICAgICAgLnByaW1hcnktY3RhIHtcbiAgICAgICAgcGFkZGluZzogN3B4IDEycHg7XG4gICAgICAgIG1pbi1oZWlnaHQ6IDM0cHg7XG4gICAgICAgIGZvbnQtc2l6ZTogMTEuNXB4O1xuICAgICAgfVxuICAgICAgLmNyaXRpYy1mZWVkYmFjayB7XG4gICAgICAgIHBhZGRpbmc6IDVweCA4cHg7XG4gICAgICAgIGZvbnQtc2l6ZTogMTFweDtcbiAgICAgICAgbGluZS1oZWlnaHQ6IDEuMztcbiAgICAgIH1cbiAgICAgIC5lZGl0b3JpYWwtbW9kYWwge1xuICAgICAgICBwYWRkaW5nOiAxNHB4IDIwcHg7XG4gICAgICAgIGdhcDogOHB4O1xuICAgICAgICB3aWR0aDogbWluKDY0MHB4LCA5NHZ3KTtcbiAgICAgIH1cbiAgICAgIC5tb2RhbC10aXRsZSB7XG4gICAgICAgIGZvbnQtc2l6ZTogMjhweDtcbiAgICAgIH1cbiAgICAgIC5tb2RhbC1zdWJ0aXRsZSB7XG4gICAgICAgIGZvbnQtc2l6ZTogMTMuNXB4O1xuICAgICAgICBsaW5lLWhlaWdodDogMS4zNTtcbiAgICAgIH1cbiAgICAgIC5tb2RhbC1zdGVwcyB7XG4gICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KDMsIDFmcik7XG4gICAgICAgIGdhcDogN3B4O1xuICAgICAgfVxuICAgICAgLnN0ZXAtY2hpcCB7XG4gICAgICAgIHBhZGRpbmc6IDZweCA4cHg7XG4gICAgICAgIGZvbnQtc2l6ZTogMTEuNXB4O1xuICAgICAgICBsaW5lLWhlaWdodDogMS4yNTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvKiBQb3J0cmFpdCBwaG9uZSBmYWxsYmFjayAqL1xuICAgIEBtZWRpYSAobWF4LXdpZHRoOiA2NDBweCkgYW5kIChvcmllbnRhdGlvbjogcG9ydHJhaXQpIHtcbiAgICAgIC5kZXNrLXdvcmtzcGFjZSB7XG4gICAgICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gICAgICAgIG92ZXJmbG93LXk6IGF1dG87XG4gICAgICAgIHBvaW50ZXItZXZlbnRzOiBhdXRvO1xuICAgICAgfVxuICAgICAgLm1lbW8tc3RhZ2Uge1xuICAgICAgICBmbGV4OiBub25lO1xuICAgICAgfVxuICAgICAgLnZlcmRpY3QtcGFuZWwge1xuICAgICAgICBtYXgtd2lkdGg6IDEwMCU7XG4gICAgICAgIG1pbi13aWR0aDogMDtcbiAgICAgICAgd2lkdGg6IDEwMCU7XG4gICAgICAgIG92ZXJmbG93LXk6IHZpc2libGU7XG4gICAgICB9XG4gICAgICAubW9kYWwtc3RlcHMge1xuICAgICAgICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IDFmcjtcbiAgICAgIH1cbiAgICB9XG4gIGA7XG4gIGRvY3VtZW50LmhlYWQuYXBwZW5kQ2hpbGQoc3R5bGUpO1xufVxuIiwgImltcG9ydCBnc2FwIGZyb20gJ2dzYXAnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEVTU0FZX1NUQUNLIH0gZnJvbSAnLi9kYXRhL2Vzc2F5cyc7XG5pbXBvcnQgeyBFZGl0b3JpYWxBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRGVza0NhbnZhcyB9IGZyb20gJy4vZGVza0NhbnZhcyc7XG5pbXBvcnQgeyBpbmplY3RTdHlsZXMgfSBmcm9tICcuL3N0eWxlcyc7XG5pbXBvcnQgdHlwZSB7XG4gIENhc2VFdmFsdWF0aW9uLFxuICBDb21pY1Rvb2wsXG4gIEN1ZVRhZyxcbiAgRXNzYXlDYXNlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGVyc2lzdGVudFJlY29yZCxcbiAgVmVyZGljdEludGVudCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3NhdGlyZV9zY2FscGVsX3JlY29yZF92MSc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBQZXJzaXN0ZW50UmVjb3JkID0ge1xuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RBY2N1cmFjeTogMCxcbiAgc3RhY2tzQ29tcGxldGVkOiAwLFxufTtcblxuY29uc3QgVE9PTF9MQUJFTFM6IEFycmF5PHsgaWQ6IEV4Y2x1ZGU8Q29taWNUb29sLCAnbm9uZSc+OyBsYWJlbDogc3RyaW5nIH0+ID0gW1xuICB7IGlkOiAnZXhhZ2dlcmF0aW9uJywgbGFiZWw6ICdFeGFnZ2VyYXRpb24nIH0sXG4gIHsgaWQ6ICdpbmNvbmdydWl0eScsIGxhYmVsOiAnSW5jb25ncnVpdHknIH0sXG4gIHsgaWQ6ICdyZXZlcnNhbCcsIGxhYmVsOiAnUmV2ZXJzYWwnIH0sXG4gIHsgaWQ6ICdwYXJvZHknLCBsYWJlbDogJ1Bhcm9keScgfSxcbl07XG5cbmNvbnN0IFRBR19CQURHRV9URVhUOiBSZWNvcmQ8Q3VlVGFnLCBzdHJpbmc+ID0ge1xuICBoeXBlcmJvbGU6ICdIWVAnLFxuICB1bmRlcnN0YXRlbWVudDogJ1VORCcsXG4gIGxpdGVyYWw6ICdMSVQnLFxufTtcblxuZnVuY3Rpb24gZ2V0U2h1ZmZsZWRUYXJnZXRPcmRlcihjYXNlSWR4OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiBudW1iZXJbXSB7XG4gIC8vIERldGVybWluaXN0aWMgbm9uLXRyaXZpYWwgc2h1ZmZsZSBwZXIgY2FzZSBzbyB0aGUgY29ycmVjdCBhbnN3ZXIgbW92ZXMgYXJvdW5kXG4gIGNvbnN0IG9yZGVyczogbnVtYmVyW11bXSA9IFtcbiAgICBbMSwgMCwgMiwgM10sXG4gICAgWzIsIDMsIDAsIDFdLFxuICAgIFswLCAyLCAxLCAzXSxcbiAgICBbMywgMSwgMCwgMl0sXG4gICAgWzEsIDIsIDMsIDBdLFxuICAgIFsyLCAwLCAzLCAxXSxcbiAgXTtcbiAgY29uc3QgY2hvc2VuID0gb3JkZXJzW2Nhc2VJZHggJSBvcmRlcnMubGVuZ3RoXTtcbiAgaWYgKGNob3NlbiAmJiBjaG9zZW4ubGVuZ3RoID09PSBjb3VudCkgcmV0dXJuIGNob3NlbjtcbiAgcmV0dXJuIEFycmF5LmZyb20oeyBsZW5ndGg6IGNvdW50IH0sIChfLCBpKSA9PiBpKTtcbn1cblxuY2xhc3MgU2F0aXJlU2NhbHBlbEdhbWUge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlc2tDYW52YXM6IERlc2tDYW52YXM7XG4gIHByaXZhdGUgYXVkaW86IEVkaXRvcmlhbEF1ZGlvO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBtYXhQb3NzaWJsZVNvRmFyID0gMDtcbiAgcHJpdmF0ZSB4cmF5QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRDdWVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VlVGFnczogUmVjb3JkPHN0cmluZywgQ3VlVGFnPiA9IHt9O1xuICBwcml2YXRlIHNlbGVjdGVkSW50ZW50OiBWZXJkaWN0SW50ZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRUb29sOiBDb21pY1Rvb2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRhcmdldEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50RXZhbDogQ2FzZUV2YWx1YXRpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBldmFsdWF0aW9uczogQ2FzZUV2YWx1YXRpb25bXSA9IFtdO1xuICBwcml2YXRlIHJlY29yZDogUGVyc2lzdGVudFJlY29yZCA9IHsgLi4uREVGQVVMVF9SRUNPUkQgfTtcblxuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHRyYW5zaXRpb25pbmcgPSBmYWxzZTtcblxuICBwcml2YXRlIGxvdXBlRWw6IEhUTUxEaXZFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGluamVjdFN0eWxlcygpO1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IHJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwLXJvb3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgICBpZiAoIWNhbnZhcyB8fCAhcm9vdCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNkZXNrLWNhbnZhcyBvciAjYXBwLXJvb3QnKTtcbiAgICB9XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmRlc2tDYW52YXMgPSBuZXcgRGVza0NhbnZhcyhjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRWRpdG9yaWFsQXVkaW8oKTtcblxuICAgIHRoaXMubG91cGVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMubG91cGVFbC5jbGFzc05hbWUgPSAnbG91cGUtcGVlayc7XG4gICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZCh0aGlzLmxvdXBlRWwpO1xuXG4gICAgdGhpcy5iaW5kR2xvYmFsSW5wdXRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcblxuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVSZWNvcmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVJlY29yZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQZXJzaXN0ZW50UmVjb3JkPihTVE9SQUdFX0tFWSwgREVGQVVMVF9SRUNPUkQpO1xuICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICB0aGlzLnJlY29yZCA9IHtcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFNjb3JlKSA/IHNhdmVkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgIGJlc3RBY2N1cmFjeTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RBY2N1cmFjeSkgPyBzYXZlZC5iZXN0QWNjdXJhY3kgOiAwLFxuICAgICAgICBzdGFja3NDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5zdGFja3NDb21wbGV0ZWQpID8gc2F2ZWQuc3RhY2tzQ29tcGxldGVkIDogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbElucHV0cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1N0YWNrKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudHJhbnNpdGlvbmluZykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKGtleSA9PT0gJ3gnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50b2dnbGVYcmF5KCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLmN1cnJlbnRFdmFsICYmIHRoaXMuc2VsZWN0ZWRDdWVJZCkge1xuICAgICAgICBpZiAoa2V5ID09PSAnMScpIHRoaXMudGFnQ3VlKHRoaXMuc2VsZWN0ZWRDdWVJZCwgJ2h5cGVyYm9sZScpO1xuICAgICAgICBlbHNlIGlmIChrZXkgPT09ICcyJykgdGhpcy50YWdDdWUodGhpcy5zZWxlY3RlZEN1ZUlkLCAndW5kZXJzdGF0ZW1lbnQnKTtcbiAgICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMycpIHRoaXMudGFnQ3VlKHRoaXMuc2VsZWN0ZWRDdWVJZCwgJ2xpdGVyYWwnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50RXZhbCAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRNZW1vKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfSwgeyBvbmNlOiB0cnVlIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Q2FzZSgpOiBFc3NheUNhc2Uge1xuICAgIHJldHVybiBFU1NBWV9TVEFDS1t0aGlzLmNhc2VJbmRleF0gPz8gRVNTQVlfU1RBQ0tbMF07XG4gIH1cblxuICBwcml2YXRlIGdldEFjY3VyYWN5KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMubWF4UG9zc2libGVTb0ZhciA8PSAwKSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKCh0aGlzLnNjb3JlIC8gdGhpcy5tYXhQb3NzaWJsZVNvRmFyKSAqIDEwMCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgdG90YWxDdWVzID0gT2JqZWN0LmtleXMoYy5jdWVzKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGNhc2VJbmRleDogdGhpcy5jYXNlSW5kZXgsXG4gICAgICAgIHRvdGFsQ2FzZXM6IEVTU0FZX1NUQUNLLmxlbmd0aCxcbiAgICAgICAgeHJheUFjdGl2ZTogdGhpcy54cmF5QWN0aXZlLFxuICAgICAgICB0YWdnZWRDb3VudDogT2JqZWN0LmtleXModGhpcy5jdWVUYWdzKS5sZW5ndGgsXG4gICAgICAgIHRvdGFsQ3VlcyxcbiAgICAgICAgc3VibWl0dGVkOiB0aGlzLmN1cnJlbnRFdmFsICE9PSBudWxsLFxuICAgICAgICBhY2N1cmFjeTogdGhpcy5nZXRBY2N1cmFjeSgpLFxuICAgICAgfSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5yZWNvcmQuYmVzdFNjb3JlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNIYW5kbGVTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLmRlc2tDYW52YXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5kZXNrQ2FudmFzLnJlbmRlcih0aGlzLnhyYXlBY3RpdmUpO1xuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1N0YWNrKCk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlWHJheTogKCkgPT4ge1xuICAgICAgICB0aGlzLnRvZ2dsZVhyYXkoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VHMgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuZGVza0NhbnZhcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVza0NhbnZhcy5yZW5kZXIodGhpcy54cmF5QWN0aXZlKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgc3RhcnROZXdTdGFjaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U3dvb3NoKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5jYXNlSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubWF4UG9zc2libGVTb0ZhciA9IDA7XG4gICAgdGhpcy5ldmFsdWF0aW9ucyA9IFtdO1xuICAgIHRoaXMucmVzZXRDYXNlSW5wdXRzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICB0aGlzLmFuaW1hdGVNZW1vRW50cmFuY2UoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldENhc2VJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICBjb25zdCBjdWVJZHMgPSBPYmplY3Qua2V5cyhjLmN1ZXMpO1xuICAgIHRoaXMueHJheUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRDdWVJZCA9IGN1ZUlkc1swXSA/PyBudWxsO1xuICAgIHRoaXMuY3VlVGFncyA9IHt9O1xuICAgIHRoaXMuc2VsZWN0ZWRJbnRlbnQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkVGFyZ2V0SW5kZXggPSBudWxsO1xuICAgIHRoaXMuY3VycmVudEV2YWwgPSBudWxsO1xuICAgIHRoaXMuaGlkZUxvdXBlKCk7XG4gIH1cblxuICB0b2dnbGVYcmF5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMueHJheUFjdGl2ZSA9ICF0aGlzLnhyYXlBY3RpdmU7XG4gICAgdGhpcy5hdWRpby5wbGF5TGVucyh0aGlzLnhyYXlBY3RpdmUpO1xuICAgIHRoaXMuaGlkZUxvdXBlKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignLm1lbW8tY2FyZCcpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoY2FyZCkge1xuICAgICAgZ3NhcC5mcm9tVG8oY2FyZCwgeyBzY2FsZTogMC45OTIgfSwgeyBzY2FsZTogMSwgZHVyYXRpb246IDAuMjIsIGVhc2U6ICdwb3dlcjIub3V0JyB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdEN1ZShjdWVJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudEV2YWwpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRDdWVJZCA9IGN1ZUlkO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHRhZ0N1ZShjdWVJZDogc3RyaW5nLCB0YWc6IEN1ZVRhZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmN1cnJlbnRFdmFsKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNjcmF0Y2goKTtcbiAgICB0aGlzLmN1ZVRhZ3NbY3VlSWRdID0gdGFnO1xuXG4gICAgLy8gQXV0by1hZHZhbmNlIHNlbGVjdGlvbiB0byBuZXh0IHVudGFnZ2VkIGN1ZSBmb3IgZWZmb3J0bGVzcyBmbG93XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICBjb25zdCBjdWVJZHMgPSBPYmplY3Qua2V5cyhjLmN1ZXMpO1xuICAgIGNvbnN0IG5leHRVbnRhZ2dlZCA9IGN1ZUlkcy5maW5kKChpZCkgPT4gIXRoaXMuY3VlVGFnc1tpZF0pO1xuICAgIGlmIChuZXh0VW50YWdnZWQpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDdWVJZCA9IG5leHRVbnRhZ2dlZDtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcigpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG5cbiAgICBjb25zdCBzcGFuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLWN1ZS1pZD1cIiR7Y3VlSWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChzcGFuKSB7XG4gICAgICBjb25zdCByZWN0ID0gc3Bhbi5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGJ1cnN0Q29sb3IgPVxuICAgICAgICB0YWcgPT09ICdoeXBlcmJvbGUnID8gJyNiNTFkMjQnIDogdGFnID09PSAndW5kZXJzdGF0ZW1lbnQnID8gJyNhODU1MTMnIDogJyMxZTRkMzcnO1xuICAgICAgdGhpcy5kZXNrQ2FudmFzLnRyaWdnZXJCdXJzdChyZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LCByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LCBidXJzdENvbG9yLCAxMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RJbnRlbnQoaW50ZW50OiBWZXJkaWN0SW50ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudEV2YWwpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRJbnRlbnQgPSBpbnRlbnQ7XG4gICAgaWYgKGludGVudCA9PT0gJ2dlbnVpbmUnKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVG9vbCA9ICdub25lJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRUb29sID09PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0VG9vbCh0b29sOiBDb21pY1Rvb2wpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jdXJyZW50RXZhbCB8fCB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnZ2VudWluZScpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdG9vbDtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RUYXJnZXQob3JpZ2luYWxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudEV2YWwpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJbmRleCA9IG9yaWdpbmFsSW5kZXg7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuU3VibWl0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmN1cnJlbnRFdmFsICE9PSBudWxsKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkSW50ZW50KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRJbnRlbnQgPT09ICdzYXRpcmUnICYmICghdGhpcy5zZWxlY3RlZFRvb2wgfHwgdGhpcy5zZWxlY3RlZFRvb2wgPT09ICdub25lJykpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUYXJnZXRJbmRleCA9PT0gbnVsbCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBzdWJtaXRWZXJkaWN0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW5TdWJtaXQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgY3VlTGlzdCA9IE9iamVjdC52YWx1ZXMoYy5jdWVzKTtcbiAgICBsZXQgY3Vlc0NvcnJlY3QgPSAwO1xuICAgIGZvciAoY29uc3QgY3VlIG9mIGN1ZUxpc3QpIHtcbiAgICAgIGlmICh0aGlzLmN1ZVRhZ3NbY3VlLmlkXSA9PT0gY3VlLmNvcnJlY3RUYWcpIHtcbiAgICAgICAgY3Vlc0NvcnJlY3QrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBpbnRlbnRDb3JyZWN0ID0gdGhpcy5zZWxlY3RlZEludGVudCA9PT0gYy5jb3JyZWN0SW50ZW50O1xuICAgIGNvbnN0IHRvb2xDb3JyZWN0ID1cbiAgICAgIGMuY29ycmVjdEludGVudCA9PT0gJ2dlbnVpbmUnXG4gICAgICAgID8gdGhpcy5zZWxlY3RlZEludGVudCA9PT0gJ2dlbnVpbmUnXG4gICAgICAgIDogdGhpcy5zZWxlY3RlZFRvb2wgPT09IGMuY29ycmVjdFRvb2w7XG4gICAgY29uc3QgdGFyZ2V0Q29ycmVjdCA9IHRoaXMuc2VsZWN0ZWRUYXJnZXRJbmRleCA9PT0gYy5jb3JyZWN0VGFyZ2V0SW5kZXg7XG5cbiAgICAvLyBQb2ludHM6IDEwIHBlciBjdWUgKDMwKSArIDMwIGludGVudCArIDIwIHRvb2wgKyAyMCB0YXJnZXQgPSAxMDAgbWF4IHBlciBtZW1vXG4gICAgY29uc3QgbWF4UG9pbnRzID0gY3VlTGlzdC5sZW5ndGggKiAxMCArIDcwO1xuICAgIGNvbnN0IHBvaW50c0Vhcm5lZCA9XG4gICAgICBjdWVzQ29ycmVjdCAqIDEwICtcbiAgICAgIChpbnRlbnRDb3JyZWN0ID8gMzAgOiAwKSArXG4gICAgICAodG9vbENvcnJlY3QgPyAyMCA6IDApICtcbiAgICAgICh0YXJnZXRDb3JyZWN0ID8gMjAgOiAwKTtcblxuICAgIGNvbnN0IHN0YW1wTGFiZWwgPSB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnc2F0aXJlJyA/ICdTQVRJUkUgRVhQT1NFRCcgOiAnR0VOVUlORSBQUk9QT1NBTCc7XG4gICAgY29uc3QgaXNQZXJmZWN0ID0gcG9pbnRzRWFybmVkID09PSBtYXhQb2ludHM7XG5cbiAgICB0aGlzLmN1cnJlbnRFdmFsID0ge1xuICAgICAgY2FzZUlkOiBjLmlkLFxuICAgICAgaGVhZGxpbmU6IGMuaGVhZGxpbmUsXG4gICAgICBpbnRlbnRDb3JyZWN0LFxuICAgICAgdG9vbENvcnJlY3QsXG4gICAgICB0YXJnZXRDb3JyZWN0LFxuICAgICAgY3Vlc0NvcnJlY3QsXG4gICAgICBjdWVzVG90YWw6IGN1ZUxpc3QubGVuZ3RoLFxuICAgICAgcG9pbnRzRWFybmVkLFxuICAgICAgbWF4UG9pbnRzLFxuICAgICAgc3RhbXBMYWJlbCxcbiAgICAgIGlzUGVyZmVjdCxcbiAgICB9O1xuICAgIHRoaXMuZXZhbHVhdGlvbnMucHVzaCh0aGlzLmN1cnJlbnRFdmFsKTtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50c0Vhcm5lZDtcbiAgICB0aGlzLm1heFBvc3NpYmxlU29GYXIgKz0gbWF4UG9pbnRzO1xuICAgIHRoaXMueHJheUFjdGl2ZSA9IHRydWU7IC8vIFJldmVhbCBmdWxsIFgtUmF5IHN1YnRleHQgb24gdmVyZGljdCByZXZpZXdcblxuICAgIHRoaXMuYXVkaW8ucGxheVN0YW1wKGludGVudENvcnJlY3QgJiYgdGFyZ2V0Q29ycmVjdCk7XG4gICAgdGhpcy5kZXNrQ2FudmFzLnRyaWdnZXJTaGFrZSg3LCAwLjI0KTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG5cbiAgICAvLyBBbmltYXRlIHJ1YmJlciBzdGFtcCBzbGFtIG9udG8gbWFudXNjcmlwdFxuICAgIGNvbnN0IHN0YW1wRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignLnZlcmRpY3Qtc3RhbXAtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoc3RhbXBFbCkge1xuICAgICAgY29uc3QgcmVjdCA9IHN0YW1wRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLmRlc2tDYW52YXMudHJpZ2dlckJ1cnN0KFxuICAgICAgICByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LFxuICAgICAgICByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LFxuICAgICAgICB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnc2F0aXJlJyA/ICcjYjUxZDI0JyA6ICcjMWU0ZDM3JyxcbiAgICAgICAgMjYsXG4gICAgICApO1xuICAgICAgZ3NhcC5mcm9tVG8oXG4gICAgICAgIHN0YW1wRWwsXG4gICAgICAgIHsgc2NhbGU6IDIuMiwgb3BhY2l0eTogMCwgcm90YXRpb246IC0yMiB9LFxuICAgICAgICB7IHNjYWxlOiAxLCBvcGFjaXR5OiAwLjk2LCByb3RhdGlvbjogLTEwLCBkdXJhdGlvbjogMC4yOCwgZWFzZTogJ2JhY2sub3V0KDEuNiknIH0sXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dE1lbW8oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHJhbnNpdGlvbmluZykgcmV0dXJuO1xuICAgIHRoaXMudHJhbnNpdGlvbmluZyA9IHRydWU7XG4gICAgdGhpcy5oaWRlTG91cGUoKTtcblxuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuY2FzZUluZGV4ID49IEVTU0FZX1NUQUNLLmxlbmd0aCAtIDE7XG4gICAgY29uc3Qgc2hlbGwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignLm1lbW8tc3RhY2stc2hlbGwnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG5cbiAgICBjb25zdCBmaW5pc2hBZHZhbmNlID0gKCkgPT4ge1xuICAgICAgaWYgKGlzTGFzdCkge1xuICAgICAgICB0aGlzLmZpbmlzaFN0YWNrKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhc2VJbmRleCsrO1xuICAgICAgICB0aGlzLnJlc2V0Q2FzZUlucHV0cygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTd29vc2goKTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgdGhpcy5hbmltYXRlTWVtb0VudHJhbmNlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgfTtcblxuICAgIGlmIChzaGVsbCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3dvb3NoKCk7XG4gICAgICBnc2FwLnRvKHNoZWxsLCB7XG4gICAgICAgIHg6IC13aW5kb3cuaW5uZXJXaWR0aCAqIDAuNjUsXG4gICAgICAgIHk6IC0zNixcbiAgICAgICAgcm90YXRpb246IC0xMSxcbiAgICAgICAgb3BhY2l0eTogMCxcbiAgICAgICAgZHVyYXRpb246IDAuMzQsXG4gICAgICAgIGVhc2U6ICdwb3dlcjIuaW4nLFxuICAgICAgICBvbkNvbXBsZXRlOiBmaW5pc2hBZHZhbmNlLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZpbmlzaEFkdmFuY2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFuaW1hdGVNZW1vRW50cmFuY2UoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hlbGwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignLm1lbW8tc3RhY2stc2hlbGwnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFzaGVsbCkgcmV0dXJuO1xuICAgIGdzYXAuZnJvbVRvKFxuICAgICAgc2hlbGwsXG4gICAgICB7IHg6IDE0MCwgeTogLTUyLCByb3RhdGlvbjogNiwgb3BhY2l0eTogMCB9LFxuICAgICAgeyB4OiAwLCB5OiAwLCByb3RhdGlvbjogMCwgb3BhY2l0eTogMSwgZHVyYXRpb246IDAuNDQsIGVhc2U6ICdwb3dlcjMub3V0JyB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFN0YWNrKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnhyYXlBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlGYW5mYXJlKCk7XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9IHRoaXMuZ2V0QWNjdXJhY3koKTtcbiAgICB0aGlzLnJlY29yZCA9IHtcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmQuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RBY2N1cmFjeTogTWF0aC5tYXgodGhpcy5yZWNvcmQuYmVzdEFjY3VyYWN5LCBhY2N1cmFjeSksXG4gICAgICBzdGFja3NDb21wbGV0ZWQ6IHRoaXMucmVjb3JkLnN0YWNrc0NvbXBsZXRlZCArIDEsXG4gICAgfTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgdGhpcy5yZWNvcmQpO1xuXG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TG91cGUoY3VlSWQ6IHN0cmluZywgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy54cmF5QWN0aXZlIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBjdWUgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCkuY3Vlc1tjdWVJZF07XG4gICAgaWYgKCFjdWUpIHJldHVybjtcbiAgICB0aGlzLmxvdXBlRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImxvdXBlLXBlZWstbGFiZWxcIj5YLVJheSBMb3VwZSBQZWVrPC9kaXY+XG4gICAgICA8ZGl2PiR7Y3VlLnhyYXlUZXh0fTwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5sb3VwZUVsLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgIGNvbnN0IGxlZnQgPSBNYXRoLm1pbih3aW5kb3cuaW5uZXJXaWR0aCAtIDI3NSwgTWF0aC5tYXgoMTIsIGNsaWVudFggKyAxNikpO1xuICAgIGNvbnN0IHRvcCA9IE1hdGgubWluKHdpbmRvdy5pbm5lckhlaWdodCAtIDkwLCBNYXRoLm1heCgxMiwgY2xpZW50WSAtIDY4KSk7XG4gICAgdGhpcy5sb3VwZUVsLnN0eWxlLmxlZnQgPSBgJHtsZWZ0fXB4YDtcbiAgICB0aGlzLmxvdXBlRWwuc3R5bGUudG9wID0gYCR7dG9wfXB4YDtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZUxvdXBlKCk6IHZvaWQge1xuICAgIHRoaXMubG91cGVFbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDcml0aWNSYW5rKGFjY3VyYWN5OiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGlmIChhY2N1cmFjeSA+PSA5MikgcmV0dXJuICdDaGllZiBTYXRpcmUgU3VyZ2Vvbic7XG4gICAgaWYgKGFjY3VyYWN5ID49IDc4KSByZXR1cm4gJ1NlbmlvciBMaXRlcmFyeSBFZGl0b3InO1xuICAgIGlmIChhY2N1cmFjeSA+PSA2MCkgcmV0dXJuICdTaGFycC1FeWVkIFByb29mcmVhZGVyJztcbiAgICByZXR1cm4gJ0p1bmlvciBEZXNrIFJldmlld2VyJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyU3VtbWFyeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckRlc2soKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGUoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgY29udHJvbEhpbnQgPSBpc1RvdWNoXG4gICAgICA/ICdUYXAgcGhyYXNlcyB0byB0YWcgY3VlcywgdG9nZ2xlIHRoZSBYLVJheSBMZW5zLCBhbmQgc3RhbXAgeW91ciB2ZXJkaWN0LidcbiAgICAgIDogJ0NsaWNrIHBocmFzZXMgdG8gdGFnIGN1ZXMsIHByZXNzIFtYXSBmb3IgdGhlIFgtUmF5IExlbnMsIGFuZCBzdGFtcCB5b3VyIHZlcmRpY3QuJztcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwib3ZlcmxheS1iYWNrZHJvcFwiIGlkPVwidGl0bGUtb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWRpdG9yaWFsLW1vZGFsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkxpdGVyYXJ5IENyaXRpcXVlIERlc2sgXHUwMEI3IEVzdC4gMTk2ODwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+VGhlIFNhdGlyZSBTY2FscGVsPC9oMT5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcnVsZVwiPjwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIFBlZWwgYmFjayB0aGUgZGVhZHBhbiBzdXJmYWNlIG9mIGh5cGVyYm9saWMgb3AtZWRzIHRvIGV4cG9zZSB0aGUgcmVhbCB0YXJnZXQgb2YgY3JpdGljaXNtXHUyMDE0YW5kIHNwb3QgZ2VudWluZSBwcm9wb3NhbHMgYmVmb3JlIHlvdSBzbGljZSB0aGVtLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtc3RlcHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWNoaXBcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4xLiBYLVJBWSBMRU5TPC9zdHJvbmc+XG4gICAgICAgICAgICAgIFRvZ2dsZSBMaXRlcmFsIHZzLiBTYXRpcmljYWwgSW50ZW50IHRvIHJldmVhbCByZWQgZWRpdG9yaWFsIHN1YnRleHQuXG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWNoaXBcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4yLiBUQUcgQ1VFUzwvc3Ryb25nPlxuICAgICAgICAgICAgICBNYXJrIGhpZ2hsaWdodGVkIGxpbmVzIGFzIEh5cGVyYm9sZSwgVW5kZXJzdGF0ZW1lbnQsIG9yIExpdGVyYWwuXG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWNoaXBcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4zLiBTVEFNUCBWRVJESUNUPC9zdHJvbmc+XG4gICAgICAgICAgICAgIE5hbWUgdGhlIGNvbWljIHRvb2wgJiB0YXJnZXQsIHRoZW4gc3RhbXAgdGhlIG1lbW8gdG8gYWR2YW5jZS5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7IGZvbnQtc2l6ZToxM3B4OyBjb2xvcjojNWE0YzNlO1wiPiR7Y29udHJvbEhpbnR9PC9wPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXN0YXJ0LWRlc2tcIiBzdHlsZT1cIm1heC13aWR0aDoyODBweDtcIj5cbiAgICAgICAgICAgIE9wZW4gQ3JpdGlxdWUgRGVza1xuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXN0YXJ0LWRlc2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gICAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE5ld1N0YWNrKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdW1tYXJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGFjY3VyYWN5ID0gdGhpcy5nZXRBY2N1cmFjeSgpO1xuICAgIGNvbnN0IHJhbmsgPSB0aGlzLmdldENyaXRpY1JhbmsoYWNjdXJhY3kpO1xuICAgIGNvbnN0IGxlZGdlclJvd3MgPSB0aGlzLmV2YWx1YXRpb25zXG4gICAgICAubWFwKFxuICAgICAgICAoZXYsIGlkeCkgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItcm93XCI+XG4gICAgICAgICAgICA8c3Bhbj48c3Ryb25nPiMke2lkeCArIDF9PC9zdHJvbmc+ICR7ZXYuaGVhZGxpbmV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWRnZXItcHRzICR7ZXYucG9pbnRzRWFybmVkIDwgNzAgPyAnbWlkJyA6ICcnfVwiPiR7ZXYucG9pbnRzRWFybmVkfS8ke2V2Lm1heFBvaW50c308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGAsXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm92ZXJsYXktYmFja2Ryb3BcIiBpZD1cInN1bW1hcnktb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWRpdG9yaWFsLW1vZGFsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk1lbW8gU3RhY2sgQ2xlYXJlZCBcdTAwQjcgRWRpdG9yaWFsIFJldmlldzwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtyYW5rfTwvaDE+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXJ1bGVcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbFwiPiR7dGhpcy5zY29yZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGJsXCI+VG90YWwgU2NvcmU8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbFwiPiR7YWNjdXJhY3l9JTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYmxcIj5BY2N1cmFjeTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdmFsXCI+JHt0aGlzLnJlY29yZC5iZXN0U2NvcmV9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWxibFwiPkJlc3QgU2NvcmU8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItbGlzdFwiPiR7bGVkZ2VyUm93c308L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1wbGF5LWFnYWluXCIgc3R5bGU9XCJtYXgtd2lkdGg6MjgwcHg7XCI+XG4gICAgICAgICAgICBSZXZpZXcgTmV3IFN0YWNrXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGNvbnN0IHJlcGxheUJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gICAgcmVwbGF5QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnROZXdTdGFjaygpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGVzaygpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IHJlbWFpbmluZ0JlbG93ID0gRVNTQVlfU1RBQ0subGVuZ3RoIC0gMSAtIHRoaXMuY2FzZUluZGV4O1xuICAgIGNvbnN0IGlzU3VibWl0dGVkID0gdGhpcy5jdXJyZW50RXZhbCAhPT0gbnVsbDtcbiAgICBjb25zdCBjdWVJZHMgPSBPYmplY3Qua2V5cyhjLmN1ZXMpO1xuICAgIGNvbnN0IHRhZ2dlZENvdW50ID0gT2JqZWN0LmtleXModGhpcy5jdWVUYWdzKS5sZW5ndGg7XG4gICAgY29uc3QgYWN0aXZlQ3VlID0gdGhpcy5zZWxlY3RlZEN1ZUlkID8gYy5jdWVzW3RoaXMuc2VsZWN0ZWRDdWVJZF0gOiBudWxsO1xuICAgIGNvbnN0IGFjdGl2ZUN1ZVRhZyA9IHRoaXMuc2VsZWN0ZWRDdWVJZCA/IHRoaXMuY3VlVGFnc1t0aGlzLnNlbGVjdGVkQ3VlSWRdIDogdW5kZWZpbmVkO1xuXG4gICAgY29uc3QgcGFyYWdyYXBoc0h0bWwgPSBjLnBhcmFncmFwaHNcbiAgICAgIC5tYXAoKHNlZ3MpID0+IHtcbiAgICAgICAgY29uc3QgaW5uZXIgPSBzZWdzXG4gICAgICAgICAgLm1hcCgoc2VnKSA9PiB7XG4gICAgICAgICAgICBpZiAoc2VnLnR5cGUgPT09ICd0ZXh0JykgcmV0dXJuIHNlZy50ZXh0ID8/ICcnO1xuICAgICAgICAgICAgY29uc3QgY3VlSWQgPSBzZWcuY3VlSWQgPz8gJyc7XG4gICAgICAgICAgICBjb25zdCBjdWUgPSBjLmN1ZXNbY3VlSWRdO1xuICAgICAgICAgICAgaWYgKCFjdWUpIHJldHVybiAnJztcbiAgICAgICAgICAgIGNvbnN0IHRhZyA9IHRoaXMuY3VlVGFnc1tjdWVJZF07XG4gICAgICAgICAgICBjb25zdCBpc1NlbCA9IHRoaXMuc2VsZWN0ZWRDdWVJZCA9PT0gY3VlSWQgJiYgIWlzU3VibWl0dGVkO1xuICAgICAgICAgICAgY29uc3QgY2xzID0gW1xuICAgICAgICAgICAgICAnY3VlLXNwYW4nLFxuICAgICAgICAgICAgICBpc1NlbCA/ICdzZWxlY3RlZCcgOiAnJyxcbiAgICAgICAgICAgICAgdGFnID8gYHRhZy0ke3RhZ31gIDogJycsXG4gICAgICAgICAgICBdXG4gICAgICAgICAgICAgIC5maWx0ZXIoQm9vbGVhbilcbiAgICAgICAgICAgICAgLmpvaW4oJyAnKTtcblxuICAgICAgICAgICAgY29uc3QgdGV4dENvbnRlbnQgPSB0aGlzLnhyYXlBY3RpdmVcbiAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjdWUtbGl0ZXJhbC1zdHJpa2VcIj4ke2N1ZS5saXRlcmFsVGV4dH08L3NwYW4+PHNwYW4gY2xhc3M9XCJjdWUteHJheS1zdWJ0ZXh0XCI+XHUyMTkyICR7Y3VlLnhyYXlUZXh0fTwvc3Bhbj5gXG4gICAgICAgICAgICAgIDogY3VlLmxpdGVyYWxUZXh0O1xuXG4gICAgICAgICAgICBjb25zdCBiYWRnZUh0bWwgPSB0YWdcbiAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjdWUtYmFkZ2UgJHt0YWd9XCI+JHtUQUdfQkFER0VfVEVYVFt0YWddfTwvc3Bhbj5gXG4gICAgICAgICAgICAgIDogdGhpcy54cmF5QWN0aXZlXG4gICAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjdWUtYmFkZ2UgdW50YWdnZWRcIj5UQUc/PC9zcGFuPmBcbiAgICAgICAgICAgICAgICA6ICcnO1xuXG4gICAgICAgICAgICBsZXQgcmVzdWx0SHRtbCA9ICcnO1xuICAgICAgICAgICAgaWYgKGlzU3VibWl0dGVkKSB7XG4gICAgICAgICAgICAgIGNvbnN0IG9rID0gdGFnID09PSBjdWUuY29ycmVjdFRhZztcbiAgICAgICAgICAgICAgcmVzdWx0SHRtbCA9IG9rXG4gICAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjdWUtcmVzdWx0LW1hcmsgb2tcIj5cdTI3MTM8L3NwYW4+YFxuICAgICAgICAgICAgICAgIDogYDxzcGFuIGNsYXNzPVwiY3VlLXJlc3VsdC1tYXJrIG1pc3NcIj5cdTI3MTcoJHtUQUdfQkFER0VfVEVYVFtjdWUuY29ycmVjdFRhZ119KTwvc3Bhbj5gO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiJHtjbHN9XCIgZGF0YS1jdWUtaWQ9XCIke2N1ZUlkfVwiIHJvbGU9XCJidXR0b25cIiB0YWJpbmRleD1cIjBcIj4ke3RleHRDb250ZW50fSR7YmFkZ2VIdG1sfSR7cmVzdWx0SHRtbH08L3NwYW4+YDtcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5qb2luKCcnKTtcbiAgICAgICAgcmV0dXJuIGA8cD4ke2lubmVyfTwvcD5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IHRhcmdldE9yZGVyID0gZ2V0U2h1ZmZsZWRUYXJnZXRPcmRlcih0aGlzLmNhc2VJbmRleCwgYy50YXJnZXRPcHRpb25zLmxlbmd0aCk7XG4gICAgY29uc3QgdGFyZ2V0QnV0dG9uc0h0bWwgPSB0YXJnZXRPcmRlclxuICAgICAgLm1hcCgob3JpZ0lkeCkgPT4ge1xuICAgICAgICBjb25zdCB0ZXh0ID0gYy50YXJnZXRPcHRpb25zW29yaWdJZHhdO1xuICAgICAgICBjb25zdCBpc1NlbCA9IHRoaXMuc2VsZWN0ZWRUYXJnZXRJbmRleCA9PT0gb3JpZ0lkeDtcbiAgICAgICAgbGV0IGNscyA9ICdjaG9pY2UtYnRuJztcbiAgICAgICAgaWYgKGlzU3VibWl0dGVkKSB7XG4gICAgICAgICAgaWYgKG9yaWdJZHggPT09IGMuY29ycmVjdFRhcmdldEluZGV4KSBjbHMgKz0gJyBjb3JyZWN0LXJldmVhbCc7XG4gICAgICAgICAgZWxzZSBpZiAoaXNTZWwpIGNscyArPSAnIHdyb25nLXJldmVhbCc7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNTZWwpIHtcbiAgICAgICAgICBjbHMgKz0gJyBzZWxlY3RlZCc7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGA8YnV0dG9uIGNsYXNzPVwiJHtjbHN9XCIgZGF0YS10YXJnZXQtaWR4PVwiJHtvcmlnSWR4fVwiICR7aXNTdWJtaXR0ZWQgPyAnZGlzYWJsZWQnIDogJyd9PiR7dGV4dH08L2J1dHRvbj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IHRvb2xCdXR0b25zSHRtbCA9XG4gICAgICB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnZ2VudWluZScgJiYgIWlzU3VibWl0dGVkXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJtdXRlZC1ub3RlXCI+Tm90IGFwcGxpY2FibGUgXHUyMDE0IEdlbnVpbmUgcHJvcG9zYWxzIGhhdmUgbm8gc2F0aXJpY2FsIHRvb2wuPC9kaXY+YFxuICAgICAgICA6IGA8ZGl2IGNsYXNzPVwiY2hvaWNlLWdyaWRcIj5cbiAgICAgICAgICAgICR7VE9PTF9MQUJFTFMubWFwKCh0KSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IGlzU2VsID0gdGhpcy5zZWxlY3RlZFRvb2wgPT09IHQuaWQ7XG4gICAgICAgICAgICAgIGxldCBjbHMgPSAnY2hvaWNlLWJ0biBjZW50ZXJlZCc7XG4gICAgICAgICAgICAgIGlmIChpc1N1Ym1pdHRlZCkge1xuICAgICAgICAgICAgICAgIGlmIChjLmNvcnJlY3RUb29sID09PSB0LmlkKSBjbHMgKz0gJyBjb3JyZWN0LXJldmVhbCc7XG4gICAgICAgICAgICAgICAgZWxzZSBpZiAoaXNTZWwpIGNscyArPSAnIHdyb25nLXJldmVhbCc7XG4gICAgICAgICAgICAgIH0gZWxzZSBpZiAoaXNTZWwpIHtcbiAgICAgICAgICAgICAgICBjbHMgKz0gJyBzZWxlY3RlZCc7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgY29uc3QgZGlzID0gaXNTdWJtaXR0ZWQgfHwgdGhpcy5zZWxlY3RlZEludGVudCA9PT0gJ2dlbnVpbmUnO1xuICAgICAgICAgICAgICByZXR1cm4gYDxidXR0b24gY2xhc3M9XCIke2Nsc31cIiBkYXRhLXRvb2w9XCIke3QuaWR9XCIgJHtkaXMgPyAnZGlzYWJsZWQnIDogJyd9PiR7dC5sYWJlbH08L2J1dHRvbj5gO1xuICAgICAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+YDtcblxuICAgIGNvbnN0IHN0YW1wQ2xzID1cbiAgICAgIHRoaXMuc2VsZWN0ZWRJbnRlbnQgPT09ICdnZW51aW5lJ1xuICAgICAgICA/ICd2ZXJkaWN0LXN0YW1wLW92ZXJsYXkgZ2VudWluZSdcbiAgICAgICAgOiAndmVyZGljdC1zdGFtcC1vdmVybGF5JztcblxuICAgIGNvbnN0IGNhblN1Ym1pdCA9IHRoaXMuY2FuU3VibWl0KCk7XG4gICAgY29uc3QgaXNMYXN0Q2FzZSA9IHRoaXMuY2FzZUluZGV4ID49IEVTU0FZX1NUQUNLLmxlbmd0aCAtIDE7XG5cbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGhlYWRlciBjbGFzcz1cImh1ZC1iYXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiPlNUQUNLIDxzcGFuIGNsYXNzPVwiYWNjZW50XCI+JHt0aGlzLmNhc2VJbmRleCArIDF9LyR7RVNTQVlfU1RBQ0subGVuZ3RofTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIj5TQ09SRSA8c3BhbiBjbGFzcz1cImFjY2VudFwiPiR7dGhpcy5zY29yZX08L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsXCI+QUNDVVJBQ1kgPHNwYW4gY2xhc3M9XCJhY2NlbnRcIj4ke3RoaXMuZ2V0QWNjdXJhY3koKX0lPC9zcGFuPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIHhyYXktdG9nZ2xlICR7dGhpcy54cmF5QWN0aXZlID8gJ2FjdGl2ZScgOiAnJ31cIiBpZD1cImJ0bi14cmF5XCI+XG4gICAgICAgICAgICAke3RoaXMueHJheUFjdGl2ZSA/ICdcdTI1QzkgWC1SQVk6IFNBVElSSUNBTCBJTlRFTlQnIDogJ1x1MjVDRSBYLVJBWSBMRU5TIFtYXSd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG5cIiBpZD1cImJ0bi1tdXRlXCIgYXJpYS1sYWJlbD1cIlRvZ2dsZSBBdWRpb1wiPlxuICAgICAgICAgICAgJHt0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdBVURJTzogT0ZGJyA6ICdBVURJTzogT04nfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvaGVhZGVyPlxuXG4gICAgICA8bWFpbiBjbGFzcz1cImRlc2std29ya3NwYWNlXCI+XG4gICAgICAgIDxzZWN0aW9uIGNsYXNzPVwibWVtby1zdGFnZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW1vLXN0YWNrLXNoZWxsXCI+XG4gICAgICAgICAgICAke3JlbWFpbmluZ0JlbG93ID49IDIgPyAnPGRpdiBjbGFzcz1cInN0YWNrLXVuZGVybGF5ZXIgc2hlZXQtMlwiPjwvZGl2PicgOiAnJ31cbiAgICAgICAgICAgICR7cmVtYWluaW5nQmVsb3cgPj0gMSA/ICc8ZGl2IGNsYXNzPVwic3RhY2stdW5kZXJsYXllciBzaGVldC0xXCI+PC9kaXY+JyA6ICcnfVxuICAgICAgICAgICAgPGFydGljbGUgY2xhc3M9XCJtZW1vLWNhcmQgJHt0aGlzLnhyYXlBY3RpdmUgPyAneHJheS1vbicgOiAnJ31cIj5cbiAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICB0aGlzLmN1cnJlbnRFdmFsXG4gICAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiJHtzdGFtcENsc31cIiBzdHlsZT1cIm9wYWNpdHk6MC45NjtcIj4ke3RoaXMuY3VycmVudEV2YWwuc3RhbXBMYWJlbH08L2Rpdj5gXG4gICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1lbW8tbWFzdGhlYWRcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1lbW8tcHViXCI+JHtjLnB1YmxpY2F0aW9ufTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke2MuY2FzZU51bWJlcn0gXHUwMEI3ICR7Yy5pc3N1ZURhdGV9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVtby1tb2RlLWJhZGdlXCI+JHt0aGlzLnhyYXlBY3RpdmUgPyAnWC1SQVkgSU5URU5UJyA6ICdMSVRFUkFMIFZJRVcnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1lbW8taGVhZGxpbmVcIj4ke3RoaXMueHJheUFjdGl2ZSA/IGMueHJheUhlYWRsaW5lIDogYy5oZWFkbGluZX08L2gyPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVtby1ieWxpbmVcIj4ke2MuYnlsaW5lfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVtby1ib2R5XCI+JHtwYXJhZ3JhcGhzSHRtbH08L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3VlLXRhZ2dlci1iYXJcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3VlLXRhZ2dlci1wcm9tcHRcIj5cbiAgICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICAgIGlzU3VibWl0dGVkXG4gICAgICAgICAgICAgICAgICAgICAgPyBgQ1VFUyBUQUdHRUQ6ICR7dGhpcy5jdXJyZW50RXZhbD8uY3Vlc0NvcnJlY3R9LyR7Y3VlSWRzLmxlbmd0aH0gQUNDVVJBVEVgXG4gICAgICAgICAgICAgICAgICAgICAgOiBhY3RpdmVDdWVcbiAgICAgICAgICAgICAgICAgICAgICAgID8gYFRBRyBTRUxFQ1RFRCBDVUUgKCR7dGFnZ2VkQ291bnR9LyR7Y3VlSWRzLmxlbmd0aH0pOiBcIiR7YWN0aXZlQ3VlLmxpdGVyYWxUZXh0LnNsaWNlKDAsIDM0KX0ke2FjdGl2ZUN1ZS5saXRlcmFsVGV4dC5sZW5ndGggPiAzNCA/ICdcdTIwMjYnIDogJyd9XCJgXG4gICAgICAgICAgICAgICAgICAgICAgICA6IGBTRUxFQ1QgQSBISUdITElHSFRFRCBQSFJBU0UgVE8gVEFHICgke3RhZ2dlZENvdW50fS8ke2N1ZUlkcy5sZW5ndGh9KWBcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3VlLXRhZ2dlci1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFnLWJ0biBoeXBlcmJvbGUgJHthY3RpdmVDdWVUYWcgPT09ICdoeXBlcmJvbGUnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLXRhZz1cImh5cGVyYm9sZVwiICR7aXNTdWJtaXR0ZWQgfHwgIXRoaXMuc2VsZWN0ZWRDdWVJZCA/ICdkaXNhYmxlZCcgOiAnJ30+SHlwZXJib2xlPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFnLWJ0biB1bmRlcnN0YXRlbWVudCAke2FjdGl2ZUN1ZVRhZyA9PT0gJ3VuZGVyc3RhdGVtZW50JyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWc9XCJ1bmRlcnN0YXRlbWVudFwiICR7aXNTdWJtaXR0ZWQgfHwgIXRoaXMuc2VsZWN0ZWRDdWVJZCA/ICdkaXNhYmxlZCcgOiAnJ30+VW5kZXJzdGF0ZW1lbnQ8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0YWctYnRuIGxpdGVyYWwgJHthY3RpdmVDdWVUYWcgPT09ICdsaXRlcmFsJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWc9XCJsaXRlcmFsXCIgJHtpc1N1Ym1pdHRlZCB8fCAhdGhpcy5zZWxlY3RlZEN1ZUlkID8gJ2Rpc2FibGVkJyA6ICcnfT5MaXRlcmFsPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9hcnRpY2xlPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgPGFzaWRlIGNsYXNzPVwidmVyZGljdC1wYW5lbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC10aXRsZVwiPlxuICAgICAgICAgICAgPHNwYW4+RURJVE9SSUFMIFZFUkRJQ1Q8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj4ke2MuY2FzZU51bWJlcn08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhZy1zZWN0aW9uXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhZy1sYWJlbFwiPjEuIEF1dGhvcidzIEludGVudDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1ncmlkXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjaG9pY2UtYnRuIGNlbnRlcmVkICR7XG4gICAgICAgICAgICAgICAgaXNTdWJtaXR0ZWRcbiAgICAgICAgICAgICAgICAgID8gYy5jb3JyZWN0SW50ZW50ID09PSAnc2F0aXJlJ1xuICAgICAgICAgICAgICAgICAgICA/ICdjb3JyZWN0LXJldmVhbCdcbiAgICAgICAgICAgICAgICAgICAgOiB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnc2F0aXJlJ1xuICAgICAgICAgICAgICAgICAgICAgID8gJ3dyb25nLXJldmVhbCdcbiAgICAgICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgICAgICA6IHRoaXMuc2VsZWN0ZWRJbnRlbnQgPT09ICdzYXRpcmUnXG4gICAgICAgICAgICAgICAgICAgID8gJ3NlbGVjdGVkJ1xuICAgICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgIH1cIiBkYXRhLWludGVudD1cInNhdGlyZVwiICR7aXNTdWJtaXR0ZWQgPyAnZGlzYWJsZWQnIDogJyd9PkJpdGluZyBTYXRpcmU8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG4gY2VudGVyZWQgJHtcbiAgICAgICAgICAgICAgICBpc1N1Ym1pdHRlZFxuICAgICAgICAgICAgICAgICAgPyBjLmNvcnJlY3RJbnRlbnQgPT09ICdnZW51aW5lJ1xuICAgICAgICAgICAgICAgICAgICA/ICdjb3JyZWN0LXJldmVhbCdcbiAgICAgICAgICAgICAgICAgICAgOiB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnZ2VudWluZSdcbiAgICAgICAgICAgICAgICAgICAgICA/ICd3cm9uZy1yZXZlYWwnXG4gICAgICAgICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgICAgICAgOiB0aGlzLnNlbGVjdGVkSW50ZW50ID09PSAnZ2VudWluZSdcbiAgICAgICAgICAgICAgICAgICAgPyAnc2VsZWN0ZWQnXG4gICAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgfVwiIGRhdGEtaW50ZW50PVwiZ2VudWluZVwiICR7aXNTdWJtaXR0ZWQgPyAnZGlzYWJsZWQnIDogJyd9PkdlbnVpbmUgUHJvcG9zYWw8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWctc2VjdGlvblwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWctbGFiZWxcIj4yLiBQcmltYXJ5IENvbWljIFRvb2w8L2Rpdj5cbiAgICAgICAgICAgICR7dG9vbEJ1dHRvbnNIdG1sfVxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWctc2VjdGlvblwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWctbGFiZWxcIj4zLiBUYXJnZXQgb2YgQ3JpdGljaXNtPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWxpc3RcIj4ke3RhcmdldEJ1dHRvbnNIdG1sfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHRoaXMuY3VycmVudEV2YWxcbiAgICAgICAgICAgICAgPyBgXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNyaXRpYy1mZWVkYmFja1wiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNyaXRpYy1mZWVkYmFjay1oZWFkXCI+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuPkNSSVRJQydTIE5PVEU8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuPiske3RoaXMuY3VycmVudEV2YWwucG9pbnRzRWFybmVkfSAvICR7dGhpcy5jdXJyZW50RXZhbC5tYXhQb2ludHN9IFBUUzwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGRpdj4ke2MuY3JpdGljTm90ZX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGEgbmV4dC1idG5cIiBpZD1cImJ0bi1uZXh0LW1lbW9cIj5cbiAgICAgICAgICAgICAgICAgICR7aXNMYXN0Q2FzZSA/ICdWaWV3IEZpbmFsIFJldmlldyBcdTIxOTInIDogJ05leHQgTWVtbyBcdTIxOTInfVxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICBgXG4gICAgICAgICAgICAgIDogYFxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXN0YW1wLXZlcmRpY3RcIiAke2NhblN1Ym1pdCA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICAgICAgICAke2NhblN1Ym1pdCA/ICdTdGFtcCBWZXJkaWN0JyA6ICdTZWxlY3QgSW50ZW50LCBUb29sICYgVGFyZ2V0J31cbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgYFxuICAgICAgICAgIH1cbiAgICAgICAgPC9hc2lkZT5cbiAgICAgIDwvbWFpbj5cbiAgICBgO1xuXG4gICAgLy8gQmluZCBIVUQgY29udHJvbHNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi14cmF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVYcmF5KCkpO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmluZCBjdWUgc3BhbnMgKGNsaWNrIHRvIHNlbGVjdCArIGhvdmVyIFgtUmF5IGxvdXBlIHBlZWsgaW4gbGl0ZXJhbCBtb2RlKVxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLmN1ZS1zcGFuJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IGN1ZUlkID0gZWwuZGF0YXNldC5jdWVJZCA/PyAnJztcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RDdWUoY3VlSWQpKTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGV2KSA9PiB7XG4gICAgICAgIGlmIChldi5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykge1xuICAgICAgICAgIHRoaXMuc2hvd0xvdXBlKGN1ZUlkLCBldi5jbGllbnRYLCBldi5jbGllbnRZKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB0aGlzLmhpZGVMb3VwZSgpKTtcbiAgICB9KTtcblxuICAgIC8vIEJpbmQgdGFnIGJ1dHRvbnNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXRhZ10nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdGFnID0gYnRuLmRhdGFzZXQudGFnIGFzIEN1ZVRhZztcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDdWVJZCkgdGhpcy50YWdDdWUodGhpcy5zZWxlY3RlZEN1ZUlkLCB0YWcpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBCaW5kIHZlcmRpY3QgY2hvaWNlc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtaW50ZW50XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RJbnRlbnQoYnRuLmRhdGFzZXQuaW50ZW50IGFzIFZlcmRpY3RJbnRlbnQpKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXRvb2xdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2woYnRuLmRhdGFzZXQudG9vbCBhcyBDb21pY1Rvb2wpKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXRhcmdldC1pZHhdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFRhcmdldChOdW1iZXIoYnRuLmRhdGFzZXQudGFyZ2V0SWR4KSkpO1xuICAgIH0pO1xuXG4gICAgLy8gQmluZCBTdGFtcCAmIE5leHQgTWVtbyBhY3Rpb25zXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhbXAtdmVyZGljdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3VibWl0VmVyZGljdCgpKTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LW1lbW8nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkdmFuY2VUb05leHRNZW1vKCkpO1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gIH1cbiAgbmV3IFNhdGlyZVNjYWxwZWxHYW1lKCk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFBQSxXQUFTLHVCQUF1QixNQUFNO0FBQUUsUUFBSSxTQUFTLFFBQVE7QUFBRSxZQUFNLElBQUksZUFBZSwyREFBMkQ7QUFBQSxJQUFHO0FBQUUsV0FBTztBQUFBLEVBQU07QUFFckssV0FBUyxlQUFlLFVBQVUsWUFBWTtBQUFFLGFBQVMsWUFBWSxPQUFPLE9BQU8sV0FBVyxTQUFTO0FBQUcsYUFBUyxVQUFVLGNBQWM7QUFBVSxhQUFTLFlBQVk7QUFBQSxFQUFZO0FBWXRMLE1BQUksVUFBVTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsU0FBUztBQUFBLElBQ1QsZ0JBQWdCO0FBQUEsSUFDaEIsT0FBTztBQUFBLE1BQ0wsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBUEEsTUFRSSxZQUFZO0FBQUEsSUFDZCxVQUFVO0FBQUEsSUFDVixXQUFXO0FBQUEsSUFDWCxPQUFPO0FBQUEsRUFDVDtBQVpBLE1BYUk7QUFiSixNQWNJO0FBZEosTUFlSTtBQWZKLE1BZ0JJLFVBQVU7QUFoQmQsTUFpQkksV0FBVyxJQUFJO0FBakJuQixNQWtCSSxPQUFPLEtBQUssS0FBSztBQWxCckIsTUFtQkksV0FBVyxPQUFPO0FBbkJ0QixNQW9CSSxRQUFRO0FBcEJaLE1BcUJJLFFBQVEsS0FBSztBQXJCakIsTUFzQkksT0FBTyxLQUFLO0FBdEJoQixNQXVCSSxPQUFPLEtBQUs7QUF2QmhCLE1Bd0JJLFlBQVksU0FBU0EsV0FBVSxPQUFPO0FBQ3hDLFdBQU8sT0FBTyxVQUFVO0FBQUEsRUFDMUI7QUExQkEsTUEyQkksY0FBYyxTQUFTQyxhQUFZLE9BQU87QUFDNUMsV0FBTyxPQUFPLFVBQVU7QUFBQSxFQUMxQjtBQTdCQSxNQThCSSxZQUFZLFNBQVNDLFdBQVUsT0FBTztBQUN4QyxXQUFPLE9BQU8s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QTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFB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QVMsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxJQUVSO0FBQ0EsUUFBSSxrQkFBa0I7QUFBQSxFQUN4QjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiX2lzU3RyaW5nIiwgIl9pc0Z1bmN0aW9uIiwgIl9pc051bWJlciIsICJfaXNVbmRlZmluZWQiLCAiX2lzT2JqZWN0IiwgIl9pc05vdEZhbHNlIiwgIl93aW5kb3dFeGlzdHMiLCAiX2lzRnVuY09yU3RyaW5nIiwgIl9pbnN0YWxsIiwgIl9taXNzaW5nUGx1Z2luIiwgIl93YXJuIiwgIl9hZGRHbG9iYWwiLCAiX2VtcHR5RnVuYyIsICJfaGFybmVzcyIsICJfZ2V0Q2FjaGUiLCAiX2dldFByb3BlcnR5IiwgIl9mb3JFYWNoTmFtZSIsICJfcm91bmQiLCAiX3JvdW5kUHJlY2lzZSIsICJfcGFyc2VSZWxhdGl2ZSIsICJfYXJyYXlDb250YWluc0FueSIsICJfbGF6eVJlbmRlciIsICJfaXNSZXZlcnRXb3J0aHkiLCAiX2xhenlTYWZlUmVuZGVyIiwgIl9udW1lcmljSWZQb3NzaWJsZSIsICJfcGFzc1Rocm91Z2giLCAiX3NldERlZmF1bHRzIiwgImRlZmF1bHRzIiwgIl9zZXRLZXlmcmFtZURlZmF1bHRzIiwgIl9tZXJnZSIsICJfbWVyZ2VEZWVwIiwgIl9jb3B5RXhjbHVkaW5nIiwgIl9pbmhlcml0RGVmYXVsdHMiLCAiX2FycmF5c01hdGNoIiwgIl9hZGRMaW5rZWRMaXN0SXRlbSIsICJfcmVtb3ZlTGlua2VkTGlzdEl0ZW0iLCAiX3JlbW92ZUZyb21QYXJlbnQiLCAiX3VuY2FjaGUiLCAiX3JlY2FjaGVBbmNlc3RvcnMiLCAiX3Jld2luZFN0YXJ0QXQiLCAiX2hhc05vUGF1c2VkQW5jZXN0b3JzIiwgIl9lbGFwc2VkQ3ljbGVEdXJhdGlvbiIsICJfYW5pbWF0aW9uQ3ljbGUiLCAiX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUiLCAiX3NldEVuZCIsICJfYWxpZ25QbGF5aGVhZCIsICJfcG9zdEFkZENoZWNrcyIsICJ0aW1lbGluZSIsICJfYWRkVG9UaW1lbGluZSIsICJfc2Nyb2xsVHJpZ2dlciIsICJfYXR0ZW1wdEluaXRUd2VlbiIsICJfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0IiwgIl9pc0Zyb21PckZyb21TdGFydCIsICJfcmVuZGVyWmVyb0R1cmF0aW9uVHdlZW4iLCAiX2ZpbmROZXh0UGF1c2VUd2VlbiIsICJfc2V0RHVyYXRpb24iLCAiX29uVXBkYXRlVG90YWxEdXJhdGlvbiIsICJfcGFyc2VQb3NpdGlvbiIsICJfY3JlYXRlVHdlZW5UeXBlIiwgIl9jb25kaXRpb25hbFJldHVybiIsICJfY2xhbXAiLCAiZ2V0VW5pdCIsICJjbGFtcCIsICJfaXNBcnJheUxpa2UiLCAiX2ZsYXR0ZW4iLCAidG9BcnJheSIsICJzZWxlY3RvciIsICJzaHVmZmxlIiwgImRpc3RyaWJ1dGUiLCAiX3JvdW5kTW9kaWZpZXIiLCAic25hcCIsICJyYW5kb20iLCAicGlwZSIsICJ1bml0aXplIiwgIm5vcm1hbGl6ZSIsICJfd3JhcEFycmF5IiwgIndyYXAiLCAidmFsdWUiLCAid3JhcFlveW8iLCAiX3JlcGxhY2VSYW5kb20iLCAibWFwUmFuZ2UiLCAiaW50ZXJwb2xhdGUiLCAicCIsICJmdW5jIiwgImkiLCAiX2dldExhYmVsSW5EaXJlY3Rpb24iLCAiX2NhbGxiYWNrIiwgImNvbnRleHQiLCAiX2ludGVycnVwdCIsICJfY3JlYXRlUGx1Z2luIiwgImNvbmZpZyIsICJfaHVlIiwgInNwbGl0Q29sb3IiLCAiX2NvbG9yT3JkZXJEYXRhIiwgInYiLCAiX2Zvcm1hdENvbG9ycyIsICJfY29sb3JTdHJpbmdGaWx0ZXIiLCAiX2xpc3RlbmVycyIsICJfdGljayIsICJfd2FrZSIsICJfcGFyc2VPYmplY3RJblN0cmluZyIsICJfdmFsdWVJblBhcmVudGhlc2VzIiwgIl9jb25maWdFYXNlRnJvbVN0cmluZyIsICJfaW52ZXJ0RWFzZSIsICJfcGFyc2VFYXNlIiwgIl9pbnNlcnRFYXNlIiwgImVhc2VPdXQiLCAiZWFzZUluT3V0IiwgIl9lYXNlSW5PdXRGcm9tT3V0IiwgIl9jb25maWdFbGFzdGljIiwgImFtcGxpdHVkZSIsICJwZXJpb2QiLCAiX2NvbmZpZ0JhY2siLCAib3ZlcnNob290IiwgIkdTQ2FjaGUiLCAiQW5pbWF0aW9uIiwgIl9yZXNvbHZlIiwgIlRpbWVsaW5lIiwgInJlbmRlciIsICJnZXRCeUlkIiwgImdldFR3ZWVuc09mIiwgIl9hZGRDb21wbGV4U3RyaW5nUHJvcFR3ZWVuIiwgIl9hZGRQcm9wVHdlZW4iLCAiX3Byb2Nlc3NWYXJzIiwgIl9jaGVja1BsdWdpbiIsICJfaW5pdFR3ZWVuIiwgIl91cGRhdGVQcm9wVHdlZW5zIiwgIl9hZGRBbGlhc2VzVG9WYXJzIiwgIl9wYXJzZUtleWZyYW1lIiwgIl9wYXJzZUZ1bmNPclN0cmluZyIsICJUd2VlbiIsICJhIiwgIl9zZXR0ZXJQbGFpbiIsICJfc2V0dGVyRnVuYyIsICJfc2V0dGVyRnVuY1dpdGhQYXJhbSIsICJfc2V0dGVyQXR0cmlidXRlIiwgIl9nZXRTZXR0ZXIiLCAiX3JlbmRlclBsYWluIiwgIl9yZW5kZXJCb29sZWFuIiwgIl9yZW5kZXJDb21wbGV4U3RyaW5nIiwgIl9yZW5kZXJQcm9wVHdlZW5zIiwgIl9hZGRQbHVnaW5Nb2RpZmllciIsICJfa2lsbFByb3BUd2VlbnNPZiIsICJfc2V0dGVyV2l0aE1vZGlmaWVyIiwgIl9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkiLCAiUHJvcFR3ZWVuIiwgIl9kaXNwYXRjaCIsICJfb25NZWRpYUNoYW5nZSIsICJDb250ZXh0IiwgImYiLCAibWF0Y2hNZWRpYSIsICJ0IiwgIk1hdGNoTWVkaWEiLCAicHJvcGVydHkiLCAidW5pdCIsICJ1bmNhY2hlIiwgIl9zZXREZWZhdWx0czIiLCAiX2dldFBsdWdpblByb3BUd2VlbiIsICJfYWRkTW9kaWZpZXJzIiwgIl9idWlsZE1vZGlmaWVyUGx1Z2luIiwgImluaXQiLCAidHdlZW4iLCAibmFtZSIsICJfd2luIiwgIl9kb2MiLCAiX3JldmVydGluZyIsICJfd2luZG93RXhpc3RzIiwgIl9iaWdOdW0iLCAiX3JlbmRlckNTU1Byb3AiLCAiX3JlbmRlclByb3BXaXRoRW5kIiwgIl9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZyIsICJfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmdBbmRFbmQiLCAiX3JlbmRlclJvdW5kZWRDU1NQcm9wIiwgIl9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlIiwgIl9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kIiwgIl9zZXR0ZXJDU1NTdHlsZSIsICJfc2V0dGVyQ1NTUHJvcCIsICJfc2V0dGVyVHJhbnNmb3JtIiwgIl9zZXR0ZXJTY2FsZSIsICJfc2V0dGVyU2NhbGVXaXRoUmVuZGVyIiwgIl9zZXR0ZXJUcmFuc2Zvcm1XaXRoUmVuZGVyIiwgIl9zYXZlU3R5bGUiLCAiX3JlbW92ZUluZGVwZW5kZW50VHJhbnNmb3JtcyIsICJfcmV2ZXJ0U3R5bGUiLCAiX2dldFN0eWxlU2F2ZXIiLCAiX2NyZWF0ZUVsZW1lbnQiLCAiX2dldENvbXB1dGVkUHJvcGVydHkiLCAiX2NoZWNrUHJvcFByZWZpeCIsICJfaW5pdENvcmUiLCAiX2dldFJlcGFyZW50ZWRDbG9uZUJCb3giLCAiX2dldEF0dHJpYnV0ZUZhbGxiYWNrcyIsICJfZ2V0QkJveCIsICJfaXNTVkciLCAiX3JlbW92ZVByb3BlcnR5IiwgIl9hZGROb25Ud2VlbmluZ1BUIiwgIl9jb252ZXJ0VG9Vbml0IiwgIl9nZXQiLCAiX3R3ZWVuQ29tcGxleENTU1N0cmluZyIsICJfY29udmVydEtleXdvcmRzVG9QZXJjZW50YWdlcyIsICJfcmVuZGVyQ2xlYXJQcm9wcyIsICJfaXNOdWxsVHJhbnNmb3JtIiwgIl9nZXRDb21wdXRlZFRyYW5zZm9ybU1hdHJpeEFzQXJyYXkiLCAiX2dldE1hdHJpeCIsICJfYXBwbHlTVkdPcmlnaW4iLCAiX3BhcnNlVHJhbnNmb3JtIiwgIl9maXJzdFR3b09ubHkiLCAiX2FkZFB4VHJhbnNsYXRlIiwgIl9yZW5kZXJOb24zRFRyYW5zZm9ybXMiLCAiX3JlbmRlckNTU1RyYW5zZm9ybXMiLCAiX3JlbmRlclNWR1RyYW5zZm9ybXMiLCAiX2FkZFJvdGF0aW9uYWxQcm9wVHdlZW4iLCAiX2Fzc2lnbiIsICJfYWRkUmF3VHJhbnNmb3JtUFRzIiwgImluaXQiLCAicmVuZGVyIl0KfQo=
